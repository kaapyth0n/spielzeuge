import type { Fx } from './engine'

// Gain per stem before the game's master. The two beats of a machine
// breaking up are deliberately separated by the simulation, not this bank.
export const cues = {
  rupture: 0.63,
  reactor: 0.84,
  splash: 0.49,
  slag: 0.47,
  knockout: 0.78,
  crowd: 0.26,
  clear: 0.28,
  loss: 0.22,
  taps: 0.49,
  dynamo: 0.31,
  whistle: 0.094,
  china: 0.164,
  cable: 0.32,
  chequer: 0.4,
  brace: 0.147,
  slipstream: 0.36,
  catapult: 0.43,
  swallow: 0.344,
} satisfies Partial<Record<Fx, number>>
export type Cue = keyof typeof cues
export function cinematic(key: Fx): key is Cue {
  return key in cues
}

/** Decode away from the contact frame. A missing cue never delays the action. */
export class FinaleAudio {
  private bank: Partial<Record<Cue, AudioBuffer>> = {}
  private pending = new Set<Cue>()
  private takes = 0

  prime(ctx: BaseAudioContext) {
    if (typeof fetch !== 'function' || !ctx.decodeAudioData) return
    for (const key of Object.keys(cues) as Cue[]) {
      if (this.bank[key] || this.pending.has(key)) continue
      this.pending.add(key)
      void fetch('/dead-air/foley/' + key + '.mp3')
        .then(async (r) => {
          if (r.ok) this.bank[key] = await ctx.decodeAudioData(await r.arrayBuffer())
        })
        .catch(() => {
          /* The synth fills in when offline. */
        })
        .finally(() => this.pending.delete(key))
    }
  }

  trigger(out: AudioNode, key: Cue) {
    const buffer = this.bank[key]
    if (!buffer) return false
    const ctx = out.context
    const src = ctx.createBufferSource()
    src.buffer = buffer
    if (key === 'rupture' || key === 'slag') {
      src.playbackRate.value = [1, 0.84, 1.075, 0.94][this.takes++ % 4]
    }
    const gain = ctx.createGain()
    gain.gain.value = cues[key]
    src.connect(gain).connect(out)
    src.start()
    return true
  }
}
