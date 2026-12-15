import type { Bone } from 'three'
import { Pattern, sides, pearl, tau, type V } from './actors-mesh'
import type { Features } from './actors-expression'
import { paintEyes } from './actors-eyes'
import { smile } from './actors-portrait'
import { sculpt, skull, type Portrait } from './actors-sculpt'
import { bristles } from './actors-bristles'

// Portrait measurements, shared by the low-cost pedestrian mesh and the
// speaking rig. The final four appear only at their own workstations.
export type Identity = {
  body: [height: number, build: number, skin: number, shade: number, age: number]
  head: [
    male: number,
    chin: number,
    width: number,
    cheek: number,
    angle: number,
    nose: number,
    tip: number,
    noseWidth: number,
    lip: number,
    smile: number
  ]
  eyes: [
    iris: number,
    brow: number,
    slope: number,
    top: number,
    bottom: number,
    radius: number,
    root: number,
    weight: number,
    lift: number
  ]
}
const people: Identity[] = [
  // Egor, harbour captain. High forehead and a low, broad jaw.
  {
    body: [1.014, 1.043, 0xe29d72, 0x904635, 68],
    head: [1, -1.74, 11.83, 12.76, 0.57, 3.54, 8.69, 2.24, 4.59, 4.02],
    eyes: [0x60b1bb, 0x66505b, 0.07, 0.68, 0.67, 0.91, 16.76, 1.39, 0.69],
  },
  {
    body: [0.97, 1.03, 0xf5ae8a, 0xac5440, 44],
    head: [0, -0.52, 8.78, 11.06, 0.31, 2.3, 9.23, 1.49, 5.41, 3.52],
    eyes: [0x9267ac, 0x381d42, 0.38, 0.7, 0.53, 1.13, 16.45, 0.64, 1.14],
  },
  {
    body: [1.047, 0.973, 0x93513f, 0x54263b, 28],
    head: [0, 0.18, 9.13, 10.96, 0.28, 2.36, 9.84, 1.91, 5.81, 3.86],
    eyes: [0x4ab998, 0x321f2a, 1.19, 0.73, 0.68, 1.19, 15.92, 0.93, 1.68],
  },
  {
    body: [0.995, 0.938, 0xe89262, 0x9a4933, 32],
    head: [1, -0.82, 10.96, 12.41, 0.4, 2.75, 9.53, 1.92, 5.25, 4.03],
    eyes: [0x83533a, 0x312232, 0.96, 0.46, 0.61, 0.88, 15.44, 1.43, 1.79],
  },
  {
    body: [0.94, 0.97, 0xe4a97f, 0x92453d, 34],
    head: [0, 0.23, 8.64, 11, 0.1, 2.13, 9.98, 1.59, 6.14, 3.63],
    eyes: [0x5ca2c8, 0x832d34, 0.1, 0.76, 0.53, 1.08, 16.39, 0.78, 0.85],
  },
  {
    body: [1.021, 1.02, 0xffc4a4, 0xb95648, 25],
    head: [0, 0.55, 8.73, 11.26, 0.19, 2.3, 9.37, 1.45, 5.95, 3.04],
    eyes: [0x6ab6cb, 0x885641, 0.68, 1.02, 0.76, 1.31, 16.06, 0.66, 1.28],
  },
  {
    body: [1.08, 1.004, 0xb06548, 0x78352f, 39],
    head: [1, -1.94, 11.08, 12.46, 0.65, 2.61, 8.83, 2.44, 5.16, 4.13],
    eyes: [0xc28944, 0x211c33, 0.16, 0.71, 0.67, 0.96, 15.54, 1.42, 0.97],
  },
  // Maya, film projectionist. Soft cheeks, rounder amber eyes.
  {
    body: [0.981, 1.024, 0xb76849, 0x713033, 29],
    head: [0, 0.35, 9.46, 11.39, 0.34, 2.19, 9.52, 1.97, 5.79, 3.82],
    eyes: [0xe18b35, 0x492033, 0.35, 0.98, 0.85, 1.28, 16.63, 0.88, 1.37],
  },
  {
    body: [1.045, 0.954, 0xf6b393, 0xbd5348, 31],
    head: [0, -1.02, 8.24, 10.94, 0.18, 2.48, 9.54, 1.41, 5.47, 3.61],
    eyes: [0xbb4869, 0x27152e, 1.37, 0.68, 0.58, 1.12, 15.36, 0.74, 2.04],
  },
  {
    body: [1.01, 1.065, 0x965136, 0x632b30, 49],
    head: [1, -1.13, 11.25, 12.54, 0.48, 2.92, 8.7, 2.59, 5.17, 4.04],
    eyes: [0xae7a44, 0x2d1f25, 0.24, 0.63, 0.54, 0.88, 16.42, 1.47, 0.84],
  },
  {
    body: [0.915, 1.058, 0xf0af92, 0xba6860, 64],
    head: [0, 0.04, 9.72, 11.56, 0.36, 2.66, 9.13, 1.66, 5.58, 3.41],
    eyes: [0x5987a8, 0x564653, -0.38, 0.68, 0.6, 1.13, 16.34, 0.66, 0.97],
  },
  {
    body: [0.983, 0.937, 0xcd815f, 0xa54a4f, 30],
    head: [0, -0.47, 8.03, 10.81, 0.16, 2.34, 9.64, 1.71, 5.72, 3.4],
    eyes: [0x7d5942, 0x361c35, 0.86, 0.61, 0.48, 0.97, 15.78, 0.6, 1.17],
  },
  {
    body: [0.946, 0.944, 0xfcbb95, 0xb15b3e, 61],
    head: [1, -1.14, 10.72, 12.27, 0.45, 3.21, 8.93, 2.04, 5.32, 3.78],
    eyes: [0x7e9161, 0x78615d, -0.06, 0.67, 0.58, 0.96, 16.25, 1.08, 1.36],
  },
  {
    body: [1.008, 1.03, 0xda835a, 0x904042, 25],
    head: [0, 0.6, 8.75, 11.38, 0.28, 2.47, 9.82, 1.49, 6.1, 3.47],
    eyes: [0x8e552b, 0x612635, 0.88, 0.86, 0.67, 1.24, 16.55, 0.86, 1.47],
  },
  {
    body: [1.052, 1.057, 0x834333, 0x552738, 42],
    head: [1, -1.76, 11.57, 12.33, 0.68, 2.61, 9.42, 2.41, 5.64, 4.02],
    eyes: [0x8e98af, 0x30212e, 0.5, 0.5, 0.6, 0.95, 15.62, 1.11, 1.17],
  },
  // Lada, workshop. Gently upturned nose, slanted eyes under uneven bangs.
  {
    body: [1, 0.986, 0xf5aa86, 0xb05046, 32],
    head: [0, -0.4, 8.57, 11.1, 0.22, 2.36, 9.43, 1.54, 5.66, 3.53],
    eyes: [0x298f88, 0x192937, 0.93, 0.91, 0.74, 1.24, 16.15, 0.85, 1.08],
  },
  // Asya, electrician. Thin angular jaw, arched brow, alert gaze.
  {
    body: [0.976, 0.94, 0xffbf96, 0xab493d, 27],
    head: [0, -0.27, 8.11, 10.65, 0.17, 2.37, 9.72, 1.36, 5.68, 3.43],
    eyes: [0x66ae64, 0x6e242d, 1.12, 0.98, 0.79, 1.24, 16.11, 0.78, 1.64],
  },
  // Lev, night courier. Long face, lean temples, narrow and level gaze.
  {
    body: [1.077, 0.885, 0xe9a471, 0x9c4843, 25],
    head: [1, -1.01, 11.18, 12.11, 0.44, 2.81, 9.21, 1.75, 5.24, 3.9],
    eyes: [0x82616e, 0x221831, 0.81, 0.62, 0.47, 1.02, 15.59, 1.09, 1.61],
  },
  // Taya, night kitchen. Round face and cheeks, a broad, generous smile.
  {
    body: [0.957, 1.138, 0xd28d68, 0x8e403a, 62],
    head: [0, -0.51, 10.85, 11.94, 0.45, 2.63, 9.19, 2.05, 5.44, 4.02],
    eyes: [0xae7938, 0x643a36, -0.48, 0.65, 0.63, 1.04, 16.33, 0.79, 0.78],
  },
  // Marek, marine engineer. Low-set brow, broken line of the nose.
  {
    body: [1.043, 1.047, 0xb16045, 0x703237, 45],
    head: [1, -1.72, 11.94, 12.72, 0.69, 3.37, 8.85, 2.17, 4.76, 4.29],
    eyes: [0x95ac99, 0x281a27, 0.4, 0.59, 0.56, 0.942, 15.24, 1.69, 1.57],
  },
]
export const stature = (look: number) => people[look].body
export const residentTones = (look: number) => people[look].body.slice(2, 4)

export function residentHead(
  g: Pattern,
  look: number,
  head: Bone,
  lids: Bone,
  pupils: Bone,
  face?: Features,
  person = people[look]
) {
  const { body, head: spec, eyes } = person
  const [, , skin, shade, age] = body
  const [male, chin, jaw, cheek, angle, nose, tip, bridge, lip, mouth] = spec
  const [iris, brow, slope, upper, lower, r, root, weight, lift] = eyes
  const p = sculpt(male ? 1 : 0, {
    chin,
    jaw,
    cheek,
    angle,
    nose,
    tip,
    bridge,
    lip,
    mouth,
    socket: look === 17 ? 0.43 : male ? 0.65 : 0.43,
    plane: 1.04 + angle * 0.73,
    cheekbone: look === 17 ? 0.1 : age >= 45 ? 0.47 : 0.29,
    chinWidth: male ? (look === 17 ? 1.57 : 1.04) : look === 18 ? 0.76 : 0.02,
    chinShift: male ? -0.41 : 0,
  })
  g.at(head)
  if (!face)
    return distant(g, look, head, lids, pupils, p, skin, shade, iris, brow, slope, upper, lower, r, root, weight, lift)
  skull(g, p, skin, head, face)
  ears(g, p, head, face, look, skin, shade)
  const wide = male ? 0.12 : -0.09
  paintEyes(g, p, head, lids, pupils, face, {
    cuts: [2.06, 8.69 + wide, 14.31, slope, upper, lower, r, iris, root, weight, lift],
    brow,
  })
  const style = male
    ? {
        lip: 0x642535,
        rouge: look === 17 ? 0xa6524b : 0x8c4336,
        fullness: 0.73,
        arc: look === 17 ? 0.1 : look === 19 ? -0.66 : -0.19,
      }
    : {
        lip: look === 15 ? 0x922136 : 0x791b34,
        rouge: look === 7 || look === 18 ? 0xcb5863 : look === 16 ? 0xf04736 : 0xd33449,
        fullness: look === 7 ? 1.32 : look === 16 ? 0.93 : 1.16,
        arc: look === 18 ? 0.48 : look === 15 ? -0.21 : 0.03,
      }
  smile(g, p, head, face, { ...style, skin })
  portraitLines(g, p, head, face, age, shade, look)
  if ([0, 6, 9, 12, 14, 19].includes(look)) bristles(g, p, head, face, look)
  g.at(head)
  g.rim = 0.86
}

function portraitLines(g: Pattern, p: Portrait, head: Bone, f: Features, age: number, shade: number, look: number) {
  const { man, point, shape } = p
  const dark = man ? 0x622c31 : 0x862f37
  const blush = man ? 0xf1a676 : 0xffc19b
  const light = man ? 0xffce97 : 0xffedc2
  g.rim = 0.02
  const dash = (ink: number, x: number, y: number, dx: number, dy: number, w: number, bow = 0, z = 0.104) => {
    g.patch(ink, 8, 1, (u, v) => point(x + dx * u, y + dy * u + (bow + w * (0.5 - v)) * Math.sin(u * Math.PI), z))
  }
  const tip = shape.tip
  for (const s of sides) {
    const n = shape.bridge
    dash(dark, 0.37 * s * n, tip - 0.89, 0.659 * s * n, 0.25, 0.214, 0.02, 0.165)
    dash(shade, 0.91 * s * n, tip - 0.7, 0.127 * s * n, 0.62, 0.139, -0.04, 0.134)
    if (age >= 40) {
      dash(shade, 8.68 * s, 14.03, 1.3 * s, 0.62, 0.088, -0.079)
      dash(shade, 8.37 * s, 13.71, 1.57 * s, -0.073, 0.115, -0.1)
      dash(shade, 2.34 * s, 8.62, 2.81 * s, -2.36, 0.126, 0.37)
      dash(blush, 2.31 * s, 8.73, 2.99 * s, -2.52, 0.083, 0.46)
      dash(shade, 3.57 * s, 12.61, 4.57 * s, 0.42, 0.134, -0.43)
      if (!man && age >= 60) {
        // Small crow's feet on the cheek, a second nasolabial and two high creases
        // below the silver streak. The line slopes down towards the temples.
        dash(0x74312e, 4.33 * s, 12.86, 3.54 * s, 0.16, 0.135, -0.38)
        dash(shade, 4.91 * s, 12.28, 3.06 * s, 0.19, 0.097, -0.22)
        dash(blush, 4.21 * s, 12.41, 2.92 * s, -0.14, 0.167, -0.13)
        dash(shade, 3.79 * s, 8.27, 2.01 * s, -1.94, 0.131, 0.32)
        dash(0x74312e, 4.67 * s, 6.76, 0.36 * s, -1.96, 0.122, -0.03)
        dash(blush, 4.52 * s, 6.87, 0.36 * s, -1.87, 0.093, -0.07)
        dash(shade, 8.37 * s, 13.43, 1.36 * s, -1.1, 0.108, -0.08)
        dash(blush, 8.55 * s, 13.5, 1.41 * s, -0.97, 0.122, 0.01)
        dash(shade, 0.07 * s, 18.64, 4.58 * s, -0.12, 0.111, 0.14)
        dash(blush, 0.17 * s, 18.81, 4.83 * s, -0.14, 0.096, 0.16)
        dash(shade, 1.07 * s, 19.71, 2.59 * s, 0.011, 0.078, 0.11)
      }
      if (age >= 59) {
        dash(shade, 7.99 * s, 13.37, 1.72 * s, -0.64, 0.103, -0.042)
        dash(shade, 5.21 * s, 6.2, 0.33 * s, -1.46, 0.143, -0.09)
        dash(shade, 1.12 * s, 18.79, 3.82 * s, 0.69, 0.126, -0.04)
        dash(shade, 0.56 * s, 15.94, 0.39 * s, 1.81, 0.136, 0.32)
        dash(blush, 0.72 * s, 15.83, 0.41 * s, 1.54, 0.09, 0.38)
      }
    }
    if ([7, 15, 16, 5, 0].includes(look)) {
      const dot = (k: number) => Math.sin(k * 21.43) * 0.49 + 0.5
      const a = look * 31 + 20 * s
      for (let i = 0; i < (look === 16 ? 19 : look === 15 ? 6 : 11); i++) {
        const x = 3.37 + dot(i + a) * 5.11,
          y = 10.72 + dot(i * 14 - a) * 1.58 + 0.14 * (x - 6)
        const w = 0.051 + dot(i * 7 + 4) * 0.08
        dash(i % 8 === 0 ? dark : shade, x * s, y, 0.21, 0.03, w * 2.03)
      }
    }
    if (look === 18 || look === 7) {
      g.at(f.corners[s < 0 ? 0 : 1], head)
      dash(shade, shape.mouth * s + 0.45 * s, shape.lip - 0.43, 0.31 * s, 0.76, 0.18, 0.1, 0.21)
      g.at(head)
    }
  }
  dash(light, -0.76, tip + 0.043, 0.86, 0.129, 0.19, 0.032, 0.17)
  dash(blush, -0.44, tip + 0.42, -0.19, 1.97, 0.11, 0.08, 0.113)
  g.at(f.jaw, head)
  dash(dark, -1.85, shape.lip - 1.813, 3.68, -0.08, 0.24, -0.1, 0.145)
  g.at(head)
  if (look === 15 || look === 18 || look === 10)
    dash(0x441d30, look === 15 ? -6.34 : 5.7, look === 18 ? 9.5 : 11.92, 0.35, 0.037, 0.33)
  if (look === 19 || look === 3) {
    const s = look === 19 ? -1 : 1
    dash(dark, 9.2 * s, 11.79, -2.6 * s, -4.76, 0.236, -0.38)
    dash(blush, 9.35 * s, 11.76, -2.61 * s, -4.65, 0.154, -0.42)
    for (let i = 0; i < 5; i++) dash(dark, (8.97 - i * 0.42) * s, 10.72 - i * 0.79, 0.39 * s, 0.18, 0.105)
  }
}

function ears(g: Pattern, p: Portrait, head: Bone, f: Features, look: number, skin: number, shade: number) {
  const width = p.shape.cheek
  const metal = look === 0 || look === 7 || look === 18 ? 0xffc366 : 0xc2deef
  const accent = look === 7 ? 0x3ce5be : look === 15 ? 0xf8864d : 0xf65752
  for (const s of sides) {
    g.at(head)
    const edge = width + 0.04
    const pos = (h: number, v: number, z = 0): V => [
      s * (edge + 0.68 + h * 0.73 + v * 0.16 + z),
      11.4 + v,
      1.47 - h + z * 0.44,
    ]
    g.rim = 0.068
    const rim = (a: number, r = 1, k = 0.46): V => pos(2.06 * Math.sin(a) * r, 3.41 * Math.cos(a) * r, k)
    g.patch(skin, 18, 4, (u, v) => rim(u * tau, Math.sin(v * Math.PI), 0.14 - 1.33 * Math.cos(v * Math.PI)))
    g.patch(shade, 18, 3, (u, v) => rim(u * tau, Math.sin(v * Math.PI) * 0.74, 0.94 - 0.581 * Math.cos(v * Math.PI)))
    g.line(
      skin,
      Array.from({ length: 18 }, (_, j) => rim(-1.43 + j * 0.315, 0.84, 0.93)),
      [0.04, 0.2, 0.39, 0.39, 0.39, 0.4, 0.42, 0.39, 0.35, 0.38, 0.38, 0.36, 0.33, 0.32, 0.32, 0.3, 0.2, 0.041],
      [s, 0, 0.7],
      0.89
    )
    g.line(
      skin,
      [
        pos(-0.79, 1.79, 1.2),
        pos(0.31, 1.63, 1.42),
        pos(0.67, 0.47, 1.46),
        pos(0.17, -1, 1.45),
        pos(-0.42, -0.92, 1.06),
      ],
      [0.081, 0.31, 0.23, 0.27, 0.078],
      [s, 0, 0.47]
    )
    g.gem(skin, pos(-0.04, -2.06, 0.31), 1.01, 1.29, 0.87)
    g.gem(skin, pos(-1.16, -0.54, 0.81), 0.61, 0.91, 0.51)
    g.line(
      p.man ? 0xedb383 : 0xffcdaa,
      Array.from({ length: 7 }, (_, i) => rim(i * 0.31 - 0.72, 0.84, 1.16)),
      [0.011, 0.096, 0.117, 0.146, 0.11, 0.08, 0.019],
      [s, 0, 0.17],
      0.66
    )
    g.line(
      p.man ? 0x743231 : 0x8c3741,
      [pos(-0.51, 0.91, 1.47), pos(-0.46, 0.17, 1.58), pos(-0.79, -0.56, 1.51)],
      [0.08, 0.31, 0.05]
    )
    if (p.man && look !== 17 && look !== 19) continue
    g.rim = 0.74
    g.at(f.earrings[s < 0 ? 0 : 1], head)
    const at = pos(-0.006, -2.39, 0.98)
    g.gem(metal, at, 0.59, 0.58, 0.47)
    g.gem(pearl, [at[0] + s * 0.21, at[1] + 0.19, at[2] + 0.32], 0.21)
    if (look === 7 || look === 15 || look === 1 || (look === 16 && s === 1) || (look === 19 && s === -1)) {
      const len = look === 15 ? 2.54 : look === 19 ? 1.26 : 2.91
      const ring = Array.from({ length: 21 }, (_, j): V => {
        const a = (j * tau) / 20
        return [
          at[0] + s * (0.65 + 0.98 * Math.sin(a) - 0.61 * Math.cos(a)),
          at[1] + len * (Math.cos(a) - 1),
          at[2] + len * 0.44 * Math.sin(a),
        ]
      })
      g.line(metal, ring, 0.18)
      g.line(pearl, ring.slice(2, 8), 0.2)
      if (look !== 19) g.gem(accent, ring[10], 0.62, 0.96, 0.6)
    } else if (!p.man) g.gem(accent, [at[0] + s * 0.14, at[1] - 0.46, at[2] + 0.15], 0.46, 0.61, 0.44)
  }
  g.at(head)
}

function distant(
  g: Pattern,
  look: number,
  head: Bone,
  lid: Bone,
  pupil: Bone,
  p: Portrait,
  skin: number,
  shade: number,
  iris: number,
  brow: number,
  slope: number,
  top: number,
  bottom: number,
  r: number,
  root: number,
  weight: number,
  lift: number
) {
  const { point, shape, man } = p
  const levels = [
    shape.chin + 0.37,
    shape.chin + 1.6,
    shape.chin + 3.38,
    6,
    7.41,
    shape.tip - 0.91,
    shape.tip,
    shape.tip + 0.73,
    11.31,
    12.47,
    13.71,
    14.8,
    16.21,
    18.47,
    21.51,
    25.39,
    28,
    29.9,
  ]
  g.rim = man ? -2 : -1
  for (const back of [false, true])
    g.patch(skin, back ? 6 : 20, levels.length - 1, (u, v) => {
      const y = levels[Math.round((1 - v) * (levels.length - 1))],
        curve = u * 2 - 1,
        x = (back ? -1 : 1) * p.section(y).w * Math.sin(curve * (0.86 + 0.7107963 * curve * curve))
      return [x, y, p.profile(x, y, back)]
    })
  g.rim = 0.035
  for (const s of sides) {
    g.gem(skin, [s * (shape.cheek + 0.53), 11.45, 0.16], 1.61, 3.32, 1.96)
    g.gem(shade, [s * (shape.cheek + 1.11), 11.45, 0.76], 1.16, 2.61, 1.41)
    const eye = (u: number, v: number, add = 0) =>
      point(
        (2.02 + 6.53 * u) * s,
        14.32 + slope * (u - 0.5) + (top - v * (top + bottom)) * (1 - (2 * u - 1) ** 2) + add,
        0.48
      )
    g.eye(iris, lid, pupil, head, eye, 5.21 * s, 14.62, r)
    g.patch(0x231327, 8, 1, (u, v) => eye(u, 0, (1 - v) * (0.19 + 0.26 * Math.sin(u * 2.32)) - 0.07))
    g.patch(0x651e38, 8, 1, (u, v) => eye(u, 1, -v * 0.17))
    if (!man) {
      const corner = eye(0.93, 0)
      g.panel(0x231327, corner, eye(0.84, 0, 0.37), point(9.71 * s, 15.82, 0.38))
    }

    g.at(head)
    const dash = (x: number, y: number, d: number, h: number, tone: number) =>
      g.patch(tone, 6, 1, (u, v) =>
        point(s * (x + d * u), y + 0.34 * u + Math.sin(Math.PI * u) * (0.21 - h * v), 0.234)
      )
    dash(shape.bridge * 0.24, shape.tip - 0.87, shape.bridge * 0.84, 0.23, 0x552334)
    dash(3.47, 12.21, 4.68, 0.22, shade)
    if (look === 9 || look === 0 || look === 12 || look === 19) {
      const tone = look === 9 || look === 19 ? 0x342034 : 0x9e8581
      g.patch(tone, 8, 1, (u, v) =>
        point((0.16 + u * 5.96) * s, shape.lip + 1.34 + 0.67 * Math.sin(u * Math.PI) - 1.51 * u - v * 1.11, 0.57)
      )
    }
    if (look === 6 || look === 12 || look === 19)
      g.patch(look === 12 ? 0x92847d : 0x2d2332, 12, 2, (u, v) => {
        const y = shape.chin + 1.21 + u * u * 5.12 + v * 1.89
        return point(p.section(y).w * 0.91 * s * u, y, 0.31)
      })
    if (!man) {
      g.gem(0xf4d096, [s * (shape.cheek + 1.12), 8.94, 1.71], 0.57, 0.79, 0.64)
      const u = shape.cheek + 1.12
      g.line(
        0xe4c589,
        [
          [s * u, 8.94, 1.8],
          [s * (u + 1), 6.31, 2.4],
          [s * u, 4.83, 1.66],
          [s * (u - 0.81), 6.53, 1.35],
          [s * u, 8.94, 1.8],
        ],
        0.16
      )
    }
    g.patch(brow, 8, 1, (u, v) =>
      point(
        (1.1 + 8.66 * u) * s,
        root + lift * (1 - (u - 0.78) ** 2 * 1.63) + weight * (0.5 - v) * Math.sin(Math.PI * u) ** 0.52,
        0.21
      )
    )
  }
  g.patch(0xf9cb9d, 4, 1, (u, v) => point(-0.43 + u * 0.48, shape.tip + 0.23 * v, 0.24))
  g.patch(man ? shade : 0xc0344b, 10, 2, (u, v) =>
    point((u * 2 - 1) * shape.mouth, shape.lip + (0.5 - v) * Math.sin(Math.PI * u) * (man ? 0.91 : 1.52), 0.31)
  )
  g.patch(0x3e1a2a, 8, 1, (u, v) => point((u * 2 - 1) * shape.mouth, shape.lip - 0.19 * v, 0.38))
  g.rim = 0.83
}
