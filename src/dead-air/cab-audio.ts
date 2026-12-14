import { airTape, rush, touch, vehicle, fabric } from './motor-voice'
import { bus, tone } from './synth'

// A handset latch, then a short pair of exchange tones. No delayed
// JavaScript callbacks to re-open sound after a language change or mute.
export function handset(output: AudioNode) {
  const mix = bus(output, 1)
  const t = output.context.currentTime
  touch(mix, 'ceramic', t, 0.079, 0.81, -0.36)
  touch(mix, 'plate', t + 0.046, 0.058, 1.36, -0.28)
  for (const f of [440, 480]) tone(mix, t + 0.075, f, 0.162, 0.026, { hold: 0.06, attack: 0.009, pan: -0.21 })
  return mix
}

export function crossingSound(output: AudioNode, t = output.context.currentTime, north = true) {
  const c = output.context,
    mix = bus(output, 0)
  const car = vehicle(mix, 'drive')
  const road = fabric(mix, 'bandpass', 0.43)
  const wet = c.createBufferSource()
  wet.buffer = airTape(c)
  wet.loop = true
  wet.connect(road.filter)
  const facing = north ? 1 : -1
  // Sixteen metres per pool of overhead light. Start the bridge
  // joints when the rear axle reaches each seam. All times are local.
  for (let n = 0; n < 5; n++) {
    const u = t + (n * 16) / 19.5
    rush(mix, wet.buffer, u, 0.118, 0.414, 1390, 357, -0.46 * facing, 0.41)
    touch(mix, 'beam', u + 0.075, 0.036, 0.86, 0.37 * facing)
    touch(mix, 'beam', u + 0.213, 0.04, 0.74, -0.34 * facing)
  }
  car.drive(t, 0.92, 0.19, 779, 0.16 * facing)
  car.drive(t + 0.42, 1.31, 0.153, 1206, 0.22 * facing, 0.54)
  car.drive(t + 1.6, 0.98, 0.158, 620, -0.09, 0.088)
  car.drive(t + 1.8, 1.23, 0.143, 705, -0.22 * facing, 0.56)
  car.drive(t + 3.2, 0.82, 0.127, 473, -0.43 * facing, 0.28)
  road.move(t, 0.071, 1520, -0.32)
  road.move(t + 1.34, 0.137, 3052, 0.18, 0.57)
  road.move(t + 2.25, 0.092, 1780, 0.45, 0.68)
  mix.gain.setValueAtTime(0, t)
  mix.gain.linearRampToValueAtTime(0.89, t + 0.144)
  mix.gain.setValueAtTime(0.89, t + 3.28)
  mix.gain.linearRampToValueAtTime(0, t + 3.74)
  for (const s of [car.motor, wet]) {
    s.start(t)
    s.stop(t + 3.76)
  }
  return mix
}

let playing: GainNode | undefined
export function endCabSound() {
  const src = playing
  playing = undefined
  if (!src) return
  try {
    const t = src.context.currentTime
    src.gain.cancelScheduledValues(t)
    src.gain.setTargetAtTime(0, t, 0.006)
  } catch {
    src.disconnect()
  }
}
export function cabSound(output: AudioNode | undefined, ride: boolean, north: boolean) {
  endCabSound()
  if (!output) return
  try {
    playing = ride ? crossingSound(output, output.context.currentTime, north) : handset(output)
  } catch {
    // Audio is optional, even when the device is lost during pickup.
  }
}
