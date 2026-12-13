import { crewCut, mane } from './actors-hair'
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
]
export const isGuard = (id: number) => id >= 3 && id <= 5

function face(g: Pattern, id: number, head: Bone, lids: Bone, pupils: Bone) {
  const [skin, shade, , , , , glow, large] = cast[id]
  const w = large ? 1.05 : 1
  g.rim = 0.05
  const jaw = large ? 2.45 : id === 2 ? 0.24 : 0
  g.loft(
    skin,
    [
      [1.9, 1.25 + jaw, 2.08, 8.53],
      [2.4, 2.68 + jaw, 4.09, 6.93],
      [4, 5.13 + jaw, 7, 4.5],
      [6, 7.43 + jaw, 8.11, 3.63],
      [8, 9.2 + jaw, 10.1, 1.8],
      [12, 11.4 * w, 11.4, 0.9],
      [17, 11.65 * w, 11.6, 0.6],
      [21, 11.5 * w, 11.7, 0.2],
      [25, 10.5, 10],
      [28, 7, 6],
      [29, 3, 3],
    ],
    24
  )
  for (const s of sides) {
    g.gem(skin, [s * 11.4 * w, 11.7, 0], 1.9, 3.7, 2.3)
    g.gem(shade, [s * 12.35 * w, 11.9, 0.5], 1.1, 2.5, 1.25)
    if (!large) {
      const loop: V[] = []
      for (let a = 0; a <= 12; a++) {
        loop.push([s * (12.2 + Math.sin((tau * a) / 12) * 1.5), 6.3 + Math.cos((tau * a) / 12) * 3.2, 1])
      }
      g.line(pearl, loop, 0.24, [0, 0, 1], 1, 4)
      g.gem(glow, [s * 12.6, 9.5, 0.9], 0.62)
    }
    const bridge = large ? 15.51 : 14.42
    const a: V = [0, 10.16, bridge]
    const b: V = [s * (large ? 1.65 : 0.69), 9.79, 12.64]
    const c: V = [s * (large ? 1.28 : 0.61), 10.33, bridge - 0.84]
    const e: V = [0, 12.5, large ? 14.1 : 13.33]
    g.panel(s > 0 ? shade : skin, [0, 15.46, 12.24], e, b)
    g.panel(s > 0 ? shade : skin, e, c, b)
    g.panel(s > 0 ? shade : skin, e, a, c)
    g.panel(shade, [0, 9.54, 12.74], b, c, a)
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
            [s * 7.61, 12.42, 9.67],
            [s * 9.51, 12.97, 7.58],
          ],
          [0.08, 0.44, 0.03]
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
      for (let j = 0; j < 96; j++) {
        const x = (1 + ((j * 23) % 89)) * 0.103,
          y = 2.3 + ((j * 37) % 13) * 0.225 + 0.045 * x * x
        const z = 11.14 + Math.min(1.1, (y - 2) * 0.31) - x * x * 0.052
        g.line(
          0x573035,
          [
            [s * x, y, z],
            [s * (x + 0.18), y + 0.46, z + 0.1],
          ],
          [0.1, 0.01],
          [0, 0, 1],
          1,
          3
        )
      }
    }
  }
  if (id === 2 || id === 1) {
    const pigment = id === 2 ? 0x43304e : shade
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
  const lip = large ? shade : id === 6 ? 0x8c3c4e : id === 2 ? 0xd23559 : 0xb51d33
  g.panel(lip, [-3.35, 7, 11.6], [-1, 7.65, 12.35], [0, 7.42, 12.4], [1, 7.65, 12.35], [3.35, 7, 11.6])
  g.gem(lip, [0, 6.53, 11.98], 2.46, large ? 0.47 : 0.79, 0.56)
  g.line(
    ink,
    [
      [-3.5, large ? 6.41 : 6.95, 11.8],
      [-1, 7, 12.52],
      [1, 7, 12.53],
      [id === 2 ? 4.12 : 3.5, id === 2 ? 7.77 : large ? 6.34 : 6.97, 11.8],
    ],
    [0.04, 0.19, 0.17, 0.05]
  )
  if (!large) g.gem(pearl, [-0.48, 6.55, 12.57], 0.76, 0.12, 0.09)
  if (id === 7) {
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
    for (const s of sides) {
      g.line(
        silver,
        [
          [s * 4, 2, 12],
          [s * 8.7, 5.2, 10.3],
          [s * 11.7, 8, 5.4],
          [s * 12.2, 13, 1],
        ],
        1.6
      )
      g.gem(glow, [s * 11.6, 8, 6.7], 0.7)
    }
    for (let i = -4; i <= 4; i++) {
      const x = i * 1.9
      g.line(
        i % 2 ? cast[id][2] : cast[id][3],
        [
          [x, 6, 12.2 - x * x * 0.062],
          [x, 2.6, 13.2 - x * x * 0.069],
          [x * 0.76, -3.1 + Math.abs(i * 0.61), 11],
        ],
        [1.65, 2.05, 0.08]
      )
    }
    for (const s of sides) {
      g.line(
        cast[id][2],
        [
          [0, 8, 12.9],
          [s * 3, 7.7, 12.7],
          [s * 6.8, 5.2, 10.9],
        ],
        [0.84, 1.45, 0.04]
      )
    }
  }
  if (id === 6 || id === 8) {
    const z = id === 6 ? 0 : -7
    const offset = id === 6 ? 2 : 5.7
    for (const s of sides) {
      g.panel(
        id === 6 ? 0x353895 : 0x7d1e40,
        [0.2 * s, 18 - z, 13.8 + offset],
        [10 * s, 18 - z, 10.7 + offset],
        [12 * s, 17 - z, 5 + offset],
        [11 * s, 13 - z, 8.4 + offset],
        [3 * s, 12.4 - z, 13.5 + offset],
        [0.1 * s, 13.8 - z, 13.8 + offset]
      )
      g.line(
        glow,
        [
          [0, 18 - z, 14 + offset],
          [10 * s, 18 - z, 11 + offset],
          [13 * s, 17 - z, 5 + offset],
        ],
        0.27
      )
      g.line(
        silver,
        [
          [5 * s, 17.8 - z, 12.9 + offset],
          [7 * s, 14 - z, 12.3 + offset],
        ],
        [0.7, 0.04]
      )
      g.line(
        silver,
        [
          [7 * s, 17.8 - z, 12.2 + offset],
          [8 * s, 15.2 - z, 11.4 + offset],
        ],
        [0.23, 0.04]
      )
    }
  }
  for (const s of sides) {
    g.at(lids)
    // All the line work is fitted to the curvature of the cheeks. Blink by
    // scaling only the eye joint about the lash line, keeping the brows still.
    const point = (x: number, y: number, bias = 0): V => [
      s * x * w,
      y * (large ? 0.71 : id === 2 ? 0.99 : 1.13) + (id === 2 ? (x - 5) * 0.11 : 0),
      0.64 + Math.sqrt(136 - x * x) + bias,
    ]
    for (const [a, u, v, b, j, k] of [
      [1.94, -0.6, -0.68, 2.77, 0.35, -0.84],
      [2.77, 0.35, -0.84, 3.8, 1.08, -1.13],
      [3.8, 1.08, -1.13, 5.76, 1.48, -1.23],
      [5.76, 1.48, -1.23, 7.34, 1.61, -0.94],
      [7.34, 1.61, -0.94, 8.36, 1.6, -0.04],
      [8.36, 1.6, -0.04, 9.21, 1.55, 1.46],
    ]) {
      g.panel(pearl, point(a, v, 0.24), point(b, k, 0.24), point(b, j, 0.24), point(a, u, 0.24))
    }
    g.at(pupils)
    const [x, , z] = point(5.12, 0, 0.24)
    const h = large ? 0.94 : id === 2 ? 1.21 : 1.34
    g.gem(ink, [x, 0.17, z + 0.03], h * 1.17, h * 1.14, 0.65)
    g.gem(id === 0 ? 0x027b91 : id === 2 ? 0x943858 : 0x684343, [x, 0.06, z + 0.23], h, h, 0.51)
    g.gem(ink, [x, 0.29, z + 0.53], 0.61, h * 0.84, 0.3)
    g.gem(id === 0 ? 0x66e4eb : 0xff956b, [x + 0.03, -0.66 * h, z + 0.67], 0.48, 0.16, 0.21)
    g.gem(pearl, [x - 0.38, 0.52, z + 0.88], large ? 0.24 : 0.36)
    if (!large && !g.civilian) g.gem(pearl, [x + 0.54, -0.33, z + 0.87], 0.14)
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
    if (!large && !g.civilian) {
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
    g.at(head)
    const brow = (x: number, y: number, bias = 0): V => {
      const p = point(x, y, bias)
      p[1] += 14.4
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

export function sculptHead(g: Pattern, id: number, head: Bone, hair: Bone, eyes: Bone, pupils: Bone) {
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
  face(g, id, head, eyes, pupils)
  g.rim = 1
  g.at(head)
  const [, , base, light, , , , big] = cast[id]
  if (g.civilian) return
  if (id === 0 || id === 2) return mane(g, id, hair)
  if (id === 1) return crewCut(g)
  const width = big ? 1.05 : 1
  g.loft(
    base,
    [
      [5.1, 9 * width, 5.8, -6.6],
      [11, 12.4 * width, 8.4, -5.7],
      [18.5, 12.8 * width, 10.8, -3.4],
      [23, 12.8 * width, 13.3, -0.8],
      [27.2, 11, 11.9],
      [30, 7.1, 7.2],
      [30.74, 3, 3],
    ],
    16
  )

  const long = id === 8,
    swept = id === 6
  // Crown, asymmetrical fringe and flyaway highlights.
  for (let i = 0; i < 13; i++) {
    const a = (i * tau) / 13,
      x = Math.sin(a),
      z = Math.cos(a)
    const high = 29 + Math.cos(i * 9) * 1.12
    const path: V[] = [
      [1.9, 29.5, 1],
      [x * 7, high, z * 7],
      [x * 12, 25.8, z * 11.9],
      [x * 14.7, 19.7 + Math.sin(i), z * 14.3],
      [x * 13.6, 17.3 + Math.sin(i) * 1.4, z * 13.4],
    ]
    if (swept || id === 7) {
      path[3][1] += z * 4
      path[4] = [x * 11.6, 18.5 + z * 3.4, z * 11.1]
    }
    g.lock(base, path, [3, 4.5, 4.8, 3.3, 0.08], [x, 0.12, z], 0.64)
    g.lock(
      light,
      [
        [x * 7.3, high + 2.13, z * 7.3],
        [x * 12.86, 27.1, z * 12.85],
        [x * 15.18, 24, z * 15.18],
      ],
      [0.05, 0.93 + 0.35 * Math.sin(i), 0.04],
      [x, 0, z],
      0.41
    )
  }
  if (!swept) {
    for (let j = -4; j <= 4; j++) {
      const x = j * 2.87
      const end = 18 + Math.sin(2.4 * j) * 1.51 + (id === 7 ? 2.5 : 0)
      const z = 15.5 - x * x * 0.046
      const drift = Math.sin(j * 2.3) * 1.37
      const p: V[] = [
        [x * 0.53 + 2.1, 29.7, 4.92],
        [x - 1.33, 27.1, z - 2.7],
        [x - 0.7, 23.3, z - 0.1],
        [x + 0.47 + drift, end + 2.74, z - 0.64],
        [x - 0.17 + drift, end, z - 1.33],
      ]
      g.lock(base, p, [1.84, 3.3, 2.71, 0.92, 0.02], [0, 0, 1], 0.57)
      g.lock(
        light,
        [
          [x - 1.64, 27.1, z - 0.93],
          [x - 0.55, 24.0, z + 1.33],
          [x + 1.4 + drift, end + 3.61, z + 0.11],
        ],
        [0.02, 0.41 + 0.18 * Math.sin(j * 3.57), 0.02]
      )
      if (j % 2) {
        g.lock(
          base,
          [
            [x * 0.63 + 1.31, 31.7, 4.94],
            [x - 2.71, 29.6, z - 0.84],
            [x - 2.6, 24.1, z + 1.86],
            [x + drift, end + 1.3, z + 0.2],
          ],
          [0.35, 0.73, 0.41, 0.02]
        )
      }
    }
  } else {
    g.line(
      base,
      [
        [-7, 26, 6],
        [-5, 24, 12.2],
        [1, 20.2, 13],
        [1.6, 15.4, 12.26],
      ],
      [2, 2.5, 1.22, 0.1]
    )
    g.gem(black, [0, 26, -13], 7, 6, 7)
  }
  for (const s of sides) {
    if (!swept) {
      g.lock(
        base,
        [
          [s * 7, 25.4, 10.3],
          [s * 11, 21, 9.3],
          [s * 12.6, 15.3, 7.8],
          [s * 10, 8.1, 9],
        ],
        [3.7, 3.4, 2.16, 0.06],
        [s, 0, 1],
        0.75
      )
      g.line(
        light,
        [
          [s * 10, 25, 12],
          [s * 12.3, 21, 11.2],
          [s * 12.6, 16, 9.2],
        ],
        [0.09, 0.67, 0.05]
      )
    }
    if (id === 7) {
      for (let i = 0; i < 4; i++) {
        const k = i * 0.25
        g.lock(
          base,
          [
            [s * 4, 28.7, 3 - k * 8],
            [s * 12, 28.8 - k, 5 - k * 13],
            [s * 16.4, 23 - k, 6 - k * 14],
            [s * 16, 18 + k * 8, 6 - k * 14],
            [s * 17.7, 14 + k * 10, 4 - k * 15],
          ],
          [1.72, 2.2, 1.39, 0.65, 0.07],
          [s, 0, 0.23],
          0.63
        )
      }
    }
  }

  g.at(hair)
  if (swept) {
    for (let j = -3; j <= 3; j++) {
      g.line(
        j % 3 ? base : light,
        [
          [0, 0, 0],
          [j * 1.7, 3, -8],
          [j * 2.5, -6, -16],
          [j * 3.2, -29, -21],
          [j * 3 + 6, -44, -23],
          [j * 2 - 4, -54 + Math.sin(j) * 5, -27],
        ],
        [4, 4.2, 4.7, 4.3, 3.9, 0.04]
      )
    }
  } else {
    for (let i = -6; i <= 6; i++) {
      const angle = i * 0.28,
        x = Math.sin(angle),
        z = -Math.cos(angle)
      const shift = Math.cos(i * 2.17 + id) * 2.92
      const tail = (long ? -46 : -21) + Math.sin(i * 5.3) * 4.8
      const p: V[] = [
        [x * 10, 5, z * 10 + 3],
        [x * 13, 2, z * 13 + 3],
        [x * 14.8 + shift * 0.3, -5, z * 14.5 + 2.7],
        [x * 12 + shift, tail * 0.67, z * 13.4 + 0.2],
        [x * 14 + shift * 0.8, tail, z * 16.5 - (long ? 9 : 1)],
      ]
      g.lock(base, p, [3.6, 4.65, 4.5, 3.3, 0.07], [x, 0, z], 0.84)
      g.lock(
        i % 3 ? light : ink,
        [
          [x * 14.7, 5, z * 14.7 + 3],
          [x * 18.1 + shift * 0.23, -4, z * 18.1 + 2.6],
          [x * 14.3 + shift, tail * 0.7, z * 15.3 + 0.2],
        ],
        [0.03, 0.65, 0.03],
        [x, 0, z]
      )
      g.lock(
        base,
        [
          [x * 11, 3, z * 11 + 3],
          [x * 15.6, -1, z * 15.2 + 2.4],
          [x * 15.3 + shift, -7, z * 16.9 + 1.6],
          [x * 18.4 + shift * 1.32, tail * 0.63, z * 18 - 2],
        ],
        [2, 2.61, 1.73, 0.03],
        [x, 0, z],
        0.59
      )
    }
  }
}
