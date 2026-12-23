# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = [
#   "mlx-audio==0.6.10",
#   "mlx==0.32.5",
#   "transformers==5.27.1",
#   "numpy==2.5.5",
#   "scipy==1.18.1",
#   "soundfile==0.14.0",
# ]
# ///
"""Record takes for src/on-air/voice-lines.ts. scripts/on-air-pick.py chooses between them.

    uv run scripts/on-air-record.py [--lang ru] [--only pro-01 kai-04] [--takes 1 2 3]

VoxCPM2 (Apache-2.0) copies a character from one approved recording and also
follows the `direction` of the line. Qwen3-TTS Base, which recorded the first
version, ignores directions: a scream and a tired whisper came out alike.

Vega, Nika, Kira, Ruslan and the Signal are copied from DEAD AIR, the new
characters from scripts/voice-room/on-air/<lang>/<speaker>.mp3.
Raw takes go to tmp/voices/on-air/takes/<lang>/<id>.<take>.wav. Existing takes
are skipped, so an interrupted run can simply be started again.

A Russian vowel followed by U+0301 is stressed, the model obeys it. Use it in
`spoken.ru` for words that can be read in two ways.

The first run downloads 3.2 GB to tmp/voices/vox. Set VOICE_CACHE to a folder
that already has it.
"""
import argparse
import json
import os
import subprocess as sp
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CACHE = Path(os.environ.get("VOICE_CACHE", ROOT / "tmp/voices"))
MODEL = "mlx-community/VoxCPM2-8bit"
REVISION = "d52725898a0675703f7f9ddc5a4d1a3cdbb99032"
# Speaker -> approved line in the DEAD AIR pack.
KNOWN = {
    "vega": "light-vega",
    "nika": "kitchen-splice",
    "kira": "glint-kira-b",
    "ruslan": "tape-ruslan-ending-b",
    # The Signal speaks with Vera's voice. The player learns why in episode 5.
    "signal": "metro-count",
}
TAKES = ROOT / "tmp/voices/on-air/takes"
LANGUAGES = ("ru", "de", "en")


def lines():
    return json.loads(sp.check_output(["node", "scripts/voice-lines.mjs", "on-air", "--json"], cwd=ROOT))["takes"]


def said(row, lang):
    return row.get("spoken", {}).get(lang, row[lang])


def anchor(speaker, lang):
    if speaker in KNOWN:
        return ROOT / f"public/dead-air/voices/{lang}/{KNOWN[speaker]}.mp3"
    return ROOT / f"scripts/voice-room/on-air/{lang}/{speaker}.mp3"


def engine():
    folder = CACHE / "vox"
    os.environ["HF_HUB_DISABLE_IMPLICIT_TOKEN"] = "1"
    from mlx_audio.tts.utils import load_model

    if not (folder / "model.safetensors").is_file():
        from huggingface_hub import snapshot_download

        snapshot_download(MODEL, revision=REVISION, local_dir=folder, token=False, ignore_patterns=["*.wav"])
    return load_model(folder)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--lang", choices=LANGUAGES)
    parser.add_argument("--only", nargs="+")
    parser.add_argument("--takes", nargs="+", type=int, default=[1, 2, 3], help="each number is a seed")
    options = parser.parse_args()
    jobs = [
        (lang, row, take)
        for lang in ([options.lang] if options.lang else LANGUAGES)
        for row in lines()
        if not options.only or row["id"] in options.only
        for take in options.takes
        if not (TAKES / lang / f"{row['id']}.{take}.wav").is_file()
    ]
    print(f"{len(jobs)} takes to record", flush=True)
    if not jobs:
        return
    import mlx.core as mx
    import numpy as np
    import soundfile as sf

    model = engine()
    start, seconds = time.time(), 0.0
    for lang, row, take in jobs:
        text = said(row, lang)
        mx.random.seed(take)
        result = next(
            model.generate(
                text=text,
                ref_audio=str(anchor(row["speaker"], lang)),
                instruct=row["direction"].rstrip("."),
                # 2 is the default. At 3 a shouting Nika stays closer to herself.
                cfg_value=2.5,
                # About 6 patches a second. A runaway take stops here.
                max_tokens=40 + 2 * len(text),
            )
        )
        audio = np.asarray(result.audio.astype(mx.float32)).flatten()
        path = TAKES / lang / f"{row['id']}.{take}.wav"
        path.parent.mkdir(parents=True, exist_ok=True)
        sf.write(path, audio, result.sample_rate)
        mx.clear_cache()
        seconds += len(audio) / result.sample_rate
        print(f"{lang}/{path.stem} {len(audio) / result.sample_rate:.2f}s", flush=True)
    print(f"{seconds:.0f}s of speech in {time.time() - start:.0f}s", flush=True)


if __name__ == "__main__":
    main()
