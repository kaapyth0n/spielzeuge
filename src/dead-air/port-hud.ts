import { blocks, roadsX, roadsZ, axes, spans, clearView, dist, sites, tone, route, pt, type Point } from './port'
import { bit, reach, type Tide } from './tide'
import { lang } from './ui'
import type { createView } from './port-view'

export type View = ReturnType<typeof createView>
let path: Point[] = [],
  last = '',
  sample = pt(400, 400)
export function directions(g: Tide) {
  const key = g.destination + '/' + g.bridge + '/' + g.p.below
  if (key !== last || dist(sample, g.p) > 1.3) {
    sample = pt(g.p.x, g.p.z)
    last = key
    path = route(g.p, sites[g.destination], g.bridge, g.p.below)
  }
  return path
}
type C = CanvasRenderingContext2D
function arrow(c: C, color: string, x: number, z: number, r: number, yaw: number) {
  c.save()
  c.translate(x, z)
  c.rotate(yaw)
  c.fillStyle = color
  c.strokeStyle = '#120e25'
  c.lineWidth = r / 4
  c.beginPath()
  c.moveTo(0, -r)
  c.lineTo(0.79 * r, 0.85 * r)
  c.lineTo(0, 0.52 * r)
  c.lineTo(-0.79 * r, 0.85 * r)
  c.closePath()
  c.stroke()
  c.fill()
  c.restore()
}
export function chart(c: C, g: Tide, style: 'hud' | 'city' | 'flat') {
  const p = g.p,
    w = c.canvas.width,
    h = c.canvas.height
  const hud = style === 'hud',
    city = style === 'city'
  const scale = city ? w / (p.below ? 128 : 202) : hud ? w / 76 : Math.min(w, h) / 49
  const a = city ? 0 : p.bearing
  const center = city ? pt(0, 0) : p
  c.fillStyle = city ? '#100f27' : '#12112c'
  c.fillRect(0, 0, w, h)
  c.save()
  c.translate(w / 2, h / 2)
  c.rotate(-a)
  c.scale(scale, scale)
  c.translate(-center.x, -center.z)
  if (p.below) {
    for (const [i, x] of axes.entries()) {
      const wet = g.swell > 0.58 ? '#cb365b' : '#4264a8'
      c.fillStyle = p.drained || (i !== 1 && g.active(i === 0 ? 23 : 24)) ? '#397678' : wet
      c.fillRect(x - 4, -44, 8, 88)
      c.fillStyle = p.drained || (i === 0 && g.active(25)) ? '#397678' : wet
      c.fillRect(-44, x - 4, 88, 8)
    }
    for (const x of axes)
      for (const z of axes) {
        c.fillStyle = '#468b9b'
        c.fillRect(x - 8, z - 8, 16, 16)
        c.fillStyle = '#253654'
        c.fillRect(x - 7.5, z - 7.5, 15, 15)
      }
  } else {
    c.fillStyle = '#2c2844'
    c.fillRect(-94, -84, 188, 168)
    c.fillStyle = '#47405b'
    for (const x of roadsX) c.fillRect(x - 4, -84, 8, 168)
    for (const z of roadsZ) c.fillRect(-93, z - 4, 186, 8)
    c.fillStyle = '#184369'
    c.fillRect(-94, -7.5, 188, 15)
    for (const x of spans) {
      c.fillStyle = x && !g.bridge ? '#65a8b8' : x || g.bridge ? '#76c9e6' : '#b53a65'
      c.fillRect(x - 4, -7.5, 8, 15)
    }
    for (const b of blocks) {
      c.fillStyle = '#0c0920'
      c.fillRect(b.x - b.w / 2, b.z - b.d / 2 + 0.9, b.w, b.d)
      c.fillStyle = b.h > 13 ? '#9c75ad' : '#746493'
      c.fillRect(b.x - b.w / 2, b.z - b.d / 2, b.w, b.d)
      c.fillStyle = '#b394c8'
      c.fillRect(b.x - b.w / 2, b.z - b.d / 2, b.w, 0.41)
    }
  }
  c.strokeStyle = '#ffe18c'
  c.lineWidth = hud ? 0.78 : 0.6
  c.lineJoin = 'round'
  c.beginPath()
  c.moveTo(p.x, p.z)
  for (const q of directions(g)) c.lineTo(q.x, q.z)
  c.stroke()
  const dot = (q: Point, r: number, color: string) => {
    c.beginPath()
    c.arc(q.x, q.z, r, 0, Math.PI * 2)
    c.fillStyle = color
    c.fill()
  }
  if (!p.below)
    for (const d of g.guards) {
      if (d.stun) continue
      c.fillStyle = d.pursuit ? '#ff285388' : '#ff396447'
      c.beginPath()
      c.moveTo(d.x, d.z)
      c.arc(d.x, d.z, reach(d), Math.PI / 2 - d.yaw - 0.86, Math.PI / 2 - d.yaw + 0.86)
      c.closePath()
      c.fill()
      dot(d, city ? 1.12 : 0.9, '#ff315b')
    }
  if (!hud && g.scan > 0) {
    c.strokeStyle = '#65ffec'
    c.lineWidth = 0.25
    c.beginPath()
    c.arc(p.x, p.z, g.radius * (1 - g.scan / 0.75), 0, Math.PI * 2)
    c.stroke()
  }
  sites.forEach((s, i) => {
    if (!g.visible(i) || (s.secret && bit(p.found, i))) return
    const target = g.destination === i,
      safe = (i < 3 && bit(p.saved, i)) || g.active(i)
    const r = city ? 3.5 : hud ? 1.9 : 1.55
    const color = safe ? '#63ffad' : tone(i)
    if (target) dot(s, r + 1.1, '#fff')
    dot(s, r, color)
    c.save()
    c.translate(s.x, s.z)
    c.rotate(a)
    c.fillStyle = '#100926'
    c.font = 'bold ' + r * 1.35 + 'px sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(safe ? '✓' : s.glyph, 0, 0.2)
    c.restore()
  })
  for (const q of g.crowd) dot(q, hud ? 1 : 1.24, '#45ffff')
  arrow(c, '#fff', p.x, p.z, city ? 3.1 : hud ? 2.36 : 1.36, p.bearing)
  c.restore()
  if (hud) {
    c.fillStyle = '#ffedcd'
    c.font = 'bold 22px monospace'
    c.textAlign = 'center'
    c.fillText('N', w / 2 - Math.sin(a) * w * 0.43, h / 2 - Math.cos(a) * h * 0.43 + 7)
  }
}
export function glass(c: C, game: Tide, view: View, w: number, h: number) {
  const p = game.p
  if (!view) {
    chart(c, game, 'flat')
    return
  }
  c.clearRect(0, 0, w, h)
  const path = directions(game)
  for (let i = 1; i < Math.min(11, path.length - 1); i += 2) {
    const q = path[i],
      n = path[i + 1]
    if (!clearView(q, p, p.below)) break
    const a = view.project(q, 0.13),
      b = view.project(n, 0.13)
    if (a && b && dist(q, p) > 2.4) {
      const x = a.x * w,
        y = a.y * h
      if (Math.abs(x - w / 2) < h * 0.114 && y > h * 0.47) continue
      const angle = Math.atan2((b.x - a.x) * w, (a.y - b.y) * h)
      arrow(c, '#ffdb93ce', x, y, Math.min(8, 90 / (dist(q, p) + 1)), angle)
    }
  }
  const target = game.destination
  const q = sites[target],
    d = dist(q, p)
  const pos = view.project(q, 3.3)
  if (pos && d > 3.5 && pos.y > 0.16 && pos.y < 0.85 && clearView(q, p, p.below)) {
    c.fillStyle = '#100722da'
    c.font = 'bold 13px monospace'
    c.textAlign = 'center'
    const label = q.glyph + ' ' + Math.round(d) + ' m'
    const x = Math.max(42, Math.min(w - 42, pos.x * w)),
      y = pos.y * h
    c.fillRect(x - 36, y - 14, 72, 22)
    c.fillStyle = tone(target)
    c.fillText(label, x, y + 2)
  }
  if (!p.below)
    for (const g of game.guards) {
      if (!g.alert && !g.pursuit) continue
      const q = view.project(g, 3.65)
      if (q) {
        c.fillStyle = '#191020'
        c.fillRect(q.x * w - 24, q.y * h, 48, 5)
        c.fillStyle = g.pursuit ? '#ff326a' : '#ffe988'
        c.fillRect(q.x * w - 24, q.y * h, 48 * (g.pursuit ? 1 : g.alert), 5)
      }
    }
  if (game.tail && game.range > 9) {
    const angle = Math.atan2(game.tail.x - p.x, p.z - game.tail.z) - p.bearing
    const x = w / 2 + Math.sin(angle) * Math.min(w * 0.36, h * 0.33),
      y = h * 0.51 - Math.cos(angle) * h * 0.27
    arrow(c, '#67ffeb', x, y, 11, angle)
    c.fillStyle = '#69ffe5'
    c.font = 'bold 14px monospace'
    c.textAlign = 'center'
    c.fillText('✚ ' + Math.round(game.range) + ' m', x, y + 27)
  }
}
export function mapTitle(g: Tide) {
  return sites[g.destination].name[lang]
}
