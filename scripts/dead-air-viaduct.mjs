import assert from 'node:assert/strict'
import { createServer } from 'vite'
// The game snapshots the save revision at module load. An empty browser
// returns null for an absent key. Undefined means storage is unavailable.
const data = new Map()
globalThis.localStorage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) }
const server = await createServer({ logLevel: 'error', server: { middlewareMode: true, hmr: false, watch: null } })
const { races, bendAt } = await server.ssrLoadModule('/src/dead-air/races.ts')
const { forkNear, lip, target } = await server.ssrLoadModule('/src/dead-air/race-switch.ts')
const { Timelapse, stamp, club } = await server.ssrLoadModule('/src/dead-air/race-lap.ts')
const { rng, A, B, R, L } = await server.ssrLoadModule('/src/dead-air/engine.ts')
const { Tide, fresh } = await server.ssrLoadModule('/src/dead-air/tide.ts')
await server.close()
function play(seed, policy, delay = 11, n = 1, view, record = false) {
  const game = races('drive', { count: n, hero: 0, power: 0, seed, level: 0, view, fx() {} })
  const { race } = game
  const p = race.cars[0]
  const tracker = new Timelapse()
  tracker.select(race, record)
  const rand = rng(seed ^ 9829)
  let mask = 0,
    next = 0,
    flight = 0,
    lane = 0,
    hit = 0,
    last = 0,
    contact = 0,
    pass = 0
  for (let i = 0; i < 5500 && !game.result; i++) {
    if (i >= next) {
      next = i + delay + Math.floor(rand() * 5)
      const g = race.gates.find((g) => g.s - p.s > 0 && g.s - p.s < 116 && g.type === 'pad')
      const fork = forkNear(p.s)
      const jump = fork && policy !== 'idle' && policy !== 'held' && policy !== 'lane'
      const d = fork && p.s - fork.entry
      // An imperfect thumb aims within 12% of the projected road width and
      // reconsiders the next position about four times a second.
      const aim =
        fork && d < target + 7
          ? fork.sign * (jump ? (d > lip - 5 && policy !== 'straight' ? -0.32 : 0.59) : -0.59)
          : g?.x ?? 0
      const dx = aim - p.x - 3 * p.vx + (rand() - 0.5) * 0.24
      const turn = bendAt(race, p.s)
      const brake = Math.abs(dx) > 0.45 && turn * dx > 0.00013 && p.drift < 12 && !fork
      const spend = p.charge > 12 && p.heat < (p.key & A ? 80 : 22) && !p.burst
      mask = (Math.abs(dx) < 0.1 ? 0 : dx > 0 ? R : L) | (brake ? B : spend ? A : 0)
      if (policy === 'idle') mask = 0
      if (policy === 'held') mask = A
    }
    game.tick([mask, R | A, L | B])
    if (record) {
      tracker.tick(race)
      if (tracker.rival) {
        assert.ok(Number.isFinite(tracker.rival.delta))
        assert.ok(Math.abs(tracker.rival.s - p.s) < 1.9)
      }
    }
    if (p.arrived === undefined) assert.ok(p.s > last)
    else assert.ok(p.s >= last && race.t - Math.ceil(p.arrived) <= (n > 1 ? 372 : 132))
    last = p.s
    if (p.hit === 42) hit++
    if (p.contact === 27) contact++
    if (p.cooling === 24) lane++
    flight = Math.max(flight, p.flight)
    pass = Math.max(pass, p.passes)
  }
  assert.ok(game.result)
  return {
    ai: Math.min(...race.cars.slice(1).map((o) => o.s - p.s)),
    time: p.arrived ?? race.deadline ?? race.t,
    win: Number(game.result.won),
    first: Number(p.place === 1),
    flight,
    lane,
    hit,
    pass,
    ring: p.rings,
    contact,
    place: p.place,
    record: tracker.record,
  }
}
const report = []
const mean = (a, key) => Number((a.reduce((s, b) => s + b[key], 0) / a.length).toFixed(2))
for (const [policy, delay] of [
  ['idle', 13],
  ['held', 13],
  ['straight', 13],
  ['lane', 13],
  ['air', 13],
  ['air', 19],
  ['air', 6],
]) {
  const runs = Array.from({ length: 36 }, (_, k) => play(89797 * k + 1, policy, delay))
  const row = { policy, delay }
  for (const key of ['win', 'first', 'time', 'place', 'ai', 'hit', 'flight', 'ring', 'lane', 'pass', 'contact'])
    row[key] = mean(runs, key)
  report.push(row)
}
console.table(report)
for (const profile of report.slice(0, 2)) assert.equal(profile.win, 0)
assert.ok(report[3].lane > 1 && report[3].win > 0.4)
assert.ok(report[4].ring > 0.66 && report[4].win > 0.4)
assert.ok(report[6].ring > 1.3 && report[6].time < report[2].time)
const one = play(club, 'air', 8, 1, undefined, true)
assert.ok(one.record)
const two = play(club, 'air', 8, 1, undefined, true)
assert.equal(two.record, false)
assert.equal(new Timelapse().best.time, one.time)
console.log('Club replay', stamp(two.time), 'checked with', data.values().next().value.length, 'bytes')
for (const count of [2, 3]) {
  const local = play(42, 'air', 11, count)
  for (let slot = 0; slot < count; slot++) assert.deepEqual(play(42, 'air', 11, count, slot), local)
}
console.log('Both forks, contact physics and all network views passed')

function corner(win, steer = 1, hold = true) {
  const p = { ...fresh(), x: 0, z: 49, ride: true }
  const g = new Tide(p, { hero: 0, cash: 0, xp: 0, gear: [0, 0, 0], relations: [0, 0, 0, 0, 0, 0] }, () => {})
  if (win) g.win(8)
  g.vz = -15
  for (let i = 0; i < 17; i++) g.tick(1 / 60, { x: steer, z: -1, sprint: true })
  const charge = g.bank
  for (let i = 0; i < 8; i++) g.tick(1 / 60, { x: 0, z: -1, sprint: hold })
  return { charge, seconds: g.overdrive, speed: g.speed }
}
const old = corner(false),
  newLine = corner(true)
assert.equal(old.seconds, 0)
assert.equal(corner(true, 0).seconds, 0)
assert.equal(corner(true, 1, false).seconds, 0)
assert.ok(newLine.seconds > 0.3 && newLine.speed > old.speed + 1.5)
assert.ok(corner(true, -1).seconds > 0.3)
console.log("Vega's turn left and right, before and after the garage race passed")
