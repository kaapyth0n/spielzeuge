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
  /** Grace for a gesture or tab restore to restart the owner's mixer. */
  wakeTimeoutMs?: number
  current?: () => boolean
  volume?: number
  /** Adjacent words of one value can share the quiet padding in the two files. */
  join?: (left: string, right: string) => boolean
  connect?: (source: AudioBufferSourceNode, gain: GainNode) => void
  /** Passing a clip index to progress gives the local clock of just that clip. */
  onStart?: (duration: number, progress: (clip?: number) => number) => void
  onEnd?: () => void
}

// Measure the decoded edges: browsers differ in how they handle MP3 padding.
// Scan only a short window, including every channel, and keep a 20 ms margin.
function quietEdge(buffer: AudioBuffer, tail: boolean) {
  let samples = Math.min(buffer.length, Math.ceil(buffer.sampleRate * 0.14))
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const data = buffer.getChannelData(channel)
    for (let i = 0; i < samples; i++) {
      if (Math.abs(data[tail ? data.length - 1 - i : i]) > 0.0025) {
        samples = i
        break
      }
    }
  }
  return samples / buffer.sampleRate
}

function sharedPadding(left: AudioBuffer, right: AudioBuffer) {
  const quiet = quietEdge(left, true) + quietEdge(right, false)
  return Math.max(0, Math.min(0.12, left.duration / 2, right.duration / 2, quiet - 0.02))
}

/** One speaking part at a time. The owner supplies an unlocked audio output. */
export class VoiceTrack {
  private readonly game: string
  private readonly revision: string
  private readonly clips = new Map<string, Clip>()
  private pending?: { ids: readonly string[]; urls: Set<string>; cancel: () => void }
  private active?: { ids: readonly string[]; sources: AudioBufferSourceNode[]; ends: number }
  private bus?: GainNode

  constructor(game: string, revision?: string) {
    this.game = game
    this.revision = revision ? '?v=' + encodeURIComponent(revision) : ''
  }

  private url(lang: Lang, id: string) {
    return `/${this.game}/voices/${lang}/${id}.mp3${this.revision}`
  }

  private trim(limit = 24) {
    // A long reading may temporarily pin more clips than fit in the
    // warm-up cache. Release that space once the buffers are scheduled.
    for (const [path, clip] of this.clips) {
      if (this.clips.size <= limit) return
      if (this.pending?.urls.has(path)) continue
      clip.cancel?.()
      this.clips.delete(path)
    }
  }

  private load(context: BaseAudioContext, url: string): Clip {
    const saved = this.clips.get(url)
    if (saved) {
      // A repeated warm-up should keep the next line close to the front of the queue.
      this.clips.delete(url)
      this.clips.set(url, saved)
      return saved
    }
    this.trim(23)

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
    for (const id of ids) this.load(context, this.url(lang, id))
  }

  timeLeft(id: string) {
    const a = this.active
    return a?.ids.includes(id) ? Math.max(0, a.ends - a.sources[0].context.currentTime) : 0
  }

  pendingLine(id?: string) {
    return !!this.pending && (id === undefined || this.pending.ids.includes(id))
  }

  // The clock may already have crossed the last sample while the browser
  // is still delivering ended. Keep automatic transitions out of that gap.
  holdsLine(id: string) {
    return this.pendingLine(id) || !!this.active?.ids.includes(id)
  }

  stop() {
    this.pending?.cancel()
    this.pending = undefined
    this.trim()
    const last = this.active
    this.active = undefined
    try {
      this.bus?.disconnect()
    } catch {
      // The OS may already have closed the output.
    }
    this.bus = undefined
    for (const source of last?.sources ?? []) {
      source.onended = null
      try {
        source.stop()
        source.disconnect()
      } catch {
        // A later clip may still be scheduled even if this one already ended.
      }
    }
  }

  async play(id: string | readonly string[], lang: Lang, output: AudioNode | undefined, options: Playback) {
    if (options.current && !options.current()) return
    this.stop()
    const ids = typeof id === 'string' ? [id] : id
    if (!output || !ids.length) return options.fallback()
    const ctx = output.context
    const clips: Clip[] = []
    const abort = () => clips.forEach((clip) => clip.cancel?.())
    // Playback has a shorter deadline than a background preload.
    const cutoff = setTimeout(abort, options.loadTimeoutMs ?? 1400)
    let cancelWake: (() => void) | undefined
    const cancel = () => {
      cancelWake?.()
      clearTimeout(cutoff)
      abort()
    }
    const urls = ids.map((key) => this.url(lang, key))
    this.pending = { ids, urls: new Set(urls), cancel }
    for (const url of urls) clips.push(this.load(ctx, url))
    // Load the complete reading before starting. Never repeat the beginning
    // in the system voice if a suffix (e.g. a number) failed to download.
    const buffers = await Promise.all(clips.map((clip) => clip.ready))
    clearTimeout(cutoff)
    if (this.pending?.cancel !== cancel) return
    // The owner calls resume during the gesture. WebKit can deliver a cached
    // buffer a few milliseconds before the new context becomes audible.
    // Never resume a paused or muted mixer here. Listen briefly for its owner.
    const ready = buffers.every((b): b is AudioBuffer => !!b)
    if (ready && (ctx.state === 'suspended' || String(ctx.state) === 'interrupted') && ctx.addEventListener) {
      await new Promise<void>((resolve) => {
        const timeout = setTimeout(done, options.wakeTimeoutMs ?? 360)
        function changed() {
          // A resume can emit more than one state change. In particular
          // interrupted → suspended still has no audible output.
          if (ctx.state === 'running' || ctx.state === 'closed') done()
        }
        function done() {
          clearTimeout(timeout)
          ctx.removeEventListener('statechange', changed)
          resolve()
        }
        cancelWake = done
        ctx.addEventListener('statechange', changed)
      })
      if (this.pending?.cancel !== cancel) return
    }
    this.pending = undefined
    this.trim()
    if (options.current && !options.current()) return
    if (!ready || ctx.state !== 'running') return options.fallback()

    const sources: AudioBufferSourceNode[] = []
    const offsets: number[] = []
    let start = 0,
      duration = 0
    try {
      const gain = ctx.createGain()
      gain.gain.value = options.volume ?? 1
      // A filter can keep ringing after the source ends. Keep the output
      // reachable so silence can still cut that tail.
      this.bus = gain
      for (const [i, buffer] of buffers.entries()) {
        const source = ctx.createBufferSource()
        sources.push(source)
        source.buffer = buffer
        if (options.connect) options.connect(source, gain)
        else source.connect(gain)
        if (i && options.join?.(ids[i - 1], ids[i])) duration -= sharedPadding(buffers[i - 1], buffer)
        offsets.push(duration)
        duration += buffer.duration
      }
      gain.connect(output)
      start = ctx.currentTime
      this.active = { ids, sources, ends: start + duration }
      sources[sources.length - 1].onended = () => {
        if (this.active?.sources !== sources) return
        this.active = undefined
        if (!options.current || options.current()) options.onEnd?.()
      }
      // The audio clock keeps short clips together even on a busy frame.
      sources.forEach((source, i) => source.start(start + offsets[i]))
    } catch {
      this.stop()
      return options.fallback()
    }
    // A UI callback after start must never trigger a second, synthetic voice.
    options.onStart?.(duration, (clip) =>
      clip === undefined
        ? (ctx.currentTime - start) / duration
        : (ctx.currentTime - start - offsets[clip]) / buffers[clip].duration
    )
  }
}
