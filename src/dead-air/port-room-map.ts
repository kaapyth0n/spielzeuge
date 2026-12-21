import { translations } from './voice-lines'
import type { Tide } from './tide'
import type { View } from './port-hud'
import { venueObjective, venueTarget } from './room-stories'
import { isHost, furnishings, labels, resident } from './port-indoors'
import { roomBoxes } from './room-plan'
import { contacts } from './story'
import { lang, t, btn } from './ui'
import { sites } from './port'
import { studioStep } from './port-script'
import { radioObjective } from './port-probe'

export function roomName(g: Tide, id: string) {
  return isHost(id) ? contacts[resident(g)][0][lang] : labels[id][lang]
}
const symbol = ['●', '♫', '◆', '✦', '✦', '↓']
const icon = (name: string, i: number) =>
  name === 'starter' ? 'ϟ' : name === 'projector' ? '◉' : name === 'dispatch' || name === 'booth' ? '☎︎' : symbol[i]
const pigment = ['#ff7398', '#73fff1', '#ffe588', '#efd5ff', '#efd5ff', '#f7a94a']
export function roomObjective(g: Tide) {
  if (g.p.room === 1 || g.p.room === 8) return venueObjective(g)
  return studioStep(g)?.tip ?? radioObjective(g.p.radio)
}
export function floorGuide(g: Tide) {
  const id = g.p.room
  if (!id) return ''
  return `<article class="pr-atlas">
    <div class="pr-map"><h2>${sites[id].name[lang]}</h2><canvas width="804" height="700" id="pr-big"></canvas></div>
    <div class="pr-sites"><h3 data-voice>${roomObjective(g)[lang]}</h3>
    ${furnishings[id]
      .map(
        (q, i) => `<span><b style="color:${pigment[i]}">${i + 1}　${icon(q.id, i)}　${roomName(g, q.id)}</b></span>`
      )
      .join('')}
    ${id === 1 || id === 8 ? '' : btn('manual', t(...translations('city-receiver')))}
    ${btn('outside', labels.door[lang], 'hot')}
    </div>
  </article>`
}
type C = CanvasRenderingContext2D
export function layout(c: C, g: Tide, style: 'hud' | 'city' | 'flat') {
  const p = g.p,
    id = p.room
  if (!id) return
  const w = c.canvas.width,
    h = c.canvas.height
  const city = style === 'city'
  const scale = Math.min(w, h) / (style === 'hud' ? 17.8 : city ? 14.14 : 18.3 * g.cameraDistance)
  c.fillStyle = '#0b1027'
  c.fillRect(0, 0, w, h)
  c.save()
  c.translate(w * 0.5, h * (style === 'flat' ? 0.525 : 0.5))
  c.scale(scale, scale)
  if (!city) c.rotate(-p.ra)
  c.fillStyle = id === 8 ? '#153242' : id === 7 ? '#241b44' : '#412339'
  const stroke = id === 8 ? '#5dced9' : id === 7 ? '#9081ce' : '#dc8e7c'
  c.lineWidth = 0.11
  c.strokeStyle = stroke
  c.fillRect(-7, -6, 14, 12)
  c.strokeRect(-7, -6, 14, 12)
  c.fillStyle = '#806699'
  for (const b of roomBoxes[id]) {
    c.fillStyle = b.h > 1.5 ? '#80629a' : '#533f72'
    c.fillRect(b.x - b.a, b.z - b.b, b.a * 2, b.b * 2)
    c.strokeStyle = stroke
    c.lineWidth = 0.06
    c.strokeRect(b.x - b.a, b.z - b.b, b.a * 2, b.b * 2)
  }
  c.save()
  c.fillStyle = '#6bffff45'
  c.translate(p.rx, p.rz)
  c.rotate(p.ra)
  c.beginPath()
  c.moveTo(0, 0)
  c.arc(0, 0, 1.96, -2.14, -1.0)
  c.fill()
  c.fillStyle = 'white'
  c.beginPath()
  c.moveTo(0, -0.52)
  c.lineTo(0.41, 0.44)
  c.lineTo(0, 0.27)
  c.lineTo(-0.41, 0.44)
  c.fill()
  c.restore()
  const target = studioStep(g)?.target ?? venueTarget(g)
  furnishings[id].forEach((q, i) => {
    c.save()
    c.translate(q.x, q.z)
    if (!city) c.rotate(p.ra)
    if (q.id === target) {
      c.strokeStyle = '#ffe89b'
      c.lineWidth = 0.11
      c.beginPath()
      c.arc(0, 0, 0.739, 0, Math.PI * 2)
      c.stroke()
    }
    c.fillStyle = pigment[i]
    c.beginPath()
    c.arc(0, 0, city ? 0.42 : 0.49, 0, Math.PI * 2)
    c.fill()
    c.scale(1 / scale, 1 / scale)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = '800 ' + Math.max(11, Math.floor(scale * 0.62)) + 'px sans-serif'
    c.fillStyle = '#100926'
    c.fillText(city ? String(i + 1) : icon(q.id, i), 0, 0)
    c.restore()
  })
  c.restore()
}
export function localOverlay(c: C, game: Tide, view: View, w: number, h: number) {
  const { p } = game
  if (!p.room || !view) return
  const target = studioStep(game)?.target ?? venueTarget(game)
  furnishings[p.room].forEach((q, i) => {
    const coords = view.project(q, q.y + 0.24)
    // Keep the markers above Nika's face and the spoon in portrait view.
    const raised = p.room === 7 && (q.id === 'nika' || q.id === 'tape') ? 10 : 0
    const visible = coords && coords.y >= 0.14 && coords.y <= 0.83 && coords.x >= 0.04 && coords.x <= 0.96
    if (!visible && q.id === target) {
      const dx = q.x - p.rx,
        dz = q.z - p.rz
      const side = dx * Math.cos(p.ra) + dz * Math.sin(p.ra)
      const ahead = dx * Math.sin(p.ra) - dz * Math.cos(p.ra)
      if (Math.hypot(dx, dz) > 1.94) {
        c.save()
        const direction = side > 0 ? 1 : -1
        c.translate(direction > 0 ? w - 24 : 24, h * 0.484)
        c.rotate(ahead < -0.9 ? direction * 0.66 : 0)
        c.fillStyle = '#ffe89b'
        c.strokeStyle = '#10091fd9'
        c.lineWidth = 2
        c.beginPath()
        c.moveTo(direction * 9, 0)
        c.lineTo(-direction * 5, -8)
        c.lineTo(-direction * 5, 8)
        c.closePath()
        c.fill()
        c.stroke()
        c.restore()
      }
    }
    if (!visible) return
    c.save()
    const size = w < 600 ? 10 : 12
    c.translate(coords.x * w, coords.y * h - raised)
    c.fillStyle = '#10091fd9'
    c.strokeStyle = pigment[i]
    c.lineWidth = 1.5
    c.beginPath()
    c.arc(0, 0, size, 0, Math.PI * 2)
    c.fill()
    c.stroke()
    c.fillStyle = pigment[i]
    c.font = '700 ' + (size + 1) + 'px sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(icon(q.id, i), 0, 1)
    if (q.id === target) {
      c.beginPath()
      c.arc(0, 0, size + 4, 0, Math.PI * 2)
      c.strokeStyle = '#ffe89b'
      c.stroke()
    }
    c.restore()
  })
}
