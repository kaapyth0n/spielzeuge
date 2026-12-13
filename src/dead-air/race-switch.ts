import { A, L, R, type Fx } from './engine'
import { clamp, type Driver, type Race } from './races'

export const forks = [
  { entry: 1520, sign: -1 },
  { entry: 2990, sign: 1 },
]
export const lip = 20,
  target = 82,
  runout = 122
export const centre = 0.32
export const grade = 0.09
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
export function launchLane(race: Race, p: Driver, before: number, fx: Beep, hot = p.heat >= 60 || p.lock > 0) {
  if (p.scrape > 0) p.scrape--
  if (p.contact > 0) p.contact--
  p.swing *= 0.89
  const fork = forkNear(before)
  if (!fork) return
  const d = p.s - fork.entry
  if (d < 0) return
  const sign = fork.sign
  if (before < fork.entry) {
    if (p.x * sign > 0.264 && p.hit === 0) {
      p.jumpLine = sign
      call(p, race.t, 'jump')
      if (p.human) fx('jump')
    } else if (p.x * sign < -0.264) {
      p.cooling = 1
      p.hotChannel = hot && !p.hit
      call(p, race.t, 'ice')
      p.lock = 0
      p.heat = 0
      if (p.human) fx('boost')
    }
  }
  if (p.cooling) {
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
    p.x = sign * Math.max(p.x * sign, 0.38)
    p.flight = d * grade
    p.pitch = Math.atan(grade)
  } else if (d < runout) {
    const u = (d - lip) / (runout - lip)
    p.flight = lip * grade * (1 - u) + 14.4 * u * (1 - u)
    p.pitch = Math.atan((14.4 * (1 - 2 * u) - lip * grade) / (runout - lip))
    if (before < fork.entry + target && d >= target) {
      // The centre of the airborne ring sits over the inside lane. The
      // pilot must deliberately steer away from the ramp in mid-air.
      if (Math.abs(p.x + sign * centre) < 0.31) {
        p.rings++
        p.burst = 149
        p.v = Math.max(1.67, p.v)
        p.charge = Math.min(100, p.charge + 24)
        call(p, race.t, 'ring', 70)
        if (p.human) fx('coin')
      } else call(p, race.t, 'miss', 33)
    }
  } else {
    p.jumpLine = p.flight = p.pitch = 0
    if (p.human) fx('select')
  }
}

// A passing car needs a real gap. At racing speed a square rear hit carries
// the leading car forward. A boosted overtake off the bumper takes the gap.
// Separate in road coordinates, never change the order dictated by camera.
export function paintTrade(race: Race, fx: Beep) {
  for (const a of race.cars)
    for (const b of race.cars) {
      if (
        b.id <= a.id ||
        a.arrived !== undefined ||
        b.arrived !== undefined ||
        race.relay?.crew[a.id]?.docked ||
        race.relay?.crew[b.id]?.docked ||
        Math.abs(a.s - b.s) > 4.47 ||
        Math.abs(a.x - b.x) > 0.361 ||
        Math.abs(a.flight - b.flight) > 1.24
      )
        continue
      const front = a.s > b.s || (a.s === b.s && a.v > b.v) ? a : b
      const back = front === a ? b : a
      const sign = Math.sign(back.x - front.x) || (front.x > 0 ? -1 : 1)
      const headOn = Math.abs(back.x - front.x) < 0.221 && front.s - back.s > 2.65
      if (headOn) {
        const room = 4.47 - (front.s - back.s)
        back.s -= Math.min(back.v * 0.65, room)
      } else {
        // Shoulders bound the pair's midpoint, so players never get pinned.
        const mid = clamp((back.x + front.x) * 0.5, -0.629, 0.629)
        front.x = mid - sign * 0.181
        back.x = mid + sign * 0.181
        front.vx -= sign * 0.004
        back.vx += sign * 0.004
      }
      if (a.contact || b.contact) continue
      const attack = (back.boost || back.burst > 0) && !back.hit && back.v > front.v + 0.036
      back.contact = front.contact = 27
      if (attack) {
        const clear = Math.abs(front.x + sign * 0.39) < 0.81 ? sign : -sign
        back.x = clamp(front.x + clear * 0.365, -0.81, 0.81)
        back.vx = clear * 0.016
        back.swing = clear * 0.075
        front.swing = -clear * 0.081
        back.passes++
        if (race.relay && back.human && front.human) race.relay.draft(race, back, front)
        else front.v *= 0.96
        back.burst = Math.max(back.burst, 32)
        call(back, race.t, 'duel')
        if (back.human) fx('boost')
      } else if (headOn) {
        back.v = Math.min(back.v, front.v * 0.88)
        front.v += 0.035
        back.vx = sign * 0.013
        back.swing = sign * 0.063
        call(back, race.t, 'contact', 25)
      } else {
        back.v *= 0.984
        front.v *= 0.984
        back.swing = sign * 0.086
        front.swing = -sign * 0.086
      }
      back.scrape = front.scrape = 15
      if (!attack && (back.human || front.human)) fx('hit')
    }
}

export function driverPlan(race: Race, p: Driver, rank: number, mask: number) {
  const jump = forkNear(p.s)
  const close = race.cars.find(
    (o) => o !== p && o.arrived === undefined && o.s - p.s > 0 && o.s - p.s < 14 && Math.abs(o.x - p.x) < 0.32
  )
  let aim: number | undefined
  if (jump && p.s > jump.entry - 81) {
    const d = p.s - jump.entry
    const ramp = rank === 0 || (rank === 1 && jump.sign > 0 && p.heat < 66)
    if (d < lip) aim = jump.sign * (ramp ? 0.6 : -0.6)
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
