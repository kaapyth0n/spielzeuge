import { art, glow, rgb, shine, sides, type Kit, type Vec } from './room-kit'
import { bronze, chrome, cup, frame, grain, pad, plant, switchBox, tamarisk } from './room-fixtures'
import { jukebox } from './room-jukebox'
import { service, condiments, paperLamp, ramen } from './room-kitchen'
import { print } from './room-prints'

const { black, ink, lead, metal, white, milk, red, pink, cold, gold, wood } = rgb
const TAU = Math.PI * 2
const crimson = shine(0xba3842, 0.34)
const cream = shine(0xffc991, 0.38)

function boat(s: Kit) {
  // Last ferry's ticket is folded inside out. Only 07 remains legible.
  const paper = glow(0xffe6c1, 0.87)
  s.at(4.93, 0.89, -1.34, -Math.PI * 0.5 - 0.19, () => {
    for (const d of sides) {
      const x = 0.146 * d
      s.quad([x, 0.009, 0.094], [0, 0.001, 0.109], [0, 0.091, 0.146], [d * 0.257, 0.166, 0], paper)
      s.quad([x, 0.009, -0.094], [0, 0.001, -0.109], [0, 0.091, -0.146], [d * 0.257, 0.166, 0], cream)
      s.quad([x, 0.009, 0.094], [x, 0.009, -0.094], [d * 0.257, 0.166, 0], [d * 0.257, 0.166, 0.001], 0xefad7f)
      s.quad([x, 0.043, 0], [0, 0.04, d * 0.079], [0, 0.231, 0], [0.009 * d, 0.224, 0], d > 0 ? paper : 0xe9b083)
      s.quad([x, 0.043, 0], [0, 0.04, -d * 0.079], [0, 0.231, 0], [0.009 * d, 0.224, 0], d < 0 ? paper : 0xe9b083)
      s.tube([0, 0.076, 0.143], [d * 0.212, 0.127, 0.013], 0.006, red, 4)
    }
    s.at(-0.027, 0.391, 0.099, 0, () => s.when((k) => !!(k & 8), tamarisk), 1.9)
    s.front(0, 0.026, 0.148, 0.096, 0.043, art([1288, 1122, 231, 51], white, 0.53))
  })
}

function booth(s: Kit, z: number, far: boolean) {
  const x = 5.66
  for (const d of sides) {
    s.at(x, 0, z + d * 1.164, d > 0 ? Math.PI : 0, () => {
      s.box(0, 0.019, 0, 2.4, 0.327, 0.73, wood, 0.087)
      s.box(0, 0.23, 0, 2.436, 0.154, 0.802, lead, 0.091)
      s.box(0, 0.323, 0, 2.451, 0.066, 0.803, chrome, 0.083)
      pad(s, 0, 0.373, 0.068, 2.469, 0.199, 0.706, crimson)
      s.front(0, 0.497, 0.424, 2.323, 0.012, cream)
      s.box(0, 0.25, -0.301, 2.532, 0.991, 0.245, grain, 0.074)
      s.box(0, 1.203, -0.303, 2.548, 0.067, 0.268, chrome, 0.062)
      s.at(
        0,
        0.533,
        -0.14,
        0,
        () => {
          for (let j = 0; j < 12; j++) {
            const xx = (j - 5.5) * 0.204
            pad(s, xx, 0, 0, 0.201, 0.671, 0.207, j < 4 || j > 7 ? crimson : cream)
            s.front(xx - 0.079, 0.058, 0.107, 0.008, 0.555, j < 4 || j > 7 ? 0xf88179 : 0xbe824f)
          }
        },
        -0.142
      )
      for (const side of sides) {
        const end = side * 1.236
        s.box(end, 0.338, -0.29, 0.061, 0.864, 0.267, bronze, 0.019)
        s.box(end, 0.496, -0.29, 0.078, 0.547, 0.093, glow(0xff9958, 0.57))
      }
    })
  }
  for (const d of sides) {
    s.box(x + 0.65 * d, 0.017, z, 0.554, 0.061, 0.64, lead, 0.122)
    s.drum(x + 0.65 * d, 0.071, z, 0.106, 0.66, chrome)
    s.drum(x + 0.65 * d, 0.648, z, 0.189, 0.111, metal)
  }
  s.box(x, 0.728, z, 2.198, 0.138, 0.974, chrome, 0.139)
  s.box(x, 0.841, z, 2.164, 0.036, 0.957, cream, 0.128)
  s.top(x, 0.884, z, 1.92, 0.898, grain)
  s.top(x, 0.887, z, 0.642, 0.839, far ? 0x336768 : 0x9a3740)
  for (const d of sides) s.top(x + d * 0.29, 0.889, z, 0.014, 0.816, cream)
  if (far) {
    cup(s, 5.47, 0.895, z - 0.204, 0xe5916e, false, true)
    cup(s, 5.83, 0.895, z + 0.218, 0x68a4a8, true)
    boat(s)
  } else {
    ramen(s, 5.39, 0.895, z + 0.178)
    cup(s, 5.906, 0.895, z - 0.133, 0xe59a50)
    s.at(4.989, 0.895, z - 0.184, -0.43, () => {
      s.top(0, 0, 0, 0.29, 0.327, milk)
      s.top(0, 0.002, -0.02, 0.261, 0.256, art(print.photos[2]))
    })
  }
  condiments(s, 6.311, 0.895, z)
  paperLamp(s, 5.591, 2.472, z, 0.384)
}

function letter(s: Kit) {
  s.at(-5.4, 0, 5.56, Math.PI, () => {
    s.box(0, 0.023, 0, 2.749, 0.113, 0.711, wood, 0.071)
    s.top(0, 0.144, 0, 2.51, 0.606, art(print.grate))
    s.front(0, 0.084, 0.359, 2.498, 0.021, bronze)
    s.box(0, 1.774, -0.257, 2.752, 0.139, 0.184, grain, 0.032)
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 0.373
      s.wire(
        [
          [x, 1.585, -0.068],
          [x, 1.622, -0.012],
          [x, 1.638, -0.015],
          [x, 1.772, -0.153],
          [x, 1.832, -0.153],
        ],
        0.018,
        bronze
      )
    }
    for (const d of sides) {
      const x = 1.263 * d
      s.box(x, 0.129, 0, 0.083, 1.831, 0.113, grain)
      s.box(x, 0.562, 0, 0.071, 0.074, 0.542, bronze)
    }
    s.box(0, 0.58, 0.224, 2.581, 0.069, 0.061, bronze)
    s.box(0, 0.58, -0.224, 2.581, 0.069, 0.061, bronze)
    s.box(0, 1.906, -0.026, 2.791, 0.108, 0.657, grain, 0.046)
    for (let j = 0; j < 6; j++) {
      const x = (j - 2.5) * 0.394,
        tip = 0.867 + 0.096 * (j % 3)
      s.at(
        x,
        0.153,
        j % 2 ? 0.052 : -0.063,
        j * 0.72,
        () => {
          s.tube([0, 0.011, 0], [0, tip, 0], 0.024, metal)
          const tint = [0xa43947, 0xe18c49, 0x317586, 0x362645, 0x8b3867, 0x43748d][j]
          s.tube([0, 0.083, 0], [0, tip - 0.009, 0], 0.061, shine(tint, 0.44), 12, 0.146)
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * TAU
            s.tube(
              [Math.sin(a) * 0.06, 0.112, Math.cos(a) * 0.06],
              [Math.sin(a) * 0.148, tip, Math.cos(a) * 0.148],
              0.009,
              ink,
              4
            )
          }
          s.drum(0, tip * 0.66, 0, 0.129, 0.054, ink, 12)
          s.drum(0, tip, 0, 0.093, 0.017, black, 12)
          const hook: Vec[] = [[0, tip, 0.01]]
          for (let k = 0; k < 8; k++)
            hook.push([
              -0.082 + 0.082 * Math.cos((k * Math.PI) / 7),
              tip + 0.198 + 0.082 * Math.sin((k * Math.PI) / 7),
              0,
            ])
          hook.push([-0.164, tip + 0.137, 0])
          s.wire(hook, 0.023, bronze, 6)
        },
        0,
        (j - 3) * 0.019
      )
    }
    s.at(
      0.033,
      1.126,
      0.184,
      -0.086,
      () => {
        s.at(0.043, 0.326, 0.003, 0.11, () => s.when((k) => !!(k & 4), tamarisk), 2.079)
        s.box(0, 0, 0, 0.491, 0.306, 0.022, 0xd39872)
        s.front(0, 0.007, 0.015, 0.481, 0.291, 0xf2cda8)
        s.quad([-0.238, 0.308, 0.011], [0.238, 0.308, 0.011], [0, 0.486, -0.069], [-0.006, 0.48, -0.069], milk)
        for (const d of sides) {
          s.tube([d * 0.238, 0.292, 0.021], [0, 0.109, 0.022], 0.008, 0xb77754, 4)
          s.tube([0, 0.182, 0.025], [d * 0.231, 0.014, 0.024], 0.006, 0xd59864, 4)
          const x = d * 0.071
          for (let j = 0; j < 4; j++) {
            s.at(
              x,
              0.154,
              0.037,
              0,
              () => {
                s.quad([-0.024, 0, 0], [0.024, 0, 0], [0, 0.076, 0], [-0.004, 0.074, 0], glow(red, 0.73))
              },
              0,
              Math.PI * 0.5 * j
            )
          }
        }
      },
      -0.29,
      0.154
    )
    s.when(
      (k) => !!(k & 4),
      (q) => {
        for (const d of sides) {
          const x = 0.582 + d * 0.038
          for (let j = 0; j < 9; j++) {
            const a = j * 0.49,
              b = (j + 1) * 0.49
            const point = (v: number, h: number): Vec => [
              x + d * 0.041 * Math.cos(v),
              1.009 + v * 0.033 + h,
              0.013 + 0.051 * Math.sin(v),
            ]
            q.quad(point(a, 0), point(b, 0), point(b, 0.028), point(a, 0.028), glow(0xff9827, 0.62))
          }
        }
      }
    )
    s.box(0, 1.828, 0.18, 0.99, 0.053, 0.081, glow(milk, 1.43))
    s.halo(0, 1.639, 0.234, 1.081, 0.731, gold, 0.343)
    for (let i = 0; i < 3; i++) {
      const t = print.photos[[0, 2, 3][i]]
      frame(s, (i - 1) * 0.86, 2.216, -0.368, 0.713, 0.713, t, 0.37, bronze)
    }
  })
}
function wallMachine(s: Kit) {
  s.at(6.33, 0, 5.38, -Math.PI * 0.68, () => {
    s.box(0, 0.037, 0, 0.883, 2.174, 0.721, deepTeal, 0.098)
    s.box(0, 0.093, 0, 0.89, 0.23, 0.746, ink, 0.081)
    s.front(0, 1.677, 0.371, 0.797, 0.426, art(print.meter, white, 0.66))
    s.front(0, 1.046, 0.373, 0.746, 0.611, black)
    s.front(0, 1.097, 0.379, 0.624, 0.482, art(print.rack))
    s.front(0, 0.425, 0.375, 0.748, 0.392, art(print.grate))
    s.box(0, 0.887, 0.204, 0.841, 0.105, 0.508, chrome, 0.031)
    s.box(0, 1.373, 0.424, 0.054, 0.114, 0.071, bronze)
    s.box(0, 2.201, 0.018, 0.806, 0.042, 0.717, glow(cold, 1.03), 0.033)
    s.halo(0, 2.251, 0.436, 1.231, 0.731, cold, 0.248)
  })
}
const deepTeal = shine(0x39787d, 0.44)
function overhead(s: Kit) {
  for (const z of [-2.336, 1.651]) {
    const x = 1.912
    s.drum(x, 3.546, z, 0.034, 0.51, bronze)
    s.drum(x, 3.47, z, 0.198, 0.126, lead, 16, 0.129)
    s.drum(x, 3.422, z, 0.192, 0.058, bronze, 16)
    s.drum(x, 3.298, z, 0.096, 0.125, milk, 16, 0.162)
    s.disc(x, 3.295, z, 0.096, glow(milk, 0.93))
    s.spin(
      x,
      3.491,
      z,
      'y',
      (t) => -t * 1.61,
      (b) => {
        for (let i = 0; i < 4; i++)
          b.at(
            0,
            0,
            0,
            (TAU * i) / 4,
            () => {
              b.box(0.226, 0, 0, 0.377, 0.039, 0.096, bronze)
              b.box(0.786, 0.008, 0, 0.941, 0.045, 0.243, grain, 0.067)
              b.top(1.096, 0.006, 0, 0.081, 0.217, bronze)
            },
            0.107
          )
      }
    )
  }
  for (const x of [-5.56, -0.819, 3.497, 6.571]) {
    s.box(x, 3.673, 0, 0.129, 0.334, 11.911, grain)
    for (let i = 0; i < 3; i++) {
      const z = 4 * i - 4
      s.box(x, 3.632, z, 0.142, 0.041, 3.741, bronze)
      s.top(x, 3.628, z, 0.078, 3.606, glow(x < 0 ? 0xffab68 : 0xc2f9ff, 1.12))
    }
  }
  for (let j = 0; j < 3; j++) {
    const x = 6.446 + j * 0.13
    s.tube([x, 3.568, -5.918], [x, 3.568, 5.918], 0.055, j === 1 ? chrome : bronze, 8)
  }
  // Old strings of festival lights connect the window booths to the jukebox.
  for (let n = 0; n < 3; n++) {
    const z = -3.074 + n * 3.711
    const points: Vec[] = []
    for (let j = 0; j < 13; j++) {
      const t = j / 12,
        x = 3.497 + t * 3.12,
        y = 3.684 - 0.48 * Math.sin(Math.PI * t)
      points.push([x, y, z])
      if (j % 2) {
        const c = [pink, gold, cold][(j + n) % 3]
        s.tube([x, y, z], [x, y - 0.071, z], 0.017, black)
        s.drum(x, y - 0.147, z, 0.056, 0.076, glow(c, 1.35, 4), 9, 0.041)
        s.halo(x, y - 0.128, z + 0.051, 0.39, 0.395, c, 0.42)
      }
    }
    s.wire(points, 0.011, black)
  }
}
function memorabilia(s: Kit) {
  s.at(0, 0, 5.89, Math.PI, () => {
    frame(s, -3.493, 1.267, 0.046, 2.416, 1.638, print.notices, 0.18, grain)
    frame(s, 2.432, 1.312, 0.041, 1.436, 1.463, print.cover, 0.4, bronze)
    frame(s, 0, 3.365, 0.037, 2.05, 0.511, print.sign, 0.78, wood)
    s.box(-3.476, 3.054, 0.037, 2.551, 0.104, 0.184, lead)
    s.front(-3.493, 3.071, 0.133, 2.386, 0.043, glow(milk))
    s.halo(-3.493, 3.049, 0.141, 2.576, 0.412, gold, 0.261)
    switchBox(s, -1.58, 1.031, 0.127, glow(red))
  })
  // Painted seal with the same cat as the little waving one on the counter.
  frame(s, 2.271, 1.33, -5.906, 1.723, 1.832, print.emblem, 0.51, grain)
  frame(s, 5.681, 2.013, -5.882, 1.238, 1.189, print.photos[2], 0.37, bronze)
  s.box(3.721, 3.309, -5.796, 4.918, 0.177, 0.237, wood)
  s.front(3.721, 3.352, -5.653, 4.67, 0.08, glow(cold))
  s.halo(3.721, 3.323, -5.631, 4.936, 0.83, cold, 0.25)
  plant(s, 6.35, 0.04, -5.23, 1.89, 47)
  s.at(-6.878, 0, 4.562, Math.PI * 0.5, () => {
    frame(s, 0, 1.138, 0, 1.103, 1.62, print.chart, 0.618, bronze)
  })
}

export function diner(s: Kit) {
  service(s)
  booth(s, -1.34, true)
  booth(s, 2.63, false)
  jukebox(s)
  memorabilia(s)
  overhead(s)
  wallMachine(s)
  letter(s)
}
