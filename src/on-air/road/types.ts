// Everything the road renderer needs to know about a race. The rules live
// in ../ride.ts. Keep this folder free of imports from the old game.
export type { Lang } from '../../languages'

export const L = 1,
  R = 2,
  U = 4,
  D = 8,
  A = 16,
  B = 32
export type Fx = string

export function rng(seed: number) {
  let n = seed >>> 0
  return () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return n / 4294967296
  }
}

export const playerColors = ['#56fffa', '#ff57a5', '#ffcf43', '#9d80ff', '#ff6b3f', '#b6ff59']

export interface Driver {
  id: number
  human: boolean
  chassis: number
  // Station along the course, offset in road half-widths, speed per tick.
  s: number
  x: number
  vx: number
  v: number
  key: number
  pace: number
  place: number
  boost: boolean
  charge: number
  heat: number
  lock: number
  burst: number
  hit: number
  flash: number
  flight: number
  pitch: number
  jump: number
  jumpLine: number
  duck: boolean
  contact: number
  scrape: number
  swing: number
  passes: number
  trailing?: number
  rings: number
  cooling: number
  hotChannel: boolean
  ventUntil: number
  vents: number
  drift: number
  flip: number
  stunt: boolean
  draft: boolean
  chain: number
  best: number
  clean: number
  kick: number
  kickGrace: number
  kickUntil: number
  event: 'charge' | 'stunt' | 'skid' | 'close' | 'draft' | 'crash' | 'burn'
  call?: { type: 'ring' | 'miss' | 'jump' | 'ice' | 'duel' | 'contact' | 'tow'; until: number }
  arc?: import('./race-vault').Arc
  touch?: { tick: number; x: number; z: number; force: number }
  field?: { tick: number; s: number; x: number; impact?: number }
  water?: number
  towing?: number
  surfs?: number
  surfUntil?: number
  swell?: number
  apron?: number
  channel?: number
  curb?: number
  vault?: number
  rack?: number
  heading?: number
  slide?: number
  roll?: number
  slip?: number
  rail?: number
  pressure?: number
  dnfStation?: number
  settle?: number
  sideSlip?: number
  banked?: number
  impulse?: number
  exitUntil?: number
  arrived?: number
}

export interface Gate {
  s: number
  x: number
  type: 'pad' | 'block' | 'drone'
  phase?: number
}

// The sky of one ride. `dark` 0 is sunset, 1 is midnight; `dawn` 1 is sunrise.
export interface Mood {
  dark: [number, number]
  dawn: [number, number]
  rain: [number, number]
}

export interface Race {
  breakwater?: boolean
  mood?: Mood
  gates: Gate[]
  cars: Driver[]
  t: number
  finish: number
  course: (s: number) => number
}

export function driver(id: number, s: number, x: number, v = 0): Driver {
  return {
    id,
    human: false,
    chassis: id,
    s,
    x,
    vx: 0,
    v,
    key: 0,
    pace: 1,
    place: 1,
    boost: false,
    charge: 0,
    heat: 0,
    lock: 0,
    burst: 0,
    hit: 0,
    flash: 0,
    flight: 0,
    pitch: 0,
    jump: 0,
    jumpLine: 0,
    duck: false,
    contact: 0,
    scrape: 0,
    swing: 0,
    passes: 0,
    rings: 0,
    cooling: 0,
    hotChannel: false,
    ventUntil: 0,
    vents: 0,
    drift: 0,
    flip: 0,
    stunt: false,
    draft: false,
    chain: 0,
    best: 0,
    clean: 0,
    kick: 0,
    kickGrace: 0,
    kickUntil: 0,
    event: 'charge',
  }
}

const ease = (x: number) => {
  const t = Math.max(0, Math.min(1, x))
  return t * t * (3 - 2 * t)
}
export function sprintForce(r: Race, p: Driver) {
  const left = p.kickUntil - r.t
  return left > 0 && p.arrived === undefined && !p.hit ? ease((54 - left) / 8) * ease(left / 28) : 0
}
