// A small coarticulation track. Timing comes from the actual displayed line,
// not a random mouth cycle. The optional voice level gates jaw movement when
// the host also has audio amplitude. No microphone or remote analysis.
type Shape = { at: number; jaw: number; round: number; stretch: number; energy: number }
const silence = { jaw: 0, round: 0, stretch: 0, energy: 0 }
const cap = (x: number) => Math.min(1, Math.max(0, x))
const mix = (x: number, y: number, t: number) => x + (y - x) * t

export function voiceTrack() {
  let source = '',
    length = 0
  let points: Shape[] = []
  const value = { ...silence, phrase: 0, since: 0, span: 0, question: false }
  const breaks: number[] = [],
    beats: number[] = []
  let span = 0
  function build(text: string) {
    points = []
    breaks.length = 0
    span = 0
    source = text
    let units = 0,
      emphasis = 1
    function add(cost: number, jaw: number, round = 0, stretch = 0, energy = 0) {
      points.push({ at: units + cost * 0.5, jaw, round, stretch, energy })
      units += cost
    }
    add(0.28, 0)
    // Multigraphs with a single lip shape. The rest are approximations
    // shared by the Russian, German and English scripts.
    const phonemes = text
      .toLowerCase()
      .replace(/sch|sh|ch/g, 'ш')
      .replace(/oo|ou|ue/g, 'у')
      .replace(/ee|ie/g, 'и')
    for (const c of phonemes) {
      if (/[.!?…]/.test(c)) {
        add(3.2, 0)
        breaks.push(units - 1.6)
        emphasis = 1
      } else if (/[,—:;]/.test(c)) {
        add(2.2, 0)
        breaks.push(units - 1.1)
        emphasis = 0.88
      } else if (/[\s-]/.test(c)) {
        add(0.61, 0.04)
        emphasis = 0.84
      } else if (/[мпбmbp]/.test(c)) {
        add(0.89, 0, 0.03, -0.12)
      } else if (/[фвfv]/.test(c)) {
        add(0.84, 0.079, 0, 0.11)
      } else if (/[аaя]/.test(c)) {
        add(1.57, 0.79 + emphasis * 0.19, -0.07, 0.42, 0.95 * emphasis)
        emphasis *= 0.66
      } else if (/[оoё]/.test(c)) {
        add(1.52, 0.62 + emphasis * 0.17, 0.68, -0.46, 0.86 * emphasis)
        emphasis *= 0.78
      } else if (/[юуuüöw]/.test(c)) {
        add(1.3, 0.27 + emphasis * 0.16, 1, -0.77, 0.58 * emphasis)
        emphasis *= 0.72
      } else if (/[ыиiy]/.test(c)) {
        add(1.15, 0.22 + emphasis * 0.11, -0.23, 0.86, 0.46 * emphasis)
        emphasis *= 0.79
      } else if (/[еeэä]/.test(c)) {
        add(1.29, 0.43 + emphasis * 0.19, -0.13, 0.72, 0.74 * emphasis)
        emphasis *= 0.71
      } else if (/[жшщч]/.test(c)) {
        add(0.94, 0.16, 0.53, -0.37, 0.15)
      } else if (/[зсцszß]/.test(c)) {
        add(0.78, 0.089, -0.09, 0.29, 0.12)
      } else if (!/[ъь"'«»„“”]/.test(c)) {
        add(0.76, 0.19, 0, 0.09, 0.13)
      }
    }
    add(0.8, 0)
    length = units
    for (const pt of points) pt.at /= length
    for (let i = 0; i < breaks.length; i++) breaks[i] /= length
  }

  // Change pose between clauses. For long uninterrupted sentences give
  // the hands a chance to relax and choose another accent after a breath.
  function block(duration: number) {
    beats.length = 0
    span = duration
    value.question = /\?[!…»”"\s]*$/.test(source)
    let start = 0
    while (duration - start > 2.9) {
      const want = start + Math.min(2.41, (duration - start) * 0.54)
      let end = want,
        cost = 0.986
      for (const fraction of breaks) {
        const point = fraction * duration
        const delta = Math.abs(point - want)
        if (point - start >= 1.14 && duration - point > 1.04 && delta < cost) {
          end = point
          cost = delta
        }
      }
      beats.push(end)
      start = end
    }
    beats.push(duration)
  }

  return function sample(text: string, elapsed: number, duration?: number, level?: number) {
    if (source !== text) build(text)
    const end = Math.max(0.15, duration ?? length * 0.076)
    const time = elapsed / end
    if (span !== end) block(end)
    let phrase = 0
    while (phrase < beats.length - 1 && elapsed >= beats[phrase]) phrase++
    value.phrase = phrase
    value.since = elapsed - (phrase ? beats[phrase - 1] : 0)
    value.span = beats[phrase] - (phrase ? beats[phrase - 1] : 0)
    if (time >= 1 || time <= 0 || !points.length) {
      Object.assign(value, silence)
      // Some platforms deliver level only, without speech text.
      if (!text && level && elapsed > 0 && (!duration || elapsed < duration)) {
        value.jaw = cap(level) * 0.83
        value.energy = value.jaw
      }
      return value
    }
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
    const voice = level === undefined ? 1 : cap(level)
    value.jaw = mix(a.jaw, b.jaw, blend) * voice
    value.round = mix(a.round, b.round, blend) * voice
    value.stretch = mix(a.stretch, b.stretch, blend) * voice
    value.energy = mix(a.energy, b.energy, blend) * voice
    return value
  }
}
