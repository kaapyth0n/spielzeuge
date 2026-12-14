import { art, amber, gold, ice, ink, iron, lit, night, ruby, sides, snow, tau, type Kit, type Vec } from './viaduct-kit'
import { clearWidth, half, rise, roadFrame } from './viaduct-course'
const concrete = 0x5d5571,
  blue = 0x273b57,
  salt = 0x97abc1,
  oxide = 0x8c3541,
  red = 0xe24532
const lamp = lit(0xffbc53)
const slip = lit(0x136b97, 10)

// Hub, intake grille, outboard rim, bolts, and nine asymmetrical impeller
// blades. All the blades of each machine rotate on one world-space shaft.
function intake(k: Kit, m: Kit, s: number, x: number, h: number, r: number, low: boolean) {
  k.stage(s)
  m.stage(s)
  const n = low ? 20 : 36
  const p = (a: number, radius: number, z: number): Vec => [
    x + Math.cos((a * tau) / n) * r * radius,
    h + Math.sin((a * tau) / n) * r * radius,
    -s + z,
  ]
  for (let i = 0; i < n; i++) {
    const ring = (a: number, b: number, z1: number, z2: number, c: number | ReturnType<typeof lit>) =>
      k.quad(p(i, a, z1), p(i + 1, a, z1), p(i + 1, b, z2), p(i, b, z2), c, 0.87 + 0.13 * Math.cos((i * tau) / n))
    ring(0.99, 1.136, -0.37, -0.92, i % 2 ? concrete : iron)
    ring(1.13, 1.165, -0.81, -0.43, i % 3 ? lamp : red)
    ring(1.016, 1.06, 0.54, 0.49, oxide)
    ring(1, 1.012, 0.21, -3.6, blue)
    ring(0.963, 1.01, 1.16, 0.22, concrete)
    ring(0.92, 0.958, 0.813, 1.16, i % 6 ? ice : snow)
    ring(0.914, 0.92, -3.85, 0.813, ink)
    ring(0.344, 0.376, 0.23, 0.613, red)
    ring(0.317, 0.347, 1.79, 0.23, salt)
    ring(0.294, 0.322, 1.79, 1.79, lamp)
    ring(0, 0.294, 2, 1.79, night)
    ring(0.067, 0.186, 2.1, 2.07, i % 2 ? oxide : concrete)
    if (i % 4 === 0) {
      k.beam(p(i, 0.34, 1.29), p(i, 1.026, 1.26), r * 0.039, ink)
      k.beam(p(i, 0.41, 1.49), p(i, 1.031, 1.47), r * 0.016, red)
    }
    if (!low) k.beam(p(i, 1.059, 1.1), p(i, 1.108, 1.1), r * 0.014, salt)
  }
  m.at(x, h, -s, 0, () =>
    m.spin(1, () => {
      for (let i = 0; i < 9; i++) {
        m.at(
          0,
          0,
          0,
          0,
          () => {
            const f = (u: number, v: number, z: number): Vec => [u * r, v * r, z]
            m.quad(
              f(0.21, 0.04, -1.34),
              f(0.46, -0.156, -2.16),
              f(0.921, 0.04, -1.34),
              f(0.823, 0.36, -0.709),
              0x88afba
            )
            m.quad(f(0.46, -0.163, -2.03), f(0.67, -0.166, -2.4), f(0.921, 0.04, -1.3), f(0.819, 0.066, -1), blue)
            m.quad(f(0.21, 0.053, -1.19), f(0.826, 0.372, -0.69), f(0.826, 0.317, -0.61), f(0.212, 0.01, -1.02), lamp)
            m.quad(f(0.811, 0.304, -0.53), f(0.889, 0.063, -0.98), f(0.92, 0.061, -0.93), f(0.84, 0.338, -0.56), ice)
          },
          0,
          (tau * i) / 9
        )
      }
    })
  )
}

// A full-width maintenance bridge, above both head-clearance and all
// landing sight lines. The squared piers physically house the turbine.
function dam(k: Kit, m: Kit, s: number, d: number, low: boolean) {
  const b = k.race.course(s) * half
  const y = rise(s)
  const centre = b + d * 35
  k.stage(s)
  k.box(centre, -11, -s - 8, 43.74, 46.6, 14.4, blue)
  k.box(centre, 20.37, -s - 6, 43.88, 16.3, 11.44, iron)
  k.box(centre, 32.77, -s - 6, 44.22, 1.66, 11.67, oxide)
  k.front(centre, 34.4, -s + 0.12, 43.4, 0.29, lamp)
  k.front(centre, 3.8, -s - 0.115, 39.97, 27.75, ink)
  k.front(centre, 36.03, -s - 0.15, 45.21, 0.43, ice)
  k.box(centre + d * 6, 36.49, -s - 6.2, 32, 5.49, 11.3, blue)
  k.front(centre + d * 6, 37.68, -s - 0.45, 32, 3.79, art(4))
  const offset = Math.max(15, clearWidth(k.race, s, -d) + 3)
  k.box(b - d * (offset + 5.1), -13, -s - 4, 9.3, 40.5, 8, blue)
  k.front(b - d * (offset + 5.1), 8.43, -s + 0.04, 7.77, 14.37, art(3, 0xffffff, 4))
  k.box(b - d * (offset + 5.1), 27.47, -s - 4, 10.7, 0.81, 9.3, oxide)
  k.box(b - d * (offset + 5.1), 28.32, -s - 4.1, 0.38, 12.67, 0.46, iron)
  k.box(b - d * (offset + 5.1), 40.94, -s - 4.1, 0.59, 0.78, 0.62, ruby)
  const deckY = y + 13.8
  k.box(b, deckY, -s - 2.27, 43.88, 1.72, 5.68, ink)
  k.front(b, deckY + 0.04, -s + 0.63, 43.8, 0.141, snow)
  k.front(b, deckY + 0.37, -s + 0.65, 43.74, 0.81, art(11))
  for (let i = -6; i <= 6; i++) {
    k.beam([b + i * 3.13, deckY + 1.57, -s + 0.391], [b + (i + 1) * 3.13, deckY + 4.94, -s + 0.391], 0.36, oxide)
    k.box(b + i * 3.13, deckY + 1.64, -s + 0.34, 0.29, 3.32, 0.37, concrete)
  }
  k.box(b, deckY + 4.94, -s + 0.46, 46, 0.46, 0.54, oxide)
  k.front(b, deckY + 5.03, -s + 0.786, 43.86, 0.227, ice)
  for (const q of sides) {
    k.box(centre + q * 19.89, -11, -s - 2.49, 2.18, 54, 10.53, concrete)
    k.box(centre + q * 19.89, -9, -s + 3.1, 1.1, 50, 0.61, night)
    k.front(centre + q * 19.89, -6, -s + 3.47, 0.238, 42, ice)
    k.front(centre + q * 19.89, 37.1, -s + 3.48, 1.21, 3.85, art(11))
    k.box(centre + q * 19.89, 43, -s + 3.1, 0.8, 0.73, 0.77, amber)
    k.box(centre + q * 16.64, 41.78, -s - 4, 1.1, 7.59, 0.66, iron)
    k.box(centre + q * 16.64, 49.35, -s - 4, 0.86, 0.54, 0.83, ruby)
  }
  intake(k, m, s - 3.98, centre, 16.81, 14.61, low)
  for (const q of sides)
    k.beam([centre + q * 16.4, 41.33, -s - 2.19], [centre + q * 23.37, 32.75, -s - 0.81], 0.41, red)
  k.stage(s)
  k.at(centre, 0, -s, 0, () => {
    k.box(0, -10, 5.01, 35.6, 12.43, 11.52, blue)
    k.box(0, 1.71, 5.1, 36.6, 1.241, 11.6, concrete)
    for (let i = -2; i <= 2; i++) {
      const u = i * 6.86
      k.front(u, -1.51, 11.28, 6.1, 4.59, night)
      k.quad([u - 3.38, -9.41, 14.7], [u + 3.38, -9.41, 14.7], [u + 2.6, 0.81, 11.34], [u - 2.6, 0.81, 11.34], slip)
      k.front(u, 0.81, 11.37, 4.96, 0.28, ice)
    }
  })
}

// The inner edge follows the actual curve with a surveyed 19-metre clear
// corridor. Parallel gate leaves and spill sheets continue across the bends.
function weir(k: Kit, from: number, to: number, d: number) {
  for (let s = from; s < to; s += 22) {
    const u = k.race.course(s) * half
    const v = k.race.course(s + 22) * half
    k.stage(s)
    const point = (x: number, y: number, t: number): Vec => [u + (v - u) * t + x * d, y, -s - 22 * t]
    const strip = (
      a: number,
      b: number,
      y: number,
      h: number,
      t: number,
      z: number,
      p: number | ReturnType<typeof lit>
    ) => k.quad(point(a, y, t), point(a, y, z), point(b, h, z), point(b, h, t), p)
    const top = 25.3 + Math.sin(s * 0.01) * 1.32
    strip(33, 33, -11, 32.51, 0, 1, blue)
    strip(32.8, 32.8, 23.5, 32.34, 0, 1, art(4))
    strip(32, 32, 33.15, 33.51, 0, 1, ice)
    strip(32, 32, 30.73, 31.9, 0, 1, red)
    strip(29.6, 29.6, top - 12.31, top, 0.06, 0.94, ink)
    strip(27.5, 29.5, top - 5.67, top - 2.68, 0.041, 0.959, slip)
    strip(20.1, 27.5, -8.77, top - 5.67, 0.031, 0.969, slip)
    strip(29.39, 29.39, top - 2.18, top - 1.54, 0.06, 0.94, ice)
    for (const a of [0.07, 0.24, 0.41, 0.58, 0.75, 0.93]) {
      k.beam(point(27.39, top - 5.67, a), point(19.72, -8.51, a - 0.02), 0.49, lit(0x47aab8, 10), 1.134)
    }
    const x = u + 30 * d
    k.box(x, -11, -s, 7.88, 47, 3.37, concrete)
    k.box(x, -9, -s, 9.89, 43.46, 2.62, blue)
    k.box(x, 30.12, -s, 12.69, 1.49, 4.04, oxide)
    k.front(x, 8.76, -s + 1.75, 6.69, 6.72, art(3, 0xffffff, 4))
    k.front(x, 29.55, -s + 2.12, 12.63, 0.365, lamp)
    k.box(x, 36.72, -s, 1.24, 2.39, 1.33, night)
    k.box(x, 39.1, -s, 0.74, 0.72, 0.88, ruby)
    k.beam(point(25, -4, 0.0), point(25, 27.67, 0.0), 0.34, gold)
    k.beam(point(25, 28.37, 0.0), point(25, 12.45, 0.21), 0.47, iron)
  }
}

function station(k: Kit, s: number, d: number, low: boolean) {
  k.place(s)
  const offset = d * 13.4
  k.at(offset, 0, 0, -d * 1.29, () => {
    // Hinged drainage lock with a short bank of wet, yellow pressure needles.
    k.box(0, -0.8, -0.52, 10.78, 8.71, 0.89, ink)
    k.front(0, 0.12, 0.02, 10.44, 6.7, art(9))
    if (Math.floor((s - 896) / 26) % 4 === 0) k.front(d * 1.62, 1.27, 0.064, 3.26, 4.64, art(3, 0xffffff, 4))
    else {
      k.box(0, 1.209, 0.181, 8.48, 4.75, 0.302, iron)
      k.front(0, 1.31, 0.353, 8.36, 4.48, art(4))
      k.front(0, 5.97, 0.341, 8.56, 0.161, ice)
      for (let i = -1; i <= 1; i++) k.box(i * 2.15, 1.23, 0.57, 0.17, 4.56, 0.16, oxide)
    }
    k.front(0, 6.81, 0.074, 10.52, 0.244, gold)
    for (let i = -4; i <= 4; i++) {
      const x = i * 1.104
      k.box(x, 0.13, 0.166, 0.39, 1.14, 0.36, blue)
      if (!low) k.front(x, 0.34, 0.352, 0.146, 0.72, i % 2 ? amber : ice)
      k.beam([x, 6.87, 0.39], [x, 7.95, -0.47], 0.146, salt)
    }
    for (const side of sides) {
      k.box(5.43 * side, -0.51, 0, 0.62, 8.711, 0.67, red)
      k.front(5.43 * side, 2.01, 0.36, 0.404, 3.12, art(11))
      k.box(5.43 * side, 6.57, 0.14, 1.6, 0.47, 0.69, iron)
      k.front(5.43 * side, 6.68, 0.498, 1.11, 0.26, snow)
    }
  })
}

function pipeline(k: Kit) {
  // Insulated conduits over both shoulders. Service joints change colour
  // as the daylight fails along the descent into the pumping station.
  for (let s = 875; s < 1210; s += 5) {
    const from = roadFrame(k.race, s),
      to = roadFrame(k.race, s + 5)
    k.stage(s)
    for (const d of sides) {
      const conduit = (x: number, y: number, u: number, v: number, t: number | ReturnType<typeof lit>) =>
        k.rail(from, to, d * x, y, d * u, v, t)
      conduit(9.71, 1.04, 10.38, 0.29, concrete)
      conduit(9.34, 0.26, 9.33, 0.68, s % 15 ? blue : oxide)
      conduit(9.32, 0.68, 9.78, 0.74, s % 15 ? lamp : snow)
      conduit(9.4, 0.74, 9.7, 1.09, s % 15 ? red : oxide)
      conduit(3.41, 9.87, 3.61, 9.4, s % 20 ? concrete : oxide)
      conduit(3.61, 9.4, 4.27, 9.38, s % 20 ? ink : oxide)
      conduit(4.27, 9.38, 4.51, 9.81, s % 20 ? blue : oxide)
      conduit(4.02, 9.34, 4.15, 9.35, s % 20 ? lamp : ink)
    }
  }
}

export function barrage(k: Kit, m: Kit, low: boolean) {
  pipeline(k)
  for (let s = 896; s < 1201; s += 26) for (const d of sides) station(k, s, d, low)
  dam(k, m, 1289, -1, low)
  dam(k, m, 1832, 1, low)
  weir(k, 1875, 2095, -1)
  weir(k, 2143, 2275, -1)
  dam(k, m, 2118, -1, low)
  if (k.race.relay) {
    dam(k, m, 4257, -1, low)
    weir(k, 4112, 4210, 1)
  }
}
