import { yard } from './port-impact'
import { release } from './quay-types'
import { clearAction, receiverAudio } from './port-probe-audio'
import { passBy, type Landing, type Passing } from './port-passby'
import { rng } from './engine'
import { clamp } from './port'
import { bus, tone } from './synth'
import { night, type Tide } from './tide'
import { externalRadio, sound } from './ui'

// One short stereo texture per unlocked context. The same recording supplies
// rain on the street, low wash by the canal and short scuffs underfoot.
const textures = new WeakMap<BaseAudioContext, AudioBuffer>()
function texture(ctx: BaseAudioContext) {
  const cached = textures.get(ctx)
  if (cached) return cached
  const buffer = ctx.createBuffer(2, 48_000, 16_000)
  const random = rng(70289)
  for (let side = 0; side < 2; side++) {
    const data = buffer.getChannelData(side)
    let low = 0
    for (let i = 0; i < data.length; i++) {
      const noise = random() * 2 - 1
      low += (noise - low) * 0.084
      data[i] = low * 1.35 + noise * 0.19
    }
  }
  textures.set(ctx, buffer)
  return buffer
}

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

function layer(output: AudioNode) {
  const ctx = output.context
  const mix = bus(output, 0)
  const wash = bus(mix, 0)
  const water = ctx.createBiquadFilter()
  water.frequency.value = 750
  water.connect(wash)
  const noise = ctx.createBufferSource()
  noise.buffer = texture(ctx)
  noise.loop = true
  noise.connect(water)
  const engine = bus(mix, 0)
  const motor = ctx.createBiquadFilter()
  motor.connect(engine)
  motor.frequency.value = 310
  const bass = ctx.createOscillator(),
    rasp = ctx.createOscillator()
  bass.type = 'triangle'
  rasp.type = 'sawtooth'
  bass.frequency.value = 54
  rasp.frequency.value = 109
  bass.connect(motor)
  rasp.connect(bus(motor, 0.34))
  const fight = yard(mix, noise.buffer!)
  const receiver = receiverAudio(mix, noise)
  const outside = bus(mix, 0)
  const traffic = passBy(outside, noise, false)
  const rail = passBy(outside, noise, true)
  const sources = [noise, bass, rasp, traffic.motor, rail.motor]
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
    nextStep = 0
  let lastScan = 0,
    lastStep = -1
  function footstep(t: number, side: number, sprint: boolean) {
    tone(mix, t, 157 + 9 * side, 0.11, sprint ? 0.087 : 0.065, { to: 62, glide: 0.078, pan: side * 0.17 })
    const foot = ctx.createBufferSource()
    foot.buffer = noise.buffer
    const tap = bus(mix, 0, side * 0.18)
    tap.gain.setValueAtTime(0, t)
    tap.gain.linearRampToValueAtTime(sprint ? 0.13 : 0.09, t + 0.008)
    tap.gain.exponentialRampToValueAtTime(0.0001, t + 0.092)
    foot.connect(tap)
    foot.start(t, t % 2.8, 0.1)
  }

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
  let beat = 0,
    stroke = 0
  function projector(game: Tide, t: number) {
    const p = game.p
    if (game.loft?.roof !== 3 || p.loft.quests !== 15 || externalRadio()) {
      beat = stroke = 0
      return
    }
    if (t < beat) return
    const chord = waltz[Math.floor(stroke / 3) % waltz.length]
    const note = (i: number) => 440 * 2 ** ((chord[i] - 69) / 12)
    const pan = 0.38 * Math.cos(p.bearing)
    if (stroke % 3 === 0) {
      tone(mix, t, note(0), 0.97, 0.115, { wave: 'triangle', cut: 490, attack: 0.034 })
      tone(mix, t, note(3), 1.23, 0.094, { wave: 'triangle', cut: 1280, pan, attack: 0.016 })
    } else {
      tone(mix, t, note(1), 0.47, 0.066, { attack: 0.014, pan: -pan * 0.56 })
      tone(mix, t + 0.024, note(2), 0.49, 0.064, { attack: 0.02, pan: -pan * 0.56 })
      tone(mix, t + 0.075, note(stroke % 3 === 1 ? 2 : 1) * 2, 0.36, 0.025, { pan })
    }
    stroke++
    beat = Math.max(beat, t - 0.06) + 60 / 104
  }
  let landed: Landing | undefined
  function update(game: Tide, cars: Passing[], foot?: Landing) {
    const t = ctx.currentTime
    const { p, speed, sprint, scan } = game
    const room = p.room
    projector(game, t)
    if (!room && !p.below) fight(game, t)
    if (t >= updateAt) {
      // Low-pass the higher layer until the engine is under load. Limit
      // parameter events to 25 Hz even on 120 Hz displays.
      const rpm = clamp(speed / 22, 0, 1)
      const canal = clamp(1 - (Math.abs(p.z) - 7.5) / 19, 0, 1)
      const finish = game.battle.outcome
      const hush =
        finish && (finish.kind === 'fail' ? !finish.recovered : finish.pack === 3 && finish.elapsed < release.blast)
      const ambient = hush ? 0.07 : 1
      const drift = 0.88 + 0.12 * Math.sin(p.clock * 1.18)
      // Below street level the two engine oscillators become the resonant
      // tunnel. Follow the actual 24-second flood cycle, including drainage.
      const tide = p.below ? game.swell : 0
      const rev = p.below ? 49 + 24 * tide : 54 + rpm * 98 + Math.sin(p.clock * 11) * 0.9 + (game.overdrive ? 37 : 0)
      const rain = p.below
        ? p.drained
          ? 0.035
          : 0.087 + 0.15 * tide
        : 0.022 + night(p) * 0.063 + 0.081 * canal + rpm * 0.019
      const level = p.below ? (p.drained ? 0 : 0.018 + tide * 0.047) : p.ride ? 0.044 + rpm * 0.046 : 0
      if (room) {
        // Keep a little kettle noise in Salt and the desk hum in the studio.
        const studio = room === 7
        wash.gain.setTargetAtTime(studio ? 0.027 : 0.069, t, 0.067)
        water.frequency.setTargetAtTime(studio ? 469 : 1664, t, 0.1)
        engine.gain.setTargetAtTime(studio ? 0.019 : 0.013, t, 0.09)
        motor.frequency.setTargetAtTime(176, t, 0.13)
        bass.frequency.setTargetAtTime(studio ? 61 : 84, t, 0.1)
        rasp.frequency.setTargetAtTime(studio ? 123 : 251, t, 0.08)
      } else {
        wash.gain.setTargetAtTime(rain * drift * ambient, t, hush ? 0.042 : 0.24)
        water.frequency.setTargetAtTime(p.below ? 238 + 180 * tide : 1450 - canal * 835 + rpm * 360, t, 0.2)
        engine.gain.setTargetAtTime(level, t, 0.072)
        motor.frequency.setTargetAtTime(p.below ? 120 + 102 * tide : 214 + rpm * 480 + (sprint ? 220 : 0), t, 0.1)
        bass.frequency.setTargetAtTime(rev, t, 0.087)
        rasp.frequency.setTargetAtTime(rev * 2.013, t, 0.06)
      }
      outside.gain.setTargetAtTime(room || p.below ? 0 : ambient, t, 0.029)
      if (!room && !p.below) {
        traffic.update(game, cars, t)
        rail.update(game, cars, t)
      }
      receiver(game, t)
      updateAt = t + 0.04
    }
    if (room) {
      lastScan = 0
      lastStep = -1
      landed = undefined
      return
    }
    // Use the physical heel strike when a rig is present. In map mode
    // estimate cadence from distance, even if a device drops animation frames.
    const step = Math.floor(game.walk / (speed > 3 ? 1.44 : 0.82))
    const landedNow = foot ? foot !== landed : step !== lastStep
    if (!game.leap.air && !p.ride && speed > 0.6 && !game.flash && !scan && landedNow && t >= nextStep) {
      footstep(t, foot?.side ?? (step % 2 ? 1 : -1), sprint)
      if (p.below) tone(mix, t + 0.093, 116, 0.19, 0.023, { to: 59, pan: step % 2 ? -0.46 : 0.46 })
      nextStep = t + 0.118
    }
    lastStep = step
    landed = foot
    if (scan > lastScan) {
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
      mix.gain.setTargetAtTime(0, t, 0.009)
      noise.onended = () => mix.disconnect()
    } else mix.disconnect()
    for (const src of sources) src.stop(t + (fade ? 0.05 : 0))
  }
  return { output, update, close }
}

let active: ReturnType<typeof layer> | undefined
const unsupported = new WeakSet<AudioNode>()

export function streetAudio(game: Tide | undefined, cars: Passing[] = [], foot?: Landing) {
  const output = game && !document.hidden ? sound.output : undefined
  if (active && active.output !== output) {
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
    active ??= layer(output)
    active.update(game, cars, foot)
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
