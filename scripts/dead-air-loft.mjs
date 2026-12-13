import assert from 'node:assert/strict'
import {
  Tide,
  crew,
  fresh,
  pilot,
  launch,
  roofs,
  locals,
  dist,
  residentAt,
  post,
  readPort,
  PORT_SAVE,
  open,
  rooftopDemo,
} from './dead-air-loft-pilot.mjs'

const point = ([x, z]) => ({ x, z })
const legs = [
  [
    [-18, 59],
    [-26, 49],
    [-31, 29],
  ],
  [
    [-31, -18],
    [-47, -31],
    [-66, -48],
  ],
  [
    [-59, -41],
    [0, -41],
    [48, -38],
  ],
  [
    [-3, -41],
    [0, -14],
    [0, 30],
    [4, 50],
  ],
].map((a) => a.map(point))
function launchAt(i, clock = 0, extra = {}) {
  const a = launch[i]
  return pilot({ x: a.x, z: a.z, clock, ...extra })
}
function waitForLift(run) {
  for (let i = 0; i < 200 && run.q.lift >= 0; i++) run.step()
  assert.equal(run.q.lift, -1)
}
function jumpGlide(run, points, period) {
  const { q, p, step, track, aim } = run
  step({ ...aim(points[0]), jump: true })
  for (const a of points)
    track(a, 420, () => dist(p, a) < 1.6 || q.roof >= 0 || !q.active || q.lift >= 0, false, period)
}
function dock(run, id, period) {
  const { p, q, step, track } = run
  const b = roofs[id]
  waitForLift(run)
  track(b, 740, () => dist(p, b) < 1.9 || q.roof >= 0 || !q.active, false, period)
  for (let i = 0; i < 600 && q.roof === -1 && q.active; i++) step()
  return q.roof === id
}
function greet(run, id, period) {
  if (!dock(run, locals[id].roof, period)) return false
  run.track(locals[id], 170, () => dist(run.p, locals[id]) < 1.38, false, period)
  run.step({}, 18)
  return residentAt(run.g)?.id === id
}
function trip(id, clock = 0, period = 12, choice = 'pay', previous) {
  const run = previous || launchAt(id, clock)
  const { g, p, step } = run
  if (!previous) {
    step({ jump: true })
    if (!greet(run, id, period)) return
  }
  const pickup = post(g, 'accept')
  assert.equal(pickup?.id, id)
  assert.equal(post(g, 'accept'), undefined)
  assert.equal(post(g, 'pay'), undefined)
  const before = g.crew.cash
  jumpGlide(run, legs[id], period)
  if (!greet(run, (id + 1) % 4, period)) return
  const receipt = post(g, choice)
  assert.equal(receipt?.type, 'delivered')
  assert.equal(receipt?.clean, true)
  assert.equal(receipt?.cash, choice === 'pay' ? 300 : 170)
  assert.ok(g.crew.cash - before >= receipt.cash)
  assert.ok(p.loft.quests & (1 << id))
  const cash = g.crew.cash
  assert.equal(post(g, choice), undefined)
  assert.equal(g.crew.cash, cash)
  return run
}
const atHome = [2, 2, 3, 2, 2, 3, 1, 0, 3, 1, 0, 3]
// Explore the city using movement alone, without changing roof or altitude.
const reached = []
for (const roof of roofs) {
  const i = atHome[roof.id]
  let n = 0
  for (let j = 0; j < 10; j++) {
    const run = launchAt(i, 31 * j)
    run.step({ jump: true })
    if (!dock(run, roof.id, 12)) continue
    n++
    assert.ok(run.p.loft.visits & (1 << roof.id))
    assert.equal(run.l.y, roof.y)
    assert.equal(run.g.nearest(), -1)
    run.g.ride()
    assert.equal(run.p.ride, false)
  }
  reached.push(n)
}
assert.ok(
  reached.every((n) => n >= 8),
  reached.join(',')
)
console.log('Roof visits in ten winds', reached.join(' '))
for (const period of [9, 16, 19]) {
  const record = []
  for (const n of locals) {
    let score = 0
    for (let j = 0; j < 20; j++) {
      const run = trip(n.id, j * 17, period)
      if (run) score++
    }
    assert.ok(score >= 17, 'Inaccessible at ' + period + ' ticks for ' + n.id)
    record.push(score)
  }
  console.log(
    Math.round((period * 1000) / 60) + ' ms between inputs, successful air deliveries out of 20',
    record.join(' ')
  )
}
let connected
for (let i = 0; i < 4; i++) {
  connected = trip(i, 0, 9, 'beacon', connected)
  assert.ok(connected, 'Continuous rooftop route ' + i)
}
assert.equal(connected.p.loft.quests, 15)
assert.equal(connected.p.loft.clean, 15)
assert.equal(connected.p.loft.beacons, 15)
assert.equal(connected.p.reserve, 1)
assert.equal(post(connected.g, 'accept'), undefined)
console.log('All four letters without touching the street', connected.p.clock.toFixed(2) + ' s')
const arcade = launchAt(3)
arcade.step({ jump: true })
assert.ok(dock(arcade, 5, 6))
jumpGlide(
  arcade,
  [
    [52, -11],
    [65, 5],
    [65, 50],
  ].map(point),
  6
)
assert.equal(arcade.p.loft.rings & 3584, 3584)
const seen = arcade.p.loft.rings | connected.p.loft.rings | trip(1).p.loft.rings
assert.equal(seen, 4095, 'Every ring physically reachable')
const allButEast = fresh().loft
allButEast.rings = 511
const close = launchAt(3, 0, { loft: allButEast })
close.step({ jump: true })
assert.ok(dock(close, 5, 6))
jumpGlide(
  close,
  [
    [52, -11],
    [65, 5],
    [65, 50],
  ].map(point),
  6
)
assert.equal(close.p.loft.rings, 4095)
assert.equal(close.p.reserve, 1)
close.step({}, 420)
assert.equal(close.p.reserve, 1)
console.log('East chain complete, 12 rings, single power cell')
for (const lock of [
  { ride: true },
  { escort: 0 },
  { job: 0 },
  { out: 1 },
  { room: 7 },
  { below: true },
  { radio: { ...fresh().radio, on: true } },
]) {
  const r = launchAt(0, 0, lock)
  r.step({ jump: true })
  assert.equal(r.q.active, false)
}
for (const a of launch) {
  const r = launchAt(a.id)
  r.p.loft.beacons = 15
  r.step({ jump: true })
  waitForLift(r)
  r.step()
  r.step({ jump: true })
  r.step({}, 168)
  assert.equal(r.q.active, false, 'Can close wing to leave an updraft')
  assert.ok(open(r.p.x, r.p.z, false))
}
const g = launchAt(1)
g.step({ jump: true })
assert.ok(greet(g, 1, 9))
const raw = g.g.leap.saved(g.p)
assert.ok(open(raw.x, raw.z, false))
function fromSave(value) {
  globalThis.localStorage = { getItem: (k) => (k === PORT_SAVE ? JSON.stringify(value) : null) }
  const state = readPort()
  delete globalThis.localStorage
  return new Tide(state, crew(), () => {})
}
const old = fromSave({ x: 0, z: 58, victory: 7, known: 18 })
assert.equal(old.p.victory, 7)
assert.equal(old.p.known, 18)
assert.equal(old.loft.active, false)
assert.equal(old.p.loft.deck, -1)
const invalid = fromSave({ x: 0, z: 58, saved: 3, loft: { mail: 4, deck: 10, x: 90, z: 77, quests: -1, rings: 4096 } })
assert.equal(invalid.p.saved, 3)
assert.equal(invalid.loft.active, false)
assert.equal(invalid.p.loft.mail, -1)
assert.equal(invalid.p.loft.quests, 0)
const loaded = fromSave(raw)
assert.equal(loaded.loft.roof, 6)
assert.equal(loaded.leap.y, g.l.y)
assert.equal(residentAt(loaded)?.id, 1)
post(loaded, 'accept')
assert.equal(post(loaded, 'return')?.type, 'returned')
assert.equal(loaded.p.loft.mail, -1)
post(g.g, 'accept')
const foot = g.aim({ x: -31, z: -30 })
g.step({ ...foot, jump: true })
g.step(foot, 70)
assert.ok(g.q.gliding)
const airborne = fromSave(g.g.leap.saved(g.p))
assert.equal(airborne.loft.roof, 6)
assert.equal(airborne.p.loft.mail, 1)
g.step({ jump: true })
assert.equal(g.q.gliding, false)
g.step({}, 180)
assert.ok(!g.q.active && g.l.y === 0)
assert.equal(g.p.loft.mail, 1)
assert.equal(g.p.loft.sealed, false)
assert.ok(open(g.p.x, g.p.z, false))
const loadedWithSail = trip(0)
loadedWithSail.step({ jump: true })
loadedWithSail.g.pulse()
assert.equal(loadedWithSail.q.used, true)
loadedWithSail.step({}, 21)
const y = loadedWithSail.l.y
assert.ok(y > roofs[6].y + 1)
const flash = loadedWithSail.q.flare
loadedWithSail.g.pulse()
assert.equal(loadedWithSail.q.flare, flash)
assert.equal(loadedWithSail.p.jams, 0)
console.log('Surface isolation, old and malformed saves, roof restoration, free fall and single-use sail OK')
const t = rooftopDemo({ delivery: true })
assert.ok(t.events.length >= 5)
assert.equal(t.state[8], 6)
