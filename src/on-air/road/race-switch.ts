import { A, L, R, type Fx } from './types'
import type { Driver, Race } from './types'
import { vault } from './race-vault'
import { besideRamp } from './race-tyres'

export const forks = [
  { entry: 1520, sign: -1 },
  { entry: 2990, sign: 1 },
]
export const lip = 20,
  target = 82,
  runout = 122
export const centre = 0.32
export const grade = 0.09
// The ring over the jump: its middle, its height above the road and how far
// beside the middle still counts.
export const hoop = { x: 0.5, y: 4.97, wide: 0.29 }
export function roadWorks(race: Race) {
  // Clear a braking zone on both sides. A ramp and a submerged cooling gutter
  // are physical routes, not extra pads stacked on a random obstacle.
  race.gates.splice(
    0,
    race.gates.length,
    ...race.gates.filter((g) => !forks.some((f) => g.s > f.entry - 86 && g.s < f.entry + runout + 85))
  )
  for (const f of forks) {
    race.gates.push({ s: f.entry, x: 0, type: 'block' }, { s: f.entry, x: f.sign * 0.64, type: 'pad' })
  }
  race.gates.sort((a, b) => a.s - b.s)
}
export const forkNear = (s: number) => forks.find((f) => s > f.entry - 138 && s < f.entry + runout)
type RadioCall = NonNullable<Driver['call']>['type']
function call(p: Driver, t: number, type: RadioCall, len = 46) {
  p.call = { type, until: t + len }
}
type Beep = (s: Fx) => void
// The tapered kerb starts before the split. Commit at the front
// wheels, while there is still room to feed a marginal car onto the
// climbing lane. A car already on the flat side cannot enter underneath.
export function guideFork(p: Driver) {
  const fork = forkNear(p.s)
  if (!fork) return
  const d = p.s - fork.entry
  if (d < -19 || d > lip + 1.6) {
    p.channel = p.curb = p.apron = 0
    return
  }
  const sign = fork.sign
  const x = p.x * sign
  if (!p.channel) {
    p.channel = x > 0.127 ? sign : -sign
    p.curb = p.channel * p.x
  }
  if (p.channel === sign) {
    if (d >= lip) {
      p.curb = -1
      return
    }
    p.curb = Math.min(0.276, (p.curb ?? x) + 0.027)
    if (x < 0.31) p.vx = sign * Math.max(-0.002, p.vx * sign)
  } else {
    p.curb = Math.min(0.08, (p.curb ?? -x) + 0.027)
    if (d > -5.9) p.apron = sign
  }
}
export function launchLane(race: Race, p: Driver, before: number, fx: Beep, hot = p.heat >= 60 || p.lock > 0) {
  const fork = p.arc ? forks.find((f) => f.entry === p.arc!.entry) : forkNear(before)
  if (!fork) return
  const d = p.s - fork.entry
  const sign = fork.sign
  if (d > lip + 1.6) p.apron = 0
  if (d < 0) {
    // Commit at the nose. A failed gate still costs speed but can never
    // cause a car to disappear under the rising deck.
    if (d >= -3.85) {
      if (!p.apron && !p.channel && p.x * sign <= besideRamp(p, sign)) p.apron = sign
      p.pitch = p.apron ? 0 : Math.atan((grade * Math.max(0, d + 3.65)) / 3.65)
    }
    return
  }
  if (before < fork.entry && !p.jumpLine) p.pitch = 0
  if (before < fork.entry) {
    if (!p.apron && p.x * sign > besideRamp(p, sign)) {
      p.jumpLine = sign
      call(p, race.t, 'jump')
      if (p.human) fx('jump')
    } else {
      p.apron = sign
      if (p.dnfStation !== undefined || p.x * sign >= -0.264) return
      p.cooling = 1
      p.hotChannel = hot && !p.hit
      call(p, race.t, 'ice')
      p.lock = 0
      p.heat = 0
      if (p.human) fx('boost')
    }
  }
  if (p.cooling && p.dnfStation === undefined) {
    if (d < 90 && p.x * sign < -0.25) {
      p.cooling++
      p.charge = Math.min(100, p.charge + 0.82)
      p.heat = Math.max(0, p.heat - 2.35)
      p.v += 0.0065
    } else {
      // A full hot pass converts the temperature drop into a launch.
      // Cutting the corner still lets you cool down, but loses that exit.
      if (p.hotChannel && p.cooling > 32 && d >= 90 && p.x * sign < -0.25 && !p.hit) {
        p.vents++
        p.ventUntil = race.t + 48
        p.burst = Math.max(p.burst, 109)
        p.v = Math.max(p.v, 1.61)
        call(p, race.t, 'ice', 48)
        if (p.human) fx('splash')
      } else if (p.cooling > 32) p.burst = Math.max(p.burst, 34)
      p.hotChannel = false
      p.cooling = 0
    }
  }
  if (!p.jumpLine) return
  if (d < lip) {
    // The lip banks the car toward the centre of its lane over time.
    if (before >= fork.entry && p.x * sign < 0.38 && (!race.breakwater || d < lip - 6)) {
      p.x += sign * Math.min(0.015, 0.38 - p.x * sign)
      p.vx = sign * Math.max(-0.002, p.vx * sign)
    }
    p.flight = d * grade
    p.pitch = Math.atan(grade)
    return
  }
  if (race.breakwater) {
    if (!vault(p, race.t, fork.entry, lip, grade)) {
      if (d < target) call(p, race.t, 'miss', 33)
      if (p.human) fx('select')
      return
    }
  } else if (d < runout) {
    const u = (d - lip) / (runout - lip)
    p.flight = lip * grade * (1 - u) + 14.4 * u * (1 - u)
    const slope = (14.4 * (1 - 2 * u) - lip * grade) / (runout - lip)
    // Settle flat over the length of the car, before the front tyres
    // would clip the asphalt during a nose-down landing.
    const pitch = Math.atan(Math.max(-p.flight * 0.209, grade + (slope - grade) * Math.min(1, (d - lip) * 0.16)))
    p.pitch = Math.max(p.pitch - 0.033, pitch)
  } else {
    p.jumpLine = p.flight = p.pitch = 0
    if (p.human) fx('select')
    return
  }
  if (p.dnfStation === undefined && before < fork.entry + target && d >= target) {
    // On Breakwater the ring intersects the actual flight path.
    // Sunset keeps its original arcade line and club ghosts.
    const x = p.x + sign * centre
    const scores = race.breakwater ? Math.hypot(x * 6.3, p.flight + 0.72 - 4.97) < 2.21 : Math.abs(x) < 0.31
    if (scores) {
      p.rings++
      p.burst = 149
      if (!race.breakwater) p.v = Math.max(1.67, p.v)
      p.charge = Math.min(100, p.charge + 24)
      call(p, race.t, 'ring', 70)
      if (p.human) fx('coin')
    } else call(p, race.t, 'miss', 33)
  }
}

// A passing car needs a real gap. At racing speed a square rear hit carries
// the leading car forward. A boosted overtake off the bumper takes the gap.
export { paintTrade } from './race-contact'

export function driverPlan(race: Race, p: Driver, rank: number, mask: number) {
  const jump = forkNear(p.s)
  const close = race.cars.find(
    (o) => o !== p && o.arrived === undefined && o.s - p.s > 0 && o.s - p.s < 14 && Math.abs(o.x - p.x) < 0.32
  )
  let aim: number | undefined
  if (jump && p.s > jump.entry - 81) {
    const d = p.s - jump.entry
    const ramp = rank === 0 || (rank === 1 && jump.sign > 0 && p.heat < 66)
    if (d < lip) aim = jump.sign * (ramp ? (race.breakwater && d > 5 ? -0.33 : 0.6) : -0.6)
    else if (d < target) aim = jump.sign * (ramp ? -0.29 : -0.6)
    if (!ramp && d > 0 && d < 81) mask |= A
    if (ramp && d > lip) mask &= ~A
  } else if (close && p.v > close.v && !p.contact) {
    // Leader spends charge in traffic. The second racer protects the inside
    // of the corner. The third actively seeks a clean slipstream.
    if (rank === 0 && p.charge > 26 && p.heat < 72) mask |= A
    else if (rank === 1) aim = close.x + (close.x < 0 ? 0.42 : -0.42)
    else if (p.v - close.v > 0.15 && p.charge > 26 && p.heat < 66) mask |= A
  }
  if (aim !== undefined) {
    const diff = aim - p.x - 3 * p.vx
    mask &= ~(L | R)
    if (Math.abs(diff) > 0.048) mask |= diff < 0 ? L : R
  }
  return mask
}
