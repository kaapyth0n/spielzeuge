import { bus, tone } from './synth'
import { duck, sound } from './ui'
import { clash, hits, members, type Rehearsal, type Recording } from './port-airwaves'

export const stepMs = 262
type Playback = 'monitor' | 'send' | 'answer' | 'witness' | 'one'
let live: GainNode | undefined

export function quietLine() {
  try {
    live?.disconnect()
  } catch {
    /* The current audio context may already be gone. */
  }
  live = undefined
}

function paper(out: AudioNode, at: number, level: number) {
  const c = out.context
  const buffer = c.createBuffer(1, Math.floor(c.sampleRate * 0.22), c.sampleRate),
    samples = buffer.getChannelData(0)
  let seed = 4142,
    low = 0
  for (let n = 0; n < samples.length; n++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const t = n / samples.length,
      noise = seed / 2147483648 - 1
    low += 0.35 * (noise - low)
    samples[n] = (noise - low) * Math.sin(Math.PI * t) * (0.68 + 0.32 * Math.cos(23 * t * t))
  }
  const src = c.createBufferSource(),
    filter = c.createBiquadFilter()
  src.buffer = buffer
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(3540, at)
  filter.frequency.exponentialRampToValueAtTime(1050, at + 0.19)
  src.connect(filter).connect(bus(out, level, 0.27))
  src.start(at)
}

function strike(out: AudioNode, at: number, id: number, second: boolean) {
  if (id === 0) {
    // Enamel, rim and a short inharmonic glint from the spoon.
    const base = second ? 1108.73 : 987.77
    tone(out, at, base, 0.28, 0.13, { pan: -0.36 })
    tone(out, at, base * 2.18, 0.08, 0.049, { pan: -0.36 })
    tone(out, at, base * 0.5, 0.16, 0.077, { wave: 'triangle', pan: -0.36 })
  } else if (id === 1) {
    paper(out, at, 0.28)
    tone(out, at + 0.012, second ? 440 : 369.99, 0.23, 0.096, { attack: 0.036, pan: 0.28 })
  } else if (id === 2) {
    tone(out, at, second ? 156 : 196, 0.16, 0.21, { wave: 'triangle', to: 90, glide: 0.091 })
    tone(out, at + 0.021, second ? 740 : 587.33, 0.092, 0.075, { to: 277, pan: 0.19 })
  } else {
    tone(out, at, second ? 880 : 659.25, 0.126, 0.097, { wave: 'square', cut: 1000, endCut: 200 })
  }
}

// Use the same positions as the visible and accessible strips. A return
// line mirrors this exact take instead of playing a stock victory cue.
export function phrase(out: AudioNode, r: Rehearsal | Recording, kind: Playback, id: number) {
  const start = out.context.currentTime + 0.019
  const beat = stepMs / 1000
  const result = 'lead' in r ? r : undefined
  const back = kind === 'answer'
  const wrong = clash(r)
  if (kind === 'one') {
    strike(out, start, id, false)
    strike(out, start + beat * (id + 1), id, true)
    return
  }
  if (kind === 'witness') {
    const descending = r.mode === 2 ? [329.63, 293.66, 220, 110] : [440, 554.37, 659.25, 740]
    descending.forEach((f, i) =>
      tone(out, start + i * 0.185, f, 0.59, 0.071, {
        wave: 'triangle',
        to: r.mode === 2 ? f * 0.48 : f,
        pan: i % 2 ? 0.28 : -0.24,
      })
    )
    if (r.mode === 1) paper(out, start + 0.41, 0.11)
    return
  }
  if (kind === 'send' || back) {
    const shift = r.mode === 2 ? 1.189207115 : 1
    for (const [i, f] of [110, 220, 329.63, 493.88].entries()) {
      tone(out, start, f * shift, 2.77, 0.066 / (1 + i * 0.36), {
        wave: 'sawtooth',
        attack: 0.21,
        hold: 1.55,
        cut: 405 + i * 80,
        endCut: 870,
        pan: i % 2 ? 0.33 : -0.33,
      })
    }
  }
  for (let n = 0; n < 8; n++) {
    const at = start + n * beat,
      column = back ? 7 - n : n
    const locked = hits(r, 3).includes(column)
    if (kind === 'monitor' && wrong & (1 << column)) {
      tone(out, at, 173, 0.14, 0.098, { wave: 'sawtooth', to: 65, cut: 620, endCut: 175 })
      continue
    }
    // A personal arrangement belongs only to the return channel.
    // The reserved slots on the public recording remain untouched.
    if (back && result && result.backing & (1 << column))
      tone(out, at, 110, 0.18, 0.12, { wave: 'sawtooth', cut: 420, endCut: 105 })
    if (locked) {
      if (kind === 'monitor') strike(out, at, 3, column !== r.cue)
      else if (back && (result?.vera || column === r.cue)) strike(out, at, 0, column !== r.cue)
      else if (r.mode === 1) paper(out, at, 0.109)
      continue
    }
    for (const i of members(r)) {
      const pair = hits(r, i)
      if (!pair.includes(column)) continue
      if (!back) strike(out, at, i, column === pair[1])
      const f = [493.88, 369.99, 293.66][i] * (column === pair[1] ? 1.5 : 1)
      tone(out, at, f * (back ? 1 : 0.5), 0.39, (back ? 0.093 : 0.055) * (i === result?.lead ? 1.5 : 1), {
        wave: 'triangle',
        attack: 0.014,
        hold: 0.075,
        pan: (i - 1) * 0.48,
      })
      tone(out, at + 0.139, f, 0.36, 0.025, { pan: (1 - i) * 0.37 })
    }
  }
  if (result && (back || kind === 'send')) {
    // The local signature follows the volunteer's actual destination.
    const place = (result.landing >> (result.lead * 2)) & 3
    const signature = [
      [659.25, 740, 987.77],
      [880, 1108.73, 1318.51],
      [220, 369.99, 493.88],
      [987.77, 740, 554.37],
    ][place]
    for (const [i, f] of signature.entries())
      tone(out, start + 8 * beat + i * 0.12, f, 0.64, 0.044, { pan: i % 2 ? 0.36 : -0.36, vibrato: true })
  }
}

export function hear(r: Rehearsal | Recording, kind: Playback, id = 0) {
  quietLine()
  const master = sound.output
  if (!master || document.hidden) return
  try {
    live = bus(master, 0.91)
    duck(kind === 'one' ? 0.84 : 2.6)
    phrase(live, r, kind, id)
  } catch {
    quietLine()
  }
}
