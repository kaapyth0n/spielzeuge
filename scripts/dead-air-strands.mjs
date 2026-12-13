// Exercise deformed vertices, not only the solver. A test with disconnected
// weights or a camera-relative wobble must not be able to pass.
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const app = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: { middlewareMode: true, ws: false, watch: null, hmr: false },
})
let cast, comb, table
try {
  cast = await app.ssrLoadModule('/src/dead-air/actors.ts')
  comb = await app.ssrLoadModule('/src/dead-air/hair-dynamics.ts')
  table = await app.ssrLoadModule('/src/dead-air/night-dress.ts')
} finally {
  await app.close()
}
const { createActor, createResident } = cast
const { strandMotion } = comb
const { tailored } = table
const create = (id) => (id < 10 ? createActor(id) : createResident(id - 10, true))
const rows = []
const check = assert.ok
function verify(id, evening) {
  const actor = create(id),
    { root, body } = actor
  const mesh = body.pelvis.parent
  if (evening) mesh.geometry = tailored(body, mesh, id)
  const { position, uv, skinIndex, skinWeight } = mesh.geometry.attributes
  const bones = mesh.skeleton.bones
  for (const b of bones) b.quaternion.identity()
  const names = ['Left fringe', 'Right fringe', 'Nape', 'Loose ends']
  const joints = names.map((n) => bones.find((b) => b.name === n))
  const groups = [[], [], [], [], []]
  let samples = 0
  const w = body.head.position.clone(),
    inverse = body.head.matrixWorld.clone()
  const vertex = (i) => mesh.getVertexPosition(i, w).applyMatrix4(mesh.matrixWorld).applyMatrix4(inverse)
  function update() {
    root.updateMatrixWorld(true)
    mesh.skeleton.update()
    inverse.copy(body.head.matrixWorld).invert()
  }
  update()
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i),
      v = uv.getY(i)
    if (u < 1.5) {
      check(Math.abs(v) < 64, 'eyelid UV overwritten ' + [id, i, u, v])
      continue
    }
    samples++
    check(v > 0 && v < 65536 && u < 330, 'packed tangent ' + [id, i, u, v])
    let total = 0
    for (let c = 0; c < 4; c++) {
      const bone = bones[skinIndex.getComponent(i, c)],
        amount = skinWeight.getComponent(i, c)
      check(bone && amount >= -1e-5, 'weight ' + [id, i, c, amount])
      total += amount
      const n = bone === body.head ? 4 : joints.indexOf(bone)
      if (n >= 0 && amount > (n === 4 ? 0.999999 : 0.001)) {
        const p = vertex(i).clone()
        groups[n].push({ i, p, weight: amount })
      }
    }
    check(Math.abs(total - 1) < 0.00001, 'sum ' + [id, i, total])
  }
  const moving = joints.filter(Boolean).length
  const count = groups.map((g) => g.length)
  const short = !(id === 0 || id === 2 || (id >= 6 && id <= 9) || [17, 25, 26, 27, 28].includes(id))
  check(moving === (short ? 0 : 4), 'skeleton ' + id)
  const tris = (mesh.geometry.index?.count ?? position.count) / 3
  const tag = id + (evening ? 'T' : 'P')
  if (!moving) {
    actor.dispose()
    return { tag, samples, tris, extra: moving }
  }
  check(
    count.every((n) => n > 80),
    'missing stroke weights ' + tag
  )
  const points = groups.map((group) =>
    group
      .sort((a, b) => b.weight - a.weight)
      .filter((_, i) => !(i % Math.max(1, Math.floor(group.length / 16))))
      .slice(0, 16)
  )
  function measure() {
    update()
    return points.map((group) => group.reduce((peak, { i, p }) => Math.max(peak, p.distanceTo(vertex(i))), 0))
  }
  const lag = strandMotion(body, id < 10 ? id : 0, id < 10 ? undefined : id - 10)
  // A 59-degree turn with a ten-degree nod. Positions are in centimetres
  // in the actual head frame. Test the residual 40–200 ms after the stop.
  function run(hz, reduced = false) {
    const peak = [0, 0, 0, 0, 0]
    let final,
      during = 0
    for (let i = 0; i <= hz * 3; i++) {
      const t = i / hz
      const mix = Math.max(0, Math.min(1, (t - 0.25) / 0.5))
      root.rotation.y = 1.03 * mix * mix * (3 - 2 * mix)
      body.head.rotation.x = 0.175 * Math.sin(Math.PI * mix) ** 2
      lag(1 / hz, reduced || !i)
      final = measure()
      for (let j = 0; j < peak.length; j++)
        if (final[j] > peak[j]) {
          peak[j] = final[j]
        }
      if (t > 0.79 && t < 0.95) during = Math.max(during, final[3])
    }
    check(
      final.every((v) => Number.isFinite(v) && v < 0.005),
      'did not settle ' + [id, hz, ...final]
    )
    check(peak[4] < 0.0001, 'crown shifted ' + [id, hz, peak[4]])
    if (reduced) check(Math.max(...peak) < 0.0001, 'reduced ' + [id, hz, ...peak])
    root.rotation.y = -1.85
    lag(1 / hz, false)
    check(Math.max(...measure()) < 0.0001, 'teleport ' + id)
    return { peak, during }
  }
  const a = run(60)
  const error = Math.max(...[24, 30, 120].map((hz) => Math.max(...run(hz).peak.map((v, i) => Math.abs(v - a.peak[i])))))
  check(
    a.peak.slice(0, 4).every((v) => v > 0.27 && v < 16),
    'hinge excursion ' + tag
  )
  check(a.peak[0] < 3 && a.peak[1] < 3, 'fringe crosses cheek ' + tag)
  check(a.during > 0.24, 'tip motion ended before the head ' + tag)
  check(error < 0.24, 'inconsistent turn across 24, 30, 60 and 120 fps ' + tag)
  run(30, true)
  root.rotation.y = 0
  let speech = 0
  for (const text of ['Ты меня слышишь?', 'Hörst du mich?', 'Can you hear me?']) {
    for (let i = 0; i <= 155; i++) {
      actor.animate('talk', i, {
        dt: 1 / 60,
        speed: 0,
        look: { x: 0.5, y: 1.55, z: 2 },
        performance: { role: 'speak', mood: 'warm', elapsed: i / 60, duration: 2.6, text },
      })
      speech = Math.max(speech, ...joints.map((j) => Math.hypot(j.rotation.x, j.rotation.y, j.rotation.z)))
    }
  }
  check(speech > 0.016 && speech < 0.68, 'live pose response ' + tag)
  actor.dispose()
  const round = (x) => Number(x.toFixed(3))
  return {
    tag,
    samples,
    tris,
    extra: moving,
    weighted: count.slice(0, 4).join('/'),
    left: round(a.peak[0]),
    right: round(a.peak[1]),
    fan: round(a.peak[2]),
    tip: round(a.peak[3]),
    lag: round(a.during),
    rateError: round(error),
    speech: round(speech),
  }
}
for (const id of [0, 1, 2, 6, 7, 8, 9, 10, 17, 25, 26, 27, 28, 29]) {
  rows.push(verify(id, false))
  if ([0, 2, 6, 7, 8].includes(id)) rows.push(verify(id, true))
}
for (let i = 0; i < 16; i++) {
  const a = createResident(i)
  check(!a.body.pelvis.parent.skeleton.bones.some((b) => b.name === 'Left fringe'), 'unexpected far rig ' + i)
  a.dispose()
}
console.table(rows)
