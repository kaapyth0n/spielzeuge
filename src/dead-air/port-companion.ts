import { dist, open, pt, route, sites, turn, type Point } from './port'
import { crossings } from './port-flow'
import { neighbours } from './street-life'
import { clipsEquipment } from './street-work'
import type { Tide } from './tide'

// Keep the whole pair in a portrait frame at the standard camera distance.
const separation = 1.13
const angle = (a: Point, b: Point) => Math.atan2(b.x - a.x, b.z - a.z)
const offset = (q: Point, yaw: number, d: number) => pt(q.x + Math.sin(yaw) * d, q.z + Math.cos(yaw) * d)

function clear(g: Tide, q: Point) {
  return open(q.x, q.z, g.bridge) && !clipsEquipment(g, q.x, q.z) && (!g.trafficFree || g.trafficFree(q.x, q.z))
}

// How far can a pedestrian go in one straight line? The same footprint
// applies to the shoulder mark, a shortcut and a street crossing.
function room(g: Tide, a: Point, yaw: number, limit: number) {
  const steps = Math.ceil(limit / 0.11)
  for (let n = 1; n <= steps; n++) if (!clear(g, offset(a, yaw, (n * limit) / steps))) return ((n - 1) * limit) / steps
  return limit
}

function detour(g: Tide, q: Point, target: Point, radius: number, minimum = 0.48) {
  const yaw = angle(q, target)
  let chosen: Point | undefined
  let best = Infinity
  for (let i = 0; i < 24; i++) {
    const a = yaw + (Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI) / 14
    const d = room(g, q, a, radius)
    if (d < minimum) continue
    if (i === 0 && d === radius) return target
    const next = offset(q, a, d)
    // Prefer passing a whole car to nibbling away at its front corner.
    const score = dist(next, target) - 0.28 * d
    if (score < best) {
      best = score
      chosen = next
    }
  }
  return chosen
}

export class Companion {
  heading = 0
  pace = 0
  private tail?: Point
  private side = -1
  private yaw = 0
  private around?: Point
  private waited = false
  private blocked = 0
  private hint?: Point
  private until = 0

  // Use the saved physical position on reload. Only a new walk or an old
  // one-point save needs the initial separation from the player's body.
  join(g: Tide) {
    const { p, tail } = g
    this.tail = tail
    this.yaw = Math.PI - p.bearing
    this.side = -1
    this.waited = g.waiting
    this.pace = this.blocked = 0
    this.around = this.hint = undefined
    if (g.range < 0.25 && !g.waiting) {
      // Leave the first stretch clear even if the player asks the host
      // to wait right at the door. The objective may be around a corner.
      const goal = sites[28 + p.out]
      const exit = route(p, goal, g.bridge, false, crossings).find((q) => dist(p, q) > 4) ?? goal
      const side = Math.sin(angle(p, exit) - this.yaw) < -0.5 ? 1 : -1
      for (const a of [side, -side, -1.75, 1.75, 0, 2]) {
        const q = offset(p, this.yaw + (a * Math.PI) / 2, separation)
        if (clear(g, q) && neighbours(g).every((n) => dist(q, n) > 0.86)) {
          Object.assign(tail, q)
          break
        }
      }
    }
    this.heading = angle(tail, p)
  }

  // A stopped car can cover the next bend of the drawn line. Wait for
  // passing traffic before suggesting a way around the bumper. The player
  // keeps full control of the stick, including when ignoring the arrow.
  guide(g: Tide, path: Point[]) {
    const p = g.p
    if (this.hint && (dist(p, this.hint) < 4.05 || this.blocked > 0.9 || p.clock > this.until)) this.hint = undefined
    if (!this.hint && this.blocked > 0.25 && g.trafficFree) {
      const q = path.find((q) => dist(p, q) > 4) ?? path.at(-1)!
      const via = detour(g, p, q, 5.6, 4.5)
      if (via && via !== q) {
        this.until = p.clock + 0.8
        this.hint = via
      }
    }
    if (!this.hint) return path
    const next = path.findIndex((q) => dist(p, q) > 4)
    return [this.hint, ...path.slice(next)]
  }

  private aim(g: Tide) {
    const { p, tail } = g
    const goal = sites[28 + p.out]
    const near = dist(p, goal)
    // Change shoulders only once the walker actually crosses the path.
    const side = (tail.x - p.x) * Math.cos(this.yaw) - (tail.z - p.z) * Math.sin(this.yaw)
    if (Math.abs(side) > 0.47) this.side = Math.sign(side)
    // The host knows this corner. Go ahead to show the last few metres,
    // then turn to face the player if they stop. Never pull them off course.
    const arrive = near < 11 && Math.cos(angle(p, goal) - this.yaw) > 0.45
    if (!arrive && g.speed < 0.25 && g.range > 1 && g.range < 1.75) return tail
    const along = arrive ? Math.min(1.82, near * 0.66) : g.speed < 0.25 ? 0 : 0.14
    const center = offset(p, this.yaw, along)
    for (const side of [this.side, -this.side]) {
      const q = offset(center, this.yaw + (side * Math.PI) / 2, separation)
      if (clear(g, q) && neighbours(g).every((n) => dist(q, n) > 0.86)) return q
    }
    return offset(p, this.yaw, -1.26)
  }

  // Keep old breadcrumbs for blind corners. As soon as the shoulder is
  // reachable, forget the trail, including any U-turns the player made.
  private next(g: Tide) {
    const { tail, p } = g
    const target = this.aim(g)
    const gap = dist(tail, target)
    if (g.range <= 3 && room(g, tail, angle(tail, target), gap) === gap) {
      p.van.length = 1
      return target
    }
    for (let i = Math.min(14, p.van.length - 1); i > 0; i--) {
      const q = p.van[i],
        d = dist(tail, q)
      if (i > 1 && (d > 5.5 || room(g, tail, angle(tail, q), d) < d)) continue
      p.van.splice(1, d < 0.24 ? i : i - 1)
      break
    }
    return p.van[1] ?? target
  }

  // A solo return follows the same street signs, without a second actor.
  traffic(dt: number, blocked: boolean) {
    this.blocked = blocked ? this.blocked + dt : 0
  }

  step(g: Tide, dt: number, light: number) {
    const { tail, p } = g
    if (this.tail !== tail) this.join(g)
    this.pace = 0
    if (g.waiting) {
      this.waited = true
      this.heading = turn(this.heading, angle(tail, p), 1 - Math.exp(-dt * 5))
      return
    }
    // A long wait can leave a street full of traffic between the pair.
    // Rejoin via crossings instead of replaying the player's whole detour.
    if (this.waited && g.range > 5) p.van = [tail, ...route(tail, p, g.bridge, false, crossings)]
    this.waited = false
    const before = pt(tail.x, tail.z)
    if (g.speed > 0.25) this.yaw = turn(this.yaw, Math.atan2(g.vx, g.vz), 1 - Math.exp(-dt * 11))
    let target = this.next(g)
    const gap = dist(tail, target)
    const look = Math.min(gap, 1.45)
    if (this.around && (dist(this.around, tail) < 0.24 || !clear(g, this.around))) this.around = undefined
    if (room(g, tail, angle(tail, target), look) < look) {
      const aim = p.van.find((q, i) => i && dist(tail, q) > 4) ?? target
      this.around ??= detour(g, tail, aim, 2.4)
      if (this.around) target = this.around
    } else this.around = undefined
    const speed = Math.min(7.8 + light, Math.max(g.speed, 1.6) + gap * 4)
    const step = Math.min(speed * dt, dist(tail, target))
    let next = offset(tail, angle(tail, target), step)
    if (dist(p, next) < 0.93) {
      const away = angle(p, next)
      for (const a of [0, 0.18, -0.18, 0.36, -0.36]) {
        const q = offset(p, away + a, 0.94)
        if (clear(g, q)) {
          next = q
          break
        }
      }
    }
    if (clear(g, next)) Object.assign(tail, next)
    else {
      this.around = undefined
      if (clear(g, pt(tail.x, next.z))) tail.z = next.z
      else if (clear(g, pt(next.x, tail.z))) tail.x = next.x
    }
    this.pace = dist(before, tail) / dt
    const yaw = this.pace > 0.15 ? angle(before, tail) : angle(tail, p)
    this.heading = turn(this.heading, yaw, 1 - Math.exp(-dt * (this.pace > 0.15 ? 14 : 5)))
  }
}
