# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["pillow==12.0.0"]
# ///
"""Pictures for DEAD AIR in the Steam library.

    uv run scripts/on-air-steam.py <poster.png>

Takes the vertical poster without a title (docs/on-air/art-prompts.md, `steam-poster`),
bg-title and the logo, and writes public/on-air/steam/{poster,wide,hero,logo}.png.
public/on-air/deck.sh puts them into Steam's `grid` folder.
"""
import sys
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
ART, OUT = ROOT / "public/on-air/art", ROOT / "public/on-air/steam"
mark = Image.open(ART / "logo.webp").convert("RGBA")


def put(pic, x, y, width):
    m = mark.resize((width, round(mark.height * width / mark.width)), Image.LANCZOS)
    pad = 60
    dark = Image.new("L", (m.width + 2 * pad, m.height + 2 * pad))
    dark.paste(m.getchannel("A"), (pad, pad))
    for radius, colour, gain in ((22, (6, 2, 24), 1.5), (10, (255, 50, 160), 0.55)):
        soft = dark.filter(ImageFilter.GaussianBlur(radius)).point(lambda v: min(255, int(v * gain)))
        pic.paste(Image.new("RGB", soft.size, colour), (x - pad, y - pad), soft)
    pic.paste(m, (x, y), m)


def cut(path, box, size):
    return Image.open(path).convert("RGB").crop(box).resize(size, Image.LANCZOS)


OUT.mkdir(parents=True, exist_ok=True)
title = ART / "bg-title.webp"
p = cut(sys.argv[1], (0, 0, 1024, 1536), (600, 900))
put(p, 34, 92, 532)
p.save(OUT / "poster.png", optimize=True)
w = cut(title, (0, 0, 1536, 718), (920, 430))
put(w, 34, 46, 400)
w.save(OUT / "wide.png", optimize=True)
cut(title, (0, 14, 1536, 510), (1920, 620)).save(OUT / "hero.png", optimize=True)
mark.save(OUT / "logo.png", optimize=True)
