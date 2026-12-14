import { Euler, Quaternion, Vector3 } from 'three'
import { gestureRig, type GestureName } from './actors-gesture'
import type { Gesture } from './actors'
import type { ActorMotion, Body, Limb } from './actors-motion'
import type { Point } from './port'
import { clamp, dist, mix } from './port'
import { beat, grates, undertow } from './undertow'
import type { Tide } from './tide'

// This is acting, not a blocking take. The simulation owns every position,
// heading, input, and cue time. The body adds one response over its own gait.
type Response = NonNullable<ActorMotion['respond']>
type Echo = ReturnType<typeof undertow>
const smooth = (x: number) => {
  const u = clamp(x, 0, 1)
  return u * u * (3 - 2 * u)
}
const span = (t: number, a: number, b: number, c: number, d: number) =>
  smooth((t - a) / (b - a)) * smooth((d - t) / (d - c))
const bell = (t: number, start: number, peak: number, end: number) => span(t, start, peak, peak, end)
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
const axis = new Vector3(1, 0, 0)
const q = new Quaternion()
const e = new Euler()
const cup = new Vector3()
const handIK = new WeakMap<Limb, ReturnType<typeof gestureRig>>()

function reach(limb: Limb, shape: GestureName, weight: number, dx: number, dy: number, dz: number) {
  if (!limb.hand || weight < 0.002) return
  let actor = handIK.get(limb)
  if (!actor) {
    actor = gestureRig(limb, Math.abs(limb.shoulder.position.x) > 22)
    handIK.set(limb, actor)
  }
  actor.actuate(shape, weight, 0, dx, dy, dz, 0, true)
}

// A reduced pedestrian skeleton does not carry the glove joints. Keep the
// same elbow delay and wrist break, even in a three-bone silhouette.
function arm(l: Limb, amount: number, pitch: number, out: number, bend: number, swivel = -0.16) {
  if (amount <= 0.001) return
  const w = Math.min(1, amount)
  q.setFromEuler(e.set(pitch, swivel * l.s, out * l.s, 'YZX'))
  l.shoulder.quaternion.slerp(q, w)
  l.elbow.rotation.x = mix(l.elbow.rotation.x, -bend, w)
  l.wrist.rotation.x = mix(l.wrist.rotation.x, 0.12, w)
  l.fingers.rotation.z *= 1 - w * 0.68
}

function headset(r: Body, index: number, w: number) {
  if (w <= 0.001) return
  const side = r.limbs[index].s
  cup.set(19.2 * side, 10, 4.2).applyQuaternion(r.head.quaternion)
  reach(r.limbs[index], 'headset', w, side * cup.x - 21.1, cup.y - 8.8, cup.z - 0.2)
}

function face(r: Body, focus: Point, weight: number, pitch: number, twist: number) {
  const { root, head, chest } = r
  const pos = root.position
  const dx = focus.x - pos.x,
    dz = focus.z - pos.z
  const aim = turn(Math.atan2(dx, dz) - root.rotation.y)
  const focusYaw = clamp(aim, -1.23, 1.23) * smooth((Math.PI - Math.abs(aim)) / 0.89) * smooth(Math.hypot(dx, dz) / 0.6)
  chest.rotation.y += weight * focusYaw * twist
  head.rotation.y = mix(head.rotation.y, focusYaw * (1 - twist), weight)
  head.rotation.x = mix(head.rotation.x, pitch, weight)
}

function air(t: number) {
  return bell(t, 0, 0.22, 0.85) - 0.38 * bell(t, 0.46, 0.91, 1.43) + 0.21 * bell(t, 1.1, 1.47, 1.87)
}

function heroReply(r: Body, feet: Parameters<Response>[1], echo: Echo, id: number, weight: number, reduced: boolean) {
  const won = echo.index === -1
  const t = won ? echo.ring : echo.press
  const target = grates[won ? echo.at : echo.index]
  const foot = id === 2 ? 1 : 0
  const leg = feet[foot]
  const brace = 1 - foot
  const side = r.limbs[foot].s
  const { pelvis, chest, head, limbs } = r
  const drive = weight * (reduced ? 0.57 : 1)
  // Two short answers with the forward boot. The toe comes down distinctly
  // before the knee loads, then the back of the jacket follows on the rebound.
  const part = t < 0.25 || won ? t : t - 0.25
  const lift = drive * bell(part, 0, won ? 0.096 : 0.08, won ? 0.161 : 0.13)
  const strike = drive * bell(part, won ? 0.081 : 0.064, won ? 0.179 : 0.138, won ? 0.48 : 0.254)
  const settle = won ? span(t, -0.2, 0, 0.39, 0.87) : smooth((t + 0.03) / 0.14)
  const prep = drive * settle
  const wind = won ? air(t - 0.18) * drive : 0
  const answer = won ? span(t, 0.164, 0.34, 0.53, 0.93) * drive : 0
  const knee = (won ? 27 : 18) * lift
  leg.ankle.y += knee
  leg.ankle.z += (won ? 13 : 8) * lift
  leg.goal.multiply(q.setFromAxisAngle(axis, (won ? 0.21 : 0.15) * lift))
  pelvis.position.x -= side * (6 * prep + 2.8 * lift - 2.2 * strike)
  pelvis.position.y -= 5.4 * prep + (won ? 11 : 7) * strike + 6 * answer
  pelvis.position.z += -3.1 * prep + 2.1 * strike
  pelvis.rotation.z += side * (-0.081 * prep + 0.039 * strike)
  chest.rotation.x += 0.17 * prep + 0.14 * strike - 0.16 * lift + 0.094 * answer
  chest.rotation.y += side * (-0.21 * prep + 0.068 * strike + 0.22 * lift)
  chest.rotation.z += side * (0.053 * prep - 0.172 * lift - 0.108 * strike)
  const tilt = won ? span(t, -1, 0, 0.19, 0.59) : 1
  face(r, target, weight * settle, 0.56 * tilt + 0.046 * strike, 0.28)
  head.rotation.z += side * (0.11 * prep - 0.13 * answer)
  const guide = echo.found === 7 ? grates[0] : grates.find((_, i) => !(echo.found & (1 << i)))
  if (won && guide) face(r, guide, weight * span(t, 0.26, 0.7, 1.59, 2.1), -0.042, 0.46)
  arm(limbs[foot], prep, 0.46 + 0.27 * strike, 0.51 + 0.33 * lift, 0.43 + 0.37 * strike)
  arm(limbs[brace], prep, -0.46 - 0.31 * lift, 0.49 + 0.24 * strike, 1.07 - 0.25 * strike)
  arm(limbs[foot], answer, -0.39, 0.9, 0.42)
  reach(limbs[brace], 'stop', answer, 6, 6, 6)
  return wind
}

// Individual beats at rest. Apply less influence as the runner builds speed,
// so that no enquiry can override steering or a departure into a sprint.
export function leadResponse(game: Tide, reduced: boolean): Response {
  const echo = undertow(game)
  const { p } = game
  const id = game.crew.hero
  const near = dist(p, grates[0])
  const first = echo.age >= 0 && echo.age < 6.12 && near < 13
  const opening = first && echo.index < 0 && echo.ring < 0
  const answer = echo.at >= 0 && echo.ring >= 0 && echo.ring < 2.1 && dist(p, grates[echo.at]) < 5
  return (r, feet, quiet, travel) => {
    const still = 1 - smooth(travel)
    if (echo.index >= 0 || answer) {
      if (echo.index >= 0 && echo.press < 0) {
        const miss = beat(game).missed
        if (miss < 0 || miss > 0.34) return 0
        return heroReply(r, feet, { ...echo, press: 0.58 + miss }, id, still * smooth(1 - miss / 0.34), reduced)
      }
      return heroReply(r, feet, echo, id, still, reduced)
    }
    const { head, chest, pelvis, limbs } = r
    if (!opening) {
      // A glance down at the wrist, tug on a shoulder strap or loosen a
      // stiff arm after a long stop. Trigger only after real idle time.
      const beat = (quiet % (21 + id * 1.73)) - 9
      const w = span(beat, 0, 0.73, 1.86, 2.58) * still
      if (!w || reduced) return 0
      const s = id === 2 ? -1 : 1
      const a = s > 0 ? 1 : 0
      head.rotation.x += (id === 2 ? -0.11 : 0.27) * w
      head.rotation.y += s * 0.32 * w
      chest.rotation.y += s * 0.23 * w
      pelvis.position.x -= 4.6 * s * w
      pelvis.position.y -= 1.7 * w
      if (id === 1) reach(limbs[0], 'heart', w, -3, 1 + 2 * Math.sin(beat * 9), 8)
      else if (id === 0) reach(limbs[a], 'offer', w, 7, -10, -6)
      else {
        arm(limbs[0], w, -0.34, 0.53, 1.16)
        reach(limbs[1], 'folded', w, -2, 7, 5)
      }
      return 0
    }

    const t = echo.age
    const weight = (0.13 + 0.87 * still) * smooth((13 - near) / 4.3) * (reduced ? 0.55 : 1)
    const listen = span(t, 0.055, 0.49, 1.03, 1.53) * weight
    const startle = (bell(t, 0.023, 0.13, 0.42) + 0.72 * bell(t, 0.29, 0.39, 0.71)) * weight
    const pulse = t - 1.15
    const dip = bell(pulse, 0.065, 0.37, 1.31) * weight
    const bend = span(pulse, 0.04, 0.24, 0.63, 1.46) * weight
    const gasp = bell(pulse, 0.016, 0.111, 0.35) * weight
    const see = span(pulse, 1.03, 1.71, 3.04, 4.42) * weight
    const back = span(pulse, 2.75, 3.29, 3.82, 4.53) * weight
    const hand = id === 2 ? 1 : 0
    const left = limbs[hand],
      right = limbs[1 - hand]
    const s = left.s
    // First the ear, then the shoulder with the receiver, then the gaze.
    pelvis.position.y -= 1.65 * listen + 1.4 * startle + 17.1 * dip + 4 * gasp + 3.1 * see
    pelvis.position.z -= 7.7 * dip
    pelvis.position.x += s * (3 * listen + 6.6 * dip) - 3 * see
    pelvis.rotation.z += s * (0.064 * listen + 0.1 * dip)
    chest.rotation.x += -0.096 * startle + 0.029 * listen + 0.43 * dip - 0.15 * gasp + 0.068 * see
    chest.rotation.y += s * (0.22 * listen - 0.36 * dip) + 0.164 * startle
    chest.rotation.z += s * (-0.19 * listen - 0.116 * dip + 0.06 * startle)
    head.rotation.z += s * (-0.18 * listen + 0.1 * bend)
    head.rotation.x += -0.093 * startle + 0.16 * listen
    head.rotation.y += 0.46 * listen + 0.26 * startle
    face(r, grates[0], bend, 0.47 - 0.28 * dip, 0.23)
    face(r, grates[1], see, -0.044 + 0.24 * back, 0.46)
    left.shoulder.position.y += 2.9 * startle + 1.6 * listen
    right.shoulder.position.y += 1.3 * startle + 3.1 * gasp
    arm(right, 0.76 * listen, 0.18, 0.42, 0.71)
    headset(r, hand, listen)
    // Weight goes low, one arm out for balance, the other in the steam.
    arm(left, bend, 0.58 - 0.5 * gasp, 0.75 + 0.29 * dip, 0.46 + 0.66 * gasp)
    reach(right, 'stop', bend, 10, 7, 8)
    arm(left, 0.64 * see, 0.34, 0.17, 0.48)
    if (id === 1) reach(right, 'point', see, 13, -12, 4)
    else if (id === 2) reach(right, 'chin', 0.91 * see, -1, 1, 1)
    else reach(right, 'point', span(pulse, 1.27, 1.86, 2.42, 3.21) * weight, 18, -16, 0.84)
    return (air(pulse - 0.015) - air(pulse - 1.1) * 0.43) * weight
  }
}

// The gust moves first across the junction and then west along Works Road.
// On an answer the valve by that particular player becomes the source.
function alarm(echo: Echo, pos: Point) {
  if (echo.at >= 0 && echo.ring >= 0 && echo.ring < 4) {
    const from = grates[echo.at]
    const distance = dist(from, pos)
    if (distance < 12) return { from, time: echo.ring - distance * 0.076, listen: -100 }
  }
  if (echo.age < -0.01 || echo.age > 8) return
  const west = clamp(-pos.x, 0, 23.7)
  const roadZ = mix(grates[0].z, grates[1].z, Math.min(1, west / 11))
  const distance = Math.hypot(pos.x + west, pos.z - roadZ)
  if (distance > 9.6) return
  const time = echo.age - 1.15 - 0.168 * west - 0.058 * distance
  return { from: west > 17 ? grates[2] : west > 7.5 ? grates[1] : grates[0], time, listen: west < 8 ? echo.age : -100 }
}

export function crowdBeat(game: Tide, pos: Point, id: number, reduced: boolean, worker = false) {
  const cue = alarm(undertow(game), pos)
  if (!cue) return
  const role = worker ? 3 : id % 3
  const delay = 0.046 + ((id * 17) % 11) * 0.024
  const k = cue.time - delay
  const l = cue.listen - delay
  const hear = span(l, 0, 0.48, 1.06, 1.72) * (role === 1 ? 0.37 : 1)
  const shield = span(k, 0, 0.24, 0.53, 1.17)
  const trace = span(k, 0.61, 1.26, 1.94 + (id % 3) * 0.28, 3.27)
  const wait = Math.max(
    hear,
    span(k, -0.4, 0.15, 1.6 + (id % 3) * 0.34, 2.49 + (id % 3) * 0.39),
    role !== 1 && l >= 0 ? smooth(l / 0.44) * smooth((1.66 - k) / 0.6) : 0
  )
  if (!hear && !shield && !trace && !wait) return
  const next = grates[cue.from === grates[0] ? 1 : 2]
  const cross = smooth((k - 0.57) / 0.79)
  const spot = { x: mix(cue.from.x, next.x, cross), z: mix(cue.from.z, next.z, cross) }
  const attention = Math.max(hear, shield, trace)
  const yaw = Math.atan2(spot.x - pos.x, spot.z - pos.z)
  const side = id % 2 ? 1 : -1
  const respond: Response = (r, _feet, _quiet, travel) => {
    const { pelvis, chest, limbs, head } = r
    const hold = (reduced ? 0.54 : 1) * (1 - 0.46 * travel)
    const recoil = bell(k, 0, 0.118, 0.41) * hold
    const bend = bell(k, 0.072, 0.44, 1.22) * hold
    const stress = shield * hold
    const warn = trace * hold
    const look = hear * hold
    pelvis.position.y -= (id % 3 === 0 ? 18 : 11.5) * bend + 4 * recoil + 2.83 * look
    pelvis.position.z -= 6.9 * bend
    pelvis.position.x += side * (3.74 * bend - 2.2 * warn)
    chest.rotation.x += 0.39 * bend - 0.18 * recoil + 0.13 * look + 0.08 * warn
    chest.rotation.z += side * (0.14 * bend - 0.1 * warn)
    chest.rotation.y += side * (0.31 * bend + 0.25 * look)
    face(r, spot, attention, 0.54 * stress + 0.12 * look - 0.08 * warn, 0.38)
    head.rotation.z += side * (0.23 * look - 0.17 * bend)
    const a = worker ? 0 : id % 2
    const b = 1 - a
    if (role === 2) arm(limbs[b], look, -0.62, 0.49, 1.47, -0.6)
    else arm(limbs[a], look, 0.14, 0.5, 0.75)
    if (role === 0) arm(limbs[a], look * 0.93, -0.9, 0.51, 1.94)
    arm(limbs[a], stress, -0.89 - 0.17 * recoil, 0.71, 1.59)
    if (!worker) {
      arm(limbs[b], stress, 0.23, 0.78 + 0.43 * bend, 0.59)
      if (role === 2) {
        arm(limbs[b], stress, -0.72, 0.44, 1.67, -0.49)
        arm(limbs[b], warn, -0.21, 0.34, 1.62, -0.53)
        arm(limbs[a], warn, -1.27, 0.39, 0.42)
      }
    }
    if (worker) reach(limbs[a], 'point', warn, 10, -8, 8)
    else if (role === 0) arm(limbs[a], warn, -0.67, 0.56, 1.58, -0.34)
    else if (role === 1) arm(limbs[b], warn, -1.24, 0.38, 0.54)
    return air(k) * hold
  }
  return { respond, wait, attention, yaw, spot }
}

// Shoulders turn before a shopfront, a courier checks the strap of the
// satchel, somebody wipes their lenses. A conversation has a wider cadence
// than people who pass without exchanging a word.
export function streetHabits(
  clock: number,
  pose: Gesture,
  look: number,
  index: number,
  close: number
): Response | undefined {
  const age = clock + index * 2.761
  const t = (age + look * 1.41) % (12.4 + (look % 7) * 1.12)
  const talking = pose === 'talk'
  const gate = span(t, 0, 0.48, 1.77, 2.39)
  const near = pose === 'walk' ? smooth((3.42 - close) / 1.53) : 0
  if (!talking && !gate && !near) return
  const s = index % 2 ? 1 : -1
  const side = s > 0 ? 1 : 0
  return (r) => {
    const { head, chest, limbs, pelvis } = r
    if (near) {
      const yaw = head.rotation.y
      chest.rotation.y += yaw * near * 0.24
      head.rotation.z += 0.13 * near * s
      head.rotation.x += 0.12 * near
      pelvis.position.x += 1.46 * near * s
      limbs[side].shoulder.position.y += 1.7 * near
    }
    const tone = Math.sin(age * 3.48)
    if (talking) {
      const phrase = 0.5 + 0.5 * Math.sin(age * 2.12)
      chest.rotation.y += 0.16 * s * phrase
      head.rotation.x += 0.12 * tone
      pelvis.position.x += 3.81 * s * phrase
      pelvis.position.y -= 1.5 * phrase
      arm(limbs[0], 0.74 * phrase, -0.5, 0.4 + 0.28 * phrase, 0.92 + 0.21 * tone)
    } else if (gate) {
      if (look === 2 || look === 5 || look === 12) {
        arm(limbs[side], gate, -0.48, 0.21, 1.72, -0.72)
        limbs[side].shoulder.position.y += gate * (2.68 + 0.72 * tone)
        chest.rotation.z += s * 0.09 * gate
        head.rotation.x += 0.16 * gate
      } else if (look % 2) {
        chest.rotation.x += 0.047 * gate
        head.rotation.x += 0.23 * gate
        head.rotation.y += 0.27 * gate * s
        arm(limbs[side], gate, -0.62, 0.42, 1.75, -0.34)
      } else {
        chest.rotation.y += 0.21 * s * gate
        head.rotation.x += 0.11 * gate
        head.rotation.y -= 0.14 * s * gate
        arm(limbs[side], gate, -0.94, 0.34, 2.11, -0.34)
      }
    }
    return 0
  }
}

// Peaks follow the actual mechanical sounds, with a much slower release on
// the third, low reply. Music/mute state is deliberately irrelevant.
export function needle(game: Tide, reduced: boolean) {
  const cue = undertow(game)
  const decay = (x: number, span: number) => (x >= 0 && x < span ? (1 - x / span) ** 2 : 0)
  const pair = (x: number) => Math.max(decay(x, 0.35), decay(x - 0.25, 0.35))
  const beat = Math.max(
    pair(cue.age) * 0.82,
    decay(cue.age - 1.15, 1.43),
    pair(cue.press) * 0.81,
    decay(cue.ring, 1.57)
  )
  if (reduced) return 0.28 + beat * 0.24
  const t = game.p.clock
  return Math.min(
    1,
    0.17 + Math.sin(t * 2.9) * 0.055 + Math.sin(t * 5.79) * 0.044 + Math.min(0.33, game.speed * 0.048) + beat
  )
}
