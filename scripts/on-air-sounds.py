# /// script
# requires-python = ">=3.12,<3.13"
# dependencies = ["numpy==2.3.5", "scipy==1.16.3"]
# ///
"""Turn the recordings of the Sound plugin into the effects of ON AIR.

    uv run scripts/on-air-sounds.py [--look] [name ...]

Reads tmp/sounds/on-air/<name>-<take>.wav, made by scripts/draw-sounds.py from
scripts/on-air-sounds.json, and writes public/on-air/sounds/<name>-<n>.mp3 and
src/on-air/foley.json. `use` in the orders says which takes are good enough.

A blow starts with its first sample and ends when nothing is left to hear.
A loop is the calmest `loop` seconds of a take. Its end is faded into its
beginning where the two waves agree best, and 0.1 s of itself is added before
and after, so the silence MP3 adds never plays. An engine is first bent to one
pitch and then put together from small pieces, see `grind`.
--look prints the takes and changes nothing.
"""
import hashlib, json, pathlib, subprocess, sys, tempfile
import numpy as np
from scipy.io import wavfile
from scipy.signal import correlate, resample_poly

HERE = pathlib.Path(__file__).resolve().parent.parent
RAW, OUT = HERE / 'tmp/sounds/on-air', HERE / 'public/on-air/sounds'
RATE = 48000
PAD = 0.1
orders = json.loads((HERE / 'scripts/on-air-sounds.json').read_text())


def read(path):
    rate, x = wavfile.read(path)
    assert rate == RATE, path
    x = x.astype(np.float64) / 32768
    return x if x.ndim == 2 else x[:, None]


def loud(x):
    """Loudest 50 ms in dB, close enough to line files up against each other."""
    n = RATE // 20
    m = (x**2).mean(axis=1)
    m = np.pad(m, (0, max(0, n - len(m))))
    return 10 * np.log10(np.convolve(m, np.ones(n) / n, 'valid').max() + 1e-12)


def level(x, ms=10):
    n = RATE * ms // 1000
    m = np.abs(x).max(axis=1)
    m = np.pad(m, (0, -len(m) % n)).reshape(-1, n).max(axis=1)
    return 20 * np.log10(m + 1e-9), n


def blow(x, mono=True, keep=None):
    if mono:
        x = x.mean(axis=1, keepdims=True)
    db, n = level(x)
    top = db.max()
    first = int(np.argmax(db > top - 26)) * n
    # Step back to where the wave really begins, at most 12 ms.
    x = x[max(0, first - RATE * 12 // 1000):]
    db, n = level(x)
    last = (len(db) - int(np.argmax(db[::-1] > top - 44))) * n
    x = x[: min(len(x), last + n * 3, int(keep * RATE) if keep else len(x))].copy()
    rise, fall = RATE // 1000, min(len(x) // 3, int(RATE * (0.12 if keep else 0.05)))
    x[:rise] *= np.linspace(0, 1, rise)[:, None]
    x[-fall:] *= np.linspace(1, 0, fall)[:, None] ** 2
    return x * 0.84 / np.abs(x).max()


def steps(x, most=6):
    """Cuts a walk into single steps, the clearest first."""
    x = x.mean(axis=1, keepdims=True)
    db, n = level(x, 20)
    at, found = 0, []
    while at < len(db):
        if db[at] > db.max() - 14:
            found.append(at * n)
            at += 18
        else:
            at += 1
    parts = [x[max(0, f - n): f + int(0.34 * RATE)] for f in found]
    return [blow(p) for p in parts if len(p) > 0.2 * RATE][:most]


def calmest(x, seconds):
    """The stretch of a recording that changes least in loudness and in colour."""
    n = RATE // 4
    m = x.mean(axis=1)
    parts = m[: len(m) // n * n].reshape(-1, n) * np.hanning(n)
    tone = np.abs(np.fft.rfft(parts, axis=1)) ** 2
    f = np.fft.rfftfreq(n, 1 / RATE)
    edges = np.geomspace(40, 12000, 17)
    bands = np.stack([10 * np.log10(tone[:, (f >= a) & (f < b)].sum(axis=1) + 1e-9) for a, b in zip(edges, edges[1:])], 1)
    wide = int(seconds * 4)
    # Clicks count too, so the worst quarter of a second is added to the spread.
    score = [bands[i: i + wide].std(axis=0).mean() + 0.3 * np.abs(bands[i: i + wide] - np.median(bands[i: i + wide], axis=0)).mean(axis=1).max()
             for i in range(len(bands) - wide + 1)]
    best = int(np.argmin(score))
    return x[best * n: best * n + int(seconds * RATE)], score[best], best / 4


def even(x):
    """Bends an engine that drifts to one pitch, so that a loop has no jump in it."""
    m = x.mean(axis=1)
    y = resample_poly(m, 1, 12)
    step, wide = 200, 800  # 50 ms and 200 ms at 4 kHz
    home, _ = pitch(x)
    lags = np.arange(int(4000 / home * 0.72), int(4000 / home * 1.38) + 1)
    rows = []
    for at in range(0, len(y) - wide - lags[-1], step):
        a = y[at: at + wide]
        b = np.stack([y[at + k: at + k + wide] for k in lags])
        rows.append((b @ a) / (np.linalg.norm(b, axis=1) * np.linalg.norm(a) + 1e-9))
    rows = np.array(rows)
    # The best path through the lags: a real engine never leaps.
    cost, back = rows[0].copy(), []
    for r in rows[1:]:
        near = np.stack([np.concatenate([np.full(max(0, -d), -9), cost[max(0, d): len(cost) + min(0, d)], np.full(max(0, d), -9)]) - 0.02 * abs(d) for d in range(-4, 5)])
        back.append(near.argmax(axis=0) - 4)
        cost = near.max(axis=0) + r
    path = [int(cost.argmax())]
    for b in reversed(back):
        path.append(path[-1] + int(b[path[-1]]))
    hz = 4000 / lags[np.array(path[::-1])]
    hz = np.convolve(np.pad(hz, 3, 'edge'), np.hanning(9)[1:-1] / np.hanning(9).sum(), 'valid')
    t = np.arange(len(m)) / RATE
    speed = np.interp(t, (np.arange(len(hz)) * step + wide / 2) / 4000, hz) / np.median(hz)
    tape = np.concatenate([[0], np.cumsum(speed)[:-1]]) / RATE
    even_t = np.arange(0, tape[-1], 1 / RATE)
    at = np.interp(even_t, tape, t) * RATE
    return np.stack([np.interp(at, np.arange(len(c)), c) for c in x.T], 1), float(hz.min()), float(hz.max())


def grind(x, seconds, seed=1):
    """A long engine out of a short one. Pieces of 0.4 seconds are taken from
    random places and laid over each other where their waves agree, so nothing
    comes back in a rhythm that the ear can follow."""
    rng = np.random.default_rng(seed)
    m = x.mean(axis=1)
    size, half = int(0.4 * RATE), int(0.2 * RATE)
    search = int(RATE / pitch(x)[0] * 1.5)
    fade = np.linspace(0, 1, half)
    level = np.sqrt((m**2).mean())
    lo, hi = half, len(m) - size - search - half
    out = m[lo: lo + size].copy()
    at = lo
    while len(out) < seconds * RATE:
        tail = out[-half:]
        far = [p for p in rng.integers(lo, hi, 12) if abs(p - at) > size]
        best = None
        for p in far[:5]:
            field = m[p: p + half + search]
            like = np.correlate(field, tail, 'valid')
            power = np.sqrt(np.convolve(field**2, np.ones(half), 'valid') * (tail**2).sum()) + 1e-9
            k = int((like / power).argmax())
            if best is None or like[k] / power[k] > best[0]:
                best = like[k] / power[k], p + k
        at = best[1]
        piece = m[at: at + size]
        piece = piece * level / np.sqrt((piece**2).mean())
        out[-half:] = tail * (1 - fade) + piece[:half] * fade
        out = np.concatenate([out, piece[half:]])
    return out[:, None]


def loop(x, mono, blend, seconds):
    if mono:
        x = x.mean(axis=1, keepdims=True)
    x, *_ = calmest(x, seconds)
    b = int(blend * RATE)
    # Slide the seam until the end of the loop is in step with its start.
    head = x[:b].mean(axis=1)
    reach = int(min(0.6, blend) * RATE)
    tail = x[-b - reach:].mean(axis=1)
    fit = correlate(tail, head, 'valid')
    power = np.sqrt(np.convolve(tail**2, np.ones(b), 'valid') * (head**2).sum()) + 1e-9
    best = int(np.argmax(fit / power))
    end = len(x) - b - reach + best
    like = float((fit / power)[best])
    t = np.linspace(0, 1, b)[:, None]
    # Waves in step are mixed evenly, strangers keep their power.
    k = max(0.0, like)
    norm = np.sqrt(t**2 + (1 - t) ** 2 + 2 * k * t * (1 - t))
    body = x[:end].copy()
    body[:b] = (x[:b] * t + x[end: end + b] * (1 - t)) / norm
    return body * 0.6 / np.abs(body).max(), like


def save(x, name, rate='96k'):
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        wavfile.write(f.name, RATE, (np.clip(x, -1, 1) * 32767).astype(np.int16))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f.name, '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', rate, str(OUT / f'{name}.mp3')], check=True)


def pitch(x):
    """The firing rate of an engine in Hz, from how the wave repeats."""
    y = resample_poly(x.mean(axis=1), 1, 12)
    y = y[: 4000 * 6] - y.mean()
    a = correlate(y, y, 'full', 'fft')[len(y) - 1:]
    lo, hi = 4000 // 260, 4000 // 18
    return 4000 / (lo + int(np.argmax(a[lo:hi]))), float(a[lo:hi].max() / a[0])


def main():
    look = '--look' in sys.argv
    names = [a for a in sys.argv[1:] if not a.startswith('--')] or list(orders)
    book = HERE / 'src/on-air/foley.json'
    table = json.loads(book.read_text()) if book.exists() else {}
    heard = json.loads((RAW / 'heard.json').read_text()) if (RAW / 'heard.json').exists() else {}
    OUT.mkdir(parents=True, exist_ok=True)
    for name in names:
        o = orders[name]
        raw = o.get('from', name)
        takes = sorted((p for p in RAW.glob(f'{raw}-*.wav') if p.stem[len(raw) + 1:].isdigit()), key=lambda p: int(p.stem[len(raw) + 1:]))
        if look:
            for p in takes:
                x = read(p)
                db, _ = level(x)
                note = heard.get(p.stem, {})
                extra = ''
                if o.get('loop'):
                    calm, score, at = calmest(x, o['loop'])
                    extra = f'  calm {score:.1f} at {at:.1f}s'
                    if name.startswith('engine'):
                        extra += '  %.0f Hz %.2f' % pitch(calm)
                print(f'{p.stem:14} {len(x) / RATE:5.1f}s  loud {loud(x):6.1f}  steady {np.std(db[20:-20]):4.1f} dB{extra}  {note.get("fits", "?")}/5 {note.get("heard", "")} | {note.get("flaws", "")}')
            continue
        use = [p for p in takes if int(p.stem.rsplit('-', 1)[1]) in o.get('use', [])]
        if not use:
            table.pop(name, None)
            continue
        for old in OUT.glob(f'{name}-*.mp3'):
            old.unlink()
        if o.get('loop'):
            stereo = name.startswith('amb-')
            x = read(use[0])
            if name.startswith('engine'):
                x, low, high = even(x)
                print(f'{name}: pitch was {low:.0f} to {high:.0f} Hz')
                x = grind(calmest(x, 5)[0], o['loop'] + 1)
            body, like = loop(x, not stereo, 1.5 if stereo else 0.4, o['loop'])
            body = np.concatenate([body[-int(PAD * RATE):], body, body[: int(PAD * RATE)]])
            save(body, f'{name}-1', '112k' if stereo else '96k')
            table[name] = {'files': 1, 'loop': round(len(body) / RATE - 2 * PAD, 4)}
            if name.startswith('engine'):
                table[name]['hz'] = round(pitch(body)[0], 1)
            print(f'{name}: loop {table[name]}, seam agrees {like:.2f}')
            continue
        parts = [s for p in use for s in steps(read(p))][:8] if name == 'steps' else [blow(read(p), not o.get('stereo'), o.get('keep')) for p in use]
        for i, x in enumerate(parts, 1):
            save(x, f'{name}-{i}')
        table[name] = {'files': len(parts)}
        print(f'{name}: ' + ', '.join(f'{len(x) / RATE:.2f}s {loud(x):.1f} dB' for x in parts))
    if not look:
        # A browser that kept an older file must not play it with the new loop length.
        for name, entry in table.items():
            files = b''.join((OUT / f'{name}-{i}.mp3').read_bytes() for i in range(1, entry['files'] + 1))
            entry['v'] = hashlib.sha256(files).hexdigest()[:6]
        book.write_text(json.dumps(dict(sorted(table.items())), indent=1) + '\n')
        print(f'{sum(f.stat().st_size for f in OUT.glob("*.mp3")) / 1e6:.2f} MB in {len(list(OUT.glob("*.mp3")))} files')


main()
