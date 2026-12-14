import type { Pos } from './shoot-escort'
import { box, path, text, white, dark, gold, blue, type Ctx } from './street-art'
import { line, flip, glow, smooth } from './shoot-art-light'

const steel = '#6676a0',
  glaze = '#ddeaff',
  base = '#351d43',
  brick = '#872341',
  hot = '#ff284e',
  amber = '#ff9f70',
  peach = '#fff2b5'
type Lock = Pos & {
  high: boolean
  branch?: number
  windows?: number
  slot?: number
  half?: number
  plug?: number
  broken?: number
}

function span(c: Ctx, left: number, right: number, y: number, t: number) {
  const w = right - left
  if (w <= 0) return
  c.save()
  c.beginPath()
  c.rect(left, y - 12, w, 24)
  c.clip()
  c.translate(left, y)
  path(c, dark, -2, -10, w, -10, w, 10, -2, 10)
  box(c, base, 0, -8, w, 16)
  box(c, steel, 0, -8, w, 1)
  for (let j = 0; j < w + 8; j += 13) {
    path(c, brick, j, -7, j + 8, -7, j + 3, 7, j - 5, 7)
    line(c, hot, 1, j - 1, 6, j + 2, -5)
  }
  box(c, dark, 0, -4, w, 9)
  box(c, hot, 0, -3, w, 7)
  box(c, amber, 0, -1, w, 3)
  box(c, white, 0, 0, w, 1)
  for (let i = 0; i < w + 48; i += 48) {
    const u = i - ((t * 2) % 48)
    box(c, peach, u, -2, 14, 4)
    box(c, white, u + 2, -2, 7, 5)
  }
  for (let i = 24; i < w; i += 48) {
    box(c, glaze, i, -8, 3, 1)
    box(c, hot, i, 6, 8, 1)
  }
  c.restore()
}
function guides(c: Ctx, x: number, y: number, r: number, extra: boolean, t: number, windows: number) {
  const passed = !!(windows & (extra ? 2 : 1))
  const color = passed ? '#94ffad' : extra ? gold : blue
  if (!passed) {
    box(c, color + '10', x - r, y + 8, r * 2, 24)
    box(c, color + '08', x - r, y + 32, r * 2, 20)
    for (const s of flip) {
      const u = x + s * r
      box(c, color + '8a', u, y + 36, 1, 7)
      box(c, color + '58', u, y + 45, 1, 5)
      box(c, color + '39', u, y + 54, 1, 3)
    }
  }
  if (windows && !passed) {
    glow(c, x, y, 1.3 * r, 35, color, 0.53)
    for (const s of flip) {
      const u = x + s * (r + 4)
      line(c, color, 2, u, y - 25, u, y + 24)
      box(c, white, u - 1, y - 20, 2, 7)
    }
  }

  for (const s of flip) {
    c.save()
    c.translate(x + s * r, y)
    c.scale(s, 1)
    path(c, dark, 0, -15, 6, -17, 13, -12, 13, 12, 8, 16, 0, 16)
    box(c, steel, 2, -13, 6, 26)
    box(c, base, 6, -9, 5, 17)
    box(c, color, 1, -11, 3, 23)
    box(c, white, 1, -7, 1, 13)
    for (const z of [-11, 9]) box(c, glaze, 6, z, 3, 3)
    path(c, color, 7, -5, 12, -5, 9, 0, 12, 5, 7, 5)
    const k = 3 + Math.round(2 * Math.sin(0.11 * t))
    path(c, dark, -k, -10, -k - 12, 0, -k, 10)
    path(c, color, -k - 2, -6, -k - 9, 0, -k - 2, 6)
    box(c, color, 0, 18, 1, 8)
    box(c, color + '97', 0, 29, 1, 5)
    glow(c, 2, 0, 10, 26, color, 0.45)
    c.restore()
  }
  if (passed) {
    path(c, dark, x - 12, y - 11, x, y - 14, x + 12, y - 11, x + 12, y + 4, x, y + 12, x - 12, y + 4)
    path(c, color, x - 9, y - 1, x - 6, y - 4, x - 2, y, x + 7, y - 9, x + 10, y - 6, x - 2, y + 7)
  } else if (extra) {
    text(c, '×3', x, y - 20, gold, 13)
    path(c, dark, x - 6, y - 2, x, y - 9, x + 6, y - 2, x, y + 5)
    path(c, peach, x - 4, y - 2, x, y - 6, x + 4, y - 2, x, y + 2)
  } else {
    path(c, dark, x - 9, y - 7, x, y - 3, x + 9, y - 7, x, y + 8)
    path(c, blue, x - 7, y - 5, x, y - 2, x + 7, y - 5, x, y + 5)
  }
}
export function lock(c: Ctx, g: Lock, tick: number, reduced: boolean) {
  const t = reduced ? 0 : tick
  const y = Math.round(g.y)
  const gaps = [{ x: Math.round(g.x), r: g.half ?? 56, extra: false }]
  if (g.branch !== undefined) gaps.push({ x: Math.round(g.branch), r: g.slot ?? 30, extra: true })
  gaps.sort((a, b) => a.x - b.x)
  let end = 137
  for (const gap of gaps) {
    span(c, end, gap.x - gap.r, y, t)
    end = gap.x + gap.r
  }
  span(c, end, 502, y, t)
  for (const gap of gaps) guides(c, gap.x, y, gap.r, gap.extra, t, g.windows ?? 0)
}
function socket(c: Ctx, y: number, t: number) {
  glow(c, 0, y, 26, 27, gold, 0.83)
  path(c, dark, -17, y - 5, -11, y - 15, 11, y - 15, 17, y - 5, 17, y + 5, 10, y + 15, -10, y + 15, -17, y + 5)
  path(c, gold, -15, y - 4, -9, y - 13, 9, y - 13, 15, y - 4, 15, y + 4, 9, y + 13, -9, y + 13, -15, y + 4)
  path(c, '#311339', -12, y - 4, -8, y - 10, 8, y - 10, 12, y - 4, 12, y + 4, 7, y + 10, -7, y + 10, -12, y + 4)
  text(c, '×4', 0, y, peach, 14)
  const dx = 1 + Math.round(Math.sin(0.16 * t) * 2)
  for (let j = 0; j < 2; j++) {
    const x = -21 - j * 8 + dx
    path(c, dark, x - 6, y - 7, x + 2, y, x - 6, y + 7)
    path(c, gold, x - 5, y - 5, x, y, x - 5, y + 5)
  }
}
function snap(c: Ctx, g: Lock, age: number, reduced: boolean) {
  const p = smooth(age / 24)
  c.save()
  c.globalAlpha = 1 - p
  const y = g.plug ?? 248
  const n = g.high ? 12 : 3
  for (let j = 0; j < n; j++) {
    const lift = reduced ? 0 : -(0.27 + j * 0.08) * age
    const x = (((j * 7) % 5) - 3) * (reduced ? 0 : age * 0.64)
    const v = y - 8 - j * 20 + lift
    c.save()
    c.translate(x, v)
    if (!reduced) c.rotate(age * (0.07 - 0.02 * (j % 6)))
    path(c, dark, -12, -12, 6, -9, 12, -2, 8, 8, -7, 5)
    path(c, steel, -10, -9, 3, -7, 7, -1, 3, 2, -8, 1)
    box(c, glaze, -8, -7, 9, 2)
    box(c, blue, -5, 3, 6, 2)
    c.restore()
  }
  const radius = 8 + 34 * p
  glow(c, 0, y, 32, 28, blue, 0.77)
  c.lineWidth = 2
  c.strokeStyle = blue
  c.beginPath()
  c.arc(0, y, radius, 0, 2 * Math.PI)
  c.stroke()
  c.restore()
}
export function shutter(c: Ctx, g: Lock, tick: number, reduced: boolean, deck?: number) {
  const t = reduced ? 0 : tick
  c.save()
  c.translate(Math.round(g.x), 0)
  if (g.broken !== undefined && g.broken > 0) {
    if (tick - g.broken < 24) snap(c, g, tick - g.broken, reduced)
    c.restore()
    return
  }
  const locked = g.plug !== undefined
  if (g.high) {
    if (deck !== undefined) {
      c.beginPath()
      c.rect(-60, 0, 120, deck - 68)
      c.rect(-60, deck + 6, 120, 283 - deck)
      c.clip()
    }
    box(c, dark, -12, 0, 24, 246)
    box(c, base, -9, 0, 18, 245)
    for (const s of flip) {
      box(c, steel, s === 1 ? 10 : -11, 0, 1, 243)
      box(c, hot, s === 1 ? 8 : -9, 0, 1, 243)
    }
    for (let j = 20; j < 223; j += 21) {
      path(c, brick, -8, j - 4, 0, j + 2, 8, j - 4, 8, j + 4, 0, j + 10, -8, j + 4)
      path(c, hot, -8, j - 5, 0, j, 8, j - 5, 8, j + 1, 0, j + 6, -8, j + 1)
      if ((Math.floor(j / 21) + 4 - (Math.floor(t / 7) % 4)) % 4 === 0) line(c, amber, 1, -7, j - 4, 0, j + 1)
      for (const s of flip) box(c, glaze, s * 9, j + 6, 2, 2)
    }
    path(c, dark, -15, 215, 15, 215, 18, 223, 13, 246, -13, 246, -18, 223)
    box(c, brick, -14, 219, 28, 22)
    box(c, hot, -14, 243, 29, 3)
    box(c, white, -11, 243, 22, 1)
    text(c, '↓', 0, locked ? 225 : 230, peach, 18)
    if (!locked) {
      box(c, '#52fff476', -14, 251, 29, 1)
      path(c, blue, -4, 254, 0, 259, 4, 254, 0, 262)
    }
  } else {
    path(c, dark, -15, 282, -14, 242, -10, 237, 10, 237, 14, 242, 15, 282)
    box(c, brick, -12, 241, 24, 40)
    for (let k = 0; k < 4; k++) {
      const y = 243 + k * 9
      box(c, dark, -12, y, 24, 9)
      box(c, hot, -10, y + 1, 20, 5)
      box(c, amber, -7, y + 1, 14, 1)
      box(c, peach, -9, y + 3, 2, 2)
    }
    box(c, hot, -19, 275, 38, 7)
    box(c, dark, -15, 277, 30, 3)
    text(c, 'B ↑', 0, locked ? 221 : 225, peach, 14)
    for (let j = 0; j < 2; j++) {
      const y = locked ? 203 - j * 7 : 207 - j * 7
      path(c, blue, -5, y, 0, y - 4, 5, y, 5, y + 3, 0, y - 1, -5, y + 3)
    }
  }
  if (g.plug !== undefined) socket(c, g.plug, t)
  c.restore()
}

// Salvage cups use flat tops and clipped corners. A threat is always a
// circle, a route uses inward arrows and a beacon is always a diamond.
export function salvage(c: Ctx, p: Pos & { heal: boolean }, t: number, reduced: boolean) {
  const color = p.heal ? '#5affaa' : '#ffe582'
  const shade = p.heal ? '#23655b' : '#9d5739'
  const u = reduced ? 0 : Math.sin(0.14 * t + p.x * 0.03)
  c.save()
  c.translate(Math.round(p.x), Math.round(p.y))
  glow(c, 0, 0, 27, 24, color, 0.41 + 0.16 * u)
  path(c, dark, -8, -12, 8, -12, 13, -7, 13, 7, 9, 12, -9, 12, -13, 7, -13, -7)
  path(c, shade, -7, -10, 7, -10, 11, -6, 11, 7, 8, 10, -8, 10, -11, 7, -11, -6)
  path(c, color, -7, -10, 7, -10, 10, -7, 10, 4, 7, 8, -7, 8, -10, 4, -10, -7)
  box(c, white, -6, -10, 12, 2)
  box(c, white, -9, -6, 2, 4)
  box(c, shade, -7, 8, 14, 2)
  box(c, dark, -6, 8, 12, 2)
  for (let j = 0; j < 3; j++) box(c, color, -5 + j * 4, 8, 2, 1)
  if (p.heal) {
    box(c, dark, -2, -7, 4, 12)
    box(c, dark, -6, -3, 12, 4)
  } else {
    c.font = 'bold 12px "IBM Plex Mono",monospace'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = dark
    c.fillText('×3', 0, -1)
  }
  if (!reduced && u > 0.55) {
    const h = Math.round((u - 0.55) * 10)
    box(c, white, 8 - h, -9, h * 2 + 1, 1)
    box(c, white, 8, -9 - h, 1, h * 2 + 1)
  }
  c.restore()
}
