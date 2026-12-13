import { rng } from './engine'
import { art, glow, rgb, shine, sides, type Kit, type Vec } from './room-kit'
import { bottle, bronze, chrome, clockFace, cup, frame, grain, panel } from './room-fixtures'
import { cat } from './room-jukebox'
import { print } from './room-prints'

const { black, ink, lead, metal, steel, white, milk, red, cold, gold, orange, rust, brass } = rgb
const TAU = Math.PI * 2
const porcelain = shine(0xffe6bc, 0.34)
const deepRed = 0x9f3140
const jade = shine(0x356268, 0.45)
const glass = shine(0x629299, 0.49)

function bowls(s: Kit, x: number, y: number, z: number, n: number) {
  for (let j = 0; j < n; j++) {
    const k = y + j * 0.044
    s.tube([x, k, z], [x, k + 0.117, z], 0.086, porcelain, 12, 0.163)
    s.tube([x, k + 0.085, z], [x, k + 0.098, z], 0.144, deepRed, 12, 0.153)
  }
  s.disc(x, y + (n - 1) * 0.044 + 0.117, z, 0.162, porcelain, 12)
}
export function ramen(s: Kit, x: number, y: number, z: number, hot = true) {
  s.at(x, y, z, 0, () => {
    s.disc(0, 0.001, 0, 0.174, 0x391929, 16)
    s.tube([0, 0.007, 0], [0, 0.186, 0], 0.089, porcelain, 20, 0.219)
    s.tube([0, 0.142, 0], [0, 0.163, 0], 0.191, deepRed, 20, 0.206)
    s.disc(0, 0.185, 0, 0.218, porcelain, 20, false, 0.202)
    s.disc(0, 0.175, 0, 0.205, 0xad5729, 18)
    s.drum(-0.093, 0.177, 0.024, 0.065, 0.016, milk, 13)
    s.drum(-0.085, 0.192, 0.019, 0.038, 0.007, 0xff9834, 12)
    for (let j = 0; j < 4; j++) {
      const points: Vec[] = []
      for (let i = 0; i < 6; i++)
        points.push([
          -0.088 + i * 0.041,
          0.188 + 0.012 * Math.sin(i * 1.72 + j),
          -0.126 + 0.027 * j + 0.023 * Math.cos(i * 2.17),
        ])
      s.wire(points, 0.007, 0xe9bf70, 4)
    }
    for (let j = 0; j < 7; j++) {
      const x = 0.05 + Math.sin(j * 1.2) * 0.049,
        z = 0.05 + Math.cos(j * 2.41) * 0.074
      s.drum(x, 0.176, z, 0.021, 0.022, j % 2 ? 0x799a46 : 0xa87243, 6)
    }
    for (const d of sides)
      s.tube([0.028, 0.168, 0.061], [0.26 + d * 0.029, 0.406, 0.19 + d * 0.01], 0.006, black, 6, 0.011)
    if (hot) s.halo(0, 0.42, 0, 0.417, 0.64, milk, 0.31, 3.8)
  })
}

export function paperLamp(s: Kit, x: number, y: number, z: number, r: number) {
  s.tube([x, y + r * 1.17, z], [x, 4.08, z], 0.013, black)
  s.at(x, y, z, 0, () => {
    const skin = glow(0xff9b43, 1.05, 4)
    for (let i = 0; i < 8; i++) {
      const radius = (t: number) => r * Math.sqrt(1 - t * t * 0.045)
      const h = (i - 4) * r * 0.274
      s.tube([0, h, 0], [0, h + r * 0.274, 0], radius(i - 4), skin, 14, radius(i - 3))
      if (i !== 0) s.tube([0, h - 0.006, 0], [0, h + 0.006, 0], radius(i - 4) + 0.003, 0x85353d, 14)
    }
    for (const dir of sides) {
      s.drum(0, dir * r * 1.09 - 0.031, 0, r * 0.604, 0.062, black, 12)
      s.drum(0, dir * r * 1.153 - 0.016, 0, r * 0.49, 0.048, bronze, 12)
      s.dial(0, 0, r * dir, 0.372 * r, 0.012, ink, 14)
      s.quad(
        [-0.127 * r, -0.134 * r, dir * (r + 0.019)],
        [0.127 * r, -0.134 * r, dir * (r + 0.019)],
        [0.248 * r, 0.021 * r, dir * (r + 0.018)],
        [-0.248 * r, 0.021 * r, dir * (r + 0.018)],
        glow(milk)
      )
      for (let j = 0; j < 3; j++)
        s.front((j - 1) * r * 0.102, 0.079 * r, dir * (r + 0.017), 0.033 * r, 0.123 * r, glow(milk))
    }
    s.disc(0, -r * 1.145 - 0.08, 0, r * 0.363, glow(milk, 1.7), 12)
    s.halo(0, 0, r * 1.086, 4.79 * r, 4.94 * r, gold, 0.195)
    s.halo(r * 0.95, 0, 0, 4 * r, 4.4 * r, gold, 0.153)
  })
}
function cooler(s: Kit) {
  s.at(0.11, 0, -5.41, 0, () => {
    s.box(0, 0.033, 0, 1.52, 2.284, 1.082, jade, 0.064)
    s.front(0, 0.074, 0.552, 1.398, 0.269, art(print.grate))
    s.front(0, 1.998, 0.572, 1.46, 0.298, art(print.sign, white, 0.84))
    for (const d of sides) {
      s.front(d * 0.359, 0.418, 0.556, 0.666, 1.483, ink)
      for (let j = 0; j < 3; j++) {
        s.front(
          d * 0.36,
          0.462 + j * 0.47,
          0.566,
          0.58,
          0.452,
          art([521, 1536 + 166 * (j % 3), 485, 165], white, 0.54)
        )
        s.front(d * 0.36, 0.423 + j * 0.467, 0.576, 0.619, 0.022, glow(cold, 1.02))
      }
      s.box(d * 0.087, 0.96, 0.584, 0.038, 0.511, 0.061, chrome)
      s.front(d * 0.672, 0.377, 0.569, 0.018, 1.544, glow(cold, 0.76))
    }
    s.halo(0, 1.142, 0.631, 2.61, 2.89, cold, 0.086)
  })
  clockFace(s, 0.11, 3.11, -5.92, 0.449)
}
function backBar(s: Kit) {
  const rand = rng(7314)
  s.at(-3.9, 0, -5.32, 0, () => {
    s.box(0, 0.034, -0.043, 5.442, 0.863, 1.13, lead, 0.036)
    s.box(0, 0.897, -0.035, 5.466, 0.091, 1.229, chrome, 0.03)
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 0.88
      s.front(x, 0.116, 0.536, 0.833, 0.733, panel)
      s.front(x, 0.682, 0.541, 0.683, 0.098, ink)
      s.box(x, 0.716, 0.567, 0.523, 0.036, 0.087, chrome)
      if (i % 2 === 0) s.front(x, 0.183, 0.544, 0.518, 0.319, art(print.grate))
    }
    s.front(0, 1.047, -0.655, 5.342, 1.772, deepRed)
    for (let i = 0; i < 14; i++) {
      const x = (i - 6.5) * 0.377
      s.box(x, 1.052, -0.631, 0.343, 1.675, 0.066, grain)
      for (const y of [1.16, 2.56]) s.dial(x, y, -0.591, 0.033, 0.014, bronze, 8)
    }
    for (const y of [1.438, 2.024]) {
      s.box(0, y, -0.387, 5.171, 0.082, 0.48, grain, 0.028)
      s.front(0, y + 0.024, -0.134, 5.03, 0.026, glow(gold, 0.967))
    }
    s.box(0, 2.634, -0.337, 5.332, 0.184, 0.539, ink, 0.033)
    s.front(0, 2.668, -0.056, 5.238, 0.073, glow(0xff7c39, 1.26))
    for (let i = 0; i < 14; i++) {
      const x = (i - 6.5) * 0.347
      if (i % 5 === 0) bowls(s, x, 1.521, -0.322, 4)
      else bottle(s, x, 1.521, -0.33, rand() * 0.22 + 0.188, [0x614435, 0x87602d, 0x6a873f, 0x9c3233][i % 4], i)
    }
    for (let j = 0; j < 5; j++) {
      const x = j * 1.066 - 2.13
      s.box(x, 2.122, -0.407, 0.94, 0.376, 0.33, ink)
      s.front(x, 2.131, -0.236, 0.911, 0.343, art([522, 1536, 489, 164], white, 0.29))
    }
    for (let i = 0; i < 4; i++) bowls(s, -2.262 + i * 0.357, 1.016, 0.031, 3 + (i % 2))
    for (const x of [1.34, 1.71, 2.11]) bottle(s, x, 0.989, 0.202, 0.448, 0x694139)
    s.top(0, 1.017, 0.142, 1.82, 0.572, ink)
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 0.271
      s.top(x, 1.026, 0.146, 0.227, 0.493, chrome)
      s.top(x, 1.037, 0.146, 0.177, 0.443, [rust, 0x9da24d, 0x6d4a36, 0xe2bf71, 0xbc4f34, 0xe8c988][i])
      s.tube([x, 1.048, 0.226], [x - 0.027, 1.136, 0.421], 0.013, chrome)
    }
    // The scorched copper kitchen sign predates the new front facade.
    s.box(0, 2.89, -0.206, 4.443, 1.104, 0.263, grain, 0.041)
    s.front(0, 2.917, -0.063, 4.313, 1.04, art(print.sign, white, 1.01))
    for (let i = 0; i < 19; i++) {
      const x = (i - 9) * 0.221
      s.dial(x, 2.912, -0.039, 0.021, 0.014, glow(gold, 1.49), 8)
    }
    s.halo(0, 3.463, 0.051, 5.66, 1.66, orange, 0.134)
  })
  cooler(s)
}
function cooktop(s: Kit) {
  s.at(-6.35, 0, 0.61, Math.PI * 0.5, () => {
    s.box(0, 0.053, -0.053, 7.27, 0.85, 1.1, grain, 0.074)
    s.box(0, 0.883, 0, 7.29, 0.131, 1.256, chrome, 0.021)
    for (let i = 0; i < 9; i++) {
      const x = (i - 4) * 0.795
      s.front(x, 0.128, 0.518, 0.752, 0.72, i % 3 ? panel : art(print.grate))
      s.box(x, 0.687, 0.547, 0.494, 0.036, 0.081, ink)
      if (i > 2 && i < 6)
        for (const d of sides) {
          s.dial(x + d * 0.18, 0.818, 0.552, 0.042, 0.062, d > 0 ? red : metal, 9)
          s.dial(x + d * 0.18, 0.818, 0.62, 0.021, 0.016, ink, 9)
        }
    }
    // A row of burners, stock pots and a hood with a band of amber light.
    s.top(0.134, 1.023, 0.113, 2.412, 0.79, ink)
    for (const x of [-0.61, 0.14, 0.88]) {
      s.drum(x, 1.041, 0.071, 0.29, 0.042, glow(0x689fff, 0.86, 6))
      s.drum(x, 1.096, 0.071, 0.267, 0.291, chrome, 15, 0.299)
      s.disc(x, 1.393, 0.071, 0.277, 0xab4430, 15)
      s.disc(x, 1.401, 0.071, 0.303, steel, 15, false, 0.279)
      for (const d of sides) s.box(x + d * 0.31, 1.299, 0.071, 0.105, 0.047, 0.18, bakelite)
      s.halo(x, 1.81, 0.071, 0.407, 0.846, milk, 0.239, x + 2)
    }
    s.box(0, 2.272, -0.09, 3.32, 0.196, 1.152, panel, 0.032)
    s.top(0, 2.259, -0.12, 3.117, 0.761, art(print.grate))
    s.front(0, 2.331, 0.501, 3.153, 0.047, glow(milk, 1.34))
    s.quad([-1.66, 2.453, 0.484], [1.66, 2.453, 0.484], [1.18, 3.026, 0.049], [-1.18, 3.026, 0.049], panel)
    s.box(0, 3.036, -0.268, 1.477, 0.943, 0.573, art(print.grate))
    s.halo(0, 2.206, 0.519, 3.66, 0.814, gold, 0.314)
    for (const d of sides) {
      frame(s, d * 2.618, 1.857, -0.579, 1.632, 0.969, print.chart, 0.62, grain)
      s.box(d * 2.568, 1.632, -0.378, 1.871, 0.074, 0.486, woodPanel)
      for (let j = 0; j < 5; j++)
        bottle(s, d * 2.569 + (j - 2) * 0.289, 1.14, -0.212, 0.389, [0x406d60, 0xe4663e, 0x8e5732][j % 3], j)
      s.box(d * 2.581, 1.026, -0.197, 1.739, 0.116, 0.334, grain)
      s.tube([d * 3.47, 1.01, -0.417], [d * 3.47, 3.91, -0.417], 0.047, bronze)
      s.box(d * 2.53, 3.115, -0.137, 1.634, 0.222, 0.341, lead)
      s.front(d * 2.53, 3.149, 0.049, 1.561, 0.103, glow(orange, 0.834))
    }
  })
}
const woodPanel = 0x874732
const bakelite = 0x3e3345

function seat(s: Kit, z: number) {
  const x = -1.69
  s.drum(x, 0.018, z, 0.287, 0.087, chrome, 16, 0.21)
  s.drum(x, 0.105, z, 0.053, 0.521, chrome)
  s.drum(x, 0.62, z, 0.137, 0.086, black, 12, 0.19)
  s.drum(x, 0.632, z, 0.311, 0.059, chrome, 16)
  s.drum(x, 0.689, z, 0.316, 0.132, shine(0xbf3639, 0.317), 16, 0.31)
  s.disc(x, 0.825, z, 0.288, deepRed, 16)
  for (let i = 0; i < 14; i++) {
    const p = (j: number): Vec => [x + Math.cos((j * TAU) / 14) * 0.199, 0.337, z + Math.sin((j * TAU) / 14) * 0.199]
    s.tube(p(i), p(i + 1), 0.018, chrome, 5)
    if (i === 0 || i === 7) s.tube([x, 0.337, z], p(i), 0.018, chrome, 5)
  }
}
function ticket(s: Kit) {
  s.at(-2.65, 1.09, 1.9, Math.PI / 2, () => {
    s.box(0, 0.001, 0, 0.481, 0.024, 0.681, deepRed, 0.035)
    s.top(0, 0.029, 0, 0.456, 0.649, ink)
    s.at(0.015, 0.033, 0.028, -0.162, () => {
      s.top(0, 0.003, 0, 0.252, 0.476, art(print.page, white, 0.461))
      s.quad([-0.124, 0.003, -0.238], [0.124, 0.003, -0.238], [0.124, 0.049, -0.292], [-0.124, 0.049, -0.292], milk)
      for (let j = 0; j < 3; j++) s.top(0.092, 0.007, 0.084 + j * 0.027, 0.049, 0.008, red)
    })
    for (let i = 0; i < 3; i++) {
      s.drum(-0.171, 0.031, -0.135 + i * 0.131, 0.046, 0.017, bronze, 12)
      s.disc(-0.171, 0.049, -0.135 + i * 0.131, 0.026, brass, 12, false, 0.021)
    }
    s.tube([0.173, 0.047, 0.264], [0.192, 0.048, -0.169], 0.012, red)
  })
}
function till(s: Kit) {
  s.at(-3.754, 1.096, 3.111, Math.PI * 0.5, () => {
    s.box(0, 0.01, 0, 0.618, 0.161, 0.627, grain, 0.029)
    s.front(0, 0.039, 0.327, 0.559, 0.114, panel)
    s.front(0, 0.092, 0.334, 0.084, 0.013, ink)
    s.box(0, 0.177, -0.15, 0.571, 0.284, 0.279, shine(0x587976), 0.049)
    s.front(0, 0.272, 0.005, 0.433, 0.147, ink)
    s.front(0, 0.296, 0.009, 0.351, 0.103, art([200, 786, 120, 58], white, 0.75))
    s.box(0, 0.171, 0.143, 0.562, 0.058, 0.263, jade)
    for (let k = 0; k < 4; k++)
      for (let j = 0; j < 7; j++)
        s.box((j - 3) * 0.07, 0.227, 0.058 + k * 0.056, 0.054, 0.034, 0.049, j === 6 ? red : milk)
    s.top(0, 0.469, -0.165, 0.274, 0.021, ink)
    s.quad(
      [-0.103, 0.466, -0.166],
      [0.103, 0.466, -0.166],
      [0.103, 0.67, -0.089],
      [-0.103, 0.67, -0.089],
      art(print.page)
    )
  })
}
export function service(s: Kit) {
  backBar(s)
  cooktop(s)
  s.box(-2.84, 0.014, 1.1, 1.032, 0.932, 4.641, woodPanel, 0.082)
  s.box(-3.987, 0.014, 3.15, 1.389, 0.932, 0.668, woodPanel, 0.07)
  s.box(-2.84, 0.94, 1.1, 1.159, 0.149, 4.738, grain, 0.087)
  s.box(-3.967, 0.942, 3.148, 1.906, 0.147, 0.841, grain, 0.079)
  s.top(-2.84, 1.092, 1.069, 0.948, 4.441, shine(0x97524a, 0.57))
  s.at(-2.31, 0, 1.1, Math.PI * 0.5, () => {
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 1.107
      s.front(x, 0.116, 0.003, 1.087, 0.736, art(print.vinyl))
      s.box(x - 0.531, 0.139, 0.024, 0.041, 0.687, 0.041, bronze)
    }
    s.front(0, 0.128, 0.023, 4.423, 0.05, glow(orange, 0.81))
    s.box(0, 0.911, 0.021, 4.56, 0.061, 0.084, chrome)
    s.box(0, 1.015, 0.057, 4.59, 0.036, 0.04, glow(gold, 1.02))
    s.tube([-2.14, 0.216, 0.109], [2.14, 0.216, 0.109], 0.029, bronze)
    for (const x of [-2, -1, 0, 1, 2]) s.tube([x, 0.216, 0], [x, 0.216, 0.11], 0.026, bronze)
    s.halo(0, 1.019, 0.103, 4.73, 0.411, gold, 0.15)
  })
  for (const z of [-0.61, 0.55, 2.88]) seat(s, z)
  cat(s, -2.772, 1.098, 3.126, Math.PI * 0.33)
  ticket(s)
  till(s)
  ramen(s, -2.704, 1.1, 0.221)
  cup(s, -2.698, 1.1, 0.851, milk, true)
  bottle(s, -3.121, 1.106, 1.041, 0.301, 0x855445)
  bottle(s, -3.106, 1.106, 0.868, 0.228, 0x966032)
  bottle(s, -3.115, 1.106, 2.502, 0.296, 0xa84335)
  s.box(-2.856, 1.099, 2.711, 0.213, 0.143, 0.148, bronze, 0.019)
  s.top(-2.856, 1.251, 2.711, 0.127, 0.013, black)
  s.front(-2.857, 1.255, 2.711, 0.109, 0.098, ivoryNapkin)
  for (const x of [-2.4, -3.244]) s.tube([x, 2.563, -1.23], [x, 2.563, 3.52], 0.029, bronze)
  for (const z of [-1.144, 3.493]) for (const x of [-2.4, -3.244]) s.tube([x, 2.553, z], [x, 4.01, z], 0.018, black)
  // Cloth curtains hang just behind the pass, high enough for the chef.
  for (let i = 0; i < 9; i++) {
    const z = -0.978 + i * 0.51
    s.quad(
      [-3.248, 2.098, z - 0.236],
      [-3.241, 2.089, z + 0.236],
      [-3.231, 2.56, z + 0.232],
      [-3.23, 2.56, z - 0.236],
      i % 3 === 0 ? deepRed : 0x88333c
    )
    s.at(-3.217, 2.211, z, Math.PI * 0.5, () => {
      s.dial(0, 0.112, 0, 0.127, 0.01, milk, 14)
      s.quad([-0.049, 0.047, 0.015], [0.049, 0.047, 0.015], [0.087, 0.114, 0.015], [-0.087, 0.114, 0.015], deepRed)
      for (let j = 0; j < 3; j++) s.front((j - 1) * 0.036, 0.132, 0.014, 0.018, 0.052, deepRed)
    })
  }
  for (const z of [-0.831, 0.738, 2.42]) paperLamp(s, -2.328, 2.736, z, 0.255)
}
const ivoryNapkin = 0xffdbbd
export function condiments(s: Kit, x: number, y: number, z: number) {
  const rand = rng(Math.floor(Math.abs(z) * 783))
  s.at(x, y, z, 0, () => {
    s.box(0, 0.007, 0, 0.447, 0.041, 0.318, grain, 0.019)
    for (const d of sides)
      bottle(s, 0.041, d > 0 ? 0.051 : 0.049, d * 0.071, d > 0 ? 0.248 : 0.197, d > 0 ? 0xc33833 : 0xd19236)
    s.drum(-0.127, 0.048, 0, 0.061, 0.151, glass, 11)
    for (let j = 0; j < 12; j++) {
      const rad = rand() * 0.051,
        angle = rand() * 6.28
      const x = Math.cos(angle) * rad,
        z = Math.sin(angle) * rad
      s.tube([x - 0.127, 0.128, z], [x * 1.37 - 0.127, 0.291 + rand() * 0.068, z * 1.37], 0.006, 0xeead67, 4)
    }
  })
}
