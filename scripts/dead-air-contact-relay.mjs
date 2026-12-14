// Sweep drive, including the ramp seams, six-car pileups and the rollout.
// RUN=120 node scripts/dead-air-contact-relay.mjs expands the seed range.
import assert from 'node:assert/strict'
import { line, play } from './dead-air-race-team.mjs'
import { createServer } from 'vite'
const srv = await createServer({
  configFile: false,
  cacheDir: 'tmp/dead-air/contact-relay',
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const { footprint } = await srv.ssrLoadModule('/src/dead-air/race-contact.ts')
const { races } = await srv.ssrLoadModule('/src/dead-air/races.ts')
await srv.close()

// Independent separating-axis test on the final banked footprint (metres).
const rad = (f, x, z) => Math.abs(x * f.s + z * f.c) * f.length + Math.abs(x * f.c - z * f.s) * 1.35
function test(race, a, b) {
  if (Math.abs(a.s - b.s) > 7.1 || Math.abs(a.flight - b.flight) > 1.86) return 0
  const f = footprint(race, a),
    g = footprint(race, b)
  let v = 99
  for (const [x, z] of [
    [f.s, f.c],
    [f.c, -f.s],
    [g.s, g.c],
    [g.c, -g.s],
  ]) {
    v = Math.min(v, rad(f, x, z) + rad(g, x, z) - Math.abs((g.x - f.x) * x + (g.z - f.z) * z))
  }
  return Math.max(0, v)
}
const runs = Number(process.env.RUN || 30)
assert.ok(Number.isInteger(runs) && runs > 0)
for (const [count, team] of [
  [1, false],
  [2, false],
  [3, false],
  [2, true],
  [3, true],
]) {
  let hidden = 0,
    visible = 0,
    after = 0,
    max = 0,
    checks = 0,
    worst
  for (let j = 0; j < runs; j++) {
    // Include the former six-car pinch in the short run too.
    const seed = j === runs - 1 && runs >= 24 && runs <= 92 ? 74838 : 42 + 813 * j
    const g = races('drive', { count, hero: 0, power: 0, level: 0, seed, team, fx() {} })
    const r = g.race,
      buttons = [],
      times = []
    for (let t = 0; t < 5600 && !g.result; t++) {
      for (let i = 0; i < count; i++) {
        if (t && (t + i * 3) % 14) continue
        buttons[i] = team ? play(r, i, t) : line({ ...r, relay: {} }, i, t)
        const pulse = r.relay?.wave
        if (process.env.COOP && pulse && r.t - pulse.at >= 47 && r.t - pulse.at <= 71) buttons[i] |= 4
      }
      g.tick(buttons)
      for (const p of r.cars) {
        if (times[p.id] !== undefined) assert.equal(p.arrived, times[p.id], 'Coasting changed beam time')
        else times[p.id] = p.arrived
      }
      for (const a of r.cars)
        for (const b of r.cars)
          if (a.id < b.id) {
            checks++
            const v = test(r, a, b)
            if (v > max) {
              max = v
              worst = { seed, t, a: a.id, b: b.id }
            }
            if (v > 0.0001) {
              if (a.arrived != null || b.arrived != null) after++
              // Formerly, a docked operator had no arrival and the chassis
              // disappeared before the rollout. Keep those cases separate.
              if ([a, b].some((p) => r.relay?.crew[p.id]?.docked && p.arrived === undefined)) hidden++
              else visible++
            }
          }
    }
    assert.ok(g.result, 'Timeout for ' + [seed, team, count])
  }
  const stats = { team, count, runs, checks, visible, hidden, after, max, worst }
  console.log(JSON.stringify(stats))
  assert.equal(hidden, 0, JSON.stringify(stats))
  assert.ok(max <= 0.0001, JSON.stringify(stats))
}
