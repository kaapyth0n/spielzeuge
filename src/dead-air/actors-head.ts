import { portrait } from './actors-portrait'
import { type Features } from './actors-expression'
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

// The crowd keeps a compact head and no lip rig. Use the same sliding
// irises as the main cast and spend the remaining triangles on silhouette.
function resident(g: Pattern, id: number, head: Bone, lids: Bone, pupils: Bone) {
  const [skin, shade, , , , , glow, large] = cast[id]
  const w = large ? 1.05 : 1
  const square = large ? 2.36 : id === 2 ? 0.41 : 0
  g.rim = large ? -2 : -1
  g.loft(
    skin,
    [
      [1, 2.1 + square, 2.41, 8.48],
      [2.5, 4.59 + square, 4.84, 6.51],
      [6, 7.22 + square, 8.46, 3.16],
      [9.47, 9.95 + square * 0.56, 10.96, 0.97],
      [12, 11.31 * w, 11.24, 0.92],
      [17, 11.65 * w, 11.6, 0.6],
      [21, 11.5 * w, 11.7, 0.2],
      [25, 10.5, 10],
      [28, 7, 6],
      [29, 3, 3],
    ],
    20
  )
  g.rim = 0.024
  for (const s of sides) {
    g.gem(skin, [s * 11.37 * w, 11.8, 0.21], 1.61, 3.31, 2, 6)
    g.gem(shade, [s * 12 * w, 11.8, 0.61], 1.16, 2.61, 1.58, 5)
    if (!large) {
      const loop: V[] = []
      for (let j = 0; j <= 9; j++)
        loop.push([s * (12.42 + 1.12 * Math.sin((tau * j) / 9)), 6.82 + 2.42 * Math.cos((tau * j) / 9), 1])
      g.line(pearl, loop, 0.218, [0, 0, 1], 1, 3)
      g.gem(glow, [s * 12.6, 9.5, 1.18], 0.65, 0.43, 0.48, 5)
    }
    const tip: V = [0, 9.8, large ? 15.06 : 14.19]
    const base: V = [s * (large ? 1.84 : 0.93), 9.33, 12]
    g.panel(s > 0 ? shade : skin, [0, 15.46, 12.35], tip, base)
    g.panel(shade, [0, 8.97, 12], base, tip)
    const at = (x: number, y: number, d = 0): V => [s * x * w, y, 1.04 + Math.sqrt(136 - x * x) + d]
    const visor = id === 6,
      glasses = id === 8
    if (visor || glasses) {
      const y = glasses ? 6 : 0,
        z = glasses ? 4 : 0
      g.panel(
        glasses ? 0x7d1e40 : 0x353895,
        [0, 18 + y, 15.25 + z],
        [11 * s, 18 + y, 12.23 + z],
        [9 * s, 12.9 + y, 13 + z],
        [0, 13.21 + y, 15.25 + z]
      )
      g.line(
        glow,
        [
          [0, 18 + y, 15.35 + z],
          [11 * s, 18 + y, 12.35 + z],
        ],
        0.33
      )
    }
    if (visor) continue
    const arc = (t: number, v: number): V => {
      const y = 14.32 + 0.98 * (t - 0.5) + (large ? 0.72 : 1) * (1 - 2 * v) * (1 - (t * 2 - 1) ** 2)
      return at(2.07 + t * 6.66, y, 0.17)
    }
    g.eye(
      id === 0 ? 0x187687 : id === 2 ? 0xa3305d : 0x795452,
      lids,
      pupils,
      head,
      arc,
      s * 5.31 * w,
      14.55,
      large ? 0.93 : 1.13
    )
    g.line(
      ink,
      [arc(0, 0), arc(0.39, 0), arc(0.82, 0), at(9.71, 15.64, 0.24)],
      [0.05, 0.23, 0.36, 0.02],
      [0, 0, 1],
      1,
      4
    )
    g.line(shade, [arc(0.21, 1), arc(0.62, 1), arc(1, 1)], [0.02, 0.089, 0.16], [0, 0, 1], 1, 4)
    g.at(head)
    g.line(
      ink,
      [at(1.02, large ? 14.57 : 15.56), at(4.63, 16.58), at(8, 17.74), at(10.24, 17.42)],
      [0.056, large ? 0.61 : 0.24, large ? 0.59 : 0.31, 0.01]
    )
  }
  g.gem(large ? shade : 0xb51d33, [0, 6.28, 11.69], 2.42, 0.62, 0.56, 6)
  g.line(
    ink,
    [
      [-3.14, 6.24, 11.46],
      [0, 6.39, 12.41],
      [3.14, 6.24, 11.46],
    ],
    [0.05, 0.17, 0.05]
  )
  if (id === 7)
    g.loft(
      steel,
      [
        [1.1, 4.3, 6, 4.9],
        [3.5, 8.5, 9.6, 3.2],
        [6.02, 11.3, 9.9, 1.6],
      ],
      10,
      0.66
    )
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
  if (f) portrait(g, id, head, eyes, pupils, f, cast[id])
  else resident(g, id, head, eyes, pupils)
  g.rim = 1
  g.at(head)
  if (g.civilian) return
  if (id === 0 || id === 2) return mane(g, id, hair)
  if (id === 1) return crewCut(g)
  if (id === 9) return seawater(g, head, hair, f!)
  studioCut(g, id, hair)
}
