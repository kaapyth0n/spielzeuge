// One annotated line serves the mouth, both actors and the optional speech
// boundary callback. Positions are fractions of the estimated speaking time.
// Offsets in the browser API are UTF-16 indices, even for one sound / many letters.
type Shape = { at: number; jaw: number; round: number; stretch: number; energy: number }
export type Pause = {
  from: number
  until: number
  kind: 'comma' | 'cut' | 'end' | 'question' | 'surprise' | 'hesitation' | 'turn'
}
const silence = { jaw: 0, round: 0, stretch: 0, energy: 0 }
const cap = (x: number) => Math.min(1, Math.max(0, x))
const mix = (x: number, y: number, t: number) => x + (y - x) * t

function annotate(text: string) {
  const points: Shape[] = []
  const index = new Float32Array(text.length + 1)
  const pauses: Pause[] = []
  let units = 0,
    emphasis = 1,
    stress = 0,
    spoken = 0,
    wordBegin = true
  function add(cost: number, jaw: number, round = 0, stretch = 0, energy = 0, hold = 0) {
    const first = units + cost * (0.5 - hold * 0.5)
    points.push({ at: first, jaw, round, stretch, energy })
    if (hold) points.push({ at: first + cost * hold, jaw, round, stretch, energy })
    units += cost
  }
  add(0.21, 0)
  for (const token of text.matchAll(/sch|sh|ch|oo|ou|ue|ee|ie|[.!?…]+|./gisu)) {
    const c = token[0].toLowerCase(),
      i = token.index!
    const prev = units
    const decimal = (c === '.' || c === ',') && /\d/.test(text[i - 1]) && /\d/.test(text[i + 1])
    if (!decimal && /[.!?…,–—:;\n]/.test(c)) {
      const kind: Pause['kind'] = c.includes('?')
        ? 'question'
        : c.includes('!')
        ? 'surprise'
        : /…|\.\./.test(c)
        ? 'hesitation'
        : c === ','
        ? 'comma'
        : /[—–:;]/.test(c)
        ? 'cut'
        : 'end'
      add(kind === 'hesitation' ? 4.93 : kind === 'comma' ? 2.04 : kind === 'cut' ? 2.68 : 3.34, 0, 0, 0, 0, 0.79)
      pauses.push({ kind, from: prev, until: units })
      emphasis = kind === 'comma' ? 0.91 : 1
      wordBegin = true
    } else if (/[\s-]/.test(c)) {
      // Separate words without fully closing the jaw between vowels.
      add(0.56, 0.078, 0, 0, 0.015)
      emphasis = 0.86
      wordBegin = true
    } else if (!/[ъь"'«»„“”’]/.test(c)) {
      if (
        wordBegin &&
        i > 0 &&
        /^(?:но|зато|а|теперь|потом|aber|doch|dann|und|but|then|until)(?:\s|$)/i.test(text.slice(i, i + 9))
      ) {
        const prior = pauses.at(-1)
        if (prior && prev - prior.until < 0.9) prior.kind = 'turn'
        else pauses.push({ from: prev, until: prev, kind: 'turn' })
        emphasis = 1
      }
      wordBegin = false
      if (/[мпбmbp]/.test(c)) add(0.9, 0, 0.01, -0.12, 0, 0.48)
      else if (/[фвfv]/.test(c)) add(0.84, 0.079, 0, 0.11)
      else if (/^(?:sch|sh|ch|[жшщч])$/.test(c)) add(0.94, 0.16, 0.53, -0.37, 0.15)
      else if (/^(?:oo|ou|ue|[юуuüöw])$/.test(c)) {
        add(1.3, 0.27 + emphasis * 0.16, 1, -0.77, 0.58 * emphasis)
        emphasis *= 0.72
      } else if (/^(?:ie|ee|[ыиiy])$/.test(c)) {
        add(1.15, 0.22 + emphasis * 0.11, -0.23, 0.86, 0.46 * emphasis)
        emphasis *= 0.79
      } else if (/[аaя]/.test(c)) {
        add(1.57, 0.79 + emphasis * 0.19, -0.07, 0.42, 0.95 * emphasis)
        emphasis *= 0.66
      } else if (/[оoё]/.test(c)) {
        add(1.52, 0.62 + emphasis * 0.17, 0.68, -0.46, 0.86 * emphasis)
        emphasis *= 0.78
      } else if (/[еeэä]/.test(c)) {
        add(1.29, 0.43 + emphasis * 0.19, -0.13, 0.72, 0.74 * emphasis)
        emphasis *= 0.71
      } else if (/[зсцszß]/.test(c)) add(0.78, 0.089, -0.09, 0.29, 0.12)
      else add(0.76, 0.19, 0, 0.09, 0.13)
      spoken = units
      if (!stress && units > 3 && points.at(-1)!.energy > 0.35) stress = (prev + units) * 0.5
    }
    for (let j = 0; j < token[0].length; j++) index[i + j] = mix(prev, units, j / token[0].length)
  }
  add(0.76, 0)
  for (const point of points) point.at /= units
  for (const p of pauses) {
    p.from /= units
    p.until /= units
  }
  for (let i = 1; i < index.length; i++) index[i] /= units
  index[0] = 0
  if (text) index[text.length] = 1
  return {
    text,
    index,
    units,
    points,
    pauses,
    stress: stress / units,
    spoken: spoken / units,
    question: /\?[!…»”"\s]*$/.test(text),
  }
}

export type Line = ReturnType<typeof annotate>
let shared: Line | undefined
function score(text: string) {
  if (shared?.text !== text) shared = annotate(text)
  return shared
}

/** Map a speechSynthesis boundary charIndex in the displayed text to [0,1]. */
export function speechAt(text: string, index: number) {
  return score(text).index[Math.min(text.length, Math.max(0, Math.floor(index) || 0))]
}

export function voiceTrack() {
  let line = score('')
  const value = { ...silence, line }
  return function sample(text: string, elapsed: number, duration?: number, level?: number) {
    if (line.text !== text) value.line = line = score(text)
    const time = elapsed / Math.max(0.15, duration ?? line.units * 0.076)
    const voice = level === undefined ? 1 : cap(level)
    if (!text || time >= 1 || time <= 0 || !voice) {
      Object.assign(value, silence)
      if (!text && level && elapsed > 0 && (!duration || elapsed < duration)) {
        value.jaw = voice * 0.83
        value.energy = value.jaw
      }
      return value
    }
    const { points } = line
    let low = 0,
      high = points.length - 1
    while (high - low > 1) {
      const middle = (low + high) >> 1
      if (points[middle].at <= time) low = middle
      else high = middle
    }
    const a = points[low],
      b = points[high]
    const fraction = cap((time - a.at) / (b.at - a.at))
    const blend = fraction * fraction * (3 - 2 * fraction)
    value.jaw = mix(a.jaw, b.jaw, blend) * voice
    value.round = mix(a.round, b.round, blend) * voice
    value.stretch = mix(a.stretch, b.stretch, blend) * voice
    value.energy = mix(a.energy, b.energy, blend) * voice
    return value
  }
}
