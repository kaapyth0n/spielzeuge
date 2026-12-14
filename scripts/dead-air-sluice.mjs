import assert from 'node:assert/strict'
import { createServer } from 'vite'
const server = await createServer({
  configFile: false,
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null },
})
const { Tide, fresh, readPort } = await server.ssrLoadModule('/src/dead-air/tide.ts')
const { grates, undertow, beat, nearGrate, tapGrate, advanceGrate } = await server.ssrLoadModule(
  '/src/dead-air/undertow.ts'
)
await server.close()

function run(data = {}) {
  const crew = { cash: 0, hero: 0, gear: [0, 0, 0], xp: 0, relations: [0, 0, 0, 0, 0, 0] }
  return new Tide({ ...fresh(), ...data }, crew, () => {})
}
const input = { x: 0, z: 0, sprint: false }
function frame(g, ms) {
  for (let left = ms; left > 1e-6; left -= 1000 / 60) {
    g.tick(Math.min(left * 0.001, 1 / 60), input)
    advanceGrate(g)
  }
}
for (const v of [undefined, -7, 789, 3.1, {}, true, '7', 0, 1, 2, 3, 4, 5, 6, 7]) {
  globalThis.localStorage = { getItem: () => JSON.stringify({ clock: 91, sluice: v }) }
  const p = readPort()
  assert.equal(p.clock, 91)
  assert.equal(p.sluice, Number.isInteger(v) && v >= 0 && v <= 7 ? v : 0)
}
delete globalThis.localStorage
const orders = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
]
let runs = 0
for (const order of orders)
  for (const ms of [-230, -120, 0, 120, 230]) {
    const g = run()
    assert.equal(nearGrate(g), -1)
    for (const i of order) {
      Object.assign(g.p, grates[i])
      assert.equal(nearGrate(g), i)
      assert.equal(tapGrate(g), 'start')
      assert.equal(tapGrate(g), 'rest')
      frame(g, beat(g).target * 1000 + ms)
      assert.ok(beat(g).ready)
      assert.equal(tapGrate(g), 'answer')
      assert.equal(nearGrate(g), -1)
      assert.equal(tapGrate(g), undefined)
    }
    assert.equal(g.p.sluice, 7)
    assert.equal(g.p.synchrony, 7)
    g.p.below = true
    g.p.power = (1 << 23) | (1 << 24)
    g.dispatch(0)
    assert.equal(g.p.crossing, 32)
    assert.equal(g.p.target, 0)
    assert.equal(g.p.saved, 0)
    assert.equal(g.p.jams, 0)
    assert.equal(g.crew.xp, 60)
    runs++
  }
const auto = run()
for (const [i, q] of grates.entries()) {
  Object.assign(auto.p, q)
  frame(auto, 3200)
  assert.equal(auto.p.sluice, (2 << i) - 1)
  assert.equal(auto.p.synchrony, 0)
}
auto.p.below = true
auto.p.power = (1 << 23) | (1 << 24)
auto.dispatch(0)
assert.equal(auto.p.crossing, 29)
const g = run(grates[2])
tapGrate(g)
frame(g, 450)
assert.equal(tapGrate(g), 'early')
frame(g, 840)
assert.ok(beat(g).retry)
frame(g, beat(g).target * 1000 + 303)
assert.equal(tapGrate(g), 'answer')
assert.equal(g.p.sluice, 4)
Object.assign(g.p, grates[0], { x: 1.55 })
tapGrate(g)
frame(g, 2310)
assert.ok(beat(g).retry)
g.p.x = 6
advanceGrate(g)
assert.equal(undertow(g).index, -1)
assert.equal(g.p.sluice, 4)
for (const field of [{ ride: true }, { below: true }, { escort: 0 }, { job: 0 }, { room: 7 }, { train: 0 }])
  assert.equal(nearGrate(run({ ...grates[0], ...field })), -1)

// Compare real damage in the same flooded tile. The response protects the tail
// too, is available once per surge, and leaves both endings open.
const damage = []
for (const sluice of [0, 7]) {
  const sim = run({ x: -44, z: 19, below: true, clock: 22, sluice })
  assert.ok(sim.inWater && sim.swell > 0.58)
  sim.pulse()
  frame(sim, 4200)
  damage.push(100 - sim.p.integrity)
  if (sluice === 7) {
    assert.equal(sim.p.integrity, 100)
    frame(sim, 500)
    const prev = sim.airPocket
    sim.cooldown = 0
    sim.pulse()
    assert.equal(sim.airPocket, prev)
    assert.ok(sim.p.integrity < 100)
    sim.p.clock += 24
    sim.cooldown = 0
    sim.pulse()
    assert.ok(sim.airPocket > prev)
  }
}
assert.ok(damage[0] > 50)
console.log(runs, 'orders/rhythm offsets. Reload, misses, interruption, surge lock, real damage before/after', damage)
