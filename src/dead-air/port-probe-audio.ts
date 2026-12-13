import { rng } from './engine'
import { reception } from './port-probe-scan'
import { bus, tone } from './synth'
import type { Tide } from './tide'
import { sound } from './ui'

function tap(out: AudioNode, t: number, pan: number, amount: number, hollow = false) {
  const pitch = hollow ? 232 : 477
  tone(out, t, pitch * 1.48, 0.082, amount, { to: pitch, glide: 0.014, attack: 0.001, pan })
  tone(out, t, pitch * 0.68, 0.166, amount * 0.65, {
    to: pitch * 0.44,
    glide: 0.036,
    pan,
    attack: 0.002,
    wave: 'triangle',
  })
  tone(out, t, pitch * 2.7, 0.044, amount * 0.42, { pan, attack: 0.001 })
}
function bell(out: AudioNode, t: number, pan: number, amount: number) {
  for (const [pitch, k] of [
    [818, 1],
    [1219, 0.48],
    [2153, 0.21],
  ])
    tone(out, t, pitch, 0.57, amount * k, { attack: 0.001, pan })
}
function contact(out: AudioNode, t: number, pan = 0) {
  tone(out, t, 491, 0.035, 0.092, { to: 139, attack: 0.001, pan, wave: 'triangle' })
  tone(out, t + 0.027, 213, 0.073, 0.132, { to: 78, attack: 0.002, glide: 0.022, pan })
}
const scraps = new WeakMap<BaseAudioContext, AudioBuffer>()
function friction(out: AudioNode, t: number, rate: number) {
  const ctx = out.context
  let buffer = scraps.get(ctx)
  if (!buffer) {
    buffer = ctx.createBuffer(1, 4500, 16000)
    const data = buffer.getChannelData(0),
      rand = rng(1807)
    let low = 0
    for (let i = 0; i < data.length; i++) {
      const n = rand() * 2 - 1
      low += (n - low) * 0.24
      const x = i / data.length
      data[i] = low * Math.sin(x * Math.PI) ** 2 * (0.11 + 0.098 * Math.cos(x * 32))
    }
    scraps.set(ctx, buffer)
  }
  const src = ctx.createBufferSource()
  src.buffer = buffer
  src.playbackRate.value = rate
  src.connect(out)
  src.start(t)
}

// Fade an old response without severing the graph. WebKit stops advancing
// disconnected sources, including ones whose end event has been scheduled.
const last = new WeakMap<AudioNode, GainNode>()
export function clearAction(output: AudioNode) {
  const prior = last.get(output)
  if (!prior) return
  prior.gain.setTargetAtTime(0, output.context.currentTime, 0.006)
  last.delete(output)
}
export function actionSound(g: Tide, id: string, key = '') {
  const output = sound.output
  if (!output || document.hidden) return
  try {
    clearAction(output)
    const out = bus(output, 0.92)
    last.set(output, out)
    const t = out.context.currentTime
    const r = g.p.radio
    const playback = (offset: number) =>
      [...r.pattern].forEach((symbol, i) => {
        const at = t + offset + 0.423 * i
        if (symbol === '.') tap(out, at, 0.32, 0.176, true)
        else bell(out, at, 0.32, 0.113)
      })
    if (id === 'buoy' && r.pattern && (key === 'cut' || key === 'again' || !key)) {
      playback(0.09)
      return
    }
    if (key === 'knock' || key === 'ring') {
      const strike = (symbol: string, at: number, p: number, gain: number) =>
        symbol === '.' ? tap(out, at, p, gain, id === 'buoy') : bell(out, at, p, gain * 0.71)
      strike(key === 'knock' ? '.' : '-', t, -0.35, 0.17)
      if (id === 'buoy') {
        if (r.mistake) tone(out, t + 0.14, 214, 0.33, 0.109, { to: 85, glide: 0.16, wave: 'triangle' })
        else if (r.round === 2) bell(out, t + 0.45, 0.55, 0.09)
        else if (r.round === 1 && !r.taps.length) playback(0.58)
      }
      if (id === 'callbox' && key === 'knock' && !r.taps) contact(out, t + 0.15, 0.3)
      return
    }
    if (id === 'relay' || id === 'power') {
      contact(out, t, key === 'left' ? -0.65 : key === 'right' ? 0.65 : 0)
      if (id === 'relay' && !r.patch) {
        for (const offset of [0, 0.176])
          tone(out, t + offset, 376, 0.18, 0.084, { wave: 'triangle', to: 216, hold: 0.06 })
      } else if (key) tone(out, t + 0.048, 147, 0.32, 0.056, { to: 222, glide: 0.056, wave: 'triangle' })
      return
    }
    if (id === 'letter' || id === 'picture' || id === 'ticket') {
      friction(out, t, id === 'ticket' ? 1.21 : 0.85)
      if (key === 'stamp') tap(out, t + 0.12, 0, 0.129, true)
      return
    }
    if (id === 'tape' || id === 'mixer') {
      contact(out, t)
      friction(out, t + 0.03, 0.67)
      tone(out, t + 0.062, key === 'flip' ? 790 : 183, 0.283, 0.049, { to: key === 'flip' ? 123 : 758, glide: 0.197 })
      if (key === 'play' || key === 'sync')
        for (let i = 0; i < 3; i++) {
          tap(out, t + 0.17 + i * 0.32, -0.33, 0.102)
          if (key === 'sync') tap(out, t + 0.55 + i * 0.32, 0.47, 0.066, true)
        }
      return
    }
    if (id === 'cup' || id === 'jukebox') {
      contact(out, t, -0.2)
      if (id === 'cup') bell(out, t + 0.06, 0.23, 0.053)
      else if (key === 'play')
        for (const [i, pitch] of [440, 554.37, 659.26, 587.33].entries())
          tone(out, t + 0.12 + i * 0.143, pitch, 0.42, 0.072, { wave: 'triangle', pan: (i - 1.5) * 0.24, hold: 0.043 })
      return
    }
    if (id === 'callbox' || id === 'horn') {
      contact(out, t, 0.22)
      if (!key) tone(out, t + 0.053, 411, 0.192, 0.056, { hold: 0.12 })
      if (id === 'horn' && key === 'mute') tone(out, t + 0.013, 558, 0.193, 0.058, { to: 61, glide: 0.153 })
      return
    }
    if (id === 'buoy') {
      if (key === 'cut') contact(out, t)
      else bell(out, t, 0.11, 0.058)
      return
    }
    if (key === 'knocks' || key === 'game') for (let i = 0; i < 3; i++) tap(out, t + i * 0.32, -0.24, 0.088)
  } catch {
    // An interrupted Web Audio context never blocks an interaction.
  }
}

// Feed the existing rain source into a narrow FM hiss band. No additional
// long-lived oscillator or timer. Optional stereo follows the antenna axis.
export function receiverAudio(out: AudioNode, noise: AudioBufferSourceNode) {
  const ctx = out.context
  const hiss = ctx.createBiquadFilter()
  hiss.type = 'bandpass'
  hiss.Q.value = 1.86
  const feed = bus(out, 0)
  noise.connect(hiss).connect(feed)
  let direct = -1,
    reflection = -1,
    oldFreq = -1,
    oldLoad = 0
  let locked = false,
    enabled = false
  // Only trigger a strike once, including at the frame boundary and on
  // slower mobile devices. Respect the same 380 ms delay as the scope.
  function strike(at: number, t: number, pan: number, strength: number, echo: boolean) {
    const lookAhead = 0.043
    const cycle = Math.floor((at + lookAhead) / 2.46),
      phase = at + lookAhead - cycle * 2.46
    const i = Math.floor(phase / 0.32),
      key = cycle * 3 + i
    if (i > 2 || phase - i * 0.32 > 0.143 || key === (echo ? reflection : direct)) return
    if (echo) reflection = key
    else direct = key
    if (strength > 0.023)
      tap(
        out,
        t + Math.max(0, lookAhead - phase + i * 0.32),
        pan * 0.89,
        Math.sqrt(strength) * (echo ? 0.118 : 0.194),
        echo
      )
  }
  return (g: Tide, t: number) => {
    const { p } = g,
      r = p.radio
    if (!r.on || p.room || p.below) {
      if (enabled) feed.gain.setTargetAtTime(0, t, 0.019)
      enabled = locked = false
      return
    }
    const s = reception(g)
    const level = 0.058 + 0.145 * s.noise - 0.031 * s.signal
    const tuning = oldFreq !== r.freq && enabled
    feed.gain.setTargetAtTime(level + (tuning ? 0.23 : 0), t, 0.022)
    hiss.frequency.setTargetAtTime(1390 + 27 * (r.freq - 880), t, 0.024)
    if (tuning) tone(out, t, 392 + (r.freq - 880) * 7, 0.031, 0.024, { to: 293, pan: s.directPan * 0.33 })
    if (enabled && r.loadUntil > p.clock && r.loadUntil !== oldLoad) {
      tone(out, t, 325, 0.5, 0.093, { to: 932, glide: 0.158, pan: s.directPan, hold: 0.059 })
      tone(out, t + 0.145, 923, 0.336, 0.043, { pan: s.directPan * 0.45 })
    }
    strike(p.clock, t, s.directPan, s.signal, false)
    strike(p.clock - 0.38, t, s.echoPan, s.echo, true)
    if (!locked && r.lock >= 0.99) {
      tone(out, t, 659, 0.126, 0.041, { pan: s.directPan })
      tone(out, t + 0.066, 988, 0.188, 0.036, { pan: s.directPan })
    }
    enabled = true
    locked = r.lock >= 0.99
    oldFreq = r.freq
    oldLoad = r.loadUntil
  }
}
