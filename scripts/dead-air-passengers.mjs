import assert from 'node:assert/strict'
import { createServer } from 'vite'

// Use the real clock, path and save migration. The probe stands in only
// for the speaker output, so a held frame cannot make the test pass twice.
const app = await createServer({
  configFile: false,
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, ws: false, watch: null, hmr: false },
  plugins: [
    {
      name: 'passenger-sound-check',
      enforce: 'pre',
      resolveId(id, importer) {
        if (id === './port-signals' && importer?.endsWith('/port-passengers.ts')) return '\0chimes'
      },
      load(id) {
        if (id === '\0chimes')
          return `import { strikeSign as strike } from '/src/dead-air/port-signals.ts'
            export { thirdKnock } from '/src/dead-air/port-signals.ts'
            export function strikeSign(id,n,...mix){ globalThis.chime(id,n); strike(id,n,...mix) }`
      },
    },
  ],
})
const load = (name) => app.ssrLoadModule('/src/dead-air/' + name + '.ts')
// The real mixer remains locked, just as when the game opens muted.
globalThis.window = { location: { search: '' } }
const { Tide, fresh, readPort, rescued } = await load('tide')
const { seat, passengers, parties, landing, accent, seated } = await load('port-passengers')
const { sites, stopFor, counts, dist, open } = await load('port')
const { thirdKnock } = await load('port-signals')
const { circulation } = await load('port-flow')
const { directions } = await load('port-path')
delete globalThis.window
await app.close()

const game = (state) =>
  new Tide(
    Object.assign(fresh(), state),
    { hero: 0, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) },
    () => {}
  )
assert.equal(new Set(parties.flat()).size, 9)
const dt = 1 / 60
let rounds = 0
let worst = 1
const read = (p) => {
  globalThis.localStorage = { getItem: () => JSON.stringify(p) }
  const loaded = readPort()
  delete globalThis.localStorage
  return loaded
}
function unique(sim) {
  const members = passengers(sim).members
  assert.deepEqual(
    members.map((m) => m.look),
    parties.flat()
  )
  for (const [i, m] of members.entries()) {
    if (!m.aboard) {
      const expected = landing(sim.p, m.group)
      assert.equal(m.place, expected)
      if (sim.p.escort !== m.group) {
        const q = seat(m.group, m.index, expected)
        assert.ok(dist(m, q) < 1e-6 && Math.abs(q.y - m.y) < 1e-6)
        assert.equal(m.seat, Number(seated(expected, m.index)))
        if (expected !== 0 && expected !== 2) assert.ok(open(q.x, q.z, true))
      }
      for (const other of members.slice(0, i)) {
        if (!other.aboard) {
          const gap = dist(m, other)
          worst = Math.min(worst, gap)
          assert.ok(gap > 0.53, 'overlap: ' + m.look + ' + ' + other.look + ' by ' + gap)
        }
      }
    }
  }
}

for (let mask = 0; mask < 64; mask++) {
  const sim = game({ saved: 7, landing: mask })
  unique(sim)
  assert.equal(rescued(sim.p), 42)
}
const previous = fresh()
delete previous.landing
previous.saved = 7
const legacy = read(previous)
assert.equal(legacy.saved, 7)
assert.equal(legacy.landing, 0)
unique(game(legacy))
const stationary = { x: 0, z: 0, sprint: false }
assert.equal(thirdKnock, 1.203)
for (const mode of ['first', 'previous', 'vera', 'far', 'below', 'missed']) {
  const q = { x: 13, z: 39 }
  const sim = game({ ...q, clock: 13, escort: 0, saved: mode === 'previous' ? 2 : 0, van: [q] })
  const { p } = sim
  const lada = passengers(sim).members[0]
  const calls = []
  globalThis.chime = (id, n) => calls.push([id, n, p.clock])
  sim.deposit(3)
  const state = passengers(sim)
  assert.equal(state.event.place, 0)
  const signal = lada.signal
  let scanned = false
  for (let i = 0; i < 720; i++) {
    const age = p.clock - signal
    const quiet = age > 0.8 && age < 1.6
    if (mode === 'vera' && quiet) p.radio.vera = true
    p.x = mode === 'far' && quiet ? 45 : q.x
    p.below = mode === 'below' && quiet
    p.clock += mode === 'missed' && quiet ? 0.84 : dt
    if (!scanned && !lada.aboard) {
      assert.ok(state.event, 'scan while neighbours are still boarding')
      sim.scan = 0.75
      scanned = true
    }
    passengers(sim)
    passengers(sim)
  }
  const expect = mode === 'first' ? [0, 1, 2, 0, 1] : [0, 1, 0, 1]
  assert.deepEqual(
    calls.map(([id, n]) => [id, n]),
    expect.map((n) => [0, n]),
    mode
  )
  if (mode === 'first') {
    assert.ok(Math.abs(calls[2][2] - signal - thirdKnock) < dt)
    assert.ok(Math.abs(calls[2][2] - calls[1][2] - 0.703) < dt)
  }
}
for (const group of parties.keys()) {
  // The actual metro terminal, not a second group at the coach.
  const exit = sites[stopFor[group]]
  const metro = game({ below: true, train: group, crossing: 12, x: exit.x, z: exit.z })
  metro.tick(dt, stationary)
  assert.equal(landing(metro.p, group), 3)
  unique(metro)
  for (const [place, id] of [
    [0, 3],
    [1, 4],
    [2, -1],
  ])
    for (const compact of [false, true]) {
      const [x, z] = [
        [13, 39],
        [-31, -39],
        [-75.3, 9.12],
      ][place]
      const q = { x: x + (compact ? 0 : place === 0 ? -2.54 : 1.55), z: z + (compact ? 0 : place === 1 ? -1 : 1) }
      const van = compact
        ? [{ ...q }]
        : Array.from({ length: 8 }, (_, i) => ({
            x: q.x + (place === 0 ? -1 : 1) * 0.696 * (8 - i),
            z: q.z + 0.05 * i,
          }))
      const sim = game({ ...q, clock: 22.42, power: 16, victory: 15, berth: 1, escort: group, van })
      const { p } = sim
      p.radio.vera = compact || (group === 0 && place === 0)
      const party = passengers(sim).members.filter((m) => m.group === group)
      const actors = party.map((m) => m.look)
      const calls = []
      globalThis.chime = (id, n) => calls.push([id, n, p.clock])
      const check = () => {
        assert.deepEqual(
          calls.map((c) => c.slice(0, 2)),
          [
            [group, 0],
            [group, 1],
          ]
        )
        assert.ok(Math.abs(calls[1][2] - calls[0][2] - (1 + group) * 0.5) < 0.018)
        calls.length = 0
      }
      const before = structuredClone(party)
      sim.deposit(id)
      assert.equal(rescued(p), counts[group])
      assert.equal(landing(p, group), place)
      const state = passengers(sim)
      assert.equal(state.event.group, group)
      assert.ok(party.every((m, i) => dist(m, before[i]) < 0.001))
      let openDoor = 0,
        maxMove = 0
      for (let i = 0; i < 720; i++) {
        const last = party.map(({ x, z }) => ({ x, z }))
        p.clock += dt
        const now = passengers(sim)
        assert.equal(passengers(sim), now)
        assert.equal(now.members.length, 9)
        assert.deepEqual(
          party.map((m) => m.look),
          actors
        )
        for (const [k, m] of party.entries()) {
          maxMove = Math.max(maxMove, dist(m, last[k]))
          assert.ok([m.x, m.y, m.z, m.yaw, m.seat, m.wave].every(Number.isFinite))
        }
        openDoor = Math.max(openDoor, now.door)
        if (i === 46) {
          assert.ok(accent(sim, false) > 0.99)
          p.bearing += 0.5
          accent(sim, false)
        }
        if (i === 60) assert.equal(accent(sim, false), 0)
        if (i === 77) {
          const loaded = game(read(p))
          assert.equal(landing(loaded.p, group), place)
          assert.ok(!passengers(loaded).event)
          unique(loaded)
        }
      }
      assert.ok(maxMove < 0.091, 'teleport: ' + maxMove)
      assert.equal(state.door, 0)
      assert.equal(openDoor, place === 0 ? 1 : 0)
      assert.equal(state.event, undefined)
      check()
      unique(sim)
      sim.scan = 0.75
      passengers(sim)
      for (let i = 0; i < 126; i++) {
        p.clock += dt
        sim.scan = Math.max(0, sim.scan - dt)
        passengers(sim)
      }
      check()
      rounds++
    }
}
// Check the last eight as well as the named trio. Use the real controller,
// passing traffic, two rates of animation and three different patrol phases.
for (let run = 0; run < 6; run++) {
  const sim = game({ x: -28.49, z: 48.25, clock: 8 + run * 2.7 })
  const { p } = sim
  const flow = circulation()
  flow.reset(p, false)
  sim.trafficFree = (x, z) => flow.free(x, z, p, false)
  const ticks = run < 3 ? 2 : 6
  const fps = 60 / ticks
  const previous = new Map()
  const state = passengers(sim)
  function checkCrew(inside = false) {
    const bodies = [p, ...state.members.slice(0, 3)]
    if (!inside) assert.equal(state.shift.crew.length, 8)
    for (const m of state.shift.crew) {
      if (!inside) assert(open(m.x, m.z, sim.bridge, 0.25), 'Worker in scenery')
      const last = previous.get(m.index)
      if (last) assert(dist(last, m) <= 6.41 / fps, 'Worker skipped a stride')
      assert(
        bodies.every((q) => dist(m, q) > 0.55),
        'Two people shared one position'
      )
      bodies.push(m)
      previous.set(m.index, { x: m.x, z: m.z })
    }
  }
  checkCrew()
  sim.escort(0)
  let input
  for (let i = 0; i < fps * 25; i++) {
    if (i % (fps / 5) === 0) {
      const q = directions(sim).find((v) => dist(v, p) > 4) ?? sites[3]
      const d = dist(p, q)
      input =
        sim.range > 7 || dist(p, sites[3]) < 2.75
          ? stationary
          : { x: (q.x - p.x) / d, z: (q.z - p.z) / d, sprint: false }
    }
    for (let j = 0; j < ticks; j++) sim.tick(dt, input)
    passengers(sim)
    flow.advance(p.clock, 1 / fps, [p, ...state.members, ...state.shift.crew], false)
    checkCrew()
    if (dist(p, sites[3]) < 2.75 && dist(sim.tail, sites[3]) < 9) break
  }
  sim.deposit(3)
  passengers(sim)
  assert.equal(rescued(p), 11)
  const arrivals = new Set()
  for (let i = 0; i < 12 * fps; i++) {
    p.clock += 1 / fps
    passengers(sim)
    checkCrew(true)
    for (const m of state.shift.crew)
      if (m.y > 0.33) {
        assert(state.door > 0.5)
        arrivals.add(m.index)
      }
  }
  assert.equal(arrivals.size, 8)
  assert.equal(state.shift.crew.length, 0)
  assert.equal(state.door, 0)
  assert.equal(passengers(game(read(p))).shift.crew.length, 0)
}
delete globalThis.chime
console.log(
  'PASS',
  rounds,
  'arrivals, six full shifts, one-off bus reply, three trains, pulses, camera release, legacy checkpoint, 64 manifests. Smallest settled spacing',
  worst.toFixed(2)
)
