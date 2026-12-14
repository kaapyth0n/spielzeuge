import { clamp, dist, open, pt, type Point } from './port'
import { stepAside } from './port-chassis'
import type { Tide } from './tide'

// Host positions are visual. Keep the entrance, compass, interaction radius,
// partner and shot marks at their authored coordinates.
export class StreetHost {
  spot: Point
  pace = 0
  heading = 0
  private destination: Point
  private readonly steps: Point[]
  private readonly home: Point

  constructor(home: Point) {
    this.home = home
    this.spot = this.destination = home
    this.steps = Array.from({ length: 16 }, (_, i) => {
      const a = (i * Math.PI) / 8
      return pt(home.x + 1.36 * Math.cos(a), home.z + 1.36 * Math.sin(a))
    })
  }

  reset() {
    this.pace = 0
    this.spot = this.destination = this.home
  }

  update(game: Pick<Tide, 'p' | 'vx' | 'vz' | 'bridge' | 'trafficFree'>, dt: number, occupied: readonly Point[]) {
    const { p, vx, vz, bridge } = game
    const home = this.home
    if (p.ride) {
      this.pace = 0
      this.spot = this.destination = stepAside(home, this.spot, p, bridge)
      return
    }
    const clear = (q: Point) =>
      open(q.x, q.z, bridge, 0.38) &&
      (!game.trafficFree || game.trafficFree(q.x, q.z)) &&
      occupied.every((a) => dist(a, q) > 0.85)

    // Predict the closest point on the next half second of the player's path.
    // Yaw and camera are deliberately irrelevant. Keep the chosen footmark
    // until the player passes by or changes course towards the new position.
    const speed2 = vx * vx + vz * vz
    const approach = (q: Point, horizon = 0.58) => {
      const x = q.x - p.x,
        z = q.z - p.z
      const t = speed2 < 0.01 ? 0 : clamp((x * vx + z * vz) / speed2, 0, horizon)
      return Math.hypot(x - vx * t, z - vz * t)
    }
    const closest = approach(home)
    const previous = this.spot
    if (closest > 1.84 && clear(home)) this.destination = home
    else if (approach(this.destination) < 1.05 || !clear(this.destination)) {
      let best = -Infinity
      for (const step of this.steps) {
        if (!clear(step)) continue
        const score =
          Math.min(1.2, approach(step, 1.2)) - 0.13 * dist(step, previous) + 0.11 * Math.abs(step.x - home.x)
        if (score > best) {
          best = score
          this.destination = step
        }
      }
    }
    const target = this.destination
    const gap = dist(previous, target)
    const k = gap > 0 ? Math.min(1, ((target === home ? 1.4 : 3.1) * dt) / gap) : 1
    const next =
      k === 1 ? target : pt(previous.x + k * (target.x - previous.x), previous.z + k * (target.z - previous.z))
    this.spot = clear(next) ? next : previous
    if (dist(p, this.spot) < 0.84) {
      // Walk around a sudden reversal rather than cutting across the player.
      // Only a save resumed directly on the entrance starts at the side mark.
      if (previous === home && dist(p, previous) < 0.2) this.spot = target
      else {
        const yaw = Math.atan2(this.spot.x - p.x, this.spot.z - p.z)
        for (let i = 0; i < 16; i++) {
          const a = yaw + (Math.ceil(i / 2) * (i % 2 ? 1 : -1) * Math.PI) / 8
          const q = pt(p.x + Math.sin(a) * 0.85, p.z + Math.cos(a) * 0.85)
          if (!clear(q)) continue
          this.spot = q
          break
        }
      }
    }
    const distance = dist(this.spot, previous)
    this.pace = distance <= 3.2 * dt && dt > 0 ? distance / dt : 0
    this.heading = Math.atan2(this.spot.x - previous.x, this.spot.z - previous.z)
  }
}
