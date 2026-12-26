"""Offline tests. All records and PDF files use a new temporary home."""

import hashlib
import json
import os
import subprocess
import sys
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta
from pathlib import Path
from unittest.mock import patch

from pypdf import PdfReader

SCRIPTS = Path(__file__).resolve().parents[1] / "plugins/esignal-bg/skills/report-bulgaria/scripts"
sys.path.insert(0, str(SCRIPTS))
import local
from private_files import Rejected, protect, write_private
sys.path.pop(0)


class LocalFiles(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.home = Path(temp.name).resolve()
        self.enterContext(patch.dict(os.environ, HOME=str(self.home), USERPROFILE=str(self.home)))
        self.assertEqual(self.home, Path.home())
        self.folder = self.home / ".esignal-bg"
        self.file = self.home / "test.txt"
        self.file.write_bytes(b"draft")
        self.report = {
            "topic": "parking", "lang": "bg", "recipient": "Тестова служба",
            "url": "https://example.invalid/form", "channel": "form", "account": "Demo",
            "fields": {"message": "Тестов сигнал <пример>", "email": "sender@example.invalid"},
            "attachments": [str(self.file)],
        }

    def run_cli(self, value, *args):
        data = value if isinstance(value, bytes) else json.dumps(value).encode()
        proc = subprocess.run([sys.executable, "-B", str(SCRIPTS / "local.py"), *args],
                              input=data, capture_output=True, timeout=30)
        self.assertEqual(proc.stderr, b"")
        result = json.loads(proc.stdout)
        self.assertEqual(proc.returncode, int("error" in result))
        return result

    def call(self, op, **args):
        return local.execute(dict(op=op, **args))

    def signature_request(self, saved=False, **options):
        from PIL import Image, ImageDraw
        image = Image.new("RGB", (380, 120), "white")
        # A geometric test mark, never a person's signature.
        ImageDraw.Draw(image).line([(20, 90), (84, 30), (173, 90), (360, 42)],
                                   width=6, fill="navy")
        path = self.home / "mark.png"
        image.save(path)
        draft = self.call("preview_signature", report=self.report, save_case=saved,
                          image_allowed=True, **options)
        return draft, dict(op="add_signature", case_id=draft["case_id"],
                           authorization=draft["signature_text"], digest=draft["digest"],
                           report=self.report, image=str(path),
                           image_sha256=hashlib.sha256(path.read_bytes()).hexdigest())

    def test_signature_is_a_separate_one_document_choice(self):
        draft, apply = self.signature_request(saved=True)
        self.assertNotIn("approval_text", draft)
        self.assertRegex(draft["document_code"], r"^[A-Z]{4}(-[A-Z]{4}){2}$")
        self.assertIn(draft["document_code"], draft["signature_text"])
        with self.assertRaises(Rejected):
            self.call("claim", case_id=draft["case_id"], digest=draft["digest"],
                      report=self.report, approval="ИЗПРАТИ " + draft["digest"][:10].upper())
        with self.assertRaises(Rejected):
            self.call("handoff", case_id=draft["case_id"])
        for update in (dict(authorization=True), dict(authorization="Подпиши"),
                       dict(authorization=draft["signature_text"].replace(draft["document_code"], "OTHER")),
                       dict(digest="wrong"), dict(report=dict(self.report, account="other"))):
            with self.assertRaises(Rejected):
                local.execute(apply | update)
        before = PdfReader(draft["pdf"]).pages
        self.assertFalse(before[-1].images)
        signed = self.run_cli(apply)
        self.assertEqual(signed["status"], "preview")
        self.assertEqual(draft["pdf"], signed["pdf"])
        self.assertNotEqual(draft["digest"], signed["digest"])
        self.assertNotIn("document_code", signed)
        after = PdfReader(signed["pdf"]).pages
        self.assertEqual(len(before), len(after))
        for original, marked in zip(before, after):
            # pypdf adds a newline when it encounters the image. Compare drawing operations too.
            self.assertEqual(original.extract_text().splitlines(), marked.extract_text().splitlines())
            self.assertTrue(marked.get_contents().get_data().startswith(
                original.get_contents().get_data().rstrip()))
        self.assertEqual(len(after[-1].images), 1)
        content = after[0].extract_text()
        for text in ("Тестов сигнал", "Тестова служба", "Подпис"):
            self.assertIn(text, content)
        for text in ("Demo", "SHA-256", "Лично копие", "Чернова", draft["case_id"][:12],
                     draft["document_code"], "mark.png", str(self.home)):
            self.assertNotIn(text, content)
        with self.assertRaises(Rejected):
            local.execute(apply)
        info = self.call("show", case_id=draft["case_id"])
        self.assertEqual(info["status"], "preview")
        self.assertNotIn("mark.png", str(info))
        self.assertNotIn("document_code", info)
        args = dict(case_id=signed["case_id"], report=self.report,
                    approval=signed["approval_text"], digest=signed["digest"])
        with self.assertRaises(Rejected):
            self.call("claim", **(args | {"digest": draft["digest"]}))
        result = self.call("claim", **args)
        self.assertEqual(result["status"], "pending")
        self.assertEqual(result["report_pdf"], signed["pdf"])
        with self.assertRaises(Rejected):
            self.call("claim", **args)

    def test_signature_rejects_protected_routes_and_undocumented_acceptance(self):
        for topic, accepted in (("tax", True), ("competition", True), ("parking", 1),
                                ("health", False)):
            with self.assertRaises(Rejected):
                self.call("preview_signature", report=dict(self.report, topic=topic,
                          channel="manual"), save_case=False, image_allowed=accepted)
        with self.assertRaises(Rejected):
            self.call("preview", report=self.report, save_case=False, view="signature")
        with self.assertRaises(Rejected):
            self.signature_request(signature_language="other")

    def test_signature_consent_follows_the_chat_language_for_one_document(self):
        for document, chat in (("bg", "en"), ("en", "bg")):
            self.report["lang"] = document
            draft, apply = self.signature_request(signature_language=chat)
            self.assertEqual(draft["signature_language"], chat)
            code = draft["document_code"]
            replies = {
                "en": f"Add my signature only to PDF {code}. Do not send the report.",
                "bg": f"Добави този мой подпис само в PDF {code}. Не изпращай сигнала.",
            }
            self.assertEqual(draft["signature_text"], replies[chat])
            with self.assertRaisesRegex(Rejected, "signature_mismatch"):
                local.execute(apply | {"authorization": replies[document]})
            signed = local.execute(apply)
            label = "Подпис" if document == "bg" else "Signature"
            self.assertIn(label, PdfReader(signed["pdf"]).pages[-1].extract_text())

    def test_signature_uses_one_managed_pdf_and_rejects_legacy_approval(self):
        draft, apply = self.signature_request()
        key = draft["case_id"]
        path = self.folder / (key + ".pdf")
        for preview in (draft, None):
            if preview is None:
                preview = local.execute(apply)
            case = self.stored()["cases"][key]
            self.assertEqual(case["view"], "pdf")
            self.assertEqual(list(self.folder.glob("*.pdf")), [path])
            self.assertEqual(str(path), preview["pdf"])
            self.assertEqual(hashlib.sha256(path.read_bytes()).hexdigest(), case["pdf_hash"])
            # Older versions clean up this path but must never claim a signature preview.
            legacy = [key, case["expires_at"], case["saved"], self.report,
                      local.validate_report(self.report, self.folder), "pdf", case["pdf_hash"]]
            self.assertNotEqual(hashlib.sha256(local.encode(legacy)).hexdigest(), preview["digest"])
        self.call("delete_case", case_id=key, confirm=True)
        self.assertFalse(path.exists())

    def test_signature_requires_the_mark_received_with_the_instruction(self):
        from PIL import Image, ImageDraw
        draft, apply = self.signature_request()
        path = Path(apply["image"])
        missing = dict(apply)
        del missing["image_sha256"]
        with self.assertRaises(Rejected):
            local.execute(missing)
        other = Image.new("RGB", (380, 120), "white")
        ImageDraw.Draw(other).line([(70, 10), (230, 60)], width=5, fill="black")
        other.save(path)
        with self.assertRaisesRegex(Rejected, "changed_image"):
            local.execute(apply)
        self.assertFalse(PdfReader(draft["pdf"]).pages[-1].images)
        self.assertNotIn(apply["image_sha256"], str(self.stored()))

    def test_signature_refuses_swapped_files_cancel_and_expiry(self):
        draft, apply = self.signature_request()
        self.file.write_bytes(b"edited")
        with self.assertRaisesRegex(Rejected, "preview_changed"):
            local.execute(apply)
        self.file.write_bytes(b"draft")
        Path(draft["pdf"]).write_bytes(b"other document")
        with self.assertRaisesRegex(Rejected, "preview_changed"):
            local.execute(apply)
        self.call("cancel_preview", case_id=draft["case_id"])
        with self.assertRaises(Rejected):
            local.execute(apply)
        self.assertFalse(Path(draft["pdf"]).exists())
        fresh, apply = self.signature_request()
        signed = local.execute(apply)
        Path(signed["pdf"]).write_bytes(b"replaced")
        with self.assertRaisesRegex(Rejected, "preview_changed"):
            self.call("claim", case_id=signed["case_id"], report=self.report,
                      approval=signed["approval_text"], digest=signed["digest"])
        expired, other = self.signature_request()
        with patch.object(local, "now", return_value=local.now() + timedelta(minutes=16)):
            with self.assertRaises(Rejected):
                local.execute(other)
            self.call("list")
        for doc in (fresh, expired, signed):
            self.assertFalse(Path(doc["pdf"]).exists())

    def test_signature_checks_pdf_after_processing_inputs(self):
        draft, apply = self.signature_request()
        read_mark = local.read_mark

        def change_preview(*args):
            image = read_mark(*args)
            Path(draft["pdf"]).write_bytes(b"edited")
            return image

        with patch.object(local, "read_mark", side_effect=change_preview):
            with self.assertRaisesRegex(Rejected, "preview_changed"):
                local.execute(apply)
        self.assertEqual(Path(draft["pdf"]).read_bytes(), b"edited")

        _, apply = self.signature_request()
        signed = local.execute(apply)
        validate = local.validate_report

        def change_outgoing(*args):
            evidence = validate(*args)
            Path(signed["pdf"]).write_bytes(b"edited")
            return evidence

        with patch.object(local, "validate_report", side_effect=change_outgoing):
            with self.assertRaisesRegex(Rejected, "preview_changed"):
                self.call("claim", case_id=signed["case_id"], report=self.report,
                          approval=signed["approval_text"], digest=signed["digest"])
        self.assertEqual(self.call("show", case_id=signed["case_id"])["status"], "preview")

    def test_signature_checks_format_content_and_single_use(self):
        from PIL import Image
        draft, apply = self.signature_request()
        path = Path(apply["image"])
        image = path.read_bytes()
        for data in (b"not an image", b"x" * (4 * 1024 * 1024 + 1)):
            path.write_bytes(data)
            with self.assertRaises(Rejected):
                local.execute(apply | {"image_sha256": hashlib.sha256(data).hexdigest()})
        for mode, fill in (("RGB", "white"), ("RGBA", (0, 0, 0, 0))):
            Image.new(mode, (200, 80), fill).save(path)
            with self.assertRaisesRegex(Rejected, "invalid_image"):
                local.execute(apply | {"image_sha256": hashlib.sha256(path.read_bytes()).hexdigest()})
        path.write_bytes(image)
        with ThreadPoolExecutor(max_workers=2) as pool:
            results = list(pool.map(self.run_cli, [apply, apply]))
        self.assertEqual(sum("pdf" in result for result in results), 1)
        signed = next(result for result in results if "pdf" in result)
        self.call("cancel_preview", case_id=draft["case_id"])
        self.assertFalse(Path(signed["pdf"]).exists())
        self.assertEqual(path.read_bytes(), image)

    def test_signature_cannot_move_to_another_pdf_or_appear_as_evidence(self):
        first, apply = self.signature_request()
        second, other = self.signature_request()
        self.assertNotEqual(first["document_code"], second["document_code"])
        with self.assertRaisesRegex(Rejected, "signature_mismatch"):
            local.execute(other | {"authorization": apply["authorization"]})
        self.file.write_bytes(Path(apply["image"]).read_bytes())
        _, request = self.signature_request()
        with self.assertRaisesRegex(Rejected, "signature_in_evidence"):
            local.execute(request)

    def test_signature_photo_has_no_metadata_and_delete_cleans_the_pdf(self):
        from PIL import Image
        self.report.update(channel="email", to="office@example.invalid")
        self.report["fields"]["subject"] = "Example"
        draft, apply = self.signature_request(saved=True)
        path = Path(apply["image"])
        with Image.open(path) as mark:
            photo = self.home / "cropped.jpg"
            exif = Image.Exif()
            exif[315] = "private-photo-owner"
            mark.save(photo, exif=exif)
        signed = local.execute(apply | {"image": str(photo),
                                        "image_sha256": hashlib.sha256(photo.read_bytes()).hexdigest()})
        self.assertNotIn(b"private-photo-owner", Path(signed["pdf"]).read_bytes())
        embedded = PdfReader(signed["pdf"]).pages[-1].images[0].image
        self.assertFalse(embedded.getexif())
        stored = self.stored()["cases"][draft["case_id"]]
        for value in (str(photo), draft["document_code"], draft["signature_text"]):
            self.assertNotIn(value, str(stored))
        self.call("delete_case", case_id=draft["case_id"], confirm=True)
        self.assertTrue(photo.is_file())
        for doc in (draft, signed):
            self.assertFalse(Path(doc["pdf"]).exists())

    def test_signature_rejects_animation_and_oversized_pixels(self):
        from PIL import Image
        _, apply = self.signature_request()
        path = Path(apply["image"])
        with Image.open(path) as mark:
            original = mark.copy()
        original.save(path, save_all=True, append_images=[Image.new("RGB", original.size)])
        with self.assertRaisesRegex(Rejected, "invalid_image"):
            local.execute(apply | {"image_sha256": hashlib.sha256(path.read_bytes()).hexdigest()})
        original.resize((3001, 2000)).save(path)
        with self.assertRaisesRegex(Rejected, "invalid_image"):
            local.execute(apply | {"image_sha256": hashlib.sha256(path.read_bytes()).hexdigest()})

    def test_signature_belongs_on_last_page_and_never_approves_manual_filing(self):
        self.report.update(channel="manual", lang="en")
        self.report["fields"]["message"] = "One line.\n" * 140 + "Last line."
        draft, apply = self.signature_request()
        signed = local.execute(apply)
        pages = PdfReader(signed["pdf"]).pages
        self.assertGreater(len(pages), 1)
        self.assertEqual(sum(len(p.images) for p in pages), 1)
        self.assertEqual(len(pages[-1].images), 1)
        self.assertIn("Signature", pages[-1].extract_text())
        self.assertNotIn("approval_text", signed)
        handoff = self.call("handoff", case_id=draft["case_id"])
        self.assertEqual(handoff["status"], "handoff")

    def preview(self, saved=True, view="pdf"):
        self.draft = self.call("preview", report=self.report, save_case=saved, view=view)
        self.key = self.draft["case_id"]
        self.pdf = Path(self.draft["pdf"]) if "pdf" in self.draft else None
        digest = self.draft["digest"]
        self.claim = dict(op="claim", case_id=self.key, report=self.report,
                          digest=digest, approval=self.draft.get("approval_text", ""))

    def stored(self):
        data = (self.folder / "records").read_bytes()
        if os.name == "nt":
            self.assertNotIn(b'"cases"', data)
        else:
            self.assertEqual(self.folder.stat().st_mode & 0o777, 0o700)
            for path in self.folder.iterdir():
                self.assertEqual(path.stat().st_mode & 0o777, 0o600)
        return json.loads(protect(data, decrypt=True))

    def test_preview_text_and_minimal_history(self):
        self.preview()
        text = PdfReader(self.pdf).pages[0].extract_text()
        for value in ("Не е подадено", "Паркиране", "Тестова служба", "Demo", "test.txt",
                      self.report["url"], *self.report["fields"].values(),
                      hashlib.sha256(self.file.read_bytes()).hexdigest()):
            self.assertIn(value, text)
        self.assertNotIn(str(self.home), text)
        state = self.stored()
        self.assertFalse(state["profile"])
        saved = json.dumps(state, ensure_ascii=False)
        for value in ("sender@example.invalid", "Тестов сигнал", "Demo", "test.txt"):
            self.assertNotIn(value, saved)

    def test_long_english_preview(self):
        self.report.update(channel="email", to="office@example.invalid", lang="en")
        self.report["fields"].update(subject="Draft", message="Wide " * 2000 + "W" * 250 + "End.")
        self.preview()
        pages = PdfReader(self.pdf).pages
        self.assertGreater(len(pages), 1)
        self.assertIn("office@example.invalid", pages[0].extract_text())
        self.assertIn("End.", pages[-1].extract_text())
        for i, page in enumerate(pages, start=1):
            self.assertIn(f"Page {i}", page.extract_text())
            self.assertIn("Not submitted", page.extract_text())
        self.report["to"] = "elsewhere@example.invalid"
        with self.assertRaisesRegex(Rejected, "preview_changed"):
            local.execute(self.claim)

    def test_claim_binds_exact_report_and_evidence(self):
        self.preview()
        self.assertRegex(self.draft["approval_text"], r"^ИЗПРАТИ [0-9A-F]{10}$")
        for key, value in (("approval", "yes"), ("digest", "0" * 64)):
            with self.assertRaisesRegex(Rejected, "approval_mismatch"):
                local.execute(self.claim | {key: value})
        for key, other in (("url", "https://example.invalid/other"), ("recipient", "Other"),
                           ("fields", {"message": "Changed"}), ("account", "Second"),
                           ("topic", "food"), ("lang", "en"), ("attachments", [])):
            with self.subTest(key=key), self.assertRaisesRegex(Rejected, "preview_changed"):
                local.execute(self.claim | {"report": self.report | {key: other}})
        self.file.write_bytes(b"other")
        with self.assertRaisesRegex(Rejected, "preview_changed"):
            local.execute(self.claim)
        self.file.write_bytes(b"draft")
        self.pdf.write_bytes(b"changed")
        with self.assertRaisesRegex(Rejected, "preview_changed"):
            local.execute(self.claim)
        with self.assertRaisesRegex(Rejected, "preview_changed"):
            self.call("handoff", case_id=self.key)

    def test_on_site_review_binds_the_same_inputs_without_a_pdf(self):
        self.report["lang"] = "en"
        with patch("local.preview_pdf", side_effect=AssertionError):
            self.preview(view="form")
        self.assertRegex(self.draft["approval_text"], r"^SEND [0-9A-F]{10}$")
        self.assertNotIn("pdf", self.draft)
        first = self.claim["approval"]
        self.preview(view="form")
        with self.assertRaisesRegex(Rejected, "approval_mismatch"):
            local.execute(self.claim | {"approval": first})
        with self.assertRaisesRegex(Rejected, "preview_changed"):
            local.execute(self.claim | {"report": self.report | {"account": "Other"}})
        self.assertEqual(local.execute(self.claim)["status"], "pending")
        self.report["channel"] = "manual"
        with self.assertRaises(Rejected):
            self.preview(view="form")

    def test_on_site_review_expires_and_temporary_records_clear(self):
        self.preview(saved=False, view="form")
        with patch.object(local, "now", return_value=local.now() + timedelta(minutes=16)):
            self.call("list")
            self.assertNotIn(self.key, self.stored()["cases"])
            with self.assertRaises(Rejected):
                local.execute(self.claim)

    def test_cancel_before_edit_retires_only_that_preview(self):
        self.preview()
        old, old_pdf = self.claim, self.pdf
        self.report = self.report | {"fields": {"message": "Another case"}}
        self.preview(view="form")
        other = self.claim
        key = old["case_id"]
        self.assertEqual(self.call("cancel_preview", case_id=key),
                         {"case_id": key, "status": "cancelled"})
        self.assertTrue(old_pdf.is_file())
        saved = self.call("show", case_id=key)
        self.assertEqual([step["status"] for step in saved["history"]], ["preview", "cancelled"])
        self.assertEqual(local.execute(other)["status"], "pending")
        with self.assertRaises(Rejected):
            self.call("preview", report={}, save_case=True)
        for action in (old, {"op": "handoff", "case_id": key}):
            with self.assertRaisesRegex(Rejected, "preview_unavailable"):
                local.execute(action)

        # Restoring the original text still needs the new approval.
        self.report = old["report"]
        self.preview(view="form")
        with self.assertRaisesRegex(Rejected, "approval_mismatch"):
            local.execute(self.claim | {"approval": old["approval"]})
        self.assertEqual(local.execute(self.claim)["status"], "pending")
        with patch.object(local, "now", return_value=local.now() + timedelta(minutes=16)):
            self.assertEqual(self.call("show", case_id=key)["status"], "cancelled")
            self.assertFalse(old_pdf.exists())
            self.assertTrue(self.file.is_file())

    def test_cancel_temporary_preview_keeps_no_history(self):
        self.preview(False, view="form")
        self.call("cancel_preview", case_id=self.key)
        self.assertFalse(self.call("list")["cases"])
        with self.assertRaisesRegex(Rejected, "preview_unavailable"):
            local.execute(self.claim)
        with patch.object(local, "now", return_value=local.now() + timedelta(minutes=15)):
            self.call("list")
            self.assertFalse(self.stored()["cases"])

    def test_interrupted_cancel_requires_a_status_check(self):
        self.preview()
        with patch("private_files.write_private", side_effect=OSError):
            with self.assertRaises(OSError):
                self.call("cancel_preview", case_id=self.key)
        self.assertEqual(self.call("show", case_id=self.key)["status"], "preview")
        self.assertTrue(self.pdf.is_file())
        self.pdf.write_bytes(b"edited")
        self.call("cancel_preview", case_id=self.key)
        self.assertEqual(self.call("show", case_id=self.key)["status"], "cancelled")
        with self.assertRaisesRegex(Rejected, "preview_unavailable"):
            local.execute(self.claim)

    def test_cancel_cannot_undo_a_possible_attempt(self):
        self.preview()
        self.call("handoff", case_id=self.key)
        prior = self.key
        for status in ("handoff", "uncertain", "sent", "registered"):
            with self.subTest(status=status):
                if status != "handoff":
                    refs = {"registration": "EXAMPLE-1"} if status == "registered" else {}
                    self.call("update", case_id=prior, source="user", status=status, **refs)
                with self.assertRaisesRegex(Rejected, "preview_unavailable"):
                    self.call("cancel_preview", case_id=prior)
                self.assertEqual(self.call("show", case_id=prior)["status"], status)
                self.preview(view="form")
                with self.assertRaisesRegex(Rejected, "check_existing_case"):
                    local.execute(self.claim)

    def test_cancel_and_claim_cannot_both_succeed(self):
        self.preview(view="form")
        cancel = {"op": "cancel_preview", "case_id": self.key}
        with ThreadPoolExecutor(max_workers=2) as pool:
            claim_result, cancel_result = pool.map(self.run_cli, [self.claim, cancel])
        final = self.call("show", case_id=self.key)["status"]
        self.assertIn(final, ("cancelled", "pending"))
        success = {"status": final, "case_id": self.key}
        failure = {"error": "preview_unavailable"}
        expected = (success, failure) if final == "pending" else (failure, success)
        self.assertEqual((claim_result, cancel_result), expected)

    def test_simultaneous_claims_and_duplicate_preview(self):
        self.preview()
        with ThreadPoolExecutor(max_workers=2) as pool:
            result = list(pool.map(self.run_cli, [self.claim, self.claim]))
        self.assertCountEqual(result, [{"status": "pending", "case_id": self.key},
                                       {"error": "preview_unavailable"}])
        self.assertEqual(self.run_cli(self.claim), {"error": "preview_unavailable"})
        self.call("update", case_id=self.key, status="uncertain", source="user")
        self.report.update(lang="en")
        self.preview()
        with self.assertRaisesRegex(Rejected, "check_existing_case"):
            local.execute(self.claim)

    def test_temporary_attempt_survives_review_expiry(self):
        for method in ("claim", "handoff"):
            first = local.now()
            with self.subTest(method=method), patch.object(local, "now", return_value=first) as clock:
                self.preview(False)
                original, key, pdf = self.claim, self.key, self.pdf
                clock.return_value = first + timedelta(minutes=5)
                self.preview(False, view="form")
                clock.return_value = first + timedelta(minutes=14, seconds=59)
                if method == "claim":
                    local.execute(original)
                else:
                    self.call("handoff", case_id=key)
                for seconds in (900, 1199):
                    clock.return_value = first + timedelta(seconds=seconds)
                    self.assertFalse(self.call("list")["cases"])
                    self.assertFalse(pdf.exists())
                    self.assertNotIn("digest", self.stored()["cases"][key])
                    with self.assertRaisesRegex(Rejected, "check_existing_case"):
                        local.execute(self.claim)
                clock.return_value = first + timedelta(minutes=29, seconds=59)
                self.call("list")
                self.assertFalse(self.stored()["cases"])

    def test_changing_only_account_label_never_allows_a_duplicate(self):
        self.preview(view="form")
        local.execute(self.claim)
        self.report["account"] = "Personal"
        self.preview(view="form")
        with self.assertRaisesRegex(Rejected, "check_existing_case"):
            local.execute(self.claim)

    def test_expiry_temporary_draft_and_saved_history(self):
        self.preview(False)
        temp_key, temp_pdf = self.key, self.pdf
        self.assertFalse(self.call("list")["cases"])
        self.assertNotIn("recipient", self.stored()["cases"][temp_key])
        self.preview()
        future = local.now() + timedelta(minutes=15)
        with patch.object(local, "now", return_value=future):
            with self.assertRaises(Rejected):
                local.execute(self.claim)
            self.assertEqual(self.call("show", case_id=self.key)["status"], "expired")
            self.assertNotIn(temp_key, self.stored()["cases"])
            self.assertFalse(temp_pdf.exists())
            self.assertFalse(self.pdf.exists())

    def test_expired_temporary_case_can_be_deleted_directly(self):
        self.preview(False)
        with patch.object(local, "now", return_value=local.now() + timedelta(minutes=16)):
            self.call("delete_case", case_id=self.key, confirm=True)
            self.assertFalse(self.pdf.exists())
            self.assertNotIn(self.key, self.stored()["cases"])

    def test_temporary_claim_does_not_create_history(self):
        self.preview(False)
        self.assertEqual(local.execute(self.claim)["status"], "pending")
        self.assertFalse(self.call("list")["cases"])
        self.assertNotIn("history", self.call("show", case_id=self.key))
        with self.assertRaises(Rejected):
            self.call("update", case_id=self.key, source="portal", status="sent")
        with self.assertRaises(Rejected):
            local.execute(self.claim)

    def test_optional_follow_up_after_temporary_or_independent_filing(self):
        details = {key: self.report[key] for key in ("topic", "recipient", "url")}
        details.update(status="registered", source="portal", registration="SAMPLE-1",
                       reported_on="2025-11-01", consent=True)
        self.preview(False, view="form")
        with self.assertRaisesRegex(Rejected, "save_unavailable"):
            self.call("save_outcome", case_id=self.key, **details)
        local.execute(self.claim)
        with self.assertRaisesRegex(Rejected, "permission_required"):
            self.call("save_outcome", case_id=self.key, **(details | {"consent": False}))
        self.assertFalse(self.call("list")["cases"])
        with self.assertRaisesRegex(Rejected, "office_mismatch"):
            self.call("save_outcome", case_id=self.key, **(details | {"topic": "tax"}))
        saved = self.call("save_outcome", case_id=self.key, **details)
        self.assertEqual(saved, {"case_id": self.key, "status": "registered"})
        with self.assertRaises(Rejected):
            self.call("save_outcome", case_id=self.key, **details)
        with patch.object(local, "now", return_value=local.now() + timedelta(days=1)):
            self.preview(False, view="form")
            with self.assertRaisesRegex(Rejected, "check_existing_case"):
                local.execute(self.claim)
        details.update(registration="SAMPLE-2", topic="tax")
        for change in ({"consent": False}, {"url": "https://example.invalid/?id=123"},
                       {"registration": ""}, {"status": "pending"}, {"fields": {}},
                       {"topic": "other"}, {"reported_on": "3000-02-01"}):
            with self.assertRaises(Rejected):
                self.call("save_outcome", **(details | change))
        other = self.call("save_outcome", **details)
        self.assertEqual(len(self.call("list")["cases"]), 2)
        for result in (saved, other):
            key = result["case_id"]
            case = self.call("show", case_id=key)
            self.assertEqual(case["reported_on"], "2025-11-01")
            self.assertEqual([x["status"] for x in case["history"]], ["registered"])
            self.assertTrue(case["follow_up_only"])
            with self.assertRaises(Rejected):
                self.call("handoff", case_id=key)
            with self.assertRaises(Rejected):
                local.execute(self.claim | {"case_id": key})
            with self.assertRaisesRegex(Rejected, "count_unavailable"):
                self.call("prepare_count", case_id=key, consent=True, outcome="submitted_with_receipt")
            start = (local.now() + timedelta(days=1)).strftime(local.UTC)
            result = self.call("reminder", case_id=key, interval_days=7, consent=True,
                               start=start, end=start)
            self.assertTrue(Path(result["ics"]).is_file())
            self.call("update", case_id=key, status="closed", source="user")
        self.assertFalse(list(self.folder.glob("*.pdf")))

    def test_unreadable_state_blocks_filing_and_is_not_replaced(self):
        self.preview()
        path = self.folder / "records"
        path.write_bytes(b"invalid")
        result = self.run_cli(self.claim)
        self.assertEqual(set(result), {"error"})
        self.assertEqual(path.read_bytes(), b"invalid")

    def test_private_font_path_must_be_local(self):
        for font in ("relative.ttf", "https://example.invalid/font.ttf"):
            with self.assertRaises(Rejected):
                self.call("preview", report=self.report, save_case=False, font=font)

    def test_failed_record_write_does_not_leave_a_pdf(self):
        self.call("list")
        original = (self.folder / "records").read_bytes()

        def fail_records(path, data):
            if path.name == "records":
                raise OSError("Test record error")
            return write_private(path, data)

        with patch("private_files.write_private", side_effect=fail_records):
            with self.assertRaises(OSError):
                self.preview(False)
        self.assertEqual((self.folder / "records").read_bytes(), original)
        self.assertFalse(list(self.folder.glob("*.pdf")))

    def test_refuse_a_home_in_a_checkout(self):
        (self.home / ".git").mkdir()
        with self.assertRaisesRegex(Rejected, "unsafe_path"):
            self.preview(False)
        self.assertFalse(self.folder.exists())

    def test_manual_handoff_and_references(self):
        self.report.update(topic="tax")
        with self.assertRaisesRegex(Rejected, "manual_only"):
            self.preview()
        self.report.update(channel="manual")
        self.preview()
        self.assertNotIn("approval_text", self.draft)
        with self.assertRaisesRegex(Rejected, "manual_only"):
            local.execute(self.claim)
        self.call("handoff", case_id=self.key)
        with self.assertRaises(Rejected):
            self.call("handoff", case_id=self.key)
        args = {"case_id": self.key, "source": "paper"}
        self.call("update", **args, status="sent")
        self.call("update", **args, status="confirmed", receipt="DEMO-1")
        with self.assertRaises(Rejected):
            self.call("update", **args, status="registered")
        self.call("update", **args, status="registered", registration="TEST-2/3")
        self.call("update", **args, status="registered", registration="TEST-2/4")
        with self.assertRaises(Rejected):
            self.call("update", **args, status="sent")
        self.call("update", **args, status="closed")
        case = self.call("show", case_id=self.key)
        self.assertEqual(case["registration"], "TEST-2/4")
        self.assertEqual(case["receipt"], "DEMO-1")
        self.assertEqual([x["status"] for x in case["history"]],
                         ["preview", "handoff", "sent", "confirmed", "registered",
                          "registered", "closed"])
        self.assertNotIn("receipt", self.call("list")["cases"][0])

    def test_one_decision_to_send_with_or_without_a_count(self):
        day = local.sofia_day(local.now()).isoformat()
        for include in (False, True):
            with self.subTest(include=include):
                draft = self.call("preview", report=self.report, save_case=True,
                                  view="form", count_for="municipality")
                key = draft["case_id"]
                self.assertEqual(draft["count_for"], "municipality")
                self.assertIn("ПРЕБРОЙ", draft["approval_text"])
                self.assertEqual(draft["send_only_text"], "САМО ИЗПРАТИ " + draft["digest"][:10].upper())
                for ambiguous in ("Да", "ИЗПРАТИ " + draft["digest"][:10].upper()):
                    with self.assertRaises(Rejected):
                        self.call("claim", case_id=key, report=self.report,
                                  digest=draft["digest"], approval=ambiguous)
                approve = draft["approval_text" if include else "send_only_text"]
                claim = self.call("claim", case_id=key, report=self.report,
                                  digest=draft["digest"], approval=approve)
                self.assertEqual(claim["status"], "pending")
                self.assertEqual(claim.get("count_for"), "municipality" if include else None)
                args = dict(case_id=key, consent=True, outcome="submitted", submitted_on=day)
                with self.assertRaises(Rejected):
                    self.call("prepare_count", **args)
                self.call("update", case_id=key, source="portal", status="sent")
                with self.assertRaises(Rejected):
                    self.call("prepare_count", **args, verified_status="confirmed")
                if include:
                    for bad in (dict(consent=False), dict(submitted_on="1999-02-29"),
                                dict(submitted_on="9999-12-31"), dict(submitted_on=day + " 12:00")):
                        with self.assertRaises(Rejected):
                            self.call("prepare_count", **(args | bad))
                    self.assertEqual(self.call("prepare_count", **args), {
                        "outcome": "submitted", "consent": True,
                        "authority": "municipality", "submitted_on": day
                    })
                    self.call("confirm_count", case_id=key, outcome="submitted")
                    self.call("update", case_id=key, status="confirmed", source="portal")
                    late = {"outcome": "receipt_for_previous", "consent": True}
                    with self.assertRaises(Rejected):
                        self.call("prepare_count", case_id=key, submitted_on=day, **late)
                    self.assertEqual(self.call("prepare_count", case_id=key, **late), late)
                else:
                    with self.assertRaises(Rejected):
                        self.call("prepare_count", case_id=key, consent=True, outcome="submitted")
                with self.assertRaises(Rejected):
                    self.call("prepare_count", **args)
                self.call("delete_case", case_id=key, confirm=True)

    def test_temporary_signature_count_needs_its_own_final_choice_and_verified_outcome(self):
        draft, apply = self.signature_request(count_for="police")
        key = draft["case_id"]
        self.assertNotIn("approval_text", draft)
        signed = local.execute(apply)
        args = dict(case_id=key, consent=True, outcome="submitted_with_receipt",
                    submitted_on=local.sofia_day(local.now()).isoformat())
        with self.assertRaises(Rejected):
            self.call("prepare_count", **args, verified_status="confirmed")
        self.call("claim", case_id=key, report=self.report, digest=signed["digest"],
                  approval=signed["approval_text"])
        for status in ("handoff", "pending", "uncertain", "sent", None):
            with self.assertRaises(Rejected):
                self.call("prepare_count", **args, verified_status=status)
        with self.assertRaises(Rejected):
            self.call("prepare_count", **args)
        payload = self.call("prepare_count", **args, verified_status="confirmed")
        self.assertEqual(payload, {"outcome": "submitted_with_receipt", "consent": True,
                                   "authority": "police", "submitted_on": args["submitted_on"]})
        with self.assertRaises(Rejected):
            self.call("prepare_count", **args, verified_status="confirmed")
        self.call("confirm_count", case_id=key, outcome=args["outcome"])
        with self.assertRaises(Rejected):
            self.call("prepare_count", **args, verified_status="registered")
        self.assertEqual(self.call("list")["cases"], [])

    def test_no_grouped_count_for_custom_office_names_or_manual_submissions(self):
        for value in ("Example Town", "000", None, {}, 1):
            with self.assertRaises(Rejected):
                self.call("preview", report=self.report, save_case=True, view="form", count_for=value)
        with self.assertRaises(Rejected):
            self.call("preview", report=dict(self.report, channel="manual"), save_case=True,
                      count_for="nap")
        draft = self.call("preview", report=self.report, save_case=True, view="form", count_for="police")
        key = draft["case_id"]
        self.call("handoff", case_id=key)
        self.call("update", case_id=key, status="sent", source="user")
        with self.assertRaises(Rejected):
            self.call("prepare_count", case_id=key, outcome="submitted", consent=True,
                      submitted_on=local.sofia_day(local.now()).isoformat())

    def test_parallel_temporary_count_exposes_only_the_four_public_fields_once(self):
        draft = self.call("preview", report=self.report, save_case=False,
                          view="form", count_for="rzi")
        key = draft["case_id"]
        self.call("claim", case_id=key, report=self.report, digest=draft["digest"],
                  approval=draft["approval_text"])
        day = local.sofia_day(local.now()).isoformat()
        public = dict(outcome="submitted_with_receipt", consent=True, submitted_on=day)
        request = dict(op="prepare_count", case_id=key, verified_status="registered", **public)
        with ThreadPoolExecutor(max_workers=2) as pool:
            results = list(pool.map(self.run_cli, [request, request]))
        self.assertCountEqual(results, [dict(authority="rzi", **public), {"error": "count_unavailable"}])
        self.assertEqual(self.run_cli(request), {"error": "count_unavailable"})
        self.assertEqual(self.call("list"), {"cases": []})

    def test_count_never_uses_the_old_payload_for_a_new_send_or_a_handoff(self):
        for action in ("claim", "handoff", "legacy_handoff"):
            with self.subTest(action=action):
                self.report["fields"]["message"] = "Test " + action
                self.preview(view="form")
                if action == "claim":
                    local.execute(self.claim)
                else:
                    self.call("handoff", case_id=self.key)
                if action == "legacy_handoff":
                    with local.locked_store() as (_, state, _):
                        state["cases"][self.key].pop("count_approved", None)
                self.call("update", case_id=self.key, source="user", status="registered",
                          registration="DEMO")
                with self.assertRaisesRegex(Rejected, "count_unavailable"):
                    self.call("prepare_count", case_id=self.key, outcome="submitted_with_receipt",
                              consent=True)

    def test_count_uses_the_bulgarian_day_of_the_send_in_winter_and_summer(self):
        for instant, day, wrong_day in (
            ("2026-12-15T21:59:59Z", "2026-12-15", "2026-12-16"),
            ("2026-12-15T22:00:00Z", "2026-12-16", "2026-12-15"),
            ("2026-07-15T20:59:59Z", "2026-07-15", "2026-07-16"),
            ("2026-07-15T21:00:00Z", "2026-07-16", "2026-07-15"),
            ("2026-03-29T21:00:00Z", "2026-03-30", "2026-03-29"),
            ("2026-10-25T21:59:59Z", "2026-10-25", "2026-10-26"),
        ):
            at = datetime.fromisoformat(instant)
            with self.subTest(instant=instant), patch.object(local, "now", return_value=at):
                self.report["fields"]["message"] = "Test " + instant
                with patch.object(local, "now", return_value=at - timedelta(minutes=5)):
                    draft = self.call("preview", report=self.report, save_case=True,
                                      view="form", count_for="municipality")
                key = draft["case_id"]
                self.call("claim", case_id=key, report=self.report, digest=draft["digest"],
                          approval=draft["approval_text"])
                self.call("update", case_id=key, source="portal", status="sent")
                args = dict(case_id=key, outcome="submitted", consent=True)
                with self.assertRaisesRegex(Rejected, "invalid_date"):
                    self.call("prepare_count", **args, submitted_on=wrong_day)
                payload = self.call("prepare_count", **args, submitted_on=day)
                self.assertEqual(payload["submitted_on"], day)

    def test_legacy_saved_claim_is_counted_once_only_after_consent_and_real_status(self):
        self.preview(view="form")
        args = {"case_id": self.key, "outcome": "submitted"}
        with self.assertRaises(Rejected):
            self.call("prepare_count", **args, consent=True)
        local.execute(self.claim)
        # Older saved claims have a pending step but no combined choice.
        with local.locked_store() as (_, state, _):
            state["cases"][self.key].pop("count_approved", None)
        self.call("update", case_id=self.key, source="user", status="uncertain")
        with self.assertRaises(Rejected):
            self.call("prepare_count", **args, consent=True)
        self.call("update", case_id=self.key, source="email", status="sent")
        with self.assertRaises(Rejected):
            self.call("prepare_count", **args, consent=False)
        with self.assertRaises(Rejected):
            self.call("confirm_count", **args)
        payload = self.call("prepare_count", **args, consent=True)
        self.assertEqual(payload, {"outcome": "submitted", "consent": True})
        with self.assertRaises(Rejected):
            self.call("prepare_count", **args, consent=True)
        self.assertIn("count_attempt", self.call("show", case_id=self.key))
        self.call("confirm_count", **args)
        self.call("update", case_id=self.key, source="portal", status="confirmed")
        with self.assertRaises(Rejected):
            self.call("prepare_count", case_id=self.key, outcome="submitted_with_receipt", consent=True)
        args["outcome"] = "receipt_for_previous"
        self.call("prepare_count", **args, consent=True)
        self.call("confirm_count", **args)
        with self.assertRaises(Rejected):
            self.call("prepare_count", **args, consent=True)

    def test_concurrent_combined_count_keeps_only_one_attempt(self):
        draft = self.call("preview", report=self.report, save_case=True,
                          view="form", count_for="municipality")
        key = draft["case_id"]
        self.call("claim", case_id=key, report=self.report, digest=draft["digest"],
                  approval=draft["approval_text"])
        self.call("update", case_id=key, source="portal", status="registered", registration="DEMO")
        public = dict(outcome="submitted_with_receipt", consent=True,
                      submitted_on=local.sofia_day(local.now()).isoformat())
        request = dict(op="prepare_count", case_id=key, **public)
        with ThreadPoolExecutor(max_workers=2) as pool:
            result = list(pool.map(self.run_cli, [request, request]))
        self.assertCountEqual(result, [dict(authority="municipality", **public), {"error": "count_unavailable"}])
        self.call("confirm_count", case_id=key, outcome=public["outcome"])
        self.assertEqual(self.run_cli(request), {"error": "count_unavailable"})

    def test_profile_consent_whitelist_and_delete(self):
        fields = {"full_name": "Example Person", "email": "example@example.invalid",
                  "phone": "+359 000 000 000", "postal_address": "Sample Street"}
        with self.assertRaises(Rejected):
            self.call("save_profile", fields=fields, consent=1)
        for key in ("password", "captcha", "token", "national_id", "medical_records"):
            with self.assertRaises(Rejected):
                self.call("save_profile", fields=fields | {key: "x"}, consent=True)
        self.call("save_profile", fields=fields, consent=True)
        self.assertEqual(self.stored()["profile"], fields)
        with self.assertRaises(Rejected):
            self.call("read_profile", fields=["full_name"], consent=False)
        self.assertEqual(self.call("read_profile", fields=["email"], consent=True),
                         {"fields": {"email": fields["email"]}})
        self.preview()
        self.assertNotIn(fields["full_name"], PdfReader(self.pdf).pages[0].extract_text())
        self.call("delete_profile", confirm=True)
        self.assertEqual(self.stored()["profile"], {})
        self.assertTrue(self.pdf.exists())

    def test_autofill_needs_a_prior_choice_for_each_field(self):
        fields = {"email": "sender@example.invalid", "full_name": "Example Person"}
        self.assertEqual(self.call("profile_status"), {"saved_fields": [], "auto_fill": []})
        with self.assertRaises(Rejected):
            self.call("save_profile", fields=fields, auto_fill=["phone"], consent=True)
        self.call("save_profile", fields=fields, auto_fill=["email"], consent=True)
        self.assertEqual(self.call("profile_status"),
                         {"saved_fields": ["email", "full_name"], "auto_fill": ["email"]})
        self.assertEqual(self.call("reuse_profile", fields=["email"]),
                         {"fields": {"email": fields["email"]}})
        with self.assertRaisesRegex(Rejected, "permission_required"):
            self.call("reuse_profile", fields=["email", "full_name"])
        self.call("save_profile", fields=fields, consent=True)
        with self.assertRaisesRegex(Rejected, "permission_required"):
            self.call("reuse_profile", fields=["email"])
        self.call("delete_profile", confirm=True)
        self.assertEqual(self.call("profile_status")["auto_fill"], [])

    def test_private_calendar_and_deletion(self):
        self.preview()
        start = local.now() + timedelta(days=1)
        end = start + timedelta(days=28)
        schedule = dict(case_id=self.key, interval_days=7, consent=True,
                        start=start.strftime(local.UTC), end=end.strftime(local.UTC))
        with self.assertRaises(Rejected):
            self.call("reminder", **schedule)
        local.execute(self.claim)
        self.call("update", case_id=self.key, status="registered",
                  source="portal", registration="DEMO-123")
        for edit in ({"consent": False}, {"interval_days": True}, {"interval_days": 0},
                     {"end": local.now().strftime(local.UTC)}):
            with self.assertRaises(Rejected):
                self.call("reminder", **(schedule | edit))
        result = self.call("reminder", **schedule)
        self.assertFalse(result["automatic_checks"])
        path = Path(result["ics"])
        data = path.read_bytes().decode("ascii")
        self.assertIn(f"DTSTART:{start:%Y%m%dT%H%M%SZ}\r\n", data)
        self.assertIn(f"INTERVAL=7;UNTIL={end:%Y%m%dT%H%M%SZ}\r\n", data)
        self.assertIn(result["identifier"], data)
        for item in ("example.invalid", "DEMO-123", "parking", self.key, "sender", "eSignal"):
            self.assertNotIn(item, data)
        self.call("update", case_id=self.key, status="closed", source="portal")
        with self.assertRaises(Rejected):
            self.call("reminder", **schedule)
        with self.assertRaises(Rejected):
            self.call("delete_case", case_id=self.key, confirm=False)
        self.call("delete_case", case_id=self.key, confirm=True)
        self.assertFalse(self.pdf.exists() or path.exists() or self.call("list")["cases"])
        self.assertEqual(self.file.read_bytes(), b"draft")

    def test_invalid_requests_do_not_echo_data(self):
        for raw in (b'{"op":"list","op":"list"}', b'{"bad":"example@example.invalid"',
                    b'x' * 262145, b"\xff", b'{"op":"show","case_id":"../sample"}'):
            result = self.run_cli(raw)
            self.assertEqual(set(result), {"error"})
            self.assertNotIn("example", result["error"])
        self.assertEqual(self.run_cli({"op": "list"}, "extra"), {"error": "invalid_request"})

    def test_reject_unsafe_input(self):
        for edit in ({"url": "http://example.invalid"}, {"url": "https://user@example.invalid"},
                     {"url": "https://example.invalid/?tab=1"}, {"channel": "auto"},
                     {"fields": {"message": "x", "national_id": "x"}},
                     {"fields": {"message": "x", "email": "x@example.invalid\nX: test"}},
                     {"attachments": ["../test.txt"]}, {"attachments": ["https://example.invalid"]},
                     {"attachments": [str(self.home)]}, {"attachments": [str(self.file)] * 11},
                     {"recipient": "Test\u202eX"}, {"account": ""}):
            with self.subTest(edit=edit), self.assertRaises(Rejected):
                self.call("preview", report=self.report | edit, save_case=False)
        self.assertFalse(list(self.folder.glob("*.pdf")))

    def test_linked_files_fail_closed(self):
        alias = self.home / "copy.txt"
        os.link(self.file, alias)
        with self.assertRaisesRegex(Rejected, "unsafe_path"):
            self.preview()
        alias.unlink()
        self.preview()
        self.pdf.unlink()
        os.link(self.file, self.pdf)
        with self.assertRaisesRegex(Rejected, "unsafe_path"):
            self.call("delete_case", case_id=self.key, confirm=True)
        self.assertEqual(self.file.read_bytes(), b"draft")

    @unittest.skipUnless(os.name == "posix", "POSIX permissions and symlinks")
    def test_reject_symlink_and_public_directory(self):
        self.folder.symlink_to(self.home, target_is_directory=True)
        with self.assertRaises(Rejected):
            self.preview()
        self.folder.unlink()
        self.folder.mkdir()
        self.folder.chmod(0o755)
        with self.assertRaises(Rejected):
            self.preview()


if __name__ == "__main__":
    unittest.main()
