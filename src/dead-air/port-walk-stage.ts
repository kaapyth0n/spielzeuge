import { Vector3, type PerspectiveCamera } from 'three'
import type { ActorMotion, createActor } from './actors'
import { gestureRig, type GestureName } from './actors-gesture'
import { delivery } from './delivery'
import { clamp, mix } from './port'
import type { Take } from './port-stage'
import { walkMarks } from './port-walk-spots'

type Rig = ReturnType<typeof createActor>
type Walk = NonNullable<Take['walk']>
const ease = (n: number) => {
  const t = clamp(n, 0, 1)
  return t * t * (3 - 2 * t)
}
const ear = new Vector3()
function performer(actor: Rig) {
  return {
    actor,
    arms: actor.body.limbs.map((limb) => gestureRig(limb, Math.abs(limb.shoulder.position.x) > 22, true)),
    stride: 0,
    pivot: 0,
    turn: 0,
    lean: 0,
    bow: 0,
  }
}
type Performer = ReturnType<typeof performer>

// Solve the tap before leg IK. Keep one sole planted throughout, and lift
// the other between its two contact points. Retarget interrupted steps.
function dance(step: Performer, hero: boolean, take: Take, cue: Walk): ActorMotion['respond'] {
  const live = cue.beat >= 0
  const turn = live && !!(cue.notes & (1 << cue.beat))
  const time = (live ? cue.age : take.elapsed) - (hero === live ? 0 : 0.15)
  const t = !live && time > 0.85 ? time - 0.85 : time
  const tap = live || cue.answer === 0 ? ease(t / 0.23) * ease((0.74 - t) / 0.3) : 0
  const response = 1 - Math.exp(-18 * take.dt)
  step.stride = mix(step.stride, tap, response)
  step.pivot = mix(step.pivot, turn ? tap : 0, response)
  const { stride, pivot } = step
  return ({ pelvis, head }, feet) => {
    const foot = feet[hero ? 1 : 0]
    const side = hero ? 1 : -1
    foot.ankle.x += side * (14 * stride - 8 * pivot)
    foot.ankle.y += 8 * Math.sin(stride * Math.PI)
    foot.ankle.z -= 12 * pivot
    pelvis.position.x += side * (7 * stride - 4 * pivot)
    pelvis.position.y -= 4.6 * stride
    pelvis.rotation.y += 0.21 * pivot
    head.rotation.y -= 0.16 * pivot
    return 0
  }
}

// Each touch travels through the player first, then the other performer.
// Keep the wrists on the local clock, even during holds and silent lines.
function play(part: Performer, hero: boolean, side: number, take: Take, cue: Walk, reduced: boolean) {
  const { id, answer, beat, notes, age } = cue
  const live = beat >= 0
  const high = live ? !!(notes & (1 << beat)) : answer === 1
  const t = (live ? age : take.elapsed) - (hero === live ? 0 : 0.19)
  const hold = live ? (id === 3 && high ? 0.69 : 0.4) : 1.44
  const attack = live ? 0.16 : 0.65
  const w = ease(t / attack) * ease((hold + 0.52 - t) / 0.52)
  const off = hero && !live && answer < 0
  const amplitude = (reduced ? 0.32 : 1) * (off ? 0 : 1)
  const stroke = Math.sin(Math.PI * ease(t / (hold + 0.44)))
  const sway = Math.cos(Math.PI * ease(t / (hold + 0.44)))
  const { chest, head } = part.actor.body
  const near = side > 0 ? 1 : 0
  const far = 1 - near
  const strength = amplitude * w
  const release = 1 - Math.exp(-take.dt * 14)
  part.lean = mix(part.lean, strength, release)
  const reach = (index: number, pose: GestureName, x: number, y: number, z: number, weight = strength) =>
    part.arms[index].actuate(pose, weight, 0, x, y, z, take.dt, false)
  switch (id) {
    case 0: // Two parallel tracks, or draw a bend with one finger.
      reach(far, 'point', high ? -9 - 11 * sway : -5, -8 - 6 * stroke, -5 + 9 * stroke)
      chest.rotation.x += 0.1 * part.lean
      break
    case 1: // Alternate the high and low punches between four hands.
      reach(high ? near : far, 'fist', -7, (high ? 4 : -4) - 8 * stroke, 3 + 4 * stroke)
      reach(high ? far : near, 'offer', -8, -9, -8)
      break
    case 2: {
      // The shoulder carries the last turn through an early tap.
      part.turn = mix(part.turn, (high ? 0.43 : 0.16) * sway * strength * side, release)
      chest.rotation.y += part.turn
      head.rotation.y -= part.turn * 0.62
      chest.rotation.z -= part.lean * 0.093
      reach(far, 'offer', -9, high ? 16 * stroke : 3 * sway, 1)
      break
    }
    case 3: // Lift to signal; cup a palm to catch the reply.
      reach(far, hero ? 'stop' : 'open', -6, 7 + 4 * stroke, -4)
      break
    case 4: // An impulse followed by a catch.
      reach(far, 'stop', -3, -6, high ? 7 - 12 * stroke : -5 + 12 * stroke)
      part.bow = mix(part.bow, (high ? -0.11 : 0.13) * strength * stroke, release)
      chest.rotation.x += part.bow
      break
    case 5: // Wind back the jingle, or lean in and listen.
      head.rotation.z += side * 0.15 * part.lean
      ear.set(side * 19.2, 10, 4.2).applyQuaternion(head.quaternion)
      reach(near, 'headset', side * ear.x - 21.1, ear.y - 8.8, ear.z - 0.2)
      reach(far, 'point', -6, -6 + sway * 4, -6 + 4 * stroke, high ? strength : 0)
  }
}

// Blocking is relative to the actual landmark, on the pavement outside
// the traffic lane. Offsets are visual only and never move the save.
const setback = [1.52, 1.49, 1.48, 1.44, 3.18, 1.91]
export function walkStage(camera: PerspectiveCamera, reduced: boolean) {
  let player: Performer | undefined, guest: Performer | undefined
  let original = 0,
    open = 0,
    aspect = 0,
    push = 0,
    age = 0,
    wide = 0
  function reset() {
    if (!original) return
    camera.fov = original
    camera.clearViewOffset()
    original = open = push = age = wide = 0
    player = guest = undefined
  }
  function frame(hero: Rig, companion: Rig, take: Take, cue: Walk, clock: number) {
    if (!original) original = camera.fov
    const { id, answer, revisit } = cue
    const { dt, elapsed, duration, text } = take
    const { x, y, z, dir, dx, dy, dz, span } = walkMarks[id]
    const space = clamp(1 - take.bottom, 0.35, 0.9)
    // A rotated screen needs its new gate on the very first frame.
    const resized = Math.abs(camera.aspect - aspect) > 0.1
    open = !open || reduced || resized ? space : mix(open, space, 1 - Math.exp(-9 * dt))
    aspect = camera.aspect
    age += dt
    const motion = reduced ? 0 : 1 - Math.exp(-0.59 * age)
    const gate = 1000 * camera.aspect
    function focus(height: number, distance: number, line: number) {
      camera.fov = (Math.atan2(height / 2, distance) * 360) / Math.PI
      camera.setViewOffset(gate, 1000, 0, (0.5 - line) * 1000, gate, 1000)
      camera.updateMatrixWorld()
      return distance + 0.4
    }
    if (revisit) {
      hero.root.visible = companion.root.visible = false
      const shift = dx + motion * 0.09
      camera.position.set(x + shift, y + dy, z + dir * dz)
      camera.lookAt(x, y, z)
      return focus(span * Math.max(1.35 / camera.aspect, 1 / open), Math.hypot(shift, dy, dz), open / 2)
    }

    const cx = x - (id === 0 ? 0.49 : 0)
    const cz = z + dir * setback[id]
    const voice = delivery.take(text, elapsed, duration)
    const speaking = !!text && voice.speech < duration
    const live = cue.beat >= 0
    const accent = (live ? cue.age : elapsed) - (live ? 0 : 0.15)
    const glance = (hero: boolean) => {
      const t = accent - (hero === live ? 0 : 0.22)
      const travel = ease(t / (live ? 0.12 : 0.46)) * ease(((live ? 0.8 : 1.97) - t) / 0.48)
      const pitch = [0.42, 0.29, 0.28, -0.12, 0.07, 0.21][id]
      const yaw = [0.09, 0.03, 0.02, 0.54, 0.34, 0.14][id]
      return { yaw: (hero ? 1 : -1) * yaw, pitch, weight: travel }
    }
    const left = hero.root.position,
      right = companion.root.position
    left.set(cx - dir * 0.54, 0.045, cz + dir * 0.085)
    right.set(cx + dir * 0.54, 0.045, cz - dir * 0.085)
    function act(part: Performer, human: boolean) {
      const { actor } = part
      const other = human ? right : left
      const side = human ? -1 : 1
      actor.animate('idle', (clock + age) * 60, {
        dt: Math.max(0.001, dt),
        speed: 0,
        look: { x: other.x, z: other.z, y: 1.665 },
        respond: id === 2 && !reduced ? dance(part, human, take, cue) : undefined,
        performance: {
          reduced,
          elapsed,
          duration,
          text,
          ...voice,
          role: human ? 'listen' : speaking ? 'speak' : 'wait',
          mood: answer < 0 ? take.mood : 'warm',
          focus: glance(human),
        },
      })
      // Open the shoulders toward the lens; the neck and pupils keep
      // the partner in view when the hand returns from the landmark.
      actor.root.rotation.y += 0.38 * side
      actor.body.head.rotation.y -= 0.22 * side
      play(part, human, side, take, cue, reduced)
    }
    if (player?.actor !== hero) player = performer(hero)
    if (guest?.actor !== companion) guest = performer(companion)
    act(player, true)
    act(guest, false)

    const settling = answer >= 0 ? 1 : 0
    push = reduced ? 0 : mix(push, settling, 1 - Math.exp(-dt * 2.1))
    // Stay wide between taps. Ease back to the faces after both shoes land.
    const dancing = id === 2 && ((live && cue.age < 1.22) || (answer === 0 && elapsed < 1.98))
    wide = reduced ? 0 : mix(wide, dancing ? 1 : 0, 1 - Math.exp(-dt * (dancing ? 7 : 2.8)))
    const distance = 1.88 - push * 0.23 + wide * 0.89
    const offset = -0.03 * motion + 0.12 * push
    const height = 1.665 + (id === 0 ? 0.44 : 0.034) - push * 0.03 + wide * 0.23
    camera.position.set(cx + dir * offset, height, cz + dir * distance)
    camera.lookAt(cx, 1.665, cz)
    const closeLine = id === 1 ? 0.41 : id === 3 ? 0.38 : 0.34
    // On tall phones the hair and boots sit between two rows of controls.
    const tall = camera.aspect < 0.8
    const spanY = mix(0.95, tall ? 2.56 : 2.42, wide)
    const frameHeight = Math.max(1.76 / camera.aspect, spanY / open) * (1 - push * 0.044)
    return focus(frameHeight, distance, open * mix(closeLine, tall ? 0.22 : 0.195, wide))
  }
  return { frame, reset }
}
