import type { Tide } from './tide'
import { canCall, type Sleeve } from './sleeve'
import { line } from './story'

export function waitTime(g: Tide, s: Sleeve) {
  return Math.max(0, Math.ceil(s.ready - g.p.clock))
}
export function fits(g: Tide, id: number) {
  const { p } = g
  if (p.room || g.battle.active || p.train >= 0) return false
  switch (id) {
    case 0:
      return p.ride
    case 1:
      return (p.escort >= 0 || p.out >= 0) && p.van.length > 2 && g.range > 3
    case 2:
      return p.job >= 0 && p.moves < 2
    case 3:
      return p.below && !p.drained
    case 4:
      return p.integrity < 100
    case 5:
      return !p.below && g.guards.some((q) => q.pursuit > 0 || q.alert > 0.25)
  }
  return false
}
export function call(g: Tide, s: Sleeve) {
  const id = s.selected
  const q = s.scenes[id],
    p = g.p
  if (!q || !canCall(q) || waitTime(g, s) || !fits(g, id)) return false
  // Only the chosen contact answers, on one shared radio cooldown.
  switch (id) {
    case 0:
      g.stamina = 100
      g.exhaustion = false
      g.bank = 0
      g.overdrive = 3.45
      break
    case 1:
      p.waiting = false
      while (p.van.length > 2 && g.range > 2.42) p.van.shift()
      break
    case 2:
      p.moves++
      break
    case 3:
      g.companionTide = p.clock + 13
      break
    case 4:
      p.integrity = Math.min(100, p.integrity + 40)
      g.damage = 0
      break
    case 5:
      for (const q of g.guards) {
        q.stun = Math.max(q.stun, 5.25)
        q.pursuit = q.alert = 0
      }
      break
  }
  s.ready = p.clock + (q.cut === 3 ? 54 : q.cut === 1 ? 73 : 104)
  return true
}
export const greeting = [
  line('Вега на линии. Газ до пола!', 'Vega hier. Vollgas!', 'Vega here. Floor it!'),
  line('Это Руслан. Все снова вместе.', 'Ruslan hier. Alle sind wieder da.', 'Ruslan here. We’re all together.'),
  line(
    'Посылка у меня. Езжай на следующую точку.',
    'Ich habe das Paket. Fahr zur nächsten Adresse.',
    'Got the package. Go to the next stop.'
  ),
  line(
    'Соль на связи. Тринадцать секунд сухого хода.',
    'Sol hier. Dreizehn Sekunden trockener Weg.',
    'Sol here. Thirteen seconds of dry passage.'
  ),
  line(
    'Подварил крепления. Ещё послужат.',
    'Halterungen geschweißt. Die halten noch.',
    'Welded the brackets. Plenty of life left.'
  ),
  line(
    'Дала им послушать мою первую запись. Беги.',
    'Sie hören gerade mein erstes Band. Lauf!',
    'They’re listening to my first tape. Run.'
  ),
]
