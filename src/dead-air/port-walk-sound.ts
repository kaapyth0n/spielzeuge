import { impulse } from './line-foley'
import { bus, tone } from './synth'
import { sound } from './ui'

// Two performers share a four-beat phrase. One close dry sound, then a
// second, spatially distinct reply. No interval timer outlives the sheet.
export class WalkSound {
  private send?: GainNode
  private output?: AudioNode
  stop() {
    this.send?.disconnect()
    this.send = this.output = undefined
  }
  play(id: number, high: boolean, reply = false) {
    const out = sound.output
    if (!out || !sound.hasEffects || document.hidden) return
    try {
      if (!this.send || this.output !== out) {
        this.stop()
        this.send = bus(out, 0.68)
        this.output = out
      }
      const stem = this.send
      const t = stem.context.currentTime
      const pan = reply ? 0.47 : -0.3
      const v = reply ? 0.62 : 1
      const rate = reply ? 1.12 : 1
      switch (id) {
        case 0: {
          // Grains on the salt pan. A long curve brushes up a second spray.
          const hits = high ? 15 : 7
          for (let i = 0; i < hits; i++) {
            const dry = ((i * 29) % 13) / 13
            impulse(
              stem,
              'switch',
              t + i * 0.014,
              pan * (1 - i / hits),
              v * (0.027 + dry * 0.026) * (1 - i / hits),
              rate * (1.15 + dry * 1.68)
            )
          }
          impulse(stem, 'oak', t, pan, 0.22 * v, (high ? 0.5 : 0.36) * rate)
          break
        }
        case 1:
          impulse(stem, 'clapper', t, pan, 0.25 * v, (high ? 1.21 : 0.86) * rate)
          impulse(stem, 'switch', t + 0.061, pan, 0.11 * v, rate)
          impulse(stem, 'ceramic', t + 0.02, pan, 0.059 * v, (high ? 1.42 : 0.95) * rate)
          break
        case 2:
          impulse(stem, 'oak', t, pan, 0.32 * v, high ? 0.86 : 0.71)
          tone(stem, t, high ? 110 : 91, 0.3, 0.14 * v, { to: 55, glide: 0.074, wave: 'triangle', pan })
          if (high) impulse(stem, 'cone', t + 0.092, pan, 0.11 * v, 1.16)
          break
        case 3:
          impulse(stem, 'switch', t, pan, 0.12 * v, rate)
          tone(stem, t + 0.012, reply ? 659.26 : 440, high ? 0.74 : 0.29, 0.06 * v, {
            attack: 0.021,
            hold: high ? 0.23 : 0.056,
            pan,
          })
          break
        case 4:
          impulse(stem, 'hull', t, pan, 0.18 * v, high ? 0.51 : 0.73)
          impulse(stem, 'wire', t + 0.038, pan, 0.091 * v, rate * (high ? 0.56 : 0.72))
          if (!high) impulse(stem, 'chip', t + 0.15, pan, 0.048 * v, 0.51)
          break
        case 5:
          // The station's falling semitone can be played tail first.
          for (let i = 0; i < 2; i++) {
            const hz = (i === Number(high) ? 440 : 415.3) * (reply ? 0.5 : 1)
            tone(stem, t + i * 0.108, hz, 0.42, 0.078 * v, {
              pan,
              attack: high ? 0.092 : 0.014,
              wave: 'triangle',
              cut: 1350,
              endCut: 520,
            })
          }
      }
    } catch {
      this.stop()
    }
  }
}
