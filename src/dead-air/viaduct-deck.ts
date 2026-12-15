import { rng } from './engine'
import { bend, clearWidth, jumping, railFace, roadFrame } from './viaduct-course'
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
  type Kit,
  type Tint,
  type Vec,
} from './viaduct-kit'

export const covered = (s: number) => (s >= 875 && s < 1210) || (s >= 2395 && s < 2675)
export const urban = (s: number) => (s > 336 && s < 872) || (s >= 1769 && s < 2180) || (s > 2908 && s < 3315)
const aqua = lit(0x71ffea),
  rose = lit(0xff5798)
const surf = 0x275373

function edging(k: Kit, low: boolean) {
  const step = 5
  const race = k.race
  let a = roadFrame(race, -450)
  for (let s = -450; s < race.finish + 445; s += step) {
    const j = Math.floor(s / step),
      b = roadFrame(race, s + step)
    const tunnel = covered(s),
      blue = s >= 2395 && s < 2675,
      launch = jumping(s)
    k.stage(s)
    for (const d of sides) {
      const x = d * (railFace + 0.009)
      const color = blue
        ? ice
        : launch
        ? lilac
        : race.breakwater
        ? tunnel
          ? amber
          : d > 0
          ? lagoon
          : gold
        : tunnel
        ? pink
        : d < 0
        ? ruby
        : pink
      // Only a shallow rim occupies the apex. All vertical posts stand
      // outside a separate visibility envelope, even inside both tubes.
      const crown = (u: number) => 0.336 - 0.226 * Math.max(0, Math.min(1, d * bend(race, u) * 2480 + 0.32))
      const h = crown(s),
        j2 = crown(s + step)
      k.rail(a, b, x, -0.094, x, h, ink, 1, -0.094, j2)
      k.rail(a, b, x, h, d * 7.156, h, iron, 1, j2, j2)
      k.rail(a, b, d * railFace, h * 0.33, d * railFace, h * 0.91, j % 6 === 0 ? snow : color, 1, j2 * 0.33, j2 * 0.91)
      k.rail(a, b, d * 7.156, h, d * 7.156, -1.23, night, 1, j2, -1.23)
      if (!low)
        k.rail(a, b, d * 6.782, h + 0.011, d * 6.921, h + 0.011, j % 2 ? steel : silver, 1, j2 + 0.011, j2 + 0.011)
      if (!tunnel || (race.breakwater && blue)) continue
      const water = tunnel && blue
      const module = water ? surf : iron
      const bright = water ? ice : race.breakwater ? gold : pink
      const bay = water ? art(10, 0xffffff, 9) : art(9)
      const surface = (x: number, y: number, u: number, v: number, p: Tint) => k.rail(a, b, d * x, y, d * u, v, p)
      surface(6.976, 0.061, 15.92, 0.061, night)
      surface(7.091, 0.073, 7.196, 0.073, bright)
      surface(7.944, 0.073, 8.118, 0.073, j % 3 === 0 ? lagoon : steel)
      surface(13.71, 0.26, 15.26, 0.26, module)
      surface(15.862, 0, 15.866, 3.8, ink)
      surface(15.836, 0.76, 15.836, 0.918, bright)
      surface(15.843, 1.103, 15.843, 5.386, bay)
      surface(15.831, 5.372, 12.328, 8.132, water ? bay : module)
      surface(12.305, 8.107, 11.741, 8.404, bright)
      surface(11.781, 8.446, 7.972, 9.936, bay)
      surface(8, 9.919, 0, 10.577, water ? art(10, 0x82c9ed, 9) : 0x170e2f)
      surface(5.96, 9.999, 5.619, 10.081, water ? ice : lilac)
      surface(2.711, 10.241, 2.553, 10.298, bright)
      if (j % 4 === 0) {
        surface(0.04, 10.338, 1.905, 10.205, water ? cold : rose)
      }
    }
    a = b
  }
}

function ribs(k: Kit, s: number) {
  const blue = s > 2000
  const primary = blue ? ice : k.race.breakwater ? amber : pink,
    secondary = blue ? cold : lilac
  const portal = [875, 1210, 2395, 2675].includes(s)
  k.place(s)
  for (const d of sides) {
    const point = (x: number, y: number): Vec => [d * x, y, 0]
    const path: Vec[] = [
      point(15.591, 0.22),
      point(15.58, 5.21),
      point(12.111, 7.871),
      point(7.845, 9.724),
      point(0, 10.336),
    ]
    for (let i = 1; i < path.length; i++) {
      k.beam(path[i - 1], path[i], portal ? 1.363 : 0.584, portal ? iron : 0x152139)
      const start = path[i - 1],
        end = path[i]
      k.beam(
        [start[0], start[1], 0.759],
        [end[0], end[1], 0.759],
        portal ? 0.327 : 0.127,
        i === 4 ? secondary : primary
      )
    }
    k.box(d * 16.217, 0.127, 0, 1.136, 5.649, 1.413, iron)
    k.front(d * 16.241, 1.24, 0.711, 0.746, 3.484, blue ? lit(0x46ffe2, 5) : lit(0xff2e7c, 5))
    k.box(d * 9.462, 8.112, 0.1, 1.554, 0.849, 0.973, ink)
    k.front(d * 9.46, 8.292, 0.643, 1.18, 0.181, snow)
    if (!portal) continue
    k.box(d * 16.422, -1.42, 0.09, 3.583, 9.91, 2.374, night)
    k.front(d * 16.422, 1.24, 1.288, 2.488, 6.136, art(14))
    k.box(d * 14.823, 1.037, 1.219, 0.139, 6.176, 0.181, primary)
    k.beam([0, 10.881, 0.05], point(14.98, 7.884), 2.06, iron)
    k.beam([0, 11.164, 1.236], [d * 14.981, 8.164, 1.236], 0.177, secondary)
    k.front(d * 8.554, 8.981, 1.387, 1.829, 0.614, art(11))
    for (let j = 0; j < 3; j++) k.box(d * (5.423 + j * 0.571), 9.759, 1.168, 0.181, 1.27, 0.342, primary)
    k.box(d * 16.462, -9.984, -0.52, 2.95, 21.14, 3.887, iron)
    k.front(d * 16.462, 7.376, 1.47, 2.461, 2.488, art(7, 0xffffff, 4))
    k.box(d * 16.462, 11.15, -0.28, 1.093, 0.372, 1.049, amber)
  }
  if (portal) {
    k.box(0, 9.584, 1.218, 9.76, 2.179, 0.726, ink)
    k.front(0, 9.888, 1.586, 6.392, 1.532, art(13, 0xffffff, 4))
    for (const d of sides) k.front(d * 4.183, 9.914, 1.637, 0.145, 1.478, primary)
  }
}

function shoal(k: Kit) {
  const rand = rng(652)
  for (let j = 0; j < 7; j++) {
    const s = 2411 + j * 37,
      side = j % 2 === 0 ? -1 : 1
    k.place(s)
    k.at(side * 14.4, 4.52, 0, 0, () => {
      k.spin(5, () => {
        for (let i = 0; i < 11; i++) {
          const x = rand() * 2.26 * side * -1,
            z = rand() * 8 - 4,
            y = (rand() - 0.5) * 2.37
          const length = 0.41 + rand() * 0.63
          const p = (u: number, v: number): Vec => [x, y + v * length, z + u * length]
          k.quad(p(-1, 0), p(0.18, -0.34), p(0.74, 0.04), p(0.31, 0.31), i % 3 ? ink : surf)
          k.quad(p(-0.89, 0), p(-1.39, -0.27), p(-1.27, 0.052), p(-1.4, 0.267), ink)
          k.side(x - 0.006 * side, y + 0.044, z + length * 0.313, 0.067 * side, 0.06, aqua)
        }
      })
    })
  }
}

// A long blade points to the apex even when the bend itself is hidden
// behind another driver. The arrow direction follows the steering physics.
function bendBoards(k: Kit, d: number) {
  const x = d * 7.906
  k.at(x, 0, 0, -0.153 * d, () => {
    k.box(0, -0.951, 0, 0.172, 3.029, 0.184, iron)
    k.box(0, 1.033, 0, 1.744, 1.798, 0.179, ink)
    k.front(0, 1.116, 0.107, -1.58 * d, 1.629, art(8, 0xffffff, 12))
    k.front(0, 2.837, 0.077, 1.664, 0.073, lit(0xffac49, 12))
  })
}

function streetLamp(k: Kit, s: number, d: number) {
  const x = d * (clearWidth(k.race, s, d) + 0.69)
  const h = 7.918 + 0.18 * Math.abs(x)
  k.box(x, -2.116, 0, 0.238, h + 1.714, 0.273, iron)
  k.box(x, -0.832, 0, 0.506, 3.655, 0.577, night)
  k.front(x, 1.046, 0.317, 0.166, 1.427, ice)
  k.front(x, 0.134, 0.317, 0.328, 0.557, art(11))
  k.side(x - d * 0.256, 0.526, 0.01, -d * 0.494, 1.313, iron)
  k.beam([x, h - 0.493, 0], [x - d * 1.117, h + 0.251, 0], 0.256, steel)
  k.box(x - d * 2.35, h + 0.049, 0, 2.894, 0.292, 0.734, night)
  k.box(x - d * 2.592, h - 0.041, 0.11, 2.324, 0.102, 0.473, snow)
  k.front(x - d * 1.531, h + 0.161, 0.382, 0.676, 0.104, ruby)
  k.front(x - 0.107 * d, 2.79, 0.156, 0.058, h - 3.26, steel)
}

function start(k: Kit) {
  k.place(4.5)
  for (const d of sides) {
    const x = d * 8.69
    k.box(x, -2.16, -0.02, 1.833, 9.479, 1.65, iron)
    k.box(x, 1.616, 0.951, 1.763, 4.46, 0.341, ink)
    k.front(x, 1.812, 1.169, 1.532, 1.6, art(12))
    k.front(x, 3.631, 1.141, 1.573, 2.263, art(7, 0xffffff, 4))
    k.front(x - 0.819 * d, 1.031, 1.146, 0.083, 5.714, pink)
    for (let i = 0; i < 3; i++)
      k.front(x + d * (i - 1) * 0.49, 6.652, 1.15, 0.374, 0.39, i === 0 ? ruby : i === 1 ? gold : ice)
    k.box(x, 7.255, -0.2, 0.96, 0.46, 0.997, ink)
    k.box(x, 7.66, -0.2, 0.641, 0.211, 0.736, ruby)
  }
}

function arch(k: Kit, s: number, finish = false) {
  k.place(s)
  const beam = finish ? snow : ice,
    clear = Math.max(clearWidth(k.race, s, 1), clearWidth(k.race, s, -1))
  const span = finish ? 8.295 : Math.max(9.133, clear + 0.271)
  for (const d of sides) {
    const x = span * d
    k.box(x, -2.416, 0, 1.229, 11.198, 1.847, iron)
    k.front(x, 1.781, 0.945, 0.81, 4.217, finish ? art(12) : art(11))
    k.box(x - d * 0.617, 0.116, 0.961, 0.171, 7.689, 0.153, beam)
    k.front(x + d * 0.63, 1.467, 0.968, 0.193, 6.914, finish ? pink : amber)
    k.beam([x, 4.868, 0.04], [x - d * 3.1, 7.433, 0.04], 0.438, ink)
    k.beam([x + 0.166 * d, 4.76, 0.324], [x - d * 3.064, 7.37, 0.324], 0.074, finish ? pink : ice)
    if (finish) {
      k.box(x, 8.501, 0, 1.349, 4.186, 1.317, ink)
      k.front(x, 8.971, 0.703, 1.208, 3.343, art(26, 0xffffff, 4))
      k.box(x, 12.508, 0, 0.483, 1.41, 0.647, amber)
      for (let j = 0; j < 4; j++)
        k.beam([x, 3.24 + j * 0.549, 0], [x + d * (2.589 + 0.641 * j), 5.734 + j * 1.076, 0], 0.19, j % 2 ? ice : pink)
    }
  }
  k.box(0, 6.811, 0.23, span * 2, 2.058, 1.329, night)
  k.front(0, 6.921, 0.948, span * 1.993, 0.131, beam)
  k.front(0, 8.642, 0.964, span * 2, 0.124, finish ? pink : lilac)
  for (const d of sides) {
    for (let i = 0; i < 3; i++) {
      const x = d * (3.25 + 1.546 * i)
      k.front(x, 7.128, 1.021, 1.543 * (finish ? 1 : -d), 1.42, finish ? art(12, 0xffffff, 4) : art(8, 0xffffff, 3))
    }
    for (let i = 0; i < 4; i++) k.front(d * (span - 0.56 - i * 0.268), 8.981, 0.968, 0.181, 0.613, amber)
  }
  k.box(0, 6.941, 0.719, 5.121, 3.306, 0.817, ink)
  k.front(0, 7.078, 1.168, 4.941, 3.012, finish ? art(7, 0xffffff, 4) : art(13, 0xffffff, 4))
}

function startFinish(k: Kit, m: Kit) {
  const end = k.race.finish
  start(k)
  if (!k.race.breakwater) for (const s of [288, 704, 1922, 2257]) arch(k, s)
  arch(k, end, true)
  for (const d of sides) {
    for (let j = 0; j < 13; j++) {
      const s = end - 122 + j * 9.18
      k.place(s)
      const x = (clearWidth(k.race, s, d) + 0.54) * d
      k.box(x, -1.13, 0, 0.13, 8.18, 0.162, iron)
      k.front(x, 0.81, 0.106, 0.08, 4.41, j % 2 ? ice : pink)
      m.place(s)
      m.at(x, 4.923, 0, 0.27 * d, () =>
        m.spin(8, () => {
          m.front(1.284 * d, 0, 0.038, 2.542, 1.897, j % 2 ? art(12) : art(7, 0xffffff, 4))
        })
      )
    }
  }
}

export function deck(k: Kit, moving: Kit, low: boolean) {
  edging(k, low)
  for (let s = 875; s < 1210; s += 15) ribs(k, s)
  if (k.race.breakwater) for (const s of [2395, 2428, 2472, 2512, 2557, 2610, 2649]) ribs(k, s)
  else for (let s = 2395; s < 2675; s += 14) ribs(k, s)
  ribs(k, 1210)
  ribs(k, 2675)
  shoal(moving)
  startFinish(k, moving)
  for (let s = 11, j = 0; s < k.race.finish + 280; s += 12, j++) {
    const curve = bend(k.race, s)
    k.place(s)
    if (s > k.race.finish - 6 && s < k.race.finish + 119) continue
    for (const d of sides) {
      if (Math.abs(curve) > 0.000398 && curve * d < 0 && !jumping(s) && Math.abs(s - k.race.finish) > 17) {
        bendBoards(k, d)
      } else if (j % 2 === 0 && !jumping(s) && curve * d < 0.000064) {
        const x = d * 6.974
        k.box(x, 0.179, 0, 0.316, 0.257, 0.261, ink)
        k.front(x, 0.334, 0.156, 0.247, 0.086, covered(s) ? lilac : snow)
      }
      if (
        !k.race.breakwater &&
        !covered(s) &&
        !jumping(s) &&
        s > 137 &&
        Math.abs(s - k.race.finish) > 123 &&
        j % (urban(s) ? 3 : 5) === 1
      ) {
        streetLamp(k, s, d)
      }
    }
  }
}
