import { goldStart, goldEnd } from './relay-race-pulse'
import * as T from 'three'
import { Panels, type V } from './interceptor-mesh'
import { roadFrame } from './viaduct-course'
import type { Driver, Race } from './races'

const shade = 0x130f28,
  night = 0x23152f,
  red = 0xff2e62,
  hot = 0xff817a,
  glass = 0x130e24,
  steel = 0x54365f,
  pewter = 0x827094,
  gold = 0xffc15d,
  white = 0xfff0ce,
  ice = 0x56ffe4
const elevation = 13.52,
  offset = 5.32,
  length = 13.8
const range = [-1, 1]
function finish(g: Panels) {
  const geo = g.finish()
  const pigment = geo.getAttribute('enamel')
  const rgb = new Float32Array(pigment.count * 3)
  for (let i = 0; i < pigment.count; i++) {
    rgb[3 * i] = pigment.getX(i)
    rgb[3 * i + 1] = pigment.getY(i)
    rgb[3 * i + 2] = pigment.getZ(i)
  }
  geo.setAttribute('color', new T.BufferAttribute(rgb, 3))
  geo.deleteAttribute('enamel')
  geo.deleteAttribute('normal')
  return geo
}
// One narrow overhead guideway along the actual bank and grade. The cars
// use the chords between wheelsets, avoiding abrupt yaw on S-bends.
function track(r: Race) {
  const g = new Panels()
  const at = (s: number) => {
    const base = roadFrame(r, s)
    return (x: number, y: number): V => new T.Vector3(x + offset, elevation + y, 0).applyMatrix4(base).toArray()
  }
  let prev = at(-150)
  for (let s = -144; s < r.finish + 190; s += 6) {
    const next = at(s)
    const span = (x: number, y: number, a: number, b: number, col: number) =>
      g.face(col, prev(x, y), prev(a, b), next(a, b), next(x, y))
    span(-0.62, -0.52, 0.62, -0.52, shade)
    span(-0.62, 0, 0.62, 0, steel)
    span(-0.075, -0.526, 0.075, -0.526, s % 90 === 0 ? red : 0x75334f)
    for (const d of range) {
      span(0.62 * d, -0.52, 0.62 * d, -0.21, steel)
      span(0.62 * d, -0.21, 0.62 * d, -0.1, red)
      span(0.62 * d, -0.1, 0.62 * d, 0, night)
    }
    if (s % 72 === 0 && !(s > 846 && s < 1235) && !(s > 2384 && s < 2695)) {
      g.rod(steel, next(2.97, -13.68), next(2.97, 0.34), 0.14, 5)
      g.rod(night, next(2.97, 0.23), next(0, 0.23), 0.135, 5)
      g.rod(steel, next(2.97, -1.36), next(1.82, 0.23), 0.116, 5)
      g.rod(red, next(2.81, -5.75), next(2.81, -4.83), 0.06, 5)
    }
    prev = next
  }
  return finish(g)
}
function wagon() {
  const g = new Panels()
  g.box(night, 0, 1.42, 0, 3.15, 2.38, 13.3)
  for (const d of range) g.box(red, d * 1.27, -0.015, 0, 0.088, 0.1, 13.05)
  g.box(shade, 0, 0.22, 0, 2.63, 0.32, 13.1)
  g.box(steel, 0, 2.72, 0, 2.61, 0.3, 12.88)
  g.box(steel, 0, 1.4, 0, 1.97, 1.96, 13.93)
  for (let j = 0; j < 20; j++) {
    g.box(j % 3 ? steel : pewter, 0, 2.91, j * 0.59 - 5.75, 2, 0.08, 0.28)
    g.box(j % 2 ? 0x4b294f : night, 0, 0.04, j * 0.61 - 5.74, 2.51, 0.19, 0.33)
  }
  for (const d of range) {
    const x = d * 1.584
    g.box(0x9b254f, x, 0.72, 0, 0.045, 0.58, 13.19)
    g.box(red, x, 0.48, 0, 0.048, 0.12, 13.24)
    g.box(hot, x, 2.53, 0, 0.064, 0.08, 13.25)
    g.box(0x96445a, x, 0.94, 0, 0.052, 0.13, 13.24)
    g.box(steel, x, 1.77, 0, 0.026, 1.32, 13.16)
    for (let i = 0; i < 11; i++) {
      const z = 1.145 * (i - 5)
      const door = i === 2 || i === 8
      if (door) {
        g.box(shade, x + d * 0.038, 1.42, z, 0.058, 2.1, 1.15)
        g.box(0x87243e, x + d * 0.067, 1.39, z, 0.026, 1.98, 0.96)
      }
      g.box(glass, x + d * 0.073, 1.89, z, 0.074, 0.93, 1.035)
      g.box(i % 4 === 0 ? 0xff8a66 : i % 4 === 1 ? 0x7f4e74 : 0xffdd9b, x + d * 0.12, 1.95, z, 0.04, 0.7, 0.86)
      if (i % 4 !== 1) {
        g.box(0x5f314c, x + d * 0.146, 1.72, z, 0.047, 0.31, 0.8)
        g.box(night, x + d * 0.15, 1.9, z + 0.11, 0.052, 0.42, 0.25)
      }
      if (door) g.box(shade, x + d * 0.166, 1.54, z, 0.028, 1.93, 0.041)
    }
    // Rear windows, signal bars and the route number on both ends.
    const z = 6.67 * d
    g.box(0x96213e, 0, 1.39, z, 3.18, 2.2, 0.078)
    g.box(glass, 0, 1.65, z + 0.06 * d, 2.88, 1.43, 0.078)
    g.box(shade, 0, 1.61, z + 0.3 * d, 1.6, 1.38, 0.13)
    for (const e of range) {
      g.box(red, e * 1.17, 0.65, z + d * 0.08, 0.69, 0.22, 0.11)
      g.box(white, e * 1.17, 0.66, z + d * 0.14, 0.38, 0.068, 0.018)
      g.box(0xb75661, e * 1.13, 1.91, z + d * 0.102, 0.48, 0.51, 0.034)
    }
    for (const [x, y, w, h] of [
      [-0.35, 2.02, 0.52, 0.11],
      [-0.35, 1.27, 0.52, 0.11],
      [-0.56, 1.64, 0.1, 0.76],
      [-0.14, 1.64, 0.1, 0.76],
      [0.36, 2.02, 0.56, 0.11],
      [0.58, 1.64, 0.11, 0.76],
    ]) {
      g.box(white, x * d, y, z + d * 0.384, w, h, 0.03)
    }
  }
  return finish(g)
}
function cassette() {
  const g = new Panels()
  g.box(shade, 0, 0, 0, 1.21, 0.79, 0.174)
  for (const d of range) {
    const z = d * 0.09
    g.box(gold, 0, 0, z, 1.147, 0.715, 0.026)
    g.box(0x301937, 0, 0.046, z * 1.18, 1.04, 0.51, 0.028)
    g.box(white, 0, 0.046, z * 1.34, 0.62, 0.086, 0.011)
    g.box(steel, 0, -0.28, z * 1.18, 0.79, 0.092, 0.032)
    for (const a of range) {
      const x = a * 0.277
      g.rod(white, [x, 0.04, z * 1.1], [x, 0.04, z * 1.49], 0.184, 14, true)
      g.rod(shade, [x, 0.04, z * 1.51], [x, 0.04, z * 1.57], 0.116, 11, true)
      g.box(gold, x, 0.04, z * 1.65, 0.084, 0.093, 0.014)
      g.box(gold, x, 0.29, z * 1.48, 0.28, 0.036, 0.012)
    }
  }
  return finish(g)
}
function rescue() {
  const g = new Panels()
  for (const d of range) {
    g.rod(shade, [d * 0.51, 0, 0], [d * 0.98, 0.54, 0], 0.065)
    g.box(steel, d * 0.95, 0.54, 0, 0.63, 0.123, 0.36)
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4,
        b = a + Math.PI / 4
      g.rod(
        ice,
        [d * 0.96 + Math.cos(a) * 0.432, 0.61, Math.sin(a) * 0.38],
        [d * 0.96 + Math.cos(b) * 0.432, 0.61, Math.sin(b) * 0.38],
        0.034,
        5
      )
    }
    g.box(hot, d * 0.95, 0.54, 0.19, 0.29, 0.05, 0.077)
  }
  return finish(g)
}
function field() {
  const g = new Panels()
  for (const d of range) {
    g.box(white, d * 0.75, 0, 0, 0.052, 0.79, 0.08)
    for (const e of range) g.rod(white, [d * 0.75, 0.39 * e, 0], [d * 0.48, 0.6 * e, 0], 0.034, 5)
  }
  return finish(g)
}
export function relayModels(scene: T.Scene, race: Race) {
  const q = race.relay!
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const managed = new Set<T.BufferGeometry>()
  const surface = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
  const accent = surface.clone()
  const mesh = (geo: T.BufferGeometry, material = surface) => {
    managed.add(geo)
    const m = new T.Mesh(geo, material)
    scene.add(m)
    return m
  }
  const car = wagon()
  const train = Array.from({ length: 6 }, () => mesh(car))
  const rail = mesh(track(race)),
    reel = mesh(cassette()),
    drone = mesh(rescue()),
    brackets = mesh(field(), accent)
  const beamColor = new T.MeshBasicMaterial({
    color: gold,
    transparent: true,
    opacity: 0.22,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const emitter = mesh(new T.CylinderGeometry(0.32, 0.08, 0.54, 6, 1, true), beamColor)
  const shine = new T.MeshBasicMaterial({ color: gold })
  const trail = new T.InstancedMesh(new T.IcosahedronGeometry(0.076, 0), shine, 18)
  trail.frustumCulled = false
  // Three induction coils and the pulse share one instanced pass, even
  // when the same race is drawn for three seats and the rear mirrors.
  const metal = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const corona = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), metal, 128)
  corona.frustumCulled = false
  corona.instanceMatrix.setUsage(T.DynamicDrawUsage)
  trail.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(corona, trail)
  const pos = (p: Driver) => new T.Vector3(p.x * 6.3, 1.94 + p.flight, 0.63).applyMatrix4(roadFrame(race, p.s))
  const temp = new T.Vector3(),
    matrix = new T.Matrix4(),
    up = new T.Vector3(),
    next = new T.Vector3(),
    back = new T.Vector3()
  const part = new T.Matrix4(),
    tint = new T.Color()
  function coils() {
    const flash = q.flash
    const wave = q.wave
    const age = wave ? race.t - wave.at : 0
    const hot = wave ? age >= goldStart : flash && (flash.mode === 'boost' || flash.mode === 'triple')
    const ending = q.end?.closing && q.outcome === 'won'
    const phase = reduced ? 0 : race.t * 0.16
    let at = 0
    for (let i = 0; i < q.crew.length; i++) {
      const p = race.cars[i]
      const pull = q.crew[i].pull
      const receiving = wave && (wave.to === i || wave.from === i || (wave.fed && wave.helper === i))
      const release = flash && !!(flash.team & (1 << i))
      if (!receiving && !release && !pull && !(ending && p.arrived !== undefined)) continue
      const pose = roadFrame(race, p.s)
      const f = flash ? (race.t - flash.at) / 52 : 0
      const power = release ? Math.max(0.15, 1 - f) : 0.9
      const col = hot ? gold : ice
      for (const d of [-1, 1]) {
        // Sparks originate at the rear wheel wells and then stretch in
        // the slipstream. The clear middle preserves the next gate.
        const n = hot && !reduced ? 10 : 4
        for (let j = 0; j < n; j++) {
          const u = (j / n + (reduced ? 0 : (phase * 0.13) % 1)) % 1
          const z = hot && release ? 1.12 + u * 5.2 : 0.26 + u * 1.52
          part.makeScale(0.042 + power * 0.047, 0.03 + power * 0.028, hot && release ? 0.17 + u * 0.36 : 0.22)
          part.setPosition(6.3 * p.x + d * (1.32 + u * 0.18), 0.17 + p.flight + (j % 3) * 0.035, z)
          part.premultiply(pose)
          corona.setMatrixAt(at, part)
          corona.setColorAt(at++, tint.setHex(j % 3 ? col : white).multiplyScalar(power))
        }
      }
      if (wave?.to === i || ending) {
        const n = ending ? 16 : Math.ceil((18 * age) / goldEnd)
        for (let j = 0; j < n; j++) {
          const a = (j * Math.PI) / 9
          const radius = ending ? 1.3 : 0.7
          part.makeRotationZ(-a)
          part.scale(temp.set(0.165, 0.049, 0.048))
          part.setPosition(6.3 * p.x + Math.sin(a) * radius, p.flight + 1.93 + Math.cos(a) * radius, 0.62)
          part.premultiply(pose)
          corona.setMatrixAt(at, part)
          corona.setColorAt(at++, tint.setHex(wave?.fed && j % 3 === 0 ? white : col))
        }
      }
    }
    corona.visible = at > 0
    if (!at) return
    corona.count = at
    corona.instanceMatrix.needsUpdate = true
    corona.instanceColor!.needsUpdate = true
  }
  function update() {
    coils()
    for (let i = 0; i < train.length; i++) {
      const s = q.express - i * length - length * 0.5
      const m = train[i]
      const a = roadFrame(race, s - 4.9),
        b = roadFrame(race, s + 4.9)
      back.set(offset, 0, 0).applyMatrix4(a)
      next.set(offset, 0, 0).applyMatrix4(b)
      up.setFromMatrixColumn(a, 1)
      m.position
        .copy(back)
        .lerp(next, 0.5)
        .addScaledVector(up, elevation - 3.49)
      matrix.lookAt(m.position, temp.copy(m.position).add(back).sub(next), up)
      m.quaternion.setFromRotationMatrix(matrix)
    }
    const owner = pos(race.cars[q.owner]),
      shot = q.shot
    reel.position.copy(owner)
    const spin = reduced ? 0 : race.t * 0.09
    const here = q.free?.s ?? race.cars[q.owner].s
    reel.quaternion.setFromRotationMatrix(roadFrame(race, here))
    if (q.free) reel.position.set(q.free.x * 6.3, 2.86, 0).applyMatrix4(roadFrame(race, q.free.s))
    const w = q.wave
    const age = race.t - (w?.at ?? 0)
    const receiver = race.cars[q.link >= 0 ? q.link : w?.from ?? q.owner]
    // Never draw a taut chord through several turns during a distant tow.
    trail.visible = !!shot || ((q.link >= 0 || !!w) && Math.abs(receiver.s - here) < 92)
    if (trail.visible) {
      const from = shot?.origin
        ? new T.Vector3(shot.origin.x * 6.3, 2.86, 0).applyMatrix4(roadFrame(race, shot.origin.s))
        : shot
        ? pos(race.cars[shot.from])
        : owner
      const to = shot ? owner : pos(receiver)
      const at = (u: number) => {
        temp.copy(from).lerp(to, u)
        temp.y += Math.sin(Math.PI * u) * (shot ? 1.87 : 0.56)
        return temp
      }
      const progress = shot ? Math.min(1, (race.t - shot.at) / 25) : 1
      if (shot) reel.position.copy(at(progress))
      for (let j = 0; j < 18; j++) {
        const t = shot ? Math.max(0, progress - j * 0.031) : (j + (reduced ? 0 : (race.t % 12) / 12)) / 18
        const a = at(t)
        const s = shot ? 1.47 - j * 0.069 : w && Math.abs(t - age / goldEnd) < 0.142 ? 1.41 : 0.76
        matrix.makeScale(s, s, s).setPosition(a)
        trail.setMatrixAt(j, matrix)
      }
      shine.color.setHex(shot || (w && age >= goldStart) ? gold : ice)
      trail.instanceMatrix.needsUpdate = true
    }
    reel.position.y += Math.sin(spin) * 0.062
    reel.rotateY(Math.sin(spin * 0.42) * 0.24)
    reel.rotateX(-0.087)
    const size = q.free ? 1.06 : 0.68
    reel.scale.setScalar(size)
    emitter.visible = !q.free && !shot
    if (emitter.visible) {
      beamColor.color.setHex(q.guard >= 0 ? ice : q.crack || q.jam ? red : gold)
      emitter.position.copy(reel.position)
      emitter.position.y -= 0.53
    }
    drone.visible = !!q.free
    brackets.visible = !!(q.guard >= 0 || q.jam || q.crack)
    if (drone.visible) {
      drone.position.copy(reel.position)
      drone.quaternion.copy(reel.quaternion)
    }
    if (brackets.visible) {
      accent.color.setHex(q.guard >= 0 ? ice : red)
      brackets.position.copy(reel.position)
      brackets.quaternion.copy(reel.quaternion)
      brackets.scale.setScalar(size * (1 + Math.sin(spin * 1.5) * 0.064))
    }
  }
  return {
    update,
    dispose() {
      scene.remove(corona)
      corona.geometry.dispose()
      corona.dispose()
      metal.dispose()
      scene.remove(rail, reel, drone, brackets, trail, emitter, ...train)
      for (const g of managed) g.dispose()
      trail.dispose()
      trail.geometry.dispose()
      beamColor.dispose()
      shine.dispose()
      accent.dispose()
      surface.dispose()
    },
  }
}
