// Optional routes, contested pickups, pursuit and input-only multiplayer replays.
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const v = await createServer({
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const { races } = await v.ssrLoadModule('/src/dead-air/races.ts')
const { branchFinish } = await v.ssrLoadModule('/src/dead-air/race-branches.ts')
await v.close()
const L = 1,
  R = 2,
  U = 4,
  D = 8,
  A = 16,
  B = 32
function follow({ race: r }, id, t, choice = 'all') {
  const p = r.cars[id],
    b = p.branch
  let input = p.heat < (p.key & A ? 80 : 30) && p.charge > 7 && !p.burst ? A : 0
  const g = r.gates.find((g) => g.type !== 'pad' && g.s > p.s && g.s - p.s < 118)
  if (r.mode === 'side') {
    if (b.lane >= 0) {
      const q = r.branches[b.lane],
        next = q.marks.find((m) => m.s > p.s)
      return input | (next?.key ?? 0)
    }
    const q = r.branches.find((q) => q.s > p.s && q.s - p.s < 37)
    if (g?.type === 'drone' && g.s - p.s < 24) return input | D
    if (g?.type === 'block' && g.s - p.s < 24 && !p.jump) return input | B
    if (q && choice !== 'trick') return input | R
    if (p.jump > 39) {
      const style = Math.floor(p.s / 157) % 3
      return input | (style === 2 || p.heat > 64 ? L : style === 0 ? U : R)
    }
    return input
  }
  const q = b.lane >= 0 ? r.branches[b.lane] : g && r.branches.find((q) => q.s === g.s)
  const pad = g && r.gates.find((a) => a.s === g.s && a.type === 'pad')
  const m = q?.marks.find((m) => m.s > p.s)
  const x = (choice !== 'brake' && m ? m.x : pad?.x) ?? 0
  const dx = x - p.x - 3 * p.vx
  if (Math.abs(dx) > 0.058) input |= dx > 0 ? R : L
  if (
    choice !== 'buoys' &&
    !b.cool &&
    b.turn < 9 &&
    ((Math.abs(dx) > 0.57 && p.v > 1.14) || (b.turn > 0 && Math.abs(dx) > 0.08))
  )
    input |= B
  return input
}
function race(mode, seed = 42, count = 1, view, fx = () => {}) {
  return races(mode, { seed, count, power: 0, hero: 0, level: 0, fx, view })
}
function assertRoutes(mode) {
  for (let seed = 0; seed < 256; seed++) {
    const r = race(mode, seed * 8121).race
    assert(r.branches.length > 0)
    for (const [i, q] of r.branches.entries()) {
      assert(q.s < q.end && q.end < r.finish)
      if (i) assert(r.branches[i - 1].end < q.s)
      assert.equal(q.marks[0].s, q.s)
      assert(q.marks.every((m, j) => m.s <= q.end && (!j || m.s - q.marks[j - 1].s >= 10)))
      if (mode === 'side') {
        assert(r.gates.some((g) => g.s === q.s - 5 && g.type === 'block'))
        assert(r.gates.some((g) => g.s > q.s && g.s < q.end && g.type !== 'pad'))
        assert(!r.gates.some((g) => g.s >= q.end && g.s < q.end + 36))
      } else {
        assert(q.marks.every((m) => Math.abs(m.x) < 0.8))
        assert(!r.gates.some((g) => g.s > q.s && g.s <= q.end))
        const entry = r.gates.filter((g) => g.s === q.s)
        assert.equal(entry.length, 2)
        assert(entry.every((g) => Math.abs(g.x - q.marks[0].x) > 0.6))
      }
    }
  }
}
function bonus(p, event, charge, burst = 0) {
  p.event = event
  p.charge += charge
  p.burst = burst
}
function tie(mode, arrival, reverse) {
  const r = race(mode, 42, 3).race
  const q = r.branches[0],
    m = q.marks[0]
  r.cars = r.cars.slice(0, 3)
  for (const p of r.cars) {
    p.branch.from = m.s - arrival[p.id]
    p.s = p.branch.from + 1
    p.jump = 23
    p.x = m.x
    p.key = R
  }
  if (reverse) r.cars.reverse()
  branchFinish(r, bonus, () => {})
  assert(r.cars.every((p) => p.branch.entered === 1))
  return {
    claim: m.claim,
    winners: r.cars
      .filter((p) => p.branch.prizes)
      .map((p) => p.id)
      .sort(),
  }
}
function contact(mode, shield) {
  const r = race(mode, 42, 2).race
  r.cars = r.cars.slice(0, 2)
  const [p, o] = r.cars
  p.branch.from = 18.45
  p.s = 20.12
  p.x = 0
  p.boost = true
  p.branch.target = 1
  p.branch.draft = 23
  o.branch.from = 18.9
  o.s = 19.94
  o.x = 0
  o.key = shield ? (mode === 'top' ? B : D) : 0
  o.duck = mode === 'side' && shield
  const old = o.charge
  branchFinish(r, bonus, () => {})
  if (shield) {
    assert.equal(o.branch.blocks, 1)
    assert.equal(o.branch.losses, 0)
    assert.equal(p.branch.passes, 0)
    assert(o.charge > old)
  } else {
    assert.equal(p.branch.passes, 1)
    assert.equal(o.branch.losses, 1)
    assert.equal(o.charge, old - 6)
    assert(p.burst > 0)
  }
}
function noFreeStunts() {
  const game = race('side')
  const p = game.race.cars[0]
  for (let i = 0; i < 80; i++) game.tick([U | (i === 0 ? B : 0)])
  assert.equal(p.branch.flips, 0)
  assert.equal(p.burst, 0)
  assert.equal(p.event === 'stunt', false)
}
function run(mode, seed, choice, period = 4) {
  const game = race(mode, seed),
    r = game.race,
    p = r.cars[0]
  const b = p.branch
  let key = 0
  for (let t = 0; t < 5400 && !game.result; t++) {
    if (choice === 'blind') {
      const boost = t % 129 < 55 ? A : 0
      key = boost | (mode === 'side' ? (t % 50 < 4 ? B : 0) | U : (t % 102 < 10 ? B : 0) | (t % 102 < 51 ? R : L))
    } else if (t % period === 0) key = follow(game, 0, t, choice)
    game.tick([key])
    assert(p.charge >= 0 && p.charge <= 100 && p.heat >= 0 && p.heat <= 100)
    assert(Number.isFinite(p.v))
    if (p.arrived !== undefined && r.t - Math.ceil(p.arrived) > 120) assert.equal(p.v, 0)
    else assert(p.v > 0)
    if (b.lane >= 0) assert(p.s >= r.branches[b.lane].s && p.s < r.branches[b.lane].end)
  }
  assert(game.result)
  return { time: Math.ceil(p.arrived ?? r.deadline ?? r.t), place: p.place, won: game.result.won, b }
}
function verifyViews(mode, count) {
  const views = [undefined, ...Array.from({ length: count }, (_, i) => i)]
  const events = views.map(() => [])
  const games = views.map((view, i) => race(mode, 12371, count, view, (e) => events[i].push([games[i].race.t, e])))
  const first = games[0]
  let keys = []
  for (let t = 0; t < 5400 && !first.result; t++) {
    if (t % 5 === 0)
      keys = Array.from({ length: count }, (_, i) =>
        follow(first, i, t, i === 1 ? (mode === 'side' ? 'trick' : 'brake') : 'all')
      )
    for (const game of games) game.tick(keys.slice())
  }
  assert(first.result?.won)
  assert(first.race.cars.some((p) => p.branch.clears))
  for (const [i, game] of games.entries()) {
    assert.deepEqual(game.result, first.result)
    assert.deepEqual(game.race.cars, first.race.cars)
    assert.deepEqual(game.race.branches, first.race.branches)
    assert.deepEqual(events[i], events[0])
    const end = structuredClone(game.race.cars)
    game.tick(keys.slice())
    assert.deepEqual(game.race.cars, end)
  }
}
noFreeStunts()
for (const mode of ['side', 'top']) {
  assertRoutes(mode)
  for (const reverse of [false, true]) {
    assert.deepEqual(tie(mode, [0.86, 0.13, 0.67], reverse), { claim: 2, winners: [1] })
    assert.deepEqual(tie(mode, [0.24, 0.24, 0.24], reverse), { claim: 7, winners: [0, 1, 2] })
  }
  contact(mode, true)
  contact(mode, false)
  for (const n of [2, 3]) verifyViews(mode, n)
  const choices = mode === 'side' ? ['all', 'trick', 'blind'] : ['all', 'buoys', 'brake', 'blind']
  const logs = []
  for (const choice of choices) {
    const rows = Array.from({ length: 25 }, (_, j) => run(mode, j * 125711, choice))
    const wins = rows.filter((r) => r.won).length,
      first = rows.filter((r) => r.place === 1).length
    const total = (key) => rows.reduce((n, r) => n + r.b[key], 0)
    if (choice === 'blind') {
      assert(wins <= 4)
      assert.equal(first, 0)
    } else {
      assert(wins >= 21)
      assert(first >= 4)
      assert(total('passes') > 0)
      if (choice === 'all' || choice === 'buoys') assert(total('clears') > 65)
      else if (choice === 'trick') assert(rows.some((r) => r.b.diversity === 7))
      else if (choice === 'brake') assert(total('carves') > 160)
    }
    logs.push({
      mode,
      choice,
      wins,
      first,
      seconds: +(rows.reduce((sum, r) => sum + r.time, 0) / 1500).toFixed(2),
      routes: total('clears'),
      passes: total('passes'),
    })
  }
  console.table(logs)
}
