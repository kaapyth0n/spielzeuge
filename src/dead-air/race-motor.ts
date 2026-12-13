import { clamp, type Race, type Driver } from './races'
import { bus, tone } from './synth'

export function gear(v: number) {
  const edges = [0, 0.47, 0.68, 0.89, 1.08, 1.31, 1.8]
  let i = 1
  while (i < 6 && v > edges[i]) i++
  return { i, rpm: clamp((v - edges[i - 1]) / (edges[i] - edges[i - 1]), 0, 1) }
}
const steer = (p: AudioParam, value: number, t: number, d = 0.046) => p.setTargetAtTime(value, t, d)
function engine(out: AudioNode) {
  const a = out.context
  const master = bus(out, 0)
  const cone = a.createBiquadFilter()
  cone.type = 'lowpass'
  cone.Q.value = 0.3
  cone.connect(master)
  const pipe = a.createDelay(0.21)
  pipe.delayTime.value = 0.12
  const wall = bus(master, 0)
  cone.connect(pipe).connect(wall)
  const sources: AudioScheduledSourceNode[] = []
  const engine = bus(cone, 0.105)
  const osc = (node: AudioNode, wave: OscillatorType, level: number) => {
    const o = a.createOscillator()
    o.type = wave
    o.connect(bus(node, level))
    o.start()
    sources.push(o)
    return o.frequency
  }
  const main = osc(engine, 'triangle', 1.25)
  const edge = osc(engine, 'sawtooth', 0.48)
  const torque = osc(engine, 'sawtooth', 0.35)
  const tyre = bus(master, 0)
  const turbine = osc(tyre, 'triangle', 0.58)
  const whoosh = a.createBuffer(1, Math.floor(a.sampleRate * 1.28), a.sampleRate)
  const data = whoosh.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  function noise(dest: AudioNode, freq: number, q: number) {
    const n = a.createBufferSource(),
      f = a.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = freq
    f.Q.value = q
    n.buffer = whoosh
    n.loop = true
    n.connect(f).connect(dest)
    n.start()
    sources.push(n)
    return f.frequency
  }
  const air = bus(master, 0.075)
  const speed = noise(air, 1200, 0.65)
  const grit = noise(tyre, 2100, 1.4)
  const rival = a.createStereoPanner?.()
  if (rival) rival.connect(cone)
  const wheels = bus(rival ?? cone, 0)
  const pursuit = osc(wheels, 'sawtooth', 0.94)
  noise(wheels, 314, 0.72)
  let last = 0,
    flight = 0,
    over = false,
    prev = 0
  return {
    out,
    sound(p: Driver, race: Race, countdown: number) {
      const t = a.currentTime
      if (t - last < 0.018) return
      last = t
      const { i, rpm } = gear(p.v)
      const gliding = p.flight > 0.45
      const m = countdown ? 41 + 21 * (1 + Math.sin(countdown * 0.15)) : gliding ? 103 : 60 + 40 * rpm + 3.1 * i
      const push = p.burst || p.boost
      const echo = (p.s > 875 && p.s < 1210) || (p.s > 2395 && p.s < 2675)
      steer(master.gain, 0.86, t, 0.042)
      steer(cone.frequency, 436 + (push ? 1200 : 180) + m * 3, t)
      steer(wall.gain, echo ? 0.43 : 0, t, 0.14)
      steer(engine.gain, gliding ? 0.043 : push ? 0.105 : 0.084, t)
      steer(main, m, t)
      steer(edge, m * 2.013, t)
      steer(torque, m * 3.94, t)
      if (!countdown && prev && prev < i) tone(master, t, 87, 0.082, 0.038, { to: 32, glide: 0.054, wave: 'triangle' })
      prev = i
      if (!gliding && flight > 0.45) tone(master, t, 93, 0.246, 0.105, { to: 27, glide: 0.19 })
      flight = p.flight
      steer(air.gain, (p.cooling ? 0.13 : push ? 0.095 : 0.054) * p.v, t)
      steer(speed, 315 + 720 * p.v + (p.cooling ? 1500 : 0), t)
      steer(grit, p.scrape ? 3200 : 2150, t)
      steer(tyre.gain, p.scrape ? 0.102 : p.drift ? 0.063 : 0, t, 0.02)
      steer(turbine, p.scrape ? 166 : p.drift * 6.66 + 679, t)
      let other: Driver | undefined,
        near = 23
      for (const o of race.cars) {
        if (p === o) continue
        const d = Math.hypot(o.s - p.s, 6.3 * (o.x - p.x))
        if (d < near) {
          near = d
          other = o
        }
      }
      steer(wheels.gain, other?.v ? (1 - near / 23) ** 2 * 0.069 : 0, t)
      if (other) {
        steer(pursuit, 155 * other.v * (1 - (other.s - p.s) * 0.009), t)
        if (rival) steer(rival.pan, clamp((other.x - p.x) * 1.44, -1, 1), t)
      }
      if (!over && p.heat > 81) {
        tone(master, t, 1244, 0.077, 0.037)
        tone(master, t + 0.114, 1244, 0.077, 0.037)
      }
      over = p.heat > 81
    },
    close() {
      const t = a.currentTime
      master.gain.cancelScheduledValues(t)
      steer(master.gain, 0, t, 0.017)
      for (const source of sources) source.stop(t + 0.098)
      setTimeout(() => master.disconnect(), 140)
    },
  }
}

export class MotorMix {
  private stream?: ReturnType<typeof engine>
  private silent?: AudioNode
  play(out: AudioNode | undefined, p: Driver, race: Race, countdown: number) {
    if (!out || this.stream?.out !== out) this.stop()
    if (!out || this.silent === out) return
    try {
      this.stream ??= engine(out)
      this.stream.sound(p, race, countdown)
    } catch {
      this.silent = out
      this.stop()
    }
  }
  stop() {
    try {
      this.stream?.close()
    } catch {
      /* A closed context has no running loop. */
    }
    this.stream = undefined
  }
}
