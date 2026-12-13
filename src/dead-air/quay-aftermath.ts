import { clamp, dist, lineOfSight, mix, open, pt, route, turn, type Point } from './port'
import type { Tide } from './tide'
import type { Unit } from './quay-squad'
import { packs, release } from './quay-types'

const exits = [
  [pt(-4, 59), pt(-41, 55)],
  [pt(84, 25), pt(47, 23), pt(85, 35)],
  [pt(-22, -55), pt(-41, -61), pt(-19, -68), pt(-34, -19)],
]
type Departing = Unit & { track: Point[]; delay: number; exitAge: number }
type Drop = { from: Point; to: Point; time: number }

// Retreat is independent of the next encounter. Never keep a battle active
// just for the stragglers, or let its reset resurrect a defeated squad.
export class Aftermath {
  private drops = new Map<number, Drop>()
  leaving = new Map<number, Departing>()
  drop(g: Tide, team: Unit[]) {
    const source = team.reduce((a, b) => (a.timer < b.timer ? a : b))
    const { p } = g
    const from = pt(source.x, source.z)
    const face = Math.atan2(from.x - p.x, from.z - p.z)
    let to = from
    // Throw the detached receiver clear of both the fighter and their fall.
    for (const a of [1.73, -1.73, 2.4, -2.4, 0.93, -0.93, 0]) {
      const q = pt(from.x + Math.sin(face + a) * 1.61, from.z + Math.cos(face + a) * 1.61)
      if (!open(q.x, q.z, g.bridge, 0.34) || dist(q, p) < 1 || team.some((e) => dist(q, e) < 0.9)) continue
      to = q
      break
    }
    this.drops.set(source.pack, { from, to, time: p.clock })
  }
  signal(index: number, clock: number) {
    // Older games only carry the district victory bits. On returning to the
    // city the recovered receiver sits at the original meeting point.
    const drop = this.drops.get(index)
    const from = drop?.from ?? packs[index],
      to = drop?.to ?? from
    const t = drop ? clamp(clock - drop.time, 0, 3) : 3
    const k = clamp((t - 0.05) / (release.clatter - 0.05), 0, 1)
    const bounce = clamp((t - release.clatter) / 0.32, 0, 1)
    const f = k * 0.89 + bounce * 0.11
    return {
      x: mix(from.x, to.x, f),
      z: mix(from.z, to.z, f),
      y: 0.157 + 1.12 * (1 - k) + 4.73 * k * (1 - k) + 0.61 * bounce * (1 - bounce),
      roll: f * Math.PI * 3,
      t,
    }
  }
  disperse(team: Unit[]) {
    for (const e of team) {
      this.leaving.set(e.key, { ...e, delay: e.order * 0.16, track: [], exitAge: 0 })
      e.move = 'idle'
    }
  }
  step(g: Tide, dt: number) {
    const { p } = g
    for (const [key, e] of this.leaving) {
      e.exitAge += dt
      const d = dist(e, p)
      if (d > 33 || !(p.victory & (1 << e.pack)) || (e.exitAge > 3 && d > 8 && !lineOfSight(e, p))) {
        this.leaving.delete(key)
        continue
      }
      if (e.move === 'down') {
        e.progress = 0.526 + 0.474 * clamp((e.exitAge - e.delay) / 1.01, 0, 1)
        if (e.progress >= 1) {
          e.track = route(e, exits[e.pack][e.order], g.bridge)
          e.move = 'run'
          e.speed = 0
        }
        continue
      }
      // Smooth the 2 m grid over clear pavement. The first grid cell can
      // itself be occupied by the player or another departing fighter.
      while (e.track.length > 1) {
        const q = e.track[1],
          steps = Math.ceil(dist(e, q) * 2.5)
        if (steps > 16) break
        let clear = true
        for (let i = 1; i < steps; i++)
          if (!open(mix(e.x, q.x, i / steps), mix(e.z, q.z, i / steps), g.bridge, 0.42)) {
            clear = false
            break
          }
        if (!clear) break
        e.track.shift()
      }
      const q = e.track[0]
      if (!q) {
        e.move = 'idle'
        e.speed = 0
        continue
      }
      const range = dist(q, e)
      if (range < 0.23) {
        e.track.shift()
        continue
      }
      const a = Math.atan2(q.x - e.x, q.z - e.z)
      const speed = (3.47 + e.order * 0.25) * Math.min(1, (e.exitAge - e.delay - 1) * 3)
      e.speed = 0
      for (const offset of [0, 0.7, -0.7, 1.32, -1.32, 1.75, -1.75, 2.24, -2.24]) {
        const next = pt(e.x + Math.sin(a + offset) * speed * dt, e.z + Math.cos(a + offset) * speed * dt)
        if (!open(next.x, next.z, g.bridge, 0.38) || (g.trafficFree && !g.trafficFree(next.x, next.z))) continue
        if (d < 1.01 && dist(next, p) < d) continue
        let blocked = false
        for (const other of this.leaving.values())
          if (other !== e && dist(other, next) < 0.68 && dist(other, next) < dist(other, e)) blocked = true
        if (blocked) continue
        e.yaw = turn(e.yaw, a + offset, 1 - Math.exp(-dt * 12.3))
        e.x = next.x
        e.z = next.z
        e.speed = speed
        break
      }
      e.move = e.speed > 0.3 ? 'run' : 'idle'
    }
  }
}
