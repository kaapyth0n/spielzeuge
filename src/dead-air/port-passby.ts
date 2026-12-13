import type { Point } from './port'
import { clamp, lineOfSight } from './port'
import { fabric, vehicle } from './motor-voice'
import type { Tide } from './tide'

export type Landing = Point & { side: number }
export type Passing = Point & { dx: number; dz: number; speed: number; kind: number; hidden: boolean }
export function expressPosition(clock: number) {
  const t = clock + 4.4
  const dir = Math.floor(t / 24) % 2 === 0 ? 1 : -1
  return { x: dir * (-207 + (t % 24) * 22), z: -5, dir }
}

// One nearby street vehicle and the overhead express. Distance includes
// height. Passing a building removes the direct sound, leaving a dark wash.
export function passBy(mix: AudioNode, noise: AudioBufferSourceNode, rail: boolean) {
  const cabin = vehicle(mix, rail ? 'top' : 'drive')
  const tyres = fabric(mix)
  noise.connect(tyres.filter)
  let car: Passing | undefined
  function update(g: Tide, cars: Passing[], t: number) {
    const { p } = g
    let x = 0,
      z = 0,
      vx = 0,
      vz = 0,
      range = 0,
      amount = 0,
      spin = 0,
      joints = 0
    if (rail) {
      const train = expressPosition(p.clock)
      x = train.x - p.x
      z = train.z - p.z
      vx = train.dir * 22
      range = Math.hypot(z, Math.max(0, Math.abs(x) - 22), 8.43 - g.leap.y)
      amount = Math.max(0, 1 - range / 42) ** 2
      spin = 0.68
      // The four 12 m bodies have two bogies each, 7.2 m apart.
      const offset = Math.abs((Math.abs(x) % 12) - 6)
      if (Math.abs(x) < 24) joints = clamp(1 - Math.abs(offset - 3.6) / 1.62, 0, 1)
    } else {
      let best = 0
      let close: Passing | undefined
      for (const q of cars) {
        if (q.hidden || q.speed < 0.22) continue
        const d = Math.hypot(q.x - p.x, q.z - p.z, g.leap.y, 1.5)
        if (d > 15.5) continue
        const volume = (1 - d / 15.5) ** 2 * clamp(q.speed / 9, 0.06, 1)
        const rank = volume * (q === car ? 1.47 : 1)
        if (rank > best) {
          close = q
          best = rank
          range = d
          amount = volume
        }
      }
      car = close
      if (car) {
        x = car.x - p.x
        z = car.z - p.z
        vx = car.dx * car.speed
        vz = car.dz * car.speed
        spin = (car.kind === 3 ? 0.92 : 0.52 + car.kind * 0.033) + car.speed * 0.04
        if (!lineOfSight(p, car)) amount *= 0.18
      }
    }
    const distance = Math.max(2, Math.hypot(x, z))
    const speed = ((vx - g.vx) * x + (vz - g.vz) * z) / distance
    const bearing = (Math.cos(p.bearing) * x + Math.sin(p.bearing) * z) / distance
    const pan = bearing * 0.76
    const pitch = spin * clamp(1 - speed * 0.006, 0.75, 1.24)
    // Rubber and slipstream fall off faster than the motor. Stopped cars
    // are silent. No extra ringing note at the Doppler crossing.
    const level = p.below || p.room ? 0 : amount
    cabin.drive(t, Math.max(0.45, pitch), level * (rail ? 0.083 : 0.057), 240 + level * 285, pan, 0.077)
    const pressure = clamp(Math.abs(speed) / 18, 0, 1)
    tyres.move(
      t,
      level * (rail ? 0.126 + joints * 0.121 : 0.111 + 0.054 * pressure),
      (rail ? 310 + joints * 205 : 696) / (1 + range * 0.049),
      pan,
      0.083
    )
  }
  return { motor: cabin.motor, update }
}
