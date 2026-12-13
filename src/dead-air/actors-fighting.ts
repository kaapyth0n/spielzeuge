import { setLids } from './actors-expression'
import type { ActorMotion, Body, performanceRig } from './actors-motion'
import { Quaternion, Vector3, type Bone } from 'three'
import { empty, mix, clamp, ramp, skeleton, rad, type Frame } from './actors-pose'
import { sample, contactOf } from './actors-moves'
import { slipstream } from './actors-trace'

export type ActionMove =
  | 'idle'
  | 'walk'
  | 'run'
  | 'ready'
  | 'jump'
  | 'land'
  | 'dash'
  | 'guard'
  | 'parry'
  | 'jab'
  | 'cross'
  | 'kick'
  | 'heavy'
  | 'wind'
  | 'hurt'
  | 'down'
  | 'stun'
  | 'sweep'
  | 'dodge'
  | 'charge'

export type ActionMotion = {
  move: ActionMove
  /** One interval per move. The engine can hold progress for hit stop. */
  progress: number
  /** First contact, in the same interval. */
  impact?: number
  dt: number
  speed?: number
  support?: ActorMotion['support']
  side?: number
  strafe?: number
  look?: { x: number; z: number; y?: number }
  vy?: number
  air?: boolean
  reduced?: boolean
  /** Stay down when defeated, otherwise recover before the end of the move. */
  ko?: boolean
}
const gait = (move: ActionMove) => move === 'run' || move === 'idle'
const dodge = (move: ActionMove) => move === 'dash' || move === 'dodge'
const strike = (move: ActionMove) =>
  move === 'jab' || move === 'cross' || move === 'kick' || move === 'heavy' || move === 'sweep'
const loaded = (move: ActionMove) => move === 'wind' || move === 'charge'
const winding = (move: ActionMove) => strike(move) || loaded(move)
const hurt = (move: ActionMove) => move === 'hurt' || move === 'down' || move === 'stun'

// A short, low shuffle independent of facing. Each supporting boot stays at
// its touchdown point while the other recovers in the new travel direction.
function footwork(r: Body) {
  const anchors = [
    { x: 0, z: 0, set: false },
    { x: 0, z: 0, set: false },
  ]
  let phase = 0,
    weight = 0,
    vx = 0,
    vz = 1
  const mesh = r.pelvis.parent!
  return function step(frame: Frame, v: ActionMotion, dx: number, dz: number, mirror: number, reset: boolean) {
    const speed = v.speed ?? Math.hypot(dx, dz) / Math.max(0.001, v.dt)
    const { move } = v
    const attack = strike(move)
    const stand = move === 'walk' || move === 'ready' || move === 'guard' || loaded(move) || move === 'parry'
    const free = stand ? 1 : attack ? 0.67 * (1 - ramp(0.14, 0.66, v.progress / contactOf(v))) : 0
    const gain = ramp(0.12, 0.98, speed)
    const ds = Math.hypot(dx, dz)
    if (reset) weight = 0
    weight = mix(weight, gain, 1 - Math.exp(-v.dt * 22))
    const yaw = r.root.rotation.y,
      cs = Math.cos(yaw),
      sn = Math.sin(yaw)
    const amount = weight * free
    if (reset || ds > 0.54 || amount < 0.01) {
      for (const a of anchors) a.set = false
      if (amount < 0.01) return
    }
    const scaleX = r.root.scale.x * mesh.scale.x,
      scaleZ = r.root.scale.z * mesh.scale.z
    const stride = 0.73 + 0.178 * clamp(speed, 0, 5)
    phase = (phase + Math.min(0.24, ds / stride)) % 1
    const support = clamp(0.65 - 0.049 * speed, 0.43, 0.63)
    if (ds > 0.0001) {
      const blend = 1 - Math.exp(-v.dt * 29)
      vx = mix(vx, (dx * cs - dz * sn) / ds, blend)
      vz = mix(vz, (dx * sn + dz * cs) / ds, blend)
    }
    frame[0][1] -= amount * (1.9 + 1.6 * Math.cos(phase * 4 * Math.PI))
    frame[0][0] += mirror * amount * 2.7 * Math.sin(phase * 2 * Math.PI)
    for (let i = 0; i < 2; i++) {
      const leg = frame[i === 0 ? 5 : 6],
        a = anchors[i]
      const k = (phase + i * 0.5) % 1
      const stance = clamp(k / support)
      const flight = clamp((k - support) / (1 - support))
      const reach = (0.45 - stance + ramp(0, 1, flight)) * stride * support
      const homeX = scaleX * leg[0] * mirror,
        homeZ = scaleZ * leg[2]
      const x = homeX + amount * vx * reach,
        z = homeZ + amount * vz * reach
      const pos = r.root.position
      if (k < support && amount > 0.43) {
        if (!a.set) {
          a.x = pos.x + x * cs + z * sn
          a.z = pos.z + z * cs - x * sn
          a.set = true
          r.root.userData.step = { x: a.x, z: a.z, side: (i ? 1 : -1) * mirror }
        }
        const ax = a.x - pos.x,
          az = a.z - pos.z
        const localX = ax * cs - az * sn,
          localZ = ax * sn + az * cs
        if (Math.hypot(localX - homeX, localZ - homeZ) < 0.52) {
          leg[0] = (mirror * localX) / scaleX
          leg[2] = localZ / scaleZ
          continue
        }
      }
      a.set = false
      leg[0] = (mirror * x) / scaleX
      leg[2] = z / scaleZ
      leg[1] += amount * (6.4 + speed * 2.2) * Math.sin(flight * Math.PI) ** 2
      leg[3] += angleStep(flight) * amount
    }
  }
}
function angleStep(flight: number) {
  return 21 * Math.sin(flight * Math.PI * 2)
}

export function streetPerformance(r: Body, id: number, bones: Bone[], live: ReturnType<typeof performanceRig>) {
  const { root, head, face, eyes, locks, ends, ribbon } = r
  const frame = empty()
  const leadingA = new Vector3(),
    leadingB = new Vector3()
  const wide = id === 1 || id === 5 || id === 7
  const apply = skeleton(r, wide)
  const shuffle = footwork(r)
  const memory = bones.map((j) => ({ j, p: new Vector3(), q: new Quaternion() }))
  const lower = new Set([r.pelvis, ...r.limbs.flatMap((l) => [l.hip, l.knee, l.ankle])])
  const upper = memory.filter((b) => !lower.has(b.j))
  const pelvis = memory.find((b) => b.j === r.pelvis)!
  const offset = new Quaternion()
  let trails: ReturnType<typeof slipstream> | undefined
  let last: ActionMove | undefined,
    prior: ActionMove | undefined,
    previous = -Infinity
  let timer = 0,
    previousProgress = 0,
    mirror = 1,
    twist = 0,
    tilt = 0
  let lastX = 0,
    lastZ = 0,
    lastYaw = 0
  let release = 0,
    returning = false

  function clear() {
    trails?.clear()
    for (const { shoulder } of r.limbs) shoulder.position.z = 0
    if (face) {
      if (id >= 3 && id <= 5) face.jaw.rotation.x = 0
      for (const b of face.brows) b.rotation.z = 0
      for (const { hand } of r.limbs)
        if (hand) {
          hand.thumb.rotation.set(0, 0, 0)
          for (const d of hand.digits) {
            d.base.rotation.set(0, 0, 0)
            d.tip.rotation.set(0, 0, 0)
          }
        }
    }
  }
  // The target poses are planted, but two opposing knee bends can swing
  // through the floor during a short quaternion crossfade. Measure the
  // heel and toe of both boots against the current platform, in rig space.
  function groundBlend() {
    const p = r.pelvis
    let low = 0
    for (const { ankle, knee, hip } of r.limbs) {
      for (let end = 0; end < 2; end++) {
        leadingA
          .set(0, -8, end ? (wide ? 20 : 18.3) : -7.3)
          .applyQuaternion(ankle.quaternion)
          .add(ankle.position)
          .applyQuaternion(knee.quaternion)
          .add(knee.position)
          .applyQuaternion(hip.quaternion)
          .add(hip.position)
          .applyQuaternion(p.quaternion)
        low = Math.min(low, leadingA.y + p.position.y)
      }
    }
    p.position.y -= low
  }
  function exit() {
    if (last === undefined) return
    clear()
    returning = false
    last = prior = undefined
    previous = -Infinity
  }

  function remember() {
    for (const { j, p, q } of memory) {
      p.copy(j.position)
      q.copy(j.quaternion)
    }
  }
  function blend(k: number, grounded: boolean) {
    for (const { j, p, q } of memory) {
      j.position.lerp(p, 1 - k)
      j.quaternion.slerp(q, 1 - k)
    }
    if (grounded) groundBlend()
  }
  // Blend a combat pose into locomotion. A hero landing has already
  // transferred support to the walking rig on first contact.
  function resume(pose: 'idle' | 'run' | 'walk', t: number, motion: ActorMotion) {
    if (last === undefined || t < previous || t - previous > 15 || motion.performance) return false
    if (last === 'land' && id < 3) return false
    if (!returning) {
      remember()
      returning = true
      timer = 0
    }
    timer += clamp(motion.dt, 0, 0.12)
    if (timer >= 0.12) return false
    clear()
    previous = t
    live(pose, t, motion)
    blend(ramp(0, 0.12, timer), true)
    return true
  }

  function play(t: number, v: ActionMotion, walkingAt: number) {
    if (returning) exit()
    const { move, progress, look } = v
    const dt = clamp(v.dt, 0, 0.12)
    const dx = root.position.x - lastX,
      dz = root.position.z - lastZ
    const delta = root.rotation.y - lastYaw
    const travel = Math.hypot(dx, dz)
    const reset = last === undefined || travel > 1.82 || t < previous || t - previous > 22
    const change = reset || move !== last || (!gait(move) && progress < previousProgress - 0.21)
    if (!change && dt === 0 && progress === previousProgress) {
      if (v.reduced) trails?.clear()
      return
    }
    if (change) {
      const entering = last === undefined && t >= walkingAt && t - walkingAt < 12
      if (!reset || entering) remember()
      prior = entering ? 'idle' : reset ? undefined : last
      release = move === 'heavy' && prior && loaded(prior) ? previousProgress : 0
      timer = 0
      if (reset || gait(move)) clear()
      if (reset) twist = tilt = 0
      if (move === 'jump' || move === 'land') {
        if (prior !== 'jump') {
          // Carry the leg which was already forward into the leading knee.
          const a = r.limbs[0].ankle.getWorldPosition(leadingA)
          const b = r.limbs[1].ankle.getWorldPosition(leadingB)
          mirror = (a.x - b.x) * Math.sin(root.rotation.y) + (a.z - b.z) * Math.cos(root.rotation.y) >= 0 ? 1 : -1
        }
      } else if (dodge(move) && v.strafe) mirror = v.strafe < 0 ? 1 : -1
      else mirror = id < 3 ? 1 : (v.side ?? -1) > 0 ? -1 : 1
    }
    timer += dt
    previous = t
    last = move
    previousProgress = progress
    lastX = root.position.x
    lastZ = root.position.z
    lastYaw = root.rotation.y
    if (move === 'land' && id < 3) {
      // Stay in locomotion during compression and recovery. Blending a
      // complete snapshot at this point would drag both soles along the
      // pavement for the full 180 ms of a running landing.
      if (change) clear()
      const speed = v.speed ?? 0
      live(
        speed < 0.25 ? 'idle' : speed > 3 ? 'run' : 'walk',
        t,
        { dt, speed, look, support: v.support },
        { lead: mirror, first: change, progress, from: prior === 'jump' ? pelvis : undefined }
      )
      // Decay one signed offset from the old pose, not a fresh shortest
      // arc every tick. A pumping arm can cross 180° during this blend.
      const retain = 1 - ramp(0, 0.13, timer)
      if (prior && retain > 0)
        for (const { j, p, q } of upper) {
          if (change) {
            p.sub(j.position)
            q.premultiply(offset.copy(j.quaternion).invert())
          }
          j.position.addScaledVector(p, retain)
          j.quaternion.multiply(offset.identity().slerp(q, retain))
        }
      return
    }
    const moving = gait(move)
    // Let the standard rig own travel, head tracking, and resets on dialogue
    // transitions. Cinematic action only overrides the named bones below.
    live(move === 'run' ? move : 'idle', t, { dt, speed: moving ? v.speed : 0, look }, undefined, !moving)
    if (!moving) {
      const flat = sample(frame, id, v, t / 60, release)
      shuffle(frame, v, dx, dz, mirror, reset)
      const turn = frame[1][1] * rad
      const bob = frame[1][0] * rad
      const air = move === 'jump' || v.air === true
      apply(frame, mirror, air, flat)
      if (look && move !== 'down' && move !== 'stun') {
        const target = Math.atan2(look.x - root.position.x, look.z - root.position.z) - root.rotation.y
        head.rotation.y +=
          clamp(Math.atan2(Math.sin(target), Math.cos(target)), -0.41, 0.41) * (strike(move) ? 0.43 : 0.74)
      }
      if (face) {
        const shut = move === 'down' && progress > 0.135 && (v.ko || progress < 0.67)
        setLids(eyes, face, shut ? 0.041 : hurt(move) ? 0.42 : move === 'charge' ? 0.64 : 0.83)
        // The jaw of each street mask is a hinged plate. Its opening
        // peaks with the attack, then settles quietly during recovery.
        if (id >= 3 && id <= 5) {
          const accent = strike(move)
            ? 1 - ramp(0, 0.26, Math.abs(progress - contactOf(v)))
            : hurt(move) && !shut
            ? 1 - progress
            : 0
          face.jaw.rotation.x = accent * (id === 5 ? 0.167 : id === 3 ? 0.113 : 0.063)
        }
        for (let i = 0; i < 2; i++) face.brows[i].rotation.z = (i ? 1 : -1) * (hurt(move) ? -0.13 : 0.11)
      }
      // The roots follow the head; the ends follow torso acceleration a
      // fraction later. Keep the final resting hair clear of the pavement.
      const bend = reset ? 0 : clamp(Math.atan2(Math.sin(delta), Math.cos(delta)), -0.29, 0.29)
      twist = mix(twist, turn * mirror + bend * 3.1, reset ? 1 : 1 - Math.exp(-dt * 12.7))
      tilt = mix(tilt, bob + (air ? clamp((v.vy ?? 0) / 10, -0.5, 0.9) : 0), reset ? 1 : 1 - Math.exp(-dt * 11.1))
      const whip = clamp(turn * mirror - twist, -0.84, 0.84)
      const drag = clamp(tilt - bob, -0.62, 0.76) + (dodge(move) ? 0.62 : air ? 0.41 : 0)
      locks.rotation.x += drag * 0.59 - flat * 0.59
      locks.rotation.z -= whip * 0.42
      ends.rotation.x += drag * 0.81 - flat * 0.74
      ends.rotation.z -= whip * 0.74
      ribbon.rotation.x += drag + flat * 1.14
      ribbon.rotation.z += whip * 0.52
    }
    // Snapshot once per transition. Release the previous pose quickly enough
    // that a fast combo always reaches its exact authored pose at contact.
    if (prior && (!moving || !gait(prior))) {
      const duration =
        move === 'land' ? 0.031 : move === 'hurt' ? 0.047 : move === 'jump' ? 0.092 : move === 'down' ? 0.086 : 0.123
      let k = ramp(0, duration, timer)
      if (winding(move) || move === 'parry') k = Math.max(k, ramp(0, contactOf(v) * 0.75, progress))
      if (move === 'jump' || move === 'land' || move === 'down') k = Math.max(k, ramp(0, 0.27, progress))
      if (k < 1) {
        blend(k, move !== 'jump' && !v.air)
      } else prior = undefined
    }
    if (!v.reduced && (strike(move) || dodge(move) || move === 'parry' || loaded(move))) {
      trails ??= slipstream(r, id)
      trails.draw(v, mirror, change)
    } else trails?.clear()
  }
  return { play, exit, resume, dispose: () => trails?.dispose() }
}
