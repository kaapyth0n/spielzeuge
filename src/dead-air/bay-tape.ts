import { rng } from './engine'
import { impulse } from './line-foley'
import { bus } from './synth'

// The first two taps are printed on the same strip. The last one comes
// through the room, 703 ms after the spoon on pass one and 1163 ms on pass two.
export const tapePasses = [
  [0.3, 0.8, 1.503],
  [2.64, 3.14, 4.303],
] as const
export const tapeEnd = 5.12

const rate = 24000
const tau = Math.PI * 2
const bank = new WeakMap<BaseAudioContext, { pair: AudioBuffer; winding?: AudioBuffer }>()
const silence = () => {}

// Cut Lada's inharmonic enamel cup into a short mono recording. The same
// samples are used for the dry repeat, both passes and the reverse scrape.
function record(ctx: BaseAudioContext) {
  const pair = ctx.createBuffer(1, rate, rate)
  const track = pair.getChannelData(0)
  for (let beat = 0; beat < 2; beat++) {
    const first = (beat * rate) / 2
    const pitch = 733 * (1 + beat * 0.018)
    for (const [i, ratio] of [1, 1.52, 2.38, 4.418].entries()) {
      const length = (rate * 0.41) / (1 + i * 0.36)
      const decay = Math.exp(-9 / length)
      let amp = 0.141 / (1 + i * 0.89)
      const step = (tau * pitch * ratio) / rate
      for (let n = 0; n < length; n++) {
        track[first + n] += amp * Math.sin(step * n) * Math.min(1, n / (rate * 0.002))
        amp *= decay
      }
    }
    const rand = rng(393 + beat)
    let low = 0,
      wet = 0
    for (let i = 0; i < rate * 0.055; i++) {
      low += (rand() * 2 - 1 - low) * 0.39
      wet += (low - wet) * 0.09
      track[first + i] += (low - wet) * 0.315 * Math.exp((-i * 112) / rate)
    }
  }
  return pair
}

// A finite stereo transport. Damage repeats with the oxide, but the motor
// runs under the splice. The head briefly catches the tape winding backwards.
function wind(ctx: BaseAudioContext, pair: AudioBuffer) {
  const src = pair.getChannelData(0)
  const reel = ctx.createBuffer(2, rate * tapeEnd, rate)
  const left = reel.getChannelData(0),
    right = reel.getChannelData(1)
  const rand = rng(892)
  let rotor = 0,
    motor = 0,
    air = 0,
    grain = 0,
    skew = 0
  for (let i = 0; i < left.length; i++) {
    const t = i / rate
    const u = t < 2.15 ? t - tapePasses[0][0] : t - tapePasses[1][0]
    const back = Math.min(1, Math.max(0, (t - 1.954) / 0.44))
    const rewind = 4 * back * (1 - back)
    const raw = rand() * 2 - 1
    motor += (raw - motor) * 0.04
    air += (raw - air) * 0.66
    rotor += (tau / rate) * (116 + 1.5 * Math.sin(t * 17) + 168 * rewind)
    const hum = (Math.sin(rotor) + 0.4 * Math.sin(rotor * 2)) * (0.0023 + rewind * 0.0037)
    const dust = Math.min(1, 0.09 + Math.abs(u - 0.11) * 44, 0.16 + Math.abs(u - 0.594) * 24)
    const whirr = hum + motor * (0.012 + 0.037 * rewind)
    const hiss = (air - motor) * (0.005 + 0.02 * rewind) * dust
    const run = Math.min(1, t * 12, (tapeEnd - t) * 10)
    const head = u * rate + 2.7 * Math.sin(14 * u) + 0.42 * Math.sin(83 * u)
    const j = Math.floor(head)
    const v = j < 0 || j + 1 >= src.length ? 0 : src[j] + (src[j + 1] - src[j]) * (head - j)
    const reverse = src[Math.floor((1 - back * back * (3 - 2 * back)) * (src.length - 1))]
    grain += (dust * v + reverse * rewind * 0.12 - grain) * 0.69
    left[i] = run * (whirr * 0.88 + hiss + 0.55 * skew)
    right[i] = run * (whirr + hiss * 0.63 + (rand() - 0.5) * 0.007 * dust + 0.91 * grain)
    skew = grain
  }
  return reel
}

// When jogging a strip, audition only the two printed knocks in each ear.
// A perfect match collapses the two channels into a single centred sound.
function compare(ctx: BaseAudioContext, pair: AudioBuffer, shift: number) {
  const n = Math.round(shift * rate)
  if (!n) return pair
  const clip = ctx.createBuffer(2, pair.length + Math.abs(n), rate)
  for (const i of [0, 1]) clip.copyToChannel(pair.getChannelData(0), i, Math.max(0, i ? n : -n))
  return clip
}

function play(out: AudioNode | undefined, offset: number, dry: boolean, shift = 0) {
  if (!out || !(offset >= 0 && offset < (dry ? 1 : tapeEnd))) return silence
  let mix: GainNode | undefined
  try {
    const ctx = out.context
    let clip = bank.get(ctx)
    if (!clip) {
      clip = { pair: record(ctx) }
      bank.set(ctx, clip)
    }
    const source = ctx.createBufferSource()
    source.buffer = dry ? compare(ctx, clip.pair, shift) : (clip.winding ??= wind(ctx, clip.pair))
    mix = bus(out, 1)
    source.connect(mix)
    const now = ctx.currentTime
    const end = now + tapeEnd - offset
    if (offset > 0) {
      mix.gain.setValueAtTime(0, now)
      mix.gain.linearRampToValueAtTime(1, Math.min(now + 0.009, end))
    }
    source.start(now, offset)
    if (!dry) {
      mix.gain.setValueAtTime(1, Math.min(end, Math.max(now + 0.009, end - 0.048)))
      mix.gain.linearRampToValueAtTime(0, end)
      for (const at of [0.012, 1.935, 2.414, 4.967]) {
        if (at < offset) continue
        const t = now + at - offset
        impulse(mix, 'switch', t, 0.24, 0.095, at > 4 ? 0.84 : 1.14)
        impulse(mix, 'handset', t + 0.024, 0.19, 0.068, 0.78)
      }
      // Vera's answer bypasses the tape head and its dropouts. Preserve
      // the pitch, side and opposite-wall reflection from First Light.
      for (const [, , reply] of tapePasses) {
        if (reply < offset) continue
        const t = now + reply - offset
        impulse(mix, 'hull', t, -0.44, 0.31, 0.73)
        impulse(mix, 'oak', t + 0.006, -0.44, 0.156, 0.86)
        impulse(mix, 'hull', t + 0.115, 0.44, 0.062, 0.68)
      }
    }
    return () => {
      if (!mix) return
      try {
        const t = ctx.currentTime
        mix.gain.cancelScheduledValues(t)
        mix.gain.setTargetAtTime(0, t, 0.004)
        source.stop(t + 0.024)
      } catch {
        /* The owner may already have closed the mixer. */
      }
      mix = undefined
    }
  } catch {
    try {
      mix?.disconnect()
    } catch {
      /* The context can disappear during construction. */
    }
    return silence
  }
}

export const playBayTape = (out?: AudioNode, offset = 0) => play(out, offset, false)
export const playTapePair = (out?: AudioNode, shift = 0) => play(out, 0, true, shift)
