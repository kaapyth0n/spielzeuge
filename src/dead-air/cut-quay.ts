import * as T from 'three'
import { createActor, createFighter, createResident } from './actors'
import { setLids } from './actors-expression'
import { pose, skeleton } from './actors-pose'
import { Batch, aqua, pink, gold, dark, edge, iron, white, ink, sides, type Vec } from './architecture-mesh'
import { model, van } from './traffic'
import { livery } from './port-livery'
import { glider } from './loft-art-wing'
import { rng } from './engine'
import { pierLabel } from './pier-label'
import type { Phase } from './cut-list'
import { location, lights } from './cut-motor-light'
import { Stage, light, metal, ease, lerp, paper, decal } from './cut-places-kit'
import type { CameraMove } from './cut-frame'

const { sin, cos, PI } = Math
type Shot = 'duel' | 'brawl' | 'jump' | 'wing' | 'bridge' | 'dawn' | 'return' | 'surge'

// Distinct depths of cables, warning lights and passing rain give a sense
// of speed even looking almost straight down the quayside.
function skyline(s: Stage, height: number, close: boolean, dry: boolean) {
  const b = new Batch(),
    rand = rng(507),
    dots: Vec[] = []
  for (let i = -10; i <= 10; i++) {
    const x = i * 3.15,
      z = -12 - rand() * 12,
      h = height + rand() * 5 + 0.8
    if (Math.abs(x) < 4) continue
    b.box(x, -2, z, 3, h + 2, 4, 0x231c47)
    b.box(x, h, z, 2, 0.75, 2, 0x362455)
    for (let n = 0; n < 9; n++) {
      const col = [0xff7759, aqua, 0x453e8d, gold][Math.floor(rand() * 4)]
      for (let j = 0; j < 7; j++)
        if (rand() > 0.36) b.front(x - 1.23 + j * 0.409, h - 0.44 - 0.61 * n, z + 2.01, 0.31, 0.16, col)
    }
    b.drum(x, h, z, 0.024, 2, iron)
    dots.push([x, h + 2, z])
    b.box(x - 0.4, h - 0.06, z + 2, 0.98, 0.06, 0.12, i % 3 ? pink : aqua)
  }
  if (!height)
    for (const z of [-5, -9]) {
      for (const dir of sides) {
        const x = dir * (4.4 - z * 0.39)
        b.drum(x, -1, z, 0.078, 8 + height, ink)
        for (let n = 0; n < 12; n++) b.drum(x, height + 1 + n * 0.18, z, 0.09, 0.07, n % 2 ? edge : gold)
        for (let j = 0; j < 3; j++) b.box(x, height + 4 + j * 0.61, z, 1.3, 0.064, 0.1, iron)
      }
      for (let j = 0; j < 4; j++) {
        const xy = (u: number): Vec => [
          u * (4.4 - z * 0.39) + 0.28 * j,
          height + 5.25 + j * 0.6 - (1 - u * u) * (0.61 + randStrength(j, z)),
          z + 0.1 * j,
        ]
        for (let i = -14; i < 14; i++) b.beam(xy(i / 14), xy((i + 1) / 14), 0.012, ink)
      }
    }
  s.scene.add(model(b))
  lights(s.scene, dots, pink, 1.05)
  if (dry) return () => {}
  const rain = new T.BufferGeometry()
  const v: number[] = []
  for (let i = 0; i < 620; i++) {
    const x = (rand() - 0.5) * 17,
      y = rand() * 10 - 2 + height,
      z = rand() * 18 - 12
    v.push(x, y, z, x + 0.018, y + 0.09 + rand() * 0.16, z)
  }
  rain.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  const veil = new T.LineSegments(
    rain,
    new T.LineBasicMaterial({
      color: 0xb8ceff,
      transparent: true,
      opacity: close ? 0.21 : 0.12,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  )
  s.scene.add(veil)
  return (time: number) => {
    const a = rain.getAttribute('position')
    for (let i = 0; i < a.count; i += 2) {
      const offset = (v[i + 1] + time * ((i % 3) + 4)) % 10
      a.setY(i, height + 8 - offset)
      a.setY(i + 1, height + 8 - offset + v[i + 4] - v[i + 1])
    }
    a.needsUpdate = true
  }
}
function randStrength(j: number, z: number) {
  return (sin(j * 2.7 + z) + 1) * 0.52
}

function player(s: Stage, id: number) {
  const a = id >= 3 ? createFighter(id) : createActor(id)
  s.scene.add(a.root)
  return a
}
// The key stays on the deck. The cassette travels with the receiving hand.
function evidence(s: Stage, duel: boolean) {
  const prop = s.pivot(s.scene, -0.19, 0.018, 0.69)
  if (duel) {
    prop.rotation.set(-PI / 2, 0, -0.44, 'YXZ')
    const brass = metal(0xffbe53)
    s.shadow(s.scene, -0.19, 0.009, 0.69, 0.38, 0.28)
    s.ring(prop, -0.052, 0, 0.005, 0.028, 0.005, brass)
    s.ring(prop, -0.052, 0, 0.007, 0.021, 0.0016, metal(0xffe399))
    s.box(prop, 0.031, 0, 0.005, 0.119, 0.017, 0.009, brass, 0.002)
    s.box(prop, 0.029, 0.004, 0.01, 0.111, 0.002, 0.001, light(0xffedb5))
    for (const [i, h] of [0.013, 0.024, 0.016, 0.009, 0.025].entries())
      s.box(prop, 0.082 - i * 0.01, -h * 0.5 - 0.005, 0.005, 0.0078, h, 0.009, brass)
    const chain = metal(0x9ea0ce)
    for (let j = 0; j < 20; j++) {
      const link = s.ring(prop, -0.078 - j * 0.009, 0.019 * sin(j * 0.36) - 0.002, 0.007, 0.0065, 0.0011, chain)
      link.rotation.x = j % 2 ? 1.06 : -0.14
    }
    return prop
  }
  s.box(prop, 0, 0, 0.008, 0.196, 0.123, 0.015, ink, 0.005)
  s.box(prop, 0, 0, 0.02, 0.195, 0.122, 0.011, metal(0xff932e), 0.004)
  s.box(prop, 0, -0.051, 0.025, 0.134, 0.021, 0.006, metal(0x6d2941), 0.003)
  for (let i = 0; i < 19; i++) s.box(prop, (i - 9) * 0.006, -0.056, 0.029, 0.0036, 0.0051, 0.001, ink)
  const sticker = paper(768, 432, pierLabel)
  s.face(prop, 0, 0.005, 0.026, 0.173, 0.089, decal(sticker))
  for (const d of sides) {
    s.drum(prop, d * 0.053, 0.003, 0.027, 0.02, 0.004, metal(0x343451))
    s.ring(prop, d * 0.053, 0.003, 0.029, 0.017, 0.0011, metal(0x84486a))
    s.drum(prop, d * 0.053, 0.003, 0.03, 0.011, 0.002, 0x68fff5)
    s.drum(prop, d * 0.053, 0.003, 0.031, 0.0078, 0.002, ink)
    for (let i = 0; i < 6; i++) {
      const cog = s.box(
        prop,
        d * 0.053 + 0.0071 * sin((i * PI) / 3),
        0.003 + 0.0071 * cos((i * PI) / 3),
        0.032,
        0.002,
        0.004,
        0.001,
        0xbcfff7
      )
      cog.rotation.z = (-i * PI) / 3
    }
    for (const f of sides) {
      s.drum(prop, d * 0.09, f * 0.053, 0.027, 0.0034, 0.002, metal(edge))
      s.box(prop, d * 0.09, f * 0.053, 0.028, 0.0046, 0.0009, 0.001, ink).rotation.z = d * f * 0.83
    }
  }
  return prop
}
// Start after either way of retrieving the tape. Keeping the Warden seated
// and his hands empty leaves the player's decision on the quay intact.
function reading(s: Stage, hero: number, a: ReturnType<typeof player>, b: ReturnType<typeof player>, tape: T.Group) {
  const kneel = skeleton(a.body, hero === 1)
  const sit = skeleton(b.body, true)
  const held = pose(
    [0, 48, -3, 6, -6, 1],
    [11, 14, -8],
    [21, 8, 0],
    [-8, 73, 45, -1, -1, -0.74, 30, 0.56],
    [17, 77, 43, 0.96, -1, -0.28, 12, 0.64],
    [-16, 0, 39, 0, -13, 0, -11],
    [13, 0, -56, 65, 3, 0, 5]
  )
  const rest = pose(
    [1, 17, 0, -39, -9, 4],
    [3, 10, 8],
    [12, -24, 3],
    [-30, 8, -6, -0.13, -1, -1, 47, 0.9],
    [43, 14, 10, 0.94, -0.96, -0.3, 18, 0.68],
    [-21, 0, 66, -61, -19, -6, -29],
    [29, 1, 49, -13, 36, 19, 44]
  )
  const palm = a.body.limbs[0]
  a.root.position.set(-0.731, 0, 0.073)
  b.root.position.set(0.753, 0, -0.148)
  a.root.rotation.y = 1.27
  b.root.rotation.y = -0.67
  b.root.scale.setScalar(1.23)
  // Boots and knee are planted well outside the characters' central shadows.
  const planted = [
    a.body.limbs[0].knee,
    a.body.limbs[1].ankle,
    ...b.body.limbs.map((limb) => limb.ankle),
    b.body.limbs[1].wrist,
  ]
  const contacts = planted.map(() => s.shadow(s.scene, 0, 0.016, 0, 0.6, 0.49))
  const gleam = s.lamp(0, 1, 0.66, 0xffbb77, 0.07)
  // Phase one keeps both faces in frame, then the label fills the shot.
  // Use the actual lens scale so square and split-screen windows fit too.
  function frameWidth(half: number, distance: number) {
    s.camera.translateZ(Math.max(0, half * s.camera.projectionMatrix.elements[0] - distance))
  }
  return (p: number, t: number) => {
    const lift = ease(p, 0.09, 0.51)
    const breath = sin(3.1 * t)
    a.animate('idle', t * 60)
    b.animate('idle', t * 60)
    held[1][0] = 15 + 2 * lift + breath
    held[2][0] = 2 + 29 * ease(p, 0.03, 0.28) - lift * 9
    held[2][1] = -14 + 18 * lift
    held[3][1] = 69 + 12 * lift + breath
    held[4][1] = 70 + 13 * lift + breath
    held[4][2] = 46 - 4 * lift
    rest[1][0] = 3 - breath
    rest[2][0] = 12 + 15 * sin(PI * ease(p, 0.07, 0.44)) - breath
    rest[4][1] = 18 - 6 * lift
    kneel(held, -1, false, 0)
    sit(rest, 1, false, 0.98)
    a.root.updateMatrixWorld(true)
    b.root.updateMatrixWorld(true)
    contacts.forEach(({ position }, i) => {
      position.setFromMatrixPosition(planted[i].matrixWorld)
      position.y = 0.016
    })
    tape.position.set(-palm.s * 2.7, -6.66, 0).applyMatrix4(palm.wrist.matrixWorld)
    tape.position.y += 0.046
    tape.position.z += 0.044
    tape.rotation.set(-0.37 - 0.25 * lift, -0.116, 0.22 - 0.29 * lift, 'YXZ')
    const { x, y, z } = tape.position
    gleam.position.set(x + 0.127, y + 0.214, z + 0.138)
    if (p < 0.436) {
      const depth = 2.83 - 0.42 * lift
      s.lens([0.39 - 0.59 * lift, 0.64 + 0.33 * lift, depth], [0.024 + 0.14 * x * lift, 0.767, 0.157], 34)
      frameWidth(1.465 - 0.16 * lift, depth - 0.157)
    } else {
      const close = ease(p, 0.42, 0.97)
      const dist = 0.377 - 0.076 * close
      s.lens(
        [x + dist * (0.187 - 0.38 * close), y + dist * 0.744, z + dist * 0.801],
        [x - 0.007 * (1 - close), y - 0.009 - 0.011 * close, z],
        32,
        0.047 - 0.078 * close
      )
      frameWidth(0.173 - 0.033 * close, dist * 1.12)
    }
  }
}

function rig(s: Stage, duel: boolean, phase: Phase, hero: number): CameraMove {
  const wall = new Batch()
  const a = player(s, hero),
    b = player(s, duel || phase === 'win' ? 5 : 3)
  const won = phase === 'win',
    lost = phase === 'loss',
    open = phase === 'in'
  const prop = won && evidence(s, duel)
  const inspect = prop && !duel && reading(s, hero, a, b, prop)
  const lamps: Vec[] = []
  const shadow = [a, b].map(() => s.shadow(s.scene, 0, 0.026, 0, 1.75, 1.07))
  // Latticework behind the shutters and the ropes.
  for (const f of sides) {
    for (let i = 0; i < 4; i++) {
      const x = f * (1.97 + i * 1.6)
      wall.box(x, 0, -1.31, 0.17, 4.6, 0.24, iron)
      wall.box(x, 0, -1.18, 0.081, 4.54, 0.025, i === 0 ? pink : aqua)
      for (let k = 0; k < 4; k++) {
        wall.beam([x, k, -1.34], [x + 1.6 * f, k + 1, -1.34], 0.05, edge)
        wall.box(x + 0.8 * f, k, -1.31, 1.5, 0.1, 0.1, ink)
      }
      if (duel) {
        wall.drum(x, 0, 0.7, 0.062, 1.72, dark)
        for (let k = 0; k < 3; k++) {
          wall.drum(x, 0.56 + k * 0.44, 0.7, 0.147, 0.175, k === 1 ? white : pink)
          wall.beam([x, 0.63 + k * 0.44, 0.7], [x + f * 1.6, 0.63 + k * 0.44, 0.7], 0.024, k === 1 ? edge : pink)
        }
      }
      lamps.push([x, 1.72, -1.1])
    }
  }
  for (let i = 0; i < 18; i++) {
    wall.box(i * 0.41 - 3.49, 0.018, -0.93, 0.265, 0.012, 0.09, i % 2 ? ink : gold)
    wall.box(i * 0.41 - 3.49, 0.018, 1.46, 0.265, 0.012, 0.09, i % 2 ? ink : gold)
  }
  wall.box(0, 3.54, -1.3, 9, 0.2, 0.29, ink)
  wall.box(0, 3.6, -1.13, 7.88, 0.085, 0.028, gold)
  s.scene.add(model(wall))
  lights(s.scene, lamps, duel ? pink : aqua, 2.1, 0.71)

  const moving = s.pivot(s.scene)
  const gate = new Batch()
  if (!duel) {
    for (let i = -16; i <= 16; i++) {
      const x = i * 0.113
      gate.box(x, 0, -1.42, 0.032, 3.52, 0.04, 0x442847)
      gate.box(x + 0.009, 0, -1.396, 0.007, 3.52, 0.012, edge)
    }
    for (const f of sides)
      for (let i = 0; i < 4; i++) {
        const y = 0.21 + i * 0.84
        gate.beam([0, y, -1.391], [f * 1.82, y + 0.71, -1.391], 0.036, iron)
        gate.box(f * 0.93, y, -1.39, 1.87, 0.078, 0.061, dark)
        gate.box(f * 0.136, y, -1.3, 0.021, 0.77, 0.038, pink)
      }
    gate.box(0, 0.01, -1.36, 3.83, 0.125, 0.23, ink)
    gate.box(0, 0.061, -1.239, 3.83, 0.042, 0.022, gold)
    moving.add(model(gate))
  } else {
    for (let i = 0; i < 3; i++) {
      const y = 0.63 + i * 0.44
      const rope = new Batch()
      rope.beam([-1.96, y, -1.13], [1.96, y, -1.13], 0.024, i === 1 ? edge : pink)
      s.scene.add(model(rope))
    }
  }
  const insert = s.pivot(s.scene, 0, 1.69, 1.88)
  const brass = metal(0xff8238)
  if (duel) {
    // Suspended tram bell, concentric rolled lip and moving striker.
    s.drum(insert, 0, 0, 0, 0.252, 0.071, brass)
    s.bead(insert, 0, 0, 0.033, 0.24, 0.24, 0.084, brass)
    s.ring(insert, 0, 0, 0.039, 0.249, 0.015, metal(0xffc478))
    s.drum(insert, 0, 0, 0.123, 0.039, 0.029, ink)
    s.drum(insert, 0, 0, 0.144, 0.021, 0.019, gold)
    for (let i = 0; i < 12; i++) {
      const angle = (PI * i) / 6
      s.bead(insert, 0.195 * sin(angle), 0.195 * cos(angle), 0.086, 0.009, 0.009, 0.009, ink)
    }
    s.box(insert, 0, 0.34, -0.057, 0.069, 0.33, 0.06, iron)
    s.ring(insert, 0, 0.549, -0.054, 0.064, 0.014, metal(edge))
  } else {
    const chrome = metal(0xa9826c)
    for (let i = -13; i <= 13; i++) {
      const link = s.ring(insert, 0.106 * i, 0.0024 * i * i, 0, 0.06, 0.015, chrome)
      link.rotation.x = i % 2 ? 0.99 : -0.22
      link.scale.y = 0.74
    }
    s.box(insert, 0, -0.099, 0.006, 0.178, 0.169, 0.094, metal(0xd0472c), 0.012)
    s.ring(insert, 0, -0.014, 0.006, 0.056, 0.014, chrome)
    s.drum(insert, 0, -0.092, 0.054, 0.018, 0.009, ink)
    s.box(insert, 0, -0.115, 0.054, 0.016, 0.036, 0.014, ink)
  }
  insert.visible = open
  s.lamp(-1, 2.02, 2.64, 0xff8247, 1.9)
  const flash = s.lamp(0.45, 1.14, 3, 0x64edff, 1.3)
  function frame(p: number, t: number) {
    const clear = ease(p, 0.23, 0.61),
      u = ease(p, 0, 1)
    const drift = sin(PI * p)
    moving.position.y = open ? 2.8 * (1 - ease(p, 0.16, 0.54)) : won ? 2.9 * u : 0
    insert.position.y = 1.69 + (duel ? 2.1 : -2.3) * clear
    insert.rotation.z = (duel ? 0.44 : 0.127) * Math.sin(t * 8) * Math.exp(-p * 2.6)
    insert.rotation.y = 0.22 - 0.48 * u
    flash.intensity = 1.4 + 5 * Math.exp(-((p - 0.27) ** 2) * 630)
    if (inspect) {
      inspect(p, t)
      shadow[0].position.set(-0.67, 0.026, 0.073)
      shadow[1].position.set(0.542, 0.026, -0.148)
      return
    }
    const position = open ? 1.39 - 0.57 * ease(p, 0.17, 0.94) : 1.13
    for (const [i, r] of [a, b].entries()) {
      const back = (won && i === 1) || (lost && i === 0)
      r.root.position.set((i ? 1 : -1) * position, 0, i ? -0.19 : 0.08)
      r.root.rotation.y = (i ? -1 : 1) * (1.04 + 0.26 * u)
      r.animate(back ? 'duck' : open ? (p > 0.64 ? 'ready' : 'walk') : 'idle', t * 60)
      shadow[i].position.x = r.root.position.x
      shadow[i].position.z = r.root.position.z
    }
    if (won && p > 0.45) {
      const down = ease(p, 0.45, 1)
      s.lens(
        [-0.143 - 0.084 * down, 0.195 + 0.019 * down, 0.914 - 0.098 * down],
        [-0.19, 0.02, 0.69],
        34,
        0.07 - 0.16 * down
      )
      return
    }
    const retreat = open ? ease(p, 0.14, 0.56) : 1
    const lift = open ? 1 : u
    const lens = open ? lerp(2.94, 4.84, retreat) - 0.68 * ease(p, 0.64, 1) : lerp(3, 4.4, u)
    s.lens(
      [open ? 0.32 - 0.71 * u : 0.8 - u, open ? lerp(1.7, 0.64, clear) : 0.57 + u, lens],
      [open ? 0.01 : won ? -0.51 : 0.49, lerp(1.66, 1.07, retreat) - 0.17 * (1 - lift), lerp(1.88, 0, retreat)],
      open ? 34 + drift * 4 : 34,
      0.031 * drift
    )
  }
  return Object.assign(frame, {
    dispose() {
      a.dispose()
      b.dispose()
    },
  })
}

function roofs(s: Stage, phase: Phase, hero: number, wing: boolean): CameraMove {
  const b = new Batch(),
    towerX = wing ? 6.75 : 3.46
  const pilot = player(s, hero)
  const flier = wing ? glider(s.scene, false) : undefined
  const shadow = s.shadow(s.scene, 0, 4.027, 0, 1.98, 0.97)
  // Two roofs, interrupted by a real gap. A shared parabola keeps takeoff
  // and touchdown on the coping at both frame rates and both camera widths.
  for (const d of sides) {
    b.box(d * 5.22, 0, -1.3, 7.6, 4, 5.6, dark)
    b.box(d * 5.22, 3.8, -1.3, 7.69, 0.2, 5.68, iron)
    b.box(d * 5.22, 3.819, 1.574, 7.7, 0.054, 0.072, d < 0 ? pink : aqua)
    for (let i = 0; i < 24; i++) {
      const x = d * (1.59 + i * 0.31)
      b.box(x, 3.6, 1.51, 0.031, 0.18, 0.11, edge)
      b.box(x, 4, 1.36, 0.171, 0.016, 0.118, gold)
      if (i % 3 === 0) {
        b.box(x, 1.13, 1.534, 0.61, 1.7, 0.04, ink)
        for (let j = 0; j < 7; j++) b.front(x, 1.16 + j * 0.225, 1.567, 0.56, 0.14, j % 4 ? 0x503b6d : 0xf97656)
      }
    }
    for (let j = 0; j <= 9; j++) {
      const x = towerX + d * (0.485 - j * 0.029)
      b.beam(
        [x, 4 + j * 0.517, -2.62],
        [towerX + d * (0.485 - (j + 1) * 0.029), 4 + (j + 1) * 0.517, -2.62],
        0.044,
        j % 3 ? iron : pink
      )
      b.beam([x, 4 + j * 0.517, -2.62], [2 * towerX - x, 4 + (j + 1) * 0.517, -2.62], 0.018, edge)
      b.box(x, 4 + j * 0.517, -2.62, 0.093, 0.06, 0.12, white)
    }
    b.beam([towerX + d * 0.201, 8.52, -2.61], [towerX + d * 3.86, 4, -3.05], 0.008, edge)
    for (let i = 0; i < 4; i++) b.box(d * (1.44 + i * 0.567), 4.01, -2.38, 0.127, 0.51, 0.127, ink)
    b.box(d * 2.45, 4.51, -2.38, 2.117, 0.04, 0.063, edge)
  }
  b.drum(towerX, 8.28, -2.62, 0.09, 1.93, ink)
  for (let i = 0; i < 6; i++) b.drum(towerX, 8.34 + i * 0.31, -2.62, 0.113, 0.14, pink)
  b.drum(towerX, 10.22, -2.62, 0.148, 0.23, white)
  for (let i = 0; i < 11; i++) b.box(towerX, 9.12 + i * 0.047, -2.62, 0.82 + 0.53 * cos(i * 0.45), 0.02, 0.04, edge)
  s.scene.add(model(b))
  const beacon = lights(s.scene, [[towerX, 10.31, -2.62]], pink, 3.2)
  lights(
    s.scene,
    [
      [-1.49, 3.83, 1.61],
      [1.49, 3.83, 1.61],
      [towerX, 8.2, -2.62],
    ],
    aqua,
    0.94
  )
  let prev = 0
  function frame(p: number, t: number) {
    const move = ease(p, 0.02, 0.99),
      fail = phase === 'loss'
    const x = wing ? -0.8 + 3 * move : phase === 'win' ? 1.85 + 1.4 * move : lerp(-3.17, fail ? 1.18 : 3.41, p)
    const v = (x + 1.62) / 3.24
    const lift = wing
      ? 1.52 + move * 3
      : phase === 'win'
      ? 0
      : fail && v > 0.5
      ? Math.max(-2.2, 1.29 - 16 * (v - 0.5) ** 2)
      : Math.max(0, 5.7 * v * (1 - v))
    pilot.root.position.set(x, 4.02 + lift, wing ? -7 * move : 0)
    pilot.root.rotation.set(0, wing ? PI - 0.38 : phase === 'win' ? 1.91 : PI / 2, 0)
    pilot.animate(
      lift > 0 ? (v < 0.5 ? 'rise' : 'fall') : phase === 'win' ? 'walk' : 'run',
      t * (phase === 'win' ? 49 : 44)
    )
    shadow.position.x = x
    shadow.visible = !wing && Math.abs(x) > 1.4
    flier?.(pilot, t, t - prev, true, 0.32 * sin(PI * 2 * p), -0.02, 0.72, 9)
    prev = t
    beacon.value = 0.25 + 1.33 * Math.max(0, cos(8.7 * t)) ** 4
    if (wing) {
      s.lens(
        [x - 3.1 + move * 4.3, 6.1 + move * 3.2, 2.9 - move * 4.35],
        [x, 6.46 + move * 3, -7 * move],
        43,
        -0.109 * sin(p * 6.28)
      )
    } else {
      const tilt = fail ? 0 : ease(p, 0.64, 1)
      s.lens(
        [x - 1.6 * move, 4.19 + lift * 0.69 + tilt * 4.32, 3.71 + move * 1.4],
        [lerp(x + 0.16, towerX, tilt), lerp(5.14 + lift * 0.79, 9.89, tilt), -2.37 * tilt],
        37 + 5 * sin(PI * p),
        -0.07 * sin(PI * p)
      )
    }
  }
  return Object.assign(frame, { dispose: () => pilot.dispose() })
}

function coach(s: Stage, phase: Phase) {
  const bus = van()
  bus.material.map = livery()
  s.scene.add(bus)
  const spot = lights(
    bus,
    [
      [-0.95, 0.85, 4.38],
      [0.95, 0.85, 4.38],
    ],
    0xffddaa,
    2.96,
    1.02
  )
  lights(
    bus,
    [
      [-0.95, 0.78, -4.33],
      [0.95, 0.78, -4.33],
    ],
    pink,
    2.67,
    1.4
  )
  lights(bus, [[1.42, 0.26, 0]], aqua, 1.62, 0.86)
  const doors = sides.map((d) => {
    const door = s.pivot(bus, 1.365, 0.29, 0.26 * d)
    s.box(door, 0, 1, 0, 0.062, 2, 0.55, ink)
    s.box(door, 0.036, 1.39, 0, 0.018, 0.96, 0.46, metal(0x235378))
    s.box(door, 0.04, 0.814, 0, 0.021, 0.044, 0.51, light(gold))
    s.box(door, 0.04, 0.335, 0, 0.021, 0.45, 0.46, metal(0x903a2a))
    s.box(door, 0.063, 1, -0.218 * d, 0.041, 0.752, 0.032, metal(edge))
    return door
  })
  const lamp = s.spark(bus, 1.486, 1.16, 0, 1.21, 2.145, gold, 0.46)
  const shadow = s.shadow(s.scene, 0, 0.023, 0, 9, 16)
  const sign = paper(512, 128, (c) => {
    c.fillStyle = '#1f1535'
    c.fillRect(0, 0, 512, 128)
    c.fillStyle = '#ffae57'
    c.fillRect(0, 0, 136, 128)
    c.fillStyle = '#1f1535'
    c.font = 'bold 92px monospace'
    c.fillText('07', 12, 100)
    c.fillStyle = '#ffc674'
    c.font = 'bold 55px monospace'
    c.fillText('A U R O R A', 145, 82)
    c.fillStyle = '#130b2880'
    for (let i = 0; i < 128; i += 4) c.fillRect(0, i, 512, 1)
  })
  s.face(bus, 0, 2.58, 4.313, 1.48, 0.37, decal(sign))
  return {
    bus,
    position: (z: number, open: number) => {
      doors.forEach((door, i) => (door.position.z = (i ? 1 : -1) * (0.279 + 0.492 * open)))
      bus.position.z = shadow.position.z = z
      lamp.material.opacity = open * 0.61
      spot.value = phase === 'loss' ? 0.39 : 1.04
    },
  }
}

function terminal(s: Stage, key: 'return' | 'dawn' | 'surge', phase: Phase): CameraMove {
  const vehicle = coach(s, phase),
    home = key === 'return',
    day = key === 'dawn',
    win = phase === 'win',
    loss = phase === 'loss'
  const b = new Batch(),
    lamps: Vec[] = []
  for (const d of sides) {
    for (let n = 0; n < 11; n++) {
      const z = 8 - n * 2.67
      b.box(d * 3.71, 0, z, 2.56, 0.12, 2.65, dark)
      b.box(d * 2.48, 0.119, z, 0.071, 0.016, 2.5, gold)
      if (n % 2 || (win && d === 1 && n < 5)) continue
      b.drum(d * 3.94, 0.11, z, 0.067, 3.86, ink)
      b.box(d * 3.34, 3.91, z, 1.43, 0.094, 0.2, edge)
      b.box(d * 3.044, 3.848, z, 0.88, 0.059, 0.19, white)
      lamps.push([d * 3.044, 3.79, z])
      b.box(d * 3.91, 2.02, z, 0.18, 0.763, 0.11, n % 4 ? pink : aqua)
    }
    b.box(d * 4.14, 0.122, -5, 0.054, 1.07, 24, ink)
    for (let n = 0; n < 8; n++) b.box(d * 4.09, 0.14 + n * 0.13, -5, 0.023, 0.013, 24, n === 7 ? edge : iron)
  }
  s.scene.add(model(b))
  lights(s.scene, lamps, day ? gold : aqua, 1.78)
  const occupied = win && !day
  const riders = occupied
    ? [16, 3, 7, 5, 11, 19].map((id, i) => {
        const rider = createResident(id, true)
        vehicle.bus.add(rider.root)
        rider.root.position.set(0.475, 0.54, (i < 3 ? i - 3 : i - 2) * 1.16)
        rider.root.rotation.y = 1.38 + i * 0.055
        return rider
      })
    : []
  const courier = player(s, 1)
  const shadow = s.shadow(s.scene, 0, 0.03, 0, 2.14, 1.24)
  courier.root.visible = shadow.visible = !(day || loss || win)
  return Object.assign(
    (p: number, t: number) => {
      const u = ease(p, 0, 1)
      const parking = home && !win ? -5.54 * (1 - u) ** 3 : 0
      const z = day ? -8 : win ? p * p * 9 : loss ? 6 * u : parking
      const open = day || win ? 0 : ease(p, home ? 0.61 : 0.3, home ? 0.93 : 0.63)
      vehicle.position(z, open)
      for (const [i, r] of riders.entries()) {
        r.animate('idle', t * 60 + 38 * i)
        const { pelvis, head, chest, limbs, eyes, face } = r.body
        pelvis.position.y = 53.42
        pelvis.rotation.x = 0
        chest.rotation.x = 0.14 + 0.026 * sin(t * 1.89 + i * 3)
        head.rotation.set(0.27 + 0.18 * cos(i), 0.08 * sin(i), i % 2 ? 0.31 : -0.19)
        setLids(eyes, face, 0)
        for (const limb of limbs) {
          const { hip, knee, ankle, shoulder, elbow, s: d } = limb
          hip.rotation.set(-1.62, d * 0.09, d * 0.046)
          knee.rotation.set(1.64, 0, 0)
          ankle.rotation.set(0, 0, 0)
          shoulder.rotation.set(-0.42, d * 0.1, d * 0.164)
          elbow.rotation.set(-0.99, -d * 0.26, 0)
        }
      }
      courier.root.position.set(1.972, 0, home ? 0.94 : 1.24 - 0.67 * u)
      courier.root.rotation.y = 1.09
      courier.animate(p > 0.54 ? 'hail' : 'idle', t * 60)
      shadow.position.x = 1.972
      shadow.position.z = courier.root.position.z
      if (day) s.lens([0.9 + u * 1.4, 0.74 + u * 2.22, 1.43 + u * 2.35], [0, 2.6 + u * 2.97, -7], 38)
      else if (win) s.lens([3.67 + 2.5 * u, 1.7 + 0.61 * u, 2.52 + u * 1.26], [0, 1.6, z + 1.32 - 5.3 * u], 35 + 11 * u)
      else if (loss) s.lens([3.7 + 0.6 * u, 1.39 + u, 1.32 + u * 3.67], [0, 1.71, z - 2.28], 42)
      else {
        const turn = ease(p, 0, 0.79)
        s.lens(
          [lerp(0.34, 4.72, turn), lerp(1.14, 1.38, u), lerp(8.69, 1.66, turn)],
          [lerp(0, 1.67, turn), 1.69 - 0.42 * u, lerp(3.21, 0.2, turn) + z],
          39 + 7 * sin(PI * p),
          -0.031 * sin(p * PI)
        )
      }
    },
    {
      dispose: () => {
        courier.dispose()
        for (const rider of riders) rider.dispose()
      },
    }
  )
}

function crossing(s: Stage): CameraMove {
  const decks = sides.map((d) => {
    const b = new Batch(),
      dots: Vec[] = []
    for (const f of sides) {
      const z = 1.36 * f
      b.box(4.5 * d, 0, z, 9, 0.62, 0.27, iron)
      b.box(4.5 * d, 0.15, z + 0.14, 9, 0.042, 0.026, gold)
      b.box(4.5 * d, 1.42, z, 9, 0.086, 0.084, aqua)
      for (let j = 0; j < 12; j++) {
        const x = d * (0.37 + j * 0.75)
        b.box(x, 0.57, z, 0.063, 0.87, 0.063, edge)
        b.beam([x - 0.36, 0.59, z], [x + 0.36, 0.26, z], 0.05, dark)
        b.box(x, 0.654, z, 0.34, 0.062, 0.16, j % 2 ? edge : gold)
        if (f === 1 && j % 2 === 0) dots.push([x, 0.69, z + 0.049])
      }
    }
    b.box(d * 4.5, 0.15, 0, 9, 0.41, 2.44, ink)
    const deck = model(b)
    s.scene.add(deck)
    deck.position.set(-9 * d, 1.66, 0)
    lights(deck, dots, aqua, 1.63, 0.93)
    return deck
  })
  const steel = new Batch()
  for (const d of sides) {
    const x = 9.76 * d
    steel.box(d * 12, 0.18, 0, 5.8, 1.93, 5.4, dark)
    for (const f of sides) {
      steel.box(x, 0.3, f * 2.24, 0.611, 8.1, 0.674, iron)
      for (let j = 0; j < 9; j++) steel.box(x, 0.51 + j * 0.86, f * 2.24, 0.736, 0.071, 0.73, j % 2 ? gold : ink)
      steel.box(x + 0.19, 2.5, f * 2.595, 0.11, 5, 0.051, aqua)
    }
    steel.box(x, 7.65, 0, 1.03, 0.41, 5.65, edge)
  }
  s.scene.add(model(steel))
  const on = lights(
    s.scene,
    [
      [-0.38, 2.37, 1.53],
      [0.38, 2.37, 1.53],
    ],
    aqua,
    2.45
  )
  return (p) => {
    const u = ease(p, 0.02, 0.78)
    decks.forEach((g, i) => (g.rotation.z = (i ? 1 : -1) * 0.92 * (1 - u)))
    on.value = ease(p, 0.76, 0.81)
    s.lens([4 - 5 * p, 1.03 + 2.01 * p, 16.3 - 7.5 * p], [0, 3.8 - u * 1.53, 0], 41, 0.032 * (1 - u))
  }
}

export function quayShot(
  scene: T.Scene,
  camera: T.PerspectiveCamera,
  key: Shot,
  phase: Phase,
  hero: number
): CameraMove {
  const s = new Stage(scene, camera)
  const roof = key === 'jump' || key === 'wing',
    arena = key === 'brawl' || key === 'duel'
  const bright = key === 'dawn' || key === 'wing' || (key === 'jump' && phase === 'win')
  const shop = location(
    scene,
    bright ? 'drive' : key === 'bridge' ? 'top' : arena ? 'side' : key === 'jump' ? 'fly' : 'side'
  )
  const rain = skyline(s, roof ? 3 : 0, arena, bright)
  camera.far = 480
  const play = arena
    ? rig(s, key === 'duel', phase, hero)
    : roof
    ? roofs(s, phase, hero, key === 'wing')
    : key === 'bridge'
    ? crossing(s)
    : terminal(s, key, phase)
  return Object.assign(
    (p: number, t: number) => {
      shop.uniforms.time.value = t
      rain(t)
      play(p, t)
    },
    { dispose: () => play.dispose?.() }
  )
}
