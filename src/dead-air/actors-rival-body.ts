import type { Body } from './actors-motion'
import { sides, tau, type V } from './actors-mesh'
import {
  alloy,
  amber,
  brass,
  claret,
  copper,
  cos,
  cyan,
  edge,
  grape,
  gun,
  hot,
  iris,
  lemon,
  mix,
  pearl,
  plate,
  red,
  ruby,
  scarlet,
  side,
  sin,
  tar,
  umber,
  violet,
  voidInk,
  type Forge,
} from './actors-forge'

// A ribbed throat and flexible midsection disappear inside the hard shell.
// The transmitter in the port is positioned at [0,21,17 / 21] (in cm).
// Leave its centre clear on all three sets of armour.
export function torso(f: Forge, body: Body, id: number) {
  const { g, compact, n, section, box } = f
  const { chest, pelvis } = body
  const fast = id === 3,
    heavy = id === 4
  g.at(chest)
  g.rim = 0.24
  const w = fast ? 0.84 : heavy ? 1.06 : 1.13
  const throat = section(
    voidInk,
    [
      [54, 7.36 * w, 8.17, 0.61],
      [48, 7.83 * w, 8.61, 0.91],
      [42, 8.93 * w, 8.84, 0.39],
      [35, 12.3 * w, 11.31],
    ],
    0.91,
    16
  )
  for (let j = 0; j < 4; j++) throat.band(j === 1 ? edge : gun, 1 + j * 0.29, 1.18 + j * 0.29, 0.46)
  const lining = section(
    tar,
    [
      [38.6, 0.01, 0.01],
      [37.78, 10.43, 8.22],
      [34.6, 18.42 * w, 10.17],
      [30.7, 20.44 * w, 12.48],
      [24.31, 18.75 * w, 13.16, 0.52],
      [17.71, 17.92 * w, 12.81],
      [11.74, 16.79 * w, 11.87],
      [5.41, 16.23 * w, 11.34],
      [-3.4, 16.61 * w, 11.37],
      [-8.37, 16.54 * w, 10.79],
    ],
    0.88,
    20
  )
  lining.band(voidInk, 5, 8, 0.27)
  for (let j = 0; j < 3; j++) {
    const y = 5.1 + j * 0.71
    lining.band(gun, y, y + 0.51, 0.61)
    lining.band(plate, y, y + 0.11, 0.69)
  }
  g.at(pelvis)
  section(
    tar,
    [
      [16.77, 14.4 * w, 10.4],
      [9.84, 16.18 * w, 11.69],
      [2.53, 18.16 * w, 13.13],
      [-3.31, 17.09 * w, 13.22],
      [-7.46, 12.47 * w, 8.68],
      [-11.26, 0.49, 0.61],
    ],
    0.79,
    18
  )
  const belt = section(
    voidInk,
    [
      [11.46, 16.57 * w, 11.7],
      [10.49, 18.73 * w, 13.97],
      [4.36, 20.46 * w, 14.87],
      [3.56, 19.01 * w, 13.48],
    ],
    0.79,
    20
  )
  const bright = fast ? red : heavy ? iris : brass
  belt.band(fast ? plate : heavy ? grape : ruby, 0.82, 2.1, 0.22)
  belt.band(bright, 1.75, 2.33, 0.44)
  if (!compact) for (let k = 0; k < 12; k++) belt.band(tar, 0.51, 2.65, 0.76, k / 12 + 0.039, 0.026, 2)
  box(voidInk, [0, 7.8, 14.33], 5.87, 4.12, 2.46)
  box(bright, [0, 7.8, 16.46], 4.74, 2.79, 1.14)
  box(tar, [0, 7.8, 17.19], 3.71, 1.74, 1.02)
  box(fast ? pearl : heavy ? cyan : lemon, [0, 7.8, 18.26], 2.41, 0.63, 0.24)
  if (fast) racers(f, body)
  else if (heavy) industrial(f, body)
  else robes(f, body)
  g.rim = 0.36
  // Ribbed covers over the connection to the leg at the side of the hip.
  g.at(pelvis)
  for (const s of sides) {
    const hub = f.disc([18.52 * w * s, 0.73, 0.01], side(s), fast ? 4.1 : 5.7, 16)
    hub.ring(voidInk, 1.13, 1.13, -2.61, 1.27)
    hub.ring(plate, 1.13, 0.97, 1.27, 1.84)
    hub.ring(bright, 0.97, 0.76, 1.84, 2.12)
    hub.ring(tar, 0.76, 0, 2.12)
    if (!compact) {
      hub.ring(alloy, 0.51, 0.31, 2.16)
      hub.ring(gun, 0.28, 0, 2.21)
    }
  }
  const center = f.disc([0, 5.67, -14.11], 'back', 3.24, n(16))
  center.ring(plate, 1, 1, -1.23, 0.71)
  center.ring(bright, 1, 0.61, 0.71, 0.83)
  center.ring(tar, 0.61, 0, 0.83)
}

function racers(f: Forge, body: Body) {
  const { g, compact, section, patch, line, n } = f
  const { chest, locks, head } = body
  g.at(chest)
  g.rim = 0.26
  const jacket = section(
    claret,
    [
      [38.04, 9.53, 8.73],
      [36.46, 14.1, 10.46],
      [33.84, 20.69, 12.27],
      [30.91, 23.01, 13.2],
      [27.87, 22.64, 14.37, 0.81],
      [23.41, 21.36, 14.67, 1],
      [19.17, 18.74, 14.04, 1],
      [14.07, 18.37, 13.1, 0.78],
      [11.89, 18.73, 13.21],
      [10.94, 15.92, 12.17],
    ],
    0.86,
    28
  )
  jacket.band(red, 0.6, 7.6, 0.27)
  jacket.band(voidInk, 7.69, 8.93, 0.36)
  jacket.band(pearl, 7.87, 8.17, 0.5)
  jacket.band(pearl, 2.44, 3.8, 0.46)
  jacket.band(hot, 1.89, 2.37, 0.43)
  for (const s of sides) {
    // Dark V field on the front and a white racing chevron on the back.
    for (const [t, h, k] of [
      [voidInk, 1.67, 0.59],
      [pearl, 0.44, 0.74],
      [red, 0.21, 0.87],
    ]) {
      const y = t === red ? 1.11 : 0
      patch(t, n(14), 4, (u, v) => jacket.at(s * u * 0.144, 3.29 + u * 1.29 + v * h + y, k))
    }
    for (const [t, h, k] of [
      [claret, 1.92, 0.52],
      [pearl, 1.28, 0.68],
      [tar, 0.33, 0.79],
    ]) {
      patch(t, n(14), 3, (u, v) => jacket.at(0.5 + s * u * 0.187, 4.83 - 1.91 * u + v * h, k))
    }
    // Slim fitted side panels narrow abruptly above the waistband.
    jacket.band(tar, 4.23, 7.74, 0.61, 0.11 * s, 0.186 * s, 8)
    jacket.band(pearl, 4.12, 7.78, 0.78, 0.111 * s, 0.011 * s, 2)
    jacket.band(red, 4.12, 7.78, 0.83, 0.129 * s, 0.043 * s, 3)
  }
  jacket.band(voidInk, 1.66, 8.47, 0.84, -0.008, 0.016, 3)
  jacket.band(alloy, 1.66, 8.49, 0.95, -0.002, 0.004, 2)
  // Padded circular folds roll up the neck and into a knot at the nape.
  const roll = (u: number, v: number, pad = 0): V => {
    const a = tau * u
    const w = 1.41 * sin(v * Math.PI) + 0.73 * sin(4 * v * Math.PI + 0.89 * sin(a)) + 0.46 * sin(2 * a)
    return [
      sin(a) * (15.16 + w - 3.19 * v + pad),
      34.73 + v * 12.69 - 3.29 * cos(a) + 2.19 * sin(a + v * 2.39),
      cos(a) * (14.48 + w - 2.56 * v + pad),
    ]
  }
  g.patch(red, n(32), compact ? 5 : 12, roll)
  for (let j = 0; j < 2; j++)
    g.patch(j ? hot : claret, n(32), 2, (u, v) => roll(u, 0.24 + j * 0.44 + 0.15 * v + 0.1 * cos(tau * u), 0.47))
  g.patch(pearl, n(32), 1, (u, v) => roll(u, 0.73 + 0.049 * v + 0.08 * cos(tau * u), 0.62))
  g.gem(red, [1.36, 43.81, -12.1], 7.66, 4.73, 5.79, compact ? 5 : 10)
  // The split ends are tied to the head joint at the base. Further down
  // the weight shifts to the spring chain, even in a rapid turnaround.
  g.at(head)
  for (const s of sides) {
    const fold = (u: number, v: number, bias = 0): V => {
      const q = u * 6.1 + 1.6 * s
      const w = (v - 0.5) * 8.71
      return [
        s * (2.64 + u * 20.36 + 3.46 * sin(q) + w * 0.67),
        -1.11 - u * (s === 1 ? 17 : 5) + u * 5.61 * sin(q) + w * (1 - u * 0.45) + bias,
        -11.41 - u * (s === 1 ? 68 : 48) + w * sin(q) * 0.7 + v * 0.93,
      ]
    }
    const weights = ([, , z]: V): [typeof head, number][] => {
      const amount = 0.64 * Math.min(1, Math.max(0, (-z - 16.1) / 24))
      const tip = 0.29 * Math.min(1, Math.max(0, (-z - 34) / 24))
      return [
        [head, 1 - amount],
        [locks, amount - tip],
        [body.ends, tip],
      ]
    }
    patch(s === 1 ? red : claret, n(19), 4, fold, weights)
    patch(s === 1 ? pearl : hot, n(19), 1, (u, v) => fold(u, 0.64 + 0.16 * v, 0.21), weights)
    if (!compact)
      for (let j = 0; j < 3; j++)
        patch(voidInk, 2, 2, (u, v) => fold(0.74 + j * 0.077 + 0.038 * u, 0.13 + v * 0.43, 0.24), weights)
  }
  g.at(chest)
  // Loop lock at the throat, a different silhouette from Vega's headset.
  const catchRing = f.disc([-6.68, 29.88, 14.61], 'front', 1.73, 15)
  catchRing.ring(voidInk, 1.34, 1.31, -2.16, 0.19)
  catchRing.ring(brass, 1.31, 0.91, 0.19, 0.54)
  catchRing.ring(tar, 0.91, 0, 0.54)
  line(
    amber,
    [
      [-6.61, 29.93, 15.11],
      [-4.32, 31.34, 14.79],
      [-1.27, 33.11, 14.07],
    ],
    0.49
  )
}

function industrial(f: Forge, body: Body) {
  const { g, section, disc, box, compact, stud, line } = f
  g.at(body.chest)
  g.rim = 0.392
  const torso = section(
    grape,
    [
      [41, 10, 9],
      [39.24, 16, 12.26],
      [36, 21.71, 13.91, 0.73],
      [30.19, 23.83, 16.79, 1.4],
      [20.67, 21.42, 16.67, 1.73],
      [14.24, 18.16, 14.67, 1.48],
      [10.41, 17.64, 13.73],
      [8.49, 16.91, 12.81],
    ],
    0.57,
    22
  )
  torso.band(violet, 1.73, 4.79, 0.3)
  torso.band(plate, 2.3, 2.84, 0.44)
  torso.band(cyan, 2.79, 2.91, 0.49)
  torso.band(edge, 4.74, 5, 0.31)
  torso.band(gun, 5.07, 6.59, 0.41)
  torso.band(iris, 5.49, 5.69, 0.61)
  const window = disc([0, 24.38, 18.29], 'front', 8.49, 18)
  window.ring(tar, 1.09, 1, -1.57, 0.79)
  window.ring(plate, 1, 0.89, 0.79, 1.36)
  window.ring(alloy, 0.89, 0.73, 1.36, 1.62)
  window.ring(voidInk, 0.73, 0, 1.64)
  for (let j = -1; j < 2; j++) box(j ? iris : cyan, [0, 24.38 + j * 2.46, 20.31], 4.13, 0.61, 0.36)
  for (const s of sides) {
    const x = s * 12.71
    // Recessed radiator channels, blister-shaped battery covers.
    box(voidInk, [x, 29.4, -15.86], 8.63, 23.73, 8.67, 2.2)
    box(grape, [x, 30.73, -16], 8.91, 17.76, 9.01, 2.23)
    box(violet, [x, 33.19, -17.16], 9.17, 14.76, 8.59, 1.69)
    box(plate, [x, 33.47, -23.48], 8.03, 13.97, 3.31, 1.56)
    box(tar, [x, 34.41, -25.39], 6.41, 11, 2.31)
    box(grape, [x, 51.61, -15.76], 7.67, 5.17, 7.73, 1.31)
    box(iris, [x, 54.31, -15.76], 7.87, 1.03, 7.94, 0.37)
    box(violet, [x, 56.7, -15.76], 6.53, 1.26, 6.71, 0.76)
    if (s === 1) {
      for (let j = -1; j < 2; j++) {
        const a = 4.04 * j + x
        g.panel(
          brass,
          [a - 2.27, 50.34, -23.53],
          [a + 0.08, 50.34, -23.53],
          [a + 2.49, 53.42, -23.53],
          [a + 0.11, 53.42, -23.53]
        )
      }
    }
    for (let j = 0; j < 5; j++) {
      const k = j === 4 ? cyan : iris
      box(k, [x, 26.31 + j * 4.07, -27.9], 5.16, 0.79, 0.43)
      if (!compact) box(k, [x + s * 9.31, 26.31 + j * 4.07, -16.68], 0.36, 0.71, 5.31)
    }
    for (let j = 0; j < 3; j++) box(j === 2 ? cyan : edge, [x, 44.31 + j * 3.47, -7.16], 5.37, 0.83, 0.49)
    // Braced load path into the front harness. Rib caps remain clear of
    // the transmitter which can pop off independently.
    const path: V[] = [
      [x, 48.73, -7.21],
      [s * 14.19, 43.07, 3.16],
      [s * 14.9, 37.22, 10.74],
      [s * 13.76, 31.67, 16.31],
      [s * 13.34, 20.63, 17.17],
      [s * 9.64, 10.13, 15],
    ]
    line(tar, path, [3.96, 4.41, 4.14, 3.68, 3.71, 2.97], [s * 0.23, 0.56, 1], 0.91)
    line(
      plate,
      path.map(([x, y, z]) => [x, y + 1, z + 1.84]),
      [3.46, 3.87, 3.76, 3.19, 3.27, 2.36],
      [s * 0.23, 0.56, 1],
      0.86
    )
    line(
      iris,
      path.map(([x, y, z]) => [x + s * 1.76, y + 0.67, z + 4.19]),
      [0.13, 0.61, 0.81, 1.01, 1.04, 0.23],
      [s * 0.23, 0.56, 1],
      0.73
    )
    box(tar, [s * 13.46, 29, 20.41], 3.82, 3.67, 1.34)
    box(violet, [s * 13.46, 29, 21.36], 3.41, 3.12, 0.93)
    stud([s * 13.46, 29, 22.27], 'front', 1.31)
    if (!compact) for (let j = 0; j < 3; j++) box(iris, [s * 12.84, 16.37 + j * 1.59, 20.89], 1.61, 0.29, 0.26)
  }
  box(plate, [0, 28.46, -18.46], 4.57, 19.67, 4.33, 1.26)
  for (let j = 0; j < 5; j++) box(ink, [0, 15 + j * 6.71, -22.87], 3.49, 2.62, 1.21, 0.67)
}
const ink = 0x100d22

function robes(f: Forge, body: Body) {
  const { g, section, disc, compact, line, n, patch } = f
  g.at(body.chest)
  g.rim = 0.23
  const jacket = section(
    umber,
    [
      [40.41, 8.61, 7.74],
      [38, 16.48, 11.61],
      [33.19, 22.17, 13.67, 0.71],
      [29.24, 24.01, 14.83, 0.56],
      [22.74, 21.89, 14.79, 0.74],
      [16.77, 20.64, 14.11, 0.36],
      [10.28, 19.62, 13.46, 0.36],
      [6.58, 18.47, 12.73],
    ],
    0.74,
    26
  )
  jacket.band(ruby, 0.74, 6.17, 0.21)
  jacket.band(ink, 4.71, 6.74, 0.49)
  for (let j = 0; j < 3; j++) jacket.band(j ? copper : brass, 4.94 + 0.41 * j, 5.18 + 0.41 * j, 0.67)
  for (const s of sides) {
    jacket.band(copper, 2.12, 5.58, 0.53, s * 0.14, s * 0.14, 7)
    const opening = (u: number, v: number, bias = 0) =>
      jacket.at(
        s * (0.19 * u - 0.049 + v * 0.063),
        mix(6.39, 1.07, u),
        1.02 + 0.46 * sin(v * Math.PI) + bias + (s === 1 ? 0.4 : 0)
      )
    g.patch(tar, n(21), 4, opening)
    g.patch(brass, n(21), 1, (u, v) => opening(u, 0.81 + v * 0.11, 0.17))
    g.patch(copper, n(21), 1, (u, v) => opening(u, 0.19 + v * 0.036, 0.17))
    // Overlapping black and red ceramic lamellae rise into a standing
    // collar. The gold edging and rivets are visible through the halo.
    const rise = (u: number, v: number, bias = 0): V => {
      const a = (0.043 + u * 0.457) * tau
      const x = (18.43 - 1.41 * v + 1.17 * sin(v * 1.62) + bias) * sin(a)
      const z = (15.68 + 1.87 * v + bias) * cos(a) - 1.81
      const y = 29.67 + 4.17 * u + (8.73 + 8.45 * sin(u * 2.3)) * v
      return [x * s, y, z]
    }
    g.patch(tar, n(22), 5, rise)
    g.patch(ruby, n(22), 3, (u, v) => rise(u, 0.28 + 0.69 * v, 0.37))
    g.patch(brass, n(22), 1, (u, v) => rise(u, 0.87 + 0.126 * v, 0.59))
    g.patch(scarlet, n(22), 1, (u, v) => rise(u, 0.31 + 0.088 * v, 0.59))
    for (let i = 0; i < 5; i++) {
      const a = (i + 0.5) * 0.24
      const y = 38.13 - 11.71 * cos(a)
      const k: V = [s * 19.89 * sin(a), y, 18.21 * cos(a) + 1.41]
      g.gem(i % 2 ? copper : gun, k, 3.04, 3.06, 3.21, compact ? 4 : 8)
      g.gem(i % 2 ? lemon : brass, [k[0] + s * 0.73, k[1] + 0.83, k[2] + 2.46], 1.19, 1.36, 1.01, compact ? 4 : 6)
    }
    line(
      brass,
      [
        [s * 6, 7, -12],
        [s * 13.71, 27, -16],
        [s * 16, 36, -17],
        [s * 14, 40, -18],
      ],
      2.33
    )
    line(
      umber,
      [
        [s * 14.46, 10, -10.26],
        [s * 17.61, 21, -12.63],
        [s * 21, 31, -13.1],
        [s * 25.39, 32.41, -11.06],
      ],
      3.71
    )
    const bearing = disc([s * 24.4, 29.74, -9.41], side(s), 7.27, 14)
    bearing.ring(tar, 1.13, 1.08, -7.41, 1.87)
    bearing.ring(copper, 1.08, 1.01, 1.87, 2.24)
    bearing.ring(umber, 1.01, 0.71, 2.24, 2.28)
    bearing.ring(ink, 0.71, 0, 2.29)
    bearing.ring(brass, 0.53, 0.26, 2.38)
    line(
      tar,
      [
        [s * 14.73, 17.41, -9.57],
        [s * 20.17, 23.89, -11.43],
        [s * 21.37, 30, -11.57],
      ],
      3.51
    )
  }
  const seal = disc([0, 29, 17.15], 'front', 4.07, 16)
  seal.ring(ink, 1.26, 1, -1.57, 1.36)
  seal.ring(brass, 1, 0.73, 1.36, 1.77)
  seal.ring(ruby, 0.73, 0, 1.78)
  seal.ring(amber, 0.41, 0, 1.87)
  wheel(f)
  // The trailing end of the obijime is integrated with the belt.
  // Its outer gold line follows the same spring as the divided skirt.
  g.at(body.pelvis)
  g.rim = 0.24
  const tassel = (u: number, v: number, pad = 0): V => {
    const w = (u - 0.5) * (10.53 + v * 1.93)
    return [
      -12.7 - 17 * v + 0.68 * w - 3.76 * sin(v * 4.82) - pad,
      8.67 - v * (53.81 - 4.61 * u),
      -10.13 - 16 * v - 6.46 * sin(v * 2.7) - w * 0.76 + 1.31 * sin(u * 6.28) - pad,
    ]
  }
  const flow = ([, y]: V): [typeof body.pelvis, number][] => {
    const weight = 0.78 * Math.min(1, Math.max(0, (6 - y) / 39))
    return [
      [body.pelvis, 1 - weight],
      [body.ribbon, weight],
    ]
  }
  patch(ink, n(7), n(14), tassel, flow)
  patch(ruby, n(7), n(14), (u, v) => tassel(0.04 + u * 0.92, v, 0.19), flow)
  for (const x of [0.091, 0.817]) patch(brass, 1, n(14), (u, v) => tassel(x + u * 0.086, v, 0.46), flow)
  for (let j = 0; j < 3; j++)
    patch(
      j === 2 ? copper : brass,
      n(7),
      2,
      (u, v) => tassel(0.18 + u * 0.61, 0.72 + j * 0.072 + 0.049 * v + 0.064 * Math.abs(u - 0.5), 0.44),
      flow
    )
}

// A fractured brass rotor. The outer arcs form separate castings with
// a black core joining them behind the wearer's back. Gaps remain legible
// at play distance, including when both shoulder relays are blown off.
function wheel(f: Forge) {
  const { g, compact, disc, stud, box, slab } = f
  const origin: V = [0, 55.76, -19.67]
  const { ring, at } = disc(origin, 'front', 26.71, 68)
  g.rim = 0.392
  const panel = (start: number, len: number, skew: number) => {
    const div = compact ? 4 : 11
    ring(umber, 0.91, 1.08, -2.81, -2.81, start, len, div)
    ring(copper, 1.08, 1.08, -2.81, 1.63, start, len, div)
    ring(brass, 1.08, 1.04, 1.63, 2.16, start, len, div)
    ring(umber, 1.04, 0.91, 2.16, 2.16, start, len, div)
    ring(brass, 0.91, 0.86, 2.16, 1.47, start, len, div)
    ring(copper, 0.86, 0.86, 1.47, -2.81, start, len, div)
    ring(amber, 1.013, 0.938, 2.24, 2.24, start + 0.03, len - 0.06, div)
    if (!compact) ring(lemon, 0.98, 0.955, 2.34, 2.34, start + 0.03, len - 0.06, div)
    ring(ruby, 0.81, 0.76, 0.26, 0.56, start + 0.13, len - 0.25, div)
    if (!compact) ring(brass, 0.795, 0.771, 0.62, 0.62, start + 0.13, len - 0.25, div)
    ring(brass, 1.047, 0.941, -2.94, -2.94, start + 0.01, len - 0.02, div)
    for (const a of [start, start + len]) {
      g.panel(brass, at(a, 0.86, -2.81), at(a, 1.08, -2.81), at(a, 1.08, 1.93), at(a, 0.86, 1.93))
      stud(at(a + (a === start ? 0.056 : -0.056), 0.971, 2.37), 'front', 0.71, lemon)
    }
    const a = start + len * 0.5
    const high = 1.24 + skew
    slab(
      copper,
      umber,
      [at(a - 0.09, 1.06, 1.46), at(a - 0.068, 1.18, 1.46), at(a, high, 1.43), at(a + 0.09, 1.06, 1.37)],
      [0, 0, -3.18]
    )
    g.panel(brass, at(a - 0.09, 1.06, 1.55), at(a, high, 1.54), at(a + 0.03, 1.08, 1.54))
    if (!compact) {
      for (let j = 0; j < 3; j++) {
        const t = a + (j - 1) * 0.067
        g.panel(t === a ? pearl : amber, at(t - 0.013, 0.789, 1.43), at(t, 0.71, 1.54), at(t + 0.013, 0.789, 1.53))
      }
    }
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    panel(a + 0.024, i === 1 ? 0.436 : i === 6 ? 0.539 : tau / 8 - 0.063, i % 2 ? 0 : 0.11)
  }
  ring(ink, 0.959, 0.892, -2.36, -1.77)
  ring(brass, 0.926, 0.899, -2.61, -2.41)
  box(ink, [0, 29, -17.64], 7.74, 14.16, 4.34, 1.16)
  box(copper, [0, 32.79, -21.47], 6.62, 8.63, 2.94, 1.46)
  const center = disc([0, 31.73, -24.39], 'back', 5.38, 18)
  center.ring(brass, 1, 0.76, 0, 1.23)
  center.ring(voidInk, 0.77, 0, 1.23)
  center.ring(amber, 0.63, 0.39, 1.39)
  center.ring(lemon, 0.17, 0, 1.39)
}
