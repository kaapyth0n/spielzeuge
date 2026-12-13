import * as T from 'three'
import { Batch, ink, iron, edge, sides, white, type Vec } from './architecture-mesh'
import type { createActor } from './actors'
import { clamp, mix } from './port'
import { model } from './traffic'

const carbon = 0x202442,
  kevlar = 0xff4b2d,
  amber = 0xffb534,
  ice = 0xe7ede9,
  cyan = 0x5cfbfa,
  teal = 0x1592be,
  coral = 0xff426e
const tau = Math.PI * 2
const sat = (u: number) => clamp(u, 0, 1)
const ease = (u: number) => {
  const a = sat(u)
  return a * a * (3 - 2 * a)
}

function pack() {
  const m = new Batch()
  m.box(0, -0.06, 0.08, 0.314, 0.248, 0.466, carbon)
  m.box(0, 0.154, 0.064, 0.276, 0.063, 0.323, kevlar)
  m.box(0, 0.196, 0.035, 0.157, 0.025, 0.296, ice)
  m.box(0, 0.013, -0.273, 0.213, 0.228, 0.319, ink)
  for (const s of sides) {
    m.beam([s * 0.105, 0.086, 0.173], [s * 0.288, 0.069, -0.028], 0.089, iron, 8)
    m.beam([s * 0.23, 0.113, 0.035], [s * 0.166, 0.086, -0.379], 0.053, kevlar, 8)
    m.box(s * 0.157, 0.185, -0.053, 0.052, 0.041, 0.197, amber)
    m.box(s * 0.113, 0.134, -0.159, 0.044, 0.047, 0.18, edge)
    m.box(s * 0.068, 0.065, -0.411, 0.082, 0.068, 0.071, cyan)
    m.beam([s * 0.083, -0.059, 0.129], [s * 0.133, -0.142, 0.374], 0.021, ink)
  }
  for (let i = 0; i < 5; i++) {
    m.box(0, 0.129, -0.15 - i * 0.056, 0.177, 0.034, 0.021, i === 4 ? cyan : iron)
    m.box(0, 0.218, 0.153 - i * 0.031, 0.103, 0.015, 0.013, i === 0 ? amber : ink)
  }
  return model(m)
}

// Two pin joints per wing. All coordinates on a panel, including insignia,
// resolve against its own swept leading edge and its curved airfoil.
function panel(s: number, outer: boolean) {
  const b = new Batch()
  const span = outer ? 1.19 : 1.04
  const point = (u: number, v: number, h = 0): Vec => {
    const lead = outer ? 0.23 - 0.43 * u : 0.37 - 0.14 * u
    const width = outer ? 0.919 - 0.52 * u : 0.908 + 0.011 * u
    const height = outer ? u * 0.176 : u * 0.106
    return [s * span * u, height + Math.sin(v * Math.PI) * 0.057 * width + h, lead - width * v]
  }
  function paint(u0: number, v0: number, u1: number, v1: number, colour: number, h = 0.003, skew = 0) {
    b.quad(point(u0, v0, h), point(u1, v0 + skew, h), point(u1, v1 + skew, h), point(u0, v1, h), colour)
  }
  const rib = (u: number, a: number, z: number, r: number, tone: number) =>
    b.beam(point(u, a, 0.004), point(u, z, 0.004), r, tone)
  for (let j = 0; j < 10; j++) {
    const u = j / 10
    for (let i = 0; i < 7; i++) {
      const v = i / 7
      paint(
        u,
        v,
        u + 0.1,
        v + 1 / 7,
        i === 0
          ? ice
          : i === 1
            ? kevlar
            : i === 2
              ? amber
              : i === 3
                ? 0xe34350
                : i === 4
                  ? 0x9e2a62
                  : i === 5
                    ? 0x412255
                    : ink,
        0
      )
      paint(u, v, u + 0.1, v + 1 / 7, i === 0 ? kevlar : i % 3 === 0 ? teal : carbon, -0.031)
    }
    const a = point(u, 0),
      d = point(u + 0.1, 0)
    b.quad(a, d, point(u + 0.1, 0, -0.031), point(u, 0, -0.031), carbon)
    b.quad(point(u, 1), point(u + 0.1, 1), point(u + 0.1, 1, -0.031), point(u, 1, -0.031), iron)
    if (j > 0) {
      paint(u - 0.002, 0.041, u + 0.002, 0.352, 0x793a4b, 0.012)
      paint(u - 0.002, 0.36, u + 0.002, 0.819, 0x451b47, 0.012)
    }
    paint(u + 0.023, 0.055, u + 0.029, 0.093, ink, 0.006)
    paint(u + 0.079, 0.86, u + 0.091, 0.931, j % 2 ? edge : amber, 0.005)
  }
  b.beam(point(0, 0), point(1, 0), 0.024, carbon, 6)
  b.beam(point(0.023, 0.037, 0.023), point(0.98, 0.037, 0.023), 0.012, white)
  for (const end of [0, 1])
    for (let i = 0; i < 7; i++) {
      const v = i / 7
      b.quad(point(end, v), point(end, v + 1 / 7), point(end, v + 1 / 7, -0.034), point(end, v, -0.034), iron)
    }
  // Individually cut control feathers behind the membrane.
  for (let i = 0; i < 4; i++) {
    const a = i / 4 + 0.013,
      d = a + 0.218,
      l = (outer ? 0.089 : 0.168) + (3 - i) * 0.036
    b.quad(
      point(a, 0.789, 0.013),
      point(d, 0.789, 0.013),
      point(d, 1.027 + l, -0.028),
      point(a + 0.06, 1.09 + l, -0.028),
      carbon
    )
    b.beam(point(a + 0.07, 1.063 + l, -0.022), point(d - 0.015, 1.014 + l, -0.022), 0.013, cyan)
    b.beam(point(a + 0.034, 0.902, 0.012), point(a + 0.067, 1.019 + l, -0.019), 0.012, edge)
  }
  if (outer) {
    // Chevron identification stripes and an underslung position lamp.
    for (let i = 0; i < 3; i++) {
      const u = 0.18 + i * 0.149
      b.quad(
        point(u, 0.176, 0.021),
        point(u + 0.097, 0.176, 0.021),
        point(u + 0.219, 0.46, 0.022),
        point(u + 0.125, 0.46, 0.022),
        ice
      )
      b.quad(
        point(u + 0.125, 0.46, 0.022),
        point(u + 0.219, 0.46, 0.022),
        point(u + 0.051, 0.756, 0.025),
        point(u - 0.044, 0.756, 0.025),
        ice
      )
    }
    rib(0.884, 0.018, 0.88, 0.036, ink)
    b.beam(point(0.972, -0.24), point(0.972, 1.07), 0.081, carbon, 8)
    b.beam(point(0.972, -0.07), point(0.972, 0.38), 0.084, kevlar, 8)
    b.beam(point(0.968, 0.31, 0.076), point(0.968, 0.96, 0.071), 0.015, amber, 5)
    b.beam(point(0.972, 0.92), point(0.972, 1.166), 0.086, s > 0 ? cyan : coral, 8)
    b.beam(point(0.972, 0.94), point(0.972, 1.053), 0.092, white, 8)
    for (const v of [-0.244, 1.171]) {
      const [x, y, z] = point(0.972, v)
      const cap = (r: number, i: number, delta: number): Vec => [
        x + Math.cos((i * tau) / 10) * r,
        y + Math.sin((i * tau) / 10) * r,
        z + delta,
      ]
      for (let j = 0; j < 10; j++)
        b.quad(cap(0.082, j, 0), cap(0.082, j + 1, 0), cap(0.045, j + 1, 0), cap(0.045, j, 0), iron)
      b.front(x, y - 0.049, z, 0.099, 0.098, v < 0 ? white : s > 0 ? cyan : coral)
    }
    const tip: Vec = [s * 1.173, 0.413, -0.774]
    b.quad(point(0.953, 0.16), point(1, 0.33), tip, [s * 1.155, 0.405, -0.516], carbon)
    b.beam(tip, [s * 1.155, 0.405, -0.516], 0.019, cyan)
  } else {
    rib(0.079, 0.029, 0.8, 0.046, ink)
    rib(0.958, 0.032, 0.92, 0.026, iron)
    // A black cat-eye on a striped setting sun.
    const sector = (i: number, r: number, h: number) =>
      point(0.517 + Math.cos((i * tau) / 24) * r, 0.47 + Math.sin((i * tau) / 24) * r, h)
    for (let i = 0; i < 24; i++) {
      b.quad(
        sector(i, 0.305, 0.031),
        sector(i + 1, 0.305, 0.031),
        sector(i + 1, 0.27, 0.031),
        sector(i, 0.27, 0.031),
        ice
      )
      b.quad(
        sector(i, 0.223, 0.034),
        sector(i + 1, 0.223, 0.034),
        sector(i + 1, 0.014, 0.034),
        sector(i, 0.014, 0.034),
        carbon
      )
    }
    paint(0.49, 0.307, 0.547, 0.63, cyan, 0.046)
    paint(0.39, 0.443, 0.643, 0.506, cyan, 0.048)
    for (let i = 0; i < 3; i++) paint(0.14, 0.46 + i * 0.087, 0.265, 0.492 + i * 0.087, amber, 0.015)
    // A chin bar below the wing is at the same span as the pilot's hand.
    b.beam([s * 0.077, -0.029, 0.041], [s * 0.559, -0.15, 0.151], 0.022, iron, 6)
    b.beam([s * 0.56, -0.174, 0.133], [s * 0.559, 0.046, 0.169], 0.043, carbon, 6)
    b.beam([s * 0.56, -0.175, 0.145], [s * 0.56, -0.106, 0.151], 0.044, amber, 6)
  }
  return model(b)
}

function vapor(scene: T.Scene, color: number) {
  const n = 19
  const pos = new Float32Array(2 * n * 3)
  const colour = [],
    index = []
  const dye = new T.Color(color)
  const geometry = new T.BufferGeometry()
  const points = Array.from({ length: n }, () => new T.Vector3())
  for (let i = 0; i < n; i++) {
    const fade = (1 - i / n) ** 1.54
    for (let j = 0; j < 2; j++) colour.push(dye.r * fade, dye.g * fade, dye.b * fade)
    if (i > 0) index.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1)
  }
  const positions = new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position', positions)
  geometry.setAttribute('color', new T.Float32BufferAttribute(colour, 3))
  geometry.setIndex(index)
  const material = new T.MeshBasicMaterial({
    side: T.DoubleSide,
    transparent: true,
    vertexColors: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  material.forceSinglePass = true
  const ribbon = new T.Mesh(geometry, material)
  ribbon.layers.set(2)
  ribbon.frustumCulled = false
  ribbon.visible = false
  scene.add(ribbon)
  const hot = new T.Vector3()
  let prev = -1
  return (wing: T.Mesh, side: number, t: number, strength: number) => {
    ribbon.visible = strength > 0.02
    if (!ribbon.visible) {
      prev = -1
      return
    }
    hot.set(side * 1.155, 0.405, -0.621)
    wing.localToWorld(hot)
    if (prev < 0 || t - prev > 0.15 || t < prev || hot.distanceToSquared(points[0]) > 5) {
      for (const pt of points) pt.copy(hot)
    } else if (t - prev > 0.012) {
      for (let j = n - 1; j > 0; j--) points[j].copy(points[j - 1])
    }
    if (t - prev > 0.012 || prev < 0 || t < prev) prev = t
    points[0].copy(hot)
    for (let i = 0; i < n; i++) {
      const q = points[i],
        w = (0.026 + strength * 0.044) * (1 - i / n)
      positions.setXYZ(i * 2, q.x, q.y + w, q.z)
      positions.setXYZ(i * 2 + 1, q.x + side * w, q.y - w, q.z)
    }
    positions.needsUpdate = true
    material.opacity = strength * 0.56
  }
}

function pilot(actor: ReturnType<typeof createActor>, t: number, spread: number, bank: number) {
  // Feet hang down on launch, then trail the hips independently. The nose
  // follows the turn while the chest stays level against the harness.
  const body = actor.body
  actor.animate('fall', t * 60)
  const wave = Math.sin(t * 5.7)
  const crouch = 0.36 + 0.617 * spread
  body.pelvis.rotation.set(crouch, 0, 0)
  body.pelvis.position.set(0, 91 + spread * 5, 0)
  body.chest.rotation.set(-0.057, 0, -bank * 0.19)
  body.head.rotation.set(-0.244 - 0.421 * spread, -bank * 0.24, 0.046 * wave)
  body.locks.rotation.x = 0.177 + spread * 0.27
  body.ends.rotation.x = 0.21 + 0.08 * wave
  for (const { s, hip, knee, ankle, shoulder, elbow, wrist, fingers } of body.limbs) {
    hip.rotation.set((s > 0 ? -0.41 : -0.087) + s * wave * 0.041, 0, s * 0.14)
    knee.rotation.set((s > 0 ? 0.81 : 0.41) + wave * 0.061, 0, 0)
    ankle.rotation.set(0.43, 0, 0)
    shoulder.rotation.set(0.02, s * 0.041, s * (0.42 + 0.995 * spread), 'YZX')
    elbow.rotation.set(-0.22 - 0.51 * (1 - spread), 0, 0)
    wrist.rotation.set(0.041, 0, -s * 0.21)
    fingers.rotation.z = -s * 1.41
  }
}

// A spar unfolds from the backpack first, then the tip rotates around a
// separate pin, leaving a short contrail behind each position lamp.
export function glider(scene: T.Scene, reduced: boolean) {
  const hull = pack()
  const wings = sides.map((s) => {
    const arm = panel(s, false),
      tip = panel(s, true)
    hull.add(arm)
    arm.add(tip)
    tip.position.set(s * 1.04, 0.106, 0)
    arm.position.set(s * 0.192, 0.01, 0)
    return { s, arm, tip, trail: vapor(scene, s > 0 ? cyan : coral) }
  })
  hull.visible = false
  scene.add(hull)
  let amount = 0
  return function pose(
    actor: ReturnType<typeof createActor>,
    t: number,
    dt: number,
    flying: boolean,
    bank: number,
    pitch: number,
    thrust: number,
    clearance: number
  ) {
    amount = clamp(amount + (flying ? 3.14 : -6.87) * dt, 0, 1)
    if (reduced) amount = Number(flying)
    hull.visible = flying || amount > 0.01
    if (!hull.visible) {
      for (const { s, tip, trail } of wings) trail(tip, s, t, 0)
      return
    }
    const open = ease(amount),
      inboard = ease(amount * 1.21),
      outboard = ease((amount - 0.286) / 0.714)
    const yaw = actor.root.rotation.y
    const sn = Math.sin(yaw),
      cs = Math.cos(yaw)
    const z = mix(-0.178, 0.066, open)
    const roll = bank * 0.694 * open,
      angle = pitch * 0.497
    const x = actor.root.position.x,
      z0 = actor.root.position.z,
      y = actor.root.position.y
    hull.position.set(x + sn * z, y + 1.214 + 0.021 * open, z0 + cs * z)
    hull.rotation.set(angle, yaw, roll, 'YZX')
    if (flying) {
      pilot(actor, reduced ? 0 : t, open, bank)
      actor.root.rotation.set(angle, yaw, roll, 'YZX')
      actor.root.position.x += cs * Math.sin(roll) * 1.03 - sn * Math.sin(angle)
      actor.root.position.z -= sn * Math.sin(roll) * 1.03 + cs * Math.sin(angle)
    }
    const flex = reduced ? 0 : Math.sin(t * 5.9) * 0.01 + Math.sin(t * 2.7) * 0.026
    for (const { s, arm, tip, trail } of wings) {
      const folding = 1 - ease((clearance - 1.11) / 1.44)
      const reach = inboard * (1 - 0.74 * folding)
      arm.rotation.set(0, s * 1.299 * (1 - reach), s * (flex + 0.017 - bank * s * 0.099), 'YZX')
      tip.rotation.set(0, -s * 2.76 * (1 - outboard * (1 - 0.66 * folding)), s * (0.026 - flex * 1.3), 'YZX')
      arm.scale.set(1, 0.97, 0.32 + 0.68 * open)
      trail(tip, s, t, reduced ? 0 : open * (0.41 + 0.56 * thrust) * (1 - folding))
    }
  }
}
