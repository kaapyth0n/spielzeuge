# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["numpy==2.3.5", "scipy==1.16.3"]
# ///
"""Turn the Suno recordings into the game music of ON AIR.

    uv run scripts/on-air-music.py <folder with the WAV files> [anthem] [drums] [base] [chase] [under] [kai] [brawl]

Expected files (see docs/on-air/README.md for the song links):

    song-kais-highway.wav   song-block-89.wav
    song-chains-in-the-rain.wav
    song-pillar-lights.wav  P-drums.wav         the song and its drum stem
    song-quiet-hour-brawl.wav  Q-bass.wav       the song and its bass stem
    A-drums.wav  A-bass.wav  A-vocals.wav ...   the 12 stems of "Stay On Air"

Suno plays "Stay On Air" and "Block 89" like a human: the tempo wanders by up
to a quarter of a second over a song. The script follows every beat and bends
the tape (about 1 %, not audible) until all beats sit on a fixed grid. Only
then can the game loop a section without a stumble, jump on a downbeat and
pulse with the music. "Kai's Highway" keeps perfect time and stays as it is,
and so does "Chains in the Rain": 38 ms off the grid at most, and on the road
only the lights follow the beat. "Pillar Lights" is exact to 4 ms.
"""
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
from scipy import interpolate, ndimage, signal

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public/on-air/music"
SR = 48000
HOP = 240
# The game loops from 0.32 s after the seam, when the old tail is gone.
SEAM = 0.36
rng = np.random.default_rng(89)


def load(path):
    with wave.open(str(path)) as w:
        assert w.getframerate() == SR and w.getsampwidth() == 2, path
        a = np.frombuffer(w.readframes(w.getnframes()), np.int16)
        return a.reshape(-1, w.getnchannels()).astype(np.float32).T / 32768


def beats(mono, guess):
    """Beat times in seconds. Dynamic programming over the onsets."""
    f, t, z = signal.stft(mono, SR, nperseg=1024, noverlap=1024 - HOP, boundary=None)
    m = np.log1p(200 * np.abs(z)).astype(np.float32)

    def flux(lo, hi):
        band = m[(f >= lo) & (f < hi)]
        d = np.maximum(0, np.diff(band, axis=1, prepend=band[:, :1])).mean(0)
        return d - signal.medfilt(d, 201)

    o = np.maximum(0, flux(30, 150) + 0.7 * flux(150, 1500) + 0.7 * flux(1500, 9000))
    o /= o.std()
    fps = SR / HOP
    k = np.arange(len(o))
    tempo = max(np.arange(guess * 0.95, guess * 1.05, 0.02), key=lambda b: abs((o * np.exp(-2j * np.pi * k / fps * b / 60)).sum()))
    p = 60 / tempo * fps
    score, back = o.copy(), np.full(len(o), -1)
    w = np.arange(int(-p * 1.25), int(-p * 0.8))
    cost = -600 * np.log(-w / p) ** 2
    for i in range(int(p * 1.3), len(o)):
        s = score[i + w] + cost
        j = s.argmax()
        score[i], back[i] = o[i] + s[j], i + w[j]
    i, found = len(o) - int(p) + score[-int(p) :].argmax(), []
    while i > 0:
        found.append(i)
        i = back[i]
    return t[np.array(found[::-1])]


def straighten(tracks, times, bpm, first, last, smooth):
    """Beats `first`..`last` of every track on a perfect grid of `bpm`."""
    i = np.arange(len(times))
    even = np.array(
        [np.polyval(np.polyfit(i[max(0, k - smooth) : k + smooth + 1] - k, times[max(0, k - smooth) : k + smooth + 1], 1), 0) for k in i]
    )
    curve = interpolate.CubicSpline(i, even)
    n = round((last - first) * 60 / bpm * SR)
    at = curve(first + np.arange(n) / SR * bpm / 60)
    speed = np.diff(at) * SR
    print(f"  tape speed {speed.min():.4f}–{speed.max():.4f}, beats moved by {1000 * np.abs(times - even).max():.0f} ms at most")
    assert 0.988 < speed.min() and speed.max() < 1.012
    pos = at * SR
    a, b = max(0, int(pos[0]) - 64), int(pos[-1]) + 64
    return {
        name: np.stack([ndimage.map_coordinates(c[a:b], [pos - a], order=5, mode="nearest").astype(np.float32) for c in x])
        for name, x in tracks.items()
    }


def seam(x, a, b, out, fade=0.02):
    """After sample b the tape goes on exactly as after a, so b can jump to a.
    `out` seconds of the old tail ring under the new start."""
    n = min(round(SEAM * SR), x.shape[1] - b)
    old, new = x[:, b : b + n].copy(), x[:, a : a + n]
    t = np.arange(n) / SR
    tail = np.where(t < out, np.cos(np.clip(t / out, 0, 1) * np.pi / 2), 0)
    rise = np.sin(np.clip(t / fade, 0, 1) * np.pi / 2)
    x = x[:, : b + n].copy()
    x[:, b:] = old * tail + new * rise
    return x


def loudness(x):
    """Integrated loudness in LUFS, measured by ffmpeg."""
    r = subprocess.run(
        ["ffmpeg", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", str(len(x)), "-i", "-", "-af", "ebur128", "-f", "null", "-"],
        input=x.T.astype(np.float32).tobytes(),
        capture_output=True,
        check=True,
    ).stderr.decode()
    return float(r.rsplit("I:", 1)[1].split()[0])


def save(name, x, rate):
    path = OUT / f"{name}.mp3"
    peak = np.abs(x).max()
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", str(len(x)), "-i", "-", "-map_metadata", "-1", "-b:a", rate, str(path)],
        input=np.clip(x, -1, 1).T.astype(np.float32).tobytes(),
        check=True,
    )
    print(f"  {path.name} {x.shape[1] / SR:.2f}s peak {peak:.2f} {path.stat().st_size >> 10} KB", flush=True)


def low(x, f, q=0.8, order=2):
    return signal.sosfilt(signal.butter(order, min(f, SR * 0.45), "low", fs=SR, output="sos"), x)


def high(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, "high", fs=SR, output="sos"), x)


def middle(x, a, b):
    return signal.sosfilt(signal.butter(2, [a, b], "band", fs=SR, output="sos"), x)


def env(n, a, d, s=0.0, r=0.01):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * (s + (1 - s) * np.exp(-np.maximum(0, t - a) / d))
    k = min(n, int(r * SR))
    e[-k:] *= np.linspace(1, 0, k)
    return e


def kick(n=int(0.42 * SR), top=165, floor=47):
    t = np.arange(n) / SR
    f = floor + (top - floor) * np.exp(-t * 34)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.13)
    return np.tanh(1.9 * body) + 0.35 * high(rng.standard_normal(n), 2600) * np.exp(-t * 340)


def snare(n=int(0.5 * SR)):
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * (186 + 70 * np.exp(-t * 50)) * t) * np.exp(-t * 17)
    noise = middle(rng.standard_normal(n), 900, 9500) * np.exp(-t * 13)
    return np.tanh(1.5 * (0.7 * tone + 1.5 * noise))


def hat(n, decay):
    t = np.arange(n) / SR
    return high(rng.standard_normal(n), 7600, 4) * np.exp(-t * decay)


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


STEMS = "drums bass synth keyboard strings brass percussion fx woodwinds guitar vocals backing-vocals".split()


def hymn(src):
    """The stems of "Stay On Air" from bar 9 to bar 58, on the grid."""
    raw = {p: load(src / f"A-{p}.wav") for p in STEMS}
    x = straighten(raw, beats(raw["drums"].mean(0), 121), 121, 9 * 4, 59 * 4, 24)
    full = sum(x.values())
    return x, 10 ** ((-14 - loudness(full)) / 20), 4 * 60 / 121 * SR


def tame(x):
    """Rounds off the few peaks above the ceiling."""
    return np.where(np.abs(x) < 0.7, x, np.sign(x) * (0.7 + 0.28 * np.tanh((np.abs(x) - 0.7) / 0.28)))


def anthem(src):
    """Groove, verse, chorus and guitar break. The loop is bar 18 to 58."""
    x, gain, bar = hymn(src)
    mix = {
        "band": sum(x[p] for p in STEMS[:9]),
        "guitar": x["guitar"],
        "voice": (x["vocals"] + x["backing-vocals"]).mean(0, keepdims=True),
    }
    a, b = round(9 * bar), round(49 * bar)
    # The breath before the second verse must not lead into the first one.
    quiet = round(b - bar / 4)
    mix["voice"][:, quiet:b] *= np.linspace(1, 0, b - quiet)
    for name, tail in (("band", 0.03), ("guitar", 0.3), ("voice", 0.01)):
        save(f"anthem-{name}", tame(seam(mix[name], a, b, tail) * gain), {"band": "160k", "guitar": "128k", "voice": "96k"}[name])


def drums(src):
    """The stolen track itself, alone: eight bars from the end of the verse."""
    x, gain, bar = hymn(src)
    solo = x["drums"] + x["percussion"]
    save("drums-beat", tame(seam(solo[:, round(15 * bar) :], round(bar), round(9 * bar), 0.2) * gain * 1.5), "160k")


def base(src):
    """"Block 89" from bar 14 to 37, and a drum kit that plays along."""
    bpm, bars = 84.5, 23
    song = load(src / "song-block-89.wav")
    x = straighten({"song": song}, beats(song.mean(0), bpm), bpm, 3 + 13 * 4, 3 + (15 + bars) * 4, 24)["song"]
    beat = 60 / bpm * SR
    a, b = round(4 * beat), round((1 + bars) * 4 * beat)
    save("base-night", tame(seam(x, a, b, 0.3) * 10 ** ((-17 - loudness(x)) / 20)), "128k")
    # The tails of the last bar run over into the first one.
    dry, wet = np.zeros((2, b - a)), np.zeros((2, b - a))

    def put(tape, at, hit, gain, pan=0.0):
        i = (round(at * beat) + np.arange(len(hit))) % (b - a)
        for side, p in ((0, 1 - pan), (1, 1 + pan)):
            np.add.at(tape[side], i, hit * gain * np.sqrt(p))

    for bar in range(bars):
        for at in (0, 2, 2.5) if bar % 2 else (0, 2):
            put(dry, bar * 4 + at, kick(top=120), 0.8)
        for at in (1, 3):
            put(wet, bar * 4 + at, snare(), 0.42)
        for q in range(8):
            put(dry, bar * 4 + q / 2 + (0.05 if q % 2 else 0), hat(int(0.1 * SR), 60), 0.19 if q % 2 == 0 else 0.13, 0.3)
    kit = room(dry, 0.4, 0.12) + room(wet, 0.4, 0.6, 6000, gate=0.16)
    kit = np.concatenate([kit[:, -a:], kit, kit[:, : round(SEAM * SR)]], axis=1)
    save("base-beat", tame(kit * 10 ** ((-18 - loudness(kit)) / 20)), "128k")


def chase(src):
    """"Chains in the Rain" from bar 5 to bar 98. It ends in a break without a
    kick and starts with the four quiet bars before the drums, so the end leads
    into the beginning."""
    first, bar = 0.4427, 4 * 60 / 135.11
    x = load(src / "song-chains-in-the-rain.wav")[:, round((first + 4 * bar) * SR) : round((first + 98 * bar) * SR)]
    save("chase", tame(trim(x) * 10 ** ((-16 - loudness(x)) / 20)), "160k")


# Bars of "Pillar Lights" without a kick: from, to, how far the drums open up.
# The last beat before a drop stays free, the song has its own pickup there.
GAPS = [(0, 7.75, 1), (19, 22, 0), (28, 37.75, 1), (45, 45.75, 0), (53, 53.25, 0), (54, 63.75, 1), (71, 71.75, 0)]


def under(src):
    """"Pillar Lights", bars 1 to 76, at the exact tempo of the level.

    Every obstacle under the bridge stands on a beat, but the song goes without
    drums for up to ten bars. Its own drums come back there, muffled at first
    and clearer with every bar until the song brings the full kit."""
    bpm, level = 106.00056, 106.22
    first, beat = round(0.0022 * SR), 60 / bpm * SR
    x, kit = load(src / "song-pillar-lights.wav"), load(src / "P-drums.wav")
    early = round(0.008 * SR)
    edge = np.linspace(0, 1, round(0.004 * SR))
    for a, b, rise in GAPS:
        for k in range(round((b - a) * 4)):
            at = a * 4 + k
            open_ = rise * k / ((b - a) * 4)
            # Bars 9 to 12 are the plain groove, beat for beat.
            i, o = (first + round(n * beat) - early for n in (32 + at % 16, at))
            hit = kit[:, i - SR // 10 : i + round(beat)]
            hit = np.stack([low(c, 260 * 34**open_, order=4) for c in hit])[:, SR // 10 :] * (0.62 + 0.24 * open_)
            hit[:, : len(edge)] *= edge
            hit[:, -len(edge) :] *= edge[::-1]
            hit = hit[:, max(0, -o) :]
            x[:, max(0, o) : max(0, o) + hit.shape[1]] += hit
    n = round(76 * 4 * 60 / level * SR)
    pos = first + np.arange(n) * level / bpm
    x = np.stack([ndimage.map_coordinates(c, [pos], order=5, mode="nearest").astype(np.float32) for c in x])
    save("under", tame(trim(x) * 10 ** ((-16 - loudness(x)) / 20)), "160k")
    # Pickups before a drop. The level has nothing on these beats.
    pulse(OUT / "under.mp3", level, 292, [31, 151, 183, 255, 287])


def pulse(path, bpm, count, free):
    """Fails unless a kick sits on every beat of the file but the `free` ones."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32)
    beat, near = 60 / bpm * SR, round(0.07 * SR)
    # The first kick has nothing before it to rise from.
    at = [round(k * beat) for k in range(1, count)]

    def hits(lo, hi, smooth):
        band = signal.sosfiltfilt(signal.butter(3, [lo, hi], "band", fs=SR, output="sos"), x)
        size = np.sqrt(np.maximum(0, signal.sosfiltfilt(signal.butter(2, smooth, "low", fs=SR, output="sos"), band**2)))
        rise = np.diff(size, prepend=0)
        late = np.array([rise[a - near : a + near].argmax() - near for a in at]) / SR * 1000
        power = np.array([size[a : a + 2 * near].max() for a in at])
        return np.abs(late - np.median(late)), power / np.median(power)

    # The thump tells whether there is a kick, its click tells when.
    thump, power = hits(35, 140, 60)
    click, _ = hits(2000, 9000, 120)
    late = np.minimum(thump, click)
    silent = [k + 1 for k in range(count - 1) if power[k] < 0.25]
    off = [k + 1 for k in range(count - 1) if power[k] >= 0.25 and late[k] > 25]
    print(f"  {count} beats, 90 % of the kicks within {np.percentile(late, 90):.0f} ms, late: {off}, no kick: {silent}")
    assert not off and silent == free, "the level would lose its beat"


def trim(x):
    """No click where a streamed song starts over."""
    x, edge = x.copy(), np.linspace(0, 1, round(0.004 * SR))
    x[:, : len(edge)] *= edge
    x[:, -len(edge) :] *= edge[::-1]
    return x


def kai(src):
    """"Kai's Highway" from its first beat to the downbeat before the ending."""
    first, bar = 0.1054, 4 * 60 / 140.995
    x = load(src / "song-kais-highway.wav")[:, round(first * SR) : round((first + 110 * bar) * SR)]
    save("kai", trim(x), "160k")


def brawl(src):
    """"Quiet Hour Brawl" without its bass, and the bass alone.

    In the fight the bass sounds only on the beats that the player hits, so both
    files must fit together to the sample. The song keeps time by itself."""
    first, beat = 0.0034, 60 / 109
    song, bass = load(src / "song-quiet-hour-brawl.wav"), load(src / "Q-bass.wav")
    cut = slice(round(first * SR), round((first + 304 * beat) * SR))
    gain = 10 ** ((-16 - loudness(song[:, cut])) / 20)
    save("brawl", trim((song - bass)[:, cut] * gain), "160k")
    save("brawl-bass", trim(bass[:, cut].mean(0, keepdims=True) * gain), "96k")


if __name__ == "__main__":
    folder = Path(sys.argv[1])
    for make in [f for f in (anthem, drums, base, chase, under, kai, brawl) if not sys.argv[2:] or f.__name__ in sys.argv[2:]]:
        print(make.__name__)
        make(folder)
