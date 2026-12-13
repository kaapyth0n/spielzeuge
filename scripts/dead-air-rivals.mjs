import { createServer } from 'vite'
import { Box3, Vector3 } from 'three'
import assert from 'node:assert/strict'

// Both levels resolve against an identical bind pose. A first approach
// during an attack must not copy that attack into the cached bind matrices.
const app = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  cacheDir: 'tmp/rival-ssr',
  server: { middlewareMode: true, ws: false, watch: null, hmr: false },
})
let cast
try {
  cast = await app.ssrLoadModule('/src/dead-air/actors.ts')
} finally {
  await app.close()
}
const { createActor, createResident, createFighter, actionPose } = cast
const skin = (actor) => actor.body.pelvis.parent
const seen = new Set()
const lacquer = (w) => w > 0.3915 && w < 0.3975

function examine(actor, id, far) {
  const mesh = skin(actor)
  const {
    geometry: g,
    skeleton: { bones },
  } = mesh
  assert.equal(mesh.isSkinnedMesh, true)
  assert.equal(mesh.material.isMaterial, true)
  assert.ok(!seen.has(g), 'cache alias ' + id)
  seen.add(g)
  for (const [name, attr] of Object.entries(g.attributes)) {
    assert.equal(attr.count, g.attributes.position.count)
    assert.ok(attr.array.every(Number.isFinite), 'invalid ' + name + ' on ' + id)
  }
  const { skinIndex, skinWeight, position, pigment } = g.attributes
  const live = new Set()
  let enamel = 0
  for (let j = 0; j < position.count; j++) {
    let total = 0
    for (let k = 0; k < 4; k++) {
      const w = skinWeight.array[4 * j + k],
        b = bones[skinIndex.array[4 * j + k]]
      assert.ok(w >= 0 && w <= 1 && b, 'joint bind ' + id)
      if (w > 0) live.add(b)
      total += w
    }
    assert.ok(Math.abs(total - 1) < 1e-5, 'sum ' + id)
    if (lacquer(pigment.getW(j))) enamel++
  }
  assert.ok(enamel > 100, 'missing hard surface ' + id)
  assert.ok(g.index.array.every((v) => v < position.count))
  const { eyes, face, limbs } = actor.body
  const expected = [eyes, face.jaw]
  for (const { ankle, wrist, hand } of limbs) {
    assert.equal(hand.digits.length, 4)
    expected.push(ankle, wrist, hand.thumb, ...hand.digits.flatMap((d) => [d.base, d.tip]))
  }
  for (const joint of expected) assert.ok(live.has(joint), 'detached joint ' + bones.indexOf(joint) + ' on ' + id)
  const tris = g.index.count / 3
  assert.ok(tris < (far ? 17000 : 42000), 'budget ' + id + ' / ' + tris)
  return tris
}
function pose(actor) {
  actor.root.updateMatrixWorld(true)
  const mesh = skin(actor)
  mesh.skeleton.update()
  const data = mesh.skeleton.boneMatrices
  assert.ok(data.every(Number.isFinite), 'invalid pose')
  return data.slice()
}
// Read the deformed vertices, not only the transforms. If a level is
// accidentally generated on top of a bent pose its envelope diverges here.
function bounds(mesh) {
  const box = new Box3(),
    v = new Vector3()
  const p = mesh.geometry.attributes.position
  for (let i = 0; i < p.count; i++) {
    mesh.getVertexPosition(i, v)
    v.applyMatrix4(mesh.matrixWorld)
    box.expandByPoint(v)
  }
  return box
}
const report = []
const moves =
  'idle walk run ready jump land dash guard parry jab cross kick wind charge heavy sweep dodge hurt stun down'.split(
    ' '
  )
for (const id of [3, 4, 5]) {
  const actor = createFighter(id, true)
  const mesh = skin(actor),
    far = mesh.geometry
  const cheap = examine(actor, id, true)
  const { limbs, face, eyes } = actor.body
  let full,
    expensive,
    jaw = 0,
    tick = 0,
    lo = Infinity,
    hi = -Infinity
  const hand = new Vector3()
  for (const move of moves) {
    for (let n = 0; n <= 24; n++) {
      const progress = n / 24
      const frame = {
        move,
        progress,
        dt: 1 / 60,
        reduced: true,
        ko: move === 'down',
        impact: 10 / 24,
        speed: move === 'run' ? 5 : move === 'walk' ? 1 : 0,
        side: id % 2 ? 1 : -1,
        look: { x: 0.08, z: 1.55, y: 1.65 },
      }
      tick++
      actionPose(actor, tick, frame)
      const before = pose(actor)
      limbs[0].wrist.getWorldPosition(hand)
      lo = Math.min(lo, hand.z)
      hi = Math.max(hi, hand.z)
      jaw = Math.max(jaw, face.jaw.rotation.x)
      if (n === 10 && ['jab', 'heavy', 'down'].includes(move)) {
        const distant = bounds(mesh)
        actor.detail(false)
        assert.deepEqual(pose(actor), before, 'distance change moved bones')
        const close = bounds(mesh)
        for (const axis of ['min', 'max']) {
          const delta = distant[axis].distanceTo(close[axis])
          assert.ok(delta < 0.113, 'costume jumped ' + id + ' / ' + move + ' / ' + delta + 'm')
        }
        if (!full) {
          full = mesh.geometry
          expensive = examine(actor, id, false)
        }
        assert.equal(mesh.geometry, full)
        actionPose(actor, tick, { ...frame, dt: 0 })
        assert.deepEqual(pose(actor), before, 'movement while paused')
        actor.detail(true)
        assert.equal(mesh.geometry, far)
        assert.deepEqual(pose(actor), before, 'return distance change moved bones')
      }
    }
  }
  assert.ok(cheap < 0.53 * expensive)
  assert.ok(hi - lo > 0.47, 'frozen wrist')
  assert.ok(jaw > 0.05 && face.jaw.rotation.x === 0, 'mask did not settle')
  assert.ok(eyes.scale.y < 0.08, 'eyes open after knockout')
  const twin = createFighter(id)
  assert.equal(skin(twin).geometry, full)
  assert.notEqual(skin(twin).skeleton, mesh.skeleton)
  assert.ok(twin.body.eyes.scale.y > 0.8)
  actor.dispose()
  twin.dispose()
  report.push({ id, full: expensive, distant: cheap, ticks: tick })
}
// The pigment interval drives a shared shader branch. No costume outside
// these three meshes should acquire the rival metal response.
function plain(a) {
  const g = skin(a).geometry
  assert.ok(!seen.has(g), 'fighter cache overlaps another costume')
  const p = g.attributes.pigment
  for (let n = 0; n < p.count; n++) assert.ok(!lacquer(p.getW(n)), 'marker collides with different character')
  a.dispose()
}
for (let id = 0; id < 10; id++) plain(createActor(id))
for (let look = 0; look < 20; look++) for (const close of [true, false]) plain(createResident(look, close))
console.log('Rival rig and cache regression passed', report)
