import { airTape, rush, touch, vehicle, fabric } from './motor-voice'
import { bus, tone } from './synth'
import { cabMarks } from './cab-lines'
import { afterChoice } from './cab-aftermath'
import type { Tide } from './tide'
import { clamp, dist } from './port'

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

export function crossingSound(output: AudioNode, t = output.context.currentTime, north = true, stop = -1) {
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
  for (let n = 0; n < (stop < 0 ? 5 : 3); n++) {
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
  mix.gain.setValueAtTime(0.89, t + (stop < 0 ? 3.28 : 2.02))
  mix.gain.linearRampToValueAtTime(0, t + (stop < 0 ? 3.74 : 2.44))
  for (const s of [car.motor, wet]) {
    s.start(t)
    s.stop(t + 3.76)
  }
  return mix
}

function spot(out: AudioNode, row: number, choice: number, t: number, level: number, pan: number) {
  if (row === 0) {
    touch(out, 'ceramic', t, 0.082 * level, 0.61, pan)
    if (choice === 2) rush(out, airTape(out.context), t + 0.04, 0.47, 0.12 * level, 1370, 370, pan, 0.35)
    else
      for (const dt of [0, 0.165]) tone(out, t + 0.04 + dt, dt ? 330 : 440, 0.39, 0.029 * level, { attack: 0.009, pan })
  } else if (row === 1) {
    for (let n = 0; n < 6; n++) touch(out, 'plate', t + n / 12, 0.045 * level * (1 - n * 0.09), 1.86 - 0.035 * n, pan)
    if (choice === 2) rush(out, airTape(out.context), t + 0.03, 0.71, 0.115 * level, 780, 2035, pan, 0.32)
  } else {
    const lights = choice === 1
    for (let n = 0; n < (choice ? 6 : 3); n++) {
      touch(out, lights ? 'ceramic' : 'drop', t + 0.122 * n, 0.064 * level, [0.5, 0.75, 1, 1.19, 1.5, 2][n], pan)
    }
  }
}

export function meetingSound(output: AudioNode | undefined, row: number, choice: number) {
  endCabSound()
  if (!output) return
  try {
    playing = bus(output, 1)
    spot(playing, row, choice, output.context.currentTime, 0.94, 0.2)
  } catch {
    endCabSound()
  }
}

// A single sound on approach, with hysteresis. A visitor can listen to
// another conversation on the same corner without an endless alarm.
const heard = new WeakMap<Tide, number>()
export function cornerSound(g: Tide, out: AudioNode, t: number) {
  const p = g.p
  if (!p.taxi || p.ride || p.radio.on || g.battle.active || p.escort >= 0 || p.job >= 0 || p.out >= 0) return
  const prior = heard.get(g)
  if (prior !== undefined && dist(p, cabMarks[prior]) > 12) heard.delete(g)
  if (heard.has(g)) return
  const i = cabMarks.findIndex((p0, j) => afterChoice(p, j) && dist(p0, p) < 7)
  if (i < 0) return
  const point = cabMarks[i]
  const pan = ((point.x - p.x) * Math.cos(p.bearing) + (point.z - p.z) * Math.sin(p.bearing)) / 6
  heard.set(g, i)
  spot(out, i, afterChoice(p, i), t, 0.62, clamp(pan, -0.8, 0.8))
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
export function cabSound(output: AudioNode | undefined, ride: boolean, north: boolean, stop = -1) {
  endCabSound()
  if (!output) return
  try {
    if (!ride) playing = handset(output)
    else {
      const t = output.context.currentTime
      playing = bus(output, 1)
      crossingSound(playing, t, north, stop)
      if (stop >= 0) spot(playing, stop, 0, t + 2.38, 0.83, 0.18)
    }
  } catch {
    // Audio is optional, even when the device is lost during pickup.
  }
}
