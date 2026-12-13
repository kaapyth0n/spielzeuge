import { createServer } from 'vite'
import assert from 'node:assert/strict'
const server = await createServer({
  configFile: false,
  logLevel: 'error',
  cacheDir: 'tmp/dead-air/airwaves-lab',
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const load = (name) => server.ssrLoadModule('/src/dead-air/' + name + '.ts')
const { Tide, readPort, fresh, cells } = await load('tide')
const { prepare, transmit, assist, members, clash, hits, canTransmit, turnStrip } = await load('port-airwaves')
const { detail } = await load('port-relics')
const { rendezvous } = await load('port-reunion')
const { radioTalk, radioChoose } = await load('port-probe')
const { emptySleeve } = await load('sleeve')
await server.close()
const game = (props = {}) =>
  new Tide(
    { ...fresh(), ...props },
    { hero: 0, gear: [0, 0, 0], relations: [0, 0, 0, 0, 0, 0], xp: 0, cash: 0 },
    () => {}
  )
const reload = (p) => {
  globalThis.localStorage = { getItem: () => JSON.stringify(p) }
  const data = readPort()
  delete globalThis.localStorage
  return data
}
const all = 7 << 14
const solve = (r) => {
  for (let i = 0; i < 3 && clash(r); i++) assert.notEqual(assist(r), -1)
  assert.equal(clash(r), 0)
  assert.equal(assist(r), -1)
}
// No guesswork about puzzle solvability. Check every possible strip
// setting and station cue, including missing groups and wraparound.
let puzzles = 0,
  takes = 0
for (const groups of [3, 5, 6, 7])
  for (const mode of [0, 1, 2]) {
    if (mode === 2 && groups < 7) continue
    for (let cue = 0; cue < 8; cue++) {
      let valid = 0
      for (let n = 0; n < 512; n++) {
        const r = { mode, groups, cue, offsets: [n & 7, (n >> 3) & 7, n >> 6] }
        const ids = members(r)
        if (r.offsets.some((v, i) => !ids.includes(i) && v)) continue
        const occupied = [...ids, 3].flatMap((i) => hits(r, i))
        const distinct = new Set(occupied).size
        assert.equal(!clash(r), distinct === occupied.length)
        if (!clash(r)) valid++
        solve(r)
        puzzles++
      }
      assert(valid >= 2, 'No alternate arrangements for ' + [mode, groups, cue])
    }
  }
function air(g, mode, id) {
  const p = g.p
  assert(prepare(p, mode))
  const r = p.airwaves.draft
  assert(!transmit(g, id), 'a clashing take must not transmit')
  turnStrip(r, id, 1)
  assert.deepEqual(reload(p).airwaves.draft, r)
  solve(r)
  const sleeve = emptySleeve()
  Object.assign(sleeve.scenes[5], { cut: 1, trust: 2, pattern: [1, 3, 121, 0, 0], mix: 1 })
  assert(transmit(g, id, sleeve))
  const result = p.airwaves.tapes.at(-1)
  assert.equal(result.backing, 121)
  assert(result.trust)
  assert.deepEqual(reload(p).airwaves, p.airwaves)
  assert(!transmit(g, id))
  assert(!prepare(p, 0) && !prepare(p, 1))
  assert.equal(p.ending, mode)
  takes++
  return result
}
for (const saved of [0, 1, 2, 4]) {
  const p = game({ saved, found: all }).p
  for (let i = 0; i < 3; i++) assert(!canTransmit(p, i))
}
for (const saved of [3, 5, 6, 7])
  for (const mode of [0, 1])
    for (const i of [0, 1, 2]) {
      if (!(saved & (1 << i))) continue
      for (const landing of [0, 21, 42, 63]) {
        const g = game({ saved, power: 64, landing }),
          p = g.p
        const t = air(g, mode, i)
        assert.equal(t.landing, landing)
        const snapshot = structuredClone(t)
        assert(!prepare(p, 2))
        if (mode === 1) {
          assert.equal(p.power, 0)
          assert.equal(cells(p), 2)
        }
        p.saved = 7
        p.found = all
        p.victory = 15
        p.berth = 1
        p.keepsakes = 5
        Object.assign(p.radio, { bus: 1, relay: 2, vera: 2 })
        const savedAgain = game(reload(p))
        const b = air(savedAgain, 2, (i + 1) % 3)
        assert.deepEqual(savedAgain.p.airwaves.tapes[0], snapshot)
        assert.equal(savedAgain.p.airwaves.tapes.length, 2)
        assert(b.sprig && b.vera === 2 && b.berth === 1)
        assert(!prepare(savedAgain.p, 2))
      }
    }
for (const ending of [0, 1, 2]) {
  const old = game({ ending, saved: ending === 2 ? 7 : 5, found: all, victory: 15, packages: 6, clock: 325.6 }).p
  delete old.airwaves
  for (const broken of [
    undefined,
    null,
    { tapes: [null] },
    { tapes: [{ mode: 1, groups: 3, offsets: [1, 2, 'X'] }], draft: { cue: -3 } },
    'stale',
  ]) {
    const p = reload({ ...old, airwaves: broken })
    assert.equal(p.ending, ending)
    assert.equal(p.victory, 15)
    assert.equal(p.packages, 6)
    assert.equal(p.airwaves.tapes.length, 1)
    assert(p.airwaves.tapes[0].legacy)
    assert.equal(clash(p.airwaves.tapes[0]), 0)
    assert(!canTransmit(p, 0) && !canTransmit(p, 1))
    p.saved = 7
    assert.equal(canTransmit(p, 2), ending !== 2)
  }
}
// Causality outside the dialogue. Reach a previously unavailable relay,
// locate a cache over 24 metres away, or sprint under the channel.
const dt = 1 / 60
for (const id of [0, 1, 2]) {
  const g = game({ saved: 7 })
  air(g, 0, id)
  const keys = detail(g, 'power').choices.map((c) => c.key)
  assert.deepEqual(keys, id === 0 ? ['p4', 'p5', 'p6'] : [])
  if (id === 0) {
    detail(g, 'power', 'p4')
    assert(g.active(4))
    assert.equal(cells(g.p), 1)
  }
  g.pulse()
  g.tick(dt, { x: 0, z: 0, sprint: false })
  assert.equal(!!(g.p.known & (1 << 14)), id === 1)
  g.p.below = true
  Object.assign(g.p, { x: 0, z: 38 })
  for (let i = 0; i < 20; i++) g.tick(dt, { x: 0, z: 1, sprint: true })
  assert.equal(g.stamina === 100, id === 2)
}
const pace = []
for (const mode of [0, 1]) {
  const g = game({ saved: 3 })
  air(g, mode, 1)
  Object.assign(g.p, {
    escort: 2,
    x: 0,
    z: 58,
    van: [
      { x: 0, z: 46 },
      { x: 0, z: 52 },
      { x: 0, z: 58 },
    ],
  })
  for (let i = 0; i < 45; i++) g.tick(dt, { x: 0, z: 0, sprint: false })
  pace.push(g.tail.z)
}
assert(pace[0] > pace[1] + 0.6)
// Doors may be visited in either order. The sprig must never suppress
// the first step, appear overnight, or reset the selected generator.
for (const post of [false, true])
  for (const vera of [1, 2])
    for (const choice of ['rescue', 'tower']) {
      const g = game({ victory: 15, keepsakes: post ? 1 : 5 })
      Object.assign(g.p.radio, { bus: 1, relay: 1, vera })
      const first = rendezvous(g)
      assert.match(first.line.ru, /боюсь/)
      assert.equal(
        first.choices.some((c) => c.key === 'sprig'),
        !post
      )
      const step = rendezvous(g, 'tea')
      assert.match(step.line.ru, /Первый шаг/)
      const resumed = game(reload(g.p))
      assert(rendezvous(resumed).choices.some((c) => c.key === choice))
      assert.equal(rendezvous(resumed, choice).person, -2)
      const before = JSON.stringify(resumed.crew)
      if (post) detail(resumed, 'letter', 'send')
      assert(rendezvous(resumed).choices.some((c) => c.key === 'sprig'))
      const sprig = rendezvous(resumed, 'sprig')
      assert.match(sprig.line.ru, /тамариск/)
      assert.doesNotMatch(sprig.line.ru, /вчера/i)
      const now = JSON.stringify(resumed.crew)
      rendezvous(resumed, choice)
      rendezvous(resumed, 'remember')
      assert.equal(JSON.stringify(resumed.crew), now)
      if (!post) assert.equal(before, now)
      Object.assign(resumed.p, { room: 7, rx: -3.35, rz: -1.3 })
      assert.match(radioTalk(resumed, 'nika').line.ru, /ручку/)
      assert.match(radioChoose(resumed, 'nika', 'tea').line.en, /white/)
    }
console.log('DEAD AIR · airwaves', { puzzles, takes, pace, legacy: true, repairs: true, tea: true })
