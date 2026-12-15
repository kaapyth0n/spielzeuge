import { rng } from './engine'
import { disk, grad, halo, line, panel, poly, type Ctx } from './race-art'

const iron = '#1b153a',
  black = '#14102e',
  side = '#3b1f48'
const amber = '#ffbe73',
  aqua = '#77e7f1',
  pink = '#ff467f',
  red = '#ef4261'

// Painted lettering should survive the absence of a font or language pack.
const digits = [0x7b6f, 0x2492, 0x73e7, 0x73cf, 0x5bc9, 0x79cf, 0x79ef, 0x7249, 0x7bef, 0x7bcf]
function number(c: Ctx, x: number, y: number, s: string, z: number, ink: string) {
  for (const char of s) {
    if (char === '.' || char === ':') {
      panel(c, x, y + z * (char === '.' ? 4 : 3), z, z, ink)
      if (char === ':') panel(c, x, y + z, z, z, ink)
      x += 2 * z
    } else {
      const bits = digits[Number(char)]
      for (let j = 0; j < 15; j++)
        if (bits & (1 << (14 - j))) panel(c, x + z * (j % 3), y + z * Math.floor(j / 3), z, z, ink)
      x += 4 * z
    }
  }
}
function lamp(c: Ctx, x: number, y: number, color = red, z = 9) {
  halo(c, x, y, z, color + 'c6')
  panel(c, x - 1, y - 1, 3, 2, color)
  panel(c, x, y - 1, 1, 1, '#ffecca')
}
function girder(c: Ctx, x: number, y: number, w: number, h: number, edge: string, body = iron) {
  panel(c, x, y, 3, h, body)
  panel(c, x + w - 3, y, 3, h, body)
  panel(c, x + w - 1, y, 1, h, edge)
  for (let j = y; j < y + h - 3; j += w) {
    line(c, body, 2, x + 2, j, x + w - 2, Math.min(y + h, j + w / 2), x + 2, Math.min(y + h, j + w))
    panel(c, x, j, w, 2, body)
    panel(c, x, j, w, 1, edge)
  }
}
function rail(c: Ctx, x: number, y: number, w: number, z = 7) {
  panel(c, x, y - z, w, 1, iron)
  for (let i = 0; i < w; i += 9) panel(c, x + i, y - z, 1, z, iron)
}
function pier(c: Ctx, x: number, w: number, y: number, edge = red) {
  rail(c, x, y, w, 4)
  panel(c, x, y, w, 10, iron)
  panel(c, x, y, w, 1, edge)
  panel(c, x, y + 3, w, 3, side)
  for (let i = 0; i < w - 4; i += 30) {
    panel(c, x + i, y + 4, 4, 1, i % 60 ? edge : amber)
    panel(c, x + i, y + 9, 6, 186 - y - 9, iron)
  }
}

function brokenSpan(c: Ctx, x: number, angle: number) {
  c.save()
  c.translate(x, 0)
  c.scale(angle, 1)
  const edge = '#cc4759',
    plate = '#522044'
  for (let i = -1; i <= 1; i += 2) {
    // The suspension cable still hangs over the broken edge.
    for (let j = 0; j < 2; j++) {
      c.beginPath()
      c.moveTo(4, 52 + j * 5)
      c.quadraticCurveTo(i * 70, 90 + j * 5, i * 158, 103 + j * 4)
      c.quadraticCurveTo(i * 210, 110 + j * 6, i * 206, 135 + j * 9)
      c.lineWidth = 1.5
      c.strokeStyle = plate
      c.stroke()
    }
    for (let j = 1; j < 11; j++) {
      const xx = i * j * 15
      line(c, plate, 1, xx, 52 + j * 7.7 - 0.26 * j * j, xx, 122)
    }
  }
  poly(c, iron, -13, 188, -7, 48, 6, 48, 12, 188)
  panel(c, -4, 45, 3, 130, plate)
  line(c, edge, 1, 6, 50, 11, 182)
  panel(c, -9, 49, 19, 4, iron)
  girder(c, -3, 20, 6, 28, edge)
  lamp(c, 0, 18, pink, 12)
  for (let i = 0; i < 5; i++) panel(c, -7, 64 + i * 9, 12, 2, plate)
  panel(c, -13, 153, 28, 35, iron)
  panel(c, -11, 153, 24, 2, edge)
  rail(c, -175, 117, 312)
  panel(c, -175, 116, 313, 13, iron)
  panel(c, -175, 116, 313, 1, edge)
  panel(c, -175, 121, 313, 2, plate)
  for (let u = -164; u < 132; u += 27) {
    panel(c, u, 120, 10, 2, amber)
    if (u % 2 === 0) {
      panel(c, u, 106, 1, 12, iron)
      panel(c, u, 104, 5, 2, iron)
      lamp(c, u + 3, 106, amber, 6)
    }
  }
  poly(c, iron, 136, 116, 183, 133, 173, 134, 184, 142, 160, 138, 165, 145, 136, 127)
  line(c, edge, 1, 138, 116, 180, 132)
  for (let j = 0; j < 6; j++) {
    const x = 144 + j * 4
    line(c, iron, 1, x, 128, x - 2, 134 + j * 6, x + 4, 136 + j * 6)
  }
  c.restore()
}

function crane(c: Ctx, x: number, y: number, dir: number, n: number) {
  c.save()
  c.translate(x, y)
  c.scale(dir, 1)
  const stand = 186 - y,
    edge = '#bc4860'
  const steel = grad(c, 20, stand, '#2c183e', '#191633')
  poly(c, steel, -5, 1, 4, 1, 29, stand, 15, stand, 3, 23, -16, stand, -31, stand)
  line(c, edge, 1, 3, 2, 29, stand)
  line(c, iron, 4, 4, 33, 16, 49, -19, 74, 15, 77)
  girder(c, -7, -24, 14, 35, edge)
  lamp(c, 1, -24)
  for (const anchor of [-40, 30, 81, 121]) line(c, iron, 1, 0, -23, anchor, 0)
  panel(c, -46, 0, 171, 9, iron)
  for (let j = 0; j < 20; j++) {
    line(c, side, 1, j * 8 - 41, 8, j * 8 - 37, 2, j * 8 - 33, 8)
    if (j % 3 === 0) panel(c, j * 8 - 42, 6, 4, 1, amber)
  }
  panel(c, -45, 0, 170, 1, edge)
  panel(c, -38, 8, 24, 22, iron)
  panel(c, -36, 9, 20, 9, edge)
  for (let i = 0; i < 3; i++) panel(c, -33 + i * 6, 10, 4, 3, amber)
  panel(c, 10, 8, 19, 16, iron)
  panel(c, 12, 11, 15, 5, amber)
  panel(c, 16, 11, 2, 5, iron)
  lamp(c, 123, 3, pink)
  for (const f of [97, 102]) panel(c, f, 9, 1, n - 7, iron)
  panel(c, 95, n + 1, 10, 4, iron)
  line(c, iron, 2, 99, n + 3, 99, n + 10, 103, n + 10, 104, n + 7)
  c.restore()
}

function vessel(c: Ctx, x: number, y: number) {
  c.save()
  c.translate(x, y)
  for (let i = 0; i < 8; i++) {
    const n = [1, 2, 2, 1, 1, 3, 2, 1][i]
    for (let j = 0; j < n; j++) {
      const sx = i * 32 + 53,
        sy = -12 * (j + 1)
      panel(c, sx, sy, 31, 12, iron)
      panel(c, sx + 1, sy + 1, 29, 10, ['#703455', '#344474', '#97334d', '#682d4c'][(i + j) % 4])
      for (let k = 3; k < 29; k += 3) panel(c, sx + k, sy + 1, 1, 9, '#190e338a')
      panel(c, sx, sy, 30, 1, '#ec845f')
      panel(c, sx + 4, sy + 3, 6, 2, '#ddb8a3')
    }
  }
  panel(c, 9, -30, 41, 30, iron)
  panel(c, 13, -47, 35, 18, side)
  panel(c, 8, -47, 45, 10, iron)
  panel(c, 9, -47, 43, 1, red)
  for (let j = 0; j < 7; j++) {
    panel(c, 10 + j * 6, -43, 4, 2, j % 3 === 0 ? pink : amber)
    panel(c, 11 + j * 5, -25, 3, 1, amber)
    panel(c, 11 + j * 5, -19, 3, 1, aqua)
  }
  panel(c, 24, -54, 19, 7, iron)
  panel(c, 26, -57, 11, 3, iron)
  panel(c, 19, -71, 1, 24, iron)
  panel(c, 13, -65, 13, 1, iron)
  lamp(c, 19, -71)
  line(c, iron, 1, 21, -65, 53, -48, 152, -13)
  rail(c, 310, 0, 32)
  poly(c, iron, -9, -2, 315, -2, 317, -7, 349, -7, 325, 25, 6, 25)
  panel(c, 0, 2, 329, 3, side)
  for (let j = 0; j < 28; j++) {
    panel(c, 9 + j * 11, 2, 3, 1, j % 6 ? amber : pink)
    if (j % 7 === 0) lamp(c, 11 + j * 11, 2, amber, 8)
  }
  panel(c, 13, 11, 302, 1, '#672a51')
  panel(c, 16, 17, 299, 1, red)
  for (let j = 0; j < 4; j++) panel(c, 98 + 4 * j, 6, 2, 3, '#7e3459')
  disk(c, 327, 0, 2, '#883459')
  line(c, iron, 1, 324, 2, 345, 25)
  c.restore()
}

export function harbour(c: Ctx) {
  brokenSpan(c, -782, 1)
  brokenSpan(c, -282, -1)
  crane(c, -176, 69, 1, 38)
  crane(c, 218, 55, -1, 42)
  pier(c, -287, 154, 167)
  pier(c, 169, 206, 162)
  vessel(c, -164, 163)
  c.save()
  c.beginPath()
  c.rect(440, 30, 391, 156)
  c.clip()
  c.translate(461, 147)
  c.rotate(0.163)
  vessel(c, 0, 0)
  c.restore()
  c.save()
  c.beginPath()
  c.rect(-635, 112, 209, 74)
  c.clip()
  c.translate(-601, 184)
  c.rotate(0.238)
  bus(c, 0, 0, false, true)
  c.restore()
  for (let i = 0; i < 15; i++) {
    const y = 183 + Math.floor(Math.sin(i * 71) * 2)
    panel(c, -570 + i * 6, y, 12 + (i % 7), 1, i % 3 ? '#dc668ea3' : '#ffdcab77')
    panel(c, -572 + i * 6, y + 1, 10, 1, '#82275b')
  }
  for (let j = 0; j < 2; j++) {
    const x = -692 + j * 248
    poly(c, iron, x, 180, x + 30, 180, x + 40, 187, x - 7, 187)
    panel(c, x + 6, 174, 16, 7, iron)
    panel(c, x + 6, 175, 11, 2, amber)
    panel(c, x + 12, 164, 1, 10, iron)
    lamp(c, x + 12, 164, amber, 6)
  }
  for (const x of [-964, 319, 812]) {
    c.save()
    c.translate(x, 0)
    c.transform(1, 0, -0.1, 1, 0, 0)
    girder(c, -13, 77, 25, 103, '#a4355f')
    panel(c, -5, 60, 8, 17, iron)
    panel(c, -2, 35, 2, 27, iron)
    for (let i = 0; i < 4; i++) {
      panel(c, -16, 61 + i * 16, 32, 3, iron)
      panel(c, 10, 62 + i * 16, 4, 1, pink)
    }
    lamp(c, 0, 34, pink, 14)
    panel(c, -16, 140, 32, 46, iron)
    c.restore()
  }
}

// The searchlight passes behind the district's skyline.
export function airship(c: Ctx) {
  c.translate(79, 30)
  const hull = '#161842'
  poly(c, hull, 43, 1, 59, -20, 74, -23, 67, -4, 78, -2, 76, 4, 64, 6, 73, 18, 61, 17)
  line(c, '#6accf1', 1, 50, -8, 60, -18, 72, -21)
  panel(c, 58, -14, 11, 2, '#d54b85')
  poly(
    c,
    hull,
    -76,
    -6,
    -71,
    -11,
    -52,
    -18,
    -26,
    -21,
    13,
    -19,
    42,
    -13,
    66,
    -4,
    69,
    0,
    59,
    6,
    31,
    13,
    4,
    18,
    -48,
    17,
    -70,
    12,
    -77,
    5
  )
  poly(c, '#214077', -75, -6, -70, -10, -51, -17, -26, -20, 13, -18, 42, -12, 60, -4, 14, -12, -38, -12)
  line(c, '#79caef', 1, -71, -10, -52, -17, -25, -20, 10, -18, 39, -12, 60, -4)
  line(c, '#347aba', 1, -71, -1, -48, -6, -13, -9, 31, -6, 59, 0)
  line(c, '#ce407c', 2, -72, 6, -44, 10, 12, 10, 40, 7)
  for (let j = 0; j < 8; j++) {
    const x = -52 + 11 * j
    panel(c, x, 3, 9, 2, j % 3 ? '#3769a9' : '#75ceee')
  }
  panel(c, -47, 16, 42, 7, hull)
  panel(c, -46, 19, 16, 2, aqua)
  panel(c, -37, 22, 7, 4, hull)
  for (const x of [14, 48]) {
    panel(c, x, 8, 15, 7, hull)
    panel(c, x + 14, 9, 2, 5, pink)
    panel(c, x, 9, 11, 1, '#406eae')
  }
  lamp(c, -74, 6, aqua, 8)
  lamp(c, -34, 24, aqua, 10)
  lamp(c, 68, -21, pink)
}

export function rotor(c: Ctx) {
  c.translate(34, 34)
  for (let j = 0; j < 8; j++) {
    poly(c, '#204273', 4, -6, 20, -11, 28, -13, 31, -5, 31, 0, 11, 0, 5, 4)
    line(c, '#478fc4', 2, 6, -5, 19, -10, 28, -12)
    c.rotate(Math.PI / 4)
  }
  disk(c, 0, 0, 11, '#1e295d')
  disk(c, 0, 0, 9, '#385d8c')
  disk(c, 0, 0, 5, aqua)
  halo(c, 0, 0, 22, '#5de1fe55')
}

const ice = '#327bc0'
export const sluices = [-826, -473, -194, 216, 504, 824]
export function pumps(c: Ctx) {
  const random = rng(981)
  for (const x of sluices) {
    c.save()
    c.translate(x, 0)
    const right = x < 0 ? 1 : -1
    c.scale(right, 1)
    const column = x < 0 ? 161 : 168
    girder(c, -column - 12, 63, 20, 122, '#2b4888')
    panel(c, -column, 63, 4, 123, iron)
    for (let j = 0; j < 2; j++) {
      const y = 63 + j * 20
      line(c, iron, 8, -16, y, -89, y, -104, y + 17, -column, y + 17)
      line(c, ice, 1, -16, y - 2, -89, y - 2, -104, y + 15, -column, y + 15)
      for (let i = 0; i < 6; i++) panel(c, -80 + i * 11, y - 5, 3, 10, iron)
    }
    for (const f of [-1, 1]) {
      girder(c, f * 41 - 6, 47, 12, 137, ice)
      lamp(c, f * 41, 45, pink, 13)
    }
    panel(c, -34, 74, 68, 112, iron)
    panel(c, -26, 122, 52, 64, grad(c, 122, 186, '#274d8e', '#439cc4', '#4cdddf'))
    for (let i = 0; i < 24; i++) {
      const x = -26 + i * 2
      panel(c, x, 123 + random() * 20, 2, 42, i % 4 ? '#10235933' : '#aef5ff55')
    }
    for (let i = 0; i < 24; i++)
      disk(c, -33 + i * 3, 186 - random() * 4, random() * 7 + 3, i % 2 ? '#bedff75c' : '#59eef03a')
    for (let j = 0; j < 3; j++) {
      panel(c, -61 - j * 5, 54 + j * 5, 128 + j * 8, 6, iron)
      panel(c, -61 - j * 5, 54 + j * 5, 129 + j * 8, 1, j === 1 ? ice : side)
    }
    for (const [r, col] of [
      [45, iron],
      [42, '#23529e'],
      [40, black],
      [37, aqua],
      [36, iron],
      [34, '#1a396d'],
    ] as const)
      disk(c, 0, 92, r, col)
    for (let i = 0; i < 36; i++) {
      const n = (Math.PI * i) / 18,
        x = Math.cos(n),
        y = Math.sin(n)
      line(c, i % 3 ? '#4e88bc' : aqua, 1, x * 36, y * 36 + 92, x * 38, y * 38 + 92)
    }
    disk(c, 0, 92, 32, black)
    halo(c, 0, 92, 45, '#46d9ff4f')
    panel(c, 27, 76, 14, 97, iron)
    for (let j = 0; j < 24; j++) panel(c, 29, 77 + j * 4, 10, 1, ice)
    panel(c, 40, 90, 2, 73, '#ff60bb')
    for (let j = 0; j < 9; j++) {
      panel(c, 55 + j * 9, 79, 5, 3, j % 3 ? ice : aqua)
    }
    c.restore()
  }
}

function bus(c: Ctx, x: number, y: number, lit: boolean, damaged = false) {
  c.save()
  c.translate(x, y)
  for (const j of [21, 85]) {
    disk(c, j, -5, 7, black)
    disk(c, j, -5, 4, '#655568')
    disk(c, j, -5, 2, iron)
  }
  panel(c, 6, -40, 25, 4, black)
  panel(c, 44, -39, 29, 4, black)
  poly(c, black, 0, -35, 4, -38, 95, -38, 104, -30, 104, -5, 0, -5)
  const glass = lit ? amber : '#523452'
  panel(c, 2, -36, 93, 3, '#dd3868')
  panel(c, 2, -17, 101, 7, lit ? '#bb3254' : '#6f2645')
  panel(c, 3, -12, 98, 1, '#ffbc81')
  for (let i = 0; i < 6; i++) {
    const sx = 4 + i * 12
    panel(c, sx, -30, 10, 11, i === 1 || i === 5 ? '#784254' : glass)
    panel(c, sx + 1, -27, 6, 1, '#fff1c655')
    panel(c, sx + 2, -27, 1, 7, '#fff9eb66')
  }
  panel(c, 77, -31, 10, 23, black)
  panel(c, 78, -29, 6, 19, glass)
  panel(c, 81, -31, 1, 23, black)
  panel(c, 42, -31, 2, 22, black)
  poly(c, glass, 89, -29, 97, -29, 101, -24, 101, -18, 89, -18)
  panel(c, 99, -14, 4, 2, '#ffe6c5')
  panel(c, 2, -14, 4, 2, pink)
  panel(c, 19, -32, 13, 10, black)
  if (!damaged) number(c, 22, -30, '07', 1, amber)
  else {
    line(c, black, 2, 20, -35, 18, -29, 24, -24, 25, -18)
    line(c, iron, 1, 65, -36, 60, -26, 65, -21, 61, -13)
  }
  if (lit) lamp(c, 101, -13, amber)
  c.restore()
}

function stop(c: Ctx, x: number, index: number) {
  c.save()
  c.translate(x, 0)
  const z = index === 2 ? 0.98 : 0.85
  c.translate(0, 176 * (1 - z))
  c.scale(z, z)
  panel(c, -16, 103, 275, 74, black)
  for (let j = 0; j < 2; j++) {
    const u = 119 * j
    panel(c, u, 117, 116, 55, grad(c, 107, 174, iron, '#6f2459', '#dc4362'))
    panel(c, u, 113, 111, 5, '#512653')
    panel(c, u + 4, 114, 83, 1, '#ff8c55')
    for (let k = 0; k < 5; k++) panel(c, u + k * 21, 129, 20, 1, '#ff997a')
    for (let k = 0; k < 12; k++) panel(c, u + 2 + k * 9, 118, 1, 9, '#ae4265')
    bus(c, u + 5, 174, j + index === 2)
    lamp(c, u + 27, 115, pink, 39)
    lamp(c, u + 82, 115, amber, 29)
    for (const a of [0, 108]) {
      panel(c, u + a - 3, 105, 8, 70, iron)
      for (let k = 0; k < 6; k++) panel(c, u + a - 3, 136 + k * 7, 8, 1, '#834050')
    }
  }
  panel(c, -21, 97, 283, 9, black)
  rail(c, -18, 97, 278)
  panel(c, -21, 96, 283, 2, pink)
  panel(c, -21, 100, 281, 1, '#ffcb90')
  girder(c, 74, 66, 11, 30, '#d1487b')
  girder(c, 146, 66, 11, 30, '#d1487b')
  c.save()
  c.translate(0, 8)
  panel(c, 58, 57, 110, 35, iron)
  panel(c, 59, 58, 108, 33, pink)
  panel(c, 60, 59, 106, 31, black)
  panel(c, 65, 63, 27, 23, '#983153')
  number(c, 68, 67, '07', 3, '#ffe3b2')
  number(c, 99, 67, '06:00', 3, '#ff9d6e')
  halo(c, 147, 70, 42, '#ff316a5f')
  c.restore()
  pier(c, -20, 280, 175)
  c.restore()
}

export function depot(c: Ctx) {
  const poles = [-1010, -562, -157, 314, 790, 1170]
  for (const [index, x] of poles.entries()) {
    const width = 256
    panel(c, x, 173, width, 13, iron)
    for (let i = 0; i < 4; i++) {
      panel(c, x + i * 68, 121, 59, 56, iron)
      for (let j = 0; j < 5; j++) {
        panel(c, x + i * 68 + 3, 122 + 9 * j, 52, 7, side)
        for (let k = 0; k < 5; k++) panel(c, x + i * 68 + 5 + 10 * k, 124 + 9 * j, 8, 3, j === 2 ? amber : '#dc4566')
      }
    }
    girder(c, x + 29, 95, 15, 62, '#bb3868')
    panel(c, x + 35, 79, 2, 20, iron)
    lamp(c, x + 36, 78)
    for (let j = 0; j < 3 && index < poles.length - 1; j++) {
      const y = 83 + j * 7
      line(c, '#27163a', 1, x + 36, y, x + 86, y + 22, x + 142, y + 27, x + 276, y + 29, poles[index + 1] + 36, y)
    }
  }
  stop(c, -744, 0)
  stop(c, -102, 1)
  stop(c, 521, 2)
}

export function transmitter(c: Ctx, x: number) {
  c.save()
  c.translate(x, 0)
  for (const i of [-1, 1]) {
    const far = 107 * i
    line(c, side, 1, far, 158, 12 * i, 50)
    line(c, '#bb3868', 1, far + 2, 158, 12 * i + 2, 50)
    line(c, black, 1, i * 143, 158, i * 14, 85)
    line(c, iron, 5, 36 * i, 161, 15 * i, 97, i * 6, 52)
    line(c, pink, 1, 36 * i - 1, 161, 15 * i - 2, 97, i * 6 - 1, 52)
    for (let j = 0; j < 6; j++) {
      const y = 98 + j * 12,
        k = (y - 98) * 0.32
      line(c, iron, 3, i * (15 + k), y, -i * (17 + k), y + 13)
    }
  }
  girder(c, -7, 24, 14, 83, '#ab3660')
  panel(c, -2, 7, 4, 19, black)
  for (const i of [14, 18, 23]) panel(c, -3, i, 6, 2, '#de5973')
  for (const y of [25, 71, 99, 124, 142]) {
    panel(c, -22, y, 44, 5, iron)
    panel(c, -21, y, 41, 1, pink)
    for (let i = 0; i < 5; i++) panel(c, -18 + i * 8, y + 2, 4, 1, amber)
  }
  c.translate(0, -22)
  panel(c, -40, 52, 80, 40, black)
  panel(c, -39, 53, 78, 38, aqua)
  panel(c, -38, 54, 76, 36, iron)
  panel(c, -36, 56, 72, 32, '#89296d')
  panel(c, -35, 57, 70, 30, black)
  number(c, -26, 62, '89.9', 4, '#ffa4dd')
  halo(c, 0, 72, 51, '#ff30b457')
  c.translate(0, 22)
  lamp(c, 0, 7, pink, 14)
  c.restore()
}

export function bridge(c: Ctx, id: number) {
  const glow = id === 1 ? aqua : pink
  c.save()
  c.translate(c.canvas.width / 2, 0)
  for (const dir of [-1, 1]) {
    c.save()
    c.scale(dir, 1)
    poly(c, iron, 0, 0, 155, 0, 99, 15, 48, 43, 25, 94, 21, 220, 0, 220)
    line(c, black, 5, 153, 1, 48, 44, 25, 96)
    line(c, glow + '77', 1, 153, 1, 48, 44, 25, 96)
    panel(c, 27, 0, 9, 220, black)
    panel(c, 32, 0, 2, 220, '#4f3766')
    for (let j = 0; j < 5; j++) panel(c, 32, 44 + j * 42, 2, 12, glow)
    girder(c, 35, 0, 16, 219, '#462457')
    panel(c, 17, 0, 8, 220, '#321b44')
    c.restore()
  }
  panel(c, -16, 0, 32, 220, black)
  for (let j = 0; j < 9; j++) panel(c, -11, 10 + j * 25, 21, 11, iron)
  number(c, -10, 53, id === 1 ? '02' : '03', 3, glow)
  c.restore()
}
