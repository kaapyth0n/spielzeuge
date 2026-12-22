# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["numpy==2.3.5", "scipy==1.16.3"]
# ///
"""Render the layered music of ON AIR with a small software synthesiser.

    uv run scripts/on-air-music.py [anthem] [base]

The anthem is split into the five tracks of the story: drums, bass, synth,
guitar, voice. Every file holds 24 bars of the same 16 bar loop, so the game
loops from bar 4 to bar 20 and never meets the padding of the MP3 encoder.
All tracks share one clock. A studio recording can replace them file by file
as long as it keeps tempo and length (see docs/on-air/README.md).
"""
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy import signal

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/on-air/music"
SR = 44100
rng = np.random.default_rng(89)


def hz(n):
    return 440 * 2 ** ((n - 69) / 12)


class Tape:
    """A circular stereo tape: tails run over the end into the beginning."""

    def __init__(self, bpm, bars):
        self.beat = 60 / bpm
        self.n = round(bars * 4 * self.beat * SR)
        self.bars = bars
        self.a = np.zeros((2, self.n))

    def put(self, at, mono, gain=1.0, pan=0.0):
        i = round(at * self.beat * SR) % self.n
        idx = (i + np.arange(len(mono))) % self.n
        left, right = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        np.add.at(self.a[0], idx, mono * gain * left * 1.414)
        np.add.at(self.a[1], idx, mono * gain * right * 1.414)


def env(n, a, d, s=0.0, r=0.01):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * (s + (1 - s) * np.exp(-np.maximum(0, t - a) / d))
    k = min(n, int(r * SR))
    e[-k:] *= np.linspace(1, 0, k)
    return e


def saw(f, n, detune=(0,), drift=0.0):
    t = np.arange(n) / SR
    out = np.zeros(n)
    for c in detune:
        g = f * 2 ** (c / 1200)
        ph = (rng.random() + g * t + drift * np.sin(2 * np.pi * 5.2 * t) * g / 2 / np.pi / 5.2) % 1
        w = 2 * ph - 1
        # PolyBLEP keeps the saw clean in the treble.
        dt = g / SR
        w -= np.where(ph < dt, 2 * ph / dt - (ph / dt) ** 2 - 1, 0) + np.where(
            ph > 1 - dt, ((ph - 1) / dt) ** 2 + 2 * (ph - 1) / dt + 1, 0
        )
        out += w
    return out / len(detune) ** 0.5


def low(x, f, q=0.8, order=2):
    return signal.sosfilt(signal.butter(order, min(f, SR * 0.45), "low", fs=SR, output="sos"), x)


def high(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, "high", fs=SR, output="sos"), x)


def band(x, a, b):
    return signal.sosfilt(signal.butter(2, [a, b], "band", fs=SR, output="sos"), x)


def sweep(x, curve):
    """One resonant low pass whose cutoff follows `curve` in Hz."""
    out = np.zeros_like(x)
    size = 512
    zi = None
    for i in range(0, len(x), size):
        f = float(np.clip(curve[min(i, len(curve) - 1)], 60, 16000))
        b, a = signal.iirfilter(2, f, btype="low", ftype="cheby1", rp=5, fs=SR)
        if zi is None:
            zi = np.zeros(2)
        out[i : i + size], zi = signal.lfilter(b, a, x[i : i + size], zi=zi)
    return out


def room(st, seconds, wet, bright=5000, gate=0.0, pre=0.012):
    n = int(seconds * SR)
    ir = rng.standard_normal((2, n)) * np.exp(-np.arange(n) / SR / (seconds / 5))
    if gate:
        ir = rng.standard_normal((2, n)) * (np.arange(n) / SR < gate) * 0.5
    ir = np.stack([high(low(c, bright), 180) for c in ir])
    ir = np.pad(ir, ((0, 0), (int(pre * SR), 0)))
    ir /= np.sqrt((ir**2).sum(axis=1, keepdims=True))
    size = st.shape[1]
    f = np.fft.rfft(st, axis=1) * np.fft.rfft(ir, size, axis=1)
    return st + wet * np.fft.irfft(f, size, axis=1)


def echo(st, beats, beat, feedback, wet):
    out = st.copy()
    tap = st
    for k in range(1, 6):
        tap = np.roll(tap[::-1], round(beats * beat * SR), axis=1) * feedback
        out += wet * tap
    return out


def pump(t, depth=0.72):
    """Everything ducks under the kick, the breath of the genre."""
    ph = (np.arange(t.n) / SR / t.beat) % 1
    return 1 - depth * np.exp(-ph * 5.5) * np.clip(ph * 60, 0, 1)


def kick(n=int(0.42 * SR), top=165, floor=47):
    t = np.arange(n) / SR
    f = floor + (top - floor) * np.exp(-t * 34)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.13)
    return np.tanh(1.9 * body) + 0.35 * high(rng.standard_normal(n), 2600) * np.exp(-t * 340)


def snare(n=int(0.5 * SR)):
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * (186 + 70 * np.exp(-t * 50)) * t) * np.exp(-t * 17)
    noise = band(rng.standard_normal(n), 900, 9500) * np.exp(-t * 13)
    return np.tanh(1.5 * (0.7 * tone + 1.5 * noise))


def tom(note, n=int(0.6 * SR)):
    t = np.arange(n) / SR
    f = hz(note) * (1 + 0.9 * np.exp(-t * 24))
    return np.tanh(1.7 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7.5)) + 0.12 * band(
        rng.standard_normal(n), 300, 3000
    ) * np.exp(-t * 30)


def hat(n, decay):
    t = np.arange(n) / SR
    return high(rng.standard_normal(n), 7600, 4) * np.exp(-t * decay)


# A minor. Two bars a chord: Am F C G | Am F Dm E.
CHORDS = [(45, [57, 60, 64, 69]), (41, [57, 60, 65, 69]), (48, [55, 60, 64, 67]), (43, [55, 59, 62, 67])] + [
    (45, [57, 60, 64, 72]),
    (41, [57, 60, 65, 72]),
    (38, [57, 62, 65, 69]),
    (40, [56, 59, 64, 68]),
]
# The tune: beat inside 32, length, note.
TUNE = [
    (0, 1.5, 76), (1.5, 0.5, 74), (2, 1, 72), (3, 1, 74), (4, 2.5, 76), (6.5, 0.5, 79), (7, 1, 76),
    (8, 1.5, 77), (9.5, 0.5, 76), (10, 1, 74), (11, 1, 72), (12, 3, 69), (15, 1, 71),
    (16, 1.5, 72), (17.5, 0.5, 74), (18, 1, 76), (19, 1, 79), (20, 2.5, 79), (22.5, 0.5, 77), (23, 1, 76),
    (24, 1.5, 74), (25.5, 0.5, 76), (26, 1, 74), (27, 1, 71), (28, 4, 74),
]  # fmt: skip
TUNE += [
    (32, 1.5, 76), (33.5, 0.5, 79), (34, 1, 81), (35, 1, 79), (36, 2.5, 76), (38.5, 0.5, 74), (39, 1, 72),
    (40, 1.5, 77), (41.5, 0.5, 79), (42, 1, 81), (43, 1, 84), (44, 3, 81), (47, 1, 79),
    (48, 1.5, 77), (49.5, 0.5, 76), (50, 1, 74), (51, 1, 77), (52, 2.5, 81), (54.5, 0.5, 79), (55, 1, 77),
    (56, 3, 80), (59, 1, 76), (60, 4, 83),
]  # fmt: skip


def anthem():
    bpm, bars = 121, 16
    make = lambda: Tape(bpm, bars)
    beat = 60 / bpm
    out = {}

    d, sn = make(), make()
    for b in range(64):
        d.put(b, kick(), 0.95)
        if b % 2:
            sn.put(b, snare(), 0.62)
        for q in range(4):
            open_hat = q == 2
            d.put(b + q / 4, hat(int(0.22 * SR), 17 if open_hat else 70), [0.13, 0.1, 0.24, 0.1][q], 0.24 if q % 2 else -0.1)
    for bar, notes in ((7, 1), (15, 2)):
        for i in range(8 if notes == 1 else 16):
            at = bar * 4 + (2 if notes == 1 else 0) + i / 4
            sn.put(at, tom([57, 57, 52, 52, 48, 48, 45, 43][i // notes % 8]), 0.5, 0.6 - i / (4 * notes) * 0.5)
    for b in (0, 32):
        d.put(b, hat(int(1.9 * SR), 2.6), 0.36, -0.3)
    out["drums"] = room(d.a, 0.5, 0.06) + room(sn.a, 0.4, 0.75, 6500, gate=0.21)

    ba = make()
    for bar in range(bars):
        root = CHORDS[bar // 2][0]
        for i in range(16):
            n = int(beat / 4 * SR * 0.96)
            note = root - 12 + (12 if i % 4 == 2 or i == 15 else 0)
            x = saw(hz(note), n, (-6, 6)) + 0.8 * np.sin(2 * np.pi * hz(note) * np.arange(n) / SR)
            x = sweep(x, 220 + (1500 + 500 * (i % 4 == 0)) * np.exp(-np.arange(n) / SR * 21))
            ba.put(bar * 4 + i / 4, np.tanh(1.25 * x) * env(n, 0.002, 0.3, 0.5, 0.012), 0.42)
    out["bass"] = ba.a * pump(ba, 0.6)

    pad, arp = make(), make()
    for c, (_, notes) in enumerate(CHORDS):
        n = int(8 * beat * SR + 0.5 * SR)
        for k, note in enumerate(notes):
            x = saw(hz(note), n, (-13, -5, 4, 12), 0.0015)
            x = sweep(x, 700 + 1700 * np.sin(np.linspace(0.2, np.pi * 0.8, n)))
            pad.put(c * 8, x * env(n, 0.28, 9, 0.8, 0.5), 0.14, -0.6 + 0.4 * k)
        run = [0, 1, 2, 3, 2, 1, 2, 3]
        for i in range(32):
            m = int(0.26 * SR)
            note = notes[run[i % 8]] + 12
            x = 0.7 * saw(hz(note), m, (-7, 7)) + 0.5 * np.sign(np.sin(2 * np.pi * hz(note) * np.arange(m) / SR))
            x = sweep(x, 500 + 4800 * np.exp(-np.arange(m) / SR * 17))
            arp.put(c * 8 + i / 4, x * env(m, 0.002, 0.11), 0.17, 0.55 * (-1) ** i)
    out["synth"] = room(pad.a, 2.4, 0.4, 4200) * pump(pad) + room(echo(arp.a, 0.75, beat, 0.5, 0.6), 1.6, 0.22) * pump(pad, 0.35)

    g = make()
    for at, length, note in TUNE:
        n = int(length * beat * SR * 0.97 + 0.04 * SR)
        t = np.arange(n) / SR
        bend = 2 ** (-0.11 * np.exp(-t * 26)) * (1 + 0.0065 * np.sin(2 * np.pi * 5.7 * t) * np.clip(t * 3 - 0.5, 0, 1))
        f = hz(note - 12) * bend
        ph = np.cumsum(f) / SR
        x = 2 * (ph % 1) - 1 + 0.6 * (2 * ((ph * 1.4983) % 1) - 1)
        x = np.tanh(5.5 * band(x, 110, 4200))
        g.put(at, low(x, 3900, order=4) * env(n, 0.006, 3, 0.7, 0.05), 0.25, -0.12)
    for c, (root, _) in enumerate(CHORDS):
        for i in [0, 1.5, 3, 4, 5.5, 7]:
            n = int((1.4 if i % 1 == 0 else 0.9) * beat * SR * 0.8)
            x = saw(hz(root), n, (-4, 5)) + saw(hz(root + 7), n, (-6, 3)) + 0.6 * saw(hz(root + 12), n)
            x = low(np.tanh(3.6 * high(x, 90)), 2600, order=4) * env(n, 0.003, 0.5, 0.2, 0.03)
            for side in (-1, 1):
                g.put(c * 8 + i + side * 0.004, x, 0.11, 0.85 * side)
    out["guitar"] = room(echo(g.a, 0.75, beat, 0.38, 0.32), 1.8, 0.24, 5200)

    # The missing singer: a choir of formants, unmistakably a machine.
    v = make()
    vowels = [(730, 1090, 2440), (570, 840, 2410), (400, 1900, 2550), (300, 870, 2240)]
    for i, (at, length, note) in enumerate(TUNE):
        n = int(length * beat * SR + 0.09 * SR)
        t = np.arange(n) / SR
        f = hz(note) * 2 ** (-0.07 * np.exp(-t * 15)) * (1 + 0.009 * np.sin(2 * np.pi * 5.4 * t) * np.clip(t * 2.6 - 0.3, 0, 1))
        src = np.zeros(n)
        for c in (-9, 0, 8):
            src += 2 * ((np.cumsum(f) / SR * 2 ** (c / 1200) + rng.random()) % 1) - 1
        src += 0.16 * rng.standard_normal(n)
        x = sum(gain * signal.lfilter(*signal.iirpeak(q, 7, fs=SR), src) for q, gain in zip(vowels[i % 4], (1, 0.75, 0.4)))
        v.put(at, x * env(n, 0.045, 4, 0.8, 0.09), 0.3, 0.1)
    out["voice"] = room(echo(v.a, 1, beat, 0.4, 0.3), 2.6, 0.45, 6000)
    return bpm, bars, out, {"drums": 1.0, "bass": 0.92, "synth": 0.8, "guitar": 0.72, "voice": 0.62}


def base():
    """The harbour at night. `beat` only joins once the drums are back."""
    bpm, bars = 84, 16
    make = lambda: Tape(bpm, bars)
    beat = 60 / bpm
    chords = [(33, [57, 60, 64, 71]), (29, [57, 60, 64, 67]), (36, [55, 59, 64, 67]), (31, [57, 59, 62, 66])]
    keys, deep = make(), make()
    for c in range(8):
        root, notes = chords[c % 4]
        n = int(8 * beat * SR + 0.8 * SR)
        for k, note in enumerate(notes):
            x = saw(hz(note), n, (-14, -4, 5, 13), 0.003)
            deep.put(c * 8, low(x, 780) * env(n, 1.1, 9, 0.85, 1.2), 0.15, -0.7 + 0.45 * k)
        deep.put(c * 8, np.sin(2 * np.pi * hz(root) * np.arange(n) / SR) * env(n, 0.2, 9, 0.8, 0.9), 0.36)
        phrase = [(0, 3), (1.5, 1), (3, 2), (3.5, 0)] if c % 2 == 0 else [(0.5, 2), (2, 3), (5, 1), (6.5, 2)]
        for at, k in phrase:
            m = int(2.4 * SR)
            t = np.arange(m) / SR
            f = hz(notes[k] + 12)
            x = np.sin(2 * np.pi * f * t + 1.9 * np.exp(-t * 5) * np.sin(2 * np.pi * f * t)) * np.exp(-t * 1.9)
            keys.put(c * 8 + at, x * env(m, 0.004, 9, 1, 0.2) * (1 + 0.3 * np.sin(2 * np.pi * 4.6 * t)), 0.16, 0.5 * (-1) ** k)
    out = {"night": room(deep.a, 3, 0.5, 3000) + room(echo(keys.a, 0.75, beat, 0.45, 0.5), 2.8, 0.5, 5200)}
    d = make()
    for b in range(64):
        if b % 4 in (0, 2):
            d.put(b + (0.5 if b % 8 == 6 else 0), kick(top=120), 0.8)
        if b % 2:
            d.put(b, snare(), 0.4)
        for q in (0, 0.5):
            d.put(b + q + (0.05 if q else 0), hat(int(0.1 * SR), 60), 0.13 + 0.06 * (q == 0), 0.3)
    b = make()
    for c in range(8):
        root = chords[c % 4][0]
        for at, k in ((0, 12), (1.5, 12), (2.5, 24), (4, 12), (5.5, 19), (7, 24)):
            n = int(0.42 * SR)
            x = sweep(saw(hz(root + k), n, (-5, 5)), 160 + 900 * np.exp(-np.arange(n) / SR * 15))
            b.put(c * 8 + at, x * env(n, 0.004, 0.25, 0.3, 0.05), 0.4)
    out["beat"] = room(d.a, 0.4, 0.35, 6000, gate=0.16) + b.a
    return bpm, bars, out, {"night": 0.8, "beat": 0.8}


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for make in [f for f in (anthem, base) if not sys.argv[1:] or f.__name__ in sys.argv[1:]]:
        bpm, bars, tracks, gains = make()
        # One gain for the whole song keeps the balance between its tracks.
        for k in tracks:
            tracks[k] = tracks[k] / np.sqrt((tracks[k] ** 2).mean()) * 0.11 * gains[k]
        full = sum(tracks.values())
        peak = np.percentile(np.abs(full), 99.95)
        for name, x in tracks.items():
            x = np.tanh(x / peak * 0.92)
            half = x.shape[1] // 2
            x = np.concatenate([x, x[:, :half]], axis=1)
            path = OUT / f"{make.__name__}-{name}.mp3"
            subprocess.run(
                ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-b:a", "144k", str(path)],
                input=x.T.astype(np.float32).tobytes(),
                check=True,
            )
            print(path.name, f"{x.shape[1] / SR:.2f}s", f"{path.stat().st_size >> 10} KB", flush=True)
        print(make.__name__, bpm, "BPM", bars, "bars loop", f"{bars * 240 / bpm:.3f}s")


if __name__ == "__main__":
    main()
