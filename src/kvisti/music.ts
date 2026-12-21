export const tunes = ['plaza', 'lanterns', 'skies', 'seashell'] as const
export type Tune = (typeof tunes)[number]
export const mixDefaults = { voice: 48, music: 24, effects: 72, radio: 75 }
export type Channel = keyof typeof mixDefaults
const mixKey = 'spielzeuge.kvisti.mix.1'
export function preferences() {
  const mix: { levels: typeof mixDefaults; pick: Tune | 'auto' } = { levels: { ...mixDefaults }, pick: 'auto' }
  try {
    const old = JSON.parse(localStorage.getItem(mixKey) || 'null')
    if (old) {
      if (tunes.includes(old.pick)) mix.pick = old.pick
      for (const field of Object.keys(mix.levels) as Channel[]) {
        const v = old.levels?.[field]
        if (Number.isFinite(v) && v >= 0 && v <= 100) mix.levels[field] = Math.round(v)
      }
    }
  } catch {}
  return mix
}
export function keepMix(mix: ReturnType<typeof preferences>) {
  try {
    localStorage.setItem(mixKey, JSON.stringify(mix))
  } catch {}
}

// A single streaming element keeps long tracks out of decoded-buffer memory
// and reuses the element unlocked by the first completed touch.
export function score(mix: ReturnType<typeof preferences>) {
  let element: HTMLAudioElement | undefined, gain: GainNode | undefined
  let scene: Tune = 'plaza',
    current: Tune | undefined,
    playing = false
  const heads = new Map<Tune, number>()
  let live = false,
    muted = false,
    serial = 0
  function stop() {
    ++serial
    playing = false
    if (element) element.pause()
    if (gain) {
      gain.gain.cancelScheduledValues(gain.context.currentTime)
      gain.gain.value = 0
    }
  }
  function balance() {
    if (!gain) return
    const t = gain.context.currentTime
    gain.gain.cancelScheduledValues(t)
    gain.gain.setTargetAtTime(muted || document.hidden ? 0 : mix.levels.music / 135, t, 0.046)
  }
  function play() {
    if (muted || document.hidden || !mix.levels.music || !live) return stop()
    if (!element || !gain) return
    const song = mix.pick === 'auto' ? scene : mix.pick
    if (current !== song) {
      if (current && element.currentTime > 0) heads.set(current, element.currentTime)
      stop()
      current = song
      element.src = '/kvisti/music/' + song + '.mp3'
      const head = heads.get(song) || 0
      if (head)
        try {
          element.currentTime = head
        } catch {}
    }
    balance()
    if (!element.paused || playing) return
    playing = true
    const turn = ++serial
    try {
      void element
        .play()
        .catch(() => {})
        .finally(() => {
          if (turn === serial) playing = false
        })
    } catch {
      playing = false
    }
  }
  function start(c: AudioContext) {
    live = true
    if (!element) {
      const audio = new Audio()
      audio.loop = true
      audio.preload = 'none'
      const bus = c.createGain()
      bus.gain.value = 0
      c.createMediaElementSource(audio).connect(bus).connect(c.destination)
      element = audio
      gain = bus
      audio.addEventListener('error', () => {
        current = undefined
        playing = false
      })
    }
    play()
  }
  return {
    start,
    play,
    stop,
    mute(on: boolean) {
      muted = on
      if (on) stop()
      else play()
    },
    scene(tune: Tune) {
      if (scene !== tune) {
        scene = tune
        play()
      }
    },
    get active() {
      return mix.pick === 'auto' ? scene : mix.pick
    },
    destroy() {
      stop()
      live = false
      if (element) {
        element.removeAttribute('src')
        element.load()
      }
      gain?.disconnect()
    },
  }
}
