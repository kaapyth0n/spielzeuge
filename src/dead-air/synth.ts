import { rng, type Fx } from './engine'
import { FinaleAudio, cinematic } from './finale-audio'

import { StreetFoley } from './street-foley'
import { Turntable, records, type RecordId } from './turntable'
import type { Mixer, MusicPick, MixState, Fader } from './studio-mix'

type Track = 'cruise' | 'battle' | 'night'
type Scene = Track | 'off'
type Note = [step: number, midi: number, length: number]

// Bass note + four upper voices, in A minor. Keep common tones through the changes.
const chords = {
  a: [33, 52, 57, 60, 67],
  f: [29, 52, 57, 60, 65],
  c: [36, 52, 55, 60, 62],
  g: [31, 50, 55, 59, 64],
  d: [38, 53, 57, 60, 64],
  e: [28, 52, 55, 59, 62],
  V: [28, 52, 56, 59, 62],
}

const songs = {
  cruise: { bpm: 118, shift: 0, bars: 'afcgafdgafcgdfgVfcgaffgVafcgdfgV' },
  battle: { bpm: 138, shift: 2, bars: 'aafVaagVdafVdfgVffaaeeVVafgVddfV' },
  night: { bpm: 86, shift: -2, bars: 'fgeadcgafgeadcgeafcgdfgefgcaddgV' },
}

// Four-bar hooks. Each unit is one sixteenth. The descending half-step is the
// station jingle, a little quicker on the highway and hung in the air at night.
const hooks: Record<Track, Note[][]> = {
  cruise: [
    [
      [0, 72, 3],
      [3, 71, 1],
      [4, 69, 4],
      [10, 64, 2],
      [12, 69, 4],
    ],
    [
      [0, 76, 6],
      [7, 72, 2],
      [10, 69, 3],
      [14, 67, 2],
    ],
    [
      [0, 67, 3],
      [3, 69, 1],
      [4, 72, 5],
      [10, 76, 2],
      [12, 79, 4],
    ],
    [
      [0, 74, 7],
      [8, 71, 3],
      [12, 67, 2],
      [14, 71, 2],
    ],
    [
      [0, 77, 3],
      [4, 76, 2],
      [7, 74, 5],
      [14, 72, 2],
    ],
    [
      [0, 69, 5],
      [6, 72, 2],
      [8, 76, 6],
    ],
    [
      [0, 74, 3],
      [4, 71, 3],
      [8, 74, 2],
      [11, 79, 5],
    ],
    [
      [0, 76, 7],
      [8, 71, 2],
      [10, 68, 2],
      [12, 64, 4],
    ],
  ],
  battle: [
    [
      [0, 72, 2],
      [3, 71, 1],
      [4, 69, 2],
      [7, 69, 1],
      [8, 64, 3],
      [12, 60, 2],
      [14, 64, 1],
    ],
    [
      [0, 69, 4],
      [6, 69, 1],
      [8, 72, 1],
      [10, 76, 4],
    ],
    [
      [0, 77, 2],
      [3, 76, 1],
      [4, 72, 3],
      [8, 69, 2],
      [11, 72, 1],
      [14, 69, 1],
    ],
    [
      [0, 68, 5],
      [6, 64, 2],
      [10, 59, 1],
      [12, 64, 1],
      [15, 68, 1],
    ],
  ],
  night: [
    [
      [2, 72, 5],
      [7, 71, 2],
      [10, 69, 5],
    ],
    [
      [4, 67, 7],
      [12, 62, 3],
    ],
    [
      [0, 64, 6],
      [7, 67, 3],
      [11, 71, 4],
    ],
    [[2, 69, 11]],
  ],
}

const hz = (note: number) => 440 * 2 ** ((note - 69) / 12)
const tau = Math.PI * 2

// Render a short stereo drum kit once per context. The snare tail is a
// diffuse, abruptly gated wash behind three closely spaced bursts of noise.
export function drumKit(ctx: BaseAudioContext) {
  const rand = rng(899)
  function sample(seconds: number, synth: (t: number, n: number, side: number) => number) {
    const buffer = ctx.createBuffer(2, Math.ceil(seconds * 32000), 32000)
    for (let side = 0; side < 2; side++) {
      const data = buffer.getChannelData(side)
      for (let i = 0; i < data.length; i++) {
        const t = i / 32000
        const fade = Math.min(1, t * 850, (seconds - t) * 90)
        data[i] = synth(t, rand() * 2 - 1, side) * fade
      }
    }
    return buffer
  }
  const kick = sample(
    0.38,
    (t, n) =>
      Math.tanh(1.7 * Math.sin(tau * (50 * t + 1.65 * (1 - Math.exp(-91 * t))))) * Math.exp(-10 * t) +
      0.28 * n * Math.exp(-300 * t)
  )
  const snare = sample(0.29, (t, n, s) => {
    const crack = Math.exp(-34 * (t < 0.033 ? t % 0.011 : t - 0.033))
    const wash = Math.min(1, t * 16) * Math.exp(-4 * t)
    const drum = 0.44 * Math.sin(tau * (178 * t + 0.42 * (1 - Math.exp(-130 * t)))) * Math.exp(-24 * t)
    return drum + n * (0.73 * crack + 0.4 * wash) + 0.13 * Math.sin(tau * (322 + s * 4) * t) * Math.exp(-16 * t)
  })
  let last = 0
  const hat = sample(0.19, (t, n) => {
    const high = n - last
    last = n
    return 0.5 * high * Math.exp(-24 * t)
  })
  let low = 0
  const crash = sample(0.94, (t, n) => {
    low += 0.24 * (n - low)
    return (low + 0.22 * n) * Math.exp(-3.9 * t)
  })
  return { kick, snare, hat, crash }
}

type Kit = ReturnType<typeof drumKit>
export function bus(out: AudioNode, volume: number, pan = 0) {
  const gain = out.context.createGain()
  gain.gain.value = volume
  if (pan && out.context.createStereoPanner) {
    const stereo = out.context.createStereoPanner()
    stereo.pan.value = pan
    gain.connect(stereo).connect(out)
  } else gain.connect(out)
  return gain
}

export function play(out: AudioNode, buffer: AudioBuffer, t: number, volume: number, rate = 1) {
  const src = out.context.createBufferSource()
  src.buffer = buffer
  src.playbackRate.value = rate
  src.connect(bus(out, volume))
  src.start(t)
}

type Tone = {
  wave?: OscillatorType
  to?: number
  glide?: number
  pan?: number
  attack?: number
  hold?: number
  cut?: number
  endCut?: number
  vibrato?: boolean
}
export function tone(out: AudioNode, t: number, freq: number, len: number, volume: number, opts: Tone = {}) {
  const ctx = out.context
  const osc = ctx.createOscillator()
  const amp = bus(out, 0, opts.pan)
  const attack = opts.attack ?? 0.004
  const hold = opts.hold ?? attack
  osc.type = opts.wave ?? 'sine'
  osc.frequency.setValueAtTime(freq, t)
  if (opts.to) osc.frequency.exponentialRampToValueAtTime(opts.to, t + (opts.glide ?? len))
  if (opts.vibrato && len > 0.38) {
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 5.2
    const amount = ctx.createGain()
    amount.gain.value = 0
    amount.gain.setTargetAtTime(13, t + 0.18, 0.07)
    lfo.connect(amount).connect(osc.detune)
    lfo.start(t)
    lfo.stop(t + len)
  }
  if (opts.cut) {
    const filter = ctx.createBiquadFilter()
    filter.Q.value = 0.6
    filter.frequency.setValueAtTime(opts.cut, t)
    if (opts.endCut) filter.frequency.exponentialRampToValueAtTime(opts.endCut, t + len * 0.68)
    osc.connect(filter).connect(amp)
  } else osc.connect(amp)
  amp.gain.setValueAtTime(0, t)
  amp.gain.linearRampToValueAtTime(volume, t + attack)
  if (hold > attack) amp.gain.linearRampToValueAtTime(volume * 0.74, t + hold)
  amp.gain.exponentialRampToValueAtTime(0.00001, t + len)
  osc.start(t)
  osc.stop(t + len)
}

class Deck {
  private out: GainNode
  private pad: GainNode
  private lead: GainNode
  private kit: Kit
  private track: Track
  private step: number
  private at: number
  private index = 0
  private timer: ReturnType<typeof setInterval> | undefined

  constructor(master: AudioNode, kit: Kit, track: Track) {
    const ctx = master.context
    this.track = track
    this.kit = kit
    this.step = 15 / songs[track].bpm
    this.at = ctx.currentTime + 0.025
    this.out = bus(master, 0)
    this.out.gain.linearRampToValueAtTime(1, this.at + 0.06)
    this.pad = bus(this.out, 1)
    this.lead = bus(this.out, 1)
    // Two filtered tape taps, dotted eighth left and answering echo right.
    for (const [steps, level, pan] of [
      [3, 0.29, -0.62],
      [6, 0.14, 0.62],
    ]) {
      const delay = ctx.createDelay(2)
      delay.delayTime.value = steps * this.step
      const filter = ctx.createBiquadFilter()
      filter.frequency.value = 2300
      this.lead.connect(delay).connect(filter).connect(bus(this.out, level, pan))
    }
    this.schedule()
    this.timer = setInterval(() => {
      try {
        this.schedule()
      } catch {
        this.fade()
      }
    }, 40)
  }

  fade() {
    clearInterval(this.timer)
    const now = this.out.context.currentTime
    this.out.gain.cancelScheduledValues(now)
    this.out.gain.setTargetAtTime(0, now, 0.025)
    setTimeout(() => this.out.disconnect(), 160)
  }

  private schedule() {
    const now = this.out.context.currentTime
    if (this.at < now) this.at = now + 0.01
    while (this.at < now + 0.19) {
      this.beat(Math.floor(this.index / 16) % 32, this.index % 16)
      this.index++
      this.at += this.step
    }
  }

  private beat(bar: number, i: number) {
    const { track, kit, step: d, out, at: t } = this
    const night = track === 'night'
    const battle = track === 'battle'
    const { bars, shift } = songs[track]
    const key = bars[bar] as keyof typeof chords
    const [root, ...upper] = chords[key]
    const pitch = (note: number) => hz(note + shift)
    const bridge = bar >= 16 && bar < 20
    const fill = bar % 8 === 7
    const kick = night ? [0, 10] : battle ? [0, 3, 6, 8, 11, 14] : [0, 4, 8, 12]

    if (!i) {
      // Detuned pair per chord tone. Slow filter opening leaves room for the hook.
      upper.forEach((note, j) => {
        for (const side of [-1, 1]) {
          tone(this.pad, t, pitch(note + side * 0.081), d * 19, night ? 0.049 : 0.033, {
            wave: 'sawtooth',
            attack: d * 1.6,
            hold: d * 14,
            pan: side * (0.35 + j * 0.16),
            cut: 460,
            endCut: night ? 1120 : bridge ? 2000 : 1560,
          })
        }
      })
      if (bar % 8 === 0) play(out, kit.crash, t, night ? 0.055 : 0.13, 1.25)
    }

    if (!bridge || i === 0) {
      if (kick.includes(i) && !(fill && i >= 12)) {
        play(out, kit.kick, t, night ? 0.21 : 0.41, night ? 0.94 : 1)
        this.pad.gain.setValueAtTime(1, t)
        this.pad.gain.linearRampToValueAtTime(night ? 0.77 : 0.38, t + 0.014)
        this.pad.gain.linearRampToValueAtTime(1, t + d * 1.88)
      }
      if (i === 4 || i === 12) play(out, kit.snare, t + 0.008, night ? 0.093 : 0.211, night ? 0.82 : 1)
      if (i % 2 === 0 && (!night || i % 4 === 2)) {
        play(out, kit.hat, t + 0.005, night ? 0.036 : i % 4 === 2 ? 0.112 : 0.062, i % 8 === 6 ? 0.88 : 1.78)
      }
      if (fill && i >= 13 && !night) {
        const tom = [160, 121, 96][i - 13]
        tone(out, t, tom * 1.7, 0.26, 0.144, { to: tom, glide: 0.049 })
        play(out, kit.snare, t, 0.082, tom / 176)
      }
    }

    if (night || bridge) {
      if (i === 0 || i === 10)
        tone(out, t, pitch(root), d * (i ? 7 : 11), 0.155, {
          wave: 'triangle',
          hold: d * (i ? 3 : 7),
          attack: 0.04,
        })
    } else if (i % 2 === 0 || (battle && i % 4 === 3) || (!battle && i === 15)) {
      const offset = (battle ? [0, 0, 12, 0, 0, 7, 0, 12] : [0, 12, 0, 12, 0, 0, 12, 7])[i >> 1]
      const f = pitch(root + (i % 2 ? 0 : offset))
      tone(out, t, f, d * 1.72, 0.165, { wave: 'sawtooth', cut: battle ? 1470 : 840, endCut: 148, hold: d * 0.79 })
      if (i % 2 === 0) tone(out, t, f, d * 1.61, 0.123, { hold: d * 0.79 })
    }

    // Gated power chords answer the kick on the action track.
    if (battle && !bridge && (i === 0 || i === 6 || i === 11)) {
      for (const interval of [0, 7, 12]) {
        tone(out, t, pitch(root + interval + 11.93), d * 3.1, 0.063, {
          wave: 'sawtooth',
          cut: 1970,
          endCut: 345,
          hold: d * 1.63,
          pan: interval === 7 ? 0.41 : -0.27,
        })
      }
    }
    const arp = [0, 1, 2, 3, 2, 1, 3, 1]
    if (night || bridge || bar % 8 < 4 ? [2, 6, 10, 14].includes(i) : i % 2 === 0) {
      const f = pitch(upper[arp[i >> 1]] + 12)
      tone(this.lead, t, f, night ? 0.69 : 0.29, night ? 0.048 : 0.059, {
        wave: night ? 'sine' : 'triangle',
        pan: i % 8 < 4 ? -0.37 : 0.37,
        cut: 1690,
        endCut: 710,
      })
    }

    if (bridge || ((night || battle) && bar % 8 >= 4)) return
    const phrase = track === 'cruise' && (bar % 16 >= 12 || (bar >= 20 && bar < 24)) ? 4 : 0
    const note = hooks[track][phrase + (bar % 4)].find((n) => n[0] === i)
    if (!note) return
    const f = pitch(note[1] - (battle && bar < 24 ? 12 : 0))
    const length = note[2] * d
    if (night) {
      tone(this.lead, t, f, length + 0.93, 0.107, { attack: 0.02, hold: length * 0.44 })
      tone(this.lead, t, f * 2.004, 0.4, 0.031)
      tone(this.lead, t, f * 3, 0.215, 0.015)
    } else {
      for (const side of [-1, 1]) {
        const to = f * (1 + side * 0.004)
        tone(this.lead, t, to * 0.965, length + 0.13, battle ? 0.07 : 0.08, {
          wave: battle && side > 0 ? 'square' : 'sawtooth',
          to,
          glide: 0.041,
          vibrato: true,
          cut: battle ? 2600 : 2170,
          endCut: 1300,
          hold: length * 0.77,
          pan: side * 0.23,
          attack: 0.013,
        })
      }
    }
  }
}

const gap: Record<Fx, number> = {
  brace: 0.24,
  slipstream: 0.34,
  catapult: 0.34,
  swallow: 0.34,
  rupture: 0.078,
  reactor: 0.41,
  splash: 0.25,
  slag: 0.18,
  knockout: 0.11,
  crowd: 0.44,
  clear: 0.34,
  loss: 0.34,
  taps: 0.55,
  induction: 0.19,
  ground: 0.19,
  dynamo: 0.5,
  whistle: 1.65,
  china: 0.65,
  cable: 0.74,
  chequer: 0.36,
  clang: 0.074,
  rush: 0.142,
  heavy: 0.083,
  snap: 0.12,
  sling: 0.23,
  hit: 0.065,
  jump: 0.086,
  boost: 0.23,
  coin: 0.06,
  boom: 0.13,
  shot: 0.092,
  select: 0.053,
}

function effect(out: AudioNode, kit: Kit, s: Fx, t = out.context.currentTime) {
  switch (s) {
    case 'dynamo':
      for (const dt of [0, 0.127, 0.295]) {
        play(out, kit.hat, t + dt, 0.044, 0.66)
        tone(out, t + dt, 451, 0.14, 0.088, { to: 198, glide: 0.022 })
      }
      break
    case 'whistle':
      for (const i of [0, 1]) {
        const at = t + i * 0.847
        tone(out, at, 822, 0.196, i ? 0.016 : 0.031, {
          to: 887,
          attack: 0.047,
          glide: 0.084,
          hold: 0.112,
          pan: i ? 0.43 : -0.23,
        })
        tone(out, at + 0.189, 978, 0.348, i ? 0.014 : 0.028, {
          to: 1172,
          attack: 0.047,
          glide: 0.102,
          hold: 0.216,
          pan: i ? 0.43 : -0.23,
        })
      }
      break
    case 'china':
      for (const dt of [0, 0.123, 0.304])
        for (const f of [889, 1363, 2471]) {
          tone(out, t + dt, f, 0.29, 0.032 * (889 / f), { attack: 0.002, pan: dt * 1.4 - 0.2 })
        }
      break
    case 'chequer':
      for (const [i, hz] of [440, 659, 880].entries())
        tone(out, t + i * 0.084, hz, 0.32, 0.034, { attack: 0.009, hold: 0.06, pan: (i - 1) * 0.34 })
      break
    case 'cable':
      for (const n of [1, 2, 3, 4, 5])
        tone(out, t, 55.8 * n, 1.92, 0.109 / n, { to: 55 * n, glide: 0.17, attack: 0.003, hold: 0.091 })
      break
    case 'induction':
      // Two short contacts followed by the rising whine of the busbar.
      // Trigger from simulation steps so pauses and hit stop stay in time.
      for (const dt of [0, 0.048]) play(out, kit.hat, t + dt, 0.082, 0.78)
      for (const side of [-1, 1])
        tone(out, t, 108 + side, 0.31, 0.086, {
          wave: 'triangle', to: 330 + 3 * side, glide: 0.19, attack: 0.072, hold: 0.09, pan: side * 0.44
        })
      break
    case 'ground':
      play(out, kit.crash, t, 0.156, 1.52)
      play(out, kit.kick, t, 0.43, 0.92)
      for (const [j, pitch] of [220, 329.63, 659.26].entries())
        tone(out, t + 0.037 * j, pitch * 1.15, 0.56, 0.106, { to: pitch, glide: 0.06, pan: (j - 1) * 0.36 })
      break
    case 'taps':
      for (const dt of [0, 0.163, 0.367]) {
        play(out, kit.hat, t + dt, 0.082, 0.48)
        tone(out, t + dt, 257, 0.061, 0.16, { to: 169, glide: 0.022 })
        tone(out, t + dt, 718, 0.066, 0.059, { to: 665, glide: 0.045 })
      }
      break
    case 'clear':
    case 'loss':
      for (const [j, n] of (s === 'clear' ? [52, 59, 64, 69] : [40, 52, 55, 59]).entries())
        tone(out, t + j * 0.067, hz(n), 1.19, 0.079, { attack: 0.032, hold: 0.091, pan: j % 2 ? 0.28 : -0.3 })
      break
    case 'splash':
    case 'crowd':
      play(out, kit.crash, t, 0.19, 0.48)
      play(out, kit.crash, t + 0.093, 0.11, 0.38)
      if (s === 'splash') tone(out, t, 104, 0.31, 0.2, { to: 48, glide: 0.16 })
      break
    case 'reactor':
      play(out, kit.crash, t, 0.33, 0.41)
      play(out, kit.kick, t, 0.56, 0.67)
      tone(out, t + 0.024, 122, 1.31, 0.43, { to: 39, glide: 0.28, hold: 0.146 })
      break
    case 'rupture':
    case 'slag':
      play(out, kit.snare, t, 0.28, 0.59)
      for (const [j, f] of [401, 650, 1212, 948].entries())
        tone(out, t + 0.028 * j, f, 0.18, 0.061, { to: f * 0.77, glide: 0.14, pan: (j - 2) * 0.24 })
      break
    case 'clang':
      play(out, kit.hat, t, 0.17, 1.22)
      for (const f of [733, 1103, 1558, 2108]) tone(out, t, f, 0.18, 0.057, { to: f * 0.94, glide: 0.13 })
      break
    case 'brace':
    case 'slipstream':
    case 'rush':
      play(out, kit.hat, t, 0.119, 0.5)
      tone(out, t, 130, 0.18, 0.127, { wave: 'triangle', to: 505, glide: 0.161, attack: 0.073, hold: 0.04 })
      break
    case 'catapult':
    case 'knockout':
    case 'heavy':
      play(out, kit.snare, t, 0.248, 0.72)
      play(out, kit.kick, t, 0.31, 1.24)
      tone(out, t, 176, 0.25, 0.3, { to: 45, glide: 0.064, hold: 0.041 })
      break
    case 'snap':
      play(out, kit.hat, t, 0.144, 1.14)
      tone(out, t, 297, 0.1, 0.152, { to: 185, glide: 0.056 })
      tone(out, t + 0.06, 576, 0.14, 0.118, { to: 332, glide: 0.065 })
      break
    case 'swallow':
    case 'sling':
      play(out, kit.crash, t, 0.13, 1.63)
      tone(out, t, 338, 0.29, 0.135, { wave: 'triangle', to: 1401, glide: 0.246, pan: 0.24 })
      break
    case 'boost':
      play(out, kit.crash, t, 0.23, 0.95)
      for (const side of [-1, 1]) {
        tone(out, t, 212 + side * 3, 0.72, 0.083, {
          wave: 'triangle',
          to: 921 + side * 7,
          glide: 0.52,
          hold: 0.29,
          attack: 0.16,
          cut: 475,
          endCut: 1840,
          pan: side * 0.6,
        })
      }
      break
    case 'jump':
      tone(out, t, 220, 0.24, 0.182, { wave: 'triangle', to: 610, glide: 0.14, hold: 0.069 })
      break
    case 'shot':
      tone(out, t, 724, 0.105, 0.11, { wave: 'triangle', to: 134, glide: 0.085, hold: 0.025 })
      play(out, kit.hat, t, 0.095, 1.72)
      break
    case 'hit':
      play(out, kit.snare, t, 0.24, 1.52)
      tone(out, t, 224, 0.155, 0.36, { to: 57, glide: 0.052, hold: 0.021 })
      break
    case 'boom':
      play(out, kit.crash, t, 0.37, 0.68)
      play(out, kit.kick, t, 0.44, 0.75)
      tone(out, t + 0.045, 103, 0.58, 0.36, { wave: 'triangle', to: 35, glide: 0.32 })
      break
    case 'coin':
      tone(out, t, hz(79), 0.105, 0.04)
      tone(out, t + 0.063, hz(84), 0.34, 0.04)
      break
    case 'select':
      play(out, kit.hat, t, 0.02, 0.4)
  }
}

const autoScore = { cruise: 'salt', night: 'platform', battle: 'redline' } as const
const mixKey = 'dead-air.mix.1'
function fade(node: GainNode | undefined, target: number, time = 0.025) {
  if (!node) return
  const p = node.gain,
    t = node.context.currentTime
  const before = p.value
  p.cancelScheduledValues(t)
  p.setValueAtTime(before, t)
  p.setTargetAtTime(target, t, time)
}
const musicLevels: Record<Fader, number> = { effects: 100, score: 72, speech: 100 }
const mixGain = 0.39
/** Map 72% to .52 gain. Browser voice output has its own system gain. */
function level(v: number) {
  return (v / 100) ** 2
}
function protect(ctx: AudioContext) {
  if (!ctx.createDynamicsCompressor) return ctx.destination
  const limiter = ctx.createDynamicsCompressor()
  limiter.threshold.value = -4
  limiter.knee.value = 3
  limiter.ratio.value = 18
  limiter.attack.value = 0.002
  limiter.release.value = 0.15
  limiter.connect(ctx.destination)
  return limiter
}

/** No automatic unlock. The caller owns gesture, visibility and mute policy. */
export class Synth implements Pick<Mixer, 'read' | 'volume' | 'seek' | 'select'> {
  private ctx?: AudioContext
  private sum?: GainNode
  private held = false
  private clockCheck?: number
  private master?: GainNode
  private underRadio?: GainNode
  private dialogue?: GainNode
  private voice?: GainNode
  private bed?: GainNode
  private score?: GainNode
  private meter?: AnalyserNode
  private spectrum?: Uint8Array<ArrayBuffer>
  private finale = new FinaleAudio()
  private street = new StreetFoley()
  private kit?: Kit
  private scene: Scene = 'off'
  private deck?: Deck
  private live: Scene = 'off'
  private pick: MusicPick = 'auto'
  private levels = { ...musicLevels }
  private station?: Turntable
  private memory: Partial<Record<RecordId, number>> = {}
  private unavailable = new Set<RecordId>()
  private blocked?: RecordId
  private last: Partial<Record<Fx, number>> = {}
  private duckUntil = 0
  private pending?: Scene
  private switchTimer?: number
  onChange?: () => void

  constructor() {
    try {
      const data = JSON.parse(localStorage.getItem(mixKey) || '{}')
      if (['auto', 'synth', 'off', ...Object.keys(records)].includes(data.pick)) this.pick = data.pick
      for (const f of Object.keys(this.levels) as Fader[]) {
        const v = data.levels?.[f]
        if (Number.isInteger(v) && v >= 0 && v <= 100) this.levels[f] = v
      }
    } catch {
      /* Private storage: these preferences remain in memory. */
    }
  }
  private save() {
    try {
      localStorage.setItem(mixKey, JSON.stringify({ pick: this.pick, levels: this.levels }))
    } catch {}
  }
  get hasEffects() {
    return this.levels.effects > 0
  }
  get speech() {
    return this.levels.speech / 100
  }
  /** Scene effects may attach only to a context already unlocked by the UI. */
  get output(): AudioNode | undefined {
    return this.ctx?.state === 'running' ? this.master : undefined
  }
  // Independent of both the music and effects faders. The speech level is
  // applied here, downstream of the radio processing, once per speaking part.
  get dialogueOutput(): GainNode | undefined {
    return this.dialogue
  }
  get musicOutput(): AudioNode | undefined {
    return this.output ? this.bed : undefined
  }

  start() {
    try {
      if (this.ctx?.state === 'closed') this.stop()
      if (this.ctx) this.recover(true)
      else {
        const Audio =
          globalThis.AudioContext ?? (globalThis as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (!Audio) return
        const ctx = (this.ctx = new Audio())
        // Keep resume() and media.play() in the original gesture, before
        // fetching any sample banks.
        if (ctx.state !== 'running') void ctx.resume().catch(() => {})
        let interrupted = false
        ctx.onstatechange = () => {
          if (ctx !== this.ctx || this.held || document.hidden) return
          if (ctx.state === 'running') {
            interrupted = false
            this.station?.resume()
          } else if (String(ctx.state) === 'interrupted' && !interrupted) {
            interrupted = true
            this.recover()
          }
        }
        const sum = (this.sum = bus(protect(ctx), mixGain))
        this.underRadio = bus(sum, 1)
        this.master = bus(this.underRadio, level(this.levels.effects))
        this.dialogue = bus(sum, this.speech)
        this.kit = drumKit(ctx)
        this.meter = ctx.createAnalyser?.()
        if (this.meter) {
          this.meter.fftSize = 2048
          this.meter.smoothingTimeConstant = 0.72
          this.meter.minDecibels = -85
          this.meter.maxDecibels = -21
          this.spectrum = new Uint8Array(this.meter.frequencyBinCount)
          this.meter.connect(sum)
        }
        this.score = bus(this.meter ?? sum, level(this.levels.score))
        this.voice = bus(this.score, 1)
        this.bed = bus(this.voice, 1)
        this.station = new Turntable(ctx, this.bed, this.memory, (status, song) => {
          if (ctx !== this.ctx) return
          if (status !== 'playing') {
            if (status === 'blocked') this.blocked = song
            else this.unavailable.add(song)
            this.reconcile()
          }
          this.onChange?.()
        })
        this.reconcile()
        this.checkClock(ctx)
        this.finale.prime(ctx)
        void this.street.prime(ctx)
      }
    } catch {
      this.stop()
    }
  }

  /** A hidden tab keeps its unlocked context and record position. */
  suspend() {
    const ctx = this.ctx
    if (!ctx || this.held) return
    this.held = true
    clearTimeout(this.clockCheck)
    this.clockCheck = undefined
    if (this.sum) this.sum.gain.value = 0
    this.station?.suspend()
    void ctx
      .suspend()
      .then(() => {
        // A fast app switch can deliver visibilitychange before the
        // asynchronous suspend has completed.
        if (ctx === this.ctx && !this.held && ctx.state === 'suspended') this.recover()
      })
      .catch(() => {})
  }

  /** Retry only a session already requested by the player. */
  recover(gesture = false) {
    const ctx = this.ctx
    if (!ctx || document.hidden) return
    if (ctx.state === 'closed') {
      if (gesture) this.start()
      return
    }
    const wake = this.held
    this.held = false
    if (wake && this.sum) this.sum.gain.value = mixGain
    if (ctx.state !== 'running') void ctx.resume().catch(() => {})
    this.station?.resume()
    if (wake || (gesture && this.blocked)) {
      this.blocked = undefined
      this.reconcile()
    }
    if (!gesture || wake || ctx.state !== 'running') this.checkClock(ctx)
  }

  // On return from another app WebKit can say "running" while its
  // render clock is frozen. Try a single suspend/resume cycle.
  private checkClock(ctx: AudioContext) {
    clearTimeout(this.clockCheck)
    const t = ctx.currentTime
    this.clockCheck = window.setTimeout(() => {
      this.clockCheck = undefined
      if (this.ctx !== ctx || this.held || document.hidden || ctx.state !== 'running' || ctx.currentTime !== t) return
      void ctx
        .suspend()
        .then(() => {
          if (ctx === this.ctx && !this.held && !document.hidden) return ctx.resume()
        })
        .catch(() => {})
    }, 500)
  }

  stop() {
    const ctx = this.ctx
    if (ctx) ctx.onstatechange = null
    clearTimeout(this.clockCheck)
    this.clockCheck = undefined
    this.held = false
    this.sum = this.blocked = undefined
    clearTimeout(this.switchTimer)
    if (this.pending) this.scene = this.pending
    this.pending = undefined
    try {
      this.dialogue?.disconnect()
      this.master?.disconnect()
      this.score?.disconnect()
      this.station?.close()
    } catch {
      /* The output may already be gone. */
    }
    try {
      this.deck?.fade()
      this.street.reset()
    } catch {
      /* Audio is optional. */
    }
    try {
      if (ctx) void ctx.close().catch(() => {})
    } catch {
      /* Already closed. */
    }
    this.ctx = this.kit = this.bed = this.master = this.deck = this.dialogue = undefined
    this.underRadio = undefined
    this.meter = this.spectrum = this.station = this.voice = this.score = undefined
    this.live = 'off'
    this.duckUntil = 0
    this.unavailable.clear()
    this.last = {}
  }

  private desired(): RecordId | undefined {
    if (this.scene === 'off' || this.pick === 'off' || this.pick === 'synth') return
    return this.pick === 'auto' ? autoScore[this.scene] : this.pick
  }
  private reconcile() {
    if (this.held || !this.station || !this.bed || !this.kit) return
    try {
      const desired = this.desired()
      if (desired && this.levels.score && this.blocked !== desired && !this.unavailable.has(desired)) {
        this.deck?.fade()
        this.deck = undefined
        this.live = 'off'
        this.station.cue(desired, false, this.pick === 'auto')
        return
      }
      if (this.station.key) this.station.close(true)
      const live = this.pick === 'off' || !this.levels.score ? 'off' : this.scene
      if (this.live === live) return
      this.deck?.fade()
      this.deck = undefined
      this.live = live
      if (live !== 'off') this.deck = new Deck(this.bed, this.kit, live)
    } catch {
      /* Effects remain available if synthesis is unsupported. */
    }
  }
  music(scene: Scene, delay = 0) {
    if (scene === this.pending) return
    clearTimeout(this.switchTimer)
    this.pending = undefined
    if (scene === this.scene) return
    if (delay && this.scene !== 'off' && scene !== 'off' && this.ctx) {
      this.pending = scene
      this.switchTimer = window.setTimeout(() => {
        this.pending = undefined
        this.music(scene)
      }, delay)
      return
    }
    this.scene = scene
    this.reconcile()
    this.onChange?.()
  }
  select(p: MusicPick) {
    this.pick = p
    this.save()
    this.blocked = undefined
    this.unavailable.clear()
    this.reconcile()
    this.onChange?.()
  }
  volume(f: Fader, value: number) {
    if (!Number.isFinite(value)) return
    const v = (this.levels[f] = Math.max(0, Math.min(100, Math.round(value))))
    this.save()
    if (f === 'effects') fade(this.master, level(v))
    if (f === 'speech') fade(this.dialogue, v / 100)
    if (f === 'score') {
      fade(this.score, level(v))
      this.reconcile()
      this.onChange?.()
    }
  }
  seek(seconds: number) {
    try {
      this.station?.seek(seconds)
    } catch {}
  }
  get playing(): MixState['playing'] {
    if (this.scene === 'off') return 'tape'
    if (!this.levels.score || this.pick === 'off') return 'off'
    return this.station?.key ?? (this.live !== 'off' ? this.live : this.desired() ?? this.scene)
  }
  read(): MixState {
    const meter = this.meter,
      data = this.spectrum
    let bands: number[] | undefined
    if (meter && data && this.output) {
      meter.getByteFrequencyData(data)
      const scale = meter.fftSize / meter.context.sampleRate
      let min = 1
      bands = [65, 98, 148, 220, 330, 490, 730, 1080, 1800, 3250, 6200, 14000].map((freq) => {
        const max = Math.min(data.length, Math.max(min + 1, Math.round(freq * scale)))
        let peak = 0
        for (let i = min; i < max; i++) peak = Math.max(peak, data[i])
        min = max
        return peak / 255
      })
    }
    return {
      pick: this.pick,
      playing: this.playing,
      muted: !this.ctx,
      loading: !!this.station?.loading,
      fallback: !!(this.desired() && this.live !== 'off'),
      current: this.station?.position || 0,
      duration: this.station?.duration || 0,
      bands,
      levels: { ...this.levels },
    }
  }

  narration(active: boolean, overConvoy = false, duration = 0) {
    // Keep the user's effects fader independent. Ease the impacts back
    // up after the caller's last consonant has cleared the radio.
    // The timer rescues a lost end event. Long briefings and multi-clip
    // readings can run beyond the usual 16 seconds.
    const timeout = Math.max(16, duration + 0.4)
    const lower = active && overConvoy
    fade(this.underRadio, lower ? 0.59 : 1, lower ? 0.035 : 0.14)
    if (lower && this.underRadio)
      this.underRadio.gain.setTargetAtTime(1, this.underRadio.context.currentTime + timeout, 0.14)
    fade(this.voice, active ? 0.41 : 1, active ? 0.06 : 0.22)
    if (active && this.voice) this.voice.gain.setTargetAtTime(1, this.voice.context.currentTime + timeout, 0.24)
  }
  duck(seconds: number) {
    if (!this.hasEffects || !this.bed || !(seconds > 0)) return
    try {
      const t = this.bed.context.currentTime
      this.duckUntil = Math.max(this.duckUntil, t + seconds)
      fade(this.bed, 0.22, 0.026)
      this.bed.gain.setTargetAtTime(1, this.duckUntil, 0.22)
    } catch {
      /* Optional on older audio engines. */
    }
  }

  fx(s: Fx) {
    if (!this.hasEffects || !this.master || !this.kit || !this.ctx || this.ctx.state !== 'running') return
    const t = this.ctx.currentTime
    if (t - (this.last[s] ?? -1) < gap[s]) return
    this.last[s] = t
    try {
      if (s === 'taps') this.duck(0.8)
      if (s === 'whistle' || s === 'cable' || s === 'dynamo' || s === 'china') this.duck(s === 'whistle' ? 1.5 : 0.68)
      if (s === 'rupture') this.duck(0.58)
      if (cinematic(s)) {
        if (s === 'knockout') this.duck(0.54)
        else if (s === 'reactor') this.duck(0.9)
        if (this.finale.trigger(this.master, s)) return
      } else if (this.street.trigger(this.master, s, this.scene)) return
      effect(this.master, this.kit, s)
    } catch {
      /* Silent devices keep playing. */
    }
  }
}
