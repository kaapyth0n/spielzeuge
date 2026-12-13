import type { SkinnedMesh } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { Pattern, black, ink, pearl, sides, silver, steel, tau, type V } from './actors-mesh'
import type { Body } from './actors-motion'

const safety = 0xff6a24,
  strap = 0x20243c,
  yellow = 0xfeb02b,
  bright = 0xfcf1db
const metal = 0x9695ac,
  dark = 0x303046
const identity = [0x087282, 0x823660, 0xcc4c31]
const cloth = [0xc82b37, 0x556346, 0xf08f14]

// Three distinct profiles viewed from the chase camera. A fluorescent
// transfer marks the team colour, the reflective bands catch the skylight.
function vest(g: Pattern, id: number, b: Body) {
  const w = id === 1 ? 1.235 : 1
  const p = (s: number, x: number, y: number, z: number): V => [s * x * w, y, z * (id === 1 ? 1.13 : 1)]
  g.at(b.chest)
  for (const s of sides) {
    const at = (x: number, y: number, z: number) => p(s, x, y, z)
    const line: V[] = [
      at(10, -2, 14),
      at(10.73, 9, 15.87),
      at(10.28, 24, 17.4),
      at(11, 33, 14.61),
      at(14.86, 39, 5.68),
      at(15, 38, -9.6),
      at(12.31, 28, -15.86),
      at(11, 7, -14.43),
      at(12, -2, -12.96),
    ]
    g.rim = 0.86
    g.lock(ink, line, [4.7, 4.52, 4.21, 4.92, 4.5, 4.86, 4.65, 4.29, 3.8], [s, 0, 0], 0.77)
    g.lock(
      safety,
      line.map(([x, y, z]) => [x + s * 0.21, y + 0.69, z * 1.109]),
      [3.8, 3.73, 3.84, 3.92, 4.32, 4.12, 3.93, 3.2, 2.77],
      [0, 0, 1],
      0.72
    )
    g.rim = 2
    g.lock(
      pearl,
      [
        at(10.23, 1, 17.56),
        at(11.04, 9, 19.1),
        at(10.28, 24, 20.78),
        at(10.86, 33, 18.43),
        at(13.71, 40, 9.34),
        at(14.51, 40.5, -11),
        at(13, 28, -19.76),
        at(11, 6, -17.91),
      ],
      [0.61, 0.88, 1.21, 0.86, 1.48, 1.16, 0.83, 0.66]
    )
    for (const y of [16, 25]) {
      const z = 20.27 - (y === 16 ? 0.61 : 0)
      g.line(pearl, [at(7.4, y, z), at(10.11, y, z + 0.84), at(13.43, y, z - 0.16)], 0.81)
    }
    g.rim = 0.74
    g.line(strap, [at(0, 19, 18.68), at(6, 19, 19.76), at(10, 19, 20.49)], 1.56)
    g.gem(steel, at(2.1, 19, 19.12), 2.71, 1.82, 0.73)
    g.gem(ink, at(11.6, 7.89, 19.53), 4.37, 5.81, 1.79)
    g.gem(identity[id], at(11.7, 7.8, 20.31), 3.94, 5.19, 1.89)
    g.line(silver, [at(8.27, 10.43, 21.64), at(14.65, 10.43, 21.47)], 0.49)
    for (let i = 0; i < 3; i++) g.line(dark, [at(9.63 + i * 2, 4.74, 22.03), at(9.63 + i * 2, 9.46, 22)], 0.29)
    g.line(ink, [at(14.6, 1, -9), at(17.61, 4, -3), at(19.2, 7, 9), at(15.27, 9, 14)], 1.97)
  }
  g.at(b.pelvis)
  g.loft(
    strap,
    [
      [-1, 18.78 * w, 14.57],
      [6.9, 18.34 * w, 14.33],
    ],
    16,
    0.71
  )
  g.rim = 2
  g.loft(
    bright,
    [
      [0.28, 18.93 * w, 14.77],
      [1.44, 18.86 * w, 14.81],
    ],
    16,
    0.7
  )
  g.rim = 0.8
  g.line(
    metal,
    [
      [-5, 3.49, 14.6],
      [5, 3.49, 14.6],
    ],
    2.72,
    [0, 0, 1],
    0.5
  )
  for (const s of sides) {
    g.gem(dark, [s * 17.27 * w, 1.3, 1.84], 5, 6.17, 7.84)
    g.line(
      steel,
      [
        [s * 20.55 * w, 4.61, 0.14],
        [s * 21 * w, 1.11, 4.1],
        [s * 17.41 * w, 0.7, 9.14],
      ],
      0.97
    )
  }
}

function rescuePack(g: Pattern, id: number, b: Body) {
  g.at(b.chest)
  const wide = id === 1 ? 1.19 : 1
  const pack = id === 2 ? 0xa51246 : identity[id]
  const z = id === 1 ? -20.26 : -18.64
  g.loft(
    strap,
    [
      [1, 11.31 * wide, 4.6, z],
      [4, 14 * wide, 6, z],
      [27, 14 * wide, 6, z],
      [32, 11.67 * wide, 4.73, z],
      [33, 7 * wide, 4, z],
    ],
    16,
    0.43
  )
  g.loft(
    pack,
    [
      [2.9, 11.31 * wide, 4.6, z - 1.42],
      [5.16, 12.86 * wide, 6, z - 1.4],
      [27, 12.94 * wide, 6, z - 1.4],
      [30.1, 10.33 * wide, 4.47, z - 1.4],
    ],
    16,
    0.49
  )
  // High visibility medallion. Detached from the back patch of the old
  // jackets so the same symbol remains legible on all three runners.
  const badge = z - 7.77
  g.gem(ink, [0, 18, badge], 10.62, 10.66, 1.94, 16)
  const arc = (r: number, h: number, bias = 0) =>
    Array.from(
      { length: 25 },
      (_, i) => [Math.cos((tau * i) / 24) * r, 18 + Math.sin((tau * i) / 24) * r, badge - h - bias] as V
    )
  g.line(silver, arc(9.82, 1.6), 0.61)
  g.rim = 2
  g.line(bright, arc(8.56, 1.68), 0.97)
  g.rim = 2.5
  g.panel(
    pearl,
    [-2, 11.81, badge - 2.51],
    [2, 11.81, badge - 2.51],
    [2, 24.19, badge - 2.51],
    [-2, 24.19, badge - 2.51]
  )
  g.panel(
    pearl,
    [-6.23, 16, badge - 2.61],
    [6.23, 16, badge - 2.61],
    [6.23, 20, badge - 2.61],
    [-6.23, 20, badge - 2.61]
  )
  for (const s of sides) {
    g.rim = 0.74
    const x = s * (id === 1 ? 15.6 : 12.51)
    for (let i = 0; i < 3; i++)
      g.line(
        black,
        [
          [x, 7 + i * 2.18, badge - 1],
          [x, 8 + i * 2.18, z - 0.34],
        ],
        0.66
      )
    if (id === 1) {
      // Ruslan carries twin high pressure rescue floats.
      g.loft(
        steel,
        [
          [1.54, 2.48, 2.18, z, x],
          [5, 4.21, 4.1, z, x],
          [32, 4.2, 4.1, z, x],
          [35.18, 2.28, 2.17, z, x],
        ],
        14
      )
      g.loft(
        ink,
        [
          [33.7, 2.61, 2.43, z, x],
          [37.21, 2.47, 2.53, z, x],
        ],
        11
      )
      for (const y of [7, 14, 24, 28]) {
        g.rim = y === 14 ? 2 : 0.87
        g.loft(
          y === 14 ? bright : ink,
          [
            [y, 4.46, 4.41, z, x],
            [y + 2, 4.49, 4.41, z, x],
          ],
          12
        )
      }
      g.rim = 0.82
      g.lock(
        black,
        [
          [x, 37, z],
          [x * 0.87, 39, z - 4],
          [x * 0.73, 32, z - 11],
          [x * 0.46, 28, z - 6],
        ],
        [0.78, 1.03, 1.04, 0.74]
      )
    } else if (id === 2) {
      // Kira's flared courier case has folded white fins.
      g.rim = 2.5
      for (let j = 0; j < 3; j++) {
        const a = 24 - j * 3
        g.panel(
          pearl,
          [s * 9, a, badge - 1.6],
          [s * (20.6 - j * 2.31), a + 3, badge - 1.31],
          [s * (18.7 - j * 2.11), a + 0.16, badge - 1.36],
          [s * 9, a - 2.13, badge - 1.64]
        )
      }
      g.rim = 0.94
      g.line(
        metal,
        [
          [s * 4, 2.53, badge],
          [s * 10, 3.11, badge - 0.81],
          [s * 15.1, 8.1, badge + 1.11],
        ],
        0.73
      )
    } else {
      // Vega's fast rope and a compact radio.
      g.rim = 1.26
      if (s > 0) {
        for (let i = 0; i < 5; i++) {
          const loop = Array.from(
            { length: 19 },
            (_, j) =>
              [x + Math.cos((j * tau) / 18) * 3, 13.71 + Math.sin((j * tau) / 18) * 9.13, badge + 1.47 - 0.66 * i] as V
          )
          g.line(i % 2 ? safety : yellow, loop, 0.64)
        }
        g.line(
          ink,
          [
            [9.1, 16, badge - 2.4],
            [15.8, 16, badge - 2.46],
          ],
          1.61
        )
      } else {
        g.gem(ink, [x, 20.56, badge + 2], 3.56, 7.41, 3.34)
        for (let j = 0; j < 6; j++)
          g.line(
            steel,
            [
              [x - 2, 18.61 + j, badge - 1.21],
              [x + 2, 18.61 + j, badge - 1.21],
            ],
            0.23
          )
        g.line(
          black,
          [
            [x - 1, 24, badge],
            [x - 3, 41, badge - 2],
          ],
          0.49
        )
        g.rim = 2
        g.gem(bright, [x - 3, 41, badge - 2], 0.91)
      }
    }
  }
  g.rim = 0.93
  g.line(
    ink,
    [
      [-9, 31, z - 3.2],
      [-7, 34, z - 3.61],
      [7, 34, z - 3.61],
      [9, 31, z - 3.2],
    ],
    1.08
  )
  g.line(
    strap,
    [
      [-7.6, 5.93, badge],
      [7.6, 5.93, badge],
    ],
    2.35
  )
  g.rim = 2
  for (let i = 0; i <= id; i++)
    g.line(
      pearl,
      [
        [(i - id * 0.5) * 3.11 - 1, 4.65, badge - 2.16],
        [(i - id * 0.5) * 3.11 + 1, 7.31, badge - 2.16],
      ],
      0.76
    )
}

function limbs(g: Pattern, id: number, body: Body) {
  const w = id === 1 ? 1.2 : 1
  for (const { s, shoulder, elbow, knee, ankle } of body.limbs) {
    g.at(shoulder)
    g.rim = 0.81
    g.loft(
      cloth[id],
      [
        [-16.11, 8.16 * w, 8.36 * w],
        [-7.76, 9.02 * w, 9.21 * w],
        [-4.53, 8.68 * w, 9 * w],
      ],
      14
    )
    for (const y of [-12.44, -9.16]) {
      g.rim = 2
      g.loft(
        pearl,
        [
          [y, 9.07 * w, 9.5 * w],
          [y + 1.42, 9.13 * w, 9.47 * w],
        ],
        14
      )
    }
    g.at(elbow)
    g.rim = 0.91
    g.loft(
      strap,
      [
        [-24, 5.86 * w, 6 * w],
        [-20, 6.44 * w, 6.7 * w],
        [-12, 7.18 * w, 7.21 * w],
      ],
      14,
      0.8
    )
    g.gem(metal, [s * 6.01 * w, -17, 0.2], 2.96, 5.52, 4)
    g.rim = 2
    g.line(
      pearl,
      [
        [s * 7.31 * w, -20, 0.23],
        [s * 8.46 * w, -16, 0.11],
        [s * 7.88 * w, -13, 0.21],
      ],
      1.06
    )
    g.at(knee)
    g.rim = 0.73
    g.loft(
      dark,
      [
        [-36, 5.78 * w, 6.23 * w],
        [-27, 6.9 * w, 7.56 * w],
        [-17, 7.71 * w, 8.72 * w],
      ],
      14
    )
    g.rim = 2
    for (const y of [-31, -27])
      g.loft(
        pearl,
        [
          [y, 7.22 * w, 7.71 * w],
          [y + 1.39, 7.34 * w, 7.76 * w],
        ],
        14
      )
    g.at(ankle)
    g.line(
      pearl,
      [
        [-5, 1, -7.41],
        [0, 1, -9.34],
        [5, 1, -7.4],
      ],
      0.82
    )
  }
}

export function outfit(mesh: SkinnedMesh, id: number, body: Body) {
  const scale = mesh.scale.clone()
  mesh.scale.setScalar(1)
  mesh.skeleton.pose()
  body.root.updateMatrixWorld(true)
  const g = new Pattern(mesh.skeleton.bones)
  vest(g, id, body)
  rescuePack(g, id, body)
  limbs(g, id, body)
  const kit = g.finish()
  const combined = mergeGeometries([mesh.geometry, kit])
  kit.dispose()
  mesh.scale.copy(scale)
  return combined
}
