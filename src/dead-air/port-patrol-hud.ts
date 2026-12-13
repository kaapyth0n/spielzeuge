import { dist, lineOfSight } from './port'
import { armed, reach, sightDistance, strikingRadius } from './port-patrol'
import { line, type Text } from './story'
import type { Tide } from './tide'

export function patrolTip(game: Tide): Text | undefined {
  const d = game.patrol.lead
  if (!d || d.stun || game.loft.active || game.p.room || game.p.below || game.battle.active) return
  const { p, kit } = game
  if (d.phase === 'signal') return
  if (d.phase === 'search')
    return line('× Дрон потерял след', '× Drohne hat die Spur verloren', '× Drone lost sight of you')
  if (!armed(d)) return
  const pulseReady = !game.cooldown || kit.ready(game)
  const linked = !d.group || kit.linked(game)
  if (kit.mirror && linked) return line('Зеркало держит удар', 'Spiegel aktiv', 'Mirror ready to deflect')
  if (pulseReady && kit.pulse === 1 && linked)
    return line('Включи зеркало!', 'Spiegel einschalten!', 'Raise the mirror!')
  // A single call to action through acquisition and pursuit. The pulse
  // button lights up on entry into range instead of interrupting the line.
  if (d.phase !== 'charge') {
    if (d.group) return line('Прикрой группу', 'Schütze die Gruppe', 'Cover the group')
    if (p.job >= 0)
      return line('Груз замечен · за угол!', 'Fracht entdeckt · in Deckung!', 'Cargo spotted · take cover!')
    if (p.escort >= 0)
      return line('Конвой замечен · за угол!', 'Konvoi entdeckt · in Deckung!', 'Convoy spotted · take cover!')
    return line('Сигнал выдал тебя · за угол!', 'Signal geortet · in Deckung!', 'Ping traced · take cover!')
  }
  if (!d.group) return line('Рывком из круга!', 'Raus aus dem Kreis!', 'Sprint out of the ring!')
  if (canStun(game)) return line('Прикрой группу · импульс!', 'Gruppe schützen · Puls!', 'Cover the group · pulse!')
  return line('Группа в луче · ищи укрытие!', 'Gruppe im Licht · Deckung!', 'Group in the beam · find cover!')
}

export function canStun(game: Tide) {
  const d = game.patrol.lead
  return !!(
    d &&
    armed(d) &&
    !game.kit.pulse &&
    (!game.cooldown || game.kit.ready(game)) &&
    dist(game.p, d) < game.radius &&
    lineOfSight(game.p, d)
  )
}

export function patrolMap(c: CanvasRenderingContext2D, game: Tide, style: 'hud' | 'city' | 'flat') {
  const { p } = game
  const duty = (game.patrol.scanning || (style === 'city' && (p.escort >= 0 || p.job >= 0))) && !game.battle.active
  const size = style === 'city' ? 1.36 : style === 'hud' ? 1.12 : 0.84
  c.save()
  for (const d of game.guards) {
    if (d.stun || d.offline || (style !== 'city' && dist(p, d) > 64)) continue
    const hunt = armed(d),
      search = d.phase === 'search' || d.phase === 'signal'
    const live = duty && !d.lock && (!game.patrol.lead || game.patrol.lead === d)
    const color = hunt && d.phase !== 'mark' ? '#ff466e' : search || live || hunt ? '#ffc169' : '#97a8c9'
    if ((hunt || search || live) && d.phase !== 'charge') {
      c.fillStyle = color + (hunt ? '4a' : search ? '33' : '26')
      c.beginPath()
      c.moveTo(d.x, d.z)
      const n = 20
      for (let i = 0; i <= n; i++) {
        const a = d.yaw + 0.86 * ((2 * i) / n - 1),
          x = Math.sin(a),
          z = Math.cos(a)
        const r = sightDistance(d, x, z, reach(d))
        c.lineTo(d.x + r * x, d.z + r * z)
      }
      c.closePath()
      c.fill()
    }
    const r = (hunt || search ? 1.24 : live ? 1 : 0.69) * size
    c.save()
    c.translate(d.x, d.z)
    c.rotate(-d.yaw)
    c.beginPath()
    c.moveTo(0, r * 1.35)
    c.lineTo(-r * 0.95, -r * 0.76)
    c.lineTo(r * 0.95, -r * 0.76)
    c.closePath()
    c.fillStyle = color
    c.strokeStyle = '#161026'
    c.lineWidth = 0.31 * size
    c.stroke()
    c.fill()
    c.restore()
    if (search || hunt) {
      const q = d.point
      c.save()
      c.strokeStyle = search ? '#ffcf86' : color
      c.lineWidth = size * 0.28
      c.beginPath()
      c.moveTo(d.x, d.z)
      c.lineTo(q.x, q.z)
      if (search) c.setLineDash([0.8, 0.47])
      c.stroke()
      c.setLineDash([])
      if (search) {
        c.lineWidth = 0.5 * size
        c.beginPath()
        c.moveTo(q.x - size, q.z - size)
        c.lineTo(q.x + size, q.z + size)
        c.moveTo(q.x - size, q.z + size)
        c.lineTo(q.x + size, q.z - size)
        c.stroke()
      } else if (d.phase === 'charge') {
        c.beginPath()
        c.arc(q.x, q.z, strikingRadius, 0, Math.PI * 2)
        c.fillStyle = '#ff255059'
        c.fill()
        c.stroke()
        c.strokeStyle = '#ffead8'
        c.beginPath()
        c.arc(q.x, q.z, strikingRadius * (1 - d.wind), 0, Math.PI * 2)
        c.stroke()
      }
      c.restore()
    }
  }
  c.restore()
}
