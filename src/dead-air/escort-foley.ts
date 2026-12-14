import { rng } from './engine'
import { bus } from './synth'
import { clamp, lineOfSight } from './port'
import type { Tide } from './tide'

// Reuse short mono takes across menus and pauses. The heel compresses
// first, the sole rolls onto grit, then fabric brushes against the knee.
const takes = new WeakMap<BaseAudioContext, AudioBuffer[]>()
function footfall(ctx: BaseAudioContext, n: number) {
  let bank = takes.get(ctx)
  if (!bank) takes.set(ctx, (bank = []))
  if (bank[n]) return bank[n]
  const random = rng(81197 * (n + 1))
  const sample = ctx.createBuffer(1, 3840, 16000)
  const data = sample.getChannelData(0)
  const toe = 0.026 + random() * 0.037
  const brush = toe + 0.04 * random()
  let heel = 0,
    low = 0,
    dc = 0,
    mid = 0,
    dust = 0,
    scrape = 0
  for (let i = 0; i < data.length; i++) {
    const t = i / sample.sampleRate
    const noise = 2 * random() - 1
    heel += (noise - heel) * 0.058
    low += (heel - low) * 0.08
    dc += (low - dc) * 0.018
    mid += (noise - mid) * 0.23
    dust += (noise - dust) * 0.56
    scrape = random() < 0.016 ? 1 : scrape * 0.976
    const roll = Math.exp(-95 * Math.abs(t - toe))
    const cloth = Math.exp(-32 * Math.abs(t - brush))
    const pulse = Math.exp(-42 * t) + roll * 0.56
    const weight = (low - dc) * 2.1 + (mid - heel) * 0.32 + (dust - mid) * 0.1 * scrape
    data[i] =
      Math.min(1, i / 90, (data.length - i) / 120) * (weight * pulse + (dust - heel) * cloth * (0.089 + scrape * 0.11))
  }
  return (bank[n] = sample)
}

// The last pair of walkers can still be closing the gap after the player
// stops. Measure the movement of the tail of the group in both renderers.
export function escortFoley(out: AudioNode) {
  const random = rng(7188)
  const boots = [
    { stride: 1.075, phase: 0.31, pitch: 0.85, side: -0.13 },
    { stride: 0.947, phase: 0.76, pitch: 1.09, side: 0.13 },
  ]
  let group = -1,
    clock = -1,
    x = 0,
    z = 0,
    below = false
  return (game: Tide, t: number, quiet: boolean) => {
    const { p, tail } = game
    if (!tail || p.escort < 0 || p.waiting || p.room || p.ride) {
      group = -1
      return
    }
    const dt = p.clock - clock
    const travel = Math.hypot(tail.x - x, tail.z - z)
    const join = group !== p.escort || p.below !== below
    group = p.escort
    below = p.below
    clock = p.clock
    x = tail.x
    z = tail.z
    // A floor change, teleport or interrupted frame must not play catch-up.
    if (join || dt <= 0 || dt > 0.2 || !travel || travel > dt * 11) return

    const pace = travel / clamp(0.56 + 0.185 * (travel / dt), 0.68, 1.93)
    for (const boot of boots) {
      boot.phase += pace / boot.stride
      if (boot.phase < 1) continue
      boot.phase %= 1
      if (quiet || game.patrol.threat || p.radio.on || game.scan || game.flash) continue
      const dx = x - p.x,
        dz = z - p.z
      const range = Math.max(2, Math.hypot(dx, dz))
      if (range >= 14) continue
      const lateral = (dx * Math.cos(p.bearing) + dz * Math.sin(p.bearing)) / range
      const pan = lateral * 0.74 + boot.side
      const strength = ((14 - range) / 12) ** 1.6 * (below || lineOfSight(p, tail) ? 1 : 0.27)
      const weight = strength * (0.75 + random() * 0.25)
      const pitch = boot.pitch * (0.94 + random() * 0.12)
      const step = out.context.createBufferSource()
      step.buffer = footfall(out.context, Math.floor(random() * 6))
      step.playbackRate.value = pitch
      step.connect(bus(out, 0.079 * weight, pan))
      step.start(t)
    }
  }
}
