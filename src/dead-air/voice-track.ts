import { VoiceTrack } from '../voice-track'
import type { Lang } from './engine'
import { delivery } from './delivery'
import { takes, type TakeId } from './voice-lines'
import type { Synth } from './synth'

export type Reading = {
  onStart?: (duration: number) => void
  onEnd?: () => void
  channel?: 'clear' | 'phone' | 'water'
}

const track = new VoiceTrack('dead-air')
export const timeLeft = (id: TakeId) => track.timeLeft(id)
export const pendingLine = (id?: TakeId) => track.pendingLine(id)
export const stopRecording = () => track.stop()
export const recordedLine = (text: string, lang: Lang) => takes.find((part) => part[lang] === text)?.id

export function prepareDialogue(sound: Synth, lang: Lang, ...ids: TakeId[]) {
  const ctx = sound.dialogueOutput?.context
  if (ctx && sound.speech) track.prepare(ctx, lang, ...ids)
}

export function playRecording(
  id: TakeId,
  text: string,
  lang: Lang,
  sound: Synth,
  reading: Reading | undefined,
  current: () => boolean,
  fallback: () => void
) {
  const out = sound.dialogueOutput
  return track.play(id, lang, out, {
    loadTimeoutMs: 2800,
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
      delivery.recorded(text, progress)
      sound.narration(true, id.startsWith('convoy-'))
      reading?.onStart?.(duration)
    },
    onEnd() {
      sound.narration(false)
      reading?.onEnd?.()
    },
  })
}
