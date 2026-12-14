import type { Pos } from './shoot-escort'
import { box, path, text, white, dark, gold, type Ctx } from './street-art'
import { flip, glow, line, oval, smooth } from './shoot-art-light'

const steel = '#54628c',
  plum = '#34234f',
  iris = '#667ca1',
  cold = '#accbdc',
  red = '#f92e55',
  pink = '#ff7081',
  lemon = '#ffe19b',
  flare = '#fff8ba'
export type DroneArt = Pos & {
  age: number
  type: number
  aim: number
  wind: number
  hit: number
  hp: number
  lane?: number
}
type Streak = Pos & { dx: number; dy: number; owner: number; charged?: boolean }
type Fall = Pos & { tick: number; type: number }
type Arrival = Pos & { due: number; type: number; lane?: number }
const enemyColor = [pink, '#ffb34b', '#df81ff']

export function entrance(c: Ctx, items: Arrival[] | undefined, t: number, fly: boolean) {
  if (!items) return
  for (const a of items) {
    const left = a.due - t
    if (left <= 0 || left > 55) continue
    const x = fly ? Math.max(145, Math.min(495, a.x)) : 628
    const y = fly ? 43 : Math.max(45, Math.min(309, a.y))
    const hue = enemyColor[a.type] || pink
    c.save()
    c.translate(Math.round(x), Math.round(y))
    if (fly) c.rotate(Math.PI * 0.5)
    else c.scale(-1, 1)
    // Progress empties toward the incoming vehicle, never toward a player.
    const h = Math.round(9 * Math.min(1, left / 42))
    path(c, dark, -10, -10, -1, -10, 11, 0, -1, 10, -10, 10, -5, 0)
    path(c, hue, -8, -8, -3, -8, 6, 0, -3, 8, -8, 8, 2, 0)
    if (left < 15) path(c, white, -9, -5, -4, 0, -9, 5)
    box(c, hue, 8, -h, 2, h * 2)
    c.restore()
  }
}

export function marker(c: Ctx, d: DroneArt, fly: boolean, tick: number, reduced: boolean) {
  if (d.wind <= 0) return
  const rush = d.type === 2,
    gun = d.type === 1
  const a = rush ? (fly ? Math.PI / 2 : Math.PI) : d.aim
  const duration = d.lane === undefined ? (rush ? 31 : gun ? 28 : 20) : gun || rush ? 35 : 27
  const tension = 1 - d.wind / duration
  const hot = d.wind < 9
  const col = hot ? '#ff4465' : rush ? '#f97bfb' : '#ffb15b'
  const t = reduced ? 0 : tick
  c.save()
  c.translate(Math.round(d.x), Math.round(d.y))
  c.rotate(a)
  if (rush) {
    path(c, col + '21', 16, -14, 728, -14, 728, 14, 16, 14)
    for (const s of flip) {
      box(c, col + '63', 15, 14 * s, 710, 1)
    }
    for (let j = 40; t > 0 && j < 680; j += 57) {
      const x = j + ((t * 3) % 57)
      path(c, col + '8b', x, -5, x + 4, 0, x, 5, x + 2, 5, x + 7, 0, x + 2, -5)
    }
  }
  const count = gun && (fly || d.lane === undefined) ? 1 : 0
  for (let j = -count; j <= count; j++) {
    c.save()
    c.rotate(j * (d.lane === undefined ? 0.28 : 0.235))
    c.setLineDash(rush ? [10, 8] : [5, 7])
    c.lineDashOffset = -t * 0.82
    c.globalAlpha = j ? 0.52 : 0.94
    line(c, '#120a2db4', rush ? 4 : 3, 15, 0, 696, 0)
    line(c, col, rush ? 2 : 1, 15, 0, 696, 0)
    c.restore()
  }
  for (const s of flip) {
    const k = 3 + Math.round(9 * (1 - tension))
    line(c, hot ? white : col, 1, 16, k * s, 34, (k + 4) * s)
  }
  c.restore()
}
function lens(c: Ctx, d: DroneArt, flashing: boolean, open: boolean) {
  const x = d.wind && !open ? Math.round(Math.cos(d.aim) * 2) : 0
  const y = d.wind && !open ? Math.round(Math.sin(d.aim) * 2) : 0
  const armed = d.wind > 0 && d.wind < 11
  path(c, dark, -10, 0, -7, -6, 6, -6, 10, -2, 9, 3, 5, 7, -6, 7)
  path(c, '#8e2346', -8, 0, -5, -4, 5, -4, 8, -2, 7, 3, 5, 5, -5, 5)
  box(c, dark, -7, -2, 14, 5)
  box(c, red, -6 + x, -1 + y, 12, 2)
  if (armed) glow(c, x, y, 18, 13, red)
  oval(c, armed || flashing ? white : red, x, y, 4, 4)
  box(c, lemon, x - 2, y - 2, 4, 3)
  box(c, white, x - 1, y - 2, 2, 2)
  box(c, pink, -2, 4, 4, 1)
}
function bumper(c: Ctx, d: DroneArt, t: number, col: string, flash: boolean) {
  const arm = 2 * Math.sin(t * 0.21)
  for (const s of flip) {
    c.save()
    c.scale(s, 1)
    c.translate(0, s * arm)
    path(c, dark, 5, -7, 11, -11, 19, -9, 19, 3, 13, 5, 10, 12, 5, 4)
    path(c, steel, 6, -6, 12, -9, 17, -7, 17, 1, 11, 3, 9, 7)
    path(c, '#84254b', 12, -6, 18, -6, 21, -1, 16, 6, 12, 5)
    path(c, col, 12, -7, 18, -7, 20, -2, 15, -3, 13, 4)
    box(c, cold, 13, -7, 5, 1)
    box(c, dark, 15, -13, 2, 7)
    const span = 5 + Math.round(5 * Math.sin(t * 0.9) ** 2)
    box(c, '#160d31', 16 - span, -12, span * 2, 3)
    box(c, cold, 16 - span, -12, span * 2, 1)
    box(c, lemon, 12, -11, 6, 1)
    path(c, red, 13, 5, 17, 5, 15, 10 + Math.sin(0.61 * t) * 3)
    box(c, lemon, 14, 5, 2, 3)
    path(c, dark, 4, 5, 13, 10, 10, 16, 6, 9, 0, 8)
    path(c, col, 5, 6, 12, 10, 10, 13, 9, 9)
    c.restore()
  }
  path(c, dark, -12, 0, -8, -11, -1, -14, 7, -12, 11, -5, 11, 4, 6, 11, -6, 11)
  path(c, flash ? white : steel, -10, -2, -6, -10, 0, -12, 6, -10, 8, -6, 9, 4, 4, 9, -6, 7)
  path(c, col, -8, -5, -4, -10, 2, -11, 7, -8, 4, -3)
  box(c, cold, -5, -9, 5, 1)
  box(c, dark, -2, -8, 6, 2)
  box(c, lemon, 0, -8, 3, 1)
  lens(c, d, flash, false)
}
function fortress(c: Ctx, d: DroneArt, t: number, col: string, flash: boolean) {
  const open = d.wind ? Math.sin(d.wind * 0.113) : 0
  const extend = Math.floor(3 * open)
  path(c, dark, -13, -10, -7, -16, 7, -16, 13, -10, 14, 7, 7, 15, -7, 15, -14, 7)
  path(c, flash ? white : iris, -10, -9, -6, -14, 6, -14, 11, -9, 11, 5, 5, 13, -5, 13, -11, 5)
  path(c, plum, -8, -5, -5, -11, 6, -11, 8, -6, 9, 9, -7, 10)
  for (const s of flip) {
    c.save()
    c.scale(s, 1)
    c.translate(extend, 0)
    path(c, dark, 7, -10, 15, -16, 21, -12, 24, -3, 22, 10, 19, 15, 10, 13, 7, 9)
    path(c, '#b34c43', 8, -8, 15, -14, 20, -11, 21, -5, 20, 11, 12, 12, 9, 6)
    path(c, col, 9, -9, 15, -14, 19, -10, 20, -7, 13, -6, 12, 11, 9, 10)
    line(c, lemon, 1, 10, -10, 15, -13)
    box(c, dark, 14, -5, 7, 15)
    for (let i = 0; i < 4; i++) {
      box(c, steel, 15, -4 + i * 3, 5, 2)
      box(c, i * 7 < d.wind ? lemon : col, 16, -4 + i * 3, 4, 1)
    }
    path(c, red, 12, 12, 20, 12, 16, 17 + 4 * Math.cos(t * 0.43))
    box(c, lemon, 15, 12, 3, 3)
    box(c, dark, 10, -5, 2, 5)
    box(c, cold, 11, -5, 1, 4)
    c.restore()
  }
  path(c, col, -8, -8, -3, -13, 3, -13, 8, -8, 5, -6, -5, -6)
  box(c, lemon, -3, -12, 5, 1)
  for (let i = 0; i < 3; i++) box(c, gold, -5 + i * 4, 8, 2, 3)
  lens(c, d, flash, false)
}
function blade(c: Ctx, d: DroneArt, t: number, fly: boolean, col: string, flash: boolean) {
  if (fly) c.rotate(-Math.PI / 2)
  const attack = d.age > 62
  const span = attack ? 11 : 17 + Math.sin(t * 0.18) * 2
  for (const s of flip) {
    c.save()
    c.scale(1, s)
    const u = attack ? 36 : 14 + Math.cos(t * 0.67) * 3
    path(c, col + '98', 11, 4, 12 + u, 8, 12, 11)
    path(c, white, 11, 6, 13 + u * 0.58, 8, 11, 9)
    path(c, dark, -14, 2, -6, 8, 16, span + 1, 19, span, 14, 8, 12, 3, -5, 0)
    path(c, '#733095', -10, 3, -5, 7, 16, span - 1, 12, 6, 7, 4)
    path(c, col, -12, 4, 2, 6, 15, span - 2, -3, 7)
    box(c, pink, 5, 5, 7, 2)
    box(c, white, 7, 6, 4, 1)
    c.restore()
  }
  path(c, dark, -25, 0, -13, -7, 7, -8, 17, -4, 12, 0, 19, 7, -8, 8)
  path(c, flash ? white : iris, -23, 0, -11, -5, 3, -6, 13, -4, 8, 0, 13, 5, -10, 6)
  path(c, cold, -20, 0, -10, -4, 9, -4, 2, 0)
  path(c, col, -19, 0, -8, -4, -13, 1, -7, 4)
  lens(c, d, flash, true)
}
export function aircraft(c: Ctx, d: DroneArt, fly: boolean, guard: boolean, reduced: boolean) {
  const x = Math.round(d.x),
    y = Math.round(d.y),
    flash = d.hit > 0
  const t = reduced ? 0 : d.age
  const col = flash ? white : enemyColor[d.type] || pink
  c.save()
  c.translate(x, y)
  if (fly) {
    oval(c, '#02051794', 3, 10, 20, 10)
    box(c, '#ffa0ae60', -5, 21 + (t % 6), 11, 1)
  } else if (y > 215) oval(c, '#0e071ea8', 0, 282 - y, 17, 2)
  if (d.type === 2) blade(c, d, t, fly, col, flash)
  else if (d.type === 1) fortress(c, d, t, col, flash)
  else bumper(c, d, t, col, flash)
  if (guard) {
    const a = fly ? 1.57 : 3.14
    c.strokeStyle = dark
    c.lineWidth = 4
    c.beginPath()
    c.arc(0, 0, 23, a - 1.11, a + 1.11)
    c.stroke()
    c.strokeStyle = flash ? white : '#ffe19a'
    c.lineWidth = 2
    c.stroke()
  }
  c.restore()
  if (d.wind > 0) {
    const low = y < 63
    const u = low ? y + 24 : y - 24
    oval(c, dark, x, u, 7, 9)
    text(c, '!', x, u, d.wind < 9 ? white : '#ff7881', 16)
  }
}
export function collapse(c: Ctx, falls: Fall[] | undefined, tick: number, fly: boolean, reduced: boolean) {
  if (!falls) return
  for (const shard of falls) {
    const age = tick - shard.tick
    if (age < 0 || age > 30) continue
    const n = age / 30,
      x = shard.x - (fly ? 0 : age * 0.7),
      y = shard.y + (fly ? age * 0.84 : 0)
    const hue = enemyColor[shard.type] || pink
    c.save()
    c.globalAlpha = Math.min(1, 1.3 - n * 1.3)
    const count = shard.type === 1 ? 10 : 7
    const rad = (reduced ? 14 : 27) * smooth(n * 2.7)
    for (let j = 0; j < count; j++) {
      const a = j * 2.391 + shard.type
      const u = x + Math.cos(a) * rad * (1 + (j % 3) * 0.36),
        v = y + Math.sin(a) * rad + (fly ? 0 : n * n * 26)
      path(c, dark, u - 4, v, u + 2, v - 5, u + 6, v + 5, u - 2, v + 2)
      path(c, j % 2 ? hue : cold, u - 2, v, u + 1, v - 3, u + 5, v + 3)
      if (j % 2) oval(c, n < 0.27 ? '#ffaf55' : '#654772ce', x + (u - x) * 0.67, y + (v - y) * 0.57, 5, 4)
    }
    const core = (1 - smooth(n * 1.5)) * (shard.type === 1 ? 28 : 20)
    if (core > 0) {
      glow(c, x, y, core * 1.78, core * 1.4, '#ff9251', reduced ? 0.4 : 0.9)
      for (let j = 0; j < 7; j++) {
        const u = Math.sin(j * 2.48) * 0.74,
          v = Math.cos(j * 2.41) * 0.74
        oval(c, '#e84252', x + u * core, y + v * core, core * 0.53, core * 0.54)
        oval(c, '#ffbb58', x + u * core * 0.92, y + v * core * 0.96, core * 0.44, core * 0.43)
      }
      oval(c, flare, x, y, core * 0.73, core * 0.81)
      box(c, white, x - core * 1.84, y - 1, core * 3.68, 2)
    }
    c.restore()
  }
}
export function beam(c: Ctx, r: Streak, col: string) {
  const speed = Math.hypot(r.dx, r.dy) || 1
  c.save()
  c.translate(Math.round(r.x), Math.round(r.y))
  c.rotate(Math.atan2(r.dy, r.dx))
  if (r.charged) {
    path(c, col + '96', -45, 0, -11, -9, 9, -2, 17, 0, 9, 3, -10, 9)
    path(c, '#ff9b48', -25, 0, -10, -6, 6, -5, 13, 0, 6, 5, -10, 6)
    path(c, white, -20, 0, 3, -4, 13, 0, 3, 4)
    box(c, gold, -2, -13, 3, 26)
    box(c, white, -1, -9, 1, 18)
    glow(c, 5, 0, 26, 10, '#fff484', 0.64)
  } else {
    const length = Math.min(22, speed * 1.8)
    path(c, col + '64', -length * 1.4, 0, -3, -4, 8, 0, -3, 4)
    path(c, col, -length, 0, -3, -3, 6, -2, 10, 0, 6, 2, -3, 3)
    box(c, white, -4, -1, 11, 2)
  }
  c.restore()
}
export function hostile(c: Ctx, r: Streak) {
  const x = Math.round(r.x),
    y = Math.round(r.y)
  path(c, '#ff37767e', x - 4, y, x - r.dx * 7, y - r.dy * 7, x + 4, y, x, y + 5)
  // Hollow red band, dark stop and a white-hot center differ in both
  // luminance and shape from all pickups and friendly shots.
  oval(c, dark, x, y, 8.5, 8.5)
  oval(c, '#ff1b51', x, y, 7, 7)
  oval(c, '#fb825a', x, y, 5, 5)
  oval(c, '#801541', x, y, 4, 4)
  box(c, flare, x - 2, y - 3, 4, 6)
  box(c, white, x - 3, y - 2, 6, 4)
}
