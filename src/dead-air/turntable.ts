// A record player is scoped to one unlocked AudioContext. At most two streaming
// elements exist, including the outgoing one during a mix. Never decode a whole
// three-minute song into an AudioBuffer on the JS side.
export const records = {
  salt: { title: 'Salt on the Windshield', in: 2.48, out: 205.6 },
  redline: { title: 'Redline Ferry', in: 17.2, out: 179.3 },
  platform: { title: 'Platform Underwater', in: 1.9, out: 206.2 },
}
export type RecordId = keyof typeof records
type Stream = {
  media: HTMLAudioElement
  source: MediaElementAudioSourceNode
}
type Side = Stream & {
  key: RecordId
  trim: GainNode
  entered: boolean
  start: number
}
type Status = 'playing' | 'blocked' | 'failed'
function ramp(node: GainNode, to: number, seconds: number) {
  const level = node.gain,
    t = node.context.currentTime
  const current = level.value
  level.cancelScheduledValues(t)
  level.setValueAtTime(current, t)
  // Cosine-shaped handoff between unrelated tempos. Avoid a hole at the midpoint.
  for (let i = 1; i <= 16; i++) {
    const f = Math.sin((i * Math.PI) / 32)
    level.linearRampToValueAtTime(
      to ? current + (to - current) * f : current * Math.cos((i * Math.PI) / 32),
      t + (seconds * i) / 16
    )
  }
}
export class Turntable {
  private ctx: AudioContext
  private out: AudioNode
  private active?: Side
  private tail?: Side
  private spare?: Stream
  private single = false
  private held = false
  private attempt = 0
  private timer?: number
  private alarm?: number
  private lastTime = 0
  private moved = 0
  private memory: Partial<Record<RecordId, number>>
  private report: (status: Status, key: RecordId) => void
  private readonly changed = () => this.update()
  constructor(
    ctx: AudioContext,
    out: AudioNode,
    memory: Partial<Record<RecordId, number>>,
    report: (status: Status, key: RecordId) => void
  ) {
    this.ctx = ctx
    this.out = out
    this.memory = memory
    this.report = report
  }
  get key() {
    return this.active?.key
  }
  get loading() {
    return !!this.active && !this.active.entered
  }
  get position() {
    return this.active?.media.currentTime || 0
  }
  get duration() {
    return this.active ? Math.min(this.active.media.duration || Infinity, records[this.active.key].out) : 0
  }
  private discard(side: Side | undefined) {
    if (!side) return
    const { media, source } = side
    media.ontimeupdate = media.onended = media.onplaying = media.onseeked = null
    media.onerror = media.onloadedmetadata = null
    media.pause()
    source.disconnect()
    side.trim.disconnect()
    media.removeAttribute('src')
    media.load()
    // Safari can grant playback per element. A media element must also
    // keep the same MediaElementAudioSourceNode across changes of src.
    this.spare = { media, source }
  }
  private retire(seconds: number) {
    const old = this.tail
    clearTimeout(this.timer)
    if (!old) return
    if (seconds && old.entered) {
      ramp(old.trim, 0, seconds)
      this.timer = window.setTimeout(() => this.retire(0), 1000 * seconds + 75)
    } else {
      this.tail = undefined
      this.discard(old)
    }
  }
  private remember() {
    const a = this.active
    if (a?.entered) this.memory[a.key] = a.media.currentTime
  }
  close(fade = false) {
    clearInterval(this.alarm)
    this.remember()
    if (this.active) {
      if (this.active.entered || !this.tail) {
        this.retire(0)
        this.tail = this.active
      } else this.discard(this.active)
      this.active = undefined
    }
    this.retire(fade ? 0.32 : 0)
  }
  suspend() {
    this.held = true
    this.attempt++
    this.active?.media.pause()
    this.retire(0)
  }
  resume() {
    this.held = false
    const a = this.active
    if (a && a.media.paused && !a.media.ended) {
      this.moved = this.ctx.currentTime
      void this.play(a)
    }
  }
  seek(time: number) {
    const a = this.active
    if (!a || !Number.isFinite(time)) return
    const cap = this.duration
    a.start = Math.max(0, Math.min(time, cap - 0.4))
    if (a.media.readyState) a.media.currentTime = a.start
    this.moved = this.ctx.currentTime
    this.lastTime = a.start
  }
  private async play(a: Side) {
    const attempt = ++this.attempt
    try {
      await a.media.play()
    } catch (e) {
      if (a !== this.active || this.held || attempt !== this.attempt) return
      if (!(e instanceof DOMException) || (e.name !== 'NotAllowedError' && e.name !== 'AbortError'))
        return this.error(a.key)
      // The incoming element needs a gesture. Retry once on the element
      // already playing the outgoing record, even on an automatic loop.
      if (this.tail && !this.single) {
        this.single = true
        this.discard(a)
        this.active = undefined
        this.memory[a.key] = a.start
        this.cue(a.key)
      } else this.error(a.key, 'blocked')
    }
  }
  private error(key: RecordId, reason: 'failed' | 'blocked' = 'failed') {
    this.close(true)
    this.report(reason, key)
  }
  private update() {
    const a = this.active
    if (!a || this.held) return
    const elapsed = a.media.currentTime
    if (this.ctx.state !== 'running') return
    // "playing" may precede completion of the initial seek. In that case
    // "seeked" or the advancing playhead opens the still-silent trim.
    if (!a.entered && !a.media.paused && !a.media.seeking && a.media.readyState >= 2) {
      if (this.tail && this.tail.key !== a.key) this.memory[this.tail.key] = this.tail.media.currentTime
      a.entered = true
      const seconds = this.tail ? 1.18 : 0.31
      this.retire(seconds)
      ramp(a.trim, 1, seconds)
      this.report('playing', a.key)
    }
    if (elapsed !== this.lastTime) {
      this.moved = this.ctx.currentTime
      this.lastTime = elapsed
    } else if (this.ctx.currentTime - this.moved > 5.5) {
      this.error(a.key, a.media.paused ? 'blocked' : 'failed')
      return
    }
    if (a.entered && (a.media.ended || elapsed >= this.duration - 1.6)) this.cue(a.key, true)
  }
  cue(key: RecordId, loop = false, auto = true) {
    if (this.active?.key === key && !loop) return
    this.remember()
    // During a load the previous record continues playing. A quick second
    // change cancels only the pending side.
    if (this.active?.entered) {
      this.retire(0)
      this.tail = this.active
    } else if (this.active) this.discard(this.active)
    this.active = undefined
    if (this.single) this.retire(0)
    const song = records[key],
      saved = this.memory[key]
    const start = loop || (saved != null && saved > song.out - 2) ? song.in : saved ?? (auto ? song.in : 0)
    try {
      const media = this.spare?.media ?? new Audio()
      const source = this.spare?.source ?? this.ctx.createMediaElementSource(media)
      this.spare = undefined
      const trim = this.ctx.createGain()
      trim.gain.value = 0
      source.connect(trim).connect(this.out)
      const a: Side = { media, source, trim, start, entered: false, key }
      this.active = a
      this.lastTime = 0
      this.moved = this.ctx.currentTime
      media.preload = 'auto'
      media.onloadedmetadata = () => {
        if (a === this.active && Math.abs(media.currentTime - a.start) > 0.25) {
          try {
            media.currentTime = a.start
          } catch {
            /* A non-seekable response can still play. */
          }
        }
      }
      media.onplaying = media.onseeked = media.onended = media.ontimeupdate = this.changed
      media.onerror = () => {
        if (a === this.active) this.error(key)
      }
      clearInterval(this.alarm)
      this.alarm = window.setInterval(this.changed, 350)
      media.src = `/dead-air/music/${key}.mp3`
      void this.play(a)
    } catch {
      this.error(key)
    }
  }
}
