import * as T from 'three'
import { createActor } from './actors'
import { performer, type ActorPerformance } from './actors-performance'
import { coverLook } from './frequency-tailor'
import { poster } from './frequency-paint'
import { mark, handMark } from './frequency-gesture'
import type { KeyShadow } from './night-shadow'

export function protagonist(scene: T.Scene, id: number, time: { value: number }, reduced: boolean, key: KeyShadow) {
  const rig = createActor(id)
  const { body, root } = rig
  const { pelvis, chest, head, limbs, face, pupils, locks, ends } = body
  const mesh = pelvis.parent as T.SkinnedMesh
  const shape = coverLook(body, mesh, id)
  const warmth = { value: 0.59 }
  const look = poster(time, warmth, key, id)
  mesh.geometry = shape
  mesh.material = look
  mesh.frustumCulled = false
  mesh.layers.enable(4)
  scene.add(root)
  const actor = performer(id, body, face!)
  const hand = handMark(body, id)
  const eye = new T.Vector3()
  const baseAngle = [-1.279, -0.53, -0.757][id]
  const bearing = [-0.432, -0.291, -0.344][id]
  const nod = [-0.069, 0.026, -0.058][id]
  let first = true,
    age = 0,
    active = -1,
    since = 0,
    eyeYaw = 0,
    eyePitch = 0,
    turn = 0,
    tilt = 0
  function pose(dt: number, over: number, px: number, py: number, reset: boolean, take?: ActorPerformance) {
    first = first || reset
    if (reduced) {
      dt = 0
      over = -1
      px = py = 0
    }
    if (first) age = 0
    age += dt
    if (over !== active || first) {
      active = over
      since = 0
    }
    since += dt
    const wave = age % (14.43 + id * 1.72)
    const headTurn = mark(wave, 2.91, 7.13, 0.97) + mark(wave, 10.36, 12.41, 0.84) * 0.34
    const direct = mark(wave, 2.72, 7.19, 0.46)
    const reach = mark(wave, 6.731 + id * 0.53, 10.284 + id * 0.53, 0.92)
    const glance = active < 0 ? 0 : mark(since, 0, 2.96, 0.29)
    const dip = active < 0 ? 0 : mark(since, 0.033, 0.81, 0.39)
    const t = age
    const breath = Math.sin(t * 2.08)
    const bodyShift = Math.sin(0.69 * t)
    const aimX = 0.086 * px - 0.114 * glance + 0.19 * headTurn
    const aimY = 0.086 * py + glance * (0.049 + over * 0.026) + 0.059 * dip
    const rate = first ? 1 : 1 - Math.exp(-dt * 5.29)
    const quick = first ? 1 : 1 - Math.exp(-dt * 17.42)
    turn += (aimX - turn) * rate
    tilt += (aimY - tilt) * rate
    eyeYaw += (0.052 * px + 0.063 * direct - 0.031 * glance - eyeYaw) * quick
    eyePitch += (0.036 * py + glance * (0.013 + 0.011 * over) - eyePitch) * quick
    const posture = baseAngle + 0.047 * bodyShift + 0.106 * headTurn + 0.132 * reach
    const yaw = bearing + turn + 0.029 * Math.sin(1.43 * t) - 0.048 * reach
    const pitch = nod + tilt + 0.031 * reach - 0.019 * Math.sin(0.93 * t)
    pelvis.position.set(0.639 * bodyShift, -18.7, 0)
    pelvis.rotation.set(0, baseAngle * 0.76, 0)
    chest.position.set(0, 10 + 0.33 * breath, 0)
    chest.rotation.set(
      0.019 + 0.022 * breath - 0.036 * reach,
      posture - pelvis.rotation.y,
      -0.019 + 0.013 * bodyShift,
      'YXZ'
    )
    head.position.y = id === 0 ? 42.24 : 43.08
    head.rotation.set(pitch, yaw - posture, -0.094 + 0.074 * headTurn - 0.059 * reach, 'YXZ')
    pupils.rotation.set(0.033 + eyePitch, -0.016 + eyeYaw * 0.72, 0)
    locks.rotation.set(0.094 + 0.052 * Math.sin(2.84 * t), -0.173 - 0.046 * Math.sin(t * 2.64), 0.071 + 0.046 * breath)
    ends.rotation.set(0.032 + 0.053 * breath, 0.118 + 0.064 * bodyShift, 0.053)
    for (const l of limbs)
      l.shoulder.position.y =
        (id === 0 && l.s > 0 ? 34.54 : 31.39) + 0.311 * breath + (l.s === (id === 0 ? -1 : 1) ? 1.044 * reach : 0)
    const mood = id === 1 ? (headTurn > 0.6 ? 'calm' : 'guarded') : 'warm'
    actor.play(take ?? { role: 'wait', mood, text: '', elapsed: t + 3.26 - id * 0.544, duration: 5.82, reduced }, dt, first)
    first = false
    for (const l of limbs) {
      l.shoulder.rotation.set(
        (id === 0 && l.s > 0 ? -0.22 : 0.183) + 0.033 * breath,
        0.091,
        l.s * (0.249 + 0.028 * bodyShift),
        'YXZ'
      )
      l.elbow.rotation.set(-0.37 + 0.066 * bodyShift, 0, 0)
      l.wrist.rotation.set(0, 0, 0)
      l.fingers.rotation.set(0, 0, -l.s * 0.243)
    }
    hand(reach, t)
    return head.localToWorld(eye.set(0, 14.4, 6.32))
  }
  return {
    root,
    pose,
    dispose() {
      root.removeFromParent()
      shape.dispose()
      look.dispose()
      rig.dispose()
    },
  }
}
