import * as T from 'three'
import { rng } from './engine'
import { art, Kit, rgb, glow, shine, sides, type Clocks, type Paint, type Vec } from './room-kit'
import { bronze, bottle, chrome, cup, door, frame, grain, pad } from './room-fixtures'
import { print } from './room-prints'
import { placard } from './room-venue-print'
import { prop } from './room-stories'
import { exchange } from './room-exchange'

const { ink, cold, gold, brass, steel, red, black, lead, milk, pink, blue } = rgb
const scarlet = 0xa72740,
  velvet = 0x5b203c,
  plum = 0x331937,
  burnish = shine(0xffaf52, 0.68),
  bulb = glow(0xffca72, 1.76, 4)
const rand = (i: number) => Math.sin(i * 12.98) * 0.5 + 0.5
const half = Math.PI * 0.5

// The lower half of the drape is still darker where the water stood.
function velvetWing(s: Kit) {
  const count = 51
  const pleat = (u: number, v: number): Vec => [
    4.12 + u * 2.7 + 0.51 * Math.sin(v * Math.PI) + 0.064 * Math.sin(u * 19),
    0.08 + v * 5.58 + 0.122 * Math.sin(u * 19) * Math.max(0, 1 - v * 6),
    0.17 + 0.149 * Math.cos(u * 48 + v * 2) + 0.32 * Math.sin((u + v) * Math.PI) * 0.21,
  ]
  for (let i = 0; i < count; i++) {
    const u = i / count,
      n = (i + 1) / count
    for (const [a, b, tint] of [
      [0, 0.026, plum],
      [0.026, 0.038, brass],
      [0.038, 0.171, velvet],
      [0.171, 1, i % 7 ? scarlet : 0xaa2745],
    ]) {
      s.quad(pleat(u, a), pleat(n, a), pleat(n, b), pleat(u, b), tint, 0.5 + (0.49 * (1 + Math.cos(u * 48))) / 2)
    }
  }
  for (const z of [0.32, 0.43]) {
    s.tube([4.62, 2.4, z], [6.58, 2.15, z], 0.046, burnish, 7)
    s.tube([6.58, 2.15, z], [6.29, 1.47, z + 0.06], 0.025, burnish, 7)
    s.tube([6.29, 1.47, z + 0.06], [6.31, 1.18, z + 0.07], 0.041, gold, 8, 0.103)
  }
}
function proscenium(s: Kit) {
  s.front(0, 0, -6, 14, 5.87, plum)
  s.box(0, 0, -5.66, 13.98, 0.43, 0.66, grain)
  s.box(0, 0.37, -5.628, 13.99, 0.067, 0.68, bronze)
  s.front(0, 0.204, -5.31, 13.68, 0.041, glow(pink, 0.94))
  s.box(0, 0.45, -5.734, 9.43, 4.52, 0.244, black)
  s.front(0, 0.72, -5.6, 9.02, 3.98, bronze)
  s.front(0, 0.78, -5.59, 8.94, 3.87, ink)
  for (const d of sides) {
    // Use mirrored folds without flipping the UV on the printed fascia.
    if (d === 1) s.at(0, 0, -5.69, 0, () => velvetWing(s))
    else s.at(0, 0, -5.38, Math.PI, () => velvetWing(s))
    const x = 4.34 * d
    s.box(x, 0.45, -5.46, 0.078, 4.39, 0.113, bronze)
    s.front(x, 0.49, -5.396, 0.026, 4.16, glow(gold, 0.84))
    for (let i = 0; i < 17; i++) s.dial(x, 1.0 + i * 0.208, -5.39, 0.038, 0.057, bulb, 8)
    for (const x of [3.69 * d, 3.19 * d]) {
      s.box(x, 0.45, -5.52, 0.429, 0.299, 0.364, ink)
      s.front(x, 0.476, -5.33, 0.364, 0.24, art(print.grate))
      s.dial(x, 0.607, -5.31, 0.1, 0.036, black)
    }
  }
  for (let k = -2; k <= 2; k++) {
    const x = k * 2.78
    for (let i = 0; i < 24; i++) {
      const l = -1.42 + (i * 2.84) / 24,
        r = l + 2.84 / 24
      const hem = (u: number) => 4.62 + u * u * 0.18
      s.quad(
        [x + l, hem(l), -5.22],
        [x + r, hem(r), -5.22],
        [x + r, 5.83, -5.24],
        [x + l, 5.83, -5.24],
        scarlet,
        0.81 + 0.19 * Math.cos(i * 1.3)
      )
      s.tube([x + l, hem(l), -5.206], [x + r, hem(r), -5.206], 0.034, burnish, 5)
    }
  }
  for (let i = 0; i < 47; i++) s.dial(-4.33 + i * 0.188, 0.61, -5.38, 0.029, 0.03, bulb, 8)
  frame(s, 0, 4.628, -5.07, 4.27, 1.042, placard.name, 1.24, bronze)
  s.halo(0, 5.1, -4.89, 6.42, 1.98, pink, 0.15)
}
function house(s: Kit) {
  proscenium(s)
  for (const d of sides) {
    s.at(d * 7, 0, 0, -d * half, () => {
      for (let i = 0; i < 6; i++) {
        const x = i * 2 - 5
        s.front(x, 0, 0, 2.01, 5.81, art(print.wall, 0xac5369))
        s.front(x, 0.106, 0.019, 1.89, 1.19, grain)
        s.front(x, 1.394, 0.021, 1.875, 3.86, plum)
        s.front(x, 1.51, 0.037, 1.77, 3.64, velvet)
        for (const y of [0.119, 1.277, 1.336, 5.25]) s.box(x, y, 0.043, 2, 0.043, 0.1, y === 1.336 ? bronze : brass)
        s.box(x - 0.945, 0, 0.043, 0.075, 5.82, 0.143, bronze)
      }
      for (const x of [-2.56, 0, 2.56]) {
        s.box(x, 0.04, 0.214, 0.466, 4.82, 0.42, grain)
        s.box(x, 0.12, 0.324, 0.598, 0.201, 0.49, bronze)
        s.box(x, 4.48, 0.324, 0.598, 0.24, 0.49, brass)
        for (const a of [-0.132, 0.132]) {
          s.box(x + a, 0.47, 0.441, 0.047, 3.71, 0.051, burnish)
          s.front(x + a, 0.51, 0.47, 0.021, 3.64, glow(gold, 0.7))
        }
        s.box(x, 1.722, 0.438, 0.28, 0.875, 0.17, lead)
        s.drum(x, 1.76, 0.558, 0.113, 0.681, bulb, 9, 0.159)
        for (const y of [1.71, 2.45]) s.drum(x, y, 0.559, 0.183, 0.068, bronze, 9)
        s.halo(x, 2.13, 0.669, 1.52, 2.44, gold, 0.46)
      }
      for (const x of [-1.22, 1.22]) {
        frame(s, x, 1.48, 0.108, 1.31, 1.42, x * d < 0 ? placard.flare : print.cover, 0.56, burnish)
        s.box(x, 3.09, 0.176, 1.42, 0.09, 0.19, black)
        s.box(x, 3.071, 0.243, 1.168, 0.041, 0.086, bulb)
      }
      for (const x of [-4.6, 4.6]) {
        s.box(x, 2.86, 0.123, 1.11, 1.76, 0.26, ink)
        s.front(x, 2.938, 0.262, 0.968, 1.597, art(print.grate))
        for (const [y, r] of [
          [3.5, 0.386],
          [4.19, 0.198],
        ]) {
          s.dial(x, y, 0.27, r, 0.08, black, 16)
          s.dial(x, y, 0.354, r * 0.86, 0.024, lead, 16)
          s.dial(x, y, 0.381, r * 0.51, 0.024, ink, 16)
          s.disc(x, y, 0.413, r * 0.75, bronze, 20, true, r * 0.712)
        }
      }
    })
  }
  s.at(0, 0, 6, Math.PI, () => {
    for (let j = 0; j < 7; j++) {
      const x = (j - 3) * 2
      s.front(x, 0, 0, 2.01, 5.81, art(print.wall, 0xc17a82))
      s.front(x, 0, 0.012, 2, 1.29, grain)
      s.box(x - 1, 0, 0.061, 0.118, 5.81, 0.116, bronze)
    }
    for (const x of [-4.6, 4.6]) {
      frame(s, x, 1.82, 0.111, 2.39, 1.28, x < 0 ? placard.wide : placard.portrait, 0.5, bronze)
      s.box(x, 3.22, 0.16, 2.64, 0.077, 0.29, lead)
      s.box(x, 3.199, 0.204, 2.18, 0.027, 0.169, bulb)
    }
    s.box(0, 3.82, 0.13, 4.45, 1.16, 0.27, black)
    for (const x of [-1.59, 0, 1.59]) {
      s.front(x, 3.97, 0.28, 1.11, 0.8, art(print.grate))
      s.dial(x, 4.41, 0.29, 0.26, 0.18, lead)
      s.dial(x, 4.41, 0.489, 0.144, 0.04, glow(cold, 0.71))
      s.halo(x, 4.41, 0.56, 1.5, 1.5, cold, 0.21)
    }
    door(s, false)
  })
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 6; j++) {
      const x = -6 + i * 2,
        z = -5 + 2 * j
      s.top(x, 5.8, z, 2.014, 2.014, art(print.wood, 0x92768c))
      s.box(x, 5.65, z - 1, 2.01, 0.16, 0.148, velvet)
    }
  for (const d of sides) {
    s.box(d * 5.56, 5.358, 0, 0.13, 0.442, 11.94, bronze)
    s.box(d * 5.561, 5.344, 0, 0.044, 0.031, 11.81, glow(gold, 1.42))
  }
  for (const z of [-2.4, 2.43]) {
    s.drum(0, 5.57, z, 1.61, 0.143, plum, 30)
    for (let i = 0; i < 3; i++) {
      const y = 5.13 + i * 0.129
      s.drum(0, y, z, 0.74 + i * 0.28, 0.154, bronze, 28)
      s.tube([0, y, z], [0, y + 0.045, z], 0.76 + i * 0.28, bulb, 28)
    }
    s.disc(0, 5.124, z, 0.707, glow(0xffbc8b, 0.9), 24)
    s.halo(0, 5.02, z, 3.2, 1.4, gold, 0.24)
  }
}
function chairs(s: Kit) {
  for (const d of sides)
    for (const z of [-1.42, 0.09]) {
      for (let i = 0; i < 5; i++) {
        const x = d * (1.84 + 0.837 * i),
          used = d > 0 && i === 3 && z < 0
        const tint = used ? 0xea443d : i % 2 ? 0xa0263d : 0x87283d
        s.at(x, 0, z, 0, () => {
          s.box(0, 0.055, 0, 0.17, 0.431, 0.65, black)
          s.box(0, 0.04, 0, 0.54, 0.064, 0.677, lead)
          s.box(0, 0.369, -0.085, 0.711, 0.069, 0.621, grain)
          pad(s, 0, 0.425, -0.075, 0.734, 0.124, 0.602, tint)
          s.at(
            0,
            0.45,
            0.233,
            0,
            () => {
              pad(s, 0, 0, 0, 0.748, 0.685, 0.189, tint)
              s.box(0, 0.015, 0.075, 0.689, 0.582, 0.068, grain, 0.049)
              s.front(0, 0.095, 0.113, 0.606, 0.445, velvet)
              s.front(0, 0.501, 0.115, 0.22, 0.047, bronze)
              for (const j of sides) s.dial(0.252 * j, 0.073, 0.097, 0.022, 0.028, brass)
              s.box(0, 0.585, 0, 0.742, 0.106, 0.204, tint, 0.08)
              s.box(0, 0.606, 0.09, 0.578, 0.076, 0.048, 0xc54146, 0.012)
            },
            0.16
          )
          const armX = 0.407 * d
          s.box(armX, 0.081, 0, 0.072, 0.624, 0.595, black)
          s.box(armX, 0.594, -0.018, 0.116, 0.094, 0.681, grain, 0.042)
          s.disc(armX, 0.692, -0.242, 0.047, bronze, 9)
          if (used) {
            s.front(0, 0.847, 0.431, 0.391, 0.174, art(placard.number, 0xffffff, 0.82))
            s.at(-0.049, 0.557, -0.082, Math.PI + 0.27, () =>
              s.top(0, 0, 0, 0.257, 0.445, art(placard.ticket, 0xffffff, 0.51))
            )
            s.halo(-0.1, 0.612, -0.027, 0.61, 0.41, gold, 0.28)
          }
        })
      }
      const a = 1.38 * d
      s.box(a, 0.06, z, 0.108, 0.63, 0.694, ink)
      s.box(a, 0.593, z, 0.139, 0.108, 0.714, grain, 0.047)
      s.box(a, 0.136, z + 0.36, 0.088, 0.286, 0.043, glow(gold, 1.33))
      s.halo(a, 0.236, z + 0.406, 0.51, 0.55, gold, 0.23)
    }
}
function reel(s: Kit, r: number, film: Paint) {
  s.dial(0, 0, -0.071, r * 0.826, 0.105, film, 32)
  for (let i = 0; i < 6; i++)
    s.at(
      0,
      0,
      0,
      0,
      () => {
        s.box(0, 0, 0.045, r * 0.171, r * 0.962, 0.025, chrome)
        s.box(0, 0.32 * r, 0.062, r * 0.041, r * 0.458, 0.011, lead)
      },
      0,
      (i * Math.PI) / 3
    )
  s.disc(0, 0, 0.076, r, chrome, 32, true, r * 0.869)
  s.disc(0, 0, -0.076, r, bronze, 32, true, r * 0.843)
  s.tube([0, 0, -0.076], [0, 0, 0.076], r, ink, 32)
  s.dial(0, 0, 0.076, r * 0.286, 0.041, bronze, 16)
  s.dial(0, 0, 0.119, r * 0.137, 0.017, black, 12)
}
function projector(s: Kit) {
  // Rotated so the lens points down the aisle at the screen.
  s.at(2.17, 0, 1.74, -1.269, () => {
    s.box(0, 0.061, 0, 1.04, 0.156, 0.77, ink, 0.079)
    for (const x of [-0.391, 0.391]) for (const z of [-0.29, 0.29]) s.drum(x, 0.01, z, 0.067, 0.09, bronze)
    s.box(0, 0.216, 0, 0.64, 0.823, 0.563, art(print.steel, 0x9c7980))
    s.front(0, 0.264, 0.284, 0.514, 0.543, art(print.grate))
    s.front(0, 0.777, 0.29, 0.566, 0.069, bronze)
    for (const d of sides) {
      s.box(0.344 * d, 0.133, 0.226, 0.069, 0.836, 0.086, burnish)
      s.tube([d * 0.226, 0.938, 0], [d * 0.413, 1.962, 0], 0.066, bronze)
    }
    s.box(0, 0.98, 0, 1.026, 0.625, 0.577, shine(0x2d3f4b), 0.116)
    s.front(0, 1.038, 0.297, 0.797, 0.481, art(print.steel))
    s.front(0.125, 1.26, 0.31, 0.423, 0.216, art(print.meter, 0xffffff, 0.71))
    s.dial(-0.216, 1.297, 0.309, 0.137, 0.048, ink, 18)
    s.disc(-0.216, 1.297, 0.361, 0.112, burnish, 20, true, 0.071)
    for (let j = 0; j < 4; j++) s.dial(-0.043 + j * 0.102, 1.148, 0.31, 0.031, 0.067, j % 2 ? black : red, 10)
    s.wire(
      [
        [-0.396, 1.47, 0.125],
        [-0.559, 1.62, 0.175],
        [-0.459, 1.823, 0.167],
        [0.412, 1.827, 0.165],
        [0.63, 1.507, 0.165],
        [0.41, 1.249, 0.121],
      ],
      0.017,
      black
    )
    for (const d of sides) {
      const x = d * 0.374
      s.dial(x, 1.911, -0.031, 0.066, 0.148, lead)
      s.spin(
        x,
        1.911,
        0.195,
        'z',
        (t, n) => (n & (prop.film | prop.faces) ? t * (d > 0 ? -2.8 : -1.6) : d),
        (r) => reel(r, 0.344, d > 0 ? 0x41273a : velvet)
      )
    }
    s.tube([-0.365, 1.429, -0.045], [-0.797, 1.522, -0.045], 0.096, lead, 16, 0.144)
    s.tube([-0.718, 1.51, -0.045], [-0.804, 1.526, -0.045], 0.151, burnish, 16)
    s.tube([-0.805, 1.527, -0.045], [-0.812, 1.529, -0.045], 0.125, 0x170e27, 16, 0.001)
    s.when(
      (n) => !!(n & (prop.film | prop.faces)),
      (v) => {
        v.tube([-0.823, 1.529, -0.045], [-0.832, 1.53, -0.045], 0.095, glow(0xfff9d1, 2), 16, 0.001)
        v.dial(0.322, 1.174, 0.312, 0.045, 0.054, glow(cold, 1.78))
      }
    )
    s.box(0.395, 1.327, -0.02, 0.29, 0.35, 0.419, lead, 0.054)
    s.front(0.396, 1.318, 0.201, 0.216, 0.334, art(print.grate))
  })
}
function canister(s: Kit) {
  s.at(-3.78, 0, 2.38, 0, () => {
    for (const d of sides) for (const k of sides) s.box(d * 1.24, 0.018, k * 0.416, 0.076, 0.985, 0.074, bronze)
    s.box(0, 0.91, 0, 2.851, 0.105, 1.091, grain, 0.04)
    s.box(0, 0.887, 0.523, 2.821, 0.051, 0.041, brass)
    s.drum(0, 1.017, 0, 0.355, 0.107, chrome, 32)
    s.disc(0, 1.129, 0, 0.329, velvet, 32)
    s.disc(0, 1.135, 0, 0.291, 0x351b34, 32)
    s.drum(-0.66, 1.022, 0.146, 0.271, 0.029, bronze, 28)
    s.disc(-0.66, 1.058, 0.146, 0.231, 0xb45b45, 28)
    s.top(-0.66, 1.063, 0.146, 0.278, 0.154, art(placard.number))
    s.when(
      (n) => !(n & prop.lamp),
      (v) => {
        v.at(0, 1.231, 0, -0.37, () => {
          for (const d of sides) {
            v.tube([d * 0.121, 0, 0], [d * 0.226, 0, 0], 0.069, bronze, 12)
            v.tube([d * 0.069, 0, 0], [d * 0.139, 0, 0], 0.106, glow(0xffc674, 1), 12, 0.065)
            v.tube([d * 0.212, 0, 0], [d * 0.266, 0, 0], 0.038, steel)
          }
          v.tube([-0.076, 0, 0], [0.076, 0, 0], 0.107, glow(milk, 1.66, 4), 16)
        })
      }
    )
    for (let i = 0; i < 3; i++) {
      const x = 0.83 + i * 0.047,
        y = 1.021 + 0.102 * i,
        z = 0.021 - i * 0.076
      s.drum(x, y, z, 0.344, 0.098, i % 2 ? bronze : chrome, 22)
      s.tube([x, y + 0.048, z], [x, y + 0.069, z], 0.35, i % 2 ? ink : red, 22)
      s.disc(x, y + 0.101, z, 0.249, ink, 22)
    }
    s.at(-0.98, 1.015, -0.355, -0.073, () => {
      s.box(0, 0, 0, 0.598, 0.615, 0.141, ink, 0.036)
      s.front(0, 0.067, 0.089, 0.51, 0.481, art(print.photos[3], 0xffffff, 0.46))
      s.box(0, 0.54, 0.108, 0.559, 0.054, 0.084, bulb)
      s.halo(0, 0.526, 0.171, 0.74, 0.43, gold, 0.26)
    })
    s.drum(1.23, 0.055, 0, 0.172, 0.725, red, 12)
    s.drum(1.23, 0.74, 0, 0.121, 0.113, black, 12)
    s.box(0.294, 0.033, -0.052, 0.94, 0.561, 0.729, art(print.steel), 0.042)
    s.front(0.294, 0.153, 0.326, 0.534, 0.303, art(placard.number))
    cup(s, -1.18, 1.02, 0.255, milk, true)
  })
}
function bedding(s: Kit) {
  for (const d of sides) {
    const x = d * 4.82,
      z = d < 0 ? 5.25 : 4.89
    s.at(x, 0, z, 0, () => {
      for (let i = 0; i < 2; i++) {
        const x = (i - 0.5) * 1.61
        s.box(x, 0.036, 0, 1.544, 0.22, 1.09, grain)
        pad(s, x, 0.25, 0, 1.551, 0.182, 1.13, 0x7d635b)
        pad(s, x + 0.589 * d, 0.427, 0, 0.303, 0.151, 0.849, 0xf5c690)
        for (let j = 0; j < 5; j++)
          s.box(
            x - 0.507 * d + j * 0.209 * d,
            0.429,
            0.015,
            0.219,
            0.139 + 0.045 * rand(i + j),
            1.122,
            i % 2 ? 0x45406c : 0x52756f,
            0.018
          )
        s.box(x - 0.04, 0.416, 0.57, 0.99, 0.131, 0.028, i % 2 ? 0x4f4281 : 0x4e6766)
      }
      for (let i = 0; i < 2; i++)
        s.tube([-1.61, 0.649, i * 0.284 - 0.147], [-0.76, 0.649, i * 0.284 - 0.147], 0.132, velvet, 9)
    })
  }
  s.at(5.58, 0, -4.77, -0.32, () => {
    for (let i = 0; i < 3; i++) {
      s.box(i * 0.075, 0.043 + i * 0.534, 0, 1.118, 0.512, 0.719, i % 2 ? grain : art(print.steel), 0.081)
      for (const d of sides) s.box(i * 0.075 + 0.39 * d, 0.056 + i * 0.534, 0.361, 0.067, 0.483, 0.041, ink)
      s.box(i * 0.075, 0.332 + i * 0.534, 0.356, 0.226, 0.049, 0.043, bronze)
    }
    s.box(0.083, 1.649, 0, 0.683, 0.528, 0.437, red, 0.062)
    s.front(0.083, 1.711, 0.231, 0.119, 0.349, milk)
    s.front(0.083, 1.829, 0.236, 0.349, 0.119, milk)
    bottle(s, -0.413, 1.65, 0.037, 0.358, blue)
    s.halo(0, 1.85, 0.29, 1.38, 1.24, red, 0.2)
  })
  for (let j = 0; j < 3; j++) {
    s.box(6.39, 0.032 + j * 0.491, 2.64, 0.861, 0.473, 1.73, grain, 0.029)
    for (const z of [1.997, 3.149]) s.box(6.39, 0.037 + j * 0.49, z, 0.875, 0.477, 0.051, bronze)
  }
}
function detritus(s: Kit) {
  const r = rng(14)
  for (let i = 0; i < 155; i++) {
    const x = (1.87 + r() * 4.63) * (i % 2 ? 1 : -1),
      z = r() * 10.7 - 5.1
    s.at(x, 0.011 + r() * 0.004, z, r() * 6.28, () =>
      s.top(0, 0, 0, r() * 0.081 + 0.057, 0.067, i % 8 ? 0xd9a878 : 0x883b4b)
    )
  }
  // Old film unspools on the floor, curling through the aisle.
  for (let i = 0; i < 40; i++) {
    const u = i / 40,
      v = (i + 1) / 40
    const edge = (q: number, a: number): Vec => [
      -4.2 + q * 3.47,
      0.014 + 0.021 * Math.sin(q * 16) ** 4,
      1.349 + Math.sin(q * 11) * 0.336 + a,
    ]
    s.quad(edge(u, 0), edge(v, 0), edge(v, 0.128), edge(u, 0.128), black)
    s.quad(edge(u, 0.016), edge(v, 0.016), edge(v, 0.112), edge(u, 0.112), i % 2 ? bronze : lead)
  }
}
export function cinema(s: Kit) {
  house(s)
  chairs(s)
  projector(s)
  canister(s)
  bedding(s)
  detritus(s)
  s.at(-5.59, 0, -4.58, 0.44, () => exchange(s))
}

// A small standby lamp still illuminates the theatre's painted safety slide.
// Installing the working bulb releases the intermittent drive and shutter.
export function projection(root: T.Group, map: T.Texture, clocks: Clocks) {
  const film = new T.Mesh(
    new T.PlaneGeometry(8.61, 3.713),
    new T.ShaderMaterial({
      uniforms: { ...clocks, atlas: { value: map } },
      vertexShader: `
    varying vec2 cell;
    void main(){cell=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
      fragmentShader: `
    varying vec2 cell;
    uniform sampler2D atlas;
    uniform int props;
    uniform float time;
    float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.103,.109,.133));a+=dot(a,a.yzx+31.53);return fract((a.x+a.y)*a.z);}
    void main(){
      bool reel=(props & ${prop.film})!=0;
      bool people=(props & ${prop.faces})!=0;
      float frame=floor(time*16.);
      vec2 uv=cell;
      vec2 p=uv*2.-1.;
      float distance2=dot(p,p);
      if(reel||people){
        uv.x+=.00118*(hash(vec2(frame,12.))-.5);
        uv.y+=.0031*(hash(vec2(frame,14.))-.5);
      }
      vec3 color;
      if(reel){
        uv.x=.5+.877*(uv.x-.5)+.058*sin(frame*.013);
        if(uv.y<.24)uv.x+=.0037*sin(frame*.62+uv.y*71.)*cos(uv.x*33.+uv.y*166.);
        color=texture2D(atlas,vec2(.5+uv.x*.5,.5+uv.y*.25)).rgb;
      }else if(people){
        uv.y=.5+.83*(uv.y-.5)+.037*sin(frame*.014);
        color=texture2D(atlas,vec2(uv.x*.375,.25+uv.y*.25)).rgb;
      }else{
        uv.y=.5+.89*(uv.y-.5);
        color=texture2D(atlas,vec2(.75+.25*uv.x,.25+.25*uv.y)).rgb;
        color*=vec3(.58,.8,1.21);
      }
      float grain=hash(floor(cell*vec2(735.,342.))+mod(frame,71.));
      float vig=1.02-.27*distance2;
      float scan=.92+.08*sin(uv.y*614.);
      color=color*scan*vig*(.947+.1*grain);
      if(reel||people){
        vec2 dotKey=vec2(floor(cell.x*648.),mod(floor(frame*.47),172.));
        color+=.15*step(.998,hash(dotKey))*smoothstep(-.2,.9,sin(uv.y*6.+frame*.7));
        color*=1.24+.043*cos(frame*2.)+.07*sin(uv.y*12.+frame*.33);
      }
      color+=vec3(.023,.018,.046)*(1.3+.7*grain);
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`,
    })
  )
  film.position.set(0, 2.733, -5.548)
  root.add(film)
  // Dust inside the converging cone, all in one pass. Each card is anchored
  // to a point in the actual 3D beam, so the motes have parallax on turns.
  const particles = new T.BufferGeometry(),
    seeds: number[] = [],
    random = rng(1417)
  const indices: number[] = [],
    uv: number[] = []
  for (let i = 0; i < 268; i++) {
    const u = random(),
      x = 1.881 * (1 - u) + (random() - 0.5) * 8.55 * u,
      y = 1.53 * (1 - u) + (0.897 + random() * 3.66) * u,
      z = 0.949 - 6.46 * u
    for (const [a, b] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      seeds.push(x, y, z)
      uv.push(a, b)
    }
    const a = 4 * i
    indices.push(a, a + 1, a + 2, a, a + 2, a + 3)
  }
  particles.setIndex(indices)
  particles.setAttribute('position', new T.Float32BufferAttribute(seeds, 3))
  particles.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  const motes = new T.Mesh(
    particles,
    new T.ShaderMaterial({
      uniforms: { ...clocks },
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      uniform float time;uniform int props;
      varying vec2 p;varying float bright;
      void main(){
        float phase=position.x*17.+position.y*4.+position.z*2.;
        vec3 a=position;
        a.xy+=vec2(.085*sin(time*.49+phase),.133*cos(time*.77-phase));
        vec4 pt=modelViewMatrix*vec4(a,1.);
        p=uv;pt.xy+=uv*(.015+.009*cos(phase));
        bright=(.44+.27*cos(time*1.63+phase))*((props & ${prop.film | prop.faces})!=0?1.:.11);
        gl_Position=projectionMatrix*pt;
      }`,
      fragmentShader: `
      varying vec2 p;varying float bright;
      void main(){
        gl_FragColor=vec4(vec3(1.,.72,.38)*bright*(1.-smoothstep(.0,1.,dot(p,p))),1.);
        #include <colorspace_fragment>
      }`,
    })
  )
  root.add(motes)
  // Four translucent planes form a feathered volume. Fade the broad end so
  // the image stays legible both head-on and when walking across the aisle.
  const beam = new T.BufferGeometry()
  const strips: number[] = [],
    coords: number[] = [],
    tris: number[] = []
  for (let k = 0; k < 8; k++) {
    const a = (Math.PI * k) / 8,
      dx = 4.18 * Math.cos(a),
      dy = 1.83 * Math.sin(a),
      i = k * 4
    strips.push(
      1.886 - dx * 0.017,
      1.53 - dy * 0.018,
      0.949,
      1.886 + dx * 0.017,
      1.53 + dy * 0.018,
      0.949,
      dx,
      2.73 + dy,
      -5.53,
      -dx,
      2.73 - dy,
      -5.53
    )
    coords.push(-1, 0, 1, 0, 1, 1, -1, 1)
    tris.push(i, i + 1, i + 2, i, i + 2, i + 3)
  }
  beam.setAttribute('position', new T.Float32BufferAttribute(strips, 3))
  beam.setAttribute('uv', new T.Float32BufferAttribute(coords, 2))
  beam.setIndex(tris)
  const light = new T.Mesh(
    beam,
    new T.ShaderMaterial({
      uniforms: { ...clocks },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `
      uniform int props;uniform float time;varying vec2 v;
      void main(){
        float a=(1.-v.y)*(1.-smoothstep(.1,.98,abs(v.x)));
        vec3 hue=(props & ${prop.film})!=0?vec3(1.,.716,.248):vec3(.571,.721,1.);
        float level=(props & ${prop.film | prop.faces})!=0?.031:.002;
        gl_FragColor=vec4(level*hue*a*(.96+.04*sin(time*31.))/(.26+2.42*v.y),1.);
        #include <colorspace_fragment>
      }`,
    })
  )
  light.material.forceSinglePass = true
  root.add(light)
}
