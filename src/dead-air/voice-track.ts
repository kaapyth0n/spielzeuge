import { VoiceTrack } from '../voice-track'
import type { Lang } from './engine'
import { delivery } from './delivery'
import { recordedLine, type ClipId } from './voice-plan'
import type { TakeId } from './voice-lines'
import type { Synth } from './synth'
export { recordedLine } from './voice-plan'

export type Reading = {
  clips?: readonly ClipId[]
  speaker?: string
  onStart?: (duration: number) => void
  onEnd?: () => void
  channel?: 'clear' | 'phone' | 'water'
}

// A returning player can still be controlled by the previous service worker.
// Change this revision when replacing a take under an existing ID.
const track = new VoiceTrack('dead-air', '2')
export const timeLeft = (id: TakeId) => track.timeLeft(id)
export const pendingLine = (id?: TakeId) => track.pendingLine(id)
export const holdsLine = (id: TakeId) => track.holdsLine(id)
export const stopRecording = () => track.stop()

export function prepareDialogue(sound: Synth, lang: Lang, ...ids: ClipId[]) {
  const ctx = sound.dialogueOutput?.context
  if (ctx && sound.speech) track.prepare(ctx, lang, ...ids)
}

export function playRecording(
  ids: readonly ClipId[],
  text: string,
  lang: Lang,
  sound: Synth,
  reading: Reading | undefined,
  current: () => boolean,
  fallback: () => void
) {
  const out = sound.dialogueOutput
  return track.play(ids, lang, out, {
    loadTimeoutMs: ids.length > 1 ? 4800 : 2800,
    // On return the first caption can be ready before WebKit has
    // restarted the audio clock. Keep it pending through a second tap.
    wakeTimeoutMs: 1600,
    // Keep individual characters in explicitly spelled invitation codes
    // separate. Only tighten a quantity, e.g. “five hundred thirty-seven credits”.
    join: (a, b) => !reading?.clips && a.startsWith('number-') && /^(number-|unit-|gap-plus-)/.test(b),
    current: () => current() && out === sound.dialogueOutput,
    fallback,
    volume: 1.72,
    connect(src, gain) {
      const ctx = src.context
      const channel = reading?.channel
      if (channel !== 'phone' && channel !== 'water') {
        src.connect(gain)
        return
      }
      const radio = ctx.createBiquadFilter(),
        treble = ctx.createBiquadFilter()
      radio.type = 'highpass'
      radio.frequency.value = channel === 'phone' ? 235 : 165
      treble.type = 'lowpass'
      treble.frequency.value = channel === 'phone' ? 4450 : 3310
      src.connect(radio).connect(treble).connect(gain)
      if (channel === 'water') {
        const echo = ctx.createDelay(0.4),
          send = ctx.createGain()
        echo.delayTime.value = 0.163
        send.gain.value = 0.18
        treble.connect(echo).connect(send).connect(gain)
      }
    },
    onStart(duration, progress) {
      delivery.recorded(text, (phrase) => {
        if (ids.length > 1 && phrase && phrase !== text) {
          const part = recordedLine(phrase, lang)
          const i = part ? ids.indexOf(part) : -1
          if (i >= 0) return progress(i)
        }
        return progress()
      })
      sound.narration(
        true,
        ids.some((id) => id.startsWith('convoy-')),
        duration
      )
      reading?.onStart?.(duration)
    },
    onEnd() {
      sound.narration(false)
      reading?.onEnd?.()
    },
  })
}
