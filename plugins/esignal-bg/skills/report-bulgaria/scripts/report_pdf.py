"""Private drafts and reports with a space for the sender's own mark."""

import os
import stat
from io import BytesIO
from pathlib import Path

from private_files import Rejected, check_path, require


TOPICS = {
    "parking": ("Parking", "Паркиране"),
    "driving": ("Driving", "Шофиране"),
    "consumer": ("Consumer rights", "Права на потребителите"),
    "tax": ("Tax and social insurance", "Данъци и осигуровки"),
    "competition": ("Competition", "Конкуренция"),
    "health": ("Public health", "Обществено здраве"),
    "food": ("Food safety", "Безопасност на храните"),
}
FIELDS = {
    "subject": ("Subject", "Относно"),
    "category": ("Category", "Категория"),
    "subcategory": ("Subcategory", "Подкатегория"),
    "office": ("Office", "Служба"),
    "region": ("Region", "Област"),
    "municipality": ("Municipality", "Община"),
    "town": ("Town", "Населено място"),
    "district": ("District", "Район"),
    "location": ("Location", "Място"),
    "map_point": ("Map point", "Координати"),
    "date": ("Date", "Дата"),
    "time": ("Time", "Час"),
    "merchant": ("Merchant", "Търговец"),
    "merchant_address": ("Merchant address", "Адрес на търговеца"),
    "website": ("Website", "Уебсайт"),
    "purchase_date": ("Purchase date", "Дата на покупката"),
    "product": ("Product or service", "Продукт или услуга"),
    "amount": ("Amount", "Сума"),
    "full_name": ("Full name", "Имена"),
    "email": ("Email", "Електронна поща"),
    "phone": ("Phone", "Телефон"),
    "postal_address": ("Postal address", "Адрес за кореспонденция"),
    "message": ("Message", "Текст на сигнала"),
    "request": ("Request", "Искане"),
}


def font_file(explicit):
    if explicit is not None:
        paths = [Path(explicit)]
    else:
        paths = [
            Path(os.getenv("SystemRoot", "C:/Windows")) / "Fonts/arial.ttf",
            Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"),
            Path("/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf"),
            Path("/System/Library/Fonts/Supplemental/Arial.ttf"),
        ]
    for path in paths:
        if path.suffix.lower() == ".ttf" and (explicit is not None or path.is_absolute()):
            try:
                # Windows system fonts can have a second link in the component store.
                info = check_path(path)
                require(stat.S_ISREG(info.st_mode) and info.st_size <= 32 * 1024 * 1024,
                        "font_unavailable")
                return BytesIO(path.read_bytes())
            except FileNotFoundError:
                continue
    require(False, "font_unavailable")


def signature_image(data):
    try:
        from PIL import Image, ImageOps
        from reportlab.lib.utils import ImageReader
    except ImportError:
        raise Rejected("reportlab_required")

    try:
        with Image.open(BytesIO(data), formats=("PNG", "JPEG")) as source:
            require(source.format in ("JPEG", "PNG") and source.width * source.height <= 6_000_000
                    and getattr(source, "n_frames", 1) == 1, "invalid_image")
            # Only decoded, visible pixels belong in the PDF. Leave source metadata out.
            pixels = ImageOps.exif_transpose(source).convert("RGBA")
            mark = Image.new("RGB", pixels.size, "white")
            mark.paste(pixels, mask=pixels.getchannel("A"))
            low, high = mark.convert("L").getextrema()
            require(high - low >= 32, "invalid_image")
            mark.thumbnail((1200, 480), Image.Resampling.LANCZOS)
            return ImageReader(mark)
    except (OSError, ValueError, SyntaxError, Image.DecompressionBombError):
        raise Rejected("invalid_image") from None


def preview_pdf(report, evidence, case_id, font_path):
    return render(report, font_path, case_id=case_id, evidence=evidence)


def document_pdf(report, font_path, *, document_code, image=None):
    return render(report, font_path, document_code=document_code, image=image)


def render(report, font_path, *, case_id=None, evidence=(), document_code=None, image=None):
    try:
        from reportlab.lib.pagesizes import A4
        from reportlab.pdfbase import pdfmetrics
        from reportlab.pdfbase.ttfonts import TTFont
        from reportlab.pdfgen.canvas import Canvas
    except ImportError:
        require(False, "reportlab_required")

    font = TTFont("Review", font_file(font_path))
    alphabet = "АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЬЮЯABCDEFGHIJKLMNOPQRSTUVWXYZ"
    require(all(font.face.charToGlyph.get(ord(c)) for c in alphabet + alphabet.lower()),
            "missing_glyph")
    pdfmetrics.registerFont(font)
    bg = report["lang"] == "bg"
    buffer = BytesIO()
    private = case_id is not None
    # A second render must match the reviewed document byte for byte before adding ink.
    canvas = Canvas(buffer, pagesize=A4, invariant=1)
    title = "Сигнал" if bg else "Report"
    canvas.setTitle("Private draft" if private else title)
    canvas.setAuthor("")
    canvas.setCreator("eSignal.bg")
    width, height = A4
    margin = 48
    teal = "#00665E"
    ink = "#192E44"

    def page():
        canvas.setFillColor(teal)
        canvas.rect(margin, height - 46, 25, 4, fill=1, stroke=0)
        canvas.setFont("Review", 20)
        canvas.setFillColor(ink)
        draft = "Чернова на сигнал" if bg else "Report draft"
        canvas.drawString(margin, height - 76, draft if private else title)
        canvas.setFont("Review", 10)
        if private:
            canvas.drawRightString(width - margin, height - 73,
                                   "Не е подадено" if bg else "Not submitted")
        else:
            canvas.setFillColor(teal)
            canvas.drawRightString(width - margin, height - 73, f"PDF {document_code}")
        canvas.setStrokeColor("#BDD1CE")
        canvas.line(margin, 50, width - margin, 50)
        footer = "Лично копие" if bg else "Private copy"
        canvas.setFillColor(teal)
        if private:
            canvas.drawString(margin, 32, f"{footer}  /  {case_id[:12]}")
        number = "Страница" if bg else "Page"
        canvas.drawRightString(width - margin, 32, f"{number} {canvas.getPageNumber()}")
        return height - 107

    def wrap(value):
        for line in value.split("\n"):
            start = 0
            offset = 0
            last_space = -1
            for i, char in enumerate(line):
                require(font.face.charToGlyph.get(ord(char)), "missing_glyph")
                size = font.stringWidth(char, 11)
                if offset + size > width - 2 * margin:
                    stop = last_space + 1 if last_space > start else i
                    yield line[start:stop]
                    start = stop
                    offset = font.stringWidth(line[start:i], 11)
                offset += size
                if char == " ":
                    last_space = i
            yield line[start:]

    def block(label, value, *, last=False):
        nonlocal y
        # Keep report text with the signature even after trailing blank lines.
        lines = list(wrap(value.rstrip() if last else value))
        keep = min(3, len(lines)) if last else 0
        signature_space = 150
        if y < 97 or (keep and len(lines) == keep and y < signature_space + 26 + keep * 15):
            canvas.showPage()
            y = page()
        canvas.setFillColor(teal)
        canvas.setFont("Review", 10)
        canvas.drawString(margin, y, label)
        y -= 16
        for index, line in enumerate(lines):
            if y < 63 or (keep and index == len(lines) - keep and y < signature_space + 10 + keep * 15):
                canvas.showPage()
                y = page()
            canvas.setFillColor(ink)
            canvas.setFont("Review", 11)
            canvas.drawString(margin, y, line)
            y -= 15
        y -= 10

    y = page()
    channel = {"form": "Формуляр", "email": "Електронна поща", "manual": "Лично подаване"}
    block("Тема" if bg else "Topic", TOPICS[report["topic"]][bg])
    block("Получател" if bg else "Recipient", report["recipient"])
    if private:
        block("Начин на подаване" if bg else "Channel",
              channel[report["channel"]] if bg else report["channel"])
        block("Официална страница" if bg else "Official page", report["url"])
        if "to" in report:
            block("До" if bg else "To", report["to"])
        if "account" in report:
            block("Профил" if bg else "Account", report["account"])
    fields = [key for key in FIELDS if key in report["fields"]]
    for key in fields:
        block(FIELDS[key][bg], report["fields"][key], last=not private and key == fields[-1])
    if private:
        attachments = "Приложения" if bg else "Attachments"
        if not evidence:
            block(attachments, "Няма" if bg else "None")
        for number, item in enumerate(evidence, start=1):
            unit = "байта" if bg else "bytes"
            block(f"{attachments}  /  {number}",
                  f"{item['name']}  ({item['size']} {unit})\nSHA-256  {item['sha256']}")
    else:
        if y < 150:
            canvas.showPage()
            y = page()
        canvas.setFillColor(teal)
        canvas.setFont("Review", 10)
        canvas.drawString(margin, y - 10, "Подпис" if bg else "Signature")
        canvas.line(margin, y - 84, margin + 180, y - 84)
        if image is not None:
            canvas.drawImage(signature_image(image), margin, y - 81, width=180, height=66,
                             preserveAspectRatio=True, anchor="w")
    canvas.save()
    return buffer.getvalue()
