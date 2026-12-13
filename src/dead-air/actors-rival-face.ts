import { brush, type Inks } from './hair-cut'
import type { Body } from './actors-motion'
import { sides, tau, type V } from './actors-mesh'
import { paintEyes } from './actors-eyes'
import { sculpt, skull } from './actors-sculpt'
import {
  abs,
  alloy,
  amber,
  bone,
  brass,
  claret,
  copper,
  cos,
  cyan,
  edge,
  grape,
  gun,
  hot,
  ice,
  iris,
  ivory,
  lemon,
  mix,
  pearl,
  plate,
  red,
  ruby,
  side,
  sin,
  tar,
  ultra,
  umber,
  violet,
  voidInk,
  type Forge,
} from './actors-forge'

// The Court wears a porcelain effigy with a moving lower shell, fire
// behind the carved eye sockets, and a crown cut like the broken halo.
export function effigy(f: Forge, body: Body) {
  const { head, face, eyes } = body
  const { g, compact, line, section, disc, slab, stud, n } = f
  g.at(head)
  g.rim = 0.392
  const cowl = section(
    tar,
    [
      [31.5, 0.1, 0.1, -0.7],
      [30.9, 6.73, 6.38, -0.53],
      [28.17, 10.43, 10.73, -0.84],
      [23.36, 13.76, 13.06, -0.48],
      [17.71, 14.4, 13.61, -0.58],
      [11.28, 13.71, 13.28, -0.43],
      [5.41, 12.36, 10.87, -0.47],
      [2.5, 9.34, 8.13, 1.31],
      [0.6, 6.8, 5.3, 6.53],
    ],
    0.83,
    24
  )
  cowl.band(ruby, 0.1, 3.8, 0.24)
  cowl.band(umber, 3.62, 4.19, 0.41)
  cowl.band(brass, 3.53, 3.68, 0.46)
  cowl.band(gun, 4.35, 6.04, 0.21, 0.23, 0.54)
  cowl.band(copper, 5.64, 5.81, 0.42, 0.23, 0.54)
  for (const s of sides) {
    g.rim = 0.392
    // Segment the painted rear dome and leave the vents in shadow.
    for (let i = 0; i < 3; i++) {
      const k = s * (0.12 + i * 0.116)
      const arc = Array.from({ length: 6 }, (_, j) => cowl.at(k, 0.84 + j * 0.55, 0.39))
      line(i === 0 ? copper : umber, arc, [0.09, 0.29, 0.26, 0.23, 0.21, 0.12], [s, 0.5, 0], 0.83)
    }
    if (!compact)
      for (let j = 0; j < 4; j++) cowl.band(voidInk, 4.62 + j * 0.24, 4.76 + j * 0.24, 0.45, 0.287 * s, 0.101 * s, 5)
    // Outer flare of the ear and a turned brass pivot.
    slab(
      ruby,
      umber,
      [
        [12 * s, 15, 2],
        [18 * s, 21, -4],
        [23 * s, 25, -18],
        [18 * s, 14, -14],
        [12 * s, 10, -6],
      ],
      [-2 * s, -2, 0]
    )
    slab(
      brass,
      copper,
      [
        [14 * s, 16, 2],
        [18.7 * s, 20, -4],
        [23.6 * s, 25.9, -18.7],
        [19.1 * s, 18.3, -4.2],
      ],
      [0, -0.8, 0]
    )
    const base: V = [s * 13.23, 11.46, 1.02]
    const ear = disc(base, side(s), 5.87, 18)
    ear.ring(voidInk, 1.03, 1, -1.62, 2.38)
    ear.ring(copper, 1, 0.87, 2.38, 2.89)
    ear.ring(brass, 0.87, 0.64, 2.89, 3.04)
    ear.ring(tar, 0.64, 0, 3.04)
    ear.ring(amber, 0.41, 0.32, 3.09)
    ear.ring(lemon, 0.27, 0, 3.13)
    if (!compact) for (let j = 0; j < 4; j++) stud(ear.at((j * tau) / 4, 0.769, 3), side(s), 0.52, copper)
    // Segment of the cheek under the eye, sweeping round to the hinge.
    const cheek: V[] = [
      [2.58 * s, 12.53, 16.88],
      [6.71 * s, 11.63, 16.57],
      [11.72 * s, 12.75, 13.63],
      [15.42 * s, 16.07, 8.61],
      [14.46 * s, 10.16, 7.44],
      [8.49 * s, 6.37, 14.52],
      [5.83 * s, 7.37, 16.49],
    ]
    slab(bone, ivory, cheek, [0, -1.04, -1.56])
    slab(
      pearl,
      bone,
      [cheek[0], cheek[1], cheek[2], cheek[3], [12.33 * s, 13.28, 14.87], [7.38 * s, 12.73, 17.42]],
      [0, -0.32, -0.17]
    )
    slab(
      brass,
      copper,
      [
        [15.5 * s, 14.47, 6.16],
        [13.2 * s, 11.57, 10.47],
        [8.87 * s, 7.74, 16.26],
        [14.12 * s, 10.21, 9.53],
      ],
      [0, -1.83, -1.29]
    )
    slab(
      ivory,
      umber,
      [
        [14.8 * s, 11.02, 6.46],
        [13.44 * s, 5.14, 9.17],
        [8.48 * s, 1.43, 13.11],
        [8.66 * s, 6.94, 15.28],
      ],
      [0, -0.42, -1]
    )
    g.rim = 0.397
    const slit = (u: number, v: number, pad: number): V => {
      const t = Math.sin(Math.PI * u) ** 0.58
      return [
        s * (1.23 + u * 12.23),
        13.56 + 3.46 * u + 1.01 * u * u + (1.46 - 3.1 * v) * t,
        17.87 - 0.64 * u - 6.49 * u * u + pad,
      ]
    }
    g.patch(voidInk, n(17), 3, (u, v) => slit(u, v, -0.94))
    g.at(eyes, head)
    g.patch(0xe63c1d, n(16), 3, (u, v) => slit(u, v, 0.01))
    g.patch(brass, n(15), 2, (u, v) => slit(0.03 + 0.87 * u, 0.12 + v * 0.63, 0.15))
    g.patch(0xffffb1, n(15), 1, (u, v) => slit(0.073 + 0.76 * u, 0.31 + v * 0.26, 0.27))
    // A hard aperture, like the hood over a searchlight.
    g.patch(pearl, 4, 2, (u, v) => slit(0.31 + u * 0.121, 0.11 + v * 0.71, 0.41))
    g.at(face!.brows[s < 0 ? 0 : 1], head)
    g.rim = 0.19
    slab(
      voidInk,
      umber,
      [
        [0.27 * s, 14.26, 18.07],
        [2.44 * s, 20.54, 16.16],
        [15.43 * s, 23.22, 9.36],
        [14.71 * s, 17.42, 10.86],
        [8.24 * s, 15.63, 16.58],
      ],
      [0, 0, -4.56]
    )
    slab(
      bone,
      ivory,
      [
        [0.56 * s, 15.16, 18.37],
        [3.58 * s, 22.58, 15.16],
        [12.2 * s, 23.61, 12.31],
        [17.73 * s, 26.16, 6.16],
        [12.23 * s, 18.76, 13.9],
        [5.67 * s, 16.12, 18.14],
      ],
      [0, 1.24, -3.64]
    )
    slab(
      pearl,
      bone,
      [
        [0.89 * s, 15.47, 18.62],
        [4.32 * s, 18.24, 18.41],
        [13.18 * s, 20.53, 14.36],
        [12.22 * s, 18.54, 14.17],
        [6.64 * s, 16.61, 18.12],
      ],
      [0, -0.16, -0.11]
    )
    line(
      ruby,
      [
        [3.47 * s, 19.7, 17.93],
        [7.34 * s, 19.06, 17.07],
        [12.74 * s, 20.67, 14.45],
        [17.67 * s, 26.2, 6.6],
      ],
      [0.16, 0.83, 0.58, 0.02]
    )
    line(
      umber,
      [
        [1.31 * s, 14.93, 18.64],
        [5.61 * s, 16.17, 18.29],
        [12.09 * s, 18.52, 14.57],
        [15.46 * s, 21.93, 9.9],
      ],
      [0.04, 0.34, 0.54, 0.026]
    )
    g.at(head)
    // The brass silhouette carries a tall, tapered pair of stepped horns.
    const spike: V[] = [
      [s * 9.31, 22.61, 10.37],
      [s * 13.57, 26.27, 8.27],
      [s * 17.73, 29.83, 4.76],
      [s * 20.64, 35.18, -0.34],
      [s * 22.38, 41.51, -3.81],
    ]
    line(copper, spike, [4.31, 4.34, 3.26, 1.92, 0.045], [0, 0, 1], 0.97, true)
    line(
      brass,
      spike.map(([x, y, z]) => [x - 0.58 * s, y + 0.04, z + 1.06]),
      [3.77, 3.67, 2.47, 1.27, 0.019],
      [0, 0, 1],
      0.94,
      true
    )
    line(
      lemon,
      [
        [10.32 * s, 22.16, 15.07],
        [13.75 * s, 26.98, 12.73],
        [17.72 * s, 30.73, 7.96],
        [20.41 * s, 35, 1.93],
        [21.83 * s, 40.31, -2.14],
      ],
      [0.05, 0.81, 0.47, 0.26, 0.03]
    )
    if (!compact) {
      // Lacquered ridges and thin ceramic repair seams. Only one cheek
      // has split. The irregular silhouette stays readable in profile.
      for (let b = 0; b < 3; b++) {
        const t = 0.14 + b * 0.18
        const a = spike[1],
          d = spike[2]
        const x = mix(a[0], d[0], t),
          y = mix(a[1], d[1], t),
          z = mix(a[2], d[2], t)
        const w = 4.21 - b * 0.26
        line(
          b === 0 ? umber : copper,
          [
            [x - s * 2.7, y + 2.31, z + w * 0.56],
            [x - s * 1.74, y + 1.31, z + w],
            [x + s * 0.21, y - 0.23, z + w + 0.07],
            [x + s * w * 0.68, y - 2.27, z + w * 0.66],
            [x + s * w * 0.76, y - 3.04, z + 0.41],
          ],
          [0.05, 0.159, 0.26, 0.23, 0.05]
        )
      }
      if (s === 1) {
        const seam: V[] = [
          [4.07, 12.39, 17.26],
          [5.16, 11.31, 17.04],
          [5.11, 9.78, 16.98],
          [6.36, 9.71, 16.99],
          [6.91, 8.17, 16.77],
          [8.46, 7.36, 16.42],
        ]
        line(umber, seam, [0.014, 0.14, 0.133, 0.16, 0.13, 0.01])
        line(
          amber,
          seam.map(([x, y, z]) => [x - 0.13, y + 0.036, z + 0.06]),
          [0.024, 0.084, 0.093, 0.083, 0.086, 0.041]
        )
      }
      const temple: V[] = [
        [14.41 * s, 18.3, 1.71],
        [18.67 * s, 21.74, -6.61],
        [20.84 * s, 22.69, -13.6],
      ]
      line(amber, temple, [0.06, 0.54, 0.04])
      line(
        copper,
        temple.map(([x, y, z]) => [x + 0.36 * s, y - 1.11, z + 0.11]),
        [0.02, 0.37, 0.03]
      )
    }
    // Ear ornaments answer the nod, rather than following the crown.
    g.at(face!.earrings[s < 0 ? 0 : 1], head)
    line(
      brass,
      [
        [15.4 * s, 9.16, 1.16],
        [16 * s, 3.54, 1.1],
        [16.77 * s, -0.65, 1.86],
      ],
      0.56
    )
    g.gem(brass, [16.16 * s, 3.69, 1.32], 1.76, 1.96, 1.58, compact ? 4 : 8)
    line(
      ruby,
      [
        [16.31 * s, 2.17, 1.41],
        [16.46 * s, -1.33, 1.4],
        [17.59 * s, -7.72, 0.23],
      ],
      [0.87, 1.72, 0.22],
      [0, 0, 1],
      0.73
    )
    g.at(head)
  }
  // The central plate joins the brows to a narrow nose and a red live seal.
  slab(
    bone,
    ivory,
    [
      [0, 21.11, 14.37],
      [-2.64, 10.24, 17.56],
      [0, 8.79, 19.34],
      [2.64, 10.24, 17.56],
    ],
    [0, 0.16, -5.34]
  )
  for (const s of sides)
    g.panel(s === 1 ? ivory : pearl, [0, 20.88, 16.51], [s * 2.7, 10.23, 17.73], [0, 8.89, 19.83], [0, 14.63, 19.14])
  slab(
    copper,
    umber,
    [
      [0, 33.47, 7.13],
      [-5.29, 25.84, 14.59],
      [0, 16.84, 18.62],
      [5.29, 25.84, 14.59],
    ],
    [0, 1.17, -3.45]
  )
  slab(
    brass,
    copper,
    [
      [0, 33.53, 7.43],
      [-4.67, 25.84, 15.23],
      [0, 17.12, 18.93],
      [4.67, 25.84, 15.23],
    ],
    [0, 0.42, -0.34]
  )
  g.gem(ruby, [0, 23.86, 16.31], 2.96, 3.84, 1.68)
  g.gem(amber, [0, 23.78, 17.92], 1.47, 2.3, 0.76)
  g.gem(lemon, [0, 23.73, 18.54], 0.56, 1.56, 0.36)
  // Underbite, two rows of ceramic teeth, and the cheek plates over a
  // separate jaw hinge. The black sealing surface remains behind them.
  g.at(face!.jaw, head)
  section(
    voidInk,
    [
      [10.1, 10.39, 7.4, 7.37],
      [6.72, 12, 8.72, 7.59],
      [2, 11.14, 8.46, 7.27],
      [-1.42, 8.21, 6.23, 8.56],
      [-2.63, 6.37, 5.36, 8.77],
    ],
    0.69,
    16
  )
  for (const s of sides) {
    slab(
      bone,
      ivory,
      [
        [11.43 * s, 8.16, 12.76],
        [9.43 * s, 2.36, 15.47],
        [4.87 * s, -2.21, 16.29],
        [8.64 * s, -2.94, 11.04],
        [13.67 * s, 4.24, 6.21],
      ],
      [0, -0.94, -1.47]
    )
    line(
      pearl,
      [
        [s * 6.79, 1.84, 16.14],
        [s * 8.46, 4.92, 16.84],
        [s * 9.91, 8.17, 17.06],
        [s * 10.54, 11.84, 16.94],
      ],
      [1.07, 1.83, 1.03, 0.026],
      [0, 0, 1],
      0.93,
      true
    )
    line(
      brass,
      [
        [s * 6.77, 1.86, 17.04],
        [s * 7.46, 3.01, 17.69],
        [s * 8.66, 4.16, 17.99],
      ],
      [0.06, 0.77, 0.24]
    )
    for (let j = 0; j < 3; j++) {
      const x = j * 2.07,
        z = 17.24 - 0.19 * j * j
      g.panel(
        brass,
        [(x + 0.18) * s, 4.3 + 0.36 * j, z],
        [(x + 1.89) * s, 4.53 + 0.47 * j, z - 0.09],
        [(x + 1.62) * s, 6.73 + 0.63 * j, z],
        [(x + 0.31) * s, 6.31 + 0.47 * j, z]
      )
      g.panel(
        ivory,
        [(x + 0.26) * s, 3.86 + 0.43 * j, z],
        [(x + 1.77) * s, 3.91 + 0.43 * j, z - 0.09],
        [(x + 1.64) * s, 1.98 + 0.43 * j, z - 0.12],
        [(x + 0.43) * s, 1.82 + 0.43 * j, z]
      )
    }
  }
  const jaw = section(
    ruby,
    [
      [2.15, 7.42, 3.94, 12.96],
      [1.41, 8.71, 4.13, 13.16],
      [-1.63, 7.53, 3.76, 13.02],
      [-3.14, 4.82, 3.71, 11.48],
      [-4.21, 0.23, 0.29, 9.31],
    ],
    0.53,
    14
  )
  jaw.band(brass, 0.27, 0.87, 0.23)
  jaw.band(copper, 2.32, 2.81, 0.17)
  g.at(head)
  g.rim = 0.34
}

// A single cold glass eye. The housing and its raised brow stay rigid
// while an independently jointed aperture tightens during a guard.
export function periscope(f: Forge, body: Body) {
  const { g, compact, section, disc, box, slab, line, stud } = f
  const { head, face, eyes } = body
  g.at(head)
  g.rim = 0.392
  const dome = section(
    grape,
    [
      [31.24, 2.1, 3.8, -1.7],
      [30.4, 7.53, 8.3, -1.27],
      [27.73, 11.02, 12.76, -0.81],
      [22.21, 13.21, 14.61, -0.87],
      [17.71, 13.62, 14.33, -0.74],
      [12, 13.46, 13.91, -0.79],
      [6.23, 11.61, 12.44, -0.16],
      [1.3, 9.17, 8.21, 2.34],
    ],
    0.63,
    20
  )
  dome.band(violet, 0.21, 3.89, 0.19)
  dome.band(iris, 3.63, 3.94, 0.34)
  dome.band(voidInk, 4.06, 5.31, 0.27)
  dome.band(ultra, 4.48, 4.89, 0.47)
  dome.band(cyan, 4.49, 4.61, 0.62)
  for (const s of sides) {
    // Reinforced temple rails continue over the crown and into the battery.
    const rail: V[] = [
      [10.21 * s, 16.89, 8.43],
      [10.23 * s, 22.64, 11.23],
      [8.93 * s, 28.27, 5.64],
      [8.01 * s, 29.03, -4.76],
      [9.13 * s, 25.39, -11.78],
      [10.18 * s, 16.37, -11.89],
    ]
    line(grape, rail, [2.97, 2.67, 2.83, 2.45, 2.63, 2.56], [s, 0.4, 0], 0.84, true)
    line(
      iris,
      rail.map(([x, y, z]) => [x + 2.01 * s, y + 0.04, z]),
      [0.06, 0.64, 0.41, 0.42, 0.45, 0.04],
      [s, 0, 0],
      0.73,
      true
    )
    slab(
      violet,
      grape,
      [
        [11.1 * s, 18, 6],
        [14.67 * s, 27.23, -4],
        [17.4 * s, 31.72, -16],
        [17.11 * s, 19.77, -11],
        [13.2 * s, 11.41, -5],
      ],
      [-1.01 * s, -1, 0]
    )
    slab(
      iris,
      violet,
      [
        [12.01 * s, 19.71, 4],
        [14.82 * s, 27.29, -4],
        [17.56 * s, 31.88, -16],
        [15.48 * s, 24.76, -3.43],
      ],
      [-0.14 * s, -0.6, 0]
    )
    const ax = side(s)
    const vent = disc([13.14 * s, 13.23, -1], ax, 5.71, 16)
    vent.ring(tar, 1, 1, -1.73, 2.81)
    vent.ring(plate, 1, 0.76, 2.81, 3.71)
    vent.ring(alloy, 0.84, 0.73, 3.71)
    vent.ring(voidInk, 0.73, 0, 3.71)
    for (let i = -1; i <= 1; i++) box(iris, [s * 17.11, 13.23 + i * 1.52, -1], 0.21, 0.34, 2.79)
    if (!compact) {
      for (let j = 0; j < 4; j++) stud(vent.at(0.71 + j * 1.57, 0.91, 3.53), ax, 0.48)
      for (let j = 0; j < 4; j++) dome.band(gun, 1.3 + 0.36 * j, 1.54 + 0.36 * j, 0.46, 0.39 * s, 0.107 * s, 5)
    }
    g.at(face!.jaw, head)
    const jowl: V[] = [
      [0.07 * s, 8.46, 17.64],
      [7.82 * s, 9.51, 15.77],
      [12.68 * s, 10.43, 10.88],
      [13.41 * s, 7.3, 2],
      [9.73 * s, 0.81, 8.49],
      [4.14 * s, -2.61, 14.34],
      [0.04 * s, -2.34, 14.84],
    ]
    slab(plate, tar, jowl, [0, -0.96, -2.41])
    slab(
      alloy,
      gun,
      [
        [5.17 * s, 8.39, 17.83],
        [9.31 * s, 10.18, 15.06],
        [13.49 * s, 10.51, 8.36],
        [12.74 * s, 6.41, 7.11],
        [6.57 * s, 1.33, 16.43],
      ],
      [0, -1.43, -1.14]
    )
    slab(
      violet,
      grape,
      [
        [8.36 * s, 8.73, 16.19],
        [12.77 * s, 11.82, 11.33],
        [14.42 * s, 10.16, 2.44],
        [12.31 * s, 7.8, 11.41],
        [8.67 * s, 4.23, 16.39],
      ],
      [0, -1.14, -1.16]
    )
    line(
      ice,
      [
        [9.03 * s, 8.26, 16.49],
        [12.8 * s, 10.97, 11.47],
        [14.49 * s, 10.21, 3.62],
      ],
      [0.16, 0.41, 0.21]
    )
    g.at(head)
  }
  if (!compact) {
    // Offset receiver and trim on the left temple distinguish a flank
    // from a mirror image when the same model guards two opponents.
    box(voidInk, [-11.53, 23.91, -8.07], 2.96, 4.13, 3.34)
    box(grape, [-13.16, 25.61, -8.11], 2.31, 4.36, 2.73)
    line(
      tar,
      [
        [-13.21, 27.56, -8.41],
        [-13.34, 31.61, -9.21],
        [-13.41, 37.44, -10.84],
      ],
      [0.94, 0.64, 0.41]
    )
    line(
      iris,
      [
        [-13.17, 35.87, -10.39],
        [-13.43, 37.71, -10.87],
      ],
      0.61
    )
    for (let j = 0; j < 3; j++) box(j === 0 ? cyan : ultra, [-15.46, 23.71 + j * 1.91, -7.91], 0.24, 0.39, 1.84)
  }
  g.at(face!.jaw, head)
  box(gun, [0, 3.77, 14.71], 6.34, 5.64, 3.6, 0.96)
  box(voidInk, [0, 4.61, 18.1], 5.69, 3.41, 0.84, 0.34)
  for (let j = -2; j <= 2; j++) box(j ? edge : alloy, [j * 2.08, 4.61, 18.9], 0.49, 3.17, 0.77)
  box(violet, [0, 0.02, 16.31], 5.03, 1.16, 2.69)
  g.at(head)
  const visor = disc([0, 15.42, 12.87], 'front', 8.37, 28)
  visor.ring(voidInk, 1.04, 1.04, -3.89, 2.43)
  visor.ring(edge, 1.08, 0.96, 2.43, 3.27)
  visor.ring(alloy, 0.96, 0.89, 3.27, 3.36)
  visor.ring(grape, 0.89, 0.73, 3.36, 3.57)
  visor.ring(iris, 0.73, 0.664, 3.57, 3.69)
  visor.ring(voidInk, 0.664, 0, 3.63, 3.69)
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    if (i % 2 === 0) visor.ring(cyan, 0.88, 0.764, 3.59, 3.61, a - 0.11, 0.22, 2)
    else stud(visor.at(a, 0.81, 3.61), 'front', 0.54)
  }
  g.rim = 0.397
  visor.ring(ultra, 0.57, 0.45, 3.74, 4.36)
  visor.ring(0x16658c, 0.45, 0, 4.36, 5.61)
  visor.ring(0x1f384a, 0.48, 0.12, 4.39, 5.42, -0.97, 1.67)
  visor.ring(0xa6f8ff, 0.57, 0.39, 3.99, 4.87, 1.69, 1.94)
  g.at(eyes, head)
  visor.ring(cyan, 0.41, 0.22, 4.82, 5.47)
  visor.ring(ice, 0.238, 0, 5.47, 5.71)
  visor.ring(0x24315f, 0.12, 0, 5.78)
  g.at(head)
  g.gem(ice, [-2.63, 17.62, 18.41], 1.26, 0.84, 0.32, compact ? 4 : 8)
  g.rim = 0.392
  const roof = disc([0, 28.17, 11.07], 'front', 3, 12)
  roof.ring(tar, 1.61, 1.58, -4, 0.64)
  roof.ring(grape, 1.63, 0, 0.67, 0.91)
  for (let i = -1; i <= 1; i++) box(i === 0 ? ice : iris, [i * 2.12, 28.37, 12.27], 0.51, 1.63, 0.37)
  box(tar, [0, 18.55, -14.38], 5.68, 6.64, 2.3)
  for (let i = -1; i <= 1; i++) box(i === 0 ? cyan : ultra, [0, 18.1 + i * 3.13, -16.77], 4.6, 0.72, 0.26)
  if (!compact)
    for (let j = 0; j < 6; j++) {
      const a = j * 0.053 - 0.13
      dome.band(inkLine, 1.21, 2.86, 0.42, 0.49 + a, 0.018, 2, 4)
    }
}
const inkLine = 0x291f3f

// The runner has a helmet cut open to reveal a human gaze. The dark
// articulated breather wraps under the cheekbones. The two painted rows
// of teeth are carried by its lower shell, not floating over the mouth.
export function fox(f: Forge, body: Body) {
  const { g, compact, section, disc, line, slab, n } = f
  const { head, face, eyes, pupils } = body
  const skin = 0xe2865c
  const p = sculpt(0, {
    jaw: 9.11,
    chin: -0.91,
    cheek: 11.41,
    angle: 0.32,
    lip: 5.72,
    bridge: 1.55,
    nose: 2.24,
    tip: 9.44,
  })
  g.at(head)
  g.rim = -1
  // Both halves of the shell cover the top of the head. Only fit a
  // skin patch in the aperture and spend the tessellation on the eyes.
  if (compact)
    g.patch(skin, 18, 6, (u, v) => {
      const y = 20.72 - v * 13.9
      return p.point(p.section(y).w * sin(Math.PI * (u - 0.5)), y)
    })
  else skull(g, p, skin, head, face!)
  g.rim = 0.12
  if (!compact)
    paintEyes(g, p, head, eyes, pupils, face!, {
      cuts: [1.81, 8.64, 14.36, 1.39, 1.01, 0.71, 1.22, 0xffb620, 15.12, 0.93, 2.31],
      brow: 0x321021,
    })
  else {
    for (const s of sides) {
      const mask = (u: number, v: number, pad = 0) =>
        p.point(s * (1.78 + u * 6.96), 13.58 + 1.57 * u + (1.12 - v * 1.93) * sin(Math.PI * u) ** 0.73 + pad, 0.57)
      g.eye(amber, eyes, pupils, head, mask, s * 5.25, 14.53, 1.24)
      g.patch(voidInk, 8, 1, (u, v) => mask(u, 0, 0.52 * v))
      g.at(face!.brows[s < 0 ? 0 : 1], head)
      g.patch(voidInk, 8, 1, (u, v) => p.point(s * (0.87 + u * 8.46), 15.34 + 2.1 * sin(1.81 * u) + v * 0.81, 0.38))
    }
  }
  g.at(head)
  for (const s of sides) {
    if (!compact)
      for (let j = 0; j < 2; j++)
        g.patch(ruby, 8, 1, (u, v) => p.point((6.01 + u * 4.43) * s, 12.24 + u * 1.44 + v * 0.54 - j * 0.83, 0.28))
    g.at(head)
  }
  g.rim = 0.392
  const shell = section(
    claret,
    [
      [31.79, 0.11, 0.14, -1.34],
      [31.01, 6.74, 6.83, -1.13],
      [27.66, 11.89, 12.51, -0.82],
      [22.54, 13.39, 13.67, -0.37],
      [19.71, 13.86, 14.13, -0.31],
      [19.33, 13.93, 14.14, -0.38],
    ],
    0.86,
    24
  )
  shell.band(red, 1, 4.17, 0.29)
  shell.band(voidInk, 4.18, 4.94, 0.39)
  shell.band(hot, 3.89, 4.1, 0.42)
  const rear = section(
    tar,
    [
      [20.14, 13.39, 11.41, -3.06],
      [14.68, 13.94, 8.72, -5.27],
      [8.81, 12.67, 8.23, -5.61],
      [3.43, 10.57, 7.11, -5.4],
    ],
    0.81,
    18
  )
  rear.band(claret, 0.17, 2.46, 0.17)
  rear.band(red, 1.46, 2.24, 0.29)
  for (let j = -1; j <= 1; j++) {
    const x = 6.9 * j
    line(
      j ? claret : pearl,
      [
        [x * 0.71, 21.32, 12.43],
        [x * 0.86, 28.23, 9.33],
        [x * 0.83, 31.39, 2.11],
        [x * 0.72, 31.81, -7.31],
        [x * 0.51, 30.36, -14.78],
        [x * 0.41, 27.47, -20.3],
      ],
      [1.04, 2.61, 2.39, 2.22, 1.63, 0.075],
      [0, 1, 0.37],
      0.44,
      true
    )
  }
  for (const s of sides) {
    const guard: V[] = [
      [9.84 * s, 19.51, 10.48],
      [15.47 * s, 22.17, 5.53],
      [22.31 * s, 34.61, -14.71],
      [18.88 * s, 18.51, -5.67],
      [12.17 * s, 14.76, 0.11],
    ]
    slab(claret, voidInk, guard, [-1.93 * s, -1.42, -1.14])
    slab(
      red,
      claret,
      [
        [10.33 * s, 19.78, 10.79],
        [15.96 * s, 22.83, 5.9],
        [22.83 * s, 35.65, -14.73],
        [18.61 * s, 19.43, -2.04],
      ],
      [0, -0.39, -0.71]
    )
    line(
      hot,
      [
        [8.94 * s, 19.59, 13.26],
        [14.14 * s, 21.83, 9.31],
        [17.47 * s, 25.82, 1.64],
        [22.73 * s, 35.71, -14.72],
      ],
      [0.37, 1.73, 1.52, 0.04]
    )
    line(
      pearl,
      [
        [9.53 * s, 19.72, 13.43],
        [14.47 * s, 22.08, 10.69],
        [18.61 * s, 27.64, -0.63],
        [22.52 * s, 35.26, -13.21],
      ],
      [0.12, 0.69, 0.41, 0.023]
    )
    slab(
      pearl,
      ivory,
      [
        [17.39 * s, 22.16, 2.76],
        [21.21 * s, 30.67, -8.56],
        [18.66 * s, 22.34, -3.81],
      ],
      [0, -0.32, -0.34]
    )
    const ear = disc([11.64 * s, 12.67, 1.01], side(s), 6.28, 20)
    ear.ring(voidInk, 1, 1.06, -0.41, 2.62)
    ear.ring(gun, 1.06, 0.95, 2.62, 3.34)
    ear.ring(red, 0.95, 0.73, 3.34, 3.57)
    ear.ring(tar, 0.73, 0, 3.57)
    ear.ring(brass, 0.54, 0.36, 3.66, 3.94)
    ear.ring(amber, 0.24, 0, 3.96)
    for (let j = 0; j < 3; j++) ear.ring(pearl, 0.96, 0.76, 3.72, 3.83, j * 0.47 - 0.39, 0.19, 2)
    line(
      voidInk,
      [
        [s * 12.69, 10.06, 3.67],
        [s * 11.54, 5.24, 8.94],
        [s * 9.5, 2.46, 10.36],
      ],
      [2.43, 1.77, 1.44]
    )
    if (!compact) {
      g.rim = 0.19
      for (let i = 0; i < 4; i++) {
        const a = i * 0.13
        ear.ring(voidInk, 0.51, 0.363, 4.07, 4.07, a + 2.11, 0.07, 1)
      }
      const rail: V[] = [
        [s * 9.16, 22.74, 11.67],
        [s * 10.56, 26.06, 9.64],
        [s * 11.83, 26.31, 5.84],
        [s * 12.01, 25.26, -3.84],
        [s * 12.16, 23.01, -8.34],
      ]
      line(claret, rail, [0.02, 0.46, 0.91, 0.89, 0.036])
      line(
        hot,
        rail.map(([x, y, z]) => [x + 0.53 * s, y + 0.37, z + 0.21]),
        [0.02, 0.24, 0.33, 0.24, 0.031]
      )
    }
    // Wind-whipped silver fringe falling out under one edge.
    const loops = compact ? 1 : 0
    for (let i = 0; i < loops; i++) {
      const k = i * 1.36
      const x = (10.81 + k) * s
      line(
        i === 1 ? alloy : 0xfce6cb,
        [
          [x * 0.69, 21.23, 10.11],
          [x * 0.86, 18.22, 8.78],
          [x * 0.91, 14.49, 8.91],
          [x, 11.82, 8.03],
          [x * 0.93, 5.76 + k, 8.84],
        ],
        [1.04, 1.93, 1.73, 1.01, 0.02],
        [s * 0.54, 0, 0.84],
        0.48,
        true
      )
    }
  }
  if (compact)
    line(
      pearl,
      [
        [-7.61, 21.43, 9.41],
        [-5.71, 19.41, 11.34],
        [-2.81, 17.87, 13.07],
        [0.04, 15.87, 12.61],
      ],
      [0.41, 1.83, 1.58, 0.04],
      [0, 0, 1],
      0.71
    )
  else {
    // Hair is pressed under the brow of the helmet, then twisted out at
    // the temples. The short fringe shifts less than the side locks.
    const tones: Inks = [0x362439, 0x806578, 0xd7b5af, 0xffe6d3, 0xfff3d9]
    const lock = brush(g, tones, body.locks)
    for (const s of sides) {
      const normal: V = [s * 0.54, 0.04, 0.89]
      for (let i = 0; i < 3; i++) {
        const x = 10.16 + 1.31 * i
        const end = 6.14 + i * 1.24 + (s === 1 ? 2.36 : -0.96)
        lock(
          [
            [s * x * 0.61, 20.46, 10.36, 0.63],
            [s * x * 0.81, 18.31, 10.41, 2.11],
            [s * x * 0.93, 14.61, 9.71, 2.23],
            [s * x, 11.31, 9.11, 1.46],
            [s * (x + 0.94), end + 2.41, 8.26, 1.11],
            [s * (x + 0.19), end, 7.01, 0.016],
          ],
          normal,
          i === 1 ? 2 : 3,
          0.39,
          0.49,
          0.21
        )
      }
      lock(
        [
          [s * 10.34, 19.41, 8.16, 0.83],
          [s * 11.81, 16.87, 9.61, 0.91],
          [s * 12.18, 13.39, 9.64, 0.74],
          [s * 10.64, 9.21, 10.36, 0.03],
        ],
        normal,
        3,
        0.41,
        0.42,
        0.18
      )
    }
    for (let i = 0; i < 5; i++) {
      const k = i * 0.25,
        x = -7.23 + k * 11.81,
        h = i === 1 ? 14.83 : i === 4 ? 15.73 : 16.49
      lock(
        [
          [x - 1.04, 22.37, 9.21, 0.83],
          [x, 19.34, 11.78 + 1.33 * sin(k * 2.9), 2.19],
          [x + 0.61, 18.36, 12.74 + 1.73 * sin(k * 2.9), 1.81],
          [x + 1.97, 17.39, 12.53 + sin(k * 2.87), 1.11],
          [x + 3.01, h, 11.37 + 1.37 * sin(k * 3.1), 0.01],
        ],
        [0, 0, 1],
        i % 3 === 0 ? 2 : 3,
        0.37,
        0.47,
        0.13
      )
    }
    g.rim = 0.24
    line(
      copper,
      [
        [-12.17, 17.74, 9.73],
        [-11.71, 16.87, 10.47],
        [-10.67, 16.74, 11.08],
      ],
      [0.04, 0.39, 0.03]
    )
  }
  g.rim = 0.26
  g.at(face!.jaw, head)
  const mouth = (u: number, v: number, add = 0): V => {
    const a = (u - 0.5) * Math.PI * 1.17
    const arc = cos(a)
    const top = 11.39 + 1.67 * Math.exp(-((a * 3.76) ** 2)) - 0.47 * arc + 0.54 * abs(sin(a))
    const bottom = 3.4 - 3.63 * arc
    return [sin(a) * (12.29 - v + add), mix(top, bottom, v), arc * (15.73 + add - v * 2.16) + 0.59]
  }
  g.patch(voidInk, n(28), 5, mouth)
  g.patch(tar, n(28), 1, (u, v) => {
    const [x, y, z] = mouth(u, 1)
    return [x * (1 - v), y - v * 0.1, z * (1 - v)]
  })
  g.patch(red, n(28), 1, (u, v) => mouth(u, 0.84 + 0.14 * v, 0.27))
  g.patch(edge, n(28), 1, (u, v) => mouth(u, 0.016 + 0.046 * v, 0.19))
  for (let i = 0; i < 10; i++) {
    const x = i - 4.5,
      u = 0.5 + x * 0.046,
      y = 0.39 - 0.014 * x * x
    const p0 = mouth(u - 0.024, y, 0.43),
      p1 = mouth(u + 0.024, y - 0.014 * x, 0.43)
    g.panel(i === 2 ? brass : pearl, p0, p1, mouth(u + 0.01 * Math.sign(x), y + 0.24 + 0.047 * abs(x), 0.47))
    if (!compact)
      g.panel(
        0x9b8a97,
        p0,
        mouth(u - 0.018, y + 0.17, 0.52),
        mouth(u + 0.01 * Math.sign(x), y + 0.24 + 0.047 * abs(x), 0.48)
      )
  }
  for (const s of sides) {
    const path = Array.from({ length: 7 }, (_, j) => mouth(0.51 + j * 0.043 * s, 0.37 - j * j * 0.012, 0.57))
    line(hot, path, 0.21)
    if (!compact) {
      const seam: V[] = Array.from({ length: 6 }, (_, j) => mouth(0.5 + s * 0.32, 0.043 + j * 0.171, 0.23))
      line(plate, seam, [0.03, 0.47, 0.64, 0.58, 0.34, 0.03])
      for (let i = 0; i < 3; i++)
        line(
          gun,
          [mouth(0.5 + s * 0.291, 0.24 + 0.17 * i, 0.46), mouth(0.5 + s * 0.35, 0.27 + 0.17 * i, 0.46)],
          [0.31, 0.37]
        )
    }
  }
  g.at(head)
}
