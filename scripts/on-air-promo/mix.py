# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "scipy"]
# ///
# The sound of the ON AIR trailer, and the assembly. Reads tmp/on-air-promo/edit.json
# and the filmed shots (picture without sound, and the game's effects as WAV), lays the
# songs of the game and the voices over them and writes dead-air-promo.mp4.
import json
import subprocess
from pathlib import Path

import numpy as np
from scipy import ndimage, signal

HZ = 48000
root = Path('tmp/on-air-promo')
edit = json.loads((root / 'edit.json').read_text())
fps = edit['fps']
size = round(edit['length'] * HZ) + 1
parts = {p['id']: p for p in edit['parts']}
rng = np.random.default_rng(899)


def load(path, start=0.0, seconds=None):
    cut = ['-ss', str(start)] + (['-t', str(seconds)] if seconds else [])
    raw = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', str(path), *cut, '-f', 'f32le', '-ac', '2', '-ar', str(HZ), '-'],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def db(x):
    return 10 ** (x / 20)


def biquad(kind, f, q=0.707, gain=0.0):
    """The filters of Web Audio, so that the radio sounds like the radio of the game."""
    a, w = 10 ** (gain / 40), 2 * np.pi * f / HZ
    c, s = np.cos(w), np.sin(w) / (2 * q)
    b, d = {
        'high': ([(1 + c) / 2, -(1 + c), (1 + c) / 2], [1 + s, -2 * c, 1 - s]),
        'low': ([(1 - c) / 2, 1 - c, (1 - c) / 2], [1 + s, -2 * c, 1 - s]),
        'peak': ([1 + s * a, -2 * c, 1 - s * a], [1 + s / a, -2 * c, 1 - s / a]),
        'band': ([s, 0, -s], [1 + s, -2 * c, 1 - s]),
    }[kind]
    return np.array(b) / d[0], np.array(d) / d[0]


def run(x, *chain):
    for b, a in chain:
        x = signal.lfilter(b, a, x, axis=0)
    return x


# K weighting of ITU-R BS.1770 at 48 kHz.
K = (([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585]),
     ([1, -2, 1], [1, -1.99004745483398, 0.99007225036621]))


def loudness(x):
    e = ndimage.uniform_filter1d(run(x, *K) ** 2, round(0.4 * HZ), axis=0)[:: HZ // 10].sum(1)
    e = e[e > 10 ** -7]
    e = e[e > e.mean() / 10] if len(e) else np.array([1e-9])
    return -0.691 + 10 * np.log10(e.mean())


def lay(track, x, t):
    i = round(t * HZ)
    x = x[: max(0, len(track) - i)]
    track[i : i + len(x)] += x


def soft(x, a=0.004, b=0.004):
    n, m = round(a * HZ), round(b * HZ)
    x = x.copy()
    x[:n] *= np.linspace(0, 1, n)[:, None]
    x[-m:] *= np.linspace(1, 0, m)[:, None]
    return x


def hall(x, seconds, low=5200):
    """The room behind a sound that was cut off."""
    n = round(seconds * HZ)
    room = rng.standard_normal((n, 2)) * np.exp(-np.arange(n) / n * 6.2)[:, None]
    room = run(room, biquad('low', low), biquad('high', 180))
    room /= np.sqrt((room**2).sum(0))
    return np.stack([signal.fftconvolve(x[:, c], room[:, c]) for c in (0, 1)], 1)


def stop(x, seconds):
    """A tape that runs down."""
    n = round(seconds * HZ)
    u = np.arange(n) / n
    place = n * (u - u**2 / 2)
    y = np.stack([np.interp(place, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
    return y * (1 - u[:, None]) ** 0.4


music, voices, effects, air = (np.zeros((size, 2)) for _ in range(4))

# --- the songs -----------------------------------------------------------------
songs = {
    'anthem': ['anthem-band', 'anthem-guitar', 'anthem-voice'],
    'drums': ['drums-beat'],
    'chase': ['chase'],
    'under': ['under'],
}
# How loud each part of the trailer is, measured where its song is at full strength.
level = {'last-night': -16, 'three-years': -18.5, 'highway': -15.5, 'bridge': -15.5, 'chorus': -14.8}
full = {'highway': 0.36}
order = list(parts.values())
for i, p in enumerate(order):
    if 'song' not in p:
        continue
    unit = 60 / p['bpm']
    x = sum(load(f'public/on-air/music/{f}.mp3', p['beat'] * unit, p['seconds'] + 1.2) for f in songs[p['song']])
    n = round(p['seconds'] * HZ)
    x *= db(level[p['id']] - loudness(x[round(full.get(p['id'], 0) * n) : n]))
    lay(music, soft(x[:n], 0.002 if i else 0.02, 0.006), p['from'])
    end = p['from'] + p['seconds']
    if order[i + 1].get('song'):
        # Another tempo starts here. The old song rings on in its room.
        lay(music, hall(soft(x[n - HZ // 3 : n]), 1.1) * 0.3, end - 1 / 3)
    else:
        lay(music, stop(x[n:], 0.62), end)
        lay(music, hall(soft(x[n - HZ // 4 : n]), 1.6, 2400) * 0.22, end - 0.25)

# --- the Signal: a perfectly smooth chord and somebody else's calm breath --------
def whisper(start, end, amount, rise):
    n = round((end - start) * HZ)
    t = np.arange(n) / HZ
    chord = sum(np.sin(2 * np.pi * (f + i * 0.4) * t + i) for i, f in enumerate([196, 246.94, 293.66, 392.2])) * 0.1
    side = sum(np.sin(2 * np.pi * (f - i * 0.3) * t + i) for i, f in enumerate([196, 246.94, 293.66, 392.2])) * 0.1
    hiss = run(rng.standard_normal((n, 2)), biquad('band', 2400, 0.8)) * 0.16 * (0.5 - 0.5 * np.cos(2 * np.pi * 0.36 * t))[:, None]
    x = np.stack([chord, side], 1) + hiss
    lay(air, soft(x * (np.clip(t / rise, 0, 1) ** 1.5)[:, None], 0.01, 0.01) * amount, start)


cut, night = parts['cut'], parts['good-night']
whisper(cut['from'] + 0.7, cut['from'] + cut['seconds'], 0.3, 3.4)
whisper(night['from'] + 0.25, edit['length'], 0.26, 1.2)

# --- what the game itself played, and the voices ---------------------------------
talk = []
for shot in edit['shots']:
    t = shot['start'] / fps
    heard = load(root / 'shots' / f"{shot['id']}.wav")[: round((shot['frames'] / fps + 0.6) * HZ)]
    rest = max(1, len(heard) - round(shot['frames'] / fps * HZ))
    lay(effects, soft(heard, 0.004, rest / HZ), t)
    for line in shot.get('lines', []):
        name = line.get('say') or line['voice']
        a, b = line.get('cut', [0, 60])
        x = load(f'public/on-air/voices/ru/{name}.mp3', a, b - a)
        if line.get('radio'):
            x = run(x, biquad('high', 380), biquad('peak', 1900, 0.8, 5), biquad('low', 4300))
        x *= db(-14.5 - loudness(x))
        if 'signal' in (line.get('who'), name):
            x = np.concatenate([x, np.zeros((HZ, 2))])
            x = x + hall(x, 1.4)[: len(x)] * 0.16
        begin = t + (line['at'] + 1) / fps
        lay(voices, soft(x, 0.003, 0.02), begin)
        talk.append((begin, begin + len(x) / HZ, name))
x = load('public/on-air/voices/ru/pro-11.mp3')
x = np.concatenate([x * db(-15.5 - loudness(x)), np.zeros((HZ, 2))])
begin = night['from'] + 0.42
lay(voices, x + hall(x, 1.6)[: len(x)] * 0.2, begin)
talk.append((begin, begin + len(x) / HZ - 1, 'pro-11'))
for (a, b, n), (c, _, m) in zip(talk, talk[1:]):
    if c < b - 0.02 and m not in ('l1-02',):
        print(f'{n} talks into {m}: {b - c:.2f} s')

# --- the mix -----------------------------------------------------------------------
speech = ndimage.maximum_filter1d(np.abs(voices).max(1), round(0.36 * HZ)) > 0.02
under = ndimage.gaussian_filter1d(speech.astype(float), 0.05 * HZ)[:, None]
effects *= db(-18.5 - loudness(effects))
stems = {'music': music * db(-7.5 * under), 'effects': effects * db(-5 * under), 'voices': voices, 'air': air * db(-2 * under)}
out = run(sum(stems.values()), biquad('high', 28))
held = 0
for _ in range(3):
    out *= db(-14.5 - loudness(out))
    over = np.abs(signal.resample_poly(out, 4, 1, axis=0)).max(1)
    over = np.pad(over, (0, -len(over) % 4)).reshape(-1, 4).max(1)[: len(out)]
    ceiling = db(-1.2)
    need = np.minimum(1, ceiling / np.maximum(over, 1e-9))
    # Looks 5 ms ahead and lets go slowly.
    need = ndimage.minimum_filter1d(need, round(0.010 * HZ))
    ease = signal.lfilter([1 - np.exp(-1 / (0.09 * HZ))], [1, -np.exp(-1 / (0.09 * HZ))], need - 1) + 1
    need = ndimage.uniform_filter1d(np.minimum(need, ease), round(0.005 * HZ))
    out *= need[:, None]
    held = min(held, 20 * np.log10(need.min()))
print(f'{loudness(out):.1f} LUFS, peak {20 * np.log10(np.abs(out).max()):.1f} dB, limiter at most {held:.1f} dB')
for name, x in stems.items():
    print(f'  {name:8}', ' '.join(f"{p['id']} {loudness(x[round(p['from'] * HZ) : round((p['from'] + p['seconds']) * HZ)]):.0f}" for p in order))


def save(name, x):
    raw = (np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(HZ), '-ac', '2', '-i', '-', str(root / name)], input=raw, check=True)


save('mix.wav', out)
save('voices.wav', voices)

# --- the picture: the shots one after the other, as they were filmed ----------------
listing = root / 'shots.txt'
listing.write_text(''.join(f"file 'shots/{s['id']}.mp4'\n" for s in edit['shots']))
final = root / 'dead-air-promo.mp4'
subprocess.run(
    ['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(listing), '-i', str(root / 'mix.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart',
     '-metadata', 'title=DEAD AIR', str(final)],
    check=True,
)
print(final, f'{final.stat().st_size / 1e6:.0f} MB')
