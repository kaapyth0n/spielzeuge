import * as T from 'three'
import { gingerRig } from './ginger-rig'
import { den, scents } from './ginger-trail'
import { tape } from './profile'
import { isCat, catClose, catWon } from './ginger-link'
import { dist, open } from './port'
import type { Tide } from './tide'

// The camera reuses the actual district. Props, street lights, the skyline
// and weather use the same camera transforms as the rest of the port.
export function gingerStage(scene: T.Scene, reduced: boolean) {
  const rig = gingerRig(scene)
  const group = new T.Group()
  scene.add(group)
  const parts: T.Mesh[] = []
  function mesh(parent: T.Group, geom: T.BufferGeometry, col: string, x: number, y: number, z: number) {
    const m = new T.Mesh(geom, new T.MeshBasicMaterial({ color: col }))
    m.position.set(x, y, z)
    parent.add(m)
    parts.push(m)
    return m
  }
  const shadow = mesh(group, new T.CircleGeometry(0.39, 24), '#170a26', 0, 0.047, 0)
  shadow.material.transparent = true
  shadow.material.opacity = 0.61
  shadow.material.depthWrite = false
  shadow.rotation.x = -Math.PI * 0.5
  const marks = scents.map((color) => {
    const node = new T.Group()
    group.add(node)
    const ball = (x: number, y: number, z: number, a: number, b: number, c: number, col: string) => {
      const m = mesh(node, new T.SphereGeometry(1, 12, 8), col, x, y, z)
      m.scale.set(a, b, c)
    }
    ball(0, 0.153, 0, 0.148, 0.144, 0.222, '#352f56')
    ball(0, 0.185, 0.03, 0.13, 0.115, 0.21, color)
    ball(0, 0.149, 0.185, 0.11, 0.11, 0.133, '#ffb762')
    for (const s of [-1, 1]) {
      ball(s * 0.096, 0.136, 0.207, 0.029, 0.035, 0.038, '#231636')
      ball(s * 0.105, 0.256, 0.108, 0.073, 0.085, 0.03, '#ff889a')
      ball(s * 0.137, 0.07, -0.04, 0.031, 0.067, 0.068, '#21152f')
    }
    ball(0, 0.15, 0.317, 0.033, 0.03, 0.022, '#f96d70')
    const key = mesh(node, new T.TorusGeometry(0.062, 0.014, 5, 14), color, 0, 0.357, -0.09)
    const flex = new T.CatmullRomCurve3([
      new T.Vector3(0, 0.089, -0.151),
      new T.Vector3(0.08, 0.064, -0.292),
      new T.Vector3(-0.082, 0.04, -0.41),
      new T.Vector3(0.075, 0.067, -0.57),
    ])
    mesh(node, new T.TubeGeometry(flex, 16, 0.014, 5, false), '#f08595', 0, 0, 0)
    const ring = mesh(node, new T.RingGeometry(0.39, 0.428, 36), color, 0, 0.054, 0)
    ring.rotation.x = -Math.PI / 2
    return { node, key, ring }
  })
  const wind = Array.from({ length: 26 }, () => mesh(group, new T.OctahedronGeometry(0.044), '#ffffff', 0, 0, 0))
  const dir = new T.Vector3()
  function show(g: Tide, camera: T.PerspectiveCamera, hero: T.Object3D, dt: number) {
    const a = isCat(g),
      p = g.p,
      close = catClose(g)
    group.visible = rig.root.visible = !!a || (tape.clue === 5 && !p.below && !p.room && dist(p, den) < 34)
    if (!group.visible) return
    const x = a?.x ?? den.x,
      z = a?.z ?? den.z,
      y = a?.y ?? 0
    shadow.position.set(x, 0.05, z)
    shadow.scale.setScalar(1 - y * 0.26)
    const yaw = close ? 0.43 : a?.yaw ?? Math.atan2(p.x - x, p.z - z)
    rig.root.position.set(x, y + 0.045, z)
    rig.root.rotation.y = yaw
    rig.pose(
      dt,
      a?.stride ?? 0,
      a?.speed ?? 0,
      close ? (catWon() ? 'happy' : 'ask') : a?.mood ?? (dist(p, den) < 4 ? 'happy' : 'sit'),
      reduced ? 0 : Math.sin(p.clock * 1.72) * 0.51
    )
    for (const [i, m] of marks.entries()) {
      const q = a?.mice[i]
      m.node.visible = !!q && !q.found
      if (!q || !m.node.visible) continue
      m.node.position.set(q.x, 0.045, q.z)
      m.node.rotation.y = Math.atan2(q.dx, q.dz)
      m.key.rotation.y = q.s * 3
      m.ring.material.color.set(q.alarm ? '#ff3e58' : scents[i])
      m.ring.scale.setScalar(reduced ? 1 : 0.94 + Math.sin(q.s * 4) * 0.1)
    }
    const target = a?.scent
    for (const [i, m] of wind.entries()) {
      m.visible = !!(a && target && a.sniff > 0)
      if (!a || !m.visible || !target) continue
      const d = dist(target, a)
      const t = ((i / 26 + (reduced ? 0 : p.clock * 0.32)) % 1) * Math.min(1, 6 / Math.max(0.01, d))
      m.position.set(
        x + t * (target.x - x) + 0.105 * Math.sin(i),
        0.22 + 0.12 * Math.cos(i + p.clock * 3),
        z + t * (target.z - z)
      )
      m.material.color.set(scents[a.closest?.id ?? 0])
      m.scale.setScalar(Math.min(a.sniff * 3, 1) * (i % 2 ? 0.54 : 1))
    }
    if (close) {
      const tall = camera.aspect < 0.94
      const front = 0.136 * Math.sin(p.clock * 0.78)
      const range = tall ? 1.66 : 1.22
      camera.fov = tall ? 54 : 39
      camera.position.set(
        x + range * Math.sin(0.53 + front),
        0.42 + 0.024 * Math.cos(p.clock * 0.82),
        z + range * Math.cos(0.53 + front)
      )
      camera.lookAt(x, 0.337, z)
      camera.setViewOffset(camera.aspect, 1, (tall ? 0 : -0.221) * camera.aspect, tall ? 0.218 : 0, camera.aspect, 1)
      camera.updateProjectionMatrix()
      hero.visible = false
      return
    }
    if (!a) return
    hero.visible = false
    const portrait = camera.aspect < 0.82
    let zoom = portrait ? 4.8 : 4.08
    for (let n = 0.22; n < zoom; n += 0.1)
      if (!open(x, z + n, g.bridge, 0.14)) {
        zoom = Math.max(0.31, n - 0.2)
        break
      }
    const up = Math.min(1, a.elapsed * 0.55)
    const bob = reduced ? 0 : 0.025 * Math.sin(a.stride * 6)
    camera.position.set(x, 0.92 + up * (portrait ? 3.04 : 2.28) + bob, z + zoom * (0.52 + 0.48 * up))
    camera.fov = portrait ? 74 : 61
    camera.updateProjectionMatrix()
    camera.lookAt(dir.set(x, 0.35 + y * 0.15, z - 1.4 * up))
  }
  function dispose() {
    for (const p of parts) {
      p.geometry.dispose()
      ;(p.material as T.Material).dispose()
    }
    rig.dispose()
    group.removeFromParent()
  }
  return { show, dispose }
}
