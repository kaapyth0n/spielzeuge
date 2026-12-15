import { courierSound } from './courier-sound'
import { streetLines } from './line-foley'
import { cornerSound } from './cab-audio'
import { escortFoley } from './escort-foley'
import { passageAudio } from './underpass-audio'
import { yard } from './port-impact'
import { release } from './quay-types'
import { clearAction, receiverAudio } from './port-probe-audio'
import { passBy, type Landing, type Passing } from './port-passby'
import { airTape, set } from './motor-voice'
import { atmosphere } from './port-air'
import { clamp } from './port'
import { bus, tone } from './synth'
import type { Tide } from './tide'
import { sound } from './ui'

// One short localisation cue and one impact cue per lock, even after
// reopening a paused map. Silent scouts never enter this mix.
const heard = new WeakMap<Tide, number>()
export function patrolAudio(game: Tide, mix: AudioNode, t: number) {
  const { p } = game
  const d = game.patrol?.threat
  if (!d || game.battle?.active || p.below || p.room || game.loft?.active) return
  const close = d.phase === 'charge'
  const cue = 2 * game.patrol.serial + Number(close)
  if ((heard.get(game) ?? -1) >= cue) return
  heard.set(game, cue)
  const pan = clamp(((d.x - p.x) * Math.cos(p.bearing) + (d.z - p.z) * Math.sin(p.bearing)) / 9, -0.78, 0.78)
  if (close) {
    tone(mix, t, 293.66, 0.25, 0.047, { wave: 'triangle', to: 587.33, glide: 0.16, attack: 0.027, hold: 0.11, pan })
  } else {
    tone(mix, t, 659.26, 0.21, 0.035, { wave: 'triangle', to: 493.88, glide: 0.08, attack: 0.011, hold: 0.058, pan })
  }
}

export function streetScene(output: AudioNode, music?: AudioNode) {
  const ctx = output.context
  const mix = bus(output, 0)
  const noise = ctx.createBufferSource()
  const tape = airTape(ctx)
  noise.buffer = tape
  noise.loop = true
  const streets = bus(mix, 0)
  const passage = passageAudio(mix)
  const soundscape = atmosphere(streets, noise)
  const escort = escortFoley(streets)
  const fight = yard(mix, tape)
  const receiver = receiverAudio(mix, noise)
  const outside = bus(streets, 0)
  const traffic = passBy(outside, noise, false)
  const wires = streetLines(outside)
  const rail = passBy(outside, noise, true)
  const sources = [noise, soundscape.motor, traffic.motor, rail.motor]
  const start = ctx.currentTime
  try {
    mix.gain.setValueAtTime(0, start)
    for (const src of sources) src.start(start)
    mix.gain.linearRampToValueAtTime(1, start + 0.12)
  } catch (error) {
    for (const src of sources) {
      try {
        src.stop()
      } catch {
        /* A source may not have started. */
      }
    }
    mix.disconnect()
    throw error
  }

  let updateAt = 0,
    nextStep = 0,
    distance = 0,
    lastScan = -1,
    stride = -1
  // The missing reel on the Orion roof plays in three. The melody is
  // attached to the projector, so walking past it changes the stereo image.
  const waltz = [
    [45, 64, 69, 72],
    [40, 64, 71, 68],
    [41, 65, 69, 72],
    [36, 64, 67, 76],
    [38, 65, 69, 74],
    [45, 64, 69, 72],
    [40, 64, 68, 71],
    [33, 60, 64, 69],
  ]
  const score = music && music.context === ctx ? bus(music, 0) : undefined
  const deliveries=courierSound(streets,score)
  let beat = 0,
    stroke = 0
  function projector(game: Tide, t: number) {
    const p = game.p
    if (!score) return
    if (game.loft?.roof !== 3 || p.loft.quests !== 15) {
      if (beat) set(score.gain, 0, t, 0.038)
      beat = stroke = 0
      return
    }
    if (t < beat) return
    if (!beat) set(score.gain, 1, t, 0.032)
    const chord = waltz[Math.floor(stroke / 3) % waltz.length]
    const note = (i: number) => 440 * 2 ** ((chord[i] - 69) / 12)
    const pan = 0.38 * Math.cos(p.bearing)
    if (stroke % 3 === 0) {
      tone(score, t, note(0), 0.97, 0.115, { wave: 'triangle', cut: 490, attack: 0.034 })
      tone(score, t, note(3), 1.23, 0.094, { wave: 'triangle', cut: 1280, pan, attack: 0.016 })
    } else {
      tone(score, t, note(1), 0.47, 0.066, { attack: 0.014, pan: -pan * 0.56 })
      tone(score, t + 0.024, note(2), 0.49, 0.064, { attack: 0.02, pan: -pan * 0.56 })
      tone(score, t + 0.075, note(stroke % 3 === 1 ? 2 : 1) * 2, 0.36, 0.025, { pan })
    }
    stroke++
    beat = Math.max(beat, t - 0.06) + 60 / 104
  }
  let landed: Landing | undefined
  let first = true
  function update(game: Tide, cars: Passing[], foot?: Landing,reprise=false) {
    const t = ctx.currentTime
    const { p, speed, scan } = game
    deliveries(game,t,reprise)
    projector(game, t)
    const listen = passage(game)
    escort(game, t, listen)
    if (!p.room && !p.below) fight(game, t)
    if (t >= updateAt) {
      // Thin the scene under a critical sound. Listening to the receiver
      // should never require outrunning a nearby car.
      const finish = game.battle.outcome
      const hush =
        finish && (finish.kind === 'fail' ? !finish.recovered : finish.pack === 3 && finish.elapsed < release.blast)
      const ambient = hush ? 0.07 : listen ? 0.19 : p.radio.on || scan ? 0.33 : game.battle.active ? 0.49 : 1
      set(streets.gain, ambient, t, hush ? 0.035 : 0.092)
      set(outside.gain, p.room || p.below ? 0 : p.ride ? 0.41 : 1, t, 0.029)
      soundscape.update(game, t)
      if (!p.room && !p.below) {
        traffic.update(game, cars, t)
        cornerSound(game, outside, t)
        rail.update(game, cars, t)
      }
      wires(game, t, !!(hush || listen))
      receiver(game, t)
      updateAt = t + 0.04
    }
    // A real heel contact when a rig is present. In map mode accumulate
    // distance between steps instead of changing stride phase on braking.
    const grounded = !game.leap.air && !p.ride && speed > 0.6 && !game.flash && !scan && !game.battle.outcome
    // Keep the 2D cadence close to the renderer without importing the rig.
    const gait = game.crew.hero === 1 ? 1.079 : game.crew.hero === 2 ? 0.903 : 1.01
    const length = gait * (speed > 3 ? 0.56 + 0.185 * speed : 0.39 + 0.21 * speed)
    if (!grounded || first) distance = game.walk
    else if (t >= nextStep && (foot ? foot !== landed : game.walk - distance >= length)) {
      stride = foot?.side ?? -stride
      soundscape.step(game, t, stride)
      distance = game.walk
      nextStep = t + 0.14
    }
    first = false
    landed = foot
    if (lastScan >= 0 && scan > lastScan && !p.room) {
      tone(mix, t, 392, 0.5, 0.073, { to: 784, glide: 0.085, hold: 0.11 })
      for (const side of [-1, 1]) {
        tone(mix, t + 0.28 + 0.093 * side, 784, 0.41, 0.034, { pan: side * 0.66 })
      }
    }
    lastScan = scan

    patrolAudio(game, mix, t)
  }

  function close() {
    const t = ctx.currentTime
    const fade = ctx.state === 'running'
    if (fade) {
      mix.gain.cancelScheduledValues(t)
      mix.gain.setTargetAtTime(0, t, 0.007)
      mix.gain.setValueAtTime(0, t + 0.05)
      if (score) {
        set(score.gain, 0, t, 0.007)
        score.gain.setValueAtTime(0, t + 0.05)
      }
      noise.onended = () => {
        mix.disconnect()
        score?.disconnect()
      }
    } else {
      mix.disconnect()
      score?.disconnect()
    }
    for (const src of sources) src.stop(t + (fade ? 0.05 : 0))
  }
  return { output, music, update, close }
}

let active: ReturnType<typeof streetScene> | undefined
const unsupported = new WeakSet<AudioNode>()

export function streetAudio(game: Tide | undefined, cars: Passing[] = [], foot?: Landing,reprise=false) {
  const output = game && !document.hidden ? sound.output : undefined
  const music = output && 'musicOutput' in sound ? (sound.musicOutput as AudioNode | undefined) : undefined
  if (active && (active.output !== output || active.music !== music)) {
    try {
      active.close()
    } catch {
      /* The shared context already closed on mute. */
    }
    active = undefined
  }
  if (!output || !game || unsupported.has(output)) return
  try {
    clearAction(output)
    active ??= streetScene(output, music)
    active.update(game, cars, foot,reprise)
  } catch {
    unsupported.add(output)
    try {
      active?.close()
    } catch {
      /* Keep movement independent of device audio. */
    }
    active = undefined
  }
}
