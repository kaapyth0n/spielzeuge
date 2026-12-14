// Use the renderer's rotated body rectangles instead of the solver's own
// footprint. Include the launch deck, net, two-car landings and run-out.
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { body, separation } from './dead-air-clearance.mjs'
import { pilot } from './dead-air-races.mjs'
import { breakwaterPilot } from './dead-air-race-breakwater.mjs'

const s = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: { middlewareMode: true, watch: null, ws: false, hmr: false },
})
const { races } = await s.ssrLoadModule('/src/dead-air/races.ts')
const { A, B, L, R } = await s.ssrLoadModule('/src/dead-air/engine.ts')
await s.close()

const n = Math.max(4, Math.floor(Number(process.env.BREAKWATER_SEEDS) || 8))
assert.ok(Number.isSafeInteger(n))
const report = []
for (const plan of ['traffic', 'pinch', 'weave', 'pile', 'shore']) {
  let ticks = 0,
    comparisons = 0,
    bumps = 0,
    finish = 0,
    net = 0
  let nearest = Infinity,
    after = Infinity,
    step = 0,
    rail = -Infinity
  for (let i = 0; i < n; i++) {
    const seed = 4120 + 7915 * i
    const g = races('drive', {
      count: 3,
      breakwater: true,
      level: seed % 9,
      power: seed % 4,
      hero: 0,
      seed,
      league: seed % 2 === 0,
      fx() {},
    })
    const r = g.race,
      keys = [0, 0, 0]
    while (!g.result && r.t < 5800) {
      const t = r.t
      for (const id of [0, 1, 2]) {
        const p = r.cars[id]
        if (plan === 'traffic' && t % [6, 12, 16][id] === 0) keys[id] = pilot(g, id)
        if (plan === 'pinch') keys[id] = (id === 1 ? R : id === 2 ? L : 0) | (t % 160 < (id === 2 ? 79 : 64) ? A : 0)
        if (plan === 'weave') keys[id] = ((t + 31 * id) % 101 < 49 ? L : R) | ((t + 83 * id) % 126 < 74 ? A : 0)
        if (plan === 'pile') {
          if (t % 12 === 0) keys[id] = pilot(g, id)
          if (Math.abs(p.x) < 0.6 && !id && t % 403 < 65) keys[id] = B
        }
        if (plan === 'shore') {
          const interval = [7, 12, 18][id]
          if (!t || (t + 3 * id) % interval === 0)
            keys[id] = breakwaterPilot(r, p, ['cut', 'foam', 'double'][id], interval)
        }
      }
      const before = r.cars.map((p) => [p.s, p.x])
      g.tick(keys)
      ticks++
      for (const p of r.cars) {
        if (p.contact === 27) bumps++
        if (p.arc && p.rail === 9) net++
        step = Math.max(step, Math.abs(before[p.id][1] - p.x) * 6.3)
        assert.ok(p.s >= before[p.id][0] - 0.002, 'backwards ' + [plan, seed, t, p.id])
        const yaw = p.heading ?? 0
        for (const z of [-3.755, 1.133]) {
          const reach = Math.abs(p.x * 6.3 - z * Math.sin(yaw)) + 1.324 * Math.cos(yaw)
          rail = Math.max(rail, reach - 6.72)
        }
        for (const q of r.cars) {
          if (p.id <= q.id || Math.abs(q.s - p.s) > 7.1 || Math.abs(q.flight - p.flight) > 1.86) continue
          const gap = separation(body(r, p), body(r, q))
          comparisons++
          if (q.arrived !== undefined || p.arrived !== undefined) {
            finish++
            after = Math.min(after, gap)
          }
          nearest = Math.min(nearest, gap)
          if (gap < -0.001) throw Error('intersecting chassis ' + JSON.stringify({ plan, seed, t, p, q, gap }))
        }
      }
    }
    assert.ok(g.result)
  }
  report.push({
    plan,
    ticks,
    comparisons,
    finish,
    bumps,
    net,
    minMm: Math.floor(nearest * 1000),
    finishMm: Math.floor(after * 1000),
    sideStepMm: Math.round(step * 1000),
    outsideMm: Math.round(rail * 1000),
  })
  assert.ok(rail <= 0.001 && step <= 0.34, JSON.stringify(report.at(-1)))
}
console.table(report)
assert.ok(report.some((row) => row.net > 0))
assert.ok(report.some((row) => row.finish > 0))
