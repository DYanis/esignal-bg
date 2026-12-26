"""Offline drafts, one-use approval checks and optional local history."""

import hashlib
import json
import os
import re
import secrets
import sys
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from private_files import Rejected, check_file, encode, locked_store, remove_private, require
from report_pdf import FIELDS, TOPICS, document_pdf, preview_pdf


CONTACTS = {"full_name", "email", "phone", "postal_address"}
AUTHORITIES = ("municipality", "police", "kzp", "nap", "kzk", "rzi", "bfsa", "other")
DNS = r"(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}"
UTC = "%Y-%m-%dT%H:%M:%SZ"
OPS = {
    "preview": ("report save_case", "font view count_for"),
    "preview_signature": ("report save_case image_allowed", "font signature_language count_for"),
    "add_signature": ("case_id report digest image image_sha256 authorization", "font"),
    "claim": ("case_id report digest approval", ""),
    "handoff": ("case_id", ""),
    "cancel_preview": ("case_id", ""),
    "list": ("", ""),
    "show": ("case_id", ""),
    "update": ("case_id status source", "receipt registration"),
    "save_outcome": ("topic recipient url status source consent", "case_id receipt registration reported_on"),
    "delete_case": ("case_id confirm", ""),
    "prepare_count": ("case_id outcome consent", "submitted_on verified_status"),
    "confirm_count": ("case_id outcome", ""),
    "save_profile": ("fields consent", "auto_fill"),
    "read_profile": ("fields consent", ""),
    "reuse_profile": ("fields", ""),
    "profile_status": ("", ""),
    "delete_profile": ("confirm", ""),
    "reminder": ("case_id start end interval_days consent", ""),
}
OUTCOMES = {"uncertain", "sent", "confirmed", "registered", "closed"}
NEXT = {
    "pending": OUTCOMES,
    "handoff": OUTCOMES,
    "uncertain": OUTCOMES - {"uncertain"},
    "sent": {"confirmed", "registered", "closed"},
    "confirmed": {"registered", "closed"},
    "registered": {"closed"},
}


def now():
    return datetime.now(timezone.utc).replace(microsecond=0)


def sofia_day(instant):
    try:
        return instant.astimezone(ZoneInfo("Europe/Sofia")).date()
    except ZoneInfoNotFoundError:
        # Windows can lack zone data. EU summer time runs between the last
        # Sundays of March and October, with both changes at 01:00 UTC.
        def transition(month):
            last = datetime(instant.year, month, 31, 1, tzinfo=timezone.utc)
            return last - timedelta(days=(last.weekday() + 1) % 7)

        hours = 3 if transition(3) <= instant < transition(10) else 2
        return (instant + timedelta(hours=hours)).date()


def schema(data, required, optional=""):
    require(isinstance(data, dict))
    keys = set(required.split())
    require(keys <= data.keys() <= keys.union(optional.split()))


def text(value, limit, multiline=False):
    require(isinstance(value, str) and 0 < len(value) <= limit and value.strip())
    require(all(c.isprintable() or (multiline and c == "\n") for c in value))
    return value


def email(value):
    require(re.fullmatch(r"[a-zA-Z0-9_+%-]+(?:\.[a-zA-Z0-9_+%-]+)*@" + DNS, text(value, 254)))


def official_page(value):
    address = urlsplit(text(value, 1024))
    require(value.startswith("https://") and re.fullmatch(DNS, address.netloc)
            and not any(c.isspace() or c in "\\#" for c in value)
            and address.query in ("", "tab=0"), "invalid_url")


def validate_fields(fields, profile=False):
    allowed = CONTACTS if profile else FIELDS.keys()
    require(isinstance(fields, dict) and fields and fields.keys() <= allowed)
    require(profile or "message" in fields)
    for name, value in fields.items():
        long = name in ("message", "request")
        text(value, 24000 if long else 500, long)
        if name == "email":
            email(value)
        elif name == "phone":
            require(re.fullmatch(r"\+?[0-9 ()-]{6,30}", value)
                    and 6 <= sum(c.isdigit() for c in value) <= 15)
        elif name == "full_name":
            require(len(value) <= 120 and any(c.isalpha() for c in value)
                    and all(c.isalpha() or c in " .'-’" for c in value))


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def validate_report(report, folder):
    schema(report, "topic lang recipient channel url fields attachments", "to account")
    require(report["topic"] in TOPICS and report["lang"] in ("bg", "en"))
    channel = report["channel"]
    require(channel in ("form", "email", "manual"))
    require(report["topic"] != "tax" or channel == "manual", "manual_only")
    text(report["recipient"], 160)
    if "account" in report:
        text(report["account"], 80)
    official_page(report["url"])
    validate_fields(report["fields"])
    require((channel == "email") == ("to" in report))
    if channel == "email":
        email(report["to"])
        require("subject" in report["fields"])

    paths = report["attachments"]
    require(isinstance(paths, list) and len(paths) <= 10)
    evidence = []
    total = 0
    for value in paths:
        path = Path(text(value, 2048))
        require(folder not in path.parents and path.name.strip(), "unsafe_path")
        info = check_file(path)
        total += info.st_size
        require(info.st_size and total <= 512 * 1024 * 1024, "invalid_size")
        with path.open("rb") as stream:
            require(os.path.samestat(info, os.fstat(stream.fileno())), "changed_evidence")
            digest = hashlib.file_digest(stream, "sha256").hexdigest()
        after = check_file(path)
        require(os.path.samestat(info, after) and info.st_mtime_ns == after.st_mtime_ns
                and info.st_size == after.st_size, "changed_evidence")
        evidence.append({"name": path.name, "size": info.st_size, "sha256": digest})
    return evidence


def fingerprint(report, evidence):
    # Display labels can vary between previews of the same attempt.
    target = report.get("to", report["url"])
    files = sorted(item["sha256"] for item in evidence)
    return sha256(encode([target, report["fields"], files]))


def office_digest(data):
    return sha256(encode([data["topic"], data["recipient"], data["url"]]))


def approval_digest(case, report, evidence):
    parts = [case["case_id"], case["expires_at"], case["saved"],
             report, evidence, case["view"], case.get("pdf_hash")]
    # Older helpers share this folder. They can delete the PDF but must not claim it.
    if "signature" in case:
        parts.extend([case["signature"], case["signature_language"]])
    if "count_for" in case:
        parts.append(case["count_for"])
    return sha256(encode(parts))


def approval_text(case, *, count=False):
    bg = case.get("signature_language", case["lang"]) == "bg"
    if count:
        word = "ИЗПРАТИ И ПРЕБРОЙ АНОНИМНО" if bg else "SEND AND COUNT ANONYMOUSLY"
    elif "count_for" in case:
        word = "САМО ИЗПРАТИ" if bg else "SEND ONLY"
    else:
        word = "ИЗПРАТИ" if bg else "SEND"
    return word + " " + case["digest"][:10].upper()


def add_choices(case, result):
    if case["channel"] == "manual" or case.get("signature") == "required":
        return
    result["approval_text"] = approval_text(case, count="count_for" in case)
    if "count_for" in case:
        result["count_for"] = case["count_for"]
        result["send_only_text"] = approval_text(case)


def signature_text(case):
    code = case["document_code"]
    if case["signature_language"] == "bg":
        return f"Добави този мой подпис само в PDF {code}. Не изпращай сигнала."
    return f"Add my signature only to PDF {code}. Do not send the report."


def change(case, status, source):
    case["status"] = status
    case["updated_at"] = now().strftime(UTC)
    if case["saved"]:
        case["history"].append({"at": case["updated_at"], "status": status, "source": source})


def preview(request, folder, cases, exports):
    saved = request["save_case"]
    require(type(saved) is bool)
    if "font" in request:
        text(request["font"], 2048)
    report = request["report"]
    evidence = validate_report(report, folder)
    view = request.get("view", "pdf")
    require(view in ("pdf", "form"))
    signing = request["op"] == "preview_signature"
    if signing:
        require(request["image_allowed"] is True and report["topic"] not in ("tax", "competition"),
                "signature_unavailable")
        language = request.get("signature_language", report["lang"])
        require(language in ("bg", "en"))
    if view == "form":
        require(report["channel"] == "form" and "font" not in request)
    case_id = uuid.uuid4().hex
    created = now()
    case = {
        "case_id": case_id, "saved": saved, "channel": report["channel"],
        "view": view, "lang": report["lang"],
        "count_approved": False,
        "created_at": created.strftime(UTC),
        "expires_at": (created + timedelta(minutes=15)).strftime(UTC),
        "fingerprint": fingerprint(report, evidence),
    }
    result = {"case_id": case_id, "expires_at": case["expires_at"], "status": "preview"}
    if "count_for" in request:
        require(report["channel"] != "manual" and request["count_for"] in AUTHORITIES)
        case["count_for"] = request["count_for"]
    if view != "form":
        if signing:
            # The pad sees a random matching label, never a case ID or a report hash.
            letters = "ABCDEFGHJKLMNPQRSTUVWXYZ"
            code = "-".join("".join(secrets.choice(letters) for _ in range(4)) for _ in range(3))
            case["signature"] = "required"
            case["signature_language"] = result["signature_language"] = language
            case["document_code"] = result["document_code"] = code
            result["signature_text"] = signature_text(case)
            pdf = document_pdf(report, request.get("font"))
        else:
            pdf = preview_pdf(report, evidence, case_id, request.get("font"))
        path = folder / f"{case_id}.pdf"
        exports[path] = pdf
        case["pdf_hash"] = sha256(pdf)
        result["pdf"] = str(path)
    if saved:
        case.update(topic=report["topic"], recipient=report["recipient"],
                    url=report["url"], history=[])
    else:
        case["office_digest"] = office_digest(report)
    change(case, "preview", "local")
    case["digest"] = approval_digest(case, report, evidence)
    cases[case_id] = case
    result["digest"] = case["digest"]
    add_choices(case, result)
    return result


def read_stable(path, limit, changed, *, private=False):
    info = check_file(path, private=private)
    require(0 < info.st_size <= limit, "invalid_size")
    with path.open("rb") as stream:
        require(os.path.samestat(info, os.fstat(stream.fileno())), changed)
        data = stream.read(limit + 1)
    after = check_file(path, private=private)
    require(os.path.samestat(info, after) and info.st_mtime_ns == after.st_mtime_ns
            and len(data) == info.st_size == after.st_size, changed)
    return data


def check_pdf(folder, case):
    path = folder / (case["case_id"] + ".pdf")
    data = read_stable(path, 16 * 1024 * 1024, "preview_changed", private=True)
    require(sha256(data) == case["pdf_hash"], "preview_changed")
    return str(path)


def read_mark(path, folder, evidence, expected):
    plugin = Path(__file__).resolve().parents[3]
    require(folder not in path.parents and plugin not in path.parents, "unsafe_path")
    data = read_stable(path, 4 * 1024 * 1024, "changed_image")
    require(sha256(data) == expected, "changed_image")
    require(expected not in {file["sha256"] for file in evidence}, "signature_in_evidence")
    return data


def add_signature(request, folder, case, exports):
    require(case["status"] == "preview" and case.get("signature") == "required",
            "signature_unavailable")
    require(request["authorization"] == signature_text(case) and request["digest"] == case["digest"],
            "signature_mismatch")
    report = request["report"]
    evidence = validate_report(report, folder)
    require(approval_digest(case, report, evidence) == case["digest"], "preview_changed")
    check_pdf(folder, case)
    font = text(request["font"], 2048) if "font" in request else None
    require(sha256(document_pdf(report, font)) == case["pdf_hash"], "preview_changed")
    image = read_mark(Path(text(request["image"], 2048)), folder, evidence, request["image_sha256"])
    pdf = document_pdf(report, font, image)
    path = Path(check_pdf(folder, case))
    require(case["created_at"] <= now().strftime(UTC) < case["expires_at"], "expired")
    exports[path] = pdf
    del case["document_code"]
    case["signature"] = "added"
    case["pdf_hash"] = sha256(pdf)
    case["digest"] = approval_digest(case, report, evidence)
    result = {k: case[k] for k in ("case_id", "expires_at", "status", "digest")}
    result["pdf"] = str(path)
    add_choices(case, result)
    return result


def remove_pdf(folder, case):
    remove_private(folder / (case["case_id"] + ".pdf"))
    case.pop("document_code", None)
    case.pop("pdf_hash", None)


def use_preview(request, folder, cases, case):
    require(case["status"] == "preview", "preview_unavailable")
    case_id = case["case_id"]
    if request["op"] == "cancel_preview":
        if "signature" in case:
            remove_pdf(folder, case)
        del case["fingerprint"]
        change(case, "cancelled", "local")
        return {"case_id": case_id, "status": "cancelled"}
    require(case.get("signature") != "required", "signature_required")
    result = {"case_id": case_id}
    status = "handoff"
    if request["op"] == "claim":
        require(case["channel"] != "manual", "manual_only")
        digest = case["digest"]
        include = "count_for" in case and request["approval"] == approval_text(case, count=True)
        require(request["digest"] == digest and (include or request["approval"] == approval_text(case)),
                "approval_mismatch")
        report = request["report"]
        evidence = validate_report(report, folder)
        require(approval_digest(case, report, evidence) == digest, "preview_changed")
        case["count_approved"] = include
        if include:
            result["count_for"] = case["count_for"]
        status = "pending"
    # Check the PDF after reading potentially large attachments.
    if case["view"] != "form":
        pdf = check_pdf(folder, case)
        if case.get("signature") == "added":
            result["report_pdf"] = pdf
    started = now()
    require(case["created_at"] <= started.strftime(UTC) < case["expires_at"], "expired")
    require(not any(other.get("fingerprint") == case["fingerprint"]
                    and other["status"] not in ("preview", "expired") for other in cases.values()),
            "check_existing_case")
    if not case["saved"]:
        # A late claim must outlive the review copy while the host is sending.
        case["discard_at"] = (started + timedelta(minutes=15)).strftime(UTC)
    change(case, status, "local")
    return {**result, "status": status}


def save_outcome(request, cases):
    require(request["topic"] in TOPICS)
    text(request["recipient"], 160)
    official_page(request["url"])
    if "case_id" in request:
        case = cases.get(request["case_id"])
        require(case and not case["saved"] and case["status"] in ("pending", "handoff"),
                "save_unavailable")
        require(case.get("office_digest") == office_digest(request), "office_mismatch")
        del case["office_digest"]
        case.pop("discard_at", None)
    else:
        case = {"case_id": uuid.uuid4().hex, "created_at": now().strftime(UTC)}
    if "reported_on" in request:
        reported = datetime.strptime(request["reported_on"], "%Y-%m-%d").date()
        require(reported.isoformat() == request["reported_on"] and
                reported <= (now() + timedelta(hours=14)).date())
        case["reported_on"] = reported.isoformat()
    case.update(topic=request["topic"], recipient=request["recipient"], url=request["url"],
                saved=True, follow_up_only=True, history=[])
    result = update(request, case)
    cases[case["case_id"]] = case
    return result


def update(request, case):
    status = request["status"]
    source = request["source"]
    require(source in ("user", "portal", "email", "phone", "paper"))
    refs = {key: request[key] for key in ("registration", "receipt") if key in request}
    if request["op"] == "save_outcome":
        require(status in OUTCOMES, "invalid_transition")
    else:
        require(case["saved"] and case["status"] in NEXT, "update_unavailable")
        require(status in NEXT[case["status"]] or (status == case["status"] and
                any(case.get(key) != value for key, value in refs.items())), "invalid_transition")
    for value in refs.values():
        require(re.fullmatch(r"[\w№][\w№ ./()-]*", text(value, 80)))
    require(status != "registered" or "registration" in refs or "registration" in case)
    require("registration" not in refs or status in ("registered", "closed"))
    case.update(refs)
    change(case, status, source)
    return {"case_id": case["case_id"], "status": status}


def local_count(request, case):
    # Reserve once before the public call. A lost reply must never trigger a retry.
    require(not case.get("follow_up_only"), "count_unavailable")
    outcome = request["outcome"]
    if request["op"] == "confirm_count":
        require("count_attempt" in case and case["count_attempt"] == outcome, "count_unavailable")
        case["counted"] = case.pop("count_attempt")
        return {"counted": outcome}

    require("count_attempt" not in case, "count_unavailable")
    previous = case.get("counted")
    status = case["status"]
    grouped = "count_for" in case
    if grouped:
        require(case.get("count_approved") is True, "count_unavailable")
    else:
        # Only earlier helpers saved a claim without a counting choice.
        require("count_approved" not in case, "count_unavailable")
    if case["saved"]:
        require("verified_status" not in request, "count_unavailable")
        claimed = next((step["at"] for step in case["history"] if step["status"] == "pending"), None)
        require(claimed is not None, "count_unavailable")
    else:
        # A temporary claim has no saved history. Accept only the observed outcome of this send.
        require(grouped and status == "pending" and previous is None, "count_unavailable")
        claimed = case["updated_at"]
        status = request.get("verified_status")
    if status == "sent" and previous is None:
        expected = "submitted"
    elif status in ("confirmed", "registered") and previous in (None, "submitted"):
        expected = "submitted_with_receipt" if previous is None else "receipt_for_previous"
    else:
        raise Rejected("count_unavailable")
    require(expected == outcome, "count_unavailable")
    payload = {"outcome": outcome, "consent": True}
    if grouped and previous is None:
        day = text(request.get("submitted_on"), 10)
        try:
            reported = datetime.strptime(day, "%Y-%m-%d").date()
        except ValueError:
            raise Rejected("invalid_date") from None
        started = datetime.strptime(claimed, UTC).replace(tzinfo=timezone.utc)
        require(reported.isoformat() == day and sofia_day(started) <= reported <= sofia_day(now()),
                "invalid_date")
        payload.update(authority=case["count_for"], submitted_on=day)
    else:
        require("submitted_on" not in request, "count_unavailable")
    case["count_attempt"] = outcome
    return payload


def reminder(request, folder, case, exports):
    require(case["saved"] and case["status"] in NEXT, "reminder_unavailable")
    start, end = [datetime.strptime(request[k], UTC).replace(tzinfo=timezone.utc)
                  for k in ("start", "end")]
    require(start.strftime(UTC) == request["start"] and end.strftime(UTC) == request["end"])
    days = request["interval_days"]
    require(now() < start <= end and type(days) is int and 1 <= days <= 365)
    identifier = sha256(case["case_id"].encode())[:16]
    lines = [
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Offline Reminder//Calendar 1.0//EN",
        "BEGIN:VEVENT", f"UID:{identifier}@local.invalid", f"DTSTAMP:{now():%Y%m%dT%H%M%SZ}",
        f"DTSTART:{start:%Y%m%dT%H%M%SZ}", "DURATION:PT10M",
        f"RRULE:FREQ=DAILY;INTERVAL={days};UNTIL={end:%Y%m%dT%H%M%SZ}",
        f"SUMMARY:Check for an update {identifier}", "CLASS:PRIVATE",
        "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:PT0S", "DESCRIPTION:Check for an update",
        "END:VALARM", "END:VEVENT", "END:VCALENDAR", "",
    ]
    path = folder / f"{case['case_id']}.ics"
    exports[path] = "\r\n".join(lines).encode("ascii")
    return {"ics": str(path), "identifier": identifier, "automatic_checks": False}


def handle_profile(request, state):
    op = request["op"]
    if op == "delete_profile":
        state["profile"] = {}
        return {"deleted": True}
    profile = state["profile"]
    automatic = profile.get("auto_fill", [])
    if op == "profile_status":
        return {"saved_fields": sorted(CONTACTS.intersection(profile)), "auto_fill": automatic}
    fields = request["fields"]
    if op == "save_profile":
        validate_fields(fields, profile=True)
        automatic = request.get("auto_fill", [])
        require(isinstance(automatic, list) and set(automatic) <= fields.keys()
                and len(set(automatic)) == len(automatic))
        state["profile"] = dict(fields)
        if automatic:
            state["profile"]["auto_fill"] = automatic
        return {"saved_fields": sorted(fields), "auto_fill": automatic}
    require(isinstance(fields, list) and fields and set(fields) <= CONTACTS
            and set(fields) <= profile.keys(), "field_unavailable")
    if op == "reuse_profile":
        require(set(fields) <= set(automatic), "permission_required")
    return {"fields": {key: profile[key] for key in fields}}


def dispatch(request, folder, state, exports):
    op = request["op"]
    cases = state["cases"]
    current = now().strftime(UTC)
    for key, case in list(cases.items()):
        require(re.fullmatch("[0-9a-f]{32}", key) and key == case["case_id"], "invalid_store")
        if op == "delete_case" and request["case_id"] == key:
            continue
        if "digest" in case and current >= case["expires_at"]:
            if "pdf_hash" in case:
                remove_pdf(folder, case)
            del case["digest"]
            if case["saved"] and case["status"] == "preview":
                change(case, "expired", "local")
        if not case["saved"] and current >= case.get("discard_at", case["expires_at"]):
            del cases[key]
    if op.endswith("_profile") or op == "profile_status":
        return handle_profile(request, state)
    if op in ("preview", "preview_signature"):
        return preview(request, folder, cases, exports)
    if op == "save_outcome":
        return save_outcome(request, cases)
    if op == "list":
        summary = ("case_id", "topic", "recipient", "status", "updated_at")
        saved = [c for c in cases.values() if c["saved"]]
        saved.sort(key=lambda c: c["updated_at"], reverse=True)
        return {"cases": [{k: c[k] for k in summary} for c in saved]}
    key = request["case_id"]
    require(key in cases, "case_unavailable")
    case = cases[key]
    if op == "add_signature":
        return add_signature(request, folder, case, exports)
    if op in ("claim", "handoff", "cancel_preview"):
        return use_preview(request, folder, cases, case)
    if op == "show":
        hidden = ("digest", "office_digest", "fingerprint", "pdf_hash", "document_code")
        return {k: v for k, v in case.items() if k not in hidden}
    if op == "update":
        return update(request, case)
    if op in ("prepare_count", "confirm_count"):
        return local_count(request, case)
    if op == "reminder":
        return reminder(request, folder, case, exports)
    require(op == "delete_case")
    remove_pdf(folder, case)
    remove_private(folder / f"{key}.ics")
    del cases[key]
    return {"deleted": True}


def execute(request):
    require(isinstance(request, dict) and request.get("op") in OPS)
    required, optional = OPS[request["op"]]
    schema(request, "op " + required, optional)
    for key in ("consent", "confirm"):
        require(key not in request or request[key] is True, "permission_required")
    with locked_store() as (folder, state, exports):
        return dispatch(request, folder, state, exports)


def unique_keys(items):
    values = dict(items)
    require(len(values) == len(items))
    return values


def main():
    try:
        require(len(sys.argv) == 1 and sys.version_info >= (3, 11))
        raw = sys.stdin.buffer.read(262145)
        require(len(raw) <= 262144)
        request = json.loads(raw.decode("utf-8"), object_pairs_hook=unique_keys)
        result = execute(request)
    except Rejected as error:
        result = {"error": str(error)}
    except (ValueError, KeyError, TypeError, RecursionError):
        result = {"error": "invalid_request"}
    except Exception:
        result = {"error": "local_operation_failed"}
    print(json.dumps(result, ensure_ascii=True, allow_nan=False))
    return int("error" in result)


if __name__ == "__main__":
    sys.exit(main())
