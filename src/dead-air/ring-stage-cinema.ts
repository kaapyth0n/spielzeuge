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
  red,
  turn,
  type Paint,
  type Point,
} from './ring-stage-kit'
import { crowd, fences } from './ring-stage-fans'
import { cooler, halo, lamp, marque } from './ring-stage-plant'

const rose = 0xff2864,
  rust = 0x9d4246
function ticketBooth(k: BandMesh, g: BandMesh, x: number) {
  const z = -3.856
  k.at(x, 0, z, 0, () => {
    k.box(0, 0, -0.433, 1.49, 1.792, 0.851, iron, true)
    k.box(0, 0.154, -0.56, 1.594, 0.679, 1.224, 0x542345, true)
    k.face(0, 0.211, 0.061, 1.43, 0.501, art(9))
    k.box(0, 0.796, -0.169, 1.714, 0.101, 0.731, ink, true)
    k.face(0, 0.86, 0.216, 1.633, 0.027, lit(0xff8247))
    k.face(0, 0.923, 0.011, 1.386, 0.694, ink)
    for (let i = 0; i < 5; i++) {
      const a = -0.549 + i * 0.269
      k.face(a, 1.357, 0.037, 0.24, 0.211, marine)
      k.face(a, 1.387, 0.047, 0.18, 0.057, i % 2 ? 0xd56164 : 0x8c4c6a)
      k.face(a, 1.466, 0.047, 0.202, 0.036, pewter)
    }
    k.face(0, 1.608, -0.001, 1.384, 0.081, lit(0xeb5b39))
    for (const d of sides) {
      k.box(d * 0.693, 0.84, 0.025, 0.054, 0.842, 0.127, steel, true)
      k.face(d * 0.694, 0.896, 0.093, 0.027, 0.692, 0xff8844)
      k.face(d * 0.48, 0.402, 0.074, 0.129, 0.045, pink)
    }
    k.box(-0.286, 0.906, 0.079, 0.493, 0.198, 0.257, iron, true)
    k.box(-0.281, 1.097, 0.099, 0.441, 0.098, 0.198, night, true)
    k.face(-0.279, 1.129, 0.207, 0.344, 0.041, lit(0x55c6e7))
    k.box(0.29, 0.911, 0.111, 0.274, 0.13, 0.117, 0x966769)
    k.face(0.28, 0.984, 0.187, 0.212, 0.025, pewter)
    k.box(0.542, 1.061, 0.026, 0.057, 0.198, 0.101, night)
    k.hoop(0.542, 1.281, 0.049, 0.028, 0.041, steel, 9)
    k.box(0.01, 1.684, 0, 1.846, 0.086, 0.446, ink, true)
    k.face(0, 1.724, 0.239, 1.781, 0.041, gold)
  })
  halo(g, x, 1.461, z + 0.19, 2.019, 0.789, 0xfa6133, 0.347)
}

function auditorium(k: BandMesh, g: BandMesh) {
  const x = -2.938,
    z = -5.091
  const rand = rng(881)
  k.box(x, -0.073, z - 1.11, 7.619, 4.611, 2.211, iron)
  k.box(x, 0.01, z - 0.094, 7.749, 3.271, 0.223, night)
  for (const d of sides) {
    const u = x + d * 1.175
    k.box(u, 0.161, z + 0.062, 0.752, 1.831, 0.156, ink)
    k.face(u, 0.24, z + 0.154, 0.634, 1.628, art(12), 0.763)
    k.face(u, 0.809, z + 0.17, 0.041, 0.417, pewter)
    k.face(u, 1.837, z + 0.164, 0.607, 0.066, lit(0xe4756b))
    const b = x + d * 2.176
    k.box(b, 0.016, z + 0.218, 1.197, 2.111, 0.352, iron, true)
    marque(k, g, b, 0.45, z + 0.618, 0.882, 1.322, d < 0 ? 6 : 7, d < 0 ? rose : 0x28bbc8, 0.851)
    k.box(b, 0.042, z + 0.442, 1.143, 0.293, 0.578, ink)
    k.face(b, 0.178, z + 0.768, 0.981, 0.055, d < 0 ? pink : 0x4288ac)
    const col = x + d * 2.936
    k.box(col, -0.01, z + 0.349, 0.364, 3.723, 0.777, 0x623453, true)
    k.face(col, 0.164, z + 0.753, 0.296, 3.537, night)
    for (let i = 0; i < 3; i++)
      k.face(col + (i - 1) * 0.084, 0.517, z + 0.769, 0.039, 2.796, i === 1 ? lit(0xdd396b) : 0x7b3555)
    k.box(col, 0.02, z + 0.344, 0.478, 0.553, 0.961, iron, true)
    k.face(col, 0.08, z + 0.843, 0.377, 0.264, art(9))
    k.box(col, 3.27, z + 0.311, 0.431, 0.466, 0.94, night, true)
    k.face(col, 3.314, z + 0.801, 0.149, 0.271, lit(0xf13975))
    const edge = x + d * 3.431
    k.face(edge, 0.222, z + 0.043, 0.591, 2.938, art(12))
    k.face(edge, 0.417, z + 0.069, 0.441, 0.881, art(9))
    k.face(edge, 1.796, z + 0.061, 0.591, 0.161, 0x5c3756)
    for (let i = 0; i < 5; i++) {
      k.face(edge - 0.208 + i * 0.104, 2.186, z + 0.081, 0.039, 0.614, 0x75314a)
    }
  }
  for (let i = 0; i < 37; i++) {
    const u = x - 3.791 + rand() * 7.43
    k.face(u, 3.563, z + 0.068, 0.037 + rand() * 0.082, rand() * 0.884, rand() < 0.534 ? 0x372343 : 0x2a163a)
  }
  k.box(x, 3.667, z - 0.073, 7.681, 0.094, 0.463, night)
  for (let row = 0; row < 3; row++) {
    const y = 3.022 + row * 0.23
    k.box(x, y, z + 0.167, 5.749, 0.104, 0.387, row === 2 ? 0x8f4163 : 0x652855)
    k.face(x, y + 0.051, z + 0.382, 5.72, 0.046, row === 2 ? pink : 0xcc315b)
  }
  // Projecting Streamline Moderne marquee, with chasing incandescent bulbs.
  k.box(x, 1.949, z + 0.877, 5.863, 0.186, 1.776, iron, true)
  k.box(x, 2.021, z + 1.47, 5.998, 1.044, 0.537, ink, true)
  marque(k, g, x, 2.09, z + 1.926, 5.041, 0.889, 5, rose)
  for (const d of sides) {
    for (let row = 0; row < 4; row++) {
      const len = 0.369 + row * 0.157
      k.box(x + d * (2.567 + len * 0.5), 2.121 + row * 0.263, z + 1.811, len, 0.144, 0.171, night, true)
      k.face(
        x + d * (2.597 + len * 0.5),
        2.166 + row * 0.263,
        z + 1.904,
        len,
        0.065,
        row === 2 ? lit(0xff5d34) : pink
      )
    }
  }
  k.box(x, 1.911, z + 1.851, 6.177, 0.137, 0.312, ink, true)
  for (let j = 0; j < 37; j++) {
    const u = x + (j - 18) * 0.163
    k.face(u, 1.946, z + 2.013, 0.071, 0.061, lit(j % 3 ? 0xffbe53 : 0xfff9ad, 5))
  }
  k.box(x, 3.016, z + 1.756, 6.177, 0.084, 0.368, steel, true)
  k.face(x, 3.032, z + 1.949, 6.016, 0.031, gold)
  for (const d of sides) {
    for (let i = 0; i < 2; i++) {
      const u = x + d * (2.48 - i * 1.013)
      k.bar([u, 3.802, z + 0.196], [u, 3.067, z + 1.782], 0.037, night)
    }
  }
  k.box(x, 0, z + 0.783, 6.236, 0.161, 1.667, iron)
  k.box(x, 0, z + 0.874, 6.391, 0.087, 1.861, night)
  k.face(x, 0.117, z + 1.631, 6.159, 0.017, steel)
  ticketBooth(k, g, x)
  for (let i = 0; i < 5; i++) {
    const u = x + (i - 2) * 1.263
    k.barrel(u, 0.041, -3.249, 0.063, 0.071, ink, 8)
    k.barrel(u, 0.094, -3.249, 0.019, 0.456, pewter, 6)
    k.barrel(u, 0.544, -3.249, 0.042, 0.054, steel)
    if (i > 0) k.cord([u - 1.263, 0.491, -3.249], [u, 0.491, -3.249], 0.123, 0.041, 0x712339)
  }
  crowd(k, -4.687, 0.12, -3.883, 3, 0.362, 87, true, 1.064)
  crowd(k, -1.301, 0.116, -3.823, 3, 0.424, 69, false, 1.107)
  cooler(k, 0.432, 0.202, -4.337, 0.612)
  k.box(0.498, 0, -4.394, 0.91, 0.164, 0.614, night)
}

function scooter(k: BandMesh, g: BandMesh, x: number, d: number, tone: number) {
  // Wet tyres, vented fairings, a rear luggage rack and a short kickstand.
  const body: Paint = tone,
    edge: Paint = tone === rust ? 0xfa824a : 0x67bebf
  const p = (u: number, v: number, z = 0): Point => [d * u, v, z]
  const z = -3.39
  k.at(x, 0.026, z, 0.123 * d, () => {
    k.top(0, -0.01, 0, 1.96, 0.565, ink)
    for (const dir of sides) {
      const u = 0.672 * d * dir
      k.hoop(u, 0.267, 0, 0.209, 0.131, ink, 18)
      k.hoop(u, 0.267, 0.038, 0.171, 0.035, pewter, 18)
      k.hoop(u, 0.267, 0.046, 0.138, 0.027, tone, 18)
      k.hoop(u, 0.267, 0.061, 0.059, 0.089, iron, 11)
      for (let j = 0; j < 5; j++) {
        const a = (j * turn) / 5
        k.bar([u, 0.267, 0.052], [u + Math.sin(a) * 0.161, 0.267 + Math.cos(a) * 0.161, 0.052], 0.017, steel)
      }
    }
    k.bar(p(0.66, 0.283, 0.071), p(0.359, 0.849, 0.076), 0.038, pewter)
    k.bar(p(0.64, 0.257, 0.081), p(0.51, 0.527, 0.082), 0.064, iron, 0.043)
    k.bar(p(-0.67, 0.262, 0.064), p(-0.099, 0.302, 0.073), 0.09, steel, 0.134, true)
    k.bar(p(-0.61, 0.269, 0.079), p(-0.47, 0.593, 0.073), 0.047, tone)
    k.bar(p(0.057, 0.274, 0.113), p(-0.043, 0, 0.17), 0.029, iron)
    k.quad(p(-0.3, 0.227, 0.122), p(0.218, 0.2, 0.122), p(0.487, 0.61, 0.112), p(-0.398, 0.643, 0.126), iron)
    k.face(-d * 0.021, 0.308, 0.134, 0.391, 0.181, art(9))
    k.quad(p(-0.196, 0.51, 0.151), p(0.286, 0.485, 0.143), p(0.431, 0.753, 0.15), p(0.074, 0.801, 0.147), body)
    k.bar(p(-0.08, 0.693, 0.159), p(0.373, 0.641, 0.159), 0.051, edge, 0.077)
    k.bar(p(-0.769, 0.64, 0.104), p(0.096, 0.59, 0.117), 0.12, night, 0.083)
    k.bar(p(-0.767, 0.571, 0.135), p(-0.086, 0.526, 0.15), 0.129, tone, 0.069)
    k.bar(p(-0.781, 0.623, 0.132), p(-0.784, 0.536, 0.136), 0.081, red, 0.062)
    k.bar(p(-0.784, 0.397, 0.183), p(-0.092, 0.27, 0.198), 0.073, pewter, 0.094, true)
    k.bar(p(0.384, 0.818, 0.01), p(0.213, 0.932, 0.03), 0.029, iron)
    k.bar(p(0.303, 0.881, 0.027), p(0.262, 1.029, 0.025), 0.018, steel)
    k.box(d * 0.252, 1.016, 0.052, 0.082, 0.071, 0.038, night, true)
    k.quad(p(0.39, 0.652, 0.032), p(0.629, 0.623, 0.041), p(0.506, 0.949, 0.021), p(0.338, 0.875, 0.033), body)
    k.bar(p(0.607, 0.681, 0.083), p(0.564, 0.786, 0.091), 0.081, ice, 0.052)
    k.box(-d * 0.562, 0.688, 0, 0.398, 0.303, 0.319, marine, true)
    k.face(-d * 0.562, 0.719, 0.177, 0.289, 0.042, edge)
    k.face(-d * 0.562, 0.779, 0.179, 0.17, 0.134, art(8))
  })
  halo(g, x + d * 0.584, 0.762, z + 0.131, 0.373, 0.241, 0x4fe9fa, 0.486)
}

function coastPost(k: BandMesh, g: BandMesh, x: number, h: number) {
  const z = -3.879
  k.box(x, -0.064, z, 0.127, h, 0.127, iron)
  k.box(x, -0.029, z, 0.317, 0.562, 0.272, night)
  k.face(x, 0.125, z + 0.169, 0.271, 0.319, art(8))
  k.face(x, 0.571, z + 0.069, 0.044, h - 0.712, steel)
  k.face(x - 0.038, 0.694, z + 0.073, 0.023, 0.677, lit(0x3498be))
  for (let i = 0; i < 3; i++) {
    const y = h - 0.196 - i * 0.152
    k.box(x, y, z, 0.393, 0.061, 0.183, night)
    k.face(x + 0.126, y + 0.002, z + 0.099, 0.061, 0.078, pewter)
  }
  k.bar([x, h - 0.639, z], [x + 0.439, h - 0.492, z], 0.081, steel)
  lamp(k, g, x + 0.518, h - 0.536, z, 0.72, 0x79cbff)
}

export function cinema(k: BandMesh, g: BandMesh) {
  auditorium(k, g)
  for (const [x, h] of [
    [0.912, 3.457],
    [6.212, 3.232],
    [17.182, 2.97],
    [21.689, 3.086],
    [31.044, 3.67],
  ])
    coastPost(k, g, x, h)
  for (const [from, y, to, v] of [
    [0.911, 3.155, 6.23, 2.876],
    [6.219, 2.818, 8.941, 3.047],
    [14.672, 3.073, 17.182, 2.681],
    [17.18, 2.687, 21.697, 2.875],
    [26.591, 3.386, 31.042, 3.372],
    [31.04, 3.513, 34.49, 3.059],
  ]) {
    k.cord([from, y, -3.956], [to, v, -3.964], 0.473, 0.022, night)
    k.cord([from, y - 0.14, -4.039], [to, v - 0.208, -4.051], 0.576, 0.013, ink)
    k.cord([from, y + 0.126, -3.875], [to, v + 0.121, -3.874], 0.266, 0.019, iron)
  }
  scooter(k, g, 4.797, -1, rust)
  scooter(k, g, 16.257, 1, 0x275f7b)
  crowd(k, 2.779, 0.082, -4.17, 6, 0.426, 119, true, 1.271)
  fences(k, 3.677, -0.032, -3.739, 5.164, 5)
  k.top(3.518, 0.045, -3.866, 5.713, 1.519, night)
  k.box(3.518, -0.227, -3.191, 5.665, 0.314, 0.124, iron)
  k.face(3.519, 0.025, -3.117, 5.579, 0.038, 0x4b6081)
}
