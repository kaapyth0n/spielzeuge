import { dist, mix, open, pt, turn, tunnel, type Point } from './port'
import type { Tide } from './tide'

export type Worker = Point & { index: number; y: number; yaw: number; speed: number }
const face = (a: Point, b: Point) => Math.atan2(b.x - a.x, b.z - a.z)
const spread = [0, 0.81, -0.81, 1.57, -1.57, 2.35, -2.35, Math.PI]

// The three named passengers own the save and the escort rules. Their
// eight colleagues follow the route the last passenger actually walked.
// Keep a few metres of footsteps here, never a second route in the save.
export class Shift {
  crew: Worker[] = []
  private trail: Point[] = []
  private heading = Math.PI / 2

  private row(tail: Point, distance: number) {
    let from = tail
    for (const q of this.trail) {
      const length = dist(from, q)
      if (length >= distance)
        return { ...pt(mix(from.x, q.x, distance / length), mix(from.z, q.z, distance / length)), yaw: face(q, from) }
      distance -= length
      from = q
    }
    const yaw = this.heading
    return { x: from.x - Math.sin(yaw) * distance, z: from.z - Math.cos(yaw) * distance, yaw }
  }

  update(game: Tide, trio: readonly Point[], dt: number, reset: boolean) {
    const p = game.p
    const tail = p.escort === 0 ? game.tail : undefined
    if (p.saved & 1 || (!tail && p.below)) {
      this.crew.length = this.trail.length = 0
      return
    }
    if (!tail || reset) {
      this.trail.length = 0
      this.heading = tail && dist(tail, p) > 0.2 ? face(tail, p) : Math.PI / 2
    }
    if (tail && (!this.trail.length || dist(tail, this.trail[0]) > 0.23)) {
      if (this.trail.length) this.heading = face(this.trail[0], tail)
      this.trail.unshift(pt(tail.x, tail.z))
      this.trail.length = Math.min(24, this.trail.length)
    }
    if (!tail && this.crew.length && dist(p, trio[0]) > 14) return
    const occupied: Point[] = [p, ...trio]
    const empty = (q: Point) =>
      p.below
        ? tunnel(q.x, q.z, 0.26)
        : open(q.x, q.z, game.bridge, 0.26) && (!game.trafficFree || game.trafficFree(q.x, q.z))
    const free = (q: Point) => empty(q) && occupied.every((a) => dist(q, a) > 0.77)
    for (let index = 0; index < 8; index++) {
      const side = index % 2 ? 1 : -1,
        rank = index >> 1
      const row = tail ? this.row(tail, 1.34 + rank * 1.14) : { x: -34.47 - rank * 1.05, z: 49.78, yaw: this.heading }
      const target = pt(row.x + side * 0.57 * Math.cos(row.yaw), row.z - side * 0.57 * Math.sin(row.yaw))
      let dest = target
      if (!free(target)) {
        for (const a of spread) {
          const yaw = row.yaw + side * Math.PI * 0.5 + a
          const q = pt(target.x + Math.sin(yaw) * 0.98, target.z + Math.cos(yaw) * 0.98)
          if (free(q)) {
            dest = q
            break
          }
        }
        if (dest === target && !empty(target)) dest = tail || row
      }
      const m = (this.crew[index] ??= { index, ...dest, speed: 0, yaw: row.yaw, y: 0.045 })
      const close = occupied.find((a) => dist(a, m) < 0.65)
      if (close && !reset) {
        const away = face(close, m)
        dest = pt(close.x + 0.78 * Math.sin(away), close.z + 0.78 * Math.cos(away))
      }
      const gap = dist(m, dest)
      if (reset || gap > 9) {
        m.x = dest.x
        m.z = dest.z
        m.speed = 0
        m.yaw = row.yaw
      } else if (dt > 0) {
        const step = Math.min(dt * 6.4, gap)
        const look = gap > 0.12 ? face(m, dest) : dist(p, m) < 7 ? face(m, p) : row.yaw
        let speed = 0
        if (step > 0.001) {
          const heading = face(m, dest)
          for (const a of spread) {
            const q = pt(m.x + Math.sin(heading + a) * step, m.z + Math.cos(heading + a) * step)
            if (
              !empty(q) ||
              (!close && gap < 0.6 && dist(q, dest) >= gap) ||
              occupied.some((b) => dist(b, q) < 0.66 && dist(b, q) < dist(b, m))
            )
              continue
            m.x = q.x
            m.z = q.z
            speed = step / dt
            break
          }
        }
        m.yaw = turn(m.yaw, look, 1 - Math.exp(-dt * 10))
        m.speed = mix(m.speed, speed, 1 - Math.exp(-dt * 14))
      }
      occupied.push(m)
    }
  }
}
