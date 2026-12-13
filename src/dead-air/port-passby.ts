import type { Point } from './port'
import { clamp } from './port'
import { bus } from './synth'
import type { Tide } from './tide'

export type Landing = Point & { side: number }
export type Passing = Point & { dx: number; dz: number; speed: number; kind: number; hidden: boolean }
export function expressPosition(clock: number) {
  const t = clock + 4.4
  const dir = Math.floor(t / 24) % 2 === 0 ? 1 : -1
  return { x: dir * (-207 + (t % 24) * 22), z: -5, dir }
}

// Two moving sound sources share a filtered stereo buffer. A passing vehicle
// keeps its voice until a closer one is clearly louder to prevent pan jumps.
export function passBy(mix: AudioNode, noise: AudioBufferSourceNode, rail: boolean) {
  const ctx = mix.context
  const pan = ctx.createStereoPanner?.()
  if (pan) pan.connect(mix)
  const level = bus(pan || mix, 0)
  const tyres = ctx.createBiquadFilter()
  tyres.type = 'bandpass'
  tyres.frequency.value = rail ? 360 : 800
  tyres.Q.value = 0.75
  noise.connect(tyres).connect(bus(level, rail ? 4 : 6))
  const motor = ctx.createOscillator()
  motor.type = rail ? 'sine' : 'triangle'
  motor.connect(bus(level, 0.55))
  let car: Passing | undefined
  function update(g: Tide, cars: Passing[], t: number) {
    const { p } = g
    let x = 0,
      z = 0,
      vx = 0,
      vz = 0,
      d = 0,
      gain = 0,
      pitch = 0
    if (rail) {
      const train = expressPosition(p.clock)
      x = train.x - p.x
      z = train.z - p.z
      vx = train.dir * 22
      d = Math.hypot(z, Math.max(0, Math.abs(x) - 18), 8)
      gain = 0.128 * Math.max(0, 1 - d / 45) ** 2 * (0.86 + 0.14 * Math.sin(p.clock * 22))
      pitch = 86
    } else {
      let best = 0
      let close: Passing | undefined
      for (const q of cars) {
        if (q.hidden || q.speed < 0.22) continue
        const range = Math.hypot(q.x - p.x, q.z - p.z)
        const volume = Math.max(0, 1 - range / 17) ** 2 * clamp(q.speed / 9, 0.14, 1)
        const rank = volume * (q === car ? 1.45 : 1)
        if (rank > best) {
          close = q
          best = rank
          d = range
          gain = 0.114 * volume
        }
      }
      car = close
      if (car) {
        x = car.x - p.x
        z = car.z - p.z
        vx = car.dx * car.speed
        vz = car.dz * car.speed
        pitch = (car.kind === 3 ? 105 : 45 + car.kind * 3) + car.speed * 4.8
      }
    }
    level.gain.setTargetAtTime(p.below ? 0 : gain, t, 0.113)
    if (p.below || !gain) return
    const radius = Math.max(1, Math.hypot(x, z))
    const speed = ((vx - g.vx) * x + (vz - g.vz) * z) / radius
    const tilt = (Math.cos(p.bearing) * x + Math.sin(p.bearing) * z) / radius
    pan?.pan.setTargetAtTime(tilt * 0.92, t, 0.093)
    motor.frequency.setTargetAtTime(pitch * clamp(1 - speed * 0.006, 0.76, 1.26), t, 0.08)
    tyres.frequency.setTargetAtTime((rail ? 380 : 1060) / (1 + d * 0.055), t, 0.08)
  }
  return { motor, update }
}
