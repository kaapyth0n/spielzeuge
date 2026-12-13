import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: { middlewareMode: true, ws: false, watch: null, hmr: false },
})
let actors
try {
  actors = await server.ssrLoadModule('/src/dead-air/actors.ts')
} finally {
  await server.close()
}

const faces = [0, 1, 2, 6, 7, 8, 9]
const lines = ['Идём домой. Я вижу огни!', 'Wir sind da. Siehst du den Hafen?', 'We made it home. Can you see us?']
const casts = []
const range = (a) => Math.max(...a) - Math.min(...a)
const loss = (a, b) => a.reduce((n, x, i) => n + Math.abs(x - b[i]), 0) / a.length
function inspect(actor, name, mask) {
  const skin = actor.body.pelvis.parent
  const { geometry: g, skeleton } = skin
  const { skinIndex, skinWeight, uv, position } = g.attributes
  const boneCount = skeleton.bones.length
  for (const [attr, data] of Object.entries(g.attributes)) {
    assert.equal(data.count, position.count, name + ' / ' + attr)
    assert.ok(data.array.every(Number.isFinite), name + ' finite ' + attr)
  }
  assert.ok(
    g.index.array.every((v) => v < position.count),
    name + ' indexing'
  )
  const used = new Set()
  let eye = 0
  for (let i = 0; i < position.count; i++) {
    let sum = 0
    for (let j = 0; j < 4; j++) {
      const bone = skinIndex.array[4 * i + j],
        w = skinWeight.array[4 * i + j]
      if (bone >= boneCount || w < 0 || w > 1) throw Error([name, i, bone, boneCount, w].join(' '))
      if (w > 0) used.add(skeleton.bones[bone])
      sum += w
    }
    if (Math.abs(sum - 1) > 1e-5) throw Error(name + ' / vertex ' + i + ' weight sum ' + sum)
    if (uv.getX(i) < -5) {
      eye++
      assert.equal(skeleton.bones[skinIndex.getX(i)], actor.body.eyes)
      assert.equal(skeleton.bones[skinIndex.getY(i)], actor.body.pupils)
    }
  }
  if (mask !== undefined) {
    // All three masks have an articulated jaw and a shutter or eyelid.
    // Only the open helmet exposes a human iris. None exposes lips.
    const { face, eyes } = actor.body
    assert.ok(face && used.has(face.jaw), name + ' / hinged mask')
    assert.ok(used.has(eyes), name + ' / aperture')
    if (mask === 3) assert.ok(eye > 120, name + ' / iris patch')
    if (mask !== 4)
      assert.ok(
        face.brows.every((b) => used.has(b)),
        name + ' / brow'
      )
  } else if (actor.body.face) {
    assert.ok(eye > 120, name + ' iris patch')
    const { jaw, upper, lower, brows, corners } = actor.body.face
    for (const bone of [jaw, upper, lower, ...brows, ...corners]) assert.ok(used.has(bone), name + ' / ' + bone.name)
  }
  casts.push([name, boneCount, g.index.count / 3, position.count, eye])
  return skin
}

function performance(actor, lang, mood, role = 'speak') {
  const motions = [],
    brow = [],
    iris = []
  const { head, face, pupils } = actor.body
  const skin = actor.body.pelvis.parent
  for (let f = 0; f < 108; f++) {
    actor.animate('talk', f, {
      dt: 1 / 60,
      speed: 0,
      performance: { mood, role, text: lines[lang], duration: 1.75, elapsed: f / 60 },
    })
    actor.root.updateMatrixWorld(true)
    skin.skeleton.update()
    if (!skin.skeleton.boneMatrices.every(Number.isFinite)) throw Error('Nonfinite pose ' + [lang, mood, f].join(' '))
    motions.push(7 - face.lower.position.y)
    brow.push(face.brows[0].position.y)
    iris.push(pupils.rotation.y)
  }
  assert.equal(head.name, 'Gaze')
  return { motions, brow, iris }
}
for (const id of faces) {
  const a = actors.createActor(id),
    b = actors.createActor(id)
  const original = inspect(a, 'cast ' + id)
  const clone = b.body.pelvis.parent
  assert.equal(original.geometry, clone.geometry)
  assert.notEqual(original.skeleton, clone.skeleton)
  const ru = performance(a, 0, 'warm'),
    de = performance(a, 1, 'warm'),
    en = performance(a, 2, 'warm')
  const angry = performance(a, 0, 'angry')
  const listener = performance(a, 1, 'guarded', 'listen')
  for (const sample of [ru, de, en]) {
    assert.ok(range(sample.motions) > 0.24, 'speech ' + id)
    assert.ok(range(sample.iris) > 0.002, 'look ' + id)
  }
  assert.ok(loss(ru.motions, de.motions) > 0.02 && loss(de.motions, en.motions) > 0.02, 'language ' + id)
  assert.ok(loss(ru.brow, angry.brow) > 0.2, 'brow ' + id)
  assert.ok(range(listener.motions) < 0.15, 'listener ' + id)
  assert.equal(b.body.face.lower.position.y, 7, 'other actor should be unaffected')
  let blinks = 0
  for (let frame = 0; frame < 375; frame++) {
    a.animate('run', frame, { dt: 1 / 60, speed: 7.2 })
    const { eyes, face } = a.body
    if (eyes.scale.y < 0.05) {
      assert.ok(face.lashes.scale.y > 0.98, 'missing eyelid during sprint ' + id)
      blinks++
    } else if (eyes.scale.y > 0.4) assert.ok(face.lashes.scale.y < 0.002, 'line across open eye ' + id)
  }
  assert.ok(blinks > 1, 'blink cadence ' + id)
  a.animate('ready', 213 - id * 41)
  assert.ok(a.body.face.lashes.scale.y > 0.9, 'sampled eyelid ' + id)
  a.dispose()
  b.dispose()
}
for (const id of [3, 4, 5]) {
  for (const make of [actors.createFighter, actors.createActor]) {
    const actor = make(id)
    inspect(actor, make.name + ' ' + id, make === actors.createFighter ? id : undefined)
    actor.dispose()
  }
}
for (let id = 0; id < actors.residentCount; id++) {
  const resident = actors.createResident(id)
  inspect(resident, 'resident ' + id)
  resident.dispose()
}
console.table(
  casts.slice(0, 7).map(([name, bones, triangles, points, iris]) => ({ name, bones, triangles, points, iris }))
)
console.log(casts.length + ' meshes, seven split rigs, three language tracks, gaze, expression and listening OK')
