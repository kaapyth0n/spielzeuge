import type { Shift } from './surge-sim'
import type { Runner } from './surge-model'
import type { Point } from './port'
import { dist, clamp } from './port'
import { bus, drumKit, tone, play } from './synth'

type Foot = Point & { side: number }
type Ear = (id: number) => Foot | undefined
function locate(p: Runner, q: Point) {
  const dx = q.x - p.x,
    dz = q.z - p.z
  const d = Math.hypot(dx, dz)
  return clamp((-Math.cos(p.bearing) * dx + Math.sin(p.bearing) * dz) / Math.max(d, 2), -0.92, 0.92)
}
// A traction motor at two harmonics, joint clicks, brake hiss and
// individual radio cues. In split screen each window has a stereo seat.
export class ShiftAudio {
  private out?: GainNode
  private kit?: ReturnType<typeof drumKit>
  private last: number[] = []
  private heels: (Foot | undefined)[] = []
  private walking: number[] = []
  private nextFoot: number[] = []
  private nextMotor = 0
  private nextLow = 0
  private nextChime = 0
  private nextPing = 0
  private nextWind = 0
  private response = 0
  private farewell = 0
  private siren = false
  private braking = false
  private active = false
  private previous = 0
  private saved = 0
  private stop = -1
  private occupied = 0
  private readonly index?: number
  constructor(index?: number) {
    this.index = index
  }
  close() {
    const out = this.out
    this.out = this.kit = undefined
    if (!out) return
    try {
      out.gain.setTargetAtTime(0, out.context.currentTime, 0.017)
      if (typeof window !== 'undefined') window.setTimeout(() => out.disconnect(), 150)
    } catch {
      out.disconnect()
    }
  }
  update(s: Shift, output: AudioNode | undefined, step?: Ear) {
    if (!output) {
      this.close()
      return
    }
    try {
      if (!this.out || this.out.context !== output.context || !this.kit) {
        this.close()
        this.out = bus(output, 0.56)
        this.kit = drumKit(output.context)
        this.nextMotor = this.nextLow = this.nextChime = this.nextPing = this.nextWind = 0
        this.nextFoot = []
        this.saved = s.total
        this.stop = s.stop
        this.previous = s.clock
      }
      const out = this.out,
        kit = this.kit,
        t = output.context.currentTime + 0.006
      const dt = clamp(s.clock - this.previous, 0, 0.2)
      this.previous = s.clock
      const n = this.index === undefined ? s.runners.length : 1
      const listeners = this.index === undefined ? s.runners : [s.runners[this.index]]
      const seat = (p: Runner) => (n === 1 ? 0 : (p.id / (n - 1) - 0.5) * 1.12)
      const position = (p: Runner, q: Point) => clamp(seat(p) + locate(p, q) * (n > 1 ? 0.32 : 0.83), -0.91, 0.91)
      const nearest = (q: Point) => listeners.reduce((a, p) => (dist(p, q) < dist(a, q) ? p : a))
      const busListener = nearest(s.bus),
        d = dist(busListener, s.bus)
      const pan = position(busListener, s.bus)
      const amp = clamp(1.02 - d / 58, 0.045, 1) / (1 + (d / 14) ** 2)
      const motor = s.bus.speed / 5.25
      const brake = s.bus.dwell > 0
      if (s.departure && s.extracted) {
        for (const lamp of s.net.lamps) {
          if (!lamp.on || s.departure < 12 + lamp.id * 18 || this.farewell & (1 << lamp.id)) continue
          this.farewell |= 1 << lamp.id
          const f = [293.66, 369.99, 440][lamp.id]
          for (const [k, vol] of [
            [1, 0.107],
            [2, 0.036],
          ])
            tone(out, t, f * k, 0.46, vol, { pan: (lamp.id - 1) * 0.38, attack: 0.027, hold: 0.083 })
        }
      }
      const accepted = s.runners.find(
        (p) => s.net.radios[p.id].last > this.response && s.tick - s.net.radios[p.id].last < 13
      )
      if (accepted) {
        this.response = s.net.radios[accepted.id].last
        const send = s.net.radios[accepted.id].receipt?.kind
        const source = send === 'got' || send === 'revived' ? s.runners[s.net.radios[accepted.id].partner] : accepted
        const target = s.runners[s.net.radios[source.id].partner]
        for (const [i, f] of [392, 493.88, 587.33].entries()) {
          const q = i ? target : source
          tone(out, t + i * 0.084, f, 0.26, 0.092, {
            pan: n > 1 ? seat(q) : position(nearest(q), q),
            attack: 0.016,
            hold: 0.038,
          })
        }
      }
      if (t >= this.nextMotor) {
        const f = 47 + motor * 29 + Math.sin(s.clock * 2.7) * 0.4
        tone(out, t, f, 0.31, 0.173 * amp, { wave: 'triangle', pan, hold: 0.19, attack: 0.047 })
        tone(out, t, 2.01 * f, 0.28, 0.044 * amp, { wave: 'sine', pan, hold: 0.154, attack: 0.056 })
        if (motor > 0.28)
          tone(out, t, 340 + 185 * motor, 0.185, 0.021 * amp, {
            to: 317 + 185 * motor,
            glide: 0.18,
            attack: 0.048,
            hold: 0.09,
            pan,
          })
        this.nextMotor = t + 0.175
      }
      if (s.bus.dwell > 0 && s.bus.dwell < 1.6 && t > this.nextChime) {
        for (const [j, f] of [440, 659].entries()) tone(out, t + j * 0.13, f, 0.255, 0.11 * amp, { hold: 0.046, pan })
        this.nextChime = t + 0.57
      }
      if (this.braking !== brake) {
        const n = bus(out, 0.59, pan)
        play(n, kit.crash, t, 0.38 * amp, brake ? 0.75 : 1.55)
        tone(n, t, brake ? 172 : 78, 0.48, 0.225 * amp, { to: brake ? 48 : 147, glide: 0.43, hold: 0.09 })
        this.braking = brake
      }
      if (this.stop !== s.stop || this.saved !== s.total) {
        if (this.saved < s.total) {
          for (const [i, f] of [523.25, 659.26, 784, 1046.5].entries())
            tone(out, t + i * 0.084, f, 0.27, 0.112, { pan, hold: 0.067 })
        }
        this.stop = s.stop
        this.saved = s.total
      }
      const aboard = s.drivers.filter((d) => d.voted).length
      if (this.occupied !== aboard) {
        this.occupied = aboard
        tone(out, t, 146, 0.37, 0.11, { wave: 'triangle', to: 219, glide: 0.165, hold: 0.13, pan })
      }
      for (const p of listeners) {
        const foot = step?.(p.id)
        const stride = p.speed > 3 ? 1.63 : 1.21
        this.walking[p.id] = (this.walking[p.id] || 0) + Math.abs(p.speed) * dt
        const k = Math.floor(this.walking[p.id] / stride)
        const fire = foot ? foot !== this.heels[p.id] : this.last[p.id] !== k
        if (fire && !p.voted && !p.down && Math.abs(p.speed) > 0.7 && t >= (this.nextFoot[p.id] || 0)) {
          const side = foot?.side ?? (k % 2 ? 1 : -1)
          const a = (p.rush ? 0.21 : 0.128) / Math.sqrt(n)
          const f = bus(out, 0.85, seat(p) + side * 0.12)
          tone(f, t, 159 - p.id * 11, 0.114, a, { wave: 'triangle', to: 59, glide: 0.066 })
          play(f, kit.hat, t + 0.009, a * 0.44, 1.04 + p.id * 0.12)
          if (s.storm) play(f, kit.crash, t + 0.024, a * 0.34, 2.8)
          this.nextFoot[p.id] = t + 0.117
        }
        this.last[p.id] = k
        this.heels[p.id] = foot
      }
      const gale = s.storm > 0
      if (gale && !this.active) {
        play(out, kit.crash, t, 0.45, 0.37)
        for (const side of [-0.6, 0.6])
          tone(out, t, 72 + side, 0.92, 0.187, {
            wave: 'sawtooth',
            to: 29,
            glide: 0.54,
            hold: 0.19,
            cut: 288,
            endCut: 125,
            pan: side,
          })
      }
      if (this.siren !== !!s.siren && s.siren) {
        for (const [i, h] of [392, 311, 392].entries())
          tone(out, t + i * 0.26, h, 0.32, 0.115, { attack: 0.021, hold: 0.088, pan: (i - 1) * 0.39 })
      }
      this.siren = !!s.siren
      this.active = gale
      if (t >= this.nextWind) {
        play(out, kit.crash, t, gale ? 0.19 : 0.042, gale ? 0.48 : 0.73)
        this.nextWind = t + 0.54
      }
      if (t > this.nextPing) {
        const call = s.runners.find((p) => s.drivers[p.id].ping > 5.85)
        if (call) {
          for (const [i, h] of [554.37, 739.99].entries())
            tone(out, t + i * 0.11, h, 0.21, 0.128, { pan: position(nearest(call), call), hold: 0.038 })
          this.nextPing = t + 0.45
        }
      }
      if (t >= this.nextLow) {
        for (const q of s.drones) {
          if (!q.warn) continue
          const ear = nearest(q.hit)
          const gap = dist(ear, q.hit)
          if (gap > 12) continue
          const freq = q.warn < 0.31 ? 988 : 622
          tone(out, t, freq, 0.083, 0.086, { wave: 'triangle', pan: position(ear, q.hit), hold: 0.02 })
          this.nextLow = t + clamp(0.24 * q.warn, 0.09, 0.19)
          break
        }
      }
    } catch {
      this.close()
    }
  }
}
