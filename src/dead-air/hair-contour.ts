import type { Bone } from 'three'
import type { Pattern, V } from './actors-mesh'
import type { Inks, Knot } from './hair-cut'
import { tipSkin } from './hair-dynamics'
import { fibre } from './hair-lustre'

// Silhouette strokes are individually drawn rather than distributed
// uniformly. The outside edge hangs free of the supporting clump. A
// narrowing triangular ridge keeps the strand visible from both sides.
export function thread(g: Pattern, hair: Bone, inks: Inks) {
  return (tone: number, path: Knot[], normal: V = [0, 0, 1]) => {
    const count = path.length - 1,
      steps = 4 * count
    const end = path[count]
    const seed = path[1][0] * 2.33 + end[2] * 0.74
    const skin = tipSkin(hair, end[0], end[1], end[2], 0.93, seed)
    const points: Knot[] = []
    for (let i = 0; i <= steps; i++) {
      const k = Math.min(count - 1, Math.floor(i / 4)),
        t = i * 0.25 - k
      const a = path[Math.max(0, k - 1)],
        b = path[k],
        c = path[k + 1],
        d = path[Math.min(count, k + 2)]
      const read = (n: number) =>
        b[n] +
        0.5 * t * (c[n] - a[n] + t * (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n] + t * (3 * (b[n] - c[n]) + d[n] - a[n])))
      points.push([read(0), read(1), read(2), Math.max(0.006, read(3))])
    }
    const [nx, ny, nz] = normal
    g.patch(
      inks[tone],
      2,
      steps,
      (u, v) => {
        const i = Math.round(v * steps)
        const [x, y, z, r] = points[i]
        const a = points[Math.max(0, i - 1)],
          b = points[Math.min(steps, i + 1)]
        const dx = b[0] - a[0],
          dy = b[1] - a[1],
          dz = b[2] - a[2]
        const tx = ny * dz - nz * dy,
          ty = nz * dx - nx * dz,
          tz = nx * dy - ny * dx
        const k = ((2 * u - 1) * r) / (Math.hypot(tx, ty, tz) || 1)
        const off = u === 0.5 ? r * 0.58 : 0
        return [x + tx * k + nx * off, y + ty * k + ny * off, z + tz * k + nz * off]
      },
      skin ? (_, v) => skin(v) : undefined,
      fibre(seed)
    )
  }
}

export function ends(g: Pattern, hair: Bone, inks: Inks, bob: boolean) {
  const stroke = thread(g, hair, inks)
  if (bob) {
    // Kira's side part is pulled loose behind the left hoop. The curl
    // returns towards the neck, leaving the cheek tattoo unobscured.
    stroke(2, [
      [-11, 27, 6, 0.22],
      [-17.77, 23.41, 8.71, 0.66],
      [-20.38, 15.46, 6.52, 0.59],
      [-20.72, 8.8, 4.52, 0.36],
      [-18.04, 5.13, 3.8, 0.24],
      [-17.53, 1.71, 2.77, 0.01],
    ])
    stroke(3, [
      [-14, 24, 7, 0.11],
      [-19.42, 19.41, 7.44, 0.24],
      [-20.88, 12.41, 5.77, 0.14],
      [-22.12, 8.61, 4.64, 0.11],
      [-21.74, 5.71, 2.94, 0.014],
    ])
    stroke(2, [
      [4.1, 28, 8, 0.28],
      [8.93, 34.34, 6.33, 0.57],
      [16.36, 33.16, 4.29, 0.29],
      [19.42, 29.24, 2.34, 0.13],
      [18.88, 24.47, 1.64, 0.01],
    ])
    stroke(1, [
      [4.13, 28.52, 10, 0.29],
      [6.71, 29.64, 14.14, 0.47],
      [9.33, 26.01, 13.43, 0.34],
      [9.07, 21.58, 12.94, 0.26],
      [10.61, 18.19, 12.41, 0.03],
    ])
    stroke(3, [
      [3.7, 30, 9, 0.14],
      [4.62, 34.41, 7.38, 0.21],
      [10.71, 35.18, 5.4, 0.15],
      [16.31, 32.01, 3.4, 0.011],
    ])
  } else {
    // A separate S on each side curves behind Vega's headset.
    for (const s of [-1, 1]) {
      const d = s < 0 ? 0.29 : 1.9
      stroke(2, [
        [s * 12, 18, -7, 0.53],
        [s * 17.64, 12, -8.51, 0.91],
        [s * (19.24 + d), 4, -8.07, 0.77],
        [s * (20.16 + d), -3.57, -11.64, 0.52],
        [s * (18.41 + d), -10.74, -14.43, 0.33],
        [s * (21.71 + d), -15.73, -15.8, 0.012],
      ])
      stroke(3, [
        [s * 15, 14, -7, 0.23],
        [s * (18.41 + d), 8.74, -8.1, 0.28],
        [s * (21.57 + d), 2.63, -9.41, 0.19],
        [s * (21.22 + d), -4.47, -12.07, 0.12],
        [s * (17.24 + d), -11.42, -12.81, 0.01],
      ])
    }
    stroke(2, [
      [-2.4, 32, 8, 0.2],
      [-7.74, 36.27, 8.1, 0.47],
      [-14.64, 34.16, 5.73, 0.27],
      [-18.41, 30.54, 4.39, 0.18],
      [-18.97, 27, 4.03, 0.024],
    ])
    stroke(1, [
      [6.8, 26.41, 11.46, 0.17],
      [9.47, 26.88, 13.06, 0.31],
      [12.04, 23.83, 12.24, 0.23],
      [12.21, 17.41, 10.94, 0.19],
      [10.41, 11.8, 9.21, 0.016],
    ])
  }
  // The finest lines follow the forehead, falling just between the brows.
  const k = bob ? -0.94 : 0.17
  stroke(1, [
    [2.1, 30, 11, 0.17],
    [-1.42 + k, 27.7, 15.7, 0.21],
    [-2.23 + k, 21.34, 15.27, 0.23],
    [-1.12 + k, 16.44, 15.01, 0.14],
    [-1.47 + k, 13.32, 14.33, 0.01],
  ])
  stroke(3, [
    [0.77 + k, 29, 11, 0.11],
    [-2.8 + k, 24.74, 15.81, 0.16],
    [-1.75 + k, 20.86, 15.91, 0.094],
    [-0.96 + k, 16.7, 14.47, 0.012],
  ])
  stroke(2, [
    [3.47, 30, 8.54, 0.21],
    [1.84, 33.62, 10.31, 0.23],
    [-0.97, 35.24, 9.87, 0.14],
    [-4.26, 34.67, 8.81, 0.01],
  ])
}
