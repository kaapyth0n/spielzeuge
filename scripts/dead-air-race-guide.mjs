// The same approximate, delayed controls with the same sequence of noise.
// Both observers aim for the charge lane. Only the marker they follow differs.
// Outcomes compare two deterministic policies. These are not human trials.
import assert from 'node:assert/strict'
import { createServer } from 'vite'
const s = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: { middlewareMode: true, ws: false, watch: null, hmr: false },
})
const load = (name) => s.ssrLoadModule('/src/dead-air/' + name + '.ts')
const { races } = await load('races')
const { rng, A, L, R } = await load('engine')
const { momentumX, approachNeedle } = await load('race-sport-guide')
const { dashboard } = await load('race-overlay')
const { forkNear, target } = await load('race-switch')
const { shoulder } = await load('race-tyres')
await s.close()

for (const direction of [-1, 1]) {
  const wheel = Object.freeze({ x: 0, vx: direction * 0.02, slide: direction * 0.003 })
  assert.ok(Math.abs(momentumX(wheel) - direction * 0.115) < 0.00001)
  assert.equal(momentumX({ ...wheel, x: direction * 0.79 }), direction * shoulder)
}
assert.equal(momentumX({ x: 0, vx: 0 }), 0)

// Record the drawing commands, independent of WebGL. Check the real
// HUD labels in a phone viewport, split view and two relay layouts.
function recorder(total) {
  const text = [],
    marks = []
  let x = 0
  const ctx = new Proxy(
    {
      canvas: { width: total * 2, height: 720 },
      createLinearGradient: () => ({ addColorStop() {} }),
      fillText(t) {
        text.push(t)
      },
      moveTo(u) {
        x = u
      },
      fill() {
        marks.push(x)
      },
    },
    { get: (target, k) => target[k] ?? (() => {}) }
  )
  return { text, marks, ctx }
}
{
  const point = Object.freeze({ x: 0.25, vx: 0.02, slide: 0.004 })
  const { ctx, marks } = recorder(344)
  approachNeedle(ctx, point, (x) => x * 100, 12)
  assert.deepEqual(marks, [37, 25])
}
for (const [lang, label] of [
  ['ru', 'ИНЕРЦИЯ'],
  ['de', 'TRÄGHEIT'],
  ['en', 'INERTIA'],
]) {
  for (const [width, count, team] of [
    [344, 1, false],
    [640, 1, false],
    [640, 2, false],
    [640, 3, false],
    [640, 2, true],
    [640, 3, true],
  ]) {
    const g = races('drive', { count, hero: 0, power: 0, level: 0, seed: 42, team, fx() {} })
    const views = g.race.cars.slice(0, count)
    const draw = (countdown) => {
      const { ctx, text } = recorder(width)
      dashboard(ctx, g.race, views, lang, countdown)
      return text.filter((t) => t === label).length
    }
    assert.equal(draw(120), 0)
    const before = structuredClone(g.race.cars)
    assert.equal(draw(0), team || count === 3 ? 0 : count)
    assert.deepEqual(g.race.cars, before)
    for (let n = 0; n < 202; n++) g.tick(views.map(() => A))
    assert.equal(draw(0), 0)
  }
}

// Only the top-right approach strip and temperature bar are sampled.
// Skip a glancing brush. On a sustained scrape the HUD must point away
// from the actual rail, including on a phone with a compact instrument panel.
for (const [lang, text] of [
  ['ru', 'К ЦЕНТРУ'],
  ['de', 'ZUR MITTE'],
  ['en', 'TO CENTRE'],
]) {
  const { race } = races('drive', { count: 1, hero: 0, power: 0, level: 0, seed: 42, fx() {} })
  const p = race.cars[0]
  for (const side of [-1, 1]) {
    const hint = '↓ + ' + (side < 0 ? '→' : '←') + '  ' + text
    for (const pressure of [2, 18, 0]) {
      Object.assign(p, { rail: 9, x: side * shoulder, pressure })
      const hud = recorder(344)
      dashboard(hud.ctx, race, [p], lang, 0)
      assert.equal(hud.text.includes(hint), pressure === 18)
    }
  }
}

// Round to screen pixels. No knowledge of tyre or opponent velocities,
// special routes or future gate layout. The driver steers and taps A.
function drive(seed, period, lag, forecast, story) {
  const g = races('drive', { count: 1, hero: 0, power: story ? 3 : 0, level: story ? 6 : 0, seed, fx() {} })
  const roll = rng(seed ^ 0x39e12)
  const r = g.race,
    p = r.cars[0]
  let k = 0,
    aim = 0,
    next = 0,
    boost = false,
    prevHit = 0,
    hits = 0,
    rails = 0
  const history = []
  const pixel = (x) => Math.round(x * 54) / 54
  for (let tick = 0; tick < 5200 && p.arrived === undefined; tick++) {
    // The airborne ring replaces the next pad until the car clears it.
    const fork = p.jumpLine && forkNear(p.s)
    const gate =
      fork && p.s < fork.entry + target
        ? undefined
        : r.gates.find((q) => q.s > p.s && q.s - p.s <= 138 && q.type === 'pad')
    history.push({
      slot: gate?.x,
      x: gate ? pixel(forecast ? momentumX(p) : p.x) : null,
      red: p.heat > 70 || !!p.lock,
      cold: p.heat < 28,
    })
    if (tick >= next) {
      const visible = history[Math.max(0, tick - lag)]
      next = tick + period + Math.floor(roll() * 7) - 3
      if (visible.red) boost = false
      else if (visible.cold) boost = true
      if (visible.slot !== undefined) aim = visible.slot
      const miss = roll() * 0.136 - 0.068
      const error = visible.x === null ? 0 : aim - visible.x + miss
      k = (boost ? A : 0) | (Math.abs(error) < 0.127 ? 0 : error < 0 ? L : R)
    }
    g.tick([k])
    if (p.hit > prevHit) hits++
    prevHit = p.hit
    if (p.rail === 9) rails++
  }
  assert.ok(p.arrived)
  return { podium: +(p.place <= 3), first: +(p.place === 1), hits, rails, time: p.arrived / 60, pads: p.clean }
}
const table = []
const repeats = Math.max(24, Math.floor(Number(process.env.AI_SEEDS) || 24))
assert.ok(Number.isSafeInteger(repeats))
for (const [period, lag] of [
  [12, 4],
  [15, 5],
  [18, 6],
])
  for (const story of [false, true])
    for (const forecast of [false, true]) {
      const q = Array.from({ length: repeats }, (_, i) => drive(i * 125711, period, lag, forecast, story))
      const average = (key) => +(q.reduce((s, x) => s + x[key], 0) / q.length).toFixed(2)
      table.push({ period, lag, story, forecast, ...Object.fromEntries(Object.keys(q[0]).map((k) => [k, average(k)])) })
    }
console.table(table)

// Trend checks across pairing, steering delays, and both progression
// levels. The marker must earn its screen space without assistance.
const change = (key) => {
  const group = (flag) => table.filter((sample) => sample.forecast === flag).map((row) => row[key])
  const mean = (xs) => xs.reduce((a, b) => a + b) / xs.length
  return mean(group(true)) - mean(group(false))
}
assert.ok(change('hits') < -0.18 && change('rails') < -12)
assert.ok(change('pads') > 0.75 && change('time') < -0.19)
assert.ok(change('podium') > 0.065)
