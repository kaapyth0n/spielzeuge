import { footprint, hullCentre, hullWidth } from './race-contact'
import type { Driver, Race } from './races'

export type Traffic = Pick<Race, 'cars' | 'course'>

// Metres back from the rear axle, in the emitter's frame. Test each outlet
// independently so a car overlapping one corner leaves the other jet lit.
export function plumeLimit(race: Traffic, p: Driver, x: number, flow = 0) {
  let limit = Infinity
  let a: ReturnType<typeof footprint> | undefined
  for (const q of race.cars) {
    if (q === p || Math.abs(q.s - p.s) > 10 || Math.abs(q.flight - p.flight) > 3) continue
    a ??= footprint(race, p)
    const b = footprint(race, q)
    const dx = b.x - a.x,
      dz = b.z - a.z
    const side = dx * a.c - dz * a.s
    const rear = -dx * a.s - dz * a.c - hullCentre
    const c = b.c * a.c + b.s * a.s,
      s = b.s * a.c - b.c * a.s
    const depth = hullWidth * Math.abs(s) + b.length * Math.abs(c)
    if (rear + depth < 0.9) continue
    // Project the whole following hull across the slipping exhaust stream.
    // Include the width of the cone and a small gap for suspension travel.
    const spread = hullWidth * Math.abs(c + flow * s) + b.length * Math.abs(s - flow * c)
    if (Math.abs(side + flow * (rear - 1.028) - x) <= spread + 0.34) limit = Math.min(limit, rear - depth - 0.12)
  }
  return limit
}
