import { brine } from './hair-vera'
import type { Bone } from 'three'
import type { Features } from './actors-expression'
import { Pattern, black, ink, pearl, sides, tau, type V } from './actors-mesh'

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
  brine(g, hair)
  g.rim = 1.36
  for (const s of sides) {
    for (let i = 0; i < 3; i++) g.gem(gold, [s * 13.05, 10.2 + i * 0.68, 2.19], 0.34)
    g.at(f.earrings[s < 0 ? 0 : 1], head)
    const hoop: V[] = []
    for (let j = 0; j <= 22; j++) {
      const t = (tau * j) / 22
      hoop.push([s * (12.67 + 1.36 * Math.sin(t)), 5.72 + 3.13 * Math.cos(t), 2.72 + 1.18 * Math.sin(t)])
    }
    g.line(gold, hoop, 0.24)
    g.line(pearl, hoop.slice(4, 12), 0.249)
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
  droplet(g, -2.14, 19.7, 15.26, 0.19)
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
