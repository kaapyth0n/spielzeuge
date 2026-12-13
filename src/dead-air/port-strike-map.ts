import { crane } from './port-strike-finale'
import { arrived, berth } from './port-reunion'
import type { View } from './port-hud'
import type { Tide } from './tide'
import { packs, release, type QuayEvent } from './quay'
import { bit } from './tide'
import { floatAt, belayed } from './port-leap'
import { clamp, dist, type Point } from './port'
import { t } from './ui'
type C = CanvasRenderingContext2D

export function streets(c: C, g: Tide, style: 'hud' | 'city' | 'flat') {
  const { p, leap: l, battle: b } = g
  if (p.room || p.below) return
  const full = style === 'city'
  const flat = style === 'flat'
  c.save()
  if (arrived(p)) {
    c.save()
    c.translate(berth.x, berth.z)
    c.fillStyle = '#ff5a76'
    c.fillRect(-3.92, -6.8, 7.84, 3.8)
    c.fillStyle = '#86ffda'
    c.beginPath()
    c.arc(0, 0, full ? 3 : 2, 0, Math.PI * 2)
    c.fill()
    c.rotate(full ? 0 : p.bearing)
    c.fillStyle = '#241325'
    c.font = 'bold 3px sans-serif'
    c.textAlign = 'center'
    c.fillText(p.berth === 1 ? '✚' : 'V', 0, 1.14)
    c.restore()
  }
  for (let id = 0; id < 9; id++) {
    const q = floatAt(id, p.clock, p)
    const charged = belayed(p, q.lane) || bit(p.ferries, q.lane) || (l.lane === q.lane && bit(l.crossed, id % 3))
    c.strokeStyle = q.warn > 0.45 ? '#ff4774' : charged ? '#5eff9e' : '#ffce87'
    c.lineWidth = 0.21
    c.strokeRect(q.x - q.a, q.z - q.b, 2 * q.a, 2 * q.b)
    if (!q.submerged) {
      c.fillStyle = c.strokeStyle
      c.fillRect(q.x - q.a + 0.19, q.z - q.b + 0.19, 2 * q.a - 0.38, 2 * q.b - 0.38)
    }
  }
  packs.forEach((v, i) => {
    const marked = i + 1 === p.course
    const done = bit(p.victory, i)
    if (!full && !marked && (done || (flat && i !== 3))) return
    c.save()
    c.translate(v.x, v.z)
    c.rotate(Math.PI * 0.25)
    const span = full ? 2.36 : 1.55
    c.fillStyle = done ? '#71fbc8' : i === 3 ? '#ffc974' : '#ff426b'
    c.lineWidth = marked ? 0.6 : 0.21
    c.strokeStyle = marked ? 'white' : '#180b2a'
    c.fillRect(-span, -span, span * 2, span * 2)
    c.strokeRect(-span, -span, span * 2, span * 2)
    c.rotate(-Math.PI * 0.25 + (full ? 0 : p.bearing))
    c.font = '900 ' + span * 1.67 + 'px sans-serif'
    c.fillStyle = '#190c24'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(done ? '✓' : i === 3 ? 'Ω' : String(i + 1), 0, 0)
    c.restore()
  })
  if (flat) {
    crane(c, g)
    for (let index = 0; index < 3; index++) {
      if (!bit(p.victory, index)) continue
      const mark = b.street.signal(index, p.clock)
      c.save()
      c.translate(mark.x, mark.z)
      c.fillStyle = '#100926'
      c.strokeStyle = mark.t < release.clatter ? '#ff8b67' : '#61eaff'
      c.lineWidth = 0.21
      c.beginPath()
      c.arc(0, 0, 0.98, 0, Math.PI * 2)
      c.stroke()
      c.fill()
      c.fillStyle = c.strokeStyle
      c.fillRect(-0.42, -0.42, 0.84, 0.84)
      c.restore()
    }
    for (const e of b.street.leaving.values()) {
      c.save()
      c.translate(e.x, e.z)
      c.rotate(-e.yaw)
      c.fillStyle = '#7075a7'
      c.fillRect(-0.56, -0.63, 1.12, 1.26)
      c.fillStyle = '#bad6ef'
      c.fillRect(-0.49, 0.18, 0.98, 0.18)
      c.restore()
    }
    for (const q of b.threats) {
      c.fillStyle = q.live ? '#fedf9baa' : q.kind === 'wave' ? '#43fff389' : '#ff376d85'
      c.save()
      c.translate(q.x, q.z)
      c.rotate(-q.yaw)
      if (q.kind === 'rush') c.fillRect(-q.radius, 0, 2 * q.radius, q.reach)
      else if (q.kind === 'wave') {
        c.strokeStyle = c.fillStyle
        c.lineWidth = q.radius * 2
        c.beginPath()
        c.arc(0, 0, q.reach, 0, Math.PI * 2)
        c.stroke()
      } else {
        const arc = q.kind === 'slam' ? Math.PI * 2 : q.arc
        c.beginPath()
        c.moveTo(0, 0)
        c.arc(0, 0, q.kind === 'slam' ? q.radius : q.reach, Math.PI / 2 - arc / 2, Math.PI / 2 + arc / 2)
        c.fill()
      }
      c.restore()
    }
    for (const pod of b.pods) {
      if (!pod.active || pod.hp <= 0) continue
      c.fillStyle = pod.open ? '#6effea' : '#d68457'
      c.fillRect(pod.x - 0.9, pod.z - 0.9, 1.8, 1.8)
    }
    if (b.pack === 3 && b.active && b.boss.phase === 'tell') {
      c.fillStyle = b.boss.vulnerable ? '#ffd965' : '#c42759'
      c.fillRect(b.boss.x - 1, b.boss.z - 1, 2, 2)
    }
  }
  if (!full)
    for (const e of b.enemies) {
      if (e.hp <= 0 || bit(p.victory, e.pack)) {
        if (flat && e.move === 'down') {
          c.save()
          c.globalAlpha = 0.86
          c.translate(e.x, e.z)
          c.rotate(-e.yaw)
          c.fillStyle = '#874976'
          c.fillRect(-0.52, -1.09, 1.04, 1.89)
          c.fillStyle = '#ff9f91'
          c.fillRect(-0.34, 0.66, 0.68, 0.66)
          c.restore()
        }
        continue
      }
      c.save()
      c.translate(e.x, e.z)
      c.fillStyle = e.flash > 0 ? '#fff' : e.model === 4 ? '#ec824e' : e.model === 5 ? '#bb69ed' : '#ff2560'
      c.beginPath()
      c.arc(0, 0, flat ? 0.79 : 0.69, 0, Math.PI * 2)
      c.fill()
      if (flat) {
        c.strokeStyle = e.key === b.target ? '#fff5b9' : '#0a0a18'
        c.lineWidth = 0.16
        c.stroke()
        c.rotate(p.bearing)
        c.fillStyle = '#170f28'
        c.fillRect(-1.35, -1.47, 2.7, 0.34)
        c.fillStyle = '#ff7762'
        c.fillRect(-1.35, -1.47, (2.7 * e.hp) / e.maxHp, 0.32)
      }
      c.restore()
    }
  if (flat && l.air) {
    c.strokeStyle = '#7dffec'
    c.lineWidth = 0.16
    c.beginPath()
    c.arc(p.x, p.z, 1.34 + 0.5 * l.y, 0, Math.PI * 2)
    c.stroke()
  }
  c.restore()
}

function caption(e: QuayEvent) {
  switch (e.kind) {
    case 'parry':
      return t('ПАРИРОВАНИЕ', 'PARIERT', 'PARRY')
    case 'dodge':
      return t('УХОД', 'AUSWEICHEN', 'DODGE')
    case 'break':
      return t('ПРОБОЙ', 'DURCHBRUCH', 'BREAK')
    case 'block':
      return t('БЛОК', 'BLOCK', 'BLOCK')
    default:
      return ''
  }
}
export function duelHud(c: C, g: Tide, view: View, w: number, h: number) {
  if (!view || g.p.below || g.p.room || g.p.radio.on) return
  const { battle: b, p } = g
  const mobile = w < 650 || h < 490
  c.save()
  function bar(pt: Point, y: number, frac: number, shield: number, target: boolean, blink = false) {
    const q = view!.project(pt, y)
    if (!q || q.y < 0.095 || q.y > 0.88) return
    const a = mobile ? 52 : 78
    const x = clamp(q.x * w, a / 2 + 5, w - a / 2 - 5) - a / 2,
      z = q.y * h
    c.fillStyle = '#100921e8'
    c.fillRect(x - 2, z - 2, a + 4, 13)
    c.fillStyle = blink ? '#fff' : target ? '#ffce77' : '#ff4461'
    c.fillRect(x, z, a * clamp(frac, 0, 1), 5)
    c.fillStyle = '#7defff'
    c.fillRect(x, z + 7, a * clamp(shield, 0, 1), 2)
    if (target) {
      c.fillStyle = '#ffd38f'
      c.beginPath()
      c.moveTo(x - 3, z + 2)
      c.lineTo(x - 9, z - 2)
      c.lineTo(x - 9, z + 8)
      c.fill()
    }
  }
  for (const e of b.enemies) {
    if (e.hp <= 0 || bit(p.victory, e.pack)) continue
    const active = b.active && b.pack === e.pack
    if (active) {
      bar(e, 2.28, e.hp / e.maxHp, e.guard, b.target === e.key, e.flash > 0.1)
    } else if (!b.active && dist(e, p) < 14) {
      const q = view.project(e, 2.39)
      if (!q) continue
      c.save()
      c.translate(q.x * w, q.y * h)
      c.rotate(Math.PI / 4)
      c.fillStyle = '#29082a'
      c.strokeStyle = '#ff618c'
      c.lineWidth = 2
      c.fillRect(-6, -6, 12, 12)
      c.strokeRect(-6, -6, 12, 12)
      c.fillStyle = '#fff0c4'
      c.fillRect(-3, -3, 6, 6)
      c.restore()
    }
  }
  for (const pod of b.pods)
    if (pod.active && pod.hp > 0) bar(pod, 2.8, pod.hp / pod.maxHp, pod.open ? 0 : 1, pod.open, pod.flash > 0)
  for (const e of g.events) {
    const age = p.clock - e.time
    if (age > 0.72) continue
    const label = caption(e)
    if (!label) continue
    const q = view.project(e, 2.71 + age * 0.88)
    if (!q) continue
    c.font = 'bold italic ' + (mobile ? 13 : 18) + 'px sans-serif'
    c.textAlign = 'center'
    c.lineJoin = 'round'
    c.globalAlpha = clamp(2.4 - age * 3.4, 0, 1)
    c.fillStyle = '#fff6a2'
    c.strokeStyle = '#18072a'
    c.lineWidth = 4
    c.strokeText(label, q.x * w, q.y * h)
    c.fillText(label, q.x * w, q.y * h)
  }
  c.restore()
}
