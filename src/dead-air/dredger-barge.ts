import type * as T from 'three'
import {
  Forge,
  TAU,
  alarm,
  anchor,
  art,
  chrome,
  cold,
  color,
  glass,
  grid,
  iron,
  lacquer,
  light,
  plate,
  porcelain,
  serial,
  sides,
  stair,
  stripes,
  vent,
  warm,
  windows,
  type Vec,
} from './dredger-forge'
import { bodywork } from './dredger-enamel'

const { ink, tar, midnight, ash, steel, cream, dust, red, orange, oil, gold } = color
const deck = art(7),
  hull = art(1, 0x186c76),
  turquoise = art(1, 0x4ab6ae),
  rope = 0xc99a67
const coral = light(0xff4952),
  pearl = light(0xffcb79),
  green = light(0x54f1a4)

// A proper toroidal ring, with a different material for each of the four
// painted sectors of the lifebuoy. The same lathe cuts the rubber fenders.
function torus(f: Forge, x: number, y: number, z: number, r: number, section: number, rescue = false) {
  const n = rescue ? 24 : 14
  const p = (a: number, b: number): Vec => {
    const d = r + section * Math.cos((b * TAU) / 6)
    return [x + Math.cos((a * TAU) / n) * d, y + Math.sin((a * TAU) / n) * d, z + Math.sin((b * TAU) / 6) * section]
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 6; j++) {
      const tint = rescue ? (i % 6 < 2 ? cream : orange) : j % 2 ? tar : ink
      f.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), tint)
    }
}

// Mooring lines do not move at the two bollards of the quay. The working
// end of each cable passes behind a tyre to hide the short vertical travel.
function mooring(f: Forge) {
  f.joint()
  for (const d of sides) {
    const x = d * 3.911
    f.drum(x, 0.032, 3.51, 0.161, 0.221, ink, 8)
    f.drum(x, 0.226, 3.51, 0.11, 0.297, chrome, 9)
    f.drum(x, 0.497, 3.51, 0.167, 0.093, iron, 10)
    f.drum(x, 0.583, 3.51, 0.159, 0.033, orange, 10)
    for (const k of sides) {
      f.wire(
        [
          [d * 3.274, 0.936, 1.49],
          [d * 3.341, 0.933, 1.995],
          [d * 3.573, 0.491, 2.411],
          [x + k * 0.108, 0.282, 3.331],
          [x + k * 0.11, 0.362, 3.551],
          [x, 0.38, 3.645],
        ],
        0.032,
        rope,
        6
      )
    }
  }
}

function pontoons(f: Forge) {
  f.loft(
    [
      [-0.296, 7.99, 3.233, 0.484],
      [0.097, 8.579, 3.755, 0.549],
      [0.661, 8.914, 3.923, 0.581],
      [0.822, 9.041, 4.031, 0.699],
    ],
    [dust, hull, cream]
  )
  f.loft(
    [
      [0.797, 9.071, 4.045, 0.634],
      [0.891, 9.042, 4.064, 0.617],
    ],
    ink
  )
  f.loft(
    [
      [0.886, 8.871, 3.889, 0.587],
      [0.923, 8.874, 3.88, 0.587],
    ],
    deck
  )
  for (const d of sides) {
    const z = 1.871 * d
    f.front(0, 0.248, d * 1.98, d * 7.649, 0.073, orange)
    f.front(0, 0.662, d * 2.013, d * 7.552, 0.044, cold)
    for (let i = 0; i < 5; i++) {
      const x = -3.298 + i * 1.615
      f.box(x, 0.885, z, 0.081, 0.608, 0.081, steel)
      f.box(x, 1.449, z, 0.136, 0.075, 0.114, ink)
      if (i < 4 && (d < 0 || i !== 1)) f.tube([x, 1.447, z], [x + 1.615, 1.447, z], 0.032, chrome)
      if (i % 2 === 0) {
        f.at(x, 0.485, 2.069 * d, 0, d === 1 ? 0 : Math.PI, -0.25 * d, () => {
          f.tube([0, 0.148, 0.014], [0.014, 0.548, -0.197], 0.041, rope)
          torus(f, 0, 0, 0, 0.261, 0.098)
        })
      }
    }
    for (const x of [-3.76, 3.743]) {
      f.drum(x, 0.899, d * 1.273, 0.143, 0.111, ash)
      f.drum(x, 0.959, d * 1.273, 0.081, 0.196, ink)
      f.tube([x - 0.194, 1.134, d * 1.273], [x + 0.196, 1.134, d * 1.273], 0.049, steel)
    }
    f.wire(
      [
        [d * 3.167, 1.452, 1.861],
        [d * 4.116, 1.459, 1.31],
        [d * 4.116, 1.461, -1.319],
        [d * 3.167, 1.452, -1.861],
      ],
      0.032,
      chrome
    )
    f.tube([d * 4.117, 0.897, d * 1.259], [d * 4.117, 1.451, d * 1.259], 0.041, chrome)
    f.side(d * 4.442, 0.263, 0, d * 1.552, 0.231, stripes)
    f.side(d * 4.522, 0.689, 0, d * 1.937, 0.137, red)
  }
  f.front(-2.187, 0.209, 2.026, 0.556, 0.459, serial)
  for (let i = 0; i < 3; i++) {
    const x = 0.661 + i * 0.866
    f.dial(x, 0.441, 1.958, 0.157, 0.051, cream, 12)
    f.dial(x, 0.441, 2.014, 0.116, 0.017, i === 1 ? cold : ink, 12)
  }
  // Stacked crates, a rope reel and a folding boarding ladder.
  f.box(-3.747, 0.928, -0.641, 0.641, 0.464, 0.836, deck, 0.098)
  f.box(-3.747, 1.381, -0.626, 0.544, 0.376, 0.711, turquoise, 0.067)
  f.drum(-3.731, 0.916, 0.679, 0.421, 0.092, iron, 13)
  f.drum(-3.731, 1.019, 0.679, 0.288, 0.419, rope, 11)
  for (let j = 0; j < 5; j++) f.drum(-3.731, 1.091 + j * 0.066, 0.679, 0.301, 0.021, oil, 12)
  f.drum(-3.731, 1.43, 0.679, 0.415, 0.052, iron, 12)
  f.front(-0.883, 0.083, 2.057, 0.412, 0.863, stair)
  for (const d of sides)
    f.wire(
      [
        [-0.883 + d * 0.217, 0.166, 2.078],
        [-0.883 + d * 0.217, 1.064, 2.078],
        [-0.883 + d * 0.217, 1.119, 1.901],
      ],
      0.034,
      chrome
    )
}

function cabin(f: Forge, ship: T.Object3D) {
  const door = f.joint(ship)
  f.use(ship)
  f.at(-1.298, 0.925, -0.232, 0, 0, 0, () => {
    f.box(0, 0, 0, 4.082, 1.983, 2.625, hull, 0.139)
    f.box(0, 0.113, 0.034, 4.117, 0.507, 2.663, deck, 0.112)
    f.box(0, 0.618, 0.035, 4.14, 1.282, 2.668, porcelain, 0.161)
    f.box(0, 1.933, 0, 4.476, 0.161, 3.04, ink, 0.178)
    f.box(0, 2.077, 0, 4.448, 0.095, 3.021, turquoise, 0.163)
    f.box(0, 1.902, 1.499, 3.957, 0.056, 0.104, pearl)
    f.box(0, 1.902, -1.499, 3.957, 0.056, 0.104, cold)
    f.front(0.117, 0.439, -1.386, -3.246, 1.298, windows)
    f.side(-2.086, 0.752, 0, -1.993, 0.926, glass)
    f.side(2.086, 0.752, 0, 1.944, 0.931, windows)
    f.side(-2.084, 0.156, 0, -1.791, 0.396, vent)
    for (const [x, w] of [
      [-1.304, 1.023],
      [1.281, 1.144],
    ]) {
      f.box(x, 0.78, 1.395, w + 0.132, 0.977, 0.099, ink, 0.024)
      f.front(x, 0.831, 1.457, w, 0.856, windows)
      f.box(x, 0.705, 1.426, w + 0.186, 0.114, 0.238, oil, 0.011)
      f.front(x, 0.316, 1.397, w * 0.872, 0.207, vent)
      f.box(x, 0.236, 1.415, w * 0.963, 0.079, 0.031, cream)
    }
    f.box(0.018, 0.04, 1.422, 1.021, 1.823, 0.177, ink, 0.053)
    f.front(0.018, 0.103, 1.518, 0.891, 1.711, art(6, 0xffffff, 5))
    f.use(door)
    f.box(0.011, 0.076, 1.508, 0.878, 1.708, 0.141, turquoise, 0.037)
    f.dial(0.018, 1.259, 1.583, 0.312, 0.049, chrome, 14)
    f.dial(0.018, 1.259, 1.636, 0.244, 0.056, warm, 14)
    f.dial(0.018, 1.259, 1.696, 0.186, 0.018, glass, 14)
    f.front(0, 0.149, 1.586, 0.673, 0.478, deck)
    f.dial(0.281, 0.806, 1.587, 0.063, 0.078, chrome, 9)
    f.tube([0.281, 0.806, 1.684], [0.069, 0.806, 1.684], 0.029, gold)
    f.use(ship)
    f.box(0.013, 0.029, 1.568, 1.156, 0.128, 0.421, oil, 0.018)
    f.top(0.013, 0.161, 1.562, 0.919, 0.211, stripes)
    f.box(-0.678, 1.349, 1.487, 0.296, 0.416, 0.082, iron)
    f.front(-0.673, 1.41, 1.538, 0.22, 0.306, art(11))
    f.box(0.632, 1.486, 1.528, 0.121, 0.121, 0.077, coral)
    // The rope around the life ring is led through four keeper straps.
    torus(f, -1.412, 0.691, 1.744, 0.367, 0.109, true)
    f.wire(
      [
        [-1.765, 0.722, 1.774],
        [-1.754, 1.074, 1.766],
        [-1.378, 1.187, 1.667],
        [-0.963, 0.986, 1.773],
        [-0.971, 0.665, 1.736],
      ],
      0.021,
      rope
    )
    f.wire(
      [
        [-1.403, 1.122, 1.684],
        [-1.406, 1.711, 1.491],
        [-1.406, 1.818, 1.372],
      ],
      0.027,
      tar
    )
    // Basil by the cabin window.
    for (let j = 0; j < 3; j++) {
      const x = 0.976 + 0.273 * j
      f.drum(x, 0.81, 1.482, 0.071, 0.151, j === 1 ? cream : orange, 8, 0.112)
      for (let k = 0; k < 6; k++) {
        const a = (k * TAU) / 6 + j
        f.tube(
          [x, 0.931, 1.483],
          [x + 0.134 * Math.cos(a), 1.136 + 0.062 * Math.sin(k * 57), 1.483 + 0.118 * Math.sin(a)],
          0.064,
          k % 2 ? 0x317c61 : 0x9ba741,
          5,
          0.008
        )
      }
    }
    // A long-wave receiver and hand lever on the roof.
    for (const x of [-1.273, 0]) {
      f.box(x, 2.183, -0.208, 1.144, 0.139, 1.779, plate)
      f.top(x, 2.331, -0.208, 1.042, 1.698, art(14))
    }
    f.box(0.914, 2.176, 0.788, 0.744, 0.52, 0.554, turquoise, 0.046)
    f.front(0.921, 2.273, 1.088, 0.612, 0.322, grid)
    f.drum(1.583, 2.051, -1.009, 0.187, 0.736, chrome, 10)
    f.drum(1.583, 2.733, -1.009, 0.138, 0.584, ink, 9)
    f.drum(1.583, 3.237, -1.009, 0.214, 0.221, steel, 10)
    f.drum(1.583, 3.209, -1.009, 0.156, 0.101, coral, 10)
    f.box(0.008, 2.171, 1.282, 1.47, 0.489, 0.141, ink, 0.061)
    f.front(0.008, 2.201, 1.37, 1.319, 0.434, art(11, 0xffffff, 5))
    // Halyard hooks and two old repair tags on the cabin fascia.
    for (const d of sides) {
      f.box(1.913 * d, 0.159, 1.392, 0.069, 1.714, 0.054, oil)
      f.dial(1.914 * d, 1.779, 1.427, 0.053, 0.041, chrome, 6)
    }
    f.box(-1.734, 1.452, 1.485, 0.169, 0.241, 0.046, ink)
    f.front(-1.734, 1.493, 1.511, 0.129, 0.15, serial)
    f.box(1.806, 0.77, 1.483, 0.098, 0.271, 0.093, red)
  })
  return door
}
function bistro(f: Forge, ship: T.Object3D) {
  const sugar = f.joint(ship)
  f.use(ship)
  // Two enamel cups, saucers, the kettle and Vera's teaspoon.
  f.at(2.437, 0.928, 0.694, 0, 0, 0, () => {
    f.drum(0, 0, 0, 0.261, 0.093, ink, 10)
    f.drum(0, 0.053, 0, 0.057, 0.69, chrome, 9)
    f.drum(0, 0.723, 0, 0.593, 0.079, oil, 16)
    f.drum(0, 0.805, 0, 0.552, 0.018, cream, 16)
    for (const d of sides) {
      f.drum(d * 0.322, 0.834, 0.137, 0.14, 0.026, steel, 12)
      f.drum(d * 0.325, 0.865, 0.137, 0.079, 0.139, d === 1 ? 0xe04832 : 0x257d81, 11, 0.084)
      f.drum(d * 0.325, 0.988, 0.137, 0.087, 0.033, cream, 12)
      f.drum(d * 0.325, 1.007, 0.137, 0.064, 0.017, oil, 11)
      if (d === 1)
        f.wire(
          [
            [d * 0.381, 0.982, 0.137],
            [d * 0.465, 0.971, 0.137],
            [d * 0.465, 0.915, 0.137],
            [d * 0.38, 0.911, 0.137],
          ],
          0.012,
          cream
        )
      f.drum(d * 0.855, 0, -0.061, 0.234, 0.071, iron, 12)
      f.drum(d * 0.855, 0.047, -0.061, 0.051, 0.451, chrome, 12)
      f.drum(d * 0.855, 0.496, -0.061, 0.291, 0.138, d === 1 ? turquoise : lacquer, 12)
      f.tube([d * 1.051, 0.473, -0.061], [d * 1.051, 1.007, -0.061], 0.036, chrome)
      f.box(d * 1.047, 0.931, -0.061, 0.112, 0.232, 0.512, d === 1 ? hull : dust, 0.048)
    }
    f.drum(0, 0.843, -0.234, 0.163, 0.181, chrome, 14, 0.132)
    f.drum(0, 1.014, -0.234, 0.164, 0.063, dust, 14, 0.094)
    f.wire(
      [
        [-0.132, 1.021, -0.231],
        [-0.147, 1.21, -0.239],
        [0.136, 1.21, -0.238],
        [0.136, 0.955, -0.234],
      ],
      0.026,
      ink
    )
    f.tube([0.073, 0.936, -0.234], [0.234, 1.069, -0.228], 0.074, chrome, 8, 0.036)
    f.tube([-0.116, 0.848, 0.191], [0.083, 0.848, 0.179], 0.012, chrome)
    f.drum(0.103, 0.842, 0.177, 0.034, 0.012, chrome, 9)
    f.drum(0, 0.841, 0.353, 0.108, 0.107, porcelain, 12, 0.092)
    f.drum(0, 0.941, 0.353, 0.112, 0.027, chrome, 12)
    f.drum(0, 0.964, 0.353, 0.088, 0.011, cream, 12)
    f.use(sugar)
    f.wire(
      [
        [0, 0.973, 0.35],
        [0.022, 1.142, 0.352],
        [0.078, 1.271, 0.338],
        [0.061, 1.431, 0.334],
      ],
      0.008,
      0x645337
    )
    for (let i = 0; i < 6; i++) {
      const sign = i % 2 ? 1 : -1,
        y = 1.147 + i * 0.041
      f.tube([0.04, y, 0.351], [0.058 + sign * 0.106, y + 0.082, 0.338], 0.004, 0x747646, 4)
      for (let j = 0; j < 3; j++)
        f.drum(0.052 + sign * (0.077 + j * 0.016), y + 0.061 + j * 0.014, 0.335, 0.017, 0.024, light(0x779eff), 6)
    }
    f.tube([0.044, 1.26, 0.352], [-0.103, 1.302, 0.394], 0.043, 0x9be466, 5, 0.004)
    f.use(ship)
  })
  f.drum(2.456, 0.96, 0.08, 0.048, 2.758, cream, 9)
  const parasol = f.joint(ship, 2.456, 3.745, 0.08)
  f.drum(0, -0.22, 0, 0.061, 0.356, ink)
  // The field of red cotton is divided into curved gores. Rib tips have
  // a little opposing rake so the silhouette stays scalloped at a distance.
  for (let i = 0; i < 10; i++) {
    const a = (TAU * i) / 10,
      b = (TAU * (i + 1)) / 10
    const point = (angle: number, r: number, y: number): Vec => [Math.cos(angle) * r, y, Math.sin(angle) * r]
    const p0 = point(a, 0.065, 0),
      p1 = point(a, 0.813, -0.127),
      p2 = point(a, 1.327, -0.533)
    const p3 = point(b, 0.065, 0),
      p4 = point(b, 0.813, -0.127),
      p5 = point(b, 1.327, -0.533)
    f.quad(p0, p1, p4, p3, i % 2 ? 0xff3439 : 0xbe1127)
    f.quad(p1, p2, p5, p4, i % 2 ? 0xf81d38 : 0xd3132a)
    f.quad(p2, point((a + b) * 0.5, 1.252, -0.661), point((a + b) * 0.5 + 0.004, 1.251, -0.659), p5, 0xc61128)
    f.wire([p0, p1, p2], 0.013, 0xff937d)
    f.tube([0, -0.233, 0], p1, 0.015, ink)
    f.drum(p2[0], -0.57, p2[2], 0.036, 0.051, pearl, 6)
  }
  return { parasol, sugar }
}
function spar(f: Forge, ship: T.Object3D) {
  f.use(ship)
  const x = -2.844,
    z = -0.579
  f.drum(x, 3.09, z, 0.132, 0.231, iron, 9)
  f.drum(x, 3.17, z, 0.056, 2.988, cream, 7)
  f.drum(x, 5.874, z, 0.098, 0.173, alarm, 7)
  f.drum(x, 6.016, z, 0.029, 0.691, steel, 6)
  f.box(x, 5.364, z, 2.114, 0.067, 0.123, steel)
  f.box(x, 5.51, z, 1.588, 0.037, 0.099, steel)
  f.box(x, 5.681, z, 1.147, 0.033, 0.068, ash)
  f.wire(
    [
      [x - 1.036, 5.364, z],
      [x - 0.273, 5.119, z],
      [x, 4.867, z],
      [x + 0.298, 5.119, z],
      [x + 1.021, 5.364, z],
    ],
    0.019,
    tar
  )
  f.wire(
    [
      [x, 5.218, z],
      [-0.236, 3.494, -1.199],
      [0.21, 3.132, -1.448],
    ],
    0.011,
    steel
  )
  f.drum(3.887, 0.936, 0.034, 0.047, 3.144, steel, 7)
  f.drum(3.887, 4.038, 0.034, 0.089, 0.147, cold, 8)
  const bulb = (i: number): Vec => {
    const u = i / 18
    return [x + (3.887 - x) * u, 4.824 - 0.804 * Math.sin(u * Math.PI) - u * 0.764, z + 0.609 * u]
  }
  for (let i = 0; i < 18; i++) {
    const p = bulb(i),
      q = bulb(i + 1)
    f.tube(p, q, 0.019, ink, 4)
    if (i === 0) continue
    f.drum(p[0], p[1] - 0.071, p[2], 0.04, 0.082, midnight, 6)
    f.drum(p[0], p[1] - 0.152, p[2], 0.064, 0.094, [warm, coral, cold, pearl, green][i % 5], 7, 0.047)
  }
  const pennant = f.joint(ship, x, 5.827, z)
  f.quad([0.011, -0.473, 0], [0.756, -0.312, 0], [0.977, 0.032, 0], [0.011, -0.021, 0], red)
  f.quad([0.727, -0.311, 0], [1.179, -0.416, 0.119], [0.955, -0.211, 0.113], [1.377, 0.054, 0.137], orange)
  f.front(0.338, -0.395, 0.018, 0.333, 0.326, anchor)
  const beacon = f.joint(ship, x, 6.12, z)
  f.drum(0, -0.013, 0, 0.221, 0.319, cold, 10)
  f.drum(0, 0.316, 0, 0.254, 0.067, chrome, 10)
  f.drum(0, -0.063, 0, 0.249, 0.077, ink, 10)
  const aerial = f.joint(beacon)
  for (const d of sides) f.ring(0, 0.204, 0, 0.548, 0.036, cold, 10, (d === 1 ? 0 : Math.PI) - 0.87, 1.74)
  return { beacon, pennant, aerial }
}

export function barge(scene: T.Scene) {
  const f = new Forge()
  mooring(f)
  const ship = f.joint()
  pontoons(f)
  const door = cabin(f, ship)
  const { parasol, sugar } = bistro(f, ship)
  const { beacon, pennant, aerial } = spar(f, ship)
  const shell = bodywork(scene, f, true)
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  return {
    update(time: number, night: number, berth = 0, keepsakes = 0) {
      const t = reduce ? 0 : time
      ship.position.y = 0.054 * Math.sin(t * 1.343)
      ship.rotation.z = 0.012 * Math.sin(t * 0.964)
      ship.rotation.x = 0.021 * Math.cos(t * 1.3)
      door.scale.setScalar(berth === 1 ? 0.0001 : 1)
      beacon.scale.setScalar(berth === 2 ? 1 : 0.0001)
      aerial.scale.setScalar(0.81 + ((t * 1.63) % 1))
      sugar.scale.setScalar(keepsakes & 4 ? 1 : 0.0001)
      parasol.rotation.z = 0.061 * Math.cos(t * 0.716)
      pennant.rotation.y = 0.28 * Math.sin(t * 3.122) + 0.04 * Math.sin(t * 2.452)
      shell.update(t, night, 0, false, time)
    },
    dispose: shell.dispose,
  }
}
