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
"""Record the lines from src/<game>/voice-lines.ts on Apple Silicon.

    uv run scripts/voices.py <game> [--lang ru] [--only line1 line2] [--out path]

Requires npm dependencies and ffmpeg. Inference is local, with no API keys.
The first run downloads about 3 GB into tmp/voices for each model used.
Qwen3-TTS CustomVoice and VoiceDesign, Apache-2.0:
https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice
https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign
"""

import argparse
import gc
import json
import os
import runpy
import subprocess as sp
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / "tmp/voices"
MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice-8bit"
REVISION = "41d3337e8b7f2843a75841595fc14e4b9a7a4b96"
LANGUAGES = {"ru": "Russian", "de": "German", "en": "English"}


def engine(design=False):
    os.environ["HF_HOME"] = str(CACHE / "hfc")
    os.environ["HF_HUB_DISABLE_IMPLICIT_TOKEN"] = "1"
    os.environ.setdefault("HF_HUB_DISABLE_XET", "1")
    import mlx.core as mx
    from huggingface_hub import snapshot_download
    from mlx_audio.tts.utils import load_model

    mx.set_cache_limit(256 * 1024**2)
    folder = CACHE / ("design" if design else "custom")
    name = MODEL.replace("CustomVoice", "VoiceDesign") if design else MODEL
    rev = "f90d617701d9f7f4ca499291e0b57f2b3c2fd2ee" if design else REVISION
    if (
        not (folder / "model.safetensors").exists()
        or not (folder / "speech_tokenizer/model.safetensors").exists()
    ):
        snapshot_download(name, revision=rev, local_dir=folder, token=False)
    return mx, load_model(folder)


def record(mx, model, lang, texts, prompts, voices, *, seed=448, **sampling):
    """Render a single CustomVoice line or a seeded group of takes."""
    mx.random.seed(seed)
    name = LANGUAGES[lang].lower()
    if len(texts) == 1 and voices:
        take = next(
            model.generate_custom_voice(
                text=texts[0],
                speaker=voices[0],
                language=name,
                instruct=prompts[0],
                **sampling,
            )
        )
        results = [(0, take)]
    else:
        results = (
            (r.sequence_idx, r)
            for r in model.batch_generate(
                texts=texts,
                instructs=prompts,
                lang_code=name,
                **({"voices": voices} if voices else {}),
                **sampling,
            )
        )
    audio = {}
    for index, result in results:
        # Match the original floating-point WAV round trip before mastering.
        samples = np.asarray(result.audio.astype(mx.float32)).astype(np.float64)
        if result.sample_rate != 24000 or len(samples) < 7200 or not np.isfinite(samples).all():
            raise ValueError(f"Bad take for {lang}: {texts[index]}")
        audio[index] = samples
    mx.clear_cache()
    return audio


def pace(samples, pause_ms, floor=0.012):
    # Chop only the middle of prolonged silence. Leave breaths, consonants
    # and room tone on both sides. Work in 10 ms frames at native sample rate.
    hop = 240
    rms = np.sqrt(np.mean(np.pad(samples**2, (0, -len(samples) % hop)).reshape(-1, hop), axis=1))
    voiced = np.flatnonzero(rms > rms.max() * floor)
    if not len(voiced):
        raise ValueError("No speech in take")
    start = max(0, voiced[0] - 4) * hop
    keep = round(pause_ms / 10)
    end = (voiced[-1] + 11) * hop
    pieces = []
    for i in np.flatnonzero(np.diff(voiced) > keep + 4):
        left = (voiced[i] + keep // 2 + 1) * hop
        right = (voiced[i + 1] - keep // 2) * hop
        pieces.append(samples[start:left])
        ramp = np.linspace(0, 1, hop, endpoint=False)
        pieces.append((1 - ramp) * samples[left : left + hop] + ramp * samples[right - hop : right])
        start = right
    pieces.append(samples[start:end])
    audio = np.concatenate(pieces)
    ramp = np.linspace(0, 1, 120)
    audio[:120] *= ramp
    audio[-120:] *= ramp[::-1]
    return np.pad(audio, (0, max(0, end - len(samples)))).astype("<f4").tobytes()


def mix(samples, target, *, pause=370, floor=0.012, effects=()):
    pcm = pace(samples, pause, floor)
    filters = ["highpass=f=73", "equalizer=f=280:t=q:w=1:g=-1", "equalizer=f=2800:t=q:w=1:g=1", *effects]
    base = ["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", "24000", "-ac", "1", "-i", "-"]
    info = sp.run(
        base
        + [
            "-af",
            ",".join(filters + ["apad=whole_dur=0.4", "loudnorm=print_format=json"]),
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        check=True,
        input=pcm,
    ).stderr.decode()
    stats = json.loads(info[info.rindex("{") : info.rindex("}") + 1])
    gain = -18 - float(stats["input_i"])
    if not np.isfinite(gain):
        raise ValueError(f"No measurable speech for {target}")
    filters.extend(
        [f"volume={gain:.2f}dB", "alimiter=limit=0.76:attack=4:release=65:level=false:latency=true"]
    )
    target.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(dir=target.parent) as tmp:
        clip = Path(tmp) / target.name
        sp.run(
            base
            + [
                "-v",
                "error",
                "-af",
                ",".join(filters),
                "-map_metadata",
                "-1",
                "-codec:a",
                "libmp3lame",
                "-b:a",
                "96k",
                str(clip),
            ],
            input=pcm,
            check=True,
        )
        duration = sf.info(clip).duration
        clip.replace(target)
    print(f"{target.parent.name}/{target.stem} {duration:.2f}s", flush=True)


def sessions(rows, cast, lang, profile=None):
    """Keep approved sessions intact. Give every new line its own independent seed."""
    # Pronunciation hints are production text only. Keep caption matching intact.
    rows = {key: {**row, lang: row.get("spoken", {}).get(lang, row[lang])} for key, row in rows.items()}
    approved = set()
    name = LANGUAGES[lang]
    if profile:
        for ids, options, export in profile(rows, cast, lang, name):
            if approved.intersection(export):
                raise ValueError(f"Duplicate takes for {lang}: {approved.intersection(export)}")
            approved.update(export)
            yield ids, options, export
    for key, row in rows.items():
        if key in approved:
            continue
        actor = cast[row["speaker"]]
        prompt = f"Native {name} speaker. {actor['description']} {row.get('direction', '')}".strip()
        yield (
            [key],
            {
                "texts": [row[lang]],
                "voices": [actor["voice"]],
                "prompts": [prompt],
                "temperature": 0.64,
                "top_k": 34,
                "max_tokens": 512,
            },
            {key: {}},
        )


def render(data, langs, wanted, out, profile=None):
    rows = {r["id"]: r for r in data["takes"]}
    jobs = []
    for lang in langs:
        for ids, options, export in sessions(rows, data["cast"], lang, profile):
            selected = wanted.intersection(export)
            if selected:
                jobs.append((lang, ids, options, export, selected))

    # Never keep both models in memory at once.
    for design in (False, True):
        model = None
        for lang, ids, options, export, selected in jobs:
            if (options["voices"] is None) != design:
                continue
            if model is None:
                mx, model = engine(design)
            audio = record(mx, model, lang, **options)
            for key in sorted(selected):
                mix(audio[ids.index(key)], out / lang / f"{key}.mp3", **export[key])
        if model is not None:
            del model
            gc.collect()
            mx.clear_cache()


def main(game=None, profile=None):
    parser = argparse.ArgumentParser(description=__doc__)
    if game is None:
        parser.add_argument("game")
    parser.add_argument("--lang", choices=list(LANGUAGES))
    parser.add_argument("--only", nargs="+", help="Line IDs to render")
    parser.add_argument("--out", type=Path, help="Override public/<game>/voices")
    options = parser.parse_args()
    game = game or options.game
    data = json.loads(sp.check_output(["node", "scripts/voice-lines.mjs", game, "--json"], cwd=ROOT))
    keys = {row["id"] for row in data["takes"]}
    wanted = set(options.only or keys)
    if not wanted <= keys:
        parser.error(f"Unknown line IDs {wanted - keys}")
    # A game can keep its own previously approved batches and mix settings.
    custom = Path(__file__).with_name(f"{game}-voices.py")
    if profile is None and custom.is_file():
        profile = runpy.run_path(str(custom))["sessions"]
    langs = [options.lang] if options.lang else list(LANGUAGES)
    render(data, langs, wanted, options.out or ROOT / "public" / game / "voices", profile)


if __name__ == "__main__":
    main()
