import type * as T from 'three'
import {
  alarm,
  chrome,
  cold,
  color,
  core,
  glass,
  grid,
  iron,
  lacquer,
  lamp,
  light,
  plate,
  porcelain,
  pulse,
  rivet,
  sides,
  stair,
  stencil,
  stencilWide,
  strip,
  stripes,
  TAU,
  vent,
  warm,
  windows,
  type Forge,
  type Vec,
} from './dredger-forge'

const { tar, ink, midnight, ash, steel, cream, red, oil, dust, orange, gold } = color
const half = Math.PI * 0.5

// The two caissons bear waterline markings. The piston rods continue up
// through the telescoping waist, so they stay seated as the hull heaves.
function caissons(f: Forge, foot: T.Object3D) {
  f.use(foot)
  f.loft(
    [
      [4.96, 4.52, 2.7, 0.45],
      [5.87, 6.41, 3.54, 0.87],
      [7.09, 5.72, 3.05, 0.51],
    ],
    [ink, iron]
  )
  f.loft(
    [
      [6.63, 3.65, 3.3, 0.73],
      [7.06, 5.71, 3.81, 0.61],
      [7.38, 5.03, 3.44, 0.63],
    ],
    [plate, ink]
  )
  f.drum(0, 6.86, 0, 1.76, 3.18, ink, 14, 1.35)
  for (let i = 0; i < 5; i++) {
    const y = 7.29 + i * 0.39,
      r = 1.79 - i * 0.043
    f.drum(0, y, 0, r, 0.22, i % 2 ? plate : chrome, 14)
    if (i === 1 || i === 3) f.drum(0, y + 0.184, 0, r - 0.04, 0.075, i === 1 ? cold : pulse, 14)
  }
  f.loft(
    [
      [4.91, 1.21, 0.64, 0.12, 0, 1.51],
      [6.79, 1.92, 0.81, 0.19, 0, 1.81],
      [7.12, 1.76, 0.59, 0.14, 0, 1.82],
    ],
    lacquer
  )
  f.box(0, 5.176, 2.007, 1.321, 1.515, 0.531, ink, 0.12)
  f.front(0, 5.256, 2.281, 1.025, 1.33, vent)
  f.front(0, 6.477, 2.292, 0.783, 0.073, warm)
  for (const d of sides) {
    const x = d * 2.82,
      z = 0.34 * d
    f.at(x, 0, z, 0, d * 0.161, 0, () => {
      f.loft(
        [
          [-0.62, 3.81, 5.84, 0.77, 0, 0.24],
          [0.64, 3.91, 5.66, 0.61, 0, 0.24],
          [1.51, 3.25, 4.67, 0.61, 0, 0.18],
        ],
        [iron, plate]
      )
      f.front(0, 0.27, 3.157, 2.1, 0.29, stripes)
      f.loft(
        [
          [1.1, 2.64, 3.21, 0.43],
          [3.57, 2.42, 2.94, 0.39],
          [4.19, 2.06, 2.27, 0.39],
        ],
        iron
      )
      f.loft(
        [
          [0.63, 2.72, 1.73, 0.344, 0, 1.64],
          [1.2, 2.76, 1.26, 0.27, 0, 2.12],
          [3.57, 2.26, 1.31, 0.27, 0, 1.71],
          [4.1, 1.69, 1.13, 0.19, 0, 1.449],
        ],
        [dust, lacquer, porcelain]
      )
      f.quad([-0.76, 1.35, 2.763], [0.76, 1.35, 2.763], [0.76, 3.27, 2.454], [-0.76, 3.27, 2.454], strip)
      f.at(0, 3.88, 0.17, 0, half, 0, () => {
        f.dial(0, 0, -1.47, 1.28, 3.08, ink, 10)
        for (const k of sides) {
          f.dial(0, 0, k * 1.52, 1.16, 0.19 * k, plate, 10)
          f.dial(0, 0, k * 1.71, 0.89, 0.16 * k, lacquer, 10)
          f.dial(0, 0, k * 1.87, 0.52, 0.11 * k, tar, 10)
          f.dial(0, 0, k * 1.99, 0.319, 0.08 * k, chrome, 8)
        }
      })
      f.loft(
        [
          [3.09, 2.051, 1.57, 0.35, 0, 1.36],
          [4.14, 2.22, 1.45, 0.38, 0, 1.52],
          [4.94, 1.88, 1.041, 0.28, 0, 1.27],
        ],
        [plate, iron]
      )
      f.front(0, 3.55, 2.283, 1.09, 0.47, tar)
      f.front(0, 3.666, 2.303, 0.93, 0.12, cold)
      f.loft(
        [
          [4.04, 1.83, 2.11, 0.36],
          [5.72, 2.23, 2.4, 0.42, -0.49 * d, -0.1],
          [6.51, 2.55, 2.74, 0.61, -0.58 * d, -0.04],
        ],
        [iron, plate]
      )
      f.tube([0.63 * d, 4.5, 1.39], [0.57 * d, 6.49, 1.06], 0.196, chrome, 9)
      f.tube([0.58 * d, 5.46, 1.231], [0.47 * d, 6.72, 0.96], 0.319, dust, 9)
      f.tube([1.37 * d, 1.1, -0.82], [1.19 * d, 3.81, -0.38], 0.23, chrome, 8)
      f.tube([1.54 * d, 1.1, -0.76], [1.36 * d, 2.8, -0.52], 0.33, oil, 8)
      f.trim(() => {
        for (const k of sides) {
          f.box(k * 1.22, 0.96, 2.18, 0.27, 0.68, 0.71, ink)
          f.box(k * 1.22, 1.419, 2.571, 0.235, 0.087, 0.07, warm)
          f.box(k * 0.943, 1.35, -1.73, 0.64, 1.661, 0.63, dust, 0.098)
          f.drum(k * 0.933, 2.83, -1.72, 0.248, 1.15, chrome, 7)
          f.wire(
            [
              [k * 0.51, 1.41, -2.14],
              [k * 1.031, 2.033, -2.33],
              [k * 1.216, 3.17, -2.09],
              [k * 1.04, 4.03, -1.26],
            ],
            0.099,
            tar,
            5
          )
          f.wire(
            [
              [k * 1.44, 0.61, 0.36],
              [k * 1.802, 1.34, 0.449],
              [k * 1.42, 2.116, 1.151],
              [k * 1.161, 3.05, 1.229],
            ],
            0.107,
            k < 0 ? oil : tar
          )
          for (let j = 0; j < 5; j++) f.side(k * 1.964, 0.065 + j * 0.122, 0, 0.74 - (j % 2) * 0.316, 0.064, cream)
        }
        f.front(0, 0.447, -2.704, -1.61, 0.24, stripes)
        f.box(0, 1.44, -1.671, 1.23, 2.19, 0.66, midnight, 0.104)
        f.front(0, 1.667, -2.02, -0.88, 1.427, stair)
        f.front(0, 4.36, -1.39, -1.13, 0.37, stencilWide)
      })
    })
    // Paired scuppers feed the visible streams underneath the pumps.
    f.dial(d * 2.34, 6.137, 1.103, 0.46, 0.441, midnight, 10)
    f.dial(d * 2.34, 6.137, 1.551, 0.334, 0.387, orange, 9)
    f.ring(d * 2.34, 6.137, 1.946, 0.259, 0.062, cold, 12)
    f.dial(d * 2.34, 6.137, 1.966, 0.202, 0.051, tar, 9)
    f.tube([d * 2.43, 6.7, 1.228], [d * 2.27, 10.104, 0.72], 0.292, chrome, 9)
    f.tube([d * 2.43, 6.49, 1.247], [d * 2.349, 7.98, 1.075], 0.406, midnight, 9, 0.384, true)
    f.tube([d * 2.246, 6.37, -1.39], [d * 1.889, 9.95, -0.815], 0.38, chrome, 8)
    f.trim(() => {
      f.wire(
        [
          [d * 1.24, 5.67, 1.62],
          [d * 1.09, 4.32, 0.37],
          [d * 0.63, 4.46, -1.04],
          [d * 0.71, 6.33, -1.78],
        ],
        0.159,
        tar
      )
      for (let j = 0; j < 3; j++) {
        const xx = 0.67 + j * 0.36
        f.wire(
          [
            [d * xx, 6.45, -1.62],
            [d * xx, 7.49, -2.05],
            [d * xx, 8.36, -2.04],
            [d * xx, 9.61, -1.41],
          ],
          0.116,
          j === 2 ? oil : ink
        )
      }
    })
  }
}

// An open bucket wheel forms a broken halo. Each tooth has two faces so
// the machine can also be identified from the far bank at night.
function sluice(f: Forge, hull: T.Object3D) {
  f.use(hull)
  f.box(0, 2.38, -1.136, 1.42, 3.46, 1.16, iron, 0.2)
  f.front(0, 4.383, -1.754, -0.974, 0.657, stripes)
  for (const d of sides) {
    f.tube([d * 1.669, 2.082, -1.211], [d * 0.546, 5.23, -1.46], 0.221, midnight, 7)
    f.tube([d * 1.327, 3.116, -1.279], [d * 0.915, 4.227, -1.378], 0.271, orange, 7)
  }
  const wheel = f.joint(hull, 0, 5.693, -1.837)
  wheel.scale.setScalar(1.093)
  const shell = Array.from({ length: 10 }, () => f.joint(wheel))
  f.use(wheel)
  const n = 20,
    angle = TAU / n
  f.dial(0, 0, -0.619, 0.91, 1.48, midnight, 12)
  f.dial(0, 0, -0.926, 1.107, 0.351, iron, 14)
  f.dial(0, 0, -0.94, 0.786, -0.081, dust, 14)
  f.ring(0, 0, -1.039, 0.714, 0.133, core, 18)
  f.dial(0, 0, -1.047, 0.333, -0.144, tar, 9)
  for (let i = 0; i < n; i++)
    f.at(0, 0, 0, 0, 0, i * angle, () => {
      f.use(wheel)
      const large = i % 5 === 0
      if (i % 2 === 0) {
        f.box(0, 0.66, 0, 0.307, 3.69, 0.212, iron)
        f.at(0, 1.079, 0, 0, 0, -0.25, () => f.box(0, 0.047, -0.134, 0.115, 3.36, 0.196, ash))
        f.front(0, 1.17, 0.109, 0.066, 2.42, pulse)
        f.front(0, 1.17, -0.109, 0.061, 2.42, pulse)
      }
      f.use(shell[i >> 1])
      const a = angle * 0.5
      const end = (r: number, z: number, dir: number): Vec => [dir * r * Math.sin(a), r * Math.cos(a), z]
      for (const dir of sides) {
        const zz = dir * 0.25
        f.quad(end(4.01, zz, -1), end(4.01, zz, 1), end(4.65, zz, 1), end(4.65, zz, -1), large ? plate : iron)
        f.quad(
          end(4.11, zz * 1.05, -1),
          end(4.11, zz * 1.05, 1),
          end(4.24, zz * 1.05, 1),
          end(4.24, zz * 1.05, -1),
          core
        )
      }
      for (const r of [4.01, 4.65]) {
        f.quad(end(r, -0.25, -1), end(r, -0.25, 1), end(r, 0.25, 1), end(r, 0.25, -1), r < 4.2 ? ash : ink)
      }
      f.use(wheel)
      for (const dir of sides) {
        const zz = dir * 0.176
        f.quad(end(3.627, zz, -1), end(3.627, zz, 1), end(3.861, zz, 1), end(3.861, zz, -1), tar)
        f.quad(
          end(3.693, zz * 1.08, -1),
          end(3.693, zz * 1.08, 1),
          end(3.777, zz * 1.08, 1),
          end(3.777, zz * 1.08, -1),
          pulse
        )
      }
      f.use(shell[i >> 1])
      const height = large ? 5.922 : i % 2 ? 5.264 : 4.927
      f.quad(
        [-0.38, 4.27, 0.29],
        [0.51, 4.29, 0.29],
        [0.254, height, 0.29],
        [-0.466, height - 0.074, 0.29],
        large ? porcelain : lacquer
      )
      f.quad(
        [-0.38, 4.27, -0.29],
        [0.51, 4.29, -0.29],
        [0.254, height, -0.29],
        [-0.466, height - 0.074, -0.29],
        large ? porcelain : lacquer
      )
      f.quad(
        [0.254, height, -0.29],
        [-0.466, height - 0.074, -0.29],
        [-0.466, height - 0.074, 0.29],
        [0.254, height, 0.29],
        steel
      )
      f.quad([0.51, 4.29, -0.29], [0.254, height, -0.29], [0.254, height, 0.29], [0.51, 4.29, 0.29], ink)
      f.quad(
        [-0.38, 4.27, -0.29],
        [-0.466, height - 0.074, -0.29],
        [-0.466, height - 0.074, 0.29],
        [-0.38, 4.27, 0.29],
        ink
      )
      f.front(-0.036, 4.437, 0.301, 0.51, 0.168, tar)
      f.front(-0.036, 4.488, 0.308, 0.32, 0.067, large ? lamp : pulse)
      if (large) {
        f.front(-0.11, 4.781, 0.302, 0.383, 0.718, strip)
        f.front(-0.125, 5.581, 0.302, 0.531, 0.164, lamp)
        f.front(-0.11, 4.781, -0.302, -0.383, 0.718, strip)
        f.front(-0.125, 5.581, -0.302, -0.531, 0.164, lamp)
      }
      f.trim(() => {
        for (const d of sides) {
          f.dial(d * 0.578, 4.342, 0.261, 0.071, 0.053, chrome, 6)
          f.front(0.01, 4.644, d * 0.305, 0.481, 0.072, ink)
        }
      })
    })
  return { wheel, shell }
}

function engine(f: Forge, hull: T.Object3D) {
  f.use(hull)
  f.loft(
    [
      [-1.983, 3.873, 3.26, 0.58],
      [-1.581, 4.641, 3.75, 0.61],
      [-0.42, 5.43, 4.079, 0.871],
      [1.615, 6.871, 4.364, 0.882],
      [2.198, 5.87, 3.75, 0.692],
    ],
    [midnight, plate, iron, ash]
  )
  f.loft(
    [
      [-1.4, 3.257, 3.768, 0.431],
      [-0.63, 5.625, 4.312, 0.867],
      [0.55, 6.633, 4.786, 1.191],
      [1.27, 6.84, 4.557, 0.956],
    ],
    [ink, lacquer, porcelain]
  )
  f.loft(
    [
      [1.256, 6.593, 4.643, 0.81],
      [1.594, 5.82, 4.38, 0.713],
      [2.244, 4.54, 4.12, 0.816],
    ],
    [ink, plate]
  )
  // Cavitation pump and exposed side plenums.
  f.dial(0, -0.604, 1.45, 1.579, 1.01, ink, 12)
  f.dial(0, -0.604, 2.445, 1.426, 0.176, plate, 12, 1.311)
  f.dial(0, -0.604, 2.623, 1.162, 0.109, tar, 14)
  f.ring(0, -0.604, 2.742, 1.103, 0.111, core, 24)
  f.dial(0, -0.604, 2.747, 0.841, 0.026, iron, 12)
  f.dial(0, -0.604, 2.797, 0.517, 0.089, ink, 12)
  f.ring(0, -0.604, 2.899, 0.427, 0.088, warm, 16)
  f.dial(0, -0.604, 2.906, 0.284, 0.071, midnight, 10)
  f.dial(0, -0.604, 2.983, 0.151, 0.093, cold, 8)
  f.front(0, -0.66, -2.278, -2.186, 1.438, vent)
  f.box(0, 1.92, -1.047, 2.424, 2.031, 1.314, ink, 0.25)
  for (const d of sides) {
    f.at(d * 2.146, 0, 2.16, 0, d * 0.303, 0, () => {
      f.loft(
        [
          [-1.177, 1.258, 0.778, 0.169],
          [-0.759, 1.454, 0.88, 0.14],
          [0.638, 1.63, 1.054, 0.191],
          [1.216, 1.47, 0.874, 0.133],
        ],
        [iron, porcelain, lacquer]
      )
      f.front(0, -0.628, 0.539, 1.089, 1.053, d < 0 ? vent : grid)
      for (let j = 0; j < 3; j++) {
        f.front((j - 1) * 0.321, -0.555, 0.556, 0.223, 0.071, j === 1 ? core : cold)
      }
      f.front(0, 0.723, 0.538, 1.002, 0.306, tar)
      f.front(0, 0.806, 0.546, 0.921, 0.091, lamp)
      f.front(0, -0.947, 0.494, 0.971, 0.154, stripes)
      f.trim(() => {
        for (let i = 0; i < 4; i++) {
          const x = d * 0.631
          f.dial(x, -0.581 + i * 0.364, 0.477, 0.047, 0.049, ink, 6)
        }
      })
    })
    f.at(d * 2.078, 0, -1.868, 0, Math.PI, 0, () => {
      f.box(0, -0.936, 0.041, 1.516, 2.691, 1.482, midnight, 0.284)
      f.front(0, -0.46, 0.794, 0.89, 1.33, vent)
      f.front(0, 1.029, 0.794, 0.87, 0.474, windows)
      f.front(0, -0.767, 0.794, 1.097, 0.161, pulse)
      f.box(0, -0.865, 0.743, 0.978, 0.11, 0.256, orange)
    })
    f.tube([d * 2.863, 0.914, 0.495], [d * 4.354, 1.261, 0.942], 0.936, tar, 10)
    f.tube([d * 3.292, 1.066, 0.653], [d * 4.073, 1.239, 0.878], 0.747, chrome, 10)
    f.wire(
      [
        [d * 2.869, 1.761, 0.286],
        [d * 3.44, 2.432, 0.61],
        [d * 4.21, 2.716, 1.021],
        [d * 4.34, 2.016, 1.239],
      ],
      0.144,
      tar,
      7
    )
    f.trim(() => {
      for (let j = 0; j < 4; j++) {
        const s = j * 0.148
        f.wire(
          [
            [d * (2.208 + s), -0.61, 1.892],
            [d * (2.343 + s), -1.153, 2.062],
            [d * (1.962 + s), -1.964, 1.771],
            [d * (1.29 + s), -2.536, 1.419],
            [d * (1.113 + s), -2.663, 0.58],
          ],
          0.072,
          j === 1 ? red : tar,
          5
        )
      }
      f.wire(
        [
          [d * 2.578, 1.666, -1.061],
          [d * 2.697, 2.492, -0.94],
          [d * 2.628, 2.579, 0.827],
          [d * 2.247, 2.253, 1.644],
        ],
        0.036,
        gold
      )
    })
  }
  const rotor = f.joint(hull, 0, -0.604, 2.757)
  for (let i = 0; i < 12; i++) {
    f.at(0, 0, 0, 0, 0, (i * TAU) / 12, () => {
      f.quad([-0.174, 0.413, 0.023], [-0.037, 0.434, 0.023], [0.154, 0.939, 0.022], [-0.154, 0.88, 0.021], ash)
      f.dial(0, 1.228, -0.157, 0.068, 0.07, i % 3 ? steel : orange, 6)
    })
  }
  const latches = []
  for (const d of sides) {
    const lid = f.joint(hull, d * 2.969, 0.758, 1.748)
    latches.push(lid)
    f.box(0, -1.584, 0, 0.818, 1.629, 0.826, plate, 0.146)
    f.front(0, -1.442, 0.418, 0.564, 1.282, vent)
    f.front(0, -0.169, 0.43, 0.728, 0.083, core)
    f.side(d * 0.417, -1.419, 0, d * 0.52, 1.218, stripes)
    f.dial(0, 0.021, -0.11, 0.258, 0.371, orange, 8)
  }
  return { rotor, latches }
}

function bridge(f: Forge, hull: T.Object3D) {
  f.use(hull)
  f.drum(0, 1.695, 0.516, 1.266, 1.501, tar, 12)
  f.drum(0, 2.245, 0.516, 1.461, 0.364, chrome, 12)
  for (const d of sides) {
    f.tube([d * 1.386, 1.624, 1.453], [d * 1.233, 3.591, 1.716], 0.227, chrome, 8)
    f.drum(d * 1.34, 1.53, 1.537, 0.31, 0.932, midnight, 8)
  }
  const head = f.joint(hull, 0, 3.53, 1.004)
  // Armoured diving bell with amber side portholes, a rim of inspection
  // lamps and a sunshade split into two separate shutter leaves.
  f.loft(
    [
      [-1.343, 2.974, 2.641, 0.446, 0, 0.252],
      [-0.66, 4.556, 3.416, 0.748, 0, 0.217],
      [0.843, 4.856, 3.526, 0.772],
      [1.484, 4.017, 2.986, 0.537, 0, -0.052],
    ],
    [ink, plate, lacquer]
  )
  f.loft(
    [
      [-1.454, 2.113, 1.262, 0.178, 0, 1.557],
      [-1.046, 3.224, 1.443, 0.223, 0, 1.584],
      [-0.472, 4.191, 1.417, 0.356, 0, 1.442],
    ],
    [lacquer, ink]
  )
  f.loft(
    [
      [0.866, 5.341, 3.647, 0.876, 0, 0.337],
      [1.168, 5.033, 3.482, 0.799, 0, 0.35],
      [1.544, 4.018, 2.737, 0.621, 0, 0.143],
    ],
    [porcelain, lacquer]
  )
  f.box(0, 1.444, -0.162, 2.74, 0.218, 1.904, ink, 0.291)
  f.front(0, -1.307, 2.328, 1.351, 0.295, vent)
  f.front(0, 0.861, 2.185, 3.513, 0.193, tar)
  f.front(0, 0.891, 2.205, 1.832, 0.132, stripes)
  f.front(0, 0.123, -1.821, -2.99, 0.498, windows)
  f.dial(0, 0, 1.638, 1.207, 0.522, tar, 16, 1.169)
  f.dial(0, 0, 2.17, 1.134, 0.207, ink, 18, 1.063)
  f.ring(0, 0, 2.395, 1.036, 0.136, chrome, 26)
  f.ring(0, 0, 2.412, 0.974, 0.048, core, 26)
  f.dial(0, 0, 2.41, 0.917, 0.051, tar, 24)
  for (const d of sides) {
    f.at(d * 1.737, -0.053, 1.781, 0, 0.413 * d, 0, () => {
      f.box(0, -0.691, 0.052, 1.22, 1.494, 0.647, tar, 0.123)
      f.front(0, -0.502, 0.384, 0.949, 0.937, glass)
      f.front(0, -0.102, 0.392, 0.947, 0.174, core)
      f.front(0, 0.104, 0.39, 0.938, 0.083, cold)
      f.box(d * 0.563, -0.812, 0.151, 0.208, 1.789, 0.621, porcelain, 0.052)
      f.front(0, 0.577, 0.391, 0.757, 0.097, orange)
    })
    f.at(d * 2.239, -0.063, 0.194, 0, d * half, 0, () => {
      f.dial(0, 0, 0, 0.913, 0.371, ink, 10)
      f.dial(0, 0, 0.373, 0.783, 0.249, lacquer, 10)
      f.dial(0, 0, 0.627, 0.512, 0.073, iron, 10)
      f.ring(0, 0, 0.716, 0.415, 0.081, cold, 16)
      f.front(0, -0.204, 0.72, 0.38, 0.373, stencil)
    })
    f.wire(
      [
        [d * 2.287, -0.193, -0.313],
        [d * 2.554, -0.297, -0.956],
        [d * 2.37, -0.778, -1.201],
        [d * 1.47, -1.599, -0.671],
        [d * 1.133, -1.816, 0.331],
      ],
      0.155,
      tar,
      7
    )
    f.dial(d * 1.314, -1.092, 2.152, 0.167, 0.074, lamp, 8)
    f.dial(d * 1.69, -0.94, 2.051, 0.109, 0.081, warm, 8)
    f.trim(() => {
      for (let j = 0; j < 4; j++) {
        f.box(d * (1.06 + j * 0.327), 1.236, 0.419, 0.142, 0.206, 1.862, ink)
        f.dial(d * (1.129 + j * 0.311), 1.048, 2.115, 0.056, 0.046, tar, 6)
        f.dial(d * (1.011 + j * 0.257), -0.871, 2.192, 0.054, 0.058, chrome, 7)
      }
      f.drum(d * 1.603, 1.336, -0.561, 0.152, 0.396, iron, 8)
      f.drum(d * 1.603, 1.678, -0.561, 0.046, d === 1 ? 1.224 : 0.863, steel, 6)
      f.drum(d * 1.603, d === 1 ? 2.871 : 2.486, -0.561, 0.098, 0.207, alarm, 7)
    })
  }
  for (const d of sides) {
    // Angled eyebrow baffles cast a pointed shadow across the lens.
    f.quad(
      [d * 0.515, 0.501, 2.953],
      [d * 2.155, 0.669, 2.274],
      [d * 2.593, 1.269, 2.322],
      [d * 0.428, 0.946, 2.954],
      ink
    )
    f.quad(
      [d * 0.428, 0.946, 2.954],
      [d * 2.593, 1.269, 2.322],
      [d * 1.994, 1.511, 1.224],
      [d * 0.419, 1.424, 1.523],
      lacquer
    )
    f.quad(
      [d * 0.537, 0.51, 2.976],
      [d * 2.321, 0.702, 2.306],
      [d * 2.394, 0.776, 2.329],
      [d * 0.507, 0.606, 2.989],
      core
    )
    f.quad(
      [d * 0.58, -0.664, 2.816],
      [d * 1.906, -0.459, 2.289],
      [d * 1.854, -0.346, 2.281],
      [d * 0.559, -0.503, 2.811],
      ink
    )
    f.dial(d * 2.331, 0.994, 2.356, 0.083, 0.061, steel, 7)
    f.wire(
      [
        [d * 1.664, -0.63, 2.061],
        [d * 1.77, -1.057, 2.208],
        [d * 1.379, -1.715, 1.711],
        [d * 1.231, -1.726, 0.977],
      ],
      0.122,
      ink,
      7
    )
  }
  const lens = f.joint(head, 0, 0, 2.474)
  f.dial(0, 0, 0, 0.751, 0.146, midnight, 20, 0.679)
  f.ring(0, 0, 0.158, 0.693, 0.076, core, 24)
  f.dial(0, 0, 0.156, 0.603, 0.161, tar, 24, 0.551)
  f.ring(0, 0, 0.326, 0.542, 0.096, pulse, 18)
  f.dial(0, 0, 0.322, 0.361, 0.033, core, 18)
  f.dial(0, 0, 0.362, 0.168, 0.031, lamp, 16)
  f.front(0, -0.026, 0.428, 1.792, 0.053, core)
  f.front(0, -0.308, 0.415, 0.094, 0.653, lamp)
  f.dial(0.166, 0.148, 0.408, 0.096, 0.018, light(0xffffff), 10)
  const iris = f.joint(head, 0, 0, 2.509)
  for (let j = 0; j < 16; j++)
    f.at(0, 0, 0, 0, 0, (j * TAU) / 16, () => {
      f.front(0, 0.769, 0, 0.141, j % 4 ? 0.088 : 0.121, j % 4 ? core : lamp)
    })
  const shutters = []
  for (const d of sides) {
    const shutter = f.joint(head, 0, d * 0.947, 2.792)
    shutters.push(shutter)
    f.box(0, -0.168, 0, 1.818, 0.336, 0.223, ink, 0.093)
    f.front(0, -0.114, 0.118, 1.459, 0.215, d === 1 ? stripes : vent)
  }
  return { head, lens, iris, shutters }
}

function upperDeck(f: Forge, hull: T.Object3D) {
  f.use(hull)
  // Port side service cabin, gallery rail and a tiny external ladder.
  f.at(-3.952, 1.794, 0.073, 0, -0.135, 0, () => {
    f.box(0, 0.32, 0, 2.371, 0.46, 2.026, midnight, 0.281)
    f.loft(
      [
        [0.731, 2.011, 1.81, 0.223],
        [2.079, 2.277, 1.976, 0.253, 0, 0.067],
        [2.221, 2.121, 1.804, 0.231],
      ],
      [porcelain, ink]
    )
    f.front(0, 1.081, 1.082, 1.628, 0.824, windows)
    f.side(-1.141, 1.143, 0.107, -1.261, 0.793, windows)
    f.front(0, 1.098, -0.957, -1.716, 0.819, glass)
    f.front(0, 0.876, 1.087, 1.674, 0.143, ink)
    f.box(0, 2.049, 0.058, 2.483, 0.231, 2.221, lacquer, 0.156)
    f.box(-0.922, 2.293, 0.38, 0.659, 0.154, 0.568, ink, 0.081)
    f.drum(-0.922, 2.447, 0.38, 0.179, 0.269, alarm, 9)
    f.drum(0.826, 2.124, -0.49, 0.088, 1.176, tar, 6)
    f.drum(0.826, 3.163, -0.49, 0.047, 0.991, steel, 5)
    f.trim(() => {
      f.front(0.97, -0.737, -1.032, -0.214, 2.397, stair)
      f.box(0, 0.471, 0.996, 2.362, 0.181, 0.476, ash)
      for (const d of sides) f.tube([d * 0.994, 0.64, 1.222], [d * 0.994, 1.156, 1.222], 0.032, gold, 5)
      f.tube([-1.033, 1.162, 1.222], [1.033, 1.162, 1.222], 0.032, gold, 5)
    })
  })
  // Twin exhaust stacks and a toothed comb give the shoulders a handedness.
  for (let j = 0; j < 2; j++) {
    const x = 3.494 + j * 1.003,
      y = 2.321,
      z = 0.015 - j * 0.418,
      h = 3.895 - j * 1.084
    f.drum(x, y, z, 0.458, h - 1.101, iron, 9)
    f.drum(x, y + h - 1.13, z, 0.383, 0.753, porcelain, 9)
    f.drum(x, y + h - 0.687, z, 0.399, 0.279, red, 9)
    f.drum(x, y + h - 0.374, z, 0.502, 0.394, midnight, 10, 0.412)
    f.drum(x, y + h - 0.093, z, 0.443, 0.068, pulse, 10)
    f.drum(x, y + h - 0.009, z, 0.291, 0.034, tar, 10)
    f.trim(() => {
      for (let k = 0; k < 4; k++) f.drum(x, y + 0.28 + k * 0.46, z, 0.511, 0.076, k === 2 ? orange : steel, 9)
      f.tube([x + 0.428, y - 0.51, z], [x + 0.432, y + h - 0.971, z], 0.041, chrome, 5)
    })
  }
  f.box(3.963, 1.756, -0.068, 2.372, 1.406, 2.332, iron, 0.392)
  f.front(3.992, 2.414, 1.113, 1.447, 0.568, vent)
  f.front(3.944, 1.974, 1.114, 1.264, 0.314, stripes)
  f.drum(5.041, 3.058, -0.017, 0.084, 2.316, oil, 6)
  f.drum(5.041, 5.352, -0.017, 0.109, 0.172, alarm, 8)
  f.drum(5.041, 5.513, -0.017, 0.031, 1.553, steel, 5)
  // Slack intake hoses run from the winch pockets into the side of the
  // pressure vessel. Space between them keeps the negative silhouette open.
  for (const d of sides) {
    for (let i = 0; i < 3; i++) {
      const gap = i * 0.176
      f.wire(
        [
          [d * 5.091, 0.81, 1.134],
          [d * (5.541 + gap), 1.424, 1.489],
          [d * (5.618 + gap), 2.251, 1.159],
          [d * (5.186 + gap), 3.291, 0.872],
          [d * (4.43 + gap), 3.356, 0.44],
          [d * (3.772 + gap), 2.582, 0.031],
        ],
        0.081,
        i === 2 ? oil : tar,
        5
      )
      f.wire(
        [
          [d * (3.462 + gap), 0.592, -0.104],
          [d * (3.851 + gap), -0.639, 0.11],
          [d * (3.104 + gap), -1.771, 0.283],
          [d * 2.711, -1.861, 0.716],
          [d * 2.359, -1.456, 0.73],
        ],
        0.084,
        i === 1 ? dust : tar,
        5
      )
    }
    for (let i = 0; i < 3; i++) {
      const ox = d * (2.471 + i * 0.182)
      f.wire(
        [
          [ox, -0.657, -1.294],
          [ox, -1.839, -1.216],
          [d * (2.936 + i * 0.183), -3.668, -0.768],
          [d * 2.311, -4.731, -0.851],
        ],
        0.067,
        i === 0 ? red : tar,
        5
      )
    }
  }
  f.trim(() => {
    f.front(3.841, 2.316, -1.261, -1.372, 0.662, rivet)
    f.front(4.047, 1.884, -1.262, -1.419, 0.396, grid)
  })
}

export function hullArt(f: Forge) {
  const foot = f.joint()
  caissons(f, foot)
  const hull = f.joint(f.rig, 0, 10.914, 0.419)
  const { wheel, shell } = sluice(f, hull)
  const machinery = engine(f, hull)
  upperDeck(f, hull)
  const helm = bridge(f, hull)
  return { foot, hull, wheel, shell, ...machinery, ...helm }
}
