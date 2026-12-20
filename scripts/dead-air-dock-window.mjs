import assert from 'node:assert/strict'
import { createServer } from 'vite'
const server = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const load = (name) => server.ssrLoadModule('/src/dead-air/' + name + '.ts')
const { races } = await load('races')
const { A, B, U, D, L, R, rng } = await load('engine')
const { approach, airOptions, canMount } = await load('dock-run')
await server.close()

const race = (seed) => races('side', { count: 1, hero: 0, power: 0, level: 0, seed, fx() {} })

// Clear the road of other riders and rails. Keep the ordinary motor, inputs,
// charge pads, collision detection and stunt scoring. Never edit a running jump.
function road() {
  const g = race(42)
  const r = g.race
  r.cars.splice(1)
  r.gates.length = r.branches.length = 0
  const [p] = r.cars
  p.s = 256
  return { g, r, p }
}

// Ask before pressing a direction. Compare the light to a credited landing,
// including the exact last tick, a held fast fall and the rail command boundary.
for (const down of [0, D])
  for (const wire of [0, 50.75, 51])
    for (let jump = 0; jump <= 49; jump++)
      for (const key of [L, U, R]) {
        const { g, r, p } = road()
        if (wire) r.branches.push({ id: 0, s: p.s + wire, end: p.s + 180, marks: [] })
        p.jump = jump
        p.key = down
        p.branch.cleared = jump > 0
        const cue = airOptions(r, p)
        if (down) assert.equal(cue, 0)
        g.tick([down | key])
        for (let i = 0; i < 50 && p.jump; i++) g.tick([down])
        assert.equal(p.jump, 0)
        assert.equal(!!(cue & key), p.branch.flips === 1, JSON.stringify({ jump, down, wire, key }))
      }
{
  const { r, p } = road()
  p.jump = 49
  assert.equal(airOptions(r, p), L | U | R)
  p.hit = 2
  assert.equal(airOptions(r, p), 0)
  p.hit = 0
  p.stunt = true
  assert.equal(airOptions(r, p), 0)
  p.stunt = false
  p.branch.lane = 0
  assert.equal(airOptions(r, p), 0)
}

function hook(s) {
  return { id: 0, s, end: s + 145, marks: [{ s, x: 0, key: R, claim: 0 }] }
}

// Holding right under a cable is a request to mount, not a spin. Recheck
// while airborne, when the wire may be much closer than at takeoff.
for (const v of [0.4, 0.8, 1, 1.3, 1.7])
  for (const state of [{}, { boost: true }, { boost: true, heat: 97 }, { burst: 14 }])
    for (let jump = 10; jump <= 49; jump++)
      for (let gap = 1; gap < 51; gap += 2) {
        const { g, r, p } = road()
        Object.assign(p, state, { v, jump })
        const wire = hook(p.s + gap)
        r.branches.push(wire)
        const cue = canMount(r, p, wire)
        const key = R | (state.boost ? A : 0)
        for (let i = 0; i < 50 && p.jump && p.s < wire.s; i++) g.tick([key])
        if (cue !== (p.branch.entered === 1)) assert.fail(JSON.stringify({ v, state, jump, gap, cue }))
      }

// Cover the entire approach at quarter-metre intervals from a crawl to a sprint.
// The first pad in a pair can increase speed midair, so conservative omissions
// are possible there. A green band may never predict an unsafe takeoff.
function launch(v, gap, state, kind) {
  const { g, r, p } = road()
  Object.assign(p, state, { v })
  const pair = kind === 'pair'
  const rail = kind === 'rail'
  const post = p.s + gap
  for (const s of pair ? [post, post + 20] : [post])
    r.gates.push({ s, x: 0, type: 'block' }, { s: s + 5, x: 0, type: 'pad' })
  if (rail) r.branches.push(hook(post + 5))
  const cue = approach(r, p, r.gates[0])
  assert.equal(cue.tandem, pair)
  assert.equal(cue.mount, rail)
  const sweet = gap >= cue.sweet && gap <= cue.last
  const throttle = state.boost ? A : 0
  const target = r.gates.at(-1).s
  for (let i = 0; i < 150 && p.s < target && !p.hit; i++) g.tick([throttle | (i ? 0 : B) | (rail ? R : 0)])
  assert.ok(p.hit || p.s >= target)
  assert.equal(p.draft, false)
  // Gap zero is already behind the collision plane. It is too late to jump.
  const safe = gap > 0 && !p.hit
  const prize = safe && (rail ? p.branch.entered === 1 : p.clean === (pair ? 2 : 1))
  if ((cue.now && !safe) || (sweet && !prize) || (sweet && !cue.now))
    assert.fail(JSON.stringify({ kind, v, gap, state, cue, safe, prize }))
  // The gold prompt has to guarantee a clean entry, even with right held
  // on the jump itself. A flip can finish before the hook but is not a cue.
  if (rail && cue.press) assert.ok(prize && !p.branch.trick && !p.stunt)
  return { safe, prize, lit: cue.now, sweet, prompt: cue.press }
}

const sweep = []
for (const kind of ['single', 'pair', 'rail']) {
  const totals = { kind, tested: 0, safe: 0, lit: 0, prize: 0, sweet: 0, prompt: 0 }
  for (const state of [
    {},
    { boost: true },
    { burst: 2 },
    { lock: 100 },
    { boost: true, heat: 97 },
    { boost: true, charge: 1 },
    { boost: true, burst: 10 },
    { chain: 2 },
  ])
    for (let n = 4; n <= 17; n++) {
      let width = 0
      for (let step = 0; step <= 240; step++) {
        const result = launch(n / 10, step / 4, state, kind)
        for (const k of Object.keys(result)) totals[k] += +result[k]
        totals.tested++
        if (result.prompt) width++
      }
      assert.ok(width >= 4, JSON.stringify({ kind, v: n / 10, state, width }))
    }
  sweep.push(totals)
  const coverage = kind === 'pair' ? 0.8 : 0.999
  assert.ok(totals.lit >= coverage * totals.safe && totals.sweet >= coverage * totals.prize)
}
console.table(sweep)

// Paired unmodified races. Both pilots can see the nearest obstacle, use
// the same throttle rule, duck, jump and attempt an up-flip. One guesses a
// fixed 30 m launch, the other uses the visible bands and the up arrow.
// Sample input at 200–333 ms intervals with jitter and reaction delay.
function drive(seed, period, lag, guide) {
  const g = race(seed)
  const r = g.race,
    p = r.cars[0]
  const roll = rng(seed ^ 102394)
  let key = 0,
    hits = 0,
    next = 0,
    apply = 0,
    queued = 0
  for (let n = 0; n < 4500 && p.arrived === undefined; n++) {
    if (n === next) {
      const gate = r.gates.find((q) => q.s > p.s && q.s - p.s < 96 && q.type !== 'pad')
      const gap = gate ? Math.round(gate.s - p.s) : Infinity
      const nitro = (key & A ? p.heat < 77 : p.heat < 36) && !p.lock && p.charge > 14
      queued = nitro ? A : 0
      if (gate?.type === 'drone' && gap < 32) queued |= D
      else if (!p.jump && gate?.type === 'block') {
        const cue = guide && approach(r, p, gate)
        if (guide ? cue.press && gap <= cue.last + 4 : gap <= 30) queued |= B
      } else if (p.jump && !p.stunt && (!guide || airOptions(r, p) & U)) queued |= U
      apply = n + lag
      next += period + Math.floor(roll() * 7) - 3
    }
    if (n === apply) key = queued
    const previous = p.hit
    g.tick([key])
    if (p.hit > previous) hits++
  }
  assert.ok(p.arrived)
  return { first: +(p.place === 1), podium: +(p.place <= 3), hits, pads: p.clean, flips: p.branch.flips, time: p.arrived / 60 }
}

const table = []
for (const [period, lag] of [[12, 4], [16, 5], [20, 6]])
  for (const guide of [false, true]) {
    const rows = Array.from({ length: 32 }, (_, i) => drive(i * 125711, period, lag, guide))
    const mean = (k) => +(rows.reduce((s, x) => s + x[k], 0) / rows.length).toFixed(2)
    table.push({ period, lag, guide, ...Object.fromEntries(Object.keys(rows[0]).map((k) => [k, mean(k)])) })
  }
console.table(table)
const gain = (k) => table.reduce((s, x) => s + (x.guide ? x[k] : -x[k]), 0) / 3
assert.ok(gain('hits') < -1 && gain('flips') > 1)
assert.ok(gain('time') < -0.15 && gain('first') > 0.05)
