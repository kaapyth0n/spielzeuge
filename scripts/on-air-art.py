# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["pillow==12.0.0", "numpy==2.3.5", "scipy==1.16.3"]
# ///
"""Turn generated sheets on a flat green background into game art.

    uv run scripts/on-air-art.py <folder with PNG sheets> [names...]

ride-*, side-*, walk-*, mount-*, npc, crowd, deck, fx-*: every figure is cut out on
its own (an arm or a chain may reach into the next cell), packed tightly and
given an anchor: the point where the wheels or feet touch the ground.
face-* with parts-*: six emotions plus eye and mouth patches for blinking and
lip sync. bg-*, cut-*: plain pictures. Everything lands in public/on-air/art,
the coordinates in src/on-air/atlas.json.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/on-air/art"
INDEX = ROOT / "src/on-air/atlas.json"
GRID = {"walk-": (4, 2), "fx-": (4, 2), "crowd": (4, 2)}
# Largest side of a frame in the game. Close-ups keep more pixels.
SCALE = {"side-": 0.8, "walk-": 1.0, "npc": 1.0, "crowd": 0.62, "deck": 1.0, "ride-": 0.86, "fx-": 0.75, "mount-": 1.0}


# Where the eyes (below the brows) and the mouth sit in a 512 px portrait.
PLACES = {
    "nika": ((160, 188, 370, 242), (204, 266, 340, 354)),
    "vega": ((160, 180, 365, 240), (202, 258, 326, 350)),
    "kai": ((230, 158, 370, 216), (214, 232, 342, 326)),
    "kira": ((186, 180, 360, 236), (216, 256, 344, 350)),
    "ruslan": ((156, 150, 344, 200), (184, 238, 330, 330)),
    "iskra": ((222, 160, 388, 226), (238, 232, 368, 324)),
    "director": ((146, 168, 344, 222), (186, 250, 312, 340)),
}


def cutout(path):
    """Green screen to straight alpha. Turquoise hair has as much blue as
    green, so the key only looks at green above BOTH other channels."""
    rgb = np.asarray(Image.open(path).convert("RGB")).astype(np.float32) / 255
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    spill = g - np.maximum(r, b)
    alpha = np.clip(1 - (spill - 0.12) / 0.5, 0, 1)
    # Remove the screen's own colour from half covered edge pixels.
    screen = np.array([0.0, 0.98, 0.03], np.float32)
    a = np.maximum(alpha, 0.04)[..., None]
    clean = np.clip((rgb - (1 - a) * screen) / a, 0, 1)
    top = np.maximum(clean[..., 0], clean[..., 2])
    edge = (alpha < 0.995) | nd.binary_dilation(alpha < 0.5, iterations=2)
    clean[..., 1] = np.where(edge, np.minimum(clean[..., 1], top + 0.02), clean[..., 1])
    return np.dstack([clean, alpha])


def picture(rgba):
    return Image.fromarray((np.clip(rgba, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")


def pack(name, sheet, cols, rows, scale):
    h, w = sheet.shape[:2]
    alpha = sheet[..., 3]
    # Bridge small gaps, so a spark or a chain link stays with its owner.
    labels, count = nd.label(nd.binary_dilation(alpha > 0.35, iterations=5))
    sizes = nd.sum_labels(np.ones_like(alpha), labels, range(1, count + 1))
    owner = np.zeros(count + 1, int) - 1
    centres = nd.center_of_mass(np.ones_like(alpha), labels, range(1, count + 1))
    for i, (cy, cx) in enumerate(centres):
        if sizes[i] > 140:
            owner[i + 1] = min(rows - 1, int(cy / h * rows)) * cols + min(cols - 1, int(cx / w * cols))
    cell = owner[labels]
    frames = []
    for k in range(cols * rows):
        mask = (cell == k) & (labels > 0)
        ys, xs = np.nonzero(mask & (alpha > 0.06))
        if not len(ys):
            frames.append(None)
            continue
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        part = sheet[y0:y1, x0:x1].copy()
        part[..., 3] *= mask[y0:y1, x0:x1]
        solid = part[..., 3] > 0.6
        low = np.nonzero(solid[int(len(solid) * 0.93) :].any(axis=0))[0]
        foot = (low.min() + low.max()) / 2 if len(low) else (x1 - x0) / 2
        # Cell middle and floor, for figures that must not jump between frames.
        frames.append((part, foot, (k % cols + 0.5) * w / cols - x0, (k // cols + 1) * h / rows - y1))
    # Shelf packing, tallest first.
    items = []
    for k, f in enumerate(frames):
        if not f:
            continue
        img = picture(f[0])
        size = max(1, round(img.width * scale)), max(1, round(img.height * scale))
        items.append((k, img.resize(size, Image.LANCZOS), [round(float(v) * scale, 1) for v in f[1:]]))
    width = max(1024, max(i[1].width for i in items) + 4)
    x = y = shelf = 0
    where = {}
    for k, img, foot in sorted(items, key=lambda i: -i[1].height):
        if x + img.width + 4 > width:
            x, y, shelf = 0, y + shelf + 4, 0
        where[k] = [x + 2, y + 2, img.width, img.height, *foot]
        x += img.width + 4
        shelf = max(shelf, img.height)
    atlas = Image.new("RGBA", (width, y + shelf + 4))
    for k, img, _ in items:
        atlas.paste(img, tuple(where[k][:2]))
    atlas.save(OUT / f"{name}.webp", quality=88, method=6, alpha_quality=92)
    return {"w": atlas.width, "h": atlas.height, "frames": [where.get(k) for k in range(cols * rows)]}


def grey(a):
    return a[..., :3].mean(axis=2) * a[..., 3] + (1 - a[..., 3]) * 0.4


def shift_between(a, b, mask, reach=14):
    """Offset that puts picture b over picture a, compared on `mask` only."""
    best = None
    ys, xs = np.nonzero(mask)
    y0, y1, x0, x1 = max(reach, ys.min()), min(a.shape[0] - reach, ys.max()), max(reach, xs.min()), min(a.shape[1] - reach, xs.max())
    ref, m = a[y0:y1, x0:x1], mask[y0:y1, x0:x1]
    for step, span, centre in ((3, reach, (0, 0)), (1, 3, None)):
        cy, cx = centre or best[1:]
        for dy in range(cy - span, cy + span + 1, step):
            for dx in range(cx - span, cx + span + 1, step):
                if abs(dy) > reach or abs(dx) > reach:
                    continue
                d = np.abs(b[y0 - dy : y1 - dy, x0 - dx : x1 - dx] - ref)
                e = d[m].mean()
                if best is None or e < best[0]:
                    best = (e, dy, dx)
    return best


def region(a, b, inside):
    d = nd.gaussian_filter(np.abs(a - b), 2.2) * inside
    hot = d > max(0.035, d.max() * 0.22)
    labels, n = nd.label(nd.binary_dilation(hot, iterations=5))
    if not n:
        return None
    sizes = nd.sum_labels(d, labels, range(1, n + 1))
    keep = np.isin(labels, [i + 1 for i in range(n) if sizes[i] > sizes.max() * 0.16])
    return keep


def face(name, folder):
    base = cutout(folder / f"face-{name}.png")
    H, W = base.shape[0] // 2, base.shape[1] // 3
    cells = [base[(k // 3) * H : (k // 3 + 1) * H, (k % 3) * W : (k % 3 + 1) * W] for k in range(6)]
    info = {"w": W * 3, "h": H * 2, "cell": [W, H]}
    picture(base).save(OUT / f"face-{name}.webp", quality=88, method=6, alpha_quality=92)
    parts = folder / f"parts-{name}.png"
    if not parts.exists():
        return info
    p = cutout(parts)
    pc = [p[(k // 3) * H : (k // 3 + 1) * H, (k % 3) * W : (k % 3 + 1) * W] for k in range(6)]
    gb, gp = [grey(c) for c in cells], [grey(c) for c in pc]
    yy, xx = np.mgrid[0:H, 0:W]
    boxes = [(xx > x0) & (xx < x1) & (yy > y0) & (yy < y1) for x0, y0, x1, y1 in PLACES[name]]
    face_only = (cells[0][..., 3] > 0.9) & (yy > 120) & (yy < 400) & (xx > 130) & (xx < 390)
    quiet = face_only & ~nd.binary_dilation(boxes[0] | boxes[1], iterations=6)
    # First line up the six part cells with each other, then find what moves.
    own = [shift_between(gp[2], gp[k], quiet) for k in range(6)]
    moved = [np.roll(pc[k], own[k][1:], (0, 1)) for k in range(6)]
    gm = [grey(c) for c in moved]
    eyes = region(gm[1], np.median(np.stack(gm[2:]), axis=0), boxes[0])
    # The whole mouth box: a grin underneath must not show beside small lips.
    eyes, mouth = nd.binary_dilation(eyes, iterations=4) & boxes[0], boxes[1]
    offsets = [[int(v) for v in shift_between(gb[k], gm[2], quiet)[1:]] for k in range(6)]

    def patch(source, mask):
        ys, xs = np.nonzero(nd.binary_dilation(mask, iterations=9))
        x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
        soft = nd.gaussian_filter(nd.binary_dilation(nd.binary_closing(mask, iterations=9), iterations=2).astype(np.float32), 2.6)
        out = source[y0:y1, x0:x1].copy()
        out[..., 3] *= np.clip(soft[y0:y1, x0:x1] * 1.15, 0, 1)
        return out, int(x0), int(y0)

    pieces = [patch(moved[k], eyes) for k in (0, 1)] + [patch(moved[k], mouth) for k in (2, 3, 4, 5)]
    width = max(sum(q[0].shape[1] for q in pieces[:2]), sum(q[0].shape[1] for q in pieces[2:])) + 16
    high = pieces[0][0].shape[0], pieces[2][0].shape[0]
    atlas = Image.new("RGBA", (width, sum(high) + 8))
    x, places = 0, []
    for i, (img, px, py) in enumerate(pieces):
        if i == 2:
            x = 0
        y = 2 if i < 2 else high[0] + 6
        atlas.paste(picture(img), (x + 2, y))
        places.append([x + 2, y, img.shape[1], img.shape[0], px, py])
        x += img.shape[1] + 4
    atlas.save(OUT / f"face-{name}-fx.webp", quality=92, method=6, alpha_quality=96)
    info["fx"] = {"w": atlas.width, "h": atlas.height, "eyes": places[:2], "mouth": places[2:]}
    # [dy, dx] of every emotion against the parts sheet.
    info["shift"] = offsets
    return info


def main():
    folder = Path(sys.argv[1])
    names = sys.argv[2:] or [p.stem for p in sorted(folder.glob("*.png")) if "ref" not in p.stem]
    OUT.mkdir(parents=True, exist_ok=True)
    index = json.loads(INDEX.read_text()) if INDEX.exists() else {}
    for name in names:
        path = folder / f"{name}.png"
        if name.startswith("parts-"):
            continue
        if name.startswith("face-"):
            index[name] = face(name[5:], folder)
        elif name == "logo":
            img = picture(cutout(path))
            img = img.crop(img.getbbox())
            img.save(OUT / "logo.webp", quality=90, method=6)
            index[name] = {"w": img.width, "h": img.height}
        elif name.startswith(("bg-", "cut-", "cover")):
            img = Image.open(path).convert("RGB")
            img.save(OUT / f"{name}.webp", quality=86, method=6)
            index[name] = {"w": img.width, "h": img.height}
        else:
            key = next((k for k in SCALE if name.startswith(k)), "")
            cols, rows = next((v for k, v in GRID.items() if name.startswith(k)), (3, 2))
            index[name] = pack(name, cutout(path), cols, rows, SCALE.get(key, 1))
        print(name, json.dumps(index[name])[:150], flush=True)
    INDEX.write_text(json.dumps(dict(sorted(index.items())), separators=(",", ":")).replace('},"', '},\n"') + "\n")


if __name__ == "__main__":
    main()
