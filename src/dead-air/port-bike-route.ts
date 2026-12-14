// A footpath may run down the middle of an oncoming lane. Prefer the
// unoccupied corridor between the two files, or a quiet side street.
// The reverse distance field is reused as the rider advances or deviates.
let target = -1
let streets: Uint8Array | undefined
let via = new Int16Array(0)
export function bikeLine(m: Uint8Array, width: number, start: number, end: number) {
  if (target !== end || streets !== m) {
    target = end
    streets = m
    via = new Int16Array(m.length).fill(-1)
    const cost = new Int16Array(m.length).fill(32767)
    const queue: number[][] = [[end]]
    cost[end] = 0
    via[end] = end
    for (let d = 0; d < queue.length; d++) {
      if (!queue[d]) continue
      for (const curr of queue[d]) {
        if (cost[curr] !== d) continue
        const x = Math.abs((curr % width) * 2 - 94),
          z = Math.abs(Math.floor(curr / width) * 2 - 84)
        const north = Math.min(x, Math.abs(x - 44), Math.abs(x - 88))
        const east = Math.min(Math.abs(z - 44), Math.abs(z - 14), Math.abs(z - 76))
        for (const step of [width, -width, 1, -1]) {
          const next = curr + step
          if (!m[next]) continue
          const lane = Math.abs(step) === 1 ? east : north
          const turn = curr !== end && step !== curr - via[curr]
          const v = d + (lane === 0 ? 3 : lane === 2 ? 10 : 5) + (turn ? 6 : 0)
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
