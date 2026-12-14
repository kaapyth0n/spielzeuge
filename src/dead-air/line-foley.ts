import type { Tide } from './tide'
import { bus } from './synth'
import { signalStep } from './port-probe-pulse'
import { fieldObjects } from './port-probe-state'

// Contact impulse, sympathetic modes and a felt or metal striker. Render a
// mono sample once, then let the street and the receiver place it in space.
// Frequencies in Hz, initial level and time to lose 60 dB in seconds.
const bodies = {
  ceramic: [
    [940, 1, 0.65],
    [937, 0.53, 0.48],
    [1710, 0.31, 0.16],
    [2536, 0.2, 0.26],
    [3150, 0.21, 0.103],
    [4887, 0.112, 0.129],
    [301, 0.16, 0.026],
  ],
  chip: [
    [838, 1, 0.37],
    [846, 0.73, 0.32],
    [1651, 0.21, 0.14],
    [2280, 0.29, 0.17],
    [3387, 0.12, 0.08],
    [4539, 0.09, 0.08],
    [322, 0.4, 0.035],
  ],
  oak: [
    [124, 0.59, 0.19],
    [288, 1, 0.119],
    [356, 0.68, 0.092],
    [477, 0.7, 0.07],
    [921, 0.53, 0.032],
    [1510, 0.17, 0.04],
    [2344, 0.2, 0.033],
  ],
  hull: [
    [85, 1, 0.55],
    [132, 0.6, 0.44],
    [281, 0.49, 0.21],
    [370, 0.32, 0.23],
    [412, 0.56, 0.27],
    [461, 0.3, 0.11],
    [892, 0.2, 0.133],
    [1120, 0.2, 0.11],
    [1780, 0.13, 0.051],
  ],
  handset: [
    [186, 1, 0.083],
    [253, 0.6, 0.15],
    [430, 0.53, 0.035],
    [536, 0.9, 0.085],
    [1074, 0.2, 0.06],
    [1851, 0.13, 0.066],
    [2396, 0.15, 0.07],
  ],
  clapper: [
    [558, 0.58, 0.21],
    [1090, 0.6, 0.35],
    [1100, 0.29, 0.49],
    [1475, 0.6, 0.221],
    [1844, 0.14, 0.33],
    [2738, 0.21, 0.17],
    [3670, 0.3, 0.13],
  ],
  switch: [
    [125, 0.94, 0.18],
    [226, 0.72, 0.086],
    [596, 0.36, 0.19],
    [839, 0.35, 0.148],
    [1110, 0.24, 0.14],
    [2258, 0.18, 0.057],
    [4100, 0.11, 0.039],
  ],
  cone: [
    [341, 0.5, 0.097],
    [532, 0.94, 0.22],
    [1016, 0.57, 0.099],
    [1337, 0.35, 0.067],
    [1628, 0.124, 0.088],
    [2605, 0.3, 0.04],
  ],
  wire: [
    [118, 0.67, 0.91],
    [226, 0.31, 0.68],
    [371, 0.63, 0.54],
    [493, 0.26, 0.4],
    [740, 0.163, 0.34],
    [990, 0.131, 0.21],
    [1002, 0.12, 0.34],
    [1637, 0.08, 0.19],
  ],
}
type Body = keyof typeof bodies
const memory = new WeakMap<BaseAudioContext, Map<Body, AudioBuffer>>()
function render(ctx: BaseAudioContext, kind: Body) {
  let bank = memory.get(ctx)
  if (!bank) {
    bank = new Map()
    memory.set(ctx, bank)
  }
  const sample = bank.get(kind)
  if (sample) return sample
  const modes = bodies[kind]
  const rate = 24000
  const result = ctx.createBuffer(1, Math.ceil(rate * Math.max(...modes.map((m) => m[2]))), rate)
  const wave = result.getChannelData(0)
  for (const [hz, level, life] of modes) {
    const decay = Math.exp(-6.908 / (life * rate))
    const a = 2 * decay * Math.cos((2 * Math.PI * hz) / rate)
    const b = decay * decay
    let x = 0,
      y = -Math.sin((2 * Math.PI * hz) / rate) * level
    const n = Math.min(wave.length, Math.floor(life * rate))
    for (let i = 0; i < n; i++) {
      const v = a * x - b * y
      wave[i] += v
      y = x
      x = v
    }
  }
  let seed = kind.length * 49273 + modes.length * 1703,
    peak = 0.05,
    low = 0
  const attack = kind === 'wire' ? 0.024 : kind === 'hull' ? 0.003 : 0.00052
  const grain = kind === 'switch' ? 0.57 : kind === 'oak' ? 0.39 : kind === 'wire' ? 0.012 : 0.19
  for (let i = 0; i < wave.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0
    const z = seed / 2147483648
    low += 0.35 * (z - low)
    const t = i / rate
    const v =
      (wave[i] + grain * (z - 0.68 * low) * Math.exp(-t * 225)) * Math.min(1, t / attack, (wave.length - i) / 60)
    wave[i] = v
    peak = Math.max(peak, Math.abs(v))
  }
  for (let i = 0; i < wave.length; i++) wave[i] /= peak
  bank.set(kind, result)
  return result
}

export function impulse(out: AudioNode, kind: Body, at: number, pan: number, gain: number, rate = 1) {
  const ctx = out.context
  if (gain <= 0.00001 || !ctx.createBufferSource) return
  const s = ctx.createBufferSource()
  s.buffer = render(ctx, kind)
  s.playbackRate.value = rate
  s.connect(bus(out, gain, Math.min(1, Math.max(-1, pan))))
  s.start(at)
}

function strike(out: AudioNode, id: number, t: number, pan: number, gain: number, k: number) {
  const hit = (name: Body, dt: number, amt: number, rate = 1, shift = 0) =>
    impulse(out, name, t + dt, pan + shift, gain * amt, rate)
  if (id === 0) {
    // Three impulses of a Bakelite telephone ringer.
    hit('handset', 0, 0.23)
    hit('clapper', 0.007, 0.39, 1)
    hit('clapper', 0.043, 0.31, 0.77)
    hit('clapper', 0.091, 0.23, 1.01)
    hit('clapper', 0.146, 0.17, 0.77)
  } else if (id === 1) {
    if (k === 0) {
      hit('wire', 0, 0.74)
      hit('wire', 0.06, 0.28, 1.49)
    } else {
      hit('switch', 0, 0.8, k === 1 ? 0.93 : 1.04)
      hit('switch', 0.027, 0.3, 0.67)
    }
  } else if (id === 2) {
    hit('hull', 0, 0.95, k ? 0.82 : 1, k ? 0.13 : -0.13)
    hit('chip', 0.107, 0.145, k ? 0.85 : 0.7, k ? 0.15 : -0.15)
    hit('hull', 0.188, 0.31, k ? 0.79 : 0.97, k ? -0.2 : 0.2)
  } else {
    hit('cone', 0, k ? 0.24 : 0.46, k ? 0.96 : 1)
    hit('clapper', 0.024, k ? 0.084 : 0.139, 0.51)
  }
}

export function streetLines(out: AudioNode) {
  const last = [0, 0, 0, 0],
    beat = [0, 0, 0, 0],
    until = [0, 0, 0, 0]
  let prior = -1
  return (g: Tide, t: number, quiet: boolean) => {
    const p = g.p
    if (!p.radio || !Number.isFinite(p.clock)) return
    const active =
      !quiet &&
      !p.ride &&
      !p.radio.on &&
      !p.room &&
      !p.below &&
      !g.loft?.active &&
      !g.battle?.active &&
      !g.battle?.outcome &&
      !g.scan &&
      !g.patrol?.threat &&
      p.escort < 0 &&
      p.job < 0
    const gap = p.clock - prior
    prior = p.clock
    for (let i = 0; i < 4; i++) {
      const o = fieldObjects[i]
      const strength = signalStep(i, p.radio, p.clock)
      const rises = last[i] < 0.3 && strength >= 0.3
      last[i] = strength
      if (!rises || !active || gap < 0 || gap > 0.24) continue
      const x = o.x - p.x,
        z = o.z - p.z,
        d = Math.hypot(x, z)
      if (d > 29) continue
      const cycle = [4.8, 5.85, 5.15, 4.32][i]
      const u = (p.clock + [0.6, 2.3, 1.65, 0.96][i]) % cycle
      const k = i === 0 ? Math.round(u / 0.39) : i === 1 ? (u < 1 ? 0 : u < 1.6 ? 1 : 2) : +(u > (i === 2 ? 0.95 : 0.3))
      // Give a complete phrase, then leave some space. No ticking beside
      // the player who just wants to stand still and watch the harbour.
      if (!k) {
        beat[i] = 0
        if (p.clock < until[i]) continue
        until[i] = p.clock + cycle * (g.speed > 0.5 ? 1.82 : 4.65)
        beat[i] = p.clock + 2.17
      }
      if (p.clock > beat[i]) continue
      const pan = ((x * Math.cos(p.bearing) + z * Math.sin(p.bearing)) / Math.max(3, d)) * 0.78
      strike(out, i, t, pan, 0.185 * Math.max(0, 1 - d / 29) ** 1.17, k)
    }
  }
}
