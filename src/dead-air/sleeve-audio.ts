import { tone, drumKit, bus, play } from './synth'
import { speed } from './sleeve'
import { ticketBand } from './ticket-audio'

// Two deliberately synthetic vowels on the same tuned resonator, a clipped
// pickup and the sound of the relay. The material is entirely local.
function vowel(out: AudioNode, at: number, end: boolean, pan: number) {
  const ctx = out.context
  const voice = ctx.createOscillator()
  voice.type = 'sawtooth'
  const gain = bus(out, 0, pan)
  const base = end ? 151 : 108
  voice.frequency.setValueAtTime(base, at)
  voice.frequency.linearRampToValueAtTime(base * 1.14, at + 0.08)
  voice.frequency.exponentialRampToValueAtTime(base * 0.93, at + 0.258)
  const spectrum = end
    ? [
        [795, 0.43],
        [1210, 0.53],
        [2855, 0.18],
      ]
    : [
        [480, 0.42],
        [1920, 0.64],
        [2490, 0.32],
      ]
  for (const [hz, vol] of spectrum) {
    const f = ctx.createBiquadFilter()
    f.type = 'bandpass'
    f.Q.value = hz / 135
    f.frequency.setValueAtTime(hz * (end ? 0.62 : 0.87), at)
    f.frequency.linearRampToValueAtTime(hz, at + 0.053)
    voice.connect(f).connect(bus(gain, vol))
  }
  gain.gain.setValueAtTime(0.0001, at)
  gain.gain.linearRampToValueAtTime(0.62, at + 0.03)
  gain.gain.linearRampToValueAtTime(0.45, at + 0.14)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.269)
  voice.start(at)
  voice.stop(at + 0.27)
}
type Kit = ReturnType<typeof drumKit>
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12)
export function fieldNote(out: AudioNode, kit: Kit, id: number, t: number) {
  const tap = (f: number, len: number, amp: number, offset = 0, pan = 0) => tone(out, t + offset, f, len, amp, { pan })
  const hit = (offset: number, f: number) => {
    play(out, kit.hat, t + offset, 0.18, 2.1)
    tone(out, t + offset, f, 0.094, 0.27, { wave: 'triangle', to: f * 0.51, glide: 0.074 })
  }
  switch (id) {
    case 0:
      hit(0, 595)
      hit(0.07, 749)
      vowel(out, t + 0.077, false, -0.27)
      break
    case 1:
      play(out, kit.crash, t, 0.18, 1.51)
      for (let i = 0; i < 3; i++) vowel(out, t + i * 0.009, true, i * 0.44 - 0.44)
      break
    case 2:
      for (const f of [1334, 2242, 3420]) {
        tap(f, 0.19, 0.076)
        tap(f * 0.991, 0.21, 0.076, 0.125, 0.23)
      }
      break
    case 3:
      for (const n of [0, 0.16]) for (const f of [837, 1257, 1835]) tap(f, 0.296, 0.067, n, n ? -0.45 : 0.45)
      break
    case 4:
      play(out, kit.kick, t, 0.43, 1.48)
      play(out, kit.snare, t + 0.169, 0.176, 1.23)
      hit(0.32, 304)
      break
    case 5:
      for (let i = 0; i < 6; i++) play(out, kit.hat, t + i * 0.024, 0.14, 0.56 + 0.42 * Math.cos(i * 0.32))
      break
    case 6:
      hit(0, 237)
      hit(0.132, 184)
      tap(138, 0.189, 0.11, 0.14)
      break
    case 7:
      for (const f of [110, 164.81, 223])
        tone(out, t, f, 0.68, 0.123, {
          wave: 'sawtooth',
          attack: 0.061,
          to: f * 0.975,
          hold: 0.28,
          cut: 562,
          endCut: 288,
          pan: (f - 160) / 120,
        })
      break
    case 8:
      for (let i = 0; i < 9; i++) {
        tap(957 + i * 22, 0.034, 0.067, i * 0.043)
        play(out, kit.hat, t + i * 0.043, 0.082, 2.35)
      }
      break
    case 9:
      for (let i = 0; i < 9; i++) {
        tap(212 + (i % 3) * 28, 0.046, 0.16, i * 0.043)
        tap(721 - i * 11, 0.061, 0.084, i * 0.043)
      }
      break
    case 10:
      play(out, kit.crash, t, 0.16, 2)
      for (const f of [441, 660]) tone(out, t, f, 0.44, 0.126, { wave: 'triangle', to: 62, glide: 0.292, hold: 0.134 })
      break
    case 11:
      for (const [j, n] of [69, 72, 76, 83].entries())
        tone(out, t + j * 0.071, hz(n), 0.59, 0.092, {
          wave: 'triangle',
          attack: 0.043,
          hold: 0.191,
          vibrato: true,
          pan: -0.49 + 0.32 * j,
        })
  }
}
export type Song = {
  id: number
  bpm: number
  pattern: number[]
  ticket?: number
  band?: (out: AudioNode, step: number) => (n: number, t: number) => void
}
const keys = [0, -2, 3, 5, -4, 2]
const roots = [33, 29, 36, 31, 33, 26, 29, 28]
const lead = [12, 19, 24, 27, 19, 15, 22, 17]
export function instruments(out: AudioNode, song: Song) {
  const step = 30 / speed[song.bpm]
  if (song.band) return { step, playStep: song.band(out, step) }
  if (song.ticket) return ticketBand(out, song.ticket, step)
  const ctx = out.context,
    kit = drumKit(ctx)
  const drum = bus(out, 0.8),
    bass = bus(out, 0.68),
    solo = bus(out, 0.76)
  const delay = ctx.createDelay(1.6)
  const send = bus(out, 0.354, -0.43)
  solo.connect(delay)
  delay.connect(send)
  delay.delayTime.value = step * 1.5
  const playStep = (n: number, t: number) => {
    const col = n % 8,
      bar = Math.floor(n / 8) % 8
    const base = roots[bar] + keys[song.id]
    const minor = bar === 0 || bar === 4 || bar === 5
    const on = (i: number) => song.pattern[i] & (1 << col)
    if (on(0)) {
      play(drum, kit.kick, t, 0.77)
      play(drum, kit.hat, t + step * 0.51, 0.17, 0.97)
    }
    if (col === 2 || col === 6) play(drum, kit.snare, t, on(0) ? 0.51 : 0.29)
    if (col === 0) {
      if (bar % 4 === 0) play(drum, kit.crash, t, 0.255, 0.88)
      const mode = minor ? 3 : 4
      for (const [j, note] of [12, 12 + mode, 19, 26].entries()) {
        tone(out, t, hz(base + note), step * 8.46, 0.054, {
          wave: 'sawtooth',
          attack: step * 0.53,
          hold: step * 5.7,
          pan: j % 2 ? 0.54 : -0.54,
          cut: 590,
          endCut: 1480,
        })
      }
    }
    if (on(1)) {
      const freq = hz(base + (col === 7 ? 12 : 0))
      tone(bass, t, freq, step * 1.25, 0.36, {
        wave: 'sawtooth',
        cut: 1086,
        endCut: 181,
        attack: 0.007,
        hold: step * 0.28,
      })
      tone(bass, t, freq * 0.993, step * 0.91, 0.38, { wave: 'triangle', hold: 0.045 })
    }
    if (on(2)) {
      const note = lead[(col + [0, 2, 5, 3, 5, 0][song.id]) % 8]
      const f = hz(base + 12 + note + ((note === 15 || note === 27) && !minor ? 1 : 0))
      for (const side of [-1, 1])
        tone(solo, t, f + side * 1.6, step * 1.68, 0.105, {
          wave: 'sawtooth',
          to: f * 0.993,
          attack: 0.016,
          hold: step * 0.39,
          cut: 2584,
          endCut: 820,
          pan: side * 0.414,
        })
    }
    if (on(3)) fieldNote(solo, kit, song.id * 2, t)
    if (on(4)) fieldNote(solo, kit, song.id * 2 + 1, t)
  }
  return { playStep, step, kit }
}
export class Disc {
  private node?: GainNode
  private master?: AudioNode
  private at = 0
  private start = 0
  private step = 0
  private note = 0
  private timer = 0
  private clock = 0
  private row = -1
  playing = false
  stop() {
    this.playing = false
    clearInterval(this.timer)
    if (this.node)
      try {
        this.node.disconnect()
      } catch {
        /* A muted master may already have gone away. */
      }
    this.node = this.master = undefined
    this.row = -1
  }
  run(song: Song, output?: AudioNode) {
    this.stop()
    this.clock = performance.now()
    this.step = 30 / speed[song.bpm]
    this.playing = true
    if (!output) return
    try {
      this.master = output
      this.node = bus(output, 0.78)
      const { playStep } = instruments(this.node, song)
      const ctx = output.context
      this.start = this.at = ctx.currentTime + 0.05
      this.note = 0
      const ahead = () => {
        if (ctx.state === 'closed' || document.hidden) {
          this.stop()
          return
        }
        // After a throttled tab skip missed notes instead of playing them in a burst.
        if (this.at < ctx.currentTime - 0.05) {
          this.note = Math.ceil((ctx.currentTime - this.start) / this.step)
          this.at = this.start + this.note * this.step
        }
        while (this.at < ctx.currentTime + 0.128) {
          playStep(this.note++, this.at)
          this.at += this.step
        }
      }
      ahead()
      this.timer = window.setInterval(ahead, 38)
    } catch {
      this.stop()
    }
  }
  pulse() {
    if (!this.playing) return -1
    const elapsed = this.master ? this.master.context.currentTime - this.start : (performance.now() - this.clock) / 1000
    const next = Math.floor(Math.max(0, elapsed) / this.step) % 8
    const moved = next !== this.row
    this.row = next
    return moved ? next : -1
  }
}
export async function masterTape(song: Song) {
  const rate = 44100
  const len = (30 / speed[song.bpm]) * 128
  const ctx = new OfflineAudioContext(2, Math.ceil((len + 1.1) * rate), rate)
  const gain = bus(ctx.destination, 0.72)
  const { step, playStep } = instruments(gain, song)
  for (let n = 0; n < 128; n++) playStep(n, n * step)
  gain.gain.setValueAtTime(0.72, len - 0.04)
  gain.gain.linearRampToValueAtTime(0, len + 1.09)
  const samples = await ctx.startRendering()
  const a = samples.getChannelData(0),
    b = samples.getChannelData(1)
  const buffer = new ArrayBuffer(44 + 4 * a.length)
  const data = new DataView(buffer)
  const str = (i: number, v: string) => {
    for (const ch of v) data.setUint8(i++, ch.charCodeAt(0))
  }
  const u32 = (i: number, v: number) => data.setUint32(i, v, true)
  const u16 = (i: number, v: number) => data.setUint16(i, v, true)
  str(0, 'RIFF')
  u32(4, 36 + 4 * a.length)
  str(8, 'WAVEfmt ')
  u32(16, 16)
  u16(20, 1)
  u16(22, 2)
  u32(24, rate)
  u32(28, rate * 4)
  u16(32, 4)
  u16(34, 16)
  str(36, 'data')
  u32(40, a.length * 4)
  for (let i = 0; i < a.length; i++) {
    data.setInt16(44 + 4 * i, Math.round(32000 * Math.tanh(a[i] * 1.3)), true)
    data.setInt16(46 + 4 * i, Math.round(32000 * Math.tanh(b[i] * 1.3)), true)
  }
  return new Blob([buffer], { type: 'audio/wav' })
}

// A carriage rolls over expansion joints. Each axle arrives twice,
// a few metres apart. The resonances and wet rail noise travel through
// the floor from one side to the other. The mixer needs a clean feed.
export class Tracks {
  private out?: GainNode
  private next = 0
  private sample?: AudioBuffer
  private index = 0
  stop() {
    if (!this.out) return
    const node = this.out,
      now = node.context.currentTime
    this.out = undefined
    this.sample = undefined
    try {
      node.gain.setTargetAtTime(0, now, 0.03)
      window.setTimeout(() => node.disconnect(), 220)
    } catch {
      node.disconnect()
    }
  }
  roll(output?: AudioNode) {
    if (!output || output.context.state !== 'running') {
      this.stop()
      return
    }
    const ctx = output.context
    try {
      if (!this.out || this.out.context !== ctx) {
        this.stop()
        this.out = bus(output, 0.29)
        this.sample = drumKit(ctx).crash
        this.next = ctx.currentTime + 0.06
        this.index = 0
      }
      if (!this.sample || this.next > ctx.currentTime + 0.1) return
      const t = Math.max(ctx.currentTime + 0.005, this.next)
      const n = this.index++,
        side = n % 2 === 0 ? -0.63 : 0.5
      tone(this.out, t, 47, 0.76, 0.063, { wave: 'sine', hold: 0.46, attack: 0.21, pan: side })
      play(this.out, this.sample, t, 0.068, 0.37)
      for (const dt of [0, 0.126, 0.483, 0.609]) {
        const pan = side * (dt > 0.23 ? -1 : 1)
        tone(this.out, t + dt, 141 + (n % 4) * 4, 0.16, 0.13, { wave: 'triangle', to: 47, glide: 0.054, pan })
        play(this.out, this.sample, t + dt, 0.071, 2.38)
      }
      if (n % 7 === 5) {
        for (const f of [627, 633])
          tone(this.out, t + 0.1, f, 0.7, 0.018, {
            to: f * 0.897,
            glide: 0.53,
            attack: 0.28,
            hold: 0.32,
            pan: -0.47,
            vibrato: true,
          })
      }
      this.next = t + 0.984
    } catch {
      this.stop()
    }
  }
}
