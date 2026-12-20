import type { Lang } from './languages.ts'

export type VoiceLine = {
  id: string
  speaker: string
  ru: string
  de: string
  en: string
  direction?: string
  /** Pronunciation for the local renderer only. Never display this in captions. */
  spoken?: Partial<Record<Lang, string>>
}

type Clip = { ready: Promise<AudioBuffer | undefined>; cancel?: () => void }
type Playback = {
  fallback: () => void
  loadTimeoutMs?: number
  current?: () => boolean
  volume?: number
  connect?: (source: AudioBufferSourceNode, gain: GainNode) => void
  onStart?: (duration: number, progress: () => number) => void
  onEnd?: () => void
}

/** One speaking part at a time. The owner supplies an unlocked audio output. */
export class VoiceTrack {
  private readonly game: string
  private readonly clips = new Map<string, Clip>()
  private pending?: { id: string; cancel: () => void }
  private active?: { id: string; source: AudioBufferSourceNode; ends: number }
  private bus?: GainNode

  constructor(game: string) {
    this.game = game
  }

  private load(context: BaseAudioContext, lang: Lang, id: string): Clip {
    const url = `/${this.game}/voices/${lang}/${id}.mp3`
    const saved = this.clips.get(url)
    if (saved) {
      // A repeated warm-up should keep the next line close to the front of the queue.
      this.clips.delete(url)
      this.clips.set(url, saved)
      return saved
    }
    if (this.clips.size >= 24) {
      const oldest = this.clips.keys().next().value!
      this.clips.get(oldest)?.cancel?.()
      this.clips.delete(oldest)
    }

    let controller: AbortController | undefined
    try {
      controller = new AbortController()
    } catch {
      // The timeout still releases the player in older webviews.
    }
    const download = async () => {
      const response = await fetch(url, { signal: controller?.signal })
      if (!response.ok || controller?.signal.aborted) return
      const bytes = await response.arrayBuffer()
      if (clip.cancel) return context.decodeAudioData(bytes)
    }
    // Resolve immediately on cancellation, even during decoding or when
    // the browser has no AbortController.
    let resolve!: (buffer?: AudioBuffer) => void
    function cancel() {
      finish()
      controller?.abort()
    }
    const clip: Clip = {
      ready: new Promise((done) => {
        resolve = done
      }),
      cancel,
    }
    const finish = (buffer?: AudioBuffer) => {
      if (!clip.cancel) return
      clip.cancel = undefined
      clearTimeout(timeout)
      if (!buffer) this.clips.delete(url)
      resolve(buffer)
    }
    const timeout = setTimeout(cancel, 5200)
    this.clips.set(url, clip)
    void download().then(finish, () => finish())
    return clip
  }

  prepare(context: BaseAudioContext, lang: Lang, ...ids: string[]) {
    for (const id of ids) this.load(context, lang, id)
  }

  timeLeft(id: string) {
    const a = this.active
    return a?.id === id ? Math.max(0, a.ends - a.source.context.currentTime) : 0
  }

  pendingLine(id?: string) {
    return !!this.pending && (id === undefined || this.pending.id === id)
  }

  stop() {
    this.pending?.cancel()
    this.pending = undefined
    const last = this.active
    this.active = undefined
    if (last) last.source.onended = null
    try {
      this.bus?.disconnect()
      last?.source.stop()
      last?.source.disconnect()
    } catch {
      // The OS may already have closed the output.
    }
    this.bus = undefined
  }

  async play(id: string, lang: Lang, output: AudioNode | undefined, options: Playback) {
    if (options.current && !options.current()) return
    this.stop()
    if (!output) return options.fallback()
    const ctx = output.context
    const clip = this.load(ctx, lang, id)
    // Playback has a shorter deadline than a background preload.
    const cutoff = setTimeout(() => clip.cancel?.(), options.loadTimeoutMs ?? 1400)
    let cancelWake: (() => void) | undefined
    const cancel = () => {
      cancelWake?.()
      clearTimeout(cutoff)
      clip.cancel?.()
    }
    this.pending = { id, cancel }
    const buffer = await clip.ready
    clearTimeout(cutoff)
    if (this.pending?.cancel !== cancel) return
    // The owner calls resume during the gesture. WebKit can deliver a cached
    // buffer a few milliseconds before the new context becomes audible.
    // Never resume a paused or muted mixer here. Listen briefly for its owner.
    if (buffer && (ctx.state === 'suspended' || String(ctx.state) === 'interrupted') && ctx.addEventListener) {
      await new Promise<void>((resolve) => {
        const timeout = setTimeout(done, 360)
        function done() {
          clearTimeout(timeout)
          ctx.removeEventListener('statechange', done)
          resolve()
        }
        cancelWake = done
        ctx.addEventListener('statechange', done)
      })
      if (this.pending?.cancel !== cancel) return
    }
    this.pending = undefined
    if (options.current && !options.current()) return
    if (!buffer || ctx.state !== 'running') return options.fallback()

    const start = ctx.currentTime
    try {
      const source = ctx.createBufferSource()
      const gain = ctx.createGain()
      source.buffer = buffer
      gain.gain.value = options.volume ?? 1
      this.active = { id, source, ends: start + buffer.duration }
      // A filter can keep ringing after the source ends. Keep the output
      // reachable so silence can still cut that tail.
      this.bus = gain
      if (options.connect) options.connect(source, gain)
      else source.connect(gain)
      gain.connect(output)
      source.onended = () => {
        if (this.active?.source !== source) return
        this.active = undefined
        if (!options.current || options.current()) options.onEnd?.()
      }
      source.start(start)
    } catch {
      this.stop()
      return options.fallback()
    }
    // A UI callback after start must never trigger a second, synthetic voice.
    options.onStart?.(buffer.duration, () => (ctx.currentTime - start) / buffer.duration)
  }
}
