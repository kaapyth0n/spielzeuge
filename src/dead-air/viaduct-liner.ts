import { rng } from './engine'
import { art, ice, ink, iron, lit, amber, ruby, sides, snow, type Kit, type Vec } from './viaduct-kit'

// She went aground with a starboard list. Each set of frames has a local
// submission station so that a camera can pass the entire 206-metre hull
// in either direction without dropping its stern from the depth buffer.
export function liner(k: Kit, m: Kit, low: boolean) {
  const rand = rng(613)
  const heading = -0.296,
    pitch = -0.048,
    roll = -0.094
  const berth = (target: Kit, u: number, draw: () => void) => {
    target.stage(515 + u * Math.cos(heading))
    target.at(11.9, 0, -515, heading, draw, pitch, roll)
  }
  const orange = 0xf07432,
    coral = 0xad302e,
    salt = 0xd6ac91,
    teal = 0x245779,
    blue = 0x172b51,
    rust = 0x683640
  const amberWindow = lit(0xffaf54),
    dent = 0x4e2c43
  const frame = (u: number, w: number, y: number, d: number): Vec => [d * w, y, -u]
  const widths = [
    [0, 0.17],
    [11, 5.6],
    [23, 9.3],
    [35, 11.91],
    [48, 12.4],
    [67, 12.4],
    [93, 12.4],
    [113, 12.4],
    [132, 12.4],
    [155, 12.4],
    [181, 12.4],
    [194, 10.6],
    [206, 6.21],
  ]
  for (let i = 1; i < widths.length; i++) {
    const [a, wa] = widths[i - 1],
      [b, wb] = widths[i]
    berth(k, (a + b) * 0.5, () => {
      for (const d of sides) {
        const lower = i === 1 ? 10 : 1.75
        const l = (y: number, skew = 0) => frame(a + (i === 1 ? skew : 0), wa * (1 - skew * 0.01), y, d)
        const r = (y: number, skew = 0) => frame(b, wb * (1 - skew * 0.01), y, d)
        k.quad(l(-17, lower), r(-17, 1.75), r(-2), l(-2, 3.8), i % 3 ? rust : coral)
        k.quad(l(-2, 3.8), r(-2), r(7.61), l(7.61), i % 3 ? blue : 0x1d3853)
        k.quad(l(7.61), r(7.61), r(8.16), l(8.16), ice, 0.77)
        k.quad(l(8.16), r(8.16), r(10.21), l(10.21), 0x973b48)
        k.quad(l(10.21), r(10.21), r(10.46), l(10.46), salt)
        for (const dy of [10.55, 11.36]) {
          k.beam(l(dy), r(dy), 0.115, dy > 11 ? iron : salt)
        }
        for (let u = a + 1.12; u < b; u += low ? 3.4 : 2.16) {
          const x = wa + ((wb - wa) * (u - a)) / (b - a)
          k.beam([d * x, 10.38, -u], [d * x, 11.4, -u], 0.092, iron)
          const lamp = rand() > 0.24 ? amberWindow : ink
          if (i > 2) {
            k.side(d * (x + 0.094), 5.17, -u, 0.89 * d, 1.13, ink)
            k.side(d * (x + 0.109), 5.26, -u, 0.64 * d, 0.89, lamp)
            if (!low && rand() > 0.46) {
              const end = 0.618 + rand() * 5.178
              k.beam(
                [d * (x + 0.057), 3.81, -u],
                [d * (x + 0.067), 3.81 - end, -u - 0.137],
                0.42 + rand() * 0.41,
                dent,
                0.117
              )
            }
          }
        }
      }
      k.quad([-wa, 10.22, -a], [wa, 10.22, -a], [wb, 10.22, -b], [-wb, 10.22, -b], rust)
    })
  }
  berth(k, 206, () => {
    k.front(0, -5, -205.966, 12.36, 15, blue)
    k.front(0, 8.04, -205.96, 12.42, 1.94, rust)
  })
  berth(k, 26, () => {
    // Portside distress stripe and the brass anchor under the prow.
    k.beam([-0.167, 10.47, 0.11], [0.03, -5, -4.88], 0.31, salt)
    for (const d of sides) {
      for (let j = 0; j < 5; j++)
        k.beam(
          [d * (2.5 + j * 0.51), 8.52, -(4.3 + j * 1.03)],
          [d * (2.5 + j * 0.51) - 0.376, 9.9, -(4.3 + j * 1.03) + 0.69],
          0.265,
          amberWindow
        )
      k.box(d * 5.55, 5.38, -10.9, 0.76, 1.57, 1.79, ink)
      for (let i = 0; i < 6; i++)
        k.beam([d * 5.7, 6.54 - i * 1.16, -10.41], [d * 5.77, 5.4 - i * 1.16, -10.38], 0.37, i % 2 ? iron : teal)
      k.beam([d * 5.8, -1.34, -10.34], [d * 5.8, 0.24, -8.32], 0.47, iron)
      k.beam([d * 5.8, -1.34, -10.34], [d * 5.8, 0.26, -12.49], 0.47, iron)
    }
    k.box(0, 10.31, -6, 0.43, 10.54, 0.46, iron)
    k.box(0, 20.78, -6, 0.66, 0.42, 0.71, ruby)
    k.box(0, 10.21, -24, 8.85, 1.34, 6, teal)
    k.beam([0, 20.69, -6], [0, 11.26, -1.02], 0.068, ink)
    k.beam([0, 20.69, -6], [0, 31.89, -54], 0.112, ink)
    for (const d of sides) {
      k.box(8.87 * d, 10.41, -32, 0.63, 2.4, 0.75, ink)
      k.box(8.87 * d, 12.71, -32, 0.95, 0.23, 1.12, amber)
    }
  })
  // Promenade, window bands and flared boat deck.
  for (let j = 0; j < 10; j++) {
    const u = 48 + j * 14.37
    berth(k, u, () => {
      const h = j > 7 ? 7.2 : 11.4
      k.box(0, 10.22, -u, 19.5, h, 14.4, salt)
      for (const d of sides) {
        k.side(9.78 * d, 10.41, -u, 14.31 * d, h - 0.39, art(4))
        if (j === 0) k.front(d * 4.86, 10.41, -u + 7.24, 9.65, h - 0.39, art(4))
        for (const level of [10.81, 10.63 + h]) {
          k.box(d * 10.56, level, -u, 2.17, 0.29, 14.39, teal)
          k.side(d * 11.721, level + 0.12, -u, d * 14.37, 0.104, j % 4 ? amberWindow : ice)
        }
        if (j % 3 === 2 && j > 3) continue
        for (const off of [-3.34, 3.34]) {
          k.beam([d * 11.6, 11.07 + h, -u + off], [d * 13.171, 14 + h, -u + off], 0.343, salt)
          k.beam([d * 13.171, 14 + h, -u + off], [d * 13.182, 11.487 + h, -u + off], 0.064, iron)
        }
        const ends = (v: number, y: number, x: number): Vec => [d * x, 10.661 + h + y, -u + v]
        k.quad(ends(-3.74, 0, 13.16), ends(3.21, 0, 13.16), ends(5.03, 1.3, 13.72), ends(-4.83, 1.3, 13.72), orange)
        k.quad(ends(-4.83, 1.3, 13.72), ends(5.03, 1.3, 13.72), ends(3.13, 2.08, 13.18), ends(-3.02, 2.08, 13.18), salt)
        k.box(12.59 * d, 11.017 + h, -u, 1.1, 1.19, 7.68, coral)
      }
    })
  }
  berth(k, 62, () => {
    k.box(0, 21.6, -53, 18.3, 4.35, 20, salt)
    k.box(0, 23.44, -44.12, 25.39, 3.21, 7.17, blue)
    k.front(0, 23.31, -40.47, 25.26, 0.174, ruby)
    k.front(0, 26.24, -40.47, 25.56, 0.277, amberWindow)
    for (let i = -6; i <= 6; i++) {
      k.front(i * 1.89, 23.97, -40.498, 1.67, 1.76, rand() > 0.29 ? amberWindow : teal)
      k.front(i * 1.89, 25.39, -40.431, 1.67, 0.279, snow)
    }
    k.box(0, 26.74, -47, 12.77, 1.29, 11.42, teal)
    for (const d of sides) {
      k.box(6.56 * d, 27.23, -48, 0.235, 5.79, 0.283, iron)
      k.box(6.56 * d, 32.96, -48, 0.47, 0.61, 0.47, ice)
      k.side(d * 9.312, 21.78, -52, d * 9.637, 4.18, art(3, 0xffffff, 4))
      k.beam([d * 4.16, 26.95, -54], [0, 38.94, -54], 0.227, iron)
    }
    k.box(0, 26.91, -54, 0.312, 16.14, 0.318, ink)
    k.box(0, 33.733, -54, 9.57, 0.352, 0.34, steelColor)
    k.box(0, 42.23, -54, 0.65, 1.089, 0.68, ruby)
    k.beam([0, 42, -54], [0, 30, -106], 0.116, ink)
  })
  for (const [u, h] of [
    [85, 14.17],
    [117, 13.7],
    [145, 12.38],
  ]) {
    berth(k, u, () => {
      k.at(
        0,
        21.64,
        -u,
        0,
        () => {
          k.box(0, 0, 0, 8.89, h, 10.88, coral)
          k.box(0, h - 2.67, 0, 9.28, 2.91, 11.19, ink)
          k.box(0, h - 3.63, 0, 9.09, 0.98, 11.17, amberWindow)
          k.front(0, 1.41, 5.47, 7.55, 7.34, art(3, 0xffffff, 4))
          k.side(-4.521, 0.91, 0, -7.71, 7.99, art(3, 0xffffff, 4))
          k.box(0, h + 0.25, 0, 6.14, 0.28, 8.92, iron)
        },
        -0.16
      )
    })
  }
  berth(m, 27, () => m.at(0, 18.7, -6, Math.PI, () => m.spin(8, () => m.front(1.61, 0.14, 0, 3.17, 1.67, art(12)))))
}
const steelColor = 0x944656
