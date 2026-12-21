# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["numpy==2.5.5", "soundfile==0.14.0"]
# ///
"""Build an offline audition page for a game's three-language voice pack.

npm run voices:listen -- <game> [--compare tmp/preview]
Only the HTML is written. Audio stays in the source folders.
"""
import argparse
import json
import os
from pathlib import Path
import subprocess
from urllib.parse import quote

import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = ROOT / "tmp" / "voice-room"
LEVELS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-"


def measure(path):
    if not path.is_file():
        return None
    samples, hz = sf.read(path, dtype="float32", always_2d=True)
    if not len(samples) or not np.isfinite(samples).all():
        raise ValueError(f"Bad audio in {path}")
    # Compact 112-bar preview. Scale only the drawing, never the sound.
    peaks = np.max(np.abs(samples), axis=1)
    bars = np.pad(peaks, (0, -len(peaks) % 112)).reshape(112, -1).max(axis=1)
    scale = max(0.01, np.quantile(bars, 0.95))
    levels = np.rint(np.minimum(bars / scale, 1) ** 0.69 * 63).astype(int)
    return {
        "ms": round(len(samples) * 1000 / hz),
        "wave": "".join(LEVELS[v] for v in levels),
    }


def relative(folder):
    return quote(os.path.relpath(folder, OUT)) + "/"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("game")
    parser.add_argument("--compare", type=Path, help="Local alternate recordings in <dir>/{ru,de,en}/")
    args = parser.parse_args()
    # Read the same validated script used by the local renderer, including spoken hints.
    book = json.loads(subprocess.check_output(
        ["node", "scripts/voice-lines.mjs", args.game, "--json"], cwd=ROOT
    ))
    base = ROOT / "public" / args.game / "voices"
    other = args.compare.resolve() if args.compare else None
    if other and (not other.is_dir() or other == base.resolve()):
        parser.error("--compare must point to a separate folder of recordings")
    rows = []
    alternatives = total = 0
    for line in book["takes"]:
        row = {"id": line["id"], "speaker": line["speaker"]}
        for lang in ("ru", "de", "en"):
            suffix = Path(lang) / (line["id"] + ".mp3")
            original = measure(base / suffix)
            preview = measure(other / suffix) if other else None
            total += int(bool(original))
            alternatives += int(bool(preview))
            row[lang] = {
                "text": line[lang],
                "spoken": line.get("spoken", {}).get(lang),
                "main": original,
                "preview": preview,
            }
        rows.append(row)
    if other and not alternatives:
        parser.error("No matching <language>/<id>.mp3 in --compare folder")
    if not total and not alternatives:
        parser.error("No recordings yet. Run npm run voices first.")
    data = {"game": args.game, "main": relative(base), "rows": rows,
            "preview": relative(other) if other else None}
    # Escape markup in captions or directions before embedding JSON in a script tag.
    payload = json.dumps(data, ensure_ascii=False, separators=(",", ":")).replace("<", r"\u003c")
    html = (HERE / "index.html").read_text(encoding="utf-8")
    html = html.replace("/* ROOM_CSS */", (HERE / "room.css").read_text(encoding="utf-8"))
    html = html.replace("/* ROOM_JS */", (HERE / "room.js").read_text(encoding="utf-8"))
    OUT.mkdir(exist_ok=True, parents=True)
    output = OUT / (args.game + ("-compare" if other else "") + ".html")
    output.write_text(html.replace("/* ROOM_DATA */", payload), encoding="utf-8")
    print(f"{len(rows)} lines, {total} recordings, {alternatives} alternate takes")
    print(output.as_uri())


if __name__ == "__main__":
    main()
