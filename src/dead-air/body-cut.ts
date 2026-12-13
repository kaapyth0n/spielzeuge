import { ink, pearl, silver, steel, type Pattern, type V } from './actors-mesh'

export const principal = (id: number) => id < 3 || id === 6 || id === 7 || id === 8
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const lerp = ([x, y, z]: V, [p, q, r]: V, t: number): V => [mix(x, p, t), mix(y, q, t), mix(z, r, t)]
export const clamp = (n: number) => Math.min(1, Math.max(0, n))
export const signed = (n: number, power: number) => Math.sign(n) * Math.abs(n) ** power
export function sample<T extends number[]>(rows: T[], t: number): T {
  const pos = clamp(t) * (rows.length - 1)
  const i = Math.min(Math.floor(pos), rows.length - 2)
  return rows[i].map((x, j) => mix(x, rows[i + 1][j], pos - i)) as T
}
export function stud(g: Pattern, x: number, y: number, z: number, r = 1, c = silver) {
  g.gem(ink, [x, y, z], r, r, 0.31 * r, 6)
  g.gem(c, [x, y, z + 0.25 * r], r * 0.79, r * 0.78, 0.29 * r, 6)
  g.panel(
    pearl,
    [x - 0.51 * r, y + 0.24 * r, z + 0.48 * r],
    [x - 0.15 * r, y + 0.48 * r, z + 0.5 * r],
    [x + 0.23 * r, y + 0.22 * r, z + 0.56 * r],
    [x - 0.18 * r, y + 0.13 * r, z + 0.57 * r]
  )
}

// Broad single sheets with shaped ridges. Both rails can be sampled at the
// same parameter to attach a stitch or a fastening to the curved surface.
export function strip(g: Pattern, c: number, left: V[], right: V[], lift: V = [0, 0, 0.5]) {
  const rows = Math.max(left.length, right.length) - 1
  const between = (u: number, v: number): V => {
    const a = sample(left, v),
      b = sample(right, v)
    const pos = lerp(a, b, u)
    const h = u * (1 - u) * 4
    return [pos[0] + lift[0] * h, pos[1] + lift[1] * h, pos[2] + lift[2] * h]
  }
  g.patch(c, 3, rows, between)
  return between
}

export function zipper(g: Pattern, points: V[], side: number, tint = silver, teeth = true) {
  g.line(ink, points, 0.55, [0, 0, 1], 0.73, 4)
  const inset = points.map(([x, y, z]): V => [x - 0.13 * side, y, z + 0.43])
  g.line(steel, inset, 0.21, [0, 0, 1], 0.71, 4)
  if (!teeth) return
  let skip = 0
  for (let j = 1; j < inset.length; j++) {
    const [x, y, z] = inset[j - 1]
    const b = inset[j]
    const d = Math.hypot(x - b[0], y - b[1], z - b[2])
    for (; skip < d; skip += 0.68) {
      const [u, v, w] = lerp(inset[j - 1], b, skip / d)
      g.panel(
        tint,
        [u - 0.42, v + 0.16, w + 0.18],
        [u + 0.33, v + 0.13, w + 0.21],
        [u + 0.33, v - 0.16, w + 0.21],
        [u - 0.37, v - 0.16, w + 0.18]
      )
    }
    skip -= d
  }
}
