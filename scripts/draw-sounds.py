#!/usr/bin/env python3
"""Sounds from written orders, made by OpenAI's Sound plugin inside Codex.

  python3 scripts/draw-sounds.py <orders.json> <folder> [--only NAME ...] [--at-once 4]

orders.json: {"boost": {"seconds": 2, "takes": [1, 2], "text": "what one hears"}}
Every take becomes <folder>/<name>-<take>.wav (48 kHz, stereo). The take number
is also the seed, so new numbers are new attempts. A file that is already there is left alone, so an interrupted
queue can simply start again. What Codex heard goes to <folder>/heard.json.

Needs a paid ChatGPT plan and Codex 0.180 or later with the plugin "Sound"
(audiogen). When to use it and how to write an order: best-practices/codex-sounds.md
"""
import argparse, json, pathlib, shutil, subprocess, sys, tempfile, threading, time
from concurrent.futures import ThreadPoolExecutor

MAKE = """For every clip call generate_audio exactly once with its "arguments" unchanged. You may submit them all first
and then collect the results. A clip that is blocked or fails: do not try again and do not rephrase it, only note it."""
FIND = """These clips were generated earlier today and only their files are missing. Do NOT call generate_audio.
Find them with list_generations (compare the description and the seconds) and fetch each with get_audio_result.
Clips with the same description differ only in the number at the end of the name: the one submitted first has the
lowest number. Never save one clip under two names. A clip you cannot find: only note it."""
ORDER = """Use your Sound plugin (skill generate-audio). Never make sound with code or with another generator.
order.json in the current directory lists the clips.
%s

Save the original WAV of each clip as <name>.wav in the current directory. No .dat, no MP3, no edits. How to save here:
node_repl has no network, the shell has. So for each clip run in the shell
  mkfifo -m 600 p && python3 -I <skill>/scripts/save_track.py < p; unlink p
and while it waits write the JSON of the clip's audio/wav resource_link into that pipe from node_repl
(fs.writeFileSync). Never put a signed link into a command, a file or your answer. Then rename the saved file.

Then listen to every WAV and write heard.json: {"<name>": {"heard": "what it sounds like to somebody who does not
know the order, one sentence", "fits": 1 to 5, "flaws": "clicks, voices, music, cut tail, wrong source, or empty"}}.
If you cannot listen, write "could not listen". Judge strictly. Reply with one line."""


def used():
    """Percent of the Codex allowance that is gone, None if Codex does not tell."""
    job = subprocess.Popen(['codex', 'app-server'], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True, bufsize=1)
    guard = threading.Timer(25, job.kill)
    guard.start()
    try:
        ask = lambda o: (job.stdin.write(json.dumps(o) + '\n'), job.stdin.flush())
        ask({'id': 1, 'method': 'initialize', 'params': {'clientInfo': {'name': 'draw-sounds', 'version': '1'}}})
        for line in job.stdout:
            said = json.loads(line)
            if said.get('id') == 1:
                ask({'method': 'initialized'})
                ask({'id': 2, 'method': 'account/rateLimits/read'})
            if said.get('id') == 2:
                limits = said['result']['rateLimits']
                return max(limits[k]['usedPercent'] for k in ('primary', 'secondary') if limits.get(k))
    except (OSError, ValueError, KeyError):
        pass
    finally:
        guard.cancel()
        job.kill()
        job.wait()


def run(names, clips, out, limit, stop, find):
    share = used()
    if share is not None and share >= stop:
        print(f'      left out, {share}% of the Codex allowance is used: {" ".join(names)}', flush=True)
        return {}
    room = pathlib.Path(tempfile.mkdtemp(prefix='sounds.'))
    try:
        (room / 'order.json').write_text(json.dumps([{'name': n, 'arguments': clips[n]} for n in names], indent=1, ensure_ascii=False))
        began = time.time()
        with open(room / 'log.txt', 'w') as log:
            job = subprocess.Popen(
                ['codex', 'exec', '-s', 'workspace-write', '-c', 'sandbox_workspace_write.network_access=true',
                 '--skip-git-repo-check', '--ephemeral', '--color', 'never', '-c', 'model_reasoning_effort="low"',
                 '-c', 'features.fast_mode=false', '-c', 'notify=[]', '-'],
                cwd=room, stdin=subprocess.PIPE, stdout=log, stderr=subprocess.STDOUT, text=True)
            try:
                job.communicate(ORDER % (FIND if find else MAKE), timeout=limit)
            except subprocess.TimeoutExpired:
                job.kill()
                job.wait()
        try:
            heard = json.loads((room / 'heard.json').read_text())
        except (OSError, ValueError):
            heard = {}
        done = [n for n in names if (room / f'{n}.wav').is_file()]
        for n in done:
            shutil.move(room / f'{n}.wav', out / f'{n}.wav')
        lost = [n for n in names if n not in done]
        print(f'{time.time() - began:4.0f}s  {" ".join(done)}' + (f'  MISSING: {" ".join(lost)}' if lost else ''), flush=True)
        if lost:
            print('      ' + (room / 'log.txt').read_text()[-400:].replace('\n', '\n      '), flush=True)
        return {n: heard.get(n, {}) for n in names}
    finally:
        shutil.rmtree(room, ignore_errors=True)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument('orders', type=pathlib.Path)
    p.add_argument('folder', type=pathlib.Path)
    p.add_argument('--only', nargs='*')
    p.add_argument('--find', action='store_true', help='fetch clips that were generated before but not saved, makes nothing new')
    p.add_argument('--at-once', type=int, default=4, help='Codex runs side by side')
    p.add_argument('--per-run', type=int, default=4, help='clips in one Codex run')
    p.add_argument('--limit', type=int, default=900, help='seconds for one Codex run')
    p.add_argument('--stop', type=int, default=90, help='stop when so many percent of the Codex allowance are used, beyond it bought credits would pay')
    a = p.parse_args()
    a.folder.mkdir(parents=True, exist_ok=True)
    clips = {}
    for name, o in json.loads(a.orders.read_text()).items():
        if a.only and name not in a.only:
            continue
        for take in o.get('takes', [1]):
            if not (a.folder / f'{name}-{take}.wav').exists():
                clips[f'{name}-{take}'] = {'seconds': o['seconds'], 'caption': {'description': o['text']}, 'seed': take}
    if not clips:
        sys.exit('Everything is already there.')
    names = list(clips)
    groups = [names[i:i + a.per_run] for i in range(0, len(names), a.per_run)]
    print(f'{len(names)} clips, {sum(c["seconds"] for c in clips.values()):.0f} s, {len(groups)} Codex runs', flush=True)
    book = a.folder / 'heard.json'
    heard = json.loads(book.read_text()) if book.exists() else {}
    with ThreadPoolExecutor(a.at_once) as pool:
        for part in pool.map(lambda g: run(g, clips, a.folder, a.limit, a.stop, a.find), groups):
            heard.update(part)
            book.write_text(json.dumps(heard, indent=1, ensure_ascii=False, sort_keys=True) + '\n')


if __name__ == '__main__':
    main()
