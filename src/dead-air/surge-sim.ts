import { network, type Network, linkCrew, wireStreets, litStreet, carriesLight, openPath } from './surge-links'
import { limit } from './surge-model'
import type { Bus, Runner, Family, Hunter, Surge, Stop } from './surge-model'
import { pt, type Point, open, dist, turn, clamp, clearView, route } from './port'
import { A, B, U, D, L, R, rng, type Fx } from './engine'

// This state belongs to a single run. No local profile, frame rate or
// camera state is read in the simulation. All peers see the same inputs.
export type Shift = Surge & {
  departure: number
  net: Network
  tick: number
  drivers: Driver[]
  line: Point[]
  stop: number
  stops: number[]
  hunters: Guard[]
  notice: Message[]
  last: number[]
  extracted: boolean
}
type Driver = {
  convoy: number
  trail: Point[]
  ping: number
  busy: number
  key: number
  voted: boolean
  saved: number
  lifted: number
  shields: number
  stops: number
}
type Guard = { dock: Point; next: number; reload: number; travel: Point }
export type Signal =
  | 'ready'
  | 'found'
  | 'home'
  | 'shield'
  | 'miss'
  | 'reflect'
  | 'stopped'
  | 'revive'
  | 'down'
  | 'help'
  | 'flee'
  | 'low'
  | 'power'
  | 'share'
  | 'aboard'
  | 'finish'
  | 'storm'
  | 'panic'
  | 'quorum'
  | 'cancel'
  | 'wait'
  | 'boost'
type Message = { text: Signal; ttl: number }
const fixed = (v: number) => Math.round(v * 1000000) / 1000000
const heading = (a: Point, b: Point) => Math.atan2(b.x - a.x, b.z - a.z)
export const colors = ['#56fffa', '#ff57a5', '#ffcf43']
const copy = (q: Point) => pt(q.x, q.z)
const road = (x: number, z: number) => pt(x, z)
const bell = (n: number) => Math.max(0, n - 1 / 60)
function broad(q: Point) {
  if (open(q.x, q.z, true, 1.9)) return q
  for (let r = 1; r <= 12; r++)
    for (let a = 0; a < 8; a++) {
      const p = pt(q.x + Math.round(Math.cos(a * 0.785) * r), q.z + Math.round(Math.sin(a * 0.785) * r))
      if (open(p.x, p.z, true, 1.9)) return p
    }
  return q
}
export function makeSurge(count: number, seed: number, blackout = false): Shift {
  const rand = rng(seed)
  const pick = <T>(a: T[]) => a[Math.floor(rand() * a.length)]
  const hand = pick([-1, 1])
  const runners: Runner[] = Array.from({ length: count }, (_, id) => ({
    x: [0, -2.05, 2.05][id],
    z: 62 + Number(id > 0) * 1.8,
    id,
    yaw: Math.PI,
    bearing: Math.PI,
    speed: 0,
    energy: 100,
    life: 100,
    points: 0,
    hurt: 0,
    down: 0,
    shell: 0,
    stun: 0,
    rush: 0,
    cooldown: 0,
    wave: 0,
    link: -1,
    rescued: 0,
    charge: 0,
    revives: 0,
  }))
  // Stops are on unobstructed arterials. The route and stops rotate
  // without making the first rescue a search for the street entrance.
  const line = [
    road(0, 44),
    road(44 * hand, 44),
    road(44 * hand, 14),
    road(44 * hand, -14),
    road(44 * hand, -44),
    road(0, -44),
    road(-44 * hand, -44),
    road(-44 * hand, -14),
    road(-44 * hand, 14),
    road(-44 * hand, 44),
  ]
  const stops = [0, 1, 3, 4, 5, 6, 8, 9].filter((n) => n === 0 || n === 4 || n === 6 || n === 9 || rand() < 0.58)
  const bus: Bus = { ...line[0], yaw: (hand * Math.PI) / 2, dwell: 11, speed: 0, next: line[1], pickup: 0 }
  const positions = [
    [0, 51],
    [pick([18, 27, 34]), 44],
    [-pick([14, 24, 33]), 44],
    [44, pick([24, 32, 58])],
    [-44, pick([14, 27, 55])],
    [pick([8, 24, 32]), -14],
    [-pick([13, 19, 29]), -14],
    [pick([23, 45, 66]), -44],
    [-pick([17, 36, 55]), -44],
  ]
  const sizes = [3, 2, 2, 2, 1, 1, 3, 2]
  for (let i = sizes.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[sizes[i], sizes[j]] = [sizes[j], sizes[i]]
  }
  const groups: Family[] = positions.map(([x, z], id) => {
    const q = broad(pt(x * hand, z)),
      size = id ? sizes[id - 1] : 2
    return {
      ...q,
      id,
      size,
      saved: false,
      leader: -1,
      panic: 0,
      boarded: 0,
      members: Array.from({ length: size }, (_, i) => ({
        ...pt(q.x + (i - (size - 1) / 2) * 0.94, q.z + (i === 1 ? 0.4 : 0)),
        yaw: id ? heading(q, bus) : 0,
        speed: 0,
      })),
    }
  })
  const stations: Stop[] = [pt(-18 * hand, 14), pt(17 * hand, 14), pt(0, -38)].map((q, id) => ({
    ...broad(q),
    id,
    active: 0,
    cooldown: 0,
  }))
  const docks = [pt(-44, 44), pt(44, 14), pt(0, 14), pt(-44, -14), pt(44, -44), pt(0, -44)]
  const drones: Hunter[] = docks.map((q) => ({ ...q, yaw: 0, mark: -1, warn: 0, strike: 0, hit: copy(q), stun: 0 }))
  const hunters = docks.map((q, i) => ({ dock: q, next: 0, reload: 3 + i * 0.55, travel: copy(q) }))
  const drivers = runners.map((p) => ({
    convoy: -1,
    trail: [copy(p)],
    ping: 0,
    busy: -1,
    key: 0,
    voted: false,
    saved: 0,
    lifted: 0,
    shields: 0,
    stops: 0,
  }))
  return {
    seed,
    departure: 0,
    net: network(seed, groups, runners),
    clock: 0,
    tick: 0,
    duration: blackout ? limit(count) : 174,
    drivers,
    line,
    stops,
    stop: 0,
    hunters,
    runners,
    groups,
    drones,
    stations,
    bus,
    siren: 0,
    storm: 0,
    total: 0,
    goal: blackout ? 18 : [9, 12, 15][count - 1],
    lit: 0,
    required: blackout ? 3 : count === 1 ? 1 : 2,
    extracted: false,
    notice: runners.map(() => ({ text: 'ready', ttl: 5.8 })),
    last: runners.map(() => 0),
  }
}

export function boarding(s: Surge, p: Point) {
  return dist(p, s.bus) < 4.8
}
export const fixedCount = (s: Surge) => s.stations.filter((q) => s.lit & (1 << q.id)).length
export const gate = (s: Surge) => fixedCount(s) >= s.required || (s.total === 18 && s.required !== 3)
export const canDepart = (s: Surge) => s.total >= s.goal && gate(s)
export function opportunity(s: Shift, p: Runner) {
  // A downed teammate always takes priority. IDs 0..2 are crew, 3..5
  // are infrastructure and 6 is the evacuation request at the bus.
  const down = s.runners.find((q) => q.down && p !== q && dist(p, q) < 3.3 && clearView(p, q, false))
  if (down) return down.id
  const station = s.stations.find((q) => !q.cooldown && !q.active && dist(p, q) < 3.3 && clearView(p, q, false))
  if (station) return 3 + station.id
  if (canDepart(s) && boarding(s, p)) return 6
  return -1
}
const nearest = <T extends Point>(p: Point, items: T[]) =>
  items.reduce((b, q) => (!b || dist(q, p) < dist(b, p) ? q : b), undefined as T | undefined)
export function assignment(s: Shift, p: Runner) {
  const mate = nearest(
    p,
    s.runners.filter((q) => q.down && q !== p)
  )
  if (mate && dist(mate, p) < 18) return mate
  if (s.drivers[p.id].convoy >= 0) return s.bus
  if (canDepart(s)) return s.bus
  if (!s.total && !s.groups[0].saved && s.clock < 10 && p.id > 0) {
    const initial = s.groups.slice(1, 3).find((q) => q.x < 0 === (p.id === 1) && !q.saved && q.leader === -1)
    if (initial) return initial
  }
  const posts = s.stations.filter((q) => !(s.lit & (1 << q.id)))
  if (
    !gate(s) &&
    (s.total >= s.goal || ((p.id > 0 || s.required === 3) && s.total >= 2 && s.drivers[p.id].stops === 0))
  ) {
    const active = s.runners.filter((r) => !r.down && !s.drivers[r.id].voted && s.drivers[r.id].convoy < 0)
    const available = posts.slice()
    for (const r of active) {
      const choice = nearest(r, available)
      if (!choice) break
      if (r.id === p.id) return choice
      available.splice(available.indexOf(choice), 1)
    }
  }
  const waiting = s.groups.filter((q) => !q.saved && q.leader === -1)
  // Spread out at the bus when targets are an equal distance away.
  const rank = (q: Family) => {
    const d = dist(q, p)
    const better = s.runners.some(
      (r) =>
        r !== p &&
        !r.down &&
        s.drivers[r.id].convoy < 0 &&
        (dist(q, r) < d - 1 || (Math.abs(dist(q, r) - d) < 1 && r.id < p.id))
    )
    return d / (0.82 + q.size * 0.1) + (better && d > 5 ? 21 : 0)
  }
  return waiting.sort((a, b) => rank(a) - rank(b) || a.id - b.id)[0] || s.bus
}

export const straight = openPath
export function waypoints(from: Point, to: Point) {
  if (straight(from, to)) return [copy(to)]
  const raw = route(from, to, true)
  const points: Point[] = []
  let p = from
  for (let i = 0; i < raw.length; i++) {
    let best = i
    for (let j = raw.length - 1; j > i; j--) {
      if (straight(p, raw[j])) {
        best = j
        break
      }
    }
    points.push(raw[best])
    p = raw[best]
    i = best
  }
  return points
}

function signal(s: Shift, p: Runner, text: Signal, ttl = 2.35) {
  s.notice[p.id] = { text, ttl }
}
function cruise(s: Shift) {
  const q = s.bus
  q.pickup = bell(q.pickup)
  if (q.dwell) {
    q.dwell = bell(q.dwell)
    q.speed = 0
    if (q.dwell < 2.4) q.yaw = turn(q.yaw, heading(q, q.next), 0.048)
    return
  }
  const next = q.next
  q.speed = Math.min(s.storm ? 3.7 : 5.25, q.speed + 7 / 60)
  const d = dist(q, next)
  const a = heading(q, next)
  q.yaw = turn(q.yaw, a, 0.14)
  if (d > q.speed / 60) {
    q.x = fixed(q.x + ((next.x - q.x) * q.speed) / (60 * d))
    q.z = fixed(q.z + ((next.z - q.z) * q.speed) / (60 * d))
  } else {
    q.x = next.x
    q.z = next.z
    s.stop = (s.stop + 1) % s.line.length
    q.next = s.line[(s.stop + 1) % s.line.length]
    if (s.stops.includes(s.stop)) {
      q.speed = 0
      q.dwell = 7
    }
  }
}
function free(s: Shift, p: Runner) {
  const state = s.drivers[p.id]
  if (state.convoy < 0) return
  const group = s.groups[state.convoy]
  // The group huddles where the front person stopped. It remains
  // available to any other runner once panic subsides.
  const first = group.members[0]
  group.x = first.x
  group.z = first.z
  group.leader = -1
  group.panic = 1
  state.convoy = -1
  state.trail = [copy(p)]
}
function leaveBus(s: Shift, p: Runner, fx: (id: Fx) => void) {
  const state = s.drivers[p.id]
  const group = s.groups[state.convoy]
  if (!group) return
  s.total += group.size
  state.saved += group.size
  group.saved = true
  group.boarded = 0.9
  group.leader = -1
  s.bus.pickup = 1
  p.rescued += group.size
  p.points += 800 * group.size + Math.round(320 * (1 - group.panic))
  if (p.link >= 0) s.runners[p.link].points += 150
  p.energy = 100
  p.life = Math.min(100, p.life + 32)
  state.convoy = -1
  state.trail = [copy(p)]
  signal(s, p, 'aboard', 2.1)
  fx('coin')
  if (s.total === 18 || (s.total >= s.goal && s.total - group.size < s.goal))
    for (const r of s.runners) signal(s, r, gate(s) ? 'finish' : 'stopped', 4)
}
function approach(p: Point, q: Point, speed: number) {
  const d = dist(p, q)
  if (d <= speed) {
    p.x = q.x
    p.z = q.z
    return d
  }
  p.x = fixed(p.x + ((q.x - p.x) * speed) / d)
  p.z = fixed(p.z + ((q.z - p.z) * speed) / d)
  return speed
}

function retreat(s: Shift, p: Runner, fx: (id: Fx) => void) {
  const driver = s.drivers[p.id]
  if (driver.convoy < 0) {
    const nearby = nearest(
      p,
      s.groups.filter((q) => !q.saved && q.leader < 0 && q.panic < 0.6)
    )
    if (nearby && dist(p, nearby) < 3 && clearView(p, nearby, false)) {
      driver.voted = false
      nearby.leader = p.id
      driver.convoy = nearby.id
      driver.trail = [copy(p)]
      signal(s, p, 'found')
      fx('select')
    }
  }
  if (driver.convoy < 0) return
  const group = s.groups[driver.convoy]
  const trail = driver.trail
  if (dist(p, trail[trail.length - 1]) >= 0.225) {
    trail.push(copy(p))
    if (trail.length > 102) trail.shift()
  }
  let length = 0,
    next: Point = p,
    at = 0
  for (let k = trail.length - 1; k >= 0; k--) {
    length += dist(next, trail[k])
    next = trail[k]
    if (length >= 1.55 + 1.23 * at) {
      const u = group.members[at]
      if (dist(u, next) > 0.065) {
        u.yaw = turn(u.yaw, heading(u, next), 0.22)
        u.speed = approach(u, next, Math.min(11, 3.8 + dist(u, next) * 3.1) / 60) * 60
      } else u.speed *= 0.79
      if (++at >= group.size) break
    }
  }
  for (let i = at; i < group.size; i++) group.members[i].speed *= 0.81
  const first = group.members[0]
  group.x = first.x
  group.z = first.z
  if (p.shell || p.link >= 0 || boarding(s, p) || carriesLight(s, p) || litStreet(s, p))
    group.panic = Math.max(0, group.panic - 0.34 / 60)
  else {
    const pressure = (s.storm ? 0.055 : -0.028) + (p.rush ? 0.11 : 0)
    group.panic = clamp(group.panic + pressure / 60, 0, 1)
  }
  if (group.panic >= 1) {
    free(s, p)
    signal(s, p, 'flee')
    fx('hit')
    return
  }
}

function protect(s: Shift, p: Runner, fx: (id: Fx) => void) {
  const state = s.drivers[p.id]
  const near = s.runners.filter((r) => !r.down && dist(r, p) <= 10)
  p.wave = 0.75
  p.cooldown = p.id === 1 ? 4.6 : 5.2
  const deflect = s.drones.filter((d) => !d.stun && (dist(d, p) < 10 || (d.warn > 0 && dist(d.hit, p) < 6)))
  let precise = false
  for (const d of deflect) {
    if (d.warn > 0.001 && d.warn < 0.31) precise = true
    d.stun = precise ? 7.1 : 3.3
    d.mark = -1
    d.warn = 0
    d.strike = 0
  }
  const shield = precise ? 3.85 : p.id === 1 ? 2.45 : 1.55
  for (const r of near) {
    r.shell = Math.max(r.shell, shield)
    const family = s.groups[s.drivers[r.id].convoy]
    if (family) family.panic = Math.max(0, family.panic - 0.54)
  }
  if (near.length > 1) state.shields += near.length - 1
  if (precise) {
    p.points += 170
    p.cooldown = 2.55
    p.energy = Math.min(100, p.energy + 35)
    signal(s, p, 'reflect')
  } else if (near.length > 1) signal(s, p, 'share', 1.45)
  fx(precise ? 'clang' : 'sling')
}

function restore(s: Shift, p: Runner, withHelp: boolean) {
  p.down = 0
  p.stun = 0
  p.life = withHelp ? 95 : 58
  p.energy = 100
  p.shell = 3.5
  if (!withHelp) {
    // Find a legal curb position beside the moving bus.
    const point = broad(pt(s.bus.x + Math.cos(s.bus.yaw) * 3, s.bus.z - Math.sin(s.bus.yaw) * 3))
    p.x = point.x
    p.z = point.z
    p.yaw = p.bearing = s.bus.yaw
    s.drivers[p.id].trail = [copy(p)]
  }
  signal(s, p, withHelp ? 'revive' : 'home')
}
function interact(s: Shift, p: Runner, key: number, fx: (id: Fx) => void) {
  const j = opportunity(s, p),
    driver = s.drivers[p.id]
  if (j < 0 || driver.busy !== j) {
    p.charge = 0
    driver.busy = j
  }
  if (j < 0 || (driver.key === 6 && j === 6)) return false
  // A brief release lets the grip slip, it does not erase the entire
  // repair. Only a held input can complete it. Moving away still cancels.
  if (!(key & A)) {
    p.charge = Math.max(0, p.charge - 1 / (j === 6 ? 18 : 32))
    return false
  }
  p.charge = Math.min(1, p.charge + 1 / (j === 6 ? 48 : j < 3 ? 64 : 78))
  if (p.charge < 1) return true
  if (j < 3) {
    restore(s, s.runners[j], true)
    p.points += 400
    p.revives++
    driver.lifted++
    signal(s, p, 'help')
  } else if (j === 6) {
    driver.voted = !driver.voted
    p.voted = driver.voted
    driver.key = 6
    p.speed = 0
    p.rush = 0
    if (s.drivers.every((q) => q.voted)) s.extracted = true
    else for (const r of s.runners) signal(s, r, driver.voted ? 'quorum' : 'cancel', 3.3)
  } else {
    const item = s.stations[j - 3]
    s.lit |= 1 << item.id
    item.active = [24, 32, 16][item.id]
    item.cooldown = item.active + 29
    if (item.id === 2)
      for (const d of s.drones) {
        d.warn = 0
        d.stun = item.active
        d.mark = -1
        d.strike = 0
      }
    for (const r of s.runners) {
      r.energy = 100
      signal(s, r, canDepart(s) ? 'finish' : 'power')
    }
    p.points += 260
    driver.stops++
  }
  p.charge = 0
  fx('coin')
  return true
}

function busHull(b: Bus, p: Point) {
  const dx = p.x - b.x,
    dz = p.z - b.z
  if (dx * dx + dz * dz > 20) return
  const sn = Math.sin(b.yaw),
    cs = Math.cos(b.yaw)
  const x = dx * cs - dz * sn,
    z = dx * sn + dz * cs
  const u = 1.53 - Math.abs(x),
    v = 4.02 - Math.abs(z)
  if (u <= 0 || v <= 0) return
  const push = x >= 0 ? u : -u
  const fore = z >= 0 ? v : -v
  const trySide = (side: boolean) => {
    const a = p.x + (side ? push * cs : fore * sn),
      t = p.z + (side ? -push * sn : fore * cs)
    if (!open(a, t, true)) return false
    p.x = fixed(a)
    p.z = fixed(t)
    return true
  }
  if (!trySide(u < v)) trySide(u >= v)
}
function move(s: Shift, p: Runner, key: number, fx: (id: Fx) => void) {
  const driver = s.drivers[p.id]
  const press = key & ~s.last[p.id]
  s.last[p.id] = key
  driver.ping = bell(driver.ping)

  if (!(key & A)) driver.key = 0
  p.shell = bell(p.shell)
  p.hurt = bell(p.hurt)
  p.stun = bell(p.stun)
  p.cooldown = bell(p.cooldown)
  p.rush = bell(p.rush)
  p.wave = bell(p.wave)
  if (p.down) {
    p.down = bell(p.down)
    if (!p.down) restore(s, p, false)
    return
  }
  if (driver.voted) {
    p.x = s.bus.x
    p.z = s.bus.z
    p.yaw = p.bearing = s.bus.yaw
    p.shell = 1
    p.link = -1
    if (!(press & B)) return
    driver.voted = false
    p.voted = false
    restore(s, p, false)
    signal(s, p, 'cancel')
    return
  }
  const buddy = nearest(
    p,
    s.runners.filter((q) => q !== p && !q.down && !s.drivers[q.id].voted)
  )
  p.link = buddy && dist(p, buddy) < 6 && clearView(p, buddy, false) ? buddy.id : -1
  if (press & B && !p.cooldown) protect(s, p, fx)

  const busy = interact(s, p, key, fx)
  if (driver.voted) return
  if (!busy && !p.stun && press & A && !p.rush) {
    if (p.energy >= 31) {
      p.energy -= 31
      p.rush = 0.48
      fx('boost')
    } else signal(s, p, 'low', 1.05)
  }
  let dr = (key & R ? 1 : 0) - (key & L ? 1 : 0)
  const throttle = (key & U ? 1 : 0) - (key & D ? 1 : 0)
  if (busy || p.stun) dr = 0
  // North corresponds to PI. A left turn from north faces negative X.
  const ang = (dr * (p.rush ? 1.87 : throttle !== 0 ? 2.94 : 3.93)) / 60
  p.bearing = fixed(Math.atan2(Math.sin(p.bearing - ang), Math.cos(p.bearing - ang)))
  p.yaw = p.bearing
  const fast = s.stations[0].active > 0
  const cost = driver.convoy < 0 ? 0 : p.id === 2 ? 0.14 : 0.57
  const speed = (p.id === 0 ? 7.9 : 7.18) - cost
  const desired =
    busy || p.stun
      ? 0
      : p.rush
      ? 16.8
      : throttle < 0
      ? -4.05
      : throttle * speed * (fast ? 1.29 : carriesLight(s, p) ? 1.16 : 1)
  p.speed = fixed(p.speed + (desired - p.speed) * (p.rush ? 0.43 : 0.27))
  if (!p.rush)
    p.energy = clamp(p.energy + ((s.storm ? -2.8 : 8.2) + (p.link >= 0 ? 5.8 : 0) + (fast ? 6 : 0)) / 60, 0, 100)
  if (boarding(s, p)) p.life = Math.min(100, p.life + 0.33)
  const x = fixed(p.x + (Math.sin(p.bearing) * p.speed) / 60),
    z = fixed(p.z + (Math.cos(p.bearing) * p.speed) / 60)
  if (open(x, p.z, true)) p.x = x
  if (open(p.x, z, true)) p.z = z
  busHull(s.bus, p)
  retreat(s, p, fx)
}

function strike(s: Shift, h: Hunter, fx: (id: Fx) => void) {
  h.strike = 0.32
  for (const p of s.runners) {
    const family = s.groups[s.drivers[p.id].convoy]
    if (p.down || p.shell || litStreet(s, p)) continue
    const gap = dist(h.hit, p)
    const hit = gap < 3.2
    const close = family && family.members.some((q) => dist(q, h.hit) < 3.2)
    if (!hit && !close) continue
    if (family) family.panic = clamp(family.panic + (close ? 0.57 : 0.29), 0, 1)
    if (hit) {
      p.life = Math.max(0, p.life - (p.id === 1 ? 23 : 32))
      p.stun = 0.26
      p.hurt = 0.5
      if (!p.life) {
        s.drivers[p.id].voted = false
        p.down = 8
        p.speed = 0
        p.charge = 0
        p.rush = 0
        free(s, p)
        signal(s, p, 'down', 8)
      } else signal(s, p, 'miss', 1)
    } else signal(s, p, 'panic', 1.6)
    if (family && family.panic >= 1 && family.leader === p.id) {
      free(s, p)
      signal(s, p, 'flee')
    }
    fx('hit')
  }
}
function hunt(s: Shift, h: Hunter, index: number, fx: (id: Fx) => void) {
  const ai = s.hunters[index]
  h.strike = bell(h.strike)
  h.stun = bell(h.stun)
  if (h.stun) return
  ai.reload = bell(ai.reload)
  if (h.warn) {
    h.warn = bell(h.warn)
    if (!h.warn) {
      strike(s, h, fx)
      ai.reload = s.storm ? 1.67 : 2.86
    }
    return
  }
  const origin = ai.dock
  const prey = nearest(
    h,
    s.runners.filter(
      (p) =>
        !p.down &&
        dist(p, origin) < (s.storm ? 57 : 39) &&
        dist(p, h) < (s.storm ? 39 : 25) &&
        !boarding(s, p) &&
        !litStreet(s, p) &&
        clearView(h, p, false)
    )
  )
  h.mark = prey?.id ?? -1
  if (prey) {
    h.yaw = turn(h.yaw, heading(h, prey), 0.17)
    const d = dist(h, prey)
    if (d > 6.8) approach(h, prey, (s.storm ? 9.72 : 7.9) / 60)
    if (!ai.reload && d < 14 && !prey.shell) {
      h.warn = s.storm ? 0.66 : 0.84
      const amount = clamp(prey.speed, -4, 8) * h.warn * 0.83
      h.hit = pt(prey.x + Math.sin(prey.yaw) * amount, prey.z + Math.cos(prey.yaw) * amount)
      fx('snap')
    }
  } else {
    const phase = s.clock * 0.42 + index
    ai.travel.x = origin.x + Math.sin(phase) * 5.7
    ai.travel.z = origin.z + Math.cos(phase) * 4.5
    h.yaw = turn(h.yaw, heading(h, ai.travel), 0.08)
    approach(h, ai.travel, 4.7 / 60)
  }
}
export function stepSurge(s: Shift, input: number[], fx: (id: Fx) => void = () => {}) {
  if (s.clock >= s.duration || s.extracted) return
  s.tick++
  s.clock = s.tick / 60
  for (const msg of s.notice) msg.ttl = bell(msg.ttl)
  for (const q of s.stations) {
    q.active = bell(q.active)
    q.cooldown = bell(q.cooldown)
  }
  const cycle = s.tick % (44 * 60)
  s.siren = cycle >= 34 * 60 && cycle < 39 * 60 ? 39 - cycle / 60 : 0
  s.storm = s.tick < 39 * 60 ? 0 : cycle >= 39 * 60 ? 48 - cycle / 60 : cycle < 240 ? 4 - cycle / 60 : 0
  if (cycle === 34 * 60) {
    fx('heavy')
    for (const r of s.runners) signal(s, r, 'storm', 2.5)
  }
  for (const g of s.groups) {
    g.boarded = bell(g.boarded)
    if (g.leader < 0 && g.panic > 0) g.panic = Math.max(0, g.panic - 0.19 / 60)
  }
  cruise(s)
  for (const p of s.runners) move(s, p, input[p.id] || 0, fx)
  linkCrew(s, input, restore, fx)
  wireStreets(s, fx)
  for (const p of s.runners) if (s.drivers[p.id].convoy >= 0 && boarding(s, p)) leaveBus(s, p, fx)
  for (let i = 0; i < s.drones.length; i++) hunt(s, s.drones[i], i, fx)
}

// A victory lap has its own presentation clock. Do not spend match
// time, mutate a player's score or process another network action.
export function departure(s: Shift): Shift {
  return {
    ...s,
    departure: 0,
    bus: { ...s.bus, speed: s.extracted ? s.bus.speed : 0 },
    runners: s.runners.map((p) => ({ ...p, speed: 0, rush: 0, wave: 0, charge: 0 })),
    groups: s.groups.map((g) => ({ ...g, boarded: 0, members: g.members.map((m) => ({ ...m, speed: 0 })) })),
    drivers: s.drivers.map((d) => ({ ...d, ping: 0 })),
    drones: s.drones.map((d) => ({ ...d, strike: 0, warn: 0, mark: -1, stun: s.extracted ? 5 : d.stun })),
  }
}
export function stepDeparture(s: Shift) {
  s.departure++
  s.clock += 1 / 60
  s.tick++
  if (s.extracted) {
    s.siren = s.storm = 0
    s.bus.dwell = 0
    cruise(s)
    for (const p of s.runners) {
      p.x = s.bus.x
      p.z = s.bus.z
      p.bearing = p.yaw = s.bus.yaw
    }
  }
  return s.departure >= (s.extracted ? 150 : 84)
}
