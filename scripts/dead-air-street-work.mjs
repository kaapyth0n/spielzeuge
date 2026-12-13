import { createServer } from 'vite'
import assert from 'node:assert/strict'
const server = await createServer({
  configFile: false,
  cacheDir: 'tmp/vite-daywalk',
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null },
})
const load = async (file) => server.ssrLoadModule('/src/dead-air/' + file + '.ts')
const { Tide, fresh, readPort } = await load('tide')
const { open, dist, pt } = await load('port')
const { neighbours, neighbourNear, destinations, bases } = await load('street-life')
const { plan, choose, ready, installSite, stationEffects, lightHere } = await load('street-work')
const { floatAt } = await load('port-leap')
await server.close()

const start = (data = {}) =>
  new Tide(
    Object.assign(fresh(), data),
    { hero: 0, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) },
    () => {}
  )
const still = { x: 0, z: 0, jump: false, sprint: false }
function loadSave(saved) {
  const text = JSON.stringify(saved)
  global.localStorage = { getItem: () => text }
  const p = readPort()
  assert.equal(p.clock, saved.clock)
  return p
}
const readings = []
for (let id = 0; id < 4; id++) {
  for (const initial of [2, 3]) {
    const q = bases[id]
    const g = start({ x: q.x, z: q.z + 0.85, target: 7 })
    assert.equal(neighbourNear(g)?.id, id)
    let live = g
    for (const goal of [initial, 5 - initial]) {
      const p = live.p
      const previously = plan(p.fitted, id)
      p.street = choose(p.street, id, goal)
      const site = destinations[id][goal - 2]
      assert(open(site.x, site.z, live.bridge, 0.3), 'outside map ' + id + ' ' + goal)
      const at = p.clock
      let arrivals = 0
      // Round trip includes a mid-walk save, with the player away on a different road.
      for (let i = 0; i < 60 * 70; i++) {
        const n = neighbours(live)[id]
        const old = { x: n.x, z: n.z }
        if (i === 14) Object.assign(live.p, { x: 0, z: 58 })
        live.tick(1 / 60, still)
        const now = neighbours(live)[id]
        assert(dist(old, now) < 0.072, 'teleport id ' + id)
        if (i === 65) {
          const back = start(loadSave(live.p))
          assert.deepEqual(back.p.daywalk, live.p.daywalk)
          assert(dist(neighbours(back)[id], now) < 0.001)
          live = back
        }
        if (ready(live.p, id)) {
          assert(dist(now, site) < 2.65)
          assert.equal(now.stop, goal)
          assert.deepEqual(installSite(live.p, id), site)
          assert.equal(live.p.target, 7)
          assert.equal(plan(live.p.tried, id), 0)
          readings.push([id, previously, goal, +(live.p.clock - at).toFixed(2)])
          arrivals++
          break
        }
        assert.equal(plan(live.p.fitted, id), previously)
      }
      assert.equal(arrivals, 1, 'missed arrival ' + id + ' ' + goal)
      const checkpoint = loadSave(live.p)
      assert(ready(checkpoint, id))
      const n = neighbours(live)[id]
      Object.assign(live.p, { x: n.x, z: n.z })
      assert.equal(neighbourNear(live)?.id, id)
    }
  }
}
console.log('arrivals id,from,to,seconds', JSON.stringify(readings))
for (const [choice, sign] of [
  [2, -1],
  [3, 1],
]) {
  const packed = Array.from({ length: 4 }, (_, i) => i).reduce((v, i) => choose(v, i, choice), 0)
  const g = start({ fitted: packed, street: packed, integrity: 11 })
  const p = g.p
  const kit = installSite(p, 1)
  Object.assign(p, pt(kit.x, kit.z + 0.94))
  for (let i = 0; i < 180; i++) g.tick(1 / 60, still)
  assert.equal(p.integrity, 100, 'no aid ' + choice)
  assert.equal(plan(p.tried, 1), choice)
  const kitchen = installSite(p, 2)
  Object.assign(p, pt(kitchen.x + 0.62, kitchen.z + 0.82))
  g.exhaustion = true
  g.stamina = 0
  g.tick(1 / 60, still)
  assert.equal(g.tea, 30)
  assert.equal(plan(p.tried, 2), choice)
  assert.equal(g.stamina, 100)
  Object.assign(p, { x: 0, z: 58 })
  for (let i = 0; i < 600; i++) {
    g.tick(1 / 60, { ...still, sprint: true, x: i % 120 < 60 ? 1 : -1 })
    assert.equal(g.stamina, 100)
  }
  assert.ok(g.tea > 19.99 && g.tea < 20.01)
  assert.equal(lightHere({ ...p, x: -44, z: 26, below: true }), choice === 3)
  assert.equal(lightHere({ ...p, x: -18, z: 48 }), choice === 2)
  const east = [],
    west = []
  for (let i = 0; i < 500; i++) {
    const t = i * 0.05
    west.push(floatAt(4, t, p).x)
    east.push(floatAt(7, t, p).submerged)
    assert.deepEqual(floatAt(1, t, p), floatAt(1, t), 'unrelated lane')
  }
  const range = Math.max(...west) - Math.min(...west)
  assert.equal(range === 0, sign === -1)
  assert.equal(east.includes(true), sign === -1)
  if (sign === -1) assert(range < 0.01)
  else assert(range > 4.7)
  const saved = loadSave(p)
  assert.equal(saved.fitted, packed)
  console.log('choice', choice, 'west sway m', +range.toFixed(2), 'submerged', east.filter(Boolean).length + '/500')
}
for (const mask of [0, 2]) {
  const g = start({ listensOnFoot: mask, integrity: 10, x: -31, z: -40 })
  for (let i = 0; i < 120; i++) stationEffects(g, 1 / 60)
  assert.equal(g.p.integrity, mask ? 100 : 10)
}
const old = loadSave({ clock: 707, x: 0, z: 58, saved: 3 })
assert.equal(old.saved, 3)
assert.equal(old.fitted, 0)
assert.equal(old.street, 0)
const malformed = loadSave({ ...old, daywalk: [{}, 7], fitted: 'b', street: 276, tried: -1, listensOnFoot: 'bad' })
assert.deepEqual(malformed.daywalk, [])
for (const key of ['street', 'fitted', 'tried', 'listensOnFoot']) assert.equal(malformed[key], 0)
console.log('All 16 arrivals/redirects, mid-walk saves, equipment and both directions, clinic and migration checked')
