import { SPEECH_LOCALE, type Lang } from './languages.ts'
import { VoiceTrack, type VoiceLine } from './voice-track.ts'

const CANCEL_GAP_MS = 60
const HOLD_MS = 8000

export class ToySpeech {
  private readonly refreshVoices = () => this.voices()
  private readonly held = new Map<SpeechSynthesisUtterance, number>()
  private generation = 0
  private playTimer: number | null = null
  private synth?: SpeechSynthesis
  private track?: VoiceTrack
  private context?: AudioContext
  private master?: GainNode
  private level?: number
  private readonly takes: readonly VoiceLine[]

  constructor(pack?: { game: string; takes: readonly VoiceLine[] }) {
    this.takes = pack?.takes ?? []
    if (typeof window === 'undefined') return
    if (pack) this.track = new VoiceTrack(pack.game)
    try {
      const synth = window.speechSynthesis
      if (!synth || typeof SpeechSynthesisUtterance !== 'function') return
      this.synth = synth
      synth.addEventListener?.('voiceschanged', this.refreshVoices)
      this.voices()
    } catch {
      // The local recordings also work without the browser speech service.
    }
  }

  /** Optional live mixer for a game with its own speech fader. */
  setLevel(level: number) {
    this.level = Number.isFinite(level) ? Math.min(1, Math.max(0, level)) : 1
    if (this.master) this.master.gain.setTargetAtTime(this.level, this.master.context.currentTime, 0.014)
    if (!this.level) this.silence()
  }

  private output() {
    if (!this.track) return
    try {
      const Audio =
        window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Audio) return
      const ctx = (this.context ??= new Audio())
      if (ctx.state === 'suspended' || String(ctx.state) === 'interrupted') void ctx.resume().catch(() => {})
      if (this.level !== undefined) {
        if (!this.master) {
          this.master = ctx.createGain()
          this.master.gain.value = this.level
          this.master.connect(ctx.destination)
        }
        return this.master
      }
      return ctx.destination
    } catch {
      return undefined
    }
  }

  /** Must run in the tap/click turn so iOS keeps the speech session unlocked. */
  prime(): void {
    this.output()
    const synth = this.synth
    if (!synth) return
    try {
      if (synth.paused) synth.resume()
      if (synth.speaking || synth.pending) return
      const priming = new SpeechSynthesisUtterance(' ')
      priming.volume = 0
      this.submit(synth, priming)
    } catch {
      // Some engines reject the unlock attempt.
    }
  }

  /** Pass the line itself to distinguish characters with the same words. */
  speak(
    line: string | VoiceLine,
    lang: Lang,
    volume = 1,
    speaking?: (active: boolean) => void,
    timing?: (event: 'start' | 'boundary' | 'end' | 'error', charIndex: number) => void,
  ): void {
    const generation = ++this.generation
    const current = () => generation === this.generation
    this.clearPlayTimer()
    const word = typeof line === 'string' ? line : line[lang]
    const take = typeof line === 'string' ? this.takes.find((part) => part[lang] === word) : line
    const level = Math.max(0, Math.min(1, volume))
    const notify = (event: 'start' | 'boundary' | 'end' | 'error', index: number) => {
      if (!current()) return
      if (event !== 'boundary') speaking?.(event === 'start')
      if (current()) timing?.(event, index)
    }
    const interrupted = this.interrupt()
    const fallback = () => {
      const synth = this.synth
      if (!synth || !current()) return
      const play = () => {
        if (!current()) return
        this.playTimer = null
        try {
          if (synth.paused) synth.resume()
          const utterance = new SpeechSynthesisUtterance(word)
          utterance.lang = SPEECH_LOCALE[lang]
          utterance.rate = 0.86
          utterance.pitch = 1
          utterance.volume = level * (this.level ?? 1)
          const voice = this.pickVoice(lang)
          if (voice) utterance.voice = voice
          for (const kind of ['start', 'boundary', 'end', 'error'] as const) {
            utterance.addEventListener(kind, (event) => notify(kind, (event as SpeechSynthesisEvent).charIndex || 0))
          }
          this.submit(synth, utterance)
        } catch {
          notify('error', 0)
        }
      }
      if (interrupted) this.playTimer = window.setTimeout(play, CANCEL_GAP_MS)
      else play()
    }
    if (this.track && take) {
      void this.track.play(take.id, lang, this.output(), {
        current,
        fallback,
        volume: level,
        onStart: () => notify('start', 0),
        onEnd: () => notify('end', word.length),
      })
    } else {
      this.track?.stop()
      fallback()
    }
  }

  silence(): void {
    this.generation++
    this.clearPlayTimer()
    this.track?.stop()
    this.interrupt(true)
  }

  destroy(): void {
    this.silence()
    this.synth?.removeEventListener?.('voiceschanged', this.refreshVoices)
    this.synth = undefined
    this.track = undefined
    try {
      void this.context?.close().catch(() => {})
    } catch {
      // Already closed.
    }
    this.master?.disconnect()
    this.master = undefined
    this.context = undefined
  }

  private interrupt(force = false) {
    try {
      if (this.synth && (force || this.synth.speaking || this.synth.pending)) {
        for (const timer of this.held.values()) window.clearTimeout(timer)
        this.held.clear()
        this.synth.cancel()
        return true
      }
    } catch {}
    return false
  }

  private submit(synth: SpeechSynthesis, utterance: SpeechSynthesisUtterance) {
    // Retain Chrome's utterance until the last event, with a bound if it never comes.
    const drop = () => {
      window.clearTimeout(this.held.get(utterance))
      this.held.delete(utterance)
    }
    utterance.addEventListener('end', drop)
    utterance.addEventListener('error', drop)
    this.held.set(utterance, window.setTimeout(drop, HOLD_MS))
    try {
      synth.speak(utterance)
    } catch (error) {
      drop()
      throw error
    }
  }

  private clearPlayTimer(): void {
    if (this.playTimer === null) return
    window.clearTimeout(this.playTimer)
    this.playTimer = null
  }

  private voices() {
    try {
      return this.synth?.getVoices() ?? []
    } catch {
      return []
    }
  }

  private pickVoice(lang: Lang): SpeechSynthesisVoice | null {
    const voices = this.voices()
    if (voices.length === 0) return null

    const locale = SPEECH_LOCALE[lang].toLowerCase()
    const prefix = lang
    const preferred =
      /milena|katya|yuri|anna|petra|helena|serena|samantha|martha|daniel|google|premium|enhanced|natural/i

    const matches = voices.filter((voice) => {
      const tag = voice.lang.replace('_', '-').toLowerCase()
      return tag === locale || tag.startsWith(`${prefix}-`) || tag.startsWith(prefix)
    })
    if (matches.length === 0) return null

    const local = matches.filter((voice) => voice.localService)
    const pool = local.length > 0 ? local : matches
    return pool.find((voice) => preferred.test(voice.name)) ?? pool[0] ?? null
  }
}
