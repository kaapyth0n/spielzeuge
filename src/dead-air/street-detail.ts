import { box, path, blue, dark, white, rose, gold, type Ctx } from './street-art'

// Service floors under the playable collision surface. Trim and colour
// separate solid edges from objects that belong to the background.
function fan(c: Ctx, x: number, y: number, t: number, dir: number, col: string) {
  box(c, dark, x - 16, y - 16, 32, 32)
  for (const u of [-13, 12]) for (const v of [-13, 12]) box(c, '#eeaa81', x + u, y + v, 2, 2)
  for (const [d, color] of [
    [15, '#784572'],
    [14, col],
    [13, dark],
  ] as const) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, d, 0, Math.PI * 2)
    c.fill()
  }
  for (let i = 0; i < 5; i++) {
    const a = dir * (t * 0.041 + i * 1.257),
      u = Math.sin(a),
      v = Math.cos(a)
    path(
      c,
      '#644369',
      x - u * 2,
      y + v * 2,
      x + v * 6 - u * 3,
      y + u * 6 + v * 3,
      x + v * 12,
      y + u * 12,
      x + v * 10 + u * 5,
      y + u * 10 - v * 5
    )
    box(c, col, x + v * 10, y + u * 10, 1, 1)
  }
  box(c, '#ba6b7c', x - 3, y - 3, 6, 6)
  box(c, dark, x - 2, y - 2, 4, 4)
  box(c, white, x - 1, y - 1, 2, 2)
  for (let i = -9; i <= 9; i += 6) box(c, '#251636aa', x - 11, y + i, 22, 1)
}
function vent(c: Ctx, x: number, y: number, w: number, index: number, t: number) {
  box(c, '#070720', x, y, w, 21)
  box(c, '#5c3157', x + 1, y + 1, w - 2, 2)
  for (let u = 2; u < w - 10; u += 10) {
    box(c, '#4e3059', x + u, y + 4, 8, 15)
    for (let i = 0; i < 4; i++)
      box(c, i === 2 && (u + index) % 7 < 5 ? '#b97271' : '#291937', x + u + 1, y + 5 + i * 4, 7, 2)
  }
  for (let i = 0; i < 7; i++) {
    const a = (i * 17 + t) % 69
    box(c, '#c686b41b', x + 8 + i * 2 + Math.cos(a * 0.13) * 5, y + 6 - a * 0.48, 5 + a * 0.09, 4 + a * 0.07)
  }
}
function spout(c: Ctx, x: number, y: number, t: number, night: boolean) {
  if (y > 313) return
  const glow = night ? blue : '#ff9688'
  box(c, dark, x - 5, y - 12, 9, 13)
  box(c, '#733862', x - 3, y - 11, 6, 12)
  box(c, dark, x - 8, y - 4, 17, 5)
  box(c, glow, x - 7, y - 3, 14, 1)
  for (let i = 0; i < 4; i++) {
    const n = (t * 4 + i * 31) % (316 - y)
    box(c, glow + '55', x + i * 2 - 4, y, 2, 314 - y)
    box(c, glow + 'b0', x + i * 2 - 4, y + n, 1, Math.min(314 - y - n, 6))
    const b = (t + i * 7) % 14
    box(c, i % 2 ? white : blue, x + b * (i % 2 ? 1 : -1), 315 - Math.sin(b * 0.22) * 6, 2, 1)
  }
}
export function refinery(c: Ctx, x: number, y: number, w: number, id: number, t: number) {
  const c1 = id > 13 ? '#325273' : '#673367'
  const color = id > 13 ? blue : '#ff9d67'
  const segment = Math.abs(id * 7 + 21) % 5
  for (const n of [16, w - 27]) {
    box(c, '#0b0925', x + n, y + 16, 12, 126)
    box(c, '#9b6681', x + n + 3, y + 18, 5, 118)
    box(c, '#481c4a', x + n + 5, y + 18, 3, 118)
    for (let j = 25; j < 111; j += 15) {
      box(c, '#1b132e', x + n + 1, y + j, 10, 5)
      box(c, c1, x + n + 1, y + j, 10, 1)
    }
  }
  box(c, dark, x + 22, y + 21, w - 44, 14)
  box(c, c1, x + 26, y + 22, w - 52, 6)
  box(c, '#ac6377', x + 28, y + 22, w - 56, 1)
  for (let j = 26; j < w - 45; j += 23) {
    box(c, '#2e1e44', x + j, y + 23, 4, 9)
    box(c, '#ffc998', x + j + 1, y + 24, 2, 1)
    const n = ((t >> 3) + j) % 3
    box(c, n === 1 ? color : '#6e4872', x + j + 8, y + 30, 10, 1)
  }
  for (let u = 34; u < w - 54; u += 34) {
    box(c, dark, x + u, y + 37, 23, 56)
    box(c, '#2d2152', x + u, y + 37, 23, 1)
    for (let i = 0; i < 4; i++) {
      const n = y + 40 + i * 12
      box(c, '#492953', x + u + 2, n, 20, 10)
      box(c, (u + i * 7 + id) % 11 < 6 ? '#a6537e' : '#f8a763', x + u + 3, n + 1, 18, 3)
      for (let d = 0; d < 3; d++) box(c, '#180f35', x + u + 6 + d * 5, n + 1, 1, 9)
    }
  }
  if (y < 268 && segment !== 4) {
    const at = x + (segment % 2 ? w - 48 : 46)
    fan(c, at, y + 51, t, segment % 2 ? -1 : 1, color)
    if (w > 166 && !(id % 3)) fan(c, at + (segment % 2 ? -35 : 35), y + 51, t, 0.57, color)
  }
  for (let n = 0; n < 3; n++) {
    const a = x + 23,
      b = x + w - 18
    c.strokeStyle = ['#090825', '#140b2e', '#5b304d'][n]
    c.lineWidth = n === 2 ? 1 : 3
    c.beginPath()
    c.moveTo(a, y + 19 + n * 3)
    c.bezierCurveTo(a + 25, y + 48 + n * 4, b - 54, y + 54 + n * 6, b, y + 20 + n * 4)
    c.stroke()
  }
  if (id % 3 === 0) spout(c, x + w - 12, y + 29, t, id > 12)
  // Recessed parapets behind the runner. No bright horizontal line at
  // their upper edge, to avoid suggesting a second walkable surface.
  const ledge = segment % 2 ? x + 7 : x + w - 65
  c.save()
  c.globalAlpha = 0.74
  vent(c, ledge, y - 20, 49, segment, t)
  if (id % 2 === 0) {
    const u = x + 35
    for (let i = 0; i < 2; i++) {
      box(c, dark, u + i * 13, y - 36, 10, 37)
      box(c, c1, u + i * 13 + 1, y - 34, 6, 35)
      for (let j = 0; j < 4; j++) box(c, '#c27876', u + i * 13, y - 33 + j * 9, 8, 1)
    }
  }
  c.restore()
}
export function wash(c: Ctx, t: number, scroll: number) {
  const tone = scroll < 1900 ? rose : scroll < 4700 ? '#ab88ed' : blue
  for (let i = 0; i < 8; i++) {
    const u = Math.floor((804 - i * 71 - t * 1.4 - scroll * 1.17) % 713)
    const x = ((u + 713) % 713) - 45,
      y = 321 + Math.round(3 * Math.sin((i + t) * 0.12))
    path(c, '#1f113c', x - 21, y + 8, x - 16, y + 2, x + 4, y - 8, x + 13, y + 1, x + 28, y + 12)
    path(c, tone + 'b3', x - 12, y + 2, x + 5, y - 7, x + 12, y, x + 2, y - 2)
    box(c, white, x + 1, y - 7, 6, 1)
    for (let j = 0; j < 6; j++) {
      const v = (t * 2 + j * 13) % 31
      box(c, j % 2 ? tone : white, x + 6 - v, y - 8 - Math.sin(v * 0.105) * 6, 2, 1)
    }
  }
  for (let i = 0; i < 20; i++) {
    const px = i * 61 - (Math.floor(scroll * 1.21) % 118) - 60
    if (i > 10 || i % 4) continue
    box(c, dark, px - 9, 311, 18, 19)
    box(c, '#402658', px - 6, 308, 13, 22)
    box(c, '#754a68', px - 3, 310, 5, 20)
    box(c, dark, px - 9, 304, 18, 8)
    box(c, tone, px - 8, 306, 16, 2)
    for (let j = 0; j < 3; j++) box(c, dark, px - 7, 313 + j * 5, 14, 2)
    const v = Math.floor(t / 12) % 2
    box(c, v ? white : gold, px - 7, 309, 14, 1)
  }
}
