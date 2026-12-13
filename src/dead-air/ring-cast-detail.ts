import { Pattern, black, ink, pearl, sides, silver, steel, tau, type V } from './actors-mesh'
import type { Body } from './actors-motion'

const ice = 0x5ffff4,
  flame = 0xff9525,
  magenta = 0xff3d91,
  aurum = 0xffd675

// Small angular marks at the temples follow the eyelid and cheek curvature.
// Hand-painted accents are only on one side of each fighter.
function markings(g: Pattern, id: number) {
  const pt = (s: number, x: number, y: number, d = 0.08): V => [s * x, y, 0.77 + Math.sqrt(136 - x * x) + d]
  g.rim = 0.24
  if (id === 0) {
    for (let i = 0; i < 2; i++) {
      const s = -1,
        x = 5.21 + i * 1.66
      g.line(
        ink,
        [pt(s, x, 9.33, 0.17), pt(s, x + 1.39, 11.21, 0.26), pt(s, x + 2.67, 12.42, 0.43)],
        [0.08, 0.47, 0.12]
      )
      g.line(
        i ? 0x18cedc : ice,
        [pt(s, x, 9.7, 0.45), pt(s, x + 1.34, 11.24, 0.49), pt(s, x + 1.96, 11.87, 0.69)],
        [0.02, 0.27, 0.11]
      )
    }
  } else if (id === 1) {
    // A brass implant contoured around his right temple.
    const strap: V[] = [
      [13.22, 17.33, -2.61],
      [13.46, 15.92, 1.3],
      [12.86, 14.57, 4.62],
      [11.27, 12.1, 7.33],
      [8.6, 11.91, 9.65],
    ]
    g.line(ink, strap, [1.78, 1.85, 1.18, 0.92, 0.16])
    g.line(
      steel,
      strap.map(([x, y, z]) => [x + 0.48, y + 0.11, z + 0.48]),
      [1.23, 1.43, 0.95, 0.62, 0.03]
    )
    g.line(
      aurum,
      [
        [14.28, 16.9, -1.23],
        [14.58, 15.78, 1.81],
        [13.45, 14.5, 4.87],
        [11.78, 12.32, 7.75],
      ],
      [0.05, 0.51, 0.37, 0.09]
    )
    g.gem(black, [13.81, 15.01, 2.77], 1.22, 1.91, 1.91)
    g.gem(flame, [14.63, 15.11, 2.88], 0.86, 1.26, 1.26)
    g.gem(pearl, [15.21, 15.41, 3.06], 0.24, 0.41, 0.42)
    g.gem(aurum, [-13.49, 8.91, 0.37], 0.7, 0.74, 0.71)
    // The short shaven sides catch diagonal specular lines.
    for (const s of sides)
      for (let j = 0; j < 3; j++) {
        const x = 12.89 - j * 0.24
        g.line(
          0x916567,
          [
            [s * x, 18 + j * 0.72, -4 - j * 1.23],
            [s * (x - 0.77), 14.7 + j * 0.85, -7.76 - j * 1.1],
          ],
          [0.42, 0.04]
        )
      }
  } else {
    for (let j = 0; j < 3; j++) {
      const x = 4.9 + j * 1.91
      const y = 10.4 + j * 0.44
      g.gem(j === 0 ? 0xab3360 : magenta, pt(-1, x, y, 0.33), 0.24, 0.28, 0.2, 6)
    }
  }
  g.rim = 1
}

function earpiece(g: Pattern, s: number) {
  // Fins and tiny bars follow the headphones, in front of the hair joint.
  g.line(
    ink,
    [
      [s * 18.22, 15, -3],
      [s * 18.45, 18.3, -7],
      [s * 17.82, 21.32, -14.47],
    ],
    [2.66, 2.54, 0.12]
  )
  g.line(
    ice,
    [
      [s * 19.81, 15.82, -3.96],
      [s * 20.55, 18.11, -7.77],
      [s * 18.14, 21.62, -14.76],
    ],
    [0.18, 0.81, 0.04]
  )
  for (let j = 0; j < 8; j++) {
    const a = 3.44 + j * 0.427
    const px = (u: number, y: number): V => [s * 19.94, 14 + Math.cos(u) * y, 0.2 + Math.sin(u) * y]
    g.line(j === 2 ? 0xff6542 : ice, [px(a, 4.62), px(a, 5.63)], 0.215)
  }
  g.rim = 1.84
  for (let j = -1; j < 2; j++) {
    const z = 0.2 + j * 1.06
    g.line(
      j === 0 ? pearl : ice,
      [
        [s * 20.91, 13 + Math.abs(j) * 0.52, z],
        [s * 20.91, 15.28 - Math.abs(j) * 0.46, z],
      ],
      0.26
    )
  }
  g.rim = 1
}
function star(g: Pattern, p: V, s: number, w: number) {
  const pt = (a: number, h: number): V => [p[0], p[1] + h * Math.cos(a), p[2] + h * Math.sin(a)]
  for (let i = 0; i < 4; i++) {
    const angle = (tau * i) / 4
    g.panel(
      i % 2 ? aurum : pearl,
      pt(angle - 0.78, w * 0.34),
      pt(angle, i % 2 ? w * 0.84 : w),
      pt(angle + 0.78, w * 0.34),
      [p[0] + s * w * 0.3, p[1], p[2]]
    )
  }
}
function kira(g: Pattern, s: number, r: Body) {
  if (s < 0) {
    g.gem(ink, [-16.88, 19.74, 7.17], 1.65, 2.91, 2.97)
    star(g, [-18.47, 19.95, 7.4], s, 3.38)
    g.gem(magenta, [-19.47, 19.96, 7.43], 0.48, 0.67, 0.67)
  }
  const ear = r.face!.earrings[s < 0 ? 0 : 1]
  g.at(ear, r.head)
  g.line(
    aurum,
    [
      [s * 12.23, 8.3, 1],
      [s * 12.25, 4.12, 1],
    ],
    0.23
  )
  g.gem(0x671845, [s * 12.25, 3, 1], 0.71, 1.28, 1.23)
  star(g, [s * 13, 2.74, 1], s, 1.85)
}

export function detail(g: Pattern, id: number, r: Body) {
  const tint = [ice, aurum, magenta][id]
  g.at(r.head)
  markings(g, id)
  for (const s of sides) {
    g.at(r.head)
    if (id === 0) earpiece(g, s)
    if (id === 2) kira(g, s, r)
    g.at(r.chest)
    if (id === 1) {
      // A three-piece buckle and woven diagonal carrying strap.
      const p: V[] = [
        [-15.1, 36, 13.8],
        [-7.6, 27.1, 17.07],
        [10, 11.7, 17.96],
        [14.3, 0.51, 14.74],
      ]
      g.line(
        ink,
        p.map(([x, y, z]) => [x + 3.19 * s, y + 1.97 * s, z]),
        0.58
      )
      for (let j = 0; j < 6; j++) {
        const d = j * 1.87
        g.line(
          0xd3c58f,
          [
            [s * 1.8 - 8.6 + d, 27.73 - d * 0.87 + s * 0.75, 18.96],
            [s * 1.8 - 8.1 + d, 27.29 - d * 0.87 + s * 0.75, 19.12],
          ],
          0.23
        )
      }
    } else {
      const hem = id === 0 ? 7 : 15
      // Inset seams on the jacket's lapel and zipper teeth separating the
      // cloth from the dark inner vest.
      g.line(
        id === 0 ? 0x9c1231 : 0xb95a14,
        [
          [s * 5.36, hem + 0.3, 11.29],
          [s * 5.91, 23.1, 14.62],
          [s * 6.96, 28.7, 14.09],
        ],
        [0.47, 0.69, 0.08]
      )
      g.line(
        pearl,
        [
          [s * 5.6, hem + 0.97, 11.86],
          [s * 6.16, 22.64, 15],
          [s * 7.72, 29.3, 14.34],
        ],
        [0.17, 0.23, 0.03]
      )
      for (let j = 0; j < 6; j++) {
        const y = 16.78 + 1.16 * j
        g.line(
          j & 1 ? silver : pearl,
          [
            [s * 5.57, y, 14.04 + 0.16 * j],
            [s * 6.72, y + 0.19, 14.2 + 0.16 * j],
          ],
          0.22
        )
      }
      g.gem(ink, [s * 12.14, 32.62, 13.88], 1.33, 1.43, 0.59)
      g.gem(tint, [s * 12.14, 32.66, 14.4], 0.79, 0.85, 0.28)
      g.line(
        id === 0 ? 0xff7357 : 0xfff56d,
        [
          [s * 6, 27.81, 14.98],
          [s * 14.6, 32.31, 13.73],
          [s * 12.88, 36, 11.41],
        ],
        [0.17, 0.62, 0.18]
      )
    }
    const limb = r.limbs[s < 0 ? 0 : 1]
    g.at(limb.elbow)
    const x = id === 1 ? 15.73 : id === 0 ? 11.2 : 9.16,
      y = id === 1 ? -14 : id === 0 ? -8.42 : -10.98
    for (let j = 0; j < 6; j++) {
      const a = (j * tau) / 6
      const ray = (r: number): V => [s * x, y + Math.sin(a) * r, Math.cos(a) * r]
      g.line(tint, [ray(1.61), ray(2.51)], 0.38)
    }
    g.at(limb.hip)
    const xSide = id === 1 ? 11.71 : 10.47
    g.line(
      tint,
      [
        [s * xSide, -6, -2],
        [s * (xSide - 0.17), -14, -3],
        [s * (xSide - 1.82), -22, -2],
      ],
      [0.21, 0.92, 0.14]
    )
  }
}
