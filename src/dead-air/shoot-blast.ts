import { rng } from './engine'
import { box, clamp, dark, gold, path, white, type Ctx } from './street-art'
import type { Pos } from './shoot-escort'

const tau = Math.PI * 2
const sat = (n: number) => clamp(n, 0, 1)
export function smooth(n: number) {
  const x = sat(n)
  return x * x * (3 - 2 * x)
}

const dice = rng(57919)
// Freeze the geometry. A renderer may show every tick, skip ticks, or render
// the same instant more than once without moving the next shard.
const frags = Array.from({ length: 94 }, (_, i) => {
  const a = dice() * tau,
    v = 2.1 + dice() * 8.9
  return {
    vx: Math.cos(a) * v,
    vy: Math.sin(a) * v * 0.78 - 1.6,
    spin: dice() * 0.45 - 0.24,
    delay: dice() * 6,
    w: 1 + Math.floor(dice() * 3),
    h: i % 6 === 0 ? 7 : 2,
    life: 18 + dice() * 38,
  }
})
const curls = Array.from({ length: 17 }, (_, i) => {
  const a = (tau * (i % 9)) / 9 + Math.floor(i / 9) * 0.35
  return { x: Math.cos(a), y: Math.sin(a), bias: dice(), life: 32 + dice() * 31, span: 9 + dice() * 16 }
})
function shard(c: Ctx, x: number, y: number, n: number, a: number, w: number, h: number) {
  c.save()
  c.translate(Math.round(x), Math.round(y))
  c.rotate(a)
  box(c, dark, -w, -h, 2 * w + 2, 2 * h + 1)
  box(c, n < 25 ? '#cc524a' : '#5f4b77', -w + 1, -h + 1, w + 1, h * 2 - 1)
  box(c, n < 14 ? white : gold, -w + 1, -h + 1, 1, h + 1)
  c.restore()
}

function splinters(c: Ctx, t: number, ox: number, oy: number, m: number, strong: boolean, water: boolean) {
  const k = strong ? frags.length : 32
  for (let j = 0; j < k; j++) {
    const p = frags[j],
      n = t - p.delay
    if (n < 0 || n > p.life) continue
    const x = ox + p.vx * m * n
    let y = oy + (p.vy * n + 0.092 * n * n) * m
    if (!water && y > 282) {
      y = 282 - (y - 282) * 0.142
      if (n > 31) continue
    }
    if (j % 6 === 0) shard(c, x, y, n, p.spin * n, p.w, p.h)
    else {
      const h = (1 - n / p.life) * m,
        dx = p.vx * h * 1.72,
        dy = (p.vy + 0.184 * n) * h * 1.72
      path(c, n < 17 ? '#ff8b38' : '#f55a62', x - dx, y - dy, x + p.w, y, x, y + p.w)
      box(c, n < 15 ? white : gold, x, y, n < 22 ? 2 : 1, 2)
    }
  }
}

// Jagged cel contours in two-pixel steps. Draw the shadow and rim first;
// the luminous parts of the plume cool from the outside in.
function cloud(c: Ctx, col: string, x: number, y: number, r: number, seed: number) {
  if (r < 1) return
  c.fillStyle = col
  c.beginPath()
  for (let j = 0; j < 16; j++) {
    const a = (j * tau) / 16
    const d = r * (0.94 + 0.087 * Math.sin(j * 7.8 + seed) + 0.072 * Math.cos(j * 2.7 + seed))
    const u = Math.round((x + Math.cos(a) * d) / 2) * 2,
      v = Math.round((y + Math.sin(a) * d) / 2) * 2
    if (!j) c.moveTo(u, v)
    else c.lineTo(u, v)
  }
  c.closePath()
  c.fill()
}

function plume(c: Ctx, x: number, y: number, r: number, heat: number, seed: number) {
  const a = heat > 0.38,
    b = heat > 0.67
  cloud(c, a ? '#951e4d' : '#140e29', x, y, r + 2, seed)
  cloud(c, a ? '#ff4933' : '#342043', x, y - 2, r, seed)
  cloud(c, a ? '#ff9b36' : heat > 0.22 ? '#993556' : '#533054', x + r * 0.1, y - r * 0.27, r * 0.78, seed)
  cloud(c, b ? '#fff5b0' : a ? '#ffcc58' : '#281839', x - r * 0.02, y + r * 0.21, r * 0.74, seed + 3)
  if (heat > 0.28) cloud(c, b ? '#fffde6' : '#ff7134', x + r * 0.21, y + r * 0.28, r * heat * 0.65, seed)
}

export function halo(c: Ctx, x: number, y: number, r: number, amp: number, blue = false) {
  if (amp < 0.01 || r < 1) return
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, blue ? '#50faff' : '#ffe094')
  g.addColorStop(0.38, blue ? '#31ceff89' : '#f54e4269')
  g.addColorStop(1, blue ? '#15108300' : '#e3265e00')
  c.save()
  c.globalCompositeOperation = 'lighter'
  c.globalAlpha *= sat(amp)
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
  c.restore()
}

export function corona(c: Ctx, pos: Pos, t: number, scale: number) {
  const { x, y } = pos
  c.save()
  c.translate(Math.round(x), Math.round(y))
  for (let i = 0; i < 15; i++) {
    const k = i % 2 ? 1 : 0.4
    c.rotate(tau / 15)
    const r = (53 + Math.sin(i * 31.1 + t * 0.13) * 19) * scale * k
    path(c, '#ffb545', 0, -6 * scale, r, 0, 0, 6 * scale)
    path(c, white, 0, -3 * scale, r * 0.73, 0, 0, 3 * scale)
  }
  c.restore()
}

export function shock(c: Ctx, pos: Pos, t: number, scale: number, water: boolean, reduced: boolean) {
  if (t < 0 || t > 84) return
  const { x, y } = pos,
    big = scale > 0.81
  const rise = 1 - Math.exp(-0.132 * t),
    dist = scale * rise
  const step = Math.floor(t * 0.34)
  c.save()
  if (t < 28) {
    const life = sat(1 - t / 28)
    const r = (4 + t * (big ? 9 : 5)) * scale
    c.save()
    c.globalAlpha *= life
    c.strokeStyle = water ? '#9cfdf5' : '#ffd489'
    c.lineWidth = 1 + life * 3
    c.beginPath()
    c.ellipse(x, y, r, r * (water ? 0.73 : 0.51), -0.08, 0, tau)
    c.stroke()
    box(c, '#ffc079', x - r * 1.25, y - 1, r * 2.5, 2)
    c.restore()
  }
  if (t < 18) corona(c, pos, t, scale * (0.8 + rise) * (1 - smooth(t / 18)))
  for (let j = 0; j < (big ? 17 : 8); j++) {
    const p = curls[j],
      n = t - p.bias * 6
    if (n < 0 || n > p.life + 17) continue
    const age = n / p.life,
      heat = 1 - age
    const r = p.span * scale * (0.27 + rise) * (1 - smooth(age - 0.25))
    const u = x + p.x * dist * (j > 8 ? 22 : 47) + (water ? -0.26 : -0.57) * n
    const v = y + p.y * dist * (j > 8 ? 16 : 36) - 0.011 * n * n
    plume(c, u, v, r, heat, step * 0.39 + j)
  }
  const f = 1 - smooth((t - 8) / 31)
  if (f > 0.01) {
    cloud(c, '#ff4829', x, y, scale * (17 + rise * 37) * f, step)
    cloud(c, '#ffb83c', x, y - 4, scale * (12 + rise * 36) * f, step * 1.1)
    cloud(c, '#fffada', x, y - 5, scale * (12 + rise * 30) * f * f, step * 1.15)
    halo(c, x, y, 184 * scale, f * (reduced ? 0.28 : 0.63))
  }
  if (t < 14 && !reduced) {
    const d = scale * (1 - t / 14),
      w = 157 * d
    path(c, '#ffb2439a', x - w * 1.4, y, x, y - 18 * d, x + w * 1.4, y, x, y + 18 * d)
    path(c, white, x - w, y, x, y - 6 * d, x + w, y, x, y + 6 * d)
  }
  splinters(c, t, x, y, scale, big, water)
  c.restore()
}

export function spray(c: Ctx, x: number, y: number, t: number, scale: number) {
  if (t < 0 || t > 71) return
  c.save()
  c.translate(Math.round(x), Math.round(y))
  c.scale(scale, scale)
  const spread = 1 - Math.exp(-t * 0.14)
  for (let j = 0; j < 3; j++) {
    const r = t - j * 7
    if (r < 0) continue
    c.globalAlpha = 1 - smooth(r / 51)
    c.strokeStyle = j ? '#47bcfd' : '#aefffc'
    c.lineWidth = j ? 1 : 2
    c.beginPath()
    c.ellipse(0, 0, 13 + r * 2, 4 + r * 0.55, 0, 0, tau)
    c.stroke()
  }
  c.globalAlpha = 1
  for (const d of [-1, 1]) {
    c.save()
    c.scale(d, 1)
    const h = spread * (1 - smooth(t / 34))
    if (h > 0.01) {
      path(
        c,
        '#88faff',
        -3,
        0,
        4,
        -42 * h,
        7,
        -23 * h,
        18,
        -55 * h,
        15,
        -26 * h,
        34,
        -39 * h,
        22,
        -18 * h,
        51,
        -28 * h,
        27,
        3,
        9,
        7
      )
      path(
        c,
        white,
        -2,
        2,
        2,
        -23 * h,
        8,
        -11 * h,
        17,
        -32 * h,
        13,
        -12 * h,
        31,
        -22 * h,
        21,
        -4 * h,
        35,
        -8 * h,
        18,
        3
      )
    }
    for (let j = 0; j < 19; j++) {
      const v = frags[j],
        k = t - v.delay
      if (k < 0) continue
      const u = k * (1 + Math.abs(v.vx) * 0.31),
        z = (0.127 * k - 1.9 - Math.abs(v.vy) * 0.38) * k
      if (z < 2) box(c, j % 2 ? '#8efdff' : white, u, z, v.w, 4)
    }
    c.restore()
  }
  c.restore()
}
