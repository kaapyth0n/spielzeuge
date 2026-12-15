import assert from 'node:assert/strict'
import { race, play } from './dead-air-race-team.mjs'

const U = 4,
  A = 16
function choices(mode, count, move) {
  const g = race(mode, 42, count)
  const r = g.race,
    q = r.relay
  const first = [A | U, A | U, A].slice(0, count)
  for (let t = 0; t < 20 && !q.wave; t++) g.tick(first)
  assert.ok(q.wave, mode + ' missing exchange')
  const { at, to, helper } = q.wave
  const fed = move === 'triple' || move === 'shield'
  assert.equal(to, 1)
  assert.equal(helper, count === 3 ? 2 : 0)
  for (let t = 1; t <= 78 && q.wave; t++) {
    const keys = Array(count).fill(move === 'held' ? U : 0)
    if (t === 23 && fed) keys[helper] = U
    if (t === 55 && (move === 'triple' || move === 'boost')) keys[to] = U
    if (t >= 41 && move === 'early') keys[to] = U
    const charge = r.cars[helper].charge
    g.tick(keys)
    if (t === 23 && fed) assert.ok(r.cars[helper].charge <= charge - 11)
  }
  const launch = move === 'boost' || move === 'triple'
  assert.equal(q.wave, undefined)
  assert.equal(q.flash.mode, move === 'early' || move === 'held' ? 'charge' : move)
  assert.equal(q.flash.at - at, launch ? 55 : 78)
  assert.equal(q.crew[helper].feeds, +fed)
  assert.equal(q.crew[to].sync, +launch)
  if (launch) {
    assert.ok(r.cars[0].burst > 0 && r.cars[1].burst > 0)
    assert.equal(q.flash.team, move === 'boost' ? 3 : (1 << count) - 1)
    if (count === 3) assert.equal(r.cars[2].burst > 0, fed)
  }
  if (move === 'shield') assert.equal(q.guard, helper)
}
// The finish fixtures start mid-race. A car on the 3D starting grid is
// stationary and cannot cover the final 0.1 units in the first tick.
function approach(r, id, gap) {
  const car = r.cars[id]
  car.s = r.finish - gap
  car.v = car.pace
}
function runIn(mode, far) {
  const g = race(mode, 42, 3)
  const r = g.race,
    q = r.relay
  for (const [i, s] of q.crew.entries()) {
    Object.assign(s, { stamps: 2, active: 150, driven: 250 })
    approach(r, i, [0.1, 78, far ? 720 : 130][i])
  }
  q.train = r.finish - 30
  g.tick([A, A, A])
  assert.equal(q.outcome, 'won')
  assert.equal(g.result, undefined)
  const stamp = g.photoTime
  assert.ok(stamp > 0 && stamp < 1)
  assert.equal(q.crew[0].time, stamp)
  const first = r.cars[0].s
  g.tick([U, 0, 0])
  assert.equal(q.crew[0].aided, 1)
  assert.ok(r.cars[2].burst > 0)
  let photos = 0
  while (!g.result && r.t < 365) {
    g.tick([0, 0, r.t % 12 === 0 ? A : 0])
    assert.equal(g.photoTime, stamp)
    if (g.shutter) photos++
  }
  assert.ok(g.result?.won)
  assert.ok(r.cars[0].s > first)
  assert.equal(q.crew[0].time, stamp)
  assert.ok(q.crew[1].time > stamp)
  assert.equal(q.crew[2].time === undefined, far)
  assert.equal(q.end.closing - q.end.at === 240, far)
  assert.equal(photos, 20)
}
function rescue(mode) {
  const g = race(mode, 42, 2),
    r = g.race,
    q = r.relay
  q.crew[0].stamps = q.crew[1].stamps = 2
  approach(r, 0, 0.1)
  q.free = { s: r.finish - 12, x: 0, from: 0, life: 1 }
  g.tick([A, A])
  assert.ok(q.crew[0].docked)
  assert.equal(q.owner, 1, 'Recovery drone must not credit a driver beyond the beam')
  assert.equal(q.outcome, undefined)
}
function remote(mode, count) {
  const logs = Array.from({ length: count + 1 }, () => [])
  const games = logs.map((log, k) => race(mode, 42, count, k === 0 ? undefined : k - 1, (fx) => log.push(fx)))
  const g = games[0],
    r = g.race,
    q = r.relay,
    buttons = []
  let pictures = 0
  while (!g.result && r.t < 5800) {
    for (let i = 0; i < count; i++) {
      if (r.t && (r.t + i * 3) % 10) continue
      let k = play(r, i, r.t)
      if (q.wave && r.t - q.wave.at >= 53 && r.t - q.wave.at <= 64) k |= U
      buttons[i] = k
    }
    for (const game of games) game.tick(buttons)
    if (g.shutter) pictures++
  }
  assert.equal(g.result?.won, true)
  assert.equal(pictures, 20)
  assert.ok(q.crew.some((s) => s.sync))
  assert.ok(q.crew.some((s) => s.feeds))
  for (const [i, other] of games.entries()) {
    assert.deepEqual(other.race.cars, r.cars)
    assert.deepEqual(other.race.relay, q)
    assert.equal(other.photoTime, g.photoTime)
    assert.deepEqual(other.result, g.result)
    assert.deepEqual(logs[i], logs[0])
  }
  console.log(
    mode,
    count,
    g.result.won,
    q.crew.map((s) => [s.stamps, s.sync, s.feeds, s.time])
  )
}
for (const mode of ['side', 'top', 'drive']) {
  runIn(mode, false)
  runIn(mode, true)
  rescue(mode)
  for (const count of [2, 3]) {
    for (const move of ['boost', 'triple', 'shield', 'charge', 'held', 'early']) choices(mode, count, move)
    remote(mode, count)
  }
}
console.log('Relay currents, fresh presses, donor cost, photo burst, personal rollout, cutoffs and remote parity OK')
