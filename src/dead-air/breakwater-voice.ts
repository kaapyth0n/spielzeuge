import type { Driver, Race } from './races'
import { fabric, rush } from './motor-voice'
import { tone } from './synth'
import { swells } from './race-breakwater'

// The port can be followed by ear. A low whistle under the liner, water
// from the exposed side, a slow turbine beating below the spillway,
// an enclosed call through the glass and a second pitch on the return.
export function seawallSound(out: AudioNode, air: AudioBufferSourceNode, tape: AudioBuffer) {
  const wash = fabric(out, 'bandpass', 0.8)
  const rollers = fabric(out, 'lowpass', -2)
  const throat = fabric(out, 'bandpass', 6.8)
  air.connect(wash.filter)
  air.connect(rollers.filter)
  air.connect(throat.filter)
  let at = -1,
    previous = 0
  function ferry(t: number, hz: number, pan: number, volume: number, duration: number) {
    // Slightly detuned pressure reeds sharing an envelope.
    for (const [partial, gain, delay] of [
      [1, 1, 0],
      [1.505, 0.59, 0.056],
      [2.014, 0.29, 0.034],
      [3.73, 0.075, 0.016],
    ]) {
      tone(out, t + delay, hz * partial * 0.94, duration, volume * gain, {
        wave: 'triangle',
        to: hz * partial,
        glide: 0.18,
        attack: 0.13,
        hold: duration * 0.42,
        cut: hz * partial * 2.39,
        endCut: hz * partial * 1.04,
        pan,
      })
    }
    rush(out, tape, t, 0.049, 0.46, 420, 119, pan, 0.41)
  }
  return (t: number, race: Race, p: Driver, reset: boolean) => {
    const s = p.s
    const bank = swells.find((a) => s >= a.start - 195 && s < a.end + 76)
    const side = bank?.side ?? 0
    const strength = bank ? Math.min(1, (s - bank.start + 195) / 202, (bank.end + 76 - s) / 86) : 0
    const depth = p.water ?? 0
    const blades = Math.max(0, 1 - Math.abs(2040 - s) / 282)
    const tube = Math.max(0, Math.min(1, (s - 2375) / 40, (2702 - s) / 40))
    const vel = Math.min(1.25, p.v * 0.86)
    const rumble = 0.7 + 0.3 * Math.sin(race.t * 0.68)
    wash.move(
      t,
      (0.041 * strength + 0.103 * depth) * vel,
      600 + 667 * depth + 98 * rumble,
      side * (0.66 - 0.46 * depth),
      0.042
    )
    rollers.move(t, (0.19 * strength + 0.14 * depth) * vel, 165 + 65 * rumble, side * 0.4, 0.057)
    throat.move(
      t,
      0.144 * blades * rumble + 0.135 * tube,
      blades > 0 ? 109 + blades * 18 : 247 + Math.sin(race.t * 0.042) * 33,
      blades > 0 ? 0.46 : -0.24
    )
    if (!reset) {
      if (at < 360 && s >= 360) ferry(t, 109, -0.52, 0.027, 1.93)
      if (at < 2452 && s >= 2452) {
        tone(out, t, 391, 0.98, 0.014, { cut: 680, to: 233, pan: -0.36, attack: 0.21, glide: 0.87, vibrato: true })
        tone(out, t + 0.077, 197, 1.14, 0.017, { to: 116, pan: -0.14, attack: 0.25, vibrato: true })
      }
      const spark = race.finish - 218
      if (at < spark && s >= spark && (p.surfs || (race.relay && race.cars.some((a) => a.human && a.surfs)))) {
        ferry(t, 164.81, 0.47, 0.029, 1.28)
        ferry(t + 0.51, 110, 0.25, 0.022, 1.49)
      }
      if (previous <= 0.11 && depth > 0.11) {
        rush(out, tape, t, 0.127, 0.35, 1068, 471, side * 0.31, 0.11)
        rush(out, tape, t + 0.07, 0.096, 0.49, 523, 160, -side * 0.27, 0.17)
      }
    }
    previous = depth
    at = s
  }
}
