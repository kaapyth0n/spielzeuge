import type { Tide } from './tide'
import { tone, bus } from './synth'
import { clamp } from './port'
import type { Fx } from './engine'
import { release } from './quay-types'

const heard = new WeakSet<object>()
// Cues use simulation timestamps, never wall-clock timers. This also drains
// events on muted devices so that unmuting can't replay a stale impact.
export function endMix(g: Tide, fx: (id: Fx) => void, duck: (seconds: number) => void) {
  for (const e of g.events) {
    if (g.p.clock - e.time > 0.2 || heard.has(e)) continue
    heard.add(e)
    if (e.kind === 'win' || e.kind === 'fail') {
      fx('knockout')
      if (e.kind === 'fail') duck(release.rescue)
      else if (e.pack === 3) duck(release.blast)
    } else if (e.kind === 'clatter') fx('slag')
    else if (e.kind === 'rupture' || e.kind === 'reactor' || e.kind === 'splash') fx(e.kind)
  }
}

export function yard(out: AudioNode, texture: AudioBuffer) {
  const ctx = out.context
  const seen = new WeakSet<object>()
  let airborne = false,
    previous = '',
    alarm = -1,
    lastWind = -1,
    lastStep = -1
  // A short, filtered piece of the shared stereo surf supplies cloth, shoe
  // scuffs and the grit at the front of a hydraulic impact.
  function rush(t: number, volume: number, duration: number, pan: number, start: number, end: number) {
    const buffer = ctx.createBufferSource()
    buffer.buffer = texture
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(start, t)
    filter.frequency.exponentialRampToValueAtTime(end, t + duration)
    filter.Q.value = 1.6
    const gain = bus(out, 0, pan)
    gain.gain.setValueAtTime(0, t)
    gain.gain.linearRampToValueAtTime(volume, t + duration * 0.17)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
    buffer.connect(filter).connect(gain)
    buffer.start(t, (t * 0.61) % 1.3, duration)
  }
  return (g: Tide, t: number) => {
    const { p, leap: l, battle: b } = g
    if (l.air !== airborne) {
      airborne = l.air
      if (airborne && l.vy > 0) {
        rush(t, 0.29, 0.26, 0, 360, 2260)
        tone(out, t, 104, 0.14, 0.077, { wave: 'triangle', to: 207 })
      } else if (!airborne) {
        const on = l.deck >= 0
        rush(t, on ? 0.45 : 0.31, 0.22, 0, on ? 2250 : 970, 169)
        tone(out, t, on ? 211 : 143, 0.21, 0.115, { to: 57, glide: 0.072 })
        if (on) tone(out, t + 0.059, [329.63, 493.88, 659.26][l.deck % 3], 0.47, 0.051, { wave: 'triangle' })
      }
    }
    for (const e of g.events) {
      if (p.clock - e.time > 0.13 || seen.has(e)) continue
      seen.add(e)
      const pan = clamp(((e.x - p.x) * Math.cos(p.bearing) + (e.z - p.z) * Math.sin(p.bearing)) / 4, -0.78, 0.78)
      if (b.outcome && (e.kind === 'hit' || e.kind === 'hurt')) continue
      if (e.kind === 'splash') {
        // A pair of descending lock relays, then the motor settles in tune.
        for (const [i, f] of [392, 294, 196].entries())
          tone(out, t + 0.21 + i * 0.108, f, 0.41, 0.054, {
            wave: 'triangle',
            to: f * 1.012,
            pan: i === 0 ? -0.44 : 0.32,
          })
        tone(out, t + 0.29, 58, 0.93, 0.079, { wave: 'sawtooth', to: 98, attack: 0.083, cut: 170, endCut: 340 })
      } else if (e.kind === 'slam' || e.kind === 'wave') {
        rush(t, 0.67, 0.67, pan, 2211, 144)
        tone(out, t, 116, 0.68, 0.217, { to: 31, glide: 0.17, hold: 0.084, wave: 'triangle', pan })
        for (const [i, f] of [332, 558, 816].entries()) tone(out, t + i * 0.033, f, 0.5, 0.045, { to: f * 0.77, pan })
      } else if (e.kind === 'parry' || e.kind === 'break' || e.kind === 'block') {
        rush(t, 0.41, 0.15, pan, 4800, 270)
        for (const [i, f] of [655, 877, 1460, 1984].entries())
          tone(out, t + 0.012 * i, f, e.kind === 'block' ? 0.12 : 0.41, 0.087 / (1 + i * 0.7), { to: f * 0.94, pan })
      } else if (e.kind === 'hit' || e.kind === 'hurt') {
        const wound = e.kind === 'hurt'
        const strength = clamp(e.amount / 37, 0.33, 1)
        rush(t, 0.36 + strength * 0.38, 0.17, pan, 3900, 244)
        tone(out, t, 224 - strength * 60, 0.22, 0.21, { to: wound ? 27 : 52, glide: 0.118, wave: 'triangle', pan })
        tone(out, t + 0.009, wound ? 151 : 107, 0.105, 0.093, { to: 54, glide: 0.04, pan })
      } else if (e.kind === 'charge') tone(out, t, 166, 0.61, 0.077, { to: 664, attack: 0.06, hold: 0.35, pan })
      else if (e.kind === 'dodge') rush(t, 0.48, 0.29, pan, 2522, 212)
    }
    if (!b.active) {
      previous = ''
      return
    }
    const h = b.hero
    if (['jab', 'cross', 'kick', 'heavy', 'sweep'].includes(h.move) && previous !== h.move && t - lastWind > 0.085) {
      rush(t, 0.36, 0.19, h.side * 0.2, 267, 1661)
      lastWind = t
    }
    previous = h.move
    const q = b.threats.find((q) => q.eta > 0.12 && q.eta < 0.31 && !q.live)
    if (q && t - alarm > 0.32) {
      const pan = clamp(((q.x - p.x) * Math.cos(p.bearing) + (q.z - p.z) * Math.sin(p.bearing)) / 4, -0.8, 0.8)
      tone(out, t, 392, 0.16, 0.056, { to: q.kind === 'sweep' ? 989 : 543, wave: 'triangle', pan })
      alarm = t
    }
    if (b.pack === 3 && t - lastStep > 1.92) {
      const freq = b.boss.phase === 'wake' ? 68 : 48
      for (const side of [-1, 1]) {
        tone(out, t + 0.008 * side, freq + side, 0.99, 0.081, {
          attack: 0.093,
          hold: 0.34,
          to: freq * 1.14,
          wave: 'sawtooth',
          pan: side * 0.39,
          cut: 324,
          endCut: 71,
        })
      }
      lastStep = t
    }
  }
}
