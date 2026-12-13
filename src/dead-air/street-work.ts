import type { Port, Tide } from './tide'
import { dist, lineOfSight, sites, type Point } from './port'
import { neighbours, destinations } from './street-life'
import { line } from './story'

// Each person owns exactly one set of equipment. The two lanes are exclusive.
// Keep the previous work in service until the rig actually reaches its new site.
export const plan = (packed: number, id: number) => (packed >>> (id * 2)) & 3
export const choose = (packed: number, id: number, value: number) => (packed & ~(3 << (id * 2))) | (value << (id * 2))
export function installSite(p: Port, id: number): Point | undefined {
  return destinations[id][plan(p.fitted, id) - 2]
}
export function ready(p: Port, id: number) {
  const value = plan(p.street, id)
  return value >= 2 && value === plan(p.fitted, id)
}
export function tidyStreet(p: Port) {
  for (const key of ['street', 'fitted', 'tried'] as const) {
    if (!Number.isInteger(p[key]) || p[key] < 0 || p[key] > 255) p[key] = 0
  }
  for (let id = 0; id < 4; id++) {
    if (plan(p.street, id) < 2 || plan(p.fitted, id) === 1) p.fitted = choose(p.fitted, id, 0)
    if (plan(p.fitted, id) < 2 || plan(p.tried, id) !== plan(p.fitted, id)) p.tried = choose(p.tried, id, 0)
  }
}
// Mark a real crossing, sip or visit. A promise by itself does not change
// what the person remembers about the player.
export function remember(p: Port, id: number) {
  p.tried = choose(p.tried, id, plan(p.fitted, id))
}
export function noticeWork(g: Tide) {
  const p = g.p
  const people = neighbours(g)
  for (const n of people) {
    const next = plan(p.street, n.id)
    if (next < 2 || ready(p, n.id) || n.stop !== next || dist(n, destinations[n.id][next - 2]) > 2.65) continue
    if (n.id === 3 && (g.leap.lane >= 0 || g.leap.elevated || Math.abs(p.z) < 9)) continue
    p.fitted = choose(p.fitted, n.id, next)
    p.tried = choose(p.tried, n.id, 0)
    if (
      !p.below &&
      !p.room &&
      dist(n, p) < 11 &&
      !g.battle.active &&
      !g.battle.outcome &&
      !g.loft.active &&
      lineOfSight(n, p)
    ) {
      g.inform({
        message: [
          line(
            'Ася · «Горит! На этот раз держится».',
            'Asja · „Es leuchtet! Diesmal hält es.“',
            'Asya · “There! It’s staying lit this time.”'
          ),
          line(
            'Лев · «Синее кольцо видишь? Тебе туда».',
            'Lew · „Siehst du den blauen Ring? Da musst du hin.“',
            'Lev · “See that blue ring? That’s the spot.”'
          ),
          line(
            'Тая · «Поставь кружку вверх дном, когда допьёшь».',
            'Taja · „Den leeren Becher bitte umdrehen.“',
            'Taya · “Leave the cup upside down when you’re done.”'
          ),
          line('Марек · «Подтянул. Пробуй».', 'Marek · „Fest. Versuch’s.“', 'Marek · “That’ll hold. Give it a try.”'),
        ][n.id],
        fx: (['dynamo', 'snap', 'china', 'cable'] as const)[n.id],
      })
    }
  }
}
export function lightHere(p: Port) {
  switch (plan(p.fitted, 0)) {
    case 2:
      return !p.below && !p.room && p.x >= -35 && p.x <= 18 && p.z >= 36 && p.z <= 54
    case 3:
      return p.below && p.z >= 0 && Math.abs(p.x + 44) < 6.2
    default:
      return false
  }
}
export function stationEffects(g: Tide, dt: number) {
  const p = g.p
  g.tea = Math.max(0, g.tea - dt)
  if (p.below || p.room || g.leap.air || g.loft.active || g.battle.active || g.battle.outcome) return
  if (p.listensOnFoot & 2 && !p.ride && p.integrity < 100 && dist(p, sites[4]) < 4.8 && lineOfSight(p, sites[4])) {
    if (g.reliefUntil <= p.clock) {
      g.reliefUntil = p.clock + 20
      g.inform({
        message: line(
          'Врач · «Подойди к свету. Сейчас поправим».',
          'Arzt · „Komm ans Licht. Das kriegen wir hin.“',
          'Doctor · “Let me see you in the light. I can fix that.”'
        ),
        fx: 'snap',
      })
    }
    p.integrity = Math.min(100, p.integrity + dt * 46)
  }
  if (!p.fitted) return
  const kit = installSite(p, 1)
  if (kit && p.integrity < 100 && dist(p, kit) < 3.25 && lineOfSight(p, kit)) {
    if (g.reliefUntil <= p.clock) {
      g.reliefUntil = p.clock + 20
      g.inform({
        message: line(
          'Лев · Перевязочная. Задержись на три секунды.',
          'Lew · Verbandplatz. Bleib drei Sekunden hier.',
          'Lev · First aid. Stay for three seconds.'
        ),
        fx: 'snap',
      })
    }
    p.integrity = Math.min(100, p.integrity + dt * 34)
    remember(p, 1)
  }
  const kitchen = installSite(p, 2)
  if (kitchen && !p.ride && g.tea === 0 && dist(p, kitchen) < 2.95 && lineOfSight(kitchen, p)) {
    g.tea = 30
    g.stamina = 100
    g.exhaustion = false
    remember(p, 2)
    g.inform({
      message: line(
        'Чай Таи · Полминуты можно бежать без устали.',
        'Tajas Tee · Eine halbe Minute sprinten, ohne müde zu werden.',
        'Taya’s tea · Sprint for half a minute without tiring.'
      ),
      fx: 'china',
    })
  }
}

// Keep a way out if a kit was unpacked at the player's feet.
export function clipsEquipment(g: Tide, x: number, z: number) {
  const p = g.p
  if (!p.fitted) return false
  for (let id = 0; id < 4; id++) {
    const q = installSite(p, id)
    if (!q || g.leap.y > (id === 0 ? 2.16 : 0.98)) continue
    const gap = (x - q.x) ** 2 + (z - q.z) ** 2
    if (gap < (p.ride ? 0.82 : 0.61) ** 2 && gap < (p.x - q.x) ** 2 + (p.z - q.z) ** 2) return true
  }
  return false
}
