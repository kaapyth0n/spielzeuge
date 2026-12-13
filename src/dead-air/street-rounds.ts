import { clamp, mix, pt, type Point } from './port'

// The coordinates of the objects seen from both renderers, not standing
// positions. Leave room in front of each for a player and a worker.
export const destinations = [
  [pt(-26.1, 49.5), pt(-39.4, 50)],
  [pt(-22, -19), pt(-37, -39)],
  [pt(-52, 42), pt(-78, 19.5)],
  [pt(72, -46.8), pt(80.6, -19.7)],
]
type Node = [x: number, z: number, job?: number]
function round(speed: number, nodes: Node[], look: Point[]) {
  const stops: number[] = []
  let length = 0
  const path = nodes.map(([x, z, job], i) => {
    if (i) length += Math.hypot(x - nodes[i - 1][0], z - nodes[i - 1][1])
    if (job !== undefined) stops[job] = length
    return { x, z, s: length }
  })
  const at = (s: number) => {
    s = clamp(s, 0, length)
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i]
      if (s > b.s) continue
      const t = (s - a.s) / (b.s - a.s)
      return pt(mix(a.x, b.x, t), mix(a.z, b.z, t))
    }
    return pt(path.at(-1)!.x, path.at(-1)!.z)
  }
  // Round the corners, keeping exact endpoints at the two termini.
  const walk = (s: number) => {
    const span = Math.min(0.57, length - s, s)
    const a = at(s - span),
      b = at(s + span),
      q = at(s)
    return pt((a.x + 2 * q.x + b.x) / 4, (a.z + 2 * q.z + b.z) / 4)
  }
  return { speed, path, stops, length, walk, look }
}
export const rounds = [
  round(
    1.43,
    [
      [-4.4, 50.65, 0],
      [-4.3, 49.33],
      [-5, 48.48],
      [-8.75, 48.19, 1],
      [-12, 48.08],
      [-17, 48.08],
      [-25.12, 48.37, 2],
      [-29, 47.99],
      [-34.5, 47.96],
      [-36.5, 48.69],
      [-38.14, 49.33, 3],
    ],
    [pt(-4.85, 52), pt(-8.88, 51), ...destinations[0]]
  ),
  round(
    1.62,
    [
      [-35.8, -39.74, 3],
      [-30.5, -39.94],
      [-27, -39, 0],
      [-23.6, -39.3],
      [-22.1, -38.7],
      [-22, -36],
      [-22, -24, 1],
      [-22, -20.47, 2],
    ],
    [pt(-26, -37.65), pt(-24, -24), ...destinations[1]]
  ),
  round(
    1.18,
    [
      [-53.37, 42.22, 2],
      [-58, 42, 0],
      [-66, 43.04, 1],
      [-77, 43.83],
      [-82.8, 43.15],
      [-83.93, 41],
      [-83.93, 22],
      [-82.35, 20.13],
      [-81.11, 18.79],
      [-79.33, 18.85, 3],
    ],
    [pt(-58, 39), pt(-66, 39), ...destinations[2]]
  ),
  round(
    1.35,
    [
      [72, -45.42, 2],
      [75, -45, 0],
      [79.2, -43.7, 1],
      [82.83, -42.4],
      [83.92, -40.87],
      [83.92, -22],
      [83.21, -20.2],
      [82.01, -19.63, 3],
    ],
    [pt(75, -49), pt(80, -41), ...destinations[3]]
  ),
]
export const bases = rounds.map((r) => r.walk(r.stops[0]))
