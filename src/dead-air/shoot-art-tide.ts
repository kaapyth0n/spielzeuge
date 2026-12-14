import { path, box, type Ctx } from './street-art'
import { flip, line, oval, plate, smooth } from './shoot-art-light'

const ink = '#010825',
  blue = '#09254f',
  deep = '#031536',
  soft = '#26527a',
  ice = '#67b6cc',
  light = '#acdcdb'
let body: HTMLCanvasElement | undefined
const size = 234

// The whale under the channel echoes the drawing on the harbour sail.
// The animal stays below the quick-moving caustics and the signal lights.
function humpback(c: Ctx) {
  c.translate(74, 0)
  for (const s of flip) {
    c.save()
    c.scale(s, 1)
    path(c, ink, 0, 9, 13, 16, 19, 49, 32, 89, 52, 134, 59, 157, 58, 176, 53, 196, 45, 210, 29, 225, 17, 230, 0, 233)
    path(c, s > 0 ? blue : deep, 0, 12, 10, 17, 17, 52, 31, 96, 47, 133, 56, 157, 55, 175, 48, 187, 0, 199)
    path(c, s > 0 ? soft : blue, 4, 43, 12, 41, 20, 78, 40, 130, 48, 164, 45, 177, 28, 193, 10, 156)
    path(c, ice, 52, 149, 58, 159, 57, 174, 49, 183, 52, 165)
    path(c, s > 0 ? blue : deep, 0, 157, 27, 166, 43, 178, 53, 173, 47, 195, 36, 208, 19, 220, 0, 224)
    path(c, soft, 0, 228, 25, 220, 32, 214, 44, 201, 52, 183, 55, 188, 47, 207, 29, 223, 13, 229, 0, 231)
    line(c, ice, 1, 44, 207, 52, 188)
    line(c, ice, 2, 31, 219, 43, 208)
    line(c, ice, 1, 18, 225, 31, 219)
    line(c, soft, 1, 22, 222, 36, 209)
    line(c, ink, 2, 48, 185, 40, 198)
    oval(c, ink, 50, 175, 5, 4)
    oval(c, ice, 50, 176, 2, 1.7)
    line(c, soft, 2, 42, 183, 48, 181)
    line(c, blue, 1, 16, 171, 24, 189)
    line(c, soft, 2, 19, 145, 34, 170)
    line(c, soft, 2, 25, 170, 39, 186)
    line(c, soft, 1, 42, 188, 23, 213)
    line(c, ice, 1, 45, 177, 49, 174)
    for (let i = 0; i < 5; i++) {
      const n = i * 6
      line(c, soft, 1, 18 + n, 218 - i * 5, 12 + n, 210 - i * 6)
    }
    for (let i = 0; i < 46; i++) {
      const y = 68 + ((i * 29) % 137)
      const x = 6 + Math.floor(Math.sin((y - 39) * 0.015) * ((i * 53) % 32))
      const w = i % 4 === 0 ? 3 : 2
      oval(c, i % 5 ? soft : ice, x, y, w, w * 0.75)
    }
    for (let j = 0; j < 7; j++) {
      const x = 7 + j * 3
      box(c, soft, x, 217 - j * 5, 3, 2)
      box(c, ice, x + 1, 216 - j * 5, 1, 1)
    }
    c.restore()
  }
  path(c, ink, -10, 141, -4, 102, -7, 68, -13, 36, -8, 39, 7, 69, 11, 101, 6, 109)
  path(c, soft, -10, 42, 0, 65, 6, 100, 11, 98, 6, 66)
  line(c, ice, 1, -9, 41, 2, 58)
  path(c, blue, -17, 130, 18, 127, 29, 136, 18, 168, 0, 186, -23, 174)
  path(c, deep, -13, 130, -1, 159, 16, 129, 24, 128, 16, 158, 3, 175, -9, 165, -14, 149)
  line(c, ink, 3, -4, 166, -8, 154)
  line(c, ink, 3, -4, 165, 1, 154)
  path(c, soft, -2, 176, 1, 202, -6, 217, -6, 202)
  box(c, ice, -6, 209, 2, 5)
  for (let i = 0; i < 5; i++) {
    box(c, soft, -4, 180 + 6 * i, 3, 3)
    box(c, ice, -5, 180 + 6 * i, 2, 1)
  }
}
function flukes(c: Ctx, stroke: number) {
  const u = Math.sin(stroke - 0.52)
  c.save()
  c.translate(0, 51)
  c.rotate(0.077 * u)
  c.scale(1, 0.91 - 0.22 * Math.sin(stroke))
  path(c, ink, -13, 1, -7, -38, -9, -79, 8, -79, 7, -38, 13, 1)
  path(c, blue, 0, 1, -4, -38, -8, -79, 6, -79, 6, -38, 11, 1)
  for (const s of flip) {
    c.save()
    c.scale(s, 1)
    c.translate(0, -65)
    c.rotate(0.04 * Math.sin(stroke - 1))
    path(c, ink, -1, 0, 26, -4, 49, -16, 68, -29, 80, -47, 84, -58, 71, -50, 37, -40, 26, -41, 6, -33, 0, -24)
    path(c, s > 0 ? soft : blue, 2, -4, 26, -7, 47, -17, 66, -31, 79, -49, 48, -39, 28, -37, 17, -34, 3, -24)
    path(c, ice, 1, -26, 20, -38, 35, -39, 71, -50, 83, -56, 70, -46, 41, -37, 18, -34)
    for (let i = 0; i < 4; i++) line(c, soft, 1, 8 + i * 12, -30 - i * 2, 4 + i * 12, -23 - i * 2)
    c.restore()
  }
  c.restore()
}
function pectorals(c: Ctx, stroke: number) {
  for (const s of flip) {
    const p = Math.sin(stroke * 0.85 + s * 0.31)
    c.save()
    c.scale(s, 1)
    c.translate(41, 143)
    c.rotate(-0.07 + p * 0.146)
    c.scale(0.83 + 0.12 * p, 1)
    path(
      c,
      ink,
      -6,
      -6,
      47,
      -45,
      72,
      -55,
      89,
      -79,
      124,
      -94,
      124,
      -82,
      111,
      -65,
      107,
      -54,
      83,
      -33,
      79,
      -27,
      50,
      -7,
      23,
      4,
      4,
      13
    )
    path(c, soft, 1, -5, 49, -42, 74, -54, 91, -78, 119, -90, 105, -57, 79, -33, 55, -16, 19, 4, 4, 12)
    path(c, ice, 13, 6, 57, -19, 101, -57, 118, -86, 122, -90, 120, -80, 104, -55, 79, -31, 52, -10, 18, 6)
    for (let j = 0; j < 5; j++) oval(c, j % 2 ? light : soft, 50 + j * 8, -11 - j * 6, 2, 3)
    c.restore()
  }
}
function whale(c: Ctx, t: number, x: number, y: number, scale: number, alpha: number) {
  c.save()
  c.globalAlpha = alpha
  c.translate(Math.round(x), Math.round(y))
  c.rotate(0.123 + Math.sin(t * 0.023) * 0.038)
  c.scale(scale, scale)
  pectorals(c, t * 0.043)
  flukes(c, t * 0.043)
  if (!body) body = plate(148, size, humpback)
  // Refract the silhouette with a small sideways ripple in short slices.
  for (let j = 0; j < size; j += 6) {
    const dx = Math.round(Math.sin(0.13 * t + j * 0.22))
    c.drawImage(body, 0, j, 148, 6, -74 + dx, j, 148, 6)
  }
  c.restore()
}
export function tide(c: Ctx, t: number, reduced: boolean) {
  if (reduced || t < 406 || t > 963) return
  const q = t - 406
  const y = Math.round(q * 1.52 - 288)
  c.save()
  c.beginPath()
  c.rect(138, 0, 364, 360)
  c.clip()
  const alpha = smooth(q / 91) * smooth((556 - q) / 135)
  whale(c, q, 385 - q * 0.084, y, 1, 0.71 * alpha)
  whale(c, q - 17, 260 - q * 0.071, y - 98, 0.49, 0.69 * alpha)
  for (let i = 0; i < 19; i++) {
    const x = 263 + ((i * 71) % 139)
    const v = y + 17 + ((i * 53) % 203)
    const dx = Math.sin(0.063 * t + i * 0.55) * 9
    box(c, '#487e9f4d', x + dx, v, 3 + ((i * 37) % 22), 1)
    if (i % 3 === 0) box(c, '#95f8ea35', x - 24 + dx, v + 2, 28, 1)
  }
  c.restore()
}
