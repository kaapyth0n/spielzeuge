// Fixed input traces against the real Tide, route planner and all 42 vehicles.
// This is a clearance and playability regression, not a human win-rate estimate.
import assert from 'node:assert/strict'
import { createServer } from 'vite'
const vite = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: { middlewareMode: true, watch: null, hmr: false, ws: false },
})
const load = (name) => vite.ssrLoadModule('/src/dead-air/' + name + '.ts')
const { circulation } = await load('port-flow')
const { parking } = await load('port-parking')
const { obstacles, dist, sites, route, clamp } = await load('port')
const { Tide, fresh } = await load('tide')
const { courierHint } = await load('courier')
const { carShell } = await load('port-cars')
const { stepAside, roomForBike } = await load('port-chassis')
await vite.close()
let steps = 0
for (const site of sites.filter((s) => s.actor !== undefined)) {
  for (let n = 0; n < 48; n++) {
    const yaw = (n * Math.PI) / 24
    if (!roomForBike(site.x, site.z, yaw, true)) continue
    const p = { ...site, yaw }
    const spot = stepAside(site, site, p, true)
    assert.ok(dist(spot, site) > 1, 'park on top of ' + site.x + ' ' + site.z + ' ' + n)
    assert.deepEqual(stepAside(site, spot, p, true), spot)
    steps++
  }
}
assert.ok(steps > 0)
console.log(steps, 'parked bike angles clear of stallholders')

const dt = 1 / 30
const idle = { x: 0, z: 0, sprint: false }
const sprint = { x: 0, z: -1, sprint: true }
const back = { x: 0, z: 1, sprint: false }

function start(x = 0, z = 58, bearing = 0) {
  const p = { ...fresh(), x, z, bearing }
  const notices = []
  const g = new Tide(p, { gear: [0, 0, 0], hero: 0, relations: [0, 0, 0, 0, 0, 0], xp: 0, cash: 0 }, (e) =>
    notices.push(e)
  )
  return { p, g, notices }
}
// Use actual mesh extents with the wheels included and the rendered yaw,
// not the circuit tangent. Do not query the collision routine under test.
const bounds = Array.from({ length: 6 }, (_, kind) => {
  const geometry = carShell(kind)
  geometry.computeBoundingBox()
  const { min, max } = geometry.boundingBox
  return { a: Math.max(-min.x, max.x), b: Math.max(-min.z, max.z, 1.26) }
})
function body(q, kind = q.kind) {
  return { x: q.x, z: q.z, dx: Math.sin(q.yaw), dz: Math.cos(q.yaw), ...bounds[kind] }
}
function gap(u, v) {
  const x = u.x - v.x,
    z = u.z - v.z
  const f = Math.abs(u.dx * v.dx + u.dz * v.dz),
    s = Math.abs(u.dx * v.dz - u.dz * v.dx)
  return Math.max(
    Math.abs(x * u.dx + z * u.dz) - u.b - v.b * f - v.a * s,
    Math.abs(x * u.dz - z * u.dx) - u.a - v.a * f - v.b * s,
    Math.abs(x * v.dx + z * v.dz) - v.b - u.b * f - u.a * s,
    Math.abs(x * v.dz - z * v.dx) - v.a - u.a * f - u.b * s
  )
}
const solids = obstacles.map((o) => ({ ...o, dx: 0, dz: 1 }))
function checkRoad(actor) {
  for (const q of solids) {
    if (Math.abs(actor.x - q.x) > q.a + 2.5 || Math.abs(actor.z - q.z) > q.b + 2.5) continue
    assert(gap(actor, q) >= -1e-4, 'parked vehicle or street furniture penetration')
  }
}
function attach(g, offset = 0) {
  const p = g.p
  const f = circulation()
  let t = 0
  while (t < offset) {
    t += dt
    f.advance(t, dt, [{ x: 0, z: 58 }], false)
  }
  p.clock = offset
  f.reset(p, p.ride, p.yaw)
  g.trafficFree = Object.assign((x, z, yaw) => f.free(x, z, p, p.ride || yaw !== undefined, yaw ?? p.yaw), {
    contact: f.contact,
  })
  return {
    f,
    frame(keys) {
      t += dt
      g.tick(dt, keys)
      f.advance(t, dt, [p], p.ride, p.yaw)
    },
  }
}

// Controlled comparison, two minutes in the opening district at 30 Hz.
{
  const f = circulation(),
    people = [{ x: 0, z: 58 }]
  const speeds = f.cars.map((c) => c.speed)
  let harsh = 0,
    peak = 0,
    total = 0
  for (let n = 0; n < 3600; n++) {
    f.advance((n + 1) * dt, dt, people, false)
    const cars = f.cars.map((c) => body(c))
    for (const [i, c] of f.cars.entries()) {
      const deceleration = (speeds[i] - c.speed) / dt
      peak = Math.max(peak, deceleration)
      if (deceleration > 10.01) harsh++
      total += c.speed
      speeds[i] = c.speed
      const u = cars[i]
      checkRoad(u)
      for (let j = 0; j < i; j++) {
        const v = cars[j]
        if (Math.abs(u.x - v.x) < 5 && Math.abs(u.z - v.z) < 5) assert(gap(u, v) >= -1e-4, 'intersecting cars')
      }
    }
  }
  const moving = total / f.cars.length / 3600
  console.log('120s, 42 cars, average speed, peak braking, hard stops', moving, peak, harsh)
  assert(moving > 4.5)
  assert.equal(harsh, 0)
}

// Never bury a wheel in a bay. Use reverse to get out, including the
// physical opposite steering direction below walking speed.
for (const slot of parking) {
  const { p, g } = start(slot.x, slot.z - Math.sign(slot.z) * 9, slot.z > 0 ? Math.PI : 0)
  g.ride()
  for (let n = 0; n < 60; n++) {
    g.tick(dt, sprint)
    if (!p.ride) break
    checkRoad(body(p, 3))
    assert(gap(body(p, 3), body(slot, slot.kind === 3 ? 5 : slot.kind)) >= -1e-4)
  }
  if (!p.ride) continue
  assert(g.reverseHint)
  const roll = g.roll,
    angle = p.yaw
  for (let n = 0; n < 12; n++) g.tick(dt, back)
  assert(!g.reverseHint && g.roll < roll)
  g.tick(dt, { ...back, x: 1 })
  assert(p.yaw > angle)
}
for (const ride of [true, false]) {
  let wait = 0
  for (let i = 0; i < 36; i++) {
    const { p, g } = start()
    if (ride) g.ride()
    const { frame } = attach(g, i / 2)
    let held = 0
    for (let n = 0; n < 180 && p.z > 39; n++) {
      frame({ ...sprint, sprint: ride })
      if (g.speed < 0.2) held += dt
    }
    assert(p.z <= 39, 'approach to the first crossing')
    wait = Math.max(wait, held)
  }
  console.log(ride ? 'bike' : 'on foot', '36 departures, slowest wait', wait)
  assert(wait < 1.2)
}

// Rolling hand-offs cannot be farmed by waiting inside a marker, and
// delivery time remains spent when dismounting.
for (const fast of [false, true]) {
  const target = sites[8]
  const { p, g, notices } = start(target.x - 3.5, target.z, Math.PI / 2)
  g.delivery(0)
  g.ride()
  assert.equal(g.destination, 8)
  const seconds = p.seconds
  if (fast) g.vx = 9
  g.tick(dt, fast ? sprint : idle)
  assert.equal(p.moves, 1)
  assert(Math.abs(p.seconds - (seconds - dt + (fast ? 3 : 0))) < 1e-6)
  assert.equal(g.lastHandoff.boost, fast)
  assert.equal(notices.at(-1).fx, fast ? 'boost' : 'coin')
  for (const lang of ['ru', 'de', 'en']) assert(notices.at(-1).message[lang]?.trim())
  g.ride()
  g.tick(dt, idle)
  assert.equal(p.job, 0)
  assert(Math.abs(p.seconds - (seconds - 2 * dt + (fast ? 3 : 0))) < 1e-6)
}

function deliveries(job, period, reverse, n, aimForStar = false) {
  let wins = 0,
    stars = 0,
    worst = 0,
    hints = 0,
    elapsed = 0
  for (let id = 0; id < n; id++) {
    const { p, g } = start(-31, 39)
    g.delivery(job)
    g.ride()
    const { f, frame } = attach(g, 4 * id)
    const startTime = p.clock
    let leg = -1,
      last = [],
      i = 0,
      blocked = 0,
      keys = idle,
      until = -1
    for (let t = 0; p.job >= 0 && t < 3000; t++) {
      if (p.moves !== leg) {
        leg = p.moves
        i = 0
        last = route(p, sites[g.destination], g.bridge)
      }
      const digital = period > 1
      while (
        i < last.length - 1 &&
        (dist(last[i], p) < (digital ? 2.38 : 2.1) || (digital && dist(last[i + 1], p) < dist(last[i], p)))
      )
        i++
      if (t % period === 0) {
        const angle = (q) => Math.atan2(q.x - p.x, q.z - p.z) - p.yaw
        const short = (a) => Math.atan2(Math.sin(a), Math.cos(a))
        const d = short(angle(last[i]))
        const bend = short(angle(last[Math.min(i + 2, last.length - 1)]))
        if (g.reverseHint && reverse) {
          until = p.clock + 0.44
          hints++
        }
        if (!digital) {
          // Same analog policy as the original dead-air-port.mjs.
          keys = {
            x: clamp(-d * 4, -1, 1),
            z: Math.abs(d) > 0.9 ? 0 : Math.abs(bend) > 0.55 ? -0.33 : -1,
            sprint: Math.abs(d) < 0.15 && Math.abs(bend) < 0.17,
          }
        } else {
          // Hold unmodified keys until the next sample. Look two map
          // dots ahead. Only back up in response to the displayed hint.
          const aim = Math.abs(d) > 0.54 ? d : d * 0.65 + bend * 0.35
          const gas = Math.abs(d) < 0.82 && (Math.abs(bend) < 0.66 || g.speed < 5)
          keys =
            p.clock < until
              ? back
              : {
                  x: Math.abs(aim) < Math.max(0.08, period * dt * 0.95) ? 0 : -Math.sign(aim),
                  z: gas ? -1 : 0,
                  sprint: gas && Math.abs(d) < 0.29 && Math.abs(bend) < 0.37,
                }
          if (aimForStar && p.clock >= until) {
            const range = dist(p, sites[g.destination])
            // Ease the throttle at the clinic. Save turbo on the approach
            // to the depot, then use it on straights and into the docks.
            if (job === 0 && leg === 1 && range < 10 && gas) keys = { ...keys, z: -0.32, sprint: false }
            if (job === 1) {
              if (leg === 0 && range < 46) keys.sprint = false
              if (leg === 1 && Math.abs(aim) < 0.48 && gas) keys.sprint = true
              if (leg === 1 && range < 12 && Math.abs(d) < 0.95) keys = { ...keys, z: -1, sprint: true }
            }
          }
        }
        if (aimForStar && job === 2) {
          if (courierHint(g).pulse && !g.cooldown) g.pulse()
        } else if (g.guards.some((q) => !q.stun && dist(q, p) < g.radius - 1)) g.pulse()
      }
      frame(keys)
      const u = body(p, 3)
      checkRoad(u)
      for (const c of f.cars)
        if (!c.hidden && Math.abs(p.x - c.x) < 4 && Math.abs(p.z - c.z) < 4)
          assert(gap(u, body(c)) >= -1e-4, 'passing vehicle penetration')
      blocked = g.speed < 0.42 ? blocked + dt : 0
      worst = Math.max(worst, blocked)
    }
    if (p.packages) {
      wins++
      assert.equal(p.courier.best[job], Math.round((p.clock - startTime) * 100) / 100)
    } else assert.equal(p.courier.best[job], 0)
    assert.equal(g.lastDelivery.star, !!(p.courier.stars & (1 << job)))
    if (g.lastDelivery.star) stars++
    elapsed += p.clock - startTime
  }
  return { job, period, reverse, n, wins, stars, hints, mean: +(elapsed / n).toFixed(2), worst: +worst.toFixed(2) }
}
const count = Number(process.env.PORT_TRIPS || 12)
const rows = []
for (const [period, reverse] of [
  [1, false],
  [6, false],
  [3, true],
  [6, true],
  [8, true],
])
  for (let job = 0; job < 3; job++) rows.push(deliveries(job, period, reverse, count))
console.table(rows)
assert(
  rows.every((r) => r.wins >= r.n * 0.6),
  'delivery reachability'
)
assert(rows.filter((r) => r.reverse).reduce((a, r) => a + r.wins, 0) >= 0.85 * 9 * count, 'held-key strategy')

// A rider with no equipment or upgrades can earn every badge in traffic.
const attempts = [0, 1, 2].map((job) => deliveries(job, 6, true, 8, true))
console.table(attempts)
assert(
  attempts.every((r) => r.stars >= r.n / 2),
  'stock bike mastery'
)
