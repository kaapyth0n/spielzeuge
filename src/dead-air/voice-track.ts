import type { Lang } from './engine'
import { delivery } from './delivery'
import { takes, type TakeId } from './first-light-lines'
import type { Synth } from './synth'

export type Reading = {
  onStart?: (duration: number) => void
  channel?: 'clear' | 'phone' | 'water'
}

const library = new Map<string, Promise<AudioBuffer | undefined>>()
let active: AudioBufferSourceNode | undefined
let voiceBus: GainNode | undefined
let playing: TakeId | undefined
let ends = 0
export function timeLeft(id: TakeId) {
  return active && playing === id ? Math.max(0, ends - active.context.currentTime) : 0
}

function load(id: TakeId, lang: Lang, context: BaseAudioContext) {
  const url = '/dead-air/voices/' + lang + '/' + id + '.mp3'
  const prior = library.get(url)
  if (prior) return prior
  // Only keep one small working set, including when a language is changed.
  if (library.size >= 24) library.delete(library.keys().next().value!)
  const pending = (async () => {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 5200)
    try {
      const response = await fetch(url, { signal: controller.signal })
      if (!response.ok) return
      return await context.decodeAudioData(await response.arrayBuffer())
    } catch {
      return
    } finally {
      clearTimeout(timeout)
    }
  })()
  library.set(url, pending)
  void pending.then((buffer) => {
    if (!buffer && library.get(url) === pending) library.delete(url)
  })
  return pending
}

export function prepareDialogue(sound: Synth, lang: Lang, ...ids: TakeId[]) {
  const ctx = sound.dialogueOutput?.context
  if (ctx && sound.speech) for (const id of ids) void load(id, lang, ctx)
}

export function stopRecording() {
  const last = active
  active = undefined
  try {
    if (last) {
      last.onended = null
      last.stop()
      last.disconnect()
    }
    voiceBus?.disconnect()
  } catch {
    /* The output may have been closed by the OS. */
  }
  voiceBus = undefined
}

export const recordedLine = (text: string, lang: Lang) => takes.find((part) => part[lang] === text)?.id

export async function playRecording(
  id: TakeId,
  text: string,
  lang: Lang,
  sound: Synth,
  reading: Reading | undefined,
  current: () => boolean,
  fallback: () => void
) {
  const out = sound.dialogueOutput
  if (!out) return fallback()
  const ctx = out.context
  let cutoff: ReturnType<typeof setTimeout> | undefined
  try {
    // Do not let a stalled download speak after the line has passed.
    const buffer = await Promise.race([
      load(id, lang, ctx),
      new Promise<undefined>((done) => {
        cutoff = setTimeout(() => done(undefined), 1400)
      }),
    ])
    if (!current()) return
    if (!buffer || ctx.state !== 'running' || out !== sound.dialogueOutput) return fallback()
    const src = ctx.createBufferSource()
    const gain = ctx.createGain()
    src.buffer = buffer
    const channel = reading?.channel
    gain.gain.value = 1.72
    if (channel === 'phone' || channel === 'water') {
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
    } else src.connect(gain)
    gain.connect(out)
    active = src
    voiceBus = gain
    const start = ctx.currentTime
    playing = id
    ends = start + buffer.duration
    src.onended = () => {
      if (active !== src) return
      active = undefined
      if (current()) sound.narration(false)
    }
    src.start(start)
    delivery.recorded(text, () => (ctx.currentTime - start) / buffer.duration)
    sound.narration(true)
    reading?.onStart?.(buffer.duration)
  } catch {
    if (current()) {
      stopRecording()
      fallback()
    }
  } finally {
    clearTimeout(cutoff)
  }
}
