// A time edit must change the outcome only when the pilot changes the inputs.
// Run from standing starts, mid-jump, after a gate and through the finish.
import { createServer } from 'vite'
import { pilot } from './dead-air-races.mjs'
import assert from 'node:assert/strict'
const app = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const { races } = await app.ssrLoadModule('/src/dead-air/races.ts')
await app.close()
const play = (seed, options = {}, mode = 'drive') =>
  races(mode, { count: 1, level: 0, power: 0, hero: 0, seed, splice: true, fx() {}, ...options })
for (const config of [{ splice: false }, { view: 0 }, { league: true }, { team: true }, { count: 2 }, { count: 3 }])
  assert(!play(42, config).splice)
for (const other of ['side', 'top']) assert(!play(42, {}, other).splice)
let retaken = 0,
  recovered = 0,
  altered = 0
for (const seed of [42, 1777, 40777588, 7823, 3483, 977393]) {
  const clean = play(seed)
  const buttons = []
  let mask = 0,
    air,
    gate
  const rc = clean.race
  while (!clean.result) {
    if (rc.t % 12 === 0) mask = pilot(clean, 0)
    buttons.push(mask)
    clean.tick([mask])
    const hero = rc.cars[0]
    if (hero.flight > 1.92) air = rc.t
    if (!gate && hero.clean) gate = rc.t
  }
  const crossed = Math.ceil(rc.cars[0].arrived)
  assert.equal(clean.splice.rewind(true), false)
  for (const point of [60, gate + 75, air ?? 1360, 1714, crossed - 1]) {
    const g = play(seed)
    const { race: r, splice: s } = g
    const player = r.cars[0]
    assert(!s.rewind(false))
    while (r.t < point) g.tick([buttons[r.t]])
    const before = structuredClone(r.cars)
    const reduced = point % 2 === 0
    assert(s.rewind(reduced))
    assert(!s.rewind(!reduced))
    let duration = 0
    while (s.winding) {
      const t = r.t
      g.tick([63])
      assert.equal(t, r.t)
      s.advance()
      duration++
      assert(duration < 111)
    }
    assert.equal(duration, reduced ? 61 : 99)
    assert.equal(player, r.cars[0])
    assert(r.t >= point - 302 && r.t <= point - Math.min(60, point))
    retaken += point - r.t
    while (r.t < point) g.tick([buttons[r.t]])
    assert.deepEqual(r.cars, before, 'exact trajectory and controls at ' + point + ' seed ' + seed)
    while (!g.result && r.t < buttons.length + 1) g.tick([buttons[r.t]])
    assert.deepEqual(g.result, clean.result)
    assert.deepEqual(r.cars, rc.cars)
    assert(!s.rewind(false))
    recovered++
  }
  const attempt = play(seed)
  const { race: r, splice: s } = attempt
  while (r.t < 900) attempt.tick([r.t < 710 ? buttons[r.t] : 17])
  const mistake = structuredClone(r.cars[0])
  assert(s.rewind(false))
  while (s.winding) s.advance()
  assert(r.t < 710)
  while (r.t < 900) attempt.tick([buttons[r.t]])
  assert.notDeepEqual(r.cars[0], mistake)
  altered++
}
console.log({ recovered, retaken, altered })
