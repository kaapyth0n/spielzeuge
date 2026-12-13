export type ActorMood = 'calm' | 'warm' | 'guarded' | 'urgent' | 'angry' | 'sad'
export type ActorPerformance = {
  role: 'speak' | 'listen' | 'wait'
  mood?: ActorMood
  /** Original line in the selected language. Used for viseme timing. */
  text?: string
  /** Seconds since the line started and its expected duration. */
  elapsed: number
  duration?: number
  /** Optional speaking level, zero to one. Zero holds the mouth shut. */
  voice?: number
  reduced?: boolean
}

import type { Body } from './actors-motion'
import { setLids, type Features } from './actors-expression'
import { gestureRig, type GestureName } from './actors-gesture'
import { voiceTrack } from './actors-voice'

type Direction = {
  corners: number
  arch: number
  brow: number
  lids: number
  lean: number
  tilt: number
  chin: number
  hands: [GestureName, GestureName, GestureName]
  reply: GestureName
}
const cues: Record<ActorMood, Direction> = {
  calm: {
    corners: 0.13,
    arch: -0.071,
    brow: 0.17,
    lids: 0.95,
    lean: 1,
    tilt: 1.86,
    chin: -0.041,
    hands: ['offer', 'open', 'heart'],
    reply: 'hip',
  },
  guarded: {
    corners: -0.32,
    arch: 0.046,
    brow: -0.21,
    lids: 0.73,
    lean: -2.7,
    tilt: -3.86,
    chin: -0.03,
    hands: ['chin', 'folded', 'open'],
    reply: 'folded',
  },
  warm: {
    corners: 0.84,
    arch: -0.18,
    brow: 0.76,
    lids: 0.83,
    lean: 2.41,
    tilt: 5.25,
    chin: -0.024,
    hands: ['heart', 'offer', 'open'],
    reply: 'heart',
  },
  urgent: {
    corners: -0.21,
    arch: -0.074,
    brow: 0.56,
    lids: 1.14,
    lean: 5.1,
    tilt: 1.82,
    chin: 0.052,
    hands: ['stop', 'point', 'offer'],
    reply: 'open',
  },
  angry: {
    corners: -0.42,
    arch: 0.073,
    brow: -0.36,
    lids: 0.89,
    lean: 6.05,
    tilt: -2.54,
    chin: 0.063,
    hands: ['fist', 'point', 'stop'],
    reply: 'fist',
  },
  sad: {
    corners: -0.54,
    arch: -0.488,
    brow: 0.43,
    lids: 0.879,
    lean: 2.07,
    tilt: -4.19,
    chin: 0.123,
    hands: ['heart', 'chin', 'offer'],
    reply: 'chin',
  },
}
const D = Math.PI / 180
const mix = (x: number, y: number, t: number) => x + (y - x) * t
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(x, b))
function ramp(a: number, b: number, x: number) {
  const t = clamp((x - a) / (b - a), 0, 1)
  return t * t * (3 - 2 * t)
}
const beat = (t: number, start: number, peak: number, end: number) => ramp(start, peak, t) * (1 - ramp(peak, end, t))
const windowed = (t: number, start: number, inTime: number, end: number, outTime: number) =>
  ramp(start, start + inTime, t) * (1 - ramp(end - outTime, end, t))

type Local = {
  lead: [GestureName, GestureName, GestureName]
  response: GestureName
  expression: [smile: number, brow: number, articulation: number, incline: number, skew: number, delay: number]
  glance: number
  tempo: number
}
// The workers keep a hand free for the item held by the encounter.
// Each one has their own response to a pause. The three passengers tap
// their props with both hands, so their accents fall on face and shoulders.
const locals: Record<number, Local> = {
  0: {
    lead: ['open', 'heart', 'offer'],
    response: 'folded',
    expression: [0.56, 0.81, 0.94, 0.56, -0.11, 0.18],
    glance: 0.74,
    tempo: 0.87,
  },
  7: {
    lead: ['heart', 'offer', 'point'],
    response: 'chin',
    expression: [0.91, 1.03, 0.82, 1.03, -0.21, 0.021],
    glance: 0.28,
    tempo: 1.13,
  },
  15: {
    lead: ['offer', 'open', 'heart'],
    response: 'chin',
    expression: [0.73, 0.86, 0.92, 0.81, 0.34, 0.06],
    glance: 0.45,
    tempo: 1.03,
  },
  16: {
    lead: ['headset', 'point', 'open'],
    response: 'hip',
    expression: [0.89, 0.96, 0.91, 0.77, 0.32, 0.034],
    glance: 0.16,
    tempo: 1.19,
  },
  17: {
    lead: ['point', 'heart', 'offer'],
    response: 'chin',
    expression: [0.48, 0.65, 0.82, 0.59, -0.34, 0.097],
    glance: 0.33,
    tempo: 1.07,
  },
  18: {
    lead: ['offer', 'heart', 'open'],
    response: 'heart',
    expression: [0.83, 0.77, 1.02, 1.16, -0.16, 0.124],
    glance: 0.41,
    tempo: 0.93,
  },
  19: {
    lead: ['fist', 'open', 'point'],
    response: 'hip',
    expression: [0.62, 0.76, 0.98, 0.69, 0.43, 0.16],
    glance: 0.66,
    tempo: 0.82,
  },
}

export function performer(id: number, body: Body, face: Features, neighbour?: number) {
  const worker = neighbour !== undefined && neighbour >= 16
  const local = neighbour === undefined ? undefined : locals[neighbour]
  const man = id === 1 || id === 7
  const { eyes, pupils, chest, head, locks, ends, limbs } = body
  const { jaw, upper, lower, corners, brows, lashes, earrings } = face
  const gestures = limbs.map((l) => gestureRig(l, man))
  const lead = worker || id === 1 || id === 6 || id === 8 ? 0 : 1
  const sign = lead ? 1 : -1
  const voice = voiceTrack()
  let jawOpen = 0,
    round = 0,
    stretch = 0,
    accent = 0,
    express = 0
  let smile = 0,
    arch = 0,
    brow = 0,
    lids = 1,
    chin = 0,
    lean = 0,
    tilt = 0,
    eyeYaw = 0,
    eyeDrop = 0
  let time = 0
  // Smile, brow movement, articulation, tilt, leading side and response time.
  // A warm listen can finish in a small nod without a full grin.
  const [liftGain, browGain, articulation, incline, skew, delay] = local
    ? local.expression
    : id === 1
    ? [0.31, 0.34, 0.81, 0.41, 0.13, 0.16]
    : id === 7
    ? [0.25, 0.56, 0.78, 0.66, -0.19, 0.12]
    : id === 0
    ? [0.57, 0.64, 0.85, 0.77, -0.03, 0.095]
    : id === 2
    ? [0.74, 0.82, 0.86, 1.08, 0.24, 0.026]
    : id === 6
    ? [0.47, 0.43, 0.84, 0.83, -0.06, 0.084]
    : id === 8
    ? [0.41, 0.72, 0.74, 0.72, 0.11, 0.136]
    : [0.67, 0.91, 0.86, 1.04, -0.11, 0.055]
  const energy = man ? 0.8 : 1

  function clear() {
    jaw.rotation.x = 0
    upper.position.set(0, 7, 12.3)
    lower.position.set(0, 7, 12.3)
    for (let i = 0; i < 2; i++) {
      corners[i].position.set(i ? 3.48 : -3.48, 7, 11.72)
      brows[i].rotation.set(0, 0, 0)
      brows[i].position.set(i ? 5.2 : -5.2, 17.42, 11.13)
      earrings[i].rotation.set(0, 0, 0)
      gestures[i].clear()
    }
    lashes.scale.y = 0.001
    eyes.position.y = 14.4
  }

  function play(action: ActorPerformance, dt: number, snap: boolean) {
    const { role, text = '', mood = 'calm', reduced = false } = action
    const cue = cues[mood]
    const speaker = role === 'speak',
      listener = role === 'listen'
    const t = Math.max(0, action.elapsed)
    const duration = Math.max(0.22, action.duration ?? Math.max(1.3, text.length * 0.072))
    if (snap) time = t
    else time += dt
    const now = local ? time * local.tempo + ((neighbour! * 1.937) % 4.4) : time + id * 0.544
    const perf = reduced ? 0.28 : 1
    const anim = snap ? 1 : 1 - Math.exp(-dt * 12.7)
    const slow = snap ? 1 : 1 - Math.exp(-dt * 7.9)
    const mouth = snap ? 1 : 1 - Math.exp(-dt * 48)
    const speech = voice(text, speaker ? t : 0, duration, action.voice)
    const { phrase, since, span } = speech
    const finish = speaker && speech.question ? beat(t, duration - 0.61, duration - 0.19, duration + 0.08) : 0
    const pickup = speaker ? beat(since, 0, Math.min(span * 0.4, 0.47), Math.min(span * 0.78, 1.08)) : 0
    const start = windowed(t, -0.06, 0.22, duration + 0.28, 0.5)
    const line = clamp(t / duration, 0, 1)
    const listen = listener ? 0.48 : 1
    const thought = role === 'wait' ? 0.64 : 1
    const worry = mood === 'sad' || mood === 'guarded'
    const emphatic = mood === 'urgent' || mood === 'angry'
    const kind = mood === 'warm'
    const intentional = emphatic ? 1.15 : man ? 0.81 : 0.97
    const opening = speaker ? pickup : beat(t, 0.025, 0.44, 0.92)
    const comma = speaker ? beat(since, span - 0.63, span - 0.19, span) : beat(line, 0.35, 0.47, 0.603)
    const answer = beat(line, 0.63, 0.77, 0.881)
    const held = windowed(t, 0.08, 0.32, Math.max(1.1, duration + 0.32), 0.58)
    const nod = listener ? beat(t, 0.28, 0.64, 1.04) + beat(line, 0.71, 0.815, 0.929) : 0.41 * opening + 0.63 * answer
    const down = worry ? (listener ? 0.62 : 0.87) * windowed(line, 0.12, 0.19, 0.68, 0.21) : 0.27 * comma
    const aside = (mood === 'guarded' ? 0.85 : kind ? 0.4 : 0.24) * windowed(line, 0.277, 0.079, 0.544, 0.11)
    const lively = perf * intentional
    const soft = Math.sin(now * 1.41),
      breath = Math.sin(now * 2.39)
    const twitch = Math.sin(now * 3.77) * 0.28 + Math.sin(now * 1.63) * 0.72
    const stress = listener ? 0.22 * nod : speech.energy * 0.82
    const expression = listen * thought * start
    accent = mix(accent, stress, anim)
    express = mix(express, expression, anim)
    const notice = worker && speaker ? windowed(since, 0.126, 0.176, Math.min(span - 0.17, 0.91), 0.22) : 0
    const inspect = local ? (speaker ? 0.47 : 1) * windowed(line, 0.23, 0.073, 0.51, 0.133) * local.glance : 0
    const reflect = windowed(t, delay, 0.42 + delay, duration + 0.19, 0.38)
    const respond = 0.35 * express + 0.37 * reflect + 0.17 * answer + 0.13 * finish
    smile = mix(smile, cue.corners * (cue.corners > 0 ? liftGain * (0.44 + respond) : 0.85) - 0.025, anim)
    const crease = mood === 'sad' ? 0.963 + 0.21 * down : 0.31 + 0.5 * browGain
    arch = mix(arch, cue.arch * crease * (0.77 + 0.27 * express), anim)
    brow = mix(brow, cue.brow * browGain * (0.69 + 0.33 * express), anim)
    lids = mix(lids, mix(1, cue.lids, 0.66 + 0.38 * express), anim)
    chin = mix(chin, cue.chin * (0.65 + 0.37 * express), slow)
    lean = mix(lean, cue.lean * (0.4 + 0.68 * express), slow)
    tilt = mix(tilt, cue.tilt * incline * (0.47 + 0.59 * express), slow)
    jawOpen = mix(jawOpen, speech.jaw, mouth)
    round = mix(round, speech.round, mouth)
    stretch = mix(stretch, speech.stretch, mouth)

    // The lower lip follows the jaw but rolls forward for U/O. Closed
    // bilabials and punctuation physically bring the two rims together.
    const gape = jawOpen * articulation * ((emphatic ? 1.99 : man ? 1.53 : 1.68) + 0.09 * round)
    const rounded = 0.27 * round
    upper.position.set(0, 7 + 0.124 * gape, 12.3 + rounded)
    lower.position.set(0, 7 - gape, 12.3 + rounded - 0.119 * gape)
    jaw.rotation.x = 0.067 * gape
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1
      const lift =
        smile * (1 + s * skew) + (local ? 0.13 * s * opening * skew : 0) + 0.023 * breath + 0.032 * twitch - 0.15 * gape
      const elongate = 0.43 * stretch - 0.58 * round + 0.21 * Math.max(0, smile)
      corners[i].position.set(s * (3.48 + elongate), 7 + lift - 0.164 * gape, 11.72 - 0.248 * elongate + 0.22 * round)
      const raised = s === sign ? 1 : -0.21
      const browBeat = (accent * 0.41 + 0.46 * opening + 0.27 * answer + 0.79 * finish) * energy * perf * browGain
      brows[i].position.y =
        17.42 +
        brow +
        browBeat +
        notice * (s < 0 ? 0.29 : -0.126) +
        0.15 * twitch +
        raised * (worry ? 0.54 : 0.26) * express * browGain
      brows[i].rotation.z = s * (arch - 0.059 * browBeat + 0.023 * twitch + 0.022 * raised * express)
    }
    // A listener glances down a fraction before moving their head and
    // returns to eye contact before the end of the sentence.
    const blinkAt = (now + 2.621) % 4.81
    const blink = (x: number) => 1 - windowed(x, -0.069, 0.054, 0.096, 0.083)
    const close = Math.min(
      blink(blinkAt - 0.72),
      blink(blinkAt - 3.71),
      blink(t - (worry ? 0.98 : 1.76) - id * 0.119 - (listener ? 0.36 : 0))
    )
    const open = close * clamp(lids + (local ? 0.059 : 0) + 0.13 * accent - 0.065 * down + 0.019 * soft, 0.53, 1.19)
    setLids(eyes, face, open)
    const shift = now % 2.18
    const saccade = windowed(shift, 0.14, 0.08, 0.8, 0.091) - windowed(shift, 1.08, 0.068, 1.35, 0.081)
    eyeYaw = mix(
      eyeYaw,
      (sign * 0.058 * aside + (worker ? 0.072 * inspect : 0) + 0.012 * saccade - 0.006 * soft) * perf,
      snap ? 1 : 1 - Math.exp(-30 * dt)
    )
    eyeDrop = mix(
      eyeDrop,
      (down * 0.044 + 0.074 * inspect + 0.007 * comma + 0.003 * soft) * perf,
      snap ? 1 : 1 - Math.exp(-30 * dt)
    )
    pupils.rotation.y += eyeYaw
    pupils.rotation.x += eyeDrop

    // Two diagonals oppose each other in the pose. Pelvis and feet keep
    // their idle anchors while the rib cage and head carry the line.
    const emphasis = lively * (accent * 0.61 + nod * 0.56)
    const dip =
      perf *
      (0.13 * down + 0.091 * inspect + (worker ? notice * 0.022 : 0) + 0.107 * nod + 0.019 * accent - 0.069 * finish)
    const turn = sign * (aside * 0.259 + 0.021 * soft + 0.018 * twitch) * lively
    const reach = sign * (1.9 + 5.73 * express + emphasis) * D * lively
    const bow = lean * D * perf
    const cant = sign * tilt * D * perf
    chest.rotation.x += bow + 0.021 * emphasis + 0.005 * breath
    chest.rotation.y -= reach
    chest.rotation.z += cant * 0.28
    head.rotation.x += chin * perf + dip - bow * 0.76 - 0.0062 * soft
    head.rotation.y += turn + reach * 0.86
    head.rotation.z += cant * 0.74 + 0.017 * soft - 0.014 * emphasis
    locks.rotation.z += turn * 0.34 + cant * 0.37
    ends.rotation.z += turn * 0.42 + 0.026 * breath
    locks.rotation.x += (dip + bow) * 0.53
    for (let j = 0; j < 2; j++) {
      const s = j ? 1 : -1
      earrings[j].rotation.z = -cant - 0.048 * Math.sin(now * 5.61 + j * 0.54) * lively - 0.14 * turn
      earrings[j].rotation.x = -dip + 0.053 * Math.sin(now * 5.13 - j * 0.47) * lively
      limbs[j].shoulder.position.y += s * sign * express * 0.74 + 0.62 * emphasis
    }

    // Keep an accent within its own clause. Ease back into the idle
    // arm before changing elbow direction, even on a short interjection.
    const authored = worker && !!local && ((!emphatic && mood !== 'sad') || listener)
    const leadGesture: GestureName = authored
      ? listener
        ? local.response
        : local.lead[phrase % 3]
      : listener
      ? cue.reply
      : cue.hands[phrase % 3]
    const longHold = leadGesture === 'folded' || leadGesture === 'chin'
    const power = windowed(since, 0.038, Math.min(span * 0.37, 0.41), Math.min(span, longHold ? 2.7 : 1.94), 0.47)
    const fold = leadGesture === 'folded'
    const reaction = listener ? windowed(t, 0.268, 0.49, Math.min(duration + 0.58, longHold ? 4.7 : 2.6), 0.83) : 0
    const offer = listener ? reaction : power
    const handWeight = perf * (role === 'wait' ? 0 : offer)
    const backGesture: GestureName = worker ? 'hip' : fold ? 'under' : emphatic && mood !== 'angry' ? 'open' : 'hip'
    const passive =
      worker && neighbour !== 17
        ? 0
        : fold
        ? handWeight
        : perf * (emphatic ? 0.57 : 1) * held * (listener ? 0.67 : 0.88) * (role === 'wait' ? 0 : 1)
    const lift = emphasis + (neighbour === 18 ? 0.41 * notice : 0) + opening * 0.48 + answer * 0.36
    gestures[lead].actuate(
      leadGesture,
      handWeight,
      lift,
      (soft * 1.34 + 0.85 * comma + (leadGesture === 'headset' ? -2.8 : 0)) * lively,
      (breath * 0.86 + 0.56 * twitch) * lively,
      (1.98 * accent + 0.57 * soft) * lively,
      dt,
      snap
    )
    gestures[1 - lead].actuate(backGesture, passive, accent * 0.42, 0, -0.55 * soft, 0, dt, snap)
  }
  return { play, clear }
}
