#!/usr/bin/env python3
"""Lets Codex listen to Russian lines and compares the stresses it hears.

  python3 scripts/voice-listen.py public/on-air/voices/ru [--only l1-04 go-01] [--also DIR]
  python3 scripts/voice-listen.py tmp/voices/on-air/takes/ru --only l1-04 --times 2

GPT-6.3 in Codex takes sound as input. It gets the recordings under numbers and
the bare text, never the correct stress, and is told that some are wrong on
purpose. What it hears is compared with scripts/on-air-stress.txt. `--also` mixes
in recordings that are known to be wrong (same file names): if those are not
reported, the silence about the others means little.

Costs a few minutes of the Codex allowance and no money. The voices leave this
computer, so only for recordings made for a game, never for a child's voice.
"""
import argparse, json, pathlib, random, re, shutil, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

ROOT = pathlib.Path(__file__).resolve().parent.parent
ACUTE = '\u0301'
ORDER = """In the current directory are Russian voice recordings, NN.wav, and lines.json with the text of each one.
Listen to every recording (audio block in code mode). Only listen: no measuring with code, no other files.
Some recordings were spoiled on purpose: a word has the stress on a WRONG syllable, or two words run together, or a
word is mispronounced. Your ears count here, not your knowledge of Russian.

Write heard.json: {"NN": {"text": "the line with U+0301 after the vowel that is stressed AS SPOKEN, in every word of
two or more syllables", "odd": "what a Russian listener would stumble over, in English, or empty"}}. Words with ё need
no mark. Reply with one line."""


def words(text):
    return re.findall(r'[а-яё' + ACUTE + r']+(?:-[а-яё' + ACUTE + r']+)*', text.lower())


def bare(w):
    return w.replace(ACUTE, '')


def run(part):
    room = pathlib.Path(tempfile.mkdtemp(prefix='listen.'))
    try:
        for number, (_, file, text) in part.items():
            subprocess.run(['ffmpeg', '-v', 'error', '-i', str(file), '-ac', '1', '-ar', '24000', str(room / f'{number}.wav')], check=True)
        (room / 'lines.json').write_text(json.dumps({n: bare(t) for n, (_, _, t) in part.items()}, ensure_ascii=False, indent=1))
        with open(room / 'log.txt', 'w') as log:
            subprocess.run(['codex', 'exec', '-s', 'workspace-write', '--skip-git-repo-check', '--ephemeral', '--color', 'never',
                            '-c', 'model_reasoning_effort="low"', '-c', 'features.fast_mode=false', '-c', 'notify=[]', '-'],
                           cwd=room, input=ORDER, stdout=log, stderr=subprocess.STDOUT, text=True, timeout=600)
        return json.loads((room / 'heard.json').read_text())
    except (OSError, ValueError, subprocess.SubprocessError) as e:
        print(f'one run failed: {type(e).__name__}', file=sys.stderr)
        return {}
    finally:
        shutil.rmtree(room, ignore_errors=True)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('folder', type=pathlib.Path)
    p.add_argument('--only', nargs='*')
    p.add_argument('--also', type=pathlib.Path)
    p.add_argument('--times', type=int, default=1, help='listen several times, for a doubtful line')
    p.add_argument('--per-run', type=int, default=12)
    a = p.parse_args()
    right = {}
    for line in (ROOT / 'scripts/on-air-stress.txt').read_text().splitlines():
        if line and not line.startswith('#'):
            name, text = line.split(' ', 1)
            right[name] = text
    jobs = []
    for f in sorted([*a.folder.glob('*.mp3'), *a.folder.glob('*.wav')]):
        # Either the line itself or one of its takes, l1-04.11.wav.
        line = f.stem if f.stem in right else re.split(r'[._]', f.stem)[0]
        if line in right and (not a.only or line in a.only):
            jobs += [(f.stem, f, right[line])] * a.times
    if a.also:
        jobs += [(f'{f.stem} (known wrong)', f, right[f.stem]) for f in sorted(a.also.glob('*.mp3'))]
    random.Random(7).shuffle(jobs)
    book = {f'{i:03}': j for i, j in enumerate(jobs)}
    keys = list(book)
    parts = [{k: book[k] for k in keys[i:i + a.per_run]} for i in range(0, len(keys), a.per_run)]
    heard = {}
    with ThreadPoolExecutor(4) as pool:
        for got in pool.map(run, parts):
            heard.update(got)
    count = same = 0
    for k, (name, _, text) in sorted(book.items(), key=lambda x: x[1][0]):
        said = heard.get(k)
        if not said:
            print(f'{name}: no answer')
            continue
        want, got = words(text), words(said['text'])
        wrong = []
        if [bare(w) for w in want] == [bare(w) for w in got]:
            for w, g in zip(want, got):
                if ACUTE in w and ACUTE in g:
                    count += 1
                    same += w == g
                    if w != g:
                        wrong.append(f'«{g}» instead of «{w}»')
        else:
            wrong.append('other words: ' + said['text'])
        if wrong or said.get('odd'):
            print(f'{name}: {", ".join(wrong)}{" | " if wrong and said.get("odd") else ""}{said.get("odd", "")}')
    print(f'{same} of {count} words are stressed as written, {len(heard)} of {len(book)} lines heard')


if __name__ == '__main__':
    main()
