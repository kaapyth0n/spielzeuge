# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["torch==2.9.1", "transformers==5.27.1", "numpy==2.5.5", "scipy==1.18.1", "huggingface_hub"]
# ///
"""Second opinion on Russian stress, for the words scripts/voice-ear.py cannot judge.

    uv run scripts/voice-stress.py public/on-air/voices/ru [--only l1-04 go-01]
    uv run scripts/voice-stress.py tmp/voices/on-air/takes/ru --only l1-04 --word письма
    uv run scripts/voice-stress.py --train tmp/voices/on-air/takes/ru --without l1-04 go-01

voice-ear.py spells a word out for every possible stress. In a third of the words
both spellings are the same («ми́ны» and «мины́», «письма́» and «пи́сьма»), and then
it says nothing. This script looks at each vowel itself: how clear it sounds («a» or
«ə», «i» or «ɪ»), how long, how loud and how high it is. How much each of these
counts was learned from the takes of ON AIR and is kept in scripts/voice-stress.json.

It prints the words whose written stress gets less than 25 %. On lines it had not
learned from, the written stress came out on top in 90 of 100 words, in 83 when it
falls on и, ы, у or ю. Of four mistakes a listener found it reports two («письма́»,
«це́пи») and misses two («ми́ны», «соску́чился»). So it helps to choose between takes
and never proves one right. Correct stresses come from scripts/on-air-stress.txt.
"""
import argparse
import json
import os
import re
import runpy
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
WEIGHTS = ROOT / "scripts/voice-stress.json"
ear = runpy.run_path(str(ROOT / "scripts/voice-ear.py"), run_name="ear")
ACUTE, VOWELS = ear["ACUTE"], ear["VOWELS"]
FINE = ["a aː ɑ", "ə ɐ ʌ", "i iː", "ɪ ɨ", "y", "u uː", "ʊ ʉ", "o oː ɔ", "e ɛ eː ɛː"]
KIND = {"а": 0, "я": 0, "о": 1, "ё": 1, "е": 2, "э": 2, "и": 3, "ы": 4, "у": 5, "ю": 5}
SIZE = 6 * len(FINE) + 6 + 6


def measure(job):
    """One row of numbers for every vowel of every word with two or more vowels."""
    path, line, emission, fine, x = job
    marked = re.findall(f"[а-яё{ACUTE}]+", line.lower())
    plain = [w.replace(ACUTE, "") for w in marked]
    right = []
    for m, w in zip(marked, plain):
        end = m.index(ACUTE) if ACUTE in m else w.index("ё") + 1 if "ё" in w else 0
        right.append(max(0, len(re.findall(f"[{VOWELS}]", m[:end])) - 1))
    spelled = [ear["spell"](w, r) for w, r in zip(plain, right)]

    class Emission:
        numpy = staticmethod(lambda: emission)

    frames = ear["Ear"].align(None, Emission, sum(spelled, []))
    n, hop, pitch = len(emission), len(x) / len(emission), ear["melody"](path)
    loud = [20 * np.log10(np.sqrt(np.mean(x[int(max(0, t * hop - 80)) : int((t + 1) * hop + 80)] ** 2) + 1e-12)) for t in range(n)]
    out, at = [], 0
    for word, m, r, sounds in zip(plain, marked, right, spelled):
        mine = frames[at : at + len(sounds)]
        at += len(sounds)
        after = frames[at][0] if at < len(frames) and frames[at] else n
        if sum(c in VOWELS for c in word) < 2:
            continue
        seen = []
        for k, (_, vowel) in enumerate(sounds):
            if vowel is None:
                continue
            a = mine[k][0] if mine[k] else after - 1
            b = max(a + 1, mine[k + 1][0] if k + 1 < len(mine) and mine[k + 1] else min(after, a + 10))
            clear = fine[max(0, a - 1) : min(n, max(a + 2, min(b, a + 5)))].max(0)
            hz = pitch[int(a * hop / 160) : int(b * hop / 160) + 1]
            hz = hz[hz > 0]
            seen.append((clear, (b - a) * hop / 16, max(loud[max(0, a - 1) : b]), np.median(hz) if len(hz) else np.nan,
                         np.percentile(hz, 90) if len(hz) else np.nan, float(k == len(sounds) - 1)))  # fmt: skip
        ms = np.log([max(20, s[1]) for s in seen])
        db = np.array([s[2] for s in seen])
        hz, top = np.array([s[3] for s in seen]), np.array([s[4] for s in seen])
        ground = np.nanmedian(hz) if np.isfinite(hz).any() else 1
        high, peak = (np.clip(np.nan_to_num(12 * np.log2(v / ground)), -8, 8) / 4 for v in (hz, top))
        rows = np.zeros((len(seen), SIZE))
        for i, (letter, s) in enumerate(zip([c for c in word if c in VOWELS], seen)):
            kind, last = KIND[letter], s[5]
            rows[i, kind * len(FINE) : (kind + 1) * len(FINE)] = s[0] / 4
            rows[i, 6 * len(FINE) + kind] = 1
            rows[i, -6:] = (ms[i] - ms.mean()) * (1 - last), (ms[i] - ms.mean()) * last, last, (db[i] - db.mean()) / 4, high[i], peak[i]
        out.append((m, r, rows))
    return path, out


def listen(paths):
    import torch

    model, lines = ear["Ear"](), ear["script"]()
    vocab = json.loads((ear["CACHE"] / "ear/vocab.json").read_text())
    columns = [[vocab[s] for s in row.split() if s in vocab] for row in FINE]
    jobs = []
    for path in paths:
        x = ear["sound"](path)
        z = torch.tensor((x - x.mean()) / (x.std() + 1e-7))[None].to(model.device)
        with torch.no_grad():
            p = model.model(z).logits.float().softmax(-1)[0].cpu()
        coarse, fine = (torch.stack([p[:, c].sum(-1) for c in cs], -1).clamp_min(1e-6).log().numpy() for cs in (model.columns, columns))
        jobs.append((path, lines[path.stem.split(".")[0]], coarse, fine, x))
    with ProcessPoolExecutor(min(6, os.cpu_count() or 1)) as pool:
        return dict(pool.map(measure, jobs, chunksize=4))


def chances(rows, weights):
    s = rows @ weights
    p = np.exp(s - s.max())
    return p / p.sum()


def learn(words):
    """How much every number counts, so that the written stress becomes the likely one."""
    from scipy.optimize import minimize

    def loss(b):
        total, slope = 0.5 * b @ b, b.copy()
        for _, right, rows in words:
            p = chances(rows, b)
            total -= np.log(p[right] + 1e-12)
            slope += p @ rows - rows[right]
        return total, slope

    return minimize(loss, np.zeros(SIZE), jac=True, method="L-BFGS-B", options=dict(maxiter=200)).x


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("folder", type=Path)
    parser.add_argument("--only", nargs="+", help="these lines")
    parser.add_argument("--word", nargs="+", help="these words, whatever they score")
    parser.add_argument("--train", action="store_true", help="learn from the takes in the folder and write the weights")
    parser.add_argument("--without", nargs="+", default=[], help="lines or takes known to be wrong, not to learn from them")
    options = parser.parse_args()
    known = ear["script"]()
    paths = sorted(p for p in options.folder.iterdir() if p.suffix in (".wav", ".mp3") and p.stem.split(".")[0] in known)
    paths = [p for p in paths if not options.only or p.stem.split(".")[0] in options.only]
    paths = [p for p in paths if p.stem not in options.without and p.stem.split(".")[0] not in options.without]
    heard = listen(paths)
    if options.train:
        lines = sorted({p.stem.split(".")[0] for p in heard})
        words = [(p.stem.split(".")[0], w) for p, ws in heard.items() for w in ws]
        good = []
        for part in range(6):
            weights = learn([w for key, w in words if lines.index(key) % 6 != part])
            good += [(chances(w[2], weights).argmax() == w[1], re.findall(f"[{VOWELS}]", w[0])[w[1]] in "иыую") for key, w in words if lines.index(key) % 6 == part]
        for name, some in (("all", good), ("и, ы, у, ю", [g for g in good if g[1]])):
            print(f"{name}: agrees with the written stress in {np.mean([g[0] for g in some]):.1%} of {len(some)} words it has not learned from")
        WEIGHTS.write_text(json.dumps([round(float(v), 3) for v in learn([w for _, w in words])]) + "\n")
        return
    weights, total = np.array(json.loads(WEIGHTS.read_text())), 0
    for path, words in heard.items():
        for word, right, rows in words:
            total += 1
            p = chances(rows, weights)
            if word.replace(ACUTE, "") in options.word if options.word else p[right] < 0.25:
                print(f"{path.stem:12}{word:16}right with {p[right]:4.0%}   vowels: {'  '.join(f'{v:.0%}' for v in p)}")
    print(f"{total} words")


if __name__ == "__main__":
    main()
