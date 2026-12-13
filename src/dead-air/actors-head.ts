import { lips, shades, glassZ, whiskers, iris, type Features } from './actors-expression'
import { seawater } from './actors-vera'
import { crewCut, mane, studioCut } from './actors-hair'
import type { Bone } from 'three'
import { Pattern, black, ink, pearl, sides, silver, steel, tau, type V } from './actors-mesh'

export const cast = [
  // skin, shadow, hair, glint, outerwear, piping, inlay, wide silhouette
  [0xffba93, 0xb45447, 0x006a83, 0x24dbdf, 0xe22a40, 0xff7959, 0x46fff2, 0],
  [0xd98b61, 0x8c4031, 0x1e1a31, 0x52445c, 0x59613d, 0xb4bb72, 0xffc24c, 1],
  [0xffc2a8, 0xc85951, 0xe21d65, 0xff88ca, 0xffae19, 0xffef79, 0xff5ccc, 0],
  [0, 0, 0, 0, 0x842642, 0xff444d, 0xff3851, 0],
  [0, 0, 0, 0, 0x523b80, 0xb28fff, 0xc894ff, 0],
  [0, 0, 0, 0, 0xbb3b2b, 0xff9f40, 0xff7c26, 1],
  [0xa65841, 0x67312a, 0xd4c8f1, 0xfff6dc, 0x354da4, 0x769cff, 0x63c6ff, 0],
  [0xc77a56, 0x75382e, 0x817381, 0xd5c6bb, 0xd7611a, 0xffbb39, 0xffb94c, 1],
  [0xffbe9b, 0xbc5547, 0x1f1735, 0x564071, 0x292845, 0xbf98ae, 0xff3051, 0],
  [0xf6a57b, 0xac4936, 0x151930, 0x424e7f, 0x229497, 0x9bded6, 0xffcf6a, 0],
]
export const isGuard = (id: number) => id >= 3 && id <= 5

function face(g: Pattern, id: number, head: Bone, lids: Bone, pupils: Bone, f?: Features) {
  const [skin, shade, , , , , glow, large] = cast[id]
  const w = large ? 1.05 : 1
  g.rim = large ? -2 : -1
  const jaw = large ? 2.45 : id === 2 ? 0.24 : id === 9 ? 0.36 : 0
  g.loft(
    skin,
    [
      [large ? 1.39 : 1.9, large ? 4.8 : 1.25 + jaw, 2.4, 8.35],
      [2.4, large ? 6.62 : 2.68 + jaw, 4.09, 6.93],
      [4, large ? 8.68 : 5.13 + jaw, 7, 4.5],
      [6, large ? 10.61 : 7.43 + jaw, 8.11, 3.63],
      [8, 9.2 + jaw, 10.1, 1.8],
      [12, 11.4 * w, 11.4, 0.9],
      [17, 11.65 * w, 11.6, 0.6],
      [21, 11.5 * w, 11.7, 0.2],
      [25, 10.5, 10],
      [28, 7, 6],
      [29, 3, 3],
    ],
    g.civilian ? 20 : 36
  )
  g.rim = 0.05
  for (const s of sides) {
    g.gem(skin, [s * 11.4 * w, 11.7, 0], 1.9, 3.7, 2.3)
    g.gem(shade, [s * 12.35 * w, 11.9, 0.5], 1.1, 2.5, 1.25)
    if (!large) {
      const loop: V[] = []
      for (let a = 0; a <= 12; a++) {
        loop.push([s * (12.2 + Math.sin((tau * a) / 12) * 1.5), 6.3 + Math.cos((tau * a) / 12) * 3.2, 1])
      }
      if (f) g.at(f.earrings[s < 0 ? 0 : 1], head)
      g.line(id === 9 ? 0xffbe57 : pearl, loop, id === 9 ? 0.35 : 0.24, [0, 0, 1], 1, 4)
      g.gem(glow, [s * 12.6, 9.5, 0.9], 0.62)
      g.at(head)
    }
    const bridge = large ? 15.08 : 14.08
    if (g.civilian) {
      const tip: V = [0, 10.16, bridge]
      const base: V = [s * (large ? 1.65 : 0.69), 9.79, 12.64]
      g.panel(s > 0 ? shade : skin, [0, 15.46, 12.24], tip, base)
      g.panel(shade, [0, 9.54, 12.74], base, tip)
    } else {
      // The tip curves back towards the philtrum. The sides meet the cheek
      // below the surface, avoiding an outline along the full bridge.
      const ridge = (u: number, v: number): V => {
        const x = (large ? 1.68 : 0.81) * (0.74 + 0.26 * v) * u
        const z = 12.19 + (bridge - 12.19) * v ** 1.25
        return [s * x, 15.36 - 5.15 * v + 0.23 * u * u * v, 11.86 + (z - 11.86) * (1 - u ** 1.56)]
      }
      const bulb = (u: number, v: number): V => {
        const [x, y, z] = ridge(u, 1)
        const h = v * v * (3 - 2 * v)
        return [
          x * (1 + 0.092 * Math.sin(v * Math.PI)),
          y - v * (0.68 - 0.24 * u),
          z * (1 - h) + (11.94 - 0.45 * u) * h,
        ]
      }
      g.rim = 0.018
      g.patch(
        s > 0 ? [0xf4a47f, 0xc87754, 0xf4a58c, 0, 0, 0, 0x964536, 0xb3624b, 0xebb293, 0xde8b6a][id] : skin,
        5,
        7,
        ridge
      )
      g.patch(skin, 5, 2, (u, v) => bulb(u, v * 0.51))
      g.patch(shade, 5, 3, (u, v) => bulb(u, 0.51 + v * 0.49))
      if (large)
        g.line(
          0x653131,
          [
            [s * 0.57, 9.86, 13.47],
            [s * 1.01, 9.98, 13.28],
            [s * 1.32, 10.03, 12.69],
          ],
          [0.02, 0.123, 0.01]
        )
      g.rim = 0.05
    }
    if (!g.civilian) {
      const high = large ? 0xe9a471 : 0xffdfb8
      g.line(
        high,
        [
          [0, 10.36, bridge + 0.04],
          [-0.18, 10.7, bridge - 0.09],
        ],
        [0.17, 0.09]
      )
      if (!large) {
        const blush = id === 2 ? 0xf8817d : 0xe58974
        g.line(
          blush,
          [
            [s * 6, 12.36, 10.89],
            [s * 7.61, 12.42, 9.51],
            [s * 9.51, 12.97, 7.44],
          ],
          [0.04, 0.26, 0.02]
        )
        g.line(
          high,
          [
            [s * 6.53, 12.68, 10.57],
            [s * 7.8, 12.86, 9.65],
          ],
          [0.12, 0.03]
        )
        for (let i = 0; i < 3; i++)
          g.line(
            blush,
            [
              [s * (7 + i * 0.43), 11.31, 10.32 - i * 0.39],
              [s * (7.41 + i * 0.43), 11.86, 9.99 - i * 0.39],
            ],
            [0.04, 0.1]
          )
      }
      if (id === 0 && s < 0) g.gem(0x482038, [-6.3, 11.1, 10.48], 0.158)
      if (id === 1) {
        g.line(
          shade,
          [
            [s * 6.8, 8.2, 10.13],
            [s * 8.01, 6.42, 8.96],
            [s * 9, 5.86, 7.81],
          ],
          [0.03, 0.22, 0.02]
        )
        g.line(
          0x643032,
          [
            [s * 1.1, 4.7, 11.81],
            [s * 1.84, 4.6, 11.64],
            [s * 2.8, 4.1, 11.22],
          ],
          [0.4, 0.34, 0.02]
        )
      }
    }
    if (large) {
      g.line(
        shade,
        [
          [s * 7, 10, 10.2],
          [s * 9.7, 11.1, 8.3],
          [s * 11.5, 11.9, 5.8],
        ],
        [0.03, 0.28, 0.06]
      )
      g.line(
        shade,
        [
          [s * 1.1, 16.3, 12.35],
          [s * 1.9, 18, 12.2],
          [s, 19.8, 12.1],
        ],
        [0.12, 0.18, 0.01]
      )
    }
    if (id === 1 && !g.civilian) {
      const jawline = [
        [1.39, 4.8, 2.4, 8.35],
        [2.4, 6.62, 4.09, 6.93],
        [4, 8.68, 7, 4.5],
        [6, 10.61, 8.11, 3.63],
        [8, 11.65, 10.1, 1.8],
        [12, 11.97, 11.4, 0.9],
      ]
      for (let j = 0; j < 110; j++) {
        const x = (0.47 + Math.sin(j * 137.314 + s) * 0.43) * 11.5
        const y = 1.97 + 1.39 * (1 + Math.cos(j * 2.351)) + 0.043 * x * x
        let band = 1
        while (y > jawline[band][0]) band++
        const top = jawline[band],
          low = jawline[band - 1]
        const t = (y - low[0]) / (top[0] - low[0])
        const rx = low[1] * (1 - t) + top[1] * t,
          rz = low[2] * (1 - t) + top[2] * t
        if (x > rx) continue
        const z = low[3] * (1 - t) + top[3] * t + rz * Math.sqrt(1 - (x / rx) ** 2) + 0.087
        g.line(
          j % 3 ? 0x60303a : 0x9e5948,
          [
            [s * x, y, z],
            [s * (x + 0.13), y + 0.32, z + 0.061],
          ],
          [0.071, 0.009],
          [0, 0, 1],
          1,
          3
        )
      }
    }
  }
  if (id === 1) {
    const dark = 0x6a3031,
      pale = 0xf49b74
    g.line(
      dark,
      [
        [9.87, 19.1, 7.36],
        [8.93, 17.42, 8.52],
        [7.54, 16.04, 9.98],
      ],
      [0.06, 0.27, 0.12]
    )
    g.line(
      dark,
      [
        [7.1, 13.16, 10.43],
        [5.87, 11.4, 11.22],
        [5.11, 8.22, 11.21],
        [3.77, 7.24, 11.39],
      ],
      [0.13, 0.34, 0.21, 0.01]
    )
    g.line(
      pale,
      [
        [7.33, 13.05, 10.43],
        [6.06, 11.34, 11.34],
        [5.31, 8.36, 11.34],
      ],
      [0.02, 0.16, 0.03]
    )
    for (let i = 0; i < 2; i++)
      g.line(
        dark,
        [
          [4.8 - i * 0.3, 11.4 - i * 1.36, 11.56],
          [6.45 - i * 0.29, 10.78 - i * 1.29, 10.87],
        ],
        [0.035, 0.13]
      )
    for (const s of sides) {
      g.line(
        dark,
        [
          [s * 3.18, 13.07, 12.12],
          [s * 5.64, 12.82, 11.13],
          [s * 8.01, 13.18, 9.53],
        ],
        [0.02, 0.114, 0.05]
      )
      g.line(
        shade,
        [
          [s * 5.03, 12.24, 11.52],
          [s * 6.37, 12.09, 10.88],
          [s * 8.41, 12.78, 9.07],
        ],
        [0.03, 0.14, 0.02]
      )
    }
  }
  if (id === 2) {
    const pigment = 0x43304e
    g.line(
      pigment,
      [
        [4.7, 5.6, 10.8],
        [7, 8.6, 9.8],
        [8.8, 10, 8.6],
        [8, 10.8, 9.3],
        [6, 10.2, 10.9],
        [8.8, 12.2, 8.6],
        [10, 12.5, 7.1],
      ],
      [0.04, 0.4, 0.23, 0.48, 0.01, 0.37, 0.09]
    )
    g.line(
      pigment,
      [
        [9.5, 11.6, 8.4],
        [9.6, 9.9, 7.6],
        [7.6, 7.1, 8.8],
      ],
      [0.32, 0.48, 0.02]
    )
  }
  if (f) {
    // Deformation includes the stubble and jawline, but stops below the
    // nose. Keep earrings, brows and the glasses independent.
    g.bindSeam(head, f.jaw, (y, x, z) => (z > 2 ? Math.min(1, (9.1 - y) / 4.2) * (1 - 0.0032 * x * x) : 0))
    lips(g, id, f)
    if (id === 7) whiskers(g, f, head)
    if (id === 6 || id === 8) shades(g, id)
  } else {
    g.gem(large ? shade : 0xb51d33, [0, 6.83, 11.98], 2.42, 0.62, 0.56)
    g.line(
      ink,
      [
        [-3.4, 6.96, 11.8],
        [0, 7, 12.58],
        [3.4, 6.96, 11.8],
      ],
      [0.05, 0.23, 0.05]
    )
    if (id === 7)
      g.loft(
        steel,
        [
          [1.1, 4.3, 6, 4.9],
          [3.5, 8.5, 9.6, 3.2],
          [7, 11.3, 9.9, 1.6],
        ],
        10,
        0.66
      )
    if (id === 6 || id === 8) {
      const t = id === 6 ? 0 : 7,
        z = id === 6 ? 0 : 4
      for (const s of sides) {
        g.panel(
          id === 6 ? 0x353895 : 0x7d1e40,
          [0, 18 + t, 15.8 + z],
          [11 * s, 18 + t, 12.3 + z],
          [9 * s, 12.9 + t, 13 + z],
          [0, 13.21 + t, 15.8 + z]
        )
        g.line(
          glow,
          [
            [0, 18 + t, 15.8 + z],
            [11 * s, 18 + t, 12.3 + z],
          ],
          0.33
        )
      }
    }
  }
  const visor = id === 6 && !!f
  for (const s of sides) {
    g.at(lids)
    // All the line work is fitted to the curvature of the cheeks. Blink by
    // scaling only the eye joint about the lash line, keeping the brows still.
    const point = (x: number, y: number, bias = 0): V => [
      s * x * w,
      y * (large ? 0.71 : id === 9 ? 1.03 : id === 2 ? 0.99 : 1.13) + (id === 2 ? (x - 5) * 0.11 : 0),
      (visor ? glassZ(x) : 0.64 + Math.sqrt(136 - x * x)) + bias,
    ]
    for (const [a, u, v, b, j, k] of [
      [1.94, -0.6, -0.68, 2.77, 0.35, -0.84],
      [2.77, 0.35, -0.84, 3.8, 1.08, -1.13],
      [3.8, 1.08, -1.13, 5.76, 1.48, -1.23],
      [5.76, 1.48, -1.23, 7.34, 1.61, -0.94],
      [7.34, 1.61, -0.94, 8.36, 1.6, -0.04],
      [8.36, 1.6, -0.04, 9.21, 1.55, 1.46],
    ]) {
      g.panel(visor ? 0x9ca6e8 : pearl, point(a, v, 0.24), point(b, k, 0.24), point(b, j, 0.24), point(a, u, 0.24))
    }
    g.at(pupils)
    if (f) iris(g, id, s, point)
    else {
      const [x, , z] = point(5.12, 0, 0.24)
      const h = large ? 0.94 : id === 2 ? 1.21 : 1.34
      g.gem(ink, [x, 0.17, z + 0.03], h * 1.17, h * 1.14, 0.65)
      g.gem(id === 0 ? 0x027b91 : id === 2 ? 0x943858 : 0x684343, [x, 0.06, z + 0.23], h, h, 0.51)
      g.gem(ink, [x, 0.29, z + 0.53], 0.61, h * 0.84, 0.3)
      g.gem(id === 0 ? 0x66e4eb : 0xff956b, [x + 0.03, -0.66 * h, z + 0.67], 0.48, 0.16, 0.21)
      g.gem(pearl, [x - 0.38, 0.52, z + 0.88], large ? 0.24 : 0.36)
      if (!large && !g.civilian) g.gem(pearl, [x + 0.54, -0.33, z + 0.87], 0.14)
    }
    g.at(lids)
    g.line(
      ink,
      [
        point(1.6, -0.77, 0.23),
        point(3.7, 1.12, 0.39),
        point(6.6, 1.57, 0.46),
        point(8.6, 1.52, 0.27),
        point(10.47, 2.42),
      ],
      [0.07, 0.29, 0.47, 0.52, 0.02]
    )
    if (!large && !g.civilian && !visor) {
      g.lock(
        id === 2 ? 0x783044 : 0x94454c,
        [point(1.6, 0.01, 0.28), point(4.43, 1.98, 0.31), point(8.67, 2.17, 0.41), point(10.43, 2.86, 0.22)],
        [0.05, 0.34, 0.51, 0.04]
      )
      g.line(ink, [point(7.21, 1.41, 0.63), point(9.55, 1.47, 0.73), point(10.27, 1.69, 0.67)], [0.31, 0.26, 0.02])
      g.line(ink, [point(7.36, 1.51, 0.64), point(9.18, 2.12, 0.57), point(9.78, 2.94, 0.27)], [0.21, 0.17, 0.03])
      g.line(ink, [point(7.34, -0.88, 0.27), point(8.36, -0.71, 0.42)], [0.19, 0.01])
      g.line(shade, [point(2.42, -0.8, 0.26), point(4.1, -1.19, 0.33)], [0.04, 0.14])
    }
    g.line(ink, [point(4.5, -1.16, 0.13), point(7.2, -0.84, 0.24), point(9.6, 1.65, 0.54)], [0.02, 0.12, 0.36])
    if (f) {
      g.at(f.lashes)
      const eyelid = (x: number, y: number): V => {
        const p = point(x, 0, 0.47)
        p[1] = y
        return p
      }
      g.lock(
        ink,
        [eyelid(1.7, 0.26), eyelid(4.7, -0.21), eyelid(7.46, 0.01), eyelid(9.4, 0.91), eyelid(10.24, 1.38)],
        [0.05, 0.27, 0.39, 0.31, 0.01]
      )
      g.at(f.brows[s < 0 ? 0 : 1], head)
    } else g.at(head)
    const brow = (x: number, y: number, bias = 0): V => {
      const p = point(x, y, bias)
      p[1] += 14.4
      p[2] += f ? 0.37 : 0
      return p
    }
    g.line(
      ink,
      [
        brow(0.6, large ? 1.0 : id === 2 ? 2.16 : 1.83, 0.26),
        brow(4, 3.1, 0.21),
        brow(7.7, 4.4, 0.15),
        brow(10.1, 4.2),
      ],
      [0.07, large ? 0.88 : 0.41, large ? 0.63 : 0.35, 0.04]
    )
  }
}

function helmet(g: Pattern, id: number) {
  const [, , , , coat, stripe, glow, large] = cast[id]
  g.loft(
    black,
    [
      [2, 5, 5, 6],
      [6.9, 11.5, 11, 1.5],
      [13, 13.2, 13.1],
      [21, 13.5, 13.5],
      [26, 11.9, 12],
      [29.5, 7.8, 7],
    ],
    12,
    0.73
  )
  g.loft(
    coat,
    [
      [19, 14, 14.3],
      [23, 14, 14.6],
      [29, 11, 10],
      [31, 5.2, 7],
    ],
    12,
    0.68
  )
  for (const s of sides) {
    const side = s * 12
    if (id === 4) {
      g.line(
        silver,
        [
          [s * 2, 2.5, 11],
          [s * 8.5, 7.7, 14.1],
          [side, 8.6, 8.7],
        ],
        [2, 3.4, 1.6]
      )
      g.line(
        coat,
        [
          [s * 10, 4, 7.4],
          [s * 14, 11, 4.6],
          [s * 13, 14, -3.1],
          [s * 9, 20, -19],
        ],
        [1.73, 3.8, 2.7, 0.24]
      )
    }
    if (id === 5) {
      g.line(
        coat,
        [
          [s * 6.4, 5, 14.8],
          [s * 12.5, 8.3, 10.1],
          [s * 13.4, 12, 4.3],
        ],
        3.21
      )
      g.line(
        pearl,
        [
          [s * 7.9, 6, 17.4],
          [s * 9.1, 10, 18.2],
          [s * 8, 15, 16.7],
        ],
        [1.68, 0.97, 0.04]
      )
      g.line(
        ink,
        [
          [0, 20, 15],
          [s * 8.2, 21, 14.2],
          [s * 18, 19, 8.4],
        ],
        [3.4, 2.87, 0.1]
      )
    }
    g.line(
      glow,
      [
        [0, 15, 14.3],
        [side * 0.7, 16, 13.3],
        [side, 17, 9.5],
        [s * 14, 18, 4.5],
      ],
      [0.56, 1.43, 0.96, 0.17]
    )
    g.line(
      pearl,
      [
        [0, 15.2, 14.96],
        [side * 0.7, 16.2, 14.67],
        [side, 17, 10.45],
      ],
      [0.36, 0.37, 0.04]
    )
    g.line(
      steel,
      [
        [s * 2.2, 2, 11],
        [s * 6.8, 8.1, 12.2],
        [side, 11.8, 8.2],
      ],
      [1.4, 2.4, 1.1]
    )
    g.gem(ink, [side, 12, 2], 3.2, 6.5, 6)
    g.gem(coat, [side * 1.18, 12, 2], 1.4, 5.3, 5.3)
    g.gem(stripe, [side * 1.25, 12, 2], 0.9, 2.5, 2.5)
    if (id !== 3) {
      g.line(
        stripe,
        [
          [s * 9, 20, -8],
          [s * 15, 28, -10],
          [s * (large ? 26 : 17), 35, -13],
        ],
        [3.4, 2.4, 0.04]
      )
    }
    g.line(
      ink,
      [
        [s * 4.7, 20.25, 14.4],
        [s * 4.7, 27, 11.9],
        [s * 4.2, 31.3, 6.7],
        [s * 4, 31.3, -7],
      ],
      0.83
    )
  }
  if (id === 3) {
    // Swept signal crest and trailing red scarf distinguish the sprinter.
    for (let i = 0; i < 5; i++) {
      g.line(
        i % 2 ? coat : stripe,
        [
          [0, 28, 8 - 3.3 * i],
          [0, 32, 3 - 3.3 * i],
          [0, 38 - i * 1.46, -3 - i * 3.8],
        ],
        [2, 2.6, 0.09],
        [1, 0, 0],
        0.75
      )
    }
  } else if (id === 4) {
    g.gem(ink, [0, 16, 14.6], 4.2, 4.2, 1.62)
    g.gem(glow, [0, 16, 15.9], 2.62, 2.62, 0.72)
    g.gem(pearl, [0, 16, 16.6], 1.12)
  } else {
    g.loft(
      ink,
      [
        [2, 5, 3.81, 11.6],
        [8, 7.3, 4.23, 12.4],
        [12, 3.7, 2.3, 12.3],
      ],
      8
    )
    for (let j = -2; j <= 2; j++) {
      g.line(
        glow,
        [
          [j * 1.9, 3.1, 15.2],
          [j * 2.11, 7.3, 16.68],
        ],
        0.47
      )
    }
  }
  for (let j = -2; j <= 2; j++) {
    g.line(
      silver,
      [
        [j * 1.4, 5.2, 13.1],
        [j * 1.64, 10.8, 13.76],
      ],
      0.28
    )
  }
}

export function sculptHead(g: Pattern, id: number, head: Bone, hair: Bone, eyes: Bone, pupils: Bone, f?: Features) {
  g.at(head)
  if (isGuard(id)) {
    helmet(g, id)
    if (id === 3) {
      g.at(hair)
      g.lock(
        cast[id][5],
        [
          [0, -11, -7],
          [0, -14, -18],
          [0, -20.5, -31],
          [0, -19.2, -47],
          [0, -26.9, -53.1],
        ],
        [3, 4.5, 3.65, 2.7, 1.34],
        [0, 1, 0],
        0.34
      )
    }
    return
  }
  face(g, id, head, eyes, pupils, f)
  g.rim = 1
  g.at(head)
  if (g.civilian) return
  if (id === 0 || id === 2) return mane(g, id, hair)
  if (id === 1) return crewCut(g)
  if (id === 9) return seawater(g, head, hair, f!)
  studioCut(g, id, hair)
}
