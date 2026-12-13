"""Rebuild the original Dead Air tactile sound bank.

Requires Python, NumPy, SciPy, and ffmpeg with libmp3lame. No samples or
network inputs. Each performance has a stable seed. Run at project root:
    python3 scripts/dead-air-street-foley.py
    python3 scripts/dead-air-street-foley.py --audition
"""

from pathlib import Path
import math
import subprocess
import sys
import numpy as np
from scipy import signal
from scipy.io import wavfile

RATE = 48000
OUT = Path("public/dead-air/foley")
DEMO = Path("tmp/foley")
AUDITION = "--audition" in sys.argv
# Number of performances, ms per slot, saturation, name.
# Slots include 6 ms preroll and a zero-valued tail on both sides.
SCENES = [
    (5, 120, 1.15, "select"),
    (4, 216, 1.25, "snap"),
    (6, 240, 1.43, "hit"),
    (4, 404, 1.65, "heavy"),
    (5, 384, 1.27, "clang"),
    (5, 632, 1.82, "boom"),
    (6, 168, 1.26, "shot"),
    (5, 288, 1.36, "jump"),
    (5, 252, 1.26, "rush"),
    (4, 456, 1.16, "sling"),
    (5, 352, 1.16, "coin"),
    (4, 620, 1.55, "boost"),
]


def band(x, lo=40, hi=8200, order=3):
    return signal.sosfilt(signal.butter(order, (lo, hi), "bandpass", fs=RATE, output="sos"), x)


def norm(x):
    return x / max(np.abs(x).max(), 1e-10)


def tilt(x, center, width, gain_db):
    """Minimum-phase bell. Width is in Hz here."""
    a = 10 ** (gain_db / 40)
    w = 2 * math.pi * center / RATE
    sn = math.sin(w) * width / (2 * center)
    co = -2 * math.cos(w)
    return signal.lfilter([1 + sn * a, co, 1 - sn * a], [1 + sn / a, co, 1 - sn / a], x)


def shape(t, start, rise, decay, hold=0):
    d = np.maximum(0, t - start)
    return np.sin(np.minimum(d / rise, 1) * (np.pi * 0.5)) ** 2 * np.exp(-np.maximum(0, d - rise - hold) / decay)


class Take:
    def __init__(self, base, slot, variation):
        self.var = variation
        self.rng = np.random.default_rng(1400700 + base * 23 + variation)
        self.r = self.rng.uniform
        self.t = np.arange((slot - 16) * RATE // 1000) / RATE
        self.mix = np.zeros_like(self.t)
        self.pitch = self.r(0.925, 1.078)
        self.touch = self.r(0.89, 1.13)
        self.reflection = 0.23
        self.space = 0.045

    def noise(self, lo, hi, order=3):
        x = band(self.rng.standard_normal(len(self.t)), lo, hi, order)
        return x / max(x.std(), 1e-10)

    def air(self, gain, at, rise, tail, lo, hi, hold=0):
        self.mix += self.noise(lo, hi) * shape(self.t, at, rise, tail, hold) * gain

    def gust(self, gain, at, rise, tail, bands, ts, stutter=0.07):
        # A turbulence front moving through several overlapping resonances.
        t = self.t
        weight = np.interp(t - at, ts, np.arange(len(bands)))
        x = np.zeros_like(t)
        for i, (lo, hi) in enumerate(bands):
            fade = np.cos(np.minimum(1, np.abs(weight - i)) * np.pi * 0.5)
            x += fade * self.noise(lo, hi)
        rough = np.clip(1 + stutter * self.noise(19, 72, 2), 0.32, 1.6)
        self.mix += x * shape(t, at, rise, tail) * gain * rough

    def mode(self, gain, at, rise, tail, freq, tension=0, release=.01, bright=0, hold=0):
        # A membrane/chord with settling tension. Harmonics decay faster
        # and carry a small stretch so a long tail isn't a synthetic beep.
        d = np.maximum(0, self.t - at)
        cycles = freq * d + tension * release * (1 - np.exp(-d / release))
        angle = 2 * np.pi * cycles
        x = np.sin(angle)
        if bright:
            x += bright * np.exp(-d / tail) * (np.sin(2.007 * angle) + .4 * np.sin(3.022 * angle))
        self.mix += gain * shape(self.t, at, rise, tail, hold) * x

    def plate(self, gain, at, freq, decay, modes, rise=.0012):
        # Object struck by a short contact force. The force excites a bank
        # of damped resonances. Their lifetimes shorten toward high modes.
        for ratio, strength in modes:
            f = freq * ratio * self.r(.987, 1.016)
            if f < 8800:
                self.mode(gain * strength * self.r(.85, 1.15), at + self.r(0, .00048),
                          rise * self.touch, decay * self.r(.85, 1.16) / ratio**.51,
                          f, f * self.r(.008, .041), .0033)

    def flakes(self, v, at, spread, n, lo, hi):
        # Individual contacts in a group never coincide exactly.
        for dt in sorted(self.r(0, spread, n)):
            f = self.r(lo, hi)
            self.air(v * self.r(.45, 1.1) * np.exp(-dt / spread),
                     at + dt, self.r(.00027, .001), self.r(.001, .0045), f, f * self.r(1.3, 2.1))

    def select(self):
        # Bakelite transport lever. Finger pad, sprung key travel, felt stop.
        self.reflection = .072
        self.space = .014
        f = self.pitch
        stop = self.r(.012, .018)
        self.air(.094, 0, .0014, .0053, 305, 1550 * f)
        self.air(.033, .002, .001, .0021, 1420, 3600)
        self.air(.044, .001, .0021, .0037, 1360, 5110)
        self.plate(.096, .0004, 283 * f, .0091, [(1, 1), (1.58, .38), (3.17, .18), (4.42, .075)], .00155)
        self.mode(.142, .0031, .003, .009, 184 * f, 47, .006)
        self.brush(.073, .001, .037, 435, 3120)
        self.air(.077, stop, .0013, .0032, 710, 2130)
        self.plate(.076, stop, 382 * f, .0076, [(1, 1), (2.31, .29), (4.02, .13)], .0014)

    def snap(self):
        # Shutter blinds closing, ratchet return and soft detent.
        d = self.r(.041, .057)
        self.gust(.074, 0, .017, .014, [(240, 740), (680, 2050), (1350, 3640)], [0, .014, .04])
        self.plate(.194, .001, 315 * self.pitch, .026, [(1, 1), (2.84, .32), (5.33, .154)])
        self.air(.105, .0018, .0009, .0096, 730, 4560)
        self.air(.08, .002, .0007, .011, 2770, 7060)
        self.air(.071, d, .0008, .014, 2120, 6930)
        self.flakes(.088, d - .015, .034, 9, 900, 2490)
        self.mode(.183, d, .0015, .012, 238 * self.pitch, 77, .003, .13)
        self.air(.14, d, .00082, .0076, 355, 2540)
        self.plate(.13, d + .024, 805 * self.pitch, .026, [(1, 1), (1.93, .26), (3.24, .17)])
        self.reflection = .105

    def pad(self, scale, heft):
        f = self.pitch * scale
        t = self.touch
        # Short leather contact, flex in a padded surface, body and cloth.
        self.air(.135, 0, .00082, .011, 1420, 5110 * t)
        self.air(.144, .003, .00067, .0105, 2530, 8400)
        self.gust(.123, .004, .008, .024 * heft, [(1920, 5630), (1110, 3300), (522, 2170)], [0, .013, .043], .37)
        self.air(.18, .001, .0015, .015 * t, 640 * f, 1690)
        self.mode(.46, .0014, .0029, .021, 182 * f, 162 * f, .009, .13)
        self.mode(.62, .0045, .004, .043 * heft, 92 * f, 84 * f, .012, .17)
        self.plate(.26, .0046, 306 * f, .028, [(1, 1), (1.33, .6), (2.63, .34), (4.49, .19)])
        slap = self.r(.009, .018)
        self.air(.173, slap, .0015, .0079, 360, 3560)
        self.air(.091, .019, .011, .031 * heft, 136, 520)
        self.gust(.068, .0035, .021 * t, .023 * heft,
                  [(525, 1530), (240, 980), (125, 457)], [0, .02, .057], .33)
        self.flakes(.09, .008, .044, 9, 996, 3130)

    def brush(self, gain, at, length, lo, hi):
        # A burst of many small contacts, like fibres across a ridged
        # surface. Pressure and speed change independently along the path.
        t = self.t
        u = np.maximum(0, t - at) / length
        pressure = np.sin(np.minimum(1, u)**.68 * np.pi) ** 2
        d = np.pi * (1 - np.exp(-u * 1.65)) * self.r(15, 27)
        ripple = .65 + .35 * np.cos(d + self.noise(25, 68) * .34)
        self.mix += self.noise(lo, hi) * pressure * ripple * gain

    def hit(self):
        # Alternating textures read separately in a tight three-player combo.
        self.pad([1.13, 1.21, .94, 1.06, 1.22, .97][self.var], [.89, .78, 1.23, .95, .88, 1.10][self.var])
        if self.var % 3 == 0:
            self.brush(.29, .011, .074, 1150, 4950)
            self.air(.182, .017, .011, .022, 353, 925)
        elif self.var % 3 == 1:
            self.plate(.305, .008, self.pitch * 397, .052, [(1, 1), (2.31, .75), (3.17, .42), (6.6, .28)])
            self.air(.231, .002, .003, .019, 1450, 7140)
        else:
            self.mode(.435, .038, .007, .026, 121, 112, .009, .34)
            self.air(.143, .037, .002, .021, 390, 2360)
            self.flakes(.16, .055, .061, 9, 710, 2720)
        self.air(.054, .05, .006, .028, 446, 1170)
        self.reflection = self.r(.26, .36)
        self.space = .071

    def heavy(self):
        self.pad([.90, .77, 1.05, .88][self.var], 1.34)
        # Rebound from the hollow deck and armoured cloth.
        f = self.pitch
        self.mode(.63, .011, .009, .069, 58 * f, 52, .035, .36)
        self.plate(.35, .026, 142 * f, .051, [(1, 1), (2.02, .48), (3.28, .36), (5.71, .18)])
        self.air(.17, .016, .0095, .039, 113, 665)
        self.air(.132, .011, .0023, .017, 1560, 6750)
        self.air(.121, .045, .009, .033, 611, 2300)
        self.flakes(.148, .022, .085, 19, 706, 4060)
        self.gust(.085, .047, .015, .050, [(322, 1310), (169, 590), (95, 335)], [0, .038, .074], .17)
        if self.var == 0:
            self.brush(.28, .004, .082, 1320, 5720)
            self.air(.193, .006, .0011, .014, 1960, 8220)
        elif self.var == 1:
            self.plate(.247, .026, 269 * f, .089, [(1, 1), (1.36, .51), (2.74, .94), (5.9, .55), (9.13, .29)])
            self.air(.227, .02, .002, .019, 1120, 5520)
        elif self.var == 2:
            self.gust(.264, .072, .023, .054, [(112, 416), (57, 275), (40, 183)], [0, .042, .118])
            self.brush(.103, .096, .112, 870, 4710)
        else:
            self.mode(.51, .056, .005, .044, 75 * f, 63, .022, .28)
            self.air(.182, .055, .003, .033, 239, 1410)
            self.flakes(.137, .061, .041, 16, 1040, 3090)
        self.space = .091
        self.reflection = .381

    def clang(self):
        # Block on an enamelled shoulder plate. Broad mode cluster and
        # the felt lining cut the ring short, with no long piercing tail.
        self.pad(1.43, .71)
        f = self.pitch * self.r(526, 664)
        self.plate(.38, .001, f, .067, [(1, .65), (1.027, .49), (1.731, .79),
                   (2.074, .44), (2.81, .38), (3.79, .29), (5.26, .13), (7.5, .1)])
        self.air(.147, .002, .0008, .013, 2170, 6760)
        self.plate(.171, .018, f * 1.733, .053, [(1, 1), (1.387, .76), (1.872, .47), (3.83, .31)])
        self.gust(.073, .027, .021, .049, [(1840, 2990), (2150, 3840), (2580, 6130)], [0, .041, .095])
        d = self.r(.018, .035)
        self.plate(.247, d, f * .617, .064, [(1, 1), (1.73, .5), (2.76, .31)])
        self.gust(.076, d, .008, .032, [(1160, 2760), (715, 1450), (240, 740)], [0, .016, .05])
        self.plate(.141, .012, self.pitch * 1941, .086, [(1, 1), (1.06, .48), (1.49, .51), (2.53, .28)])
        self.brush(.108, .043, .091, 2770, 5230)
        self.reflection = .32
        self.space = .087

    def boom(self):
        # Arcade reactor failing into a concrete vault. Splintering texture
        # and a descending resonant cloud carry even on laptop speakers.
        f = self.pitch
        self.mode(.54, 0, .0024, .031, 138 * f, 222, .009, .25)
        self.mode(.87, .006, .009, .101, 43 * f, 78, .063, .32)
        self.air(.229, 0, .002, .021, 890, 4340)
        self.gust(.167, .00042, .003, .018, [(2280, 8830), (1330, 4820), (945, 2920)], [0, .011, .047])
        self.air(.063, .061, .016, .067, 1050, 3750)
        self.air(.135, .001, .0034, .046, 215, 945)
        self.gust(.282, .004, .027, .082, [(148, 771), (81, 427), (58, 244), (48, 171)],
                  [0, .052, .111, .162], .28)
        self.air(.088, .042, .021, .073, 182, 720)
        self.flakes(.123, .02, .089, 18, 990, 2630)
        self.flakes(.108, .095, .164, 34, 860, 3250)
        self.gust(.078, .09, .027, .058, [(1030, 1840), (350, 819), (160, 510)], [0, .024, .106])
        self.reflection = .407
        self.space = .103

    def shot(self):
        # A compact, interrupted discharge from a bank of old synths.
        # The metallic edge is short and sits behind dialogue.
        f = self.pitch
        self.mode(.34, 0, .00165, .021, 121 * f, 240, .015, .18)
        self.mode(.127, .0012, .002, .0056, 250 * f, 418, .009)
        self.air(.094, .00032, .00086, .0063, 1120, 4880 * f)
        self.air(.056, .003, .0017, .014, 2470, 6510)
        self.mode(.119, .0007, .002, .021, 246 * f, 1180, .015)
        self.mode(.177, .008, .0032, .026, 100 * f, 26, .013, .28)
        self.gust(.107, .002, .008, .021, [(1300, 2870), (715, 1460), (256, 713)], [0, .014, .042])
        self.plate(.09, .0036, 351 * f, .019, [(1, .8), (1.95, .7), (3.3, .22)])
        if self.var % 2:
            self.brush(.055, .004, .032, 1170, 3950)
        self.reflection = .162
        self.space = .026

    def jump(self):
        # Spring sole unweighting on a damp platform, belt rattle and
        # a rising column of air from the back of the jacket.
        f = self.pitch
        self.mode(.203, .001, .0052, .019, 107 * f, 38, .012, .17)
        self.air(.071, .0017, .0031, .011, 670, 3670)
        self.brush(.054, .001, .043, 2370, 6540)
        self.gust(.058, .009, .069, .046, [(910, 1860), (1260, 3440), (1840, 5260)], [0, .067, .141])
        self.air(.124, .0014, .005, .012, 129, 817)
        self.plate(.046, .0028, 427 * f, .021, [(1, 1), (2.31, .54), (4.72, .29)])
        self.gust(.084, .018, .046, .053, [(123, 259), (189, 541), (286, 880), (586, 1630)],
                  [0, .047, .097, .155], .076)
        self.gust(.071, .016, .071, .039, [(524, 1060), (1210, 1990), (1650, 2640)],
                  [0, .044, .111], .072)
        self.flakes(.047, .023, .094, 9, 930, 3070)
        self.mode(.051, .017, .047, .047, 1124 * f, -692 * f, .102, .066)
        self.reflection = .18

    def rush(self):
        # Passing arm, bandwidth opens as the sleeve passes the ear.
        t = self.r(.043, .081)
        self.gust(.18, 0, t * .72, .022,
                  [(128, 450), (240, 816), (476, 1344), (288, 653), (86, 328)],
                  [0, t * .42, t * .8, t, t + .046], .14)
        self.gust(.086, .011, t * .62, .029,
                  [(628, 1187), (1290, 3150), (1755, 3940), (895, 2640)],
                  [0, t * .61, t, t + .053], .22)
        self.air(.108, .011, t * .88, .024, 82, 330)
        self.air(.032, .025, .019, .032, 2970, 6100)
        self.mode(.128, .006, t * .83, .019, 95 * self.pitch, 185, .071, .14)
        self.flakes(.074, t * .68, t * .61, 8, 838, 1940)
        self.reflection = .163

    def sling(self):
        # A spool takes tension. Individual teeth first, then a soft cable
        # singing against a guide and running free into the air.
        f = self.pitch
        self.mode(.119, .0006, .003, .029, 183 * f, 118, .012, .215)
        self.air(.071, 0, .0012, .012, 250, 1200)
        self.air(.044, .003, .023, .079, 3060, 6830)
        self.air(.081, .051, .039, .079, 182, 604)
        at = .003
        for period in [.019, .016, .014, .012, .010, .009, .008, .007, .007, .006, .006, .005]:
            self.air(.079 * np.exp(-at * 8), at, .00062, .0032, f * (670 + at * 5800), 3550)
            at += period * self.touch
        self.mode(.088, .018, .064, .066, 969 * f, -525 * f, .137, .24)
        self.mode(.059, .037, .025, .069, 1108 * f, -663 * f, .103)
        self.gust(.074, .005, .082, .052,
                  [(265, 924), (423, 1055), (1230, 1820), (1580, 3270)],
                  [0, .042, .081, .147], .17)
        self.gust(.063, .066, .048, .068,
                  [(604, 1232), (416, 901), (154, 735), (95, 360)],
                  [0, .05, .149, .216])
        self.reflection = .22
        self.space = .089

    def coin(self):
        # Small bronze token rolling on a padded chute. Its tone resonates
        # in a pair of metal tines. The second chime blooms into the first.
        f = 440
        delay = self.r(.028, .041)
        self.air(.048, .0005, .002, .008, 660, 3410)
        self.air(.029, .0014, .00092, .012, 2440, 6780)
        self.gust(.041, .006, .027, .032, [(842, 2047), (1347, 3110), (1670, 4630)], [0, .044, .1])
        self.brush(.045, .016, .097, 1430, 5130)
        self.plate(.061, .0013, 1634 * self.pitch, .024,
                   [(1, 1), (1.21, .50), (1.64, .29), (2.831, .133)])
        self.flakes(.029, .004, .025, 5, 1470, 2870)
        self.mode(.069, .002, .0041, .036, f * 1.498, 3, .009, .10)
        self.mode(.039, .001, .0036, .017, f * 2.98, 11, .005)
        self.mode(.056, delay, .011, .057, f * 2, 1, .012, .093)
        self.mode(.032, delay, .013, .032, f * 3.009)
        self.mode(.026, delay, .009, .052, f * 5.014)
        self.air(.028, delay, .002, .0095, 980, 2490)
        self.air(.025, delay + .019, .001, .0089, 2470, 5730)
        self.flakes(.045, delay + .014, .059, 8, 1630, 2950)
        self.plate(.075, .003, 247 * self.pitch, .018, [(1, 1), (3.04, .33)])
        self.reflection = .31
        self.space = .072

    def boost(self):
        # A soft pressure gate followed by an accelerating vortex. Blend
        # low fan blades with a moving air band. A boost builds, rather
        # than firing the floor impulse of the distinct collision sound.
        f = self.pitch
        d = [.015, .048, .032, .022][self.var]
        self.mode(.114, .0036, .024, .053, 66 * f, 52, .026, .15)
        self.air(.041, .001, .011, .026, 453, 1460)
        self.air(.073, .003, .027, .048, 110, 612)
        self.gust(.049, .004, .096, .126, [(810, 1790), (1120, 2900), (2390, 6250)],
                  [0, .109, .217], .048)
        self.gust(.102, d, .128, .123, [(64, 283), (119, 515), (180, 839), (224, 1070), (134, 593)],
                  [0, .079, .163, .246, .342], .055)
        self.gust(.046, .017, .103, .093, [(574, 1040), (824, 1800), (1170, 3200), (916, 2373)],
                  [0, .083, .184, .281], .043)
        self.gust(.081, .023, .082, .128, [(49, 157), (94, 247), (136, 337)], [0, .147, .296], .135)
        # Bank of detuned impellers. Each has a different spin-up time.
        for i in range(7):
            ratio = self.r(.924, 1.073)
            self.mode(.037, d * self.r(.84, 1.26), self.r(.09, .169), .121, 253 * f * ratio,
                      -154 * f * ratio, self.r(.223, .309), .294, .035)
        self.mode(.029, .054, .131, .103, 1167 * f, -649, .292, .053)
        self.gust(.064, .052, .112, .092, [(458, 826), (722, 1290), (1420, 2650)], [0, .092, .202])
        self.reflection = .223
        self.space = .077

    def finish(self, name, drive):
        getattr(self, name)()
        t = self.t
        # Independent virtual room for every take. Include early
        # specular reflections, then a diffuse wall with a dull decay.
        kernel = np.zeros_like(t)
        for onset, strength in [(.008, .49), (.012, -.28), (.021, .37), (.032, .18)]:
            kernel[int(RATE * onset * self.r(.83, 1.16))] += strength
        mist = self.noise(163, 4380)
        tail = mist * shape(t, .018, .013, self.space)
        kernel += tail / np.linalg.norm(tail) * .79
        space = signal.fftconvolve(self.mix, kernel)[:len(t)]
        x = self.mix + space * self.reflection
        x = band(x, 41 if name not in ("select", "snap", "coin") else 138, 7350, 2)
        x = np.tanh(norm(x) * drive)
        x = tilt(x, 3130, 2680, -3.2)
        x = band(x, 35, 7660, 3)
        end = min(.068, t[-1] * .18)
        x *= 1 - np.sin(.5 * np.pi * np.clip((t - (t[-1] - end)) / end, 0, 1))**2
        # Stabilize adjacent takes by matching their loudest 46 ms, still
        # retaining the leading transient and preserving crest variation.
        a = np.cumsum(x * x)
        n = round(.046 * RATE)
        head = np.sqrt((a[n:] - a[:-n]).max() / n)
        x *= min(.202 / head, .803 / np.abs(x).max())
        if name == 'select':
            return np.pad(x, (int(.006 * RATE), int(.01 * RATE)))
        # Side reflections with independent scattered arrivals. Anchoring
        # the direct wave in the centre keeps it intact on a mono phone.
        width = {
            'snap': .159, 'hit': .182, 'heavy': .211, 'clang': .23, 'boom': .32,
            'shot': .142, 'jump': .245, 'rush': .273, 'sling': .298,
            'coin': .216, 'boost': .368,
        }[name]
        impulse = self.noise(352, 5810) * shape(t, .0034, .013, self.space * .47)
        impulse /= np.linalg.norm(impulse)
        side = signal.fftconvolve(x, impulse)[:len(t)]
        side *= min(.57, width * np.linalg.norm(x) / max(np.linalg.norm(side), 1e-10))
        side *= np.minimum(1, (t[-1] - t) / end)**2
        left_right = np.column_stack((x + side, x - side))
        left_right *= min(1, .856 / np.abs(left_right).max())
        return np.pad(left_right, ((int(.006 * RATE), int(.01 * RATE)), (0, 0)))


def pcm(x):
    return np.round(x * 32767).astype('<i2')


def export():
    OUT.mkdir(exist_ok=True, parents=True)
    sounds = []
    preview = []
    cursor = 0
    for base, (takes, ms, drive, name) in enumerate(SCENES):
        slots = [Take(base, ms, k).finish(name, drive) for k in range(takes)]
        if any(len(x) != ms * RATE // 1000 for x in slots):
            raise ValueError(f"{name} has a slot length mismatch")
        if AUDITION:
            pair = [np.column_stack((v, v)) if v.ndim == 1 else v for v in (slots[0], slots[-1])]
            preview.extend([pair[0], np.zeros((4800, 2)), pair[1], np.zeros((12000, 2))])
        print(f"{name:6s} {cursor:5d}ms  {takes} x {ms:3d}ms")
        if name == "select":
            # Tiny first file. UI is typically the very first gesture.
            down = signal.resample_poly(np.concatenate(slots), 1, 2)
            wavfile.write(OUT / 'console-keys.wav', RATE // 2, pcm(down))
        else:
            sounds.extend(slots)
            cursor += takes * ms
    # Some decoders trim encoder delay and others include it. A reference
    # in an unused lead-in locates the first slot at any context sample rate.
    sync = np.zeros(int(.096 * RATE))
    tone = np.arange(int(.008 * RATE)) / RATE
    sync[int(.024 * RATE):int(.032 * RATE)] = .58 * np.sin(2 * np.pi * tone * 1470)
    x = np.concatenate([np.column_stack((sync, sync)), *sounds, np.zeros((4800, 2))])
    dst = OUT / 'aftertouch.mp3'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(RATE), '-ac', '2',
                    '-i', '-', '-map_metadata', '-1', '-codec:a', 'libmp3lame', '-b:a', '128k',
                    '-write_xing', '1', '-id3v2_version', '0', str(dst)], input=pcm(x).tobytes(), check=True)
    print(f"{len(sounds)} performances + 5 keys. MP3 {dst.stat().st_size} bytes.")
    if AUDITION:
        DEMO.mkdir(parents=True, exist_ok=True)
        wavfile.write(DEMO / 'palette.wav', RATE, pcm(np.concatenate(preview) * .44))


if __name__ == "__main__":
    export()
