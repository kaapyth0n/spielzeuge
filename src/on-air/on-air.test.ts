// @ts-expect-error Node runtime APIs are provided by Vitest, not the browser type target.
import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { browserLang } from '../languages'
import atlas from './atlas.json'
import { beatTicks as fightTicks, BPM as FIGHT, Brawl, guards, SERIES, TELL, waves, windows, type BrawlEvent } from './brawl'
import { bots, fight, pilot, rate } from './brawl-bots'
import { bendOf, clearSeats, padless, padMask, seat } from './controls'
import { legs } from './levels'
import { Ride, SOLO } from './ride'
import { A, B } from './road/types'
import { airs, entries, loudness } from './foley'
import { copyOf, firstLang, fresh, keepScore, readSave, store } from './save'
import { beatTicks, BPM, finish, LEAD, marksOf, PART, reach, SHIFT, beatPx, Side, speed, starts, type Cue } from './side'
import { flutter } from './side-bike'
import { respect } from './finale'
import { counting, letterOf, pulse, setCounting } from './pulse'
// @ts-expect-error The server is plain JavaScript.
import { clean } from '../../server/pulse/shape.mjs'
import { recorded, songs } from './sound'
import { ui } from './text'
import { takes } from './voice-lines'
import { keepWhole } from './zoom'

const source = Object.entries(import.meta.glob<string>('./*.ts', { query: '?raw', import: 'default', eager: true }))
  .filter(([f]) => !f.endsWith('.test.ts') && f !== './voice-lines.ts')
  .map(([, text]) => text)
  .join('\n')
// Ends a ride at once and watches what is shown before the picture changes.
function ending(id: 'kai' | 'iskra' | 'kai-1', players: number, at: number, press?: (t: number) => number) {
  const ride = new Ride(legs[id], { players, level: 1, tapes: ['graze', 'graze', 'graze'], bpm: songs[legs[id].song].bpm })
  while (ride.t < at && !ride.result) {
    for (const h of ride.heroes) Object.assign(h, { volume: 100, down: 0 })
    ride.tick(Array(players).fill(A))
  }
  if (ride.boss) Object.assign(ride.boss, { hp: 0.001, phase: 'stagger' })
  while (!ride.result && ride.t < at + 4000) {
    const [h] = ride.heroes
    h.volume = 100
    if (ride.boss) Object.assign(h, { s: ride.boss.s - 1, x: ride.boss.x, v: 1.4, air: 0, flight: 0, hit: 0, down: 0 })
    else h.s = legs[id].length + 1
    ride.tick(Array(players).fill(A))
  }
  ride.drain()
  const seen: { type: string; beat: number }[] = []
  let ticks = 0,
    jump = 0
  while (!ride.finale?.over && ticks < 1000) {
    const before = ride.heroes.map((h) => h.s)
    ride.tick(Array(players).fill(press?.(ticks) ?? 0))
    ticks++
    seen.push(...ride.drain().map((e) => ({ type: e.type, beat: ride.beat })))
    ride.heroes.forEach((h, i) => (jump = Math.max(jump, Math.abs(h.s - before[i]))))
  }
  return { ride, seen, ticks, jump }
}
const files = new Set(Object.keys(import.meta.glob('/public/on-air/art/*.webp')).map((f) => f.split('/').pop()))

describe('anonymous statistics', () => {
  const page = (hostname: string, nav: object = {}, store: Record<string, string> = {}) => {
    const sent: string[] = []
    vi.stubGlobal('location', { hostname })
    vi.stubGlobal('navigator', { sendBeacon: (_: string, text: string) => sent.push(text), ...nav })
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => void (store[k] = v),
      removeItem: (k: string) => delete store[k],
    })
    return sent
  }
  it('writes only what the server takes, and nothing about the player', () => {
    const letter = letterOf('ride', { leg: 'kai-1', level: 1, end: 'won', seconds: 61.7, old: false, at: undefined, hurts: -2 })
    expect(clean(letter)).toEqual({ visit: expect.stringMatching(/^[0-9a-f]{8}$/), event: 'ride', leg: 'kai-1', level: 1, end: 'won', seconds: 62, old: 0, hurts: 0 })
    // Every field name in the source fits, too.
    const calls = [...source.matchAll(/pulse\('([a-z]+)'(?:, \{([^}]*)\})?/g)]
    expect(calls.length).toBeGreaterThan(8)
    for (const [, event, body = ''] of calls) {
      const keys = [...body.replace(/\([^)]*\)/g, '').matchAll(/(?:^|,)\s*([A-Za-z]+)/g)].map((m) => m[1])
      expect(clean(JSON.stringify({ visit: '00000000', event, ...Object.fromEntries(keys.map((k) => [k, 1])) })), event + keys).toBeTruthy()
    }
  })
  it('counts only on the real page, and not whoever asked for peace', () => {
    try {
      for (const [host, nav, store, count] of [
        ['spielzeuge.kapitonov.su', {}, {}, 1],
        ['localhost', {}, {}, 0],
        ['spielzeuge.kapitonov.su', { webdriver: true }, {}, 0],
        ['spielzeuge.kapitonov.su', { globalPrivacyControl: true }, {}, 0],
        ['spielzeuge.kapitonov.su', { doNotTrack: '1' }, {}, 0],
        ['spielzeuge.kapitonov.su', {}, { 'on-air.quiet': '1' }, 0],
      ] as const) {
        const sent = page(host, nav, { ...store })
        pulse('open')
        expect(sent.length, host + JSON.stringify([nav, store])).toBe(count)
      }
      const sent = page('spielzeuge.kapitonov.su')
      setCounting(false)
      pulse('open')
      expect([counting(), sent.length]).toEqual([false, 0])
      setCounting(true)
      pulse('open')
      expect([counting(), sent.length]).toEqual([true, 1])
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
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
  it('shows that Kai is beaten before the picture changes', () => {
    for (const players of [1, 2, 3])
      for (const at of [240, 1501, 2333, 3000]) {
        const { ride, seen, ticks, jump } = ending('kai', players, at)
        const name = `${players} riders, tick ${at}`
        expect(ride.result, name).toBe('won')
        // Long enough to see it, short enough for the tenth time.
        expect(ticks / 60, name).toBeGreaterThan(4.5)
        expect(ticks / 60, name).toBeLessThan(7.5)
        // Loudspeakers burst on the beat, he falls on the first or third of a bar.
        const falls = seen.filter((e) => e.type === 'fall')
        expect(falls, name).toHaveLength(1)
        expect(Math.floor(falls[0].beat) % 2, name).toBe(0)
        for (const e of seen.filter((o) => o.type === 'blast' || o.type === 'fall')) expect(e.beat % 1, name).toBeLessThan(0.05)
        expect(seen.filter((e) => e.type === 'blast').length, name).toBeGreaterThan(0)
        // He kneels, she stands behind him, nobody has leapt there.
        const { man, bike } = ride.finale!
        expect(man!.pose, name).toBe(3)
        expect(man!.h, name).toBe(0)
        expect(bike!.s, name).toBeGreaterThan(man!.s + 3)
        expect(man!.s - ride.heroes[0].s, name).toBeCloseTo(respect, 0)
        expect(jump, name).toBeLessThanOrEqual(2)
        for (const h of ride.heroes) {
          expect(h.v, name).toBeLessThan(0.1)
          expect(h.flight, name).toBe(0)
        }
      }
  })
  it('lets nobody get hurt after the victory, and a button goes on', () => {
    for (const id of ['kai', 'iskra', 'kai-1'] as const) {
      const { ride, seen } = ending(id, 3, 1501)
      expect(ride.result).toBe('won')
      expect(ride.finale!.over).toBe(true)
      expect(seen.filter((e) => ['hurt', 'down', 'wave', 'mine', 'tell'].includes(e.type))).toEqual([])
    }
    // Held keys are not an answer, and nobody can skip the fall itself.
    const all = ending('kai', 1, 1501).ticks
    expect(ending('kai', 1, 1501, () => A).ticks).toBe(all)
    const quick = ending('kai', 1, 1501, (t) => (t % 20 < 4 ? A : 0)).ticks
    expect(quick).toBeLessThan(all - 90)
    expect(quick).toBeGreaterThan(150)
  })
  it('does not go on after a defeat', () => {
    const ride = new Ride(legs.kai, { players: 1, level: 1, tapes: ['graze'] })
    ride.result = 'lost'
    ride.tick([A])
    expect(ride.t).toBe(0)
    expect(ride.finale).toBeUndefined()
  })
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
  it('lands every blow of the chase on the beat of the song', () => {
    // Someone who only rides on, with endless volume, sees every warning.
    for (const id of ['kai-1', 'kai'] as const)
      for (const level of [0, 1, 2] as const) {
        const ride = new Ride(legs[id], { bpm: songs[legs[id].song].bpm, players: 1, level, tapes: [], gentle: true })
        const off = (beat: number, step: number) => Math.abs(beat / step - Math.round(beat / step)) * step * ride.beatTicks
        const h = ride.heroes[0]
        let blows = 0,
          tells = 0
        while (ride.t < 6000 && !ride.result) {
          ride.tick([ride.t % 400 < 60 ? A : 0])
          h.volume = 100
          for (const e of ride.drain()) {
            const at = `${id} ${level} ${e.type} at ${ride.beat}`
            if (e.type === 'tell' && e.power) expect(off(ride.beat, 1), at).toBeLessThan(1.1), tells++
            if (e.type === 'strike' || e.type === 'shot') expect(off(ride.beat, 0.5), at).toBeLessThan(1.1), blows++
          }
        }
        expect(Math.min(blows, tells)).toBeGreaterThan(8)
      }
  })
  it('shows the waves of Kai for two whole beats and brings them in time', () => {
    const ride = new Ride({ ...legs.kai, beats: legs.kai.beats.slice(0, 1) }, { bpm: songs.kai.bpm, players: 1, level: 1, tapes: [], gentle: true })
    const h = ride.heroes[0]
    const born = new Map<number, number>(),
      here: number[] = []
    while (ride.t < 9000 && here.length < 12) {
      const boss = ride.boss
      if (boss && boss.stage < 2 && ride.t > 200) Object.assign(boss, { hp: boss.max * 0.3, stage: 2 })
      // Full throttle and braking must not change when they arrive.
      ride.tick([ride.t % 300 < 150 ? A : 0])
      h.volume = 100
      for (const o of ride.things) {
        if (o.kind !== 'wave') continue
        if (!born.has(o.id)) born.set(o.id, ride.beat)
        if (o.s - h.s > 0.6 || !born.get(o.id)) continue
        expect((ride.beat - born.get(o.id)!) * ride.beatTicks).toBeGreaterThan(48)
        here.push(ride.beat)
        born.set(o.id, 0)
      }
    }
    expect(here.length).toBeGreaterThan(9)
    for (const beat of here) expect(Math.abs(beat - Math.round(beat)) * ride.beatTicks).toBeLessThan(7)
  })
  it('plays the solo of the chase with presses on the beat, not with hammering', () => {
    const play = (keys: (ride: Ride) => number) => {
      const ride = new Ride({ ...legs['kai-1'], beats: [600, 700, 800, 900].map((at, i) => ({ at, do: 'gang', side: i % 2 ? 1 : -1, n: 2 })) }, { bpm: 135.11, players: 1, level: 1, tapes: [], gentle: true })
      let chords = 0
      while (ride.t < 2400 && !(ride.t > 900 && !ride.heroes[0].solo)) {
        const h = ride.heroes[0]
        if (ride.t === 800) h.drive = 100
        ride.tick([ride.t === 801 ? SOLO : h.solo ? keys(ride) : 0])
        chords += ride.drain().filter((e) => e.type === 'chord').length
      }
      return [chords, ride.heroes[0].kills]
    }
    const [chords, kills] = play((ride) => (Math.abs(ride.beat - Math.round(ride.beat)) * ride.beatTicks < 2 ? A : 0))
    expect(chords).toBeGreaterThan(9)
    expect(kills).toBeGreaterThan(3)
    expect(play((ride) => (ride.t % 6 < 3 ? A : 0))[0]).toBeLessThan(4)
    expect(play(() => A)[0]).toBeLessThan(2)
  })
  it('rewards the jump through the ring', () => {
    const fly = (x: number) => {
      const ride = new Ride({ ...legs['kai-1'], beats: [] }, { bpm: 135.11, players: 1, level: 1, tapes: [] })
      const h = ride.heroes[0]
      Object.assign(h, { s: 1490, volume: 50, gas: 20 })
      const seen: string[] = []
      while (h.s < 1700) {
        ride.tick([0], [h.air ? 0 : Math.max(-1, Math.min(1, (x - h.x) * 8))])
        seen.push(...ride.drain().map((e) => e.type))
      }
      return { ring: seen.includes('ring'), jump: seen.includes('jump'), h }
    }
    const through = fly(-0.55)
    expect([through.jump, through.ring]).toEqual([true, true])
    expect(through.h.drive).toBeGreaterThanOrEqual(35)
    expect(through.h.volume).toBeGreaterThan(64)
    expect(through.h.notes).toBeGreaterThan(8)
    expect(fly(0.4).ring).toBe(false)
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
    // Also for hands that are always too early or too late: the window moves with them.
    for (const [level, shift] of [[0, 0], [1, 0], [2, 0], [0, SHIFT], [1, SHIFT], [2, SHIFT], [0, -SHIFT], [1, -SHIFT], [2, -SHIFT]] as const) { // prettier-ignore
      const [early, late] = reach[level]
      for (const cue of new Side(level).cues) {
        // A rail begins and ends with a cue, so the pair is tried together.
        if (cue.move === 'off') continue
        const mark = marksOf(level).findLast((m) => m <= cue.beat)!
        for (const off of [0.6 - early, late - 0.6]) {
          const side = new Side(level, { mark, shift })
          run(side, player((c) => (c.beat === cue.beat || c.beat === cue.mate?.beat ? off + shift : shift / 2)), (cue.mate ?? cue).beat + 2.2)
          expect(side.slips, `level ${level}, ${cue.move} at beat ${cue.beat}, ${off} ticks, hands ${shift}`).toBe(0)
        }
        // The short ramp carries over the water by itself, only without the notes.
        if ((cue.move === 'ramp' && !cue.far) || shift) continue
        const side = new Side(level, { mark })
        const play = player((c) => (c.beat === cue.beat ? undefined : 0))
        while (!side.slips && side.beat < cue.beat + 2.2) side.tick(play(side))
        expect(side.slips, `level ${level}, no ${cue.move} at beat ${cue.beat}`).toBe(1)
      }
    }
  }, 30_000)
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
    while (!side.back) side.tick(0)
    const slipped = side.beat
    while (side.back) side.tick(0)
    expect(slipped).toBeGreaterThan(side.beat)
    expect(starts[1] - side.beat).toBeGreaterThanOrEqual(LEAD)
    // Everything is there again, and the ride goes on as if nothing had happened.
    run(side, player())
    expect(side.result).toBe('won')
    expect(side.score(1)).toMatchObject({ slips: 1, got: side.score(1).of })
    expect(side.score(1).percent).toBeLessThan(100)
  })
  it('never loses the beat, not even when the tape runs back', () => {
    for (const level of [0, 1, 2] as const)
      for (const mark of marksOf(level))
        for (const wait of [0, 3.3, 9.6]) {
          const side = new Side(level, { mark })
          const play = player()
          // Rides along for a while and then takes the hands off.
          while (!side.back && !side.result) side.tick(side.beat < mark + wait ? play(side) : 0)
          if (side.result) continue
          const e = side.drain().find((o) => o.type === 'rewind')!
          let song = side.songBeat
          while (side.back > 1) {
            side.tick(0)
            expect(side.songBeat - song).toBeCloseTo(1 / beatTicks, 6)
            song = side.songBeat
          }
          // She is back on a beat, and the song jumps there to the same half of a bar.
          expect(Math.abs(song + 1 / beatTicks - e.at!)).toBeLessThan(1 / beatTicks)
          side.tick(0)
          expect([side.beat, side.songBeat]).toEqual([e.n, e.n].map((n) => expect.closeTo(n!, 5)))
          expect(Math.abs(e.at! - e.n!) % 2).toBe(0)
          // Not a long wait, and time to breathe before the first cue.
          expect(side.mark - e.n!).toBeGreaterThanOrEqual(LEAD)
          expect(side.mark - e.n!).toBeLessThan(LEAD + 2)
        }
  })
  it('puts everything that can be heard on the grid', () => {
    const early = (off: number) => {
      const side = new Side(1)
      const near: Record<string, number> = {}
      const seen: string[] = []
      const play = player(() => off)
      let cue: Cue | undefined
      while (!side.result) {
        side.tick(play(side))
        for (const e of side.drain()) {
          if (e.type === 'hit') cue = e.cue
          // Landing on the next beat, blows on the beat, the rail between two beats,
          // the notes in the air as sixteenths. In ticks beside the grid.
          const at = { land: cue && ['jump', 'gap', 'off'].includes(cue.move) ? cue.beat + 1 : undefined, kill: cue?.beat, grind: cue && cue.beat + 0.5 }[e.type as 'land']
          const spot = e.type === 'note' ? e.x / beatPx : at === undefined ? undefined : side.beat
          if (spot === undefined) continue
          const beside = Math.abs(spot - (at ?? Math.round(spot * 4) / 4)) * beatTicks
          // A second jump right after the first one: she never touched the road.
          if (e.type === 'land' && beside > 8) continue
          near[e.type] = Math.max(near[e.type] ?? 0, beside)
          seen.push(e.type)
        }
      }
      expect(seen.length).toBeGreaterThan(150)
      return near
    }
    for (const off of [-4, 0]) {
      const { land, kill, grind, note } = early(off)
      expect(land).toBeLessThan(3)
      expect(kill).toBeLessThan(1.5)
      expect(grind).toBeLessThan(1.5)
      expect(note).toBeLessThan(0.01)
    }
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
        let song = side.songBeat
        while (side.solo) {
          song = side.songBeat
          last = side.x
          side.tick(0)
          fastest = Math.max(fastest, (side.x - last) / speed)
          expect(side.x - last).toBeGreaterThan(speed * 0.99)
        }
        expect(fastest).toBeGreaterThan(1.8)
        expect(fastest).toBeLessThan(2.1)
        // The song follows with a jump over whole bars, on its next beat.
        expect(side.beat).toBeCloseTo(side.songBeat, 1)
        expect(side.songBeat - song).toBeCloseTo(long ? 12 : 8, 1)
        const leap = side.drain().find((e) => e.type === 'leap')!
        expect([leap.at! % 1, leap.n! - leap.at!]).toEqual([0, long ? 12 : 8])
        expect(leap.at! - song).toBeGreaterThan(0.1)
        expect(leap.at! - song).toBeLessThan(1.3)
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
          const ride = new Ride(legs[id], { bpm: songs[legs[id].song].bpm, players, level: 0, tapes: [], mercy })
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

// The test room of episode two: a hit on the beat is the bass of the song.
describe('fight', () => {
  // Presses a key so many ticks beside a beat, and tells what came of it.
  const at = (s: Brawl, beat: number, key: number, off = 0) => {
    const events: BrawlEvent[] = []
    const run = (until: number, keys: number) => {
      while (s.beat * fightTicks < until && !s.result) {
        s.tick(keys)
        events.push(...s.drain())
      }
    }
    run(beat * fightTicks + off - 0.5, 0)
    s.tick(key)
    events.push(...s.drain())
    run((beat + 0.45) * fightTicks, 0)
    return events
  }
  const types = (events: BrawlEvent[]) => events.map((e) => e.type)
  // The first guard stands before her, and nobody strikes before beat 15.
  const ready = (level: 0 | 1 | 2 = 1) => {
    const s = new Brawl({ level })
    while (s.beat < 12.6) s.tick(0)
    s.drain()
    return s
  }

  it('opens the bass for a hit on the beat, early or late', () => {
    for (const off of [-6, 0, 6]) {
      const s = ready()
      const events = at(s, 13, A, off)
      const swing = events.find((e) => e.type === 'swing')!
      // The bass and the blow belong to the beat, not to the finger.
      expect(Math.abs(swing.ahead * fightTicks + off), String(off)).toBeLessThan(1.6)
      expect(types(events)).toContain('land')
      expect(s.marks.get(13)).toBe(off ? 'hit' : 'exact')
    }
  })
  it('takes the next beat away after a press beside the beat', () => {
    const s = ready()
    expect(types(at(s, 13, A, windows.hit[1] + 5))).toContain('slip')
    expect(types(at(s, 14, A))).not.toContain('swing')
    expect(types(at(s, 15, B))).toContain('dodge')
  })
  it('ends four hits in a row with a throw', () => {
    const s = ready()
    // The dodge in between belongs to the row, it only does not count.
    const kinds = [A, A, B, A, A].map((key, i) => at(s, 13 + i, key).find((e) => e.type === 'swing')?.n)
    expect(kinds).toEqual([1, 2, undefined, 3, SERIES])
    expect(s.foes[0].thrown).toBe(true)
  })
  it('announces every blow two beats ahead, one guard at a time', () => {
    const s = new Brawl({ level: 2 })
    const told = new Map<number, number>()
    const struck: number[] = []
    let ticks = 0
    const play = pilot(bots.careful, 3)
    while (!s.result && s.t < 9000) {
      s.tick(play(s))
      if (s.fighting && s.hero.solo < 0) ticks++
      for (const e of s.drain()) {
        if (e.type === 'tell') {
          expect(told.has(e.foe!.due!)).toBe(false)
          expect(e.ahead).toBeGreaterThan(TELL - 0.1)
          told.set(e.foe!.due!, e.foe!.id)
        }
        if (e.type === 'blow') struck.push(Math.round(s.beat))
      }
    }
    expect(s.result).toBe('won')
    // About every fifth beat asks for a dodge, or there is nothing to decide.
    expect(ticks / fightTicks / struck.length).toBeLessThan(5.6)
    for (const beat of struck) expect(told.has(beat)).toBe(true)
  })
  it('hurts whoever hits instead of dodging, and gives volume for a dodge', () => {
    for (const [key, type] of [[A, 'hurt'], [B, 'dodge']] as const) {
      const s = ready()
      while (!s.foes.some((f) => f.mood === 'tell')) s.tick(0)
      s.hero.volume = 60
      const events = at(s, s.foes[0].due!, key)
      expect(types(events)).toContain(type)
      expect(s.hero.volume > 60).toBe(key === B)
    }
  })
  it('keeps the promise of a ring', () => {
    // He strikes on beats 15 and 19. On 18 a throw would be due, but his fist
    // is up already: it comes down first, and she throws him after the dodge.
    const play = (s: Brawl, keys: number[]) => keys.map((key, i) => at(s, 14 + i, key).find((e) => e.type === 'swing')?.n)
    const s = ready()
    expect(play(s, [A, B, A, A, A])).toEqual([1, undefined, 2, 3, SERIES - 1])
    expect([s.foes[0].mood, s.foes[0].due]).toEqual(['tell', 19])
    expect(types(at(s, 19, B))).toContain('dodge')
    expect(at(s, 20, A).find((e) => e.type === 'swing')?.n).toBe(SERIES)
    // And if he is gone all the same, the dodge was still the right answer.
    const other = ready()
    play(other, [A, B, A, A, A])
    other.foes[0].mood = 'gone'
    expect(types(at(other, 19, B))).toContain('dodge')
    expect(other.marks.get(19)).toBe('dodge')
  })
  it('goes on in the wave where she fell, with the same score', () => {
    const lost = fight(bots.beginner, 2, 1)
    expect(lost.result).toBe('lost')
    const s = new Brawl({ level: 2, past: lost, wave: lost.wave, beat: 44 })
    expect([s.wave, s.hero.volume, s.hurts, s.out]).toEqual([lost.wave, 100, lost.hurts, waves.slice(0, lost.wave).reduce((n, w) => n + w.sides.length, 0)])
  })
  it('is won by care, not by hammering', () => {
    expect(rate('careful', 1, 40).won).toBe(100)
    expect(rate('average', 1, 40).won).toBeGreaterThan(85)
    const beginner = rate('beginner', 1, 100).won
    expect(beginner).toBeGreaterThan(30)
    expect(beginner).toBeLessThan(70)
    for (const level of [0, 1, 2] as const) expect(rate('masher', level, 20).won).toBe(0)
    expect(rate('beginner', 0, 40).won).toBeGreaterThan(95)
  })
  it('has the song and the words that the rules count on', () => {
    const { bpm, first, tape, file, bass, round } = songs.brawl
    expect([bpm, first, round]).toEqual([FIGHT, 0, true])
    // The song and its bass have to be equally long, or they would drift apart
    // where the tape begins again. 160 and 96 kbit/s, see scripts/on-air-music.py.
    const seconds = [[file, 20_000], [bass, 12_000]].map(([f, rate]) => readFileSync(new URL(`../../public${f}`, import.meta.url)).length / Number(rate))
    for (const n of seconds) expect(Math.abs(n - (tape * 240) / bpm)).toBeLessThan(0.3)
    expect(ui.brawlWaves).toHaveLength(waves.length)
    expect(guards).toBe(16)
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
    // One mark per word is enough, «ё» carries its own, «нибудь» leans on the word before.
    for (const word of marked.flatMap(([, text]) => text.split(/[\s-]+/)))
      if (word !== 'нибудь' && (word.match(/[аеёиоуыэюя]/gi) ?? []).length > 1) expect(word).toMatch(/^[^\u0301]*[\u0301ё][^\u0301]*$/i)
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

describe('the first language', () => {
  it('comes from the browser, and is English where the games speak none of its languages', () => {
    expect(browserLang(['en-US', 'ru'])).toBe('en')
    expect(browserLang(['fr-FR', 'de-AT', 'en'])).toBe('de')
    expect(browserLang(['uk', 'ru-RU'])).toBe('ru')
    expect(browserLang(['fr'])).toBe('en')
  })
  it('gives way to the link and to an earlier choice, and nobody who has played before loses Russian', () => {
    const open = (search: string, stored: Record<string, string>) => {
      vi.stubGlobal('window', { location: { search }, localStorage: { getItem: (k: string) => stored[k] ?? null, setItem() {} } })
      vi.stubGlobal('localStorage', { getItem: (k: string) => stored[k] ?? null })
      vi.stubGlobal('navigator', { languages: ['en-GB'] })
      const lang = firstLang()
      vi.unstubAllGlobals()
      return lang
    }
    const played = { 'on-air.save': JSON.stringify(fresh()) }
    expect(open('', {})).toBe('en')
    expect(open('', played)).toBe('ru')
    expect(open('', { ...played, 'spielzeuge.lang': 'de' })).toBe('de')
    expect(open('?lang=ru', { 'spielzeuge.lang': 'de' })).toBe('ru')
    expect(open('?lang=xx', {})).toBe('en')
  })
})
