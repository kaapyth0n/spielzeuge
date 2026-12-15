import { clamp, clearView, open, sites, type Point } from './port'

// World anchor, viewing side and eye offsets, then the vertical span of the detail shot.
// These are set dressing. The address, walkable approaches and path search stay at sites 28–33.
export const walkMarks = [
  [31, 0.05, 82.72, -1, 0, 4.2, 3.2, 3.6],
  [-81, 1.67, 79.7, -1, -0.22, 0.15, 2, 1.9],
  [31, 1.64, 68.037, 1, 0.24, 0.15, 2.7, 2.5],
  [61.65, 1.58, 8.77, 1, -0.48, 0.26, 2.28, 2.1],
  [-62, 1.48, -85.45, 1, -1.14, 0.29, 4.6, 4.2],
  [-10, 1.39, 7.56, 1, -0.35, 0.11, 2.26, 2.1],
].map(([x, y, z, dir, dx, dy, dz, span]) => ({ x, y, z, dir, dx, dy, dz, span }))

// The old addresses stay valid. A short approach joins each one to the
// pavement in front of the object, including the longer walk to the pier.
export const walkApproaches = walkMarks.map(({ x, z, dir }, id) => ({
  x,
  z: z + dir * [0.62, 0.93, 1.12, 1.22, 2.26, 1.15][id],
}))
export function byTrace(p: Point, id: number) {
  const end = walkApproaches[id],
    start = sites[28 + id]
  if (!end || Math.abs(p.x - end.x) > 4) return false
  const x = end.x - start.x,
    z = end.z - start.z
  const u = clamp(((p.x - start.x) * x + (p.z - start.z) * z) / (x * x + z * z), 0, 1)
  return (
    (p.x - start.x - u * x) ** 2 + (p.z - start.z - u * z) ** 2 < 2.35 ** 2 &&
    open(p.x, p.z, true, 0.07) &&
    clearView(p, end, false)
  )
}
