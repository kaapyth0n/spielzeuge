import { translations } from './voice-lines'
import { locals, rings, toward } from './loft-plan'
import { residentAt } from './loft-wing'
import { line } from './story'
import type { Tide } from './tide'

// Each envelope can be the first one found. The four pieces come together
// only after all of the neighbours have received their part of the screening.
export const mailName = line(...translations('letter-mail'))
export const routeHints = [
  line(...translations('letter-ivo')),
  line(...translations('letter-nora')),
  line(...translations('letter-vadim')),
  line(...translations('letter-lina')),
]
export const departure = [rings[4], rings[5], { x: -59, z: -41 }, rings[8]]
export const envelopes = [
  {
    title: line('Синий почерк', 'Blaue Tinte', 'Blue ink'),
    ask: line(...translations('letter-ink')),
    answer: line(...translations('letter-power')),
    after: line(...translations('letter-hand')),
  },
  {
    title: line('Место у прохода', 'Platz am Gang', 'Aisle seat'),
    ask: line(...translations('letter-ticket')),
    answer: line(...translations('letter-seat')),
    after: line(...translations('letter-boots')),
  },
  {
    title: line('Бельевая верёвка', 'Wäscheleine', 'Washing line'),
    ask: line(...translations('letter-rope')),
    answer: line(...translations('letter-sheets')),
    after: line(...translations('letter-knot')),
  },
  {
    title: line('Немые клавиши', 'Stumme Tasten', 'Silent keys'),
    ask: line(...translations('letter-keys')),
    answer: line(...translations('letter-note')),
    after: line(...translations('letter-waltz')),
  },
]
export const finale = line(...translations('letter-final'))
export const receiver = (mail: number) => (mail + 1) % locals.length
export function post(g: Tide, choice: 'accept' | 'beacon' | 'pay' | 'return') {
  const n = residentAt(g),
    s = g.p.loft
  if (!n) return
  const id = n.id
  if (choice === 'accept') {
    if (s.mail !== -1 || s.quests & (1 << id)) return
    s.mail = id
    s.sealed = true
    g.p.bearing = toward(g.p, departure[id])
    g.p.yaw = Math.PI - g.p.bearing
    return { type: 'accepted' as const, id }
  }
  const from = s.mail
  if (from < 0 || s.quests & (1 << from)) return
  if (choice === 'return') {
    if (id !== from) return
    s.mail = -1
    s.sealed = false
    return { type: 'returned' as const, id }
  }
  if (id !== receiver(from)) return
  const clean = s.sealed
  const beacon = choice === 'beacon'
  const cash = (beacon ? 80 : 210) + (clean ? 90 : 0)
  const first = !s.quests
  s.quests |= 1 << from
  if (beacon) s.beacons |= 1 << id
  if (clean) s.clean |= 1 << from
  s.mail = -1
  s.sealed = false
  const complete = s.quests === 15
  if (complete) g.p.reserve++
  g.gain(140 + (clean ? 60 : 0), cash)
  return { type: 'delivered' as const, id, from, beacon, clean, first, complete, cash }
}
export type Receipt = ReturnType<typeof post>
