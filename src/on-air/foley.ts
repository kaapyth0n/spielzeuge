// Recorded sounds: blows, the engine and the air of a place. They are made by
// scripts/draw-sounds.py and cut by scripts/on-air-sounds.py, which also
// writes foley.json. The synthesizer in sound.ts stays: it answers whenever a
// recording is still loading or missing.
import table from './foley.json'

export type Air = 'rain' | 'street' | 'bridge' | 'roof' | 'studio' | 'garage' | 'bar'
type Entry = { files: number; loop?: number; hz?: number; v: string }
export const entries = table as Record<string, Entry>
// The scripts put a tenth of a second of the loop itself before and after it.
const PAD = 0.1

// Where one hears what. A picture that is not here is silent on purpose.
export const airs: Record<string, Air> = {
  'bg-studio': 'studio',
  'cut-raid': 'studio',
  'cut-courier': 'studio',
  'cut-wake': 'studio',
  'bg-garage': 'garage',
  'bg-bar': 'bar',
  'bg-highway': 'rain',
  'cut-iskra': 'rain',
  'cut-drums': 'street',
  'bg-under': 'bridge',
  'bg-pipes': 'bridge',
  'bg-storm': 'rain',
  'bg-tower': 'roof',
  'bg-roof': 'roof',
  'cut-listen': 'roof',
  'cut-dance': 'roof',
  'cut-kai': 'roof',
}
export const loudness: Record<Air, number> = { rain: 0.310, street: 0.098, bridge: 0.186, roof: 0.057, studio: 0.044, garage: 0.123, bar: 0.044 }

export class Foley {
  private readonly blows = new Map<string, AudioBuffer>()
  private readonly last = new Map<string, number>()
  private engine?: { low: Voice; high: Voice; road: Voice; filter: BiquadFilterNode }
  private place?: { name: Air; voice?: Voice }
  private readonly all: Promise<unknown>
  private readonly ctx: BaseAudioContext
  private readonly fx: AudioNode
  private readonly air: AudioNode

  constructor(ctx: BaseAudioContext, fx: AudioNode, air: AudioNode) {
    this.ctx = ctx
    this.fx = fx
    this.air = air
    const names = Object.keys(entries).filter((n) => !n.startsWith('amb-'))
    this.all = Promise.all(names.flatMap((n) => Array.from({ length: entries[n].files }, (_, i) => this.fetch(n, i + 1))))
  }
  loaded() {
    return this.all
  }
  private async read(name: string, n: number) {
    const answer = await fetch(`/on-air/sounds/${name}-${n}.mp3?v=${entries[name].v}`)
    if (!answer.ok) throw new Error(name)
    return this.ctx.decodeAudioData(await answer.arrayBuffer())
  }
  private async fetch(name: string, n: number) {
    try {
      this.blows.set(`${name}-${n}`, await this.read(name, n))
    } catch {
      // The synthesizer plays this one.
    }
  }

  // One blow. Never the same recording twice in a row, never the same pitch.
  blow(name: string, gain: number, pan = 0, after = 0): boolean {
    const files = Array.from({ length: entries[name]?.files ?? 0 }, (_, i) => i + 1).filter((i) => this.blows.has(`${name}-${i}`))
    if (!files.length) return false
    const fresh = files.length > 1 ? files.filter((i) => i !== this.last.get(name)) : files
    const pick = fresh[Math.floor(Math.random() * fresh.length)]
    this.last.set(name, pick)
    const node = this.ctx.createBufferSource()
    node.buffer = this.blows.get(`${name}-${pick}`)!
    node.playbackRate.value = 0.96 + Math.random() * 0.08
    const g = this.ctx.createGain()
    g.gain.value = gain
    node.connect(g)
    if (pan && 'createStereoPanner' in this.ctx) {
      const p = this.ctx.createStereoPanner()
      p.pan.value = Math.max(-1, Math.min(1, pan))
      g.connect(p).connect(this.fx)
    } else g.connect(this.fx)
    node.start(after && this.ctx.currentTime + after)
    return true
  }

  private loop(buffer: AudioBuffer, length: number, to: AudioNode): Voice {
    const node = this.ctx.createBufferSource()
    node.buffer = buffer
    node.loop = true
    node.loopStart = PAD
    node.loopEnd = PAD + length
    const gain = this.ctx.createGain()
    gain.gain.value = 0
    node.connect(gain).connect(to)
    node.start(0, PAD + Math.random() * length)
    return { node, gain: gain.gain, end: (after) => node.stop(this.ctx.currentTime + after) }
  }

  // The motorcycle: a deep and a high recording, both bent to the same pitch,
  // and the road under the wheels. False means: no recordings, use the synth.
  motor(state?: { pitch: number; speed: number; boost: boolean }): boolean {
    const t = this.ctx.currentTime
    if (!state) {
      if (!this.engine) return false
      for (const v of [this.engine.low, this.engine.high, this.engine.road]) {
        v.gain.cancelScheduledValues(t)
        v.gain.setTargetAtTime(0, t, 0.08)
        v.end(0.6)
      }
      this.engine = undefined
      return true
    }
    if (!this.engine) {
      const [low, high, road] = ['engine-low', 'engine-high', 'road'].map((n) => this.blows.get(n + '-1'))
      if (!low || !high || !road) return false
      const filter = this.ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.connect(this.fx)
      this.engine = {
        low: this.loop(low, entries['engine-low'].loop!, filter),
        high: this.loop(high, entries['engine-high'].loop!, filter),
        road: this.loop(road, entries.road.loop!, this.fx),
        filter,
      }
    }
    const { low, high, road, filter } = this.engine
    const { pitch, speed, boost } = state
    const share = Math.max(0, Math.min(1, (pitch - 62) / 50))
    // Both fire equally often, otherwise the two engines beat against each other.
    low.node.playbackRate.setTargetAtTime((pitch * FIRE) / entries['engine-low'].hz!, t, 0.05)
    high.node.playbackRate.setTargetAtTime((pitch * FIRE) / entries['engine-high'].hz!, t, 0.05)
    const loud = boost ? 0.42 : 0.25
    low.gain.setTargetAtTime(loud * Math.cos((share * Math.PI) / 2), t, 0.07)
    high.gain.setTargetAtTime(loud * 0.8 * Math.sin((share * Math.PI) / 2), t, 0.07)
    filter.frequency.setTargetAtTime(900 + 2600 * speed + (boost ? 5000 : 0), t, 0.08)
    road.gain.setTargetAtTime(Math.min(0.3, 0.16 * speed * speed + (boost ? 0.1 : 0)), t, 0.1)
    return true
  }

  // The air of a place. Only the one that plays is kept in memory.
  breathe(name?: Air) {
    if (this.place?.name === name) return
    const t = this.ctx.currentTime
    const old = this.place?.voice
    if (old) {
      old.gain.cancelScheduledValues(t)
      old.gain.setTargetAtTime(0, t, 0.35)
      old.end(2)
    }
    this.place = undefined
    const length = name && entries['amb-' + name]?.loop
    if (!name || !length) return
    const place: { name: Air; voice?: Voice } = (this.place = { name })
    void this.read('amb-' + name, 1)
      .then((buffer) => {
        if (this.place !== place) return
        place.voice = this.loop(buffer, length, this.air)
        place.voice.gain.setTargetAtTime(loudness[name], this.ctx.currentTime, 0.6)
      })
      .catch(() => {
        if (this.place === place) this.place = undefined
      })
  }
}
type Voice = { node: AudioBufferSourceNode; gain: AudioParam; end: (after: number) => void }
// Strokes per second of the recordings for one unit of the synthesizer's pitch.
const FIRE = 0.41
