# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["pillow==12.0.0", "numpy==2.3.5", "scipy==1.16.3"]
# ///
"""Mark on the rider sheets what the wind and the wheel move.

    uv run scripts/on-air-wind.py [--look <folder>] [names...]

The names are the riders seen from behind and `side`, Vega seen from the side.

Reads public/on-air/art/ride-<name>.webp and leaves it as it is. Writes

  ride-<name>-wind.webp  red: hair and coat tails, which ride-view.ts lifts off
                         and waves. Green: what stays below them. Strands over
                         the body stay as a dark lower layer, tips over the
                         road go.
  src/on-air/wind.json   for every frame, in sheet pixels: the roots [x, y,
                         reach] from which hair and coat swing, the line
                         between the two, and the tyre [bottom x, y, top x, y].

For `side` the blue of side-vega-wind.webp marks 255 the spokes and the brake disc
where nothing stands in front of them, and 128 the flames of the solo.
side-wheel.webp is the front wheel without the fork. wind.json has the two wheels
[x, y, inner radius, outer radius] and the box of the hair [x, y, width, height].

--look also writes pictures to check the marks by eye.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / "public/on-air/art"
ATLAS = json.loads((ROOT / "src/on-air/atlas.json").read_text())
INDEX = ROOT / "src/on-air/wind.json"

# Hue range in degrees, least saturation, brightness range, and the part of the
# figure, from the top, in which it can be. The first one is hair, the second a coat.
SOFT = {
    "vega": [((150, 200), 0.35, (0.1, 0.9), (0, 0.45))],
    "kira": [((325, 356), 0.45, (0.25, 1.0), (0, 0.45))],
    "ruslan": [],
    "gang": [],
    "iskra": [((8, 27), 0.6, (0.3, 1.0), (0, 0.42))],
    "kai": [((195, 250), 0.12, (0.1, 1.0), (0, 0.32)), ((270, 312), 0.4, (0.2, 0.85), (0.4, 0.74))],
}
# Kai has a white streak.
WHITE = {"kai"}
# Where the hair leaves the head, by eye, in sheet pixels.
ROOTS = {
    "vega": [(294, 45), (843, 54), (491, 472), (132, 455), (96, 58), (578, 50)],
    "kira": [(296, 51), (847, 57), (498, 467), (135, 449), (99, 52), (593, 54)],
    "iskra": [(627, 42), (906, 42), (453, 467), (123, 453), (112, 42), (376, 39)],
    "kai": [(471, 17), (830, 42), (296, 871), (188, 95), (648, 460), (272, 488)],
}
# The tail light, where the seat or the trousers have its colour too.
LIGHT = {
    "vega": [(296, 213), (790, 210), (383, 580), (137, 569), (94, 266), (560, 210)],
    "kira": [(298, 222), (784, 217), (375, 587), (133, 570), (100, 248), (560, 207)],
}
SIDE = [((150, 200), 0.35, (0.1, 0.9), (0, 0.62))]
SIDE_ROOTS = [(553, 361), (258, 652), (476, 47), (221, 57), (760, 40), (97, 366)]
# Rear and front wheel of every pose, measured on the outer edge of the tyre, in frame pixels.
WHEELS = [
    ((57.7, 209.6), (291.8, 211.1)), ((106.1, 177.2), (340.5, 178.5)), ((60.4, 251.2), (272.0, 143.0)),
    ((57.4, 157.4), (260.7, 259.7)), ((58.3, 234.9), (292.0, 236.2)), ((76.8, 231.4), (310.9, 232.6)),
]  # fmt: skip
# The two poses of the runner: flat under a pipe, where no wheel turns, and on a rail.
MOVES_ROOTS = [(601, 36), (151, 38)]
MOVES_WHEELS = [(), ((57.2, 255.0), (291.2, 256.0))]
# Inner edge of the tyre, rear and front, and the sector in degrees, clockwise from the
# right, in which neither exhaust nor fork nor fairing cover the wheel of a level bike.
RIM = (31.5, 34.0)
FREE = ((32, 248), (-74, 163))
# Frames in which the rider has fallen off: nothing rolls there.
FALLEN = {("gang", 5)}


def hsv(rgb):
    top, low = rgb.max(axis=2), rgb.min(axis=2)
    d = np.maximum(top - low, 1e-6)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    h = np.where(top == r, (g - b) / d % 6, np.where(top == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, np.where(top > 0, d / np.maximum(top, 1e-6), 0), top


def disc(r):
    y, x = np.ogrid[-r : r + 1, -r : r + 1]
    return x * x + y * y <= r * r


def closed(mask, r):
    return nd.binary_closing(np.pad(mask, 2 * r), disc(r))[2 * r : -2 * r, 2 * r : -2 * r]


def strands(part, rule, coat, white):
    (low, high), least, (dim, bright), (above, below) = rule
    alpha = part[..., 3]
    h, s, v = hsv(part[..., :3])
    row = np.arange(len(part))[:, None] / len(part)
    here = (row >= above) & (row < below)
    colour = (h > low) & (h < high) & (s > least) & (v > dim) & (v < bright) & (alpha > 0.3) & here
    if white and not coat:
        colour |= (s < 0.2) & (v > 0.45) & (alpha > 0.5) & here
    colour &= nd.binary_dilation(nd.binary_opening(colour, disc(1)), iterations=4)
    labels, count = nd.label(nd.binary_dilation(colour, iterations=4))
    if not count:
        return np.zeros_like(colour)
    sizes = nd.sum_labels(colour, labels, range(1, count + 1))
    # One mane, but a coat has two tails.
    keep = np.nonzero(sizes >= sizes.max() * (0.2 if coat else 1))[0] + 1
    colour &= np.isin(labels, keep)
    full = closed(colour, 4) & (alpha > 0.05) & here
    ink = (v < 0.3) & (alpha > 0.05) & here
    return full | (nd.binary_dilation(full, iterations=3) & ink)


def tyre(part, foot, light):
    """The wheel stands on the road and ends below the tail light."""
    tall = len(part)
    x, y = light or red(part, tall)
    low = tall - 4
    top = y + (low - y) * 0.12
    return [foot, low, foot + (x - foot) * (low - top) / (low - y), top]


def red(part, tall):
    h, s, v = hsv(part[..., :3])
    glow = ((h < 55) | (h > 350)) & (s > 0.7) & (v > 0.9) & (part[..., 3] > 0.8)
    glow[: int(tall * 0.34)] = glow[int(tall * 0.68) :] = False
    # The light is the lowest of the large red patches.
    labels, count = nd.label(nd.binary_dilation(glow, iterations=2))
    sizes = nd.sum_labels(glow, labels, range(1, count + 1))
    large = [i + 1 for i in range(count) if sizes[i] >= sizes.max() * 0.4]
    y, x = max(nd.center_of_mass(glow, labels, large))
    return x, y


def lift(part, mask):
    """Soft edges of the hair, and what stays below it because the body is on both sides."""
    alpha = part[..., 3]
    labels, count = nd.label((alpha > 0.05) & ~mask)
    sizes = nd.sum_labels(np.ones_like(mask), labels, range(1, count + 1))
    close = nd.binary_dilation(mask, iterations=14)
    for i in np.nonzero(sizes < 300)[0] + 1:  # loose wisps fly along
        if (close & (labels == i)).any():
            mask = mask | (labels == i)
    bare = nd.binary_opening((alpha > 0.5) & ~nd.binary_dilation(mask, iterations=1), disc(2))
    labels, count = nd.label(bare)
    sizes = nd.sum_labels(bare, labels, range(1, count + 1))
    bare = np.isin(labels, np.nonzero(sizes > 300)[0] + 1)
    before = lambda a, axis: np.logical_or.accumulate(a, axis=axis)
    after = lambda a, axis: np.flip(before(np.flip(a, axis), axis), axis)
    below = (before(bare, 0) & after(bare, 0)) | (before(bare, 1) & after(bare, 1))
    below = nd.binary_opening(below & (alpha > 0.3), disc(3)) | bare
    near = nd.binary_dilation(mask, iterations=6)
    lifted = np.clip(nd.gaussian_filter(mask.astype(float), 0.7) * 1.6 - 0.1, 0, 1)
    return lifted, np.where(near, nd.gaussian_filter(below.astype(float), 0.8), 1)


def round_wheel(part, centre, rim):
    """The front wheel of the level bike. Five spokes, so a hidden part shows elsewhere on it."""
    size, half = 128, 64
    yy, xx = np.mgrid[0:size, 0:size] - half + 0.5
    r, t = np.hypot(xx, yy) * (rim / (half - 2)), np.degrees(np.arctan2(yy, xx))
    a, b = FREE[1]
    t = np.where((t - a) % 360 < b - a, t, t + 72)
    for _ in range(4):
        t = np.where((t - a) % 360 < b - a, t, t + 72)
    x, y = centre[0] + r * np.cos(np.radians(t)), centre[1] + r * np.sin(np.radians(t))
    flat = part.copy()
    flat[..., :3] *= flat[..., 3:]
    out = np.dstack([nd.map_coordinates(flat[..., c], [y, x], order=1) for c in range(4)])
    out[..., :3] /= np.maximum(out[..., 3:], 1e-3)
    out[..., 3] *= np.clip(half - 1.5 - np.hypot(xx, yy), 0, 1)
    return np.clip(out, 0, 1)


def side(index, look, name="side-vega", side_roots=SIDE_ROOTS, side_wheels=WHEELS):
    source = Image.open(ART / f"{name}.webp").convert("RGBA")
    sheet = np.asarray(source).astype(np.float32) / 255
    marks = np.dstack([np.zeros(sheet.shape[:2]), np.ones(sheet.shape[:2]), np.zeros(sheet.shape[:2])])
    frames = []
    for k, (x, y, w, h, *_) in enumerate(ATLAS[name]["frames"]):
        part = sheet[y : y + h, x : x + w]
        hair = strands(part, SIDE[0], 0, False)
        lifted, stays = lift(part, hair)
        ys, xs = np.nonzero(hair)
        rx, ry = side_roots[k][0] - x, side_roots[k][1] - y
        reach = np.percentile(np.hypot(xs - rx, ys - ry), 99)
        hue, sat, val = hsv(part[..., :3])
        # Only the solo has flames. They lie over the wheel and end at the exhausts.
        fire = np.zeros((h, w), bool)
        if k == 1 and name == "side-vega":
            fire = (hue > 165) & (hue < 200) & (val > 0.4) & (part[..., 3] > 0.02)
            fire = nd.binary_dilation(nd.binary_closing(fire, disc(2)), iterations=2)
            fire[:, 97:] = fire[: int(h * 0.5)] = False
        # From the rear axle to the front one.
        (ax, ay), (bx, by) = side_wheels[k] or ((0, 0), (1, 0))
        pitch = np.degrees(np.arctan2(by - ay, bx - ax))
        yy, xx = np.mgrid[0:h, 0:w] + 0.5
        turning, wheels = np.zeros((h, w)), []
        for j, (cx, cy) in enumerate(side_wheels[k]):
            r = np.hypot(xx - cx, yy - cy)
            low, high = FREE[j]
            free = ((np.degrees(np.arctan2(yy - cy, xx - cx)) - pitch - low) % 360 < high - low) & ~fire
            free = nd.binary_opening(free, disc(2))
            turning = np.where(free & (r < RIM[j]) & (r > 12), 1, turning)
            wheels.append([round(float(n), 1) for n in (x + cx, y + cy, RIM[j], 56)])
        marks[y : y + h, x : x + w] = np.dstack([lifted, stays, np.where(fire, 0.5, turning)])
        ys, xs = np.nonzero(lifted)
        box = [int(x + xs.min()), int(y + ys.min()), int(np.ptp(xs) + 1), int(np.ptp(ys) + 1)]
        frames.append({"roots": [[*map(float, side_roots[k]), round(float(reach), 1)]], "wheels": wheels, "hair": box})
    index[name] = frames
    Image.fromarray((marks * 255 + 0.5).astype(np.uint8), "RGB").save(ART / f"{name}-wind.webp", lossless=True, method=6)
    wheel = Image.new("RGBA", (1, 1))
    if name == "side-vega":
        x, y, w, h, *_ = ATLAS[name]["frames"][0]
        wheel = Image.fromarray((round_wheel(sheet[y : y + h, x : x + w], WHEELS[0][1], RIM[1]) * 255 + 0.5).astype(np.uint8), "RGBA")
        wheel.save(ART / "side-wheel.webp", quality=90, method=6)
    if look:
        ground = Image.new("RGBA", source.size, (120, 100, 150, 255))
        under, over = sheet.copy(), sheet.copy()
        under[..., :3] *= (1 - 0.5 * marks[..., :1])
        under[..., 3] *= marks[..., 1] * (marks[..., 2] < 0.9)
        under[..., 2] = np.where(np.abs(marks[..., 2] - 0.5) < 0.1, 1, under[..., 2])
        over[..., 3] *= marks[..., 0]
        both = Image.new("RGB", (source.width * 2, source.height))
        for n, rgba in enumerate((under, over)):
            shot = Image.alpha_composite(ground, Image.fromarray((np.clip(rgba, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA"))
            pen = ImageDraw.Draw(shot)
            for f in frames:
                for a, b, _ in f["roots"]:
                    pen.ellipse((a - 4, b - 4, a + 4, b + 4), fill="white")
            both.paste(shot, (n * source.width, 0))
        both.paste(wheel.resize((256, 256)), (420, 600), wheel.resize((256, 256)))
        both.save(look / f"wind-{name}.png")


def main(args):
    look = Path(args.pop(args.index("--look") + 1)) if "--look" in args else None
    names = [a for a in args if a != "--look"] or [*SOFT, "side"]
    index = json.loads(INDEX.read_text()) if INDEX.exists() else {}
    if "side" in names:
        names.remove("side")
        side(index, look)
        side(index, look, "side-moves", MOVES_ROOTS, MOVES_WHEELS)
    for name in names:
        source = Image.open(ART / f"ride-{name}.webp").convert("RGBA")
        sheet = np.asarray(source).astype(np.float32) / 255
        lifted, stays = np.zeros(sheet.shape[:2]), np.ones(sheet.shape[:2])
        frames = []
        for k, (x, y, w, h, foot, *_) in enumerate(ATLAS[f"ride-{name}"]["frames"]):
            part = sheet[y : y + h, x : x + w]
            alpha = part[..., 3]
            mask = np.zeros((h, w), bool)
            roots = []
            for coat, rule in enumerate(SOFT[name]):
                piece = strands(part, rule, coat, name in WHITE)
                mask |= piece
                ys, xs = np.nonzero(piece)
                rx, ry = (foot, np.percentile(ys, 4)) if coat else (ROOTS[name][k][0] - x, ROOTS[name][k][1] - y)
                reach = np.percentile(np.hypot(xs - rx, ys - ry), 99)
                roots.append([round(float(n), 1) for n in (x + rx, y + ry, reach)])
            if mask.any():
                lifted[y : y + h, x : x + w], stays[y : y + h, x : x + w] = lift(part, mask)
            light = (LIGHT[name][k][0] - x, LIGHT[name][k][1] - y) if name in LIGHT else None
            wheel = None if (name, k) in FALLEN else tyre(part, foot, light)
            frames.append({
                "roots": roots,
                **({"split": round(y + h * 0.32, 1)} if len(roots) > 1 else {}),
                **({"tyre": [round(float(n), 1) for n in (x + wheel[0], y + wheel[1], x + wheel[2], y + wheel[3])]} if wheel else {}),
            })
        index[f"ride-{name}"] = frames
        if SOFT[name]:
            marks = np.dstack([lifted, stays, np.zeros_like(stays)])
            Image.fromarray((marks * 255 + 0.5).astype(np.uint8), "RGB").save(ART / f"ride-{name}-wind.webp", lossless=True, method=6)
        if look:
            ground = Image.new("RGBA", source.size, (90, 74, 112, 255))
            under = sheet.copy()
            under[..., :3] *= (1 - 0.5 * lifted)[..., None]
            under[..., 3] *= stays
            over = sheet.copy()
            over[..., 3] *= lifted
            shots = []
            for rgba in (under, over):
                shot = Image.alpha_composite(ground, Image.fromarray((rgba * 255 + 0.5).astype(np.uint8), "RGBA"))
                pen = ImageDraw.Draw(shot)
                for f in frames:
                    if "tyre" in f:
                        r = 32
                        bx, by, tx, ty = f["tyre"]
                        pen.line((bx - r, by, tx - r, ty), fill="yellow", width=2)
                        pen.line((bx + r, by, tx + r, ty), fill="yellow", width=2)
                    for a, b, _ in f["roots"]:
                        pen.ellipse((a - 4, b - 4, a + 4, b + 4), fill="white")
                shots.append(shot)
            both = Image.new("RGB", (source.width * 2, source.height))
            both.paste(shots[0], (0, 0))
            both.paste(shots[1], (source.width, 0))
            both.save(look / f"wind-{name}.png")
    lines = []
    for sheet, frames in index.items():
        lines.append(f"  {json.dumps(sheet)}: [\n" + ",\n".join("    " + json.dumps(f) for f in frames) + "\n  ]")
    INDEX.write_text("{\n" + ",\n".join(lines) + "\n}\n")


main(sys.argv[1:])
