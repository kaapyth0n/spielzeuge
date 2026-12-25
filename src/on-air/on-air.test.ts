// @ts-expect-error Node runtime APIs are provided by Vitest, not the browser type target.
import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import atlas from './atlas.json'
import { bendOf, clearSeats, padless, padMask, seat } from './controls'
import { legs } from './levels'
import { Ride, SOLO } from './ride'
import { A, B } from './road/types'
import { copyOf, fresh, readSave, store } from './save'
import { beatPx, beats, beatTicks, BPM, Side, speed } from './side'
import { flutter } from './side-bike'
import { songs } from './sound'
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
    expect(odd).toMatchObject({ at: 'under', open: ['prologue', 'under'], level: 1, tape: 'graze', answers: {} })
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
  it('starts again at the last checkpoint under the bridge', () => {
    const side = new Side(0, 1)
    expect(side.beat).toBeCloseTo(64)
    expect(side.beat).toBeLessThan(beats)
  })
  it('lands every ramp under the bridge on the road', () => {
    const ramps = new Side(1).items.filter((o) => o.kind === 'ramp')
    expect(ramps.length).toBeGreaterThan(3)
    for (const ramp of ramps) {
      const side = new Side(1)
      side.x = ramp.x - 60
      const seen: string[] = []
      while (side.x < ramp.x + beatPx * 1.95) {
        side.tick(0)
        seen.push(...side.drain().map((e) => e.type))
      }
      expect(seen, `ramp at beat ${Math.round(ramp.x / beatPx)}`).toContain('land')
      expect(seen).not.toContain('splash')
    }
  })
  it('gives every note over a ramp to a rider who presses B on it', () => {
    const ramps = new Side(1).items.filter((o) => o.kind === 'ramp')
    // From ten ticks before the ramp to ten ticks after it, and never.
    const fly = (ramp: (typeof ramps)[number], press?: number) => {
      const side = new Side(1)
      side.x = ramp.x - 30 * speed
      const mine = side.items.filter((o) => o.kind === 'note' && o.x > ramp.x && o.x < ramp.x + beatPx * 2)
      const seen: string[] = []
      while (side.x < ramp.x + beatPx * 2.4) {
        side.tick(Math.round((side.x - ramp.x) / speed) === press ? B : 0)
        seen.push(...side.drain().map((e) => e.type))
      }
      return { notes: mine.filter((o) => !o.live).length, of: mine.length, seen }
    }
    for (const ramp of ramps) {
      const plain = fly(ramp)
      expect(plain.of).toBe(6)
      expect(plain.notes).toBeLessThan(5)
      expect(plain.seen).not.toContain('boost')
      for (const press of [-10, -5, -2, 1, 5, 9]) {
        const high = fly(ramp, press)
        expect(high.notes, `beat ${Math.round(ramp.x / beatPx)}, B at ${press}`).toBe(6)
        expect(high.seen.filter((e) => e === 'boost')).toHaveLength(1)
        expect(high.seen).toContain('land')
        expect(high.seen).not.toContain('splash')
      }
    }
  })
  it('is faster in the solo and still ends it on the beat of the song', () => {
    for (const long of [false, true])
      for (const at of [6, 21.4, 70.7, 101.3, 150.2]) {
        const side = new Side(1, 0, 100, long)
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
        expect(side.beat - side.t / beatTicks).toBeCloseTo(long ? 12 : 8, 1)
        expect(side.deckAt(side.x), 'road below').toBeTruthy()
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
    const { bpm, first, file, gain } = songs.under
    expect([bpm, first]).toEqual([BPM, 0])
    // 160 kbit/s, see scripts/on-air-music.py. The song must not start over on the way.
    const seconds = readFileSync(new URL(`../../public${file}`, import.meta.url)).length / 20_000
    expect(seconds).toBeGreaterThan((beats * 60) / BPM + 5)
    expect(gain).toBe(songs.chase.gain)
    // The only beats without a kick, `pulse` in the script checks the others.
    const met = new Side(1).items.filter((o) => o.kind !== 'note').map((o) => Math.round(o.x / beatPx))
    for (const beat of [31, 151, 183, 255]) expect(met).not.toContain(beat)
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
