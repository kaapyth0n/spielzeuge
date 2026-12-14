import { rng } from './engine'
import { amber, art, cold, gold, ice, ink, iron, lit, ruby, sides, snow, tau, type Kit, type Vec } from './viaduct-kit'
import { roadFrame } from './viaduct-course'

const zinc = 0x51637a,
  deep = 0x173450,
  slate = 0x264668,
  tan = 0xb15b3b
// Steel compression bands around the two locks. Outer vertices match the
// bathymetry of the hull and the inner ones follow the acrylic traffic tube.
function bulkhead(k: Kit, s: number) {
  k.place(s)
  for (const d of sides) {
    const cuts = [
      [15.67, -12, 24, -12],
      [15.67, 0.02, 24, 0],
      [15.73, 5.21, 31, 12],
      [12.51, 7.99, 22, 24],
      [7.81, 10.22, 12, 26.27],
      [0, 10.87, 0, 29],
    ]
    for (let i = 1; i < cuts.length; i++) {
      const point = (u: number, t: number, z: number): Vec => {
        const interp = (j: number) => cuts[i - 1][j] * (1 - u) + cuts[i][j] * u
        return [d * (interp(0) + t * (interp(2) - interp(0))), interp(1) + t * (interp(3) - interp(1)), z]
      }
      const band = (a: number, b: number, z: number, p: number | ReturnType<typeof lit>, z2 = z) => {
        k.quad(point(0, a, z), point(1, a, z), point(1, b, z2), point(0, b, z2), p)
      }
      band(0, 1, 0, slate)
      band(0.024, 0.141, 1.56, iron)
      band(0.02, 0.06, 1.7, ice)
      band(0.024, 0.024, 1.6, zinc, -1.23)
      band(0.138, 0.188, 1.56, ink, 0.19)
      band(0.201, 0.911, 0.09, art(i === 1 ? 2 : 9))
      band(0.894, 1.009, 0.12, zinc)
      band(0.919, 0.943, 0.27, cold)
      band(0.991, 1.009, 0.56, iron)
      for (let j = 0; j < 5; j++) {
        const u = j / 5
        k.beam(point(u, 0.153, 0.69), point(u, 0.961, 1.29), 0.554, deep, 0.827)
        k.beam(point(u, 0.203, 1.12), point(u, 0.822, 1.8), 0.112, tan, 0.17)
        k.beam(point(u + 0.03, 0.114, 1.66), point(u + 0.17, 0.114, 1.66), 0.164, i % 2 ? snow : amber)
        k.beam(point(u + 0.06, 0.872, 1.41), point(u + 0.17, 0.872, 1.41), 0.136, ice)
      }
    }
    const a = 20.73 * d
    k.box(a, -11, 0, 6.12, 26, 6.71, deep)
    k.front(a, -5, 3.38, 4.76, 15.46, art(14))
    k.front(a, 10.9, 3.4, 5.16, 4.27, art(1, 0xffffff, 4))
    k.box(a, 15.23, 0, 6.76, 0.78, 6.89, tan)
    k.front(a, 15.71, 3.46, 6.72, 0.218, gold)
    k.box(a, 15.99, 0, 0.39, 9.117, 0.341, ink)
    k.box(a, 25.15, 0, 0.53, 0.73, 0.6, ruby)
  }
}

// Beds of anemones, fish and bell jellies use the same deformation atlas
// as harbour traffic. Their vertex motion costs no new render passes.
function benthos(k: Kit, m: Kit, low: boolean) {
  const r = rng(203)
  for (let i = 0; i < 36; i++) {
    const s = 2403 + i * 7.26
    k.place(s)
    for (const d of sides) {
      const x = d * (11 + r() * 3)
      k.box(x, -0.29, 0, 4, 0.83, 3.16, deep)
      k.side(x - 2.02 * d, 0.39, 0, d * 2.9, 0.062, i % 2 ? gold : ice)
      for (let j = 0; j < (low ? 3 : 7); j++) {
        let at: Vec = [x + d * r(), 0.36, r() * 2]
        const hue = j % 3 ? 0x114362 : 0x26636a
        for (let l = 0; l < 3; l++) {
          const next: Vec = [at[0] + d * (r() - 0.47), at[1] + 0.28 + 0.61 * r(), at[2] + 0.32]
          k.beam(at, next, 0.191 - 0.056 * l, hue, 0.17 - l * 0.06)
          k.beam(
            next,
            [next[0] + 0.17 * d, next[1] + 0.24, next[2] + 0.27],
            0.116,
            l < 2 ? hue : j % 3 ? 0x35a0a9 : ice,
            0.02
          )
          at = next
        }
      }
      if (i % 4 !== 1) continue
      m.place(s)
      m.at(d * 16, 3 + r() * 3, -1, 0, () =>
        m.spin(17, () => {
          const n = low ? 8 : 12
          const part = (j: number, z: number, h: number): Vec => [
            Math.cos((tau * j) / n) * z,
            h,
            Math.sin((tau * j) / n) * z,
          ]
          const color = i % 3 ? lit(0x61cde1) : lit(0xba7cd4)
          for (let j = 0; j < n; j++) {
            m.quad(
              part(j, 0.11, 0.71),
              part(j + 1, 0.11, 0.71),
              part(j + 1, 0.74, 0.38),
              part(j, 0.74, 0.38),
              color,
              0.84
            )
            m.quad(
              part(j, 0.74, 0.38),
              part(j + 1, 0.74, 0.38),
              part(j + 1, 0.93, -0.1),
              part(j, 0.93, -0.1),
              color,
              0.44
            )
            m.beam(part(j, 0.937, -0.083), part(j + 1, 0.937, -0.083), 0.048, color)
            const b = part(j, 0.32, -1.09)
            m.beam(part(j, 0.66, -0.096), b, 0.053, color, 0.037)
            m.beam(b, part(j, 0.64, -1.27 - r() * 0.79), 0.037, color, 0.017)
          }
        })
      )
    }
  }
}

export function aquarium(k: Kit, m: Kit, low: boolean) {
  for (let s = 2395; s < 2675; s += 5) {
    const a = roadFrame(k.race, s),
      b = roadFrame(k.race, s + 5)
    k.stage(s)
    for (const d of sides) {
      const glass = lit(0x01518b, 11)
      k.rail(a, b, d * 6.86, 0.003, d * 30, 0.023, 0x0d2937)
      k.rail(a, b, d * 7.31, 0.051, d * 7.45, 0.051, ice)
      k.rail(a, b, d * 24, 0, d * 31, 12, glass)
      k.rail(a, b, d * 31, 12, d * 22, 24, glass)
      k.rail(a, b, d * 22, 24, 0, 29, glass)
      k.rail(a, b, d * 9.36, 0.016, d * 9.36, 0.94, deep)
      k.rail(a, b, d * 9.37, 0.94, d * 9.64, 1.04, zinc)
      k.rail(a, b, d * 9.32, 0.68, d * 9.32, 0.776, s % 25 ? cold : gold)
      k.rail(a, b, d * 9.31, 0.17, d * 9.31, 0.22, s % 10 ? ice : zinc)
      if (s % 20 === 0) {
        k.rail(a, b, d * 13.4, 0.74, d * 13.57, 0.74, ink)
        k.rail(a, b, d * 13.61, 0.71, d * 13.64, 0.81, ice)
      }
    }
  }
  for (const s of [2395, 2675]) bulkhead(k, s)
  benthos(k, m, low)
}
