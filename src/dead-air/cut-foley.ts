import type { SceneCue } from './cut-list'
import { impulse } from './line-foley'
import { bus, tone } from './synth'
import { rng } from './engine'

// Start the sound of the destination a few frames before it comes into view.
// The traveller hears the same note on a buoy, a tram bell and a china cup.
export class FilmSound {
  private channel?: GainNode
  private last = -1
  private swell(out: AudioNode, motor: boolean, fail: boolean, scale: number) {
    const ctx = out.context,
      at = ctx.currentTime
    const noise = ctx.createBufferSource(),
      length = Math.round(ctx.sampleRate * scale)
    const b = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = b.getChannelData(0),
      rnd = rng(712)
    for (let i = 0; i < length; i++) data[i] = (rnd() - 0.5) * Math.sin((Math.PI * i) / length) ** 2
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = motor ? 137 : 410
    filter.Q.value = 0.63
    filter.frequency.exponentialRampToValueAtTime(fail ? 230 : motor ? 1070 : 2100, at + 0.39 * scale)
    filter.frequency.exponentialRampToValueAtTime(116, at + scale)
    noise.buffer = b
    noise.connect(filter).connect(bus(out, motor ? 0.43 : 0.17))
    noise.start()
    if (motor)
      for (const hz of [63, 94.4, 126, 189.5]) {
        tone(out, at, hz, scale, 0.031, {
          wave: 'triangle',
          to: hz * (fail ? 0.52 : 2.08),
          glide: scale * 0.72,
          attack: 0.21,
        })
      }
  }
  frame(cue: SceneCue, p: number, out?: AudioNode) {
    if (!out || this.last >= p) return
    const { shot, phase } = cue,
      lost = phase === 'loss'
    if (!this.channel) this.channel = bus(out, 0.84)
    const line = this.channel,
      t = line.context.currentTime
    const at = (beat: number) => this.last < beat && p >= beat
    const tap = (body: Parameters<typeof impulse>[1], volume: number, rate = 1, delay = 0, pan = 0) =>
      impulse(line, body, t + delay, pan, volume, rate)
    const ring = (freq: number, volume: number, duration: number, delay = 0) =>
      tone(line, t + delay, freq, duration, volume, { attack: 0.007, pan: 0.12 })
    if (at(0)) this.swell(line, false, lost, 0.77)
    if (
      phase === 'win' &&
      (shot === 'drive' || shot === 'side' || shot === 'top' || shot === 'run' || shot === 'fly')
    ) {
      if (shot === 'run' && at(0.48)) tap('ceramic', 0.22, 0.96)
      if (cue.voice === 'after-side' && at(0.67)) {
        tap('switch', 0.15)
        ring(880, 0.036, 0.23)
      }
      if (cue.voice === 'after-top' && at(0.4)) tap('chip', 0.18, 1.31)
      // The unanswered pair belongs to Nika. Vera's lower third knock
      // only arrives on the second trace, after the jammer is gone.
      if (cue.voice === 'after-drive' || cue.voice === 'after-fly') {
        if (at(0.31)) tap('hull', 0.27, 1, 0, 0.28)
        if (at(0.4)) tap('hull', 0.27, 1, 0, 0.28)
        if (cue.voice === 'after-fly' && at(0.59)) tap('hull', 0.36, 0.73, 0, -0.44)
      }
      this.last = p
      return
    }
    switch (shot) {
      case 'delivery':
        if (at(0.33)) tap('switch', 0.24)
        if (at(0.59)) tap('hull', 0.17, 1.17)
        break
      case 'drive':
      case 'side':
      case 'fly':
      case 'top':
      case 'metro':
      case 'return':
      case 'surge': {
        const hit = { drive: 0.63, side: 0.45, fly: 0.56, top: 0.7, metro: 0.5, return: 0.35, surge: 0.5 }[shot]
        if (at(hit - 0.22)) this.swell(line, true, lost, lost ? 1 : 1.55)
        if (at(hit)) {
          if (shot === 'top') tap('ceramic', 0.25, 0.78)
          else if (shot === 'metro' || shot === 'surge' || shot === 'return') {
            for (const f of [277, 415, 552]) ring(f * (shot === 'metro' ? 0.66 : 1), 0.033, 0.84, f === 552 ? 0.128 : 0)
            tap('hull', 0.18, 0.62, 0.22)
          } else tap('switch', 0.12, 0.7)
        }
        break
      }
      case 'cinema':
      case 'studio':
      case 'broadcast': {
        if (at(0.19)) {
          tap('switch', 0.24)
          tap('handset', 0.075, 0.86, 0.046)
        }
        if (shot === 'cinema' && Math.floor(p * 44) > Math.floor(this.last * 44) && p > 0.21)
          tap('clapper', 0.032, 1 + 0.08 * Math.sin(p * 8))
        if (shot === 'broadcast' && at(0.55)) {
          ring(553, 0.056, 0.73)
          ring(829, 0.04, 0.74, 0.15)
        }
        break
      }
      case 'diner':
      case 'date':
        if (at(0.45)) {
          tap('ceramic', 0.27, shot === 'date' ? 1.31 : 0.92)
          tap('oak', 0.11, 0.8, 0.011)
          tap('chip', 0.09, 0.93, 0.087)
        }
        break
      case 'garage':
      case 'run':
      case 'brawl':
        if (at(shot === 'garage' ? 0.52 : 0.32)) {
          for (let i = 0; i < 7; i++)
            tap(
              i === 6 ? 'hull' : 'clapper',
              i === 6 ? 0.36 : 0.14,
              0.74 + ((i * 3) % 5) * 0.11,
              0.048 * i,
              -0.22 + i * 0.09
            )
          if (shot === 'garage') this.swell(line, true, false, 1.3)
        }
        break
      case 'bridge':
        if (at(0.4)) this.swell(line, true, true, 1.52)
        if (at(0.76)) {
          tap('hull', 0.43, 0.62)
          tap('hull', 0.19, 0.73, 0.11)
        }
        break
      case 'wing':
        if (at(0.18)) this.swell(line, false, false, 1.96)
        break
      case 'jump':
        if (at(0.4)) {
          tap('wire', 0.17)
          ring(987, 0.026, 0.29)
          ring(1318, 0.018, 0.27, 0.15)
        }
        break
      case 'duel':
        if (at(0.28)) {
          tap('hull', 0.28)
          tap('ceramic', 0.27, 0.73)
          ring(690, 0.046, 1.3)
          ring(693, 0.031, 1.41)
        }
        break
      case 'dawn':
        if (at(0.2)) for (const [i, f] of [277, 415, 553, 829].entries()) ring(f, 0.038, 1.6, 0.18 * i)
    }
    this.last = p
  }
  stop(tail = false) {
    const bus = this.channel
    this.channel = undefined
    if (!bus) return
    if (tail) {
      bus.gain.setTargetAtTime(0, bus.context.currentTime, 0.11)
      setTimeout(() => bus.disconnect(), 550)
    } else bus.disconnect()
  }
}
