import type { Bone } from 'three'
import { Pattern, sides, ink, tau, type V } from './actors-mesh'
import type { Limb } from './actors-motion'
import { cast } from './actors-head'
import { fittedHand } from './body-hand'
import { residentTones } from './actors-neighbours'

const brass = 0xe6a24e,
  ivory = 0xffdf9f,
  steel = 0x9eaacc,
  navy = 0x23233a
const { sin, cos } = Math
const gear: Record<number, number[]> = {
  0: [0x303955, 0x1d223d, 0x646277, 0xf5b655],
  7: [0xbb512d, 0x642943, 0xe68c47, 0xffd074],
  15: [0x643a43, 0x39263a, 0x986451, 0xf8bf80],
  16: [0x1e696c, 0x1b2a42, 0x319c8d, 0xff943f],
  17: [0x295880, 0x1e304a, 0x4288a1, 0xc3ebd9],
  18: [0xa23a3e, 0x67243a, 0xd55947, 0xffd799],
  19: [0x30424d, 0x26263b, 0x4c6069, 0xf57b3b],
}
const sign = (v: number) => Math.sign(v) * Math.abs(v) ** 0.82
const clamp = (v: number) => Math.max(0, Math.min(v, 1))

// Jacket, roll collar and the equipment each worker brought along. Keep
// the two layers behind the hands, even when they tap the object together.
export function rider(g: Pattern, id: number, chest: Bone) {
  if (!gear[id]) return
  g.at(chest)
  g.rim = 0.24
  const [coat, shade, light, trim] = gear[id]
  const man = id === 0 || id === 17 || id === 19,
    wide = man ? 1.18 : 1
  const broad = id === 0 || id === 18 || id === 19
  const hem = id === 18 ? -18 : id === 17 ? -6 : -5.5
  const rows = [
    [hem, 18.42, 12.43, -0.68],
    [hem + 0.83, 18.79, 12.69, -0.61],
    [hem + 2.34, 18.55, 12.47, -0.74],
    [1, 17.78, 12.28, -0.48],
    [4, 17.37, 12.44, -0.13],
    [8.27, 16.79, 12.16, 0.11],
    [13.17, 16.43, 11.87, 0.39],
    [18.47, 17.3, 12.57, 0.79],
    [22.3, 18.4, 13.48, 1.08],
    [25.7, 19.36, 13.32, 1],
    [29, 20.68, 12.7, 0.74],
    [32.5, 21.03, 11.47, 0.34],
    [34.76, 20.34, 10.36, 0.06],
    [36.24, 17, 9.53, 0],
    [37.58, 12, 8.52, -0.13],
    [38.14, 8.06, 7.56, -0.11],
  ]
  const pos = (u: number, v: number, pad = 0): V => {
    const i = Math.min(rows.length - 2, Math.floor(v)),
      f = v - i
    const take = (k: number) => rows[i][k] + f * (rows[i + 1][k] - rows[i][k])
    const a = u * tau,
      y = take(0)
    const fold = clamp((12 - y) / 9) * (0.21 * sin(11 * a + 0.1 * y) + 0.17 * sin(7 * a + 0.29 * y))
    const volume = broad ? clamp((32 - y) / 18) * 1.69 : 0
    const x = sign(sin(a)) * ((take(1) + fold + volume) * wide + pad)
    const collar = !man && !broad ? clamp((32 - y) / 9) * clamp((y - 14) / 6) * 1.5 : 0
    const z = take(3) + sign(cos(a)) * (take(2) + fold + volume + pad) + collar * Math.max(0, cos(a))
    return [x, y, z]
  }
  function seam(tone: number, a: number, b: number, q: number, w: number, d: number, n = 10) {
    g.patch(tone, n, Math.ceil(w - q), (u, v) => pos(a + (b - a) * u, q + (w - q) * v, d))
  }
  seam(coat, 0, 1, 0, 15, 0, 32)
  seam(shade, 0, 1, 0, 2, 0.26, 32)
  for (const s of sides) {
    seam(shade, s * 0.13, s * 0.29, 2.1, 10, 0.21)
    seam(light, s * 0.109, s * 0.133, 2.1, 10.39, 0.26, 3)
    seam(shade, s * 0.36, s * 0.5, 2, 9.82, 0.18)
    seam(light, s * 0.25, s * 0.5, 9.94, 10.46, 0.21)
    seam(trim, s * 0.26, s * 0.5, 9.89, 10.04, 0.27)
    seam(shade, 0, s * 0.009, 1.6, 14, 0.32, 3)
    seam(steel, s * 0.002, s * 0.003, 2.1, 13.67, 0.43, 2)
    seam(shade, s * 0.058, s * 0.102, 3.8, 6.17, 0.38)
    seam(light, s * 0.056, s * 0.104, 5.83, 6.24, 0.55)
    g.gem(brass, pos(s * 0.081, 6.1, 0.66), 0.48)
    if (id !== 18) {
      g.lock(
        light,
        [
          [s * 6, 33, 10.84],
          [s * 8.34, 34.93, 9.64],
          [s * 12.23, 36.57, 8.28],
          [s * 16.36 * wide, 36.63, 6.34],
          [s * 20.8 * wide, 35.22, 4.76],
        ],
        [0.17, 1.17, 2.36, 2.03, 0.22],
        [0, 0.6, 0.81],
        0.43
      )
      g.line(
        trim,
        [
          [s * 7.31, 33.78, 10.87],
          [s * 11.54, 36.46, 9.14],
          [s * 15.37 * wide, 36.44, 7.48],
          [s * 19.61 * wide, 35.48, 5.51],
        ],
        [0.08, 0.38, 0.26, 0.061]
      )
    }
  }
  // The ribbed neckline casts a narrow shadow above the placket.
  const cols = man ? 9.38 : 7.08
  g.loft(
    shade,
    [
      [33.6, 13, 11.26],
      [36.23, cols + 3.46, 9.81],
      [38.61, cols + 0.22, 7.96],
      [41.45, cols, 7.76],
      [42.15, cols + 0.28, 7.94],
      [42.37, cols - 0.14, 7.36],
    ],
    24
  )
  for (let j = 0; j < 20; j++) {
    const a = (tau * j) / 20
    g.line(
      navy,
      [
        [(cols + 0.44) * sin(a), 38.21, 8.14 * cos(a)],
        [(cols + 0.08) * sin(a), 41.34, 7.76 * cos(a)],
      ],
      0.076
    )
  }
  g.gem(brass, [0, 30.23, 13.86], 0.68, 1.32, 0.42)
  if (id === 17) cooler(g)
  if (id === 18) apron(g)
  if (id === 7) scarf(g)
  if (id === 15 || id === 0 || id === 16 || id === 19) {
    const sailor = id === 0 || id === 19
    const lapel = sailor ? 0x46516a : id === 15 ? 0x975e49 : 0x273953
    const split = sailor ? 1.12 : 1
    for (const s of sides) {
      // A folded ribbon is shared by the raised edge, piping and the snap.
      // This keeps the piping on the fabric when seen from over the shoulder.
      const sections = [
        // x y z half-width · direction of the outward normal in the YZ plane
        [4.67, 18.32, 15.46, 0.06, 0, 1],
        [6.26, 20.56, 15.94, 1.42, 0, 1],
        [8.14, 24.71, 15.26, 3.54, 0.06, 1],
        [9.46, 27.56, 14.68, 4.23, 0.16, 0.99],
        [10.26, 30.54, 13.71, 4.77, 0.27, 0.96],
        [10.78, 33.67, 12.58, 4.69, 0.41, 0.92],
        [11.19, 36.64, 10.36, 4.49, 0.62, 0.79],
        [11.03, 39.46, 7.86, 4.22, 0.77, 0.64],
        [10.72, 40.78, 4.81, 3.94, 0.97, 0.24],
        [10.56, 41.47, 1.31, 3.64, 1, 0.04],
        [10.24, 41.34, -2.61, 3.22, 0.98, -0.19],
        [9.72, 40.62, -5.62, 2.77, 0.91, -0.44],
        [8.48, 39.12, -7.77, 2.69, 0.68, -0.76],
      ]
      const cut = (u: number, v: number, pad: number): V => {
        const k = Math.min(sections.length - 2, Math.floor(v)),
          f = v - k
        const get = (j: number) => sections[k][j] * (1 - f) + sections[k + 1][j] * f
        const ease = get(3)
        const h = (0.46 + 0.33 * (1 - u * u) - 0.17 * u) * ease + pad
        return [s * (get(0) * split + ease * u), get(1) + get(4) * h, get(2) + get(5) * h]
      }
      const length = sections.length - 1
      g.patch(lapel, 8, length, (u, v) => cut(2 * u - 1, v * length, 0))
      for (const edge of sides) {
        g.patch(shade, 1, length, (u, v) => cut(edge * (1 - u * 0.12), v * length, -4.06 * u))
      }
      g.patch(id === 15 ? 0xf7ba77 : trim, 1, length, (u, v) => cut(-0.72 + u * 0.098, v * length, 0.09))
      g.patch(shade, 1, length, (u, v) => cut(0.78 + u * 0.04, v * length, 0.086))
      const nail = cut(-0.51, 4.69, 0.14)
      g.gem(ink, nail, 0.91, 0.93, 0.43)
      g.gem(brass, [nail[0], nail[1] + 0.09, nail[2] + 0.27], 0.78, 0.78, 0.47)
    }
    if (id === 0 || id === 19) {
      for (let j = 0; j < 4; j++) g.gem(brass, [0, 15.76 + j * 4.77, 15.58 - 0.11 * (j - 2.27) ** 2], 0.81, 0.81, 0.41)
    }
    if (id === 15) {
      g.line(
        steel,
        [
          [-6.43, 38.88, 6.21],
          [-4.79, 35.51, 11.19],
          [-2.77, 33.14, 12.68],
          [0, 30.01, 14.47],
          [2.77, 33.14, 12.68],
          [4.79, 35.51, 11.19],
          [6.43, 38.88, 6.21],
        ],
        0.18
      )
      g.gem(brass, [0, 29.52, 14.87], 1.29, 1.16, 0.56)
      g.gem(0x67dfab, [0, 29.64, 15.31], 0.82, 0.79, 0.34)
    }
    if (id === 16) powerClip(g)
    if (id === 19) rope(g)
  }
  g.rim = 0.48
}
function powerClip(g: Pattern) {
  // Broken porcelain fuse carriers on the electrician's chest.
  g.loft(
    ink,
    [
      [12, 4.12, 1.5, 15.41, -9.41],
      [18.54, 4.12, 1.71, 15.41, -9.41],
    ],
    10,
    0.51
  )
  for (let i = 0; i < 3; i++) {
    const x = -12.06 + 2.53 * i
    g.loft(
      i === 1 ? 0x5bcfca : ivory,
      [
        [13.1, 0.89, 0.83, 17.03, x],
        [20.63, 0.89, 0.84, 17.03, x],
      ],
      9
    )
    g.loft(
      brass,
      [
        [19.17, 0.92, 0.89, 17.1, x],
        [20.93, 0.92, 0.89, 17.1, x],
      ],
      10
    )
  }
  g.line(
    0x763232,
    [
      [13.67, 39.17, 4.59],
      [15.84, 33.7, 8.34],
      [16.04, 25.81, 10.52],
      [13.89, 18.84, 13.4],
      [6.78, 16.16, 16.24],
      [-6.44, 17.81, 16.83],
    ],
    0.45
  )
}
function rope(g: Pattern) {
  // A short coil of three-strand hawser on Marek's shoulder.
  for (let i = 0; i < 3; i++) {
    const path: V[] = Array.from({ length: 39 }, (_, j) => {
      const a = (j * tau) / 38
      return [-18.39 + i * 1.78 + 1.79 * sin(a) + 1.62 * cos(a), 29 + 11.87 * cos(a) + 1.73 * i, 12.07 * sin(a) + 1.86]
    })
    g.line(0xb8834d, path, 0.93, [1, 0, 0], 0.93, 8)
    for (let j = 0; j < 37; j += 2) {
      const [x, y, z] = path[j]
      g.line(
        0xe4c389,
        [
          [x - 0.71, y + 0.47, z + 0.31],
          [x, y + 0.39, z + 0.95],
          [x + 0.67, y - 0.43, z + 0.67],
        ],
        0.138
      )
    }
  }
}
function cooler(g: Pattern) {
  const box = (c: number, x: number, y: number, z: number, w: number, h: number, d: number) => {
    g.loft(
      c,
      [
        [y - h, w - 0.59, d - 0.51, z, x],
        [y - h + 0.57, w, d, z, x],
        [y + h - 0.53, w, d, z, x],
        [y + h, w - 0.46, d - 0.35, z, x],
      ],
      12,
      0.34
    )
  }
  g.rim = 0.28
  box(0x1a3246, 0, 20, -21, 18.12, 20.37, 10.48)
  box(0xd0d5c9, 0, 20.43, -21, 18.43, 19.81, 10.74)
  box(0x378888, 0, 10.23, -21, 18.59, 3.94, 10.91)
  box(0x254557, 0, 35.06, -21, 18.69, 1.01, 10.92)
  box(0xd8dcd7, 0, 38.23, -21, 18.91, 2.17, 11.17)
  box(0x068b90, 0, 21.66, -31.79, 6.21, 2.12, 0.66)
  box(0x068b90, 0, 21.66, -31.92, 2.12, 6.21, 0.66)
  g.line(
    navy,
    [
      [-7.36, 40, -23],
      [-7.31, 43.83, -23],
      [-6.16, 44.82, -23],
      [5.39, 44.82, -23],
      [7.12, 43.22, -23],
      [7.13, 40, -23],
    ],
    1.08
  )
  for (const s of sides) {
    box(ink, 12 * s, 34.69, -32.19, 2.21, 3.58, 1.15)
    box(steel, 12 * s, 34.86, -33.16, 1.54, 2.7, 0.61)
    box(0xf1a244, 12 * s, 35.04, -33.76, 1.29, 0.49, 0.43)
    box(0x068b90, s * 18.62, 21.6, -21, 0.62, 1.63, 5.11)
    box(0x068b90, s * 18.72, 21.6, -21, 0.61, 5.12, 1.63)
    for (let i = 0; i < 4; i++) box(navy, s * 18.62, 8.02 + 1.73 * i, -21, 0.73, 0.36, 5.41)
    const path: V[] = [
      [14 * s, 4.14, -14],
      [17 * s, 17.31, -12.1],
      [16.54 * s, 32, -13.21],
      [15.43 * s, 38.3, -7.44],
      [15.76 * s, 38.67, -1.27],
      [15.64 * s, 36.39, 8.43],
      [14.07 * s, 31.38, 11.69],
      [13.46 * s, 26.67, 13.96],
      [13.71 * s, 16.57, 12.84],
      [15.84 * s, 7.34, 11.43],
    ]
    g.lock(ink, path, [2, 2, 2.5, 2.9, 3.1, 3.13, 3.19, 3.06, 2.93, 2.81], [0, 0.41, 1], 0.43)
    g.lock(
      0x88afba,
      path.map(([x, y, z]) => [x - s * 1.07, y + 0.61, z + 0.89]),
      [0.12, 0.2, 0.3, 0.49, 0.5, 0.5, 0.5, 0.5, 0.47, 0.29],
      [0, 0.41, 1],
      0.41
    )
    box(navy, s * 13.9, 26.62, 14.57, 3.22, 2.34, 1.18)
    box(steel, s * 13.9, 26.69, 15.87, 2.76, 0.49, 0.37)
    g.gem(0x4cffe5, [13.91 * s, 25.49, 15.72], 0.37)
  }
}
function apron(g: Pattern) {
  // The band under the chin is the folded, flowered kitchen kerchief.
  g.rim = 0.14
  g.loft(
    0xefe1ba,
    [
      [-18, 17.86, 12.34, -1],
      [-13, 18.64, 12.95, 0],
      [1, 19.64, 14.63],
      [11, 18.34, 13.88],
      [20, 19.31, 15.39, 0.63],
    ],
    24
  )
  g.loft(
    0xe8c7a4,
    [
      [6, 18.98, 14.87],
      [11.3, 18.44, 14.74],
    ],
    24
  )
  g.patch(0xf1dfc1, 12, 5, (u, v) => [
    (u - 0.5) * (24.91 - 2.44 * v),
    17.81 + 13.22 * v,
    16.91 - 3.1 * (u * 2 - 1) ** 2 - v * 1.36,
  ])
  for (const s of sides) {
    g.lock(
      0xedd2b5,
      [
        [s * 9.89, 19.1, 15.33],
        [s * 10.39, 27, 15.33],
        [s * 10.58, 32, 12.43],
        [s * 11.36, 37.4, 7.3],
        [s * 12.24, 38, -3.84],
        [s * 14.64, 32, -9.54],
        [s * 11.74, 19, -13.13],
      ],
      [2.26, 2, 2, 2.14, 2.13, 2.14, 2.71],
      [0, 0.64, 1],
      0.31
    )
    g.gem(brass, [s * 10.51, 29.68, 14.65], 0.78, 0.78, 0.51)
  }
  g.loft(
    0xac3139,
    [
      [35, 11.69, 10.08],
      [38.91, 10.57, 9.45],
      [42.71, 8.16, 8.38],
    ],
    22
  )
  g.lock(
    0xef6143,
    [
      [-11.26, 38.14, 5.56],
      [-6.37, 37.44, 9.91],
      [0, 37.06, 10.89],
      [8.83, 39.63, 7.6],
    ],
    [0.18, 2.53, 2.67, 0.51]
  )
  g.gem(0xcc3348, [5, 36.26, 11.27], 3.64, 3.24, 2.82)
  g.lock(
    0xca3344,
    [
      [4.47, 35.1, 12.26],
      [6.54, 32.61, 14.14],
      [11.43, 28.88, 16.43],
      [15.73, 23.91, 13.28],
    ],
    [1.84, 2.87, 2.72, 0.14]
  )
  // Enamel flower on the knot.
  for (let i = 0; i < 5; i++) {
    const a = (tau * i) / 5
    g.gem(0xffdf8d, [5 + 1.07 * sin(a), 36.54 + 1.12 * cos(a), 13.97], 0.64, 0.66, 0.28)
  }
  g.gem(0xe17b42, [5, 36.54, 14.29], 0.72, 0.72, 0.47)
}
function scarf(g: Pattern) {
  g.rim = 0.23
  g.loft(
    0xc45628,
    [
      [33, 12.56, 11.77],
      [36.41, 15.76, 13.08, 0.89],
      [39, 15.87, 13.37],
      [42.36, 14.71, 12.94, -0.44],
      [45.46, 11.66, 9.78, -1.19],
    ],
    24,
    0.91
  )
  for (let i = 0; i < 3; i++) {
    const y = 34.73 + 2.6 * i
    const roll = (u: number, v: number, pad = 0): V => {
      const a = u * tau
      const r = 0.76 * sin(v * Math.PI) + 0.61 + 0.62 * i
      const rise = 1.81 * (1 - cos(a + 0.23 * i)) + 1.26 * sin(2 * a + 0.57 * i)
      return [(14.14 + r + pad) * sin(a), y + 3.26 * v + rise, (11.17 + r + pad) * cos(a) + 0.98]
    }
    g.patch(i === 0 ? 0xd77a39 : i === 1 ? 0xf9a94f : 0xffc972, 35, 6, (u, v) => roll(u, v))
    g.patch(i === 0 ? 0xf8b35c : ivory, 35, 1, (u, v) => roll(u, 0.24 + 0.083 * v, 0.09))
    if (i === 2)
      g.patch(0xe89544, 35, 3, (u, v) => {
        const [x, y, z] = roll(u, 1)
        return [x * (1 - 0.41 * v), y + 0.58 * sin(v * Math.PI) - 0.97 * v, z * (1 - 0.41 * v)]
      })
  }
  g.lock(
    0xf3a04d,
    [
      [12.23, 38.57, 11.77],
      [10.88, 33.23, 12.85],
      [8.62, 27.54, 16.47],
      [4.72, 21.33, 17.57],
      [5.23, 13.23, 16.78],
      [1.37, 6.56, 14.39],
    ],
    [1.28, 4.11, 4.48, 4.2, 3.69, 0.13],
    [0, 0, 1],
    0.49
  )
  g.lock(
    ivory,
    [
      [12.23, 38.57, 13.11],
      [10.38, 33.23, 14.84],
      [8.13, 27.54, 18.61],
      [4.21, 21.33, 19.72],
      [4.73, 13.23, 18.67],
      [1.37, 6.56, 14.61],
    ],
    [0.11, 0.36, 0.78, 0.47, 0.23, 0.04]
  )
}

// A continuous sleeve includes the elbow underneath the rolled fabric.
// The same flexible wrist seam follows a signal, a gesture or a full fist.
export function workSleeve(g: Pattern, id: number, look: number, chest: Bone, limb: Limb) {
  const { shoulder, elbow, wrist, fingers, hand, s } = limb
  const [skin, , , , outer, edge, glow, wide] = cast[id]
  const scale = wide ? 1.158 : 1,
    bare = [0, 7, 15, 18, 19].includes(look)
  const [cloth, dark, high, stripe] = gear[look] ?? [outer, ink, edge, glow]
  const w = look === 17 ? 0.86 : 1
  const rows = [
    [8.52, 0.14, 0.23, -3.14, 0.28],
    [8.14, 4.52, 4.46, -2.16, 0.52],
    [6.5, 7.23, 7.13, -1.34, 0.32],
    [3.81, 8.48, 8.67, -0.63, 0.37],
    [0.83, 8.79, 9.23, 0, 0.14],
    [-4.17, 8.51, 9.26, 0.24, 0.14],
    [-8.23, 8.26, 8.76, 0.17, 0.04],
    [-13, 7.19, 7.64, 0.11, 0.14],
    [-16.72, 7.47, 7.92, -0.27, 0.36],
    [-18.93, 6.73, 7.14, 0.11, 0.37],
    [-20.67, 6.27, 6.82, 0.12, 0.17],
    [-21.74, 5.97, 6.13, 0.14, 0.11],
    [-22.12, 5.18, 5.64, 0.07, -0.04],
    [-23.34, 4.44, 4.76, 0.02, -0.24],
    [-25.12, 3.98, 4.11, 0.03, -0.67],
    [-28.01, 3.94, 4.26, 0.07, -1.16],
    [-30.54, 4.01, 4.26, 0.19, -0.68],
    [-33.44, 4.34, 4.57, 0.14, 0.13],
    [-36.77, 4.12, 4.21, 0.06, 0.47],
    [-40.13, 3.81, 3.93, 0.11, 0.49],
    [-45.16, 3.12, 3.48, 0.06, 0.23],
    [-49.48, 2.77, 3.16, 0, 0.12],
    [-52.17, 2.51, 3.16, 0, 0],
  ]
  function sleeve(u: number, v: number, pad = 0): V {
    const i = Math.min(Math.floor(v), rows.length - 2),
      t = v - i
    const take = (k: number) => rows[i][k] + t * (rows[i + 1][k] - rows[i][k])
    const thick = bare ? 0 : clamp((v - 11) * 0.4) * (2.38 - clamp((v - 18) * 0.33))
    const spread = scale * (v > 13 ? 1 : w)
    return [
      take(3) + (take(1) * spread + thick + pad) * sin(u * tau),
      take(0),
      take(4) + (take(2) * spread + thick + pad) * cos(u * tau),
    ]
  }
  function weights([x, y, z]: V): [Bone, number][] {
    if (y > -12) {
      const root = 0.003 + 0.84 * clamp((y + 6.73 - 1.11 * s * x) / 16.74)
      return [
        [shoulder, 1 - root],
        [chest, root],
      ]
    }
    if (y > -40) {
      const bend = clamp(0.5 - ((y + 28) * 0.5) / (7.31 + Math.max(0, -z) * 0.59))
      return [
        [shoulder, 1 - bend],
        [elbow, bend],
      ]
    }
    const end = clamp((-y - 46.41) / 8.28)
    return [
      [elbow, 1 - end],
      [wrist, end],
    ]
  }
  g.rim = 0.36
  g.at(shoulder)
  function span(color: number, u: number, width: number, v: number, end: number, pad = 0, n = 16) {
    const surface = (a: number, b: number) => sleeve(u + a * width, v + (end - v) * b, pad)
    g.patch(color, n, Math.ceil(end - v), surface, (a, b) => weights(surface(a, b)))
  }
  span(cloth, 0, 1, 0, 12)
  span(high, 0, 1, 8.68, 9.16, 0.36)
  span(dark, 0, 1, 9.2, 12.31, 0.53)
  span(high, 0, 1, 9.45, 11.86, 0.71)
  span(stripe, 0, 1, 11.21, 11.47, 0.84)
  // The port union signs are silhouettes at phone resolution. Their
  // points use exactly the same skinning as the underlying sleeve.
  type Point = [number, number]
  function stitch(tone: number, map: (u: number, v: number) => Point, n = 5, m = 1, pad = 0.64) {
    const point = (u: number, v: number) => {
      const [x, y] = map(u, v)
      return sleeve((0.25 + 0.079 * x) * s, 4.97 + 1.57 * y, pad)
    }
    g.patch(tone, n, m, point, (u, v) => weights(point(u, v)))
  }
  function dash(a: Point, b: Point, r = 0.09, color = stripe) {
    const x = b[0] - a[0],
      y = b[1] - a[1]
    const w = r / Math.hypot(x, y)
    stitch(color, (u, v) => [a[0] + x * u - y * w * (2 * v - 1), a[1] + y * u + x * w * (2 * v - 1)])
  }
  function seam(path: Point[], w = 0.09, color = stripe) {
    for (let j = 1; j < path.length; j++) dash(path[j - 1], path[j], w, color)
  }
  function disc(x: number, y: number, r: number, size: number, color = stripe, n = 15) {
    stitch(color, (u, v) => [x + (r + v * size) * cos(u * tau), y + (r + v * size) * sin(u * tau)], n, 1, 0.73)
  }
  const rectangle = (x: number, y: number, c: number, pad: number) => {
    stitch(c, (u, v) => [x * (2 * u - 1), y * (2 * v - 1)], 10, 6, pad)
  }
  rectangle(1.11, 1.08, dark, 0.24)
  rectangle(1, 0.98, look === 17 ? navy : high, 0.38)
  if (look === 17) {
    dash([0, -0.7], [0, 0.7], 0.25, 0x4fe9dc)
    dash([-0.72, 0], [0.72, 0], 0.25, 0x4fe9dc)
  } else if (look === 0 || look === 19) {
    disc(0, -0.54, 0.11, 0.14)
    dash([0, -0.4], [0, 0.62])
    dash([-0.48, -0.17], [0.48, -0.17])
    seam(
      [
        [-0.72, 0.16],
        [-0.44, 0.5],
        [0, 0.65],
        [0.44, 0.5],
        [0.72, 0.16],
      ],
      0.112
    )
  } else if (look === 15) {
    disc(0, 0, 0.43, 0.16)
    for (let i = 0; i < 8; i++) {
      const a = (tau * i) / 8
      dash([0.53 * cos(a), 0.53 * sin(a)], [0.81 * cos(a), 0.81 * sin(a)], 0.116)
    }
    dash([0, -0.24], [0, 0.24])
    dash([-0.27, 0], [0.27, 0])
  } else if (look === 7) {
    // Maya's paper skiff.
    stitch(stripe, (u, v) => [(2 * u - 1) * (0.83 - 0.41 * v), 0.16 + 0.48 * v])
    stitch(ivory, (u, v) => [0.04 + 0.56 * u * v, -0.71 + 0.77 * v])
    stitch(stripe, (u, v) => [-0.08 - 0.46 * u * v, -0.54 + 0.59 * v])
  } else if (look === 16) {
    stitch(stripe, (u, v) => [0.57 - 0.71 * v - u * (0.52 + 0.08 * v), -0.72 + 0.86 * v])
    stitch(stripe, (u, v) => [0.67 - 0.98 * v - u * (0.99 - 0.86 * v), -0.14 + 0.91 * v])
  } else if (look === 18) {
    stitch(stripe, (u, v) => [(2 * u - 1) * (0.38 + 0.41 * cos(v * Math.PI * 0.5)), 0.09 + 0.54 * v])
    for (let i = -1; i <= 1; i++)
      stitch(ivory, (u, v) => [i * 0.44 + 0.11 * sin(v * tau) + 0.18 * (u - 0.5), -0.71 + 0.68 * v], 1, 8)
  } else {
    for (let k = -1; k <= 1; k++) dash([k * 0.46, -0.62], [k * 0.46, 0.62], 0.126)
  }
  g.rim = 0.12
  span(bare ? skin : cloth, 0, 1, 12, 22)
  const exposed = look === 18 || look === 7 || look === 19
  span(dark, 0, 1, 20.09, exposed ? 21.67 : 22, 0.73)
  span(dark, 0, 1, 19.93, 20.11, 0.41)
  if (look === 17 || look === 16) {
    span(ink, 0.142 * s, 0.216 * s, 20.3, 21.73, 1.04, 7)
    span(steel, 0.151 * s, 0.194 * s, 20.43, 21.64, 1.21, 7)
    span(navy, 0.161 * s, 0.176 * s, 20.48, 21.61, 1.36, 7)
    span(0x4ff1de, 0.179 * s, 0.115 * s, 20.81, 20.96, 1.49, 5)
    span(0x4ff1de, 0.179 * s, 0.062 * s, 21.06, 21.19, 1.48, 5)
  }
  if (!exposed) span(ink, 0, 1, 21.68, 22, 0.58)
  else span(high, 0, 1, 21.21, 21.37, 0.85)

  span(stripe, 0, 1, 20.47, 20.68, 0.78)
  if (!hand) return
  const strong = wide ? 1 : id
  // No prosthetic on the civilians sharing the broader skeleton.
  const override = g.dye
  g.dye = new Map(override)
  const [skinColor, shade] = residentTones(look)
  g.dye.set(cast[strong][0], skinColor)
  g.dye.set(cast[strong][1], shade)
  if (look === 17) g.dye.set(0x272339, 0x7f9bbb)
  fittedHand(g, strong, s, wrist, fingers, hand, exposed, (u) => {
    const [x, y, z] = sleeve(u, 22)
    return { position: [x, y + 51.2, z], weights: weights([x, y, z]) }
  })
  g.dye = override
  g.rim = 0.6
}
