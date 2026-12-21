import type { Lang } from '../languages.ts'
import { ToySpeech } from '../speech.ts'
import { VoiceTrack } from '../voice-track.ts'
import type { Cue } from './actions.ts'
import type { Home, Levels, Room } from './home.ts'
import { lines, type Line } from './voice-lines.ts'

const prepare: Record<Room, Line[]> = {
  room: ['hello', 'pet', 'play', 'sleep', 'broom', 'mop', 'sweep', 'cuddle', 'lamp', 'moon', 'shop', 'buy'],
  kitchen: ['fish', 'fed', 'snack', 'yum', 'drink', 'fridge', 'berry', 'waffle', 'close'],
  closet: ['dress', 'mirror', 'ribbon', 'fairy', 'strawberry', 'dino', 'sailor', 'bee', 'pajamas'],
  garden: ['water', 'bloom', 'pick', 'bouquet', 'swing', 'butterfly'],
}

// Six eighth notes to a bar. A little music-box waltz, wound up by the radio.
// A zero gives the singer some air. The bass answers on the first beat.
const waltz = [
  [48, 64, 67, 72, 76, 0, 74, 72, 0],
  [43, 62, 67, 71, 0, 67, 0, 62, 0],
  [45, 60, 64, 69, 72, 76, 81, 79, 76],
  [40, 59, 64, 71, 0, 67, 0, 0, 0],
  [41, 60, 65, 69, 0, 72, 76, 0, 77],
  [48, 60, 64, 76, 72, 67, 0, 64, 0],
  [38, 57, 62, 65, 69, 72, 74, 0, 72],
  [43, 59, 65, 71, 0, 67, 0, 0, 0],
  [48, 64, 67, 72, 76, 79, 84, 0, 79],
  [47, 62, 67, 83, 0, 79, 0, 74, 0],
  [45, 60, 64, 81, 0, 76, 72, 69, 0],
  [40, 59, 64, 71, 0, 67, 0, 0, 0],
  [41, 60, 65, 69, 0, 72, 77, 0, 76],
  [43, 59, 65, 74, 71, 67, 0, 64, 0],
  [48, 60, 64, 72, 0, 67, 64, 0, 62],
  [48, 60, 67, 60, 0, 0, 0, 0, 0],
]
const hz = (note: number) => 440 * 2 ** ((note - 69) / 12)

// Two breaths of a soft, pulsing rumble. Resonances above the fundamental
// keep the purr audible through little speakers. Reuse a single source per
// stroke so petting repeatedly never piles dozens of oscillators together.
function purr(ctx: AudioContext) {
  const rate = ctx.sampleRate,
    duration = 3.34
  const clip = ctx.createBuffer(1, Math.round(rate * duration), rate)
  const samples = clip.getChannelData(0)
  let low = 0,
    high = 0,
    phase = 0
  const turn = Math.PI * 2
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate
    const breath = Math.sin((t * turn) / duration)
    phase += (25.6 + breath * 1.4 + Math.sin(t * 7.7) * 0.54) / rate
    const since = phase % 1
    const pulse = Math.sin(Math.PI * since) * Math.exp(-3.3 * since)
    high += (Math.random() * 2 - 1 - high) * (2900 / rate)
    low += (high - low) * (720 / rate)
    const buzz =
      Math.sin(since * turn * 4.3) + 0.61 * Math.sin(since * turn * 7.8) + 0.33 * Math.sin(since * turn * 12.7)
    const gain = Math.min(1, t * 9, (duration - t) * 7) * (0.24 + 0.76 * Math.abs(breath))
    samples[i] = gain * pulse * (buzz + 3.4 * (high - low))
  }
  return clip
}

export class MusicBox {
  private ctx?: AudioContext
  private readonly recordings = new VoiceTrack('domik')
  private readonly fallback = new ToySpeech()
  private generation = 0
  private nodes?: Record<keyof Levels, GainNode>
  private cat?: AudioBuffer
  private rumble?: AudioBuffer
  private pet?: AudioBufferSourceNode
  private noise?: AudioBuffer
  private active = new Set<AudioScheduledSourceNode>()
  private notes = new Set<AudioScheduledSourceNode>()
  private timer?: number
  private nextBeat = 0
  private index = 0
  private expire?: number
  private talking = false
  private primed = false
  private warmed = ''
  private home: Home
  private onTalk: (yes: boolean) => void

  constructor(s: Home, talk: (yes: boolean) => void) {
    this.home = s
    this.onTalk = talk
  }

  private wire(ctx: AudioContext) {
    const channel = () => {
      const gain = ctx.createGain()
      gain.connect(ctx.destination)
      return gain
    }
    this.nodes = { speech: channel(), music: channel(), effects: channel() }
    const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    this.noise = noise
    this.rumble = undefined
    this.warmed = ''
    void fetch('/sounds/cat.mp3')
      .then((r) => r.arrayBuffer())
      .then((buf) => ctx.decodeAudioData(buf))
      .then((clip) => {
        this.cat = clip
      })
      .catch(() => {})
  }

  // Never wait on WebKit to resume. Muting or hiding also kills scheduled notes.
  prime() {
    if (this.home.muted || document.hidden) return
    if (!this.primed && this.home.levels.speech) {
      this.primed = true
      this.fallback.prime()
    }
    try {
      if (!this.ctx || this.ctx.state === 'closed') {
        const Audio =
          window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (!Audio) return
        this.ctx = new Audio()
        this.wire(this.ctx)
      }
      if (this.ctx.state !== 'running') void this.ctx.resume().catch(() => {})
      this.levels()
    } catch {
      /* All gestures still work in silence. */
    }
  }

  warm(lang: Lang) {
    const key = lang + this.home.room
    if (this.home.muted || !this.home.levels.speech || !this.ctx || this.warmed === key) return
    this.warmed = key
    this.recordings.prepare(this.ctx, lang, ...prepare[this.home.room].map((id) => lines[id].id))
  }

  levels() {
    const ctx = this.ctx
    const buses = this.nodes
    if (!ctx || !buses) return
    const s = this.home
    const volume = (bus: keyof Levels, factor = 1) => {
      const v = s.muted || document.hidden ? 0 : (s.levels[bus] / 100) * factor
      buses[bus].gain.setTargetAtTime(v, ctx.currentTime, 0.018)
      if (!v) buses[bus].gain.setValueAtTime(0, ctx.currentTime)
    }
    volume('speech')
    volume('effects')
    volume('music', this.talking ? 0.37 : 1)
    if (!s.music || !s.levels.music || s.muted || document.hidden) this.stopSong()
    else if (!this.timer) {
      this.nextBeat = ctx.currentTime + 0.06
      this.queue()
      this.timer = window.setInterval(() => this.queue(), 135)
    }
  }

  private talk(active: boolean) {
    window.clearTimeout(this.expire)
    this.talking = active
    this.onTalk(active)
    if (active) this.expire = window.setTimeout(() => this.talk(false), 9500)
    this.levels()
  }

  speak(id: Line, lang: Lang) {
    this.stopVoice()
    const line = lines[id]
    const current = this.generation
    const valid = () =>
      this.generation === current && !this.home.muted && !document.hidden && this.home.levels.speech > 0
    if (!valid()) return
    const backup = () => {
      if (valid())
        this.fallback.speak(line[lang], lang, this.home.levels.speech / 100, (active) => {
          if (valid()) this.talk(active)
        })
    }
    void this.recordings
      .play(line.id, lang, this.nodes?.speech, {
        current: valid,
        loadTimeoutMs: 2600,
        fallback: backup,
        onStart: () => this.talk(true),
        onEnd: () => this.talk(false),
      })
      .catch(backup)
    this.warm(lang)
  }

  stopVoice() {
    this.generation++
    this.recordings.stop()
    this.fallback.silence()
    if (this.talking) this.talk(false)
  }

  private stopSong() {
    window.clearInterval(this.timer)
    this.timer = undefined
    for (const note of this.notes) {
      try {
        note.stop()
      } catch {}
    }
    this.notes.clear()
  }

  quiet() {
    this.primed = false
    this.stopVoice()
    this.stopSong()
    for (const node of this.active) {
      try {
        node.stop()
      } catch {}
    }
    this.active.clear()
    this.pet = undefined
    if (this.ctx && this.nodes)
      for (const bus of Object.values(this.nodes)) {
        bus.gain.cancelScheduledValues(this.ctx.currentTime)
        bus.gain.value = 0
      }
  }

  destroy() {
    this.quiet()
    this.fallback.destroy()
    void this.ctx?.close().catch(() => {})
  }

  private fire(
    source: AudioScheduledSourceNode,
    t: number,
    duration: number,
    gain: number,
    song: boolean,
    filter?: AudioNode
  ) {
    const ctx = this.ctx!
    const amp = ctx.createGain()
    amp.gain.setValueAtTime(0, t)
    amp.gain.linearRampToValueAtTime(gain, t + Math.min(0.016, duration / 6))
    if (source !== this.pet) amp.gain.exponentialRampToValueAtTime(0.00005, t + duration)
    if (filter) source.connect(filter).connect(amp)
    else source.connect(amp)
    amp.connect(this.nodes![song ? 'music' : 'effects'])
    this.active.add(source)
    if (song) this.notes.add(source)
    source.onended = () => {
      if (this.pet === source) this.pet = undefined
      this.active.delete(source)
      this.notes.delete(source)
      source.disconnect()
      amp.disconnect()
    }
    source.start(t)
    source.stop(t + duration + 0.01)
  }

  private tone(
    f: number,
    end: number,
    t: number,
    duration: number,
    volume: number,
    song = false,
    type: OscillatorType = 'sine'
  ) {
    const osc = this.ctx!.createOscillator()
    osc.type = type
    osc.frequency.setValueAtTime(f, t)
    if (end !== f) osc.frequency.exponentialRampToValueAtTime(end, t + duration)
    this.fire(osc, t, duration, volume, song)
  }

  private queue() {
    const ctx = this.ctx!
    if (ctx.state !== 'running') return
    if (this.nextBeat < ctx.currentTime) this.nextBeat = ctx.currentTime + 0.025
    while (this.nextBeat < ctx.currentTime + 0.42) {
      const t = this.nextBeat
      const bar = waltz[Math.floor(this.index / 6)]
      const beat = this.index % 6
      const note = bar[3 + beat]
      const night = this.home.night
      if (note) {
        const f = hz(note + (night ? -5 : 0))
        this.tone(f, f, t, 1.08, 0.105, true)
        this.tone(f * 2.002, f * 2.002, t, 0.51, 0.035, true)
        this.tone(f * 3, f * 3, t, 0.14, 0.012, true)
      }
      if (beat % 2 === 0) {
        const bass = hz(bar[beat / 2] - (night ? 5 : 0))
        this.tone(bass, bass, t, beat ? 0.58 : 1.12, beat ? 0.062 : 0.108, true, 'triangle')
        this.tone(bass * 2, bass * 2, t, 0.46, 0.033, true)
      }
      this.nextBeat += (night ? 0.359 : 0.273) + (beat % 2 ? -0.011 : 0.011)
      this.index = (this.index + 1) % (6 * waltz.length)
    }
  }

  play(cue: Cue) {
    if (!this.nodes || this.home.muted || !this.home.levels.effects || document.hidden || !this.ctx) return
    const ctx = this.ctx
    const now = ctx.currentTime
    const chirp = (a: number, b: number, d = 0.19, v = 0.15, delay = 0) => this.tone(a, b, now + delay, d, v)
    const bell = (...notes: number[]) =>
      notes.forEach((f, i) => {
        chirp(f, f, 0.49, 0.088, i * 0.091)
        chirp(f * 2, f * 2, 0.24, 0.028, i * 0.091)
      })
    const rustle = (freq: number, dur: number, v: number, dt = 0) => {
      const noise = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = freq
      filter.Q.value = 0.8
      noise.buffer = this.noise!
      this.fire(noise, now + dt, dur, v, false, filter)
    }
    try {
      if (cue === 'meow' || cue === 'purr' || cue === 'page' || cue === 'open') this.pet?.stop()
      switch (cue) {
        case 'tap':
          chirp(420, 232, 0.12)
          break
        case 'cloth':
          rustle(1570, 0.42, 0.12)
          bell(660, 880)
          break
        case 'page':
          rustle(920, 0.47, 0.29)
          rustle(1770, 0.29, 0.12, 0.083)
          chirp(220, 112, 0.25, 0.07, 0.17)
          break
        case 'swish':
          rustle(1310, 0.5, 0.18)
          rustle(880, 0.47, 0.14, 0.17)
          break
        case 'purr': {
          const cat = (this.pet = ctx.createBufferSource())
          cat.buffer = this.rumble ??= purr(ctx)
          this.fire(cat, ctx.currentTime, cat.buffer.duration, 0.43, false)
          break
        }
        case 'meow':
          if (this.cat) {
            const cat = (this.pet = ctx.createBufferSource())
            cat.buffer = this.cat
            cat.playbackRate.value = 0.98 - this.home.stage * 0.045
            this.fire(cat, now, this.cat.duration / cat.playbackRate.value, 0.34, false)
          } else {
            chirp(490, 860, 0.16, 0.08)
            chirp(845, 396, 0.36, 0.076, 0.09)
          }
          break
        case 'hug':
          bell(494, 622, 740)
          break
        case 'jump':
          chirp(284, 724, 0.25, 0.14)
          break
        case 'munch':
          rustle(1800, 0.13, 0.23)
          rustle(1350, 0.16, 0.18, 0.16)
          chirp(280, 160, 0.12, 0.12, 0.05)
          break
        case 'pour':
          for (let i = 0; i < 6; i++) chirp(460 + 64 * i, 810 + 80 * i, 0.13, 0.065, i * 0.071)
          break
        case 'open':
          chirp(170, 368, 0.24, 0.09)
          rustle(490, 0.24, 0.15)
          break
        case 'close':
          chirp(176, 63, 0.21, 0.21)
          break
        case 'dream':
          bell(784, 659, 523, 392)
          break
        case 'magic':
          bell(587, 784, 880, 1175)
          break
        case 'bell':
          bell(784, 988)
          break
        case 'coin':
          bell(988, 1319)
          break
        case 'grow':
          bell(523, 659, 784, 1047, 1319, 1568)
          break
        case 'pop':
          chirp(375 + Math.random() * 180, 1120, 0.086, 0.14)
          break
        case 'shutter':
          rustle(3100, 0.095, 0.37)
          rustle(990, 0.21, 0.18, 0.07)
          chirp(360, 120, 0.19, 0.09)
          break
      }
    } catch {
      /* An interrupted context cannot stop the play action. */
    }
  }
}
