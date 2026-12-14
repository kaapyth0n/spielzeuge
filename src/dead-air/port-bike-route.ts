// Pedestrians prefer pavements and zebra crossings. Riders prefer the
// empty centre of the road. Both reuse a reverse field until the goal,
// the drawbridge or the mode of travel changes.
export type Crossings = readonly (readonly number[])[]
let target = -1
let streets: Uint8Array | undefined
let signals: Crossings | undefined
let via = new Int16Array(0)
export function streetLine(m: Uint8Array, width: number, start: number, end: number, crossings?: Crossings) {
  if (target !== end || streets !== m || signals !== crossings) {
    target = end
    streets = m
    signals = crossings
    via = new Int16Array(m.length).fill(-1)
    const cost = new Int16Array(m.length).fill(32767)
    const queue: number[][] = [[end]]
    cost[end] = 0
    via[end] = end
    for (let d = 0; d < queue.length; d++) {
      if (!queue[d]) continue
      for (const curr of queue[d]) {
        if (cost[curr] !== d) continue
        const px = (curr % width) * 2 - 94,
          pz = Math.floor(curr / width) * 2 - 84
        const x = Math.abs(px),
          z = Math.abs(pz)
        const north = Math.min(x, Math.abs(x - 44), Math.abs(x - 88))
        const east = Math.min(Math.abs(z - 44), Math.abs(z - 14), Math.abs(z - 76))
        // The painted strips in horizon.ts sit six metres from each junction.
        const zebra =
          crossings &&
          ((north === 6 && east < 4) || (east === 6 && north < 4)) &&
          crossings.some(([cx, cz]) => Math.abs(px - cx) <= 6 && Math.abs(pz - cz) <= 6)
        for (const step of [width, -width, 1, -1]) {
          const next = curr + step
          if (!m[next]) continue
          const lane = Math.abs(step) === 1 ? east : north
          const turn = curr !== end && step !== curr - via[curr]
          const costOfStep = crossings
            ? (lane === 2 ? 9 : lane === 0 ? 5 : zebra && lane === 6 ? 3 : 4) + (turn ? 2 : 0)
            : (lane === 0 ? 3 : lane === 2 ? 10 : 5) + (turn ? 6 : 0)
          const v = d + costOfStep
          if (v >= cost[next]) continue
          cost[next] = v
          via[next] = curr
          ;(queue[v] ??= []).push(next)
        }
      }
    }
  }
  const route: number[] = []
  if (via[start] >= 0) for (let k = start; k !== end; k = via[k]) route.push(via[k])
  return route
}
