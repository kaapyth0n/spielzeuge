import type { Tide } from './tide'
import type { View } from './port-hud'
import { neighbours } from './street-life'
import { colours, people } from './street-voices'
import { plan, installSite } from './street-work'
import { lineOfSight, dist } from './port'
import { lang, btn, t } from './ui'

type C = CanvasRenderingContext2D
const canMeet = (g: Tide) => {
  const p = g.p
  return !(
    p.room ||
    p.below ||
    p.ride ||
    p.job >= 0 ||
    p.out >= 0 ||
    p.escort >= 0 ||
    p.radio.on ||
    g.leap.elevated ||
    g.battle.active ||
    g.battle.outcome ||
    g.patrol.threat ||
    g.loft.active
  )
}
export function localMap(c: C, g: Tide, style: 'hud' | 'city' | 'flat') {
  const p = g.p,
    city = style === 'city',
    flat = style === 'flat'
  if (g.loft.active || p.room) return
  if (p.below) {
    if (plan(p.fitted, 0) === 3) {
      c.fillStyle = colours[0]
      for (let i = 1; i <= 9; i++) c.fillRect(-47.42, i * 4.5 - 1, 0.55, 2)
    }
    return
  }
  const a = city ? 0 : p.bearing
  if (p.fitted)
    for (let id = 0; id < 4; id++) {
      const q = installSite(p, id)
      if (!q || (!city && dist(p, q) > 42)) continue
      c.save()
      c.translate(q.x, q.z)
      c.rotate(a)
      const size = city ? 1.76 : flat ? 0.9 : 1.04
      c.scale(size, size)
      c.fillStyle = '#160f2e'
      c.strokeStyle = colours[id]
      c.lineWidth = 0.27
      c.fillRect(-1, -1, 2, 2)
      c.strokeRect(-1, -1, 2, 2)
      c.fillStyle = colours[id]
      if (id === 1) {
        c.fillRect(-0.2, -0.68, 0.4, 1.36)
        c.fillRect(-0.68, -0.2, 1.36, 0.4)
      } else if (id === 2) {
        c.fillRect(-0.63, -0.26, 0.91, 0.84)
        c.strokeRect(0.24, -0.1, 0.38, 0.36)
        c.fillRect(-0.34, -0.79, 0.23, 0.33)
      } else if (id === 0) {
        c.beginPath()
        c.arc(0, -0.17, 0.48, 0, Math.PI * 2)
        c.fill()
        c.fillRect(-0.27, 0.48, 0.54, 0.16)
      } else {
        c.beginPath()
        c.arc(0, 0, 0.53, 0, Math.PI * 2)
        c.stroke()
      }
      c.restore()
    }
  if (!canMeet(g) && !city && g.visiting < 0) return
  for (const n of neighbours(g)) {
    const gap = dist(n, p)
    if (!city && gap > 33) continue
    c.save()
    c.translate(n.x, n.z)
    c.rotate(a)
    const size = city ? 2.54 : flat ? 1.08 : 1.42
    c.scale(size, size)
    if (n.id === g.visiting) {
      c.strokeStyle = '#fffcc9'
      c.lineWidth = 0.21
      c.beginPath()
      c.arc(0, 0, 1.52, 0, Math.PI * 2)
      c.stroke()
    }
    c.fillStyle = colours[n.id]
    c.strokeStyle = '#190c29'
    c.lineWidth = 0.28
    c.beginPath()
    c.moveTo(-0.74, -0.84)
    c.lineTo(0.74, -0.84)
    c.quadraticCurveTo(1, -0.84, 1, -0.61)
    c.lineTo(1, 0.18)
    c.quadraticCurveTo(1, 0.39, 0.74, 0.39)
    c.lineTo(0.19, 0.39)
    c.lineTo(-0.51, 0.94)
    c.lineTo(-0.51, 0.39)
    c.lineTo(-0.74, 0.39)
    c.quadraticCurveTo(-1, 0.39, -1, 0.18)
    c.lineTo(-1, -0.61)
    c.quadraticCurveTo(-1, -0.84, -0.74, -0.84)
    c.fill()
    c.stroke()
    c.fillStyle = '#190c29'
    c.fillRect(-0.6, -0.33, 1.2, 0.26)
    if (flat && gap < 15 && lineOfSight(p, n)) {
      c.font = 'bold 1.07px sans-serif'
      c.textBaseline = 'bottom'
      c.textAlign = 'center'
      c.lineWidth = 0.29
      const label = people[n.id].name[lang]
      c.strokeText(label, 0, -1.05)
      c.fillStyle = colours[n.id]
      c.fillText(label, 0, -1.05)
    }
    c.restore()
  }
}
// Use a single quiet name beside a person close enough to walk up to.
// No sign through walls and no second compass on a job.
export function localNames(
  c: C,
  g: Tide,
  view: NonNullable<View>,
  w: number,
  h: number,
  goal?: { x: number; y: number }
) {
  if (!canMeet(g)) return
  const p = g.p
  for (const n of neighbours(g)) {
    const d = dist(n, p)
    if (d > 13.5 || d < 2.8 || !lineOfSight(n, p)) continue
    const here = view.project(n, 2.28)
    if (!here || here.y < 0.225 || here.y > 0.695 || here.x * w < 48 || here.x * w > w - 52) continue
    const x = here.x * w,
      y = here.y * h
    if ((x < 185 || x > w - 153) && y < 142) continue
    if (goal && Math.abs(goal.x * w - x) < 78 && Math.abs(goal.y * h - y) < 28) continue
    const who = people[n.id].name[lang]
    c.save()
    c.globalAlpha = Math.min(0.99, (13.5 - d) / 2.5, (d - 2.8) / 1.12)
    c.textAlign = 'center'
    c.textBaseline = 'bottom'
    c.font = '700 ' + (w > 880 ? 14 : 12) + 'px sans-serif'
    c.strokeStyle = '#120925c8'
    c.lineWidth = 3.5
    c.lineJoin = 'round'
    c.strokeText(who, x, y - 5)
    c.fillStyle = colours[n.id]
    c.fillText(who, x, y - 5)
    c.beginPath()
    c.moveTo(x - 3.6, y - 2.8)
    c.lineTo(x + 3.6, y - 2.8)
    c.lineTo(x, y + 0.9)
    c.closePath()
    c.fill()
    c.restore()
  }
}
export { canMeet }
export function localList(g: Tide) {
  const p = g.p
  if (
    p.room ||
    p.below ||
    p.escort >= 0 ||
    p.job >= 0 ||
    p.out >= 0 ||
    p.radio.on ||
    g.loft.active ||
    g.battle.active ||
    g.battle.outcome
  )
    return ''
  const label = t('Люди порта', 'Hafenleute', 'People of the port')
  return `<section class="ne-list" aria-label="${label}"><h4>${label}</h4>${neighbours(g)
    .map((n) => {
      const i = n.id,
        person = people[i]
      const d = Math.round(dist(p, n))
      const name = person.name[lang]
      const active = g.visiting === i
      const action = active
        ? t('Убрать метку', 'Markierung löschen', 'Unmark')
        : t('Показать путь', 'Weg zeigen', 'Show the way')
      const enRoute = plan(p.street, i) > 1 && plan(p.street, i) !== plan(p.fitted, i)
      const role = enRoute ? t('В пути', 'Unterwegs', 'On the way') : person.trade[lang]
      const distance = d + t(' м', ' m', ' m')
      return btn(
        'lookfor' + i,
        `<i aria-hidden="true">${
          active ? '×' : '••'
        }</i><span>${name} <small>${distance}</small><em>${role}</em></span>`,
        '',
        `style="--ne:${colours[i]}" aria-pressed="${active}" aria-label="${action} · ${name} · ${role} · ${distance}"`
      )
    })
    .join('')}</section>`
}
