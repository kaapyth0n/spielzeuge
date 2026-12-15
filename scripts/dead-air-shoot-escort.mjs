import assert from 'node:assert/strict'
import { practice, pilots } from './dead-air-shoot.mjs'
import { pathToFileURL } from 'node:url'
const L = 1,
  R = 2,
  U = 4,
  D = 8,
  A = 16,
  B = 32
const shift = (x, n = 14) => (Math.abs(x) <= n ? 0 : x > 0 ? R : L)
const rise = (x, n = 14) => (Math.abs(x) <= n ? 0 : x > 0 ? D : U)
export function escortPilot(mode, v, t, i, choice = 0) {
  const e = v.escort,
    p = v.crew[i],
    count = v.crew.length
  const own = { ...v, crew: [p], gates: v.gates.map((g) => ({ ...g, passed: g.passed >> i })) }
  // Split up for the visible contacts. The last pilot can finish alone.
  if (v.echoes.length) own.relay = [v.relay, ...v.echoes][i % (v.echoes.length + 1)]
  const a = pilots[mode](own, t)
  const lost = e.team.findIndex((s) => s.down)
  if (lost !== -1 && p.hp > 0) {
    const target = v.crew[lost]
    return shift(target.x - p.x) | (mode === 'run' ? D : rise(target.y - p.y))
  }
  if (mode === 'run') {
    const q = e.supply
    if (q) {
      if (!q.taken && (i === e.section % count || !v.crew[e.section % count].hp)) {
        return A | U | shift(207 - p.x)
      }
      if (q.carrier === -1 && q.taken) {
        return A | D | shift(q.x - p.x)
      }
      if (q.carrier === i) {
        const dist = (e.rear?.x ?? 700) - p.x
        if (dist < 95) return D | shift(dist)
        return a | (p.y < 256 && !v.relay ? D : 0)
      }
    }
  } else {
    if (e.voting && (i === e.section % count || !v.crew[e.section % count].hp)) {
      const dx = (choice === 1 ? 438 : 202) - p.x
      return shift(dx) | rise(246 - p.y) | (Math.abs(dx) < 40 ? 0 : A)
    }
    const q = e.barge
    // Keep the old pilot for old rooms. A full escort follows the last
    // pair to the lock: the hull can still be hit as far up as y=50.
    if (q && (q.y > 80 || e.enhanced) && (i === q.who || !v.crew[q.who].hp)) {
      const danger = e.hunters[0]
      if (danger || q.age < 80) {
        const gate = own.gates.find((g) => !(g.passed & 1) && Math.abs(g.y - p.y) < 55)
        const x = gate ? gate.x : q.x
        return A | shift(x - p.x) | rise(q.y + 44 - p.y) | (p.charge >= 100 && danger?.age >= 53 ? B : 0)
      }
    }
  }
  return a
}
const setup = (count, seed = 899) => ({ count, seed, hero: 0, power: 0, level: 0, fx: () => {} })
function series(shoot, mode, count, seed, choice, period) {
  const options = setup(count, seed)
  const game = shoot(mode, options)
  const masks = []
  let keys
  let separated = false,
    aid = false
  for (let t = 0; t < 5200 && !game.result; t++) {
    const v = game.view()
    if (t % period === 0) keys = v.crew.map((p, i) => escortPilot(mode, v, t, i, choice))
    if (v.echoes.length) separated = true
    if (v.escort.aid) aid = true
    game.tick(keys)
    masks.push(keys)
  }
  const v = game.view(),
    result = game.result
  assert.ok(result)
  assert.ok(result.scores.every((n) => Number.isSafeInteger(n) && n >= 0))
  assert.equal(result.highlights.length, count)
  for (const line of result.highlights) {
    for (const lang of ['ru', 'de', 'en']) assert.ok(line[lang] && line[lang].length < 60)
    assert.ok(!JSON.stringify(line).includes('NaN'))
  }
  assert.ok(v.escort.saved.every((k) => k === (mode === 'run' ? 'spark' : choice === 1 ? 'jet' : 'med')))
  if (result.won && v.escort.saved.length) assert.ok(aid)
  if (seed === 899) {
    const repeat = shoot(mode, options)
    for (const key of masks) repeat.tick(key)
    assert.deepEqual(repeat.result, result, 'replay must be deterministic')
    assert.deepEqual(repeat.view().escort.team, v.escort.team)
  }
  return {
    won: result.won,
    hp: v.crew.reduce((n, p) => n + p.hp, 0),
    saved: v.escort.saved.length,
    cover: v.escort.team.reduce((n, p) => n + p.cover, 0),
    separated,
    score: result.scores.reduce((a, b) => a + b, 0),
  }
}

// Precision tests inject one impact into a fresh practice game. The combat,
// down timer, contact checks, power drains and rewards all run normally.
function rescue(shoot, mode) {
  const g = shoot(mode, setup(3)),
    state = g.view()
  const [left, player, right] = state.crew
  const knock = () => {
    player.hp = 1
    player.shield = 0
    state.rays.push({ x: player.x, y: player.y, dx: 0, dy: 0, owner: -1 })
    g.tick([0, 0, 0])
    assert.equal(player.hp, 0)
  }
  knock()
  assert.ok(state.escort.team[1].down)
  for (let t = 0; t < 10; t++) g.tick([R | A, 0, L | A])
  for (let t = 0; t < 12; t++) g.tick([A, 0, A])
  assert.equal(state.escort.team[1].revive, 0, 'no healing while firing')
  for (let t = 0; t < 16; t++) g.tick([0, 0, 0])
  assert.ok(player.hp > 0 && player.shield > 0)
  assert.deepEqual([left.score, right.score], [180, 180])
  knock()
  for (let t = 0; t < 48; t++) g.tick([0, 0, 0])
  assert.equal(player.hp, 0, 'one rescue per victim')
  assert.equal(state.escort.team[1].down, 0)
}
function charge(shoot) {
  const game = shoot('run', setup(1))
  const v = game.view(),
    p = v.crew[0]
  for (let t = 0; t < 32; t++) game.tick([0])
  v.rays.push({ x: p.x + 22, y: p.y - 10, dx: -1, dy: 0, owner: -1 })
  game.tick([A])
  assert.ok(v.rays.every((r) => r.owner === 0))
  assert.equal(v.rays.filter((r) => r.charged).length, 1)
  assert.equal(p.focus, 0)
  for (let t = 0; t < 12; t++) game.tick([A])
  assert.equal(v.rays.filter((r) => r.charged).length, 1, 'no charged shot from holding fire')
  assert.ok(v.rays.some((r) => !r.charged))
}
function votes(shoot) {
  const game = shoot('fly', setup(3))
  const v = game.view()
  for (let t = 0; t < 23; t++) game.tick([A, A, A])
  v.crew.forEach((p, i) => {
    p.x = i === 0 ? 202 : 438
    p.y = 246
  })
  for (let t = 0; t < 10; t++) game.tick([0, 0, 0])
  assert.equal(v.escort.barge.kind, 'jet')
  assert.deepEqual(v.escort.barge.pilots, [1, 2])
}
function chain(shoot) {
  const game = shoot('fly', setup(3))
  const state = game.view()
  for (let t = 0; t < 80 && !state.drones.length; t++) game.tick([0, 0, 0])
  assert.equal(state.drones.length, 1)
  game.tick([B, B, B])
  assert.deepEqual(
    state.crew.map((p) => p.score),
    [50, 50, 50],
    'no same-frame pulse priority'
  )
  const ship = { x: 320, y: 280 }
  const e = state.escort
  const move = (p, x, y) => {
    p.x = x
    p.y = y
  }
  // Two shields share a single expense. The third pilot is outside the zone.
  e.barge = { ...ship, kind: 'med', lane: 320, hp: 2, age: 40, shield: 0, flash: 0, who: 0, pilots: [0] }
  e.hunters = [{ x: 320, y: 280, age: 90, hp: 3, flash: 0, marks: [0, 0, 0], volley: [0, 0, 0] }]
  for (const [i, p] of state.crew.entries()) {
    move(p, i === 2 ? 430 : 320, 280)
    p.burst = 0
    p.charge = 100
  }
  game.tick([0, 0, 0])
  assert.deepEqual(
    state.crew.map((p) => p.charge),
    [88, 88, 100]
  )
  assert.equal(e.barge.hp, 2)
  assert.deepEqual(
    e.team.map((s) => s.cover),
    [1, 1, 0]
  )
}
function handoff(shoot) {
  const game = shoot('run', setup(2))
  const state = game.view(),
    e = state.escort
  for (let t = 0; t < 350 && !e.supply?.taken; t++) game.tick([U | A, 0])
  assert.equal(e.supply?.carrier, 0)
  const [p, q] = state.crew
  const hit = (p) => {
    p.shield = 0
    state.rays.push({ x: p.x, y: p.y, dx: 0, dy: 0, owner: -1 })
  }
  hit(p)
  game.tick([0, 0])
  assert.equal(e.supply.carrier, -1)
  assert.ok(e.supply.lock > 0)
  q.x = p.x + 17
  q.y = p.y
  game.tick([0, 0])
  assert.equal(e.supply.carrier, 1, 'teammate catches dropped cargo')
  assert.equal(e.team[1].cover, 1)
  hit(q)
  game.tick([0, 0])
  game.tick([0, 0])
  assert.equal(e.supply.carrier, 0)
  assert.equal(e.team[0].cover, 0, 'no repeated bonuses')
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const shoot = await practice()
  for (const mode of ['run', 'fly']) rescue(shoot, mode)
  chain(shoot)
  handoff(shoot)
  charge(shoot)
  votes(shoot)
  const rows = []
  for (const mode of ['run', 'fly'])
    for (const count of [1, 2, 3]) {
      for (const choice of mode === 'run' ? [0] : [0, 1]) {
        const batch = [899, 42, 1007, 7602, 9182, 8311, 3307, 5811, 9913, 1989, 2005, 2134].map((seed, i) =>
          series(shoot, mode, count, seed, choice, [10, 12, 14][i % 3])
        )
        const wins = batch.filter((r) => r.won).length
        const avg = (k) => +(batch.reduce((n, r) => n + r[k], 0) / batch.length).toFixed(2)
        rows.push({
          mode,
          count,
          route: mode === 'run' ? 'roof' : choice ? 'freight' : 'medical',
          wins,
          trials: batch.length,
          hp: avg('hp'),
          saved: avg('saved'),
          cover: avg('cover'),
          score: avg('score'),
        })
        assert.ok(wins >= 6, JSON.stringify(rows.at(-1)))
        assert.ok(avg('saved') >= 1, 'optional routes must be reachable')
        if (count > 1) assert.ok(batch.filter((r) => r.separated).length >= 8)
        if (mode === 'fly') assert.ok(avg('cover') > 2)
      }
    }
  console.table(rows)
}
