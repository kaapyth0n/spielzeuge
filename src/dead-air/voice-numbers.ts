import type { Lang } from './engine'
import type { ClipId } from './voice-plan'
import { linesNumbers } from './voices/numbers'
import { linesClock } from './voices/clock'
import { linesAlphabet } from './voices/alphabet'
import { linesTiming } from './voices/timing'

// Build from the actual bank, never turn user input into a file path.
const numbers = new Map<number, ClipId>()
const minutes = new Map<number, ClipId>()
const seconds = new Map<number, ClipId>()
const letters = new Map<string, ClipId>()
const tenths = new Map<string, ClipId>()
const fractions = new Map<string, ClipId>()
for (const row of linesTiming) {
  if (row.id.startsWith('gap-tenth-')) tenths.set(row.id.slice(-1), row.id)
  if (row.id.startsWith('gap-plus-')) fractions.set(row.id.slice(-1), row.id)
}
for (const row of linesNumbers) if (/^\d+$/.test(row.ru)) numbers.set(Number(row.ru), row.id)
for (const row of linesClock) {
  const part = row.id.startsWith('clock-min-') ? minutes : seconds
  part.set(parseInt(row.ru, 10), row.id)
}
for (const row of linesAlphabet) letters.set(row.en, row.id)

export function roomReading(code: string): ClipId[] | undefined {
  if (!/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{5}$/.test(code)) return
  const clips = Array.from(code, (c) => letters.get(c) ?? numbers.get(Number(c)))
  if (clips.every((clip): clip is ClipId => !!clip)) return clips
}

type Forms = readonly [ClipId, ClipId, ClipId]
const thousand: Forms = ['number-thousand', 'number-thousands', 'number-many-thousands']
const million: Forms = ['number-million', 'number-millions', 'number-many-millions']
const ms: Forms = ['unit-millisecond', 'unit-milliseconds', 'unit-ms']
const unit = {
  m: ['unit-meter', 'unit-couple', 'unit-meters'],
  '%': ['unit-percent', 'unit-percents', 'unit-percentage'],
  s: ['unit-second', 'unit-pair', 'unit-seconds'],
  ms,
  min: ['unit-minute', 'unit-double', 'unit-minutes'],
  xp: ['unit-xp', 'unit-few-xp', 'unit-experience'],
  '₡': ['unit-credit', 'unit-two-credits', 'unit-credits'],
} as const

function ending(n: number, forms: Forms, lang: Lang) {
  if (lang !== 'ru') return forms[n === 1 ? 0 : 2]
  if (n % 100 >= 11 && n % 100 <= 14) return forms[2]
  const last = n % 10
  return forms[last === 1 ? 0 : last >= 2 && last <= 4 ? 1 : 2]
}

// Most changing values fit in one take. Decompose a large balance into
// hundreds and the remaining number, keeping the correct Russian gender.
type Gender = 'plain' | 'm' | 'f' | 'n'
function count(n: number, lang: Lang, gender: Gender = 'plain'): ClipId[] {
  if (lang === 'de' && n === 1 && gender !== 'plain') return [gender === 'f' ? 'number-f-one' : 'unit-one']
  if (n >= 1000) {
    const scale = n >= 1e6 ? 1e6 : 1000
    const whole = Math.floor(n / scale)
    const head =
      lang === 'de' && scale === 1000 && whole === 1
        ? []
        : count(whole, lang, lang === 'de' || scale === 1000 ? 'f' : 'm')
    return [
      ...head,
      ending(whole, scale === 1000 ? thousand : million, lang),
      ...(n % scale ? count(n % scale, lang, gender) : []),
    ]
  }
  if (n > 100 && n % 100) return [numbers.get(n - (n % 100))!, ...count(n % 100, lang, gender)]
  if (lang === 'ru' && (gender === 'f' || gender === 'n') && n !== 11 && n !== 12) {
    const tens = n > 10 ? [numbers.get(n - (n % 10))!] : []
    if (n % 10 === 1) return [...tens, gender === 'n' ? 'unit-one' : 'number-f-one']
    if (gender === 'f' && n % 10 === 2) return [...tens, 'number-f-two']
  }
  return [numbers.get(n)!]
}

const symbols = new Map<string, keyof typeof unit>([
  ['м', 'm'],
  ['m', 'm'],
  ['с', 's'],
  ['s', 's'],
  ['сек', 's'],
  ['sek', 's'],
  ['sec', 's'],
  ['мс', 'ms'],
  ['ms', 'ms'],
  ['мин', 'min'],
  ['min', 'min'],
  ['%', '%'],
  ['₡', '₡'],
  ['xp', 'xp'],
])

function measured(n: number, suffix: keyof typeof unit, lang: Lang): ClipId[] {
  if (suffix === 's' && seconds.has(n)) return [seconds.get(n)!]
  if (suffix === 'min' && minutes.has(n)) return [minutes.get(n)!]
  const gender = suffix === 's' || suffix === 'ms' || suffix === 'min' ? 'f' : suffix === 'xp' ? 'n' : 'm'
  return [...count(n, lang, gender), ending(n, unit[suffix], lang)]
}

const digits = (s: string) => Array.from(s, (digit) => numbers.get(Number(digit))!)

export function numericReading(word: string, next: string | undefined, lang: Lang) {
  const time = /^(\d{1,9}):(\d{2})\.(\d{3})$/.exec(word)
  if (time) {
    const min = Number(time[1]),
      sec = Number(time[2]),
      milli = Number(time[3])
    if (!seconds.has(sec)) return
    const clips = min ? measured(min, 'min', lang) : []
    clips.push(...measured(sec, 's', lang))
    if (milli) clips.push(...measured(milli, 'ms', lang))
    return { clips, size: 1 }
  }
  const suffix = next && symbols.get(next)
  const decimal = /^(\d{1,9})[.,](\d+)$/.exec(word)
  if (decimal) {
    const n = Number(decimal[1]),
      part = decimal[2]
    if (suffix && /^0+$/.test(part)) return { clips: measured(n, suffix, lang), size: 2 }
    if (suffix === 's' && fractions.has(part)) {
      const clips = n === 0 ? [tenths.get(part)!] : [...count(n, lang), fractions.get(part)!]
      return { clips, size: 2 }
    }
    const clips: ClipId[] = [...count(n, lang), 'number-point', ...digits(part)]
    if (suffix) clips.push(unit[suffix][lang === 'ru' ? 1 : 2])
    return { clips, size: suffix ? 2 : 1 }
  }
  if (!/^\d+$/.test(word)) return
  if (word.length > 9 || (word.length > 1 && word[0] === '0')) {
    return { clips: digits(word), size: 1 }
  }
  const n = Number(word)
  if (suffix) return { clips: measured(n, suffix, lang), size: 2 }
  return { clips: count(n, lang), size: 1 }
}
