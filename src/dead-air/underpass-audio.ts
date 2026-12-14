import { bus, tone } from './synth'
import { clamp, dist } from './port'
import { beat, grates, undertow } from './undertow'
import type { Tide } from './tide'

// The arriving train is a stereo field recording from the offline modal model.
// Start it at the *current* position on the tape after an interruption.
let passing: AudioBuffer | undefined,
  request = false
export async function primePassage(source?: AudioNode) {
  if (request || passing || !source || typeof fetch !== 'function' || !source.context.decodeAudioData) return
  request = true
  await fetch('/dead-air/foley/underpass.mp3')
    .then(async (response) => {
      if (response.ok) passing = await source.context.decodeAudioData(await response.arrayBuffer())
    })
    .catch(() => {})
    .finally(() => {
      request = false
    })
}

function contact(node: AudioNode, pan: number, low: boolean, second = false, gain = 1) {
  const now = node.context.currentTime + 0.006
  const f = (low ? 187 : 733) * (second ? 1.018 : 1)
  const out = bus(node, gain, pan)
  for (const [i, k] of [1, 1.52, 2.38, 4.418].entries()) {
    tone(out, now, f * k, (low ? 0.43 : 0.29) / (1 + i * 0.36), (low ? 0.11 : 0.093) / (1 + i * 0.89), {
      attack: 0.0018,
    })
  }
  tone(out, now, f * 1.72, 0.088, 0.16, {
    wave: 'triangle',
    to: f * 0.62,
    glide: 0.005,
    attack: 0.001,
    cut: 1870,
    endCut: 130,
  })
  if (low) tone(out, now + 0.017, 156, 0.42, 0.114, { to: 56, glide: 0.056 })
}

export function passageAudio(mix: GainNode) {
  if (!passing && typeof AudioContext !== 'undefined' && mix.context instanceof AudioContext) void primePassage(mix)
  let lastAge = -10,
    lastPress = -10,
    lastRing = -10,
    pipe = -1
  let train: AudioBufferSourceNode | undefined
  let fallback = false
  // A player can walk away in the middle of the train's passage.
  const under = bus(mix, 0)
  const ctx = mix.context
  function update(g: Tide) {
    const { age, press, index, ring, at, found } = undertow(g)
    const { p } = g
    const near = dist(p, grates[0])
    const opening = age >= -0.52 && age < 5.4 && near < 43 && !g.loft?.active && !g.battle?.active
    const fade = opening ? clamp(1 - near / 43, 0, 1) : 0
    under.gain.setTargetAtTime(fade, ctx.currentTime, 0.065)
    if (opening) {
      if (age >= 0 && lastAge < 0 && age < 0.13) contact(under, -0.12, false)
      if (age >= 0.25 && lastAge < 0.25 && age < 0.43) contact(under, 0.12, false, true)
      if (age >= 1.15 && !train && !fallback) {
        if (passing && age - 1.15 < passing.duration) {
          train = ctx.createBufferSource()
          train.buffer = passing
          train.connect(bus(under, 0.29))
          train.start(ctx.currentTime, Math.max(0, age - 1.15))
        } else fallback = true
      }
      if (fallback)
        for (const [i, k] of [1.15, 1.68, 2.45, 3.45].entries()) {
          if (lastAge < k && age >= k && age < k + 0.17) contact(under, 0.08 - i * 0.2, true, i % 2 === 1, 1 - i * 0.17)
        }
    }
    if (index >= 0) {
      if (pipe !== index) lastPress = -10
      if (press >= 0.115 && lastPress < 0.115 && press < 0.29) contact(mix, -0.08, true, false, 0.87)
      if (press >= 0.365 && lastPress < 0.365 && press < 0.55) contact(mix, 0.09, true, true, 0.8)
      const b = beat(g)
      const start = b.target - b.margin
      if (lastPress < start && press >= start && b.ready) {
        const f = [246.94, 329.63, 369.99][index]
        tone(mix, ctx.currentTime, f, 0.47, 0.074, { attack: 0.023, to: f * 1.5, glide: 0.084, pan: 0.16 })
      }
    }
    if (at >= 0 && ring >= 0 && ring < 0.15 && (lastRing < 0 || lastRing > ring)) {
      contact(mix, 0.02, true, false, 1.1)
      for (const [j, f] of (found === 7
        ? [220, 329.63, 493.88, 554.37]
        : [
            [329.63, 246.94],
            [493.88, 329.63],
            [554.37, 369.99],
          ][at]
      ).entries()) {
        const time = ctx.currentTime + 0.093 + j * 0.097
        tone(mix, time, f, 0.86, 0.066, { attack: 0.022, hold: 0.084, pan: j * 0.21 - 0.32 })
        tone(mix, time + 0.014, f * 2.005, 0.46, 0.022, { attack: 0.006 })
      }
    }
    pipe = index
    lastPress = press
    lastAge = age
    lastRing = ring
    return (opening && age < 4.2 && near < 12) || index >= 0 || (ring >= 0 && ring < 0.96)
  }
  return update
}
