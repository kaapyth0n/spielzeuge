import { rng } from './engine'
import { half, rise } from './viaduct-course'
import {
  amber,
  art,
  gold,
  ice,
  ink,
  iron,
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
  type Vec,
} from './viaduct-kit'

const shell = 0xd19784,
  bone = 0xdac6bc,
  blood = 0x9a3242,
  orange = 0xdf5525,
  teal = 0x29748f
const line = lit(0xeaffde, 5),
  port = lit(0x51ffbe, 2)

// Radio tender over the north harbour. The ribbed lifting body, passenger
// gondola, rudders and beacons move as a unit. The screws share its path
// but rotate about four independent shafts.
function tender(m: Kit, s: number, low: boolean) {
  const x = m.race.course(s) * half
  const y = rise(s) + 24.5
  const ring = [
    [-30, 1.93],
    [-24, 4.78],
    [-17, 6.45],
    [-6, 7.88],
    [9, 8.04],
    [17, 7.18],
    [22, 5.86],
    [25, 3.8],
    [26, 1.63],
    [26.31, 0.1],
  ]
  const section = (i: number, a: number, k = 0): Vec => [
    ring[i][0],
    Math.sin(a) * (ring[i][1] + k),
    Math.cos(a) * (ring[i][1] + k),
  ]
  m.stage(s)
  m.at(x, y, -s, 0, () => {
    m.spin(11, () => {
      const count = low ? 14 : 22
      for (let j = 0; j < count; j++) {
        const a = (tau * j) / count,
          b = a + tau / count
        const n = Math.sin(a + (tau * 0.5) / count)
        const light = 0.62 + 0.37 * n
        for (let i = 1; i < ring.length; i++) {
          const fabric = i === 2 || i === 6 ? orange : n < -0.38 ? 0x473858 : n < 0.06 ? 0x1e2b52 : bone
          m.quad(section(i - 1, a), section(i, a), section(i, b), section(i - 1, b), fabric, light)
          if (n > -0.35 && i >= 2 && i <= 5 && !low)
            m.beam(section(i - 1, a, 0.024), section(i, a, 0.024), 0.058, steel)
          if (i === 2 || i === 6) m.beam(section(i, a, 0.06), section(i, b, 0.06), 0.122, i === 2 ? pink : gold)
        }
      }
      for (const d of sides) {
        for (const z of [-0.311, 0.311]) {
          const fin = (a: number, b: number): Vec => [a, b * d, z]
          m.quad(fin(-30, 1), fin(-32.71, 10.36), fin(-28.5, 10.19), fin(-20.4, 1.97), blood)
          m.quad(fin(-31.11, 4.28), fin(-32.36, 9.78), fin(-30.1, 9.51), fin(-26.1, 4.28), orange)
          m.beam(fin(-32.84, 10.36), fin(-28.94, 10.26), 0.146, pink)
          m.front(-32.61, d * 10.36, 0.451, 0.66, 0.42, ruby)
        }
        m.quad([-30, -0.04, 0], [-34, -0.16, d * 10.277], [-28, 0.046, d * 10.524], [-21, 0.171, 0], blood)
        m.box(-31, 0.19, d * 10.36, 1.04, 0.321, 0.669, d > 0 ? port : ruby, true)
        m.front(3.47, -3.86, 8.208 * d, 16.9 * d, 7.934, ink)
        m.front(3.47, -3.69, 8.263 * d, 16.51 * d, 7.56, art(7, 0xffffff, 4))
        for (const q of sides) {
          m.beam([3.47 + q * 8.46, -3.52, d * 8.31], [3.47 + q * 8.46, 3.52, d * 8.31], 0.175, ice)
          m.front(3.47 + q * 8.079, -4.58, d * 8.31, 1.269, 0.415, amber)
          m.beam([q * 7, -5.8, d * 4.85], [q * 5.58, -9.41, d * 2.35], 0.178, silver)
        }
        for (const z of [1, 2, 3]) {
          m.front(-6.011 - z * 1.381, -1.62, d * 7.84, 0.5, 2.1, z === 2 ? pink : gold)
        }
      }
      m.box(0, -11.27, 0, 16.8, 3.982, 4.876, iron, true)
      m.box(0, -9.65, 0, 17.1, 0.37, 4.982, orange, true)
      m.box(0, -11.55, 0, 15.77, 0.451, 4.641, night, true)
      m.box(2, -11.84, 0, 5.05, 0.371, 4.513, ink)
      for (let j = -5; j <= 5; j++) {
        m.front(j * 1.42, -10.761, 2.496, 1.274, 0.865, j % 3 ? gold : snow)
        m.front(j * 1.42, -11.01, 2.481, 1.26, 0.094, line)
      }
      for (const d of sides) {
        m.box(d * 6.92, -12.56, 0.593, 1.84, 1.327, 2.153, steel, true)
        m.front(d * 6.92, -12.31, 1.782, 1.417, 0.617, ice)
        for (const q of sides) {
          m.box(d * 13.32, -8.51, q * 6.3, 1.826, 1.56, 3.36, steel, true)
          m.beam([d * 13.32, -7.42, q * 6.3], [d * 11.74, -4.2, q * 4.7], 0.611, silver)
          m.front(d * 13.32, -8.51, q * 8.067, 1.802, 0.296, q === 1 ? gold : ruby)
        }
      }
      m.box(-9.46, 7.33, 0, 0.126, 3, 0.14, night)
      m.front(-9.46, 10.31, 0.19, 0.54, 0.42, amber)
      m.beam([-8.83, -8.75, 0], [-16.214, -10.734, 0.448], 0.072, steel)
      m.front(-16.214, -10.73, 0.54, 0.61, 0.41, ruby)
    })
    for (const d of sides)
      for (const z of sides) {
        m.at(d * 13.32, -7.775, z * 8.24, 0, () =>
          m.spin(12, () => {
            for (let j = 0; j < 3; j++) {
              m.at(
                0,
                0,
                0,
                0,
                () => {
                  m.quad([-0.113, 0, 0], [0.181, 0, 0], [0.442, 2.716, 0], [-0.231, 2.431, 0], ink)
                  m.front(0.152, 2.181, 0.037, 0.614, 0.261, ice)
                },
                0,
                (tau * j) / 3
              )
            }
          })
        )
      }
  })
}

// The same hull can still carry evacuees at high water. Beyond the tunnel
// a sister ship lies capsized: windows dark, its rescue beacon still lit.
function ferry(m: Kit, s: number, d: number, list: boolean, low: boolean) {
  const tide = list ? -17 : -6.68
  const district = (list ? 38 : 29) * d
  const rand = rng(317)
  m.place(s, true)
  m.at(
    district,
    tide - rise(s) - (list ? 6.86 : 0),
    0,
    d * 0.426,
    () =>
      m.spin(13, () => {
        const hull = [
          [-28, 3.16, 4.836],
          [-19, 6.1, 4.43],
          [12, 6.191, 4.36],
          [21, 5.23, 4.762],
          [28.8, 0.281, 6.13],
        ]
        for (const side of sides) {
          for (let i = 1; i < hull.length; i++) {
            const edge = (j: number, t: number): Vec => [
              side * hull[j][1] * (0.864 + 0.136 * t),
              hull[j][2] * t - 0.8,
              hull[j][0],
            ]
            m.quad(edge(i - 1, -0.04), edge(i, -0.04), edge(i, 0.414), edge(i - 1, 0.414), blood)
            m.quad(edge(i - 1, 0.414), edge(i, 0.414), edge(i, 1), edge(i - 1, 1), iron)
            m.beam(edge(i - 1, 0.91), edge(i, 0.91), 0.175, list ? steel : ice)
            m.beam(edge(i - 1, 0.413), edge(i, 0.413), 0.079, pink)
            m.quad(edge(i - 1, 1), edge(i, 1), [0, 3.91, hull[i][0]], [0, 3.91, hull[i - 1][0]], steel)
          }
          if (side === -1) m.box(0, 3.51, -3.45, 10.74, 4.201, 34.87, bone, true)
          if (side === -1) m.box(0, 7.707, -4.74, 9.97, 2.61, 24.38, shell, true)
          for (let deck = 0; deck < 2; deck++) {
            const y = 4.748 + deck * 3.707
            const width = 5.386 - deck * 0.387
            m.side(side * width, y - 0.2, -4.71, (deck ? 22.67 : 31.493) * side, 1.643, night)
            for (let j = 0; j < (deck ? 12 : 17); j++) {
              const a = j * 1.801 - (deck ? 15.42 : 20)
              m.side(side * (width + 0.053), y, a, 1.365, 1.176, list ? 0x49254c : j % 3 === 2 ? gold : ice)
              if (!low && !list) {
                const x = side * (width + 0.081)
                if (rand() < 0.69) m.side(x, y, a, 0.43, 0.518, ink)
                m.side(x, y + 0.415, a, 0.267, 0.177, night)
                m.side(x, y + 0.692, a - 0.031, 0.173, 0.27, night)
              }
            }
            if (side === -1)
              m.box(
                0,
                y + 1.577,
                deck ? -4.74 : -3.45,
                2 * width + 0.391,
                0.316,
                deck ? 24.75 : 35.094,
                d < 0 ? teal : orange
              )
          }
          m.box(side * 4.126, 12.41, 7.86, 0.406, 1.168, 0.465, silver)
          m.box(side * 4.126, 13.553, 7.86, 0.578, 0.4, 0.682, side < 0 ? ruby : port)
          for (let j = 0; j < 9; j++) {
            const z = 11.2 - j * 3.647
            m.box(side * 5.635, 3.09, z, 0.216, 1.546, 0.183, silver)
          }
          for (const y of [4.131, 4.583]) m.side(side * 5.635, y, -3.421, 29.3, 0.09, silver)
          // Rescue dinghies and hoisting davits.
          for (let i = 0; i < 3; i++) {
            const z = 3.884 - i * 7.824
            m.box(side * 5.419, 7.11, z, 1.53, 1.149, 6.631, orange, true)
            m.side(side * 6.232, 7.68, z, 5.731, 0.388, ink)
            m.side(side * 6.239, 7.17, z, 4.782, 0.142, snow)
            for (const t of sides)
              m.beam([side * 4, 9.16, z + t * 2.63], [side * 5.985, 8.209, z + t * 2.63], 0.244, silver)
          }
        }
        m.front(0, 7.44, 12.6, 9.017, 4.39, ink)
        m.front(0, 7.82, 12.881, 8.39, 3.896, art(7, 0xffffff, list ? 0 : 4))
        m.box(0, 8.995, 5.125, 9.798, 3.887, 7.944, bone, true)
        for (let i = -3; i <= 3; i++)
          m.front(i * 1.276, 10.281, 9.198, 1.077, 1.327, list ? iron : i % 3 === 0 ? gold : ice)
        m.box(0, 12.234, 5.311, 10.22, 0.432, 8.143, steel, true)
        for (const i of [-1, 1]) {
          const z = -9.89 + i * 3.782
          m.box(0, 9.82, z, 5.106, 5.541, 4.481, blood, true)
          m.box(0, 14.31, z, 5.192, 1.23, 4.587, ink, true)
          m.front(0, 13.57, z + 2.331, 4.527, 0.681, shell)
        }
        m.box(0.062, 12.18, 5.7, 0.216, 9.438, 0.28, silver)
        m.front(0.062, 20.72, 5.992, 0.47, 0.594, amber)
        m.box(0, 18.384, 5.546, 4.7, 0.316, 0.48, iron)
        for (const q of sides) {
          m.beam([0.061, 19, 5.617], [q * 4.418, 13.2, 3.28], 0.059, steel)
          m.front(q * 2.219, 18.754, 5.631, 0.374, 0.21, amber)
        }
        for (let i = 0; i < (low ? 14 : 31); i++) {
          const a = (i / 31) * tau,
            dx = (6.92 + rand() * 0.63) * Math.sin(a)
          const z = (29.516 + rand() * 1.08) * Math.cos(a)
          m.beam([dx, 0.297, z], [dx + Math.cos(a) * 1.422, 0.24, z - Math.sin(a) * 3.117], 0.174, teal, 0.277)
        }
      }),
    list ? -0.13 : 0.0,
    list ? 0.411 * d : 0
  )
}

export function harbourFlight(m: Kit, low: boolean) {
  tender(m, 1394, low)
  ferry(m, 1434, 1, false, low)
  ferry(m, 2291, -1, false, low)
  ferry(m, 2817, 1, true, low)
  if (m.race.relay) {
    tender(m, 3872, low)
    ferry(m, 4105, -1, true, low)
  }
}
