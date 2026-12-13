import { art, glow, rgb, shine, sides, type Kit, type Paint, type Vec } from './room-kit'
import { bronze, chrome, grain } from './room-fixtures'
import { print } from './room-prints'

const { black, ink, milk, red, pink, cold, gold, rust } = rgb

function bow(s: Kit, x: number, y: number, z: number, r: number, thickness: number, tint: Paint, parts = 24) {
  const point = (i: number, radius: number): Vec => [
    x + radius * Math.cos((i * Math.PI) / parts),
    y + radius * Math.sin((i * Math.PI) / parts),
    z,
  ]
  for (let j = 0; j < parts; j++)
    s.quad(point(j, r), point(j + 1, r), point(j + 1, r - thickness), point(j, r - thickness), tint)
}

// Copper-and-lucite AM cabinet. Separate inner arcs frame the record carousel;
// the back casing follows the arch all the way to the wall.
export function jukebox(s: Kit) {
  s.at(3.8, 0, -5.13, 0, () => {
    const base = 1.439,
      r = 0.841,
      z = 0.632
    const wood = shine(0x812d36, 0.32)
    s.box(0, 0.026, 0, 1.769, 0.156, 1.428, black, 0.084)
    s.box(0, 0.143, 0, 1.726, 0.093, 1.382, bronze, 0.068)
    s.box(0, 0.184, -0.038, 1.65, base - 0.181, 1.312, wood, 0.075)
    s.front(0, 0.194, z, 1.553, base - 0.188, grain)
    const arc = (j: number, z: number): Vec => [
      Math.cos((j * Math.PI) / 24) * r,
      base + Math.sin((j * Math.PI) / 24) * r,
      z,
    ]
    for (let j = 0; j < 24; j++) {
      s.quad(arc(j, -0.57), arc(j, z), arc(j + 1, z), arc(j + 1, -0.57), wood)
      s.quad(arc(j, z), arc(j + 1, z), [0, base + 0.0001, z], [0, base, z], ink)
    }
    for (const [radius, thickness, tint] of [
      [0.839, 0.038, bronze],
      [0.799, 0.05, glow(red, 1.12, 4)],
      [0.746, 0.031, chrome],
      [0.71, 0.067, glow(gold, 1.38)],
      [0.63, 0.068, wood],
      [0.556, 0.029, glow(cold, 1.42)],
      [0.518, 0.033, bronze],
    ] as const) {
      bow(s, 0, base, z + 0.015, radius, thickness, tint)
      for (const d of sides) s.front(d * (radius - thickness * 0.5), 0.213, z + 0.021, thickness, base - 0.213, tint)
    }
    for (let j = 0; j < 14; j++) {
      const a = ((j + 0.5) * Math.PI) / 14
      const point: Vec = [Math.cos(a) * 0.681, base + Math.sin(a) * 0.681, z + 0.025]
      s.dial(...point, 0.015, 0.006, glow(milk, 1.86, 3), 7)
    }
    for (const d of sides) {
      const x = 0.672 * d
      s.box(x, 0.188, 0.607, 0.273, 0.129, 0.19, bronze, 0.043)
      s.box(x, 0.32, 0.607, 0.263, 0.038, 0.171, chrome)
      s.box(x, 1.326, 0.602, 0.29, 0.12, 0.166, bronze, 0.042)
      for (let i = 0; i < 8; i++) {
        s.front(x, 0.38 + i * 0.122, z + 0.025, 0.194, 0.013, bronze)
        s.dial(x, 0.441 + i * 0.122, z + 0.031, 0.021, 0.011, glow(i % 2 ? milk : red, 0.92, 6), 7)
      }
      s.halo(x, 0.92, 0.72, 0.37, 1.795, gold, 0.42)
      s.halo(x * 0.689, 1.922, 0.718, 0.67, 0.67, orangeLamp, 0.42)
    }
    // The centre grill is an actual diamond lattice. Keep the warm speaker
    // cone visible between the nickel bars when viewed obliquely.
    s.front(0, 0.213, 0.659, 0.986, 0.886, art(print.grate))
    s.dial(0, 0.644, 0.661, 0.407, 0.013, bronze, 24)
    s.dial(0, 0.644, 0.674, 0.351, 0.012, ink, 24)
    s.disc(0, 0.644, 0.693, 0.279, copper, 24, true, 0.254)
    s.disc(0, 0.644, 0.698, 0.233, glow(0xe59032, 0.77, 4), 24, true, 0.217)
    s.dial(0, 0.644, 0.698, 0.143, 0.01, bronze, 20)
    for (let i = -5; i <= 5; i++) {
      for (const dir of sides) {
        const x = i * 0.163
        const from = Math.max(-0.45, -0.387 - x),
          to = Math.min(0.45, 0.387 - x)
        if (to > from)
          s.tube([dir * from, 0.644 + from + x, 0.714], [dir * to, 0.644 + to + x, 0.714], 0.008, chrome, 4)
      }
    }
    s.box(0, 1.062, 0.598, 1.184, 0.309, 0.237, ink, 0.055)
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 0.349
      s.quad(
        [x - 0.157, 1.21, 0.725],
        [x - 0.157, 1.113, 0.725],
        [x + 0.157, 1.113, 0.725],
        [x + 0.157, 1.21, 0.725],
        art([0, 32 + i * 160, 32, 160], rgb.white, i === 1 ? 1.18 : 0.57)
      )
      s.front(x, 1.228, 0.729, 0.117, 0.023, i === 1 ? glow(gold, 1.8, 4) : rust)
    }
    s.box(0, 1.301, 0.616, 1.152, 0.061, 0.231, bronze, 0.036)
    s.box(0, 1.031, 0.616, 1.151, 0.06, 0.231, chrome, 0.03)
    for (let i = 0; i < 13; i++)
      s.box((i - 6) * 0.079, 1.33, 0.677, 0.067, 0.067, 0.101, i === 4 ? glow(pink) : i === 7 ? glow(cold) : milk)
    s.box(0, 1.394, 0.605, 1.038, 0.052, 0.171, black)
    // Gold spindle with a counter-rotating side label and a fixed pickup.
    s.disc(0, 1.625, 0.671, 0.236, ink, 28, true)
    s.spin(
      0,
      1.625,
      0.677,
      'z',
      (t) => t * 1.93,
      (b) => {
        b.disc(0, 0, 0.001, 0.205, 0x293249, 28, true)
        b.disc(0, 0, 0.002, 0.185, chrome, 28, true, 0.178)
        b.disc(0, 0, 0.005, 0.158, 0x7d5065, 28, true, 0.152)
        b.disc(0, 0, 0.008, 0.088, glow(orangeLamp, 0.94), 22, true)
        b.front(0, 0.016, 0.011, 0.115, 0.029, ink)
        b.dial(0, 0, 0.011, 0.018, 0.012, gold, 9)
      }
    )
    s.wire(
      [
        [0.312, 1.5, 0.71],
        [0.288, 1.722, 0.71],
        [0.195, 1.782, 0.71],
        [0.133, 1.746, 0.71],
      ],
      0.018,
      chrome
    )
    s.dial(0.312, 1.5, 0.68, 0.054, 0.047, bronze, 12)
    s.box(0.133, 1.723, 0.71, 0.043, 0.037, 0.056, red)
    s.halo(0, 2.104, 0.731, 1.903, 0.62, gold, 0.227)
    s.front(0, 0.109, 0.723, 1.454, 0.036, glow(cold, 0.95))
    for (let j = 0; j < 3; j++) s.front(0, 0.208 + j * 0.021, 0.707, 1.43, 0.012, brassStripe)
  })
}
const copper = 0xd27d49,
  orangeLamp = 0xff773f,
  brassStripe = shine(0xebc090, 0.57)

// Lucky cat. The gesture is deliberately slow, like a cheap clockwork motor.
export function cat(s: Kit, x: number, y: number, z: number, yaw: number) {
  const porcelain = shine(0xffdfae, 0.46)
  const etch = 0x342139
  s.at(x, y, z, yaw, () => {
    s.box(0, 0, 0, 0.526, 0.061, 0.403, 0xa12236, 0.055)
    s.box(0, 0.058, 0, 0.491, 0.032, 0.362, red, 0.05)
    for (const d of sides) {
      s.drum(d * 0.111, 0.087, 0.038, 0.086, 0.093, porcelain, 12, 0.098)
      for (let i = 0; i < 3; i++) s.front(d * 0.111 + (i - 1) * 0.025, 0.103, 0.134, 0.008, 0.043, etch)
    }
    s.drum(0, 0.133, -0.008, 0.196, 0.181, porcelain, 16, 0.144)
    s.drum(0, 0.312, -0.008, 0.144, 0.058, red, 16)
    s.drum(0, 0.365, 0, 0.113, 0.053, porcelain, 16, 0.181)
    s.drum(0, 0.414, 0, 0.182, 0.137, porcelain, 16, 0.177)
    s.drum(0, 0.541, 0, 0.178, 0.067, porcelain, 16, 0.107)
    for (const d of sides) {
      s.tube([d * 0.11, 0.562, 0], [d * 0.167, 0.696, 0.027], 0.083, porcelain, 9, 0.012)
      s.quad(
        [d * 0.069, 0.585, 0.099],
        [d * 0.166, 0.578, 0.079],
        [d * 0.164, 0.66, 0.061],
        [d * 0.133, 0.632, 0.075],
        rust
      )
      s.wire(
        [
          [d * 0.036, 0.489, 0.179],
          [d * 0.077, 0.51, 0.168],
          [d * 0.114, 0.481, 0.141],
        ],
        0.009,
        etch,
        6
      )
      for (let i = 0; i < 2; i++)
        s.tube([d * 0.082, 0.441 + i * 0.015, 0.166], [d * 0.161, 0.422 + i * 0.035, 0.118], 0.004, etch, 4)
    }
    s.dial(0, 0.456, 0.164, 0.019, 0.021, pink, 6)
    s.dial(0, 0.338, 0.134, 0.039, 0.037, bronze, 10)
    s.dial(0, 0.22, 0.141, 0.091, 0.045, glow(gold, 0.84), 16)
    s.front(0, 0.208, 0.19, 0.067, 0.023, woodTint)
    s.front(0, 0.179, 0.191, 0.021, 0.085, woodTint)
    s.spin(
      -0.167,
      0.279,
      0.016,
      'x',
      (t) => 0.39 + 0.34 * Math.cos(3.38 * t),
      (q) => {
        q.drum(0, 0, 0, 0.054, 0.26, porcelain, 10, 0.072)
        q.drum(0, 0.224, 0, 0.073, 0.041, rust, 10)
        q.drum(0, 0.269, 0, 0.064, 0.071, porcelain, 10, 0.056)
        for (let j = 0; j < 3; j++) q.front((j - 1) * 0.019, 0.289, 0.061, 0.007, 0.042, etch)
      }
    )
    s.drum(0.171, 0.15, 0.058, 0.053, 0.137, porcelain, 10, 0.069)
  })
}
const woodTint = 0x854036
