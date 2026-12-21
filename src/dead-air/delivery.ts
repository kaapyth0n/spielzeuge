import { speechAt } from './actors-voice'

type Cue = 'start' | 'boundary' | 'end' | 'error'
const now = () => performance.now() / 1000

// The stage has its own clock for breathing and eye contact. The mouth
// follows an independent, monotone line clock. Voices differ by OS. Some
// report only start/end or nothing at all, so the script never awaits them.
export class Delivery {
  private text = ''
  private order = 0
  private status: 'pending' | 'live' | 'done' | 'off' = 'off'
  private recording?: (phrase?: string) => number
  private queued = 0
  private start = 0
  private mark = 0
  private at = -1
  private line = ''
  private cursor = 0
  private seen = 0
  cancel() {
    this.recording = undefined
    this.order++
    this.status = 'off'
    this.text = ''
  }
  // The actual sample clock advances even if a throttled display drops frames.
  recorded(text: string, position: (phrase?: string) => number) {
    this.begin(text)('start', 0)
    this.recording = position
  }
  speaking(text?: string) {
    return this.status === 'live' && (text === undefined || this.text === text) && (!this.recording || this.recording() < 1)
  }
  // Background calls wait for a real sample clock. A device fallback
  // sometimes sends neither the start nor the end notification.
  busy(time = now()) {
    if (this.status === 'pending') return time - this.queued < 0.8
    return this.speaking() && (!!this.recording || time - this.start < 5 + this.text.length / 8)
  }
  begin(text: string, sent = now()) {
    this.recording = undefined
    const order = ++this.order
    this.text = text
    this.status = 'pending'
    this.queued = sent
    this.at = -1
    this.line = ''
    return (kind: Cue, charIndex: number, time = now()) => {
      if (order !== this.order || this.status === 'off' || this.status === 'done') return
      if (kind === 'error') {
        this.cancel()
        return
      }
      if (kind === 'end') {
        this.status = 'done'
        return
      }
      if (this.status === 'pending') {
        this.status = 'live'
        this.start = time
      }
      if (kind === 'boundary' && Number.isFinite(charIndex) && charIndex > this.at && charIndex <= text.length) {
        this.at = charIndex
        this.mark = time
      }
    }
  }
  take(text: string, elapsed: number, duration: number, time = now()) {
    const fallback = { speech: elapsed, voice: 1 }
    if (!text || this.status === 'off' || duration <= 0) return fallback
    const index = this.text.indexOf(text)
    if (index < 0) return fallback
    const shut = { speech: 0, voice: 0 }
    if (this.recording) {
      const progress = this.recording(text)
      if (progress < 0) return shut
      const fraction = Math.min(1, progress)
      return { speech: fraction * duration, voice: fraction < 1 ? 1 : 0 }
    }
    if (this.status === 'pending') return time - this.queued < 0.48 ? shut : fallback
    if (this.status === 'done' || this.at >= index + text.length) return { speech: duration, voice: 0 }
    // Off-screen narration can begin with the speaker's full name. Wait for
    // the first word of the subtitle, also when the first boundary is lost.
    const lead = Math.min(2.2, index * 0.073)
    const age = Math.max(0, time - this.start)
    if (this.at < index && age < lead + (this.at >= 0 ? 0.22 : 0)) return shut
    const delta = Math.min(0.25, Math.max(0, time - this.seen))
    const offset = this.at - index
    const target = offset < 0 ? age - lead : speechAt(text, offset) * duration + Math.max(0, time - this.mark)
    if (this.line !== text) {
      this.cursor = target
      this.line = text
    } else {
      // Ease into a word marker over several frames. Catch up without
      // re-playing an earlier syllable on late or duplicate notifications.
      this.cursor += Math.min(delta * 3, Math.max(0, (target - this.cursor - delta) * Math.min(1, delta * 15) + delta))
    }
    this.seen = time
    return { speech: Math.min(duration, this.cursor), voice: this.cursor >= duration ? 0 : 1 }
  }
}
export const delivery = new Delivery()
