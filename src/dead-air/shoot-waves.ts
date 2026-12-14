import { rng, type Fx } from './engine'
import type { Escort, Pos } from './shoot-escort'

// Times below are simulation ticks. The formation, its warning and its
// entry coordinates are locked together even if no frame is drawn.
export type Arrival = Pos & { type: number; due: number; lane?: number }
export type Checkpoint = Pos & {
  center: number
  passed: number
  high: boolean
  half?: number
  branch?: number
  slot?: number
  plug?: number
  broken?: number
  alarm?: boolean
  windows?: number
  crew?: number
}
type Scout = Pos & { type: number; age: number; lane?: number; wind: number; aim: number }
type Shot = Pos & { owner: number; charged?: boolean }
type Launch = (type: number, x: number, y: number, lane?: number) => void
type Fan<T> = (position: T, angle: number, n: number, gap: number, speed: number) => void

// Each crossing has a different rhythm. Start with one front, then
// introduce an offset wing, then mix stationary fire with aimed dives.
// A flash always precedes a new arrival, including multiplayer wings.
type Shape = 'scout' | 'gun' | 'rush' | 'low' | 'line' | 'flank' | 'pair' | 'escort' | 'pincer' | 'turn'
type Cue = readonly [at: number, shape: Shape]
const rail: Cue[][] = [
  [
    [52, 'scout'],
    [114, 'low'],
    [168, 'flank'],
    [220, 'rush'],
    [275, 'escort'],
    [356, 'gun'],
    [411, 'scout'],
    [479, 'line'],
  ],
  [
    [60, 'pair'],
    [117, 'rush'],
    [168, 'low'],
    [230, 'flank'],
    [302, 'escort'],
    [373, 'line'],
    [443, 'turn'],
    [511, 'gun'],
  ],
  [
    [49, 'low'],
    [115, 'pair'],
    [182, 'flank'],
    [259, 'escort'],
    [324, 'low'],
    [385, 'turn'],
    [449, 'pincer'],
  ],
]
const canal: Cue[][] = [
  [
    [52, 'scout'],
    [123, 'gun'],
    [190, 'escort'],
    [261, 'pair'],
    [326, 'rush'],
    [403, 'line'],
    [469, 'pincer'],
  ],
  [
    [55, 'turn'],
    [115, 'rush'],
    [181, 'escort'],
    [257, 'line'],
    [331, 'pincer'],
    [406, 'gun'],
    [477, 'pair'],
  ],
  [
    [52, 'line'],
    [131, 'turn'],
    [199, 'escort'],
    [259, 'pincer'],
    [328, 'pair'],
    [392, 'rush'],
    [462, 'line'],
  ],
]

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x))
const deckY = [185, 197, 173]
export class Crossing {
  private dice: () => number
  private readonly sign: number[]
  private readonly e: Escort

  constructor(seed: number, e: Escort) {
    this.e = e
    this.dice = rng(seed ^ 0x497b3f42)
    this.sign = [0, 1, 2].map(() => (this.dice() < 0.5 ? -1 : 1))
  }

  private prepare(shape: Shape, time: number) {
    const e = this.e
    const v = e.vertical,
      a = e.section
    const side = this.sign[a]
    const n = e.crew.filter((p) => p.hp > 0).length
    const due = time + 43
    const launch = (type: number, loc: number, fix = false, late = 0) => {
      const offset = fix ? loc : loc + Math.round((this.dice() - 0.5) * (v ? 22 : 14))
      const lane = v ? clamp(offset, 169, 471) : clamp(offset, 151, 270)
      e.arrivals.push({ type, x: v ? lane : 660, y: v ? -16 : lane, due: due + late, lane: fix ? lane : undefined })
    }
    const barge = e.barge
    const bank = barge?.kind === 'med' ? -1 : barge?.kind === 'jet' ? 1 : side
    const top = deckY[a]
    switch (shape) {
      case 'scout':
        launch(0, v ? 320 + side * 47 : 236)
        break
      case 'gun':
        launch(1, v ? 320 - side * 97 : 218)
        break
      case 'rush':
        launch(2, v ? 320 + side * 63 : 251)
        break
      case 'low':
        launch(1, 269, true)
        break
      case 'flank':
        launch(0, top - 5, true)
        launch(0, 240, false, 17)
        break
      case 'line':
        // Both wings show exactly where they will go. In the canal
        // the wider opening points at the convoy's bank, not the player.
        if (v) {
          launch(1, 320 - bank * 117, true)
          launch(0, 320 + bank * 4, true, 8)
        } else {
          launch(1, 267, true)
          launch(0, top + 7, false, 19)
        }
        break
      case 'pair':
        launch(0, v ? 320 + side * 95 : 205)
        launch(2, v ? 320 - side * 108 : 261, false, 23)
        break
      case 'pincer':
        launch(2, v ? 208 : 204, true)
        launch(2, v ? 432 : 267, true, 10)
        launch(0, v ? 320 : 230, false, 34)
        break
      case 'turn':
        launch(1, v ? 320 + side * 74 : 205)
        launch(0, v ? 320 - side * 62 : 254, false, 31)
        break
      case 'escort':
        // The medical convoy draws a gunner from the opposite bank.
        // Freight draws two converging wings with no aimed artillery.
        if (v) {
          if (barge?.kind === 'med') {
            launch(1, 432)
            launch(0, 218, true, 39)
          } else if (barge?.kind === 'jet') {
            launch(2, 450, true)
            launch(2, 325, false, 28)
          } else {
            launch(1, 320 + side * 88)
            launch(2, 320 - side * 99, false, 30)
          }
        } else if (e.supply?.taken || e.crew.some((_, i) => e.onDeck(i))) {
          launch(2, top, true)
          launch(1, 245, false, 31)
        } else {
          launch(0, top, false)
          launch(1, 269, true, 27)
        }
    }
    if (n >= 2 && (shape === 'escort' || shape === 'rush' || shape === 'gun' || shape === 'flank'))
      launch(0, v ? 320 - bank * 138 : top + 10, true, 30)
    if (n >= 3 && (shape === 'escort' || shape === 'turn' || shape === 'line' || shape === 'pair'))
      launch(1, v ? 320 + bank * 102 : 224, false, 43)
  }

  private mark(pulses: { lane: number; delay: number }[], fx: (s: Fx) => void) {
    const e = this.e
    if (
      ![
        [90, 281],
        [61, 238, 435],
        [53, 265, 455],
      ][e.section].includes(e.age)
    )
      return
    const active = e.crew.filter((p) => p.hp > 0)
    if (active.length < 2) return
    // Lock the occupied lanes at the tell. The entire active phase
    // fits between shutters even for players at opposite screen edges.
    // Nearby ships share a warning. Stepping sideways is always enough.
    for (const p of active) if (!pulses.some((w) => Math.abs(p.x - w.lane) < 53)) pulses.push({ lane: p.x, delay: 58 })
    fx('brace')
  }
  advance(gates: Checkpoint[], spawn: Launch, fx: (s: Fx) => void, pulses: { lane: number; delay: number }[]) {
    // Once per obstacle. A quick attack sound precedes the nearest
    // exposed pilot by about 0.9s at cruising speed.
    for (const g of gates) {
      if (g.alarm || g.broken) continue
      const due = this.e.crew.some((p, i) => {
        if (p.hp <= 0 || g.passed & (1 << i)) return false
        const gap = this.e.vertical ? p.y - g.y : g.x - p.x
        return gap > 0 && gap < (this.e.vertical ? 115 : 185)
      })
      if (due) {
        g.alarm = true
        fx('brace')
      }
    }
    const e = this.e,
      a = e.section,
      u = e.age
    if (a >= 3) return
    const v = e.vertical
    const sheet = (v ? canal : rail)[a]
    for (const [at, shape] of sheet) if (at - u === 43) this.prepare(shape, e.time)
    for (let i = 0; i < e.arrivals.length; ) {
      const entry = e.arrivals[i]
      if (entry.due > e.time) {
        i++
        continue
      }
      spawn(entry.type, entry.x, entry.y, entry.lane)
      e.arrivals.splice(i, 1)
    }
    if (v) {
      // A late vote still leaves a readable path. The wide opening
      // follows the barge. The far one trades proximity for a free guard.
      this.mark(pulses, fx)
      const timings = [
        [143, 361],
        [110, 312, 487],
        [136, 334, 496],
      ][a]
      const k = timings.indexOf(u)
      if (k < 0) return
      const bank = e.barge?.kind === 'med' ? -1 : e.barge?.kind === 'jet' ? 1 : this.sign[a]
      const dual = k === 0 || (a === 2 && k === 1)
      const x = 320 + (dual ? bank * 91 : bank * (k === 1 ? -71 : 56))
      gates.push({
        x,
        center: x,
        y: -22,
        high: false,
        passed: 0,
        half: dual ? 55 : 56,
        branch: dual ? 640 - x : undefined,
        slot: [32, 27, 24][a],
      })
    } else {
      const events = [
        [49, 165, 326],
        [52, 219, 333],
        [41, 139, 287, 389],
      ][a]
      const k = events.indexOf(u)
      if (k < 0) return
      const high = a === 0 ? k === 1 : a === 1 ? k === 0 : k === 1 || k === 2
      gates.push({ x: 680, center: 0, y: high ? 224 : 263, high, passed: 0, plug: k === 1 || a > 0 ? 248 : undefined })
    }
  }
}

export function approach(g: Checkpoint) {
  g.y += 2.05
  if (g.branch === undefined) {
    g.x = g.center + 34 * Math.sin(g.y * 0.017)
  } else {
    const wave = Math.sin((g.y + 22) * 0.018)
    g.x = g.center + wave * 21
    g.branch = 640 - g.center - wave * 13
  }
}

// Low rail runners and canal columns follow their announced lane.
// Guns stop, sight along it, fire once, then leave. A focused round
// can interrupt their charge before they get the first shot away.
export function column<T extends Scout>(d: T, vertical: boolean, fan: Fan<T>) {
  if (d.lane === undefined) return false
  const diver = d.type === 2,
    gun = d.type === 1
  const release = diver ? 61 : gun ? 61 : 53
  d.aim = vertical ? Math.PI / 2 : Math.PI
  const speed = d.age > release ? (diver ? 4.8 : 2.55) : d.age < 32 ? (vertical ? 2.45 : 2.1) : 0
  if (vertical) d.y += speed
  else d.x -= speed * 1.55
  d.wind = d.age >= 26 && d.age < release ? release - d.age : 0
  if (!diver && d.age === release) fan(d, d.aim, vertical && gun ? 1 : 0, 0.235, vertical ? 3.05 : 4.22)
  return true
}

export function fuseAim(p: Pos, gates: Checkpoint[]) {
  const g = gates.find(
    (g) => g.plug !== undefined && !g.broken && g.x > p.x + 9 && g.x <= 640 && Math.abs(g.plug - p.y) < 42
  )
  return g?.plug === undefined ? undefined : clamp(((g.plug - p.y + 10) * 1.275) / (g.x - p.x), -0.82, 0.82)
}

export function releaseFuses(e: Escort, gates: Checkpoint[], rays: Shot[], fx: (s: Fx) => void) {
  for (const g of gates) {
    if (g.broken || g.plug === undefined || g.x > 640) continue
    let mask = 0
    for (const shot of rays)
      if (shot.charged && shot.owner >= 0 && Math.abs(shot.x - g.x) < 15 && Math.abs(shot.y - g.plug) < 25) {
        // A spent pulse continues as an ordinary shot. In particular it
        // cannot activate an unannounced second gate at the screen edge.
        shot.charged = false
        mask |= 1 << shot.owner
      }
    if (!mask) continue
    g.broken = e.time
    e.unlock(g, mask)
    fx('snap')
  }
}
