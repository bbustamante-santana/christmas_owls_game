#!/usr/bin/env python3
"""Remove cream JPEG backgrounds from owl sprites and draw original teacher/PWA art."""

from __future__ import annotations

import math
from collections import deque
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
SRC = Path("/home/bernardo/.cursor/projects/home-bernardo-Documents-christmas-owls-game/assets")
OWLS = ROOT / "public" / "assets" / "owls"
TEACHERS = ROOT / "public" / "assets" / "teachers"
ICONS = ROOT / "public" / "icons"

OWL_MAP = {
    "owl-scarf.png": SRC / "image-0d73dd02-e4e4-444e-aaaf-b419224f2d8d.png",
    "owl-blue.png": SRC / "image-9f6a251b-ec14-426c-9d92-54c6a28deded.png",
    "owl-reindeer.png": SRC / "image-9e4c3653-669a-4cbf-b851-e9214d1a8904.png",
    "owl-elf.png": SRC / "image-28464840-84fb-4760-b4be-a2b3ebd6920c.png",
    "owl-santa.png": SRC / "image-e2cad77e-7119-4bd9-a0f7-f2a099d4b259.png",
}


def color_dist(a: tuple[int, int, int], b: tuple[int, int, int]) -> float:
    return math.sqrt(sum((x - y) ** 2 for x, y in zip(a, b)))


def sample_bg(im: Image.Image) -> tuple[int, int, int]:
    px = im.load()
    w, h = im.size
    samples = []
    for x, y in (
        (2, 2),
        (w - 3, 2),
        (2, h - 3),
        (w - 3, h - 3),
        (w // 2, 2),
        (2, h // 2),
        (w - 3, h // 2),
        (w // 2, h - 3),
    ):
        samples.append(px[x, y][:3])
    samples.sort()
    return samples[len(samples) // 2]


def remove_background(src: Path, dest: Path, threshold: float = 38.0) -> None:
    im = Image.open(src).convert("RGBA")
    w, h = im.size
    px = im.load()
    bg = sample_bg(im)
    visited = [[False] * w for _ in range(h)]
    q: deque[tuple[int, int]] = deque()

    def maybe_push(x: int, y: int) -> None:
        if 0 <= x < w and 0 <= y < h and not visited[y][x]:
            r, g, b, _ = px[x, y]
            if color_dist((r, g, b), bg) <= threshold:
                visited[y][x] = True
                q.append((x, y))

    for x in range(w):
        maybe_push(x, 0)
        maybe_push(x, h - 1)
    for y in range(h):
        maybe_push(0, y)
        maybe_push(w - 1, y)

    while q:
        x, y = q.popleft()
        px[x, y] = (0, 0, 0, 0)
        maybe_push(x + 1, y)
        maybe_push(x - 1, y)
        maybe_push(x, y + 1)
        maybe_push(x, y - 1)

    # Soften remaining near-background fringe pixels that touch transparency.
    fringe = []
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a == 0:
                continue
            if color_dist((r, g, b), bg) > threshold + 18:
                continue
            near_clear = False
            for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if 0 <= nx < w and 0 <= ny < h and px[nx, ny][3] == 0:
                    near_clear = True
                    break
            if near_clear:
                fringe.append((x, y, r, g, b))
    for x, y, r, g, b in fringe:
        d = color_dist((r, g, b), bg)
        alpha = int(max(0, min(255, (d / (threshold + 18)) * 255)))
        px[x, y] = (r, g, b, alpha)

    bbox = im.getbbox()
    if bbox:
        pad = 8
        l, t, r, b = bbox
        l = max(0, l - pad)
        t = max(0, t - pad)
        r = min(w, r + pad)
        b = min(h, b + pad)
        im = im.crop((l, t, r, b))

    # Normalize to a square canvas so physics radii stay consistent.
    side = max(im.size)
    canvas = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    canvas.paste(im, ((side - im.size[0]) // 2, (side - im.size[1]) // 2), im)
    canvas = canvas.resize((256, 256), Image.Resampling.LANCZOS)
    dest.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(dest, "PNG")
    print(f"wrote {dest} from {src.name}")


def draw_teacher(path: Path, variant: str) -> None:
    scale = 2
    size = 256 * scale
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    def S(v: float) -> int:
        return int(v * scale)

    skins = {
        "grumpy": (86, 176, 72),
        "frost": (74, 164, 112),
        "holly": (78, 168, 70),
        "principal": (68, 150, 64),
    }
    sweaters = {
        "grumpy": (186, 42, 52),
        "frost": (34, 96, 148),
        "holly": (42, 118, 64),
        "principal": (96, 46, 128),
    }
    skin = skins[variant]
    sweater = sweaters[variant]
    outline = (28, 64, 28)
    brow = (24, 42, 20)

    # Sweater body
    d.ellipse((S(62), S(132), S(194), S(250)), fill=sweater, outline=outline, width=S(4))
    d.polygon(
        [(S(108), S(148)), (S(128), S(168)), (S(148), S(148)), (S(148), S(210)), (S(108), S(210))],
        fill=(244, 236, 214),
        outline=outline,
    )
    d.polygon([(S(128), S(150)), (S(118), S(196)), (S(128), S(208)), (S(138), S(196))], fill=(196, 42, 48))
    d.rectangle((S(118), S(146), S(138), S(158)), fill=(196, 42, 48))

    # Pointy ears
    d.polygon([(S(58), S(108)), (S(10), S(78)), (S(62), S(142))], fill=skin, outline=outline)
    d.polygon([(S(198), S(108)), (S(246), S(78)), (S(194), S(142))], fill=skin, outline=outline)
    d.polygon([(S(52), S(112)), (S(24), S(90)), (S(58), S(132))], fill=(62, 140, 58))
    d.polygon([(S(204), S(112)), (S(232), S(90)), (S(198), S(132))], fill=(62, 140, 58))

    # Head
    d.ellipse((S(46), S(36), S(210), S(196)), fill=skin, outline=outline, width=S(5))

    # Heavy angry brows
    d.polygon([(S(68), S(86)), (S(118), S(102)), (S(114), S(114)), (S(66), S(98))], fill=brow)
    d.polygon([(S(188), S(86)), (S(138), S(102)), (S(142), S(114)), (S(190), S(98))], fill=brow)

    # Narrow grumpy eyes
    d.ellipse((S(76), S(104), S(116), S(138)), fill=(255, 244, 120), outline=outline, width=S(3))
    d.ellipse((S(140), S(104), S(180), S(138)), fill=(255, 244, 120), outline=outline, width=S(3))
    d.ellipse((S(90), S(114), S(108), S(134)), fill=(36, 28, 18))
    d.ellipse((S(154), S(114), S(172), S(134)), fill=(36, 28, 18))
    d.ellipse((S(98), S(116), S(104), S(122)), fill=(255, 255, 255))
    d.ellipse((S(162), S(116), S(168), S(122)), fill=(255, 255, 255))
    # Upper lids for a scowl
    d.pieslice((S(76), S(100), S(116), S(132)), 200, 340, fill=skin)
    d.pieslice((S(140), S(100), S(180), S(132)), 200, 340, fill=skin)
    d.arc((S(76), S(104), S(116), S(138)), 200, 340, fill=outline, width=S(3))
    d.arc((S(140), S(104), S(180), S(138)), 200, 340, fill=outline, width=S(3))

    # Nose and frown
    d.ellipse((S(114), S(132), S(142), S(154)), fill=(64, 132, 58), outline=outline, width=S(2))
    d.arc((S(92), S(150), S(164), S(186)), 200, 340, fill=(96, 32, 36), width=S(5))
    d.line((S(100), S(168), S(92), S(176)), fill=(96, 32, 36), width=S(4))
    d.line((S(156), S(168), S(164), S(176)), fill=(96, 32, 36), width=S(4))

    if variant in {"principal", "frost"}:
        d.ellipse((S(70), S(100), S(122), S(142)), outline=(36, 36, 48), width=S(4))
        d.ellipse((S(134), S(100), S(186), S(142)), outline=(36, 36, 48), width=S(4))
        d.line((S(122), S(120), S(134), S(120)), fill=(36, 36, 48), width=S(4))

    if variant == "grumpy":
        d.polygon([(S(74), S(52)), (S(128), S(4)), (S(182), S(52))], fill=(196, 36, 48), outline=outline)
        d.rounded_rectangle((S(64), S(46), S(192), S(68)), radius=S(8), fill=(245, 236, 214), outline=outline, width=S(3))
        d.ellipse((S(114), S(0), S(142), S(28)), fill=(245, 236, 214), outline=outline, width=S(3))
    elif variant == "frost":
        d.polygon([(S(68), S(54)), (S(128), S(8)), (S(188), S(54))], fill=(42, 92, 156), outline=outline)
        d.rounded_rectangle((S(58), S(48), S(198), S(70)), radius=S(8), fill=(226, 240, 250), outline=outline, width=S(3))
        d.ellipse((S(176), S(16), S(208), S(48)), fill=(245, 250, 255), outline=outline, width=S(3))
        d.rectangle((S(86), S(176), S(170), S(196)), fill=(220, 236, 248), outline=outline, width=S(2))
    elif variant == "holly":
        d.polygon([(S(78), S(50)), (S(128), S(6)), (S(178), S(50))], fill=(28, 118, 58), outline=outline)
        d.rounded_rectangle((S(70), S(44), S(186), S(66)), radius=S(8), fill=(214, 48, 56), outline=outline, width=S(3))
        d.ellipse((S(168), S(18), S(198), S(48)), fill=(245, 236, 214), outline=outline, width=S(3))
        d.polygon([(S(168), S(86)), (S(186), S(68)), (S(206), S(86)), (S(186), S(100))], fill=(28, 128, 58))
        d.ellipse((S(180), S(80), S(192), S(92)), fill=(196, 36, 48))
    else:
        d.rectangle((S(84), S(16), S(172), S(48)), fill=(32, 32, 40), outline=outline, width=S(3))
        d.rectangle((S(70), S(42), S(186), S(58)), fill=(32, 32, 40), outline=outline, width=S(3))
        d.polygon([(S(188), S(78)), (S(220), S(66)), (S(208), S(100))], fill=(214, 168, 42), outline=outline)
        d.rectangle((S(78), S(188), S(178), S(206)), fill=(214, 168, 42))

    img = img.resize((256, 256), Image.Resampling.LANCZOS)
    img.save(path, "PNG")
    print(f"wrote {path}")


def make_icon(size: int, owl: Image.Image, dest: Path) -> None:
    img = Image.new("RGBA", (size, size), (18, 42, 78, 255))
    d = ImageDraw.Draw(img)
    d.ellipse((int(size * 0.06), int(size * 0.06), int(size * 0.94), int(size * 0.94)), fill=(28, 92, 78, 255))
    d.ellipse((int(size * 0.12), int(size * 0.12), int(size * 0.88), int(size * 0.88)), fill=(232, 244, 255, 255))
    owl_r = owl.resize((int(size * 0.72), int(size * 0.72)), Image.Resampling.LANCZOS)
    img.paste(owl_r, ((size - owl_r.size[0]) // 2, int(size * 0.16)), owl_r)
    dest.parent.mkdir(parents=True, exist_ok=True)
    img.save(dest, "PNG")
    print(f"wrote {dest}")


def main() -> None:
    OWLS.mkdir(parents=True, exist_ok=True)
    TEACHERS.mkdir(parents=True, exist_ok=True)
    ICONS.mkdir(parents=True, exist_ok=True)
    for name, src in OWL_MAP.items():
        remove_background(src, OWLS / name)
    for variant in ("grumpy", "frost", "holly", "principal"):
        draw_teacher(TEACHERS / f"teacher-{variant}.png", variant)
    scarf = Image.open(OWLS / "owl-scarf.png").convert("RGBA")
    make_icon(192, scarf, ICONS / "icon-192.png")
    make_icon(512, scarf, ICONS / "icon-512.png")
    make_icon(180, scarf, ICONS / "apple-touch-icon.png")
    make_icon(32, scarf, ICONS / "favicon-32.png")


if __name__ == "__main__":
    main()
