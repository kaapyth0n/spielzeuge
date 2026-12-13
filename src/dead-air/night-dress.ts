import { tailoredLapels, cuff } from './night-stitch'
import { detailHair } from './night-hair'
import type { SkinnedMesh } from 'three'
import { cast, sculptHead } from './actors-head'
import { Pattern, ink, pearl, sides, silver, steel, tau, type V } from './actors-mesh'
import type { Body, Limb } from './actors-motion'

const gold = 0xf2bc69,
  amber = 0x9b5638
// civilian evening wear, cut to the original street rig
const fabrics: Record<number, number[]> = {
  0: [0xa7132a, 0xe83939, 0x151126, 0x51e9e9, 0x075976],
  1: [0x474436, 0x96714a, 0x211c28, 0xffcb70, 0xb98951],
  2: [0xff9a28, 0xffdf7a, 0x39132c, 0xff3882, 0xc41c43],
  6: [0x3144a2, 0x71a1fc, 0xd1cede, 0x6eedff, 0xd9b877],
  7: [0x203050, 0x466592, 0x291e34, 0xff7831, 0x985032],
  8: [0x631436, 0xb02248, 0x150f24, 0xff3561, 0xac0f36],
}

function portrait(g: Pattern, id: number, b: Body) {
  const [, shadow, hair, gloss, , , , man] = cast[id]
  const jewel = fabrics[id][3]
  const f = b.face!
  g.at(b.head)
  detailHair(g, id)
  for (const s of sides) {
    if (!man) {
      // Soft stray hairs crossing the polished mass of the fringe.
      for (let j = 0; j < 5; j++) {
        const end = (id === 8 ? -6 : id === 2 ? 3 : 1) + j * 1.14
        const base = 11.2 + j * 0.64
        const line: V[] = [
          [s * 9, 28, 8],
          [s * base, 21, 9.7],
          [s * (base - 0.55), 15.7, 8.35],
          [s * (base - 0.85), 9.2, 7.15],
          [s * (base + 1.06), end + 2, 5.63],
          [s * (base + 2.6), end, 4.35],
        ]
        g.lock(j % 2 ? hair : gloss, line, [0.17, 0.41, 0.26, 0.23, 0.11, 0.015], [0, 0, 1], 0.6)
      }
      const j = id === 6 ? 1 : 0
      if (id === 8 || id === 0 || id === 2) {
        g.lock(
          hair,
          [
            [s * 6, 28, 12],
            [s * 9.5, 23, 14],
            [s * 8.15, 19.5, 13.2],
            [s * 7.54, 16.9, 11.86],
          ],
          [0.17, 0.34, 0.23, 0.012]
        )
      }
      g.at(f.earrings[s < 0 ? 0 : 1], b.head)
      g.rim = 1.6
      const x = s * 12.39
      g.line(
        gold,
        [
          [x, 9.25, 1.52],
          [x, 5.41, 1.91],
          [x, 2.4, 1.61],
          [x, 1.1, 1.69],
        ],
        [0.31, 0.1, 0.2, 0.11]
      )
      g.gem(gold, [x, 0.79, 1.66], 0.79, 1.36, 0.62)
      g.gem(jewel, [x, 0.79, 2.15], 0.59, 1.11 + j, 0.37)
      g.gem(pearl, [x - 0.16, 1.27, 2.52], 0.16, 0.22, 0.11)
      g.at(b.head)
      if (id !== 6) {
        for (let l = 0; l < 4; l++) {
          const x = s * (6.38 + 0.72 * l)
          const z = 0.64 + Math.sqrt(136 - x * x) + 0.021
          g.gem(l % 2 ? shadow : 0xffb3a5, [x, 11.33 + 0.31 * Math.sin(l + 2 * s), z], 0.052 + 0.035 * (l % 2))
        }
      }
    } else {
      if (id === 1) g.gem(gold, [s * 12.38, 9, 1.61], 0.59)
      for (let k = 0; k < 8; k++) {
        const x = s * (6.23 + 0.72 * k)
        g.lock(
          k % 2 ? hair : gloss,
          [
            [x, 22.17, 10.6 - k * 0.69],
            [x + s * 0.43, 20.23, 10.83 - k * 0.69],
            [x + s * 0.96, 19.01, 10.17 - k * 0.78],
          ],
          [0.12, 0.14, 0.012]
        )
      }
    }
  }
  g.rim = 1
}

function neck(g: Pattern, id: number) {
  const [skin, shade, , , , , , man] = cast[id]
  const [, , tee, light] = fabrics[id]
  const h = man ? 1.49 : 1
  g.rim = man ? -4 : -3
  g.loft(
    skin,
    [
      [23, 15.46 * h, 10, 1.13],
      [30, 15.6 * h, 10.32, 1.34],
      [34, 13.5 * h, 9.6, 1.1],
      [36.2, 10.3 * h, 7.54 * h, 0.98],
      [39.5, (man ? 7.46 : 6.76) * h, 6.49 * h, 0.61],
      [44, (man ? 6.16 : 5.77) * h, 6.31 * h, 0.53],
      [50, 6.3 * h, 6.12 * h, 0.08],
      [53, 5 * h, 5 * h, 0.14],
    ],
    32
  )
  g.rim = 0.21
  for (const s of sides) {
    g.lock(
      shade,
      [
        [s * 9.7 * h, 36, 4.14 * h],
        [s * 6.37 * h, 35.81, 7.56 * h],
        [s * 1.2 * h, 34.63, 10.51 * h],
      ],
      [0.046, 0.23, 0.011]
    )
    g.lock(
      0xffc48d,
      [
        [s * 7.03, 36, 7.48 * h],
        [s * 4.43, 35.66, 9.18 * h],
        [s * 2.4, 35.37, 9.77 * h],
      ],
      [0.013, 0.11, 0.013]
    )
  }
  if (id === 0 || id === 6 || id === 8) {
    const lower = id === 6 ? 36.8 : 39.51,
      upper = id === 6 ? 44.7 : 42.6
    g.rim = 0.87
    g.loft(
      tee,
      [
        [lower, id === 6 ? 9.8 : 7.13, id === 6 ? 8.23 : 6.91, 0.73],
        [41.58, 6.71, 6.74, 0.81],
        [upper, 6.53, 6.78, 0.64],
      ],
      26
    )
    for (const dy of [0, 0.49]) {
      g.loft(
        id === 6 ? gold : silver,
        [
          [upper - dy - 0.14, 6.68, 6.95, 0.68],
          [upper - dy, 6.68, 6.95, 0.68],
        ],
        24
      )
    }
    g.rim = 1.62
    g.gem(id === 8 ? gold : silver, [0, 41, 7.61], 1.3, 1.36, 0.64)
    g.gem(light, [0, 41, 7.99], 0.93, 1, 0.6)
    g.gem(pearl, [-0.27, 41.43, 8.53], 0.16)
  }
  const chain = id === 6 ? gold : id === 1 ? gold : silver
  g.rim = 1.35
  for (const s of sides) {
    for (let i = 0; i < (id === 8 || id === 2 ? 2 : 1); i++) {
      g.lock(
        chain,
        [
          [s * 7 * h, 38.63, man ? 5.12 : 5.58],
          [s * 6.32 * h, 35.83, man ? 10.83 : 8.82],
          [s * 4.31 * h, 33 - i * 2.72, 12.41],
          [0, 30.73 - i * 2.89, i ? 15.31 : 14.4],
        ],
        [0.22, 0.19, 0.16, 0.17]
      )
    }
  }
  const h1 = id === 8 || id === 2 ? 27.69 : 30.46
  if (id === 1 || id === 7) {
    g.line(
      id === 1 ? gold : steel,
      [
        [0.5, h1 + 1.1, 14.17],
        [0.8, h1 - 2, 15.8],
        [0.97, h1 - 3.1, 16.63],
      ],
      [1.13, 1.31, 1.18],
      [0, 0, 1],
      0.32
    )
    g.line(
      silver,
      [
        [-0.39, h1 + 0.44, 14.58],
        [-0.82, h1 - 2.27, 16.47],
        [-1.31, h1 - 3.44, 17.42],
      ],
      [1, 1.31, 1.04],
      [0, 0, 1],
      0.32
    )
    for (let j = 0; j < 4; j++)
      g.line(
        steel,
        [
          [-1.96, h1 - 2.18 - j * 0.29, 17.08 + 0.22 * j],
          [-0.34, h1 - 2 - j * 0.29, 16.84 + 0.23 * j],
        ],
        0.059
      )
  } else if (id === 2) {
    for (const s of sides)
      g.lock(
        gold,
        [
          [0, h1 - 1.21, 15.13],
          [1.49 * s, h1 + 0.26, 15],
          [0.81 * s, h1 + 1.32, 14.87],
          [0, h1 + 0.84, 14.91],
        ],
        [0.23, 0.29, 0.26, 0.2]
      )
  } else {
    g.gem(chain, [0, h1, 14.93], 1.09, 1.6, 0.59)
    g.gem(light, [0, h1, 15.41], 0.84, 1.36, 0.45)
    g.gem(pearl, [-0.26, h1 + 0.33, 15.84], 0.23)
  }
}

function torso(g: Pattern, id: number) {
  const [main, seam, tee, pin, contrast] = fabrics[id]
  const man = cast[id][7]
  const wide = man ? 1.23 : 1
  neck(g, id)
  const p = (s: number, x: number, y: number, z: number): V => [s * x * wide, y, z]
  g.rim = 0.57
  g.loft(
    tee,
    [
      [-25, 15.1 * wide, 10.4],
      [-3, 15.71 * wide, 11.42],
      [3, 15.91 * wide, 11.52],
      [14, 15.6 * wide, 11.8, 1.32],
      [21, 17.89 * wide, 14.14, 1.48],
      [26, 18.3 * wide, 13.34, 1.21],
      [31, 17.9 * wide, 11.84, 1.2],
      [34, 15.68 * wide, 9.96, 0.97],
    ],
    32,
    0.84
  )
  for (const s of sides) {
    const at = (x: number, y: number, z: number) => p(s, x, y, z)
    g.lock(
      id === 6 ? main : ink,
      [at(3, 10, 12.98), at(7, 15, 13.47), at(9.2, 22, 14.73), at(8, 29, 13.76), at(8, 33, 10.93)],
      [0.25, 0.25, 0.36, 0.25, 0.15]
    )
    tailoredLapels(g, id, s, at, main, seam, contrast)
    if (id === 8) {
      // Nika's velvet half-cape falls from one shoulder.
      if (s > 0)
        g.loft(
          main,
          [
            [-14, 17, 12],
            [-4, 17.68, 13.38],
            [12, 17.11, 14, 1.34],
            [23, 19.57, 14.76, 1.8],
            [27.73, 19.17, 14.26, 1.15],
          ],
          22
        )
      g.lock(
        contrast,
        [at(0.1, 22.76, 16.6), at(6, 24, 16.6), at(15, 27, 12.8), at(20, 29, 4.62), at(19.2, 29, -5.24)],
        [2.43, 2.69, 2.88, 3.54, 2.83],
        [0, 0, 1],
        0.58
      )
      g.lock(
        ink,
        [at(0, 24.09, 17.35), at(7.6, 25.9, 16.95), at(16, 28.76, 13.62), at(21, 30.6, 5.46)],
        [0.42, 0.49, 0.42, 0.29]
      )
      g.lock(
        seam,
        [at(0, 21.08, 17.52), at(5, 22.38, 17.5), at(14, 24.7, 13.93), at(21, 27.23, 4.61)],
        [0.18, 0.44, 0.49, 0.22]
      )
      continue
    }
    // A fitted coat with a cut-out V. The lining rolls out onto the collar.
    g.rim = 0.88
    const lapel = (u: number, v: number): V => {
      const a = 0.27 + 0.24 * v + u * (Math.PI - 0.27 - 0.24 * v)
      const r = 17.99 + 2.04 * Math.sin(v * Math.PI) + 1.4 * v
      const y = -14 + 50 * v - 3.02 * Math.cos(a) * v
      const radius = 13.34 + 2.76 * Math.exp(-((y - 22) ** 2) / 110)
      return [s * r * Math.sin(a) * wide, y, Math.cos(a) * radius + 1.16]
    }
    g.patch(main, 30, 18, lapel)
    const line: V[] = [
      at(4.91, -11, 14.41),
      at(6.78, 4, 14.12),
      at(8.43, 17, 15.74),
      at(9.44, 23, 15.74),
      at(10.03, 34, 13.45),
      at(11, 38, 5.45),
      at(9, 39, -6.54),
    ]
    g.lock(id === 7 ? contrast : main, line, [1.14, 1.28, 1.84, 1.93, 2.24, 2.31, 2.1], [0, 0, 1], 0.66)
    g.lock(
      id === 2 ? ink : seam,
      line.map(([x, y, z]) => [x - s * 1.84, y, z + 1.36]),
      [0.22, 0.26, 0.42, 0.57, 0.72, 1.27, 0.43]
    )
    if (id === 1 || id === 0 || id === 6) {
      const col = [
        at(6.12, 12.53, 17.57),
        at(15.7, 27.34, 14.02),
        at(12.04, 30.04, 15.18),
        at(17.88, 34.14, 10.69),
        at(9.02, 40.34, 5.01),
        at(8.11, 30.11, 17.46),
      ]
      const lining = id === 1 ? 0x926443 : id === 6 ? tee : seam
      g.panel(lining, col[0], col[1], col[2], col[5])
      g.panel(lining, col[2], col[3], col[4], col[5])
      g.line(id === 0 ? 0x50142b : contrast, col, [0.11, 0.25, 0.29, 0.26, 0.35, 0.08])
      g.line(id === 6 ? gold : ink, [col[0], col[5], col[4]], 0.2)
      g.rim = 1.29
      g.gem(id === 1 ? amber : gold, at(10.28, 27.12, 16.27), 0.82, 0.83, 0.44)
      g.gem(silver, at(10.28, 27.12, 16.46), 0.41, 0.4, 0.32)
    }
    if (id === 0 || id === 2) {
      for (let k = 0; k < 13; k++)
        g.gem(silver, at(4.88 + k * 0.17, 3.1 + k * 0.89, 15.86 + Math.pow(k / 13, 2) * 1.48), 0.23, 0.11, 0.29)
    }
    if (id === 6 && s === 1) {
      for (let j = 0; j < 8; j++) {
        const a = (tau * j) / 8
        g.line(
          gold,
          [at(13.13, 31.23, 15.53), at(13.13 + 3.1 * Math.sin(a), 31.23 + 3.33 * Math.cos(a), 15.72)],
          [0.64, 0.04]
        )
      }
      g.gem(pin, at(13.13, 31.23, 15.99), 1.1)
    }
    if (id === 7) {
      g.lock(
        contrast,
        [at(11, 8, 13), at(13.5, 25, 14.47), at(14.63, 33, 11.99), at(15.32, 38, 4.01), at(14.63, 37, -9.6)],
        [2.62, 2.35, 2.38, 2.83, 2.51],
        [0, 0, 1],
        0.36
      )
      for (const h of [21.37, 25.7]) g.line(gold, [at(10.8, h, 16), at(15, h, 15.23)], 0.39)
    }
    if (id === 2) {
      g.lock(
        ink,
        [at(8.6, 29, 14.51), at(11.9, 34, 12.62), at(11.33, 38.83, 7.38), at(10.62, 39.12, -6.34)],
        [1.52, 2.84, 3.21, 3.23]
      )
      g.lock(
        contrast,
        [at(8.44, 29, 16.43), at(11.6, 33, 15.33), at(10.79, 38.34, 10.36), at(10.12, 39.12, -8.34)],
        [0.47, 0.72, 0.69, 0.58]
      )
    }
    g.rim = 0.91
    for (let j = 0; j < 3; j++)
      g.lock(
        seam,
        [at(14, 5 + j * 3, 11.24), at(17.86, 8 + j * 4, 9.23), at(19.8, 12 + j * 4, 4.32)],
        [0.03, 0.62, 0.06]
      )
  }
}

function sleeves(g: Pattern, id: number, limb: Limb) {
  const { s, elbow, shoulder } = limb
  const [main, seam, tee, , contrast] = fabrics[id],
    skin = cast[id][0]
  const man = cast[id][7],
    w = man ? 1.23 : 1
  g.at(shoulder)
  g.rim = 0.86
  g.loft(
    main,
    [
      [-30, 5.7 * w, 6 * w],
      [-26, 6.4 * w, 7.2 * w, -1.7],
      [-23, 6.5 * w, 6.7 * w, 0.7],
      [-21, 7.3 * w, 7.7 * w, -0.2],
      [-14, 7.6 * w, 7.9 * w],
      [-6, 8.7 * w, 9 * w, -0.5],
      [-3, 8.84 * w, 9.3 * w],
      [2, 8.3 * w, 8.8 * w],
      [5.3, 6.9 * w, 7.5 * w],
      [7.2, 4.4 * w, 5 * w],
      [8, 2.6 * w, 3.26 * w],
    ],
    24
  )
  for (let i = 0; i < 3; i++) {
    const y = -17.1 + i * 3.23
    g.lock(
      i === 1 ? ink : seam,
      [
        [s * 7.64 * w, y, 0],
        [s * 6.5 * w, y + 1.87, 4 * w],
        [s * 3.1 * w, y + 2.02, 7.31 * w],
      ],
      [0.19, 0.57, 0.05]
    )
  }
  if (!man && id !== 8) {
    g.lock(
      id === 2 ? ink : seam,
      [
        [s * 7.43, -19, 0.3],
        [s * 8.51, -7, 0],
        [s * 8, 3, 0],
        [s * 5.1, 6.55, 0],
        [s * 0.14, 8, 0],
      ],
      [0.41, 0.47, 0.66, 0.72, 0.71]
    )
  }
  g.at(elbow)
  g.rim = 0.43
  if (man) {
    g.loft(
      skin,
      [
        [-24, 3.41 * w, 3.7 * w],
        [-16, 4.09 * w, 4.53 * w],
        [-11, 5.29 * w, 5.11 * w],
        [-6, 6.14 * w, 6.22 * w],
        [-1, 5.8 * w, 5.73 * w],
        [3, 4.51 * w, 5.8 * w],
      ],
      19
    )
    for (let i = 0; i < 4; i++)
      g.loft(
        i % 2 ? main : seam,
        [
          [-9 + i * 2, 7.03 * w, 6.92 * w],
          [-8.23 + i * 2, 7.56 * w, 7.35 * w],
          [-6.62 + i * 2, 7.16 * w, 7.16 * w],
        ],
        16
      )
  } else {
    g.loft(
      main,
      [
        [-22.11, 4.09, 4.1],
        [-20, 4.82, 4.97],
        [-17, 5.4, 5.46],
        [-11, 6.2, 6.27],
        [-7, 6.14, 6.23],
        [-4, 6.85, 6.7],
        [-1, 6.34, 6.1],
        [3, 5.32, 5.69],
      ],
      21
    )
    for (let i = 0; i < 4; i++)
      g.loft(
        i === 2 ? contrast : tee,
        [
          [-23 + i, 4.22 + 0.27 * i, 4.37 + 0.24 * i],
          [-22 + i, 4.61 + 0.28 * i, 4.69 + 0.23 * i],
        ],
        19
      )
  }
  g.rim = 1.32
  cuff(g, id, s, w, main, seam)
  if ((s < 0 && id !== 7) || id === 2) {
    g.loft(
      man ? ink : id === 2 ? gold : silver,
      [
        [-22.1, 4.8 * w, 5.1 * w],
        [-20.8, 4.8 * w, 5.2 * w],
      ],
      24
    )
    if (man) {
      g.gem(gold, [s * 5.83, -20.4, 0], 0.83, 3.25, 3.23)
      g.gem(ink, [s * 6.12, -20.4, 0], 0.76, 2.77, 2.71)
      g.line(
        pearl,
        [
          [s * 6.86, -21.96, -0.79],
          [s * 6.88, -20.4, 0],
          [s * 6.89, -19.94, 1.73],
        ],
        0.16
      )
    }
  }
}

function hands(g: Pattern, id: number, l: Limb) {
  const { hand, wrist, fingers, s } = l
  if (!hand) return
  const [skin, shade, , , , , , man] = cast[id]
  const metal = id === 7 && s === 1
  const c = metal ? steel : skin,
    dark = metal ? ink : shade
  const tone = metal ? silver : man ? 0xd6946e : fabrics[id][4]
  const w = man ? 1.14 : 1
  g.at(wrist)
  g.rim = metal ? 1.45 : 0.16
  g.loft(
    c,
    [
      [-7.26, 1.68 * w, 4.13 * w, 0.16],
      [-6.03, 2.21 * w, 4.35 * w, 0.2],
      [-4.18, 2.41 * w, 4.32 * w, 0.27],
      [-2, 2.6 * w, 3.91 * w],
      [1.2, 3.1 * w, 3.64 * w],
      [3.1, 3.23 * w, 3.65 * w],
    ],
    18,
    0.86
  )
  g.lock(
    dark,
    [
      [-s * 2.22 * w, -5.56, -2.16],
      [-s * 2.42 * w, -4.21, 0.43],
      [-s * 2.07 * w, -5.1, 3.24],
    ],
    [0.014, 0.11, 0.018]
  )
  g.at(hand.thumb, wrist)
  g.lock(
    c,
    [
      [-s * 0.4, -2.32, 2.43],
      [-s * 1.03, -3.3, 4.38],
      [-s * 1.81, -5.23, 5.83],
      [-s * 2.54, -7.31, 5.97],
      [-s * 2.98, -8.19, 5.54],
    ],
    [2.03, 1.79, 1.37, 1.23, 0.58]
  )
  g.gem(tone, [-s * 2.31, -7.21, 6.98], 0.77, 0.97, 0.26)
  for (let j = 0; j < 4; j++) {
    const rz = ((j - 1.5) * 2.18 + 0.15) * w
    g.gem(c, [0, -6.11, rz], 1.91 * w, 1.51 * w, 1.17 * w, 14)
    g.lock(
      dark,
      [
        [s * 1.98 * w, -5.91, rz],
        [s * 2.32 * w, -3.71, rz * 0.75],
        [s * 2.55 * w, -0.37, rz * 0.68],
      ],
      [0.05, 0.095, 0.013]
    )
    if (metal)
      g.line(
        ink,
        [
          [s * 1.19, -1.5, rz],
          [s * 2.76, -4.11, rz],
          [s * 2.1, -6.21, rz],
        ],
        [0.29, 0.34, 0.49]
      )
  }
  for (let j = 0; j < 4; j++) {
    const d = hand.digits[j]
    g.at(d.base, fingers)
    const z = ((j - 1.5) * 2.18 + 0.15) * w
    const h = [5.04, 6.04, 6.82, 6.34][j] * w
    const r = (j === 0 ? 0.89 : 1.04) * w
    g.line(
      c,
      [
        [0, 1.71, z],
        [0, 0.16, z],
        [-s * 0.08, -1.94, z],
        [-s * 0.13, -2.52, z],
        [-s * 0.22, -3.63, z],
        [-s * 0.3, -h * 0.79, z],
        [-s * 0.43, -h * 0.97, z],
        [-s * 0.54, -h - 0.31, z],
      ],
      [1.37, 1.16, 0.94, 1, 0.91, 0.89, 0.76, 0.38].map((t) => t * r),
      [0, 0, 1],
      0.94,
      11
    )
    g.line(
      tone,
      [
        [s * 0.49, -h + 1.3, z],
        [s * 0.46, -h + 0.64, z],
        [s * 0.32, -h + 0.03, z],
      ],
      [0.27, 0.57, 0.43],
      [s, 0, 0],
      0.34,
      9
    )
    g.line(
      pearl,
      [
        [s * 0.62, -h + 1.02, z - 0.14],
        [s * 0.52, -h + 0.26, z - 0.18],
      ],
      [0.1, 0.008]
    )
    g.lock(
      dark,
      [
        [s * 0.64, -2.5, z - 0.53],
        [s * 0.96, -2.39, z],
        [s * 0.72, -2.46, z + 0.5],
      ],
      [0.024, 0.071, 0.016]
    )
    if ((j === (man ? 3 : 1) && s === 1) || (id === 2 && j === 3)) {
      g.rim = 1.6
      g.loft(
        id === 8 ? silver : gold,
        [
          [-1.76, 1.23 * r, 1.13 * r, z],
          [-1, 1.28 * r, 1.17 * r, z],
        ],
        16
      )
      g.gem(id === 8 ? 0xea1458 : amber, [s * 1.19 * r, -1.31, z], 0.41, 0.46, 0.54)
      g.rim = 0.19
    }
    g.bindSeam(d.base, d.tip, (y) => (-y - 1.88 * w) * 0.68)
  }
}

export function tailored(actor: Body, mesh: SkinnedMesh, id: number) {
  mesh.scale.setScalar(1)
  mesh.skeleton.pose()
  actor.root.updateMatrixWorld(true)
  const g = new Pattern(mesh.skeleton.bones)
  const { chest, head, locks, eyes, pupils, face } = actor
  g.at(chest)
  torso(g, id)
  sculptHead(g, id, head, locks, eyes, pupils, face)
  portrait(g, id, actor)
  for (const l of actor.limbs) {
    sleeves(g, id, l)
    hands(g, id, l)
    g.bindSeam(l.shoulder, chest, (y, x) => (y + 5 - l.s * x * 0.4) * 0.042)
    g.bindSeam(l.shoulder, l.elbow, (y) => (-y - 21) * 0.053)
    g.bindSeam(l.elbow, l.shoulder, (y) => (y + 7.13) * 0.048)
    g.bindSeam(l.elbow, l.wrist, (y) => (-y - 20) * 0.076)
  }
  g.bindSeam(locks, actor.ends, (y) => (-y - 6) / 15)
  return g.finish()
}
