import { rng } from './engine'
import { bus } from './synth'

// Every vehicle in earshot shares these short, seeded recordings. Render
// at a fixed rate once per context. Pitch comes from the speed of the tape.
const cache = new WeakMap<BaseAudioContext, Map<string, AudioBuffer>>()
const rate = 16000
function tape(ctx: BaseAudioContext, id: string, render: () => AudioBuffer) {
  let bank = cache.get(ctx)
  if (!bank) cache.set(ctx, (bank = new Map()))
  const cached = bank.get(id)
  if (cached) return cached
  const buffer = render()
  bank.set(id, buffer)
  return buffer
}

export function airTape(ctx: BaseAudioContext) {
  return tape(ctx, 'air', () => {
    const buffer = ctx.createBuffer(2, 95_849, rate)
    const random = rng(70289)
    for (let side = 0; side < 2; side++) {
      const data = buffer.getChannelData(side)
      let low = 0
      for (let i = 0; i < data.length; i++) {
        const noise = random() * 2 - 1
        low += (noise - low) * 0.084
        data[i] = low * 1.35 + noise * 0.19
      }
    }
    return buffer
  })
}

// Uneven firing intervals, resonances of the exhaust, and blow-by between
// strokes. A twin fires in pairs, a jet impeller churns almost continuously.
// No sustained pitch oscillator, even at constant speed or at a red light.
const crank = {
  drive: { pulses: 83, pitch: 98, gap: [0.83, 1.08, 0.97, 1.12], hiss: 0.23 },
  side: { pulses: 94, pitch: 129, gap: [0.66, 1.34], hiss: 0.18 },
  top: { pulses: 74, pitch: 89, gap: [0.94, 1.06, 1], hiss: 0.52 },
}
export type Motor = keyof typeof crank
const bikeVoices = [
  crank.side,
  { pulses: 74, pitch: 104, gap: [0.61, 1.39], hiss: 0.16 },
  { pulses: 108, pitch: 142, gap: [0.89, 1.01, 1.1], hiss: 0.24 },
]
const roadVoices = [
  crank.drive,
  { pulses: 72, pitch: 79, gap: [0.791, 1.187, 0.875, 1.147], hiss: 0.21 },
  { pulses: 102, pitch: 122, gap: [0.93, 1.07, 1.01, 0.99, 0.96, 1.04], hiss: 0.32 },
]
function exhaust(ctx: BaseAudioContext, kind: Motor, car: number) {
  return tape(ctx, kind + ':' + car, () => {
    const profile = kind === 'drive' ? roadVoices : kind === 'side' ? bikeVoices : undefined
    const { gap, pulses, pitch, hiss } = profile?.[car] ?? crank[kind]
    const random = rng(7483 * pulses)
    const samples = ctx.createBuffer(1, rate * 3, rate)
    const data = samples.getChannelData(0)
    const kernels = Array.from({ length: 5 }, (_, i) => {
      const wave = new Float32Array(960)
      let air = 0
      for (let j = 0; j < wave.length; j++) {
        const t = j / rate
        air += (random() * 2 - 1 - air) * 0.32
        const a = 2 * Math.PI * pitch * (1 + (i - 2) * 0.057) * (t + 0.0016 * (1 - Math.exp(-245 * t)))
        const chamber = Math.sin(a) * Math.exp(-80 * t)
        const tube = 0.54 * Math.sin(2.23 * a) * Math.exp(-148 * t)
        const edge = 0.3 * Math.sin(4.31 * a) * Math.exp(-269 * t)
        wave[j] = Math.min(1, j / 12) * (chamber + tube + edge + hiss * air * Math.exp(-52 * t))
      }
      return wave
    })
    let start = 0
    const count = Math.round((pulses * 3) / gap.length) * gap.length
    for (let i = 0; i < count; i++) {
      const wave = kernels[Math.floor(random() * kernels.length)]
      const weight = (0.63 + 0.31 * random()) * (i % 2 ? 0.74 : 1)
      const phase = Math.round(start + (random() - 0.5) * 21 + 19 * Math.sin(i * 0.23))
      for (let j = 0; j < wave.length; j++) data[(phase + j + data.length) % data.length] += wave[j] * weight
      start += (gap[i % gap.length] * data.length) / count
    }
    let pressure = 0,
      exhaust = 0
    for (let i = data.length - 341; i < data.length; i++) pressure += (data[i] - pressure) * 0.021
    for (let i = 0; i < data.length; i++) {
      exhaust += (random() * 2 - 1 - exhaust) * 0.27
      pressure += (data[i] - pressure) * 0.021
      data[i] = 0.74 * Math.tanh((data[i] - pressure) * (1.47 - hiss) + hiss * exhaust)
    }
    return samples
  })
}

export const set = (p: AudioParam, value: number, t: number, smooth = 0.057) => p.setTargetAtTime(value, t, smooth)

export function fabric(out: AudioNode, shape: BiquadFilterType = 'bandpass', q = 0.73) {
  const ctx = out.context
  const pan = ctx.createStereoPanner?.()
  if (pan) pan.connect(out)
  const level = bus(pan ?? out, 0)
  const filter = ctx.createBiquadFilter()
  filter.type = shape
  filter.Q.value = q
  filter.connect(level)
  function move(t: number, volume: number, hz: number, side = 0, ramp = 0.065) {
    set(level.gain, volume, t, ramp)
    set(filter.frequency, hz, t, ramp)
    if (pan) set(pan.pan, side, t, ramp)
  }
  return { filter, move }
}

export function vehicle(out: AudioNode, kind: Motor, car = 0) {
  const ctx = out.context
  const cone = fabric(out, 'lowpass', -3)
  const motor = ctx.createBufferSource()
  motor.buffer = exhaust(ctx, kind, car)
  motor.loop = true
  motor.connect(cone.filter)
  function drive(t: number, rate: number, load: number, hz: number, pan = 0, ramp = 0.057) {
    set(motor.playbackRate, rate, t, ramp)
    cone.move(t, load, hz, pan, ramp)
  }
  return { motor, drive }
}

export function rush(
  out: AudioNode,
  noise: AudioBuffer,
  t: number,
  level: number,
  length: number,
  from: number,
  to: number,
  pan = 0,
  attack = 0.13
) {
  const source = out.context.createBufferSource()
  source.buffer = noise
  const filter = out.context.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = 0.91
  filter.frequency.setValueAtTime(from, t)
  filter.frequency.exponentialRampToValueAtTime(to, t + length)
  const envelope = bus(out, 0, pan)
  envelope.gain.setValueAtTime(0, t)
  envelope.gain.linearRampToValueAtTime(level, t + length * attack)
  envelope.gain.setTargetAtTime(0, t + length * attack, length * (1 - attack) * 0.2)
  source.connect(filter).connect(envelope)
  source.start(t, (t * 0.813) % Math.max(0.1, noise.duration - length), length)
}

// A tiny, damped impulse response: heel on concrete, loose steel, porcelain,
// a drop into water. Transposition and position vary without new oscillators.
const surfaces = {
  shoe: [97, 191, 379, 0.134],
  plate: [213, 402, 733, 0.31],
  ceramic: [572, 908, 1135, 0.33],
  drop: [372, 635, 928, 0.14],
  beam: [107, 161, 319, 0.61],
}
export function touch(out: AudioNode, kind: keyof typeof surfaces, t: number, level: number, pitch = 1, pan = 0) {
  const ctx = out.context
  const buffer = tape(ctx, kind, () => {
    const [body, edge, ring, len] = surfaces[kind]
    const b = ctx.createBuffer(1, Math.round(len * rate), rate)
    const d = b.getChannelData(0)
    const random = rng(3077)
    let grain = 0
    for (let i = 0; i < d.length; i++) {
      const s = i / rate
      const u = i / d.length
      const rough = kind === 'shoe' ? 0.42 : kind === 'drop' ? -0.28 : 0
      const a = 2 * Math.PI * (s + (rough * (1 - Math.exp(-91 * s))) / 91)
      const onset = Math.min(1, i / 34)
      d[i] =
        onset *
        (0.61 * Math.sin(a * body) * Math.exp(-5.3 * u) +
          0.27 * Math.sin(a * edge) * Math.exp(-8 * u) +
          0.12 * Math.sin(a * ring) * Math.exp(-16 * u))
      if (kind === 'shoe') {
        // A short broadband scuff precedes the toe. Damping keeps the
        // repeated impact from reading as a series of pitched drum notes.
        grain += (random() * 2 - 1 - grain) * 0.27
        d[i] = d[i] * 0.66 + grain * onset * (0.81 * Math.exp(-10 * u) + 0.62 * Math.exp(-11 * Math.abs(u - 0.19)))
      }
    }
    return b
  })
  const src = ctx.createBufferSource()
  src.buffer = buffer
  src.playbackRate.value = pitch
  src.connect(bus(out, level, pan))
  src.start(t)
}
