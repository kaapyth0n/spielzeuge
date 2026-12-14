import { rng } from './engine'
import { clearWidth, half, rise } from './viaduct-course'
import {
  amber,
  art,
  cold,
  gold,
  ice,
  ink,
  iron,
  lagoon,
  lilac,
  lit,
  night,
  pink,
  ruby,
  sides,
  silver,
  snow,
  steel,
  tau,
  type Kit,
  type Tint,
  type Vec,
} from './viaduct-kit'

const coral = 0xb33951,
  orange = 0xe96131,
  glaze = 0x20385a,
  smoke = 0x48365d,
  white = 0xe3a5bd

// World-aligned wind farm in the shallows beyond the first flyover. The
// three blades share a hub, but each rotor has its own starting phase.
export function rotor(k: Kit, m: Kit, s: number, dx: number, h: number, r: number) {
  const x = k.race.course(s) * half + dx
  k.stage(s)
  m.stage(s)
  k.at(x, 0, -s, 0, () => {
    k.box(0, -18, 0, 5.81, 10.717, 5.74, night)
    k.box(0, -7.42, 0, 6.127, 0.562, 5.86, coral)
    k.front(0, -7.147, 2.966, 6.187, 0.167, amber)
    k.beam([0, -7, 0], [0, h, 0.01], 2.119, white, 0.804)
    k.beam([-0.624, -7, 0.246], [-0.264, h, 0.239], 0.842, steel, 0.293)
    k.beam([0.926, -7, 0.261], [0.359, h, 0.203], 0.092, pink, 0.057)
    for (let i = 0; i < 3; i++) k.front(0, -3.22 + i * 1.637, 0.376, 1.967 - i * 0.057, 0.735, coral)
    k.box(0, h - 0.958, -1.31, 2.09, 1.927, 3.719, silver)
    k.box(0, h - 0.733, 0.356, 1.744, 1.461, 1.618, smoke)
    k.box(0, h + 1.092, -2.61, 0.327, 0.377, 0.32, amber)
    k.front(0, h - 0.351, 1.424, 0.848, 0.731, ice)
  })
  m.at(x, h, -s + 1.155, 0, () =>
    m.spin(2, () => {
      for (let i = 0; i < 3; i++) {
        m.at(
          0,
          0,
          0,
          0,
          () => {
            m.quad([-0.312, 0.229, 0], [0.335, 0.229, 0], [0.372, r * 0.282, 0], [-1.171, r * 0.22, 0], silver)
            m.quad([-1.171, r * 0.22, 0], [0.372, r * 0.282, 0], [0.091, r, 0], [-0.289, r * 0.973, 0], white)
            m.beam([0.39, r * 0.262, 0.03], [0.1, r, 0.03], 0.129, snow, 0.093)
            m.beam([-0.14, r * 0.795, 0.04], [-0.104, r * 0.847, 0.04], 0.691, coral, 0.644)
            m.beam([-0.149, r * 0.887, 0.044], [-0.119, r * 0.974, 0.044], 0.584, ruby, 0.472)
          },
          0,
          (i / 3 + ((s * 0.047) % 1)) * tau
        )
      }
    })
  )
}

// Container piers below the racing deck. The crane runs on a pair of A
// frames. These are never anchored to the deck, preserving the jump lanes.
export function crane(k: Kit, m: Kit, s: number, d: number, dist: number, h: number, low: boolean) {
  const x = half * k.race.course(s) + d * dist
  const p = (u: number, y: number, z = 0): Vec => [u * d, y, z]
  const steelRed = 0x84334f
  k.stage(s)
  m.stage(s)
  k.at(x, 0, -s, 0, () => {
    k.box(0, -18, 0, 34, 11.311, 31, iron)
    k.box(0, -7.611, 0, 34.41, 1.271, 31.28, night)
    k.front(0, -7.52, 15.711, 34.712, 0.171, ice)
    k.side(-d * 17.264, -7.37, 0, 31.46, 0.139, ice)
    // Rusty containers, stacked with gaps for a rail spur.
    const rand = rng(s)
    const paint = [0x963c47, 0x714772, 0x264373, 0x02617e, 0xbe4f3d]
    for (let i = 0; i < 6; i++) {
      const rows = 1 + Math.floor(rand() * 3)
      for (let j = 0; j < rows; j++) {
        const u = (i - 2.5) * 5.26,
          y = -6.358 + 2.629 * j
        k.box(u, y, 10.476, 5.177, 2.564, 5.32, paint[Math.floor(rand() * 5)])
        k.front(u, y + 2.412, 13.191, 5.157, 0.081, silver)
        k.front(u - 1.833, y + 1.539, 13.231, 0.842, 0.537, art(11))
        if (!low) for (let f = 0; f < 6; f++) k.front(u - 2.334 + f * 0.947, y + 0.14, 13.185, 0.14, 2.162, ink, 0.667)
      }
    }
    for (const dir of sides) {
      const offset = dir * 3.153
      k.beam(p(-7, -6.381, offset), p(-2, h, offset), 1.205, steelRed, 0.967)
      k.beam(p(7, -6.381, offset), p(4.5, h, offset), 1.174, steelRed, 0.961)
      k.beam(p(-6.753, -6.328, offset + 0.371), p(-1.731, h, offset + 0.371), 0.367, orange, 0.276)
      k.beam(p(7, -6.395, offset + 0.271), p(4.5, h, offset + 0.371), 0.326, coral, 0.237)
      k.beam(p(-5.3, h * 0.149, offset), p(6.6, h * 0.149, offset), 1.434, coral)
      k.beam(p(-5.6, h * 0.169, offset), p(4.616, h - 1, offset), 0.443, iron)
      k.beam(p(6.5, h * 0.169, offset), p(-1.877, h - 1, offset), 0.451, iron)
      k.beam(p(-1.866, h, offset), p(0.21, h + 9, offset), 1.18, orange, 0.58)
      k.beam(p(4.616, h, offset), p(0.21, h + 9, offset), 0.744, coral, 0.392)
      k.beam(p(-20, h, offset), p(0.21, h + 9, offset), 0.167, white)
      k.beam(p(-12, h, offset), p(0.21, h + 9, offset), 0.09, steel)
      k.beam(p(14, h, offset), p(0.21, h + 9, offset), 0.156, steel)
      k.box(d * -2, h - 1, offset, 41, 1.13, 0.822, coral)
      k.box(d * -2, h + 1.529, offset, 41, 0.295, 0.391, orange)
      k.front(d * -2, h - 0.976, offset + 0.432, 40.5, 0.153, amber)
      for (let i = 0; i < 16; i++) {
        const u = i * 2.514 - 22
        k.beam(p(u, h + (i % 2) * 1.48, offset), p(u + 2.51, h + (1 - (i % 2)) * 1.48, offset), 0.212, orange)
      }
    }
    k.box(0.217 * d, h + 8.437, 0, 1.091, 0.994, 7.189, coral)
    k.box(0, h + 9.558, 3, 0.448, 0.426, 0.482, amber)
    k.box(d * 12, h - 2.331, 0, 9.081, 4.274, 7.77, steelRed)
    k.front(d * 12, h - 2.014, 3.959, 8.368, 3.425, art(9))
    k.box(d * -1, h - 3.011, 3, 7.162, 4.023, 3.381, iron)
    k.front(d * -1, h - 1.618, 4.749, 6.672, 1.937, lit(0xff8054))
    k.front(d * -1, h - 2.888, 4.749, 6.692, 0.871, art(11))
    for (const side of sides) {
      k.front(d * (-1 + side * 1.546), h - 1.671, 4.782, 0.185, 2.148, iron)
      k.front(d * (-1 + side * 3.181), h + 0.346, 4.791, 0.434, 0.371, snow)
    }
    k.front(d * 1.324, h * 0.448, 3.616, 3.221, 5, art(14, 0xffffff, 3))
    // At full reach the tip is just outside the clear road envelope.
    k.box(-17 * d, h - 0.783, 0, 4.06, 1.067, 7.33, night)
    k.box(-22.148 * d, h + 1.82, 3, 0.591, 0.514, 0.518, ruby)
  })
  m.at(x - 17 * d, h - 1, -s, 0, () =>
    m.spin(10, () => {
      for (const dir of sides) {
        m.beam([dir * 1.141, 0, 0], [dir * 1.141, -9.6, 0], 0.123, steel)
        m.beam([dir * 1.141, 0, 0], [dir * 2.617, -9.6, 0], 0.107, silver)
      }
      m.box(0, -10, 0, 6.762, 0.467, 2.519, orange)
      m.box(0, -12.68, 0, 6.483, 2.681, 2.497, iron)
      m.front(0, -12.623, 1.288, 6.071, 2.527, art(9, 0xff784f))
      m.front(0, -9.875, 1.31, 6.654, 0.283, art(11))
      m.front(0, -12.597, 1.319, 6.686, 0.118, amber)
    })
  )
}

function docks(k: Kit, m: Kit, low: boolean) {
  crane(k, m, 1361, 1, 45, 19, low)
  crane(k, m, 1497, -1, 42, 16, low)
  crane(k, m, 1558, -1, 51, 21, low)
  crane(k, m, 1683, 1, 45, 22, low)
  for (const [s, dx, h, r] of [
    [1335, -49, 19, 17],
    [1413, -81, 28, 21],
    [1496, 63, 29, 24],
    [1555, 43, 21, 18],
    [1615, 69, 32, 27],
    [1654, -55, 23, 19],
    [1714, -42, 29, 23],
    [1750, -76, 24, 17],
  ])
    rotor(k, m, s, dx, h, r)
}

export function port(k: Kit, m: Kit, low: boolean) {
  docks(k, m, low)
  wheel(k, m, low)
  narrows(k, low)
  mast(k)
  express(k, m, 556, 1, low)
  express(k, m, 2040, -1, low)
  for (const s of [2950, 2971, 2992, 3013, 3034, 3055]) stands(k, m, s, 1, low)
  for (const s of [3136, 3157, 3178, 3199, 3220, 3241]) stands(k, m, s, -1, low)
  for (const d of sides) {
    for (let i = 0; i < 4; i++) stands(k, m, k.race.finish - 102 + i * 23, d, low)
    for (let i = 0; i < 4; i++) stands(k, m, k.race.finish + 24.5 + i * 23, d, true)
  }
}

// The wheel is one rotating truss. A cabin's attachment follows that same
// circle, but its own basis stays vertical so its occupants don't invert.
function wheel(k: Kit, m: Kit, low: boolean) {
  const s = 3117,
    x = half * k.race.course(s) - 57,
    y = 25,
    r = 31.5
  const bulbs = [pink, ruby, gold, snow, ice, cold, lilac, pink]
  const radial = (i: number, r: number, z = 0): Vec => [Math.cos((i * tau) / 48) * r, Math.sin((i * tau) / 48) * r, z]
  const ring = (a: Kit, r: number, z: number, width: number, light: Tint | Tint[], n = 48) => {
    for (let i = 0; i < n; i++)
      a.quad(
        radial((i * 48) / n, r, z),
        radial(((i + 1) * 48) / n, r, z),
        radial(((i + 1) * 48) / n, r + width, z),
        radial((i * 48) / n, r + width, z),
        Array.isArray(light) ? light[Math.floor((i * light.length) / n)] : light
      )
  }
  k.stage(s)
  m.stage(s)
  k.at(x, y, -s, 0, () => {
    k.box(0, -44, 0, 51, 9.279, 27, night)
    k.front(0, -35.724, 13.553, 51.118, 0.218, gold)
    k.front(0, -35.419, 13.554, 51.118, 0.171, pink)
    k.box(0, -34.811, 8.314, 29.415, 2.067, 6.859, iron)
    k.front(0, -34.507, 11.771, 28.841, 1.063, art(11))
    // Steel outriggers and broadside maintenance stairs.
    for (const d of sides) {
      for (const q of sides) {
        const foot: Vec = [d * 18.14, -34.79, q * 8.46]
        const axle: Vec = [0, 0, q * 3.53]
        k.beam(foot, axle, 3.073, night, 1.691)
        k.beam([foot[0], foot[1], foot[2] + 0.086], [0, 0, axle[2] + 0.173], 1.351, steel, 0.963)
        k.beam(
          [foot[0] + d * 0.318, foot[1], foot[2] + 0.264],
          [0, 0, axle[2] + 0.421],
          0.259,
          d > 0 ? ice : pink,
          0.203
        )
        k.beam(foot, [0, -17.6, q * 6.107], 0.921, iron, 0.418)
        k.box(foot[0], foot[1], foot[2], 4.441, 1.832, 3.781, iron)
      }
      k.box(d * 22.331, -34.84, 8, 2.12, 6.807, 3.157, night)
      k.front(d * 22.331, -34.511, 9.631, 1.647, 5.988, art(14))
      k.box(d * 22.331, -27.91, 8, 0.343, 0.543, 0.357, amber)
    }
    k.box(0, -17.91, 6.196, 17.832, 0.883, 1.93, iron)
    k.front(0, -17.731, 7.208, 17.669, 0.163, ruby)
    k.box(0, -1.42, 0, 3.207, 3.218, 10.43, iron)
    ring(k, 0, 5.321, 5.04, ink, 24)
    ring(k, 4.549, 5.412, 0.41, snow, 24)
    ring(k, 4.102, 5.421, 0.311, pink, 24)
    k.front(0, -2.671, 5.52, 6.26, 5.241, art(7, 0xffffff, 4))
  })
  m.at(x, y, -s, 0, () => {
    m.spin(1, () => {
      ring(m, r - 1.6, -0.531, 2.124, iron)
      ring(m, r - 1.672, -0.32, 0.414, bulbs)
      ring(m, r + 0.336, -0.1, 0.312, snow)
      ring(m, r - 2.441, -0.017, 0.291, bulbs)
      ring(m, 7.61, 0.62, 1.087, iron, 24)
      ring(m, 7.801, 0.937, 0.434, bulbs, 24)
      ring(m, 15, 0.489, 0.194, pink, 24)
      for (let i = 0; i < 48; i++) {
        const color = bulbs[Math.floor(i / 6)]
        if (i % 2 === 0) {
          m.beam(radial(i, 2, 1.741), radial(i, r, 0.144), 0.61, smoke, 0.282)
          m.beam(radial(i, 2, 1.979), radial(i, r, 0.314), 0.263, color, 0.167)
          if (!low) m.beam(radial(i - 1, 8.086, 1.273), radial(i + 3, r, 0.319), 0.101, silver)
        }
        m.beam(
          radial(i, i % 2 ? r - 2.232 : r + 0.5, 0.123),
          radial(i + 1, i % 2 ? r + 0.5 : r - 2.232, 0.123),
          0.221,
          color
        )
        if (!low) m.beam(radial(i, 15.383, 1.113), radial(i, 18.614, 0.831), 0.293, i % 2 ? pink : ice)
      }
    })
    for (let i = 0; i < 48; i += 2) {
      const offset = radial(i, r + 0.337, 1.451)
      const glow = bulbs[(i / 2) % 8]
      m.at(...offset, 0, () =>
        m.spin(
          9,
          () => {
            m.front(0, -2.111, 0.481, 0.229, 2.387, snow)
            m.box(0, -4.571, 0, 3.084, 3.286, 2.397, ink, true)
            m.box(0, -1.642, 0, 3.316, 0.362, 2.641, glow, true)
            m.front(0, -3.353, 1.219, 2.731, 1.518, glow)
            m.front(0, -3.396, 1.224, 0.117, 1.594, iron)
            m.side(1.562, -3.354, 0, 1.973, 1.51, glow)
            m.front(0, -4.343, 1.233, 2.923, 0.421, glow)
            m.front(0, -1.839, 1.251, 3.071, 0.184, snow)
            if (!low) {
              m.front(0.716, -3.384, 1.284, 0.571, 0.639, ink)
              m.front(-0.655, -3.373, 1.284, 0.622, 0.416, ink)
              m.side(1.559, -4.383, 0, 2.24, 0.343, glow)
            }
          },
          offset
        )
      )
    }
  })
}

function stands(k: Kit, m: Kit, s: number, d: number, low: boolean) {
  const rand = rng(307 + s * 131 + d * 19)
  const x = d * (clearWidth(k.race, s, d) + 1.474)
  const led = rand() > 0.5 ? ice : pink
  k.place(s, true)
  m.place(s, true)
  k.at(x, 0, 0, 0, () => {
    k.box(d * 3.1, -21, 0, 6.937, 21, 17.337, smoke)
    k.box(d * 3.264, -1.741, 0, 7.685, 2.369, 17.736, ink)
    k.side(-d * 0.619, -1.638, 0, d * 17.712, 0.181, led)
    k.side(-d * 0.628, -1.031, 0, d * 17.704, 1.396, art(11))
    k.side(-d * 0.646, 0.448, 0, d * 17.749, 0.177, snow)
    k.front(d * 1.2, -1.485, 8.917, 3.257, 1.813, art(7, 0xffffff, 3))
    for (let i = 0; i < 3; i++) {
      k.box(d * (1.241 + 1.625 * i), 0.368 + 0.737 * i, 0, 1.738, 0.851, 17.38, iron)
      k.side(d * (0.341 + 1.625 * i), 0.661 + 0.737 * i, 0, d * 17.44, 0.093, led)
      k.front(d * (1.21 + 1.627 * i), 0.413, 8.772, 1.67, 0.733 * (i + 1), night)
      k.front(d * (1.21 + 1.627 * i), 0.939 + 0.737 * i, 8.787, 1.728, 0.123, steel)
    }
    for (const z of [-8.354, 0, 8.354]) {
      k.box(d * 5.45, 0.214, z, 0.219, 6.299, 0.204, iron)
      k.beam([d * 5.461, 4.216, z], [d * 2.965, 5.697, z], 0.178, steel)
      k.front(d * 5.461, 2.011, z + 0.128, 0.079, 4.361, led)
      k.box(d * 0.171, 0, z, 0.113, 2.347, 0.136, silver)
    }
    k.side(d * 0.184, 2.139, 0, 16.854, 0.109, silver)
    k.side(d * 0.197, 1.591, 0, 16.797, 0.061, steel)
    // Folding awning and strip lights.
    for (let i = 0; i < 8; i++) {
      const end = 8.849 - i * 2.21,
        start = end - 2.213
      k.quad(
        [d * 0.77, 5.612, start],
        [d * 0.77, 5.612, end],
        [d * 5.885, 6.465, end],
        [d * 5.885, 6.465, start],
        i % 2 ? 0x50335b : 0x9b4160
      )
      k.side(d * 0.767, 5.184, start + 1.103, 2.21, 0.439, i % 2 ? night : coral)
    }
    k.side(d * 0.747, 5.172, 0, 17.698, 0.114, led)
    k.beam([d * 0.765, 5.587, 8.889], [d * 5.921, 6.46, 8.889], 0.109, snow)
    for (const d2 of sides) {
      k.box(d * 1.829, 5.341, d2 * 4.667, 0.483, 0.335, 3.981, ink)
      k.box(d * 1.797, 5.268, d2 * 4.665, 0.424, 0.151, 3.638, snow)
    }
  })
  const jackets = [ink, ink, glaze, iron, steel, coral, smoke, white]
  const sticks = [pink, ice, snow, gold, lagoon, lilac]
  const rows = low ? 2 : 3,
    n = low ? 14 : 18
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < n; j++) {
      if (rand() < 0.145) continue
      const u = x + d * (1.2 + i * 1.61)
      const z = 16.95 * ((j + 0.416 + rand() * 0.224) / n - 0.5)
      const h = 1.243 + rand() * 0.31
      const jacket = jackets[Math.floor(rand() * jackets.length)]
      const glow = sticks[Math.floor(rand() * sticks.length)]
      m.at(u, 0.976 + i * 0.754, z, d * (-0.78 - rand() * 0.667), () =>
        m.spin(6, () => {
          const patron = Math.floor(rand() * 6)
          m.front(0, -0.013, 0.071, 0.717, h, art(patron + 20, 0xffffff, 4))
          for (const d of sides) {
            const shoulder: Vec = [d * 0.232, h * 0.58, 0]
            const elbow: Vec = [d * (0.326 + rand() * 0.16), h * (0.543 + rand() * 0.28), 0.018]
            const wrist: Vec = [
              d * (0.323 + rand() * 0.18),
              d === 1 ? h * (0.524 + 0.365 * rand()) : h * (0.794 + 0.431 * rand()),
              0.094,
            ]
            m.beam(shoulder, elbow, 0.114, jacket, 0.092)
            m.beam(elbow, wrist, 0.106, jacket, 0.074)
            m.front(wrist[0], wrist[1] - 0.042, wrist[2] + 0.025, 0.115, 0.091, 0xd18c79)
            if (d === -1 && rand() < 0.83) {
              m.beam(wrist, [wrist[0] + rand() * 0.39 - 0.27, wrist[1] + 0.52, 0.113], 0.054, glow, 0.066)
            }
          }
        })
      )
    }
  }
}

function express(k: Kit, m: Kit, s: number, d: number, low: boolean) {
  const x = k.race.course(s) * half,
    h = rise(s) + 10.736
  k.stage(s)
  m.stage(s)
  k.at(x, h, -s, 0, () => {
    k.box(0, -1.191, 0, 174, 1.372, 4.21, iron)
    k.box(0, -0.846, 0, 174, 0.981, 5.281, ink)
    k.front(0, -0.731, 2.674, 174, 0.122, d < 0 ? ice : pink)
    k.front(0, -0.439, 2.676, 174, 0.285, steel)
    for (const side of sides) {
      const u = side * 17.864
      k.box(u, -32, 0, 2.472, 31.107, 3.517, smoke)
      k.beam([u, -5.56, 0], [u - side * 6.912, -0.73, 0], 1.321, iron, 0.593)
      k.front(u, -7.678, 1.799, 1.975, 5.612, art(9))
      k.box(side * 6.778, -1.568, 1.774, 4.079, 0.579, 1.342, ink)
      k.front(side * 6.778, -1.486, 2.516, 3.665, 0.191, snow)
    }
    for (let i = -5; i <= 5; i++) k.front(i * 2.871, -0.402, 2.694, 1.619, 0.183, i % 2 ? pink : snow)
  })
  m.at(x, h, -s, 0, () =>
    m.spin(d > 0 ? 3 : 4, () => {
      const neon = d > 0 ? pink : ice
      for (let i = -2; i <= 2; i++) {
        const u = i * 13.727
        m.box(u, 0.619, 0, 13.418, 2.887, 3.359, white, true)
        m.box(u, 0.39, 0, 13.007, 0.567, 3.116, iron)
        m.box(u, 3.434, 0, 12.969, 0.301, 3.061, silver, true)
        m.front(u, 1.574, 1.709, 13.38, 1.5, ink)
        m.front(u, 1.141, 1.716, 13.412, 0.36, neon)
        m.front(u, 3.104, 1.714, 13.416, 0.119, gold)
        for (let j = 0; j < 7; j++) {
          const win = u - 5.644 + j * 1.867
          m.front(win, 1.817, 1.742, 1.684, 0.946, d > 0 ? gold : ice)
          if (!low) {
            m.front(win + 0.44, 1.785, 1.755, 0.331, 0.477, night)
            m.front(win + 0.482, 2.218, 1.757, 0.241, 0.211, night)
            m.front(win - 0.334, 1.8, 1.753, 0.637, 0.281, steel)
          }
        }
        m.front(u - 0.112, 0.761, 1.724, 2.42, 0.253, art(11))
        for (const q of sides) m.box(u + q * 4.462, 0.221, 0, 2.244, 0.538, 3.132, ink)
      }
      for (const q of sides) {
        const end = q * 34.113
        const face = (u: number, v: number, z = 1.631): Vec => [end + q * u, v, z]
        m.quad(face(0, 0.614), face(5.396, 0.836, 1.04), face(5.34, 1.661, 1.04), face(0, 3.472), white)
        m.quad(face(0, 1.661, 1.644), face(4.566, 1.672, 1.13), face(3.783, 2.148, 1.187), face(0, 3.144, 1.642), glaze)
        m.beam(face(0, 1.362, 1.686), face(5.02, 1.272, 1.136), 0.366, neon, 0.114)
        m.front(end + q * 4.927, 1.121, 1.721, 0.68, 0.362, q === d ? snow : ruby)
      }
    })
  )
}

// Two cable-stayed portals mark the return to the surface. The anchors use
// independent road frames so that the stays follow each generated bend.
function narrows(k: Kit, low: boolean) {
  for (const s of [2742, 2836]) {
    k.place(s, true)
    const head = (d: number) => d * 10.283
    const base = (d: number) => d * Math.max(15.731, clearWidth(k.race, s, d) + 1.851)
    for (const d of sides) {
      const x = base(d),
        u = head(d)
      k.box(x, -24, 0, 4.611, 30.117, 5.148, iron)
      k.box(x, 4.369, 0, 5.069, 2.382, 5.371, coral)
      k.front(x, 4.694, 2.712, 5.137, 0.262, amber)
      k.front(x, -1.7, 2.616, 3.717, 5.247, art(14, 0xffffff, 3))
      for (const q of sides) {
        const z = q * 1.72
        k.beam([x, 6.41, z], [u, 28.161, z], 2.116, coral, 1.763)
        k.beam([x - d * 0.64, 6.32, z + 0.242], [u - d * 0.624, 28.193, z + 0.284], 0.451, orange, 0.284)
        k.beam([x + d * 0.41, 6.36, z + 0.311], [u + d * 0.551, 28.219, z + 0.391], 0.203, gold, 0.12)
        k.box(u, 27.846, z, 1.924, 6.87, 1.419, steel)
        k.front(u - d * 0.56, 27.844, z + 0.806, 0.238, 6.792, pink)
      }
      k.box(u, 33.665, 0, 2.461, 1.579, 5.083, iron)
      k.box(u, 34.881, 0, 1.253, 0.437, 1.749, amber)
      k.box(x - d * 0.981, 7.636, 2.028, 0.821, 3.13, 0.718, night)
      k.front(x - d * 0.982, 7.912, 2.411, 0.477, 2.584, ice)
      k.beam([x, 5.894, 0], [d * 7.1, 14.4, 0], 0.931, steel, 0.677)
      k.beam([x, 5.926, 0.536], [d * 7.049, 14.474, 0.461], 0.166, ice, 0.152)
      k.box(d * 5.601, 13.07, 0.8, 4.221, 0.612, 1.817, night)
      k.box(d * 5.412, 12.974, 0.968, 3.714, 0.219, 1.119, snow)
    }
    for (const height of [13.573, 27.339]) {
      const w = height < 15 ? 28.311 : 21.357
      k.box(0, height, 0, w, 1.741, 4.004, coral)
      k.front(0, height + 0.179, 2.073, w, 0.213, gold)
      k.front(0, height + 0.711, 2.067, w, 0.902, iron)
      for (let i = 0; i < 16; i++) {
        const x = (i / 16 - 0.5) * w
        k.beam([x, height + 0.749, 2.219], [x + w / 16, height + 1.57, 2.219], 0.196, orange)
      }
    }
    for (const d of sides)
      for (const q of sides) {
        for (let i = 1; i <= 9; i++) {
          k.place(s, true)
          const top = k.local(head(d), 27.984 + i * 0.619, q * -2.041)
          const station = s + q * (i * 4.311 + 5.372)
          k.place(station, true)
          const a = d * Math.max(10.762, clearWidth(k.race, station, d) + 0.574)
          const bottom = k.local(a, 0.463, 0)
          k.box(a, -20, 0, 0.953, 20.931, 0.961, iron)
          k.box(a, 0.127, 0, 1.03, 0.22, 0.961, i % 3 === 0 ? ice : gold)
          if (!low) k.beam([a, -0.319, 0], [d * 6.842, -1.077, 0], 0.327, night)
          k.stage(station)
          k.beam(bottom, top, i % 3 === 0 ? 0.178 : 0.115, i % 3 === 0 ? pink : white)
        }
      }
  }
}

// A floodlit offshore radio mast sits beyond the night city. The octagonal
// studio floor and its aerial are the same colours as the station in port.
function mast(k: Kit) {
  const pos = 2270
  k.stage(pos)
  const x = k.race.course(pos) * half - 37
  k.at(x, 0, -pos, 0, () => {
    k.box(0, -18, 0, 24, 11.86, 21.5, iron)
    k.box(0, -8, 0, 25.126, 2.112, 22.17, night)
    k.front(0, -6.461, 11.142, 24.471, 0.225, pink)
    k.side(12.611, -6.428, 0, 22.394, 0.238, pink)
    const ring = (y: number, r: number, h: number, p: Tint, tip = r) => {
      const point = (i: number, r: number, y: number): Vec => [
        Math.sin((i * tau) / 12) * r,
        y,
        Math.cos((i * tau) / 12) * r,
      ]
      for (let i = 0; i < 12; i++) {
        k.quad(
          point(i, r, y),
          point(i + 1, r, y),
          point(i + 1, tip, y + h),
          point(i, tip, y + h),
          p,
          0.846 + 0.153 * Math.cos(i * 0.613)
        )
      }
    }
    const structure = [
      [-6, 10.8],
      [2, 8.12],
      [9, 6.11],
      [15, 4.92],
      [21, 4.07],
      [27, 3.54],
      [33, 2.923],
      [39, 2.411],
      [44, 1.871],
      [49, 1.317],
      [54, 0.86],
    ]
    for (let i = 0; i < structure.length - 1; i++) {
      const [y, r] = structure[i],
        [u, s] = structure[i + 1]
      const tint = i % 2 ? white : orange
      for (const d of sides)
        for (const e of sides) {
          const p: Vec = [d * r, y, e * r],
            q: Vec = [d * s, u, e * s]
          k.beam(p, q, 0.942, tint, 0.651)
          k.beam(p, [-d * s, u, e * s], 0.292, coral, 0.229)
          k.beam(p, [d * s, u, -e * s], 0.24, coral, 0.185)
          k.beam([d * r, y, e * r + 0.31], [d * s, u, e * s + 0.31], 0.201, i % 2 ? snow : pink, 0.127)
        }
      k.box(0, u - 0.173, 0, s * 2 + 0.191, 0.299, s * 2 + 0.29, steel)
    }
    ring(15, 9.614, 2.227, ink, 12.91)
    ring(17.162, 12.91, 0.512, ruby)
    ring(17.651, 12.91, 4.332, art(1, 0xffc463, 3), 12.301)
    ring(21.928, 12.38, 0.543, ice)
    ring(22.451, 12.397, 1.64, steel, 9.724)
    ring(24.014, 10.042, 0.289, pink)
    ring(39.661, 6.476, 0.726, night)
    ring(40.411, 6.467, 1.219, gold)
    ring(41.616, 6.477, 0.426, iron)
    ring(42.031, 6.411, 0.241, ruby)
    ring(52.689, 3.121, 0.429, pink)
    k.box(0, 51.683, 0, 1.841, 10.119, 1.916, coral)
    k.box(0, 59.894, 0, 0.667, 13.412, 0.656, silver)
    for (let i = 0; i < 8; i++) {
      const r = 1.924 - i * 0.162
      k.box(0, 57.22 + i * 1.912, 0, r, 0.597, r, i % 2 ? amber : pink)
    }
    k.box(0, 73.2, 0, 1.047, 1.049, 1.023, ruby)
    k.at(0, 17.245, 12.884, 0.364, () => {
      k.box(0, -4, 0, 14.387, 13.981, 0.876, night)
      k.front(0, -3.38, 0.514, 13.47, 12.968, art(7, 0xffffff, 3))
      for (const d of sides) k.front(d * 7.121, -3.776, 0.559, 0.259, 13.266, pink)
    })
  })
}
