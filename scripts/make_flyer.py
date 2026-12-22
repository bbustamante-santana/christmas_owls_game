#!/usr/bin/env python3
"""Genera el flyer PNG de instalación de Xmas Owls."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "flyer-instalar.png"

W, H = 1240, 1754
NAVY = (13, 34, 56, 255)
CARD = (22, 50, 76, 255)
GOLD = (240, 180, 41, 255)
CREAM = (255, 246, 216, 255)
MUTED = (215, 236, 255, 255)
WHITE = (244, 251, 255, 255)
RED = (255, 42, 42, 255)
IOS = (126, 200, 240, 255)
ANDROID = (155, 224, 122, 255)
DARK = (16, 40, 63, 255)

FONT_REG = "/usr/share/fonts/truetype/noto/NotoSans-Regular.ttf"
FONT_BOLD = "/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf"


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(FONT_BOLD if bold else FONT_REG, size)


def wrap(draw: ImageDraw.ImageDraw, text: str, face: ImageFont.FreeTypeFont, width: int) -> list[str]:
    words = text.split()
    lines: list[str] = []
    current = ""
    for word in words:
        trial = word if not current else f"{current} {word}"
        if draw.textlength(trial, font=face) <= width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = word
    if current:
        lines.append(current)
    return lines


def rounded(draw: ImageDraw.ImageDraw, box: tuple[int, int, int, int], fill, radius: int, outline=None, width: int = 3) -> None:
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def paste_fit(base: Image.Image, src: Image.Image, box: tuple[int, int, int, int]) -> None:
    x, y, w, h = box
    img = src.convert("RGBA")
    img.thumbnail((w, h), Image.Resampling.LANCZOS)
    px = x + (w - img.width) // 2
    py = y + (h - img.height) // 2
    base.alpha_composite(img, (px, py))


def draw_steps(
    draw: ImageDraw.ImageDraw,
    steps: list[str],
    x: int,
    y: int,
    width: int,
    accent,
) -> int:
    face = font(22)
    num_face = font(20, True)
    cursor = y
    for index, step in enumerate(steps, start=1):
        lines = wrap(draw, step, face, width - 52)
        block_h = max(36, 8 + len(lines) * 28)
        draw.ellipse((x, cursor, x + 34, cursor + 34), fill=accent)
        label = str(index)
        tw = draw.textlength(label, font=num_face)
        draw.text((x + 17 - tw / 2, cursor + 4), label, font=num_face, fill=NAVY)
        for line_i, line in enumerate(lines):
            draw.text((x + 46, cursor + 4 + line_i * 28), line, font=face, fill=WHITE)
        cursor += block_h + 10
    return cursor


def main() -> None:
    canvas = Image.new("RGBA", (W, H), NAVY)
    draw = ImageDraw.Draw(canvas)

    draw.ellipse((-80, -120, 520, 220), fill=(31, 111, 138, 70))
    draw.ellipse((820, 1480, 1380, 1860), fill=(196, 59, 59, 50))
    rounded(draw, (28, 28, W - 28, H - 28), (15, 44, 74, 255), 36, GOLD, 6)

    icon = Image.open(ROOT / "public" / "icons" / "icon-512.png")
    paste_fit(canvas, icon, (70, 58, 150, 150))
    paste_fit(canvas, Image.open(ROOT / "public" / "assets" / "owls" / "owl-scarf.png"), (980, 52, 90, 90))
    paste_fit(canvas, Image.open(ROOT / "public" / "assets" / "owls" / "owl-blue.png"), (1070, 78, 90, 90))

    draw.text((240, 72), "X", font=font(78, True), fill=RED)
    draw.text((292, 86), "mas Owls", font=font(64, True), fill=CREAM)
    draw.text((242, 162), "La rebelión de los Grinch", font=font(30, True), fill=GOLD)
    draw.text((242, 206), "Cómo instalar el juego en tu celular", font=font(28, True), fill=MUTED)

    rounded(draw, (70, 270, W - 70, 530), DARK, 28)
    qr = Image.open(ROOT / "public" / "qr-juego.png")
    paste_fit(canvas, qr, (96, 292, 210, 210))
    draw.text((340, 300), "Escanea el código o abre este enlace", font=font(26, True), fill=GOLD)
    url = "https://bbustamante-santana.github.io/christmas_owls_game/"
    for i, line in enumerate(wrap(draw, url, font(24, True), 780)):
        draw.text((340, 348 + i * 32), line, font=font(24, True), fill=(155, 231, 255, 255))
    draw.text((340, 430), "La primera vez necesitas internet.", font=font(22), fill=MUTED)
    draw.text((340, 466), "Luego puedes jugar sin conexión.", font=font(22), fill=MUTED)

    rounded(draw, (70, 556, 610, 1168), CARD, 28, (255, 213, 106, 140), 3)
    rounded(draw, (630, 556, 1170, 1168), CARD, 28, (255, 213, 106, 140), 3)
    draw.text((100, 578), "iPhone y iPad", font=font(34, True), fill=IOS)
    draw.text((660, 578), "Android", font=font(34, True), fill=ANDROID)

    ios_steps = [
        "Abre Safari, el navegador de Apple.",
        "Entra al enlace del juego.",
        "Toca Compartir: el cuadrado con la flecha hacia arriba.",
        "Elige Añadir a pantalla de inicio.",
        "Toca Añadir.",
        "Abre el ícono de Xmas Owls y gira el celular de lado.",
    ]
    android_steps = [
        "Abre Chrome.",
        "Entra al enlace del juego.",
        "Toca el menú de tres puntos, arriba a la derecha.",
        "Elige Instalar aplicación o Añadir a pantalla principal.",
        "Confirma con Instalar o Añadir.",
        "Abre el ícono de Xmas Owls y gira el celular de lado.",
    ]
    draw_steps(draw, ios_steps, 100, 640, 480, IOS)
    draw_steps(draw, android_steps, 660, 640, 480, ANDROID)

    rounded(draw, (70, 1192, W - 70, 1398), DARK, 24)
    draw.text((96, 1212), "Consejos", font=font(28, True), fill=GOLD)
    tips = [
        "En Android también puede aparecer el botón dorado Instalar juego. Tócalo y acepta.",
        "Usa Safari en iPhone y Chrome en Android. Otros navegadores a veces no muestran la opción.",
        "Si no ves el ícono, búscalo en la pantalla de inicio con el nombre Xmas Owls.",
    ]
    tip_face = font(22)
    y = 1258
    for tip in tips:
        for line in wrap(draw, "•  " + tip, tip_face, 1040):
            draw.text((96, y), line, font=tip_face, fill=MUTED)
            y += 30

    logo = Image.open(ROOT / "public" / "assets" / "brand" / "logo-santana-clear.png")
    paste_fit(canvas, logo, (250, 1450, 120, 70))
    draw.text((390, 1468), "Powered by Unidad Educativa Santana Unesa S.A. (Ecuador)", font=font(22, True), fill=(255, 233, 168, 255))
    draw.text((390, 1504), "Juego educativo para jugar en el navegador o como aplicación.", font=font(20), fill=MUTED)

    canvas.convert("RGB").save(OUT, "PNG", optimize=True)
    print(f"Flyer guardado en {OUT}")


if __name__ == "__main__":
    main()
