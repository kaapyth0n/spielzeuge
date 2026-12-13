import type { Fx } from './engine'

// Offline recordings are made by scripts/dead-air-street-foley.py.
// Millisecond offsets refer to decoded samples, independent of device rate.
const strips = {
  //     offset,   length, takes, level, pan range, pitch range
  select: [0, 120, 5, 0.112, 0.0, 0.022],
  snap: [0, 216, 4, 0.31, 0.048, 0.033],
  hit: [864, 240, 6, 1.01, 0.133, 0.046],
  heavy: [2304, 404, 4, 1.34, 0.087, 0.037],
  clang: [3920, 384, 5, 0.82, 0.157, 0.042],
  boom: [5840, 632, 5, 0.92, 0.09, 0.068],
  shot: [9000, 168, 6, 0.42, 0.082, 0.04],
  jump: [10008, 288, 5, 0.511, 0.116, 0.056],
  rush: [11448, 252, 5, 0.73, 0.425, 0.057],
  sling: [12708, 456, 4, 0.49, 0.26, 0.052],
  coin: [14532, 352, 5, 0.32, 0.086, 0.005],
  boost: [16292, 620, 4, 0.57, 0.18, 0.054],
} as const
type Key = keyof typeof strips
type Scene = 'cruise' | 'battle' | 'night' | 'off'
type Take = { at: number; count: number; chain: number }
type Recording = { buffer: AudioBuffer; start: number }
type Roll = 'keys' | 'street'
const files = { keys: 'console-keys.wav', street: 'aftertouch.mp3' }

// WebKit and Chromium need not agree on the amount of MP3 encoder
// padding to trim. The 8 ms reference in the leader is never played.
function aligned(roll: Roll, buffer: AudioBuffer): Recording | undefined {
  const { sampleRate, duration } = buffer
  if (roll === 'keys') return duration >= 0.599 ? { buffer, start: 0 } : undefined
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < sampleRate * 0.08; i++) {
    if (!Number.isFinite(samples[i]) || Math.abs(samples[i]) < 0.21) continue
    const start = i / sampleRate + 0.072
    return duration >= start + 18.772 ? { buffer, start } : undefined
  }
  return undefined
}

export class StreetFoley {
  private recordings: Partial<Record<Roll, Recording>> = {}
  private pending: Partial<Record<Roll, Promise<void>>> = {}
  private takes: Partial<Record<Key, Take>> = {}
  private voices = new Set<AudioBufferSourceNode>()
  private intensity = 0
  private previous = 0

  private read(ctx: BaseAudioContext, roll: Roll) {
    if (this.recordings[roll]) return
    return (this.pending[roll] ??= Promise.resolve().then(async () => {
      try {
        const response = await fetch('/dead-air/foley/' + files[roll])
        if (response.ok) this.recordings[roll] = aligned(roll, await ctx.decodeAudioData(await response.arrayBuffer()))
      } catch {
        // Nonessential. A cold or unavailable recording uses Synth's fallback.
      } finally {
        delete this.pending[roll]
      }
    }))
  }
  async prime(ctx: BaseAudioContext) {
    if (typeof fetch !== 'function' || !ctx.decodeAudioData) return
    await Promise.all([this.read(ctx, 'keys'), this.read(ctx, 'street')])
  }

  // The optional time is for offline capture of the exact simulation stream.
  // Playback only depends on the audio clock, never the number of render frames.
  trigger(out: AudioNode, key: Fx, scene: Scene = 'cruise', at = out.context.currentTime) {
    if (!(key in strips)) return false
    const name = key as Key
    const roll = this.recordings[name === 'select' ? 'keys' : 'street']
    if (!roll) return false
    const ctx = out.context
    if (ctx.state === 'closed') return true
    const [offset, length, variants, level, width, detune] = strips[name]
    const prev = this.takes[name]
    const dt = prev ? at - prev.at : Infinity
    if ((name === 'select' && dt < 0.084) || (name === 'coin' && dt < 0.078)) return true
    const take = prev ? prev.count + 1 : 0
    const chain = prev && dt < 0.32 ? prev.chain + 1 : 0
    const repeated = Number.isFinite(dt) ? Math.exp(-dt / 0.22) : 0
    const space = scene === 'night' || scene === 'off'
    let pitch = 1 + Math.sin(1.7 + take * 2.39) * detune
    let gain = level
    const busy = this.intensity * Math.exp(-Math.max(0, at - this.previous) / 0.188)
    let weight: number = gain
    switch (name) {
      case 'select':
        gain *= (space ? 0.84 : scene === 'battle' ? 1.18 : 1) * (1 - 0.77 * repeated)
        weight = 0
        break
      case 'snap':
        if (space) gain *= 0.71
        break
      case 'coin': {
        // Short intervals trace an arpeggio instead of replaying one bell.
        const semitones = [-3, 0, 2, 4, 0, -5][chain % 6]
        pitch *= 2 ** ((semitones + (scene === 'battle' ? 2 : space ? -2 : 0)) / 12)
        gain *= (space ? 0.66 : 1) * (1 - 0.57 * repeated)
        weight = 0.24
        break
      }
      case 'shot':
        gain *= 1 - 0.39 * repeated - Math.min(chain, 5) * 0.032
        weight = 0.125
        break
      case 'boom':
      case 'boost':
        gain *= 1 - 0.58 * repeated
        break
      default:
        gain *= 1 - 0.31 * repeated
    }
    // Preserve the lead of a physical impact. Pull background effects
    // further back when several seats request events at once.
    const impact = name === 'heavy' || name === 'hit' || name === 'clang'
    gain /= 1 + Math.max(0, busy - 0.52) * (impact ? 0.14 : 0.28)
    const pan = Math.sin(take * 2.45 + 0.53) * width
    try {
      const source = ctx.createBufferSource()
      const trim = ctx.createGain()
      source.buffer = roll.buffer
      source.playbackRate.value = pitch
      source.connect(trim)
      if (width && ctx.createStereoPanner) {
        // Equal-power panning puts a mono source at -3 dB in the centre.
        const stereo = ctx.createStereoPanner()
        const sweep = name === 'rush' || name === 'sling'
        const side = take % 2 ? -1 : 1
        stereo.pan.setValueAtTime(sweep ? side * width : pan, at)
        if (sweep) stereo.pan.linearRampToValueAtTime(-side * width, at + length * 0.00068)
        trim.gain.value = gain * (roll.buffer.numberOfChannels === 1 ? Math.SQRT2 : 1)
        trim.connect(stereo).connect(out)
      } else {
        trim.gain.value = gain
        trim.connect(out)
      }
      source.onended = () => this.voices.delete(source)
      const n = take % variants
      source.start(at, roll.start + (offset + length * n + 2) / 1000, (length - 6) / 1000)
      this.voices.add(source)
      this.takes[name] = { at, count: take, chain }
      this.intensity = busy + weight
      this.previous = at
      return true
    } catch {
      return false
    }
  }

  reset() {
    for (const src of this.voices) {
      src.onended = null
      try {
        src.stop()
        src.disconnect()
      } catch {
        // Already stopped or context closed.
      }
    }
    this.voices.clear()
    this.previous = 0
    this.intensity = 0
    this.takes = {}
  }
}
