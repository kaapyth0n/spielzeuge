import type { Driver } from './races'
import { friction } from './race-friction'
import { fabric, rush, touch } from './motor-voice'

// Rubber first deforms against the road, then scrubs and finally breaks
// free. Shape the existing broadband air recording, keeping the sound of
// the limit legible under music without adding a continuously pitched tone.
export function rolling(out: AudioNode, air: AudioBufferSourceNode, tape: AudioBuffer) {
  const tread = fabric(out, 'bandpass', 1.68)
  const howl = fabric(out, 'bandpass', 5.81)
  const spray = fabric(out, 'bandpass', 0.731)
  for (const band of [tread, howl, spray]) air.connect(band.filter)
  let previous = -Infinity,
    previousRail = 0,
    lastWash = 0
  function move(p: Driver, tick: number, t: number, grid: boolean, first: boolean) {
    const patch = friction(p, tick)
    const { speed, rolling: road, rail, force, scrub, slide, spray: water } = patch
    // A right turn loads the left shoulder. A rail impact or collision
    // comes from the actual side of contact, even at the middle of the road.
    const side = Math.tanh((p.roll ?? 0) * 81)
    const pan = -0.397 * side
    const load = Math.abs(side)
    const treadRate = 188 + 174 * speed + 97 * scrub
    const rough = 0.916 + 0.053 * Math.sin(p.s * 0.36) + 0.031 * Math.sin(p.s * 0.17)
    const rub = road * (0.021 + 0.019 * speed) + 0.072 * scrub + 0.052 * Math.abs(rail)
    const sing = (0.111 * scrub * scrub + 0.136 * slide) * (1 - 0.673 * water)
    const wash = water * (0.039 + 0.043 * speed + 0.028 * scrub) + 0.042 * Math.abs(rail)
    const pitch = 437 + 227 * speed + 106 * slide - 79 * load - 83 * water
    tread.move(t, grid ? 0 : rub * rough, treadRate, rail ? 0.57 * rail : pan, 0.042)
    howl.move(t, grid ? 0 : sing * rough, pitch, pan, 0.063)
    spray.move(t, grid ? 0 : wash, rail ? 637 : 834 + 288 * speed, rail ? 0.71 * rail : -pan * 0.66, 0.049)
    if (!first && !grid) {
      // A local, damped panel movement under the game's louder collision
      // sound. Use the transponder tick as a unique edge across render rates.
      const hit = p.touch
      if (hit && hit.tick > previous && hit.tick <= tick && force > 0.009) {
        const level = Math.sqrt(force)
        const x = hit.x * 0.63
        const end = hit.z > 0 ? 0.56 : 0.71
        touch(out, 'plate', t, 0.076 * level, end - 0.14 * level, x)
        rush(out, tape, t, 0.126 * level, 0.18, 337 + 197 * level, 109, x, 0.061)
        if (hit.x) rush(out, tape, t + 0.023, 0.095 * level, 0.29, 809, 211, x, 0.26)
      }
      if (rail && rail * previousRail <= 0) {
        rush(out, tape, t, 0.073 * Math.abs(rail), 0.187, 411, 129, 0.64 * rail, 0.09)
      }
      if (p.cooling && water - lastWash > 0.46) rush(out, tape, t, 0.114, 0.48, 1086, 513, -pan, 0.21)
    }
    previousRail = rail
    lastWash = water
    previous = tick
  }
  return { move }
}
