"""Render the short, original impact cues for DEAD AIR.

Offline tool, separate from the web build. Requires numpy, scipy and ffmpeg
with libmp3lame. No samples, instrument libraries or network access.
Run at repository root with the output directory as the sole argument.
"""
import math
from pathlib import Path
import subprocess
import sys

import numpy as np
from scipy import signal

HZ = 48000
TAU = math.tau
dest = Path(sys.argv[1])
dest.mkdir(parents=True, exist_ok=True)
rnd = np.random.default_rng(899)
u = rnd.uniform


def unit(x):
    return x / max(np.std(x), 1e-8)


def band(x, lo, hi, order=2):
    sos = signal.butter(order, (lo, hi), btype="bandpass", fs=HZ, output="sos")
    return signal.sosfilt(sos, x, axis=0)


def axis(seconds):
    return np.arange(round(seconds * HZ)) / HZ


def noise(t, lo, hi):
    return unit(band(rnd.standard_normal(len(t)), lo, hi))


def env(t, attack, decay):
    return (1 - np.exp(-t / attack)) * np.exp(-t / decay)


class Stage:
    def __init__(self, length):
        self.body = np.zeros((round(HZ * length), 2))

    def put(self, offset, x, pan=0):
        i = round(offset * HZ)
        n = min(len(x), len(self.body) - i)
        if n > 0:
            self.body[i:i+n] += x[:n, None] * np.sqrt([1 - pan, 1 + pan])

    def wind(self, offset, amp, lo, hi, attack, decay, pan=0, flutter=0):
        t = axis(decay * 6 + attack)
        a = env(t, attack, decay)
        if flutter:
            a = a * np.clip(1 + .42 * noise(t, flutter * .28, flutter), .14, 1.7)
        self.put(offset, amp * a * noise(t, lo, hi), pan)

    def thump(self, offset, amp, start, end, slide, decay, pan=0):
        t = axis(decay * 7)
        cycles = end*t + (start-end)*slide*(1 - np.exp(-t / slide))
        x = np.tanh(1.7 * np.sin(TAU*cycles))
        self.put(offset, amp * x * env(t, .0013, decay), pan)

    def plate(self, offset, amp, fundamental, decay, pan):
        # Sparse, non-harmonic modal banks. The rim rings on after the centre stops.
        t = axis(decay * 5)
        for i, ratio in enumerate([1, 1.52, 2.71, 3.92, 5.63, 7.08, 9.16, 11.02]):
            f = fundamental * ratio * u(.984, 1.016)
            if f > 11400:
                break
            a = env(t, .00034, decay * u(.83, 1.13) / ratio**.48)
            self.put(offset, amp * a * np.sin(TAU*f*t + u(-1, 1)) / (1 + i*.41), pan)
        self.wind(offset, amp*.94, 860, 7100, .00024, .009, pan)

    def room(self, decay, amount):
        # Exterior reflections from the two facades and subsequent diffuse wash.
        dry = self.body.copy()
        for side in range(2):
            t = axis(min(decay * 6, 2))
            ir = noise(t, 125, 3600) * env(t, .054, decay)
            ir[:int(HZ * .044)] = 0
            ir /= np.linalg.norm(ir)
            for ms, v in [(49, .19), (88, -.16), (119, .12), (216, -.11)]:
                ir[round(HZ * (ms + u(-5, 6)) / 1000)] += v
            self.body[:, side] += amount * signal.fftconvolve(dry[:, side], ir)[:len(dry)]

    def save(self, name, drive=1):
        x = band(self.body, 31, 14600)
        hi = np.percentile(abs(x), 99.87)
        x = np.tanh(x * drive / hi)
        x[-3600:] *= np.linspace(1, 0, 3600)[:, None] ** 2
        x *= .87 / abs(x).max()
        print(name, round(len(x) / HZ, 2), round(10 * np.log10(np.mean(x ** 2)), 1), 'dB RMS')
        subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(HZ),
                        "-ac", "2", "-i", "-", "-codec:a", "libmp3lame", "-b:a", "192k",
                        "-map_metadata", "-1", "-y", str(dest / (name + ".mp3"))],
                       input=x.astype("<f4").tobytes(), check=True)


def seam():
    s = Stage(.84)
    s.thump(.005, 1.15, 285, 72, .014, .085)
    s.wind(0, .9, 365, 3300, .0002, .034, -.1)
    for i, at in enumerate([0, .016, .029, .052, .084, .123, .16, .194, .251]):
        v = .66 * .79**i
        pan = -.56 + .145*i
        s.plate(at, v, u(170, 303), .129, pan)
        s.wind(at, v, 175, 811, .0009, .014, pan)
    for _ in range(9):
        s.wind(u(.04, .27), .16, 2800, 9500, .0004, .005, u(-.81, .81))
    s.room(.17, .24)
    s.save("rupture", 1.12)


def detonation():
    s = Stage(2.12)
    # A sharp leading edge, then overpressure, reflection and rolling sub.
    s.wind(.001, 1.46, 236, 6200, .00023, .017)
    s.thump(.007, 2.1, 141, 45, .046, .39)
    s.thump(.036, .58, 211, 81, .094, .18)
    s.wind(.006, 1.06, 110, 740, .0028, .107)
    s.wind(.038, 1.1, 45, 136, .008, .29, 0, 24)
    for p in [-.73, .73]:
        s.wind(u(.007, .017), .43, 780, 3700, .001, .099, p, 47)
        s.wind(u(.03, .055), .28, 155, 411, .022, .255, p, 21)
        s.wind(.093, .16, 86, 1450, .093, .302, p, 12)
    for i in range(48):
        at = .14 + rnd.beta(1.32, 3.4) * 1.56
        p = u(-.9, .9)
        s.plate(at, u(.031, .118) * np.exp(-at), u(360, 1210), .063, p)
    s.room(.33, .38)
    s.save("reactor", 1.46)


def shrapnel():
    s = Stage(1.31)
    s.thump(.003, 1.16, 170, 65, .025, .097)
    s.wind(.001, .81, 64, 678, .00072, .062)
    for at, vol, pitch, p in [(0, .59, 126, .12), (.073, .42, 259, .34), (.221, .19, 183, .44)]:
        s.plate(at, vol, pitch, .23, p)
    for _ in range(31):
        at = .033 + rnd.beta(1.3, 3.) * 1.05
        a = .28 * np.exp(-at * 1.86)
        p = u(-.9, .9)
        pitch = u(360, 1180)
        s.plate(at, a, pitch, u(.019, .085), p)
        s.plate(at + u(.048, .17), .32 * a, pitch, .04, p)
    s.room(.29, .21)
    s.save("slag")


def water():
    s = Stage(1.72)
    s.thump(.028, 1.1, 92, 56, .072, .152)
    s.wind(.002, 1.03, 140, 836, .0031, .081, 0, 52)
    for p in [-.74, .74]:
        s.wind(u(.04, .1), .31, 490, 2500, .049, .192, p, 34)
        s.wind(u(.05, .13), .14, 1980, 7700, .11, .26, p, 39)
        s.wind(u(.09, .16), .27, 105, 511, .115, .265, p, 15)
    for _ in range(204):
        at = .143 + rnd.beta(1.41, 2.31) * 1.39
        p = u(-.96, .96)
        f = np.exp(u(math.log(340), math.log(6230)))
        v = u(.033, .144) * min(1, (.76 / at)**2)
        s.thump(at, v, f, f * u(1.4, 2.4), .007, u(.003, .012), p)
    s.room(.253, .3)
    s.save("splash", 1.19)


def fist():
    s = Stage(.83)
    s.wind(0, 1.4, 515, 4600, .0002, .009, .042)
    s.wind(.008, .77, 156, 513, .00047, .061)
    s.thump(.012, 1.85, 177, 52, .022, .13)
    s.thump(.016, .63, 343, 138, .02, .051)
    s.wind(.037, .25, 148, 2600, .012, .089, -.32)
    s.wind(.081, .14, 351, 1430, .012, .049, .32)
    s.room(.17, .3)
    s.save("knockout", 1.19)


def stands():
    s = Stage(1.66)
    # A distant wall of open vowels, whistles and staggered claps.
    for p in [-.79, -.28, .3, .79]:
        s.wind(u(.02, .057), .4, 385, 1060, .13, .292, p, 11)
        s.wind(.053, .28, 1250, 3600, .17, .36, p)
    for _ in range(66):
        at = u(.012, .245)
        p = u(-.87, .87)
        t = axis(u(.73, 1.24))
        f = u(140, 349) + u(65, 155) * np.sin(t * u(4, 6))
        f += noise(t, 3, 11)*8
        phase = TAU * f.cumsum()/HZ
        y = sum(np.sin(phase * k + u(-.3, .3)) / k**.84 for k in range(1, 10))
        x = band(y, u(330, 490), u(782, 1400))
        v = env(t, .062, .27) * np.minimum(1, (t[-1] - t) / .16)
        s.put(at, v*x*.13, p)
    for _ in range(270):
        a = u(.063, 1.41)
        v = u(.047, .23) * np.exp(-a*.89)
        s.wind(a, v, u(430, 1210), u(3000, 7200), .00049, u(.004, .019), u(-.93, .93))
    s.room(.225, .57)
    s.save("crowd", .87)


def signoff(won):
    s = Stage(2.26)
    notes = [52, 59, 62, 64, 69] if won else [40, 52, 55, 59]
    for j, note in enumerate(notes):
        at = [.0, .071, .101, .212, .331][j] if won else [.0, .037, .122, .14][j]
        t = axis(2.26)
        pan = [-.15, .16, -.26, .24, -.1][j]
        f = 440 * 2**((note - 69) / 12)
        for k in [-1, 1]:
            ph = (t + .000078 * np.sin(TAU*t*4.92))*TAU*f * (1+k*.0034)
            x = np.tanh(.94 * np.sin(ph + .8 * np.sin(ph*2.013) * np.exp(-15*t)))
            v = env(t, .006, .37 + .043*j)
            s.put(at, v*x*(1.17 if j == 0 else .49), pan + k*.42)
            s.put(at+.24, v*x*.24, -pan + k*.61)
        s.wind(at, .074, 1370, 4700, .0008, .011, pan)
    s.wind(.013, .47, 86, 450, .009, .069)
    s.thump(.005, 1.02, 128, 48, .029, .17)
    s.room(.298, .47)
    s.save("clear" if won else "loss", .85)


if __name__ == "__main__":
    seam()
    detonation()
    shrapnel()
    water()
    fist()
    stands()
    signoff(True)
    signoff(False)

    # A hand knocks against an open microphone. Keep the silences audible.
    taps = Stage(1.09)
    taps.wind(.026, .057, 220, 2900, .014, .31, .07, 32)
    for at, f, power in [(.041, 219, .86), (.204, 235, .7), (.408, 186, 1.)]:
        taps.thump(at, power, f*1.6, f, .005, .029)
        taps.wind(at+.001, .46*power, 701, 2206, .0007, .011)
        taps.plate(at, power*.25, f*2.17, .031, 0)
    taps.room(.127, .19)
    taps.save("taps")
