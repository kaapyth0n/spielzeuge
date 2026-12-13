import { rng } from './engine'
import {
  art,
  BandMesh,
  ink,
  iron,
  night,
  marine,
  pink,
  lit,
  gold,
  sides,
  ice,
  steel,
  pewter,
} from './ring-stage-kit'
import { crowd, fences } from './ring-stage-fans'
import { cooler, halo, marque } from './ring-stage-plant'

const tangerine = 0xff6226,
  brown = 0x66323e,
  bamboo = 0xb56748,
  porcelain = 0xdba48f

function lantern(k: BandMesh, g: BandMesh, x: number, y: number, z: number, scale: number) {
  k.at(
    x,
    y,
    z,
    0,
    () => {
      k.lathe(
        [
          [0, 0.087],
          [0.04, 0.131],
          [0.124, 0.143],
          [0.28, 0.143],
          [0.371, 0.128],
          [0.407, 0.071],
        ],
        lit(0xff702f, 2),
        8
      )
      for (const a of [-0.033, 0.381]) k.barrel(0, a, 0, 0.097, 0.063, night, 8)
      for (let i = 0; i < 5; i++) k.face(0, 0.082 + i * 0.052, 0.153, 0.264, 0.009, 0xb13c2a)
      k.face(0, 0.101, 0.163, 0.043, 0.194, 0x79303b)
      k.face(0, 0.154, 0.169, 0.129, 0.036, 0x79303b)
      k.face(0.04, 0.081, 0.174, 0.017, 0.217, gold)
      k.bar([0, 0.442, 0], [0, 0.792, 0], 0.014, ink)
      k.bar([0, -0.021, 0], [0.012, -0.166, 0.021], 0.019, 0x922344, 0.041)
    },
    scale
  )
  halo(g, x, y + 0.207 * scale, z + 0.183, 0.689 * scale, 0.99 * scale, tangerine, 0.636)
}

export function plume(g: BandMesh, x: number, y: number, z: number, tint: number, size: number) {
  g.at(
    x,
    y,
    z,
    0,
    () => {
      for (let i = 0; i < 7; i++) {
        const u = Math.sin(i * 2.841) * 0.051
        g.move(11, i / 7, () => g.face(u, -0.111, 0.012 * i, 0.511, 0.439, art(3, tint), 0.518))
      }
    },
    size
  )
}

function fridge(k: BandMesh, g: BandMesh, x: number, y: number, z: number, redShell: boolean) {
  const tone = redShell ? 0x982c49 : 0x225673
  const glow = redShell ? 0xff2e72 : 0x3fc5ee
  const cans = [0xffb142, 0x418cff, 0xd7305f, 0x56cfac, 0xecc88a, 0xd66336]
  const rand = rng(Math.abs(x * 71111))
  k.at(x, y, z, -0.052, () => {
    k.box(0, 0, 0, 1.127, 1.847, 0.637, tone, true)
    k.box(0, 1.783, 0.011, 1.184, 0.101, 0.701, iron, true)
    k.face(0, 1.406, 0.337, 0.991, 0.212, art(redShell ? 4 : 5, 0xffffff, 4))
    k.face(0, 0.726, 0.339, 0.978, 0.674, night)
    for (let j = 0; j < 3; j++) {
      const h = 0.794 + j * 0.204
      k.face(0, h - 0.026, 0.347, 0.929, 0.031, pewter)
      k.face(0, h + 0.164, 0.351, 0.938, 0.023, lit(glow))
      k.face(0, h, 0.354, 0.89, 0.142, 0x345169)
      for (let i = 0; i < 8; i++) {
        const a = (i - 3.5) * 0.11
        const hue = cans[Math.floor(rand() * cans.length)]
        k.face(a, h + 0.006, 0.363, 0.069, 0.119, hue)
        k.face(a, h + 0.066, 0.366, 0.069, 0.026, porcelain)
        if (!k.low) k.face(a, h + 0.125, 0.365, 0.058, 0.017, steel)
      }
    }
    k.face(-0.011, 0.231, 0.348, 0.804, 0.213, iron)
    k.face(-0.011, 0.277, 0.354, 0.737, 0.126, ink)
    k.face(-0.011, 0.381, 0.36, 0.723, 0.026, 0xd9a37f)
    k.face(0.252, 0.457, 0.357, 0.182, 0.239, night)
    k.face(0.254, 0.622, 0.369, 0.136, 0.038, lit(0x43fcbf))
    k.face(-0.256, 0.569, 0.369, 0.367, 0.043, redShell ? pink : ice)
    k.face(0.517, 0.107, 0.342, 0.019, 1.606, lit(glow))
    k.face(0, 0.009, 0.356, 0.996, 0.112, art(9))
  })
  halo(g, x, y + 1.068, z + 0.387, 1.443, 1.631, glow, 0.319)
}

function cook(k: BandMesh, x: number, z: number) {
  k.at(x, 0.583, z, -0.17, () =>
    k.move(9, 0.126, () => {
      k.lathe(
        [
          [-0.487, 0.341, 0.167],
          [0.139, 0.248, 0.17],
          [0.367, 0.255, 0.128],
          [0.447, 0.101, 0.089],
        ],
        0xad7063,
        8
      )
      k.bar([-0.156, 0.399, 0.051], [0.033, 0.126, 0.184], 0.058, night, 0.073)
      k.bar([0.151, 0.397, 0.061], [-0.038, 0.106, 0.192], 0.062, iron, 0.052)
      k.lathe(
        [
          [0.411, 0.063, 0.071, 0, 0.051],
          [0.471, 0.121, 0.121, 0, 0.016],
          [0.644, 0.133, 0.123],
          [0.732, 0.093, 0.092],
        ],
        0xc77858,
        9
      )
      k.face(0.003, 0.511, 0.142, 0.111, 0.029, ink)
      k.face(0, 0.562, 0.142, 0.204, 0.018, night)
      k.barrel(0, 0.64, 0, 0.149, 0.136, 0xe2be9c, 10, 0.126)
      k.face(0.008, 0.668, 0.149, 0.101, 0.049, 0xb8303e)
      for (const d of sides) {
        k.bar([d * 0.181, 0.361, 0.056], [d * 0.328, 0.212, 0.133], 0.145, porcelain, 0.108, true)
        k.bar([d * 0.328, 0.212, 0.133], [d * 0.117, 0.288, 0.331], 0.083, 0xc57866, 0.071, true)
      }
      k.bar([-0.117, 0.277, 0.344], [0.126, 0.196, 0.413], 0.023, steel)
      k.bar([-0.123, 0.299, 0.341], [0.128, 0.221, 0.413], 0.019, pewter)
    })
  )
}

function griddle(k: BandMesh, g: BandMesh, x: number, z: number) {
  const rand = rng(391)
  const bottles = [0x388b72, 0x943651, 0xb25344, 0x667858]
  k.box(x, 0.058, z - 0.123, 4.319, 0.746, 0.592, brown)
  k.box(x, 0.768, z + 0.021, 4.489, 0.098, 0.944, 0xb35e44)
  k.box(x, 0.788, z + 0.481, 4.471, 0.067, 0.088, night)
  k.face(x, 0.798, z + 0.538, 4.371, 0.018, gold)
  k.face(x, 0.679, z + 0.188, 4.311, 0.038, 0x8d3451)
  for (let i = 0; i < 19; i++) {
    const u = x + (i - 9) * 0.221
    k.face(u, 0.102, z + 0.185, 0.173, 0.614, i % 2 ? 0x6a3444 : 0x52273b)
    k.face(u + 0.048, 0.123, z + 0.192, 0.015, 0.554, 0xa05c4b)
  }
  for (const d of sides) {
    for (let j = 0; j < 5; j++) {
      const u = x + d * (0.937 + j * 0.234),
        h = 0.118 + rand() * 0.082
      const color = bottles[Math.floor(rand() * bottles.length)]
      k.barrel(u, 0.871, z + 0.152, 0.042, h, color, 6)
      k.barrel(u, 0.871 + h, z + 0.152, 0.023, 0.057, color, 6)
      k.face(u, 0.904, z + 0.203, 0.073, 0.046, porcelain)
    }
  }
  for (let i = 0; i < 3; i++) {
    const u = x + (i - 1) * 0.551
    k.at(u, 0.873, z + 0.204, 0, () => {
      k.lathe(
        [
          [0, 0.071],
          [0.044, 0.092],
          [0.121, 0.163],
          [0.136, 0.16],
        ],
        porcelain,
        10
      )
      k.barrel(0, 0.139, 0, 0.145, 0.007, 0x9a4025, 10)
      k.face(0, 0.066, 0.148, 0.246, 0.024, 0xb64242)
      for (let q = 0; q < 3; q++)
        k.face(-0.066 + q * 0.067, 0.103, 0.154, 0.027, 0.039, q % 2 ? amberBowl : 0x759934)
      k.bar([0.116, 0.116, 0], [0.209, 0.314, -0.071], 0.013, bamboo)
      k.bar([0.093, 0.131, 0.026], [0.163, 0.321, -0.074], 0.012, porcelain)
    })
    if (i !== 1) plume(g, u, 0.993, z + 0.291, 0xf5c298, 0.619)
  }
  cook(k, x, z - 0.147)
  for (let i = 0; i < 5; i++) {
    const u = x + (i - 2) * 0.789
    k.barrel(u, 0.067, z + 0.751, 0.171, 0.042, night, 9)
    k.barrel(u, 0.107, z + 0.751, 0.048, 0.367, steel, 7)
    k.barrel(u, 0.286, z + 0.751, 0.143, 0.026, iron, 9)
    k.barrel(u, 0.428, z + 0.751, 0.181, 0.076, ink, 9)
    k.barrel(u, 0.487, z + 0.751, 0.201, 0.064, 0x972d44, 9)
    k.face(u, 0.511, z + 0.962, 0.317, 0.011, pink)
  }
}
const amberBowl = 0xeb8b35

function diner(k: BandMesh, g: BandMesh) {
  const x = 10.444,
    z = -5.821
  k.box(x, -0.211, z - 1.024, 7.626, 4.937, 2.046, iron)
  k.face(x, 0.012, z + 0.031, 7.553, 3.588, night)
  k.face(x, 0.244, z + 0.042, 7.412, 1.946, art(9, 0x952241))
  for (let i = 0; i < 19; i++) {
    const u = x + (i - 9) * 0.411
    k.face(u, 1.93, z + 0.063, 0.275, 1.437, i % 3 ? 0x723745 : 0x5a2941)
    k.face(u + 0.101, 2.101, z + 0.076, 0.027, 1.127, 0xcf5844)
  }
  k.box(x, 0.981, z + 0.231, 5.673, 0.044, 0.327, bamboo)
  k.box(x, 1.604, z + 0.231, 5.673, 0.066, 0.327, brown)
  k.face(x, 1.524, z + 0.319, 5.58, 0.034, lit(0xf87e39))
  for (let i = 0; i < 16; i++) {
    const u = x + (i - 7.5) * 0.32
    k.face(u, 1.051, z + 0.236, 0.226, 0.398, i % 2 ? 0xdf9861 : 0x97604d)
    k.face(u, 1.077, z + 0.244, 0.172, 0.291, art(i % 3 ? 13 : 8), 0.746)
  }
  k.box(x, 0.004, z + 1.316, 7.731, 0.123, 2.701, night)
  k.face(x, 0.066, z + 2.691, 7.631, 0.019, 0x8b6162)
  k.box(x, 1.979, z + 0.566, 7.611, 0.21, 1.417, brown, true)
  k.box(x, 2.094, z + 0.584, 7.781, 0.122, 1.452, night, true)
  k.face(x, 2.124, z + 1.326, 7.676, 0.033, pewter)
  for (const d of sides) {
    const u = x + d * 3.679
    k.box(u, 0.031, z + 0.694, 0.248, 3.727, 1.333, iron, true)
    k.face(u, 0.191, z + 1.381, 0.172, 3.416, 0x783c4a)
    k.face(u, 0.757, z + 1.402, 0.046, 2.283, lit(tangerine, 2))
    k.box(u, 0.039, z + 0.862, 0.363, 0.471, 1.227, iron)
    k.bar([u, 2.873, z + 1.286], [u, 2.189, z + 2.171], 0.053, steel)
  }
  // The awning is made from separate folded strips, with wind affecting
  // only the free-hanging cloth in front of the serving hatch.
  for (let i = 0; i < 22; i++) {
    const u = x - 3.739 + i * 0.341
    k.quad(
      [u, 1.849, z + 2.118],
      [u + 0.342, 1.849, z + 2.118],
      [u + 0.342, 2.483, z + 0.629],
      [u, 2.483, z + 0.629],
      i % 2 ? 0x863d46 : 0xb74e34
    )
    k.face(u + 0.17, 1.753, z + 2.134, 0.341, 0.108, i % 2 ? brown : 0x8b323b)
  }
  k.face(x, 1.731, z + 2.152, 7.511, 0.044, lit(0xef9861, 14))
  for (let i = 0; i < 9; i++) {
    const u = 9.107 + i * 0.434
    k.at(u, 1.821, z + 2.162, 0, () =>
      k.move(4, i * 0.169, () => {
        const length = i === 3 || i === 4 ? 0.087 : i === 2 || i === 5 ? 0.186 : 0.351
        k.face(0, -length, 0, 0.412, length, art(length > 0.23 ? (i % 3 ? 13 : 11) : 13, 0xeec4aa))
      })
    )
  }
  marquee(k, g, x, z)
  griddle(k, g, 10.593, z + 1.329)
  for (const u of [6.998, 8.718, 12.765, 13.984]) lantern(k, g, u, 1.167, z + 2.176, 1.164)
  fridge(k, g, 7.816, 0.141, z + 1.79, true)
  fridge(k, g, 13.452, 0.142, z + 1.797, false)
  dinerGuest(k, 10.593 - 1.578, z + 2.08, 1)
  dinerGuest(k, 10.593 + 1.578, z + 2.08, -1)
}

function marquee(k: BandMesh, g: BandMesh, x: number, z: number) {
  marque(k, g, 7.763, 1.863, z + 2.31, 1.556, 1.161, 11, tangerine)
  k.box(x + 0.461, 2.171, z + 0.397, 4.239, 0.813, 0.731, 0x7d3445)
  k.face(x + 0.46, 2.254, z + 0.779, 4.178, 0.664, night)
  for (let i = 0; i < 14; i++) {
    const u = x - 1.38 + i * 0.286
    k.face(u, 2.297, z + 0.795, 0.219, 0.556, 0xc98259)
    for (let j = 0; j < 3; j++) k.face(u, 2.391 + j * 0.129, z + 0.808, 0.124, 0.087, j === 2 ? 0x91253d : brown)
  }
  k.box(x + 0.44, 3.001, z + 0.419, 4.451, 0.143, 0.921, steel)
  for (let j = 0; j < 3; j++)
    k.bar([8.941, 3.321 + j * 0.079, z + 0.071], [13.348, 3.321 + j * 0.079, z + 0.117], 0.039, iron)
  cooler(k, 13.366, 2.416, z + 0.449, 0.964)
  for (let i = 0; i < 9; i++) {
    lantern(k, g, 8.989 + i * 0.451, 2.362, z + 1.736, 0.796)
  }
  k.cord([8.412, 3.092, z + 1.737], [13.331, 3.115, z + 1.735], 0.156, 0.018, ink)
}

export function market(k: BandMesh, g: BandMesh) {
  diner(k, g)
  fences(k, 17.386, 0.055, -3.884, 5.662, 6)
  k.box(17.344, -0.283, -4.277, 6.14, 0.383, 2.418, iron)
  k.face(17.344, -0.012, -3.062, 6.082, 0.074, ink)
  k.face(17.344, 0.062, -3.054, 6.017, 0.029, lit(0x62a0d4, 14))
  crowd(k, 18.469, 0.167, -4.416, 6, 0.454, 74, true, 1.166)
  k.box(14.638, -0.021, -4.297, 0.697, 2.623, 1.617, iron, true)
  k.face(14.638, 0.571, -3.478, 0.531, 1.766, art(12))
  k.box(14.591, 2.446, -3.942, 0.427, 0.212, 1.381, night, true)
  k.face(14.417, 0.282, -3.251, 0.037, 2.208, ice)
  marque(k, g, 15.037, 1.616, -3.178, 1.391, 0.561, 4, 0x53d5ff)
  for (let i = 0; i < 7; i++) lantern(k, g, 15.3 + i * 0.777, 2.04 + Math.cos(i * 0.876) * 0.12, -4.211, 0.722)
  k.cord([14.89, 2.673, -4.222], [20.458, 2.791, -4.213], 0.279, 0.028, ink)
}

// Two couriers sit at opposite ends of the counter, swivelled to watch
// the scuffle. One is still eating. Their boots rest on the stool's hoop.
function dinerGuest(k: BandMesh, x: number, z: number, d: number) {
  const coat = d > 0 ? 0x362952 : 0x493040
  const hair = d > 0 ? 0x322344 : 0x4c2639
  const skin = 0xbc7565
  const accent = d > 0 ? 0x41bdbd : 0xdd684a
  k.at(x, 0.56, z, d * 0.893, () => {
    k.lathe(
      [
        [0.012, 0.133, 0.119],
        [0.089, 0.135, 0.113],
        [0.17, 0.094, 0.084],
      ],
      night,
      8
    )
    for (const dir of sides) {
      const hip: [number, number, number] = [dir * 0.082, 0.074, 0]
      const knee: [number, number, number] = [dir * 0.102, 0.036, 0.233]
      const boot: [number, number, number] = [dir * 0.093, -0.206, 0.172]
      k.bar(hip, knee, 0.132, marine, 0.098, true)
      k.bar(knee, boot, 0.092, night, 0.069, true)
      k.box(dir * 0.091, -0.244, 0.183, 0.081, 0.087, 0.134, ink, true)
      k.face(dir * 0.091, -0.208, 0.263, 0.083, 0.012, accent)
    }
    k.move(18, d * 0.11, () => {
      k.lathe(
        [
          [0.067, 0.129, 0.117],
          [0.143, 0.107, 0.079],
          [0.363, 0.171, 0.09, 0, 0.043],
          [0.427, 0.093, 0.076, 0, 0.056],
        ],
        coat,
        9
      )
      k.face(-0.044, 0.238, 0.14, 0.037, 0.101, accent)
      k.face(0.017, 0.168, 0.148, 0.019, 0.213, steel)
      k.lathe(
        [
          [0.416, 0.05, 0.06, 0, 0.094],
          [0.467, 0.088, 0.089, 0, 0.081],
          [0.571, 0.097, 0.097, 0, 0.063],
        ],
        skin,
        8
      )
      k.lathe(
        [
          [0.448, 0.089, 0.051, 0, 0.016],
          [0.538, 0.107, 0.106, 0, 0.052],
          [0.615, 0.091, 0.077, 0, 0.059],
          [0.661, 0.034, 0.03, 0, 0.061],
        ],
        hair,
        8
      )
      k.face(0.004, 0.557, 0.161, 0.176, 0.027, accent)
      k.face(0.005, 0.514, 0.179, 0.157, 0.021, night)
      k.face(0.002, 0.471, 0.182, 0.081, 0.008, 0x762938)
      if (d < 0) {
        k.bar([-0.069, 0.58, 0.02], [-0.112, 0.323, -0.081], 0.103, hair, 0.047, true)
        k.bar([0.083, 0.566, 0.052], [0.121, 0.386, 0.034], 0.064, hair, 0.016, true)
      } else k.box(0, 0.554, 0.123, 0.209, 0.029, 0.145, 0x136382, true)
      k.bar([-d * 0.14, 0.364, 0.023], [-d * 0.177, 0.164, 0.149], 0.099, coat, 0.077, true)
      k.bar([-d * 0.177, 0.164, 0.149], [0, 0.197, 0.273], 0.081, coat, 0.061, true)
      k.bar([d * 0.142, 0.358, 0.023], [d * 0.218, 0.227, 0.122], 0.098, coat, 0.072, true)
      k.move(
        19,
        d * 0.133,
        () => {
          k.bar([d * 0.218, 0.227, 0.122], [0.062 * d, 0.341, 0.209], 0.072, skin, 0.054, true)
          if (d > 0) {
            k.bar([0.078, 0.337, 0.218], [-0.072, 0.416, 0.236], 0.014, bamboo)
            k.bar([0.081, 0.364, 0.226], [-0.069, 0.423, 0.241], 0.012, porcelain)
          } else k.box(0.068 * d, 0.31, 0.217, 0.078, 0.143, 0.049, ink, true)
        },
        [d * 0.218, 0.227, 0.122]
      )
      if (d > 0)
        k.lathe(
          [
            [0.178, 0.062, 0.062, 0, 0.251],
            [0.248, 0.101, 0.1, 0, 0.251],
          ],
          porcelain,
          9
        )
    })
  })
}
