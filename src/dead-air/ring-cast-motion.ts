import { mercy, risingAway } from './ring-cast-mercy'
import { reaction } from './ring-cast-reaction'
import { hands } from './ring-cast-style'
import { centre } from './ring-cast-carry'
import { setLids } from './actors-expression'
import { collapse } from './ring-cast-impact'
import { Quaternion, Vector3 } from 'three'
import { clamp, empty, ramp, mix, read, skeleton, towards, rad } from './actors-pose'
import { sample } from './actors-moves'
import type { Body } from './actors-motion'
import type { Fighter } from './street-fight'
import { aider, clearCue, juggle, stance, strike, tossedBy, winPose, type Cue } from './ring-cast-moves'

import { footwork, reverseGuard } from './ring-cast-footing'

function expression(r: Body, cue: Cue, f: Fighter, t: number, win: boolean) {
  const { eyes, pupils, face } = r
  if (!face) return
  const pain = !!(f.juggle || f.grabbed || f.stun || !f.hp)
  const grit = !!(f.guard || f.swing)
  const phase = (t + f.index * 61 + f.id * 47) % 231
  const blink = phase > 224 ? Math.abs(228 - phase) / 4 : 1
  const open = f.hp === 0 ? 0.025 : pain ? 0.26 : (grit ? 0.88 : 1.074) * blink
  const mouth = clamp((pain ? 0.72 : 0) + cue.flare * 1.76 + (win ? 0.52 : 0), 0, 1.94)
  setLids(eyes, face, Math.max(0.028, open))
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
function rollFloor(r: Body, liftOnly = false) {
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
  if (!liftOnly || low < 0) r.pelvis.position.y -= low / k
}

export function performance(r: Body, f: Fighter, duel: boolean) {
  const id = f.id
  const { root, locks, ends, ribbon, pelvis } = r
  const apply = skeleton(r, id === 1 || id === 5)
  const hitResponse = reaction(f)
  const step = footwork(r, id)
  const pivot = new Quaternion()
  const u = duel ? 90 : 54,
    sin = duel ? 0.2 : 0.32,
    cos = Math.sqrt(1 - sin * sin),
    floor = duel ? 319 : 269
  const frame = empty(),
    snapshot = empty(),
    ready = empty(),
    releaseBody = empty()
  const from = empty()
  let pivotAt = -99,
    pivotYaw = 0
  const cue = clearCue()
  let last = -Infinity,
    lastGrace = 0,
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
  function play(field: Fighter[], t: number, victor?: Fighter, transition = 0, offset = 0) {
    const grace = f.graceBeat ?? 0
    if (t === last && grace === lastGrace) return
    lastGrace = grace
    const reset = t < last || t - last > 18 || Math.abs(root.position.x - (f.x - 320) / u) > 2.24
    const dt = reset ? 1 : clamp(t - last, 0, 9)
    last = t
    const dead = f.hp <= 0
    const help = f.touched && !duel && !!f.hp ? field.find((g) => !g.hp && g.helper === f.index) : undefined
    const s = f.swing
    const at = s ? s.tick - s.wind : 0
    const turned = f.skill === 'throw' && s?.landed && at >= 17 && at < 25
    const side = grace
      ? f.graceSide ?? f.dir
      : f.graceBeat === 0 && risingAway(f)
      ? -f.graceSide!
      : help
      ? help.x < f.x
        ? -1
        : 1
      : turned
      ? -f.dir
      : f.dir
    const mirror = -side
    const win =
      f.graceBeat === undefined &&
      !!victor &&
      (f === victor || (!duel && !f.ai && !victor.ai)) &&
      !dead &&
      !f.z &&
      !f.stun &&
      !f.swing &&
      t - landing >= 6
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
      hitResponse.impact(field)
      hurtAt = t
      life = f.stun
      shield = (f.call?.kind === 'shield' || deflect) && age < 3 ? 1 : 0
    }
    if (!reset && lastHp < f.hp) healedAt = t
    if (!f.z && lastZ > 0) landing = t
    root.position.set((f.x - 320) / u, f.z / (u * cos), (f.y - floor) / (u * sin))
    root.visible = f.x > -135 && f.x < 775
    const aim = f.swing?.hit.values().next().value ?? nearest(f, field, duel)
    const ahead = aim ? (side * (aim.x - f.x)) / u : 5
    const distance = !aim || Math.abs(f.y - aim.y) > 28 || ahead < -0.12 ? 500 : (ahead * 100) / root.scale.x
    const rise = aim && distance < 155 ? ((aim.z - f.z) * 100) / (u * cos) + (aim.id === 5 ? 18 : 0) : 0
    Object.assign(cue, clearCue())
    stance(ready, f, t)
    read(frame, ready)
    const timer = t - hurtAt
    let name = 'ready',
      flat = 0
    const guard = f.guard && f.hp && !f.stun && !s
    if (dead) {
      name = 'death'
      flat = collapse(frame, f, cue)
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
        hitResponse.recoil(frame, timer, progress)
        if (life > 21) {
          frame[2][1] += 12 * Math.sin(timer * 0.31)
          frame[1][2] -= 10 * Math.sin(timer * 0.23)
        }
      }
    } else if (help) {
      name = 'help'
      aider(frame, t)
      cue.charge = 0.44 + 0.28 * Math.sin(t * 0.38)
    } else if (s) {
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
    if (name === 'guard' && shield) {
      const brace = 1 - ramp(0, 9, timer)
      frame[0][1] -= brace * 8
      frame[0][2] -= brace * 7
      frame[1][0] -= brace * 15
      frame[2][0] -= brace * 11
      frame[3][2] -= brace * 8
      frame[4][2] -= brace * 10
    }
    if (grace) {
      mercy(frame, f, grace)
      flat *= 1 - ramp(5, 35, grace)
    }
    const ring = f.guard && f.parry > 0 ? f.parry / 15 : 0
    if (guard) cue.charge = 0.29 + 0.5 * ring
    cue.charge = Math.max(cue.charge, 1 - ramp(0, 22, t - healedAt))
    const change = reset || name !== lastName || (!!s && (s.tick < lastTick || lastBeat !== cue.beat))
    if (change) actionAt = t
    const home = id === 4 ? 1.13 : id === 5 ? 1.17 : 1.036
    const turn = cue.turn
    const aimYaw = side * (mix(home, 1.52, turn) + 0.094 * Math.sin(t * 0.041 + id) * (1 - turn))
    const yaw = dead
      ? side * mix(home, 1.31 + f.id * 0.045, ramp(1, 19, f.death))
      : win
      ? mix(aimYaw, side * 0.77, ramp(8, 41, 82 - transition))
      : aimYaw
    // Turn through the camera between exchanges. A short wind-up must
    // still reach the original contact pose by its simulation tick.
    const ordinary =
      !duel &&
      !grace &&
      !victor &&
      !dead &&
      !f.grabbed &&
      !f.stun &&
      !f.z &&
      !f.skill &&
      !s?.volley &&
      !s?.signature &&
      !help &&
      !reset
    if (!ordinary) pivotAt = -99
    else if (side !== lastDir && lastName !== 'elbow' && lastName !== 'throw' && lastName !== 'thrown') {
      pivotAt = t - Math.min(dt, 5)
      pivotYaw = root.rotation.y
      reverseGuard(snapshot)
      step.reverse()
      hair = -hair
      read(from, snapshot)
    }
    const sweep = Math.max(ramp(0, id >= 4 ? 10 : 8, t - pivotAt), s ? ramp(0, 0.8, cue.pre) : 0)
    root.rotation.y =
      sweep < 1
        ? mix(pivotYaw, yaw, sweep)
        : lastDir !== side || reset
        ? yaw
        : mix(root.rotation.y, yaw, Math.max(turn, 1 - Math.exp(-dt * 0.41)))
    if (s?.signature && f.skill === 'elbow' && s.landed && at >= 10 && at <= 18) {
      const k = ramp(10, 18, at)
      root.rotation.y = (at < 14 ? side : -side) * (1 - 2 * k) * 1.21
    }
    if (s?.volley === 2 && s.tick <= 8) root.rotation.y = side * (2 * ramp(0, 8, s.tick) - 1) * home
    if (grace) {
      const start = risingAway(f) ? -side * 1.52 : root.rotation.y
      root.rotation.y = mix(start, side * Math.PI * 0.5, ramp(0, risingAway(f) ? 25 : 20, grace))
    }
    if (f.grabbed || (f.fall?.kind === 'throw' && f.death < 22))
      root.rotation.y = mix(root.rotation.y, side * 1.52, 1 - ramp(14, 22, f.death))
    step.walk(frame, mirror, f.run, dt, reset, name === 'ready' || name === 'guard', offset / u)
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
      : Math.max(
          ramp(0, duration, t - actionAt + (hit ? (name === 'hurt' && hitResponse.lead ? 0.72 : 1.36) : dt * 0.66)),
          s ? ramp(0, 0.82, cue.pre) : 0
        )
    if (release < 1) {
      towards(frame, snapshot, 1 - release)
      cue.spin = mix(previousSpin, cue.spin, release)
    }
    // Front-facing crossover on a change of side. Let the free boot and
    // hands wind around their vertical axis before returning to guard.
    const flip = s?.signature && f.skill === 'elbow' && s.landed ? at - 14 : s?.volley === 2 ? s.tick - 4 : 90
    if (Math.abs(flip) < 4) {
      const k = 1 - ramp(0, 4, Math.abs(flip))
      frame[1][1] *= 1 - k
      frame[0][4] *= 1 - k
      frame[2][1] *= 1 - k
      frame[0][2] *= 1 - k
      for (const j of [3, 4, 5, 6] as const) {
        frame[j][2] *= 1 - k
        frame[j][0] = mix(frame[j][0], (j % 2 ? -1 : 1) * (j < 5 ? 41 : 22), k)
        if (j >= 5) frame[j][4] *= 1 - k
        else frame[j][1] = mix(frame[j][1], 91, k)
      }
    }
    if (sweep < 1) {
      const low = Math.sin(Math.PI * sweep)
      towards(frame, from, 1 - sweep)
      frame[0][1] -= 7 * low
      frame[2][1] -= 26 * low
      frame[3][2] -= 8 * low
      frame[4][1] += 7 * low
      const out = Math.sin(Math.PI * clamp(sweep / 0.48))
      const plant = Math.sin(Math.PI * clamp((sweep - 0.52) / 0.48))
      frame[6][1] += 7 * out
      frame[6][3] += 10 * out
      frame[5][1] += 7 * plant
      frame[5][3] += 9 * plant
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
    const air = (!!f.z && !(dead && flat > 0.9)) || name === 'roll' || name === 'thrown'
    const deck = !grace && !air && !dead && name !== 'trip' && name !== 'sweep' && name !== 'win' && name !== 'help'
    step.pin(frame, mirror, dt, reset || (lastDir !== side && sweep >= 1), deck, offset / u, sweep)
    apply(frame, mirror, air, flat)
    hands(r, frame, mirror, f, cue)
    if (cue.spin) {
      pivot.setFromAxisAngle(xAxis, cue.spin * rad)
      pelvis.quaternion.premultiply(pivot)
      if (name === 'roll' && cue.spin < 0 && cue.spin > -360) rollFloor(r)
    }
    const fall = f.fall
    const ageHeld = f.grabbed?.age ?? (fall?.kind === 'throw' ? f.death : 100)
    if (ageHeld <= 16) {
      const by = f.grabbed?.by ?? field.find((who) => who.index === fall?.by)
      if (by) centre(r, f, by, ageHeld, duel)
    }
    if (dead || name === 'thrown' || (name === 'float' && t - released < 11)) rollFloor(r, true)
    const flare = cue.flare
    const flow = clamp((f.run ? 0.3 : 0) + cue.charge * 0.7 + (air ? 0.46 : 0))
    const wave = Math.sin(t * 0.181 + id)
    locks.rotation.set(
      0.15 + flow * 0.51 + drag * 0.48 + 0.11 * wave + (id === 0 ? 1.24 : -0.71) * flat,
      0.19 * torque * mirror,
      0.31 * torque * mirror
    )
    ends.rotation.set(flow * 0.42 + drag * 0.59 - 0.61 * flat, 0.15 * wave, 0.13 * wave + 0.66 * torque * mirror)
    ribbon.rotation.set(0.21 + flow * 0.58 + drag * 0.49 + flat * 0.93, torque * mirror * 0.41, wave * 0.11)
    expression(r, cue, f, t, win && !grace)
    if (grace && r.face) {
      const lift = dead ? ramp(0, 17, grace) : 1
      const blink = 1 - Math.max(0, 1 - Math.abs(grace - 83) / 5) * 0.96
      setLids(r.eyes, r.face, 0.96 * lift * blink)
      r.face.jaw.rotation.x = 0.014
      r.pupils.rotation.x = dead ? -0.074 : 0.068
      for (const s of [-1, 1]) {
        const j = s < 0 ? 0 : 1
        r.face.brows[j].rotation.z = -0.048 * s
        r.face.corners[j].position.y = 7 + 0.36 * ramp(24, 56, grace)
      }
    }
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
