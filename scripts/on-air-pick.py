# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = [
#   "mlx-audio==0.6.10",
#   "mlx==0.32.5",
#   "transformers==5.27.1",
#   "torch==2.9.1",
#   "numpy==2.5.5",
#   "scipy==1.18.1",
#   "soundfile==0.14.0",
# ]
# ///
"""Choose the best take of every ON AIR line and put it into the game.

    uv run scripts/on-air-pick.py --lang ru [--only pro-01] [--dry] [--choose pro-01=2]

Four checks on every take from scripts/on-air-record.py:

  words     whisperkit-cli writes down what it hears, compared with the script
  stress    Russian only, see scripts/voice-ear.py
  voice     speaker embedding against all the other takes of that character
  delivery  how far the pitch sits above or below the calm voice of the character,
            compared with LIFT below

The table shows every take, the winner first. It replaces listening for wrong
words and wrong stress. It does not replace listening for a good performance.
"""
import argparse
import difflib
import json
import os
import re
import runpy
import subprocess as sp
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

ROOT = Path(__file__).resolve().parents[1]
lab = runpy.run_path(str(ROOT / "scripts/voices.py"), run_name="lab")
studio = runpy.run_path(str(ROOT / "scripts/on-air-record.py"), run_name="studio")
ear = runpy.run_path(str(ROOT / "scripts/voice-ear.py"), run_name="ear")
CACHE, TAKES = studio["CACHE"], studio["TAKES"]
MASTERED = TAKES.parent / "mastered"
OUT = ROOT / "public/on-air/voices"
# Which take is in the game. The take number is the seed, so any line can be recorded again exactly.
CHOSEN = ROOT / "scripts/voice-room/on-air/takes.json"
WHISPER = Path.home() / (
    "Library/Application Support/MacWhisper/models/whisperkit/models/argmaxinc/"
    "whisperkit-coreml/openai_whisper-large-v3-v20240930"
)
# Semitones above or below the calm voice. Lines that are not here are near 0.
LIFT = {
    "pro-10": 6, "kai-three": 6, "city-01": 5, "l1-16": 5, "tut-solo": 5, "tut-dodge": 4, "tut-boost": 4,
    "l1-05": 4, "l1-04": 4, "kai-two": 4, "pro-01": 3, "pro-02": 3, "tut-perfect": 3, "l1-02": 3, "l1-07": 3,
    "l1-09": 3, "l1-10": 2, "l1-18": 2, "l2-02": 3, "kai-hit": 3, "pro-05": 1, "l1-11": 1,
    "base-01": -2, "pro-09": -1, "eve-04": -1, "eve-06": -2, "eve-a3v": -1, "eve-b3r": -1, "rus-03": -1,
    "l1-13": -1, "kai-03": -2, "kai-01": -1, "end-02": -1, "pro-11": -1,
}  # fmt: skip


def master(job):
    raw, target = job
    if not target.is_file() or target.stat().st_mtime < raw.stat().st_mtime:
        audio, hz = sf.read(raw)
        try:
            lab["mix"](resample_poly(audio, 1, hz // 24000), target)
        except ValueError as problem:  # now and then a take is silence
            print(f"dropped {raw.name}: {problem}", flush=True)


def words(text):
    text = text.lower().replace("\u0301", "").replace("ё", "е")
    text = re.sub(r"\b89[.,]9\b", {"ru": "восемьдесят девять и девять"}.get(LANG, "89 9"), text)
    text = text.replace("neunundachtzig komma neun", "89 9").replace("eighty-nine point nine", "89 9")
    return re.findall(r"\w+", text)


def edits(a, b):
    codes = difflib.SequenceMatcher(None, a, b, False).get_opcodes()
    return sum(max(a2 - a1, b2 - b1) for op, a1, a2, b1, b2 in codes if op != "equal")


def transcribe(folder, lang):
    report = folder.parent / f"{folder.name}-heard"
    report.mkdir(exist_ok=True)
    todo = [p for p in folder.glob("*.mp3") if not (r := report / f"{p.stem}.json").is_file() or r.stat().st_mtime < p.stat().st_mtime]
    if todo:
        batch = folder.parent / f"{folder.name}-todo"
        batch.mkdir(exist_ok=True)
        for old in batch.glob("*.mp3"):
            old.unlink()
        for p in todo:
            (batch / p.name).hardlink_to(p)
        sp.run(
            ["whisperkit-cli", "transcribe", "--model-path", WHISPER, "--audio-folder", batch, "--language", lang,
             "--without-timestamps", "--skip-special-tokens", "--report", "--report-path", report,
             "--concurrent-worker-count", "4"],
            check=True, capture_output=True,
        )  # fmt: skip
    return {p.stem: json.loads(p.read_text())["text"].strip() for p in report.glob("*.json")}


def pitch(path):
    """Median pitch in Hz and the spread in semitones."""
    hz = ear["melody"](path)
    hz = hz[hz > 0]
    if len(hz) < 5:
        return float("nan"), 0
    st = 12 * np.log2(hz / np.median(hz))
    st = st[np.abs(st) < 14]
    return float(np.median(hz)), float(np.percentile(st, 95) - np.percentile(st, 5))


def speakers(paths):
    os.environ["HF_HUB_OFFLINE"] = "1"
    import mlx.core as mx
    from mlx_audio.tts.utils import load_model

    model = load_model(CACHE / "base")  # Qwen3-TTS Base, used here for its speaker encoder only
    out = {}
    for path in paths:
        raw = sp.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", "24000", "-f", "f32le", "-"], capture_output=True, check=True).stdout
        vector = model.extract_speaker_embedding(mx.array(np.frombuffer(raw, np.float32)))
        out[path] = np.asarray(vector.astype(mx.float32)).flatten()
    return out


def main():
    global LANG
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--lang", choices=studio["LANGUAGES"], required=True)
    parser.add_argument("--only", nargs="+")
    parser.add_argument("--choose", nargs="+", default=[], help="overrule the score, id=take")
    parser.add_argument("--dry", action="store_true", help="print the table, change nothing")
    options = parser.parse_args()
    LANG = lang = options.lang
    rows = {row["id"]: row for row in studio["lines"]()}
    forced = dict(c.split("=") for c in options.choose)

    raws = sorted(p for p in (TAKES / lang).glob("*.wav") if p.name.split(".")[0] in rows)
    jobs = [(p, MASTERED / lang / f"{p.stem}.mp3") for p in raws]
    with ThreadPoolExecutor(6) as pool:
        list(pool.map(master, jobs))
    jobs = [job for job in jobs if job[1].is_file()]
    paths = [p for _, p in jobs]
    heard = transcribe(MASTERED / lang, lang)
    # Measured once per file, so that a second look with --choose is quick.
    notes = TAKES.parent / f"measured-{lang}.json"
    known = json.loads(notes.read_text()) if notes.is_file() else {}
    fresh = [p for p in paths if known.get(p.stem, {}).get("time") != p.stat().st_mtime]
    if fresh:
        voices = speakers(fresh)
        words_heard = ear["listen"](fresh) if lang == "ru" else {}
        for p in fresh:
            known[p.stem] = dict(time=p.stat().st_mtime, pitch=pitch(p), voice=voices[p].tolist(), stress=words_heard.get(p, []))
        notes.write_text(json.dumps(known, ensure_ascii=False))
    pitches = {p: known[p.stem]["pitch"] for p in paths}
    vectors = {p: np.array(known[p.stem]["voice"]) for p in paths}
    stress = ear["slips"]({p: known[p.stem]["stress"] for p in paths})

    cast = {}
    for _, path in jobs:
        cast.setdefault(rows[path.name.split(".")[0]]["speaker"], []).append(path)
    middle = np.mean([np.mean([vectors[p] for p in paths], 0) for paths in cast.values()], 0)
    unit = lambda v: (v - middle) / np.linalg.norm(v - middle)
    centre = {who: unit(np.mean([vectors[p] for p in paths], 0)) for who, paths in cast.items()}
    calm = {
        who: np.nanmedian([pitches[p][0] for p in paths if p.name.split(".")[0] not in LIFT] or [pitches[p][0] for p in paths])
        for who, paths in cast.items()
    }

    report, chosen = {}, json.loads(CHOSEN.read_text()) if CHOSEN.is_file() else {}
    for key, row in rows.items():
        if options.only and key not in options.only:
            continue
        want = words(studio["said"](row, lang))
        table = []
        for path in (p for _, p in jobs if p.name.split(".")[0] == key):
            take = path.stem.split(".")[1]
            got = words(heard.get(path.stem, ""))
            # Letters, not words: «dicht gemacht» and «dichtgemacht» are the same sound.
            wrong = edits("".join(want), "".join(got)) / 3
            same = float(unit(vectors[path]) @ centre[row["speaker"]])
            hz, spread = pitches[path]
            lift = 12 * np.log2(hz / calm[row["speaker"]])
            slips = stress.get(path, [])
            goal = LIFT.get(key, 0)
            score = -3 * wrong - 1.5 * sum(s["excess"] for s in slips) / 4 + 2 * same - 0.18 * abs(lift - goal) + 0.03 * min(spread, 14)
            table.append(dict(take=take, score=round(score, 2), wrong=round(wrong, 1), heard=heard.get(path.stem, ""), same=round(same, 2),
                              lift=round(lift, 1), goal=goal, spread=round(spread, 1), slips=[f"{s['word']}→{s['heard']} {s['excess']}" for s in slips],
                              seconds=round(sf.info(path).duration, 2), path=path))  # fmt: skip
        if not table:
            continue
        table.sort(key=lambda t: (t["take"] != forced.get(key), -t["score"]))
        best = table[0]
        report[key] = [{k: v for k, v in t.items() if k != "path"} for t in table]
        flag = "!" if best["wrong"] > 0.4 or best["slips"] or best["same"] < 0.25 else " "
        print(f"{flag}{key:12}{row['speaker']:9}" + " | ".join(
            f"#{t['take']} {t['score']:+.1f} w{t['wrong']:g} v{t['same']:.2f} {t['lift']:+.0f}/{t['goal']:+d} ~{t['spread']:.0f} {t['seconds']}s {' '.join(t['slips'])}" for t in table))  # fmt: skip
        if best["wrong"] > 0.4:
            print(f"      script {' '.join(want)}\n      heard  {best['heard']}")
        if not options.dry:
            target = OUT / lang / f"{key}.mp3"
            target.write_bytes(best["path"].read_bytes())
            chosen.setdefault(lang, {})[key] = int(best["take"])
    (TAKES.parent / f"report-{lang}.json").write_text(json.dumps(report, ensure_ascii=False, indent=1))
    if not options.dry:
        CHOSEN.write_text(json.dumps(chosen, indent=1, sort_keys=True) + "\n")


if __name__ == "__main__":
    main()
