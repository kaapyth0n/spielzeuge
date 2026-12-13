import assert from 'node:assert/strict'
import { createServer } from 'vite'
const server = await createServer({
  configFile: false,
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null },
})
const { Tide, fresh, readPort } = await server.ssrLoadModule('/src/dead-air/tide.ts')
const { sites, pt, stopFor } = await server.ssrLoadModule('/src/dead-air/port.ts')
const { berth } = await server.ssrLoadModule('/src/dead-air/port-reunion.ts')
const { calls, eventFor, callFrom, receiveCall } = await server.ssrLoadModule('/src/dead-air/port-stories.ts')
await server.close()
const input = { x: 0, z: 0, sprint: false }
function start(data = {}) {
  const p = { ...fresh(), ...data }
  const crew = {
    cash: 0,
    hero: 0,
    gear: [0, 0, 0],
    xp: 0,
    relations: [3, 3, 3, 3, 3, 3],
    sleeve: { scenes: Array.from({ length: 6 }, () => ({ heart: 0 })) },
  }
  return new Tide(p, crew, () => {})
}
assert.deepEqual(
  calls.map((c) => c.id),
  Array.from({ length: 31 }, (_, i) => i)
)
for (const cue of calls) for (const lang of ['ru', 'de', 'en']) assert(cue.line[lang].length > 12)
for (const id of [17, 22, 23]) {
  const g = start()
  const a = calls[id].person
  for (const heart of [0, 1, 2, 1]) {
    g.crew.sleeve.scenes[a].heart = heart
    for (const lang of ['ru', 'de', 'en'])
      assert.equal(callFrom(g, id).line[lang] === calls[id].line[lang], heart === 2)
  }
}
for (const id of [17, 22, 23])
  for (const heart of [0, 1, 2]) {
    const g = start()
    const a = calls[id].person
    g.crew.sleeve.scenes[a].heart = heart
    const line = callFrom(g, id)
    receiveCall(g, line)
    g.crew.sleeve.scenes[a].heart = heart === 2 ? 1 : 2
    assert.deepEqual(callFrom(g, id), line)
  }
const opener = start()
assert.equal(eventFor(opener).id, 30)
opener.p.inbox = 1 << 30
assert.notEqual(eventFor(opener)?.id, 30)
assert.equal(opener.p.heard, 0)
globalThis.localStorage = { getItem: () => JSON.stringify({ heard: 1 << 30, saved: 3 }) }
const legacy = readPort()
assert.equal(legacy.inbox, legacy.heard)
assert.equal(legacy.saved, 3)
assert.equal(legacy.landing, 0)
delete globalThis.localStorage
for (let r = 0; r < 64; r++) {
  const g = start({ power: 16 })
  const p = g.p
  for (const id of [1, 2, 0]) {
    const dest = (r >> (id * 2)) & 3
    const goal = dest === 2 ? berth : dest === 3 ? sites[stopFor[id]] : sites[3 + dest]
    p.x = goal.x
    p.z = goal.z
    if (dest === 3) {
      // Each transfer in isolation can use the one available train.
      p.below = true
      p.trainUsed = false
      p.train = id
      p.crossing = 10
      g.tick(1 / 60, input)
      p.below = false
    } else {
      p.berth = dest === 2 ? 1 : 0
      g.escort(id)
      p.van = [pt(p.x, p.z)]
      g.deposit(dest === 2 ? -1 : 3 + dest)
    }
    assert(p.saved & (1 << id), 'missing group ' + id + ' at ' + dest)
    assert.equal((p.landing >> (id * 2)) & 3, dest)
  }
  assert.equal(p.landing, r)
}
const g = start({ saved: 1, escort: 1 })
const recharge = g.pulsePeriod
g.p.favours = 1
assert.equal(g.pulsePeriod, recharge - 1)
g.p.escort = -1
assert.equal(g.pulsePeriod, recharge)
const rush = g.deliveryTime(0)
g.p.favours |= 2
assert.equal(g.deliveryTime(0), rush + 4)
const flood = [0, 4].map((favours) => {
  const q = start({ saved: 4, favours, below: true, x: -44, z: 15 })
  for (let i = 0; i < 60; i++) q.tick(1 / 60, input)
  return 100 - q.p.integrity
})
assert(flood[0] > 0 && Math.abs(flood[1] - 0.6 * flood[0]) < 0.001)
console.log(
  '31 call IDs in three languages, friendship branches, legacy log, 64 packed destinations and 3 favours passed'
)
