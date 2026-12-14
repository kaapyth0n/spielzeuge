import type { Driver, Gate, Race } from './races'
import { A, B, D, L, R } from './engine'
import { forkNear, lip, target } from './race-switch'
import { firstPad, surfAt, swells } from './race-breakwater'
import type { SportAction } from './race-sport'

export type LinePlan = {
  style: number
  interval: number
  fork: number
  ramp: boolean
  action: SportAction
  rival: number
  line?: number
  shore?: number
  ride?: boolean
}

const bounded = (x: number, max = 0.714) => Math.max(-max, Math.min(x, max))
// Relaxing the wheel does not stop lateral movement. Approximate the
// remaining travel of the rear axle, the steering rack and the body.
const carry = (p: Driver) => p.vx * (p.flight > 1.82 ? 6 : 3.45) + 0.21 * (p.rack ?? 0) + 0.15 * (p.heading ?? 0)
const bend = (r: Race, s: number) => (r.course(s + 6) + r.course(s - 6) - 2 * r.course(s)) / 36
// Candidate wheel targets in road coordinates (1 unit = 6.3 m). Halfway
// lines deliberately leave space to pass outside the usual charge lanes.
// The probes cover 0.1–0.72 s, including time to turn off a draft.
const lanes = [-0.714, -0.563, -0.424, -0.309, -0.158, 0, 0.158, 0.309, 0.424, 0.563, 0.714]
const samples = [6, 13, 22, 32, 43]
const lift = 1,
  brakeHard = 2

function safeLine(r: Race, p: Driver, d: LinePlan, aim: number, g: Gate | undefined, boost: boolean) {
  const eta = g ? (g.s - p.s) / Math.max(0.7, p.v) : Infinity
  const start = p.x + carry(p)
  const flow = p.slide ?? 0
  const cost = lanes.map((x) => {
    const distance = Math.abs(x - aim)
    // Keep an escape route until braking distance. Once committed, a
    // safe gap beside the charge pad still beats running into a barrier.
    const pad = distance > 0.2 ? Math.min(2, 34 / eta) : 0
    return (
      distance * (eta < 54 ? 1.8 : 1.04) + pad + Math.abs(x - start) * 0.11 + Math.abs(x - (d.line ?? start)) * 0.31
    )
  })
  // Penalize both the intended line and where this car can actually
  // get to by the gate. Late changes across a block may be impossible.
  if (g && eta < 60) {
    const reach = Math.max(0, eta - 4) * 0.021
    for (const block of r.gates) {
      if (block.s !== g.s || block.type !== 'block') continue
      for (let i = 0; i < lanes.length; i++) {
        const projected = start + bounded(lanes[i] - start, reach) + flow * Math.min(eta, 12)
        const margin = Math.abs(projected - block.x)
        if (margin < 0.365) cost[i] += (0.37 - margin) * Math.min(125, 2420 / eta)
        if (Math.abs(lanes[i] - block.x) < 0.31) cost[i] += Math.min(7, 146 / eta)
      }
    }
  }
  let pace = 0,
    passing: Driver | undefined,
    tow: Driver | undefined
  const final = r.finish - p.s < 191
  const kicked = p.kick === 10 || p.kickUntil > r.t
  let inTraffic = false
  for (const q of r.cars) {
    const ds = q.s - p.s
    if (q === p || q.arrived !== undefined || ds > 39 || ds < -14 || Math.abs(q.flight - p.flight) > 1.35) continue
    const velocity = p.v - q.v
    const dx = q.x - p.x
    const closing =
      velocity + 0.125 * ((boost ? 1 : 0) - Number(q.boost)) + 0.09 * (Number(!!p.burst) - Number(!!q.burst))
    // Bank a sprint only if the nose should remain clear through the
    // last of the ten required ticks. Zero also farms charge mid-lap.
    const canDraft =
      final && !p.kickUntil && p.kick < 10 && ds > 8 && ds < 28 && ds - velocity * (13 - p.kick) > 6.8 && eta > 33
    const exit = kicked && ds > 0 && ds < 26
    if (
      ds > 8 &&
      ds < 27 &&
      (canDraft || (d.style === 2 && !final && ds > 15 && eta > 54 && closing < 0.18)) &&
      !exit &&
      Math.abs(dx) < 0.65
    ) {
      if (!tow || q.s < tow.s) tow = q
    }
    if (ds > 0 && (exit || (!canDraft && ds < 10.5 + Math.max(0, closing) * 38)) && Math.abs(dx) < 0.68) {
      if (!passing || q.s < passing.s) passing = q
    }
    if (ds > Math.max(12, 7 + Math.max(0, closing) * 46) && !exit) continue
    inTraffic = true
    const across = (q.slide ?? 0) + q.vx
    // Use observed motion. No access to other drivers’ steering inputs.
    // An angled 2.7 m car needs about 3.56 m of centre-to-centre space.
    for (const t of samples) {
      const gap = ds - (velocity + ((exit ? 0.45 : closing) - velocity) * Math.min(1, t / 26)) * t
      const room = Math.abs(gap)
      if (room > 9.2) continue
      const rival = bounded(q.x + across * Math.min(t, 14), 0.805)
      const urgency = Math.min(1, (9.2 - room) * 0.37) * (0.95 - t * 0.016) * (eta < 40 ? 0.49 : 0.88)
      const reach = 0.021 * Math.max(1, t - 5)
      for (let i = 0; i < lanes.length; i++) {
        const x = lanes[i]
        const here = start + bounded(x - start, reach) + flow * Math.min(t, 8)
        const separation = Math.abs(here - rival)
        const blocked = Math.max(0, 0.565 - separation)
        const crossed = (x - rival) * dx > 0 && Math.abs(dx) > 0.19 && room < 6.6
        cost[i] += urgency * (blocked * 6.6 + Number(crossed) * 1.3)
      }
    }
    // Preserve braking distance until an exit opens. Apply the strongest
    // constraint in the group. Lifting and braking also delay sprint ignition.
    if (ds > 0 && ds < 15 && Math.abs(dx) < 0.47) {
      const speed = Math.max(0, velocity)
      const projected = ds - speed * (9 + Math.max(0, 0.46 - Math.abs(dx)) * 22)
      if (projected < 5.4 && velocity > 0.055) pace = Math.max(pace, projected < 3.8 ? brakeHard : lift)
      else if (projected < 7.5 && boost && !q.boost) pace = Math.max(pace, lift)
    }
  }
  if (!inTraffic && !tow && !passing && eta > 55) return { aim, pace }
  let best = Infinity,
    line = aim
  for (let i = 0; i < lanes.length; i++) {
    const x = lanes[i]
    let score = cost[i]
    if (passing) {
      const spacing = Math.abs(x - bounded(passing.x + passing.vx * 9))
      score += Math.max(0, 0.575 - spacing) * (kicked || eta > 34 ? 6 : 1.55)
    } else if (tow) {
      score += Math.abs(x - tow.x) * (final ? 5 : 3)
    }
    if (score < best) {
      best = score
      line = x
    }
  }
  if (passing && d.action !== 'launch' && d.action !== 'cool' && d.action !== 'sprint') {
    d.rival = passing.id
    d.action = 'attack'
  } else if (tow && !passing && d.action === 'run') {
    d.rival = tow.id
    d.action = 'tow'
  }
  return { aim: line, pace }
}

// Read the lamps, pick a side once, and commit. Kai chases short
// launches, Ruta favours the dry charge streak. Zero dives for cooling
// or follows a wheel into a long wave. None can reserve an occupied lane.
function shoreLine(r: Race, p: Driver, d: LinePlan, g: Gate | undefined) {
  const section = swells.find((q) => q.start - p.s < 105 && q.end >= p.s)
  if (!section || (g && g.s < section.start)) return
  const { start, end, side } = section
  const peak = surfAt(Math.max(start, Math.min(end, p.s + 16)))!
  if (d.shore !== start) {
    d.shore = start
    let blocked = 0,
      draft = false
    for (const q of r.cars) {
      if (q === p || q.arrived !== undefined || q.s - p.s < -6 || q.s - p.s > 27) continue
      const x = side * q.x
      if (q.s - p.s > 12 && x > 0.24) draft = true
      else if (Math.abs(x) > 0.26) blocked += Math.sign(x)
    }
    const hot = p.heat > 44 && p.charge > 20
    const chase =
      d.style === 0
        ? peak.id !== 1 || r.league
        : d.style === 1
        ? false
        : draft || hot || peak.id === 1 || (r.league && p.place > 1)
    d.ride = blocked === 0 ? chase : blocked < 0
  }
  // In the fast class Kai can cut from the dry first pad onto the
  // back of the breaker, but only with a clear lane and a clean exit.
  if (r.league && d.style === 0 && !d.ride && peak.id === 0 && !p.hit && p.s > firstPad && p.s < firstPad + 13) {
    d.ride = !r.cars.some((q) => q !== p && q.arrived === undefined && q.s - p.s > -7 && q.s - p.s < 26 && q.x > p.x)
  }
  // At the neck of the S, an early crest can be traded across the
  // road for the *second* dry pad. No dive if a wheel is already there.
  if (
    p.swell === peak.id &&
    d.ride &&
    peak.id === 1 &&
    g &&
    g.s <= end &&
    g.s - p.s > 86 &&
    (r.league || d.style === 2)
  ) {
    const busy = r.cars.some(
      (q) => q !== p && q.arrived === undefined && q.s - p.s > -6 && q.s - p.s < 20 && q.x * side < 0
    )
    if (!busy) d.ride = false
  }
  // With the bonus banked, leave early enough for the next turn.
  if (p.swell === peak.id && (!g || g.s > end) && (g || p.s > end - 26)) return
  if (!d.ride) return -side * 0.56
  return side * peak.line
}

export function driveLine(r: Race, p: Driver, d: LinePlan, g: Gate | undefined, boost: boolean) {
  const pad = g && r.gates.find((t) => t.s === g.s && t.type === 'pad')
  const curve = bend(r, p.s)
  const f = forkNear(p.s)
  const fork = f && (!g || g.s >= f.entry) && p.s < f.entry + target + 12 ? f : undefined
  let aim = pad ? pad.x * 0.9 : bounded(p.x, 0.61)
  if (r.breakwater && !fork) {
    const target = shoreLine(r, p, d, g)
    if (target !== undefined) {
      aim = target
      if (p.water && !p.lock && p.heat < 86 && p.charge > 16 && (r.league || d.style === 0)) boost = true
    }
  }
  if (fork) {
    const at = p.s - fork.entry
    if (d.fork !== fork.entry) {
      d.fork = fork.entry
      const enough = p.charge > 53 && p.heat < 58
      d.ramp =
        d.style === 0 ||
        (d.style === 1 && fork.sign > 0 && enough) ||
        (d.style === 2 && (r.league || fork.sign < 0 || enough))
    }
    // If traffic forced us onto a different line, commit to the actual
    // route. Steer against the ramp before the lip takes the tyre load.
    if (at >= 0) d.ramp = !!p.jumpLine
    const turn = r.breakwater ? Math.max(-4, 6 - d.interval * 0.71) : lip - 6
    aim = fork.sign * (d.ramp ? (at < turn ? (r.breakwater ? 0.55 : 0.46) : -0.29) : -0.49)
    if (!d.ramp) {
      if (at < 0 && d.style === 1) boost = at > -81 && p.charge > 0 && !p.lock && p.heat < 86
      else if (at >= 0) boost = true
    }
    if (r.breakwater && r.league && d.ramp && at > -40 && at < lip && !p.lock && p.heat < 82 && p.charge >= 14)
      boost = true
    d.action = d.ramp ? 'launch' : 'cool'
  }
  let pace = 0
  if (!p.jumpLine && !p.cooling) {
    const line = safeLine(r, p, d, aim, g, boost)
    aim = line.aim
    pace = line.pace
  }
  d.line = aim
  const remaining = g ? g.s - p.s : Infinity
  const compensated = p.x + carry(p) + (p.slide ?? 0) * Math.min(7 + d.interval * 0.38, remaining / Math.max(0.62, p.v))
  const dx = aim - compensated
  const steer = Math.abs(dx) < 0.011 * d.interval + 0.008 ? 0 : dx < 0 ? L : R
  let brake = pace === brakeHard
  if (!fork && steer && !p.hit && p.v > 0.78) {
    const risk = d.style === 1 ? 0.26 : 0.48
    if (Math.abs(dx) > risk && dx * curve > 0 && Math.abs(curve) > 0.00017 && p.drift < 9) brake = true
  }
  return steer | (brake ? B : pace ? D : boost ? A : 0)
}
