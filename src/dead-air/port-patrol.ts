import { blocks, dist, mix, pt, sites, turn, type Point } from './port'
import { fieldObjects } from './port-probe-state'
import { berth } from './port-reunion'
import type { Tide } from './tide'

// A drone can cross the canal, cars and fences. Facades block both its
// sensor and its flight. Exact ray-box clipping also shapes the map and
// street light cones. Sampling every metre misses thin corners.
const walls = blocks.map((b) => ({ x: b.x, z: b.z, a: b.w / 2 + 0.24, b: b.d / 2 + 0.24 }))
export function sightDistance(a: Point, dx: number, dz: number, limit: number, pad = 0, boxes = walls) {
  const x = Math.abs(dx) < 1e-8 ? 1e-8 : dx
  const z = Math.abs(dz) < 1e-8 ? 1e-8 : dz
  for (const w of boxes) {
    const u = w.x - a.x,
      v = w.z - a.z,
      rx = w.a + pad,
      rz = w.b + pad
    if (Math.abs(u) > limit + rx || Math.abs(v) > limit + rz) continue
    const l = (u - rx) / x,
      r = (u + rx) / x,
      t = (v - rz) / z,
      b = (v + rz) / z
    const enter = Math.max(0, Math.min(l, r), Math.min(t, b))
    if (enter < limit && enter < Math.min(Math.max(l, r), Math.max(t, b))) limit = enter
  }
  return limit
}
export function patrolSight(a: Point, b: Point) {
  const d = dist(a, b)
  return d < 1e-5 || sightDistance(a, (b.x - a.x) / d, (b.z - a.z) / d, d) >= d - 0.0001
}

const refuge = pt(0, 58)
export function sanctuary(p: Point) {
  if (dist(p, refuge) < 8 || dist(p, berth) < 5.4) return true
  for (let i = 0; i < 23; i++) {
    const s = sites[i],
      r = i === 4 || i === 3 ? 5.4 : 3.85
    if (Math.abs(s.x - p.x) < r && dist(s, p) < r) return true
  }
  return fieldObjects.some((q) => dist(q, p) < 3.6)
}
export const patrols = [
  [-44, 44, 0, 44],
  [44, 14, 44, -14],
  [-44, 14, -44, -14],
  [-88, -44, -21, -44],
  [70, -44, 8, -44],
  [44, 44, 88, 44],
  [-88, 14, 0, 14],
  [0, -14, 88, -14],
  [-44, -76, -44, -40],
  [0, 14, 0, 53],
  [0, -44, 0, -12],
  [88, -76, 88, -14],
  [-88, 14, -88, 76],
  [44, -76, 44, -44],
]
export function patrol(id: number, clock: number) {
  const [x, z, u, v] = patrols[id],
    length = Math.hypot(u - x, v - z)
  const t = ((clock * (2.5 + (id % 3) * 0.42)) / length + id * 0.43 + 0.55) % 2,
    forward = t < 1
  return {
    ...pt(mix(x, u, forward ? t : 2 - t), mix(z, v, forward ? t : 2 - t)),
    yaw: Math.atan2(u - x, v - z) + (forward ? 0 : Math.PI),
  }
}

type Phase = 'route' | 'signal' | 'mark' | 'track' | 'search' | 'charge'
export function guard(id: number) {
  return {
    ...patrol(id, 0),
    id,
    stun: 0,
    alert: 0,
    lock: 0,
    pursuit: 0,
    offline: false,
    phase: 'route' as Phase,
    group: false,
    point: pt(0, 0),
    wind: 0,
    back: [] as Point[],
  }
}
export type Guard = ReturnType<typeof guard>
export const reach = (g: Guard) => (g.phase === 'track' || g.phase === 'charge' ? 17 : 13)
export const armed = (g: Guard) => !g.stun && (g.phase === 'mark' || g.phase === 'track' || g.phase === 'charge')
export const strikingRadius = 2.85
const windTime = 0.8
const bit = (n: number, i: number) => !!(n & (1 << i))

function offline(game: Tide, id: number, extra: number, dark: boolean) {
  const { p, crew } = game
  return (
    p.ending === 2 ||
    (p.ending === 1 && dark) ||
    (id >= 10 && extra < 2) ||
    (id < 3 && bit(p.cleared, id)) ||
    (id === 0 && bit(p.victory, 0)) ||
    (id === 1 && bit(p.victory, 1)) ||
    (id === 3 && bit(p.victory, 2)) ||
    ((id === 6 || id < 3) && bit(p.victory, 3)) ||
    (id === 9 && !p.saved) ||
    (id === 2 && crew.relations[4] === 3) ||
    (id === 6 && game.battle.active && game.battle.pack === 3)
  )
}
function move(d: Guard, q: Point, step: number, back = false) {
  const gap = dist(d, q)
  if (gap < 0.001) return
  const x = (q.x - d.x) / gap,
    z = (q.z - d.z) / gap
  step = Math.min(step, gap)
  if (!back) {
    // Store only turns. Returning round the corner is important when a
    // hunt ends across a building from the drone's normal patrol route.
    step = Math.max(0, sightDistance(d, x, z, step + 0.003) - 0.003)
    const last = d.back.at(-1)
    if (!last || !patrolSight(last, { x: d.x + x * step, z: d.z + z * step })) d.back.push(pt(d.x, d.z))
  }
  d.x += x * step
  d.z += z * step
}
function home(d: Guard, t: number, dt: number) {
  const q = patrol(d.id, t)
  const last = d.back.at(-1)
  const next = last && !patrolSight(d, q) ? last : q
  const yaw = dist(d, next) < 0.1 ? q.yaw : Math.atan2(next.x - d.x, next.z - d.z)
  d.yaw = turn(d.yaw, yaw, 1 - Math.exp(-dt * 7))
  // Keep the way back until the rail is actually reached. The moving
  // rendezvous may pass behind a second corner while we return.
  move(d, next, dt * 5.2, !last || next === last)
  if (dist(d, next) < 0.01) {
    if (next === last) d.back.pop()
    else d.back.length = 0
  }
}

export type PatrolHit = { group: boolean }

// Dispatch owns one active channel across the whole city. Nobody else
// inherits the target when the leader is stunned, misses or loses sight.
export class Patrol {
  lead?: Guard
  private rest = 0
  private left = 0
  private seen = 0
  private last = pt(0, 0)
  private recheck = 0
  private signal = false
  private reacquired = false
  private readonly sorties: number[] = []
  private peaceUntil = 0
  private afterMap = 0
  private paused = false
  serial = 0
  scanning = false
  get threat() {
    return this.lead && armed(this.lead) ? this.lead : undefined
  }

  // Give the player time to find the controls after reading a map. Opening
  // and closing a menu repeatedly cannot extend one warning indefinitely.
  resume() {
    const lead = this.threat
    if (!lead || this.paused) return
    this.paused = true
    this.afterMap = 1.6
    if (lead.phase === 'charge') {
      lead.phase = 'track'
      lead.wind = 0
    }
  }

  private finish(rest: number, lock: number) {
    const d = this.lead
    if (!d) return
    d.lock = Math.max(d.lock, lock)
    d.alert = d.pursuit = d.wind = 0
    d.phase = 'route'
    d.group = false
    this.lead = undefined
    this.signal = false
    this.rest = Math.max(this.rest, rest)
    this.afterMap = 0
    this.paused = false
  }
  dismiss() {
    this.finish(0, 0)
  }

  // A range ping gives away its *origin*. It does not hand every drone
  // the player's new position several seconds later, behind a wall.
  broadcast(game: Tide, distance: number, duration: number) {
    const { p } = game
    if (
      game.active(6) ||
      this.lead ||
      this.rest ||
      this.sorties.length >= 3 ||
      game.battle.active ||
      p.clock < this.peaceUntil ||
      p.room ||
      p.below ||
      game.loft.active
    )
      return
    let nearest: Guard | undefined
    for (const d of game.guards) {
      if (d.stun || d.lock || d.offline) continue
      const gap = dist(d, p)
      if (gap < distance) {
        nearest = d
        distance = gap
      }
    }
    if (!nearest) return
    const d = nearest
    this.signal = true
    this.lead = d
    this.left = duration
    this.reacquired = false
    d.pursuit = duration
    d.phase = 'signal'
    d.point = pt(p.x, p.z)
  }

  private mark(d: Guard, q: Point, group: boolean, clock: number) {
    if (!this.lead) {
      this.left = 6
      this.reacquired = false
    }
    this.lead = d
    this.serial++
    this.seen = 0
    d.phase = 'mark'
    d.group = group
    d.point = pt(q.x, q.z)
    this.last = pt(q.x, q.z)
    d.alert = 0.32
    d.pursuit = 0
    if (!this.reacquired) this.sorties.push(clock)
  }

  private search(d: Guard) {
    d.phase = 'search'
    d.point = pt(this.last.x, this.last.z)
    d.wind = d.alert = d.pursuit = 0
    this.left = Math.min(this.left, 2.4)
    this.recheck = 0.65
  }

  step(game: Tide, dt: number, extra: number, dark: boolean): PatrolHit | undefined {
    const { p, guards, kit, battle } = game
    if (battle.active) this.peaceUntil = p.clock + 12
    this.rest = Math.max(0, this.rest - dt)
    this.afterMap = Math.max(0, this.afterMap - dt)
    while (this.sorties.length && this.sorties[0] < p.clock - 20) this.sorties.shift()
    const peace = game.loft.active || battle.active || p.clock < this.peaceUntil
    const job = p.escort >= 0 || p.job >= 0
    const safe = peace || (!job && !this.signal) || sanctuary(p)
    const tail = p.escort >= 0 ? game.tail : undefined
    const tailFree = !safe && tail && (!kit.phase || !kit.linked(game)) && !sanctuary(tail)
    const jam = game.active(6)
    if (this.lead && (!guards.includes(this.lead) || peace || (!job && !this.signal))) this.dismiss()
    if (this.lead?.stun) this.finish(2.4, 4)
    if (this.lead && safe && armed(this.lead)) this.finish(1.7, 3)
    // Fewer passes near the works and cinema. The docks and timed
    // deliveries keep the full challenge even when visited first.
    const limit = p.escort < 0 ? 3 : p.escort + 1
    const canBegin = job && !safe && !this.lead && !this.rest && this.sorties.length < limit
    this.scanning = canBegin
    let select: Guard | undefined,
      rear = false,
      closest = Infinity
    for (const d of guards) {
      d.offline = offline(game, d.id, extra, dark)
      d.stun = d.offline ? 1 : Math.max(0, d.stun - dt)
      d.lock = Math.max(0, d.lock - dt)
      if (d.stun) {
        if (d === this.lead) this.finish(2.4, 4)
        d.alert = d.pursuit = 0
        continue
      }
      const group = !!(tailFree && (!game.waiting || dist(tail, d) < 5) && (kit.phase || dist(tail, d) < dist(p, d)))
      const q = group ? tail : p
      if (!peace && kit.lure && d.phase !== 'charge' && kit.bait(game, d, q) && patrolSight(d, kit.lure)) {
        const last = d.back.at(-1)
        if (!last || !patrolSight(last, kit.lure)) d.back.push(pt(d.x, d.z))
        if (kit.distract(game, d, q, dt)) {
          if (d === this.lead) this.finish(2.5, 4)
          continue
        }
      }
      if (d === this.lead) continue
      home(d, p.clock, dt)
      if (!canBegin || d.lock || (!group && kit.phase)) continue
      const gap = dist(q, d)
      if (gap >= reach(d) || gap >= closest) continue
      // Stragglers call for help across the street. Let them regroup
      // or explicitly leave them waiting in cover to keep them quiet.
      const separated = tailFree && !game.waiting && game.range > 9
      const noise = separated ? 12 : p.ride ? 10 : game.sprint ? 7 : group ? 6 : 3.5
      const front = (q.x - d.x) * Math.sin(d.yaw) + (q.z - d.z) * Math.cos(d.yaw)
      if ((gap < noise || front > gap * 0.65) && patrolSight(d, q)) {
        select = d
        rear = group
        closest = gap
      }
    }
    if (select) this.mark(select, rear && tail ? tail : p, rear, p.clock)
    const d = this.lead
    if (!d) return
    this.left -= dt
    if (this.left <= 0 && d.phase !== 'charge') {
      this.finish(2.6, 5)
      return
    }
    const q = d.group ? tail : p
    const visible = !safe && q && (d.group ? tailFree : !kit.phase) && dist(d, q) < reach(d) && patrolSight(d, q)
    const face = (a: Point) => (d.yaw = turn(d.yaw, Math.atan2(a.x - d.x, a.z - d.z), 1 - Math.exp(-dt * 9)))
    if (d.phase === 'signal' || d.phase === 'search') {
      const radio = d.phase === 'signal'
      d.pursuit = radio ? this.left : 0
      this.recheck -= dt
      const here = dist(d, d.point) < 0.65
      if (!here) {
        face(d.point)
        move(d, d.point, dt * (jam ? 3.9 : 5.7))
      } else d.yaw += dt * 1.9
      if (!visible || (!radio && (this.reacquired || this.recheck > 0 || this.left < 1.4))) return
      // Only a runner who actually reappears in the search cone can be
      // identified again. Reacquisition never extends the original hunt.
      const forward = (q.x - d.x) * Math.sin(d.yaw) + (q.z - d.z) * Math.cos(d.yaw)
      if (forward < dist(d, q) * 0.65 && dist(d, q) > 3) return
      if (!radio) this.reacquired = true
      this.mark(d, q, d.group, p.clock)
      return
    }
    if (!visible) {
      this.search(d)
      return
    }
    this.last.x = q.x
    this.last.z = q.z
    if (d.phase === 'charge') {
      d.wind = Math.min(1, d.wind + dt / windTime)
      if (d.wind < 1) return
      const hit = !game.grace && !this.afterMap && dist(d.point, q) <= strikingRadius && patrolSight(d, q)
      const group = d.group
      this.finish(p.escort === 0 && !p.saved ? 6 : 3.2, 9)
      if (!hit) return
      if (kit.reflect(game, group)) {
        d.stun = 5.5
        p.jams++
        return
      }
      return { group }
    }
    const dx = q.x - d.point.x,
      dz = q.z - d.point.z
    d.point.x = q.x
    d.point.z = q.z
    face(q)
    this.seen += dt
    if (d.phase === 'mark') {
      d.alert = Math.min(1, 0.32 + this.seen * (jam ? 0.45 : 0.92))
      if (d.alert < 1) return
      d.phase = 'track'
    }
    d.pursuit = Math.max(0.001, this.left)
    const range = dist(q, d)
    move(d, q, Math.min(Math.max(0, range - 1.6), dt * (jam ? 4.1 : 7.1 + 0.4 * extra)))
    if (range < 3.3 && this.seen >= 1.08 && !this.afterMap && !game.grace) {
      // Lead a steady walk by a quarter second, then freeze the aim.
      // An actual human has 300 ms to react and still clear the ring
      // from rest. Carrying on in a straight line at walking pace is risky.
      const k = Math.min(0.25 / Math.max(0.0001, dt), 1.25 / Math.max(0.0001, Math.hypot(dx, dz)))
      const aim = pt(q.x + dx * k, q.z + dz * k)
      if (patrolSight(d, aim) && patrolSight(q, aim)) d.point = aim
      d.phase = 'charge'
      d.wind = 0
    }
  }
}
