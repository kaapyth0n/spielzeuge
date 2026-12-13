// Four residents. Exercise their shared chart / 3D simulation without DOM,
// WebGL, storage or a renderer. The same Tide inputs drive all walks.
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({
  configFile: false,
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  cacheDir: 'tmp/dead-air/street-life-vite',
})
const load = (name) => server.ssrLoadModule('/src/dead-air/' + name + '.ts')
const { neighbours, neighbourNear, destinations, bases, readDaywalk } = await load('street-life')
const { rounds } = await load('street-rounds')
const { dist, open, route, sites } = await load('port')
const { fresh, Tide } = await load('tide')
const { patrolSight } = await load('port-patrol')
const { circulation } = await load('port-flow')
await server.close()

function game(snapshot = {}) {
  return new Tide(
    { ...fresh(), ...snapshot },
    { hero: 0, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(12).fill(0) },
    () => {}
  )
}
const wait = { x: 0, z: 0, sprint: false }
const dt = 1 / 30
const place = ({ x, z }) => ({ x, z })
const angle = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))

function valid(g) {
  assert.equal(readDaywalk(g.p.daywalk).length, 36, 'Inaccessible checkpoint at ' + g.p.clock)
}
function checkpoint(g) {
  const before = neighbours(g).map(({ x, z, yaw, choice, stop }) => ({ x, z, yaw, choice, stop }))
  const stored = JSON.parse(JSON.stringify(g.p))
  const restored = game(stored)
  assert.deepEqual(
    neighbours(restored).map(({ x, z, yaw, choice, stop }) => ({ x, z, yaw, choice, stop })),
    before
  )
  assert.equal(g.p.street, restored.p.street)
  return restored
}

// Watch for paths through a wall, fixed resident, gang or moving lane.
// Check the swept box of a van along every road, including all bends.
function geometry() {
  const gameWorld = game()
  const obstacles = [...sites.filter((s) => s.actor != null), ...gameWorld.battle.enemies]
  const lanes = new Set(circulation().cars.map((c) => c.road))
  const road = []
  for (const lane of lanes) {
    for (let s = 0; s < lane.length; s += 0.24) {
      const car = { progress: s }
      lane.sample(car)
      road.push(car)
    }
  }
  let clearance = Infinity
  for (const [id, r] of rounds.entries()) {
    for (const choice of [2, 3]) {
      const target = destinations[id][choice - 2]
      const spot = r.walk(r.stops[choice])
      assert.ok(open(target.x, target.z, false, 0.61))
      assert.ok(dist(target, spot) > 1.05 && dist(target, spot) < 2.4)
    }
    for (let s = 0; s <= r.length; s += 0.12) {
      const q = r.walk(s)
      assert.ok(open(q.x, q.z, false, 0.47))
      assert.ok(obstacles.every((site) => dist(q, site) > 0.78))
      for (const car of road) {
        const x = q.x - car.x,
          z = q.z - car.z
        if (Math.abs(x) > 5 || Math.abs(z) > 5) continue
        const side = Math.abs(x * car.dz - z * car.dx) - 1.36
        const front = Math.abs(x * car.dx + z * car.dz) - 2.55
        clearance = Math.min(clearance, Math.max(front, side))
      }
    }
  }
  assert.ok(clearance > 0.49)
  return +clearance.toFixed(2)
}

// With no UI open, take the indicated route towards the first shelter.
function meet() {
  const g = game()
  const path = route(g.p, sites[0], false)
  const people = neighbours(g)
  assert.deepEqual(
    people.map((n) => n.look),
    [16, 17, 18, 19]
  )
  assert.equal(neighbourNear(g), undefined)
  for (let i = 0; i < 180 && !neighbourNear(g); i++) {
    const q = path[0]
    const len = dist(g.p, q)
    if (len < 0.46) path.shift()
    g.tick(dt, { x: (q.x - g.p.x) / Math.max(0.5, len), z: (q.z - g.p.z) / Math.max(0.5, len), sprint: false })
    neighbours(g)
  }
  const who = neighbourNear(g)
  assert.equal(who?.id, 0)
  assert.ok(g.p.clock < 4)
  const met = +g.p.clock.toFixed(2)
  for (let i = 0; i < 60; i++) {
    g.tick(dt, wait)
    neighbours(g)
  }
  assert.ok(who.gaze)
  assert.ok(angle(who.yaw, Math.atan2(g.p.x - who.x, g.p.z - who.z)) < 0.1)
  assert.equal(who.pose, 'listen')
  for (const field of ['ride', 'below', 'room']) {
    g.p[field] = field === 'room' ? 7 : true
    assert.equal(neighbourNear(g), undefined)
    g.p[field] = field === 'room' ? 0 : false
  }
  assert.equal(neighbourNear(g), who)
  const saved = g.p.daywalk.slice()
  for (let i = 0; i < 30; i++) neighbours(g)
  assert.deepEqual(g.p.daywalk, saved, 'Extra chart reads moved a resident')
  for (const corrupt of [null, undefined, {}, saved.slice(1), [NaN, ...saved.slice(1)], [...saved.slice(0, -1), -10]]) {
    assert.deepEqual(readDaywalk(corrupt), [])
  }
  checkpoint(g)
  return met
}

// An actual walk to each moving target, re-routing once per second.
// After the first fifteen minutes all four must still be reachable.
function longWalk() {
  const g = game()
  const order = [0, 2, 1, 3]
  const visits = [0, 0, 0, 0],
    shifts = [0, 0, 0, 0],
    previous = []
  let path = [],
    index = 0,
    distance = 0,
    late = 0
  for (let t = 0; t < 30 * 1050; t++) {
    const who = neighbourNear(g)
    if (who?.id === order[index % 4]) {
      if (t >= 27000) late |= 1 << who.id
      visits[who.id]++
      index++
      path = []
    }
    if (!path.length || t % 30 === 0) path = route(g.p, neighbours(g)[order[index % 4]], false)
    const q = path[0]
    const step = dist(g.p, q)
    if (step < 0.46) path.shift()
    const old = place(g.p)
    g.tick(dt, { x: (q.x - old.x) / Math.max(0.5, step), z: (q.z - old.z) / Math.max(0.5, step), sprint: false })
    distance += dist(old, g.p)
    for (const n of neighbours(g)) {
      if (n.stop >= 0 && previous[n.id] !== n.stop) {
        shifts[n.id]++
        previous[n.id] = n.stop
      }
    }
    valid(g)
    assert.ok(!g.battle.active, 'The meeting route forced a fight')
  }
  assert.equal(late, 15)
  assert.ok(visits.every((v) => v >= 5) && shifts.every((v) => v >= 25))
  return { visits, shifts, metres: Math.round(distance) }
}

// Stationary player on a delivery line, and a pedestrian following
// through the bends. The change must survive saving mid-delivery.
function deliver(id, choice, a, radius, escort, reload) {
  const base = bases[id]
  let g = game({ x: base.x + radius * Math.sin(a), z: base.z + radius * Math.cos(a) })
  if (!open(g.p.x, g.p.z, false)) return
  let n = neighbours(g)[id]
  assert.equal(neighbourNear(g), n)
  const dest = destinations[id][choice - 2]
  const pos = place(n)
  g.p.street = 1 << (id * 2)
  neighbours(g)
  g.p.street = choice << (id * 2)
  neighbours(g)
  assert.deepEqual(place(n), pos, 'A choice teleported the worker')
  assert.equal(n.pose, 'hail')
  const path = rounds[id]
  const limit = Math.abs(path.stops[0] - path.stops[choice]) / path.speed + 12
  for (let i = 0; i < limit * 30 && n.stop !== choice; i++) {
    const before = place(n),
      yaw = n.yaw
    const gap = dist(n, g.p)
    const amount = escort ? Math.min(1, Math.max(0, gap - 2.1) * 2.5) / Math.max(0.01, gap) : 0
    g.tick(dt, { x: (n.x - g.p.x) * amount, z: (n.z - g.p.z) * amount, sprint: false })
    n = neighbours(g)[id]
    assert.ok(!g.battle.active)
    assert.ok(dist(n, before) <= dt * 2.59 && angle(n.yaw, yaw) <= dt * 4.41)
    assert.ok(dist(n, g.p) > 0.55)
    if (reload && i === Math.floor((limit - 12) * 13)) {
      g = checkpoint(g)
      n = neighbours(g)[id]
    }
    if (i % 20 === 0) valid(g)
  }
  assert.equal(n.stop, choice, 'Delivery failed for resident ' + id)
  assert.ok(dist(n, dest) < 2.65)
  if (escort) assert.equal(neighbourNear(g)?.id, id)
  for (let i = 0; i < 90; i++) {
    g.tick(dt, wait)
    neighbours(g)
  }
  assert.equal(n.stop, choice)
  assert.equal((g.p.fitted >> (id * 2)) & 3, choice)
  assert.ok(n.work, 'The player standing nearby interrupted a delivery')
  valid(g)
  return g.p.clock
}

// At a standstill, even a direct run through the worker's original
// position should allow time to see the player and step aside.
function pass(ride) {
  let count = 0,
    min = Infinity
  for (const base of bases)
    for (const sprint of [false, true])
      for (let i = 0; i < 16; i++) {
        const x = Math.sin((i * Math.PI) / 8),
          z = Math.cos((i * Math.PI) / 8)
        const radius = ride ? 12 : 6.2
        const g = game({ x: base.x - radius * x, z: base.z - radius * z, ride, yaw: (i * Math.PI) / 8 })
        if (!open(g.p.x, g.p.z, false)) continue
        const n = neighbours(g)[bases.indexOf(base)]
        let gap = Infinity,
          through = false
        for (let t = 0; t < 90; t++) {
          g.tick(dt, ride ? { x: 0, z: -1, sprint } : { x, z, sprint })
          neighbours(g)
          if (dist(g.p, base) < 0.55) through = true
          gap = Math.min(gap, dist(g.p, n))
        }
        if (!through) continue
        count++
        min = Math.min(min, gap)
        valid(g)
      }
  assert.ok(count >= 20 && min > 0.6)
  return { count, min: +min.toFixed(2) }
}

// A switch of district conditions should change the actual errands.
// Measure the actor's heading after push-off, including 180° departures.
function schedule(start) {
  const g = game(start)
  const order = []
  const people = neighbours(g)
  for (let i = 0; i < 30 * 90; i++) {
    const prev = people.map(place)
    g.p.clock += dt
    for (const n of neighbours(g)) {
      if (n.stop > 0 && !order[n.id]) order[n.id] = n.stop
      const q = prev[n.id]
      if (n.pace > 0.3) assert.ok(angle(Math.atan2(n.x - q.x, n.z - q.z), n.yaw) < 1.45, 'Backwards stride')
    }
  }
  return order
}
assert.deepEqual(schedule({}), [1, 1, 1, 1])
assert.deepEqual(schedule({ clock: 320, power: 16, saved: 4, victory: 1 }), [2, 3, 2, 3])

// Reassign the lamp. The first job must stay live while Asya is carrying
// the replacement through the narrow passage in front of the Works.
function redirect() {
  const g = game({ street: 2 })
  const n = neighbours(g)[0]
  for (let i = 0; i < 900 && g.p.fitted !== 2; i++) g.tick(dt, wait)
  assert.equal(g.p.fitted, 2)
  g.p.tried = 2
  g.p.street = 3
  for (let i = 0; i < 900 && n.x > -29; i++) g.tick(dt, wait)
  assert.equal(g.p.fitted, 2)
  const spot = rounds[0].walk(rounds[0].stops[2] + 5.2)
  // Simulate resuming a player checkpoint standing directly in the way.
  const resumed = game({ ...JSON.parse(JSON.stringify(g.p)), ...spot })
  const courier = neighbours(resumed)[0]
  assert.equal(neighbourNear(resumed), courier)
  for (let i = 0; i < 900 && resumed.p.fitted !== 3; i++) {
    assert.equal(resumed.p.tried, 2)
    assert.equal(resumed.p.fitted, 2)
    resumed.tick(dt, wait)
    assert.ok(dist(resumed.p, courier) > 0.48)
    valid(resumed)
  }
  assert.equal(courier.stop, 3)
  assert.equal(resumed.p.fitted, 3)
  assert.equal(resumed.p.tried, 0)
}
redirect()

const summary = { vanMargin: geometry(), firstTalk: meet(), walk: longWalk(), onFoot: pass(false), riding: pass(true) }
let deliveries = 0,
  longest = 0
for (const [id] of bases.entries())
  for (const choice of [2, 3])
    for (const escort of [false, true]) {
      let count = 0
      for (const radius of [1.4, 2.4])
        for (let i = 0; i < 8; i++) {
          const time = deliver(id, choice, (i * Math.PI) / 4, radius, escort, count === 0)
          if (!time) continue
          count++
          longest = Math.max(longest, time)
        }
      assert.ok(count >= 5)
      deliveries += count
    }
console.log({ ...summary, deliveries, longest: +longest.toFixed(2) })

// On the same starting clocks and controller inputs as the patrol test,
// actually try to hand the eleven passengers over to the bus on arrival.
// Light changes the pace of the group, not player speed or drone damage.
function bus(clock, lamp, sprint, regroup, pulse) {
  const g = game({ ...place(sites[0]), clock, street: lamp, fitted: lamp })
  const p = g.p,
    target = sites[3],
    path = route(p, target, g.bridge)
  let index = 0,
    waiting = 0,
    largest = 0,
    hit = false
  g.escort(0)
  while (dist(p, target) > 1.24) {
    assert.ok(p.clock - clock < 30 && p.escort === 0)
    while (index + 1 < path.length && dist(p, path[index]) < 0.81) index++
    const q = path[index],
      gap = dist(p, q)
    const guard = g.patrol.threat
    if (pulse && guard && !g.cooldown && guard.alert > 0.62 && dist(guard, p) < g.radius - 0.7 && patrolSight(p, guard))
      g.pulse()
    if (regroup && g.range > 7) {
      g.tick(dt, wait)
      waiting += dt
    } else {
      g.tick(dt, { x: (q.x - p.x) / gap, z: (q.z - p.z) / gap, sprint })
    }
    largest = Math.max(largest, g.range)
    if (p.integrity < 100) hit = true
  }
  assert.equal(p.tried & 3, lamp)
  const result = {
    seconds: p.clock - clock,
    wait: waiting,
    peak: largest,
    tail: dist(target, g.tail),
    clean: Number(!hit),
  }
  g.deposit(3)
  const instant = p.saved & 1
  if (!instant) {
    for (let i = 0; i < 150; i++) g.tick(dt, wait)
    g.deposit(3)
  }
  assert.equal(p.saved & 1, 1)
  return { ...result, instant }
}
function lights() {
  const rows = []
  for (const [mode, sprint, regroup, pulse] of [
    ['walk', false, false, false],
    ['walk + pulse', false, true, true],
    ['run', true, false, false],
    ['run + wait', true, true, false],
    ['run + wait + pulse', true, true, true],
  ]) {
    const pair = []
    for (const lamp of [0, 2]) {
      const total = { seconds: 0, wait: 0, peak: 0, tail: 0, clean: 0, instant: 0 }
      for (let i = 0; i < 24; i++) {
        const result = bus(Math.floor((i * 460) / 24), lamp, sprint, regroup, pulse)
        for (const k in total) total[k] += result[k]
      }
      for (const k of ['seconds', 'wait', 'peak', 'tail']) total[k] = +(total[k] / 24).toFixed(2)
      if (pulse) assert.equal(total.clean, 24)
      pair.push(total)
      rows.push({ mode, light: !!lamp, ...total })
    }
    const [dark, lit] = pair
    if (!sprint) assert.ok(lit.tail < dark.tail - 3)
    else if (regroup) assert.ok(lit.wait < dark.wait - 2 && lit.seconds < dark.seconds - 2)
    else {
      assert.equal(dark.instant, 0)
      assert.equal(lit.instant, 24)
      assert.ok(lit.tail < dark.tail - 8)
    }
  }
  console.table(rows)
}
lights()
