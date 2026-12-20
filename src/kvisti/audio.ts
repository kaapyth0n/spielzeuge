import { ToySpeech } from '../speech.ts'
import type { Lang } from '../languages.ts'
import { lines, takes, type Cue } from './voice-lines.ts'

const key = 'spielzeuge.kvisti.mute'
const jingles: Record<string, number[]> = {
  ok: [660, 880, 1320],
  jump: [350, 620],
  back: [420, 330],
  win: [523, 660, 784, 1046, 1320],
  wedding: [784, 659, 523, 659, 784, 1046],
  fish: [490, 710, 440],
  tap: [635],
  sleep: [523, 659, 784, 659, 523],
}
export function audio(lang: () => Lang) {
  let mute = false
  try {
    mute = localStorage.getItem(key) === '1'
  } catch {
    /* session only */
  }
  const speech = new ToySpeech({ game: 'kvisti', takes })
  let ctx: AudioContext | undefined, bus: GainNode | undefined
  function stop() {
    speech.silence()
    bus?.disconnect()
    bus = undefined
  }
  function fx(name: string) {
    if (mute || document.hidden) return
    try {
      const c = (ctx ??= new AudioContext())
      if (c.state === 'suspended') void c.resume().catch(() => {})
      if (!bus) {
        bus = c.createGain()
        bus.connect(c.destination)
      }
      const notes = jingles[name] || jingles.tap
      notes.forEach((f, i) => {
        const tone = c.createOscillator(),
          gain = c.createGain()
        const soft = name === 'sleep' || name === 'wedding'
        const start = c.currentTime + i * (soft ? 0.24 : 0.085)
        tone.frequency.value = f
        tone.type = name === 'jump' ? 'triangle' : 'sine'
        if (name === 'jump') tone.frequency.linearRampToValueAtTime(f * 1.25, start + 0.08)
        gain.gain.setValueAtTime(0, start)
        gain.gain.linearRampToValueAtTime(0.043, start + 0.009)
        gain.gain.exponentialRampToValueAtTime(0.0001, start + (soft ? 0.75 : 0.28))
        tone.connect(gain)
        gain.connect(bus!)
        tone.start(start)
        tone.stop(start + (soft ? 0.78 : 0.3))
      })
    } catch {
      /* visual feedback is independent */
    }
  }
  return {
    fx,
    stop,
    get muted() {
      return mute
    },
    toggle() {
      mute = !mute
      if (mute) stop()
      else fx('ok')
      try {
        localStorage.setItem(key, mute ? '1' : '0')
      } catch {}
    },
    speak(cue: Cue | undefined, label?: string) {
      if (mute || document.hidden || (!cue && !label)) return
      speech.prime()
      speech.speak(cue ? lines[cue] : label!, lang(), 0.88)
    },
    destroy() {
      stop()
      speech.destroy()
      void ctx?.close().catch(() => {})
    },
  }
}
