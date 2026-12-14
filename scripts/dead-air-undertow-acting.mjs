import { createServer } from 'vite'
import { Vector3 } from 'three'
import assert from 'node:assert/strict'

// Sample the actual boot contacts and the hand beside the ear, using the
// same clock, manual press and adaptive retry as the port. No GPU required.
const app = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  cacheDir: 'tmp/dead-air/acting',
  server: { middlewareMode: true, ws: false, watch: null, hmr: false },
})
let actors, city, valves, cast
try {
  const load = (name) => app.ssrLoadModule('/src/dead-air/' + name + '.ts')
  actors = await load('actors')
  city = await load('tide')
  valves = await load('undertow')
  cast = await load('port-aftershock')
} finally {
  await app.close()
}

const at = (bone) => bone.getWorldPosition(new Vector3())
const distance = (a, b) => a.distanceTo(b)
const peak = (arr) => Math.max(...arr)
const crew = (hero) =>
  new city.Tide(city.fresh(), { hero, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) }, () => {})
function live(id, fps, reduced) {
  const actor = actors.createActor(id, true)
  const { root, body: r } = actor
  const g = crew(id),
    p = g.p
  const limb = id === 2 ? 1 : 0
  const tap = r.limbs[limb],
    back = r.limbs[1 - limb]
  const dt = 1 / fps
  const step = (t) => {
    p.clock = t
    const saved = [p.x, p.z, p.yaw, p.clock, p.sluice, p.synchrony]
    root.position.set(p.x, 0.045, p.z)
    root.rotation.y = p.yaw
    actor.animate('idle', t * 60, { dt, speed: 0, respond: cast.leadResponse(g, reduced) })
    root.updateMatrixWorld(true)
    const result = {
      back: at(back.ankle),
      tap: at(tap.ankle),
      head: at(r.head),
      hand: at(tap.wrist),
      hips: at(r.pelvis),
      level: cast.needle(g, reduced),
    }
    for (const bone of r.pelvis.parent.skeleton.bones)
      assert.ok(bone.matrixWorld.elements.every(Number.isFinite), 'invalid ' + bone.name)
    assert.deepEqual(saved, [p.x, p.z, p.yaw, p.clock, p.sluice, p.synchrony])
    assert.equal(root.rotation.y, p.yaw)
    assert.equal(root.position.x, p.x)
    assert.equal(root.position.z, p.z)
    assert.ok(result.level >= 0 && result.level <= 1)
    return result
  }
  return { actor, g, p, step }
}

const report = []
for (const id of [0, 1, 2]) {
  const ordinary = actors.createActor(id),
    pilot = actors.createActor(id, true)
  const skin = pilot.body.pelvis.parent.geometry
  const original = ordinary.body.pelvis.parent.geometry
  assert.notEqual(skin, original, 'pilot must not tint archive or arcade actors')
  const added = (skin.index.count - original.index.count) / 3
  assert.ok(added > 100 && added < 1800, 'player kit budget')
  const signals = skin.attributes.pigment
  assert.ok(
    signals.array.some((v, i) => i % 4 === 3 && v > 4.5),
    'missing level segments'
  )
  ordinary.dispose()
  pilot.dispose()
  for (const fps of [30, 60, 120]) {
    const { actor, g, p, step } = live(id, fps, false)
    const frames = Array.from({ length: fps * 8 + 1 }, (_, i) => step(i / fps))
    const sample = (t) => frames[Math.round(t * fps)]
    const rest = sample(1)
    const hand = distance(sample(2).hand, rest.hand)
    const dip = rest.hips.y - sample(2.82).hips.y
    const drift = peak(frames.flatMap((f) => [distance(f.tap, rest.tap), distance(f.back, rest.back)]))
    const delta = peak(frames.slice(1).map((f, i) => distance(f.hand, frames[i].hand)))
    for (const t of [1.3, 1.55, 2.45])
      assert.ok(Math.max(sample(t).level, sample(t + 1 / fps).level) > 0.7, 'meter missed a knock')
    assert.ok(hand > 0.44, 'hand never reaches the radio')
    assert.ok(dip > 0.15 && dip < 0.23, 'no weight transfer')
    assert.ok(drift < 0.003, 'plant drift ' + drift)
    assert.ok(delta < 0.31, 'wrist jump ' + delta)
    // New input can redirect into any of the three grates. No forced turn.
    const q = valves.grates[id]
    p.x = q.x
    p.z = q.z + 0.34
    step(10)
    assert.equal(valves.tapGrate(g), 'start')
    const one = step(10)
    const goal = valves.beat(g).target
    const taps = []
    let support = 0
    for (let i = 1; i < Math.round(goal * fps); i++) {
      const frame = step(10 + i / fps)
      taps.push(frame.tap.y - one.tap.y)
      support = Math.max(support, distance(frame.back, one.back))
    }
    const presses = taps.filter((h, i) => h > 0.065 && (!i || taps[i - 1] <= 0.065))
    assert.equal(presses.length, 2, 'a reply has exactly two taps')
    assert.ok(support < 0.005, 'support foot moved ' + support)
    p.clock = 10 + goal
    assert.equal(valves.tapGrate(g), 'answer')
    const after = Array.from({ length: fps }, (_, i) => step(10 + goal + i / fps))
    assert.ok(peak(after.map((f) => f.tap.y - one.tap.y)) > 0.21)
    assert.ok(peak(after.map((f) => distance(f.back, one.back))) < 0.005)
    assert.equal(p.sluice, 1 << id)
    assert.equal(p.synchrony, 1 << id)
    report.push({
      id,
      fps,
      added,
      dip: dip.toFixed(3),
      wrist: delta.toFixed(3),
      driftMM: (drift * 1000).toFixed(2),
      knocks: presses.length,
    })
    actor.dispose()
  }
  const quiet = live(id, 60, true)
  const start = quiet.step(0)
  const crouch = quiet.step(2.82)
  assert.ok(start.hips.y - crouch.hips.y < 0.122)
  const silent = live(id, 60, false)
  silent.p.saved = 1
  const before = silent.step(1),
    after = silent.step(2.82)
  assert.ok(Math.abs(before.hips.y - after.hips.y) < 0.045, 'replayed on a late save')
  quiet.actor.dispose()
  silent.actor.dispose()
}
const game = crew(0)
game.p.clock = 2
const bystander = cast.crowdBeat(game, { x: 3.74, z: 55 }, 47, false)
assert.ok(bystander?.wait > 0.73)
assert.ok(!cast.crowdBeat(game, { x: 66, z: 40 }, 47, false))
game.p.clock = 120
assert.equal(cast.crowdBeat(game, { x: 3.74, z: 55 }, 47, false), undefined)
console.table(report)
console.log('PASS city acting, answer on all three valves, planted feet, quiet mode and late save')

// An early second tap should release the pose without a one-frame cut. The
// runner can leave before the next pair of cues, with no change to the save.
const retry = live(0, 60, false)
Object.assign(retry.p, { x: valves.grates[0].x, z: valves.grates[0].z + 1.85, clock: 30 })
assert.equal(valves.tapGrate(retry.g), 'start')
let previous = retry.step(30)
for (let i = 1; i <= 53; i++) {
  const t = 30 + i / 60
  retry.p.clock = t
  if (i === 29) assert.equal(valves.tapGrate(retry.g), 'early')
  const now = retry.step(t)
  assert.ok(distance(now.hand, previous.hand) < 0.23, 'jump on missed reply')
  previous = now
}
retry.p.z += 1
valves.advanceGrate(retry.g)
assert.equal(valves.undertow(retry.g).index, -1)
assert.equal(retry.p.sluice, 0)
retry.actor.dispose()
