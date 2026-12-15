import { strandMotion } from './hair-dynamics'
import * as T from 'three'
import { createActor } from './actors'
import { performer } from './actors-performance'
import type { Limb } from './actors-motion'
import type { NightMood } from './night-stage'
import { tailored } from './night-dress'
import { portraitMaterial, type PortraitLight } from './night-portrait'
import type { KeyShadow } from './night-shadow'
import type { V } from './night-forge'
import { delivery } from './delivery'

type Cue = { at: V; ray: V; palm: V; curl: number; spread: number; point?: number }
// Poses are wrist constraints in table space. A cue travels continuously
// between these marks, including if the text changes mid-syllable.
const rest: Cue = { at: [18, 5.08, 43], ray: [-0.62, -0.13, 0.86], palm: [-0.2, -1, 0.1], curl: 0.13, spread: 0.24 }
const offer: Cue = {
  at: [19, 18.3, 44],
  ray: [-0.41, 0.28, 0.84],
  palm: [-0.37, 0.89, -0.27],
  curl: 0.22,
  spread: 0.86,
}
const tell: Cue = { at: [17, 25, 34], ray: [-0.34, 0.89, 0.41], palm: [-0.91, 0.11, 0.26], curl: 0.33, spread: 0.66 }
const protect: Cue = { at: [8, 14, 24], ray: [-0.83, 0.52, -0.23], palm: [-0.3, 0.07, -0.97], curl: 0.18, spread: 0.58 }
const cheek: Cue = {
  at: [11, 32.4, 22],
  ray: [-0.19, 0.94, -0.23],
  palm: [-0.86, -0.1, -0.38],
  curl: 0.51,
  spread: 0.33,
  point: 0.13,
}
const wave: Cue = { at: [26, 36, 22], ray: [-0.12, 0.99, 0.21], palm: [-0.33, 0.04, 1], curl: 0.082, spread: 0.81 }
const indicate: Cue = {
  at: [11, 5.08, 47],
  ray: [-0.24, -0.11, 0.94],
  palm: [-0.27, -1, 0.12],
  curl: 0.18,
  spread: 0.2,
  point: 0.07,
}
const frame: Cue = { ...indicate, at: [14, 5.08, 40.2] }
const clasp: Cue = {
  at: [14, 16.21, 32],
  ray: [-0.83, 0.23, 0.58],
  palm: [-0.31, -0.27, -0.82],
  curl: 0.62,
  spread: 0.27,
}
const open: Cue = { at: [25, 23, 29], ray: [0.34, 0.83, 0.44], palm: [-0.32, 0.17, 0.94], curl: 0.29, spread: 0.87 }
const salute: Cue = {
  at: [18, 36.8, 24],
  ray: [-0.62, 0.76, 0.06],
  palm: [-0.11, -0.06, 0.99],
  curl: 0.46,
  spread: 0.39,
  point: 0.04,
}
const fist: Cue = { at: [14, 21, 29], ray: [-0.16, 0.86, 0.27], palm: [-0.46, 0.04, -0.84], curl: 0.94, spread: 0.1 }
const star: Cue = {
  at: [24, 38, 27],
  ray: [-0.12, 0.99, 0.08],
  palm: [-0.69, 0.16, 0.61],
  curl: 0.67,
  spread: 0.29,
  point: 0.05,
}
const farewell = [salute, protect, wave, star, fist, offer]
const cues: Record<NightMood, Cue[]> = {
  calm: [tell, offer, cheek, protect],
  warm: [protect, offer, cheek, tell],
  guarded: [cheek, clasp, tell, clasp],
  sad: [protect, cheek, clasp, protect],
  urgent: [open, tell, indicate, offer],
}
const cap = (x: number) => Math.max(0, Math.min(x, 1))
const mix = (x: number, y: number, t: number) => x + (y - x) * t
function smooth(x: number) {
  const u = cap(x)
  return u * u * (3 - 2 * u)
}
const interval = (t: number, a: number, b: number, r = 0.41) => smooth((t - a) / r) * smooth((b - t) / r)

function arm(limb: Limb, wide: boolean) {
  const { s, shoulder, elbow, wrist, hand, fingers } = limb
  const destination = new T.Vector3(),
    pole = new T.Vector3(),
    x = new T.Vector3(),
    y = new T.Vector3(),
    z = new T.Vector3()
  const upper = new T.Vector3(),
    lower = new T.Vector3(),
    palm = new T.Vector3(),
    ray = new T.Vector3()
  const rot = new T.Quaternion(),
    m = new T.Matrix4(),
    v = new T.Vector3(),
    goal = new T.Vector3(),
    normal = new T.Vector3(),
    axis = new T.Vector3()
  const axisScratch = new T.Vector3()
  let curl = 0,
    index = 0,
    spread = 0
  return (
    pose: Cue,
    weight: number,
    wiggle: number,
    emphasis: number,
    breath: number,
    dt: number,
    snap: boolean,
    tips: T.Vector3[],
    tap: number
  ) => {
    const pointing = pose === indicate || pose === frame
    const motion = pointing ? 0 : weight * emphasis
    const ease = snap ? 1 : 1 - Math.exp(-dt * 12.7)
    const relaxed = rest
    const interp = (a: V, b: V) => v.set(s * mix(a[0], b[0], weight), mix(a[1], b[1], weight), mix(a[2], b[2], weight))
    interp(relaxed.at, pose.at)
    v.x += s * ((wide ? 2 : 0) + motion * 1.7 + wiggle * 1.44 * (0.04 + weight * 0.96))
    v.y += 3 * motion + Math.sin(weight * Math.PI) * (pointing ? 0.62 : 4.81) + 0.085 * breath + (wide ? 0.44 : 0)
    v.z += 1.38 * motion + wiggle * (0.04 + weight * 0.96)
    goal.lerp(v, ease)
    interp(relaxed.ray, pose.ray)
    if (pose === wave) v.x += 0.38 * wiggle * weight
    if (pose === indicate) v.y += 0.31 * tap
    axis.lerp(v, ease)
    normal.lerp(interp(relaxed.palm, pose.palm), ease)
    curl = mix(curl, mix(relaxed.curl, pose.curl, weight), ease)
    spread = mix(spread, mix(relaxed.spread, pose.spread, weight), ease)
    index = mix(index, mix(relaxed.curl, pose.point ?? pose.curl, weight), ease)
    // The upper-arm plane is resolved in world coordinates. An outward
    // elbow leaves the table rim and the glass of tea clear.
    shoulder.getWorldPosition(x)
    destination.subVectors(goal, x)
    const range = Math.max(9.4, Math.min(51.16, destination.length()))
    destination.normalize()
    pole.set(
      s * (1.31 - weight * 0.42),
      (wide ? 0.077 : -0.4) - (pointing ? 0.02 : 0.53) * weight,
      0.28 + weight * (pointing ? 0.13 : 0.68)
    )
    pole.addScaledVector(destination, -pole.dot(destination)).normalize()
    const c = (28 * 28 + range * range - 23.2 * 23.2) / (2 * range)
    upper
      .copy(destination)
      .multiplyScalar(c)
      .addScaledVector(pole, Math.sqrt(Math.max(0, 28 * 28 - c * c)))
    lower.copy(destination).multiplyScalar(range).sub(upper).normalize()
    upper.normalize()
    y.copy(upper).negate()
    x.crossVectors(y, lower).normalize()
    z.crossVectors(x, y)
    shoulder.quaternion.setFromRotationMatrix(m.makeBasis(x, y, z))
    shoulder.parent!.getWorldQuaternion(rot)
    shoulder.quaternion.premultiply(rot.invert())
    elbow.rotation.set(-Math.acos(Math.max(-1, Math.min(1, upper.dot(lower)))), 0, 0)
    ray.copy(axis).normalize()
    const facing = ray.dot(lower)
    if (facing < 0.34) ray.lerp(lower, Math.min(0.77, 0.34 - facing)).normalize()
    palm.copy(normal).multiplyScalar(-s)
    y.copy(ray).negate()
    z.crossVectors(palm, y).normalize()
    x.crossVectors(y, z).normalize()
    wrist.quaternion.setFromRotationMatrix(m.makeBasis(x, y, z))
    elbow.getWorldQuaternion(rot)
    wrist.quaternion.premultiply(rot.invert())
    fingers.rotation.set(0, 0, 0)
    for (let i = 0; i < 4; i++) {
      const d = hand!.digits[i]
      const flex = cap((i === 3 || (i === 2 && pose === salute) ? index : curl) + 0.11 - 0.035 * i + 0.074 * motion)
      d.base.rotation.set((1.5 - i) * spread * 0.153, 0, -s * (0.87 * flex - 0.059))
      d.tip.rotation.z = -s * 1.17 * flex
    }
    hand!.thumb.rotation.set(0.16 * curl - 0.42 * spread, -s * (0.42 * spread - 0.61 * curl), -s * 0.36 * curl)
    // Measure the animated pads, then flex the wrist to plant the lowest
    // fingertip. This follows the real chain even while the chest turns.
    const tipLengths = [5.04, 6.04, 6.82, 6.34]
    const w = wide ? 1.14 : 1
    const base = s < 0 ? 0 : 4
    function sample() {
      wrist.updateWorldMatrix(true, true)
      let low = Infinity
      for (let j = 0; j < 4; j++) {
        const d = hand!.digits[j].tip
        const a = tips[base + j].set(-s * 0.46, -(tipLengths[j] - 2.56) * w, 0).applyMatrix4(d.matrixWorld)
        low = Math.min(low, a.y - 0.66 * w)
      }
      return low
    }
    const low = sample()
    const anchor = (1 - tap) * (1 - smooth((goal.y - (wide ? 5.56 : 5.11)) / 2.1))
    if (anchor > 0 && ray.z > 0.42) {
      const angle = Math.max(-0.15, Math.min(0.18, (low + 0.05) / (12.54 * w * ray.z))) * anchor
      elbow.getWorldQuaternion(rot)
      axisScratch.set(1, 0, 0).applyQuaternion(rot.invert())
      wrist.quaternion.premultiply(rot.setFromAxisAngle(axisScratch, angle))
      sample()
    }
  }
}
export type Direction = PortraitLight & {
  focus: { yaw: number; pitch: number; weight: number }
  lean: number
  tilt: number
  smile: number
  reach: number
}
export function guest(
  scene: T.Scene,
  id: number,
  time: { value: number },
  reduced: boolean,
  key: KeyShadow,
  direction?: Direction
) {
  const rig = [0, 1, 2, 6, 7, 8][id],
    wide = id === 1 || id === 4
  const avatar = createActor(rig),
    b = avatar.body
  const { chest, pelvis, head, limbs, locks, pupils, ends, face } = b
  const mesh = pelvis.parent as T.SkinnedMesh
  const warmth = { value: 0 }
  const geometry = tailored(b, mesh, rig),
    material = portraitMaterial(time, warmth, key, direction)
  mesh.geometry = geometry
  mesh.material = material
  mesh.frustumCulled = false
  mesh.layers.enable(4)
  scene.add(avatar.root)
  const comb = strandMotion(b, rig)
  const actor = performer(rig, b, face!),
    arms = limbs.map((l) => arm(l, wide))
  const gaze = new T.Vector3()
  const posture = [0.21, -0.19, -0.24, 0.32, -0.13, 0.17][id],
    incline = [0.093, 0.138, 0.17, 0.046, 0.16, 0.075][id]
  let prior = '',
    angle = 0,
    focus = 0,
    seed = 0,
    age = 0,
    cut = -1,
    clock = 0,
    drawn = false
  const movement = reduced ? 0.26 : 1
  function pose(
    dt: number,
    text: string,
    mood: NightMood,
    shot: number,
    cam: T.Vector3,
    wrists: T.Vector3[],
    tips: T.Vector3[],
    beam?: number
  ) {
    // The insert and farewell belong to the carriage. A directed
    // conversation supplies its own eyeline and reaction instead.
    const insert = !direction && shot === 3
    const reach = direction?.reach ?? 0
    const leaving = !direction && shot === 4
    const snap = !drawn
    const change = text !== prior || shot !== cut
    if (change) {
      seed = (seed + 1 + text.length + id) % 41
      prior = text
      cut = shot
      age = 0
    }
    drawn = true
    age += dt
    clock += dt
    const duration = Math.max(1.48, text.length * 0.072)
    const t = clock + id * 0.976
    const wave1 = movement * Math.sin(t * 1.36),
      breath = Math.sin(t * 2.22) * movement
    const float = wave1 * 0.66 + 0.34 * Math.cos(3.2 * t) * movement
    const coast = snap ? 1 : 1 - Math.exp(-dt * 6.44)
    warmth.value = mix(warmth.value, mood === 'warm' ? 1 : 0, coast)
    const yaw = beam === undefined ? Math.atan2(cam.x, cam.z) : Math.atan2((beam - 50) * 0.265, 53) * 2.1
    const windowLook = leaving
      ? smooth((age - duration * 0.77) * 1.12)
      : !direction && shot === 0
      ? 0.36 * (1 - smooth(age * 1.39))
      : 0
    const target = insert ? 0.67 : 0
    focus = mix(focus, target, coast)
    angle = mix(angle, (yaw - 0.5 * windowLook * movement) * (1 - focus), coast)
    const bodyLean = incline + (direction?.lean ?? 0) + 0.022 * wave1 + 0.109 * focus + 0.008 * breath
    pelvis.position.set(0, -18.7, 0)
    pelvis.rotation.set(0, 0, 0)
    chest.position.set(0, 10 + 0.35 * breath, 0)
    chest.rotation.set(bodyLean, posture + 0.05 * float, -0.093 * posture + 0.014 * wave1, 'YXZ')
    head.rotation.set(
      -bodyLean + 0.015 * breath + 0.61 * focus,
      angle - posture - 0.042 * float,
      0.15 * posture + 0.024 * wave1 + (direction?.tilt ?? 0),
      'YXZ'
    )
    pupils.rotation.set(0.021 * focus, 0, 0)
    locks.rotation.set(-bodyLean * 0.61 + 0.03 * breath, -0.11 * angle, 0.065 * float)
    ends.rotation.set(0.041 * breath, 0.091 * wave1, 0.052 * float)
    for (const l of limbs) l.shoulder.position.y = 30
    if (snap) actor.play({ role: 'wait', mood, text, elapsed: id === 2 ? 0.41 : 0.17, duration, reduced }, 0, true)
    const voice = delivery.take(text, age, duration)
    actor.play(
      {
        role: text && voice.speech < duration ? 'speak' : 'wait',
        mood,
        text,
        elapsed: age,
        duration,
        reduced,
        ...voice,
        focus: insert ? { yaw: beam === undefined ? 0.045 : (beam - 50) * 0.0035, pitch: 0.29 } : direction?.focus,
      },
      dt,
      false
    )
    if (direction) {
      // Relax the brow and let the smile arrive after the eyes. Apply
      // the lift to the same commissures as speech, preserving lip seal.
      for (const [i, corner] of face!.corners.entries()) {
        const lift = direction.smile * (wide ? 1.24 : 1) * (i ? 1 : 0.84)
        corner.position.y += lift
        corner.position.x += (i ? 1 : -1) * lift * 0.28
        face!.brows[i].rotation.z -= (i ? 1 : -1) * lift * 0.083
      }
    }
    const active = age < duration + 0.54
    const wait = Math.max(0, age - duration - 0.58)
    const block = active ? Math.floor(age / 2.39) : Math.floor(wait / 4.86)
    const beat = active ? age % 2.39 : wait % 4.86
    const express = active
      ? interval(beat, 0.012, 2.27, 0.49) * smooth((duration + 0.55 - age) * 1.94)
      : interval(beat, 0.2, 3.8, 0.87) * 0.77
    const flourish = Math.sin(beat * 4.62) * 0.29 + 0.51 * Math.sin(beat * 2.35)
    const primary = [1, 0, 1, 0, 1, 0][id]
    // Nika repeats the three taps from her radio call. Grom's mechanical
    // fingers gradually steady as the conversation warms.
    const taps = id === 5 && insert && age < 2.32 ? interval((age - 0.96) % 0.44, 0.04, 0.33, 0.13) * movement : 0
    const tremor = id === 4 ? movement * (1 - warmth.value) * 0.26 * Math.sin(clock * 31) : 0
    for (let i = 0; i < 2; i++) {
      const first = i === primary
      const cue =
        insert || reach > 0
          ? reach > 0 && (id === 2 || id === 5)
            ? frame
            : indicate
          : leaving && block === 0 && active
          ? farewell[id]
          : active
          ? cues[mood][(seed + block) % 4]
          : [cheek, clasp, tell][(id + block) % 3]
      const weight =
        insert || reach > 0
          ? first
            ? insert
              ? smooth(age / 0.56)
              : reach
            : 0
          : first
          ? express
          : mood === 'urgent'
          ? interval(beat, 0.22, active ? 2.16 : 4.39, 0.68) * 0.51
          : 0
      arms[i](
        first ? cue : mood === 'urgent' ? offer : clasp,
        weight * movement,
        first ? float + 0.28 * wave1 + tremor : float * 0.38,
        flourish,
        breath,
        dt,
        snap,
        tips,
        first ? taps : 0
      )
      limbs[i].wrist.getWorldPosition(wrists[i])
    }
    comb(dt, snap || reduced)
    head.getWorldPosition(gaze)
    gaze.y += 13.92
    gaze.z += 10.32
    return gaze
  }
  return {
    pose,
    dispose: () => {
      geometry.dispose()
      material.dispose()
      avatar.dispose()
    },
  }
}
