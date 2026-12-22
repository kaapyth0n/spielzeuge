# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = [
#   "mlx-audio==0.6.10",
#   "mlx==0.32.5",
#   "transformers==5.27.1",
#   "numpy==2.5.5",
#   "soundfile==0.14.0",
# ]
# ///
"""Record src/on-air/voice-lines.ts with one steady voice per character.

    uv run scripts/on-air-record.py [--lang ru] [--only pro-01 kai-04] [--force]

Vega, Nika, Kira, Ruslan and the Signal keep the voices they had in DEAD AIR:
an approved synthetic take from that pack is the reference. New characters are
designed once per language (tmp/voices/on-air) and then reused as a reference.
Existing files are skipped, so an interrupted run can simply be started again.
Set VOICE_CACHE to a folder with the model weights to avoid a second download.
"""
import argparse
import gc
import json
import os
import runpy
import subprocess as sp
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
lab = runpy.run_path(str(ROOT / "scripts/voices.py"), run_name="lab")
if os.environ.get("VOICE_CACHE"):
    lab["engine"].__globals__["CACHE"] = Path(os.environ["VOICE_CACHE"])
OUT = ROOT / "public/on-air/voices"
LAB = ROOT / "tmp/voices/on-air"
LANGUAGES = lab["LANGUAGES"]

# Speaker -> approved line in the DEAD AIR pack.
KNOWN = {
    "vega": "light-vega",
    "nika": "kitchen-splice",
    "kira": "glint-kira-b",
    "ruslan": "tape-ruslan-ending-b",
    # The Signal speaks with Vera's voice. The player learns why in episode 5.
    "signal": "metro-count",
}
# New characters: seed, voice design, and a long steady line to design them on.
NEW = {
    "kai": (
        155,
        "Native {name} speaker. Man of thirty-five, leader of a biker gang. Rough, resonant baritone with "
        "gravel, amused and self-assured. Speaking to an old rival with a grin.",
        "kai-01",
    ),
    "iskra": (
        501,
        "Native {name} speaker. Woman of twenty-seven, a mechanic and motorcycle rider. Bright, slightly raspy, "
        "quick and cheeky adult voice. Teasing someone she likes.",
        "l1-10",
    ),
    "director": (
        92,
        "Native {name} speaker. Woman of fifty, head of a corporation. Low, cool, elegant and precise voice. "
        "Quiet authority, no hurry.",
        "end-01",
    ),
}


def rows(game):
    data = json.loads(sp.check_output(["node", "scripts/voice-lines.mjs", game, "--json"], cwd=ROOT))
    return {r["id"]: r for r in data["takes"]}


def said(row, lang):
    return row.get("spoken", {}).get(lang, row[lang])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--lang", choices=list(LANGUAGES))
    parser.add_argument("--only", nargs="+")
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--seed", type=int, default=448)
    options = parser.parse_args()
    langs = [options.lang] if options.lang else list(LANGUAGES)
    script, archive = rows("on-air"), rows("dead-air")
    wanted = options.only or list(script)

    anchors, design = {}, []
    for lang in langs:
        for who, key in KNOWN.items():
            path = ROOT / f"public/dead-air/voices/{lang}/{key}.mp3"
            anchors[who, lang] = path, said(archive[key], lang)
        for who, (seed, prompt, key) in NEW.items():
            path = LAB / lang / f"{who}.mp3"
            anchors[who, lang] = path, said(script[key], lang)
            if not path.is_file():
                design.append((lang, path, seed, prompt.format(name=LANGUAGES[lang]), said(script[key], lang)))
    if design:
        mx, model = lab["engine"](True)
        for lang, path, seed, prompt, text in design:
            audio = lab["record"](
                mx, model, lang, [text], [prompt], None, seed=seed, temperature=0.7, top_k=40, max_tokens=700
            )
            lab["mix"](audio[0], path)
        del model
        gc.collect()
        mx.clear_cache()

    jobs = [
        (lang, key)
        for lang in langs
        for key in wanted
        if options.force or not (OUT / lang / f"{key}.mp3").is_file()
    ]
    print(f"{len(jobs)} lines to record", flush=True)
    if not jobs:
        return
    mx, model = lab["engine"](reference=True)
    for lang, key in jobs:
        row = script[key]
        text = said(row, lang)
        audio = lab["record"](
            mx,
            model,
            lang,
            [text],
            [""],
            None,
            seed=options.seed,
            reference=anchors[row["speaker"], lang],
            temperature=0.68,
            top_k=40,
            # About 12 audio tokens a second. A runaway take stops here.
            max_tokens=90 + 7 * len(text),
        )
        lab["mix"](audio[0], OUT / lang / f"{key}.mp3")


if __name__ == "__main__":
    main()
