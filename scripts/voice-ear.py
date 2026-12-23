# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["torch==2.9.1", "transformers==5.27.1", "numpy==2.5.5", "huggingface_hub"]
# ///
"""Hear which vowel of a Russian word was stressed, without ears.

    uv run scripts/voice-ear.py public/on-air/voices/ru [--only eve-02]
    uv run scripts/voice-ear.py --say "Из до́ка вы́шли все." take.mp3

The correct stress of every line is written down in scripts/on-air-stress.txt.

A phoneme recogniser (facebook/wav2vec2-xlsr-53-espeak-cv-ft, Apache-2.0, 1.3 GB)
gives the probability of every sound over time. For each word the script writes
the sounds out once per possible stress and compares how well they fit: an
unstressed «о» sounds like «а», unstressed «е» and «я» like «и». «Из до́ка» and
«из дока́» differ by about six points in opposite directions.

«у», «и», «ы» sound the same with and without stress. There the script measures
how long and loud each vowel is, which is a weaker witness.

It also points to yes-or-no questions that do not climb on their last word. The climb can
sit on an earlier word on purpose («Ты ещё жива?» with the weight on «ещё»), so listen.

What it cannot do: judge a performance, or prove a single take right. It is good
at pointing to the few words out of hundreds that deserve a listen.
"""
import json
import os
import re
import subprocess as sp
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
CACHE = Path(os.environ.get("VOICE_CACHE", ROOT / "tmp/voices"))
MODEL = "facebook/wav2vec2-xlsr-53-espeak-cv-ft"
REVISION = "2c733782da5604684829819a5eb744c193fe9398"
ACUTE = "\u0301"
VOWELS = "аеёиоуыэюя"
# The recogniser knows hundreds of symbols. These groups are enough for Russian.
SOUNDS = {
    "a": "a ɐ ɑ ʌ ə aː ɑː æ", "o": "o ɔ oː ɔː o̞ ɵ", "e": "e ɛ eː ɛː e̞", "i": "i ɪ iː ɨ y ɪː", "u": "u ʊ uː ʉ",
    "b": "b bʲ p", "p": "p pʲ b", "v": "v vʲ f w", "f": "f fʲ v", "g": "ɡ ɡʲ k", "k": "k kʲ ɡ", "d": "d dʲ t",
    "t": "t tʲ d ts tʃ", "zh": "ʒ ʐ ʃ z", "sh": "ʃ ʂ ʒ s ɕ", "z": "z zʲ s", "s": "s sʲ z", "j": "j i",
    "l": "l ɭ lʲ ɭʲ ɫ", "m": "m mʲ", "n": "n nʲ ɲ", "r": "r rʲ ɾ ɹ", "h": "x h ç", "c": "ts s t", "ch": "tʃ tɕ ʃ t",
    "sch": "ʃ ɕ ɕː tʃ",
}  # fmt: skip
ASKING = set("кто что где куда когда почему зачем как какой какая какое какие сколько чей".split())
NAMES = list(SOUNDS)
CONSONANTS = dict(zip("бпвфгкдтзслмнрхцчшжщй", "b p v f g k d t z s l m n r h c ch sh zh sch j".split()))


def spell(word, stress):
    """[(sound, vowel number or None)] of a word with the stress on vowel `stress`."""
    out, n = [], -1
    for i, ch in enumerate(word):
        if ch in CONSONANTS:
            out.append((CONSONANTS[ch], None))
        if ch not in VOWELS:
            continue
        n += 1
        on = n == stress
        if ch in "еёюя" and (i == 0 or word[i - 1] in VOWELS + "ьъ"):
            out.append(("j", None))
        sound = {"а": "a", "о": "o" if on else "a", "у": "u", "ы": "i", "э": "e" if on else "i", "и": "i", "ё": "o", "ю": "u",
                 "е": "e" if on else "i", "я": "a" if on or i == len(word) - 1 else "i"}[ch]  # fmt: skip
        out.append((sound, n))
    if word.endswith(("его", "ого")) and word not in ("много", "немного", "строго"):
        out[-2] = ("v", None)
    return out


def sound(path):
    raw = ["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", "16000", "-f", "f32le", "-"]
    return np.frombuffer(sp.run(raw, capture_output=True, check=True).stdout, np.float32).copy()


def melody(path):
    """Pitch in Hz every 10 ms, 0 where nothing sounds. Autocorrelation, 70 to 480 Hz."""
    x, size, low, high = sound(path), 800, 16000 // 70, 16000 // 480
    if len(x) < size * 2:
        return np.zeros(0)
    frames = np.lib.stride_tricks.sliding_window_view(x, size)[::160]
    frames = frames - frames.mean(1, keepdims=True)
    loud, window = np.sqrt((frames**2).mean(1)), np.hanning(size)
    own = np.fft.irfft(np.abs(np.fft.rfft(window, 2048)) ** 2)[high:low]
    whole = np.fft.irfft(np.abs(np.fft.rfft(frames * window, 2048)) ** 2)
    own0 = np.fft.irfft(np.abs(np.fft.rfft(window, 2048)) ** 2)[0]
    curve = whole[:, high:low] / (whole[:, :1] + 1e-9) / (own / own0)
    top = curve.max(1)
    # The shortest lag that is nearly as good, otherwise the pitch drops by an octave.
    peak = (curve > 0.9 * top[:, None]) & np.pad(curve[:, 1:] >= curve[:, :-1], ((0, 0), (1, 0))) & np.pad(curve[:, :-1] >= curve[:, 1:], ((0, 0), (0, 1)))
    lag = np.where(peak.any(1), peak.argmax(1), curve.argmax(1)) + high
    return np.where((top > 0.55) & (loud > 0.04 * loud.max()), 16000 / lag, 0)


def rise(hz, start, length):
    """How far the voice climbs on a word, in semitones above the half second before it."""
    a = int(start * 100)
    word, before = hz[a : a + length // 10 + 14], hz[max(0, a - 60) : a]
    word, before = word[word > 0], before[before > 0]
    if len(word) < 5:
        return 0.0
    ground = np.median(before) if len(before) > 5 else np.percentile(word, 10)
    return float(12 * np.log2(np.percentile(word, 92) / ground))


def script():
    lines = (ROOT / "scripts/on-air-stress.txt").read_text().splitlines()
    return dict(line.split(" ", 1) for line in lines if line and line[0] != "#")


class Ear:
    def __init__(self):
        os.environ["HF_HUB_DISABLE_IMPLICIT_TOKEN"] = "1"
        # Otherwise transformers quietly fetches the same weights again in another format.
        os.environ["DISABLE_SAFETENSORS_CONVERSION"] = "1"
        import torch
        from huggingface_hub import snapshot_download
        from transformers import Wav2Vec2ForCTC

        folder = CACHE / "ear"
        if not (folder / "pytorch_model.bin").is_file():
            snapshot_download(MODEL, revision=REVISION, local_dir=folder, token=False)
        vocab = json.loads((folder / "vocab.json").read_text())
        self.torch = torch
        self.columns = [[vocab["<pad>"]]] + [[vocab[s] for s in SOUNDS[n].split() if s in vocab] for n in NAMES]
        self.device = "mps" if torch.backends.mps.is_available() else "cpu"
        self.model = Wav2Vec2ForCTC.from_pretrained(folder, use_safetensors=False).eval().to(self.device)

    def emit(self, samples):
        torch = self.torch
        x = torch.tensor((samples - samples.mean()) / (samples.std() + 1e-7))[None].to(self.device)
        with torch.no_grad():
            p = self.model(x).logits.float().softmax(-1)[0].cpu()
        return torch.stack([p[:, c].sum(-1) for c in self.columns], -1).clamp_min(1e-6).log()

    def fit(self, emission, spellings):
        torch = self.torch
        rows = []
        for spelling in spellings:
            ids = [NAMES.index(s) + 1 for s, _ in spelling]
            rows.append([a for k, a in enumerate(ids) if not k or a != ids[k - 1]])
        frames, n = emission.shape[0], len(rows)
        return -torch.nn.functional.ctc_loss(
            emission[:, None].expand(frames, n, -1), torch.tensor(sum(rows, [])), torch.full((n,), frames),
            torch.tensor([len(r) for r in rows]), blank=0, reduction="none", zero_infinity=True,
        ).numpy()  # fmt: skip

    def align(self, emission, spelling):
        """Viterbi: the frames that belong to every sound."""
        ids = [NAMES.index(s) + 1 for s, _ in spelling]
        labels = [0 if k % 2 == 0 else ids[k // 2] for k in range(2 * len(ids) + 1)]
        e = emission.numpy()
        best = np.full((len(e), len(labels)), -1e9)
        back = np.zeros((len(e), len(labels)), int)
        best[0, 0], best[0, 1] = e[0, 0], e[0, labels[1]]
        for t in range(1, len(e)):
            for k in range(len(labels)):
                skip = k > 1 and labels[k] and labels[k] != labels[k - 2]
                from_ = [best[t - 1, k], best[t - 1, k - 1] if k else -1e9, best[t - 1, k - 2] if skip else -1e9]
                j = int(np.argmax(from_))
                best[t, k], back[t, k] = from_[j] + e[t, labels[k]], k - j
        k = len(labels) - (1 if best[-1, -1] > best[-1, -2] else 2)
        frames = [[] for _ in ids]
        for t in range(len(e) - 1, -1, -1):
            if k % 2:
                frames[k // 2].insert(0, t)
            k = back[t, k]
        return frames

    def hear(self, path, marked):
        """For every word with two or more vowels: how well each stress fits, minus the correct one."""
        x = sound(path)
        marked = re.findall(f"[а-яё{ACUTE}]+", marked.lower())
        plain = [w.replace(ACUTE, "") for w in marked]
        right = []
        for m, w in zip(marked, plain):
            end = m.index(ACUTE) if ACUTE in m else w.index("ё") + 1 if "ё" in w else 0
            right.append(max(0, len(re.findall(f"[{VOWELS}]", m[:end])) - 1))
        emission = self.emit(x)
        spelled = [spell(w, r) for w, r in zip(plain, right)]
        frames = self.align(emission, sum(spelled, []))
        hop = len(x) / len(emission)
        loud = [np.sqrt(np.mean(x[int(max(0, t * hop - 80)) : int((t + 1) * hop + 80)] ** 2) + 1e-12) for t in range(len(emission))]
        out, at = [], 0
        for i, word in enumerate(plain):
            mine = frames[at : at + len(spelled[i])]
            at += len(spelled[i])
            after = frames[at][0] if at < len(frames) and frames[at] else len(emission)
            count = len(re.findall(f"[{VOWELS}]", word))
            if count < 2:
                continue
            fits = self.fit(emission, [sum(spelled[:i] + [spell(word, v)] + spelled[i + 1 :], []) for v in range(count)])
            weight = []
            for k, (_, vowel) in enumerate(spelled[i]):
                if vowel is None:
                    continue
                a = mine[k][0] if mine[k] else after - 1
                b = mine[k + 1][0] if k + 1 < len(mine) and mine[k + 1] else min(after, a + 10)
                weight.append(((b - a) * hop / 16, 20 * np.log10(max(loud[max(0, a - 1) : max(a + 1, b)]))))
            top = max(db for _, db in weight)
            out.append(dict(word=marked[i], at=round((mine[0][0] if mine[0] else 0) * hop / 16000, 2), right=right[i],
                            fit=[round(float(f - fits[right[i]]), 1) for f in fits],
                            ms=[round(ms) for ms, _ in weight], db=[round(float(db - top), 1) for _, db in weight]))  # fmt: skip
        return out


def listen(paths):
    ear, lines = Ear(), script()
    return {path: ear.hear(path, lines[path.stem.split(".")[0]]) for path in paths}


def slips(heard):
    """Compare several takes of the same lines. A word that sounds "wrong" in every take of a line is mostly the
    recogniser's own accent («Вега» for one), so only what is worse than the best take counts here."""
    best, out = {}, {}
    for path, rows in heard.items():
        for n, row in enumerate(rows):
            key = path.stem.split(".")[0], n
            best[key] = min(best.get(key, 99), max(row["fit"]))
    for path, rows in heard.items():
        over = [max(row["fit"]) - best[path.stem.split(".")[0], n] for n, row in enumerate(rows)]
        out[path] = [
            dict(word=row["word"], heard=row["fit"].index(max(row["fit"])) + 1, excess=round(o, 1)) for row, o in zip(rows, over) if o > 2
        ]
    return out


def main():
    if sys.argv[1] == "--say":
        for row in Ear().hear(sys.argv[3], sys.argv[2]):
            print(row)
        return
    folder, only = Path(sys.argv[1]), sys.argv[3:]
    ear, total = Ear(), 0
    for key, line in script().items():
        path = folder / f"{key}.mp3"
        if (only and key not in only) or not path.is_file():
            continue
        rows = ear.hear(path, line)
        # A yes-or-no question has to climb on its last stressed word: «Слы́шишь?» Questions with a question word fall.
        for question in re.findall(r"[^.!?]+(?=\?)", line):
            said = re.findall(f"[а-яё{ACUTE}]+", question.lower())
            row = next((r for r in reversed(rows) if r["word"] == said[-1]), None)
            if row and not ASKING & {w.replace(ACUTE, "") for w in said}:
                up = rise(melody(path), row["at"], sum(row["ms"]))
                if up < 3:
                    print(f"{key:12}{row['at']:5}s {row['word']:18}a question, but the voice climbs only {up:.1f} semitones")
        for row in rows:
            total += 1
            vowel = int(np.argmax(row["fit"]))
            if row["fit"][vowel] > 2:
                print(f"{key:12}{row['at']:5}s {row['word']:18}sounds stressed on vowel {vowel + 1}, by {row['fit'][vowel]}   length {row['ms']}  loudness {row['db']}")
    print(f"{total} words checked")


if __name__ == "__main__":
    main()
