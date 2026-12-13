import { fall } from './hair-back'
import type { Bone } from 'three'
import { Pattern, sides, type V } from './actors-mesh'
import { cap, brush, radio, front } from './hair-cut'

const { sin, cos, abs } = Math

// Nika's broad black fringe sits under the red reading glasses. A blue
// reflection, broken at the twin part, runs straight along the brows.
export function nika(g: Pattern, hair: Bone) {
  cap(g, radio[1])
  const paint = brush(g, radio, hair)
  fall(g, hair, radio, 8)
  g.loft(
    radio[1],
    [
      [18, 12.37, 11.38, -1],
      [24, 14.2, 13.68],
      [28, 13.71, 12],
      [31, 10.4, 9],
      [33, 7.77, 7.6],
      [34.11, 3.91, 4],
    ],
    28
  )
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.28,
      x = sin(a),
      z = cos(a)
    const n: V = [x, 0.13, z]
    paint(
      [
        [-1, 30, -5, 1.37],
        [8 * x - 1, 33.42 - 1.11 * x * x, 3 * z, 3.82],
        [12 * x, 30.36 - 0.98 * x * x, 12 * z + 0.83, 3.93],
        [14.2 * x, 25.19, 14.11 * z + 0.76, 3.81],
        [13.83 * x, 20.13, 13.5 * z + 0.93, 3.11],
        [12.73 * x, 17.74, 13.31 * z + 0.83, 2.04],
        [12.68 * x, 16.71, 12.74 * z + 0.71, 0.27],
      ],
      n,
      i % 4 ? 2 : 1,
      0.46,
      0.39,
      0,
      true
    )
  }
  // Individually curved tips, longest in the middle and at the temples.
  for (let i = -5; i <= 5; i++) {
    const k = sin(i * 2.18 + 0.41)
    const x = i * 2.12
    const z = 15.16 - x * x * 0.036
    const y = 15.13 + 1.97 * sin(abs(x) * 0.21) + k * 0.82
    const curl = (i < 0 ? -1 : 1) * (0.38 + 0.71 * k)
    const n: V = [x * 0.043, 0.06, 1]
    paint(
      [
        [x * 0.56 - 1, 30.31, 7.41, 1.41],
        [x - 0.41, 26, z - 1.11, 1.98],
        [x + 0.32 * k, 21.32 + k, z, 1.64],
        [x + curl, 18.77, z + 0.08, 1.03],
        [x - 0.63 * curl, y + 0.58, z - 0.58, 0.52],
        [x - 1.06 * curl, y, z - 1.14, 0.02],
      ],
      n,
      i % 4 ? 1 : 2,
      0.45,
      0.44,
      0.021
    )
    paint(
      [
        [x + 0.91, 23, z, 0.13],
        [x + 0.61, 20.41, z + 0.36, 0.43],
        [x + 0.81 + curl, 18.75, z + 0.34, 0.4],
        [x + 1.03, y + 0.28, z - 0.62, 0.22],
        [x - 0.73 * curl + 0.74, y - 0.71, z - 1.04, 0.01],
      ],
      n,
      i % 3 ? 1 : 2
    )
  }
  // Sideburns turn in to frame the far eye. The weight beyond the ear
  // is kept back, leaving room for her earrings and the folded temples.
  for (const s of sides) {
    const n: V = [s * 0.47, 0, 0.91]
    paint(
      [
        [s * 6, 28, 8, 2.21],
        [s * 11.81, 24.73, 9.21, 3.11],
        [s * 12.33, 20, 9.43, 2.91],
        [s * 11.32, 15.7, 8.08, 1.71],
        [s * 10.91, 12.4, 7.68, 0.67],
        [s * 9.02, 10.43, 8.52, 0.04],
      ],
      n,
      1,
      0.46
    )
    paint(
      [
        [s * 11.36, 23.98, 7.13, 0.61],
        [s * 12.23, 19.86, 8.77, 2.13],
        [s * 12.12, 15.7, 7.26, 1.18],
        [s * 11.51, 13.63, 7.37, 0.93],
        [s * 10.83, 10.61, 7.83, 0.41],
        [s * 10.88, 8.21, 6.74, 0.01],
      ],
      n,
      2,
      0.34
    )
    paint(
      [
        [s * 10.86, 20.22, 10.19, 0.14],
        [s * 11.86, 16.78, 8.52, 0.34],
        [s * 11.28, 13.27, 8.44, 0.36],
        [s * 10.01, 11.16, 8.61, 0.14],
        [s * 9.96, 9.48, 8.36, 0.01],
      ],
      front,
      1
    )
    for (let i = 0; i < 3; i++) {
      const d = i * 2.68,
        k = cos(i * 2.77 + s)
      paint(
        [
          [s * 10, 28, 3, 1.94],
          [s * 13, 23, 5.75 - d, 3.74],
          [s * 14.11, 18, 3.61 - d, 3.2],
          [s * 14.34, 13, 0.44 - d, 2.77],
          [s * 14, 7, -1.47 - d, 3.1],
          [s * (16.17 + k), -1, -1.12 - d, 3.36],
          [s * (17.63 + i), -7 + k, -3 - d, 3.6],
          [s * 16.41, -14 + k, -8.71 - d, 2.14],
          [s * 17.53, -20 + k, -15 - d, 0.02],
        ],
        [s, 0.05, 0.18],
        i % 2 ? 1 : 2,
        0.66,
        0.46,
        1.04,
        true
      )
    }
    for (let i = 0; i < 2; i++) {
      const t = i * 0.81
      paint(
        [
          [s * 8, 27, 5, 0.3],
          [s * 14.69, 23, 7, 0.61],
          [s * (15.09 + t), 17, 4.41, 0.63],
          [s * 14.6, 11, 1.8, 0.52],
          [s * (15.7 - t), 4, 1.8, 0.36],
          [s * (15.03 + t), -2, 0.87, 0.19],
          [s * 13.47, -5, -0.87, 0.01],
        ],
        front,
        i ? 1 : 3,
        0,
        0.46,
        0.82
      )
    }
  }
  g.rim = 1
}
