import { strikeSign, thirdKnock } from './port-signals'
import { clamp, dist, mix, open, pt, route, sites, stopFor, tunnel, turn, type Point } from './port'
import type { Port, Tide } from './tide'
import { Shift, type Worker } from './works-shift'

// The first three signatures in the roll book are Lada, Maya and Egor.
// Each has two neighbours. They share one presence across both renderers,
// including when a save, a context failure or a photo interrupts boarding.
export const parties = [
  [15, 9, 4],
  [7, 6, 11],
  [0, 5, 13],
]
export const passengersOnly = new Set(parties.flat())
export const enamel = [0x7dffde, 0xffd268, 0xff7846]
export const landing = (p: Port, id: number) => (p.saved & (1 << id) ? (p.landing >> (id * 2)) & 3 : -1)
export const gangway = -76.883

type Place = Point & { y: number }
type Footfall = Place & { time: number; yaw: number }
type Passage = { path: Footfall[]; enter: number; last: number }
type Member = Place & {
  look: number
  group: number
  index: number
  yaw: number
  speed: number
  seat: number
  wave: number
  salute: number
  place: number
  signal: number
  aboard?: Passage
}
type Boarding = {
  group: number
  place: number
  start: number
  hero: Point
  bearing: number
  end: number
  cancel?: number
  queue?: Passage[]
}
type Community = {
  time: number
  saved: number
  escort: number
  below: boolean
  pulse: number
  event?: Boarding
  members: Member[]
  shift: Shift
  door: number
}
const ground = (x: number, z: number, y = 0.045): Place => ({ x, z, y })
const angle = (a: Point, b: Point) => Math.atan2(b.x - a.x, b.z - a.z)
export function ease(t: number) {
  t = clamp(t, 0, 1)
  return t * t * (3 - 2 * t)
}

export function seat(group: number, i: number, place: number) {
  if (place === 0) {
    // All three faces in the near row get an unobstructed pane. The
    // neighbours share adjacent bays, leaving a clear centre gangway.
    const side = group === 1 ? -1 : 1
    const x = [
      [14.16, 15.03, 15.63],
      [11.84, 10.96, 10.38],
      [16.45, 9.24, 9.81],
    ][group][i]
    return { ...ground(x, 36.98, 0.54), yaw: -0.09 * side }
  }
  if (place === 1) {
    const x = [-32.39, -29.62, -35.13][group] + [0.09, -0.67, 0.82][i]
    // Leave room for the clinic taxi call box beside Egor's group.
    const z = [-37.86, -36.79, group === 2 ? -36.82 : -37.17][i]
    return { ...ground(x, z), yaw: Math.PI + [0.25, -0.68, 0.7][i] }
  }
  if (place === 2) {
    const x = [
      [-77.81, -78.49, -79.18],
      [-75.86, -75.16, -74.45],
      [-73.65, -72.94, -72.25],
    ][group][i]
    return { ...ground(x, [5.44, 5.11, 5.18][i], 0.968), yaw: i === 1 ? 0.51 : -0.43 }
  }
  if (place === 3) {
    const q = sites[stopFor[group]],
      d = Math.sign(q.z)
    return { ...ground(q.x + 2.55, q.z - d * (i - 1) * 1.01), yaw: -Math.PI / 2 }
  }
  const q = sites[group],
    d = Math.sign(q.z)
  return {
    // Keep the rear passenger clear of the north dock phone.
    ...ground(
      q.x + [-1.42, -2.36, group === 2 ? -1.65 : -1.89][i],
      q.z + d * [0.04, 0.42, group === 2 ? 0.9 : 1.31][i]
    ),
    yaw: d > 0 ? Math.PI * 0.78 : 0.71,
  }
}

export const seated = (place: number, index: number) => place === 0 || (place === 1 && index === 1)

// A beat is half a second on all three surfaces. Rhythm is measured in
// simulation time, so opening the log never lets audio outrun a gesture.
export function response(id: number, t: number) {
  const b = (id + 1) * 0.5
  const gap = Math.min(Math.abs(t), Math.abs(t - b))
  const attack = ease(1 - gap / 0.198)
  const lift = ease((t + 0.33) / 0.31) * ease((b + 0.41 - t) / 0.33)
  return { attack, lift }
}

function party(game: Tide) {
  const { p } = game
  const members: Member[] = parties.flatMap((row, group) =>
    row.map((look, index) => {
      const place = landing(p, group)
      return {
        ...seat(group, index, place),
        seat: +seated(place, index),
        group,
        index,
        look,
        place,
        speed: 0,
        wave: 0,
        salute: -100,
        signal: -100,
      }
    })
  )
  return {
    members,
    shift: new Shift(),
    escort: p.escort,
    saved: p.saved,
    below: p.below,
    pulse: 0,
    time: -Infinity,
    door: 0,
  }
}

// Avoid the player's body on the way to the door. If the escort is coming
// from behind the coach, first walk around the bumper on the street grid.
function approach(game: Tide, a: Point, b: Point) {
  const { p } = game
  const free = (q: Point) => open(q.x, q.z, game.bridge, 0.24)
  function clear(from: Point, to: Point) {
    const n = Math.ceil(dist(from, to) * 4)
    for (let i = 1; i < n; i++) if (!free(pt(mix(from.x, to.x, i / n), mix(from.z, to.z, i / n)))) return false
    return true
  }
  const points: Point[] = []
  if (!clear(a, b)) {
    const steps = route(a, b, game.bridge)
    for (let i = 0; i < steps.length - 1; i++) {
      const here = points.at(-1) ?? a
      if (!clear(here, steps[i + 1]) && free(steps[i])) points.push(steps[i])
    }
  }
  points.push(b)
  const out: Point[] = []
  let last = a
  for (const q of points) {
    if (dist(last, p) > 0.61 && dist(q, p) > 0.61 && dist(last, p) + dist(p, q) < dist(q, last) + 0.48) {
      const yaw = angle(last, q)
      const sides = [1, -1].map((s) => pt(p.x + Math.cos(yaw) * s * 0.92, p.z - Math.sin(yaw) * s * 0.92))
      const avoid = sides
        .filter((t) => free(t) && clear(last, t) && clear(t, q))
        .sort((u, v) => dist(last, u) + dist(u, q) - dist(last, v) - dist(v, q))[0]
      if (avoid) out.push(avoid)
    }
    out.push(q)
    last = q
  }
  return out
}

function embark(game: Tide, member: Member, place: number, after: number): Passage {
  const { x, z, y, yaw, group, index } = member
  const dest = seat(group, index, place)
  const path: Footfall[] = [{ x, z, y, yaw, time: 0 }]
  function step(q: Place, speed: number, wait = 0, face?: number) {
    const from = path[path.length - 1]
    const facing = dist(from, q) > 0.01 ? angle(from, q) : from.yaw
    const time = from.time + Math.max(0.001, wait + Math.hypot(dist(q, from), from.y - q.y) / speed)
    path.push({ ...q, yaw: face ?? facing, time })
    return time
  }
  const center = place === 2 ? gangway : place === 0 ? 13 : seat(group, 0, 1).x
  const side = game.p.x > center ? -1 : 1
  const curb = place === 2 ? 8.3 : place === 0 ? 38.62 : -38.89
  const gate = pt(center, curb)
  const shoulder = dist(gate, game.p) < 1.17
  const offset = shoulder ? side * 1.14 : 0
  // Leave the centre step clear even if the player is exactly under the
  // cross. A lateral queue never hides the caller during the answer.
  const laneSide = shoulder ? side : x < center ? -1 : 1
  const spread = place === 1 ? [0, -1.06, 1.08][index] : laneSide * index * 1.16
  const door = pt(place === 1 && index ? dest.x : center + offset, curb)
  const queue = pt(center + offset + spread, curb + (place === 1 ? 0.06 : 0.14) * index)
  const lane = approach(game, member, queue)
  const duration = lane.reduce((n, q, i) => n + dist(q, i ? lane[i - 1] : member), 0)
  const length = dist(door, queue)
  const eta = Math.max(duration / 4.64 + length / 2.5, after + 0.81, index * 0.81 + 1.29)
  const meet = eta - length / 2.5
  const settle = (shoulder || place === 1) && index ? Math.max(0.84, duration / 4.44) : meet
  const pace = duration / Math.max(0.13, Math.min(meet, settle))
  for (const q of lane) step(ground(q.x, q.z), Math.max(0.1, pace))
  const pause = meet - path[path.length - 1].time
  if (pause > 0.01) step(ground(queue.x, queue.z), 1, pause, angle(queue, gate))
  if (length > 0.01) step(ground(door.x, door.z), 2.5)
  if (path[path.length - 1].time < eta) step(ground(door.x, door.z), 1, eta - path[path.length - 1].time)
  let enter = eta
  if (!index) {
    member.signal = game.p.clock + eta + 0.33
    const face = place === 1 ? Math.PI - 0.24 : 0.02
    const delay = 0.33 + 0.5 * (group + 1) + 0.31
    enter = step(ground(door.x, door.z), 1, delay, face)
    member.salute = game.p.clock + enter - 0.25
  }
  if (place === 0) {
    step(ground(13, 38.08, 0.246), 1.82)
    step(ground(13, 37.66, 0.541), 1.83)
    step(ground(13, 37.46, 0.54), 1.85)
    step(ground(dest.x, 37.46, 0.54), 1.99)
  }
  if (place === 2) {
    step(ground(gangway, 7.88, 0.159), 1.75)
    step(ground(gangway, 5.56, 0.97), 1.88)
    step(ground(dest.x, 5.58, 0.97), 2.1)
  }
  const last = step(dest, 1.55, 0, seated(place, index) ? dest.yaw : undefined)
  step(dest, 1, 0.28, dest.yaw)
  return { path, enter, last }
}

// The rest of the shift joins the same door after the last of the trio.
// Approach the curb from the street and disappear only inside the shelter.
function boardShift(game: Tide, workers: Worker[], e: Boarding, after: number) {
  const bus = e.place === 0,
    boat = e.place === 2
  const x = bus ? 13 : boat ? gangway : -31
  const z = bus ? 38.62 : boat ? 8.3 : -38.89
  const side = game.p.x > x ? -1 : 1
  const door = pt(x, z)
  const queueX = x + (dist(game.p, door) < 1.17 ? side * 1.14 : 0)
  return workers.map((m) => {
    const rank = m.index >> 1
    const row = pt(queueX + side * (0.68 + (m.index % 2) * 0.87), z + (boat || bus ? 1 : -1) * (1.21 + rank * 0.94))
    const gate = ground(queueX, z)
    const lane = approach(game, m, row)
    const distance = lane.reduce((d, q, i) => d + dist(q, i ? lane[i - 1] : m), 0)
    const enter = Math.max(after + 0.53, distance / 5.4 + dist(row, gate) / 3)
    after = enter
    const meet = enter - dist(row, gate) / 3
    const path: Footfall[] = [{ ...m, time: 0 }]
    function step(q: Place, time: number) {
      const from = path[path.length - 1]
      path.push({ ...q, yaw: angle(from, q), time: Math.max(time, from.time + 0.001) })
    }
    let elapsed = 0
    for (const q of lane) {
      elapsed += dist(q, path[path.length - 1]) / Math.max(1.38, distance / Math.max(0.01, meet))
      step(ground(q.x, q.z), elapsed)
    }
    if (elapsed < meet) {
      step(ground(row.x, row.z), meet)
      path[path.length - 1].yaw = angle(row, gate)
    }
    step(gate, enter)
    if (bus) {
      step(ground(13, 38.08, 0.246), enter + 0.39)
      step(ground(13, 37.52, 0.54), enter + 0.71)
      step(ground(12.52, 36.43, 0.54), enter + 1.18)
    } else if (boat) {
      step(ground(x, 7.88, 0.159), enter + 0.39)
      step(ground(x, 5.56, 0.97), enter + 1.49)
    } else step(ground(x, -36.92), enter + 0.85)
    const last = path[path.length - 1].time
    e.end = Math.max(e.end, last + 0.42)
    return { path, enter, last }
  })
}

function sample(m: Member | Worker, age: number, trip: Passage) {
  const { path, last } = trip
  let i = 1
  while (i < path.length - 1 && path[i].time < age) i++
  const from = path[i - 1],
    to = path[i],
    d = to.time - from.time
  const f = clamp((age - from.time) / d, 0, 1)
  m.x = mix(from.x, to.x, f)
  m.z = mix(from.z, to.z, f)
  m.y = mix(from.y, to.y, f)
  m.speed = age > last ? 0 : dist(from, to) / d
  m.yaw = turn(from.yaw, to.yaw, ease((age - from.time) / Math.min(0.22, d)))
  if (!('place' in m)) return
  if (seated(m.place, m.index)) m.seat = ease((age - last + 0.24) / 0.42)
  if (age > last + 0.56) m.aboard = undefined
}

function escort(game: Tide, members: Member[], dt: number, reset: boolean) {
  const { p } = game
  const group = members.filter((m) => m.group === p.escort)
  const remain: Point[] = [p]
  const breadcrumbs = game.crowd.reverse()
  const free = (q: Point, m: Member, clearance = 0.84) =>
    dist(q, p) >= clearance &&
    group.every((a) => a === m || dist(a, q) >= clearance) &&
    (p.below
      ? tunnel(q.x, q.z, 0.32)
      : open(q.x, q.z, game.bridge, 0.32) && (!game.trafficFree || game.trafficFree(q.x, q.z)))
  function around(from: Point, yaw: number, radius: number, accept: (q: Point) => boolean) {
    for (let i = 0; i < 16; i++) {
      const a = yaw + (Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI) / 8
      const q = pt(from.x + Math.sin(a) * radius, from.z + Math.cos(a) * radius)
      if (accept(q)) return q
    }
  }
  for (const m of group) {
    m.wave = 0
    let dest = breadcrumbs[m.index] ?? game.tail ?? p
    // A single breadcrumb at the gate is under the player. Approach on
    // the side the passenger already occupies, independent of the camera.
    const occupied = remain.find((a) => dist(a, dest) < 0.9)
    if (occupied) {
      const yaw = reset ? (m.index - 1) * 1.38 : angle(occupied, m)
      dest =
        around(
          occupied,
          yaw,
          1.04,
          (q) => free(q, m) && (p.below || !sites.some((s) => s.actor !== undefined && dist(q, s) < 0.82))
        ) ?? dest
    }
    // Test each stride against actual bodies. Reserving only the endpoints
    // still lets two members walk straight through one another on a turn.
    const gap = dist(m, dest)
    const stride = Math.min(dt * 6.37, gap)
    let next: Point | undefined
    if (reset || gap > 8) {
      next = free(dest, m) ? dest : around(dest, m.yaw, 1.04, (q) => free(q, m)) ?? dest
    } else {
      const stuck = !free(m, m)
      next = around(m, angle(m, dest), stride, (q) => (stuck || dist(q, dest) < gap) && free(q, m))
      if (!next && dist(p, m) < 0.84) {
        // A sudden reversal can pin someone between two neighbours. Let
        // shoulders draw closer until there is room for a full stride.
        const away = angle(p, m)
        next = around(m, away, Math.min(0.86, dt * 6.37), (q) => dist(p, q) >= 0.8 && free(q, m, 0.69))
        if (!next && dist(p, m) < 0.8) next = around(p, away, 0.81, (q) => free(q, m, 0.68))
      }
    }
    next ??= m
    remain.push(next)
    const step = dist(m, next)
    const yaw = angle(m, step > 0.001 ? next : p)
    m.yaw = turn(m.yaw, yaw, reset ? 1 : 1 - Math.exp(-dt * 12))
    m.x = next.x
    m.z = next.z
    m.y = 0.045
    m.speed = reset || dt <= 0 ? 0 : mix(m.speed, Math.min(6.37, step / dt), 1 - Math.exp(-dt * 18))
  }
}

const cache = new WeakMap<Tide, Community>()
export function passengers(game: Tide): Community {
  const { p } = game
  let state = cache.get(game)
  if (!state || p.clock < state.time || (p.saved & state.saved) !== state.saved) {
    state = party(game)
    cache.set(game, state)
  }
  if (
    p.clock === state.time &&
    state.saved === p.saved &&
    state.escort === p.escort &&
    p.below === state.below &&
    state.pulse === game.scan
  )
    return state
  const { members } = state
  const dt = p.clock - state.time
  if (state.escort >= 0 && p.escort < 0 && landing(p, state.escort) >= 0 && dt < 1) {
    const group = state.escort,
      place = landing(p, group)
    const event: Boarding = { group, place, start: p.clock, hero: pt(p.x, p.z), bearing: p.bearing, end: 0 }
    let previous = 0
    for (const m of members)
      if (m.group === group) {
        m.aboard = embark(game, m, place, previous)
        previous = m.aboard.enter
        event.end = Math.max(event.end, m.aboard.last + 0.62)
      }
    if (group === 0 && place !== 3 && state.shift.crew.length)
      event.queue = boardShift(game, state.shift.crew, event, previous)
    state.event = event
  }
  if (p.escort >= 0) escort(game, members, dt, dt > 0.8 || state.below !== p.below)
  const event = state.event
  const age = event ? p.clock - event.start : 0
  state.door = 0
  let answering: Member | undefined
  if (game.scan > state.pulse && !p.below) {
    for (const m of members) {
      if (m.index || m.aboard || m.group === p.escort || dist(m, p) > game.radius + 1) continue
      if (!answering || dist(m, p) < dist(answering, p)) answering = m
    }
    if (answering) answering.signal = p.clock + 0.32
  }
  for (const m of members) {
    if (m.group === p.escort) continue
    m.place = landing(p, m.group)
    if (m.aboard && event && event.group === m.group) {
      sample(m, age, m.aboard)
    } else {
      const s = seat(m.group, m.index, m.place)
      m.speed = 0
      m.x = s.x
      m.z = s.z
      m.y = s.y
      m.seat = +seated(m.place, m.index)
      const d = dist(m, p)
      const watch = d < 5 && !p.below && !m.seat
      m.yaw = turn(m.yaw, watch ? angle(m, p) : s.yaw, 1 - Math.exp(-dt * 5))
      if (answering?.group === m.group) m.salute = p.clock + (m.index ? 0.14 * m.index : 0.51 + 0.5 * (m.group + 1))
    }
    if (!m.index && dt < 0.54 && !p.below && dist(m, p) < 18) {
      const reply =
        m.group === 0 && !!m.aboard && event?.group === 0 && event.place === 0 && p.saved === 1 && !p.radio.vera
      for (const beat of [0, 1]) {
        const at = m.signal + 0.5 * (m.group + 1) * beat
        if (state.time < at && p.clock >= at) strikeSign(m.group, beat, 0, reply)
      }
      // The last neighbours may still be boarding when Lada is already
      // seated. A scan then plays her two-beat call without another answer.
      if (reply) {
        const at = m.signal + thirdKnock
        if (state.time < at && p.clock >= at) strikeSign(0, 2, 0, true)
      }
    }
    const elapsed = p.clock - m.salute
    m.wave = ease(elapsed / 0.24) * ease((1.14 - elapsed) / 0.34)
  }
  if (event?.queue && !p.below) {
    const queue = event.queue
    const occupied: Point[] = [p, ...members.slice(0, 3)]
    state.shift.crew = state.shift.crew.filter((m) => {
      const trip = queue[m.index]
      if (age >= trip.last) return false
      // Each walk has a fixed time on the step, but people walk around
      // those ahead of them on the pavement, even if the player moves.
      const start = pt(m.x, m.z)
      sample(m, age, trip)
      if (age < trip.enter && dt < 0.25) {
        const desired = pt(m.x, m.z)
        for (let i = 0; i < 3; i++)
          for (const a of occupied) {
            if (dist(desired, a) >= 0.78) continue
            const heading = angle(a, start)
            desired.x = a.x + Math.sin(heading) * 0.78
            desired.z = a.z + Math.cos(heading) * 0.78
          }
        const step = Math.min(dist(start, desired), dt * 5.95)
        const heading = angle(start, desired)
        for (const delta of [0, 0.44, -0.44, 0.94, -0.94, 1.49, -1.49, 2.02, -2.02, Math.PI]) {
          const q = pt(start.x + Math.sin(heading + delta) * step, start.z + Math.cos(heading + delta) * step)
          if (occupied.some((a) => dist(a, q) < 0.63 && dist(a, q) < dist(a, start))) continue
          if (dist(q, desired) > 0.98 && trip.enter - age < 0.3) break
          if (!open(q.x, q.z, game.bridge, 0.2) && event.place !== 2) continue
          m.x = q.x
          m.z = q.z
          break
        }
      }
      occupied.push(m)
      return true
    })
  } else state.shift.update(game, members.slice(0, 3), dt, dt > 0.8 || state.below !== p.below)
  if (event) {
    if (event.place === 0) {
      const last = members[event.group * 3 + 2]
      const close = event.queue ? event.end - 0.5 : last.aboard ? last.aboard.enter + 1.15 : event.end - 0.8
      state.door = ease(age / 0.66) * ease((close + 0.67 - age) / 0.67)
    }
    if (age > event.end + 1) state.event = undefined
  }
  state.saved = p.saved
  state.escort = p.escort
  state.time = p.clock
  state.below = p.below
  state.pulse = game.scan
  return state
}

export function accent(game: Tide, off: boolean) {
  const { event } = passengers(game)
  if (!event) return 0
  const { p } = game
  const age = p.clock - event.start
  if (off && age < 0.5) return 0
  if (
    off ||
    p.below ||
    p.room ||
    p.ride ||
    game.leap.air ||
    game.battle.active ||
    p.escort >= 0 ||
    dist(p, event.hero) > 0.355 ||
    Math.abs(event.bearing - p.bearing) > 0.025
  ) {
    event.cancel ??= age
    if (off) return 0
  }
  const length = Math.min(event.place === 2 ? 6.27 : 5.72, event.end + 0.22)
  return (
    ease(age / 0.55) * ease((length - age) / 0.76) * ease(event.cancel == null ? 1 : 1 - (age - event.cancel) / 0.18)
  )
}
