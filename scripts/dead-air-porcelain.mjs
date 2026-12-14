// Run from the repository root with node scripts/dead-air-porcelain.mjs.
// The projection tests use the in-game geometry, not an approximated prop.
import assert from 'node:assert/strict'
import * as T from 'three'
import { createServer } from 'vite'
const vite = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true },
})
try {
  const { Tide, fresh } = await vite.ssrLoadModule('/src/dead-air/tide.ts')
  const { rendezvous, berth } = await vite.ssrLoadModule('/src/dead-air/port-reunion.ts')
  const { sill, teaService, homeLight, porcelain } = await vite.ssrLoadModule('/src/dead-air/room-porcelain.ts')
  const { cupPortrait, studioPair } = await vite.ssrLoadModule('/src/dead-air/room-sisters.ts')
  const { createActor } = await vite.ssrLoadModule('/src/dead-air/actors.ts')
  const { homecoming } = await vite.ssrLoadModule('/src/dead-air/port-homelight.ts')
  for (const route of ['rescue', 'tower']) {
    const p = fresh()
    Object.assign(p, { x: berth.x, z: berth.z, victory: 15 })
    const g = new Tide(p, { hero: 0, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) }, () => {})
    const s = new T.Scene()
    const exterior = homecoming(s, false)
    const window = s.getObjectByName('89.9 / Galley')
    const receiver = s.getObjectByName('Aurora / Galley return')
    assert.equal(teaService(p), 0)
    exterior(p)
    assert.equal(receiver.visible, false)
    Object.assign(p.radio, { bus: 1, relay: 1, vera: route === 'rescue' ? 1 : 2 })
    assert.equal(teaService(p), 1)
    exterior(p)
    assert.equal(receiver.visible, true)
    assert.equal(window.visible, false)
    rendezvous(g, 'tea')
    assert.equal(teaService(p), 2, 'inviting Nika cannot repair the cup early')
    rendezvous(g, route)
    assert.equal(teaService(p), 3)
    const far = JSON.parse(JSON.stringify(p))
    far.x = 10
    far.z = 50
    const saved = JSON.stringify(far)
    exterior(far)
    assert.equal(JSON.stringify(far), saved)
    assert.equal(receiver.visible, false)
    assert.equal(window.visible, true)
    assert.equal(window.children[0].children[0].material.uniforms.story.value, 3)
  }
  const taps = Array.from({ length: 360 }, (_, i) => homeLight(i / 60))
  assert.equal(taps.filter((b, i) => b > 0.93 && taps[i - 1] < b && taps[i + 1] < b).length, 3)
  const { group, update } = porcelain(new T.Scene())
  const { geometry, material } = group.children[0]
  const { position, mark } = geometry.attributes
  const camera = new T.PerspectiveCamera()
  const point = new T.Vector3(),
    pivot = new T.Vector3().copy(sill)
  const check = (phase, x, y, z) => {
    point.set(x, y, z).add(pivot).project(camera)
    assert.ok(
      point.z > 0 && point.z < 1 && Math.abs(point.x) < 1 && Math.abs(point.y) < 1,
      'offscreen ' + [phase, x, y, z, point.x, point.y]
    )
  }
  for (const [w, h, bottom] of [
    [320, 568, 0.52],
    [390, 844, 0.45],
    [768, 1024, 0.42],
    [844, 390, 0.52],
    [1440, 810, 0.35],
    [1920, 1080, 0],
  ]) {
    camera.aspect = w / h
    for (const phase of [0, 1, 2, 3])
      for (const elapsed of [0, 1.3, 4, 8]) {
        cupPortrait(camera, { bottom, elapsed }, phase, false)
        camera.updateMatrixWorld()
        for (let i = 0; i < position.count; i++) {
          const side = mark.getY(i)
          if (mark.getZ(i) > phase || (side > 0 && phase === 0)) continue
          const x = position.getX(i),
            y = position.getY(i),
            z = position.getZ(i)
          const flower = phase === 0 && x > 0.37 && y > 0.013
          if (!side && !flower) continue
          check(phase, flower ? x - 0.476 : x, y, z)
        }
      }
  }
  update(0.5, 3, false)
  assert.ok(material.uniforms.beat.value > 0.95)
  update(0.5, 3, true)
  assert.equal(material.uniforms.beat.value, 0)
  const scene = new T.Scene(),
    nika = createActor(8)
  nika.root.position.set(-3.35, 0.044, -2.5)
  scene.add(nika.root)
  const duo = studioPair(scene, camera, false)
  for (const [w, h, bottom] of [
    [320, 568, 0.52],
    [1440, 810, 0.38],
    [1920, 1080, 0],
  ]) {
    camera.aspect = w / h
    for (let frame = 0; frame < 300; frame += 3) {
      const dt = 0.05,
        elapsed = frame / 60
      duo.show(nika, { x: -3.51, z: -1.6 }, 106 + elapsed, dt, {
        object: 'nika',
        porcelain: 'sisters',
        elapsed,
        duration: 4.2,
        dt,
        bottom,
        text: 'Садись.',
      })
      camera.updateMatrixWorld()
      assert.equal(scene.children.length, 2)
      for (const root of scene.children) {
        root.getObjectByName('Gaze').getWorldPosition(point)
        point.y += 0.14
        point.project(camera)
        assert.ok(
          root.visible && Math.abs(point.x) < 0.94 && Math.abs(point.y) < 0.96 && point.y > 2 * bottom - 1,
          'eyeline ' + [frame, w, h, point.x, point.y]
        )
      }
    }
  }
  for (const radius of [0.74, 0.89, 1.3, 1.91, 3.8])
    for (let i = 0; i < 32; i++) {
      const player = {
        x: -3.35 + radius * Math.cos((i * Math.PI) / 16),
        z: -2.5 + radius * Math.sin((i * Math.PI) / 16),
      }
      duo.show(nika, player, 150 + 0.025 * i, 0.025)
      for (const root of scene.children) {
        const x = root.position.x,
          z = root.position.z
        assert.ok(Math.hypot(x - player.x, z - player.z) > 0.56, 'walkthrough ' + [radius, i])
      }
    }
  duo.hide()
  assert.equal(scene.children.filter((x) => x.visible).length, 1)
  console.log(
    'Porcelain — two rescue choices, invitation, wharf and studio signals, three taps, six lens formats, three dialogue takes and unobstructed approaches passed'
  )
} finally {
  await vite.close()
}
