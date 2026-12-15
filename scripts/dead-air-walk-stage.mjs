import assert from 'node:assert/strict'
import { PerspectiveCamera, Vector3 } from 'three'
import { createServer } from 'vite'

const app = await createServer({
  configFile: false,
  logLevel: 'error',
  cacheDir: 'tmp/dead-air/walk-stage',
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, ws: false, watch: null, hmr: false },
})
const load = (name) => app.ssrLoadModule('/src/dead-air/' + name + '.ts')
let actors, port, walk, marks
try {
  actors = await load('actors')
  port = await load('port')
  walk = await load('port-walk-stage')
  marks = await load('port-walk-spots')
} finally {
  await app.close()
}

const at = (joint) => joint.getWorldPosition(new Vector3())
// Inspect the deformed soles. An unmoving ankle can still twist a shoe into the floor.
function shoe(rig, side) {
  const skin = rig.body.pelvis.parent
  const { position, skinIndex } = skin.geometry.attributes
  const ankle = skin.skeleton.bones.indexOf(rig.body.limbs[side].ankle)
  const indices = []
  for (let i = 0; i < position.count; i++) if (skinIndex.getX(i) === ankle && position.getY(i) < 0.08) indices.push(i)
  assert.ok(indices.length >= 4)
  return () => indices.map((i) => skin.getVertexPosition(i, new Vector3()).applyMatrix4(skin.matrixWorld))
}

const cast = [0, 1, 2, 6, 7, 8]
function sample(id, pilot, reduced) {
  const pair = [actors.createActor(pilot, true), actors.createActor(cast[id])]
  const camera = new PerspectiveCamera(59, 390 / 844, 0.05, 214)
  const shot = walk.walkStage(camera, reduced)
  const cue = { id, answer: -1, beat: -1, notes: 6, age: 0, revisit: false }
  const dt = 1 / 60
  const take = { dt, elapsed: 0, duration: 2.3, text: 'Потанцуем?', mood: 'warm', bottom: 0.4 }
  const feet = id === 2 ? pair.map((rig, i) => ({ support: shoe(rig, i), tap: shoe(rig, 1 - i), lift: 0 })) : []
  const previous = []
  for (let frame = 0; frame < 255; frame++) {
    // Rotate in the middle of the duet and interrupt a turn with the next touch.
    const t = frame * dt
    const landscape = frame >= 97 && frame < 166
    camera.clearViewOffset()
    camera.aspect = landscape ? 844 / 390 : 390 / 844
    take.bottom = landscape ? 0.47 : 0.4
    take.elapsed = t
    if (t >= 0.6 && t < 3.12) {
      cue.beat = Math.floor((t - 0.6) / 0.63)
      cue.age = (t - 0.6) % 0.63
    } else if (t >= 3.12) {
      cue.answer = pilot % 2
      cue.beat = -1
      take.elapsed = t - 3.12
    }
    const plane = shot.frame(...pair, take, cue, 62)
    assert.ok(plane > 0 && port.open(camera.position.x, camera.position.z, true, 0.08))
    for (const [i, rig] of pair.entries()) {
      rig.root.updateMatrixWorld(true)
      const { x, z } = rig.root.position
      assert.ok(rig.root.visible && port.open(x, z, true, 0.31))
      const eye = at(rig.body.eyes).project(camera)
      assert.ok(Math.abs(eye.x) < 0.94 && eye.x * (i ? 1 : -1) > 0)
      assert.ok(eye.y < 0.91 && eye.y > 2 * take.bottom - 1, 'Face outside the shot')
      for (const [j, limb] of rig.body.limbs.entries()) {
        const wrist = at(limb.wrist)
        const k = 2 * i + j
        if (previous[k]) assert.ok(wrist.distanceTo(previous[k]) < 0.115, 'Wrist snapped between gestures')
        previous[k] = wrist
      }
      if (!feet[i]) continue
      rig.body.pelvis.parent.skeleton.update()
      const foot = feet[i]
      foot.anchor ??= foot.support()
      for (const [j, v] of foot.support().entries()) assert.ok(v.distanceTo(foot.anchor[j]) < 0.001)
      const tap = foot.tap()
      const y = Math.min(...tap.map((v) => v.y))
      assert.ok(y >= 0.044, 'Sole dipped through the pavement')
      foot.lift = Math.max(foot.lift, y - 0.045)
      if (!reduced && t > 1.1 && t < 3.12) {
        for (const v of tap) assert.ok(v.project(camera).y > 2 * take.bottom - 1, 'Shoe behind dialogue')
      }
    }
  }
  for (const foot of feet) assert.ok(reduced ? foot.lift < 0.001 : foot.lift > 0.074)
  cue.revisit = true
  shot.frame(...pair, take, cue, 62)
  assert.ok(pair.every((rig) => !rig.root.visible))
  const { x, y, z } = marks.walkMarks[id]
  const detail = new Vector3(x, y, z).project(camera)
  assert.ok(Math.abs(detail.x) < 0.001 && detail.y > 2 * take.bottom - 1)
  shot.reset()
  assert.equal(camera.fov, 59)
  assert.ok(!camera.view?.enabled)
  for (const rig of pair) rig.dispose()
}
for (const reduced of [true, false])
  for (const id of cast.keys()) for (let pilot = 0; pilot < 3; pilot++) if (pilot !== id) sample(id, pilot, reduced)
console.log('Walks: 15 pairs, movement and reduced motion, device rotation, shoe contact and return visits')
