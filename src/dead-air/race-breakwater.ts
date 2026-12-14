import type { Driver, Gate, Race } from './races'
import type { Fx } from './engine'

export const swells = [
  { start: 470, end: 790, side: 1 },
  { start: 1870, end: 2250, side: -1 },
  { start: 2690, end: 2870, side: 1 },
] as const

// The breakers always occupy the same space. Lighting and spray may move,
// but the leading lip, navigable ribbon and deep water are course geometry.
export function surfAt(s: number) {
  for (let id = 0; id < swells.length; id++) {
    const { start, end, side } = swells[id]
    if (s < start || s > end) continue
    const u = (s - start) / (end - start)
    const line =
      id === 0
        ? 0.5 + 0.045 * Math.cos(2 * Math.PI * u)
        : id === 1
        ? 0.43 + 0.161 * Math.cos(2 * Math.PI * u)
        : 0.38 + 0.18 * u
    return { id, side, line, edge: line - 0.19, foam: line + 0.19 }
  }
}

// Horizontal alignment in stations and road half-widths. Zero slope and
// curvature at the joins keep the rack quiet on both ramp decks. The
// switchback behind the second swell feeds a long right onto the last lip.
// A relay continues past the old railway signal and down the freight pier.
const headlands = [
  [0, 0],
  [244, 5.1],
  [470, -2.5],
  [714, 4.6],
  [919, 2.4],
  [1160, -6.8],
  [1370, 0.6],
  [1512, -2.2],
  [1685, -2.2],
  [1867, 5.3],
  [2106, -4.7],
  [2288, 0.65],
  [2488, -6.4],
  [2661, -1.69],
  [2874, 5.9],
  [2982, 4.7],
  [3155, 4.7],
  [3392, -4.4],
  [3756, -4.4],
  [4004, 6.45],
  [4202, 0.45],
  [4412, -6.65],
  [4618, 1.1],
  [4816, 4.75],
] as const
export function breakwaterCourse(s: number) {
  let lo = 0,
    hi = headlands.length - 1
  if (s <= 0) return 0
  if (s >= headlands[hi][0]) return headlands[hi][1]
  while (hi - lo > 1) {
    const mid = (hi + lo) >> 1
    if (headlands[mid][0] <= s) lo = mid
    else hi = mid
  }
  const [start, x] = headlands[lo]
  const [end, y] = headlands[hi]
  const t = (s - start) / (end - start)
  return x + (y - x) * t * t * t * (10 + t * (6 * t - 15))
}

// Each pair of shutters has a visible line through it. The cut between
// the foam and dry pad remains open on both sides, including the S bend.
// Intentionally no blind slalom on landing or in the final sprint.
export const firstPad = 577
const cuts: [number, number, number, number?][] = [
  [158, 1, 0],
  [325, 0, -1],
  [firstPad, -1, 0],
  [860, 0, 1],
  [1015, -1, 0],
  [1162, 1, -1, 0],
  [1304, 0, 1],
  [1413, -1, 0],
  [1750, 0, 1],
  [1941, 1, 0],
  [2187, 1, 0],
  [2367, 0, -1],
  [2498, -1, 0, 1],
  [2623, 0, -1],
  [2800, -1, 0],
  [3228, 1, 0],
  [3374, 0, -1],
  [3532, -1, 0],
  [3675, 1, 0, -1],
  [3810, 0, 1],
  [3952, -1, 0],
  [4095, 0, 1, -1],
  [4226, 1, 0],
  [4359, -1, 1],
  [4496, 0, -1],
  [4627, 1, -1, 0],
  [4773, -1, 0],
  [4924, 0, 1],
  [5070, 1, 0],
]
export function breakwaterGates(finish: number) {
  const gates: Gate[] = []
  for (const [s, pad, block, other] of cuts) {
    if (s > finish - 115) break
    gates.push({ s, x: 0.64 * block, type: 'block' })
    if (other !== undefined) gates.push({ s, x: 0.64 * other, type: 'block' })
    gates.push({ s, x: 0.64 * pad, type: 'pad' })
  }
  return gates
}

const clip = (x: number) => Math.max(0, Math.min(1, x))
const takeoff = [132, 186, 82]

// Water reaches each tyre gradually, even at the sharp charted boundary.
// 0 is dry, .24..65 is the blue riding line, .65..1 the darker undertow.
// A glancing scrape through the outside edge rolls off speed progressively.
function depth(x: number, section: NonNullable<ReturnType<typeof surfAt>>) {
  const local = x * section.side
  if (local < section.edge) return 0
  if (local > section.foam) return 0.65 + 0.35 * clip((local - section.foam) / 0.135)
  return 0.24 + 0.41 * clip((local - section.edge) / 0.38)
}

// Called AFTER chassis contacts. A blocked car can't collect distance by
// spending time in the foam. Slipping briefly costs a few metres. Crossing
// the whole section cannot trigger twice, even if a car shunts us back.
export function rideSurf(r: Race, p: Driver, before: number, fx: (id: Fx) => void) {
  const section = surfAt(p.s)
  if (!section) {
    p.water = p.towing = 0
    return
  }
  p.water = depth(p.x, section)
  const { id } = section
  if ((p.swell ?? -1) >= id) {
    p.towing = 1
    return
  }
  const inLine = p.water > 0 && p.water <= 0.65 && !p.hit
  const meters = Math.max(0, Math.min(p.s - Math.max(swells[id].start, before), p.v))
  const gain = inLine ? meters : -(p.water ? 1.28 : 0.68) * meters
  p.towing = clip((p.towing ?? 0) + gain / takeoff[id])
  if (p.towing < 1) return
  p.swell = id
  p.surfs = (p.surfs ?? 0) + 1
  p.surfUntil = r.t + 90
  p.charge = Math.min(100, p.charge + 24)
  if (p.human) fx('splash')
}

// The cool crest lets a hot engine keep boosting. Countersteering still
// matters: the flooded shoulder pulls on the axle even with nitro engaged.
export function brine(p: Driver, t: number, other: number) {
  const wet = p.water ?? 0
  const over = clip((wet - 0.65) / 0.35)
  const drag = over * (0.18 + 0.13 * over)
  // Smooth out the departure, don't stack with ring, sprint or drift.
  const exit = 0.37 * clip(((p.surfUntil ?? 0) - t) / 16)
  return Math.max(exit, other) - drag
}
