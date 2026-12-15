import { type BufferGeometry, type SkinnedMesh } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { crest, enamel } from './ring-cast-shift'
import { detail } from './ring-cast-detail'
import { Pattern, black, ink, pearl, steel, silver, tau, type V } from './actors-mesh'
import type { Body } from './actors-motion'

const ice = 0x9ffffe,
  jade = 0x00e1d7,
  blue = 0x116c94,
  red = 0xf53c42
const yellow = 0xffbb33,
  brass = 0xb45523,
  graphite = 0x363149
const candy = 0xff3196,
  wine = 0x802557

// The gauntlet hubs and ankle couplings leave the bend of the elbow and
// ankle clear. Each section follows its own joint, including the knuckles.
function hub(g: Pattern, s: number, x: number, y: number, z: number, r: number, light: number, caseColor = steel) {
  const disc = (color: number, depth: number, rad: number) => {
    const point = (u: number, v: number): V => [
      s * (x + depth + (0.97 - v * v) * 0.62),
      y + rad * v * Math.cos(u * tau),
      z + rad * v * Math.sin(u * tau),
    ]
    g.patch(color, 14, 2, point)
  }
  g.gem(ink, [x * s, y, z], r * 0.41, r * 1.1, r * 1.1)
  disc(caseColor, r * 0.38, r)
  disc(ink, r * 0.48, r * 0.81)
  g.rim = 2
  disc(light, r * 0.5, r * 0.65)
  g.rim = 1
  disc(black, r * 0.56, r * 0.4)
  disc(pearl, r * 0.62, r * 0.16)
}
function vega(g: Pattern, r: Body) {
  // Twin tails anchor at the headphones rather than the chest, so the turn
  // of her head leads the fabric on a crescent kick.
  g.at(r.locks)
  for (const s of [-1, 1]) {
    const path = (u: number, v: number, lift = 0): V => [
      s * (5 + 14 * u) + Math.sin(7 * u) * 2.6,
      -7 + Math.sin(u * 6.8 + s) * 6 - u * 18 + v * 5 + lift,
      -10 - u * (s === 1 ? 52 : 39) + v * 4,
    ]
    g.patch(blue, 14, 2, path)
    g.patch(jade, 14, 1, (u, v) => path(u, 0.3 + 0.72 * v, 0.28))
    g.patch(ice, 13, 1, (u, v) => path(0.12 + u * 0.88, 0.8 + v * 0.23, 0.49))
  }
  for (const { s, elbow, wrist, knee, ankle, hip } of r.limbs) {
    g.at(elbow)
    g.loft(
      ink,
      [
        [-24, 5.1, 5.5],
        [-19.8, 7.3, 7.2],
        [-8, 8.1, 7.8],
        [-1, 7.6, 7.1],
      ],
      10,
      0.72
    )
    g.loft(
      blue,
      [
        [-21, 7.36, 7.61],
        [-14, 8.03, 8.19],
        [-6, 8.38, 8],
      ],
      10,
      0.7
    )
    for (const y of [-20, -16.3]) {
      g.rim = 1.84
      g.loft(
        y === -20 ? ice : jade,
        [
          [y, 8, 8],
          [y + 1.62, 8.28, 8.36],
        ],
        10,
        0.74
      )
    }
    g.rim = 1
    g.panel(silver, [s * 6, -20, -6.2], [s * 8.6, -7, -4.8], [s * 8.1, 5, -12], [s * 7, -10, -10])
    g.line(
      ice,
      [
        [s * 6.4, -20, -6.1],
        [s * 8.2, -8, -10.9],
        [s * 8.3, 5, -12],
      ],
      [0.17, 1.25, 0.04]
    )
    hub(g, s, 7.25, -8.4, 0.74, 5.7, jade, pearl)
    g.at(wrist)
    g.gem(blue, [s * 3, -4.4, 0], 2.7, 4.2, 5.16)
    for (let i = 0; i < 3; i++) g.gem(ice, [s * 5.25, -5.7, 2.38 * (i - 1)], 0.95, 1.14, 1.07, 5)
    g.at(hip)
    g.line(
      blue,
      [
        [s * 9.1, -3, 3.8],
        [s * 9.3, -17, 4],
        [s * 7.5, -36, 2],
      ],
      [1.6, 1.6, 0.6]
    )
    g.line(
      ice,
      [
        [s * 10.1, -6, 3],
        [s * 10.35, -14, 3.1],
        [s * 7.7, -34, 3],
      ],
      [1.13, 1.07, 0.15]
    )
    g.at(knee)
    g.loft(
      blue,
      [
        [-36, 5.76, 6.12],
        [-28, 7.1, 7.3],
        [-13, 8.41, 8.8, -1],
        [-7.4, 7.3, 8.34, -0.5],
      ],
      9,
      0.73
    )
    g.line(
      black,
      [
        [s * 4.3, -33, 4.2],
        [s * 6.4, -17, 6.3],
        [s * 6.1, -7.3, 6.07],
      ],
      [2.6, 2.9, 1.41]
    )
    g.line(
      jade,
      [
        [s * 4.3, -33, 6.1],
        [s * 6.6, -17, 8.4],
        [s * 6.1, -7.3, 7.58],
      ],
      [0.68, 1.41, 0.84]
    )
    g.gem(black, [0, -0.8, 8], 7.23, 7, 3)
    g.line(
      red,
      [
        [-6.3, 1.1, 9.1],
        [0, -3.3, 11.1],
        [6.3, 1.1, 9.1],
      ],
      [1.04, 2.66, 1.04]
    )
    g.line(
      ice,
      [
        [s * 7.4, -7.3, 4.8],
        [s * 8.9, -12, -1],
        [s * 6.4, -30, -7.14],
      ],
      [0.18, 1.15, 0.42]
    )
    g.at(ankle)
    hub(g, s, 5.62, 1.3, -0.08, 4.5, jade)
    g.line(
      blue,
      [
        [s * 5.4, -4.34, 14],
        [s * 6.8, -4.18, -0.4],
        [s * 5.6, -2.1, -7.7],
      ],
      [1.3, 1.78, 1.05]
    )
    g.line(
      ice,
      [
        [s * 5.7, -5.1, 15],
        [s * 7.54, -4.72, -0.4],
        [s * 6.7, -2.4, -7.96],
      ],
      [0.46, 0.83, 0.4]
    )
  }
}
function ruslan(g: Pattern, r: Body) {
  for (const { s, shoulder, elbow, wrist, knee } of r.limbs) {
    g.at(shoulder)
    // A broad left pauldron and a smaller exposed right shoulder.
    if (s < 0) {
      g.loft(
        black,
        [
          [-11, 11.14, 11.4],
          [-6, 12.7, 13.2],
          [4, 12.9, 13.23],
          [10, 9, 10],
          [12, 5, 6],
        ],
        9,
        0.72
      )
      g.loft(
        brass,
        [
          [1, 13.1, 13.6],
          [5, 13.2, 13.54],
          [11, 8.4, 8.9],
        ],
        9,
        0.72
      )
      g.loft(
        yellow,
        [
          [4, 13.49, 13.97],
          [6, 13.38, 13.55],
          [11.3, 8.5, 9.1],
        ],
        9,
        0.74
      )
      for (let j = 0; j < 3; j++)
        g.line(
          j ? yellow : pearl,
          [
            [s * 12.23, -4 - j, 6 - j * 4],
            [s * 13.9, 0.75, 2 - j * 4],
          ],
          [1.2, 0.96]
        )
    } else hub(g, s, 10, -7, 0, 6.5, yellow)
    g.at(elbow)
    g.loft(
      ink,
      [
        [-25, 7.8, 8.1],
        [-19, 9.74, 9.9],
        [-8.3, 10.46, 10.2],
        [-4.8, 9.5, 9.54],
        [-2.2, 6.8, 7.8],
      ],
      10,
      0.65
    )
    g.loft(
      brass,
      [
        [-23, 9.66, 9.6],
        [-20, 10.12, 10.01],
        [-8.7, 10.9, 10.63],
      ],
      10,
      0.62
    )
    g.loft(
      yellow,
      [
        [-21, 10.6, 10.42],
        [-14.8, 10.9, 10.79],
      ],
      10,
      0.62
    )
    for (let j = 0; j < 4; j++) {
      const z = 6 - j * 4
      g.line(
        graphite,
        [
          [s * 8.6, -22, z],
          [s * 11.39, -16, z],
          [s * 10.9, -7, z],
          [s * 8, -3, z],
        ],
        [1.34, 1.77, 1.76, 1.53]
      )
      g.line(
        j ? yellow : pearl,
        [
          [s * 12.8, -16, z],
          [s * 12.1, -7, z],
        ],
        0.6
      )
    }
    g.gem(ink, [0, -5, -9.6], 5.81, 10.6, 3.9)
    g.line(
      steel,
      [
        [0, -11, -13],
        [0, -0.2, -13],
        [0, 6, -9],
      ],
      [3.5, 4.06, 2.12],
      [0, 0, 1],
      0.46
    )
    hub(g, s, 12, -14, -0.27, 5.18, 0xff7822)
    g.at(wrist)
    g.loft(
      black,
      [
        [-9.1, 4.97, 6],
        [-5, 6.3, 7.8],
        [1, 6.4, 7.4],
      ],
      8,
      0.63
    )
    for (let j = 0; j < 4; j++) {
      const z = (j - 1.5) * 3.2
      g.line(
        j === 2 ? pearl : yellow,
        [
          [s * 2, -10, z],
          [s * 6.6, -7, z],
          [s * 6.1, -2, z],
        ],
        [1.11, 1.68, 1.35]
      )
    }
    g.at(knee)
    g.loft(
      black,
      [
        [-28, 7.21, 7.54],
        [-14, 8.78, 9.45, -1.62],
        [-7, 8.4, 9.41, -0.69],
      ],
      10,
      0.73
    )
    g.loft(
      yellow,
      [
        [-17, 8.86, 9.74, -1.3],
        [-14, 9.19, 10.21, -1.23],
      ],
      10,
      0.63
    )
    g.loft(
      brass,
      [
        [-22.3, 8.47, 8.75, -1.3],
        [-19, 8.66, 9.46, -1.36],
      ],
      10,
      0.63
    )
    hub(g, s, 6.32, -0.1, 2.8, 5.47, yellow)
    g.line(
      steel,
      [
        [s * 3, -25, 7.4],
        [s * 4, -6, 9.01],
        [s * 4, 4, 8.74],
      ],
      [2.87, 4.57, 3.23],
      [0, 0, 1],
      0.51
    )
  }
}
function kira(g: Pattern, r: Body) {
  for (const { s, shoulder, elbow, wrist, knee, ankle } of r.limbs) {
    g.at(shoulder)
    g.loft(
      pearl,
      [
        [-15, 8.41, 8.47],
        [-12.56, 8.72, 8.86],
      ],
      10
    )
    g.at(elbow)
    g.loft(
      wine,
      [
        [-24, 4.76, 5.5],
        [-17, 6, 6.5],
        [-4.3, 7.17, 7.09],
      ],
      10
    )
    g.loft(
      silver,
      [
        [-14, 6.83, 6.76],
        [-8.67, 7.42, 7.43],
      ],
      10,
      0.79
    )
    g.loft(
      pearl,
      [
        [-19.66, 5.98, 6.49],
        [-16.29, 6.48, 6.37],
      ],
      10
    )
    hub(g, s, 6.29, -10.95, 0, 4.13, candy, pearl)
    g.at(wrist)
    g.gem(candy, [s * 2.7, -4.2, 0], 2.7, 3.8, 4.9)
    g.line(
      pearl,
      [
        [s * 4, -3.3, -3],
        [s * 5.3, -6, 0],
        [s * 4, -3.3, 3],
      ],
      0.71
    )
    g.at(knee)
    g.loft(
      silver,
      [
        [-36, 5.81, 6.72],
        [-30, 6.61, 7.26],
        [-13, 7.62, 8.75, -1.08],
        [-5, 7.66, 8.5, -0.34],
      ],
      10,
      0.67
    )
    g.line(
      pearl,
      [
        [0, -33.5, 6],
        [0, -16, 7.45],
        [0, -7, 7.53],
      ],
      [3.48, 5.1, 4.53],
      [0, 0, 1],
      0.38
    )
    g.gem(wine, [0, -1.5, 7.7], 6.1, 7.19, 3.15)
    g.line(
      pearl,
      [
        [-4.2, -0.33, 9.63],
        [0, -3.8, 11],
        [4.2, -0.33, 9.63],
      ],
      [1.84, 2.15, 1.84]
    )
    g.line(
      candy,
      [
        [s * 5, -33, 4],
        [s * 7.96, -17, 3.14],
        [s * 6.14, 2.1, 5.61],
      ],
      [0.34, 1.62, 0.91]
    )
    for (let k = 0; k < 2; k++) {
      const y = -15 - k * 6.8
      g.panel(
        k ? candy : wine,
        [s * 7.56, y, 2],
        [s * 7.47, y - 7, -3],
        [s * 8.4, y + 1, -13],
        [s * 8.5, y + 7, -19]
      )
      g.line(
        k ? pearl : candy,
        [
          [s * 8.3, y - 0.11, -1],
          [s * 8.4, y + 7, -19],
        ],
        [1.39, 0.12]
      )
    }
    g.at(ankle)
    hub(g, s, 5.51, 1.8, -2, 4.97, candy, pearl)
    g.line(
      candy,
      [
        [s * 5.1, -4.44, 15.2],
        [s * 6.9, -4.58, 2],
        [s * 5.03, -4, -7.2],
      ],
      [0.7, 1.2, 0.8]
    )
  }
}

// Pattern is evaluated in the skeleton's bind coordinates. Merge once so
// the whole rig, including articulated armour, remains a single colour pass.
export function kit(mesh: SkinnedMesh, id: number, body: Body, shift = 0): BufferGeometry {
  const scale = mesh.scale.clone()
  mesh.scale.setScalar(1)
  mesh.skeleton.pose()
  body.root.updateMatrixWorld(true)
  const g = new Pattern(mesh.skeleton.bones)
  if (shift) crest(g, body, id, shift)
  else {
    ;[vega, ruslan, kira][id](g, body)
    detail(g, id, body)
  }
  const geometry = g.finish()
  const combined = mergeGeometries([mesh.geometry, geometry])
  if (shift) enamel(combined, id, shift)
  geometry.dispose()
  mesh.scale.copy(scale)
  return combined
}
