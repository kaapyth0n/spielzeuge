import { A, B, U, type Fx, type Lang } from './engine'
import type { Runner } from './street-jump'
import { blue, white, gold, dark, clamp, box, path, text, words, type Ctx } from './street-art'
import { trim } from './street-sprites'

// Each armature is reachable without an earlier trick. The three broad
// spillways have a hook at their midpoint, with a second before the last two.
const eyes = [
  [502, 77],
  [1694, 65],
  [2342, 83],
  [3708, 64],
  [4089, 84],
  [5023, 61],
  [6880, 82],
  [7281, 67],
  [7722, 74],
]
export function cables() {
  return eyes.map(([x, y], id) => ({ x, y, id, lit: 0, lift: 0, used: 0 }))
}
type Hook = ReturnType<typeof cables>[number]
export interface Line {
  hook: Hook
  span: number
  ticks: number
}
export function ready(p: Runner, h: Hook) {
  const x = h.x - p.x,
    y = p.y - 29 - h.y
  return x > -27 && x < 154 && y >= 22 && x * x + y * y < 190 * 190
}
function timed(p: Runner) {
  const line = p.line
  if (!line) return false
  const side = (p.x - line.hook.x) / line.span
  return side > -0.03 && side < 0.72 && p.vx > 3.9
}
export function handle(p: Runner, list: Hook[], input: number, edge: number, fx: (s: Fx) => void) {
  const held = input & U
  if (p.lock) p.lock--
  if (p.flow) p.flow--
  if (p.rocket) p.rocket--
  if (p.stun || p.dash || p.ledge) {
    p.line = undefined
    return false
  }
  if (p.line && (!held || edge & (A | B))) {
    const h = p.line.hook
    const boost = timed(p)
    if (boost) {
      const bit = 1 << p.index
      if (!(h.lit & bit)) {
        p.bonus += 320
        p.links++
        h.lit |= bit
        h.lift = 192
        if (p.links === eyes.length) p.bonus += 2100
      }
      p.flow = 56
      p.rocket = 21
      p.vx = clamp(p.vx + 1.12, 6.65, 8.35)
      p.vy = clamp(p.vy - 1.8, -7.35, -5.95)
      p.face = 1
      p.charge = 0
      fx('sling')
    } else {
      p.vx = clamp(p.vx, -7.2, 7.2)
      p.rocket = 11
      fx('rush')
    }
    p.lock = 22
    p.line = undefined
    return false
  }
  if (!p.line && !p.lock && held && !(input & (A | B))) {
    const h = list.find((v) => ready(p, v))
    if (h) {
      const span = Math.sqrt((h.x - p.x) ** 2 + (h.y - p.y + 29) ** 2)
      p.line = { hook: h, span, ticks: 0 }
      p.queue = p.grace = p.rocket = 0
      p.jumps = Math.min(p.jumps, 1)
      fx('snap')
    }
  }
  return !!p.line
}

// Velocity projection onto the tangent. The reel takes in slack gradually,
// letting a runner catch from below the roof. Left/right pump the swing.
export function swing(p: Runner, axis: number) {
  const grip = p.line!
  const h = grip.hook
  grip.ticks++
  grip.span = clamp(grip.span, Math.min(89, grip.span + 0.62), Math.max(121, grip.span - 2.65))
  const dx = p.x - h.x,
    dy = p.y - 29 - h.y
  const prior = Math.sqrt(dx * dx + dy * dy) || 1
  const tx = dy / prior,
    ty = -dx / prior
  const v = clamp((p.vx * tx + p.vy * ty) * 0.995 + 0.429 * ty + 0.161 * axis * tx, -8.22, 8.22)
  const xx = dx + tx * v,
    yy = Math.max(15, dy + ty * v)
  const dist = Math.sqrt(xx * xx + yy * yy)
  const ratio = grip.span / dist
  p.x = h.x + xx * ratio
  p.y = h.y + 29 + yy * ratio
  p.vx = (v * yy) / dist
  p.vy = (-v * xx) / dist
  if (Math.abs(p.vx) > 0.12) p.face = Math.sign(p.vx)
}

export function relay(runners: Runner[], list: Hook[], fx: (s: Fx) => void) {
  for (const h of list) {
    if (!h.lift) continue
    h.lift--
    for (const p of runners) {
      const bit = 1 << p.index
      if ((h.lit | h.used) & bit || p.rescue || p.ledge || p.stun || p.line || p.dash || p.vy <= 0) continue
      if (p.x < h.x - 47 || p.x > h.x + 64 || p.y < 174 || p.y > 316) continue
      p.vy = -6.5
      p.vx = Math.max(p.vx, 4.7)
      p.rocket = 15
      p.charge = 0
      p.jumps = 1
      p.bonus += 125
      p.assists++
      p.flow = 47
      h.used |= bit
      for (const q of runners) if (h.lit & (1 << q.index)) q.bonus += 125
      fx('sling')
    }
  }
}
function link(c: Ctx, x: number, y: number, xx: number, yy: number, color: string, size: number) {
  c.strokeStyle = color
  c.lineWidth = size
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(xx, yy)
  c.stroke()
}
export function paintCable(c: Ctx, scroll: number, time: number, players: Runner[], list: Hook[]) {
  for (const h of list) {
    const x = h.x - scroll,
      y = h.y
    if (x < -208 || x > 837) continue
    const attached = players.filter((p) => p.line?.hook === h)
    const close = players.some((p) => !p.ledge && ready(p, h))
    const col = attached.length ? (attached.some(timed) ? gold : blue) : close ? white : '#ff9947'
    for (const dir of [-1, 1]) {
      link(c, x + dir * 6, y - 8, x + dir * 55, 0, dark, 4)
      link(c, x + dir * 6, y - 8, x + dir * 55, 0, '#a25a66', 1)
      const u = x + dir * 14
      box(c, dark, u - 6, y - 12, 13, 9)
      box(c, '#805674', u - 5, y - 11, 11, 2)
      box(c, col, u - 5, y - 7, 10, 2)
      for (let j = 0; j < 3; j++) {
        const d = (time * 2 + j * 9) % 27
        box(c, '#ffb66162', u - 6 + j * 5, y + d - 3, 1, 4)
      }
    }
    path(c, dark, x - 17, y - 14, x - 9, y - 20, x + 9, y - 20, x + 17, y - 14, x + 11, y + 8, x, y + 14, x - 11, y + 8)
    path(c, col, x, y - 14, x + 11, y - 3, x, y + 10, x - 11, y - 3)
    path(c, dark, x, y - 12, x + 9, y - 3, x, y + 8, x - 9, y - 3)
    text(c, '↑', x, y - 2, col, 16)
    const index = players.findIndex((p) => p.line?.hook === h)
    if (index !== -1) {
      for (const p of attached) {
        const xx = p.x - scroll,
          yy = p.y - 29
        const hue = timed(p) ? gold : trim[p.id]
        link(c, x, y + 7, xx, yy, '#0e071be6', 4.3)
        link(c, x, y + 7, xx, yy, hue, 2)
        box(c, white, xx - 2, yy - 2, 4, 4)
        const span = p.line!.span
        c.beginPath()
        c.strokeStyle = timed(p) ? white : gold
        c.lineWidth = 3
        c.arc(x, y, span, 0.77, 1.56)
        c.stroke()
        const f = (time % 20) / 20
        box(c, white, x + (xx - x) * f - 1, y + (yy - y) * f - 1, 3, 3)
      }
    }
    if (!h.lift || players.length === 1) continue
    c.save()
    c.globalAlpha = clamp(h.lift / 24, 0, 0.65)
    const glow = c.createLinearGradient(0, 164, 0, 316)
    glow.addColorStop(0, '#00ffe400')
    glow.addColorStop(1, '#00ffe4ba')
    c.fillStyle = glow
    c.fillRect(x - 48, 164, 110, 152)
    for (let i = 0; i < 32; i++) {
      const u = x - 45 + ((i * 29) % 99),
        v = 312 - ((time * 3 + i * 37) % 140)
      box(c, blue, u, v, 1, 7 + (i % 5))
    }
    for (let i = 0; i < 3; i++) {
      const v = 300 - ((time * 1.6 + i * 31) % 93)
      path(c, white, x - 12, v, x, v - 8, x + 12, v, x, v - 5)
    }
    c.restore()
  }
}
export function cableGuide(lang: Lang, p: Runner) {
  if (p.line)
    return timed(p)
      ? words(lang, 'ОТПУСТИ ↑ СЕЙЧАС', 'JETZT ↑ LOSLASSEN', 'LET GO OF ↑ NOW')
      : words(
          lang,
          'РАСКАЧАЙСЯ → · ОТПУСТИ ↑ НА ЗОЛОТОЙ ДУГЕ',
          'MIT → SCHWINGEN · BEI GOLD ↑ LOSLASSEN',
          'SWING WITH → · RELEASE ↑ IN THE GOLD ARC'
        )
  return words(
    lang,
    'НАД КАНАЛОМ ДЕРЖИ ↑ · НА ЗОЛОТОЙ ДУГЕ ОТПУСТИ',
    'ÜBER DEM KANAL ↑ HALTEN · BEI GOLD LOSLASSEN',
    'HOLD ↑ TO LATCH · LET GO IN THE GOLD ARC'
  )
}
export const total = eyes.length
export function results(p: Runner) {
  const detail = (lang: Lang) => {
    const hooks = words(lang, 'Тросы', 'Seile', 'Cables') + ' ' + p.links + '/' + total
    const help = p.assists ? ' · ' + words(lang, 'Поток', 'Aufwind', 'Updraft') + ' ' + p.assists : ''
    return hooks + ' · ' + words(lang, 'Срывы', 'Fehler', 'Slips') + ' ' + p.fall + help
  }
  return { ru: detail('ru'), de: detail('de'), en: detail('en') }
}
