import {
  art,
  BandMesh,
  ink,
  iron,
  night,
  marine,
  pink,
  lit,
  sides,
  ice,
  steel,
  cyan,
  pewter,
  turn,
  type Point,
} from './ring-stage-kit'
import { crowd, fences } from './ring-stage-fans'
import { cooler, halo, lamp, lattice, marque } from './ring-stage-plant'

const cerise = 0xff357d,
  azure = 0x44daff

function corners(k: BandMesh, g: BandMesh) {
  for (const d of sides) {
    const x = 3.271 * d,
      z = -1.978
    const stripe = d < 0 ? pink : cyan
    // Each rope terminates at a tensioner and wraps behind the vinyl pad.
    k.at(x, 0, z, 0, () => {
      k.barrel(0, 0, 0, 0.132, 1.222, ink, 10, 0.098)
      k.barrel(0, 0.022, 0, 0.175, 0.094, steel, 10)
      k.barrel(0, 1.201, 0, 0.131, 0.089, iron, 10)
      k.barrel(0, 1.256, 0, 0.115, 0.029, stripe, 10)
      k.barrel(0, 1.29, 0, 0.053, 0.068, ink, 8)
      for (let j = 0; j < 3; j++) {
        const y = 0.244 + j * 0.321
        k.bar([-d * 0.062, y, 0], [-d * 0.437, y, 0.009], 0.044, pewter, 0.029, true)
        k.bar([-d * 0.239, y, 0.011], [-d * 0.312, y, 0.014], 0.086, steel, 0.052, true)
        k.box(-d * 0.156, y - 0.107, 0.001, 0.273, 0.212, 0.232, night, true)
        k.box(-d * 0.153, y - 0.079, 0.121, 0.23, 0.162, 0.061, iron, true)
        k.face(-d * 0.127, y - 0.083, 0.156, 0.064, 0.172, stripe)
        k.face(-d * 0.209, y - 0.069, 0.157, 0.041, 0.134, ink)
        k.barrel(0, y - 0.071, 0, 0.148, 0.156, iron, 8)
        k.barrel(0, y - 0.053, 0, 0.152, 0.036, pewter, 8)
      }
      k.face(d * 0.054, 0.196, 0.157, 0.014, 0.943, lit(d < 0 ? 0xc44063 : 0x47a7d6))
      k.box(0, 0.05, 0.083, 0.194, 0.079, 0.186, ink, true)
      for (let j = 0; j < 3; j++) {
        k.box(0, 0.982 + 0.074 * j, 0.015, 0.218, 0.048, 0.218, night)
        k.face(0, 0.983 + 0.074 * j, 0.133, 0.178, 0.034, lit(d < 0 ? cerise : azure, 7 + j))
      }
      k.bar([d * 0.014, 0.666, -0.05], [d * 0.523, 0.052, -0.188], 0.057, steel, 0.034, true)
    })
    halo(g, x, 1.242, z + 0.222, 0.496, 0.573, d < 0 ? cerise : azure, 0.463)
  }
  for (let i = 0; i < 3; i++)
    k.move(14, 0.29 * i, () => {
      const y = 0.244 + i * 0.321
      const left = -2.856,
        right = 2.856,
        z = -1.97
      const sag = 0.044 + 0.032 * (2 - i)
      k.cord([left, y, z], [right, y, z], sag, 0.036, ink, 25)
      k.cord(
        [left, y + 0.008, z + 0.023],
        [right, y + 0.008, z + 0.023],
        sag,
        0.012,
        i === 2 ? 0xa06385 : i === 1 ? 0x605588 : 0x543655,
        25
      )
      for (const d of sides) {
        for (let j = 0; j < 5; j++) {
          const x = d * (2.412 + j * 0.092)
          k.bar(
            [x, y - sag * (1 - (x / 2.856) ** 2), z + 0.026],
            [x + d * 0.041, y - sag * (1 - ((x + d * 0.041) / 2.856) ** 2), z + 0.026],
            0.032,
            d < 0 ? pink : ice
          )
        }
      }
    })
  k.box(0, -0.031, -2.253, 7.77, 0.061, 0.14, night)
  k.face(0, 0.006, -2.177, 7.77, 0.02, steel)
  for (const d of sides) k.top(d * 2.165, 0.006, -2.014, 2.77, 0.031, d < 0 ? pink : cyan)
}

function monitors(k: BandMesh, g: BandMesh, d: number) {
  const x = d * 3.18,
    z = -3.694
  k.at(x, -0.097, z, -d * 0.327, () => {
    k.box(0, 0, 0, 0.713, 1.126, 0.648, night, true)
    k.box(0, 1.071, 0, 0.755, 0.093, 0.704, iron, true)
    k.face(0, 0.027, 0.338, 0.671, 1.024, ink)
    for (let i = 0; i < 2; i++) {
      const y = 0.292 + i * 0.487
      k.hoop(0, y, 0.36, 0.225, 0.046, steel, 14)
      k.hoop(0, y, 0.369, 0.189, 0.067, marine, 14)
      k.hoop(0, y, 0.38, 0.144, 0.012, lit(d < 0 ? 0xeb3c77 : 0x268eaa, 2), 14)
      k.hoop(0, y, 0.376, 0.05, 0.094, iron, 10)
      for (const q of sides) {
        k.face(q * 0.277, y - 0.142, 0.369, 0.018, 0.093, steel)
        k.face(q * 0.273, y + 0.176, 0.376, 0.024, 0.027, pewter)
      }
    }
    k.box(0, 1.14, 0, 0.472, 0.202, 0.394, ink, true)
    k.face(0, 1.166, 0.212, 0.451, 0.137, art(9))
    k.face(0.154, 1.224, 0.219, 0.087, 0.051, lit(0xff9a53, 3))
  })
  halo(g, x, 1.061, z + 0.426, 0.433, 0.271, d < 0 ? cerise : azure, 0.224)
}

function studio(k: BandMesh, g: BandMesh) {
  const z = -5.196
  k.box(-2.908, -0.77, z, 0.429, 2.629, 0.36, night)
  k.face(-2.919, -0.114, z + 0.22, 0.31, 1.681, art(9))
  lattice(k, -2.613, 0.221, z, 0.273, 2.794, night)
  lattice(k, -1.814, 0.347, z, 0.164, 1.589, iron)
  k.bar([-2.581, 2.919, z], [-2.533, 3.722, z], 0.041, steel, 0.013)
  k.bar([-2.832, 2.972, z], [-2.342, 2.972, z], 0.031, pewter)
  k.face(-2.575, 2.979, z + 0.153, 0.089, 0.073, lit(0xff4362, 3))
  k.bar([-2.619, 2.402, z], [-1.402, 0.328, z], 0.017, iron)
  k.cord([-2.579, 2.66, z], [-3.689, 2.125, z], 0.144, 0.016, ink)
  k.cord([-2.529, 1.577, z], [-1.369, 0.818, z], 0.376, 0.019, iron)
  k.box(-2.228, 0.437, z, 2.623, 0.373, 0.488, iron)
  k.box(-2.23, 0.802, z, 2.741, 0.074, 0.596, night)
  k.face(-2.227, 0.606, z + 0.261, 2.521, 0.142, art(9))
  for (let j = 0; j < 9; j++) {
    const x = -3.334 + j * 0.264
    k.face(x, 0.491, z + 0.258, 0.182, 0.043, j % 3 ? 0x8c396e : 0xd43d71)
  }
  cooler(k, -1.781, 0.926, z, 0.521)
  k.box(-2.164, 1.013, z, 1.841, 0.115, 0.383, night)
  marque(k, g, -2.157, 1.166, z + 0.409, 1.894, 0.869, 4, cerise)
  k.bar([-3.093, 1.021, z + 0.193], [-1.254, 1.021, z + 0.193], 0.026, pink)
  k.face(-2.119, 2.127, z + 0.191, 1.954, 0.05, steel)
}

function receiver(k: BandMesh, g: BandMesh) {
  // A tilted parabolic studio receiver with three tie-rods and a feed at
  // the focal point. Its low rim is kept clear of the lunar disk.
  k.at(2.493, 0.442, -5.015, -0.312, () => {
    k.box(0, -0.366, 0, 0.662, 0.466, 0.46, iron, true)
    k.bar([0, 0.017, 0], [0.074, 1.089, 0], 0.118, night, 0.085, true)
    k.bar([-0.194, 0.031, 0], [0.377, 0.59, 0.056], 0.062, steel, 0.043, true)
    k.box(0.093, 0.729, 0.027, 0.233, 0.267, 0.191, steel, true)
    k.at(
      0.059,
      0.819,
      0.071,
      0,
      () => {
        const pt = (i: number, r: number): Point => [
          Math.cos((i * turn) / 26) * r,
          Math.sin((i * turn) / 26) * r,
          0.63 * r * r,
        ]
        for (let i = 0; i < 26; i++) {
          k.quad(pt(i, 0), pt(i, 0.314), pt(i + 1, 0.314), pt(i + 1, 0), i % 2 ? iron : 0x483057)
          k.quad(pt(i, 0.313), pt(i, 0.592), pt(i + 1, 0.592), pt(i + 1, 0.313), i % 2 ? 0x61416b : 0x54395f)
          k.bar(pt(i, 0.598), pt(i + 1, 0.598), 0.027, 0x966984)
          if (i % 3 === 0) k.bar(pt(i, 0.09), pt(i, 0.571), 0.018, steel)
        }
        k.hoop(0, 0, 0.238, 0.544, 0.014, lit(0x74b4d7, 2), 23)
        for (const i of [2, 10, 19]) k.bar(pt(i, 0.556), [0, 0, 0.702], 0.019, ink)
        k.box(0, -0.057, 0.687, 0.109, 0.114, 0.122, steel, true)
        k.face(0, -0.036, 0.76, 0.072, 0.077, cyan)
      },
      1,
      -0.592,
      0.43
    )
  })
  k.cord([2.589, 0.947, -4.95], [3.173, 0.422, -4.084], 0.401, 0.021, ink)
  k.cord([1.943, 0.628, -4.966], [3.413, 1.811, -4.898], 0.229, 0.02, iron)
  k.box(2.604, -0.491, -5.246, 2.296, 1.011, 0.722, night)
  k.face(2.64, 0.077, -4.861, 2.114, 0.362, art(9))
  k.face(2.667, 0.454, -4.849, 2.213, 0.014, ice)
  // Three dashes follow the current round without duplicating the HUD.
  for (let i = 0; i < 3; i++) {
    const x = 1.581 + i * 0.142
    k.bar([x, 0.531, -4.846], [x + 0.106, 0.736, -4.843], 0.067, lit(0xff8f53, 7 + i))
  }
  halo(g, 2.281, 1.498, -4.126, 0.493, 0.385, azure, 0.337)
}

function wings(k: BandMesh, g: BandMesh, d: number) {
  const x = d * 3.424
  lattice(k, x, 0.032, -3.79, 0.284, 3.017, iron)
  k.face(x - d * 0.124, 0.077, -3.685, 0.023, 2.479, d < 0 ? pink : cyan)
  k.box(x, 2.278, -3.631, 0.523, 0.071, 0.38, night)
  k.bar([x, 1.963, -3.668], [x - d * 0.32, 2.278, -3.664], 0.038, steel)
  lamp(k, g, x - d * 0.169, 2.418, -3.582, 0.742, d < 0 ? cerise : azure)
  k.bar([x - d * 0.067, 2.321, -3.614], [x - d * 0.699, 2.62, -3.612], 0.033, iron)
  k.cord([x - d * 0.664, 2.619, -3.618], [d * 3.698, 2.888, -3.619], 0.189, 0.016, ink)
  k.cord([x, 2.798, -3.614], [d * 2.003, 2.816, -4.672], 0.217, 0.011, iron)
  const glow = d < 0 ? cerise : azure
  g.quad(
    [x - d * 0.367, 2.348, -3.551],
    [x + 0.033, 2.348, -3.551],
    [x - d * 0.734, 0.037, -2.941],
    [x - d * 1.983, 0.037, -2.947],
    art(15, glow),
    0.303,
    [0, 1, 1, 0]
  )
  for (let i = 0; i < 3; i++) {
    const u = x - d * (0.251 + i * 0.184)
    k.at(u, 2.548 + i * 0.047, -3.665, 0, () =>
      k.move(4, i * 0.312, () => {
        k.quad(
          [-0.081, 0, 0],
          [0.081, 0, 0],
          [0, -0.191, 0],
          [0, -0.191, 0],
          i === 1 ? steel : d > 0 ? marine : 0x792855
        )
      })
    )
  }
}

export function rooftop(k: BandMesh, g: BandMesh) {
  k.box(0, -1.083, -3.894, 8.118, 0.943, 2.892, ink)
  k.face(0, -0.221, -2.433, 7.81, 0.046, iron)
  k.box(0, -0.231, -4.252, 7.94, 0.261, 1.349, night)
  for (const d of sides) {
    wings(k, g, d)
    monitors(k, g, d)
    crowd(k, d * 1.493, 0.047, -4.28, k.low ? 5 : 7, k.low ? 0.497 : 0.347, 45 + d, false, 1.043)
    crowd(k, d * 1.493, -0.112, -3.132, k.low ? 5 : 7, k.low ? 0.501 : 0.348, 189 + d, false, 1.084)
  }
  fences(k, 0, -0.176, -2.583, 6.182, 7)
  studio(k, g)
  receiver(k, g)
  corners(k, g)
  for (const d of sides)
    for (let i = 0; i < 5; i++) {
      const x = d * (1.55 + i * 0.427),
        y = 1.169,
        z = -2.58 - i * 0.227
      k.at(x, y, z, 0, () =>
        k.move(15, (i + 2.3 * d) * 0.521, () => {
          k.face(0, 0, 0, 0.039, 0.018, i % 3 === 0 ? pink : 0xb88693)
        })
      )
    }
}
