import { armored } from './street-skill'
import { Color, Vector3, type Bone, type Scene } from 'three'
import { bell, clamp, mix, ramp } from './actors-pose'
import type { Body } from './actors-motion'
import type { Fighter } from './street-fight'
import type { performance } from './ring-cast-motion'
import { brush, type Trace } from './ring-cast-brush'

type Beat = NonNullable<ReturnType<ReturnType<typeof performance>>>
const tau = Math.PI * 2
const metal = new Color(0xc69cff)
const azure = new Color(0x49efff),
  gold = new Color(0xffbf39),
  ivory = new Color(0xfffce6),
  hot = new Color(0xff3243)
const colour = [0x07dfff, 0xff8820, 0xff3185, 0xff2241, 0x9660ff, 0xff5718]
function noise(i: number) {
  const n = Math.sin(i * 74.509 + 9.16) * 46347.141
  return n - Math.floor(n)
}

// Stroke space looks along the combat plane. The centre of a mark is always
// sampled from the actual animated bone. Moving it a few centimetres toward
// the lens also requires a tiny Y correction in the sloped orthographic view.
export function feedback(scene: Scene, r: Body, f: Fighter, duel: boolean, low: boolean) {
  const b = brush(low)
  const { root, limbs } = r
  const { mesh, band, pool, tip } = b
  scene.add(mesh)
  const tint = new Color(colour[f.id]),
    pale = tint.clone().lerp(ivory, 0.51),
    edge = tint.clone().multiplyScalar(0.23)
  const idle = tint.clone()
  const sin = duel ? 0.2 : 0.32,
    slope = sin / Math.sqrt(1 - sin * sin)
  const hand = new Vector3(),
    crest = new Vector3(),
    bonePoint = new Vector3(),
    contact = new Vector3(),
    flash = new Vector3()
  let stamp = -99,
    step = -99,
    hits = 0,
    stage = -1
  function locate(out: Vector3, joint: Bone, x = 0, y = 0, z = 0, depth = 0.46) {
    out.set(x, y, z).applyMatrix4(joint.matrixWorld).sub(root.position).divideScalar(root.scale.x)
    out.x *= f.dir
    out.y += (depth - out.z) * slope
    out.z = depth
    return out
  }
  function paint(path: Trace, w: number, a: number, start: number, end: number, count = 22) {
    if (a < 0.009) return
    const x = (t: number) => mix(start, end, t)
    band(path, edge, 0.57 * a, w * 1.14, -w * 0.22, start, x(0.96), count)
    band(path, tint, 0.37 * a, w, 0, x(0.017), end, count)
    band(path, tint, 0.84 * a, w * 0.45, w * 0.47, x(0.069), x(0.988), count)
    band(path, pale, 0.95 * a, w * 0.215, w * 0.64, x(0.18), end, count)
    band(path, ivory, 0.98 * a, w * 0.107, w * 0.72, x(0.356), end, count)
    band(path, pale, 0.69 * a, w * 0.063, -w * 0.62, x(0.28), x(0.87), count)
    band(path, tint, 0.86 * a, w * 0.043, -w * 1.51, x(0.05), x(0.58), count)
    if (!low) {
      band(path, ivory, 0.71 * a, w * 0.029, w * 1.29, x(0.44), x(0.82), count)
      band(path, tint, 0.74 * a, w * 0.061, w * 1.51, x(0.14), x(0.61), count)
    }
  }
  function star(p: Vector3, color: Color, intensity: number, rad: number, rotation: number, n: number) {
    if (intensity <= 0.01) return
    pool(p.x, p.y, p.z, rad * 1.23, rad * 1.12, color, 0.34 * intensity)
    for (let j = 0; j < n; j++) {
      const a = (tau * j) / n + rotation
      const l = rad * (j % 3 === 0 ? 1.27 : 0.67) * (0.74 + 0.39 * noise(j + 11))
      const x = Math.cos(a) * l,
        y = Math.sin(a) * l
      tip(p.x + x, p.y + y, p.z, -x, -y, rad * 0.093, color, 0.82 * intensity)
      tip(p.x + x * 0.81, p.y + y * 0.81, p.z, -x * 0.88, -y * 0.88, rad * 0.041, ivory, 0.96 * intensity, 0.86)
    }
    pool(p.x, p.y, p.z, 0.49 * rad, 0.46 * rad, ivory, 0.98 * intensity)
    tip(p.x - rad * 1.2, p.y, p.z, 2.4 * rad, 0, rad * 0.031, ivory, 0.87 * intensity, 0.5)
  }
  function coil(p: Vector3, color: Color, w: number, angle: number, a: number, side: number) {
    const spiral: Trace = (out, k, d) => {
      const q = angle + k * 4.29 * side
      const scale = w * (1 - 0.4 * k) + d
      out.set(p.x + Math.cos(q) * scale, p.y + Math.sin(q) * scale * 0.8, p.z - 0.15 + 0.16 * k)
    }
    band(spiral, color, a, 0.024, 0, 0, 1, 16)
    band(spiral, ivory, a, 0.008, 0.013, 0.24, 1, 12)
  }
  function charge(beat: Beat, t: number) {
    const { cue } = beat
    const superMove = f.skill === 'super'
    const draw = cue.pre
    const amount = ramp(0.09, 0.47, draw) * (1 - ramp(0.58, 0.93, draw))
    if (amount < 0.01) return
    const a = amount * (superMove ? 1 : cue.charge * (f.ai ? 1.07 : 0.75))
    if (f.ai && f.swing?.volley) {
      const n = f.swing.volley
      for (let j = 0; j < n; j++) {
        // Each ring winds closed on the Warden's wrist. On his second
        // run the outer arc goes the other way and traces a second path.
        const d = 0.32 + 0.138 * j + (1 - draw) * 0.126
        const part: Trace = (out, k, w) => {
          const q = k * mix(3.73, tau, draw) + (j ? 1 : -1) * t * 0.076
          out.set(hand.x + (d + w) * Math.cos(q), hand.y + (d + w) * Math.sin(q), hand.z + 0.01)
        }
        band(part, edge, a * 0.74, 0.065, 0, 0, 1)
        band(part, n === 1 ? gold : hot, a, 0.046, 0, 0, 1)
        band(part, ivory, a * 0.89, 0.012, 0.026, 0.11, 0.92)
      }
    }
    pool(hand.x, hand.y, hand.z, 0.33, 0.32, tint, 0.47 * a)
    star(hand, pale, 0.65 * a, 0.16 + Math.sin(t * 0.61) * 0.05, t * 0.061, 4)
    for (let j = 0; j < 2; j++) coil(hand, tint, 0.28 - 0.07 * j, t * 0.23 + j * Math.PI, a, 1)
    if (!superMove) return
    for (let i = 0; i < 16; i++) {
      const angle = (i * tau) / 16 + 0.061 * t
      const r = 0.15 + noise(i) * 0.45
      const x = r * Math.cos(angle),
        y = r * Math.sin(angle)
      tip(hand.x + x * 1.41, hand.y + y * 1.41, hand.z - 0.2, -x, -y, 0.018, i % 3 ? tint : ivory, 0.82 * a)
    }
  }
  function detonate(t: number, beat: Beat) {
    const age = t - stamp
    if (age > 10) return
    const counter = f.swing?.counter
    const col = counter ? gold : tint
    const k = ramp(0, 11, age)
    const size =
      (f.swing?.signature ? 0.44 : counter ? 0.39 : f.skill === 'super' && beat.cue.beat === 2 ? 0.41 : 0.28) *
      (0.78 + 0.42 * k)
    star(flash, col, 1 - ramp(0, 6, age), size, 0.17 + beat.cue.beat * 0.4, 9)
    const bloom: Trace = (p, u, w) => {
      const a = 0.27 + u * 5.79
      const d = (0.54 + 1.5 * k) * size + w
      p.set(flash.x + Math.cos(a) * d, flash.y + Math.sin(a) * d, flash.z - 0.04)
    }
    band(bloom, col, 0.71 * (1 - k), 0.03, 0, 0, 0.81, 26)
    band(bloom, ivory, 0.93 * (1 - k), 0.013, 0.018, 0.34, 1, 19)
  }
  // A segmented lilac shell identifies the exact protected frames. It
  // follows the chest on a lunge; the yellow timing cue stays independent.
  function armor(beat: Beat, t: number) {
    if (!armored(f)) return
    const light = beat.shield * beat.damage
    const p = locate(bonePoint, r.chest, 0, 20, 5, 0.31)
    const w = f.id === 4 ? 0.47 : 0.36
    const turn = Math.sin(t * 0.21) * 0.015
    for (let i = 0; i < 3; i++) {
      const trace: Trace = (q, u, d) => {
        const a = (i - 1) * 0.68 + (u - 0.5) * 0.57 + turn
        const reach = w + d
        q.set(p.x + reach * Math.cos(a), p.y + reach * 1.35 * Math.sin(a), p.z - 0.03)
      }
      band(trace, metal, 0.27 + light * 0.43, 0.077, 0, 0, 1, 7, 0.16)
      band(trace, metal, 0.92, 0.032, 0.011, 0, 1, 7, 0.16)
      band(trace, ivory, 0.93, 0.011, 0.036, 0.03, 0.91, 6, 0.12)
    }
    if (light) {
      p.x += w
      p.z = 0.49
      star(p, metal, light, 0.3, 0.38, 6)
    }
  }
  function pressure(beat: Beat, t: number) {
    const { cue, damage } = beat
    const brace = f.guard && f.hp > 0 && !f.stun && !f.touched
    const deflect = cue.arc === 'parry'
    if (!brace && !deflect) return
    const parry = f.parry > 0 || deflect
    const tone = parry ? gold : f.strain > 65 ? hot : azure
    const a = deflect ? cue.flare : parry ? 0.97 : 0.81
    const h = deflect ? 1.32 : 1.04
    const w = 0.41 + (f.id === 4 ? 0.136 : 0) + damage * 0.085 + Math.sin(t * 0.13) * 0.011
    const normal = (d: number, s: number) => w + 0.195 * (1 - d * d) + s + (deflect ? 0.28 * (1 - a) : 0)
    const barrier: Trace = (p, u, j) => {
      const v = u * 2 - 1
      p.set(normal(v, j), h + v * 0.54, 0.36 + 0.025 * Math.cos(u * 6))
    }
    band(barrier, tone, a * 0.11, 0.16, -0.107, 0, 1)
    band(barrier, tone, a * 0.62, 0.049, -0.019, 0, 1)
    band(barrier, ivory, a, 0.014, 0.013, 0.08, 0.91)
    band(barrier, tone, a * 0.85, 0.012, 0.084, 0.33, 1)
    if (!low) {
      for (let q = -3; q <= 3; q++) {
        const y = q * 0.101
        const x = normal(y / 0.54, -0.068)
        const wave = 0.5 + 0.4 * Math.cos(q * 1.22 + t * 0.23)
        for (let j = 0; j < 6; j++) {
          const v = ((j + 0.5) * tau) / 6
          const X = x + Math.sin(v) * 0.043,
            Y = h + y + Math.cos(v) * 0.052
          tip(
            X,
            Y,
            0.35,
            Math.sin(v + tau / 6) * 0.043 + x - X,
            Math.cos(v + tau / 6) * 0.052 + h + y - Y,
            0.009,
            tone,
            0.74 * a * wave,
            0.56
          )
        }
      }
    }
    if (deflect || damage > 0.01) {
      bonePoint.set(w + 0.23, h + 0.09, 0.48)
      star(bonePoint, tone, deflect ? a : damage, 0.32, 0.54 + t * 0.039, 7)
    }
  }
  function stream(beat: Beat, t: number) {
    const { cue } = beat
    const roll = cue.arc === 'roll'
    const dash = cue.arc === 'dash' || (f.swing?.signature && f.skill === 'elbow')
    const s = f.swing
    if (!s || (!roll && !dash && f.skill !== 'super')) return
    const at = s.tick - s.wind
    const amount = roll ? bell(-1, 5, 16, at) : dash ? ramp(-3, 0, at) * (1 - ramp(8, 17, at)) : cue.flare * 0.68
    if (amount <= 0.01) return
    const dir = roll ? -1 : 1
    const high = roll ? 0.44 : dash ? 0.83 : 1.04
    for (let j = 0; j < (low ? 7 : 13); j++) {
      const k = noise(j + 41)
      const end = dir * (noise(j + 53) * 0.92 - 0.66)
      const length = (0.41 + 1.16 * k) * (0.49 + 0.51 * amount)
      const y = high * (0.21 + 1.29 * noise(j + 22)) + 0.06 * Math.sin(j + t * 0.34)
      const z = 0.39 - 1.11 * noise(j + 6)
      tip(
        end - dir * length,
        y - 0.06,
        z,
        dir * length,
        0.06,
        noise(j + 12) * 0.043 + 0.011,
        j % 4 ? tint : pale,
        (0.43 + 0.32 * k) * amount
      )
    }
    const path: Trace = (p, u, w) => {
      const q = u * 4.96 + 0.53
      p.set(dir * (-1.61 + u * 2.15), high + 0.18 * Math.sin(q) + w, Math.cos(q) * 0.55)
    }
    paint(path, 0.108, amount * 0.68, 0, 1)
  }
  function slash(beat: Beat) {
    const { cue } = beat
    const { arc, post, pre } = cue
    if (arc === 'grip' || arc === 'roll' || arc === 'parry' || arc === 'none') return
    const kick = arc === 'roundhouse',
      sweep = arc === 'sweep'
    const wide = kick || sweep || arc === 'uppercut'
    const pulse =
      arc === 'dash' ? cue.flare : ramp(wide ? 0.52 : 0.64, 0.99, pre) * (1 - ramp(0.064, sweep ? 0.63 : 0.53, post))
    if (pulse < 0.01) return
    const k = clamp(post * (sweep ? 1.6 : 2.33))
    const amount = Math.max(0.22, ramp(0.46, 1, pre))
    const ex = mix(hand.x, crest.x, ramp(0, 0.15, post))
    const ey = mix(hand.y, crest.y, ramp(0, 0.15, post))
    const width = (wide ? 0.104 : arc === 'smash' ? 0.125 : 0.083) * Math.sqrt(cue.strength) * (0.74 + 0.26 * amount)
    const path: Trace = (out, u, w) => {
      const q = (u - 0.83) * (0.52 + 0.48 * amount) + k * 0.24
      let x = 0,
        y = 0,
        z = 0.37
      if (kick || arc === 'uppercut' || arc === 'smash' || arc === 'dive') {
        const down = arc === 'dive' || arc === 'smash'
        const a = q * (kick ? 1.93 : 1.61)
        const radius = kick ? 0.94 : arc === 'uppercut' ? 0.71 : 0.75
        x = ex + (Math.cos(a) - 1) * radius + w * Math.cos(a) + a * 0.19
        y = ey + (radius + w) * Math.sin(a) * (down ? -1 : 1)
        z = 0.42 + q * 0.17
      } else if (sweep) {
        const a = q * 3.09
        x = ex + 0.99 * (Math.cos(a) - 1) + w * Math.cos(a)
        y = ey + 0.26 * w + 0.072 * Math.sin(2.16 * a)
        z = 0.18 - (1 + w) * Math.sin(a)
      } else {
        const h = arc === 'elbow' ? 0.44 : arc === 'cross' ? -0.27 : 0.16
        x = ex + q * (arc === 'dash' ? 1.5 : 0.92)
        y = ey + (q * q - 0.27 * q) * h + w
        z = 0.43 - 0.94 * q * q + 0.33 * q
      }
      out.set(x, Math.max(0.038, y + (z - 0.45) * slope), z)
    }
    if (f.swing?.signature) {
      band(path, pale, pulse * 0.8, 0.014, -width * 1.78, k * 0.68, 0.95)
      band(path, tint, pulse * 0.74, 0.027, width * 1.4, k * 0.54, 0.89)
    }
    paint(path, width, pulse * (wide ? 0.91 : 0.86), k * 0.58, 1, wide ? 28 : 17)
  }
  function eclipse(t: number, amount: number, boss: boolean) {
    const radius = boss ? 0.57 : 0.68
    const y = boss ? 1.26 : 1.01
    for (let j = 0; j < 3; j++) {
      const path: Trace = (v, u, w) => {
        const q = t * 0.111 + (j * tau) / 3 + u * 1.77
        const r = radius * (0.89 + 0.15 * amount) + w + 0.027 * Math.sin(t * 0.47 + 19 * u)
        v.set(r * Math.cos(q), y + r * Math.sin(q), -0.45)
      }
      band(path, tint, 0.78 * amount, 0.036, 0, 0, 1, 24)
      band(path, ivory, 0.87 * amount, 0.014, 0.026, 0.13, 0.96, 22)
      band(path, pale, 0.67 * amount, 0.012, 0.087, 0.07, 0.63, 18)
    }
    for (let j = 0; j < 16; j++) {
      const k = (noise(j + 19) + t * 0.022) % 1
      const dir = 1 - 2 * (j % 2)
      const x = dir * (0.21 + 0.53 * noise(j)) + Math.cos(t * 0.11 + j) * 0.11
      const h = 0.14 + 0.25 * noise(j + 7)
      tip(
        x,
        k * 1.74,
        -0.32 + noise(j + 44) * 0.73,
        -0.081 * dir,
        h,
        0.027,
        j % 3 ? tint : ivory,
        amount * Math.sin(k * Math.PI) * 0.82,
        0.33
      )
    }
  }
  function ground(beat: Beat, t: number) {
    if (beat.reset) step = -99
    if (t - step > 18 && f.run && !f.z && f.hp && !f.stun) step = t
    const flight = ramp(0, 15, t - step)
    if (flight === 1) return
    for (let j = 0; j < (low ? 4 : 8); j++) {
      const k = noise(j + 17)
      const d = flight * (0.14 + 0.26 * k)
      const h = Math.sin(flight * Math.PI) * (0.04 + 0.124 * k)
      const length = 0.11 + 0.14 * noise(j)
      const depth = 0.07 * noise(j + 18)
      tip(-0.29 - d - k * 0.27, h, depth, -length, 0.039 * k, 0.011 + j * 0.0006, pale, (1 - flight) * 0.66, 0.47)
    }
  }
  return {
    draw(t: number, beat: Beat, offset: number) {
      const { cue, change, mirror } = beat
      mesh.position.copy(root.position)
      mesh.scale.set(root.scale.x * f.dir, root.scale.y, root.scale.z)
      if (!root.visible) {
        b.finish()
        return
      }
      if (change || cue.beat !== stage) {
        crest.set(0, 0, 0)
        hits = 0
        stage = cue.beat
        if (beat.reset) stamp = -99
      }
      const lead = limbs[mirror > 0 ? 0 : 1],
        rear = limbs[mirror > 0 ? 1 : 0]
      const s = f.swing
      if (f.id === 5) {
        tint.copy(s?.volley === 2 ? hot : idle)
        pale.copy(tint).lerp(ivory, 0.51)
        edge.copy(tint).multiplyScalar(0.23)
      }
      if (cue.point === 'boot') locate(hand, rear.ankle, 0, -6, 16)
      else if (cue.point === 'elbow') locate(hand, rear.elbow)
      else if (cue.point === 'shoulder') locate(hand, lead.shoulder, 0, 1, 7)
      else locate(hand, (cue.point === 'lead' ? lead : rear).wrist, 0, -8)
      if (cue.post <= 0 || !crest.lengthSq()) crest.copy(hand)
      if (s && s.hit.size > hits && cue.arc !== 'grip' && cue.arc !== 'none' && cue.pre > 0.93) {
        flash.copy(hand)
        contact.x = root.position.x + offset / (duel ? 90 : 54) + (hand.x + 0.029) * f.dir * root.scale.x
        contact.y = root.position.y + hand.y * root.scale.y
        contact.z = root.position.z + 0.61 * root.scale.z
        stamp = t
        hits = s.hit.size
      }
      if (f.hp > 0) {
        if (f.fury) eclipse(t, 0.74 + 0.21 * Math.sin(t * 0.16), true)
        else if (f.skill === 'super' && s) eclipse(t, cue.charge, false)
        if (cue.arc !== 'none' && cue.arc !== 'parry') charge(beat, t)
        armor(beat, t)
        pressure(beat, t)
        stream(beat, t)
        slash(beat)
        const grip = f.skill === 'throw' && s?.landed
        if (grip) {
          const age = s.tick - s.wind
          const amount = bell(0, 8, 17, age)
          const shape: Trace = (v, u, w) => {
            const a = (0.035 + 0.93 * u) * Math.PI
            v.set((0.85 + w) * Math.cos(a), 0.8 + (1.15 + w) * Math.sin(a), -0.46 + 0.22 * u)
          }
          paint(shape, s.signature ? 0.103 : 0.062, amount * 0.79, clamp((age - 9) / 15), clamp((age + 1) / 14))
          if (age < 7) star(hand, pale, 1 - ramp(1, 7, age), 0.17, 0.77, 5)
        }
        ground(beat, t)
        if (f.touched || (f.call?.kind === 'save' && f.call.life > 18)) {
          for (let j = 0; j < 7; j++) {
            const age = (t * 0.031 + j / 7) % 1
            const x = noise(j) - 0.51
            tip(x, age * 0.99, 0.28, 0.02, 0.23, 0.015, azure, Math.sin(age * Math.PI) * 0.87)
          }
        }
      }
      if (t - stamp <= 10) {
        flash.copy(contact).sub(root.position)
        flash.x -= offset / (duel ? 90 : 54)
        flash.divide(mesh.scale)
        flash.y += (0.61 - flash.z) * slope
        flash.z = 0.61
        detonate(t, beat)
      }
      b.finish()
    },
    dispose: b.dispose,
  }
}
