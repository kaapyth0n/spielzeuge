import { fibre } from './hair-lustre'
import type { Bone } from 'three'
import { Pattern, sides, tau, type V } from './actors-mesh'
import { brush, cap, front, type Inks, type Knot } from './hair-cut'
import { workHat, filter, splice, earpiece } from './actors-headwear'

const marine: Inks = [0x302438, 0x514050, 0x7d6871, 0xa18b84, 0xebd2b0]
const plum: Inks = [0x1a1229, 0x2d142b, 0x562545, 0x943751, 0xfa8273]
const raven: Inks = [0x0d1026, 0x181831, 0x26243d, 0x464068, 0x8378a3]
const nut: Inks = [0x190f20, 0x351b28, 0x542a2a, 0x8c4a34, 0xe29b57]
const paprika: Inks = [0x371329, 0x731a32, 0xc33430, 0xed5931, 0xffb565]
const clover: Inks = [0x082131, 0x0f3f42, 0x147058, 0x399974, 0x89e9ae]
const honey: Inks = [0x45223a, 0x7d412b, 0xb96c31, 0xec9947, 0xffde90]
const mist: Inks = [0x32355e, 0x4c6484, 0x8ba9bd, 0xb5ddd9, 0xf5f2d8]
const colors: Inks[] = [
  marine,
  plum,
  raven,
  raven,
  nut,
  honey,
  raven,
  honey,
  plum,
  nut,
  mist,
  raven,
  marine,
  nut,
  raven,
  clover,
  paprika,
  raven,
  nut,
  nut,
]
const shape = [
  'captain',
  'chignon',
  'cap',
  'hood',
  'wave',
  'cap',
  'wool',
  'wist',
  'bob',
  'brim',
  'wave',
  'chignon',
  'wool',
  'tail',
  'hood',
  'bob',
  'copper',
  'rush',
  'chignon',
  'crew',
]
const random = (i: number) => Math.sin(i * 164.27) * 0.49 + 0.5
const { sin, cos } = Math

// Both distances share a designed silhouette. Far strands are single fluted
// strips, without their ink strokes or subdivided edges.
export function hairdo(g: Pattern, id: number, head: Bone, locks: Bone, close: boolean) {
  const style = shape[id],
    hues = colors[id]
  const [, shade, base, light] = hues
  const big = [0, 3, 6, 9, 12, 14, 17, 19].includes(id)
  const full = big ? 1.067 : 1
  g.at(head)
  if (close && id !== 19) cap(g, shade, full)
  else if (!close) {
    g.loft(shade, [
      [5.09, 8, 7, -6.8],
      [13, 12.76 * full, 9.27, -4.41],
      [18.54, 13.33 * full, 11.86, -1.86],
      [22.28, 13.37 * full, 12.76],
      [27.74, 11.62 * full, 11.84],
      [31.91, 6.57, 6.81],
    ])
  }
  const near = brush(g, hues, locks)
  const leaf = (path: Knot[], normal: V = front, tone = 2, gleam = 0, depth = 0.46, swing = 0, comb = false) => {
    if (close) near(path, normal, tone, gleam, depth, swing, comb)
    else {
      const p = path.map(([x, y, z]): V => [x, y, z])
      g.line(
        hues[tone],
        p,
        path.map((k) => k[3]),
        normal,
        depth,
        4
      )
      if (gleam > 0) {
        const j = Math.max(1, Math.min(p.length - 2, Math.round((p.length - 1) * gleam)))
        const k = path[j],
          w = k[3] * depth
        const offset = (i: number): V => p[i].map((x, n) => x * 0.43 + p[j][n] * 0.57 + normal[n] * w) as V
        g.panel(light, offset(j - 1), offset(j + 1), [
          k[0] + 0.73 + normal[0] * w,
          k[1] + normal[1] * w,
          k[2] + normal[2] * w,
        ])
      }
    }
  }
  const wrap = (s: number, z = 0.53): V => [s * 0.88, 0, z]
  const long = style === 'wave',
    bob = style === 'bob',
    lock = style === 'tail' || style === 'wist'
  const short = ['hood', 'captain', 'wool', 'cap', 'brim', 'crew'].includes(style)
  const bare = !short && !bob && !lock && !long
  if (style === 'hood' || style === 'cap' || style === 'brim' || style === 'wool' || style === 'captain') {
    workHat(g, id, style, close)
  }
  g.rim = 0.83
  // Back panels are curved to turn under the jaw on the short bob and
  // away from the jacket on the long waves. The back is normally the first
  // part of the outfit one sees on the street.
  const length = short ? 5.4 : long ? -18 : bob ? 1.68 : bare ? 4.1 : 5.8
  // The upper shell continues far enough behind the crown that none of
  // the feathered ends opens up onto an unpainted skull in side light.
  if (style !== 'hood' && id !== 19) {
    const count = close ? 7 : 4
    for (let j = -count; j <= count; j++) {
      if (short && !close && j % 2) continue
      const a = (j / count) * 1.48,
        x = sin(a),
        z = -cos(a),
        end = length + (short ? 1.7 : 4.7) * random(j)
      const w = close ? 4.02 : 6.19
      const drift = sin(j * 3.71) * 1.01
      const u = full * x
      const roll = short ? 0.18 : long ? 1 : 0.49
      const spread = long ? 1.06 : bob ? 0.88 : 0.2
      const outward = long ? 1.97 : id === 16 ? 2.36 : id === 17 ? 0.27 : -1.24
      if (short) {
        const sideLean = id === 0 ? 0.73 : 0.51
        leaf(
          [
            [u * 8, 19.36, z * 7 - 1, 1.4],
            [u * 11.93, 17.92, z * 12.01 - 1.76, w * 0.82],
            [u * 12.31, 13.86, z * 12.43 - 1.91, w * 0.86],
            [u * 11.26 + drift, 9.48, z * 12.11 - 2.03, w * 0.66],
            [u * 10.51 + drift * 1.3, end, z * 10.56 - 1.89, 0.02],
          ],
          [x, 0, z],
          j % 4 ? 2 : 1,
          close && j % 3 === 0 ? 0.52 : 0,
          0.51,
          roll,
          true
        )
        if (close && j % 2)
          leaf(
            [
              [u * 9.67, 18, z * 10, 1.4],
              [u * 12.14, 15, z * 13.29 - 1.4, 1.29],
              [u * 12.51, 12, z * 13.1 - 1.41, 0.84],
              [u * 10.19 + drift, end + sideLean, z * 11.33 - 2.61, 0.024],
            ],
            [x, 0, z],
            3,
            0,
            0.61,
            roll
          )
        continue
      }
      if (!close)
        leaf(
          [
            [u * 4, 28, z * 3, 1],
            [u * 11.83, 24.3, z * 11.7 - 1.6, w],
            [u * 13.8, 16, z * 14.25 - 1.72, w + 0.26],
            [u * (13.33 + spread), long ? 3 : 10.47, z * 14 - 3, w * 0.87],
            [u * (13.56 + outward) + drift, end + 3, z * 12.23 - (long ? 12 : 3.64 + outward), w * 0.46],
            [u * (11.22 + outward) + drift * 1.97, end, z * 11.2 - (long ? 15 : 3.64 + outward), 0.018],
          ],
          [x, 0, z],
          j % 4 ? 2 : 1,
          close && j % 3 ? 0.39 : 0,
          0.51,
          roll,
          true
        )
    }
    if (close && !short) {
      // A continuous sweep from the crown. Sample each return on the
      // outward side of the silhouette, following the skull into the nape.
      g.loft(
        base,
        [
          [16, 13.43 * full, 10.81, -3.51],
          [20.7, 13.49 * full, 12.93, -1.96],
          [25.13, 12.47 * full, 12.62, -0.61],
          [29.21, 10.28, 9.87, -1.13],
          [31.54, 6.52, 6.23, -0.83],
          [32.39, 0.32, 0.11],
        ],
        26
      )
      // Carry one strand from the part to the nape instead of stacking
      // horizontal rows. A few shorter outer locks break that contour.
      for (let j = -9; j <= 9; j++) {
        const f = j / 9,
          k = sin(j * 3.79 + 0.41),
          seed = random(j + 0.13)
        const angle = f * 1.52 + 0.079 * sin(j * 1.47 + 0.89)
        const x = sin(angle) * full,
          z = -cos(angle),
          out: V = [x, 0.12, z]
        const sweep = id === 16 ? 1.26 : id === 17 ? -0.72 : 0.63
        const rise = length + (long ? 5 * seed + 4 * x * x : 3.51 * seed) + 0.43 * k
        const kick = long ? 1.67 : id === 16 ? 2.36 : id === 17 ? 0.6 : -1.12
        const reach = long ? 11.33 : 2
        const fall = long ? 1 : bare ? 0.36 : 0.52
        const mid = long ? -2.17 : 13.48 + 1.33 * k
        const across = Math.abs(x)
        const bend = (1.34 + 0.44 * k) * sweep
        const path: Knot[] = [
          [2 + x * 1.62, 31.12, 1, 1.1],
          [1.71 + x * 6.92, 31.36 + seed, z * 8.01 - 0.67, 2.27],
          [x * 11.37 + 1.94 * bend, 27.23 + k, z * 12.23 - 1.6, 3.98],
          [x * 14.19 + bend, 21.03 + k, z * 14.88 - 1.17, 4.27],
          [x * 14.65 - bend, 15.92 + 0.83 * k, z * 15.41 - 1.64, 4.01],
          [x * 14.43 - bend * 1.79, mid - 2 * seed, z * 14.53 - 2 - reach * 0.36, 3.67],
          [x * (13.84 + kick) - bend, rise + (long ? 7.34 : 3.47), z * 13.91 - 3.74 - reach * 0.8, 1.98 + 0.46 * k],
          [x * (12.91 + kick) + sweep + 2.17 * k, rise, z * 12.32 - 3.67 - reach, 0.02],
        ]
        leaf(path, out, id === 16 && j % 3 === 0 ? 3 : j % 4 ? 2 : 1, j % 5 === 0 ? 0 : 0.45, 0.51, fall, true)
        if (j % 2 === 0 || across > 0.96) {
          const sub: Knot[] = [
            [x * 8.26, 30.77, z * 8.19 - 0.53, 0.38],
            [x * 12.57 + 1.94 * bend, 28.46 + k, z * 12.61 - 1.81, 1.34],
            [x * 15.13 + bend, 22.94 + k, z * 15.38 - 1.72, 1.84],
            [x * 16.47 - bend, 17.41 + 0.84 * k, z * 15.87 - 2.86, 1.13],
            [x * 15.77 - 2 * bend, 12.41 + 0.91 * k, z * 15.82 - 3.52, 0.74],
            [x * (14.19 + kick) - 2.4 * bend, 9.43 - 1.84 * k, z * 14.69 - 3.81, 0.08],
          ]
          leaf(sub, out, j % 4 ? 2 : 3, 0.3, 0.44, fall * 0.56, true)
        }
      }
    }
  }
  // The central sweep pulls away from the part in two directions.
  const part = (origin: number, side: number, sweep: number, lift: number, volume = 1) => {
    const end = side * 10.1
    for (let i = 0; i < 5; i++) {
      if (!close && i % 2) continue
      const u = i * 0.25,
        x = origin + (end - origin) * (1 - 0.73 * u)
      const w = volume * (close ? 2.16 : 3.76)
      const h = lift + 1.37 * random(i + side)
      const l = 17.39 - u * 1.51 + sin(i * 1.4) * 0.64
      leaf(
        [
          [origin + side * 1.66, 28.5 + u, 6.11 + u, 0.7],
          [origin + side * (4.4 - 2.44 * u), 30.16 + h - u, 8.48, w * 0.91],
          [x + side * (1.1 + u), 26 + h, 10.64 + 2.6 * u, w * 1.32],
          [x + side * 1.67, 22.64 + 0.88 * u, 11.44 + 2.19 * u, w],
          [x, 19 + 0.61 * u, 11.73 + 2.26 * u, w * 0.59],
          [x - sweep * side * (1 - u * 0.73), l - 1.56 * (1 - u), 11.21 + 2.26 * u, 0.015],
        ],
        front,
        i === 3 ? 1 : 2,
        0.47 + 0.036 * u,
        0.46,
        0.12
      )
    }
  }
  const temple = (s: number, h: number, inward: number, width = 1) => {
    leaf(
      [
        [s * 5.6, 29.4, 4, 1.14],
        [s * 10.57, 26.38, 7.47, 3.54 * width],
        [s * 12.17, 21.21, 8.03, 3.79 * width],
        [s * 12.57, 15.46, 7.46, 2.77 * width],
        [s * 11.49, h + 2.54, 8.35, 1.37 * width],
        [s * inward, h, 8.81, 0.02],
      ],
      wrap(s, 0.87),
      2,
      0.46,
      0.48,
      0.21
    )
    if (close) {
      leaf(
        [
          [s * 9.41, 23.72, 8.35, 0.86],
          [s * 11.43, 19.5, 9.3, 1.91],
          [s * 11.27, 15.87, 9.75, 1.23],
          [s * (inward - 0.74), h + 3.46, 9.13, 0.027],
        ],
        [s * 0.55, 0, 0.85],
        2,
        0.41,
        0.49,
        0.11
      )
      leaf(
        [
          [s * 10.14, 25.17, 4.19, 0.47],
          [s * 13.4, 19.84, 4.99, 2.3],
          [s * 13.64, 16.54, 5.64, 1.64],
          [s * 11.76, h - 1.27, 6.73, 0.012],
        ],
        wrap(s),
        2,
        0.47,
        0.45,
        0.26
      )
    }
  }
  const sweep = (s: number, fade = false) => {
    for (let j = 0; j < (close ? 5 : 3); j++) {
      const t = j / (close ? 4 : 2),
        q = random(s * 57 + j)
      const x = s * full
      const up = fade ? 4.33 : id === 17 ? 4.38 : 0
      const v = 0.97 * t
      const spread = id === 16 ? 0.94 : 0
      const outward = t * t * (id === 16 ? 1.67 : -1.64),
        end = 1.4 * q
      const width = close ? 2.84 : 4.42
      leaf(
        [
          [x * (7.46 + t * 1.13), 29.37 - 5.51 * t, 4.9 - t, 1.06],
          [x * (11.08 + v), 27.67 - 5.81 * t, 4.14, width * 0.89],
          [x * (13.46 + v), 25.31 - 7.91 * t, 1.43 - t * 0.96, width],
          [x * (13.97 + spread + v * 0.54), 22.56 - 8.73 * t, -4.41 - t * 1.13, width * 0.87],
          [x * (13.53 + v + outward), 18.87 - 10.13 * t + up * 0.37, -8.84 - t * 1.14, width * 0.58],
          [x * (11.34 + outward) + end * s, 14 - 10.37 * t + up + q * 2.15, -9.6 - 2.54 * t, 0.017],
        ],
        [s, 0.13, 0.11],
        j === 3 ? 1 : 2,
        j === 1 || j === 3 ? 0.34 + 0.031 * j : 0,
        0.53,
        0.12
      )
    }
  }
  const tuft = (origin: number, direction: number) => {
    // Broad swept sections, leaving room for the part or temple curls.
    for (let i = -3; i <= 3; i++) {
      if (!close && i % 2) continue
      const t = i / 3,
        w = close ? 3.7 : 5.23,
        x = t * 10 + origin,
        d = random(i) * 2.1
      const a: V = [t * 0.89, 0.21, 0.97]
      leaf(
        [
          [origin + 1.34 * t, 28.27, -1.74, 0.61],
          [x * 0.86 + 2.31 * direction, 31.03 - t * t, 2.74, w * 0.86],
          [x + direction * 2.36, 29.88 - t * t * 3, 7.53, w],
          [x + direction * 1.46, 26.67 - 3 * t * t, 10.72 - t * t * 2.69, w * 0.84],
          [x + direction * 0.06, 21.81 + d - 1.67 * t * t, 11.44 - t * t * 2.4, 0.039],
        ],
        a,
        2,
        i % 2 === 0 ? 0.45 : 0,
        0.41
      )
    }
  }
  const stem = (s: number) => {
    for (let i = 0; i < (close ? 5 : 3); i++) {
      const x = (i % 2 ? 1 : -1) * random(i + 4) * 3.76
      const k = 24.67 + 1.78 * i
      leaf(
        [
          [x, 27, -6, 1.61],
          [s * 5 + x, 30, -13, 4.74],
          [s * 9 + x, k, -17, 4.56],
          [s * 11 + x, 14, -19.12, 4.46],
          [s * 14 + x, 1, -17.4, 4.29],
          [s * 17 + x, -9.6, -20, 3.43],
          [s * 11 + x, -17, -22.3, 1.47],
          [s * 8.46 + x, -20.4, -20.31, 0.04],
        ],
        [s, 0, -0.25],
        i % 3 ? 2 : 3,
        0.47,
        0.68,
        1.12
      )
    }
  }
  if (id === 15) {
    // Lada's bleaching left sea-foam tips. Her welder's goggles push a
    // short, asymmetric fringe down over the outer edge of one brow.
    const bangs: Knot[][] = [
      [
        [-4.1, 29, 5, 0.3],
        [-6.3, 27, 9.9, 3.62],
        [-9.2, 22, 10.79, 3.1],
        [-9.6, 17.92, 10.58, 2.43],
        [-7.43, 14.61, 10.21, 0.04],
      ],
      [
        [-3.4, 28.1, 9, 0.7],
        [-4.8, 25.3, 12.41, 3.16],
        [-6.2, 21.45, 12.38, 2.59],
        [-5.46, 18.3, 12.14, 1.62],
        [-3.72, 16.24, 11.96, 0.012],
      ],
      [
        [-3.25, 28.4, 9, 0.87],
        [-2.92, 24.9, 12.36, 2.96],
        [-3.31, 21.47, 13.43, 2.51],
        [-2.67, 18.61, 13.65, 1.44],
        [-1.16, 16.43, 13.13, 0.01],
      ],
      [
        [-3.19, 29.86, 8.67, 1.41],
        [0.36, 26.42, 12.17, 3.16],
        [2.26, 22.06, 13.61, 3.52],
        [2.03, 19.31, 13.72, 2.21],
        [-0.31, 15.69, 13.37, 0.014],
      ],
      [
        [-2.72, 29.32, 7.96, 0.48],
        [4, 26.04, 11.27, 3.26],
        [6.79, 21.91, 12.43, 3.46],
        [6.18, 19.59, 12.36, 2.14],
        [3.77, 17.72, 12.39, 0.014],
      ],
      [
        [1.87, 28.12, 7, 0.21],
        [7.62, 25.7, 10.03, 3.61],
        [9.52, 20.74, 10.61, 3.02],
        [8.76, 18.22, 10.98, 1.61],
        [6.51, 16.32, 10.59, 0.01],
      ],
    ]
    bangs.forEach((l, i) => leaf(l, front, i === 2 ? 3 : 2, 0.55, 0.42, 0.14))
    for (const s of sides) {
      temple(s, s > 0 ? 8.18 : 6.42, s > 0 ? 8.83 : 9.33)
      leaf(
        [
          [s * 10, 26, 2, 1.2],
          [s * 13.86, 21, 3.97, 3.52],
          [s * 14.58, 15.74, 3.86, 3.21],
          [s * 14.97, 11.35, 2.31, 3.13],
          [s * 15.46, 5.49, 2.51, 2.37],
          [s * 13.85, 1.42, 4.32, 0.014],
        ],
        wrap(s),
        2,
        0.33,
        0.41,
        0.32
      )
      leaf(
        [
          [s * 9, 24, 7, 0.31],
          [s * 11.25, 18.64, 9.05, 0.96],
          [s * 11.34, 14.23, 9.52, 0.91],
          [s * 9.64, 11.25, 9.64, 0.01],
        ],
        front,
        3,
        0,
        0.39,
        0.27
      )
    }
    filter(g, close)
  } else if (id === 7) {
    // Maya winds the fringe into a loop on the left. A second rhythm of
    // smaller ringlets softens the transition into the dark hairline.
    for (const s of sides) sweep(s)
    stem(-1)
    g.gem(0x9e3142, [-2, 27, -12], 7.83, 5.19, 5.13, 12)
    g.gem(base, [0, 26.61, 6.17], 10.1, 5.39, 7.88, 19)
    for (const s of sides)
      leaf(
        [
          [s * 3.64, 29.3, 1, 0.51],
          [s * 7.37, 30, 6.6, 3.54],
          [s * 10.31, 26.1, 8.48, 3.77],
          [s * 9.23, 22.1, 10.36, 2.77],
          [s * 7.3, 20, 10.21, 0.17],
        ],
        [s * 0.55, 0, 0.81],
        2,
        0.44
      )
    for (const s of sides) {
      for (let i = 0; i < (close ? 3 : 2); i++) {
        const k = i * 1.11
        leaf(
          [
            [s * 5, 28, 2, 1.47],
            [s * (11 + k), 26, 5 + i, 3.64],
            [s * (13.43 + k), 22.47, 6.65 - i, 3.17],
            [s * (13.53 + k), 18.6, 5.72 - i, 2.44],
            [s * (11.53 + k), 16.33, 6.37, 1.83],
            [s * (11.5 + k), 13.11 - i, 7.67, 1.67],
            [s * (13.9 + k), 10.21 - i, 7.19, 1.31],
            [s * (13.17 + k), 7.81 - i * 1.88, 7.01, 0.71],
            [s * (11.86 + 1.41 * i), 7.44 - i * 2.11, 7.76, 0.034],
          ],
          [s * 0.69, 0, 0.77],
          i % 2 ? 2 : 3,
          0.33,
          0.65,
          0.32
        )
      }
    }
    for (let i = -1; i <= 1; i++) {
      const x = i * 3.71,
        y = 2.18 * i
      leaf(
        [
          [x - 4.19, 29, 5, 1.44],
          [x - 3.91, 31.42 + y * 0.16, 8.31, 3.63],
          [x + 1.51, 29.3 - y * 0.16, 11.23, 4.13],
          [x + 3.92, 25.32, 13.26, 3.65],
          [x + 3.34, 22.73 - y * 0.22, 13.58, 2.86],
          [x + 0.48, 21.03 - y * 0.41, 13.37, 1.74],
          [x - 1.41, 21.65 - y * 0.35, 13.18, 0.08],
        ],
        [i * 0.29, 0.16, 0.99],
        i === -1 ? 3 : 2,
        0.51 + 0.037 * i,
        0.61,
        0.07
      )
    }
    leaf(
      [
        [-5.74, 27, 9, 1.6],
        [-9, 24.6, 11.81, 3.12],
        [-8.75, 21.6, 12.63, 2.44],
        [-6.53, 19.42, 12.99, 1.34],
        [-7, 17.49, 12.15, 0.036],
      ],
      front,
      2,
      0.5,
      0.56,
      0.11
    )
    leaf(
      [
        [6.44, 29.32, 2.12, 1.4],
        [9.2, 29.2, 6.22, 3.68],
        [11.52, 26.61, 8.03, 3.36],
        [12.72, 22.94, 7.67, 2.86],
        [10.61, 20.46, 9.32, 0.19],
      ],
      [0.78, 0, 0.62],
      2,
      0.44
    )
    splice(g)
  } else if (id === 16) {
    // Rounded swept fringe on the left, exposed ear under the radio.
    for (const s of sides) sweep(s)
    part(-4, 1, 4, 0.72)
    temple(-1, 11, 9.2, 0.72)
    temple(1, 3.16, 9.2, 1.05)
    leaf(
      [
        [-2, 27.7, 2, 0.61],
        [-5, 31.42, 6.37, 3.71],
        [-8.23, 28.96, 9.4, 4.11],
        [-8.92, 25.61, 10.11, 3.31],
        [-6.33, 21.83, 11.62, 1.72],
        [-4.71, 19.01, 12.56, 0.014],
      ],
      front,
      2,
      0.47,
      0.51
    )
    leaf(
      [
        [-2.37, 27.46, 5.13, 1.36],
        [-2.77, 30.07, 9.86, 2.42],
        [-3.14, 25.46, 13.44, 2.76],
        [-2.86, 20.83, 13.57, 1.89],
        [-1.28, 17.46, 13.46, 0.01],
      ],
      front,
      2,
      0.54,
      0.42,
      0.18
    )
    leaf(
      [
        [0.43, 27.38, 4, 1.51],
        [1.82, 31.3, 9.22, 1.73],
        [4.48, 28.1, 13.68, 1.52],
        [5.49, 22.66, 14.07, 0.83],
        [4.57, 18.43, 13.22, 0.013],
      ],
      front,
      3,
      0,
      0.36,
      0.15
    )
    g.rim = 0.23
    g.line(
      0xebb446,
      [
        [-9, 19, 10.01],
        [-12.6, 21.11, 9],
        [-14.28, 23, 5.11],
      ],
      0.43
    )
    earpiece(g, -1, 0xffb543, close)
  } else if (id === 17) {
    for (const s of sides) sweep(s)
    g.gem(base, [0, 26.98, 7.44], 10.62, 5.78, 5.51, 20)
    part(3, -1, 2.33, -1.49)
    part(3, 1, 1.58, -1.87, 0.74)
    leaf(
      [
        [1.17, 29.41, 6, 0.24],
        [3.32, 30.64, 10.81, 3.91],
        [4.13, 26.56, 12.77, 3.16],
        [3.26, 22.33, 13.16, 2.43],
        [2.67, 18.48, 13.13, 1.43],
        [1.33, 16.31, 12.84, 0.014],
      ],
      front,
      2,
      0.47,
      0.47,
      0.24
    )
    for (const s of sides) temple(s, 11.46, 10.33, 0.68)
    if (close) {
      const streak = brush(g, [0x123251, 0x215e81, 0x227e94, 0x34adc2, 0x81d0ca], locks)
      streak(
        [
          [1.24, 28, 8, 0.35],
          [-2.34, 27.61, 14.06, 0.87],
          [-5.12, 23.74, 14.43, 0.68],
          [-5.39, 18.79, 13.57, 0.34],
          [-4.22, 15.74, 13.11, 0.02],
        ],
        front,
        2,
        0.51
      )
    }
    earpiece(g, 1, 0xd7d7be, close)
  } else if (id === 19) {
    if (close) oilCut(g)
    else
      g.loft(
        base,
        [
          [21, 10.66, 12.77, 1.42],
          [27, 10.67, 14.69, 1.26],
          [31.51, 9.2, 12.21, -0.51],
          [34, 6.69, 5.87, -2.61],
        ],
        8,
        0.67
      )
  } else if (id === 0 || id === 12 || id === 9) {
    for (const s of sides) {
      for (let j = 0; j < (close ? 6 : 3); j++) {
        const y = 19.93 - j * 0.75
        leaf(
          [
            [s * 10.33, y + 0.93, 4.71, 0.31],
            [s * 12.04, y + 0.41, 4.12, 1.24],
            [s * 12.73, y, 1.56, 1.04],
            [s * 13.14, y - 0.63, -3.47, 1.18],
            [s * 12.41, y - 1.67, -7.12, 0.03],
          ],
          wrap(s, 0.14),
          j % 3 ? 2 : 3,
          0.52,
          0.52,
          0.06
        )
      }
    }
  } else if (style === 'hood') {
    for (const s of sides) temple(s, 11.42, 10.35, 0.6)
  } else if (short) {
    for (const s of sides) {
      leaf(
        [
          [s * 9.64, 18.86, 6.44, 0.14],
          [s * 11.06, 17.49, 7.06, 1.93],
          [s * 12.33, 15.74, 5.66, 1.73],
          [s * 11.79, 13.69, 5.93, 1.06],
          [s * 10.66, 11.61, 6.52, 0.04],
        ],
        wrap(s, 0.81),
        2,
        0.46,
        0.54
      )
    }
  } else {
    const up = style === 'chignon'
    const sign = id === 4 || id === 11 ? -1 : 1
    if (up) {
      const x = id === 1 ? -6 : id === 18 ? 3 : 0
      g.gem(base, [x, 30.66, -10], 9.3, 8.9, 9, 15)
      for (let i = 0; i < (close ? 15 : 6); i++) {
        const a = (i * tau) / (close ? 15 : 6)
        leaf(
          [
            [x, 24, -10, 1.2],
            [x + sin(a) * 8.56, 27.5, -10 + cos(a) * 8.76, 3.93],
            [x + sin(a + 0.22) * 8.85, 33.42, -10 + cos(a + 0.22) * 8.33, 3.48],
            [x + sin(a + 0.44) * 5.31, 38.52, -10 + cos(a + 0.44) * 5.41, 2.43],
            [x + sin(a + 0.82) * 1.8, 39.46, -10 + cos(a + 0.82) * 1.74, 0.073],
          ],
          [sin(a), 0.21, cos(a)],
          i % 3 ? 2 : 1,
          0.46
        )
      }
      g.line(
        id === 18 ? 0xffab5d : 0xccbf78,
        [
          [-14, 28, -6.61],
          [x, 29.31, -8.19],
          [15.42, 31.37, -8.54],
        ],
        0.46
      )
      g.gem(id === 18 ? 0xee3d46 : 0x9dfcf1, [15.37, 31.32, -8.61], 1.3)
    }
    if (lock) stem(1)
    if (id === 18 || id === 10) {
      for (const s of sides) {
        sweep(s)
        leaf(
          [
            [s * 0.37, 29.67, 8, 0.67],
            [s * 4.86, 28.34, 10.84, 4.63],
            [s * 8.76, 25.16, 11.62, 3.94],
            [s * 11.6, 22.34, 9.47, 3.17],
            [s * 12.61, 18.54, 6.81, 2.81],
            [s * 10.83, 13.12, 6.63, 0.036],
          ],
          wrap(s, 1),
          2,
          0.44,
          0.46
        )
        temple(s, 10.26, 9.98, 0.61)
        if (close && id === 18) {
          const silver = brush(g, marine, locks)
          silver(
            [
              [s * 2.1, 30.09, 9, 0.41],
              [s * 6.53, 27, 13.82, 1.23],
              [s * 10.36, 23.2, 12.14, 1.32],
              [s * 12.13, 19.1, 8.13, 0.44],
              [s * 12.01, 17.44, 7.61, 0.043],
            ],
            front,
            3,
            0.44
          )
        }
      }
      if (id === 18) {
        const band: V[] = [
          [-15.46, 15.76, -1.44],
          [-15.51, 21.64, -0.39],
          [-14.16, 26.86, 0.19],
          [-9.4, 31.47, 1.21],
          [0, 33.02, 1.33],
          [9.4, 31.47, 1.21],
          [14.16, 26.86, 0.19],
          [15.51, 21.64, -0.39],
          [15.46, 15.76, -1.44],
        ]
        g.lock(0xc93542, band, [1.34, 1.86, 2.34, 2.4, 2.81, 2.4, 2.34, 1.86, 1.34], [0, 0, 1], 1.4)
        g.lock(
          0xf39264,
          band.map(([x, y, z]) => [x, y, z + 1.79]),
          [0.06, 0.27, 0.39, 0.39, 0.41, 0.39, 0.39, 0.27, 0.06]
        )
      }
    } else {
      tuft(0, sign)
      part(-sign * (up ? 2.8 : 1.04), sign, bob ? 1.4 : 2.81, (id % 3) * 0.63 - 0.89)
      part(-sign * (up ? 2.8 : 1.04), -sign, 1.17, -1.19, 0.71)
      for (const s of sides) temple(s, bob ? 5.4 : 10.43, 9.7)
      if (long)
        for (const s of sides)
          leaf(
            [
              [s * 9, 25.42, 0.97, 2.37],
              [s * 14.7, 16.89, 3.37, 4.77],
              [s * 14.58, 7.61, 5.8, 5.21],
              [s * 15.42, -1.19, 3.49, 4.42],
              [s * 16.77, -9.7, -5.82, 3.53],
              [s * 17.21, -17.9, -12.1, 0.05],
            ],
            wrap(s, 0.69),
            2,
            0.39,
            0.67,
            0.91
          )
    }
  }
  g.rim = 0.57
  g.at(head)
}

// A clipped temple with brushed-back waves piled at the front. Each
// ridge shares the same curved root line and folds over the crown.
function oilCut(g: Pattern) {
  g.rim = 0.83
  const n = 54
  const hairline = (a: number) => {
    const f = Math.max(0, cos(a))
    return 4.62 + 6.84 * (1 + cos(a)) + 3.96 * f * f + 5.33 * Math.exp(-((cos(a) / 0.24) ** 2))
  }
  const p = (a: number, h: number, bias = 0): V => {
    const y = Math.max(0, (h - 20.8) / 10.88)
    const l = Math.sqrt(Math.max(0.00002, 1 - y * y))
    const z = cos(a)
    return [sin(a) * l * (12.67 + bias), h, z * l * (13.13 + bias) - 0.52]
  }
  g.patch(
    0x291e2c,
    n,
    10,
    (u, v) => {
      const a = tau * u,
        start = hairline(a)
      return p(a, start + (31.68 - start) * sin((v * Math.PI) / 2))
    },
    undefined,
    fibre(3, 3)
  )
  for (const s of sides) {
    for (let i = 0; i < 3; i++)
      g.patch([0x3e2732, 0x523037, 0x703f3a][i], n / 2, 1, (u, v) => {
        const a = 1.08 + u * 2.1
        return p(a * s, hairline(a) + (4.33 - 1.54 * i) * v * Math.min(1, u * 7), 0.12 + i * 0.07)
      })
    for (const d of [0, 0.82])
      g.patch(0xc97a51, 18, 1, (u, v) => {
        const a = 1.23 + 1.12 * u
        return p(s * a, 19.74 - 5.3 * u + d + 0.33 * v * sin(Math.PI * u), 0.47)
      })
  }
  const wave = (u: number, v: number, tone: number): V => {
    const x = u * 10.77
    const a = v * 2.85
    const crest = Math.pow(sin(v * Math.PI), 0.78)
    const lift = 13.04 - 0.051 * x * x - 0.28 * x
    const part = 1.99 * Math.abs(u + 0.15) + 0.87 * cos(5.3 * u) - 1.4 * u + 0.47 * sin(8 * u)
    return [
      x * (1 - 0.19 * v) - 2.97 * sin(a) + 1.4 * crest * cos(5.64 * v + u),
      20.98 + part * (1 - v) * (1 - v) + (lift + tone + 0.93 * cos(a)) * sin(a),
      -0.98 + (12.7 - 0.0486 * x * x + tone) * cos(a) * (1 - 0.17 * v) + 3.19 * crest * (1 - v),
    ]
  }
  // Join the rolled top to the temple fade, including the underside of
  // the widow's peak visible when he lifts his chin.
  const layer = (u: number, v: number, t: number): V => {
    const [x, y, z] = wave(2 * u - 1, v, 0.03)
    return [x * (1 - 0.41 * t), y * (1 - t) + 21 * t, z * (1 - 0.41 * t)]
  }
  g.patch(0x39212c, 28, 16, (u, v) => wave(2 * u - 1, v, -0.21), undefined, fibre(1, 3))
  for (const end of [0, 1]) {
    g.patch(0x382230, 14, 2, (u, v) => layer(end, u, v), undefined, fibre(4, 3))
    g.patch(0x382230, 16, 2, (u, v) => layer(u, end, v), undefined, fibre(5, 3))
  }
  for (let i = -5; i <= 5; i++) {
    const j = i / 5.2,
      r = random(i + 0.74)
    const surface = (u: number, v: number, raise = 0): V => {
      const flow = sin(Math.PI * v) ** 0.57
      const comb = 0.67 * r + 0.07
      const lateral = j + (u - 0.5) * (0.259 + 0.071 * flow) + 0.178 * flow * cos(6.6 * v + comb)
      const height = 0.14 + flow * ((0.84 + comb) * sin(Math.PI * u) ** 0.66 + 0.48 * r + raise)
      return wave(lateral, v, height)
    }
    g.patch(i % 3 === 0 ? 0x452332 : 0x532c30, 4, 16, surface, undefined, fibre(i, 1))
    if (i === -5 || i === 5) continue
    for (const s of [-1, 1]) {
      g.patch(
        s < 0 ? 0x392136 : 0x743c31,
        1,
        13,
        (u, v) => {
          const lift = 0.31 * sin(Math.PI * v)
          const t = v * 0.82
          return surface(0.5 + 0.24 * s + 0.12 * sin(7.4 * t + i * 0.34) + 0.18 * (u - 0.5) * lift * 3, t, 0.033 + lift)
        },
        undefined,
        fibre(i + 0.3 * s)
      )
    }
  }
  // An escaped curl below the part counterbalances the high crest.
  const roll = brush(g, nut)
  for (const s of [0, 1]) {
    roll(
      [
        [-6.47, 31.12, 6.52, 0.12],
        [-3.61, 28.33, 10.22, 1.39 - 0.63 * s],
        [-1.76, 25.81, 13.43, 1.41 - 0.49 * s],
        [-1.28 + 0.47 * s, 22.88, 13.56, 0.81 - 0.31 * s],
        [-2.47 + s, 20.11, 13.74, 0.49 - 0.17 * s],
        [-3.41 + 1.23 * s, 18.42 + s, 13.43, 0.032],
      ],
      front,
      s ? 1 : 2,
      0.52,
      0.56
    )
  }
}
