import { dist, open, type Point } from './port'
import { bit, type Tide } from './tide'
import { launch, locals, roofs, rings, windAt, roofEquipment } from './loft-plan'
import { airGoal } from './loft-ui'
import { receiver } from './loft-mail'
import { lang } from './ui'
import type { View } from './port-hud'

type C = CanvasRenderingContext2D
const green = '#6affdd',
  orange = '#ffce7e',
  pink = '#ff547c',
  shade = '#130d2d'
const circle = (c: C, x: number, z: number, r: number, color: string, w = 0.28) => {
  c.strokeStyle = color
  c.lineWidth = w
  c.beginPath()
  c.arc(x, z, r, 0, Math.PI * 2)
  c.stroke()
}
function badge(c: C, x: number, z: number, label: string, r: number, angle: number, color: string) {
  c.save()
  c.translate(x, z)
  c.rotate(angle)
  c.fillStyle = shade
  c.fillRect(-r, -r, r * 2, r * 2)
  c.strokeStyle = color
  c.lineWidth = r * 0.16
  c.strokeRect(-r, -r, r * 2, r * 2)
  c.fillStyle = color
  c.font = '900 ' + r * 1.32 + 'px sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(label, 0, 0.1)
  c.restore()
}
// An estimate for releasing the controls *now*. Carry the initial momentum
// until it fades, then drift with the local wind. Mid-air rings are optional.
function touchdown(g: Tide) {
  const { p, leap: l } = g,
    wind = windAt(g)
  let y = l.y,
    x = p.x,
    z = p.z
  let vx = g.vx,
    vz = g.vz,
    vy = l.vy
  const tick = 0.16
  for (let i = 0; i < 76; i++) {
    // Integrate each decaying glider velocity over the whole tick. A sail
    // already catching a gust continues to rise even with the stick released.
    const fade = (1 - Math.exp(-6.25 * tick)) / 6.25
    x += wind.x * tick + (vx - wind.x) * fade
    z += wind.z * tick + (vz - wind.z) * fade
    vx += (wind.x - vx) * 6.25 * fade
    vz += (wind.z - vz) * 6.25 * fade
    const rising = g.loft.push > (i + 0.5) * tick
    const next = rising ? vy + (5.9 - vy) * (1 - Math.exp(-8 * tick)) : Math.max(-4.36, vy - 14 * tick)
    const below = y + tick * 0.5 * (vy + next)
    if (below < y) {
      const r = roofs.find((q) => Math.abs(x - q.x) < q.a && Math.abs(z - q.z) < q.b && q.y < y + 0.16)
      const top = r?.y ?? 0
      if (below <= top) {
        const valid = r ? !roofEquipment(r, x, z) : open(x, z, g.bridge)
        return { x, z, y: top, valid }
      }
    }
    vy = next
    y = below
  }
}
export function heights(c: C, g: Tide, style: 'hud' | 'city' | 'flat') {
  const { p, loft: q } = g
  if (p.room || p.below || g.battle.active || p.radio.on) return
  const full = style === 'city',
    flat = style === 'flat'
  const a = full ? 0 : p.bearing
  const s = p.loft
  const active = q.active
  if (active) {
    const goal = airGoal(g)
    c.save()
    c.setLineDash([1.25, 1.42])
    c.strokeStyle = '#ffce72d7'
    c.lineWidth = 0.42
    c.beginPath()
    c.moveTo(p.x, p.z)
    c.lineTo(goal.x, goal.z)
    c.stroke()
    c.restore()
    for (const r of roofs) {
      const x = r.x - r.a,
        z = r.z - r.b
      const marked = goal === r || q.selected === r.id
      const color = marked ? orange : bit(s.visits, r.id) ? green : '#cfb3fc'
      c.strokeStyle = color
      c.lineWidth = marked ? 0.74 : 0.33
      c.fillStyle = (marked ? orange : green) + '2e'
      c.fillRect(x, z, r.a * 2, r.b * 2)
      c.strokeRect(x, z, r.a * 2, r.b * 2)
      c.fillStyle = shade
      c.fillRect(x, r.id === 10 ? r.z + r.b - 2.65 : z, 2.35, 2.65)
      badge(c, r.x - 1.6, r.z + 2.42, String(Math.round(r.y)), full ? 2.45 : 1.55, a, color)
    }
    for (const n of locals) {
      const letter = s.mail >= 0 && receiver(s.mail) === n.id
      badge(c, n.x, n.z, letter ? '✉' : n.name[lang].slice(0, 1), full ? 2.52 : 1.47, a, letter ? orange : green)
    }
    for (const h of rings) {
      const lit = bit(s.rings, h.id)
      const color = lit ? '#70e1d5' : orange
      c.save()
      c.translate(h.x, h.z)
      c.rotate(h.angle)
      circle(c, 0, 0, 1.7, shade, 0.79)
      circle(c, 0, 0, 1.7, color, 0.35)
      c.fillStyle = color
      c.fillRect(-2.39, -0.23, 1.1, 0.46)
      c.fillRect(1.29, -0.23, 1.1, 0.46)
      c.restore()
    }
  }
  for (const v of launch) {
    const color = p.course === 22 + v.id ? orange : green
    const boosted = bit(s.beacons, v.id)
    if (active && boosted) circle(c, v.x, v.z, 5.45, green, 0.2)
    badge(c, v.x, v.z, full ? '↑' + (v.id + 1) : '↑', full ? 2.28 : 1.68, a, color)
  }
  if (!active) return
  if (flat && q.gliding) {
    const f = touchdown(g)
    if (f) circle(c, f.x, f.z, 1.03, f.valid ? green : pink, 0.27)
    c.save()
    c.translate(p.x, p.z)
    c.rotate(Math.PI - p.yaw)
    c.fillStyle = '#ffbc63'
    c.beginPath()
    c.moveTo(0, -1.62)
    c.lineTo(3.21, 1)
    c.lineTo(0, 0.29)
    c.lineTo(-3.21, 1)
    c.closePath()
    c.fill()
    c.restore()
  }
}
export function wingGlass(c: C, g: Tide, view: View, w: number, h: number) {
  const { loft: q } = g
  if (!q.gliding || !view) return
  const spot = touchdown(g)
  if (!spot) return
  const pos = view.project(spot, spot.y + 0.13)
  if (!pos || pos.y < 0.14 || pos.y > 0.9 || dist(spot, g.p) < 0.8) return
  const color = spot.valid ? green : pink
  c.save()
  c.translate(pos.x * w, pos.y * h)
  c.scale(1, 0.51)
  circle(c, 0, 0, 14, shade, 4)
  circle(c, 0, 0, 14, color, 2)
  c.fillStyle = color
  for (const d of [-1, 1]) {
    c.fillRect(17 * d - 4, -1, 8, 2)
    c.fillRect(-1, d * 17 - 4, 2, 8)
  }
  c.restore()
}
export function pickRoof(at: Point) {
  return roofs.find((r) => Math.abs(r.x - at.x) < r.a && Math.abs(r.z - at.z) < r.b)
}
