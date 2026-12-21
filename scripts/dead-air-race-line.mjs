// Compare the same stretch of viaduct with no gates, traffic, boosts
// or weather. Run real drive ticks so a tyre-only change cannot pass
// if the rear axle still advances by engine speed in the race rules.
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { pilot } from './dead-air-races.mjs'

// Install storage before the game reads the playthrough revision.
const book = new Map()
globalThis.localStorage = { getItem: (k) => book.get(k) ?? null, setItem: (k, v) => book.set(k, v) }
const server = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: { middlewareMode: true, ws: false, watch: null, hmr: false },
})
const load = (name) => server.ssrLoadModule('/src/dead-air/' + name + '.ts')
const { races, bendAt } = await load('races')
const { driveTyres, shoulder } = await load('race-tyres')
const { L, R, B, A } = await load('engine')
const { readyToRelease, turnCue, settleTicks } = await load('race-corner')
const { raceNote, tip } = await load('race-coach')
const { Timelapse } = await load('race-lap')
await server.close()

function lane(x, bend = 0) {
  const g = races('drive', { count: 1, hero: 0, power: 0, level: 0, seed: 107, fx() {} })
  const r = g.race
  r.cars.splice(1)
  r.gates.length = 0
  r.course = (s) => 0.5 * bend * (s - 420) ** 2
  const p = r.cars[0]
  Object.assign(p, { x, s: 360, v: 1 })
  return { p, race: r, tick: (key) => g.tick([key]) }
}

function corner(x, bend) {
  const { p, tick } = lane(x, bend)
  for (let i = 0; i < 120; i++) {
    const error = x - p.x - 4 * (p.vx + (p.slide ?? 0))
    tick(Math.abs(error) < 0.032 ? 0 : error > 0 ? R : L)
    assert.ok(Math.abs(p.x - x) < 0.09 && !p.rail)
    assert.equal(p.v, 1)
  }
  return p.s - 360
}

for (const side of [-1, 1]) {
  const inward = side > 0 ? L : R
  const outward = side > 0 ? R : L
  const stopped = lane(0).p
  stopped.v = 0
  for (let i = 0; i < 60; i++) {
    assert.equal(driveTyres(stopped, side, side * 0.0008, false, false), 0)
    assert.equal(stopped.x, 0)
    assert.equal(stopped.heading, 0)
  }
  assert.ok(stopped.rack * side > 0.1)

  const bend = side * 0.0008
  const inner = corner(side * 0.56, bend)
  const middle = corner(0, bend)
  const outer = corner(-side * 0.56, bend)
  assert.ok(inner - middle > 0.8 && middle - outer > 0.8 && inner - outer < 5)

  const weave = lane(0)
  for (let i = 0; i < 300; i++) {
    weave.tick(i % 50 < 25 ? inward : outward)
    assert.ok(!weave.p.rail)
  }
  const metres = weave.p.s - 360
  assert.ok(metres < 299.95 && metres > 297 && weave.p.v === 1)

  const hold = lane(side * shoulder)
  const brush = lane(side * shoulder)
  const pushed = lane(side * shoulder)
  pushed.p.contact = 121
  for (let i = 0; i < 120; i++) {
    hold.tick(outward)
    brush.tick(i < 9 ? outward : 0)
    pushed.tick(outward)
    if (i < 9) assert.equal(hold.p.v, pushed.p.v)
  }
  const heldSpeed = hold.p.v
  assert.ok(heldSpeed < 0.87 && heldSpeed > 0.73)
  assert.ok(brush.p.v > 0.98 && pushed.p.v > 0.97)
  assert.ok(brush.p.s - hold.p.s > 10)
  for (let i = 0; i < 60; i++) hold.tick(i < 20 ? inward : 0)
  assert.ok(hold.p.v > 0.95 && Math.abs(hold.p.x) < 0.5)

  // The outside rail in a wet bend used to erase every tick of
  // inward steering until the road straightened. No brake assist.
  for (const boost of [0, A]) {
    const wet = lane(side * shoulder, -side * 0.001)
    wet.p.s = 2000
    for (let i = 0; i < 18; i++) wet.tick(outward | boost)
    assert.ok(wet.p.rail && wet.p.pressure >= 10)
    for (let i = 0; i < 10; i++) wet.tick(inward | boost)
    assert.ok(side * wet.p.vx < -0.01 && side * wet.p.x < shoulder)
    for (let i = 0; i < 20; i++) wet.tick(inward | boost)
    assert.ok(!wet.p.rail && side * wet.p.x < 0.7)
  }
  console.log({ side, inner, middle, outer, metres, heldSpeed, recovered: hold.p.v })
}

// Ground truth for the standing start. Braking cannot double as launch control.
const setup = { count: 1, hero: 0, power: 0, level: 6, seed: 42, fx() {} }
const starts = [B, 0, A].map((key) => {
  const g = races('drive', setup)
  assert.ok(g.race.cars.every((q) => !q.v))
  for (let i = 0; i < 20; i++) g.tick([key])
  return g.race.cars[0].v
})
assert.ok(starts[0] > 0 && starts[0] < starts[1] && starts[1] < starts[2] && starts[2] < 0.6)
for (const mode of ['top', 'side']) assert.equal(races(mode, setup).race.cars[0].v, 0.42)

// The sign of the corner, the rack, the actual release and the absence
// of contact must agree. A payout on the release tick is too early.
for (const side of [-1, 1]) {
  const dir = side === 1 ? R : L
  const key = dir | B
  const begin = () => {
    const c = lane(-0.6 * side, side * 0.0008)
    for (let j = 0; j < 9; j++) c.tick(key)
    assert.ok(readyToRelease(c.p))
    for (const l of ['ru', 'de', 'en']) assert.match(turnCue(c.p, l), /B/)
    c.tick(dir)
    assert.ok(c.p.settle > 0 && !c.p.burst)
    return c
  }
  const clean = begin()
  const tape = [[{ ...clean.p, settle: 0 }], [{ ...clean.p }]]
  for (let i = 0; i < 15; i++) {
    clean.tick(0)
    tape.push([{ ...clean.p }])
  }
  assert.equal(clean.p.event, 'skid')
  assert.ok(clean.p.burst > 15 && clean.p.banked === side)
  const note = raceNote(tape, 0, 1)
  assert.equal(note.type, 'exit')
  for (const l of ['ru', 'de', 'en']) assert.ok(tip(note, l).length > 20)
  const until = clean.p.exitUntil
  for (let i = 0; i < 10; i++) clean.tick(key)
  assert.ok(!readyToRelease(clean.p))
  for (let i = 0; i < 20; i++) clean.tick(0)
  assert.equal(clean.p.exitUntil, until)
  const unsteady = begin()
  for (let i = 0; i < settleTicks + 4; i++) unsteady.tick(dir)
  assert.ok(!unsteady.p.settle && !unsteady.p.exitUntil)
  const collision = begin()
  for (let i = 0; i < 4; i++) collision.tick(0)
  collision.race.gates.push({ type: 'block', s: collision.p.s + 0.1, x: collision.p.x })
  for (let i = 0; i < 16; i++) collision.tick(0)
  assert.ok(collision.p.hit && !collision.p.exitUntil && !collision.p.burst)
  const edge = lane(0.38 * side, side * 0.0008)
  for (let i = 0; i < 14; i++) edge.tick(key)
  for (let i = 0; i < 16; i++) edge.tick(0)
  assert.equal(edge.p.exitUntil, 0)
  const straight = lane(-0.5 * side)
  for (let i = 0; i < 9; i++) straight.tick(key)
  for (let i = 0; i < 24; i++) straight.tick(0)
  assert.equal(straight.p.exitUntil, 0)
  // The safe pad can be across the centre of a double-block gate.
  const q = { ...straight.p, x: side * 0.1 }
  const missed = raceNote([[q], [{ ...q, field: { tick: 1, s: 370, x: 0 } }]], 0, 1, false, [
    { type: 'block', s: 370, x: 0 },
    { type: 'block', s: 370, x: side * 0.64 },
    { type: 'pad', s: 370, x: -side * 0.64 },
  ])
  assert.equal(missed.aim, -side * 0.64)
  assert.ok(tip(missed, 'en').includes(side === 1 ? 'left' : 'right'))
}

// First club run after an upgrade. An old faster pace car remains visible
// and is left untouched when a legal standing-start time is recorded.
for (const wet of [false, true]) {
  const key = wet ? 'dead-air.breakwater.2' : 'dead-air.sunset.3'
  const old = wet ? 'dead-air.breakwater.1' : 'dead-air.sunset.2'
  const legacy = JSON.stringify({ time: 2000, frames: Array.from({ length: 401 }, (_, k) => [k * 87, 0, 0, 0, 0]) })
  book.clear()
  book.set(old, legacy)
  const clock = new Timelapse(wet)
  const { race: r, p } = lane(0)
  r.finish = 3500
  p.s = 0
  clock.select(r, true)
  for (let i = 1; i <= 2800; i++) {
    r.t = i
    p.s = i * 1.25
    if (i === 2800) p.arrived = i
    clock.tick(r)
    if (i === 20) assert.ok(clock.rival && !clock.best && !clock.record)
  }
  assert.ok(clock.record)
  assert.equal(JSON.parse(book.get(key)).time, 2800)
  assert.equal(new Timelapse(wet).best.time, 2800)
  assert.equal(book.get(old), legacy)
}
delete globalThis.localStorage

function street(i, period) {
  const g = races('drive', { ...setup, seed: i * 125711 })
  const { race: r } = g,
    [p] = r.cars
  let key = 0,
    awards = 0
  while (!g.result && r.t < 5600 && p.arrived === undefined) {
    if (period) {
      if (r.t % period === 0) key = pilot(g, 0)
    } else {
      const bend = bendAt(r, p.s)
      key =
        Math.abs(bend) > 0.00018 && r.t % 23 < 8
          ? B | (bend > 0 ? R : L)
          : p.heat < (p.boost ? 81 : 30) && p.charge > 7
          ? A
          : 0
    }
    const until = p.exitUntil
    g.tick([key])
    if (p.exitUntil > until) awards++
  }
  return [Number(p.arrived !== undefined && p.place <= 3), p.arrived ?? 5400, awards]
}
const rows = [16, 7, 0].map((period) => {
  const runs = Array.from({ length: 24 }, (_, k) => street(k + 1, period))
  const mean = (i) => runs.reduce((n, a) => n + a[i], 0) / runs.length
  return { period, top3: mean(0) * 24, seconds: mean(1) / 60, exits: mean(2) }
})
console.table(rows)
assert.ok(rows[0].top3 >= 16 && rows[1].top3 >= 22 && rows[1].exits >= 2)
assert.ok(rows[2].top3 <= 3 && rows[2].seconds > rows[0].seconds && rows[2].exits < 26)
