import type { Body } from './actors-motion'
import { black, ink, pearl, sides, silver, steel, type Pattern, type V } from './actors-mesh'

// The radio is part of the skinned mesh and stays in the same pass as the
// jacket. The live crew carry it on the belt or in Ruslan's existing pack.
export function deckRig(g: Pattern, id: number, b: Body) {
  const pack = id === 1
  const sunny = id === 2
  const rim = pack ? 0xfda769 : sunny ? 0xffde74 : 0xff6163
  const led = pack ? 0xff964e : sunny ? 0x79faff : 0x5bfff2
  const bone = pack ? b.chest : b.pelvis
  const x = pack ? 0 : 8.43
  const y = pack ? 5.71 : 3
  const z = pack ? -26.26 : -14.97
  const spot = (u: number, v: number, t = 0): V => [x + u, y + v, z - t]
  g.at(bone)
  const panel = (c: number, l: number, r: number, bottom: number, top: number, lift: number) => {
    g.panel(c, spot(r, bottom, lift), spot(l, bottom, lift), spot(l, top, lift), spot(r, top, lift))
  }
  g.rim = 0.59
  if (!pack) {
    // Woven belt, curved cable, a metal strain relief and the protective
    // lip over the display. Each side routes past the leg when it folds.
    g.line(
      ink,
      [
        [4.8, 7.36, -11.2],
        [11.3, 7.51, -11.4],
        [15.4, 6.83, -7.2],
        [17.31, 6.1, -0.82],
      ],
      2,
      [0, 0, -1],
      0.54,
      4
    )
    g.line(
      steel,
      [
        [3.2, 6.91, -11.6],
        [11.3, 7.38, -12.1],
        [15.41, 6.75, -8.4],
      ],
      0.52,
      [0, 0, -1],
      0.61,
      4
    )
    g.loft(
      ink,
      [
        [y - 5.06, 5.64, 2.4, z + 0.44, x],
        [y - 3.68, 6.62, 3.54, z + 1, x],
        [y + 4, 6.62, 3.54, z + 1, x],
        [y + 5.33, 5.47, 2.74, z + 0.63, x],
      ],
      8,
      0.32
    )
    g.loft(
      black,
      [
        [y - 4.81, 5.78, 1.94, z - 1.42, x],
        [y + 4.49, 5.78, 1.94, z - 1.42, x],
      ],
      8,
      0.22
    )
    const wire: V[] = [
      spot(5.41, -0.92, 0.17),
      spot(7.86, -1.7, -0.82),
      spot(9.78, -1.19, -3.39),
      [19, 1, -7.62],
      [19.63, 4.62, -3.42],
      [16.36, 6.14, 0],
    ]
    g.line(ink, wire, 0.74, [0, 0, -1], 1, 5)
    g.line(
      rim,
      wire.map(([a, b, c]) => [a + 0.19, b + 0.31, c - 0.47]),
      0.28,
      [0, 0, -1],
      1,
      4
    )
    // Paired spool wells with a brushed-metal ridge above them.
    g.rim = 0.392
    panel(rim, -5.01, 5.01, 2.81, 3.77, 3.42)
    panel(ink, -5.01, 5.01, -3.91, 2.71, 3.51)
    for (const s of sides) {
      const u = 2.61 * s
      g.gem(steel, spot(u, 0.88, 3.66), 1.69, 1.59, 0.41, 6)
      g.gem(pearl, spot(u, 0.88, 4.01), 0.9, 0.97, 0.18, 5)
      panel(ink, u - 0.48, u + 0.48, 0.32, 1.56, 4.32)
    }
  } else {
    g.rim = 0.392
    panel(ink, -6.11, 6.11, -2.16, 2.72, 1.03)
    panel(steel, -6.16, 6.16, 2.57, 3.11, 1.18)
    for (const s of sides) {
      const edge = 12.3 * s
      g.line(
        ink,
        [
          [s * 16.3, 3.65, -14.5],
          [edge, 4.12, -24],
          [edge, 12.9, -25.24],
          [edge, 16.3, -25.27],
        ],
        1.37,
        [0, 0, -1],
        0.71,
        5
      )
      g.line(
        0xe4cca5,
        [
          [edge, 7.21, -25.11],
          [edge, 12.46, -26.44],
        ],
        0.52,
        [0, 0, -1],
        0.47,
        4
      )
      g.line(
        0x282e2f,
        [
          [0, 38, -17.61],
          [s * 7, 38.94, -16.93],
          [s * 16.11, 40.31, -13.21],
        ],
        [0.78, 1.33, 0.68]
      )
      g.line(
        0x98a170,
        [
          [0, 39.16, -18.54],
          [s * 7, 40.13, -17.44],
          [s * 16.33, 41.59, -13.36],
        ],
        [0.23, 0.33, 0.13]
      )
    }
    const lead: V[] = [
      [-12.21, 29, -25],
      [-15.38, 29, -23],
      [-18.17, 31.7, -16.86],
      [-18.02, 36.73, -14.74],
      [-15.33, 39.74, -11.16],
      [-13.06, 41.92, -7.2],
    ]
    g.line(ink, lead, 1.21, [0, 0, -1], 0.89, 6)
    g.line(
      rim,
      lead.map(([x, y, z]) => [x - 0.56, y + 0.52, z - 0.85]),
      0.58,
      [0, 0, -1],
      0.73,
      5
    )
  }
  const pitch = pack ? 2.16 : 1.75
  for (let i = 0; i < 5; i++) {
    const u = pitch * (2 - i)
    g.rim = 4.061 + i * 0.186
    const base = pack ? -1.31 : -3.24
    panel(
      i < 3 ? led : i === 3 ? 0xffdd52 : 0xff4353,
      u - 0.66,
      u + 0.66,
      base,
      base + (pack ? 2.98 : 1.71),
      pack ? 1.26 : 3.71
    )
  }
  g.rim = 0.83
  if (!pack) {
    // A second salvage tag follows the same spring as the old trouser tie.
    // It catches the air just after the hips rotate.
    g.at(b.ribbon)
    g.line(
      ink,
      [
        [0.74, 0.61, 0],
        [-2.81, -4.9, -1.04],
        [-5.33, -11.35, -3.09],
        [-4.37, -17.48, -4.72],
      ],
      [1.68, 1.95, 1.66, 1.53],
      [0, 0, -1],
      0.29,
      4
    )
    g.line(
      sunny ? silver : 0xff956b,
      [
        [-2.35, -5.5, -1.91],
        [-4.71, -11.12, -3.92],
        [-3.73, -17.01, -5.52],
      ],
      [0.27, 0.64, 0.25],
      [0, 0, -1],
      0.36,
      4
    )
    g.line(
      steel,
      [
        [-1.42, -0.19, -1.77],
        [-2, -3.27, -1.91],
      ],
      1.7,
      [0, 0, -1],
      0.47,
      4
    )
    g.line(
      ink,
      [
        [-1.56, -0.88, -2.94],
        [-1.94, -2.9, -3.05],
      ],
      0.87,
      [0, 0, -1],
      0.43,
      4
    )
  }
  g.rim = 1
}
