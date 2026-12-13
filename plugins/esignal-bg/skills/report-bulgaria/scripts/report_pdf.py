"""A local review copy. Text and filenames are always drawn as plain text."""

import os
import stat
from io import BytesIO
from pathlib import Path

from private_files import check_path, require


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


def preview_pdf(report, evidence, case_id, font_path):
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
    canvas = Canvas(buffer, pagesize=A4)
    canvas.setTitle("Private draft")
    canvas.setAuthor("")
    canvas.setCreator("eSignal BG")
    width, height = A4
    margin = 48
    teal = "#00665E"
    ink = "#192E44"

    def page():
        canvas.setFillColor(teal)
        canvas.rect(margin, height - 46, 25, 4, fill=1, stroke=0)
        canvas.setFont("Review", 20)
        canvas.setFillColor(ink)
        canvas.drawString(margin, height - 76, "Чернова на сигнал" if bg else "Report draft")
        canvas.setFont("Review", 10)
        canvas.drawRightString(width - margin, height - 73,
                               "Не е подадено" if bg else "Not submitted")
        canvas.setStrokeColor("#BDD1CE")
        canvas.line(margin, 50, width - margin, 50)
        footer = "Лично копие" if bg else "Private copy"
        canvas.setFillColor(teal)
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

    def block(label, value):
        nonlocal y
        if y < 97:
            canvas.showPage()
            y = page()
        canvas.setFillColor(teal)
        canvas.setFont("Review", 10)
        canvas.drawString(margin, y, label)
        y -= 16
        for line in wrap(value):
            if y < 63:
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
    block("Начин на подаване" if bg else "Channel",
          channel[report["channel"]] if bg else report["channel"])
    block("Официална страница" if bg else "Official page", report["url"])
    if "to" in report:
        block("До" if bg else "To", report["to"])
    if "account" in report:
        block("Профил" if bg else "Account", report["account"])
    for key, labels in FIELDS.items():
        if key in report["fields"]:
            block(labels[bg], report["fields"][key])
    title = "Приложения" if bg else "Attachments"
    if not evidence:
        block(title, "Няма" if bg else "None")
    for number, item in enumerate(evidence, start=1):
        unit = "байта" if bg else "bytes"
        block(f"{title}  /  {number}",
              f"{item['name']}  ({item['size']} {unit})\nSHA-256  {item['sha256']}")
    canvas.save()
    return buffer.getvalue()
