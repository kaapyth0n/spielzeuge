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
"""Render the introductory cast on Apple Silicon. No game runtime dependencies.

From a checkout with npm dependencies, ffmpeg, Python 3.12 and uv:
    uv run scripts/dead-air-voices.py
    uv run scripts/dead-air-voices.py --lang ru --only sister window

Only public model weights are fetched (about 6 GB, once). Text stays local.
Qwen3-TTS CustomVoice and VoiceDesign, Apache-2.0. No user or third-party voice recordings.
https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice
https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign
"""

import argparse
import gc
import json
import os
import subprocess as sp
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / "tmp/first-light/voice"
OUT = ROOT / "public/dead-air/voices"
MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice-8bit"
REVISION = "41d3337e8b7f2843a75841595fc14e4b9a7a4b96"
LANGUAGES = {"ru": "Russian", "de": "German", "en": "English"}
SPEAKERS = {
    "vega": ("ono_anna", "A confident 27-year-old woman. Alert and lively, a little out of breath."),
    "kira": ("sohee", "A cool, confident woman in her thirties with a strong chest voice."),
    "ruslan": ("ryan", "A 36-year-old bus driver. Low, natural, slightly rough male voice."),
    "nika": ("vivian", "A 28-year-old radio host. Clear, warm, confident adult female voice."),
    "vera": ("serena", "A 25-year-old woman. Sweet, gentle and light voice."),
    "lada": ("sohee", "A 42-year-old working woman, mature, low and slightly hoarse."),
}
DIRECTION = {
    "ticket": "Call the last bus of the night, then turn to your friend with a curious question.",
    "vega": "Answering a radio call over a motorcycle engine.",
    "kira": "A friendly voice, telling a stranger to stay with you.",
    "ruslan": "Trying to calm someone who is in trouble.",
    "sister": "A little out of breath, asking a friend to wait for your sister. Smile as you spot her.",
    "window": "With a quiet smile, talking to your sister on the phone.",
    "flood": "Shout a short, urgent warning to the crowd. You are in danger. Loud and fast!",
    "lost": "First confusion, then a desperate, frightened shout to save your sister.",
    "morning": "Soft, intimate, a little haunted. Hardly believing her own words.",
    "tune": "Confident yet inviting. Give a clear radio frequency.",
    "voice": "Amazed and hopeful, then asking your listener to listen closely.",
    "works": "Struggling to stay calm, tired, breathless, a little hopeful.",
    "rescue": "Brief, urgent, practical instructions to a trusted friend.",
    "studio": "Quiet determination. You need to discover the truth.",
    "check": "Brief and direct into a studio microphone, waiting for a response.",
    "knock": "Carefully listening, then puzzled by an unfamiliar knock.",
    "gate": "Clear instructions to a friend, then quiet concern about the third knock.",
    "windowroom": "In a hushed tone, repeating a remembered voice to a close friend.",
    "bus": "Grave but reassuring. Promising to get everyone home.",
    "studio-door": "Speaking to one trusted person. Confide a mystery, then a plan of action.",
}
NUMBERS = {"ru": "двадцать пять", "de": "fünfundzwanzig", "en": "twenty-five"}


def lines():
    # Keep translations in a single place, without a second copy of the script.
    return json.loads(
        sp.check_output(
            [
                "node",
                "--input-type=module",
                "-e",
                """
        import {createServer} from 'vite'
        const vite = await createServer({configFile:false, logLevel:'silent',
          server:{middlewareMode:true, watch:null, hmr:false, ws:false},
          optimizeDeps:{noDiscovery:true}})
        try {
          const {takes}=await vite.ssrLoadModule('/src/dead-air/first-light-lines.ts')
          console.log(JSON.stringify(takes))
        } finally { await vite.close() }
        """,
            ],
            cwd=ROOT,
        )
    )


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


def record(mx, model, batch, lang, seed, directory, style=0):
    texts, voices, prompts = [], [], []
    for row in batch:
        voice, role = SPEAKERS[row["speaker"]]
        texts.append(row[lang].replace("25", NUMBERS[lang]))
        voices.append(voice)
        if style == 0:
            prompts.append(f"Native {LANGUAGES[lang]} speaker. {role} {DIRECTION[row['id']]}")
        else:
            direct = {
                "ru": "Естественный разговор на русском языке без акцента. Спокойно и негромко, как в кино.",
                "de": "Natürliches Hochdeutsch, leise und entspannt, normales Sprechtempo. Wie ein Gespräch unter Freunden.",
                "en": "Natural American English. Speak conversationally and quietly, like a close friend.",
            }
            prompts.append(direct[lang])
    mx.random.seed(seed)
    directory.mkdir(exist_ok=True, parents=True)
    for result in model.batch_generate(
        texts=texts,
        voices=voices,
        instructs=prompts,
        lang_code=LANGUAGES[lang].lower(),
        temperature=0.69 if not style else 0.55,
        top_k=35,
        max_tokens=252,
    ):
        row = batch[result.sequence_idx]
        audio = np.asarray(result.audio.astype(mx.float32))
        if result.sample_rate != 24000 or len(audio) < 7200 or not np.isfinite(audio).all():
            raise ValueError(f"Bad take for {lang}/{row['id']}")
        path = directory / (row["id"] + ".wav")
        sf.write(path, audio, 24000, subtype="FLOAT")
        print(lang, row["id"], f"{len(audio) / 24000:.2f}s", flush=True)
    mx.clear_cache()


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


def mix(row, raw, target):
    samples, sr = sf.read(raw)
    if sr != 24000 or samples.ndim != 1:
        raise ValueError(f"Unexpected voice format in {raw}")
    pause = 300 if row["id"] in {"lost", "flood", "rescue", "sister"} else 370
    slow = row["id"] == "studio-door" and target.parent.name == "de"
    pcm = pace(
        samples,
        230 if slow else pause,
        floor=0.031 if row["id"] in {"kira", "ruslan", "bus", "gate"} else 0.012,
    )
    filters = ["highpass=f=73", "equalizer=f=280:t=q:w=1:g=-1", "equalizer=f=2800:t=q:w=1:g=1"]
    # Lower the tired labourer’s register without dragging out the call.
    if row["speaker"] == "lada":
        filters.extend(["asetrate=22100", "aresample=24000", "atempo=1.145"])
    if slow:
        filters.append("atempo=1.13")
    base = [
        "ffmpeg",
        "-hide_banner",
        "-nostats",
        "-y",
        "-f",
        "f32le",
        "-ar",
        "24000",
        "-ac",
        "1",
        "-i",
        "-",
    ]
    info = sp.run(
        base + ["-af", ",".join(filters + ["loudnorm=print_format=json"]), "-f", "null", "-"],
        capture_output=True,
        check=True,
        input=pcm,
    ).stderr.decode()
    stats = json.loads(info[info.rindex("{") : info.rindex("}") + 1])
    gain = -18 - float(stats["input_i"])
    filters.extend(
        [f"volume={gain:.2f}dB", "alimiter=limit=0.76:attack=4:release=65:level=false:latency=true"]
    )
    target.parent.mkdir(parents=True, exist_ok=True)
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
            str(target),
        ],
        input=pcm,
        check=True,
    )
    print(f"{target.parent.name}/{target.stem} {sf.info(target).duration:.2f}s", flush=True)


# The seed belongs to a whole recording session. Keep the same neighbours
# even when exporting a single line, so sampling draws remain reproducible.
SESSIONS = (
    "ticket sister window flood",
    "lost morning tune voice",
    "works rescue studio check",
    "knock gate windowroom bus",
)
ALT = {
    "ru": "ticket sister lost morning works rescue studio bus",
    "de": "tune voice knock",
    "en": "morning rescue",
}
PRIVATE = {
    "ru": "check windowroom gate studio-door",
    "de": "lost morning rescue studio studio-door",
    "en": "tune voice works studio-door",
}
DESIGN = {
    "window": "A spirited 25-year-old woman with an airy, sweet voice and a sunny, intimate smile asking her sister a small favour. Expressive and gentle.",
    "kira": "An elegant woman in her early thirties with a calm, self-possessed, slightly raspy low voice. Wry smile. Serene warmth in her voice.",
    "vega": "A 27-year-old woman with a confident athletic, slightly husky bright voice. Speaking briskly over the phone in a busy street.",
    "tune": "An adult woman hosting late night radio. Clear midrange, relaxed and engaging. She speaks quickly and warmly to a friend.",
    "ruslan": "A low resonant male voice, aged 36, a friendly capable bus driver. Natural inflections, confident and reassuring.",
}


def project(lang):
    """Yield the chosen take of each line and the casting needed for its seed."""
    solo = set(PRIVATE[lang].split())
    alternate = set(ALT[lang].split())
    for i, ids in enumerate(SESSIONS):
        group = ids.split()
        pickups = set(group) - {"window", "gate"} - solo
        yield "main", 899 + i * 4, group, pickups - alternate
        yield "alternate", 789 + i * 4, group, pickups & alternate
    for key in PRIVATE[lang].split():
        yield "private", 448, [key], {key}
    if lang == "de":
        yield "main", 247, ["gate", "studio-door"], {"gate"}
    if lang == "en":
        yield "main", 574, ["gate", "studio-door"], {"gate"}
    ru = lang == "ru"
    yield "main", 1913, ["vega", "kira", "ruslan"], {"ruslan"} if ru else {"vega"}
    if not ru:
        yield "main", 47, ["window", "vega", "kira", "ruslan"], {"ruslan"}
    cast = ["window", "kira", "vega", "tune" if ru else "ruslan"]
    yield "design", 42, cast, {"window", "kira", "vega"} if ru else {"kira"}
    if not ru:
        yield "design", 71, cast, {"window"}


def individual(mx, model, batch, lang, seed, folder, design):
    mx.random.seed(seed)
    folder.mkdir(exist_ok=True, parents=True)
    name = LANGUAGES[lang]
    if design:
        prompts = [
            f"A native speaker of {name}. {DESIGN[r['id']]} Conversational pace, studio quality audio."
            for r in batch
        ]
        for result in model.batch_generate(
            texts=[r[lang] for r in batch],
            instructs=prompts,
            lang_code=name.lower(),
            temperature=0.71,
            top_k=32,
            max_tokens=160,
        ):
            sf.write(
                folder / (batch[result.sequence_idx]["id"] + ".wav"),
                np.asarray(result.audio.astype(mx.float32)),
                24000,
                subtype="FLOAT",
            )
    else:
        row = batch[0]
        take = next(
            model.generate_custom_voice(
                text=row[lang].replace("25", NUMBERS[lang]),
                speaker=SPEAKERS[row["speaker"]][0],
                language=name.lower(),
                instruct="Shout urgently, quick and alarmed."
                if row["id"] == "lost"
                else f"Speak naturally in native {name}, conversationally, with a warm low tone. Normal speed.",
                temperature=0.64,
                top_k=34,
                max_tokens=242,
            )
        )
        sf.write(
            folder / (row["id"] + ".wav"),
            np.asarray(take.audio.astype(mx.float32)),
            24000,
            subtype="FLOAT",
        )
    mx.clear_cache()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--lang", choices=list(LANGUAGES))
    parser.add_argument("--only", nargs="+", help="Line IDs, e.g. ticket sister")
    parser.add_argument("--out", type=Path, default=OUT)
    options = parser.parse_args()
    rows = {r["id"]: r for r in lines()}
    wanted = set(options.only or rows)
    langs = [options.lang] if options.lang else list(LANGUAGES)
    if not wanted <= rows.keys():
        parser.error(f"Unknown line IDs {wanted - rows.keys()}")
    for lang in langs:
        route = [key for *_, ids in project(lang) for key in ids]
        if sorted(route) != sorted(rows):
            raise ValueError(f"Check that every {lang} line has one selected take.")
    for design in (False, True):
        # Release each set of weights before loading the next one.
        model = None
        for lang in langs:
            for kind, seed, ids, takes in project(lang):
                selected = wanted & takes
                if not selected or (kind == "design") != design:
                    continue
                if model is None:
                    mx, model = engine(design)
                folder = CACHE / "studio" / lang / f"{kind}-{seed}"
                batch = [rows[k] for k in ids]
                # The original group included a scratch read by Nika. Only Ruslan's
                # separate gate take is exported, alongside the original neighbours.
                if "knock" in ids and "gate" in ids:
                    batch[ids.index("gate")] = {**rows["gate"], "speaker": "nika"}
                if kind in {"private", "design"}:
                    individual(mx, model, batch, lang, seed, folder, design)
                else:
                    record(mx, model, batch, lang, seed, folder, kind == "alternate")
                for key in sorted(selected):
                    mix(rows[key], folder / f"{key}.wav", options.out / lang / f"{key}.mp3")
        if model is not None:
            del model
            gc.collect()
            mx.clear_cache()


if __name__ == "__main__":
    main()
