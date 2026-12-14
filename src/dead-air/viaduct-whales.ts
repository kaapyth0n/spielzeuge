import { rng } from './engine'
import { half, rise } from './viaduct-course'
import { ice, lit, sides, tau, type Kit, type Vec } from './viaduct-kit'

// Profile in metres from the rostrum through the caudal peduncle. The body,
// throat pleats, tail and pectoral fins all sample one continuous stroke.
const ribs = [
  [0, 0.16, 0.13, 0.29],
  [0.39, 1.21, 0.67, 0.28],
  [1.68, 2.01, 1.38, 0.08],
  [3.65, 2.56, 1.92, 0.1],
  [6.71, 2.79, 2.28, 0.2],
  [9.46, 2.71, 2.29, 0.17],
  [13.21, 2.11, 1.96, 0.21],
  [16.13, 1.57, 1.51, 0.13],
  [18.63, 1.09, 1.18, 0.06],
  [21.64, 0.52, 0.63, -0.17],
  [23.32, 0.42, 0.46, -0.16],
  [24.8, 0.74, 0.27, 0.11],
]
function whale(m: Kit, s: number, d: number, shift: number, height: number, size: number, low: boolean) {
  const r = rng(Math.round(s * 79))
  m.stage(s)
  m.at(m.race.course(s) * half + shift, height + rise(s), -s, 0, () => {
    m.spin(d > 0 ? 18 : 19, () => {
      const n = low ? 14 : 22
      const tone = [0x8fe6eb, 0x5ba2c7, 0x2d6697, 0x122942, 0x111f43, 0x151f45, 0x1e4162, 0x245577]
      const pt = (u: number, y: number, z: number): Vec => [d * (10.61 - u) * size, y * size, z * size]
      const surface = (k: number, j: number): Vec => {
        const [a, b, c, h] = ribs[k],
          angle = (tau * j) / n
        return pt(a, h - Math.cos(angle) * c, Math.sin(angle) * b)
      }
      for (let i = 1; i < ribs.length; i++)
        for (let j = 0; j < n; j++) {
          const theta = ((j + 0.5) * tau) / n
          const u = Math.cos(theta)
          const idx = Math.floor((1 - u) * 3.76)
          const color = tone[idx]
          m.quad(surface(i - 1, j), surface(i, j), surface(i, j + 1), surface(i - 1, j + 1), color, 0.92 + r() * 0.13)
        }
      const p = (u: number, y: number, z: number, d: number): Vec => pt(u, y, z * d)
      for (const a of sides) {
        const shape = (pts: Vec[], mid: Vec) => {
          for (let i = 0; i < pts.length; i++)
            m.quad(mid, pts[i], pts[(i + 1) % pts.length], mid, i % 3 ? 0x2a608b : 0x1f3761)
          for (let i = 0; i + 1 < pts.length; i++)
            m.beam(pts[i], pts[i + 1], 0.101 * size, i % 3 ? 0x8dbdd3 : 0x97e6e2, 0.071 * size)
        }
        const fluke = [
          p(22.8, -0.25, 0.1, a),
          p(23.41, -0.43, 2.1, a),
          p(25.24, -0.54, 4.76, a),
          p(26.77, -0.7, 5.92, a),
          p(26.28, -0.48, 3.54, a),
          p(25.91, -0.21, 1.18, a),
          p(25.17, -0.23, 0, a),
        ]
        shape(fluke, p(24.71, -0.51, 2.12, a))
        const fin = [
          p(6.76, -0.17, 2.53, a),
          p(8.44, -1.12, 3.98, a),
          p(10.49, -2.29, 5.36, a),
          p(13.45, -3.15, 6.2, a),
          p(14.98, -3.42, 5.81, a),
          p(13.14, -2.76, 4.67, a),
          p(10.4, -0.92, 2.46, a),
          p(9.92, -0.54, 1.87, a),
        ]
        shape(fin, p(10.23, -1.86, 3.91, a))
        for (let j = 1; j <= 6; j++) {
          const z = 0.5 - ribs[j][2] * 0.226
          m.beam(
            p(ribs[j - 1][0], z, ribs[j - 1][1] * 1.011, a),
            p(ribs[j][0], z, ribs[j][1] * 1.015, a),
            0.118 * size,
            0x070d2c
          )
        }
        const eye = p(4.54, 0.12, 2.687, a)
        m.front(eye[0], eye[1], eye[2], 0.42 * size, 0.211 * size, 0x06102a)
        m.front(eye[0] + 0.13 * d * size, eye[1] + 0.05 * size, eye[2] + a * 0.013, 0.137 * size, 0.092 * size, ice)
        if (!low)
          for (let q = 0; q < 27; q++) {
            const j = 1 + Math.floor(r() * 6)
            const w = 0.083 + r() * 0.109
            const point = surface(j, a * (n * 0.23 + r() * 1.23))
            m.front(point[0] + r() * 0.51, point[1], point[2] + 0.11 * a, w, w * 0.6, 0x8bcbcc)
          }
      }
      for (let i = -3; i <= 3; i++)
        for (let a = 1; a < 7; a++) {
          const scale = (low ? 0.71 : 1) * i
          const p = (k: number): Vec => {
            const [x, b, h, c] = ribs[k]
            return pt(x, c - h * Math.sqrt(1 - scale * scale * 0.019) - 0.042, b * scale * 0.134)
          }
          m.beam(p(a), p(a + 1), 0.061 * size, 0x162a46, 0.036 * size)
        }
      for (let j = 1; j < ribs.length; j++) {
        const rim = (k: number): Vec => pt(ribs[k][0], ribs[k][3] + ribs[k][2] + 0.012, 0.03)
        m.beam(rim(j - 1), rim(j), 0.071 * size, 0x4ab6c1)
      }
      m.quad(pt(13.71, 1.88, 0.01), pt(16.56, 3.03, 0.01), pt(16.11, 1.41, 0.01), pt(15.32, 1.32, 0.01), 0x1b2f48)
    })
  })
}

export function shoals(m: Kit, low: boolean) {
  whale(m, 2453, -1, 1.8, 9.42, 0.97, low)
  whale(m, 2491, -1, -2.16, 7.99, 0.53, low)
  whale(m, 2589, 1, -1.55, 10.22, 1.215, low)
  whale(m, 2628, 1, 6.8, 11.3, 0.57, low)
  const stream = rng(278)
  for (let j = 0; j < 7; j++) {
    const s = 2413 + 36 * j
    m.place(s, true)
    const d = j % 2 ? 1 : -1
    m.at(d * 13, 5.8, 0, 0, () =>
      m.spin(5, () => {
        for (let q = 0; q < (low ? 25 : 60); q++) {
          const x = stream() * 7 - 2,
            y = stream() * 4.57 - 0.127,
            z = stream() * 13 - 5
          const span = 0.24 + 0.39 * stream()
          const pt = (a: number, b: number): Vec => [x + a * span, y + b * span, z + a * span * 0.42]
          const scale = stream()
          m.quad(pt(-1, 0), pt(0.14, 0.28), pt(0.73, 0), pt(0.24, -0.23), scale < 0.49 ? 0x16264a : 0x73cbd4)
          m.quad(pt(0.5, 0), pt(1, 0.32), pt(1, -0.28), pt(0.52, 0), 0x16476b)
          if (!low) m.beam(pt(-0.74, 0.01), pt(0.36, 0.1), 0.036, lit(0xe5fbd7), 0.011)
        }
      })
    )
  }
}
