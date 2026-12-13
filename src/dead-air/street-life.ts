import type { Gesture } from './actors'
import { clamp, dist, lineOfSight, open, pt, type Point } from './port'
import { rounds, destinations } from './street-rounds'
import type { Tide } from './tide'
export { bases, destinations } from './street-rounds'

export type Neighbour = Point & {
  id: number
  look: number
  yaw: number
  pace: number
  pose: Gesture
  work: boolean
  gaze?: Point
  /** -1 between stops, 0 home, 1 rounds, 2/3 work locations. */
  stop: number
  choice: number
}
type Worker = Neighbour & {
  progress: number
  goal: number
  dwell: number
  paceAlong: number
  attention: number
  aside?: Point
  lane?: number
  hold: number
  salute: number
}
const face = (a: Point, b: Point) => Math.atan2(b.x - a.x, b.z - a.z)
const arc = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
const packed = 9
const states = new WeakMap<Tide, { time: number; street: number; data: number[]; list: Worker[] }>()

// A short dodge may leave the pavement centre line. Keep it within the
// protected margin of each block, off the ring road and clear of doorways.
function walkway(id: number, q: Point) {
  const { x, z } = q
  if (!open(x, z, false, 0.38)) return false
  if (id === 0) {
    // The Works. Keep the vehicle bend, two market challengers and
    // the three stools of Lada's party clear, including on old saves.
    if (x > -3.49 || x < -38.94 || z < 47.28 + clamp((-x - 35.5) * 0.25, 0, 0.46)) return false
    if (x > -16.5 && x < -11.5 && z > 48.5) return false
    if (
      z > 48.2 &&
      x < -30 &&
      x > -34.42 &&
      (Math.hypot(x + 31, z - 49) < 0.76 ||
        Math.hypot(x + 32.42, z - 49.04) < 0.8 ||
        Math.hypot(x + 33.36, z - 49.42) < 0.8)
    )
      return false
  }
  // The clinic may be full of patients even before the courier arrives.
  if (
    id === 1 &&
    (z < -40.65 ||
      x < -37.9 ||
      z > -18.1 ||
      (x < -29.53 && z > -38.85) ||
      Math.hypot(x + 29.53, z + 37.86) < 0.99 ||
      Math.hypot(x + 28.8, z + 37.17) < 0.99)
  )
    return false
  // Outside the market and dock the ring road curves towards the quay.
  if (id > 1) {
    const u = Math.abs(x)
    if (u > 84.69 || Math.abs(z) < 17.81 + Math.max(0, u - 83.62) * 1.32) return false
  }
  return true
}

// Keep a bad movement sample local. The caller retains the story and
// installed equipment even when a route has to be restarted.
export function readDaywalk(value: unknown): number[] {
  if (!Array.isArray(value) || value.length !== packed * rounds.length) return []
  for (const [id, r] of rounds.entries()) {
    const [s, goal, dwell, choice, x, z, yaw, pace, salute] = value.slice(id * packed, (id + 1) * packed)
    if (![s, goal, dwell, choice, x, z, yaw, pace, salute].every(Number.isFinite)) return []
    if (s < 0 || s > r.length || Math.abs(yaw) > Math.PI + 0.001 || pace < 0 || pace > 2.65) return []
    if (!Number.isInteger(goal) || goal < 0 || goal > 3 || !Number.isInteger(choice) || choice < 0 || choice > 3)
      return []
    if (salute < 0 || salute > 1.17 || dwell < -1 || dwell > 60 || (dwell >= 0 && s !== r.stops[goal])) return []
    if (!walkway(id, { x, z }) || dist({ x, z }, r.walk(s)) > 2.18) return []
  }
  return value.slice()
}
function restore(id: number, data: number[]): Worker {
  const path = rounds[id]
  const [
    progress = path.stops[0],
    goal = 0,
    dwell = [14, 5, 8, 4][id],
    choice = 0,
    savedX,
    savedZ,
    yaw,
    pace = 0,
    salute = 0,
  ] = data.slice(packed * id)
  const start = path.walk(progress)
  return {
    x: savedX ?? start.x,
    z: savedZ ?? start.z,
    progress,
    goal,
    dwell,
    choice,
    id,
    salute,
    look: id + 16,
    yaw: yaw ?? face(start, path.look[0]),
    pace,
    paceAlong: pace,
    hold: 0,
    attention: 0,
    pose: 'idle',
    work: false,
    stop: -1,
  }
}

// Each round has a home, a daytime stop and two job sites. A decision sets
// the next destination, never the current position. Return trips keep the
// service alive after the first delivery.
function nextJob(g: Tide, n: Worker) {
  const p = g.p
  const hour = (18 + (p.clock * 12) / 230) % 24
  if (n.choice >= 2) {
    if (n.goal !== n.choice) return n.choice
    return (hour < 5 || hour > 21) && n.id !== 0 ? 1 : 0
  }
  if (n.goal !== 0) return 0
  switch (n.id) {
    case 0:
      return (p.victory & 1 || p.saved & 1) && hour < 18 ? 2 : 1
    case 1:
      return p.power & 16 || hour < 6 ? 3 : 1
    case 2:
      return p.saved || hour > 20 || hour < 5 ? 2 : 1
    default:
      return p.saved & 4 || hour < 17 ? 3 : 1
  }
}

function normalAt(path: (typeof rounds)[number], s: number) {
  const a = path.walk(Math.max(0, s - 0.93)),
    b = path.walk(Math.min(path.length, s + 0.93))
  const magnitude = Math.max(0.001, dist(a, b))
  return pt((b.z - a.z) / magnitude, (a.x - b.x) / magnitude)
}

// A bend can hide a lamp, a row of evacuees or a rather narrow kerb.
// Probe the short stretch on both sides only when choosing how to pass.
function passingSide(n: Worker, p: Point, offset: number) {
  const path = rounds[n.id],
    goal = path.stops[n.goal]
  const job = destinations[n.id][n.choice - 2]
  let best = -Infinity,
    side = 1
  for (const sign of [-1, 1]) {
    let margin = 1.18
    for (let i = 0; i < 19; i++) {
      const s = n.progress + clamp(goal - n.progress, -0.2 * i, 0.2 * i)
      const q = path.walk(s),
        gap = dist(q, p)
      if (gap < margin) {
        const normal = normalAt(path, s)
        let space = gap
        for (let j = 1; j <= 7; j++) {
          const r = sign * 0.145 * j
          const a = pt(q.x + normal.x * r, q.z + normal.z * r)
          if (!walkway(n.id, a) || dist(a, job) < 0.92) break
          space = Math.max(space, dist(p, a))
        }
        margin = Math.min(margin, space)
      }
      if (s === goal) break
    }
    const score = margin - 0.15 * sign * offset
    if (score > best) {
      best = score
      side = sign
    }
  }
  return side
}

// A worker on a delivery looks a couple of steps ahead of the feet.
// Offset the walking line instead of asking the player to leave the way.
// Once chosen, the side is held for the whole pass, even around a bend.
function bypass(g: Tide, n: Worker): Point | undefined {
  const path = rounds[n.id],
    p = g.p,
    s = n.progress
  const centre = path.walk(s),
    distance = dist(p, centre)
  if (distance >= 2.36) {
    n.lane = undefined
    return
  }
  const { x, z } = normalAt(path, s)
  const offset = x * (p.x - centre.x) + z * (p.z - centre.z)
  const forward = (x * (p.z - centre.z) - z * (p.x - centre.x)) * Math.sign(path.stops[n.goal] - s)
  const reach = forward < 0 ? 1.38 : 2.36
  const t = clamp((reach - distance) / (reach - 0.42), 0, 1)
  const shift = Math.max(0, (p.ride ? 1.54 : 1.22) - Math.abs(offset) * 0.78) * t * t * (3 - 2 * t)
  if (shift < 0.008) {
    n.lane = undefined
    return
  }
  n.lane ??= passingSide(n, p, offset)
  // Clip the offset against the near kerb. A binary search avoids
  // several centimetres of lateral wobble as the desired gap changes.
  for (const sign of [n.lane, -n.lane]) {
    let low = 0,
      high = shift,
      best: Point | undefined
    for (let i = 0; i < 7; i++) {
      const amount = i === 0 ? high : (low + high) * 0.5
      const q = pt(centre.x + x * amount * sign, centre.z + z * amount * sign)
      if (
        !walkway(n.id, q) ||
        !walkway(n.id, pt((n.x + q.x) / 2, (n.z + q.z) / 2)) ||
        dist(q, destinations[n.id][n.choice - 2]) < 0.92
      ) {
        high = amount
      } else {
        low = amount
        best = q
        if (!i) break
      }
    }
    if (best) return best
  }
}

function approach(g: Tide, n: Worker) {
  const p = g.p
  const x = p.x - n.x,
    z = p.z - n.z
  const horizon = clamp(-(x * g.vx + z * g.vz) / Math.max(0.1, g.speed ** 2), 0, p.ride ? 1.36 : 0.76)
  const dx = x + g.vx * horizon,
    dz = z + g.vz * horizon
  const safe = p.ride ? 2.16 : 1.26
  if (Math.hypot(dx, dz) > safe + 0.1) return
  const road = rounds[n.id]
  const centre = road.walk(n.progress)
  const onward = road.walk(clamp(n.progress + Math.sign(road.stops[n.goal] - n.progress) * 1.48, 0, road.length))
  let score = -Infinity
  let best: Point | undefined
  // Prefer one clean step, perpendicular to a traveller's direction.
  // Reserve the same side until they have finished passing.
  for (const radius of [1.32, 1.94, 0.76]) {
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8
      const q = pt(centre.x + Math.sin(a) * radius, centre.z + Math.cos(a) * radius)
      const mid = pt((n.x + q.x) / 2, (n.z + q.z) / 2)
      if (!walkway(n.id, q) || !walkway(n.id, mid)) continue
      const k = clamp(((q.x - p.x) * g.vx + (q.z - p.z) * g.vz) / Math.max(0.1, g.speed ** 2), 0, p.ride ? 3.8 : 1.18)
      const clear = Math.hypot(q.x - p.x - k * g.vx, q.z - p.z - k * g.vz)
      const carry = n.choice >= 2 && n.goal === n.choice
      const backtrack = carry ? 0.25 * dist(q, onward) : 0
      if (n.choice >= 2) {
        const d = dist(q, destinations[n.id][n.choice - 2])
        if (d < 0.91 || (carry && n.dwell >= 0 && d > 2.42)) continue
      }
      const weight =
        Math.min(safe + 0.12, clear) - 0.21 * dist(n, q) - (n.aside ? 0.27 * dist(q, n.aside) : 0) - backtrack
      if (weight > score) {
        best = q
        score = weight
      }
    }
  }
  return best
}

// Follow the centre line or a temporary side step. Bound both the
// displacement and the change in speed, including on slow map updates.
function moveFeet(n: Worker, speed: number, dt: number) {
  const road = rounds[n.id]
  const goal = n.aside ?? road.walk(n.progress)
  const len = dist(n, goal)
  const movingAside = !!n.aside
  const cap = movingAside ? 2.58 : speed
  const approachSpeed = movingAside ? Math.sqrt(10 * len) : cap
  const stride = Math.min(len, dt * Math.min(cap, approachSpeed, n.pace + dt * (movingAside ? 6.6 : 3.2)))
  const faceMove = face(n, goal)
  const attempt = pt(n.x + Math.sin(faceMove) * stride, n.z + Math.cos(faceMove) * stride)
  if (dt > 0) {
    n.pace = 0
    if (walkway(n.id, attempt)) {
      n.x = attempt.x
      n.z = attempt.z
      n.pace = stride / dt
    } else {
      // Once a passer-by has gone, return along the last open axis.
      if (Math.abs(attempt.x - n.x) > 0.00001 && walkway(n.id, { x: attempt.x, z: n.z })) {
        n.pace = Math.abs(n.x - attempt.x) / dt
        n.x = attempt.x
      } else if (walkway(n.id, { x: n.x, z: attempt.z })) {
        n.pace = Math.abs(n.z - attempt.z) / dt
        n.z = attempt.z
      }
    }
  }
  return faceMove
}

function step(g: Tide, n: Worker, dt: number) {
  const { p } = g
  const road = rounds[n.id]
  const picked = (p.street >> (n.id * 2)) & 3
  if (n.choice !== picked) {
    n.choice = picked
    if (picked >= 2) {
      n.goal = picked
      n.dwell = -1
      n.salute = dist(p, n) < 4.2 ? 1.12 : 0
      n.attention = n.hold = 0
      n.aside = undefined
      n.lane = undefined
      n.paceAlong = 0
    }
  }
  const visible = !p.room && !p.below && !g.loft.active && g.leap.y < 1.38
  const d = visible ? dist(n, p) : Infinity
  const meet = d < 5 && lineOfSight(n, p)
  const fight = g.battle.active || !!g.battle.outcome
  n.salute = Math.max(0, n.salute - dt)
  const assigned = n.choice >= 2 && n.goal === n.choice
  const committed = assigned && n.dwell < 0
  const serving = assigned && n.dwell >= 0
  const greeting = !serving || n.dwell > 29.9
  const willing = meet && greeting && !fight && !p.ride && !committed
  if (willing && d < 3.6) n.attention = 0.92
  else n.attention = Math.max(0, n.attention - dt)
  const focus = (willing && (n.attention > 0 || d < 4.2)) || n.salute > 0
  const base = road.walk(n.progress)
  n.hold = Math.max(0, n.hold - dt)
  // Deliveries keep moving. Between jobs the resident can stop for a
  // conversation and sidestep anyone continuing straight through.
  if (committed && (!p.ride || g.speed < 1.6) && d < 5) {
    n.aside = bypass(g, n)
  } else if (d < (p.ride ? 27 : 7) && !n.hold) {
    // Only return when the original spot is clear. Measuring from the
    // displaced feet would send a stationary pair back and forth.
    const escape = approach(g, n)
    if (escape) {
      n.aside = escape
      n.hold = committed ? 0.16 : p.ride ? 0.31 : 0.66
    } else if (committed || dist(p, base) > (p.ride ? 2.45 : 1.68)) n.aside = undefined
  }
  if (d > 4.7 && !n.hold) n.aside = undefined
  const gap = dist(n, base)
  const blocked = gap > 1.75 || (!committed && !!n.aside)
  const halt = focus || blocked || (fight && d < 10)
  // A player waiting to see the installation shouldn't interrupt it.
  if (n.dwell >= 0 && (!halt || (serving && !fight))) {
    n.dwell = Math.max(0, n.dwell - dt)
    if (!n.dwell) {
      n.goal = nextJob(g, n)
      n.dwell = -1
    }
  }
  const remaining = road.stops[n.goal] - n.progress
  const speed = road.speed * (n.choice >= 2 && n.goal === n.choice ? 1.13 : 1)
  const target = halt || n.dwell >= 0 ? 0 : Math.min(speed * (n.aside ? 0.71 : 1), Math.sqrt(Math.abs(remaining) * 4.7))
  n.paceAlong += clamp(target - n.paceAlong, -dt * 4.4, dt * 2.35)
  const sign = Math.sign(remaining)
  if (n.dwell < 0 && gap < 1.78 && (!n.aside || committed)) {
    if (Math.abs(remaining) <= n.paceAlong * dt + 0.0001) {
      n.progress = road.stops[n.goal]
      n.paceAlong = 0
      n.dwell = n.goal === n.choice && n.choice >= 2 ? 31 : n.goal === 0 ? 10 + n.id : 7
      if (n.aside && n.goal >= 2 && dist(n.aside, destinations[n.id][n.goal - 2]) > 2.48) {
        n.hold = 0
        n.aside = undefined
      }
    } else n.progress += sign * n.paceAlong * dt
  }
  const faceMove = moveFeet(n, speed, dt)
  const movingAside = !!n.aside
  const onSite = n.goal >= 2 && dist(n, destinations[n.id][n.goal - 2]) < 2.64
  n.stop = n.dwell >= 0 && (onSite || dist(n, road.walk(n.progress)) < 0.18) ? n.goal : -1
  // Turn into the next street before pushing off. Turning at full
  // stride otherwise makes a 180-degree departure look like a backstep.
  const leaving = n.dwell >= 0 && n.dwell < 0.64 && !halt
  const farewell = n.salute > 0 && n.salute < 0.55
  const turnOut = (leaving || farewell) && n.pace < 0.17 && !movingAside
  n.work = n.stop >= 0 && !focus && !turnOut && (!movingAside || serving) && n.pace < 0.17
  n.gaze = meet && greeting && !turnOut ? pt(p.x, p.z) : undefined
  let heading = n.stop >= 0 ? face(n, road.look[n.stop]) : n.yaw
  if (turnOut) {
    const toward = road.stops[leaving ? nextJob(g, n) : n.goal]
    heading = face(n, road.walk(n.progress + clamp(toward - n.progress, -0.62, 0.62)))
  } else if (focus && n.pace < 0.47) heading = face(n, p)
  else if (n.pace > 0.16) heading = faceMove
  const delta = arc(heading - n.yaw)
  if (dt > 0) n.yaw = arc(n.yaw + clamp(delta, -4.4 * dt, 4.4 * dt))
  if (n.pace > 0.17) n.pose = 'walk'
  else if (n.salute > 0) n.pose = 'hail'
  else if (focus || (fight && d < 8) || (n.work && !serving && n.dwell > 5)) n.pose = 'listen'
  else n.pose = 'idle'
}

export function neighbours(g: Tide): Neighbour[] {
  const { p } = g
  let group = states.get(g)
  // The chart, 3D crowd, conversation and service tick can all sample
  // this in one frame. A choice can arrive while the clock is paused.
  if (group && group.time === p.clock && group.street === p.street && group.data === p.daywalk) return group.list
  if (!group || group.time > p.clock || group.data !== p.daywalk) {
    const data = readDaywalk(p.daywalk)
    group = { time: p.clock, street: p.street, data, list: rounds.map((_, id) => restore(id, data)) }
    states.set(g, group)
    p.daywalk = data
  }
  // Tide calls this on each physics tick. Bound a discontinuous clock
  // on restored saves instead of teleporting through an unseen crossing.
  let span = clamp(p.clock - group.time, 0, 1)
  group.time = p.clock
  group.street = p.street
  do {
    const dt = Math.min(1 / 30, span)
    for (const n of group.list) step(g, n, dt)
    span -= dt
  } while (span > 1e-8)
  for (const n of group.list) {
    const a = packed * n.id
    p.daywalk[a] = n.progress
    p.daywalk[a + 1] = n.goal
    p.daywalk[a + 2] = n.dwell
    p.daywalk[a + 3] = n.choice
    p.daywalk[a + 4] = n.x
    p.daywalk[a + 5] = n.z
    p.daywalk[a + 6] = n.yaw
    p.daywalk[a + 7] = n.pace
    p.daywalk[a + 8] = n.salute
  }
  return group.list
}
export function neighbourNear(g: Tide): Neighbour | undefined {
  const { p } = g
  if (p.ride || p.below || p.room || g.battle.active || g.battle.outcome || g.leap.air || g.loft.active) return
  return neighbours(g).find((q) => dist(p, q) < 3.3 && lineOfSight(p, q))
}
