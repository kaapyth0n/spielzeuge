import { B, type Fx, type Lang, type Result } from './engine'
import type { Runner } from './street-jump'
import { clamp, words } from './street-art'
import { results } from './street-cable'
import { script } from './voice-lines'
import { settle } from './street-jump-cast'

export interface Arrival {
  at: number
  x: number
  timeBonus: number
  beat: boolean
  spot: number
  place: number
}

export const closingTicks = 194
export const lostTicks = 107
export const waitForCrew = 480
export const lightCount = (age: number) => clamp(Math.floor((age - 52) / 2), 0, 42)
export function dock(
  p: Runner,
  time: number,
  goal: number,
  count: number,
  place: number,
  limit: number,
  beat: boolean
) {
  const spot = goal + 38 * (count - place - (count - 1) * 0.5)
  p.arrival = { at: time, x: p.x, place, spot, timeBonus: Math.max(0, Math.ceil((limit - time) / 6)), beat }
  p.flash = p.dash = p.rocket = p.distress = 0
  p.gear.released = p.gear.trick = 0
}

// Delay the turn until the runner has come to a stop. The winning step
// determines all bonuses. Neither the walk back nor the group shot counts.
export function podium(p: Runner, time: number) {
  const a = p.arrival!
  const age = time - a.at
  if (age <= 0) return
  const x = p.x
  if (age < 9) {
    const t = age / 9
    p.x = a.x + (2 * t - t * t) * Math.min(14, Math.max(0, a.spot - a.x))
  } else {
    const dx = a.spot - p.x
    p.x += clamp(dx, -2.61, 2.61)
    if (Math.abs(dx) > 1) p.face = Math.sign(dx)
  }
  p.vx = p.x - x
  if (age >= 13 && Math.abs(p.vx) < 0.18) p.face = 1
  if (age === 8) settle(p, 4)
}

export function winch(p: Runner, sender: Runner, fx: (s: Fx) => void) {
  if (p.arrival || p.ledge || p.stun || p.dash || p.line || p.zip || p.rescue || p.hoist || p.vy <= 0 || p.y < 272)
    return
  p.vx = Math.max(p.vx, 4.87)
  p.vy = -8.6
  p.rocket = 15
  p.jumps = 1
  p.charge = 0
  p.assists++
  p.flow = 52
  p.hoist = 61
  p.distress = 46
  const bit = 1 << p.index
  if (!(sender.saved & bit)) {
    sender.saved |= bit
    sender.bonus += 275
    p.bonus += 125
  }
  fx('whistle')
}

export function calling(p: Runner, input: number, time: number) {
  return !!p.arrival && time > p.arrival.at + 14 && !!(input & B)
}

export function returned(runners: Runner[]) {
  return runners.reduce((b, p) => b | p.records, 0)
}

export const roofReply = (won: boolean, bands = 0) =>
  script[!won ? 'roof-retry' : bands === 7 ? 'roof-forty' : 'roof-here']

function headline(won: boolean, bands: number, lang: Lang) {
  const line = roofReply(won, bands)[lang]
  if (!won) return line
  const quote = words(lang, '«' + line + '» ', '„' + line + '“ ', '“' + line + '” ')
  if (bands === 7)
    return quote + words(lang, 'Уцелели все три записи.', 'Alle drei Bänder sind da.', 'All three tapes survived.')
  if (!bands)
    return (
      quote +
      words(
        lang,
        'На верхних мостках остались три записи.',
        'Drei Bänder liegen noch auf den Stegen.',
        'Three recordings are still on the catwalks.'
      )
    )
  return (
    quote +
    words(lang, 'В эфире записи', 'Auf Sendung', 'On air') +
    ' ' +
    [1, 2, 3]
      .filter((id) => bands & (1 << (id - 1)))
      .map((id) => '0' + id)
      .join(' · ')
  )
}

export function tally(runners: Runner[], start: number, goal: number): Result {
  const won = runners.some((p) => !!p.arrival)
  const bands = won ? returned(runners) : 0
  return {
    won,
    returned: bands,
    transmission: { ru: headline(won, bands, 'ru'), de: headline(won, bands, 'de'), en: headline(won, bands, 'en') },
    highlights: runners.map((p) => {
      const h = results(p)
      const line = (lang: Lang) => {
        const seal = p.arrival?.beat ? words(lang, ' · Обогнал 07 +1900', ' · Vor 07 +1900', ' · Beat 07 +1900') : ''
        const place = runners.length === 1 ? '' : p.arrival ? '№' + p.arrival.place + ' · ' : '— · '
        return place + h[lang] + seal
      }
      return { ru: line('ru'), de: line('de'), en: line('en') }
    }),
    scores: runners.map(
      (p) =>
        Math.max(0, Math.floor((p.arrival ? goal : p.x) - start - p.assisted) + p.tapes * 80 + p.bonus - p.fall * 45) +
        (p.arrival ? 3000 + (p.arrival.beat ? 1900 : 0) + p.arrival.timeBonus : 0)
    ),
  }
}
