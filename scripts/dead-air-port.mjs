// A field playtest with fixed input timing. It uses the same rules as the live port.
// No teleports between checkpoints in the gameplay paths.
import assert from 'node:assert/strict'
import { createServer } from 'vite'
const v = await createServer({ logLevel: 'error', server: { middlewareMode: true, hmr: false, watch: null } })
const { Tide, fresh, cells, bit, rescued, readPort, PORT_SAVE } = await v.ssrLoadModule('/src/dead-air/tide.ts')
const { sites, dist, open, route, tunnel, pt, lineOfSight, clamp } = await v.ssrLoadModule('/src/dead-air/port.ts')
const { parking } = await v.ssrLoadModule('/src/dead-air/port-parking.ts')
const { circulation } = await v.ssrLoadModule('/src/dead-air/port-flow.ts')
await v.close()
function test(offset = 0) {
  const p = fresh()
  p.clock = offset
  const events = []
  const g = new Tide(p, { gear: [0, 0, 0], hero: 0, relations: [0, 0, 0, 0, 0, 0], xp: 0, cash: 0 }, (e) =>
    events.push(e.message.en)
  )
  function idle(ticks) {
    for (let i = 0; i < ticks; i++) g.tick(1 / 30, { x: 0, z: 0, sprint: false })
  }
  function go(id, options = {}) {
    const q = sites[id]
    const path = route(p, q, g.bridge, p.below)
    let i = 0,
      time = p.clock,
      health = p.integrity
    while (dist(p, q) > 1.65 && p.clock - time < 65) {
      while (i < path.length - 1 && dist(path[i], p) < 0.81) i++
      const t = path[i],
        d = dist(p, t)
      if (
        !p.below &&
        options.pulse &&
        g.guards.some((guard) => guard.stun === 0 && dist(guard, p) < g.radius - 1 && lineOfSight(guard, p))
      )
        g.pulse()
      if (options.wait && g.range > 7) idle(1)
      else {
        const dx = (t.x - p.x) / d,
          dz = (t.z - p.z) / d
        const c = Math.cos(p.bearing),
          s = Math.sin(p.bearing)
        g.tick(1 / 30, { x: c * dx + s * dz, z: c * dz - s * dx, sprint: options.fast })
      }
      health = Math.min(p.integrity, health)
      if (events.at(-1)?.startsWith('Signal lost')) break
    }
    if (options.wait) idle(45)
    return { id, time: Math.round(p.clock - time), distance: dist(p, q), health, range: g.range }
  }
  function reach(id) {
    const stats = go(id, { pulse: true, wait: true })
    assert.equal(g.nearest(), id, JSON.stringify({ stats, at: [p.x, p.z], events }))
  }
  return { g, p, events, go, idle, reach }
}
// All occupied service bays must accept a pre-traffic save, including its
// last evacuation breadcrumbs, without dropping the player's progress.
for (const spot of parking) {
  const prior = {
    ...fresh(),
    ...pt(spot.x, spot.z),
    saved: 3,
    found: 1 << 14,
    power: 32,
    escort: 2,
    van: [pt(spot.x, spot.z)],
  }
  globalThis.localStorage = { getItem: () => JSON.stringify(prior) }
  const moved = readPort()
  assert.equal(moved.saved, 3)
  assert.equal(moved.escort, 2)
  assert.equal(moved.found, 1 << 14)
  for (const q of [moved, moved.van[0]]) {
    assert.ok(open(q.x, q.z, true), JSON.stringify({ spot, q }))
    assert.ok(dist(q, spot) < 3)
  }
  delete globalThis.localStorage
}
{
  const { p, g } = test()
  const traffic = circulation()
  traffic.reset(p, false)
  g.trafficFree = (x, z) => traffic.free(x, z, p, p.ride)
  for (let i = 0; i < 210; i++) {
    g.tick(1 / 60, { x: 0, z: -1, sprint: false })
    traffic.advance(p.clock, 1 / 60, [p], p.ride)
  }
  assert.ok(p.z < 44, 'The first zebra must be reachable on foot')
  const car = traffic.cars[0]
  Object.assign(p, pt(car.x, car.z))
  traffic.reset(p, false)
  assert.ok(car.hidden, 'Traffic may not spawn on a checkpoint')
}
for (const [id, s] of sites.entries()) {
  assert.ok(id < 23 || id >= 28 ? open(s.x, s.z, false) : tunnel(s.x, s.z), 'blocked site ' + id)
  if (id < 23) test().reach(id)
}
for (let id = 0; id < 6; id++) {
  const { g, p, reach } = test()
  g.crew.hero = (id + 1) % 3
  g.stroll(id)
  assert.equal(p.out, id)
  assert.ok(g.visible(id + 28))
  reach(id + 28)
  g.remember(id % 2)
  assert.equal(p.out, -1)
  assert.equal(g.crew.relations[id], 1)
  assert.equal(p.reserve, id % 2)
  assert.equal(g.crew.cash, id % 2 ? 0 : 150)
  g.stroll(id)
  assert.equal(p.out, -1)
}
for (const direction of [1, -1]) {
  const { g, p } = test()
  g.switch(5)
  Object.assign(p, { x: -3, z: direction * 7.18, saved: 3 })
  assert.equal(g.nearest(), direction === 1 ? 5 : 12)
  g.switch(g.nearest())
  assert.ok(g.bridge, 'cannot retract the crossing under your own feet')
  globalThis.localStorage = { getItem: () => JSON.stringify(p) }
  assert.deepEqual(readPort(), p)
  delete globalThis.localStorage
}
for (const x of [-44, 44]) {
  assert.ok(open(x, 0, false))
  assert.ok(!open(0, 0, false))
  assert.ok(open(0, 0, true))
}
assert.equal(tunnel(17, 17), false)
assert.equal(tunnel(-44, 32), true)
const routes = []
for (const mode of ['walk', 'sprint', 'pulse + regroup', 'powered + regroup']) {
  for (let id = 0; id < 3; id++) {
    const runs = []
    for (let i = 0; i < 24; i++) {
      const { g, p, go, events, idle } = test(i * 3)
      Object.assign(p, pt(sites[id].x, sites[id].z))
      const active = mode.startsWith('powered')
      if (active) g.switch(6)
      g.escort(id)
      const stats = go(3, { fast: mode === 'sprint', pulse: mode.includes('regroup'), wait: mode.includes('regroup') })
      idle(75)
      if (p.escort >= 0) g.deposit(3)
      runs.push({
        saved: p.saved,
        health: stats.health,
        hits: events.filter((e) => e.startsWith('Signal dropping')).length,
      })
    }
    const won = runs.filter((r) => r.saved).length
    routes.push({ mode, shelter: id + 1, won, attempts: runs.length, hits: runs.reduce((a, b) => a + b.hits, 0) })
  }
}
console.table(routes)
assert.equal(routes[6].won, 24)
for (const i of [1, 2]) {
  assert.ok(routes[i].won < routes[6 + i].won, 'mindless walk should lose to active defence')
  assert.ok(routes[9 + i].won >= routes[6 + i].won, 'jammer should help')
}
{
  const { p, g, reach } = test()
  reach(0)
  g.escort(0)
  assert.equal(cells(p), 1)
  reach(3)
  g.deposit(3)
  assert.equal(rescued(p), 11)
  assert.equal(cells(p), 2)
  assert.equal(g.crew.xp, 240)
  assert.equal(g.crew.cash, 150)
  reach(7)
  assert.equal(p.saved, 1)
}
{
  const { p, g } = test()
  g.switch(4)
  g.switch(5)
  assert.equal(cells(p), 0)
  g.switch(6)
  assert.ok(!g.active(6))
  g.switch(5)
  g.switch(6)
  assert.ok(g.active(6))
  g.win(8)
  g.win(8)
  assert.equal(cells(p), 1)
  g.win(0)
  assert.ok(bit(p.cleared, 0))
}
for (const mode of [1, 3]) {
  const { g, p, reach, idle } = test()
  reach(19)
  g.cross(19)
  assert.equal(p.below, true)
  const dryStart = () => {
    const remaining = (6 - (p.clock % 24) + 24) % 24
    if (remaining > 0) idle(Math.ceil(remaining * 30))
  }
  dryStart()
  reach(23)
  g.switch(23)
  dryStart()
  reach(26)
  dryStart()
  reach(25)
  g.switch(25)
  assert.equal(g.circuit, 2)
  dryStart()
  reach(26)
  g.dispatch(mode)
  if (mode === 1) {
    assert.equal(p.train, 1)
    reach(23)
    reach(21)
    assert.ok(p.trainUsed)
    assert.equal(rescued(p), 14)
  } else {
    assert.ok(p.drained)
    assert.equal(g.swell, 0)
    g.dispatch(2)
    assert.equal(p.train, -1)
    reach(25)
    reach(21)
  }
  g.cross(21)
  assert.equal(p.below, false)
  globalThis.localStorage = { getItem: (key) => (key === PORT_SAVE ? JSON.stringify(p) : null) }
  assert.deepEqual(readPort(), p)
  delete globalThis.localStorage
}
{
  const { g, p, reach, idle } = test()
  reach(9)
  g.delivery(0)
  idle(52 * 30)
  assert.equal(p.job, -1)
  assert.equal(p.reserve, 0)
  g.discover(14)
  g.discover(14)
  assert.equal(g.crew.cash, 40)
  g.discover(17)
  g.discover(18)
  assert.equal(cells(p), 4)
}
console.log('Port routes, battery transfers, escort, ghost train, permanent drainage and persistence passed')

// A complete save from spawn. Follow the first group on foot, send the train
// to the dock, light the clinic and return to broadcast with all three echoes.
{
  const { g, p, reach, idle } = test()
  function step(id) {
    if (p.below) {
      const until = (6 - (p.clock % 24) + 24) % 24
      idle(Math.ceil(until * 30))
    }
    reach(id)
  }
  step(0)
  g.escort(0)
  step(3)
  g.deposit(3)
  assert.equal(rescued(p), 11)
  step(14)
  g.discover(14)
  step(19)
  g.cross(19)
  step(27)
  g.discover(27)
  assert.equal(p.reserve, 1)
  step(19)
  step(23)
  g.switch(23)
  step(26)
  step(25)
  g.switch(25)
  step(26)
  g.dispatch(2)
  reach(25)
  reach(22)
  assert.equal(rescued(p), 28)
  assert.ok(p.trainUsed)
  g.cross(22)
  step(6)
  g.switch(6)
  assert.ok(g.active(6))
  step(15)
  g.discover(15)
  step(22)
  g.cross(22)
  step(25)
  g.switch(25)
  step(26)
  step(23)
  g.switch(23)
  step(21)
  g.cross(21)
  step(4)
  g.switch(4)
  step(1)
  g.escort(1)
  step(4)
  g.deposit(4)
  assert.equal(rescued(p), 42)
  step(16)
  g.discover(16)
  step(21)
  g.cross(21)
  step(23)
  step(19)
  g.cross(19)
  step(7)
  assert.equal((p.found >> 14) & 7, 7)
  assert.equal(p.cleared, 0)
  console.log('All 42 residents and all recordings in a continuous playthrough. No arcade games entered.')
}

for (let job = 0; job < 3; job++) {
  let runs = []
  for (let n = 0; n < 10; n++) {
    const p = { ...fresh(), ...pt(-31, 39), clock: n * 4 }
    const g = new Tide(p, { gear: [0, 0, 0], hero: 0, relations: [0, 0, 0, 0, 0, 0], xp: 0, cash: 0 }, (e) => {})
    g.delivery(job)
    g.ride()
    let crashes = 0,
      max = -1
    let last = [],
      i = 0
    while (p.job >= 0) {
      const q = sites[g.destination]
      if (p.moves !== max) {
        max = p.moves
        i = 0
        last = route(p, q, g.bridge)
      }
      while (i < last.length - 1 && dist(last[i], p) < 2.1) i++
      const a = last[i],
        b = last[Math.min(i + 2, last.length - 1)]
      const angle = Math.atan2(a.x - p.x, a.z - p.z) - p.yaw
      const d = Math.atan2(Math.sin(angle), Math.cos(angle))
      const diff = Math.atan2(b.x - p.x, b.z - p.z) - p.yaw
      const twist = Math.abs(Math.atan2(Math.sin(diff), Math.cos(diff)))
      const throttle = Math.abs(d) > 0.9 ? 0 : twist > 0.55 ? 0.33 : 1
      if (g.guards.some((guard) => guard.stun === 0 && dist(guard, p) < g.radius - 1)) g.pulse()
      const pre = g.impact
      g.tick(1 / 30, { x: clamp(-d * 4, -1, 1), z: -throttle, sprint: Math.abs(d) < 0.15 && twist < 0.17 })
      if (pre < g.impact) crashes++
    }
    runs.push([p.packages ? 'WIN' : 'loss', max, Math.round(p.seconds), crashes, Math.round(p.x), Math.round(p.z)])
  }
  assert.ok(
    runs.some((r) => r[0] === 'WIN'),
    'undeliverable route ' + job
  )
  console.log('Courier route', job + 1, 'completed', runs.filter((r) => r[0] === 'WIN').length, 'of 10 runs')
}
