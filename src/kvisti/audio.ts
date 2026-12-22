import { preferences, keepMix, score, tunes, type Channel, type Tune } from './music.ts'
import { ToySpeech } from '../speech.ts'
import type { Lang } from '../languages.ts'
import { lines, takes, type Cue } from './voice-lines.ts'

const key = 'spielzeuge.kvisti.mute'
const jingles: Record<string, number[]> = {
  bubble: [413, 590, 812, 1017],
  twinkle: [784, 987.77, 1174.66, 1568],
  note0: [261.63],
  note1: [293.66],
  note2: [329.63],
  note3: [349.23],
  note4: [392],
  note5: [440],
  note6: [493.88],
  note7: [523.25],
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
  let mute = false,
    measuring = false
  try {
    mute = localStorage.getItem(key) === '1'
  } catch {
    /* session only */
  }
  const mix = preferences()
  const music = score(mix)
  music.mute(mute)
  const speech = new ToySpeech({ game: 'kvisti', takes })
  speech.setLevel(mix.levels.voice / 100)
  let ctx: AudioContext | undefined, bus: GainNode | undefined
  function stop() {
    speech.silence()
    bus?.disconnect()
    bus = undefined
  }
  function wake() {
    if (mute || measuring || document.hidden) return
    try {
      const c = (ctx ??= new AudioContext())
      if (c.state === 'suspended' || String(c.state) === 'interrupted') void c.resume().catch(() => {})
      try {
        music.start(c)
      } catch {}
      return c
    } catch {
      return
    }
  }
  function fx(name: string) {
    if (mute || document.hidden) return
    try {
      const c = wake()
      if (!c || !mix.levels.effects) return
      if (!bus) {
        bus = c.createGain()
        bus.gain.value = mix.levels.effects / 72
        bus.connect(c.destination)
      }
      const notes = jingles[name] || jingles.tap
      notes.forEach((f, i) => {
        const tone = c.createOscillator(),
          gain = c.createGain()
        const soft = name === 'sleep' || name === 'wedding' || name.startsWith('note')
        const start = c.currentTime + i * (soft ? 0.24 : 0.085)
        tone.frequency.value = f
        tone.type = name === 'jump' ? 'triangle' : 'sine'
        if (name === 'bubble') tone.frequency.exponentialRampToValueAtTime(f * 1.72, start + 0.087)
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
    measure(enabled: boolean) {
      measuring = enabled
      if (enabled) stop()
      music.mute(mute || measuring)
    },
    stop,
    wake,
    mix,
    music,
    hush() {
      stop()
      music.stop()
    },
    set(channel: Channel, n: number) {
      if (!Object.hasOwn(mix.levels, channel) || !Number.isFinite(n)) return
      const value = (mix.levels[channel] = Math.max(0, Math.min(100, n)))
      if (channel === 'voice') speech.setLevel(value / 100)
      if (channel === 'music') music.play()
      if (channel === 'effects' && bus) bus.gain.setTargetAtTime(value / 72, bus.context.currentTime, 0.01)
      keepMix(mix)
    },
    choose(tune: Tune | 'auto') {
      if (tune !== 'auto' && !tunes.includes(tune)) return
      mix.pick = tune
      keepMix(mix)
      music.play()
    },
    get muted() {
      return mute
    },
    toggle() {
      mute = !mute
      music.mute(mute)
      if (mute) stop()
      else fx('ok')
      try {
        localStorage.setItem(key, mute ? '1' : '0')
      } catch {}
    },
    speak(cue: Cue | undefined, label?: string) {
      if (mute || measuring || document.hidden || !mix.levels.voice || (!cue && !label)) return
      speech.prime()
      speech.speak(cue ? lines[cue] : label!, lang(), 1)
    },
    destroy() {
      stop()
      speech.destroy()
      music.destroy()
      void ctx?.close().catch(() => {})
    },
  }
}
