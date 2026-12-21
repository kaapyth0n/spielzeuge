import { A, L, R } from './engine'
import type { Pilot } from './shoot-escort'
import { box, path, white, gold, type Ctx } from './street-art'
import { flip, glow, line, oval, reducedMotion } from './shoot-art-light'

const ink = '#070822',
  silver = '#a7c3e6',
  slate = '#5f77a8'
export const liveries = [
  ['#962955', '#ec4060', '#ff9a83'],
  ['#695143', '#e7873d', '#ffe092'],
  ['#4c42a3', '#847af3', '#ffc1ef'],
]
function wing(c: Ctx, id: number, col: string, t: number, edge: number, spread: boolean) {
  const [deep, coat, rim] = liveries[id]
  if (id === 0) {
    // Scissor wing. Perspective opens up the split between forward foil
    // and rear elevator as the pilot banks.
    path(c, ink, 2, -13, 10, -10, 18, -2, 31, 2, 31, 10, 26, 12, 17, 14, 9, 10, 8, 18, 1, 12)
    path(c, deep, 8, -8, 17, 0, 29, 3, 28, 8, 19, 11, 7, 9)
    path(c, coat, 8, -8, 18, 0, 29, 4, 22, 6, 13, 2)
    path(c, rim, 7, -10, 17, -2, 29, 3, 21, 2, 12, -4)
    path(c, silver, 13, 2, 22, 6, 29, 5, 27, 7, 21, 8)
    path(c, ink, 18, 9, 30, 7, 28, 12, 17, 15)
    path(c, slate, 19, 10, 29, 8, 26, 11, 18, 13)
    path(c, ink, 22, 5, 29, -5, 31, -5, 30, 10, 25, 11)
    path(c, col, 25, 5, 29, -3, 28, 7, 26, 9)
    box(c, white, 28, -1, 1, 4)
  } else if (id === 1) {
    // Box outriggers and a pair of articulated ducted fans.
    path(c, ink, 2, -14, 8, -16, 16, -11, 19, -6, 26, -9, 30, -4, 30, 11, 23, 17, 10, 13, 2, 7)
    path(c, slate, 3, -12, 8, -13, 15, -9, 18, -3, 27, -6, 28, 9, 21, 14, 8, 11)
    path(c, deep, 10, -10, 16, -6, 17, 12, 12, 16, 6, 11)
    path(c, coat, 4, -12, 9, -14, 15, -10, 17, -6, 10, -3)
    path(c, rim, 5, -12, 8, -14, 17, -8, 15, -7, 8, -12)
    box(c, ink, 19, -9, 10, 21)
    box(c, silver, 20, -7, 8, 16)
    box(c, deep, 21, -4, 6, 13)
    for (let i = 0; i < 4; i++) box(c, i === 2 ? col : coat, 21, -4 + 3 * i, 6, 2)
    oval(c, ink, 21, 2, 8, 8)
    oval(c, slate, 21, 2, 6, 6)
    for (let i = 0; i < 4; i++) {
      const a = i * 1.571 + 0.28 * t
      line(c, ink, 2, 21, 2, 21 + 5 * Math.cos(a), 2 + 5 * Math.sin(a))
    }
    box(c, rim, 19, 0, 4, 4)
    box(c, white, 21, 0, 2, 2)
    line(c, col, 1, 27, -4, 27, 6)
    box(c, coat, 18, 10, 9, 3)
  } else {
    // A long inboard chine and a reverse-swept high-speed surface.
    path(c, ink, 4, -17, 12, -9, 14, -3, 24, -14, 29, -19, 30, -9, 26, 5, 17, 11, 6, 18)
    path(c, deep, 6, -13, 11, -7, 14, 1, 26, -13, 26, -2, 24, 4, 17, 8, 8, 12)
    path(c, coat, 13, 3, 27, -14, 23, 2, 17, 6)
    path(c, silver, 12, 1, 26, -15, 24, -10, 16, 0)
    path(c, rim, 15, 7, 24, 0, 22, 4)
    path(c, ink, 24, -1, 27, -20, 29, -21, 28, -3, 26, 3)
    path(c, col, 26, -4, 28, -18, 28, -6)
    line(c, white, 1, 28, -19, 28, -16)
    path(c, ink, 9, 9, 20, 7, 22, 14, 9, 12)
    path(c, silver, 13, 10, 19, 8, 20, 12)
    line(c, col, 1, 18, 9, 20, 12)
  }
  if (spread) {
    box(c, ink, 16, -14, 5, 13)
    box(c, gold, 17, -13, 3, 9)
    box(c, white, 17, -15, 2, 6)
  }
  if (edge > 0) {
    line(c, '#ddfbff', 1, id === 2 ? 26 : 29, id === 2 ? -11 : 2, id === 2 ? 26 : 29, id === 2 ? -2 : 7)
  }
}
function engine(c: Ctx, id: number, color: string, t: number, boost: boolean) {
  const x = id === 1 ? 10 : 12
  const trail = boost ? 32 : 13
  const end = 20 + trail + Math.sin(0.61 * t + x) * 4
  const [deep, coat, rim] = liveries[id]
  c.save()
  c.translate(x, 0)
  glow(c, 0, 19, 9, 14, color, 0.73)
  path(c, color + '59', -5, 13, -1, end + 2, 0, end + 7, 2, end - 3, 5, 13)
  path(c, color, -3, 15, -1, end - 3, 0, end, 3, 15)
  path(c, white, -2, 16, 0, 18 + trail * 0.66, 2, 16)
  path(c, ink, -6, -2, -4, -10, 2, -14, 6, -8, 5, 10, 3, 17, -3, 17, -5, 14)
  path(c, slate, -5, -1, -3, -9, 1, -11, 4, -7, 4, 8, -4, 11)
  path(c, silver, -4, -3, -2, -9, 1, -10, 3, 2, -3, 7)
  path(c, white, -3, -5, 0, -10, 1, -7, -2, -2)
  path(c, deep, -4, 4, 3, -1, 4, 6, 2, 11, -4, 12)
  path(c, coat, -4, 6, 2, 0, 2, 6, -3, 10)
  box(c, rim, -3, 4, 2, 4)
  box(c, ink, -4, -4, 7, 4)
  box(c, color, -2, -3, 3, 1)
  box(c, ink, -4, 9, 8, 6)
  for (let i = 0; i < 3; i++) box(c, i === 2 ? color : slate, -3, 9 + i * 2, 6, 1)
  box(c, white, -2, 15, 4, 2)
  c.restore()
}
function canopy(c: Ctx, id: number, color: string, roll: number, t: number, fire: boolean) {
  const [deep, coat, rim] = liveries[id]
  const end = [25, 22, 29][id]
  path(c, ink, -10, 6, -6, -14, -2, -end, 2, -end, 7, -14, 10, 7, 5, 19, -5, 19)
  path(c, slate, -8, 8, -5, -14, 0, -end + 1, 4, -14, 8, 6, 5, 16, -4, 16)
  path(c, silver, -7, 7, -5, -13, -1, -end + 4, 0, -11, 2, 14, -3, 16)
  path(c, white, -6, -4, -3, -15, 0, -end + 4, -3, -5)
  path(c, deep, -5, -9, -1, -end + 5, 4, -13, 6, -5, 0, -2)
  path(c, coat, -3, -11, -1, -end + 5, 3, -14, 4, -10)
  line(c, rim, 1, -2, -15, 0, -end + 5)
  path(c, ink, -6, 9, 6, 9, 5, 16, 2, 19, -2, 19, -5, 16)
  box(c, coat, -4, 10, 8, 3)
  box(c, color, -3, 14, 6, 1)
  path(c, color, -2, 17, 2, 17, 0, 25 + Math.cos(t * 0.32) * 3)
  box(c, white, -1, 17, 2, 4)
  // Two-toned capsule with an independent pilot and a tight reticle at
  // the simulation centre. Wings and wake are deliberately less luminous.
  const k = -roll
  path(c, ink, -8, -4, -4, -11, 4, -11, 8, -4, 8, 6, 5, 10, -5, 10, -8, 6)
  path(c, color, -6, -4, -3, -9, 3, -9, 6, -4, 6, 5, 4, 8, -4, 8, -6, 5)
  path(c, '#202446', -5, -3, -2, -7, 2, -7, 5, -3, 5, 5, 2, 7, -2, 7, -5, 5)
  path(c, '#376b91', -4, -3, -2, -7, 1, -7, 3, -5, 3, 1, -4, 3)
  box(c, white, -4, -5, 2, 4)
  oval(c, ink, k, 2, 4, 4)
  box(c, coat, k - 3, 1, 6, 3)
  box(c, white, k - 2, -2, 5, 5)
  box(c, color, k, 2, 2, 1)
  if (fire) {
    glow(c, 0, -end, 11, 11, color)
    path(c, color, -6, -end + 1, -2, -end - 3, 0, -end - 12, 2, -end - 3, 6, -end + 1)
    box(c, white, -1, -end - 6, 2, 7)
  }
}
function burst(c: Ctx, p: Pilot, col: string, t: number, reduced: boolean) {
  const age = 40 - p.burst
  const width = reduced ? 48 : 15 + age * 10
  c.save()
  const main = Math.max(0.19, 1 - age / 42)
  for (let j = 0; j < 3; j++) {
    const r = width - j * 15
    if (r <= 0) continue
    c.globalAlpha = main * (j === 0 ? 0.8 : 0.27)
    c.strokeStyle = j === 1 ? white : col
    c.lineWidth = j === 1 ? 2 : 4
    if (j === 2) c.setLineDash([6, 9])
    c.beginPath()
    c.arc(0, 0, r, 0, Math.PI * 2)
    c.stroke()
  }
  if (!reduced)
    for (let j = 0; j < 16; j++) {
      const a = 2.4 * j + t * 0.037
      const radius = width * 0.75 + 0.19 * width * Math.sin(j)
      const x = Math.cos(a),
        y = Math.sin(a)
      line(c, j % 2 ? white : col, 1, x * radius, y * radius, x * width, y * width)
    }
  c.restore()
}
export function skiff(c: Ctx, p: Pilot, id: number, col: string, tick: number, reduced = reducedMotion()) {
  const x = Math.round(p.x),
    y = Math.round(p.y)
  const roll = Number(!!(p.prev & R)) - Number(!!(p.prev & L))
  const t = reduced ? 0 : tick
  c.save()
  c.translate(x, y)
  oval(c, '#020624b3', 3, 14, 25, 14)
  glow(c, 0, 12, 34, 26, col, 0.23)
  for (const s of flip) {
    // Foam and reflection recede more slowly than the twin jets.
    if (!reduced)
      for (let j = 0; j < 9; j++) {
        const k = (j * 7 + t * 1.35) % 62
        const u = s * (14 + 0.4 * k) + Math.sin(7 * j + 0.16 * t) * 2 - roll * 0.18 * k
        box(c, col + '58', u, 11 + k, 3 + (j % 3), 1)
        if (j % 3 === 0) box(c, '#b3ecfe86', u + 4 * s, 9 + k, 1, 2)
      }
    c.save()
    c.scale(s, 1)
    c.translate(0, s * roll * 1.5)
    c.scale(s * roll > 0 ? 0.77 : 1, 1)
    wing(c, id, col, t, -s * roll, p.spread > 0)
    engine(c, id, col, t, p.burst > 0)
    c.restore()
  }
  canopy(c, id, col, roll, t, !!(p.prev & A) && p.cd > 6)
  if (p.burst > 0) burst(c, p, col, t, reduced)
  c.restore()
}
