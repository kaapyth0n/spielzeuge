import { undertow, grates } from './undertow'
import { localMap, localNames } from './street-overlay'
import { boardingZoom, passengerMap } from './port-passenger-map'
import { finishGlass } from './port-strike-finale'
import { heights, wingGlass } from './loft-chart'
import { listens, onMap } from './sleeve-locations'
import { tape } from './profile'
import { streets, duelHud } from './port-strike-map'
import { kitMap, kitGlass } from './kit-glass'
import { ridePixel } from './kit-pixel'
import { layout, localOverlay } from './port-room-map'
import { aerials } from './port-receiver'
import { directions, destination } from './port-path'
import { parking } from './port-parking'
import { paintWalkClose, paintWalkTraces } from './port-walk-paint'
import type { Take } from './port-stage'
import { blocks, roadsX, roadsZ, axes, spans, clearView, dist, sites, tone, pt, type Point } from './port'
import { patrolMap } from './port-patrol-hud'
import { armed } from './port-patrol'
import { bit, type Tide } from './tide'
import { lang } from './ui'
import type { createView } from './port-view'

export type View = ReturnType<typeof createView>
type C = CanvasRenderingContext2D
const contactSites = Array.from({ length: 6 }, (_, id) => sites.findIndex((q) => q.actor === id))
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
  if (p.room) return layout(c, g, style)
  const hud = style === 'hud',
    city = style === 'city'
  const reception = style === 'flat' ? boardingZoom(g) : 1
  const scale = city ? w / (p.below ? 128 : 202) : hud ? w / 76 : ((Math.min(w, h) / 49) * reception) / g.cameraDistance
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
    c.fillStyle = hud ? '#16122e' : '#2c2844'
    c.fillRect(-94, -84, 188, 168)
    c.fillStyle = hud ? '#353054' : '#47405b'
    for (const x of roadsX) c.fillRect(x - 4, -84, 8, 168)
    for (const z of roadsZ) c.fillRect(-93, z - 4, 186, 8)
    c.fillStyle = '#184369'
    c.fillRect(-94, -7.5, 188, 15)
    for (const x of spans) {
      c.fillStyle = x && !g.bridge ? '#65a8b8' : x || g.bridge ? '#76c9e6' : '#b53a65'
      c.fillRect(x - 4, -7.5, 8, 15)
    }
    c.fillStyle = '#60648b'
    for (const q of parking) c.fillRect(q.x - 1.6, q.z - 0.68, 3.2, 1.36)
    for (const b of blocks) {
      c.fillStyle = '#0c0920'
      c.fillRect(b.x - b.w / 2, b.z - b.d / 2 + 0.9, b.w, b.d)
      c.fillStyle = b.h > 13 ? '#664d82' : '#483b6c'
      c.fillRect(b.x - b.w / 2, b.z - b.d / 2, b.w, b.d)
      c.fillStyle = '#ae8ecc'
      c.fillRect(b.x - b.w / 2, b.z - b.d / 2, b.w, 0.41)
    }
  }
  if (p.below && g.airPocket > p.clock) {
    const tail = g.tail ?? p
    c.save()
    c.strokeStyle = '#ffcb54'
    c.lineCap = 'round'
    c.lineWidth = 5.28 * Math.min(1, (g.airPocket - p.clock) / 0.41)
    c.beginPath()
    c.moveTo(p.x, p.z)
    c.lineTo(tail.x + 0.01, tail.z)
    c.stroke()
    c.restore()
  }
  c.strokeStyle = '#21142d'
  c.lineWidth = hud ? 1.53 : 1.23
  c.lineJoin = 'round'
  c.beginPath()
  c.moveTo(p.x, p.z)
  if (!g.loft.active && !g.battle.active && !g.battle.outcome && g.leap.lane < 0 && (!p.radio.on || p.below))
    for (const q of directions(g)) c.lineTo(q.x, q.z)
  c.stroke()
  c.strokeStyle = '#ffcb54'
  c.lineWidth = hud ? 0.81 : 0.61
  c.stroke()
  if (hud) {
    const glow = c.createRadialGradient(p.x, p.z, 1, p.x, p.z, 18)
    glow.addColorStop(0, '#89fdfa52')
    glow.addColorStop(1, '#58faff03')
    c.fillStyle = glow
    c.beginPath()
    c.moveTo(p.x, p.z)
    c.arc(p.x, p.z, 18, a - Math.PI / 2 - 0.65, a - Math.PI / 2 + 0.65)
    c.fill()
  }
  const dot = (q: Point, r: number, color: string) => {
    c.beginPath()
    c.arc(q.x, q.z, r, 0, Math.PI * 2)
    c.fillStyle = color
    c.fill()
  }
  if (!g.loft.active && !p.below) patrolMap(c, g, style)
  if (!hud && g.scan > 0) {
    c.strokeStyle = '#65ffec'
    c.lineWidth = 0.25
    c.beginPath()
    c.arc(p.x, p.z, g.radius * (1 - g.scan / 0.75), 0, Math.PI * 2)
    c.stroke()
  }
  if (!g.loft.active) {
    streets(c, g, style)
    aerials(c, g, city)
    if (!p.below && !p.room) {
      if (style === 'flat') paintWalkTraces(c, g, a)
      const { age, found, ring, at, index, press } = undertow(g)
      for (const [i, q] of grates.entries()) {
        const active = at === i ? ring : index === i ? press : age - [1.15, 2.45, 3.45][i]
        const lit = active >= 0 && active < 1.17
        if (!found && !lit && !g.scan && style !== 'flat') continue
        if (found === 7 && !lit && style !== 'flat') continue
        c.beginPath()
        c.arc(q.x, q.z, hud ? 0.94 : 1.35, 0, Math.PI * 2)
        c.fillStyle = found & (1 << i) ? '#86ffea' : '#ffc352'
        c.fill()
        if (lit) {
          c.beginPath()
          c.arc(q.x, q.z, 1.5 + active * 4.3, 0, Math.PI * 2)
          c.globalAlpha = 1 - active / 1.17
          c.strokeStyle = '#ffde94'
          c.lineWidth = 0.61
          c.stroke()
          c.globalAlpha = 1
        }
      }
      for (const [id, q] of listens.entries()) {
        if (!onMap(p, q, p.course, g.scan, id, tape.sleeve.found)) continue
        const size = city ? 2.36 : hud ? 1.18 : 1.55
        c.save()
        c.translate(q.x, q.z)
        c.rotate(a)
        c.fillStyle = p.course === 10 + id ? '#66fff0' : '#ffbb64'
        c.strokeStyle = '#100926'
        c.lineWidth = size * 0.35
        c.fillRect(-size, -size * 0.7, size * 2, size * 1.4)
        c.strokeRect(-size, -size * 0.7, size * 2, size * 1.4)
        c.fillStyle = '#160c34'
        for (const n of [-1, 1]) c.fillRect((n * 0.42 - 0.23) * size, -0.31 * size, 0.46 * size, 0.51 * size)
        c.restore()
      }
    }
    sites.forEach((s, i) => {
      if (reception > 1.12 && (i === 3 || i === 4)) return
      const lights = i === 15 && p.rangeLights
      if (!g.visible(i) || (s.secret && bit(p.found, i) && !lights)) return
      const target = g.visiting < 0 && !g.p.course && g.destination === i,
        safe = (i < 3 && bit(p.saved, i)) || g.active(i)
      const r = city ? 3.5 : hud ? 1.9 : 1.55
      const color = lights ? (lights === 2 ? '#8efffb' : '#ffcd68') : safe ? '#63ffad' : tone(i)
      if (target) dot(s, r + 1.1, '#fff')
      dot(s, r, color)
      c.save()
      c.translate(s.x, s.z)
      c.rotate(a)
      c.fillStyle = '#100926'
      c.font = 'bold ' + r * 1.35 + 'px sans-serif'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(lights ? (lights === 2 ? '✦' : '✧') : safe ? '✓' : s.glyph, 0, 0.2)
      c.restore()
    })
    kitMap(c, g, style)
    if (style === 'flat') passengerMap(c, g)
    if (p.out >= 0 && g.tail) {
      const contact = contactSites[p.out]
      const r = city ? 2.8 : hud ? 1.8 : 1.25
      dot(g.tail, r, tone(contact))
      c.save()
      c.translate(g.tail.x, g.tail.z)
      c.rotate(a)
      c.fillStyle = '#100926'
      c.font = 'bold ' + r * 1.35 + 'px sans-serif'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(sites[contact].glyph, 0, 0.1)
      c.restore()
    } else if (style !== 'flat') for (const q of g.crowd) dot(q, hud ? 1 : 1.24, '#45ffff')
  }
  localMap(c, g, style)
  heights(c, g, style)
  if (style === 'flat' && p.ride && !p.below && !g.loft.active) ridePixel(c, g, scale)
  else
    arrow(
      c,
      '#fff',
      p.x,
      p.z,
      city ? 3.1 : hud ? 2.36 : 1.36 / Math.sqrt(reception),
      g.loft.gliding && !city && style === 'flat' ? Math.PI - p.yaw : p.bearing
    )
  c.restore()
  if (hud) {
    c.save()
    c.translate(w * 0.5, h * 0.5)
    c.rotate(-a)
    for (let i = 0; i < 64; i++) {
      c.rotate(Math.PI / 32)
      c.fillStyle = i % 4 === 3 ? '#98f8fa' : '#d6a5ff77'
      c.fillRect(-1, -w * 0.49, 2, i % 4 === 3 ? 8 : 4)
    }
    c.restore()
    c.fillStyle = '#ffedcd'
    c.font = 'bold 22px monospace'
    c.textAlign = 'center'
    c.fillText('N', w / 2 - Math.sin(a) * w * 0.43, h / 2 - Math.cos(a) * h * 0.43 + 7)
  }
}
export function glass(c: C, game: Tide, view: View, w: number, h: number, take?: Take) {
  const p = game.p
  if (!view) {
    if (take?.walk) return paintWalkClose(c, take.walk, take.bottom)
    chart(c, game, 'flat')
    finishGlass(c, game, w, h)
    return
  }
  c.clearRect(0, 0, w, h)
  if (game.loft.active) return wingGlass(c, game, view, w, h)
  if (p.room) return localOverlay(c, game, view, w, h)
  if (game.battle.outcome) return finishGlass(c, game, w, h)
  kitGlass(c, game, view, w, h)
  duelHud(c, game, view, w, h)
  const target = game.destination
  const q = sites[target],
    d = dist(q, p)
  const pos = view.project(q, 3.3)
  localNames(c, game, view, w, h, p.course || game.visiting >= 0 ? undefined : pos)
  if (
    !game.battle.active &&
    game.visiting < 0 &&
    !p.course &&
    (!p.radio.on || p.below) &&
    pos &&
    d > 3.5 &&
    pos.y > 0.16 &&
    pos.y < 0.85 &&
    clearView(q, p, p.below)
  ) {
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
      if (!armed(g)) continue
      const q = clearView(p, g, false) && view.project(g, 3.43)
      if (!q) {
        const angle = Math.atan2(g.x - p.x, p.z - g.z) - p.bearing
        c.save()
        c.translate(w * 0.5, h * 0.555)
        c.rotate(angle)
        const r = Math.min(w * 0.24, h * 0.196)
        c.beginPath()
        c.arc(0, 0, r, -Math.PI * 0.5 - 0.24, -Math.PI * 0.5 + 0.24)
        c.lineWidth = 4
        c.strokeStyle = g.pursuit ? '#ff365e' : '#ffb869'
        c.shadowBlur = 6
        c.shadowColor = '#210619'
        c.stroke()
        arrow(c, c.strokeStyle, 0, -r - 6, 9, 0)
        c.restore()
      } else {
        c.fillStyle = '#191020'
        c.fillRect(q.x * w - 24, q.y * h, 48, 5)
        c.fillStyle = g.pursuit ? '#ff326a' : '#ffe988'
        c.fillRect(q.x * w - 24, q.y * h, 48 * (g.pursuit ? 1 - g.wind : g.alert), 5)
      }
    }
  if (game.tail && game.range > 9) {
    const angle = Math.atan2(game.tail.x - p.x, p.z - game.tail.z) - p.bearing
    const x = w / 2 + Math.sin(angle) * Math.min(w * 0.36, h * 0.33),
      y = h * 0.51 - Math.cos(angle) * h * 0.27
    const contact = contactSites[p.out]
    const tint = p.out >= 0 ? tone(contact) : '#67ffeb'
    arrow(c, tint, x, y, 11, angle)
    c.fillStyle = tint
    c.font = 'bold 14px monospace'
    c.textAlign = 'center'
    c.fillText((p.out >= 0 ? sites[contact].glyph : '✚') + ' ' + Math.round(game.range) + ' m', x, y + 27)
  }
}
export function mapTitle(g: Tide) {
  return destination(g).name[lang]
}
