export type ActorMood = 'calm' | 'warm' | 'guarded' | 'urgent' | 'angry' | 'sad'
export type ActorPerformance = {
  role: 'speak' | 'listen' | 'wait'
  mood?: ActorMood
  /** Original line in the selected language. Used for viseme timing. */
  text?: string
  /** Seconds since the line started and its expected duration. */
  elapsed: number
  duration?: number
  /** Optional, retimed speech position in seconds on the duration timeline.
   * Keep elapsed advancing while the voice pauses or waits for onstart. */
  speech?: number
  /** Off-axis eyeline relative to the partner. Radians, positive pitch looks down. */
  focus?: { yaw: number; pitch: number; weight?: number }
  /** Bring the hand nearest a prop to life on the first phrase. */
  indicate?: 'show' | 'trace' | 'release'
  /** Optional speaking level, zero to one. Zero holds the mouth shut. */
  voice?: number
  /** The sisters have met on the pier in this save. */
  reunion?: boolean
  reduced?: boolean
}

import type { Body } from './actors-motion'
import { setLids, type Features } from './actors-expression'
import { gestureRig, type GestureName } from './actors-gesture'
import { voiceTrack } from './actors-voice'
import { thoughts } from './actors-thought'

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
  const gestures = limbs.map((l) => gestureRig(l, man, true))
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
    neck = 0,
    turn = 0,
    response = 0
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
  const rhythm = thoughts(id, delay, local?.tempo ?? (id === 2 ? 1.12 : man ? 0.88 : 1), sign, neighbour)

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
    const speaker = role === 'speak'
    const duration = Math.max(0.22, action.duration ?? Math.max(1.3, text.length * 0.072))
    const syllable = voice(text, speaker ? action.speech ?? action.elapsed : 0, duration, action.voice)
    const acting = rhythm(action, syllable.line, duration, dt, snap)
    const { open, nod, thought, pickup, finish, start, grip, stamp } = acting
    const listening = !!acting.listen
    const worry = mood === 'sad' || mood === 'guarded'
    const emphatic = mood === 'angry' || mood === 'urgent'
    const soft = mood === 'warm'
    const perf = reduced ? 0.26 : 1
    const anim = snap ? 1 : 1 - Math.exp(-dt * 13.4)
    const slow = snap ? 1 : 1 - Math.exp(-dt * 8.6)
    const settle = snap ? 1 : 1 - Math.exp(-dt * 6.4)
    const mute = !speaker || action.voice === 0
    const mouth = snap || mute ? 1 : 1 - Math.exp(-dt * (syllable.jaw === 0 ? 78 : 45))
    time = snap ? action.elapsed : time + dt
    const breath = Math.sin(time * (man ? 1.75 : 2.05) + id * 2.7)
    const expression = start * (listening ? 0.77 : 1)
    const answer = listening ? nod : finish
    const strain = (emphatic ? 1.19 : man ? 0.77 : 1) * perf
    const reserve = listening ? 0.32 : 0.54
    const relax = reserve + 0.51 * expression
    const memory = acting.recall
    const hear =
      (soft ? Math.max(0, answer) * 0.21 : worry ? -0.12 * thought : 0) +
      memory * (action.reunion ? 0.39 : soft ? 0.094 : -0.18)
    const tiltGoal = cue.tilt * incline * (relax + 0.43 * finish - 0.17 * thought)
    accent = mix(accent, acting.accent, anim)
    response = mix(response, answer, slow)
    express = mix(express, expression, slow)
    smile = mix(
      smile,
      cue.corners * (cue.corners > 0 ? liftGain * (0.48 + 0.65 * expression) : 0.42 + 0.48 * expression) + hear,
      anim
    )
    const crease = mood === 'sad' ? 0.88 + 0.12 * thought : 0.36 + 0.5 * browGain
    arch = mix(arch, cue.arch * crease * (0.66 + 0.35 * expression), anim)
    brow = mix(brow, cue.brow * browGain * (0.39 + 0.61 * expression) + memory * (action.reunion ? 0.15 : 0.57), anim)
    lids = mix(lids, mix(1, cue.lids, 0.43 + 0.58 * expression), anim)
    chin = mix(chin, cue.chin * (relax - 0.21 * thought), slow)
    lean = mix(lean, cue.lean * relax, settle)
    tilt = mix(tilt, tiltGoal, slow)
    neck = mix(neck, 0.123 * nod - 0.076 * finish + (worry ? 0.049 : -0.023) * thought, anim)
    turn = mix(turn, sign * (0.024 * answer - 0.02 * pickup), slow)
    jawOpen = mix(jawOpen, syllable.jaw, mouth)
    round = mix(round, syllable.round, mouth)
    stretch = mix(stretch, syllable.stretch, mouth)

    // Keep an M, P or B sealed. Lip corners stay expressive when the
    // viseme track is silent, including during a reply from the partner.
    const gape = Math.min(1.54, jawOpen * articulation * ((emphatic ? 1.98 : man ? 1.54 : 1.75) + 0.09 * round))
    upper.position.set(0, 7 + 0.124 * gape, 12.3 + 0.27 * round)
    lower.position.set(0, 7 - gape, 12.3 + 0.27 * round - 0.119 * gape)
    jaw.rotation.x = 0.067 * gape
    const notice = worker ? grip : 0
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1
      const lift = smile * (1 + s * skew) + 0.16 * s * response * skew - 0.285 * gape
      const elongate = clamp(0.43 * stretch - 0.58 * round + 0.21 * Math.max(0, smile), -0.58, 0.58)
      corners[i].position.set(
        s * (3.48 + elongate),
        7 + clamp(lift, -0.87, 0.87),
        11.72 - 0.248 * elongate + 0.22 * round
      )
      // Let the inside brow lead questions. On a pause the brow and lid
      // settle separately, without pumping up and down on every syllable.
      const leadSide = s === sign
      const question = finish * (leadSide ? 0.61 : 0.27)
      const raise =
        (accent * 0.55 +
          question +
          (leadSide ? 0.27 : -0.12) * notice +
          (leadSide ? (worry ? 0.39 : 0.18) : -0.038) * express -
          (1 - open) * 0.21) *
        perf
      const offset = clamp(brow + raise * (0.37 + 0.68 * browGain), -0.72, 1.42)
      const archLimit = clamp((man ? 0.24 : 0.34) + 0.71 * offset, man ? 0.15 : 0.21, 0.53)
      brows[i].position.y = 17.42 + offset
      brows[i].rotation.z =
        s * clamp(arch - 0.055 * raise + (leadSide ? 0.04 : -0.024) * express, -archLimit, archLimit)
    }
    const aperture = clamp(
      lids +
        0.106 * accent -
        0.089 * thought -
        0.065 * acting.focus -
        0.09 * acting.tilt +
        memory * (action.reunion ? -0.156 : 0.104),
      0.59,
      1.14
    )
    setLids(eyes, face, aperture * open, clamp(-acting.lower * 0.94, -0.054, 0.054))
    const examine = local ? (worker ? 1 : -1) * acting.inspect * local.glance * perf * (1 - acting.focus) : 0
    pupils.rotation.y = clamp(pupils.rotation.y + acting.glance + 0.029 * examine, -0.072, 0.072)
    pupils.rotation.x = clamp(pupils.rotation.x + acting.lower + 0.021 * examine, -0.043, 0.043)

    // Initiate a change in the neck. Transfer a small part of a *sustained*
    // target into the sternum; the head compensates to hold the eyeline.
    const emphasis = strain * (0.64 * accent + 0.33 * response)
    const dip = (chin + neck) * perf * (1 - 0.82 * acting.focus) + acting.tilt
    const yaw = acting.turn + turn * perf
    const reach = sign * (1.55 + 5.73 * express + emphasis) * D * strain
    const bow = (lean * D - 0.062 * memory) * perf
    const cant = sign * tilt * D * perf
    chest.rotation.x += bow + 0.021 * emphasis + 0.005 * breath + acting.spinePitch
    chest.rotation.y += acting.spineYaw - reach
    chest.rotation.z += cant * 0.28
    head.rotation.x += dip - bow * 0.76 - acting.spinePitch
    head.rotation.y += yaw + reach * 0.86 - acting.spineYaw
    head.rotation.z += cant * 0.74 - 0.014 * emphasis
    locks.rotation.z += yaw * 0.31 + cant * 0.37
    ends.rotation.z += yaw * 0.41 + 0.012 * breath
    locks.rotation.x += (dip + bow) * 0.44
    for (let j = 0; j < 2; j++) {
      const s = j ? 1 : -1
      earrings[j].rotation.z = -cant - 0.14 * yaw + 0.018 * breath
      earrings[j].rotation.x = -dip - 0.027 * response
      limbs[j].shoulder.position.y += s * sign * express * 0.74 + 0.62 * emphasis + 1.036 * memory * perf
    }

    // One carried thought per gesture. The listening hand comes up only
    // after the idea has landed. Keep any prop in the other hand clear.
    const authored = worker && !!local && ((!emphatic && mood !== 'sad') || listening)
    const leadGesture: GestureName = authored
      ? listening
        ? local.response
        : local.lead[acting.phrase]
      : listening
      ? cue.reply
      : cue.hands[acting.phrase]
    const fold = leadGesture === 'folded'
    const backGesture: GestureName = worker ? 'hip' : fold ? 'under' : emphatic && mood !== 'angry' ? 'open' : 'hip'
    const handWeight = perf * acting.hand * (listening && !fold ? 0.91 : 1)
    const passive =
      worker && neighbour !== 17 ? 0 : fold ? handWeight : handWeight * (emphatic ? 0.48 : listening ? 0.38 : 0.58)
    const redirect = stamp * (worry ? -0.71 : 1)
    const lift = 0.51 * grip + 0.81 * redirect + (neighbour === 18 ? 0.48 * notice : 0) + 0.48 * memory
    const indicate = speaker && acting.phrase === 0 ? action.indicate : undefined
    const hand = indicate ? 1 : lead
    gestures[hand].actuate(
      indicate ?? leadGesture,
      handWeight,
      lift,
      ((leadGesture === 'headset' ? -2.8 : 0) + 1.2 * redirect) * strain,
      (0.45 * breath + 0.78 * lift) * strain,
      (1.42 * grip + 1.93 * redirect) * strain,
      dt,
      snap
    )
    gestures[1 - hand].actuate(backGesture, passive, 0.43 * grip, 0, -0.34 * breath, 0.68 * redirect, dt, snap)
  }
  return { play, clear }
}
