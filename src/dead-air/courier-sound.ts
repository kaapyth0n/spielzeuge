import { set } from './motor-voice'
import { dist, sites } from './port'
import { tone } from './synth'
import type { Tide } from './tide'

// Three fragments over F#m9, Dmaj7 and A6. The cook's first two notes
// come back as a full phrase in the studio and by the diner window.
const tune = [
  [73, 76, 0, 73, 0, 69, 68, 69],
  [0, 0, 64, 66, 0, 0, 69, 71],
  [73, 76, 0, 80, 0, 78, 76, 73],
  [71, 0, 0, 69, 0, 0, 0, 0],
]
const harmony = [
  [42, 57, 61, 68],
  [38, 54, 57, 61],
  [45, 56, 61, 66],
  [40, 56, 59, 66],
]
const f = (n: number) => 440 * 2 ** ((n - 69) / 12)
export function songAt(g: Tide) {
  const p = g.p
  if (
    !(p.packages & 4) ||
    p.job >= 0 ||
    p.below ||
    p.room ||
    p.escort >= 0 ||
    p.out >= 0 ||
    p.radio.on ||
    g.battle.active ||
    g.battle.outcome ||
    g.loft.active
  )
    return false
  const r = g.lastDelivery
  return !!(r && r.job === 2 && r.status === 'win' && p.clock < r.until + 2) || (!p.ride && dist(p, sites[9]) < 11)
}

function chime(out: AudioNode, t: number, pan: number, step: number) {
  const note = [76, 80, 83][step % 3]
  for (const [ratio, gain] of [
    [1, 0.055],
    [2.006, 0.019],
    [4.17, 0.007],
  ])
    tone(out, t, f(note) * ratio, 1.24, gain, { pan, attack: 0.007 })
  tone(out, t + 0.147, f(note) * 0.5, 0.87, 0.033, { pan: -pan, attack: 0.017 })
}
function motor(out: AudioNode, t: number, pan: number) {
  tone(out, t, 224, 0.16, 0.045, { to: 76, glide: 0.047, pan, wave: 'triangle' })
  for (const hz of [98, 100.7, 196.4])
    tone(out, t + 0.035, hz * 0.74, 2.64, hz > 190 ? 0.022 : 0.037, {
      to: hz,
      glide: 0.3,
      wave: 'triangle',
      attack: 0.26,
      hold: 1.18,
      cut: 390,
      pan,
    })
}

function hook(out: AudioNode, t: number, tick: number) {
  const bar = Math.floor(tick / 8) % 4
  const step = tick % 8,
    chord = harmony[bar]
  if (step === 0)
    for (const [i, n] of chord.entries()) {
      tone(out, t + 0.014 * i, f(n), 2.34, i ? 0.049 : 0.123, {
        wave: 'triangle',
        cut: 1450,
        endCut: 510,
        attack: 0.084,
        hold: 1.03,
        pan: i % 2 ? 0.38 : -0.33,
      })
    }
  const pluck = f(chord[1 + (tick % 3)])
  tone(out, t + 0.012, pluck * 2, 0.34, 0.028, {
    wave: 'triangle',
    pan: step % 2 ? 0.5 : -0.5,
    attack: 0.013,
    cut: 1250,
  })
  const n = tune[bar][step]
  if (n) {
    const hz = f(n)
    tone(out, t, hz, 0.79, 0.099, { wave: 'triangle', cut: 1650, attack: 0.029, hold: 0.132, vibrato: true })
    tone(out, t + 0.01, hz * 1.003, 0.71, 0.044, { attack: 0.033, hold: 0.097, pan: 0.14 })
    tone(out, t + 0.37, hz, 0.53, 0.029, { attack: 0.04, pan: -0.41 })
  }
}
// Handoffs are one-shots. Reopening the map must not repeat them.
const played = new WeakMap<Tide, Tide['lastHandoff']>()
export function courierSound(streets: AudioNode, score?: GainNode) {
  let next = 0,
    tick = 0,
    bell = 0
  return (g: Tide, t: number, reprise = false) => {
    const p = g.p
    const h = g.lastHandoff
    if (h && h !== played.get(g)) {
      played.set(g, h)
      if (h.until - p.clock > 1.18) {
        if (h.job === 0 && h.move === 2) motor(streets, t, -0.31)
        if (h.job === 1) chime(streets, t, 0.34, h.move - 1)
        if (h.job === 2 && h.move < 3) {
          const start = h.move === 1 ? 0 : 2
          for (let i = 0; i < 2; i++)
            tone(streets, t + i * 0.25, f([73, 76, 73, 69][i + start]), 0.52, 0.042, {
              wave: 'triangle',
              attack: 0.018,
              pan: i ? 0.23 : -0.23,
            })
        }
      }
    }
    if (t >= bell && p.packages && !p.ride && !p.room && !p.below && p.job < 0 && !p.radio.on && !g.battle.active) {
      const clinic = !!(p.packages & 1) && dist(p, sites[4]) < 9
      const shrine = !!(p.packages & 2) && dist(p, sites[13]) < 10
      if (clinic || shrine) {
        const place = sites[clinic ? 4 : 13]
        const pan = Math.sin(Math.atan2(place.x - p.x, p.z - place.z) - p.bearing) * 0.67
        if (clinic) motor(streets, t, pan)
        else if (!h || h.until <= p.clock) chime(streets, t, pan, Math.floor(t / 6))
        bell = t + (clinic ? 8 : 6)
      }
    }
    if (!score) return
    if (!reprise) {
      if (next) set(score.gain, 0, t, 0.06)
      next = tick = 0
      return
    }
    if (t < next) return
    if (!next) set(score.gain, 1, t, 0.04)
    hook(score, t, tick++)
    next = Math.max(next, t - 0.052) + 0.25
  }
}
