import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { pilot } from './dead-air-races.mjs'
// Install storage before the game reads the playthrough revision.
const db = new Map()
globalThis.localStorage = { getItem: (k) => db.get(k) ?? null, setItem: (k, v) => db.set(k, v) }
const app = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null },
})
const load = (name) => app.ssrLoadModule('/src/dead-air/' + name + '.ts')
const { races } = await load('races')
const { ahead, Stripe, limit, lastChance, rollout } = await load('race-flag')
const { Midnight, cupSlot, lockOn } = await load('race-cup')
const { fresh, Tide } = await load('tide')
const { stamp, photoStamp } = await load('race-lap')
const { finishGap } = await load('race-photo')
{
  const a = 2614.383141894559,
    b = 2614.397256253437
  const r = { cars: [{ arrived: a }, { arrived: b }, { arrived: 2670 }] }
  assert.equal(stamp(a), stamp(b))
  assert.equal(photoStamp(r, a), '0:43.573052')
  assert.equal(photoStamp(r, b), '0:43.573288')
  assert.equal(photoStamp(r, 2670), '0:44.500')
  assert.equal(finishGap(b, a), '+0.000235')
  assert.equal(finishGap(a, b), '−0.000235')
  assert.equal(finishGap(a, a), '±0.000')
  assert.equal(photoStamp({ cars: [{ arrived: a }, { arrived: a }] }, a), stamp(a))
  assert.equal(photoStamp({ cars: [{ arrived: 3600.000046 }] }, 3599.999995), '1:00.000000')
}
await app.close()
const play = (mode = 'drive', count = 3, seed = 421, league = false, pick = 0) =>
  races(mode, { count, level: 0, power: 0, seed, hero: 0, league, pick, fx() {} })
{
  const { race: r } = play()
  const [a, b, c] = r.cars
  const stripe = new Stripe(r.cars, () => {})
  const finish = r.finish
  a.s = finish - 0.6
  b.s = finish - 0.2
  c.s = finish - 0.3
  stripe.capture(r)
  a.s += 2
  b.s += 0.85
  c.s += 1
  r.t = 2385
  assert(!stripe.step(r))
  assert.equal(r.deadline, 2385)
  assert.equal(b.place, 1)
  assert.equal(a.place, 2)
  assert.equal(c.place, 2)
  assert(b.arrived < a.arrived)
  assert(Math.abs(a.arrived - (2384 + 0.3)) < 1e-8)
  const time = b.arrived
  a.s = finish + 22
  for (let i = 1; i <= rollout; i++) {
    r.t++
    const result = stripe.step(r)
    assert.equal(!!result, i === rollout)
    if (result) assert(result.highlights[1].en.includes(stamp(time)))
  }
  assert.equal(b.arrived, time)
  assert.equal(ahead(a, c), 0)
}
// A straggler can finish on the very last allowed tick. The next one cannot.
for (const offset of [0, 1]) {
  const { race: r } = play('side')
  const [a, b, c] = r.cars
  const stripe = new Stripe(r.cars, () => {})
  a.s = b.s = c.s = r.finish - 1
  const first = 2041
  for (r.t = first; r.t <= first + lastChance + rollout; r.t++) {
    stripe.capture(r)
    if (r.t === first) a.s++
    if (r.t === first + 1) b.s++
    if (r.t === first + lastChance + offset) c.s++
    const result = stripe.step(r)
    if (result) {
      assert.equal(r.deadline, first + lastChance)
      assert.equal(r.t - r.deadline, offset ? 60 : rollout)
      assert.equal(c.arrived === undefined, !!offset)
      break
    }
  }
}
{
  const { race: r } = play('top')
  const stripe = new Stripe(r.cars, () => {})
  r.t = limit
  assert(!stripe.step(r))
  assert.equal(r.deadline, limit)
  r.t += 60
  const result = stripe.step(r)
  assert(!result.won)
  assert.equal(result.highlights[0].de, 'Nicht im Ziel')
}
// Test that a rival different from the one selected cannot fill the signal.
{
  const { race: r } = play('drive', 1, 2445, true, 2)
  const p = r.cars[0],
    driver = r.cars.find((q) => q.rival?.index === 2)
  p.s = 400
  p.x = 0.7
  p.draft = true
  p.charge = 14
  r.t = 555
  driver.s = 450
  driver.x = 0.7
  for (let i = 0; i < 80; i++) lockOn(r)
  assert.equal(r.hunt.ticks, 0)
  driver.s = 421
  for (let i = 0; i < 52; i++) lockOn(r)
  driver.x = -0.5
  for (let i = 0; i < 4; i++) lockOn(r)
  assert.equal(r.hunt.ticks, 44)
  driver.x = 0.7
  for (let i = 0; i < 60; i++) lockOn(r)
  assert.equal(r.hunt.read, true)
  assert.equal(p.charge, 38)
}
// Full persisted championship with a tie broken by first places, then last finish.
db.clear()
let championship = new Midnight()
for (const [i, [course, pick, a, b, c, d, read]] of [
  [1, 2, 2, 1, 3, 4, true],
  [2, 0, 1, 4, 2, 3, false],
  [0, 1, 1, 3, 4, 2, true],
].entries()) {
  championship.choose(course, pick)
  const { race: r } = play(championship.mode, 1, championship.seed, true, pick)
  for (const q of r.cars) {
    q.place = [a, b, c, d][q.human ? 0 : q.rival.index + 1]
    q.arrived = 2222.33 + q.place
  }
  r.hunt.read = read
  assert(!championship.finish(r))
  r.deadline = 2234
  assert(championship.finish(r))
  assert(!championship.finish(r))
  championship = new Midnight()
  assert.equal(championship.round, i + 1)
  assert.equal(championship.challengeWon, true)
  assert(championship.hasRoute(course) && championship.hasDriver(pick))
}
assert(championship.end && championship.champion)
assert.equal(championship.table[0].points, 15)
assert.equal(championship.learned, 7)
championship.fit(1)
championship.newRun()
const next = new Midnight()
assert.equal(next.tune, 1)
assert.equal(next.round, 0)
assert.equal(next.wins, 1)
const v = JSON.parse(db.get(cupSlot))
const leg = (ranks, pick) => ({ course: pick, pick, ranks, time: 2000, read: false })
v.legs = [leg([1, 2, 3, 4], 0), leg([2, 1, 3, 4], 1)]
db.set(cupSlot, JSON.stringify(v))
assert.equal(new Midnight().table[0].id, 1)
v.legs[1].pick = 0
db.set(cupSlot, JSON.stringify(v))
assert.equal(new Midnight().round, 0)
delete globalThis.localStorage
assert.equal(new Midnight().round, 0)
// Garage parts operate on a real road in the port. No gear bonus and no shortcuts.
function port(tune, ticks, throttle, velocity, steer = 0) {
  const p = { ...fresh(), x: 0, z: 49, ride: true }
  const g = new Tide(p, { hero: 0, cash: 0, xp: 0, gear: [0, 0, 0], relations: [0, 0, 0, 0, 0, 0] }, () => {})
  g.stamina = 58
  g.tune = tune
  g.vz = -velocity
  for (let i = 0; i < ticks; i++) g.tick(1 / 60, { x: steer, z: -throttle, sprint: throttle > 0 })
  return g
}
const launch = port(0, 12, 1, 0).speed - port(-1, 12, 1, 0).speed
const regen = port(1, 8, -1, 18).stamina - port(-1, 8, -1, 18).stamina
const endurance = port(2, 106, 1, 13).stamina - port(-1, 106, 1, 13).stamina
console.log('Port bike: launch m/s, brake and straight stamina deltas', launch, regen, endurance)
assert(launch > 3 && regen > 10 && endurance > 3)
assert.equal(port(2, 106, 1, 13, 0.4).straight, 0)
let total = 0,
  all = 0,
  tight = 0,
  beyond = 0
for (const mode of ['drive', 'side', 'top']) {
  for (let n = 0; n < 40; n++) {
    const g = play(mode, 3, n * 42743 + 1)
    const { cars } = g.race
    const masks = []
    let photo = false,
      arrival
    while (!g.result && g.race.t < 5850) {
      const t = g.race.t
      for (let i = 0; i < 3; i++) if (t % [5, 7, 10][i] === 0) masks[i] = pilot(g, i)
      g.tick(masks)
      if (g.shutter) {
        photo = true
        assert.ok(g.photoTime <= g.race.t - 47 && g.photoTime > g.race.t - 59)
      }
      if (g.race.closing && !arrival) arrival = Math.min(...cars.slice(0, 3).map((p) => p.arrived ?? Infinity))
    }
    assert(g.result && photo)
    assert(g.race.deadline <= Math.ceil(arrival) + lastChance)
    const crew = cars.slice(0, 3).sort(ahead)
    total += crew.length
    all += crew.filter((p) => p.arrived !== undefined).length
    tight += Number(Math.abs(crew[0].arrived - crew[1].arrived) < 11)
    beyond += Number(g.result.scores[crew[0].id] !== Math.max(...g.result.scores))
    for (const p of crew)
      if (p.arrived !== undefined) {
        assert.equal(p.place, cars.filter((q) => q.arrived < p.arrived).length + 1)
        assert(g.result.highlights[p.id].ru.includes(photoStamp(g.race, p.arrived)))
      }
  }
}
console.log(
  '120 split-screen races: crossed, total, close finishes, trick score leader differed from first human',
  all,
  total,
  tight,
  beyond
)
assert.equal(all, total)
