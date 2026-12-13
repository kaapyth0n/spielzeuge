import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { dist } from './port'
import { listens } from './sleeve-locations'
import type { Tide } from './tide'
import { tape } from './profile'

function baked(chassis: boolean) {
  const pieces: T.BufferGeometry[] = []
  const paint = (g: T.BufferGeometry, col: number, x: number, y: number, z: number, rz = 0, rx = 0) => {
    g.rotateX(rx)
    g.rotateZ(rz)
    g.translate(x, y, z)
    const rgb = new T.Color(col)
    const count = g.attributes.position.count
    const a = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) rgb.toArray(a, i * 3)
    g.setAttribute('color', new T.BufferAttribute(a, 3))
    pieces.push(g)
  }
  const b = (x: number, y: number, z: number, w: number, h: number, d: number, col: number, a = 0) =>
    paint(new T.BoxGeometry(w, h, d), col, x, y, z, a)
  const dark = 0x100e25,
    teal = 0x28ffeb,
    ivory = 0xffecd4,
    red = 0xff2249
  if (chassis) {
    // A mechanical courier carries one weatherproof compact cassette
    // directly below the drive. The strap lets the housing swing.
    b(0, 0, 0, 0.62, 0.18, 0.29, dark)
    b(0, 0.086, 0, 0.44, 0.06, 0.24, ivory)
    b(0, 0.14, 0, 0.27, 0.055, 0.18, red)
    b(0, 0.19, 0, 0.15, 0.058, 0.13, teal)
    b(-0.098, 0.23, 0, 0.016, 0.23, 0.016, ivory)
    b(-0.098, 0.366, 0, 0.029, 0.035, 0.029, red)
    b(0, -0.078, 0, 0.38, 0.034, 0.31, teal)
    b(0.013, 0.01, 0.139, 0.28, 0.063, 0.029, 0x35345a)
    for (let j = 0; j < 4; j++) b(-0.071 + j * 0.055, 0.014, 0.155, 0.029, 0.025, 0.013, j < 3 ? teal : red)
    for (const d of [-1, 1]) {
      b(d * 0.345, 0.03, 0, 0.21, 0.062, 0.1, red, d * 0.28)
      paint(new T.CylinderGeometry(0.137, 0.099, 0.156, 9), dark, d * 0.458, 0.049, 0)
      paint(new T.CylinderGeometry(0.139, 0.134, 0.024, 9), ivory, d * 0.458, 0.079, 0)
      paint(new T.CylinderGeometry(0.097, 0.066, 0.042, 9), teal, d * 0.458, -0.053, 0)
      b(d * 0.136, -0.169, 0, 0.017, 0.24, 0.017, ivory, d * 0.36)
    }
  } else {
    b(0, 0, 0, 0.51, 0.334, 0.073, 0x11112a)
    b(0, 0, 0, 0.483, 0.292, 0.077, 0xe7643a)
    b(0, 0.044, 0, 0.44, 0.164, 0.088, ivory)
    b(0, 0.018, 0, 0.364, 0.099, 0.097, dark)
    b(0, 0.019, 0, 0.11, 0.056, 0.104, 0x693451)
    b(0.009, 0.089, 0, 0.325, 0.026, 0.097, red)
    b(0, -0.104, 0, 0.332, 0.062, 0.119, dark)
    b(0, -0.105, 0, 0.139, 0.023, 0.122, teal)
    for (const d of [-1, 1]) {
      paint(new T.CylinderGeometry(0.042, 0.042, 0.118, 12), ivory, d * 0.127, 0.019, 0, 0, Math.PI * 0.5)
      paint(new T.CylinderGeometry(0.02, 0.02, 0.127, 8), dark, d * 0.127, 0.019, 0, 0, Math.PI * 0.5)
      for (const up of [-1, 1]) b(d * 0.224, up * 0.131, 0, 0.017, 0.017, 0.103, dark)
    }
  }
  const mesh = mergeGeometries(pieces)
  for (const g of pieces) g.dispose()
  return mesh
}
export function flyingRecords(scene: T.Scene) {
  const n = listens.length
  const body = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.26, roughness: 0.43 })
  const lit = new T.MeshBasicMaterial({ vertexColors: true })
  const halos = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0.81,
    side: T.DoubleSide,
    depthWrite: false,
    color: 0xffba57,
  })
  const jets = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    color: 0x33fff4,
    blending: T.AdditiveBlending,
  })
  const build = (g: T.BufferGeometry, m: T.Material, count = n) => {
    const inst = new T.InstancedMesh(g, m, count)
    inst.frustumCulled = false
    inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
    scene.add(inst)
    return inst
  }
  const casework = build(baked(true), body),
    record = build(baked(false), lit)
  const jet = build(new T.ConeGeometry(0.074, 0.21, 9).rotateZ(Math.PI), jets, n * 2)
  const glow = build(new T.RingGeometry(0.485, 0.521, 52).rotateX(-Math.PI * 0.5), halos)
  const all = [casework, record, jet, glow]
  const obj = new T.Object3D()
  const a = new T.Matrix4(),
    v = new T.Matrix4()
  function update(g: Tide) {
    const p = g.p,
      t = p.clock
    let j = 0
    for (const [i, s] of listens.entries()) {
      if (tape.sleeve.found & (1 << i) || dist(s, p) > 39) continue
      const d = dist(s, p),
        lit = p.course === 10 + i
      const y = 1.86 + Math.sin(t * 2.7 + i) * 0.079 + 0.047 * Math.sin(t * 5.2 + i)
      obj.position.set(s.x, y, s.z)
      const yaw = Math.atan2(p.x - s.x, p.z - s.z)
      obj.rotation.set(-0.04, yaw, 0.044 * Math.cos(t * 2.6 + i), 'YXZ')
      obj.updateMatrix()
      casework.setMatrixAt(j, obj.matrix)
      const hinge = 0.172 * Math.sin(t * 1.72 + i)
      v.makeRotationZ(hinge).setPosition(0, -0.402, 0)
      record.setMatrixAt(j, a.multiplyMatrices(obj.matrix, v))
      for (const q of [-1, 1]) {
        v.makeScale(1, 0.75 + Math.sin(t * 19 + i) * 0.25, 1).setPosition(q * 0.458, -0.167, 0)
        jet.setMatrixAt(2 * j + (q === 1 ? 1 : 0), a.multiplyMatrices(obj.matrix, v))
      }
      const r = 1 + (d < 2.8 || lit ? 0.4 : 0.114) * Math.sin(t * 3 + i)
      glow.setMatrixAt(j, a.makeScale(r, 1, r).setPosition(s.x, 0.035, s.z))
      j++
    }
    for (const item of all) {
      item.count = item === jet ? j * 2 : j
      item.visible = j !== 0
      item.instanceMatrix.needsUpdate = true
    }
  }
  function dispose() {
    for (const item of all) {
      scene.remove(item)
      item.geometry.dispose()
      item.dispose()
    }
    for (const mat of [body, lit, halos, jets]) mat.dispose()
  }
  return { update, dispose }
}
