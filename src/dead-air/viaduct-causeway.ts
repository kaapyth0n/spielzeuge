import { rng } from './engine'
import { forks } from './race-switch'
import { crane, rotor } from './viaduct-harbor'
import { half, railFace, rise, roadFrame } from './viaduct-course'
import { art, amber, gold, ice, ink, iron, lit, night, ruby, sides, snow, type Kit, type Vec } from './viaduct-kit'

const lamp = lit(0xffbf75),
  slate = 0x304163,
  steel = 0x4b405e,
  jade = 0x2e7485,
  azalea = 0xbc3c45

// The deck becomes visible in profile through every switchback. Pairs of
// flood-scarred piers follow its actual bank instead of continuing a chord
// through the bend.
function pilings(k: Kit, low: boolean) {
  for (let s = 0; s < k.race.finish + 245; s += 10) {
    if ((s >= 880 && s < 1200) || (s >= 2400 && s < 2670)) continue
    k.stage(s)
    const from = roadFrame(k.race, s),
      to = roadFrame(k.race, s + 10)
    for (const d of sides) {
      const x = d * 7.148
      k.rail(from, to, x, -1.13, d * 6.79, -2.14, ink)
      k.rail(from, to, x, -1.216, d * 7.108, -1.41, s % 30 ? steel : azalea)
      if (!low) k.rail(from, to, d * 7.157, -0.891, d * 7.157, -0.966, s % 30 ? 0x385175 : gold)
    }
    if (s % 30 !== 0) continue
    k.place(s)
    k.box(0, -2.79, 0, 13.69, 1.34, 2.38, slate)
    for (const d of sides) {
      k.box(d * 5.96, -13, 0, 1.79, 10.36, 1.92, 0x3e3455)
      k.box(d * 5.96, -3.94, 0, 1.99, 0.23, 2.07, 0x9b443d)
      k.beam([d * 5.96, -6, 0.43], [d * 2.52, -2.26, 0.43], 0.673, steel)
    }
  }
}

// The flight barrier is supported by Y-shaped stanchions on the outboard
// face. Both lines of cable follow the exact plane that the chassis hits.
function catchWires(k: Kit, entry: number, low: boolean) {
  const front = entry + 17,
    end = entry + 176
  for (let s = front; s < end; s += s < end - 20 ? 8 : 1) {
    k.stage(s)
    const b = Math.min(end, s + (s < end - 20 ? 8 : 1))
    const from = roadFrame(k.race, s),
      to = roadFrame(k.race, b)
    for (const d of sides) {
      const x = (railFace + 0.008) * d
      for (const h of low ? [0.7, 3.2, 5.9] : [0.7, 1.56, 2.38, 3.2, 4.07, 4.91, 5.9]) {
        const top = h >= 5.89,
          mid = h === 3.2
        k.rail(from, to, x, h - (top ? 0.081 : 0.051), x, h, top ? ice : mid ? 0x9ca5c3 : slate)
      }
      k.rail(from, to, x, 1.9, x, 1.954, steel, 1, 5.89, 5.937)
      k.rail(from, to, x, 5.89, x, 5.937, steel, 1, 1.9, 1.954)
    }
  }
  for (const s of [...Array.from({ length: 10 }, (_, i) => front + i * 16), end]) {
    k.place(s)
    for (const d of sides) {
      k.box(d * 6.89, -1.7, 0, 0.261, 7.82, 0.31, slate)
      k.box(d * 7.01, 5.78, 0, 0.514, 0.4, 0.43, ink)
      k.front(d * 7.01, 5.84, 0.236, 0.51, 0.22, lamp)
      k.beam([7.98 * d, -1, 0], [6.951 * d, 5.91, 0], 0.166, 0x8293ae)
      k.front(6.88 * d, 0.33, 0.182, 0.22, 1.24, art(11))
    }
  }
}

// A pair of upside-down forks over the takeoff straight. Each hanger is
// independent, anchored well clear of the suspended token and pilots.
function stays(k: Kit, s: number) {
  k.place(s, true)
  const x = 14.9,
    r = 0xc03740,
    red = 0x87314b
  for (const d of sides) {
    const p = (u: number, h: number, z = 0): Vec => [d * u, h, z]
    k.box(x * d, -16, 0, 9.43, 19, 10.43, slate)
    k.box(x * d, 0.38, 0, 9.8, 0.44, 10.69, red)
    k.front(x * d, 0.54, 5.39, 9.84, 0.179, ice)
    k.front(x * d, -4.5, 5.24, 7.21, 3.42, art(11))
    for (const a of sides) {
      k.beam(p(x, -1, 2.65 * a), p(6.1, 44, 2.05 * a), 2.72, r, 1.82)
      k.beam(p(x - 0.385, 0, 2.65 * a + 1.53), p(5.95, 44, 2.05 * a + 1.21), 1.81, red, 0.99)
      k.beam(p(x - 1.157, 0, 2.65 * a + 1.59), p(5.41, 44, 2.05 * a + 1.23), 0.179, ice, 0.143)
      k.beam(p(x + 1.11, 0, 2.65 * a + 1.49), p(6.8, 44, 2.05 * a + 1.08), 0.246, 0xe66234, 0.164)
    }
    for (let i = 0; i < 8; i++) {
      const h = 4.75 + i * 5.49,
        u = x - ((h + 1) * 8.8) / 45
      k.beam(p(u, h, -2.61), p(u - 1, h + 5.51, 2.61), 0.651, r)
      k.beam(p(u, h, 2.61), p(u - 1, h + 5.51, -2.61), 0.617, red)
      k.box(u * d, h, 0, 2.41, 0.462, 6.39, red)
      k.front(u * d, h + 0.12, 3.86, 2.19, 0.224, lamp)
    }
    for (const side of sides) {
      for (let i = 0; i < 9; i++) {
        const h = 42 - i * 2.821
        const u = x - ((h + 1) * 8.8) / 45
        // End both cable fans on the straight. A cable projected out
        // over the approach bend would cross the carriageway.
        const reach = side > 0 ? s - 2984 : 3152 - s
        const end = Math.min(45, reach) * (1 - i * 0.1) * side
        const floor = rise(s - end) - rise(s)
        k.box(d * 8.46, floor - 1.66, end, 3.54, 0.87, 1.42, steel)
        k.beam(p(7.05, floor - 3.63, end), p(9.71, floor - 0.91, end), 0.4, red)
        k.beam(p(u, h, side * 2.31), p(9.84, floor - 1.14, end), 0.258, i % 2 ? steel : 0x8294aa, 0.163)
        k.beam(p(u - 0.085, h, side * 2.43), p(9.69, floor + 1.05, end), 0.089, i % 2 ? lamp : snow, 0.054)
        k.box(d * 9.711, floor - 1.81, end, 0.803, 4.163, 0.949, slate)
        k.box(d * 9.711, floor + 2.23, end, 0.62, 0.342, 0.82, amber)
      }
    }
    k.box(d * 6.064, 43.72, 0, 2.27, 3.31, 7.34, ink)
    k.box(d * 6.064, 46.84, 0, 1.29, 0.89, 0.967, ruby)
  }
  for (const h of [21.37, 42.92]) {
    k.box(0, h, 0, h > 30 ? 12 : 21.77, 1.39, 6.139, red)
    k.front(0, h + 0.153, 3.11, h > 30 ? 12 : 21.78, 0.349, lamp)
    k.front(0, h + 0.748, 3.13, h > 30 ? 11.8 : 21.61, 0.51, art(11))
  }
}

// Evacuated flats. Whole apartment blocks list at different angles, but
// the emergency roof signs and ship-to-shore beacons are still powered.
function wreck(k: Kit, s: number, d: number, distance: number, h: number, face: number, low: boolean) {
  const r = rng(Math.round(s * 91 + d * 682 + 23))
  const near = distance < 55,
    w = near ? 10 + r() * 7 : 14 + r() * 18,
    b = 12 + r() * 9
  const ballast = 1 + r() * 1.6
  const wall = r() > 0.5 ? 0x382943 : 0x273650
  const edge = r() > 0.47 ? gold : ice
  const cx = k.race.course(s) * half + d * (distance + w * 0.5)
  k.stage(s)
  const theta = (r() - 0.47) * 0.34,
    lean = (r() - 0.47) * 0.52
  const glint = r() > 0.37 ? art(2, 0xcebac6, 4) : art(4, 0x8db3cb, 4)
  k.at(
    cx,
    0,
    -s,
    theta,
    () => {
      k.box(0, -18, 0, w, h + 18, b, wall)
      k.box(0, h - 0.51, 0, w + 0.74, 1.131, b + 0.81, steel, true)
      const chunks = Math.ceil((h + 9) / 12)
      for (let i = 0; i < chunks; i++) {
        const y = h - (i + 1) * 12
        k.front(0, y, b / 2 + 0.011, w - 0.86, 11.37, glint, 0.94 - i * 0.073)
        k.side(-d * (w / 2 + 0.016), y, 0, -d * (b - 0.58), 11.38, glint, 0.813 - i * 0.041)
        k.front(0, y - 0.17, b / 2 + 0.07, w + 0.22, 0.47, steel)
        k.side(-d * (w / 2 + 0.088), y - 0.17, 0, -d * (b + 0.07), 0.47, steel)
        if (!low || near) {
          k.front(-d * w * 0.314, y, b / 2 + 0.081, w * 0.081, 11.77, iron)
          k.front(d * w * 0.294, y, b / 2 + 0.07, w * 0.038, 11.85, wall)
          k.side(-d * (w / 2 + 0.086), y, 0, -d * b * 0.17, 11.82, iron)
        }
      }
      const a = ballast * 1.351
      k.box(w * 0.142, h + 0.45, -0.43, w * 0.47, a, b * 0.61, slate)
      k.box(w * 0.142, h + a + 0.45, -0.43, w * 0.497, 0.37, b * 0.626, night)
      k.box(-2.39, h + 0.2, -2.27, 0.35, 5.64 * ballast, 0.42, steel)
      k.box(-2.39, h + 5.63 * ballast, -2.27, 0.41, 0.59, 0.54, amber)
      k.beam([-2.39, h + 4.87 * ballast, -2.27], [w * 0.394, h + 0.56, b * 0.36], 0.083, iron)
      k.front(0, h + 0.167, b / 2 + 0.43, w + 0.69, 0.19, edge)
      if (face) {
        k.at(-d * (w / 2 + 0.62), h * 0.29, b / 2 + 0.61, -d * 0.61, () => {
          const a = near ? 10.94 : 14.42
          k.box(0, -0.17, -0.41, a + 0.57, a + 0.49, 0.713, ink)
          k.front(0, 0, 0.04, a, a, art(face, 0xffffff, 4))
          for (const q of sides) {
            k.front(q * (a / 2 + 0.15), 0.14, 0.056, 0.132, a - 0.16, edge)
            k.box(q * (a / 2), -0.371, -0.321, 1.34, 0.401, 1.041, steel)
          }
          k.front(0, -0.46, 0.11, a - 0.22, 0.141, edge)
        })
      }
      if (!near) return
      for (const q of sides) {
        k.box((w * 0.5 - 0.44) * q, -10, b * 0.5, 0.92, h + 10.39, 0.682, iron)
        k.front((w * 0.5 - 0.45) * q, h * 0.194, b * 0.5 + 0.37, 0.142, h * 0.8, q > 0 ? edge : 0x90869e)
      }
      for (let j = 0; j < 4; j++) {
        const x = w * (r() - 0.525)
        const extent = r() * h * 0.62 + 1.43
        k.beam([x, h - 0.37, b * 0.5 + 0.099], [x - 0.134, h - extent, b * 0.5 + 0.1], 0.314, 0x76343d, 0.08)
      }
      for (let i = 0; i < 3; i++) {
        k.box(d * (w * 0.39 - 1.7), h - 0.91 - i * 3.86, b * 0.5 + 0.59, 2.96, 2.94, 1.48, slate)
        k.front(d * (w * 0.39 - 1.7), h - 0.77 - i * 3.86, b * 0.5 + 1.36, 2.66, 2.53, art(14))
      }
    },
    lean * 0.69,
    lean
  )
}

// Salt-recovery docks right behind the grid. A copper counterweight under
// the walkways and a shuttle carrying a radio flag frame the eclipse.
function lock(k: Kit, m: Kit) {
  for (const d of sides) {
    k.place(33, true)
    const x = d * 18.62
    k.at(x, 0, 0, -d * 0.24, () => {
      k.box(0, -16, 0, 10.31, 35.81, 13.89, slate)
      k.front(0, -5, 6.976, 9.67, 22.94, art(9))
      k.front(0, 4, 7.23, 7.73, 10.15, art(d < 0 ? 3 : 5, 0xffffff, 4))
      k.side(-d * 5.179, 0.1, 0, -d * 13.39, 18.9, art(4))
      k.box(0, -1.24, 0, 11.68, 1.342, 16.75, ink)
      k.front(0, -0.44, 8.398, 11.61, 0.15, lamp)
      k.box(0, 17.1, 0, 12.74, 2.61, 15.77, azalea)
      k.box(0, 19.71, 0, 13.38, 0.54, 16.42, iron)
      k.box(0, 20.23, 0, 10.18, 2.79, 13.32, night)
      k.front(0, 20.55, 6.68, 9.98, 2.21, art(4))
      k.box(0, 22.74, 0, 10.68, 0.56, 13.96, steel)
      k.front(0, 19.65, 8.24, 13.29, 0.194, ice)
      for (const a of sides) {
        k.box(a * 5.53, -6, 6.21, 1.21, 23.86, 3.24, ink)
        k.front(a * 5.53, -4.23, 7.895, 0.276, 20.66, ice)
        for (let j = 0; j < 5; j++) k.front(a * 5.53, 0.39 + j * 3.1, 7.917, 0.86, 0.54, art(11))
        k.box(a * 3.18, 23.19, 0, 0.191, 6.74, 0.22, iron)
        k.box(a * 3.18, 29.89, 0, 0.41, 0.53, 0.42, ruby)
      }
      for (const z of [-2.4, 2.4]) {
        k.beam([-d * 4.8, 24, z], [-d * 7.61, 9, z], 0.41, azalea)
        k.beam([-d * 7.61, 9, z], [-d * 5.2, 1.19, z], 0.35, azalea)
        k.beam([-d * 8.15, -3, z], [-d * 8.17, 13.7, z], 0.163, 0x8597ae)
        k.box(-d * 8.17, 13.67, z, 0.64, 0.412, 0.81, lamp)
      }
      k.box(-d * 7.89, 3.1, 0, 1.11, 3.48, 5.36, jade)
      k.side(-d * 8.47, 3.28, 0, -d * 4.93, 2.99, art(11))
      k.front(-d * 7.98, 3.13, 2.71, 1.17, 2.98, art(11))
      k.beam([-d * 5.47, 21, 0], [-d * 8.29, 14.16, 0], 0.124, iron)
    })
    m.place(33, true)
    m.at(x, 26.4, 0, 0, () => m.spin(8, () => m.front(-d * 1.43, 0, 0, 2.89, 1.77, art(7, 0xffffff, 4))))
  }
}

export function coastline(k: Kit, m: Kit, low: boolean) {
  lock(k, m)
  pilings(k, low)
  for (const { entry } of forks) catchWires(k, entry, low)
  stays(k, 3022)
  stays(k, 3114)
  for (const [s, d, dist, h] of [
    [85, 1, 37, 17],
    [212, -1, 35, 15],
    [354, -1, 34, 13],
    [792, -1, 32, 14],
    [2222, 1, 37, 21],
    [3254, -1, 42, 19],
    [k.race.finish + 134, -1, 41, 17],
  ])
    crane(k, m, s, d, dist, h, low)
  for (const [s, d] of [
    [421, -1],
    [496, -1],
    [592, -1],
    [685, -1],
    [756, 1],
    [831, 1],
    [1378, 1],
    [1422, 1],
    [1517, -1],
    [1598, -1],
    [1638, 1],
    [1712, 1],
    [1889, 1],
    [2032, 1],
    [2097, 1],
    [2145, 1],
    [2741, 1],
    [2809, 1],
    [2934, -1],
    [3047, -1],
    [3165, 1],
    [3334, 1],
  ]) {
    const h = 18 + 13 * Math.sin(0.53 * s) ** 2
    rotor(k, m, s, (33 + 12 * Math.sin(s * 0.11) ** 2) * d, h, h * 0.73)
    if (!low && s % 2 === 0) rotor(k, m, s - 32, (68 + 15 * Math.cos(s * 0.11)) * d, h * 1.16, h * 0.75)
  }
  const blocks = [
    [-72, 1, 24, 19],
    [-21, -1, 39, 26],
    [63, -1, 32, 14],
    [124, 1, 24, 22, 6],
    [168, -1, 63, 38],
    [232, 1, 47, 19],
    [275, 1, 18, 8],
    [298, -1, 47, 23, 17],
    [376, 1, 34, 26],
    [406, -1, 31, 9],
    [468, 1, 56, 17],
    [560, -1, 51, 7],
    [724, 1, 69, 32],
    [770, -1, 74, 14],
    [841, 1, 21, 24, 5],
    [870, -1, 41, 13],
    [1239, 1, 25, 26],
    [1284, 1, 50, 43],
    [1363, -1, 23, 10, 16],
    [1385, -1, 48, 34],
    [1457, 1, 45, 19],
    [1469, -1, 51, 28],
    [1542, 1, 64, 15],
    [1617, 1, 29, 17],
    [1707, -1, 24, 33, 18],
    [1751, 1, 42, 17],
    [1758, -1, 51, 13],
    [1901, 1, 58, 27],
    [1961, 1, 47, 14],
    [2076, 1, 21, 22, 6],
    [2168, 1, 65, 21],
    [2291, 1, 33, 31, 17],
    [2324, -1, 27, 19],
    [2373, 1, 47, 14],
    [2694, -1, 17, 14],
    [2750, -1, 31, 28, 5],
    [2822, -1, 27, 22],
    [2868, 1, 42, 13],
    [2880, -1, 57, 38],
    [2920, 1, 19, 25, 16],
    [3034, 1, 56, 17],
    [3112, -1, 38, 12],
    [3181, -1, 46, 15],
    [3255, 1, 44, 12],
    [3296, 1, 57, 17],
    [3376, -1, 18, 13, 19],
    [k.race.finish + 32, -1, 58, 22],
    [k.race.finish + 95, 1, 48, 19],
  ]
  if (k.race.relay) {
    for (const s of [3519, 3723, 3937, 4080, 4356, 4464, 4589, 4748, 4881]) {
      const d = s % 2 ? 1 : -1
      if (s > k.race.finish - 188) break
      for (const q of sides) blocks.push([s - 33 * q, d * q, q < 0 ? 21 : 48, 19 + (s % 17), q < 0 ? 16 + (s % 4) : 0])
      if (s % 3) crane(k, m, s, d, 36, 19, low)
      else rotor(k, m, s, d * 48, 27, 18)
    }
  }
  for (const [s, d, dist, h, face] of blocks) wreck(k, s, d, dist, h, face, low)
  const stream = rng(762)
  for (let s = 7; s < k.race.finish + 222; s += low ? 64 : 36) {
    if ((s > 882 && s < 1202) || (s > 2390 && s < 2669)) continue
    const d = stream() > 0.5 ? 1 : -1,
      offset = 98 + stream() * 79
    wreck(k, s, d, offset, 5 + Math.pow(stream(), 2) * 38, 0, true)
  }
}
