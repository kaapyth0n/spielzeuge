import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  DynamicDrawUsage,
  Mesh,
  MeshBasicMaterial,
  Vector3,
  Matrix4,
  type Bone,
} from 'three'
import type { ActionMotion } from './actors-fighting'
import { contactOf } from './actors-moves'
import { bell, clamp, mix, ramp } from './actors-pose'
import type { Body } from './actors-motion'

type Path = (v: Vector3, t: number, w: number) => void
const tau = Math.PI * 2
const tones = [0x37edff, 0xffac23, 0xff398b, 0xff163d, 0xb065ff, 0xff7925]

// Brush strokes in the actor's three-dimensional frame. The contrasting
// feathered edge and white core use vertex alpha, no textures or bloom pass.
// Every visible streak is submitted together, independently of strand count.
function brush(r: Body) {
  const capacity = 4800
  const p = new BufferAttribute(new Float32Array(capacity * 3), 3).setUsage(DynamicDrawUsage)
  const c = new BufferAttribute(new Float32Array(capacity * 4), 4).setUsage(DynamicDrawUsage)
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', p)
  geometry.setAttribute('color', c)
  const mat = new MeshBasicMaterial({
    transparent: true,
    vertexColors: true,
    side: DoubleSide,
    depthWrite: false,
    toneMapped: false,
    fog: false,
  })
  mat.forceSinglePass = true
  const mesh = new Mesh(geometry, mat)
  mesh.name = 'Kinetic ink'
  mesh.frustumCulled = false
  mesh.visible = false
  mesh.renderOrder = 3
  r.root.add(mesh)
  const a = new Vector3(),
    b = new Vector3(),
    x = new Vector3(),
    y = new Vector3()
  let cursor = 0
  function mark(v: Vector3, tone: Color, alpha: number) {
    p.setXYZ(cursor, v.x, v.y, v.z)
    c.setXYZW(cursor, tone.r, tone.g, tone.b, alpha)
    cursor++
  }
  function stroke(path: Path, tone: Color, alpha: number, width: number, offset = 0, from = 0, to = 1, n = 18) {
    if (alpha < 0.006 || to <= from || cursor + 6 * n > capacity) return
    path(a, from, offset)
    b.copy(a)
    let w = 0
    for (let i = 1; i <= n; i++) {
      const f = i / n,
        u = mix(from, to, f)
      const fade = clamp(f * 9.1) * clamp((1 - f) * 16)
      const thick = width * Math.sin(Math.PI * f) ** 0.79 * (0.51 + 0.85 * f)
      path(x, u, offset - thick)
      path(y, u, offset + thick)
      mark(a, tone, alpha * w)
      mark(b, tone, alpha * w)
      mark(y, tone, alpha * fade)
      mark(a, tone, alpha * w)
      mark(y, tone, alpha * fade)
      mark(x, tone, alpha * fade)
      a.copy(x)
      b.copy(y)
      w = fade
    }
  }
  function finish() {
    geometry.setDrawRange(0, cursor)
    mesh.visible = cursor > 0
    if (cursor) {
      p.clearUpdateRanges()
      p.addUpdateRange(0, cursor * 3)
      p.needsUpdate = true
      c.clearUpdateRanges()
      c.addUpdateRange(0, cursor * 4)
      c.needsUpdate = true
    }
    cursor = 0
  }
  return {
    stroke,
    finish,
    dispose() {
      mesh.removeFromParent()
      geometry.dispose()
      mat.dispose()
    },
  }
}

export function slipstream(r: Body, id: number) {
  const ink = brush(r)
  const { root, limbs } = r
  const tint = new Color(tones[id] ?? tones[0])
  const light = new Color(0xfaffee)
  const gleam = new Color(0xffdf8d)
  const flash = tint.clone().lerp(light, 0.49)
  const shadow = tint.clone().multiplyScalar(0.34)
  const inv = new Matrix4()
  const tip = new Vector3(),
    elbow = new Vector3(),
    tangent = new Vector3(),
    base = new Vector3()
  const reach = new Vector3()
  const back = new Vector3(),
    center = new Vector3(),
    axis = new Vector3(),
    ortho = new Vector3()
  const tail = Array.from({ length: 10 }, () => ({ p: new Vector3(), time: 0 }))
  let count = 0,
    time = 0
  function local(out: Vector3, bone: Bone, x = 0, y = 0, z = 0) {
    bone.updateWorldMatrix(true, false)
    out.set(x, y, z).applyMatrix4(bone.matrixWorld).applyMatrix4(inv)
  }
  function paint(path: Path, width: number, alpha: number, count = 22) {
    ink.stroke(path, shadow, 0.31 * alpha, width * 1.35, -width * 0.36, 0.01, 0.95, count)
    ink.stroke(path, tint, 0.45 * alpha, width, 0, 0.03, 0.976, count)
    ink.stroke(path, tint, 0.87 * alpha, width * 0.47, 0.49 * width, 0.12, 0.99, count)
    ink.stroke(path, flash, 0.94 * alpha, width * 0.212, 0.71 * width, 0.25, 1, count)
    ink.stroke(path, light, 0.98 * alpha, width * 0.092, 0.82 * width, 0.46, 1, count)
    ink.stroke(path, tint, 0.87 * alpha, width * 0.059, -width * 1.48, 0.06, 0.65, count)
    ink.stroke(path, flash, 0.83 * alpha, width * 0.042, width * 1.43, 0.34, 0.82, count)
    ink.stroke(path, light, 0.74 * alpha, width * 0.037, -width * 0.44, 0.65, 0.95, count)
  }

  function wind(v: ActionMotion, mirror: number, leg: boolean) {
    const t = clamp(v.progress),
      at = contactOf(v)
    const pre = clamp(t / at),
      post = clamp((t - at) / (1 - at))
    const spin = v.move === 'sweep'
    const stop = v.move === 'parry'
    const heavy = v.move === 'heavy'
    const amount = stop
      ? bell(0.012, 0.28, 0.69, t)
      : ramp(spin ? 0.51 : 0.68, 0.98, pre) * (1 - ramp(0.082, spin ? 0.72 : 0.45, post))
    if (amount < 0.01) return
    const extension = stop ? ramp(0.02, 0.42, t) : ramp(spin ? 0.37 : 0.56, 1, pre)
    const length = (spin ? 3.11 : stop ? 1.39 : heavy ? 1.95 : 1.75) * (0.31 + 0.69 * extension)
    // Keep the crest tied to the moving glove or heel. Only the outer air
    // extends beyond the body; it continues briefly as the limb retracts.
    const influence = 1 - ramp(0.14, spin ? 0.72 : 0.51, post)
    const actual = Math.atan2(tip.x * mirror, tip.z)
    const angle = actual - (1 - influence) * 0.39
    const radius = mix(1.11, clamp(Math.hypot(tip.x, tip.z), 0.57, 1.21), influence) + 0.105
    const height = spin ? 0.27 : tip.y
    const path: Path = (out, u, w) => {
      const a = angle + (0.78 - u) * length
      const x = Math.sin(a),
        z = Math.cos(a)
      const r = radius * (0.68 + 0.37 * Math.sin(u * 1.87)) + 0.68 * w
      const dy = spin
        ? 0.057 * Math.cos(u * 6)
        : stop
        ? -0.27 * Math.sin(u * 2.7)
        : leg
        ? -0.54 * (0.78 - u)
        : 0.35 * (0.78 - u)
      out.set(mirror * x * r, Math.max(0.048, height + dy + w * (spin ? 0.53 : 0.76)), r * z + 0.032)
    }
    const width = spin ? 0.153 : stop ? 0.086 : heavy ? 0.157 : 0.135
    paint(path, width, amount, spin ? 31 : 21)
    for (let j = 0; j < 12; j++) {
      const left = (j * 0.387) % 1
      const u = 0.13 + 0.63 * left
      const end = clamp(u + 0.063 + 0.161 * (1 - left))
      const weight = (j % 3 === 0 ? 1.31 : -1.64) + 0.59 * Math.sin(j * 8.6)
      ink.stroke(path, j % 3 === 0 ? light : tint, amount * 0.86, width * 0.1, width * weight, u, end, 4)
    }
  }

  function thrust(v: ActionMotion, mirror: number, loading: boolean) {
    const t = clamp(v.progress),
      at = contactOf(v)
    const amount = loading
      ? ramp(0.06, 0.68, t)
      : ramp(0.67, 0.96, t / at) * (1 - ramp(0.11, 0.42, (t - at) / (1 - at)))
    if (amount < 0.01) return
    const power = loading ? 0.68 + 0.35 * t : 1
    tangent.subVectors(tip, elbow).normalize()
    if (!loading) {
      tangent.z += 0.48
      tangent.normalize()
    }
    base.copy(tip)
    if (!loading) base.addScaledVector(tangent, 0.1)
    // Broken rings travel the actual forearm direction instead of facing
    // the camera. Two tight spirals open into a short shock front.
    axis.set(0, 1, 0)
    if (Math.abs(tangent.y) > 0.92) axis.set(1, 0, 0)
    axis.cross(tangent).normalize()
    ortho.crossVectors(tangent, axis)
    for (let i = 0; i < 3; i++) {
      const path: Path = (out, u, w) => {
        const theta = mirror * ((i * tau) / 3 + u * (loading ? 2.74 : 3.47) + t * 7.2)
        const r = (loading ? 0.2 : 0.237) * power * (0.81 + 0.24 * Math.cos(u * 5)) + w * 0.62
        const reach = loading ? (u - 0.5) * 0.24 : mix(-0.79, 0.187, u)
        out.copy(base).addScaledVector(tangent, reach + w * 0.79)
        out.addScaledVector(axis, r * Math.cos(theta)).addScaledVector(ortho, r * Math.sin(theta))
      }
      ink.stroke(path, tint, amount * 0.56, 0.061, 0, 0.03, 1)
      ink.stroke(path, flash, amount * 0.82, 0.023, 0.04, 0.32, 1)
      ink.stroke(path, light, amount * 0.93, 0.009, 0.061, 0.32, 0.94)
      ink.stroke(path, tint, amount * 0.71, 0.006, 0.12, 0.13, 0.65)
    }
    for (let j = 0; j < 10; j++) {
      const a = j * 2.4 + t * 4
      const x = Math.sin(a),
        y = Math.cos(a),
        r = 0.137 + 0.049 * (j % 4)
      const path: Path = (out, u, w) => {
        const length = loading ? 0.16 + 0.21 * (j % 3) : 0.42 + 0.105 * (j % 4)
        const dist = loading ? mix(length, 0.104, u) : mix(-length, 0.21 + 0.098 * (j % 3), u)
        const size = r * (1.56 - 0.7 * u)
        out.copy(base).addScaledVector(tangent, dist)
        out.addScaledVector(axis, x * size + y * w).addScaledVector(ortho, y * size - x * w)
      }
      ink.stroke(path, j % 3 === 0 ? light : tint, 0.81 * amount, 0.009 + 0.004 * (j % 3), 0, 0, 1, 5)
    }
  }

  // At the outer edge of melee range a boot or glove stops short of the
  // marked figure. Carry a narrow, broken glint into the remaining gap.
  // This is a directional continuation, not a second ground warning.
  function extend(v: ActionMotion, mirror: number) {
    if (!v.look || v.air || v.move === 'wind' || v.move === 'charge' || v.move === 'parry') return
    const at = contactOf(v)
    const pre = clamp(v.progress / at),
      post = clamp((v.progress - at) / (1 - at))
    const power = ramp(0.83, 0.988, pre) * (1 - ramp(0.012, 0.29, post))
    if (power < 0.01) return
    const sweep = v.move === 'sweep'
    const heavy = v.move === 'heavy'
    const kick = v.move === 'kick'
    const limit = sweep ? 3.26 : heavy ? 2.73 : kick ? 2.56 : 2.16
    reach.set(v.look.x, root.matrixWorld.elements[13], v.look.z).applyMatrix4(inv)
    const dist = Math.hypot(reach.x, reach.z)
    if (dist > limit + 0.12 || dist < 1.38 || (!sweep && reach.z < (heavy || kick ? 0.12 : 0.42) * dist)) return
    const x = reach.x / dist,
      z = reach.z / dist
    const weight = power * ramp(1.38, 1.96, dist)
    const r = clamp(Math.hypot(tip.x, tip.z), 0.83, 1.29)
    const y = sweep ? 0.23 : clamp(tip.y, 0.88, 1.49)
    const high = sweep ? 0.27 : kick ? 1.06 : 1.26
    const end = mix(r, dist - 0.07, ramp(0.83, 1, pre))
    const start = mix(r - 0.1, end - 0.2, ramp(0.03, 0.31, post))
    for (let i = 0; i < 5; i++) {
      const shift = i === 0 ? 0 : (i % 2 === 0 ? -1 : 1) * (0.045 + 0.05 * i)
      const path: Path = (out, u, w) => {
        const d = mix(start, end, u)
        const f = Math.sin(u * Math.PI)
        const lateral = shift * f + mirror * (heavy || kick || sweep ? 0.14 : 0.042) * f + w * 0.65
        const lift = mix(y, high, u) + w * 0.84 + shift * (1 - f) * 0.61
        out.set(x * d + z * lateral, lift, z * d - x * lateral)
      }
      if (i === 0) {
        ink.stroke(path, gleam, 0.51 * weight, 0.083, 0, 0.01, 1, 12)
        ink.stroke(path, light, 0.98 * weight, 0.031, 0.023, 0.24, 1, 12)
      } else ink.stroke(path, i % 2 ? gleam : light, 0.83 * weight, 0.013, 0, 0.06 * i, 1 - 0.054 * i, 8)
    }
  }

  function evade(v: ActionMotion, change: boolean) {
    const t = clamp(v.progress)
    if (change) {
      count = 0
      time = 0
    }
    const dt = clamp(v.dt, 0, 0.094)
    time += dt
    local(center, r.pelvis, 0, 16, 0)
    center.applyMatrix4(root.matrixWorld)
    if (!count || dt > 0.004) {
      count = Math.min(tail.length, count + 1)
      for (let j = count - 1; j > 0; j--) {
        tail[j].p.copy(tail[j - 1].p)
        tail[j].time = tail[j - 1].time
      }
      tail[0].p.copy(center)
      tail[0].time = time
    }
    base.copy(center).applyMatrix4(inv)
    back.copy(tail[count - 1].p).sub(center)
    const interval = Math.max(0.026, time - tail[count - 1].time)
    // Follow the physical dodge path, including a lateral dodge. Reproject
    // in the current root so a turn cannot swing the tail in front.
    const speed = Math.min(16, back.length() / interval)
    const fast = id === 3 && v.move === 'dash'
    const amount = fast
      ? ramp(0.346, 0.445, t) * (1 - ramp(0.606, 0.811, t))
      : ramp(0.008, 0.22, t) * (1 - ramp(0.66, 1, t))
    if (amount < 0.01) return
    if (Math.hypot(back.x, back.z) > 0.1) back.transformDirection(inv)
    else back.set(0, 0, -1)
    back.y = 0
    back.normalize()
    if ((fast && speed < 2) || back.lengthSq() < 0.5) back.set(0, 0, -1)
    const scale = clamp(speed * 0.146, 0.72, 2.1) * (0.61 + 0.52 * amount)
    for (let i = 0; i < 15; i++) {
      const j = i % 5
      const x = (j - 2) * 0.151
      const y = -0.54 + 0.082 * i + 0.071 * Math.sin(i * 7.97)
      const length = scale * (0.52 + 0.45 * Math.abs(Math.sin(i * 11.06)))
      const path: Path = (out, u, w) => {
        const z = length * (1 - u)
        const side = x * (1.4 - u * 0.53) + w * Math.sin(i * 4.4)
        const height = y * (1.07 - 0.22 * u) + 0.057 * Math.sin(3 * u + i * 0.6)
        out.set(
          base.x + back.x * z + back.z * side,
          Math.max(0.09, base.y + height + w),
          base.z + back.z * z - back.x * side
        )
      }
      if (i % 2 === 0) ink.stroke(path, tint, 0.24 * amount, 0.13, 0, 0, 1, 8)
      ink.stroke(path, i % 4 === 0 ? flash : tint, 0.79 * amount, 0.021 + 0.013 * (i % 3), 0.032, 0.04, 0.99, 9)
      ink.stroke(path, light, 0.77 * amount, 0.008, 0.055, 0.51, 0.89, 5)
    }
  }
  function draw(v: ActionMotion, mirror: number, change: boolean) {
    const { move } = v
    const leg = move === 'sweep' || move === 'kick'
    const left = move === 'jab' || move === 'parry'
    const arm = limbs[(left ? mirror > 0 : mirror < 0) ? 0 : 1]
    root.updateWorldMatrix(true, false)
    inv.copy(root.matrixWorld).invert()
    local(tip, leg ? arm.ankle : arm.wrist, 0, leg ? -1 : -7, leg ? 12 : 0)
    local(elbow, arm.elbow)
    if (move === 'dash' || move === 'dodge') evade(v, change)
    else {
      if (leg || move === 'heavy' || move === 'parry') wind(v, mirror, leg)
      else thrust(v, mirror, move === 'wind' || move === 'charge')
      extend(v, mirror)
    }
    ink.finish()
  }
  return { draw, clear: ink.finish, dispose: ink.dispose }
}
