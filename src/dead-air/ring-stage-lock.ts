import { rng } from './engine'
import {
  art,
  BandMesh,
  ink,
  iron,
  night,
  marine,
  lit,
  sides,
  steel,
  cyan,
  pewter,
  turn,
  type Point,
} from './ring-stage-kit'
import { crowd, fences } from './ring-stage-fans'
import { cooler, halo, lamp, lattice } from './ring-stage-plant'
import { plume } from './ring-stage-market'

const copper = 0xbf5142,
  lead = 0x304057,
  oxide = 0x773c45,
  teal = 0x228497
const warning = lit(0xff7241, 14)

function panel(k: BandMesh, x: number, y: number, z: number, w: number, h: number, n: number) {
  const rand = rng(n)
  k.box(x, y, z - 0.154, w, h, 0.293, lead)
  const l = x - w * 0.5
  const gap = w / n
  for (let i = 0; i < n; i++) {
    const u = l + gap * (i + 0.5)
    k.face(u, y + 0.013, z, gap - 0.018, h - 0.033, i % 3 ? 0x342f49 : 0x493245)
    k.face(u - gap * 0.47, y + 0.031, z + 0.014, 0.013, h - 0.073, steel)
    k.face(u + gap * 0.39, y + 0.052, z + 0.014, 0.023, h - 0.109, night)
    for (let j = 0; j < 7; j++) {
      const left = u + (rand() - 0.5) * gap * 0.84,
        top = y + h - rand() ** 3 * h * 0.853
      k.face(
        left,
        top - 0.041,
        z + 0.021,
        0.009 + rand() * 0.023,
        0.022 + rand() * 0.203,
        rand() < 0.61 ? 0x542a3f : 0x2d233b
      )
    }
  }
  for (const a of [y + 0.031, y + h - 0.032]) {
    k.face(x, a, z + 0.035, w, 0.041, iron)
    for (let i = 0; i < n; i++) k.face(l + gap * (i + 0.5), a + 0.008, z + 0.044, 0.022, 0.023, pewter)
  }
}

function impeller(k: BandMesh, g: BandMesh, x: number, y: number, z: number, r: number) {
  k.at(
    x,
    y,
    z,
    0,
    () => {
      k.hoop(0, 0, 0.022, 0.603, 1.203, ink, 36)
      k.hoop(0, 0, 0.038, 1.102, 0.203, lead, 36)
      k.hoop(0, 0, 0.042, 1.178, 0.019, pewter, 36)
      k.hoop(0, 0, 0.053, 0.972, 0.162, 0x19566e, 36)
      k.hoop(0, 0, 0.074, 0.902, 0.066, lit(0x38f9ee, 2), 36)
      k.hoop(0, 0, 0.082, 0.791, 0.197, 0x2698b1, 32)
      k.hoop(0, 0, 0.091, 0.545, 0.331, 0x244864, 30)
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * turn
        k.at(
          0,
          0,
          0,
          0,
          () => {
            k.box(0, 1.041, 0.124, 0.133, 0.178, 0.174, i % 4 === 0 ? oxide : iron, true)
            k.face(0, 1.122, 0.226, 0.069, 0.061, steel)
            k.face(0, 1.147, 0.231, 0.046, 0.026, pewter)
            k.face(0, 0.989, 0.143, 0.199, 0.032, i % 4 === 0 ? warning : 0x51b2c7)
            k.face(0.193, 1.064, 0.111, 0.023, 0.104, night)
          },
          1,
          0,
          a
        )
      }
      k.move(5, 0.077, () => {
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * turn
          const pt = (q: number, r: number, z: number): Point => [r * Math.cos(a + q), r * Math.sin(a + q), z]
          k.quad(
            pt(0.019, 0.151, 0.117),
            pt(0.146, 0.642, 0.117),
            pt(0.431, 0.848, 0.122),
            pt(0.38, 0.178, 0.146),
            night
          )
          k.quad(
            pt(0.152, 0.644, 0.122),
            pt(0.103, 0.936, 0.127),
            pt(0.391, 0.952, 0.123),
            pt(0.436, 0.832, 0.126),
            iron
          )
          k.quad(
            pt(0.38, 0.163, 0.161),
            pt(0.43, 0.821, 0.147),
            pt(0.562, 0.713, 0.143),
            pt(0.52, 0.267, 0.156),
            lead
          )
          k.bar(pt(0.42, 0.796, 0.169), pt(0.376, 0.284, 0.166), 0.023, 0x2592af, 0.008)
          k.bar(pt(0.116, 0.888, 0.169), pt(0.352, 0.926, 0.161), 0.061, 0x7d4a47)
        }
      })
      for (let i = 0; i < 6; i++) {
        const a = (i * turn) / 6
        k.bar([0, 0, 0.237], [Math.sin(a), Math.cos(a), 0.228], 0.041, night)
      }
      k.hoop(0, 0, 0.236, 0.689, 0.022, iron, 26)
      k.hoop(0, 0, 0.236, 0.417, 0.029, ink, 24)
      k.hoop(0, 0, 0.253, 0.161, 0.319, iron, 22)
      k.hoop(0, 0, 0.262, 0.241, 0.069, lead, 18)
      k.hoop(0, 0, 0.283, 0.161, 0.047, ink, 18)
      k.hoop(0, 0, 0.289, 0.069, 0.122, teal, 14)
      k.hoop(0, 0, 0.301, 0.099, 0.024, cyan, 18)
    },
    r
  )
  halo(g, x, y, z + 0.347 * r, 2.846 * r, 2.523 * r, 0x45e6fa, 0.289)
}

function turbine(k: BandMesh, g: BandMesh) {
  const x = 23.668,
    z = -5.137
  k.box(x, -0.81, z - 1.11, 7.126, 4.234, 2.189, night)
  panel(k, x, 0.164, z, 6.927, 3.126, 13)
  k.face(x, 0.314, z + 0.027, 6.78, 1.421, art(12, 0x82759d))
  k.box(x, 3.123, z + 0.211, 7.15, 0.282, 0.746, ink, true)
  k.face(x, 3.188, z + 0.597, 7.081, 0.061, 0x8c4b50)
  k.face(x, 3.27, z + 0.616, 7.111, 0.032, 0x926473)
  k.box(x, 3.391, z - 0.421, 6.859, 0.781, 1.453, iron)
  for (let i = 0; i < 5; i++) {
    const u = x + (i - 2) * 1.324
    k.face(u, 3.427, z + 0.321, 1.207, 0.51, art(9))
    k.bar([u - 0.371, 3.808, z + 0.452], [u + 0.391, 3.432, z + 0.439], 0.043, steel)
  }
  for (const d of sides) {
    const u = x + 3.269 * d
    k.box(u, 0.021, z + 0.216, 0.614, 3.368, 0.842, iron, true)
    k.box(u, 0.257, z + 0.578, 0.493, 2.914, 0.461, night, true)
    k.face(u, 0.343, z + 0.821, 0.339, 2.684, art(9))
    k.box(u, 0.008, z + 0.461, 0.759, 0.47, 0.962, iron)
    k.face(u, 0.077, z + 0.956, 0.526, 0.282, art(8))
    k.bar([u, 2.24, z + 0.276], [u - d * 0.771, 3.256, z + 0.281], 0.119, iron)
    k.face(u + d * 0.212, 0.544, z + 0.833, 0.039, 2.213, lit(0x29bdda, 2))
    k.box(u, 2.953, z + 0.578, 0.484, 0.194, 0.601, iron)
    lamp(k, g, u, 2.776, z + 0.928, 0.931, 0x64ceda)
    k.cord([u, 3.218, z + 0.818], [u - d * 1.602, 3.337, z + 0.561], 0.316, 0.026, ink)
  }
  k.box(23.059, 0.124, z + 0.201, 3.023, 2.971, 0.354, marine)
  k.face(23.056, 0.191, z + 0.391, 2.861, 2.814, ink)
  k.face(23.042, 0.231, z + 0.406, 2.783, 2.756, art(10, 0x547588))
  impeller(k, g, 23.058, 1.683, z + 0.467, 1.047)
  for (const d of sides) {
    const u = 23.054 + d * 1.51
    k.bar([u, 0.226, z + 0.581], [u, 2.989, z + 0.581], 0.074, lead, 0.074, true)
    for (let i = 0; i < 6; i++) k.face(u, 0.517 + i * 0.358, z + 0.628, 0.117, 0.044, steel)
    k.box(23.063 + d * 1.132, 2.684, z + 0.54, 0.322, 0.265, 0.203, ink)
    k.face(23.062 + d * 1.132, 2.754, z + 0.663, 0.231, 0.121, warning)
  }
  // Condenser pipes step out from the wall and turn down below the quay.
  for (let j = 0; j < 3; j++) {
    const x0 = 20.836 + j * 0.182,
      h = 1.473 + j * 0.191,
      z0 = z + 0.791
    k.bar([x0, 0.124, z0], [x0, h, z0], 0.139, j === 2 ? copper : steel, 0.139, true)
    k.bar([x0, h, z0], [x0 + 0.182, h + 0.171, z0], 0.139, j === 2 ? oxide : steel, 0.139, true)
    k.bar([x0 + 0.182, h + 0.171, z0], [21.552, h + 0.171, z0], 0.139, j === 2 ? copper : steel, 0.139, true)
    for (let i = 0; i < 3; i++) k.box(x0, 0.513 + i * 0.412, z0, 0.178, 0.062, 0.171, night)
    k.face(x0 - 0.021, 0.341, z0 + 0.087, 0.018, h - 0.451, j === 2 ? 0xd7754f : pewter)
  }
  k.box(21.046, 2.211, z + 0.559, 0.769, 0.696, 0.423, ink, true)
  k.face(21.04, 2.24, z + 0.791, 0.701, 0.611, art(8))
  k.face(21.04, 2.221, z + 0.809, 0.709, 0.038, warning)
  k.face(25.554, 0.347, z + 0.151, 1.544, 2.648, art(12, 0xc3b5ea))
  k.box(25.561, 2.323, z + 0.39, 1.814, 0.623, 0.482, night)
  k.face(25.544, 2.374, z + 0.65, 1.607, 0.542, art(9))
  for (let i = 0; i < 3; i++) k.face(25.081 + i * 0.461, 2.554, z + 0.661, 0.317, 0.169, warning)
  k.cord([24.62, 2.527, z + 0.667], [26.591, 2.188, z + 0.442], 0.873, 0.056, ink)
  k.cord([24.59, 2.416, z + 0.672], [26.592, 2.079, z + 0.493], 0.881, 0.033, oxide)
  cooler(k, 25.276, 0.311, z + 0.639, 0.893)
  cooler(k, 26.115, 0.336, z + 0.698, 0.615)
  k.box(25.564, 0.058, z + 0.721, 1.618, 0.224, 0.651, night)
  k.box(x, -0.422, -4.262, 7.338, 0.494, 2.187, night)
  k.box(x, 0.022, -3.341, 7.312, 0.137, 0.466, iron)
  k.face(x, 0.075, -3.096, 7.221, 0.031, lit(0x368ea7))
  for (let i = 0; i < 7; i++) {
    k.face(20.497 + i * 1.048, 0.178, -3.259, 0.619, 0.13, art(8), 0.752)
  }
  fences(k, 23.681, 0.134, -3.527, 6.97, 7)
  plume(g, 21.03, 0.311, -3.435, 0xa9d1ff, 1.21)
  plume(g, 25.63, 0.454, -3.441, 0x9fe5ee, 0.894)
}

function container(k: BandMesh, x: number, y: number, z: number, w: number, h: number, tone: number) {
  k.box(x, y, z, w, h, 0.827, tone, true)
  k.face(x, y + 0.019, z + 0.418, w - 0.022, 0.061, ink)
  k.face(x, y + h - 0.086, z + 0.419, w - 0.012, 0.048, steel)
  const n = Math.floor(w / 0.131)
  for (let j = 0; j < n; j++) {
    const u = x + w * ((j + 0.5) / n - 0.5)
    k.face(u, y + 0.107, z + 0.422, 0.044, h - 0.229, iron)
    k.face(u + 0.028, y + 0.107, z + 0.429, 0.011, h - 0.217, pewter)
  }
  k.face(x - w * 0.27, y + h * 0.37, z + 0.431, w * 0.209, h * 0.37, art(8))
  for (const d of sides) k.face(x + d * (w * 0.5 - 0.056), y + 0.052, z + 0.441, 0.063, h - 0.084, night)
}

function gantry(k: BandMesh, g: BandMesh) {
  const x = 29.468,
    z = -4.815
  for (const d of sides) {
    const u = x + d * 2.559
    lattice(k, u, 0.006, z, 0.252, 3.723, oxide)
    k.box(u, 0.08, z + 0.157, 0.432, 0.579, 0.513, iron, true)
    k.face(u, 0.113, z + 0.433, 0.361, 0.388, art(9))
    k.bar([u, 0.613, z], [u - d * 0.164, 3.361, z], 0.086, copper, 0.068)
    k.bar([u, 2.18, z], [u - d * 0.672, 3.376, z], 0.214, oxide, 0.133, true)
    k.bar([u, 2.346, z + 0.121], [u - d * 0.613, 3.279, z + 0.118], 0.029, 0xd58468)
    k.face(u, 0.881, z + 0.167, 0.038, 1.177, warning)
    lamp(k, g, u, 3.164, z + 0.419, 0.686, 0xff7847)
  }
  k.box(x, 3.186, z, 6.106, 0.151, 0.442, night)
  k.box(x, 3.57, z, 6.121, 0.079, 0.26, oxide)
  k.face(x, 3.304, z + 0.237, 5.899, 0.028, 0xd76446)
  for (let i = 0; i < 22; i++) {
    const u = x - 3.013 + i * 0.271
    k.bar([u, 3.299 + 0.284 * (i % 2), z + 0.033], [u + 0.271, 3.583 - 0.284 * (i % 2), z + 0.034], 0.056, copper)
  }
  // The travelling block and all four lines share the lift phase. The
  // rope vertices stretch above the spreader; the container stays rigid.
  k.at(x, 3.294, z + 0.093, 0, () =>
    k.move(13, 0.374, () => {
      k.box(0, -0.214, 0, 0.821, 0.294, 0.512, oxide, true)
      k.face(0, -0.147, 0.267, 0.647, 0.096, art(8))
      for (const d of sides) {
        k.bar([d * 0.173, -0.142, 0], [d * 0.598, -0.884, 0], 0.018, steel)
        k.bar([d * 0.194, -0.19, 0], [d * 0.531, -0.879, 0], 0.014, ink)
        k.box(d * 0.229, -0.252, 0.049, 0.156, 0.123, 0.216, iron)
      }
      k.box(0, -0.971, 0, 1.692, 0.109, 0.683, ink)
      k.face(0, -0.934, 0.356, 1.66, 0.057, warning)
      container(k, 0, -1.726, 0, 1.581, 0.761, 0x743446)
    })
  )
  k.box(x, -0.419, z + 0.477, 5.766, 0.501, 2.386, night)
  k.face(x, -0.011, z + 1.689, 5.518, 0.067, lit(0xd75739))
  fences(k, x, 0.076, z + 1.166, 5.129, 6)
  crowd(k, x - 0.567, 0.096, z + 0.504, 6, 0.426, 9, true, 1.173)
  k.box(x + 1.766, 0.081, z + 0.506, 0.887, 0.681, 0.629, iron, true)
  k.face(x + 1.766, 0.174, z + 0.848, 0.757, 0.519, art(8))
}

function drydock(k: BandMesh, g: BandMesh) {
  const x = 34.189,
    z = -5.741
  k.box(x, 0, z, 4.813, 3.484, 0.527, iron)
  panel(k, x, 0.027, z + 0.311, 4.692, 3.336, 11)
  for (let i = 0; i < 3; i++) {
    const u = 32.23 + i * 0.261
    k.box(u, 0.029, z + 0.638, 0.161, 3.351, 0.226, steel)
    for (let j = 0; j < 6; j++) k.box(u, 0.367 + j * 0.569, z + 0.642, 0.187, 0.066, 0.273, night)
    k.face(u - 0.041, 0.086, z + 0.792, 0.022, 3.145, i === 1 ? 0xd26c4f : pewter)
  }
  container(k, x - 0.462, 0.16, z + 1.232, 2.684, 1.074, 0x2c4061)
  container(k, x + 0.171, 1.24, z + 0.998, 2.553, 1.13, 0x883944)
  k.box(x, -0.282, z + 1.377, 4.713, 0.417, 2.476, iron)
  cooler(k, x + 0.284, 2.454, z + 0.867, 0.876)
  k.face(x - 0.467, 0.871, z + 1.699, 2.417, 0.072, 0x3394ba)
  k.face(x + 0.217, 2.106, z + 1.517, 2.311, 0.042, warning)
  k.box(32.202, 1.539, z + 1.334, 0.491, 0.361, 0.721, iron)
  lamp(k, g, 32.298, 1.829, z + 1.798, 0.773, 0x37cef5)
  plume(g, 33.173, 0.169, z + 2.118, 0xf6bdb5, 1.131)
}

export function floodgate(k: BandMesh, g: BandMesh) {
  turbine(k, g)
  gantry(k, g)
  drydock(k, g)
}
