# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["numpy==2.5.5", "scipy==1.18.1", "soundfile==0.14.0"]
# ///
"""Locate the beginning and end of a spoken take in a recorded game mix.

uv run scripts/voice-room/measure-mix.py scene.wav --at 0.6 ticket.mp3 [--at ...]
Times are buffer starts on the recording clock, in seconds. Use unchanged speed.
"""
import argparse
from math import gcd, isfinite
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, correlate, resample_poly, sosfilt

RATE = 24000
WINDOW = round(0.185 * RATE)
SEARCH = round(0.115 * RATE)
BAND = butter(3, [300, 3700], btype="bandpass", fs=RATE, output="sos")


def speech_band(path):
    a, rate = sf.read(path, always_2d=True)
    if not len(a) or not np.isfinite(a).all():
        raise ValueError(f"No valid samples in {path}")
    mono = a.mean(axis=1)
    factor = gcd(rate, RATE)
    return sosfilt(BAND, resample_poly(mono, RATE // factor, rate // factor))


def match(mix, part, expected):
    """Best normalized correlation near a cue, allowing for codec and mixer delay."""
    lo = max(0, expected - SEARCH)
    hi = min(len(mix), expected + SEARCH + len(part))
    if hi - lo < len(part):
        return 0.0
    y = mix[lo:hi]
    energy = np.cumsum(np.r_[0, y * y])
    power = energy[len(part):] - energy[:-len(part)]
    # Don't accept a nearly silent output just because it has the right shape.
    strong = power > len(part) * 0.001 ** 2
    if not np.any(strong):
        return 0.0
    dot = correlate(y, part, mode="valid", method="fft")
    return float(np.max(dot[strong] / np.sqrt(power[strong] * np.dot(part, part))))


def compare(mix, take, seconds):
    active = np.flatnonzero(np.abs(take) > 0.022)
    if not len(active):
        raise ValueError("Silent reference")
    start, end = active[0], active[-1] + 1
    width = min(WINDOW, (end - start) // 2)
    if width < RATE // 25:
        raise ValueError("Reference too short to check two edges")
    return [match(mix, take[i:i + width], round(seconds * RATE) + i) for i in (start, end - width)]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mix", type=Path)
    parser.add_argument("--at", nargs=2, metavar=("SECONDS", "TAKE"), action="append", required=True)
    args = parser.parse_args()
    mix = speech_band(args.mix)
    failures = []
    for when, path in args.at:
        seconds = float(when)
        if not isfinite(seconds) or not 0 <= seconds < len(mix) / RATE:
            parser.error(f"Invalid start in {args.mix.name}: {when}")
        first, last = compare(mix, speech_band(path), seconds)
        print(f"{Path(path).name:24s} at {seconds:6.3f}s   start {first:.3f}   end {last:.3f}")
        if min(first, last) < 0.38:
            failures.append(path)
    if failures:
        raise SystemExit("Listen for missing speech in " + str(args.mix) + " at " + ", ".join(failures))


if __name__ == "__main__":
    main()
