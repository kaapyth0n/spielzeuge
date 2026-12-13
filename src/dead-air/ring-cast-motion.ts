import { Quaternion, Vector3 } from 'three'
import { clamp, empty, ramp, mix, read, skeleton, towards, rad, type Frame } from './actors-pose'
import { sample } from './actors-moves'
import type { Body } from './actors-motion'
import type { Fighter } from './street-fight'
import { aider, clearCue, defeated, juggle, stance, strike, tossedBy, winPose, type Cue } from './ring-cast-moves'

// Seed a plant in world space at touchdown. Only the free foot is permitted
// to move to the next position; the other boot is solved back to the plant
// even when the actor is weaving away from the camera rather than advancing.
function steps(r: Body) {
  const feet = [
    { x: 0, z: 0, set: false },
    { x: 0, z: 0, set: false },
  ]
  const mesh = r.pelvis.parent!
  let speed = 0,
    phase = 0.07,
    velX = 0,
    velZ = 0,
    lastX = 0,
    lastZ = 0
  return function walk(frame: Frame, mirror: number, run: boolean, dt: number, reset: boolean, allow: boolean) {
    const { position, rotation, scale } = r.root
    const c = Math.cos(rotation.y),
      s = Math.sin(rotation.y)
    const dx = position.x - lastX,
      dz = position.z - lastZ
    const dist = Math.hypot(dx, dz)
    const len = dt ? (dist * 60) / dt : 0
    lastX = position.x
    lastZ = position.z
    const k = reset ? 1 : 1 - Math.exp(-0.32 * dt)
    if (reset || !allow) {
      speed = 0
      for (const foot of feet) foot.set = false
    }
    if (!allow) return
    if (dist > 1e-4 && !reset) {
      velX = mix(velX, dx / dist, k)
      velZ = mix(velZ, dz / dist, k)
    }
    speed = mix(speed, run ? clamp(len, 0, 4.8) : 0, k)
    const amount = ramp(0.1, 1.22, speed)
    if (amount < 0.01) {
      for (const foot of feet) foot.set = false
      return
    }
    const stride = (0.63 + 0.166 * speed) * scale.x
    phase = (phase + Math.min(dist / stride, 0.32)) % 1
    const support = clamp(0.64 - 0.042 * speed, 0.43, 0.61)
    const xScale = scale.x * mesh.scale.x,
      zScale = scale.z * mesh.scale.z
    const rhythm = Math.sin(phase * Math.PI * 2)
    frame[0][1] -= amount * (1.9 + 1.93 * Math.cos(phase * Math.PI * 4))
    frame[0][0] += amount * rhythm * 3.3
    frame[1][0] += amount * (0.4 + 5.23 * (velX * s + velZ * c))
    frame[1][1] += amount * rhythm * 6.2
    frame[3][2] -= amount * rhythm * 6
    frame[4][2] += amount * rhythm * 6
    for (let i = 0; i < 2; i++) {
      const f = feet[i],
        leg = frame[i === 0 ? 5 : 6]
      const u = (phase + i * 0.5) % 1
      const plant = clamp(u / support)
      const lift = clamp((u - support) / (1 - support))
      const offset = (0.5 - plant + ramp(0, 1, lift)) * stride * support * amount
      const ax = leg[0] * mirror * xScale,
        az = leg[2] * zScale * (1 - 0.32 * amount)
      const x = position.x + ax * c + az * s + velX * offset
      const z = position.z + az * c - ax * s + velZ * offset
      if (!f.set || u >= support || Math.hypot(f.x - x, f.z - z) > 0.32) {
        f.x = x
        f.z = z
        f.set = u < support
      }
      leg[0] = (mirror * ((f.x - position.x) * c - (f.z - position.z) * s)) / xScale
      leg[2] = ((f.z - position.z) * c + (f.x - position.x) * s) / zScale
      leg[1] += amount * (6.73 + speed * 2.7) * Math.sin(lift * Math.PI) ** 2
      leg[3] = mix(leg[3], 21 * Math.sin(lift * Math.PI * 2), amount)
    }
  }
}

function expression(r: Body, cue: Cue, f: Fighter, t: number, win: boolean) {
  const { eyes, pupils, face } = r
  if (!face) return
  const pain = !!(f.juggle || f.grabbed || f.stun || !f.hp)
  const grit = !!(f.guard || f.swing)
  const phase = (t + f.index * 61 + f.id * 47) % 231
  const blink = phase > 224 ? Math.abs(228 - phase) / 4 : 1
  const open = f.hp === 0 ? 0.025 : pain ? 0.26 : (grit ? 0.88 : 1.074) * blink
  const mouth = clamp((pain ? 0.72 : 0) + cue.flare * 1.76 + (win ? 0.52 : 0), 0, 1.94)
  eyes.scale.y = Math.max(0.028, open)
  face.lashes.scale.y = Math.max(0.001, 1 - ramp(0.04, 0.31, open))
  face.jaw.rotation.x = 0.084 * mouth
  face.lower.position.set(0, 7 - mouth, 12.3 - 0.17 * mouth)
  face.upper.position.y = 7 + mouth * 0.22
  pupils.rotation.y = f.dir * (win ? -0.07 : 0.094 + 0.017 * Math.sin(t * 0.073))
  pupils.rotation.x = -cue.flare * 0.027
  for (let j = 0; j < 2; j++) {
    const s = j === 0 ? -1 : 1
    face.earrings[j].rotation.x = -0.19 * Math.sin(t * 0.14 + j) - cue.turn * 0.24
    const b = face.brows[j]
    b.rotation.z = s * (win ? -0.03 : pain ? -0.14 : grit ? 0.22 : 0.1)
    b.position.y = 17.42 + (grit ? -0.36 : win ? 0.54 : pain ? 0.21 : 0)
    face.corners[j].position.y = 7 + (win ? 0.83 : pain ? -0.41 : 0)
  }
}

function nearest(f: Fighter, field: Fighter[], duel: boolean) {
  let target: Fighter | undefined,
    closest = Infinity
  for (const g of field) {
    if (f === g || !g.hp || (!duel && g.ai === f.ai)) continue
    const ahead = (g.x - f.x) * f.dir
    const d = Math.abs(ahead) + 1.4 * Math.abs(f.y - g.y) + (ahead < -5 ? 200 : 0)
    if (d < closest) {
      closest = d
      target = g
    }
  }
  return target
}
const xAxis = new Vector3(1, 0, 0)
// Contact with the ground for a backward roll passes from heel to hip, back,
// shoulders and lastly onto the hands. Sample the live bent chain instead of
// forcing the same pivot elevation throughout this rotation.
function rollFloor(r: Body) {
  r.root.updateMatrixWorld(true)
  const y = (b: { matrixWorld: { elements: ArrayLike<number> } }) => b.matrixWorld.elements[13]
  const k = r.root.scale.x * r.pelvis.parent!.scale.y
  let low = Math.min(y(r.pelvis) - 12 * k, y(r.chest) - 13 * k, y(r.head) - 12 * k, y(r.eyes) - 15 * k)
  for (const arm of r.limbs)
    low = Math.min(
      low,
      y(arm.ankle) - 10 * k,
      y(arm.knee) - 8 * k,
      y(arm.wrist) - 7 * k,
      y(arm.shoulder) - 10 * k,
      y(arm.elbow) - 7 * k
    )
  r.pelvis.position.y -= low / k
}

export function performance(r: Body, f: Fighter, duel: boolean) {
  const id = f.id
  const { root, locks, ends, ribbon, pelvis } = r
  const apply = skeleton(r, id === 1 || id === 5)
  const step = steps(r)
  const pivot = new Quaternion()
  const u = duel ? 90 : 54,
    sin = duel ? 0.2 : 0.32,
    cos = Math.sqrt(1 - sin * sin),
    floor = duel ? 319 : 269
  const frame = empty(),
    snapshot = empty(),
    ready = empty(),
    releaseBody = empty()
  const cue = clearCue()
  let last = -Infinity,
    lastHp = f.hp,
    lastStun = 0,
    hurtAt = -99,
    life = 0,
    healedAt = -99
  let landing = -40,
    lastZ = 0,
    lastName = '',
    lastTick = 0,
    actionAt = 0,
    lastDir = 0,
    previousSpin = 0
  let hair = 0,
    tilt = 0,
    released = -99,
    angle = 0
  let shield = 0,
    lastBeat = 0
  function play(field: Fighter[], t: number, victor?: Fighter, transition = 0) {
    if (t === last) return
    const reset = t < last || t - last > 18 || Math.abs(root.position.x - (f.x - 320) / u) > 2.24
    const dt = reset ? 1 : clamp(t - last, 0, 9)
    last = t
    const dead = f.hp <= 0
    const help = f.touched && !duel && !!f.hp ? field.find((g) => !g.hp && g.helper === f.index) : undefined
    const side = help ? (help.x < f.x ? -1 : 1) : f.dir
    const mirror = -side
    const win = f === victor && transition > 0
    const lostHp = !reset && lastHp > f.hp
    if (reset) {
      released = hurtAt = healedAt = -99
      landing = -40
      lastName = ''
      lastStun = 0
      lastZ = 0
      shield = 0
    }
    const age = f.call ? 37 - f.call.life : 99
    const deflect = f.call?.kind === 'parry' && age <= 13
    if (lostHp || lastStun < f.stun || (dead && f.death === 0) || (deflect && age === 0)) {
      hurtAt = t
      life = f.stun
      shield = (f.call?.kind === 'shield' || deflect) && age < 3 ? 1 : 0
    }
    if (!reset && lastHp < f.hp) healedAt = t
    if (!f.z && lastZ > 0) landing = t
    const victimInAir = dead ? Math.max(0, f.z + f.vz * f.death - 0.325 * f.death * f.death) : f.z
    root.position.set((f.x - 320) / u, victimInAir / (u * cos), (f.y - floor) / (u * sin))
    root.visible = duel || !dead || (!f.ai && !f.saved) || f.death < 39
    const aim = f.swing?.hit.values().next().value ?? nearest(f, field, duel)
    const ahead = aim ? (side * (aim.x - f.x)) / u : 5
    const distance = !aim || Math.abs(f.y - aim.y) > 28 || ahead < -0.12 ? 500 : (ahead * 100) / root.scale.x
    const rise = aim && distance < 155 ? ((aim.z - f.z) * 100) / (u * cos) + (aim.id === 5 ? 18 : 0) : 0
    const s = f.swing
    Object.assign(cue, clearCue())
    stance(ready, f, t)
    read(frame, ready)
    const timer = t - hurtAt
    const defeatedInAir = dead && f.z > 0 && victimInAir > 0
    let name = 'ready',
      flat = 0
    const guard = f.guard && f.hp && !f.stun && !s
    if (dead) {
      name = 'death'
      flat = defeated(frame, f, duel)
      if (defeatedInAir) frame[5][1] += 9
    } else if (win && s && transition > 72) {
      name = f.skill ?? s.move
      strike(frame, cue, f, distance, rise, 82 - transition)
    } else if (win) {
      name = 'win'
      winPose(frame, f, transition)
    } else if (f.grabbed) {
      name = 'thrown'
      cue.spin = tossedBy(frame, f.grabbed.age)
    } else if (f.stun || f.juggle) {
      name = 'hurt'
      const progress = clamp(timer / Math.max(7, life))
      if (f.juggle && f.z) {
        name = 'float'
        juggle(frame, f)
      } else if (life === 22) {
        name = 'trip'
        flat = sample(frame, id, { move: 'down', progress, dt: 0 }, t / 60)
      } else {
        sample(frame, id, { move: 'hurt', progress, dt: 0 }, t / 60)
        if (life > 21) {
          frame[2][1] += 12 * Math.sin(timer * 0.31)
          frame[1][2] -= 10 * Math.sin(timer * 0.23)
        }
        if (side * f.vx > 0) {
          frame[1][0] += 48 * (1 - ramp(1, 9, timer))
          frame[2][0] += 80 * (1 - ramp(1, 9, timer))
        }
      }
    } else if (help) {
      name = 'help'
      aider(frame, t)
      cue.charge = 0.44 + 0.28 * Math.sin(t * 0.38)
    } else if (s && !transition) {
      name = f.skill ?? s.move
      strike(frame, cue, f, distance, rise)
    } else if (deflect) {
      name = 'parry'
      sample(frame, id, { move: 'parry', progress: clamp((age + 4) / 18), dt: 0 }, t / 60)
      cue.arc = 'parry'
      cue.point = 'lead'
      cue.flare = 1 - ramp(0, 11, age)
    } else if (guard) {
      name = 'guard'
      sample(frame, id, { move: 'guard', progress: 0, dt: 0 }, t / 60)
      frame[0][1] -= clamp(f.strain * 0.08, 0, 8)
      frame[1][0] += clamp(f.strain * 0.094, 0, 13)
    } else if (f.z > 0) {
      name = 'jump'
      sample(frame, id, { move: 'jump', progress: clamp(0.5 - f.vz / 22.4), dt: 0, speed: f.run ? 4 : 0 }, t / 60)
    } else if (t - landing < 9) {
      name = 'land'
      sample(frame, id, { move: 'land', progress: (t - landing) / 9, dt: 0 }, t / 60)
      towards(frame, ready, ramp(4, 9, t - landing))
    }
    const ring = f.guard && f.parry > 0 ? f.parry / 15 : 0
    if (guard) cue.charge = 0.29 + 0.5 * ring
    cue.charge = Math.max(cue.charge, 1 - ramp(0, 22, t - healedAt))
    const change = reset || name !== lastName || (!!s && (s.tick < lastTick || lastBeat !== cue.beat))
    if (change) actionAt = t
    const home = id === 4 ? 1.13 : id === 5 ? 1.17 : 1.036
    const turn = cue.turn
    const aimYaw = side * (mix(home, 1.52, turn) + 0.094 * Math.sin(t * 0.041 + id) * (1 - turn))
    const yaw = win ? mix(aimYaw, side * 0.77, ramp(8, 41, 82 - transition)) : aimYaw
    root.rotation.y =
      lastDir !== side || reset ? yaw : mix(root.rotation.y, yaw, Math.max(turn, 1 - Math.exp(-dt * 0.41)))
    step(frame, mirror, f.run, dt, reset, name === 'ready' || name === 'guard')
    // Keep the angular momentum through the handoff from a shoulder
    // throw to the simulation's free ballistic flight.
    if (lastName === 'thrown' && name === 'float') {
      released = t
      angle = previousSpin
      read(releaseBody, snapshot)
    }
    if (name === 'float' && t - released < 11) {
      const k = t - released
      towards(frame, releaseBody, 1 - ramp(1, 11, k))
      cue.spin = mix(angle, 360, ramp(-2, 10, k))
    }
    if (change && name !== 'float') previousSpin = 0
    const hit = name === 'hurt' || name === 'float' || name === 'death' || name === 'trip' || name === 'parry'
    const duration = hit
      ? 2.45
      : name === 'guard'
      ? 3
      : name === 'land'
      ? 2.4
      : name === 'win'
      ? 10.5
      : name === 'ready'
      ? 6.6
      : 4.7
    const release = reset
      ? 1
      : Math.max(ramp(0, duration, t - actionAt + (hit ? 1.36 : dt * 0.66)), s ? ramp(0, 0.82, cue.pre) : 0)
    if (release < 1) {
      towards(frame, snapshot, 1 - release)
      cue.spin = mix(previousSpin, cue.spin, release)
    }
    read(snapshot, frame)
    previousSpin = cue.spin
    const lean = frame[1][0] * rad
    const twist = frame[1][1] * rad
    const twistDelta = Math.atan2(Math.sin(twist - hair), Math.cos(twist - hair))
    hair = reset ? twist : hair + twistDelta * (1 - Math.exp(-dt * 0.24))
    tilt = mix(tilt, lean, reset ? 1 : 1 - Math.exp(-dt * 0.18))
    const drag = clamp(tilt - lean, -0.65, 0.66)
    const torque = reset ? 0 : clamp(twistDelta, -0.82, 0.82)
    const air = !!f.z || name === 'roll' || name === 'thrown'
    apply(frame, mirror, air, flat)
    if (cue.spin) {
      pivot.setFromAxisAngle(xAxis, cue.spin * rad)
      pelvis.quaternion.premultiply(pivot)
      if (name === 'roll' && cue.spin < 0 && cue.spin > -360) rollFloor(r)
    }
    const flare = cue.flare
    const flow = clamp((f.run ? 0.3 : 0) + cue.charge * 0.7 + (air ? 0.46 : 0))
    const wave = Math.sin(t * 0.181 + id)
    locks.rotation.set(
      0.15 + flow * 0.51 + drag * 0.48 + 0.11 * wave - 0.71 * flat,
      0.19 * torque * mirror,
      0.31 * torque * mirror
    )
    ends.rotation.set(flow * 0.42 + drag * 0.59 - 0.61 * flat, 0.15 * wave, 0.13 * wave + 0.66 * torque * mirror)
    ribbon.rotation.set(0.21 + flow * 0.58 + drag * 0.49 + flat * 0.93, torque * mirror * 0.41, wave * 0.11)
    expression(r, cue, f, t, win)
    root.updateMatrixWorld(true)
    lastName = name
    lastTick = s?.tick || 0
    lastBeat = cue.beat
    lastZ = f.z
    lastHp = f.hp
    lastStun = f.stun
    lastDir = side
    const recoil = (1 - ramp(0, 7, timer)) * (shield ? 0.66 : 0.84)
    return { cue, mirror, change, damage: recoil, shield, flare, reset }
  }
  return play
}
