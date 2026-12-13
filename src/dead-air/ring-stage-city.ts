import type * as T from 'three'
import { rng } from './engine'
import { elevation, type Air } from './ring-stage-air'
import {
  art,
  BandMesh,
  ink,
  iron,
  night,
  pink,
  cyan,
  lit,
  gold,
  sides,
  ice,
  steel,
  type Point,
} from './ring-stage-kit'

function ridge(k: BandMesh, duel: boolean) {
  const rand = rng(399)
  const step = duel ? 0.372 : 0.63
  for (let n = 0; n < 3; n++) {
    const z = -23 + n * 1.67
    const base = elevation(duel, 278, z)
    const range = (x: number) => {
      const h = duel ? 118 : 107
      return elevation(duel, h + n * 16 + 15 * rand() + 17 * Math.sin(x * 2.7), z)
    }
    let top = range(-7)
    for (let x = -7; x < 15; x += step) {
      const right = range(x + step)
      const palette = duel ? [0x633060, 0x4c2859, 0x372051] : [0xbc5163, 0x77315f, 0x452454]
      k.quad([x, base, z], [x + step, base, z], [x + step, right, z], [x, top, z], palette[n])
      if (top > right)
        k.quad(
          [x, top, z + 0.01],
          [x + step, right, z + 0.01],
          [x + step * 0.28, base, z + 0.01],
          [x, top, z + 0.01],
          palette[n],
          0.848
        )
      top = right
    }
  }
}

function city(k: BandMesh, duel: boolean, far: boolean) {
  const rand = rng(far ? 4023 : 4727)
  const z = far ? -17 : -12
  const u = duel ? 90 : 54
  const size = far ? 0.811 : 1.324
  const base = elevation(duel, 275, z)
  for (let x = -7; x < (far ? 18 : 22);) {
    const w = ((13 + 23 * rand()) * size) / u
    const monument = rand() < 0.144
    const shaft = rand() < 0.463
    const station = duel && Math.abs(x - 0.328) < 1.02
    let roof = (far ? 123 : 157) + rand() * 44 - (monument ? 78 : 0) + (station ? 39 : 0)
    if (!duel) roof -= 19
    const y = elevation(duel, roof, z),
      h = y - base
    const x0 = x + w * 0.5
    k.at(x0, y, z, 0, () => {
      const litColor = rand() < 0.56 ? 0x69beef : 0xeb4678
      const surface = art(rand() > 0.46 ? 1 : 2, far ? 0xc880d6 : 0xcee1ff, 10)
      const body = far ? 0x342456 : 0x1d163c
      const face = far ? 0.468 : 0.654
      k.face(0, -h, 0, w, h, body)
      k.face(0, -h + 0.013, 0.018, w * 0.84, h - 0.049, surface, face)
      k.face(-w * 0.395, -h, 0.026, w * 0.031, h, far ? 0x834873 : 0x403253)
      k.face(0, -0.041, 0.033, w, 0.044, iron)
      if (!far && shaft) {
        k.face(w * 0.297, -h, 0.041, w * 0.13, h, night)
        k.face(w * 0.347, -h, 0.044, 0.014, h, lit(litColor, 2), 0.626)
        k.face(-w * 0.177, -h * 0.35, 0.044, w * 0.514, 0.219, art(5, 0xf099ac, 4), 0.813)
      }
      if (shaft || monument) {
        k.face(w * 0.042, 0, 0, w * 0.71, 0.098, body)
        k.face(0, 0.084, 0, w * 0.44, 0.119, body)
        if (monument) {
          k.face(w * 0.053, 0.193, 0, 0.034, 0.243, iron)
          k.face(w * 0.053, 0.36, 0, 0.013, 0.234, iron)
          k.face(w * 0.051, 0.57, 0.027, 0.035, 0.038, lit(0xff4459, 3))
          k.face(0, -0.057, 0.05, w * 1.031, 0.016, lit(litColor), 0.831)
        }
      }
      if (!k.low && rand() < 0.276) {
        for (let i = 0; i < 4; i++)
          k.face(w * -0.287, -0.166 - i * 0.11, 0.034, w * 0.131, 0.037, lit(0xefa176), 0.692)
      }
    })
    x += w + 0.036 * rand()
  }
}

// The harbour line is placed on its own shorter depth plane. One train
// crosses the whole neighbourhood; its windows and undercarriage move
// together even while the fight scrolls the near quay.
function railway(k: BandMesh, duel: boolean) {
  const z = duel ? -7.41 : -8.32
  const y = elevation(duel, duel ? 178 : 144, z)
  const scale = duel ? 0.69 : 1
  const end = duel ? 4.7 : 23
  const edge = duel ? 0x39659b : 0xaf3b58
  const lamp = duel ? 0x54f3ff : 0xff9f4e
  k.at(0, y, z, 0, () => {
    k.box((end - 8) * 0.5, -0.076, 0, end + 8, 0.157, 0.43, ink)
    k.face((end - 8) * 0.5, -0.026, 0.218, end + 8, 0.074, iron)
    k.face((end - 8) * 0.5, -0.051, 0.235, end + 8, 0.009, lit(edge, 5))
    for (let x = -7.26; x < end; x += 2.976 * scale) {
      k.box(x, -2.36, 0, 0.238 * scale, 2.38, 0.281, night)
      k.face(x - 0.083 * scale, -2.297, 0.166, 0.024 * scale, 2.143, steel)
      for (const d of sides) {
        k.bar([x, -0.561 * scale, 0], [x + d * 0.55 * scale, -0.054, 0], 0.085 * scale, night)
        k.face(x + d * 0.264 * scale, -0.061, 0.249, 0.142, 0.019, lit(lamp), 0.837)
      }
      for (let j = 0; j < 6; j++) k.face(x + j * 0.493 * scale, 0.019, 0.243, 0.132 * scale, 0.018, lit(edge))
    }
    k.at(
      duel ? 0 : 6,
      0.049,
      0,
      0,
      () =>
        k.move(duel ? 6 : 7, 0, () => {
          for (let j = -2; j <= 2; j++) {
            const x = j * 2.291
            k.box(x, 0.082, 0, 2.209, 0.426, 0.321, 0x705065)
            k.box(x, 0.456, -0.019, 2.063, 0.079, 0.297, steel)
            k.face(x, 0.237, 0.17, 2.201, 0.198, night)
            k.face(x, 0.144, 0.171, 2.209, 0.055, lit(edge))
            k.face(x, 0.405, 0.177, 2.137, 0.023, lit(lamp), 0.84)
            for (let i = 0; i < 8; i++) {
              const win = x + (i - 3.5) * 0.255
              k.face(win, 0.258, 0.174, 0.194, 0.127, lit(lamp), 0.857)
              if (!k.low) {
                k.face(win + 0.022, 0.242, 0.182, 0.047, 0.097, iron)
                k.face(win - 0.052, 0.242, 0.182, 0.063, 0.071, iron)
              }
            }
            for (const d of sides) {
              k.box(x + d * 0.717, 0, 0.044, 0.38, 0.147, 0.165, ink)
              k.face(x + d * 0.877, 0.173, 0.186, 0.029, 0.264, iron)
            }
          }
          for (const d of sides) {
            const x = d * 5.648
            k.quad(
              [x, 0.082, 0.113],
              [x + d * 0.651, 0.117, 0.113],
              [x + d * 0.628, 0.244, 0.113],
              [x, 0.503, 0.113],
              steel
            )
            k.quad(
              [x, 0.264, 0.129],
              [x + d * 0.583, 0.251, 0.129],
              [x + d * 0.376, 0.371, 0.129],
              [x, 0.433, 0.129],
              night
            )
            k.face(x + d * 0.483, 0.159, 0.168, 0.162, 0.061, lit(lamp))
          }
        }),
      scale
    )
  })
}

function basin(k: BandMesh) {
  const rand = rng(84151)
  k.top(12, -0.441, -6.291, 38, 5.92, art(0, 0x182043, 11))
  k.face(12, -2.71, -9.314, 38, 2.517, ink)
  for (let i = 0; i < 99; i++) {
    const x = rand() * 37 - 7
    const lamp = rand() > 0.381 ? 0x6ab7ff : 0xff4872
    k.face(x, -0.366, -9.268, 0.038 + rand() * 0.06, 0.041, lit(lamp, 5))
    k.top(x, -0.433, -8.01, 0.018 + rand() * 0.087, rand() * 3.341, lit(lamp, 12), 0.791)
  }
  for (const x of [3.1, 4.7, 12.41, 18.354, 25.22, 29.3]) {
    k.box(x, -0.444, -6.441, 0.122, 1.08, 0.182, iron)
    k.face(x, 0.491, -6.334, 0.171, 0.118, gold)
    k.top(x, -0.412, -5.796, 0.04, 1.324, lit(0xff9541, 12))
  }
}

function ferry(k: BandMesh) {
  k.at(11.873, -0.414, -6.741, 0, () =>
    k.move(12, 0.743, () => {
      k.quad([-1.881, 0, 0], [1.83, 0, 0], [2.104, 0.356, 0], [-2.15, 0.356, 0], night)
      k.face(0, 0.183, 0.043, 3.892, 0.062, lit(0xe95263))
      k.box(0.33, 0.352, 0, 2.454, 0.521, 0.241, iron)
      k.face(0.33, 0.476, 0.171, 2.411, 0.24, ink)
      for (let i = 0; i < 9; i++) k.face(-0.704 + i * 0.257, 0.524, 0.179, 0.172, 0.158, i % 3 ? gold : ice)
      k.box(0.312, 0.876, 0, 2.663, 0.072, 0.337, steel)
      k.face(0.591, 0.948, 0.038, 0.397, 0.291, marineTone)
      k.face(0.592, 1.203, 0.049, 0.428, 0.071, lit(0xea4c52))
      k.bar([-0.272, 0.931, 0], [-0.272, 1.622, 0], 0.038, steel, 0.016)
      k.bar([-0.731, 0.912, 0], [-0.272, 1.512, 0], 0.012, iron)
      k.face(-0.272, 1.592, 0.061, 0.079, 0.051, lit(0xff5436, 3))
      for (const d of sides) k.face(d * 1.899, 0.372, 0.062, 0.105, 0.054, d < 0 ? cyan : pink)
    })
  )
}
const marineTone = 0x323365

function cranes(k: BandMesh) {
  for (const [x, s] of [
    [-1.621, 0.677],
    [3.711, 0.904],
    [6.291, 1.062],
    [8.494, 0.773],
    [11.177, 0.973],
    [15.317, 0.888],
    [18.387, 1.1],
    [20.557, 0.884],
  ]) {
    const z = -10.474
    k.at(
      x,
      elevation(false, 193, z),
      z,
      0,
      () => {
        for (const d of sides) {
          k.bar([d * 0.811, 0, 0], [d * 0.231, 1.881, 0], 0.161, 0x5e2a4d, 0.091)
          k.bar([d * 0.548, 0.43, 0], [-d * 0.231, 1.504, 0], 0.049, iron)
          k.bar([d * 1.406, 1.823, 0.007], [0.01, 2.501, 0.011], 0.022, iron)
        }
        k.face(0, 1.739, 0.041, 3.075, 0.129, 0x622b52)
        k.face(-0.408, 1.841, 0.068, 2.349, 0.032, lit(0xdb695a))
        k.face(0.91, 1.619, 0.077, 0.683, 0.267, iron)
        k.face(0.01, 1.791, 0.083, 0.086, 0.73, iron)
        k.face(0.01, 2.478, 0.098, 0.061, 0.07, lit(0xff5559, 3))
        for (const d of sides) k.face(-0.96 + d * 0.088, 1.083, 0, 0.014, 0.683, iron)
        k.face(-0.961, 0.889, 0, 0.523, 0.228, night)
        k.face(-0.961, 1.077, 0.018, 0.533, 0.036, steel)
      },
      s
    )
  }
}

function beacon(k: BandMesh, duel: boolean) {
  const list = duel ? [-2.71, -1.247, 1.754, 2.719] : [-5.7, 4.113, 8.85, 13.417, 19.031]
  for (const [i, x] of list.entries()) {
    const z = -13.68
    k.at(x, elevation(duel, 146, z), z, 0, () => {
      k.move(8, (0.981 * (i + 3)) / 5, () => {
        const d = i % 2 ? 1 : -1
        const tip = (a: number): Point => [d * 0.849 + a, duel ? 1.933 : 2.364, 0]
        k.quad([-0.044, 0, 0], [0.044, 0, 0], tip(0.376), tip(-0.376), art(15, i % 2 ? 0xa73a79 : 0x4e94dd), 0.678)
      })
    })
  }
}

export function harbour(scene: T.Scene, duel: boolean, low: boolean, air: Air, sheet: T.Texture) {
  const k = new BandMesh(low)
  const stops: (() => void)[] = []
  const band = (name: string, scroll: number, glow = false) =>
    stops.push(k.emit(scene, air, sheet, name, scroll, glow))
  ridge(k, duel)
  band('Mountains', 0.183)
  city(k, duel, true)
  if (duel) relay(k)
  band('Horizon', 0.249)
  beacon(k, duel)
  band('Sky beams', 0.312, true)
  city(k, duel, false)
  if (!duel) cranes(k)
  band('Towers', 0.413)
  railway(k, duel)
  if (!duel) {
    basin(k)
    ferry(k)
  }
  band('Harbour line', 0.551)
  return () => {
    for (const stop of stops) stop()
  }
}

// A small tetherless relay carries the station's frequency from west to
// east. Its silhouette intermittently crosses the lunar terminator.
function relay(k: BandMesh) {
  const z = -14.21
  k.at(0, elevation(true, 83, z), z, 0, () =>
    k.move(16, 0.736, () => {
      k.at(
        0,
        0,
        0,
        0,
        () => {
          k.lathe(
            [
              [-0.623, 0.011],
              [-0.493, 0.071],
              [-0.231, 0.136],
              [0.172, 0.153],
              [0.411, 0.124],
              [0.529, 0.061],
              [0.562, 0.007],
            ],
            0x251a40,
            9
          )
          for (const u of [-0.286, -0.199, 0.263, 0.347]) {
            const r = u < -0.27 ? 0.13 : u < 0 ? 0.144 : u > 0.31 ? 0.142 : 0.15
            k.barrel(0, u, 0, r, 0.011, steel, 10)
          }
        },
        1,
        0,
        -1.571
      )
      for (const d of sides) {
        k.quad([-0.509, 0, 0], [-0.637, d * 0.157, 0], [-0.519, d * 0.144, 0], [-0.328, d * 0.068, 0], iron)
        k.bar([-0.626, 0.149 * d, 0.008], [-0.516, 0.134 * d, 0.009], 0.013, pink)
        k.face(0.052, d * 0.093, 0.152, 0.513, 0.011, d > 0 ? 0xc64e81 : 0x3983b5)
        k.bar([0.136 * d, -0.121, 0.024], [0.118 * d, -0.172, 0.023], 0.018, iron)
      }
      k.box(0.068, -0.221, 0.018, 0.411, 0.059, 0.11, ink)
      for (let i = 0; i < 5; i++) k.face(-0.074 + i * 0.063, -0.208, 0.079, 0.036, 0.023, i % 2 ? gold : ice)
      k.face(0.071, -0.079, 0.176, 0.387, 0.154, art(4, 0xffd0db, 4))
      k.face(0.347, -0.021, 0.151, 0.152, 0.017, lit(0x97e9f4))
      k.face(-0.403, -0.014, 0.141, 0.127, 0.013, 0xff4b93)
      k.face(0.547, -0.011, 0.033, 0.031, 0.023, lit(0xff7855, 3))
      k.face(0.068, -0.249, 0.063, 0.029, 0.022, lit(0xff4c4a, 3))
    })
  )
}
