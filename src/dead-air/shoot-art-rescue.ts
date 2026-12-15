import { path, box, white, blue, gold, dark, type Ctx } from './street-art'
import { flip, line, oval, glow } from './shoot-art-light'
import type { Pos } from './shoot-escort'

const mint = '#7fffb0',
  steel = '#827ba6',
  bone = '#c3ceda',
  ink = '#1f2043',
  deep = '#18142e'
const trim = ['#bf475c', '#12808e', '#8548af']
const edge = ['#ffac80', '#aad4e1', '#d4abe3']

function jet(c: Ctx, x: number, y: number, t: number, id: number) {
  c.save()
  c.translate(x, y)
  // Two suspended levitation pods with independent vanes.
  path(c, dark, -40, 0, -13, -5, 20, -3, 44, 0, 45, 7, 30, 16, -24, 14)
  path(c, ink, -33, 1, -11, -4, 27, -1, 41, 5, 28, 12, -22, 13)
  path(c, steel, -33, -2, -9, -3, 25, 0, 39, 4, 36, 6, -21, 6)
  path(c, trim[id], -18, -1, 29, 2, 34, 4, -21, 4)
  for (let j = 0; j < 5; j++) {
    const u = -14 + j * 6
    path(c, dark, u, 4, u + 4, 4, u + 1, 11, u - 3, 11)
    box(c, j === Math.floor(t / 5) % 5 ? white : blue, u, 6, 2, 3)
  }
  line(c, bone, 1, -35, 0, 22, 0)
  box(c, dark, 17, 5, 17, 7)
  box(c, gold, 19, 6, 12, 2)
  box(c, white, 20, 7, 4, 1)
  box(c, dark, 40, -1, 6, 8)
  box(c, blue, 42, 1, 2, 4)
  glow(c, 43, 4, 22, 7, blue, 0.59)
  for (let i = 0; i < 2; i++) {
    const n = 6 + Math.round(9 * Math.abs(Math.sin(0.51 * t + x + i)))
    box(c, i ? white : blue, 44, 2 + i * 2, n, 1)
  }
  c.restore()
}

export function suspension(c: Ctx, id: number, t: number, occupied: boolean) {
  const paint = trim[id],
    sun = edge[id],
    lit = occupied ? mint : '#67b3a5'
  const bob = Math.round(Math.sin(0.09 * t + id) * 1.3)
  c.save()
  for (const x of [57, 260]) {
    for (const s of flip) {
      const u = x + s * 16
      line(c, dark, 6, u, 4, x + s * 22, 16 + bob)
      line(c, steel, 2, u, 6, x + s * 22, 15 + bob)
      line(c, bone, 1, u, 6, x + s * 22, 15 + bob)
    }
    jet(c, x, 11 + bob, t, id)
  }
  path(c, dark, -8, 2, 0, -3, 323, -3, 333, 7, 329, 12, 242, 14, 174, 11, 166, 19, 128, 19, 122, 14, 21, 14)
  path(c, paint, -4, 1, 320, 0, 328, 8, 325, 10, 234, 10, 166, 9, 159, 16, 130, 16, 123, 10, 14, 10)
  path(c, bone, -2, 3, 121, 3, 129, 8, 6, 6)
  box(c, ink, 117, 6, 65, 6)
  for (let k = 0; k < 8; k++) {
    const x = k * 40 + 2
    path(c, ink, x + 4, 4, x + 33, 4, x + 28, 11, x + 10, 11)
    path(c, '#494768', x + 6, 4, x + 28, 4, x + 24, 8, x + 11, 8)
    box(c, sun, x + 3, 4, 21, 1)
    box(c, dark, x + 31, 3, 5, 6)
    box(c, steel, x + 31, 5, 4, 3)
    box(c, gold, x + 31, 5, 4, 1)
    box(c, lit, x, 0, 38, 3)
    box(c, '#e4fbea', x + 3, 0, 20, 1)
    for (let i = 0; i < 3; i++) box(c, deep, x + 9 + i * 5, 6, 3, 3)
  }
  for (let j = 0; j < 7; j++) {
    const x = 127 + j * 6
    box(c, dark, x, 10, 4, 6)
    box(c, sun, x + 1, 11, 2, 3)
  }
  for (const x of [81, 268]) {
    const y = Math.round(Math.sin(t * 0.12) * 2)
    path(c, dark, x - 12, -1, x - 10, -20, x + 9, -20, x + 12, -1)
    box(c, ink, x - 8, -18, 16, 17)
    glow(c, x, -10, 16, 13, mint, occupied ? 0.53 : 0.29)
    path(c, mint, x - 7, -7 + y, x, -14 + y, x + 7, -7 + y, x + 7, -4 + y, x, -10 + y, x - 7, -4 + y)
    box(c, bone, x - 10, -2, 19, 1)
  }
  box(c, blue, 326, 2, 4, 7)
  glow(c, 326, 6, 16, 12, blue, 0.66)
  box(c, white, 327, 3, 2, 4)
  glow(c, 6, 5, 21, 9, mint, 0.87)
  box(c, white, 1, 2, 11, 2)
  c.restore()
}

// The cargo lighter has a square bow and two racks of strapped containers.
// Its transponder and the guard cell use the same sockets as the launch.
function pontoon(c: Ctx, time: number, side: string) {
  path(c, dark, -1, -30, 17, -30, 27, -21, 27, 24, 20, 32, 7, 32, 1, 24)
  path(c, side, -1, -28, 15, -28, 25, -19, 25, 24, 18, 30, 9, 30, 0, 23)
  path(c, ink, 0, -24, 13, -24, 23, -16, 23, 21, 16, 26, 0, 22)
  line(c, bone, 2, 0, -27, 15, -27)
  for (let j = 0; j < 3; j++) {
    const y = -17 + j * 13
    box(c, dark, 11, y, 15, 13)
    box(c, j === 1 ? '#975259' : '#b45d39', 12, y + 1, 11, 11)
    box(c, gold, 12, y + 1, 11, 2)
    for (let x = 13; x < 23; x += 4) box(c, '#6c3445', x, y + 4, 2, 7)
    box(c, '#ff9d59', 13, y + 7, 10, 1)
    box(c, side, 24, y + 3, 2, 8)
  }
  box(c, dark, 8, 21, 14, 11)
  box(c, side, 9, 22, 12, 5)
  box(c, gold, 10, 24, 10, 2)
  box(c, blue, 10, 29, 10, 3)
  path(c, blue + '6f', 10, 32, 15, 45 + Math.sin(time * 0.34) * 3, 20, 32)
  box(c, white, 12, 30, 6, 3)
  glow(c, 15, 32, 10, 16, blue, 0.65)
  box(c, dark, 16, -29, 6, 9)
  box(c, gold, 17, -28, 4, 6)
  box(c, white, 18, -28, 2, 3)
}

export function ferry(c: Ctx, q: Pos & { kind: string; cell?: number; flash?: number }, time: number, tint: string) {
  const hit = (q.flash ?? 0) % 6 > 2
  const lit = !!q.cell
  const side = hit ? white : steel
  oval(c, '#05061ca8', 1, 5, 22, 35)
  if (lit) {
    c.save()
    c.strokeStyle = gold
    c.lineWidth = 2
    for (let j = 0; j < 8; j++) {
      const a = j * Math.PI * 0.25 + time * 0.027
      c.beginPath()
      c.arc(0, 0, 38, a, a + 0.42)
      c.stroke()
    }
    c.restore()
    glow(c, 0, 2, 53, 60, gold, 0.3)
  }
  for (const s of flip) {
    c.save()
    c.scale(s, 1)
    for (let j = 0; j < 15; j++) {
      const age = (j * 5 + Math.round(time * 1.42)) % 67
      const u = 15 + age * 0.24 + Math.sin(j * 0.79 + time * 0.06) * 4
      box(c, j % 3 ? '#7cece876' : '#9ddefe91', u, 11 + age, 1 + (j % 4), 1 + (j % 2))
    }
    if (q.kind === 'jet') {
      pontoon(c, time, side)
      c.restore()
      continue
    }
    path(c, dark, 0, -36, 8, -31, 17, -15, 21, 5, 17, 27, 8, 32, 0, 29)
    path(c, side, 0, -33, 5, -30, 14, -14, 18, 4, 14, 26, 6, 28, 0, 24)
    path(c, bone, 0, -30, 8, -22, 15, -9, 10, -10)
    path(c, ink, 0, -27, 8, -22, 14, -8, 14, 23, 0, 25)
    box(c, side, 1, -15, 10, 36)
    path(c, tint, 6, -28, 16, -11, 15, 12, 12, 0, 10, -14)
    line(c, white, 1, 6, -27, 13, -14)
    box(c, dark, 15, -3, 5, 23)
    box(c, steel, 16, 0, 3, 17)
    box(c, white, 16, 1, 1, 6)
    box(c, tint, 16, 9, 2, 6)
    box(c, dark, 3, 15, 10, 18)
    box(c, steel, 5, 17, 7, 11)
    box(c, ink, 4, 20, 7, 9)
    for (let j = 0; j < 3; j++) box(c, tint, 5, 20 + j * 3, 5, 1)
    box(c, blue, 5, 29, 6, 4)
    box(c, white, 6, 30, 4, 1)
    glow(c, 8, 32, 9, 18, blue, 0.82)
    path(c, blue + '76', 4, 33, 8, 47 + 4 * Math.sin(time * 0.67), 11, 33)
    path(c, white, 6, 32, 8, 38, 10, 32)
    box(c, deep, 13, 12, 3, 10)
    box(c, tint, 14, 14, 1, 5)
    box(c, white, 10, -16, 3, 4)
    c.restore()
  }
  path(c, dark, -9, -19, -4, -24, 4, -24, 9, -19, 8, -13, -8, -13)
  path(c, '#1b5872', -7, -18, -3, -22, 3, -22, 7, -18, 6, -15, -6, -15)
  box(c, '#ecffff', -4, -21, 8, 2)
  box(c, blue, -6, -18, 5, 1)
  box(c, deep, -1, -21, 2, 6)
  box(c, deep, -9, 8, 18, 11)
  for (let j = 0; j < 3; j++) box(c, j === 0 ? bone : steel, -6, 9 + j * 3, 12, 2)
  if (lit) {
    glow(c, 0, 12, 17, 18, gold)
    path(c, dark, 0, 1, 4, 8, 11, 12, 4, 16, 0, 23, -4, 16, -11, 12, -4, 8)
    path(c, gold, 0, 3, 2, 10, 9, 12, 2, 14, 0, 21, -2, 14, -9, 12, -2, 10)
    box(c, white, -1, 10, 2, 5)
  }
  box(c, dark, -11, -12, 22, 20)
  box(c, tint, -8, -12, 15, 1)
  box(c, white, -7, -12, 4, 1)
}

export function hook(c: Ctx, t: number, free: boolean, taken: boolean) {
  const lit = taken ? gold : mint
  glow(c, 0, 0, 25, 22, lit, 0.31)
  for (const s of flip) {
    c.save()
    c.scale(s, 1)
    path(c, dark, 4, -3, 9, -8, 13, -8, 18, -6, 19, 2, 13, 7, 8, 6)
    box(c, steel, 8, -5, 9, 8)
    box(c, mint, 10, -4, 7, 5)
    box(c, deep, 12, -2, 6, 6)
    box(c, bone, 13, -2, 3, 1)
    box(c, dark, 12, -13, 3, 10)
    const l = 4 + Math.floor(4 * Math.abs(Math.sin(t * 0.74)))
    box(c, ink, 12 - l, -12, 2 * l + 1, 4)
    box(c, bone, 12 - l, -11, 2 * l, 1)
    box(c, white, 13 - l, -11, 3, 1)
    box(c, lit, 11, -10, 5, 1)
    path(c, blue, 12, 4, 17, 4, 14, 9 + Math.sin(t * 0.6) * 3)
    box(c, white, 13, 4, 3, 2)
    path(c, dark, 4, 6, 9, 8, 11, 11, 6, 13)
    box(c, steel, 6, 8, 3, 3)
    c.restore()
  }
  path(c, dark, -11, -6, -5, -11, 5, -11, 11, -6, 10, 7, 7, 10, -7, 10, -11, 6)
  path(c, lit, -9, -5, -5, -9, 5, -9, 9, -5, 8, 7, -8, 7)
  box(c, white, -4, -9, 7, 1)
  box(c, deep, -8, -5, 16, 10)
  box(c, '#143347', -7, -4, 14, 7)
  const blink = t % 127 > 120
  for (const s of flip) {
    box(c, white, 4 * s - 1, -2, 2, blink ? 1 : 4)
    box(c, '#e27b77', 5 * s - 1, 2, 3, 1)
  }
  if (!free) path(c, mint, -3, 0, 0, 2, 3, 0, 1, 3, -1, 3)
  box(c, gold, -3, 6, 6, 2)
}

export function harrier(c: Ctx, t: number, flash: number, hp: number, age: number) {
  const red = flash ? white : '#ff3463',
    clamp = age > 65 ? 0 : Math.round(3 + Math.sin(t * 0.3) * 2)
  for (const s of flip) {
    c.save()
    c.scale(s, 1)
    path(c, dark, 0, -14, 8, -12, 15, -17, 18, -5, 16, 7, 8, 13, 4, 10, 1, 15)
    path(c, red, 4, -10, 9, -9, 14, -13, 15, -6, 13, 2, 9, 6, 5, 3)
    line(c, white, 1, 10, -8, 14, -12)
    path(c, '#9b2861', 4, 4, 10, 3, 6, 10, 2, 10)
    box(c, ink, 8, -6, 6, 8)
    box(c, red, 9, -5, 4, 4)
    box(c, white, 10, -5, 2, 1)
    c.translate(clamp, 0)
    path(c, dark, 7, 1, 14, 1, 15, 7, 10, 13, 5, 16, 7, 8)
    path(c, '#e58492', 9, 2, 13, 3, 13, 7, 8, 13, 10, 7)
    line(c, white, 1, 11, 5, 9, 11)
    c.restore()
  }
  oval(c, dark, 0, 0, 10, 12)
  oval(c, '#a41d49', 0, 0, 7, 9)
  glow(c, 0, 0, 15, 16, red, 0.72)
  for (let j = 0; j < hp; j++) box(c, red, -7 + j * 5, -17, 4, 2)
}
