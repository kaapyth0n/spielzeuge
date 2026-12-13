import type { Bone } from 'three'
import type { Features } from './actors-expression'
import { Pattern, black, ink, pearl, sides, tau, type V } from './actors-mesh'

const night = 0x14162c,
  blue = 0x222849,
  shine = 0x464d82,
  glint = 0x919ace
const gold = 0xffc872,
  brass = 0xb58054,
  foam = 0xd6f6e8,
  teal = 0x1e727a
function droplet(g: Pattern, x: number, y: number, z: number, r = 0.22) {
  g.gem(0x88afba, [x, y, z], r, r * 1.72, r * 0.62, 6)
  g.gem(0xf6fff1, [x - 0.16 * r, y + 0.57 * r, z + r * 0.56], r * 0.58, r * 0.79, r * 0.35, 5)
  g.gem(0xdefef9, [x + 0.22 * r, y - 0.95 * r, z + r * 0.47], r * 0.42, r * 0.46, r * 0.28, 5)
}

export function seawater(g: Pattern, head: Bone, hair: Bone, f: Features) {
  // Wet ends separate at the nape, but cling along the forehead. Only the
  // longer locks at the back carry the inertia of the turn.
  g.rim = 0.57
  g.loft(
    night,
    [
      [4.8, 9, 7, -6.8],
      [12, 12.41, 8.48, -5.7],
      [18.5, 13, 10.8, -3.4],
      [23, 13.2, 13.4, -0.74],
      [27.2, 11.44, 12.11],
      [30, 7.3, 7.66],
      [30.76, 3, 3],
    ],
    20
  )
  g.at(hair, head)
  for (let i = -9; i <= 9; i++) {
    const a = i * 0.179,
      x = Math.sin(a),
      z = -Math.cos(a),
      end = 1.5 + Math.sin(i * 3.23) * 3 + Math.abs(i) * 0.56
    const n: V = [x, 0.13, z]
    const path: V[] = [
      [4 * x, 31, 5 * z],
      [11 * x, 27.2, 12 * z],
      [15.4 * x, 19, 15 * z],
      [14.5 * x, 12, 16 * z],
      [x * 14 - 2 * Math.cos(i), end + 3, 13.4 * z],
      [x * (11 + 2.56 * Math.sin(i)) + 0.87, end - 3.1, 10.3 * z],
    ]
    g.lock(i % 3 ? night : blue, path, [1.34, 3.52, 3.14, 2.52, 2.41, 0.03], n, 0.71)
    g.lock(
      shine,
      [
        [11 * x, 28.5, 13 * z],
        [15.31 * x, 23, 15.77 * z],
        [17 * x, 19, 16.31 * z],
        [16.77 * x, 17.4, 16.52 * z],
      ],
      [0.05, 0.94, 0.33, 0.04],
      n,
      0.5
    )
    if (i % 2 === 0)
      g.lock(
        blue,
        [
          [11 * x, 29, 13 * z],
          [16 * x, 18, 16 * z],
          [17 * x, 12, 16 * z],
          [16 * x, end + 1, 19 * z],
        ],
        [0.68, 0.78, 0.62, 0.03],
        n,
        0.71
      )
  }
  g.at(head)
  for (let j = -6; j <= 6; j++) {
    const s = j < 0 ? -1 : 1,
      u = Math.abs(j) / 6,
      wave = Math.cos(j * 2.7)
    const x = j * 2.1,
      z = 15.23 - 7 * u * u,
      low = 18.74 + 1.6 * wave - (j === 0 ? 4.7 : 0) - u ** 3 * 5
    const n: V = [u * s * 0.54, 0.19, 1]
    const curl = s * (j % 3 === 0 ? 2.54 : -1.17)
    g.lock(
      j % 4 === 0 ? blue : night,
      [
        [x * 0.42 - 2, 30, -5.2],
        [x * 0.86 - 2, 32 + wave, 4.27],
        [x + wave, 27.41 + wave, z - 2.22],
        [x + 1.2 * wave, 23.41, z],
        [x + 0.28 * curl, low + 2.61, z + 0.41],
        [x + curl, low, z - 0.39],
      ],
      [1.34, 2.42, 3.14, 2.34, 1.58, 0.021],
      n,
      0.71
    )
    g.lock(
      shine,
      [
        [x * 0.76 - 2, 32 + wave, 7.2],
        [x - 0.2, 29.24, z - 2.54],
        [x + wave, 27.94, z - 0.11],
        [x + 1.2 * wave, 24.38 + wave, z + 1.77],
      ],
      [0.05, 0.39, 0.78, 0.03],
      n,
      0.48
    )
    if (j % 3)
      g.lock(
        glint,
        [
          [x, 27.8, z + 0.21],
          [x + 0.54, 26.61, z + 1.39],
          [x + 0.63, 25.39, z + 1.61],
        ],
        [0.09, 0.21, 0.03],
        n,
        0.4
      )
    if (j % 2)
      g.lock(
        blue,
        [
          [x + wave, 27.41, z - 0.2],
          [x + 1.1, 23, z + 1.55],
          [x + 0.72 * curl, low + 2.17, z + 1.25],
          [x + curl + 1.09, low - 1.6, z - 0.14],
        ],
        [0.23, 0.54, 0.42, 0.02],
        n,
        0.51
      )
  }
  for (const s of sides) {
    g.lock(
      blue,
      [
        [s * 9, 28, 2],
        [s * 14, 22, 6],
        [s * 13, 15, 7.31],
        [s * 10.63, 11.7, 7.4],
        [s * 10.28, 7.82, 5.51],
      ],
      [2.41, 3.14, 2.42, 1.05, 0.04],
      [s, 0, 0.81],
      0.77
    )
    g.lock(
      night,
      [
        [s * 10, 28, 3],
        [s * 14, 21, 6],
        [s * 12, 15, 8.7],
        [s * 8.15, 12.3, 9.3],
      ],
      [1.71, 1.92, 1.36, 0.018],
      [s, 0, 0.73],
      0.71
    )
    g.lock(
      shine,
      [
        [s * 15.46, 22, 6],
        [s * 15, 19, 7.37],
        [s * 13.9, 14.4, 8.7],
      ],
      [0.03, 0.39, 0.02],
      [s, 0, 0.71],
      0.57
    )
    for (let i = 0; i < 3; i++)
      g.lock(
        i === 2 ? shine : blue,
        [
          [s * 4.1, 30.7, 5 - i * 2],
          [s * 12.44, 31 - i * 1.53, 4 - i * 2],
          [s * (17 + i * 0.43), 24.8 - i * 1.42, 2 - i * 1.2],
          [s * (15 + i * 0.39), 20 - i, 1.58 - i * 3],
        ],
        [0.3, 0.49, 0.21, 0.014],
        [s, 0.5, 1],
        0.71
      )
    for (let i = 0; i < 3; i++) g.gem(gold, [s * 13.05, 10.2 + i * 0.68, 2.19], 0.34)
    g.at(f.earrings[s < 0 ? 0 : 1], head)
    for (let j = 0; j < 5; j++) {
      const point = (k: number, r: number): V => [
        s * (12.67 + r * Math.sin((tau * k) / 5)),
        9.13 + r * Math.cos((tau * k) / 5),
        2.82,
      ]
      g.panel(gold, point(j, 1.41), point(j + 0.5, 0.67), point(j + 1, 1.41), point(0, 0))
    }
    g.gem(pearl, [s * 12.67, 9.3, 2.89], 0.36)
    g.at(head)
  }
  g.rim = 0.15
  g.lock(
    0xffe6c6,
    [
      [7.66, 12.7, 9.63],
      [8.06, 11.16, 9.04],
      [7.56, 9.34, 9.12],
      [6.24, 7.75, 9.25],
    ],
    [0.03, 0.084, 0.071, 0.02]
  )
  droplet(g, 6.1, 7.87, 9.47, 0.23)
  droplet(g, -8.51, 10.25, 8.27, 0.131)
  droplet(g, -10.65, 7.54, 5.74, 0.22)
  droplet(g, -2.14, 19.7, 16.28, 0.19)
  droplet(g, 10.67, 13.59, 8.96, 0.21)
  g.rim = 1
}

export function receiver(g: Pattern) {
  // A pair of old brass studio headphones around the collar, one cup
  // tipped forwards. The coiled cable disappears under Vera's jacket.
  g.rim = 0.29
  for (const s of sides) {
    g.lock(
      ink,
      [
        [0, 42, -7],
        [s * 5.61, 42, -4.41],
        [s * 7.7, 40.5, 2.81],
        [s * 7.88, 36, 9.53],
      ],
      [1.8, 1.53, 1.64, 1.68]
    )
    g.lock(
      brass,
      [
        [s * 6, 42, -5],
        [s * 8.62, 42, 1],
        [s * 8.94, 39.82, 6.62],
        [s * 8.43, 37.24, 9.23],
      ],
      [0.51, 0.64, 0.54, 0.37]
    )
    const x = s * 8.41,
      y = s === 1 ? 35.93 : 32.53,
      z = s === 1 ? 11.2 : 13.9
    g.gem(ink, [x, y, z], 5.42, 5.31, 4.41)
    g.gem(brass, [x, y, z + 2.1], 4.79, 4.7, 3.73)
    g.gem(0xcfaa78, [x, y, z + 3.46], 4.1, 4.08, 2.71)
    for (let j = -2; j <= 2; j++) {
      const w = 2.95 - 0.17 * j * j,
        h = j * 1.11
      g.line(
        black,
        [
          [x - w, y + h - s * 0.59, z + 5.52 - 0.08 * j * j],
          [x, y + h, z + 6.32 - 0.09 * j * j],
          [x + w, y + h + s * 0.59, z + 5.52 - 0.08 * j * j],
        ],
        0.32
      )
    }
    for (let j = 0; j < 5; j++) {
      const a = (j * tau) / 5
      g.gem(gold, [x + 3.89 * Math.cos(a), y + 3.83 * Math.sin(a), z + 4.71], 0.31)
    }
    g.lock(
      teal,
      [
        [s * 16.11, 14, 10],
        [s * 14, 18, 14.1],
        [s * 11.74, 22, 14.9],
        [s * 9.41, 24, 14.48],
      ],
      [0.13, 1.26, 0.71, 0.12]
    )
    g.line(
      foam,
      [
        [s * 9, 6, 12.65],
        [s * 10.1, 11, 13.66],
        [s * 13, 13.9, 13.6],
      ],
      [0.23, 0.73, 0.11]
    )
    droplet(g, s * 14.64, 26.88, 14.25, 0.36)
    droplet(g, s * 12.89, 21, 15.19, 0.28)
    droplet(g, s * 11.66, 14, 14.36, 0.23)
    droplet(g, s * 17.48, 33.2, 12.4, 0.33)
  }
  const cable: V[] = []
  for (let i = 0; i < 77; i++) {
    const u = i / 76
    cable.push([-7.42 + u * 5.16 + 0.86 * Math.sin(52 * u), 29.3 - u * 21.62, 16.16 - 4 * u + 0.72 * Math.cos(52 * u)])
  }
  g.line(ink, cable, 0.37, [0, 0, 1], 1, 5)
  g.rim = 1
}
