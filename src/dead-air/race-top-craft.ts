import { paint } from './race-photo'
import { raceCraft } from './race-sport-craft'
import { disk, grad, halo, line, mod, panel, poly, type Ctx } from './race-art'
import { lineX } from './race-branches'
import type { Driver, Race } from './races'

type PointAt = (s: number) => number
const dark = '#080822',
  ice = '#f2fff8',
  gold = '#ffd46c',
  pink = '#ee4a7b'

export function wake(c: Ctx, p: Driver, t: number, xAt: PointAt, yAt: PointAt, half: number) {
  const color = paint(p),
    b = p.branch!
  const dx = (s: number, x: number) => xAt(s) + half * x
  const front = dx(p.s, p.x),
    y = yAt(p.s)
  if (y > 404 || y < -128) return
  const size = half / 115
  const points = [{ s: p.s, x: p.x }, ...b.track].map(({ s, x }) => [dx(s, x), yAt(s) + 10 * size])
  if (points.length < 3) return
  const length = p.rival
    ? Math.min(points.length, p.boost ? 8 : 6)
    : p.boost || p.burst
    ? points.length
    : Math.min(points.length, 8)
  const spread = b.turn ? 0.36 : 0.28
  for (let k = 1; k < length; k++) {
    const [x0, y0] = points[k - 1],
      [x1, y1] = points[k]
    const u = 1 - k / length
    const radius = (8 + k * 2.35) * size
    c.save()
    c.globalAlpha = (p.rival ? 0.46 : 0.75) * u
    poly(c, '#78f6ff77', x0 - radius, y0, x0 + radius, y0, x1 + radius + 2, y1, x1 - radius - 2, y1)
    for (const d of [-1, 1]) {
      const start = x0 + d * radius,
        end = x1 + d * (radius + 2)
      line(c, k % 2 ? '#aaf4ff' : '#76edf6', 1.8, start, y0, end, y1)
      line(c, color, 2, x0 + d * radius * 0.61, y0, x1 + d * radius * 0.64, y1)
      for (let j = 0; j < 3; j++) {
        const q = mod(t * 1.17 + 23 * k + j * 5, 31)
        const x = start + d * spread * q
        line(c, ice, 1.3, x, y0 + j * 2, x + d * 2, y0 + 3 + j * 2)
      }
    }
    c.restore()
  }
  if (b.draft > 9) halo(c, front, y + 5, 39, '#ffec8760')
}

export function craft(c: Ctx, p: Driver, t: number) {
  const color = paint(p),
    b = p.branch!,
    style = p.chassis % 3
  if (p.rival) return raceCraft(c, p, t, color)
  const frame = style === 0 ? '#523963' : style === 1 ? '#465681' : '#652b63'
  const beam = p.boost || p.burst ? 54 : 24
  const width = style === 0 ? 16 : style === 1 ? 19 : 15
  const nose = style === 0 ? -29 : style === 1 ? -24 : -32
  c.save()
  c.scale(1.06, 1.06)
  for (const d of [-1, 1]) {
    const wobble = Math.sin(t * 0.23 + d) * 0.9
    const trail = beam + 5 * wobble
    const jet = grad(c, 13, trail + 10, ice, color + 'e0', color + '00')
    poly(c, jet, d * 4, 11, d * 11, 12, d * 8, trail + 14, d * 6, trail * 0.73)
    line(c, ice, 1, d * 7, 16, d * 8, 13 + trail * 0.62)
    halo(c, 8 * d, 17, 14, color + 'ad')
    // Carbon suspension forks and independently sprung pontoons.
    line(c, dark, 6, d * 4, 2, d * 13, 7, d * 14, 16)
    line(c, frame, 2, d * 3, 2, d * 13, 7, d * 14, 16)
    line(c, ice, 1, d * 6, 2, d * 13, 6)
    line(c, dark, 3, d * 3, -8, d * 11, -5, d * 15, -2)
    line(c, '#dcd7df', 1, d * 3, -9, d * 11, -6, d * 15, -2)
    c.save()
    c.translate(0, wobble)
    const tip = style === 1 ? -13 : style === 2 ? -24 : -20
    poly(c, dark, d * 8, tip, d * (width - 3), tip + 5, d * width, 6, d * (width - 1), 18, d * 11, 17, d * 9, 8)
    poly(
      c,
      frame,
      d * 9,
      tip + 3,
      d * (width - 4),
      tip + 8,
      d * (width - 2),
      5,
      d * (width - 3),
      14,
      d * 12,
      15,
      d * 11,
      7
    )
    poly(c, color, d * 9, tip + 3, d * (width - 3), tip + 11, d * (width - 2), 7, d * 12, 3)
    line(c, ice, 1.2, d * 10, tip + 5, d * (width - 4), tip + 11, d * (width - 3), -0.5)
    if (style === 1) {
      panel(c, d * 14 - 3, 1, 6, 9, dark)
      panel(c, d * 14 - 2, 2, 4, 7, '#ad80a1')
      for (let i = 0; i < 3; i++) panel(c, d * 14 - 2, 3 + i * 2, 4, 1, dark)
    } else if (style === 2) {
      poly(c, color, d * 11, 4, d * 20, 13, d * 12, 10)
      line(c, ice, 1, d * 12, 6, d * 18, 11)
    } else {
      line(c, color, 1.8, d * 14, 4, d * 18, 14, d * 11, 13)
    }
    panel(c, d * 13 - 2, 13, 4, 2, pink)
    panel(c, d * 13 - 1, 13, 2, 1, ice)
    c.restore()
    if (b.turn || p.hit || Math.abs(b.roll) > 0.16) {
      for (let k = 0; k < 8; k++) {
        const n = mod(53 * k + t * 1.34, 26)
        const x = d * (width + n * 0.49)
        line(c, p.hit ? '#ffbd68' : '#fffcddad', 1.5, x, n - 3, x + d * 2, n + 3)
      }
    }
  }
  poly(c, dark, 0, nose - 1, 9, nose + 16, 8, 7, 5, 21, -5, 21, -8, 7, -9, nose + 16)
  const shell = c.createLinearGradient(-7, 0, 9, 0)
  shell.addColorStop(0, frame)
  shell.addColorStop(0.24, color)
  shell.addColorStop(0.4, ice)
  shell.addColorStop(0.51, color)
  shell.addColorStop(0.89, color)
  shell.addColorStop(1, dark)
  poly(c, shell, 0, nose + 2, 7, nose + 17, 6, 7, 4, 16, -4, 16, -6, 7, -7, nose + 17)
  poly(c, dark, 0, -15, 6, -6, 5, 3, 2, 8, -2, 8, -5, 3, -6, -6)
  poly(c, grad(c, -12, 7, '#d1fcff', '#5b6dc3', '#261832'), 0, -13, 4, -6, 3, 2, 0, 5, -4, 0, -4, -7)
  line(c, ice, 0.8, -3, -5, 0, -11, 2, -7)
  disk(c, 0, -1, 2.4, frame)
  panel(c, -2, -2, 4, 1, color)
  panel(c, -4, 10, 8, 7, dark)
  for (let i = 0; i < 3; i++) panel(c, -3, 10 + i * 2, 6, 1, frame)
  panel(c, -3, 16, 6, 1, pink)
  panel(c, -2, nose + 6, 4, 2, ice)
  halo(c, 0, nose + 5, 10, '#bbffffb8')
  if (b.warning || b.guard > 0) {
    const tone = b.guard > 0 ? '#64fff0' : '#ff777a'
    for (let i = 0; i < 2; i++) {
      const y = 22 + i * 5 + Math.sin(t * 0.2) * 1.5
      line(c, dark, 3, -7, y + 3, 0, y, 7, y + 3)
      line(c, tone, 1.8, -7, y + 3, 0, y, 7, y + 3)
    }
  }
  if (b.turn > 0 || b.cool > 59) {
    c.lineWidth = 2
    c.strokeStyle = b.turn >= 8 ? gold : ice
    c.beginPath()
    c.arc(0, 0, 24, Math.PI * 0.2, Math.PI * (0.2 + 0.63 * Math.min(1, b.turn / 8)))
    c.stroke()
  }
  c.restore()
}

export function streams(c: Ctx, race: Race, p: Driver, half: number, xAt: PointAt, yAt: PointAt) {
  for (const q of race.branches!) {
    if (yAt(q.s) < -32 || yAt(q.end) > 407) continue
    const focus = p.branch!.lane === q.id
    const route = []
    for (let j = 0; j <= 16; j++) {
      const s = q.s + ((q.end - q.s) * j) / 16
      const x = xAt(s) + half * lineX(q, s)
      route.push(x, yAt(s))
    }
    line(c, focus ? '#ffab426e' : '#ffb84f2f', half * 0.32, ...route)
    line(c, focus ? '#ffe9a8' : '#ffc769ac', 2, ...route)
    for (let j = 0; j < 4; j++) {
      const s = q.s + (q.end - q.s) * mod(j * 0.25 + race.t * 0.011, 1)
      const x = xAt(s) + half * lineX(q, s),
        y = yAt(s)
      line(c, '#ffdf96d8', 1.6, x - 5, y + 2, x, y - 3, x + 5, y + 2)
    }
    for (let i = 0; i < q.marks.length; i++) {
      const m = q.marks[i],
        x = xAt(m.s) + half * m.x,
        y = yAt(m.s)
      if (y < -30 || y > 390) continue
      const ink = m.claim ? '#b8a5a2' : gold
      c.save()
      c.translate(x, y)
      const scale = half / 124
      c.scale(scale, scale)
      halo(c, 0, 0, 30, m.claim ? '#acadb13f' : '#ffd472a3')
      poly(c, dark, -15, -9, 0, -18, 15, -9, 15, 9, 0, 18, -15, 9)
      line(c, ink, 2, -13, -8, 0, -16, 13, -8, 13, 8, 0, 16, -13, 8, -13, -8)
      poly(c, ink, -2, -10, 5, -10, 0, -1, 7, -1, -3, 11, -1, 3, -7, 3)
      for (let k = 0; k < 3; k++) panel(c, -9 + k * 7, 18, 4, 2, k <= i ? ink : dark)
      c.restore()
    }
  }
}
