// @ts-expect-error Node runtime APIs are provided by Vitest, not the browser type target.
import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import atlas from './atlas.json'
import { bendOf, clearSeats, padless, padMask, seat } from './controls'
import { legs } from './levels'
import { Ride, SOLO } from './ride'
import { A, B } from './road/types'
import { airs, entries, loudness } from './foley'
import { copyOf, fresh, keepScore, readSave, store } from './save'
import { beatTicks, BPM, finish, LEAD, marksOf, PART, reach, Side, speed, starts, type Cue } from './side'
import { flutter } from './side-bike'
import { recorded, songs } from './sound'
import { takes } from './voice-lines'
import { keepWhole } from './zoom'

const source = Object.entries(import.meta.glob<string>('./*.ts', { query: '?raw', import: 'default', eager: true }))
  .filter(([f]) => !f.endsWith('.test.ts') && f !== './voice-lines.ts')
  .map(([, text]) => text)
  .join('\n')
const files = new Set(Object.keys(import.meta.glob('/public/on-air/art/*.webp')).map((f) => f.split('/').pop()))

describe('save', () => {
  it('comes back the way it was written', () => {
    const save = { ...fresh(2), at: 'kai' as const, open: ['prologue' as const, 'kai' as const], tape: 'ram' as const, finished: false }
    expect(readSave(JSON.stringify(save))).toEqual(save)
  })
  it('survives damaged storage', () => {
    for (const bad of [null, '', '{', '[]', '7', '{"at":"moon"}']) expect(readSave(bad)).toBeUndefined()
    const odd = readSave('{"at":"under","open":"all","level":9,"tape":5,"answers":[1]}')
    expect(odd).toMatchObject({ at: 'under', open: ['prologue', 'under'], level: 1, tape: 'graze', answers: {}, side: { at: 0, best: [0, 0, 0, 0, 0] } })
    const stages = readSave('{"at":"under","side":{"at":77,"best":[50,"x",200,-3]}}')
    expect(stages?.side).toEqual({ at: 4, best: [50, 0, 100, 0, 0] })
  })
  it('keeps the best score of a stage, also from a replay', () => {
    const written: string[] = []
    vi.stubGlobal('localStorage', { setItem: (_: string, text: string) => written.push(text) })
    const save = { ...fresh(), at: 'evening' as const, side: { at: 3, best: [0, 80, 0, 0, 0] } }
    const copy = copyOf(save)
    // A replay starts at the first stage, whatever the story remembers.
    expect(copy.side.at).toBe(0)
    copy.side.at = 2
    keepScore(copy, 1, 70)
    expect(written).toHaveLength(0)
    keepScore(copy, 1, 95)
    expect(save.side).toEqual({ at: 3, best: [0, 95, 0, 0, 0] })
    expect(readSave(written.at(-1)!)).toEqual(readSave(JSON.stringify(save)))
    vi.unstubAllGlobals()
  })
  it('keeps a replayed scene out of the story', () => {
    const written: string[] = []
    vi.stubGlobal('localStorage', { setItem: (_: string, text: string) => written.push(text) })
    const save = { ...fresh(), at: 'kai' as const, tape: 'ram' as const }
    const copy = copyOf(save)
    copy.tape = 'graze'
    copy.open.push('evening')
    store(copy)
    expect(written).toEqual([])
    expect(save).toMatchObject({ tape: 'ram', open: ['prologue'] })
    store(save)
    expect(written).toHaveLength(1)
    vi.unstubAllGlobals()
  })
})

describe('script', () => {
  it('plays every recorded line somewhere', () => {
    expect(takes.filter((t) => !source.includes(`'${t.id}'`)).map((t) => t.id)).toEqual([])
  })
  it('only asks for drawings that exist', () => {
    const names = [...source.matchAll(/art: '([\w-]+)'|(?:Sprite|picture)\('([\w-]+)'\)/g)].map((m) => m[1] ?? m[2])
    expect(names.length).toBeGreaterThan(20)
    expect([...new Set(names)].filter((n) => !files.has(n + '.webp'))).toEqual([])
    expect(Object.keys(atlas).filter((n) => !files.has(n + '.webp'))).toEqual([])
  })
  it('gives every emotion its own mouths and eyelids', () => {
    type Patch = number[] | null
    const faces = Object.entries(atlas as unknown as Record<string, { fx?: { w: number; h: number; eyes: Patch[]; mouth: Patch[][] } }>).filter(([n]) =>
      n.startsWith('face-')
    )
    expect(faces).toHaveLength(7)
    for (const [name, { fx }] of faces) {
      expect(fx?.eyes, name).toHaveLength(6)
      expect(fx!.mouth.map((m) => m.length), name).toEqual([4, 4, 4, 4, 4, 4])
      expect(fx!.eyes.filter(Boolean).length, name).toBeGreaterThan(3)
      for (const p of [...fx!.eyes, ...fx!.mouth.flat()]) {
        if (!p) continue
        const [sx, sy, w, h, x, y] = p
        expect(sx >= 0 && sy >= 0 && sx + w <= fx!.w && sy + h <= fx!.h, name).toBe(true)
        expect(x >= 0 && y >= 0 && x + w <= 512 && y + h <= 512, name).toBe(true)
      }
    }
  })
})

describe('rules', () => {
  it('never shakes an opponent to and fro', () => {
    // Riders who hug the edge or keep swinging, with bursts of gas: that is
    // where enemies hang at the limit behind the wheel or push each other.
    const [left, right, gas, dodge] = [1, 2, 16, 32]
    const styles = [
      (t: number) => right | (t % 200 < 60 ? gas : 0) | (t % 97 ? 0 : dodge),
      (t: number) => (t % 240 < 120 ? left : right) | (t % 300 < 120 ? gas : 0) | (t % 71 ? 0 : dodge),
    ]
    let shaking = 0,
      watched = 0
    for (const id of ['pro-2', 'kai-1', 'kai-3', 'kai'] as const)
      for (const style of styles) {
        const ride = new Ride(legs[id], { players: 1, level: 0, tapes: ['ram'], gentle: true })
        const track = new Map<number, number[][]>()
        while (!ride.result && ride.t < 4000) {
          ride.tick([style(ride.t)])
          const h = ride.heroes[0]
          h.volume = 100
          for (const f of ride.foes) {
            if (f.phase === 'dead') continue
            const past = track.get(f.id) ?? []
            track.set(f.id, past)
            past.push([f.x, f.s - h.s])
            if (past.length > 12) past.shift()
            if (past.length < 12) continue
            watched++
            const turns = [0.0015, 0.03].map((least, k) => {
              const steps = past.slice(1).map((p, i) => p[k] - past[i][k])
              return steps.filter((d, i) => i && d * steps[i - 1] < 0 && Math.min(Math.abs(d), Math.abs(steps[i - 1])) > least).length
            })
            if (Math.max(...turns) > 3) shaking++
          }
        }
      }
    expect(watched).toBeGreaterThan(10_000)
    expect(shaking / watched).toBeLessThan(0.001)
  })
  it('steers as far as the stick is pushed', () => {
    expect([0, 0.08, -0.09].map(bendOf).map(Math.abs)).toEqual([0, 0, 0])
    expect(bendOf(0.95)).toBe(1)
    expect(bendOf(-1)).toBe(-1)
    expect(bendOf(0.4)).toBeGreaterThan(0.1)
    expect(bendOf(0.4)).toBeLessThan(0.4)
    const after = (steer: number | undefined, keys = 2) => {
      const ride = new Ride(legs['kai-1'], { players: 1, level: 1, tapes: ['graze'] })
      for (let i = 0; i < 20; i++) ride.tick([keys], [steer])
      return ride.heroes[0].x
    }
    const none = after(0, 0)
    const [little, half, full] = [0.2, 0.5, 1].map((v) => after(v) - none)
    expect(little / full).toBeCloseTo(0.2, 1)
    expect(half / full).toBeCloseTo(0.5, 1)
    // Keys and the d-pad steer the way they always did.
    expect(after(undefined)).toBeCloseTo(after(1), 10)
  })
  it('ends the music for a rider who does nothing', () => {
    const ride = new Ride(legs['kai-1'], { players: 1, level: 1, tapes: ['graze'] })
    while (!ride.result && ride.t < 6000) ride.tick([0])
    expect(ride.result).toBe('lost')
    const side = new Side(1)
    while (!side.result) side.tick(0)
    expect(side.result).toBe('lost')
  })
  it('keeps the prologue safe', () => {
    const ride = new Ride(legs['pro-1'], { players: 1, level: 2, tapes: ['graze'], gentle: true })
    while (!ride.result && ride.t < 12000) ride.tick([0])
    expect(ride.result).toBe('won')
  })
  // Answers every cue, each one `off` ticks after its beat.
  const player = (off: (c: Cue) => number | undefined = () => 0) => (s: Side) => {
    let keys = 0
    if (s.back) return keys
    for (const c of s.cues) {
      // Where she will be when this press counts.
      const d = (s.x - c.x) / speed + 1
      if (d > 40) continue
      if (d < -40) break
      if (c.move === 'rail' && c.state === 'hit' && !s.rail && d > 0 && d < 30) keys |= B
      if (c.state === 'ahead' && c.move !== 'off' && Math.abs(d - (off(c) ?? 99)) <= 0.5) keys |= c.button
    }
    const end = s.rail?.mate
    if (end && (s.x - end.x) / speed + 1.5 < (off(end) ?? 99)) keys |= B
    return keys
  }
  const run = (s: Side, play: (s: Side) => number, until = Infinity) => {
    const seen: ReturnType<Side['drain']> = []
    while (!s.result && s.clock < 24_000 && s.beat < until) {
      s.tick(play(s))
      seen.push(...s.drain())
    }
    return seen
  }
  it('introduces one new move per stage under the bridge and mixes in the old ones', () => {
    const { cues } = new Side(1)
    const known = new Set<string>()
    for (const [stage, news] of [['jump', 'gap'], ['kick'], ['slide'], ['ramp'], ['rail', 'off']].entries()) {
      const mine = cues.filter((c) => c.stage === stage)
      expect(new Set(mine.map((c) => c.move).filter((m) => !known.has(m)))).toEqual(new Set(news))
      // First the new move by itself, and time to look at it.
      expect(news).toContain(mine[0].move)
      expect(mine[0].beat - starts[stage]).toBeGreaterThanOrEqual(2)
      if (stage) expect(mine.filter((c) => !news.includes(c.move)).length).toBeGreaterThan(8)
      news.forEach((m) => known.add(m))
    }
    // On the grid of the song, at most two per beat, and a rest before every part.
    for (const [i, c] of cues.entries()) {
      expect(c.beat % 0.5).toBe(0)
      if (i) expect(c.beat - cues[i - 1].beat).toBeGreaterThanOrEqual(0.5)
      expect(c.beat % PART).toBeLessThan(PART - LEAD)
      expect(c.note, `note at ${c.beat}`).toBeGreaterThan(60)
    }
  })
  it('plays every note of the melody for a rider on the beat', () => {
    for (const level of [0, 1, 2] as const) {
      const side = new Side(level)
      const seen = run(side, player())
      expect([side.result, side.slips]).toEqual(['won', 0])
      expect(seen.filter((e) => e.type === 'hit' && e.exact)).toHaveLength(side.cues.length)
      for (const stage of [0, 1, 2, 3, 4]) expect(side.score(stage).percent).toBe(100)
      // With B on every ramp she flies through all six notes above it.
      expect(seen.filter((e) => e.type === 'note')).toHaveLength(6 * side.cues.filter((c) => c.move === 'ramp').length)
    }
  })
  it('gets over everything with a press at the edge of the window, and over nothing without one', () => {
    for (const level of [0, 1, 2] as const) {
      const [early, late] = reach[level]
      for (const cue of new Side(level).cues) {
        // A rail begins and ends with a cue, so the pair is tried together.
        if (cue.move === 'off') continue
        const mark = marksOf(level).findLast((m) => m <= cue.beat)!
        for (const off of [0.6 - early, late - 0.6]) {
          const side = new Side(level, { mark })
          run(side, player((c) => (c.beat === cue.beat || c.beat === cue.mate?.beat ? off : 0)), (cue.mate ?? cue).beat + 2.2)
          expect(side.slips, `level ${level}, ${cue.move} at beat ${cue.beat}, ${off} ticks`).toBe(0)
        }
        // The short ramp carries over the water by itself, only without the notes.
        if (cue.move === 'ramp' && !cue.far) continue
        const side = new Side(level, { mark })
        const play = player((c) => (c.beat === cue.beat ? undefined : 0))
        while (!side.slips && side.beat < cue.beat + 2.2) side.tick(play(side))
        expect(side.slips, `level ${level}, no ${cue.move} at beat ${cue.beat}`).toBe(1)
      }
    }
  })
  it('takes the tape back to a near mark, never farther than nine seconds on the normal level', () => {
    for (const level of [0, 1, 2] as const) {
      const marks = marksOf(level)
      for (const start of starts.slice(0, -1)) expect(marks).toContain(start)
      // From the cue she missed to the bar where the song goes on.
      const back = new Side(level).cues.map((c) => ((c.beat - marks.findLast((m) => m <= c.beat)! + LEAD) * 60) / BPM)
      if (level < 2) expect(Math.max(...back)).toBeLessThan(9)
    }
    expect(marksOf(0).length).toBeGreaterThan(marksOf(1).length)
    expect(marksOf(2).length).toBeLessThan(marksOf(1).length)
    const side = new Side(1, { mark: starts[1] })
    let slipped = 0
    while (!side.back) {
      side.tick(0)
      slipped = side.beat
    }
    expect(side.drain().find((e) => e.type === 'rewind')?.n).toBe(starts[1] - LEAD)
    while (side.back) side.tick(0)
    expect(side.beat).toBeCloseTo(starts[1] - LEAD, 5)
    expect(side.songBeat).toBeCloseTo(side.beat, 5)
    expect(slipped).toBeGreaterThan(side.beat)
    // Everything is there again, and the ride goes on as if nothing had happened.
    run(side, player())
    expect(side.result).toBe('won')
    expect(side.score(1)).toMatchObject({ slips: 1, got: side.score(1).of })
    expect(side.score(1).percent).toBeLessThan(100)
  })
  it('only costs volume on the easy level, except in the water', () => {
    const blow = new Side(0, { mark: starts[1] })
    const seen = run(blow, () => 0, starts[1] + 5)
    expect(seen.some((e) => e.type === 'hurt')).toBe(true)
    expect(seen.some((e) => e.type === 'rewind')).toBe(false)
    const gap = blow.cues.find((c) => c.move === 'gap')!
    const wet = new Side(0, { mark: gap.beat })
    expect(run(wet, () => 0, gap.beat + 2).map((e) => e.type)).toEqual(expect.arrayContaining(['splash', 'rewind']))
  })
  it('goes on after a defeat with what was already played', () => {
    const first = new Side(1)
    run(first, player(), 40)
    run(first, () => 0)
    expect(first.result).toBe('lost')
    const second = new Side(1, { mark: first.mark, past: first })
    run(second, player())
    expect(second.score(0)).toMatchObject({ got: second.score(0).of, slips: first.tries[0] })
  })
  it('ends a ride of a single stage where the next one begins', () => {
    for (const stage of [0, 1, 2, 3, 4]) {
      const side = new Side(1, { mark: starts[stage], until: stage })
      run(side, player())
      expect(side.result).toBe('won')
      expect(side.beat).toBeCloseTo(starts[stage + 1], 0)
      expect(side.score(stage).percent).toBe(100)
    }
  })
  it('is faster in the solo, plays the melody itself and still ends on the beat of the song', () => {
    for (const long of [false, true])
      for (const at of [6, 21.4, 70.7, 101.3, 150.2, 230.6]) {
        const side = new Side(1, { longSolo: long })
        const ticks = Math.round(at * beatTicks)
        side.t = ticks
        side.x = ticks * speed
        side.drive = 100
        let fastest = 0
        let last = side.x
        side.tick(SOLO)
        while (side.solo) {
          last = side.x
          side.tick(0)
          fastest = Math.max(fastest, (side.x - last) / speed)
          expect(side.x - last).toBeGreaterThan(speed * 0.99)
        }
        expect(fastest).toBeGreaterThan(1.8)
        expect(fastest).toBeLessThan(2.1)
        expect(side.beat - side.songBeat).toBeCloseTo(long ? 12 : 8, 1)
        const swept = side.cues.filter((c) => c.beat > at + 1 && c.beat < side.beat - 0.2)
        expect(swept.length).toBeGreaterThan(5)
        expect(new Set(swept.map((c) => c.state))).toEqual(new Set(['swept']))
        // The light holds until there is road below and time for the next cue.
        while (side.glow) side.tick(0)
        expect(side.deckAt(side.x), 'road below').toBeTruthy()
        expect([side.slips, side.volume]).toEqual([0, 100])
      }
  })
  it('waves the hair in a loop without a seam', () => {
    const size = 40
    const sheet = { width: size, height: size, data: new Uint8ClampedArray(size * size * 4).fill(200) }
    const marks = { width: size, height: size, data: new Uint8ClampedArray(size * size * 4).fill(255) }
    const pose = { roots: [[36, 20, 34]], wheels: [], hair: [2, 10, 34, 20] }
    const w = 34 + 52
    const draw = (phase: number) => {
      const out = { width: w, height: 72, data: new Uint8ClampedArray(w * 72 * 4) }
      flutter(sheet, marks, pose, out, [phase], () => [0, 0])
      return out.data
    }
    const [start, end, later] = [draw(0), draw(1), draw(0.3)]
    const apart = (a: Uint8ClampedArray, b: Uint8ClampedArray) => a.reduce((most, v, i) => Math.max(most, Math.abs(v - b[i])), 0)
    expect(start.some((v) => v > 100)).toBe(true)
    expect(apart(start, end)).toBeLessThan(2)
    expect(apart(start, later)).toBeGreaterThan(100)
  })
  it('does not carry idle riders to the finish, however often they try', () => {
    for (const id of ['kai-1', 'kai-2', 'kai-3'] as const)
      for (const players of [1, 2, 3])
        for (const mercy of [0, 1, 3, 20]) {
          const ride = new Ride(legs[id], { players, level: 0, tapes: [], mercy })
          while (!ride.result && ride.t < 60 * 180) ride.tick([0, 0, 0])
          expect(ride.result, `${id}, ${players} riders, defeat ${mercy}`).toBe('lost')
        }
  })
  it('brings a friend back when somebody hits Iskra', () => {
    // Alone with her: nothing else can be fought here.
    const ride = new Ride({ ...legs.iskra, beats: legs.iskra.beats.slice(0, 1) }, { players: 2, level: 0, tapes: [] })
    let back = false,
      hit = false
    while (!ride.result && !back && ride.t < 60 * 120) {
      const [a, b] = ride.heroes
      if (ride.t === 200) b.volume = 0.1
      if (ride.t < 400 || b.down) a.volume = 100
      const boss = ride.boss
      ride.tick([boss && b.down ? 16 | (boss.x < a.x - 0.04 ? 1 : boss.x > a.x + 0.04 ? 2 : 0) : 0, 0])
      for (const e of ride.drain()) {
        if (e.type === 'touch') hit = true
        if (e.type === 'back') back = true
      }
    }
    expect([hit, back]).toEqual([true, true])
  })
  it('never puts two obstacles on one spot', () => {
    for (const id of ['kai-1', 'kai-2', 'kai-3'] as const)
      for (const level of [0, 1, 2] as const) {
        const ride = new Ride(legs[id], { players: 3, level, tapes: [], gentle: true })
        const placed = new Map<number, string>()
        while (!ride.result && ride.t < 60 * 180) {
          ride.tick([0, 0, 0])
          for (const o of ride.things) if (o.kind === 'barrier' && !placed.has(o.id)) placed.set(o.id, `${o.s.toFixed(0)} ${o.x}`)
        }
        expect(new Set(placed.values()).size).toBe(placed.size)
      }
  })
  it('warns only of attackers who really come', () => {
    const ride = new Ride(legs['kai-1'], { players: 3, level: 0, tapes: [], gentle: true })
    let warned = 0,
      vans = 0
    while (!ride.result && ride.t < 60 * 180) {
      ride.tick([0, 0, 0])
      if (ride.drain().some((e) => e.id === 'l1-12')) warned = ride.t
      vans = Math.max(vans, ride.foes.filter((f) => f.kind === 'van').length)
    }
    if (warned) expect(vans).toBeGreaterThan(1)
  })
  it('starts the solo only with its own button, not with a dodge at full throttle', () => {
    const ride = new Ride(legs['pro-1'], { players: 1, level: 1, tapes: [], gentle: true })
    const side = new Side(1)
    for (const keys of [A, A | B, A, A | B, B, A | B]) {
      ride.heroes[0].drive = side.drive = 100
      ride.tick([keys])
      side.tick(keys)
    }
    expect([ride.heroes[0].solo, side.solo]).toEqual([0, 0])
    expect(ride.heroes[0].dodge + ride.heroes[0].rest).toBeGreaterThan(0)
    ride.tick([A | SOLO])
    side.tick(A | SOLO)
    expect(Math.min(ride.heroes[0].solo, side.solo)).toBeGreaterThan(0)
  })
  it('gives the same ride for the same keys', () => {
    const run = () => {
      const ride = new Ride(legs.kai, { players: 3, level: 1, tapes: ['graze', 'ram', 'graze'] })
      for (let i = 0; i < 1500; i++) ride.tick([i % 90 < 8 ? 32 : 0, i % 70 < 30 ? 16 : 1, i % 400 === 0 ? SOLO : 2])
      return JSON.stringify([ride.heroes, ride.foes])
    }
    expect(run()).toBe(run())
  })
})

describe('gamepads', () => {
  it('leave the keyboard to the first of three and keep their seats', () => {
    clearSeats()
    expect([seat(0, 3, [0, 1]), seat(1, 3, [0, 1])]).toEqual([1, 2])
    // The second pad drops out for a moment and comes back.
    expect(seat(0, 3, [0])).toBe(1)
    expect([seat(0, 3, [0, 1]), seat(1, 3, [0, 1])]).toEqual([1, 2])
    // A third pad arriving later takes the free seat, a fourth one none.
    expect(seat(2, 3, [0, 1, 2])).toBe(0)
    expect(seat(3, 3, [0, 1, 2, 3])).toBe(-1)
    // It stays spare while another one is away, until somebody presses it.
    expect([seat(3, 3, [1, 2, 3]), seat(0, 3, [0, 1, 2, 3])]).toEqual([-1, 1])
    expect(seat(3, 3, [1, 2, 3], true)).toBe(1)
  })
  it('take over from one that is gone', () => {
    clearSeats()
    expect([seat(0, 2, [0, 1]), seat(1, 2, [0, 1])]).toEqual([0, 1])
    expect([seat(1, 2, [1, 2]), seat(2, 2, [1, 2])]).toEqual([1, 0])
    expect(seat(0, 2, [0, 1, 2])).toBe(-1)
  })
  it('start every ride with a clean table', () => {
    clearSeats()
    expect([seat(0, 2, [0, 1]), seat(1, 2, [0, 1])]).toEqual([0, 1])
    clearSeats()
    expect(seat(0, 2, [0])).toBe(1)
  })
  it('are missed only on a Linux PC, as a Steam Deck is one', () => {
    const deck = 'Mozilla/5.0 (X11; Linux x86_64; rv:158.0) Gecko/20100101 Firefox/158.0'
    expect(padless(deck, 0)).toBe(true)
    expect(padless(deck, 1)).toBe(false)
    for (const other of ['(iPad; CPU OS 18_7 like Mac OS X)', '(Linux; Android 16; Pixel 9)', '(Windows NT 10.0; Win64; x64)', '(Macintosh; Intel Mac OS X 10_15_7)'])
      expect(padless(`Mozilla/5.0 ${other}`, 0)).toBe(false)
  })
  it('play the solo with Y, even where Firefox takes Steam’s X for Y', () => {
    const press = (id: string, ...down: number[]) =>
      padMask({ id, index: 9, axes: [0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: down.includes(i) })) } as unknown as Gamepad)
    const chrome = 'Microsoft X-Box 360 pad 0 (STANDARD GAMEPAD Vendor: 28de Product: 11ff)'
    const firefox = '28de-11ff-Microsoft X-Box 360 pad 0'
    expect([press(chrome, 1), press(chrome, 2), press(chrome, 3)]).toEqual([B, B, SOLO])
    expect([press(firefox, 1), press(firefox, 2), press(firefox, 3)]).toEqual([B, SOLO, SOLO])
  })
  it('all steer the only rider', () => {
    clearSeats()
    expect([seat(0, 1, [0, 3]), seat(3, 1, [0, 3])]).toEqual([0, 0])
  })
})

describe('music', () => {
  it('has a recording for every song that is longer than its loop', () => {
    for (const [id, song] of Object.entries(songs)) {
      const files = 'stems' in song ? song.stems.map((stem) => `/on-air/music/${id}-${stem}.mp3`) : [song.file]
      for (const file of files) {
        const data = readFileSync(new URL(`../../public${file}`, import.meta.url))
        if (!('loop' in song)) continue
        // Constant bit rate: the first frame names it, the size gives the length.
        const frame = data.findIndex((byte: number, i: number) => byte === 0xff && data[i + 1] === 0xfb)
        const rate = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320][data[frame + 2] >> 4]
        expect((data.length * 8) / rate / 1000, file).toBeGreaterThan((song.loop[1] * 240) / song.bpm + 0.32)
      }
    }
  })
  it('carries the level under the bridge from the first beat to the last', () => {
    const { bpm, first, file, gain, tape } = songs.under
    expect([bpm, first, tape]).toEqual([BPM, 0, 76])
    // 160 kbit/s, see scripts/on-air-music.py. The song must not start over on the way.
    const seconds = readFileSync(new URL(`../../public${file}`, import.meta.url)).length / 20_000
    expect(seconds).toBeGreaterThan((finish * 60) / BPM + 5)
    expect(gain).toBe(songs.chase.gain)
    // The only beats without a kick, `pulse` in the script checks the others.
    const met = new Side(1).cues.map((c) => c.beat)
    for (const beat of [31, 151, 183, 255, 287]) expect(met).not.toContain(beat)
  })
  it('has the stress of every Russian line written down for the ear script', () => {
    const lines = readFileSync(new URL('../../scripts/on-air-stress.txt', import.meta.url), 'utf8').split('\n') as string[]
    const marked = lines.filter((l) => l && !l.startsWith('#')).map((l) => [l.slice(0, l.indexOf(' ')), l.slice(l.indexOf(' ') + 1)])
    expect(marked.map(([id, text]) => [id, text.replaceAll('\u0301', '')])).toEqual(takes.map((t) => [t.id, t.ru]))
    // One mark per word is enough, «ё» carries its own.
    for (const word of marked.flatMap(([, text]) => text.split(/[\s-]+/)))
      if ((word.match(/[аеёиоуыэюя]/gi) ?? []).length > 1) expect(word).toMatch(/^[^\u0301]*[\u0301ё][^\u0301]*$/i)
  })
  it('plays only its own recordings', () => {
    for (const song of Object.values(songs)) if ('file' in song) expect(song.file).toMatch(/^\/on-air\//)
  })
  it('jumps only to places inside the anthem, on the same beat of a phrase', () => {
    const { marks, loop } = songs.anthem
    for (const beat of Object.values(marks)) expect(beat).toBeLessThan(loop[1] * 4)
    // Sung lines are four bars long and start with a pickup.
    expect((marks.chorus - (loop[0] * 4 - 1)) % 16).toBe(0)
  })
})

describe('recorded sounds', () => {
  const there = Object.keys(import.meta.glob('/public/on-air/sounds/*.mp3')).map((f) => f.split('/').pop())
  it('has exactly the files that its table lists', () => {
    const listed = Object.entries(entries).flatMap(([name, e]) => Array.from({ length: e.files }, (_, i) => `${name}-${i + 1}.mp3`))
    expect(there.sort()).toEqual(listed.sort())
  })
  it('finds a recording for every effect that is said to have one', () => {
    const names = Object.entries(recorded).flatMap(([fx, r]) => [r.as ?? fx, ...(r.plus ? [r.plus] : [])])
    expect(names.filter((n) => !entries[n] || entries[n].loop)).toEqual([])
  })
  it('knows the length of every loop and the pitch of both engines', () => {
    for (const name of [...Object.keys(loudness).map((a) => 'amb-' + a), 'engine-low', 'engine-high', 'road']) expect(entries[name].loop, name).toBeGreaterThan(5)
    for (const name of ['engine-low', 'engine-high']) expect(entries[name].hz, name).toBeGreaterThan(15)
  })
  it('gives an air only to pictures that exist, and uses every air', () => {
    expect(Object.keys(airs).filter((n) => !files.has(n + '.webp'))).toEqual([])
    const played = new Set([...Object.values(airs), ...[...source.matchAll(/sound\.air\('(\w+)'\)/g)].map((m) => m[1])])
    expect([...played].sort()).toEqual(Object.keys(loudness).sort())
  })
})

describe('page zoom', () => {
  // `obeys` is Safari, which returns to the full picture as soon as zoom is forbidden.
  function page(obeys: boolean) {
    vi.useFakeTimers()
    const usual = 'width=device-width',
      log: string[] = []
    let changed = () => {}
    const view = { scale: 1, addEventListener: (_: string, f: unknown) => (changed = f as () => void) }
    const meta = {
      get content() {
        return log.at(-1) ?? usual
      },
      set content(text: string) {
        log.push(text)
        if (obeys && text.includes('maximum-scale=1')) view.scale = 1
      },
    }
    keepWhole(view as unknown as VisualViewport, meta)
    const zoom = (scale: number) => ((view.scale = scale), changed(), vi.advanceTimersByTime(5000), vi.clearAllTimers())
    return { view, log, usual, zoom }
  }
  it('is undone every time, and the page keeps its own settings', () => {
    const { view, log, usual, zoom } = page(true)
    expect(log).toEqual([])
    for (let n = 1; n < 9; n++) {
      zoom(1.6)
      expect(view.scale).toBe(1)
      expect(log).toHaveLength(n * 2)
      expect(log.at(-1)).toBe(usual)
      zoom(1)
    }
    vi.useRealTimers()
  })
  it('is left alone where the browser does not obey', () => {
    const { log, usual, zoom } = page(false)
    for (let n = 0; n < 5; n++) zoom(1.5)
    expect(log).toHaveLength(8)
    expect(log.at(-1)).toBe(usual)
    vi.useRealTimers()
  })
})
