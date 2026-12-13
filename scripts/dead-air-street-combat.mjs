import assert from 'node:assert/strict'
import { createServer } from 'vite'

// Vite gives the test a ringside seat. Keep the actual public controller
// surface (including the online match loop) free of test/debug commands.
const server = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  plugins: [
    {
      name: 'ringside-combat',
      enforce: 'pre',
      transform(code, id) {
        if (!id.endsWith('/street-fight.ts')) return
        return code.replace(
          'const game: Game = { tick, draw }',
          `
      const game = {tick,draw,
        view:()=>({field,team,round,stop,lane,alarm,seen}),
        boss:()=>{wave=2;offset=1280;spawn()},
        surge:(y)=>{alarm=1;lane=y;mark=team[0]}
      }`
        )
      },
    },
  ],
})
const { fight } = await server.ssrLoadModule('/src/dead-air/street-fight.ts')
const { A, B, U, D, L, R, rng } = await server.ssrLoadModule('/src/dead-air/engine.ts')
const { signatureReady, armored, danger } = await server.ssrLoadModule('/src/dead-air/street-skill.ts')
await server.close()

function play(duel, options = {}) {
  return fight(duel, { seed: 42, power: 0, hero: 0, count: 1, level: 0, fx: () => {}, ...options })
}

function pair(duel, hero = 0, x = 260) {
  const match = play(duel, { hero, count: duel ? 2 : 1 })
  const [f, g, h] = match.view().field
  Object.assign(f, { x, y: 260 })
  Object.assign(g, { x: x + (duel ? 75 : 49), y: f.y, hp: 300, stun: 42, wait: 200 })
  if (h) Object.assign(h, { x: 560, y: 323, stun: 200 })
  const step = (mask = 0, n = 1) => {
    while (n-- > 0) match.tick([mask, 0])
  }
  return { match, f, g, h, step }
}

// Four disjoint commands. B alone is a dash. A+B early spends 24 or 100.
// B alone after a confirmed ground attack spends 36, even if the player
// released it during hit stop. A blocked or missed attack never qualifies.
for (const duel of [true, false]) {
  for (const hero of [0, 1, 2]) {
    const { f, g, step, match } = pair(duel, hero)
    step(A, 6)
    assert.ok(signatureReady(f) && match.view().stop)
    assert.equal(f.charge, 38)
    step(B)
    step(0, 2)
    assert.ok(f.swing?.signature && f.signatures === 1 && f.charge === 2)
    assert.equal(f.skill, ['elbow', 'throw', 'uppercut'][hero])
    let carried = false,
      passed = false,
      bounced = false,
      air = false
    for (let i = 0; i < 79; i++) {
      const kick = hero === 2 && f.z && f.swing?.signature && f.swing.landed && f.swing.tick >= f.swing.wind + 5
      step(kick ? A : 0)
      carried ||= !!g.grabbed
      passed ||= f.x > g.x && !!f.swing?.signature && f.swing.move === 'dash'
      bounced ||= !!(f.swing?.bounce && f.swing.landed && f.vz > 0)
      air ||= f.z > 21 && g.z > 21
    }
    assert.ok(hero === 0 ? passed : hero === 1 ? carried && g.x < f.x : air && bounced)
    assert.equal(f.peak, hero === 2 ? 3 : 2)
  }
  {
    const { f, step } = pair(duel)
    f.charge = 23
    step(A | B)
    assert.equal(f.call?.kind, 'empty')
    step(A | B, 3)
    assert.equal(f.call?.life, 34, 'hold never retriggers the warning')
    assert.ok(!f.swing && f.charge === 23)
  }
  for (const [charge, expected] of [
    [24, 'elbow'],
    [100, 'super'],
  ]) {
    const { f, g, step } = pair(duel)
    f.charge = charge
    g.hp = 300
    step(A, 4)
    step(A | B)
    assert.equal(f.skill, expected)
    assert.equal(f.charge, 0)
    let invincible = 0
    for (let i = 0; i < 78; i++) {
      if (f.safe) invincible++
      step(A | B)
    }
    assert.equal(f.peak, charge === 100 ? 3 : 1)
    assert.equal(f.charge, 0, 'no automatic meter refund')
    assert.equal(f.signatures, 0)
    assert.equal(invincible, charge === 100 ? 12 : 0)
  }
  {
    const { f, g, step } = pair(duel)
    g.x = 536
    f.charge = 90
    step(A)
    step(0, 9)
    assert.ok(!signatureReady(f))
    step(B)
    assert.equal(f.signatures, 0)
  }
  {
    const { f, step } = pair(duel)
    step(B)
    assert.equal(f.swing?.move, 'dash')
    assert.equal(f.skill, undefined)
    assert.equal(f.charge, 24)
  }
}

for (const dir of [U, D]) {
  for (const [held, duration, special] of [
    [dir, 3, true],
    [dir, 7, false],
    [dir | R, 2, false],
  ]) {
    const { f, step } = pair(false)
    step(held, duration)
    step(held | A)
    assert.equal(f.skill, special ? (dir === U ? 'uppercut' : 'sweep') : undefined)
    if (!special) assert.equal(f.swing.move, 'jab')
  }
}

// Throw into a second enemy or a wall. Collateral impact must actually
// cost the enemy health and let a partner extend the juggle.
for (const wall of [true, false]) {
  const { f, g, h, step } = pair(false, 1, wall ? 75 : 232)
  if (!wall) Object.assign(h, { x: 145, y: 260 })
  step(A, 6)
  step(B)
  let impact = false
  for (let i = 0; i < 61; i++) {
    step()
    if (f.call?.kind === 'wall') {
      impact = true
      assert.ok(wall ? g.juggle && g.vx > 0 : h.stun && h.hp === h.max - 32)
      break
    }
  }
  assert.ok(impact)
}

// A real break during a shoulder throw leaves no invisible projectile.
{
  const { f, g, step } = pair(true, 1)
  step(R | B)
  step(0, 20)
  assert.ok(g.grabbed && g.z > 60)
  f.swing = undefined
  f.stun = 24
  step()
  assert.ok(!g.grabbed && !g.knocked && g.safe && g.vz < 0 && !g.vx)
}

// The CPU can only look up habits it could already have observed. Verify
// its reaction buffer in game time, and the armor window on both sides.
{
  const match = play(true)
  match.tick([A])
  for (let i = 0; i < 10; i++) {
    match.tick([0])
    assert.equal(match.view().seen.habit, '')
  }
  match.tick([0])
  assert.equal(match.view().seen.habit, 'basic')
}
function wind(tick, wind = 32) {
  return { move: 'jab', wind, tick, length: wind + 27, hit: new Set(), counter: false, landed: false, linked: false }
}
{
  const match = play(false)
  const [, runner, heavy] = match.view().field
  runner.swing = wind(25)
  assert.ok(!armored(runner))
  heavy.swing = wind(7)
  assert.ok(!armored(heavy))
  heavy.swing.tick++
  assert.ok(armored(heavy))
  heavy.swing.tick = 35
  assert.ok(!armored(heavy))
}

// The defender is behind a runner, opposite the endangered ally. A clean
// interception protects that ally even when it does not protect the rescuer.
{
  const match = play(false, { count: 2 })
  const [f, g, h] = match.view().field
  Object.assign(f, { x: 250, y: 270 })
  Object.assign(g, { x: 334, y: 270 })
  Object.assign(h, { x: 292, y: 270, dir: 1, swing: wind(12, 24) })
  match.tick([B, 0])
  assert.ok(f.swing?.counter && f.assist === 1 && f.call?.kind === 'cover')
  assert.equal(g.safe, 16)
  assert.equal(g.charge, 38)
  assert.equal(h.max - h.hp, 51)
}
for (const count of [2, 3]) {
  const match = play(false, { count })
  const { field, team } = match.view()
  field.slice(count).forEach((f) => (f.stun = 120))
  const patient = team[count - 1]
  Object.assign(patient, { hp: 0, death: 31, x: 260, y: 270 })
  const rescuers = team.slice(0, -1)
  rescuers.forEach((f, i) => Object.assign(f, { x: 224 + i * 72, y: 270 }))
  const duration = Math.ceil(39 / (count - 1))
  const keys = rescuers.map(() => B)
  for (let i = 0; i < duration - 1; i++) match.tick(keys)
  assert.equal(patient.hp, 0)
  match.tick(keys)
  assert.ok(patient.saved && patient.hp > 0)
  assert.ok(rescuers.every((f) => f.assist === 1 && f.charge === 54))
}

// The second pass is committed and dodgeable. The wire is a real tactical
// alternative to charging in: it breaks the rush during the tell.
for (const bait of [true, false]) {
  const match = play(false)
  match.boss()
  const [f, boss, ...gang] = match.view().field
  gang.forEach((n) => (n.stun = 300))
  Object.assign(f, { x: 333, y: 267 })
  Object.assign(boss, { x: 269, y: 267, hp: 110, wait: 2 })
  for (let i = 0; i < 5 && !boss.swing?.volley; i++) match.tick([0])
  assert.ok(boss.fury && boss.swing?.volley === 1 && boss.swing.wind === 32)
  for (let i = 0; i < 11; i++) match.tick([D])
  assert.ok(armored(boss))
  if (bait) {
    match.surge(267)
    match.tick([D])
    assert.equal(boss.hp, 68)
    assert.equal(boss.stun, 58)
    assert.equal(f.call?.kind, 'bait')
    assert.ok(!boss.swing)
  } else {
    for (let i = 0; i < 53 && boss.swing?.volley !== 2; i++) match.tick([D])
    assert.ok(boss.swing?.volley === 2 && boss.swing.wind === 28 && boss.dir === -1)
    for (let i = 0; i < 45; i++) match.tick([D])
    assert.equal(f.hp, f.max)
  }
}

// No access to future inputs. Read only the nearest visible threat, and
// decide every 8–15 ticks. In a 3P ring break distance ties spatially.
function decision(view, f, duel, t, mode) {
  if (!f.hp || f.stun) return 0
  const dist = (g) => Math.abs(g.x - f.x) + 1.6 * Math.abs(g.y - f.y)
  const foe = view.field
    .filter((g) => g !== f && g.hp && (duel || f.ai !== g.ai))
    .sort((a, b) => dist(a) - dist(b) || a.x - b.x || a.id - b.id)[0]
  if (!foe) return 0
  const x = Math.abs(foe.x - f.x),
    go = foe.x > f.x ? R : L
  const lane = !duel && Math.abs(foe.y - f.y) > 12 ? (foe.y > f.y ? D : U) : 0
  const walk = (x > (duel ? 71 : 46) ? go : 0) | lane
  const beat = t % 24 < 12
  if (mode === 'jab') return A | go | lane
  if (mode === 'throw') return walk || (beat ? B | go : 0)
  if (mode === 'elbow') return walk || (beat ? A | B : 0)
  if (!duel && view.alarm && view.alarm < 36 && Math.abs(f.y - view.lane) < 21) return view.lane > 280 ? U : D
  const remaining = foe.swing ? foe.swing.wind - foe.swing.tick : 99
  if (remaining < 16 && remaining > 0 && x < (duel ? 221 : 146)) return duel ? (danger(foe) ? U : D) : B
  if (f.punish) return A | go
  if (signatureReady(f)) return B
  if (x < (duel ? 110 : 67) && !lane) return f.charge >= 100 ? A | B : beat ? A : 0
  return walk
}

function run(duel, mode, options, mirror = false) {
  const sim = play(duel, options)
  const { team } = sim.view()
  const keys = [0, 0, 0],
    next = [0, 0, 0]
  const dice = rng(options.seed)
  let frames = 0,
    full = 0,
    safe = 0
  for (; !sim.result && frames < 15500; frames++) {
    const view = sim.view()
    for (const f of team) {
      if (f.ai || next[f.index] > frames) continue
      keys[f.index] = decision(view, f, duel, frames, mode)
      next[f.index] = frames + (mirror ? 10 : 8 + Math.floor(dice() * 8))
    }
    if (team[0].charge === 100) full++
    if (team[0].safe) safe++
    sim.tick(keys)
  }
  assert.ok(sim.result, 'match never ended')
  assert.equal(sim.result.scores.length, options.count ?? 1)
  return {
    wins: +sim.result.won,
    signatures: team.reduce((s, n) => s + n.signatures, 0),
    assisted: team.reduce((s, n) => s + n.assist, 0),
    seconds: frames / 60,
    full: full / frames,
    safe: safe / frames,
    players: team
      .filter((n) => !n.ai)
      .map((n) => ({ id: n.id, hp: n.hp, rounds: n.rounds, score: sim.result.scores[n.index] }))
      .sort((a, b) => a.id - b.id),
    winner: team.find((n) => n.rounds === 2)?.index,
  }
}
const rows = []
for (const duel of [true, false]) {
  for (const [power, level] of [
    [0, 0],
    [3, 4],
    [3, 8],
  ]) {
    for (const mode of ['throw', 'elbow', 'adaptive']) {
      const games = Array.from({ length: 24 }, (_, j) =>
        run(duel, mode, { seed: j * 23 + 39, hero: j % 3, power, level })
      )
      const total = (k) => games.reduce((s, r) => s + r[k], 0)
      const avg = (k) => +(total(k) / games.length).toFixed(2)
      const result = {
        duel,
        power,
        level,
        mode,
        wins: total('wins'),
        seconds: avg('seconds'),
        full: avg('full'),
        safe: avg('safe'),
        signatures: avg('signatures'),
      }
      rows.push(result)
      assert.ok(result.safe < 0.38)
      if (mode === 'adaptive') {
        assert.ok(result.wins >= 18 && result.signatures > 1 && result.full < 0.4, JSON.stringify(result))
      } else assert.ok(result.wins <= 5, JSON.stringify(result))
    }
  }
}
console.table(rows)

// Replay the same fight with each of the three controllers on every seat.
// Reassign the character along with the inputs. The world, score, elapsed
// time and winner have to match, regardless of controller update order.
const seeds = []
for (let seed = 1; seeds.filter(Boolean).length < 3 && seed < 90; seed++) {
  const g = play(true, { seed, count: 3 })
  const layout = [141, 499, 320].indexOf(g.view().team[0].x)
  assert.ok(layout >= 0)
  seeds[layout] ??= seed
}
assert.equal(seeds.filter(Boolean).length, 3)
const wins = [0, 0, 0]
for (const mode of ['adaptive', 'throw', 'jab', 'elbow']) {
  const games = seeds.map((seed, hero) => run(true, mode, { seed, hero, count: 3 }, true))
  for (const game of games) {
    assert.deepEqual(game.players, games[0].players)
    assert.equal(game.seconds, games[0].seconds)
    if (mode === 'elbow') {
      // Both outside players spend their whole initial bar at once and
      // run dry: an equal score on the clock is a legitimate draw.
      assert.equal(game.winner, undefined)
      assert.equal(game.wins, 0)
    } else {
      assert.ok(game.winner !== undefined)
      wins[game.winner]++
    }
  }
}
assert.deepEqual(wins, [3, 3, 3])
for (const count of [2, 3]) {
  let success = 0,
    assists = 0
  for (let i = 0; i < 12; i++) {
    const options = { seed: 71 * i + 5, count, hero: i % 3 }
    const result = run(false, 'adaptive', options)
    assert.deepEqual(result, run(false, 'adaptive', options))
    success += result.wins
    assists += result.assisted
  }
  assert.ok(success >= 10 && assists >= 24)
  console.log({ count, success, assists })
}
console.log('Signature routes, spacing, armor, assist, boss return, fair 3P controls and deterministic score passed')
