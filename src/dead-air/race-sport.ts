import { A, type Lang } from './engine'
import type { Race, Driver } from './races'

// These are stable identities, independent of how many local or remote
// humans are on the grid. The chassis and paint stay with the same driver.
const text = (ru: string, de: string, en: string): Record<Lang, string> => ({ ru, de, en })
export const roster = [
  {
    name: text('Кай', 'Kai', 'Kai'),
    motto: text(
      'Первым на трамплин. В воздухе не обойдут.',
      'Als Erster auf die Rampe. In der Luft holt mich keiner ein.',
      'First up the ramp. No one passes me in midair.'
    ),
    color: '#9d80ff',
  },
  {
    name: text('Рута', 'Ruta', 'Ruta'),
    motto: text(
      'Умей тормозить. Тогда и на выходе будешь впереди.',
      'Wer bremsen kann, kommt vorn aus der Kurve.',
      'Brake well and you’ll lead out of the turn.'
    ),
    color: '#ff6b3f',
  },
  {
    name: text('Ноль', 'Null', 'Zero'),
    motto: text(
      'Я поберегу заряд. Встретимся у черты.',
      'Ich spare mir den Schub. Wir sehen uns im Ziel.',
      'I’ll save my boost. See you at the line.'
    ),
    color: '#b6ff59',
  },
] as const
export type SportAction = 'run' | 'tow' | 'attack' | 'guard' | 'launch' | 'cool' | 'sprint'
export type SportRival = { index: number; action: SportAction; target: number; since: number }

// All qualifying frames use the simultaneous draft snapshot. Once full,
// the short buffer covers pulling out alongside and releasing the throttle.
export function bankDraft(r: Race) {
  for (const p of r.cars) {
    if (p.kickUntil || p.arrived !== undefined) continue
    if (p.hit || r.finish - p.s > 165) {
      p.kick = p.kickGrace = 0
    } else if (p.draft) {
      p.kick = Math.min(10, p.kick + 1)
      if (p.kick === 10) p.kickGrace = 24
    } else if (p.kickGrace > 0) p.kickGrace--
    else p.kick = 0
  }
}

export function sprint(r: Race, p: Driver, input: number) {
  if (p.kick < 10 || p.kickUntil || !p.boost || !(input & A) || p.key & A || p.hit) return false
  p.kickUntil = r.t + 54
  p.kick = p.kickGrace = 0
  p.event = 'draft'
  p.flash = 28
  return true
}
