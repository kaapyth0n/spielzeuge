import { createServer } from 'vite'
import { Vector3 } from 'three'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

// Both levels live in one cache. Confirm that named workers never alias
// a passenger, a helmet or a principal, even at the last valid index.
const app = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  cacheDir: 'tmp/resident-ssr',
  server: { middlewareMode: true, ws: false, watch: null, hmr: false },
})
let cast, guests
try {
  cast = await app.ssrLoadModule('/src/dead-air/actors.ts')
  guests = await app.ssrLoadModule('/src/dead-air/cab-wardrobe.ts')
} finally {
  await app.close()
}
const { createResident, createActor, residentCount } = cast
assert.equal(residentCount, 16)
const line = ['Я на пирсе. Видишь огни?', 'Ich bin am Kai. Siehst du die Lichter?', 'On the pier. Can you see me?']
const geometry = new Set()
const heads = new Set(),
  farHeads = new Set()
const spread = (a) => Math.max(...a) - Math.min(...a)
const skin = (actor) => actor.body.pelvis.parent
const shirts = []
const centroid = new Vector3()
for (const id of [0, 1, 2, 6, 7, 8, 9]) {
  const actor = createActor(id)
  geometry.add(skin(actor).geometry)
  actor.dispose()
}
const cues = []
for (let i = 0; i < residentCount + 4; i++) {
  const near = createResident(i, true),
    far = createResident(i)
  const mesh = skin(near),
    lite = skin(far)
  for (const target of [mesh, lite]) {
    const g = target.geometry
    assert.ok(!geometry.has(g), 'duplicate geometry ' + i)
    geometry.add(g)
    for (const [name, attr] of Object.entries(g.attributes)) {
      assert.equal(attr.count, g.attributes.position.count)
      assert.ok(attr.array.every(Number.isFinite), 'invalid ' + name + ' on ' + i)
    }
    const { skinIndex, skinWeight, uv, position } = g.attributes
    const bones = target.skeleton.bones
    let eyes = 0
    const shape = createHash('sha256')
    for (let j = 0; j < position.count; j++) {
      let weight = 0
      for (let k = 0; k < 4; k++) {
        const w = skinWeight.array[4 * j + k]
        assert.ok(w >= 0 && w <= 1 && skinIndex.array[4 * j + k] < bones.length, 'weight ' + i)
        weight += w
      }
      assert.ok(Math.abs(1 - weight) < 1e-5, 'bind ' + i)
      if (uv.getX(j) < 0) {
        assert.equal(bones[skinIndex.getX(j)], target === mesh ? near.body.eyes : far.body.eyes)
        eyes++
      }
      if (position.getY(j) > 148) shape.update(position.array.subarray(j * 3, j * 3 + 3))
    }
    const distinct = target === mesh ? heads : farHeads,
      key = shape.digest('hex')
    assert.ok(!distinct.has(key), 'repeated head geometry ' + i)
    distinct.add(key)
    assert.ok(eyes >= (target === mesh ? 130 : 50), 'eyes missing ' + i)
    assert.ok(g.index.count / 3 < (target === mesh ? 44000 : 5500), 'geometry budget ' + i + ' : ' + g.index.count / 3)
  }
  const twin = createResident(i, true)
  assert.equal(mesh.geometry, skin(twin).geometry)
  assert.notEqual(mesh.skeleton, skin(twin).skeleton)
  assert.ok(!far.body.face)
  const { eyes, face, pupils, head, limbs } = near.body
  const clip = (role, mood, lang, reduced = false, focus = 1.65) => {
    const lip = [],
      brow = [],
      eyelid = [],
      pupil = [],
      hand = [],
      finger = [],
      pitch = []
    const pos = { x: 0.41, z: 1.55, y: focus }
    const total = 156
    for (let f = 0; f <= total; f++) {
      const t = f / 60
      const motion = {
        dt: 1 / 60,
        speed: 0,
        look: pos,
        performance: { role, mood, elapsed: t, duration: total / 60, text: line[lang], reduced },
      }
      near.animate('idle', f, motion)
      near.root.updateMatrixWorld(true)
      mesh.skeleton.update()
      assert.ok(mesh.skeleton.boneMatrices.every(Number.isFinite), 'pose ' + i)
      if (f === 54) {
        const freeze = mesh.skeleton.boneMatrices.slice()
        near.animate('idle', f, { ...motion, dt: 0 })
        near.root.updateMatrixWorld(true)
        mesh.skeleton.update()
        assert.deepEqual(mesh.skeleton.boneMatrices, freeze, 'held gesture ' + i)
      }
      lip.push(7 - face.lower.position.y)
      eyelid.push(eyes.scale.y)
      brow.push(face.brows[0].position.y)
      pitch.push(head.rotation.x)
      pupil.push(pupils.rotation.y)
      const l = limbs[i >= 16 || i === 0 || i === 7 ? 0 : 1]
      hand.push(l.wrist.getWorldPosition(centroid).y)
      finger.push(l.hand.digits[3].base.rotation.z)
      if (eyes.scale.y < 0.03) assert.ok(face.lashes.scale.y > 0.9, 'eyelid ' + i)
    }
    return { lip, eyelid, brow, pupil, hand, finger, pitch }
  }
  const ru = clip('speak', 'warm', 0),
    de = clip('speak', 'guarded', 1),
    en = clip('speak', 'urgent', 2)
  for (const q of [ru, de, en]) {
    assert.ok(spread(q.lip) > 0.37, 'speech ' + i)
    assert.ok(spread(q.brow) > 0.14, 'expression ' + i)
    assert.ok(spread(q.pupil) > 0.006, 'glance ' + i)
  }
  const listen = clip('listen', 'sad', 0, true)
  assert.ok(Math.max(...listen.lip.slice(12)) < 0.021, 'silent reaction ' + i)
  const below = clip('wait', 'calm', 1, true, 1.08)
  const above = clip('wait', 'calm', 1, true, 1.95)
  assert.ok(below.pitch.at(-1) - above.pitch.at(-1) > 0.38, 'gaze height ' + i)
  assert.equal(twin.body.face.lower.position.y, 7, 'linked mouth ' + i)
  if (i >= 16) {
    assert.ok(spread(ru.hand) > 0.21, 'free gesture ' + i)
    assert.ok(spread(ru.finger) > 0.06, 'index finger ' + i)
    cues.push(ru.hand[35].toFixed(2))
  }
  const compact = i >= 16 ? [1.56, 1.72, 1.53, 1.66][i - 16] : undefined
  const level = eyes.getWorldPosition(centroid).y
  if (compact) assert.ok(Math.abs(level - compact) < 0.05, 'camera ' + i)
  for (let tick = 0; tick < 260; tick++) {
    far.root.position.x = tick * 0.022
    far.animate('walk', tick, { dt: 1 / 60, speed: 1.32 })
    far.root.updateMatrixWorld(true)
    lite.skeleton.update()
    assert.ok(lite.skeleton.boneMatrices.every(Number.isFinite), 'distance pose ' + i)
  }
  shirts.push({
    id: i,
    near: mesh.geometry.index.count / 3,
    far: lite.geometry.index.count / 3,
    height: +level.toFixed(2),
  })
  near.dispose()
  twin.dispose()
  far.dispose()
}
assert.equal(new Set(cues).size, 4, 'same hand timing for all four workers')
// The cab witnesses share the commuters' skeleton cuts but have their own
// face and jacket geometry. Point across the screen in all three languages.
for (const [row, indicate] of ['show', 'trace', 'release'].entries()) {
  const actor = guests.caller(row)
  const twin = guests.caller(row)
  const mesh = skin(actor)
  assert.ok(!geometry.has(mesh.geometry), 'cab geometry aliased on row ' + row)
  geometry.add(mesh.geometry)
  assert.equal(mesh.geometry, skin(twin).geometry)
  assert.notEqual(mesh.skeleton, skin(twin).skeleton)
  assert.ok(mesh.geometry.index.count / 3 < 44000)
  for (const text of line) {
    const wrist = actor.body.limbs[1].wrist
    const reach = []
    for (let f = 0; f < 150; f++) {
      actor.animate('idle', f, {
        dt: 1 / 60,
        performance: { role: 'speak', mood: 'warm', indicate, elapsed: f / 60, duration: 2.5, text },
      })
      actor.root.updateMatrixWorld(true)
      mesh.skeleton.update()
      assert.ok(mesh.skeleton.boneMatrices.every(Number.isFinite))
      reach.push(wrist.getWorldPosition(centroid).x)
    }
    assert.ok(Math.max(...reach) > 0.35, 'cab gesture missing on row ' + row)
  }
  actor.dispose()
  twin.dispose()
}
console.table(shirts)
console.log('PASS 16 commuters, 4 workers, 3 cab witnesses, gestures and speech in RU / DE / EN')
