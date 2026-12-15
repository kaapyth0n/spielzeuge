import { clamp } from './street-art'
import type { Fighter } from './street-fight'

// Everything here runs in the 60 Hz simulation. A client may miss the exact
// frame of impact, draw a frame twice, or switch renderers half-way through
// the throw without changing the landing, the sound cues, or the result.
export interface Fall {
  kind: 'throw' | 'sweep' | 'launch' | 'knockback' | 'pulse' | 'stagger'
  by?: number
  accent: number
  direction: number
  x: number
  y: number
  z: number
  distance: number
  drift: number
  lift: number
  duration: number
  height: number
  pivot: number
}

export interface Ending {
  plant?: boolean
  offer?: import('./ring-offer').Offer
  kind: 'round' | 'advance' | 'tape' | 'down' | 'timeout' | 'draw'
  length: number
  target?: Fighter
  timed: boolean
  offset: number
}

export function ease(a: number, b: number, t: number) {
  const x = clamp((t - a) / (b - a), 0, 1)
  return x * x * (3 - 2 * x)
}

export function knockDown(g: Fighter, by: Fighter | undefined, unit: number, offset: number, field: Fighter[]) {
  const skill = by?.skill
  const heavy = by?.swing?.counter || by?.swing?.move === 'kick' || by?.swing?.move === 'dash' || skill === 'elbow'
  const kind = !by
    ? 'pulse'
    : skill === 'throw'
    ? 'throw'
    : skill === 'sweep'
    ? 'sweep'
    : skill === 'uppercut' || (skill === 'super' && by.id === 1) || g.z > 18
    ? 'launch'
    : heavy
    ? 'knockback'
    : 'stagger'
  const throwing = kind === 'throw'
  const direction = by ? by.dir : -g.dir
  const weight = g.id === 5 ? 1.23 : 1
  const edge = 49 * unit * weight
  const pivot = by?.x ?? g.x
  const [ticks, height, push] = {
    throw: [22, 88, -73],
    sweep: [15, 11, 34],
    launch: [26, 59, 52],
    knockback: [19, 28, 63],
    pulse: [18, 19, 29],
    stagger: [17, 7, 37],
  }[kind]
  const end = clamp((throwing ? pivot : g.x) + (direction * push * unit) / weight, edge, 640 - edge)
  // If a second guard is thrown into the same patch of ground, carry
  // the glancing impact into the neighbouring strip of wet paving. Never
  // displace players who may be waiting for a teammate to revive them.
  let drift = 0
  if (g.ai && g.id >= 3) {
    const near = field.filter(
      (f) => f !== g && !f.hp && Math.abs((f.fall ? f.fall.x + f.fall.distance - offset : f.x) - end) < 84
    )
    if (near.length) {
      const lane = [0, -16, 16, -24, 24].find(
        (dy) =>
          g.y + dy > 232 &&
          g.y + dy < 329 &&
          near.every((f) => Math.abs(g.y + dy - (f.fall ? f.fall.y + f.fall.drift : f.y)) > 14)
      )
      drift = lane ?? 0
    }
  }
  g.fall = {
    kind,
    direction,
    by: by?.index,
    accent: by?.id ?? g.id,
    x: g.x + offset,
    y: g.y,
    z: g.z,
    pivot: pivot + offset,
    distance: end - g.x,
    drift,
    lift: (height * unit) / weight,
    height: (skill === 'sweep' ? 13 : skill === 'uppercut' ? 74 : throwing ? 42 : 60) * unit * weight,
    duration: ticks + Math.min(7, Math.floor(g.z / 15)),
  }
  g.death = g.vx = g.vz = g.safe = g.stun = g.juggle = g.stand = 0
  g.grabbed = g.swing = g.skill = g.call = undefined
  g.run = g.guard = g.touched = false
  g.dir = -direction
}

// Position is anchored to the block, not to the camera. The last centimetres
// of horizontal travel happen after the shoulders touch down.
export function settle(f: Fighter, offset: number) {
  f.death++
  const d = f.fall
  if (!d) return false
  const t = f.death
  const p = Math.min(1, t / d.duration)
  const slide = ease(d.duration, d.duration + 9, t)
  const oldX = f.x,
    oldZ = f.z
  f.y = d.y + d.drift * ease(0.24, 1, p)
  const release = d.kind === 'throw' ? ease(1, 18, t) : 1 - (1 - p) ** 2
  f.x = d.x - offset + d.distance * (release * 0.87 + 0.13 * slide)
  if (d.kind === 'throw') {
    const arc = ease(0, 8, t) * (1 - ease(8, 18, t))
    f.x += (d.pivot - d.x - d.distance * 0.87 * ease(1, 18, 8)) * arc
  }
  const bounce = Math.sin(Math.PI * clamp((t - d.duration) / 7, 0, 1))
  f.z =
    t < d.duration ? (1 - p) * d.z + 4 * p * (1 - p) * d.lift : Math.max(0, bounce * (d.kind === 'launch' ? 3.2 : 1.55))
  if (t >= d.duration + 7) f.z = 0
  f.vx = f.x - oldX
  f.vz = f.z - oldZ
  return t === d.duration
}

// Give a committed move its follow-through. No input, AI or collision check
// may spend charge or score an extra hit during the decision.
export function followThrough(f: Fighter, unit: number) {
  f.run = f.guard = f.touched = false
  f.safe = 0
  if (f.stun) f.stun--
  if (f.juggle) f.juggle--
  f.grabbed = undefined
  if (f.z || f.vz > 0) {
    f.z = Math.max(0, f.z + f.vz)
    f.vz = f.z ? f.vz - 0.65 : 0
  }
  f.vx *= 0.8
  if (Math.abs(f.vx) > 0.01) f.x = clamp(f.x + f.vx, 31 * unit, 640 - 31 * unit)
  const s = f.swing
  if (!s) return
  const at = ++s.tick - s.wind
  if (f.skill === 'throw' && at === 25 && s.landed) f.dir *= -1
  if (at < 0 || s.tick >= s.length || (f.skill === 'super' && at < 20 && at % 10 >= 5)) f.swing = f.skill = undefined
}
