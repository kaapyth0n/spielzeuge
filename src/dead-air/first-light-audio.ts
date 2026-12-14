import { bus, tone } from './synth'
import { impulse } from './line-foley'
import { rng } from './engine'

export const taps = [0, 0.317, 1.02] as const

// Window rain, engine and receiver all use the shared effects fader. Build
// the loop only while the scene is visible and the audio context is awake.
export class FirstLightAudio {
  private node?: GainNode
  private source?: AudioBufferSourceNode
  private rain?: BiquadFilterNode
  private static?: GainNode
  private swell?: GainNode
  private rumble?: BiquadFilterNode
  private lastDial = -1
  private connect(out: AudioNode) {
    const ctx = out.context
    const master = (this.node = bus(out, 0.82))
    const n = (this.source = ctx.createBufferSource()),
      length = 48000 * 3
    const noise = ctx.createBuffer(2, length, 48000)
    const random = rng(2086)
    for (let ear = 0; ear < 2; ear++) {
      const data = noise.getChannelData(ear)
      let bead = 0
      for (let i = 0; i < length; i++) {
        if (random() < 0.00092) bead = random() ** 3
        bead *= 0.989
        data[i] = (random() - 0.5) * (0.22 + bead)
      }
    }
    n.buffer = noise
    n.loop = true
    const rain = (this.rain = ctx.createBiquadFilter())
    rain.type = 'lowpass'
    rain.frequency.value = 6400
    n.connect(rain).connect(bus(master, 0.32))
    const wave = (this.rumble = ctx.createBiquadFilter())
    wave.type = 'lowpass'
    wave.Q.value = 1.6
    wave.frequency.value = 190
    n.connect(wave).connect((this.swell = bus(master, 0.45)))
    const radio = ctx.createBiquadFilter()
    radio.type = 'bandpass'
    radio.Q.value = 1
    radio.frequency.value = 2330
    n.connect(radio).connect((this.static = bus(master, 0)))
    n.start()
  }
  update(out: AudioNode | undefined, flood: number, future: number, dial: number | undefined) {
    if (!out) {
      this.stop()
      return
    }
    if (this.node?.context !== out.context) {
      this.stop()
      this.connect(out)
    }
    const t = out.context.currentTime
    const impact = Math.sin(Math.PI * flood) ** 2
    this.rain!.frequency.setTargetAtTime(6400 - 6160 * flood + 3300 * future, t, 0.075)
    this.rumble!.frequency.setTargetAtTime(150 + 500 * impact, t, 0.12)
    this.swell!.gain.setTargetAtTime(0.47 + impact * 4.5, t, 0.12)
    this.static!.gain.setTargetAtTime(dial === undefined ? 0 : Math.min(0.94, Math.abs(dial - 899) * 0.125), t, 0.035)
    if (dial !== undefined && dial !== this.lastDial) {
      this.lastDial = dial
      impulse(this.node!, 'switch', t, 0, 0.041, 0.85 + (dial - 887) * 0.009)
    }
  }
  private note(at: number, hz: number, span: number, level: number, pan: number) {
    if (this.node) tone(this.node, at, hz, span, level, { pan, attack: 0.004 })
  }
  cue(part: string) {
    if (!this.node) return
    const t = this.node.context.currentTime
    if (part === 'window') {
      impulse(this.node, 'handset', t, -0.35, 0.27)
      impulse(this.node, 'switch', t + 0.032, -0.36, 0.1, 0.76)
    } else if (part === 'pane' || part === 'answerGlass') {
      // Low thud through the bus window, thinner answering note travelling
      // through the receiver. The same left-right split returns in 2089.
      const reply = part === 'answerGlass'
      const side = reply ? -0.44 : 0.28
      impulse(this.node, reply ? 'handset' : 'oak', t, side, reply ? 0.68 : 0.56, reply ? 1.16 : 1.32)
      impulse(this.node, 'ceramic', t + 0.003, side, reply ? 0.18 : 0.16, reply ? 0.89 : 0.61)
      impulse(this.node, 'handset', t + 0.082, -side, 0.13, 0.72)
    } else if (part === 'ticket' || part === 'hold') {
      this.note(t, 553, 0.58, 0.075, -0.48)
      this.note(t + 0.14, 829, 0.82, 0.057, -0.46)
    } else if (part === 'flood') {
      tone(this.node, t, 107, 2.4, 0.12, { wave: 'triangle', to: 31, glide: 1.55, attack: 0.14 })
      tone(this.node, t + 0.4, 281, 1.3, 0.047, { to: 356, glide: 0.88, attack: 0.17, pan: 0.61 })
    } else if (part === 'answer' || part === 'echo' || part === 'choose') {
      this.note(t, 784, 0.2, 0.042, -0.13)
      this.note(t + 0.12, 659, 0.28, 0.05, 0.22)
    } else if (part === 'knocks') {
      for (const [i, delta] of taps.entries()) {
        const pan = i === 2 ? -0.44 : 0.28
        const at = t + delta
        impulse(this.node, 'hull', at, pan, 0.83, i === 2 ? 0.73 : 1)
        impulse(this.node, 'oak', at + 0.006, pan, 0.41, i === 2 ? 0.86 : 1.04)
        impulse(this.node, 'hull', at + 0.115, -pan, 0.165, i === 2 ? 0.68 : 0.96)
      }
    }
  }
  stop() {
    try {
      this.source?.stop()
      this.node?.disconnect()
    } catch {
      /* Already disconnected. */
    }
    this.source = this.node = this.rain = this.static = this.swell = this.rumble = undefined
    this.lastDial = -1
  }
}
