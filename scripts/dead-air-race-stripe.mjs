import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { pilot } from './dead-air-races.mjs'
import { body, separation } from './dead-air-clearance.mjs'
const s = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: { middlewareMode: true, ws: false, watch: null, hmr: false },
})
const load = (name) => s.ssrLoadModule('/src/dead-air/' + name + '.ts')
const { races } = await load('races')
const { Stripe, atStripe } = await load('race-flag')
const { paintTrade } = await load('race-contact')
await s.close()

const game = (mode, options = {}) =>
  races(mode, { count: 3, level: 0, power: 0, hero: 0, seed: 42, fx() {}, ...options })
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, JSON.stringify({ a, b }))
let photos = 0,
  tested = 0,
  minGap = Infinity

function verify(r, id, before) {
  const shot = atStripe(r, id)
  const when = r.cars[id].arrived
  assert.equal(shot[id].s, r.finish)
  assert.equal(shot[id].arrived, when)
  const fraction = when - r.t + 1
  for (const q of shot) {
    const a = before[q.id],
      b = r.cars[q.id]
    close(q.s, a.s + (b.s - a.s) * fraction)
    close(q.x, a.x + (b.x - a.x) * fraction)
    if (q.heading !== undefined) close(q.heading, a.heading + (b.heading - a.heading) * fraction)
    if (b.arrived > when) assert.equal(q.arrived, undefined)
    if (r.mode === 'drive') {
      for (const k of shot) {
        if (k.id >= q.id || Math.abs(q.s - k.s) > 7.1 || Math.abs(q.flight - k.flight) > 1.86) continue
        const gap = separation(body(r, q), body(r, k))
        assert.ok(gap >= -0.001, JSON.stringify({ id, when, gap, k, q }))
        minGap = Math.min(minGap, gap)
        tested++
      }
    }
  }
  photos++
  return shot
}

// P3 crosses first, P1 trails by just 0.42 ticks (7 ms). At the
// celebration camera's shutter P1 is already well ahead of the winner.
function photo(mode, breakwater = false) {
  const g = game(mode, { breakwater }),
    r = g.race
  r.cars.length = 3
  const stripe = new Stripe(r.cars, () => {})
  const speeds = [1.75, 1.3, 1.03],
    times = [0.69, 0.87, 0.27]
  for (const p of r.cars) {
    p.v = speeds[p.id]
    p.s = r.finish - times[p.id] * p.v
    p.heading = 0.01 * (p.id - 1)
  }
  r.t = 3100
  stripe.capture(r)
  const before = structuredClone(r.cars)
  for (const p of r.cars) {
    p.s += p.v
    p.x += 0.018
    p.heading += 0.024
  }
  if (mode === 'drive') paintTrade(r, () => {})
  stripe.step(r)
  const shots = r.cars.map((p) => verify(r, p.id, before))
  const winner = shots[2]
  assert.equal(winner[2].place, 1)
  close(winner[0].s - r.finish, -0.42 * speeds[0])
  close(((r.cars[0].arrived - r.cars[2].arrived) * 1000) / 60, 7)
  assert.ok(shots[0][2].s > r.finish)
  assert.ok(shots[1][0].s > r.finish)
  const saved = structuredClone(r.cars)
  const edit = atStripe(r, 2)
  edit[0].x = 0
  if (edit[1].branch) edit[1].branch.track.push({ x: 0, s: 9 })
  assert.deepEqual(atStripe(r, 2), winner)
  assert.deepEqual(r.cars, saved)
  for (let n = 0; n < 47; n++) {
    r.t++
    stripe.capture(r)
    for (const p of r.cars) stripe.coast(r, p)
    if (mode === 'drive') paintTrade(r, () => {})
    stripe.step(r)
  }
  assert.ok(r.cars[0].s > r.cars[2].s)
  assert.deepEqual(
    r.cars.map((p) => atStripe(r, p.id)),
    shots
  )
  console.log(mode, breakwater ? 'Breakwater' : '', {
    gapMm: Math.round((winner[0].s - r.finish) * 1000),
    laterMeters: +(r.cars[0].s - r.cars[2].s).toFixed(2),
  })
}

function rewind() {
  const g = game('drive', { count: 1, splice: true, breakwater: true })
  const r = g.race,
    p = r.cars[1]
  while (r.t < 242) g.tick([0])
  p.s = r.finish - 0.2
  p.x = 0.52
  g.tick([0])
  const old = atStripe(r, 1)
  assert.ok(old)
  assert.equal(g.splice.rewind(true), true)
  while (g.splice.winding) g.splice.advance()
  assert.equal(atStripe(r, 1), undefined)
  while (r.t < 242) g.tick([0])
  p.s = r.finish - 0.2
  p.x = -0.52
  g.tick([0])
  const fresh = atStripe(r, 1)
  assert.ok(fresh[1].x < 0 && old[1].x > 0)
}

function full(seed, count, breakwater, team = false) {
  const g = game('drive', { seed, count, breakwater, team, league: seed % 2 === 0 })
  const r = g.race,
    buttons = Array(count).fill(0),
    saved = []
  while (!g.result && r.t < 5800) {
    for (let i = 0; i < count; i++) if (!(r.t % [6, 11, 14][i])) buttons[i] = pilot(g, i)
    const before = r.cars.map((p) => ({ x: p.x, s: p.s, heading: p.heading ?? 0, arrived: p.arrived }))
    g.tick(buttons)
    for (const p of r.cars) {
      if (before[p.id].arrived !== undefined || p.arrived === undefined) continue
      if (team) assert.equal(atStripe(r, p.id), undefined)
      else saved[p.id] = verify(r, p.id, before)
    }
  }
  assert.ok(g.result)
  if (!team) for (const p of r.cars) assert.deepEqual(atStripe(r, p.id), saved[p.id])
}
for (const mode of ['drive', 'top', 'side']) photo(mode)
photo('drive', true)
rewind()
for (const wet of [false, true]) {
  for (const n of [1, 2, 3]) {
    for (let i = 0; i < (+process.env.STRIPE_SEEDS || 8); i++) full(23443 * i + 1716, n, wet)
    if (n > 1) full(42, n, wet, true)
  }
}
console.log('Transponders, camera freeze and rewind', { photos, tested, minGap })
