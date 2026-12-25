// Runs in the page before the game. Time stands still until the camera asks for
// the next frame, so a slow screenshot never costs a frame of the game.
// `advance(ms)` moves every clock the game knows: timers, animation frames, CSS
// animations, and an offline sound card that is rendered step by step.
{
  const real = {
    raf: window.requestAnimationFrame.bind(window),
    timeout: window.setTimeout.bind(window),
    Offline: window.OfflineAudioContext,
    now: performance.now.bind(performance),
  }
  let now = 1000
  let ids = 1
  const timers = new Map()
  let frames = new Map()
  performance.now = () => now
  Date.now = () => 1766620800000 + now
  window.setTimeout = (run, ms = 0, ...args) => (timers.set(ids, { at: now + Math.max(0, +ms || 0), run, args }), ids++)
  window.setInterval = (run, ms = 0, ...args) => (timers.set(ids, { at: now + Math.max(1, +ms || 0), every: Math.max(1, +ms || 0), run, args }), ids++)
  window.clearTimeout = window.clearInterval = (id) => void timers.delete(id)
  window.requestAnimationFrame = (run) => (frames.set(ids, run), ids++)
  window.cancelAnimationFrame = (id) => void frames.delete(id)
  document.hasFocus = () => true
  // The same dice for every take.
  let seed = 20261225
  Math.random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646

  // Nothing may start while a file is still on its way.
  let waiting = 0
  const busy = (p) => {
    waiting++
    const done = () => void waiting--
    p.then(done, done)
    return p
  }
  const get = window.fetch.bind(window)
  window.fetch = (...a) => busy(get(...a))
  const decode = HTMLImageElement.prototype.decode
  HTMLImageElement.prototype.decode = function () {
    return busy(decode.call(this))
  }

  // --- the sound card ---------------------------------------------------------
  const RATE = 48000
  const suspend = real.Offline.prototype.suspend
  const resume = real.Offline.prototype.resume
  const decodeAudio = BaseAudioContext.prototype.decodeAudioData
  let card, reel, played = 0
  window.AudioContext = function () {
    card = new real.Offline(2, RATE * (window.reelSeconds ?? 120), RATE)
    Object.defineProperty(card, 'state', { get: () => 'running' })
    card.resume = card.suspend = card.close = async () => {}
    card.decodeAudioData = (b) => busy(decodeAudio.call(card, b))
    // A streamed song cannot play here. Its clock still drives the lights.
    card.createMediaElementSource = () => card.createGain()
    const first = suspend.call(card, 0)
    reel = card.startRendering()
    window.cardReady = first
    return card
  }
  window.Audio = function (src) {
    const from = now
    return {
      src, paused: false, readyState: 4, error: null, loop: true, play: async () => {}, pause() {}, load() {}, removeAttribute() {},
      get currentTime() {
        return Math.max(0.001, (now - from) / 1000)
      },
    }
  }
  async function sound(ms) {
    if (!card) return
    await window.cardReady
    played += ms / 1000
    if (played >= card.length / RATE) throw new Error('The tape is too short')
    const next = suspend.call(card, played)
    void resume.call(card)
    await next
  }
  window.tape = () => played
  // Everything that was heard, as 16 bit stereo.
  window.recording = async () => {
    void resume.call(card)
    const heard = await reel
    const n = Math.round(played * RATE)
    const out = new Int16Array(n * 2)
    for (const c of [0, 1]) {
      const d = heard.getChannelData(c)
      for (let i = 0; i < n; i++) out[i * 2 + c] = Math.max(-1, Math.min(1, d[i])) * 32767
    }
    let text = ''
    const bytes = new Uint8Array(out.buffer)
    for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768))
    return btoa(text)
  }

  // --- CSS --------------------------------------------------------------------
  const born = new WeakMap()
  function styles() {
    for (const a of document.getAnimations()) {
      if (!born.has(a)) {
        born.set(a, now)
        a.pause()
      }
      const at = now - born.get(a)
      const end = a.effect?.getComputedTiming().endTime ?? 0
      if (at >= end && Number.isFinite(end)) a.finish()
      else a.currentTime = at
    }
  }

  const breath = () => new Promise((done) => real.timeout(done, 0))
  window.settle = async () => {
    for (let calm = 0; calm < 2; ) {
      await breath()
      calm = waiting ? 0 : calm + 1
    }
  }
  window.advance = async (ms) => {
    const goal = now + ms
    for (;;) {
      const due = [...timers].filter(([, t]) => t.at <= goal).sort((a, b) => a[1].at - b[1].at || a[0] - b[0])[0]
      if (!due) break
      const [id, t] = due
      now = Math.max(now, t.at)
      if (t.every) t.at += t.every
      else timers.delete(id)
      t.run(...t.args)
      // What waited for this timer runs before the next one.
      await Promise.resolve()
    }
    now = goal
    await sound(ms)
    await window.settle()
    const all = frames
    frames = new Map()
    for (const run of all.values()) run(now)
    styles()
    await window.settle()
  }
  window.clock = () => now
  window.painted = () => new Promise((done) => real.raf(() => real.raf(done)))
}
