import type { Lang } from './engine'
import { takes } from './voice-lines'
import { numericReading } from './voice-numbers'

export type ClipId = (typeof takes)[number]['id']
type Clip = { id: ClipId; speaker: string; words: string[] }
type Index = { exact: Map<string, ClipId>; starts: Map<string, Clip[]> }

// DOM text may have been uppercased, line-wrapped, quoted or joined with
// a bullet. Keep the keys, amounts and units that change the meaning.
function tokenize(text: string, lang: Lang): string[] {
  // CSS uppercase expands German ß to SS. Use the same case fold for
  // captions and innerText, including a lower-case ß from a capital ẞ.
  const copy = lang === 'de' ? text.toLowerCase().replaceAll('ß', 'ss') : text.toLowerCase()
  const tokens: string[] =
    copy
      .replaceAll('’', "'")
      // “Bus No. 7 / 37 m” introduces a distance. “7 / 12” is a counter.
      .replace(/(\d)\s*\/\s*(?=\d)(?!\d+\s*[mм](?!\p{L}))/gu, '$1÷')
      .match(/\d+:\d{2}\.\d{3}|\d+[.,]\d+|[\p{L}\p{M}]+(?:'[\p{L}\p{M}]+)*|\d+|<(?=\d)|[%₡×+−±#↑↓←→↔↕ϟ●○━_÷⑦]/gu) ?? []
  // The hydrophone prints the name of each note in the question but
  // only its symbol in the reply. A reply of three taps must not be
  // mistaken for the three lit lamps on the dispatcher's switchboard.
  const [tap, ring] = { ru: ['стук', 'звон'], de: ['klopf', 'kling'], en: ['tap', 'ring'] }[lang]
  if (tokens.some((word, i) => (word === '●' && tokens[i + 1] === tap) || (word === '━' && tokens[i + 1] === ring))) {
    return tokens.flatMap((word, i) => {
      const label = word === '●' ? tap : word === '━' ? ring : undefined
      return label && tokens[i + 1] !== label ? [word, label] : [word]
    })
  }
  return tokens
}

let language: Lang | undefined
let index: Index
function catalog(lang: Lang) {
  if (language === lang) return index
  const exact = new Map<string, ClipId>()
  const starts = new Map<string, Clip[]>()
  for (const take of takes) {
    const text = take[lang]
    if (!exact.has(text)) exact.set(text, take.id)
    const words = tokenize(text, lang)
    if (!words.length) continue
    const list = starts.get(words[0]) ?? []
    list.push({ id: take.id, speaker: take.speaker, words })
    starts.set(words[0], list)
  }
  for (const list of starts.values()) list.sort((a, b) => b.words.length - a.words.length)
  language = lang
  return (index = { exact, starts })
}

export const recordedLine = (text: string, lang: Lang) => catalog(lang).exact.get(text)

// Prefer complete performances. For a changing readout only join complete
// recorded fragments, with no gaps or partially matched words. Work backwards
// so a matching prefix cannot hide a valid longer phrase starting one word later.
export function readingFor(text: string, lang: Lang, speaker?: string): readonly ClipId[] | undefined {
  const { exact, starts } = catalog(lang)
  // The garage and the carriage can give several people the same words.
  if (speaker) {
    const acting = takes.find((line) => line.speaker === speaker && line[lang] === text)
    if (acting) return [acting.id]
  }
  const whole = exact.get(text)
  if (whole) return [whole]
  const words = tokenize(text, lang)
  if (!words.length) return
  const plans: (ClipId[] | undefined)[] = []
  plans[words.length] = []
  for (let i = words.length - 1; i >= 0; i--) {
    const number = numericReading(words[i], words[i + 1], lang)
    if (number) {
      const rest = plans[i + number.size]
      if (rest) plans[i] = [...number.clips, ...rest]
    }
    let matched = 0
    for (const part of starts.get(words[i]) ?? []) {
      if (matched && part.words.length < matched) break
      if (matched && part.speaker !== speaker) continue
      if (part.words.length === 1 && plans[i] && !matched) break
      const suffix = plans[i + part.words.length]
      if (!suffix || !part.words.every((word, n) => words[i + n] === word)) continue
      plans[i] = [part.id, ...suffix]
      if (!speaker || speaker === part.speaker) break
      // A receipt or a window-seat recollection can precede this question.
      // Prefer the current guest's version even within a longer reading.
      matched = part.words.length
    }
  }
  return plans[0]
}
