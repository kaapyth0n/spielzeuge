import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
const server = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const load = (name) => server.ssrLoadModule('/src/dead-air/' + name + '.ts')
const { races, bendAt } = await load('races')
const { roster, bankDraft } = await load('race-sport')
const { A, B, U, D, L, R } = await load('engine')
const { forks, paintTrade, target, lip } = await load('race-switch')
const { branchFinish, land } = await load('race-branches')
await server.close()

const modes = ['side', 'top', 'drive']
const game = (mode, setup = {}) => races(mode, { count: 1, hero: 0, power: 0, level: 0, seed: 42, fx() {}, ...setup })
// Recreate an opponent with a human controller. Copy only its key mask.
// At zero upgrade, a human must be able to reproduce every drafting,
// turning, heating, jumping, rail and collision decision, tick for tick.
function identicalMotors(mode, league) {
  const setup = { seed: 21412, league, count: 3 }
  const actual = game(mode, setup)
  const replay = game(mode, { ...setup, view: 2 })
  const cars = actual.race.cars
  const simulated = replay.race.cars
  assert.deepEqual(
    cars.slice(3).map((p) => p.rival.index),
    [0, 1, 2]
  )
  assert.deepEqual(
    cars.slice(3).map((p) => p.chassis),
    [3, 4, 5]
  )
  for (const p of simulated.slice(3)) {
    p.human = true
    p.rival = undefined
  }
  for (let n = 0; n < 4800 && Math.max(...cars.map((p) => p.s)) < actual.race.finish - 6; n++) {
    const masks = [n % 136 < 53 ? A : 0, n % 48 < 24 ? L : R, n % 61 < 13 ? D | B : 0]
    actual.tick(masks)
    replay.tick([...masks, ...cars.slice(3).map((p) => p.key)])
    for (const [i, p] of cars.entries()) {
      assert.equal(p.pace, 1)
      assert.equal(simulated[i].s, p.s)
      assert.equal(simulated[i].x, p.x)
      assert.equal(simulated[i].v, p.v)
      assert.equal(simulated[i].kick, p.kick)
      assert.equal(simulated[i].kickUntil, p.kickUntil)
      assert.equal(simulated[i].heat, p.heat)
      assert.equal(simulated[i].charge, p.charge)
      if (n % 91 === 0) assert.deepEqual(simulated[i].branch, p.branch)
    }
  }
}

// The exact same drag race twice, with a different final input. A button
// held down through the approach cannot spend the one-shot sprint.
function chase(mode, release, pass = true) {
  const g = game(mode, { count: 2 })
  const r = g.race
  const [p, leader] = r.cars
  r.gates.length = 0
  if (r.branches) r.branches.length = 0
  if (mode === 'drive') r.course = () => 0
  for (const [i, o] of [p, leader].entries())
    Object.assign(o, { x: 0, v: 1.13, s: r.finish - 134 + (mode === 'drive' ? 16 : 12) * i })
  for (let n = 0; n < 11; n++) g.tick([A, A])
  assert.equal(p.kick, 10)
  assert.equal(p.kickUntil, 0)
  // A 3D car must actually pull out of the wake. Test both lines:
  // committing to the clear side and pushing straight into the bumper.
  const pullOut = mode === 'drive' && pass ? R : 0
  g.tick([(release ? 0 : A) | pullOut, A])
  g.tick([A | pullOut, A])
  assert.equal(p.kickUntil, release ? r.t + 54 : 0)
  const expiration = p.kickUntil
  for (let n = 0; n < 49; n++) {
    g.tick([(n === 14 && release ? 0 : A) | (n < 30 ? pullOut : 0), A])
    assert.equal(p.kickUntil, expiration)
  }
  return p.s > leader.s
}

function buffer(mode) {
  const r = game(mode).race,
    p = r.cars[0]
  p.draft = true
  p.s = r.finish - 166
  for (let n = 0; n < 15; n++) bankDraft(r)
  assert.equal(p.kick, 0)
  p.s = r.finish - 165
  for (let n = 0; n < 9; n++) bankDraft(r)
  assert.equal(p.kick, 9)
  p.draft = false
  bankDraft(r)
  assert.equal(p.kick, 0)
  p.draft = true
  for (let n = 0; n < 10; n++) bankDraft(r)
  p.draft = false
  for (let n = 0; n < 24; n++) bankDraft(r)
  assert.equal(p.kick, 10)
  bankDraft(r)
  assert.equal(p.kick, 0)
}

function equalLine(count) {
  for (const shield of [-1, 0, count - 1]) {
    const g = game('side', { count, league: true })
    const bikes = g.race.cars.slice(0, count)
    for (const o of bikes) Object.assign(o, { s: 12, v: 1.04 })
    for (const a of g.race.cars.slice(count)) a.s = -220
    const attacker = g.race.cars[count]
    Object.assign(attacker, { s: 11.91, v: 1.31 })
    Object.assign(attacker.branch, { target: count - 1, draft: 23 })
    g.tick(bikes.map((_, i) => (i === shield ? D : 0)))
    assert.equal(attacker.branch.passes, 1)
    for (const [i, p] of bikes.entries()) {
      assert.equal(p.branch.warning, true)
      assert.equal(p.branch.blocks, +(i === shield))
      assert.equal(p.branch.losses, +(i !== shield))
    }
  }
  for (const league of [false, true])
    for (const seed of [0, 125711, 377133, 880977]) {
      const g = game('side', { count, league, seed })
      const bikes = g.race.cars.slice(0, count)
      let mask = 0
      for (let i = 0; i < 4800 && !g.result && bikes[0].s < g.race.finish; i++) {
        if (i % 8 === 0) mask = sportPilot(g.race, bikes[0])
        g.tick(bikes.map(() => mask))
        for (const b of bikes.slice(1)) {
          assert.equal(b.s, bikes[0].s)
          assert.equal(b.charge, bikes[0].charge)
        }
      }
    }
}

function scene(mode, index, delta) {
  const g = game(mode, { league: true })
  const { cars } = g.race
  const rider = cars[index + 1],
    human = cars[0]
  for (const o of cars) {
    o.v = 1
    o.x = 0
    o.s = -212
  }
  rider.s = 0
  human.s = delta
  return { g, rider, human }
}

// No hidden planner access. Look only at the approach strip and the next
// visible line marker. An experienced pilot manages heat, pays attention
// to the next turn and spends the remaining reserve on the home straight.
export function sportPilot(r, p, style = 'expert') {
  const basic = style === 'simple'
  const skilled = !basic && style !== 'tour'
  const gate = r.gates.find((g) => g.s > p.s && g.s - p.s < 118 && g.type !== 'pad')
  const b = p.branch
  const gap = r.finish - p.s
  const reserve = gap > 105 && gap < 203 && (p.heat > 5 || p.charge < 56)
  let boost = skilled
    ? !p.lock && !reserve && p.charge > (p.boost ? 1 : 14) && p.heat < (gap < 114 ? 90 : p.boost ? 86 : 26)
    : p.heat < (p.key & A ? 81 : 30) && p.charge > 7 && !p.burst
  if (skilled && p.kick === 10 && !p.kickUntil && p.charge >= 14 && p.heat < 95) boost = !(p.key & A)
  const wire = b && b.lane >= 0 ? r.branches[b.lane] : undefined
  if (r.mode === 'side') {
    const nitro = boost ? A : 0
    if (wire) return nitro | (wire.marks.find((m) => m.s > p.s)?.key ?? 0)
    if (gate?.type === 'drone' && gate.s - p.s < 24) return nitro | D
    if (gate?.type === 'block' && gate.s - p.s < (skilled ? 24 : 20) && !p.jump) return nitro | B
    if (skilled && r.branches.some((q) => q.s > p.s && q.s - p.s < 37)) return nitro | R
    if (!basic && p.jump > 39) {
      const offset = Math.floor(p.s / 157) % 3
      return nitro | (!skilled ? U : offset === 2 || p.heat > 64 ? L : offset === 0 ? U : R)
    }
    return nitro
  }
  const pad = gate && r.gates.find((g) => g.s === gate.s && g.type === 'pad')
  const angle = bendAt(r, p.s)
  if (r.mode === 'drive' && skilled) return drivePilot(r, p, style, pad, angle, boost)
  const branch = wire || (b && gate && r.branches.find((q) => q.s === gate.s))
  const marker = skilled && branch ? branch.marks.find((m) => m.s > p.s) : null
  const aim = marker?.x ?? pad?.x ?? 0
  const dx = aim - p.x - 3 * p.vx
  let mask = boost ? A : 0
  if (Math.abs(dx) > (skilled && b?.lane !== undefined ? 0.058 : 0.076)) mask |= dx > 0 ? R : L
  if (!basic && r.mode === 'drive' && gate && Math.abs(dx) > 0.38 && angle * dx > 0.00013 && p.drift < 11) mask |= B
  if (r.mode === 'top') {
    if (style === 'tour' && gate && Math.abs(dx) > 0.37 && gate.s - p.s < 26) mask |= B
    if (
      skilled &&
      !b.cool &&
      b.turn < 9 &&
      ((Math.abs(dx) > 0.57 && p.v > 1.14) || (b.turn > 0 && Math.abs(dx) > 0.08))
    )
      mask |= B
  }
  return mask
}

// Independent human reference. Charge from the wake, then steer into
// open asphalt. A sprint on the centre line only pushes the car ahead.
// No import from the AI and no simulation or foreknowledge of its keys.
function drivePilot(r, p, style, pad, angle, boost) {
  const gate = pad ? pad.s - p.s : Infinity
  const fork = forks.find((f) => p.s > f.entry - 103 && p.s < f.entry + 113)
  let aim = pad ? pad.x * 0.9 : p.x * 0.85
  let brake = false,
    lift = false
  const after = p.x + 4 * p.vx + (p.heading ?? 0) * 0.24 + (p.slide ?? 0) * 8
  const remaining = r.finish - p.s
  if (fork) {
    const d = p.s - fork.entry
    const cold = style === 'ice'
    aim = fork.sign * (cold ? -0.49 : style === 'miss' || d < lip - 7 ? 0.43 : -0.29)
    if (cold && d > -84 && d < target) boost = d >= 0 || p.heat < 86
  } else {
    const ahead = r.cars
      .filter((q) => q !== p && q.arrived === undefined && q.s > p.s && q.s < p.s + 29 && Math.abs(q.x - p.x) < 0.54)
      .sort((a, b) => a.s - b.s)[0]
    const shot = p.kick === 10 || p.kickUntil > r.t
    if (ahead && (gate > 62 || shot)) {
      const gap = ahead.s - p.s,
        closes = p.v - ahead.v
      if (!shot && remaining < 195 && gap > 8 && gap - closes * 12 > 6) {
        aim = ahead.x
        if (p.draft) boost = false
      } else if (shot || gap < 12 + 29 * closes) {
        const left = ahead.x - 0.62,
          right = ahead.x + 0.62
        const occupied = (x) =>
          Math.abs(x) > 0.77 ||
          r.cars.some(
            (q) =>
              q !== p && q !== ahead && q.arrived === undefined && Math.abs(q.s - p.s) < 15 && Math.abs(x - q.x) < 0.49
          )
        aim = left < -0.77 ? right : right > 0.77 ? left : after < ahead.x ? left : right
        if (shot && occupied(aim)) {
          const alternate = aim === left ? right : left
          if (!occupied(alternate)) aim = alternate
          else if (gap < 8) lift = true
        }
        if (gap - 16 * closes < 5.4 && closes > 0.15 && !shot) lift = true
      }
    }
    const turn = aim - after
    brake = pad && Math.abs(turn) > 0.32 && angle * turn > 0 && Math.abs(angle) > 0.00013 && p.drift < 7
  }
  const dx = aim - after
  return (brake ? B : lift ? D : boost ? A : 0) | (Math.abs(dx) < 0.08 ? 0 : dx < 0 ? L : R)
}

function trial(mode, seed, style, period, league) {
  const sim = game(mode, { seed, league })
  const r = sim.race,
    [p, ...field] = r.cars
  const last = r.gates.filter((g) => g.type !== 'pad').at(-1).s
  let atGate = null,
    peak = 0
  let bit = 0,
    late = 0,
    near = 0,
    passes = 0,
    exchanges = 0,
    first = false,
    home = null,
    spent = 0
  const place = () => field.every((o) => o.s < p.s)
  const leaders = new Set()
  for (let n = 0; !sim.result && p.s < r.finish && n < 5500; n++) {
    if (n % period === 0) bit = sportPilot(r, p, style)
    const previous = field.map((o) => o.s - p.s)
    sim.tick([bit])
    spent += Number(p.boost)
    const top = place()
    if (p.s >= last) atGate ??= top
    if (!p.kickUntil) peak = Math.max(peak, p.kick)
    if (p.s > r.finish * 0.7) {
      home ??= top
      late++
      const close = field.some((o) => Math.abs(p.s - o.s) < 34)
      if (close) near++
      for (const [j, o] of field.entries()) {
        if (Math.sign(previous[j]) !== Math.sign(o.s - p.s)) passes++
        if (o.rival.target === 0) leaders.add(o.id)
      }
      if (top !== first) exchanges++
    }
    first = top
  }
  assert.ok(p.s >= r.finish)
  return {
    sprint: +!!p.kickUntil,
    peak: +(peak === 10),
    sprintAI: field.filter((o) => o.kickUntil).length,
    clutch: +(!atGate && p.place === 1),
    defeat: +(atGate && p.place !== 1),
    t: r.t / 60,
    won: +(p.place <= 3),
    first: +(p.place === 1),
    close: near / late,
    passes,
    exchanges,
    converted: +(!home && p.place === 1),
    spent: spent / r.t,
    marks: p.branch?.slips ?? p.vents,
    pressure: leaders.size,
    best: field.reduce((a, b) => (a.s > b.s ? a : b)).rival.index,
  }
}

const result = []
function series(mode, style, period, league, total = 24) {
  const races = Array.from({ length: total }, (_, i) => trial(mode, i * 125711, style, period, league))
  const sum = (k) => races.reduce((a, x) => a + x[k], 0)
  const mean = (k) => +(sum(k) / total).toFixed(2)
  const row = {
    mode,
    style,
    period,
    league,
    won: sum('won'),
    first: sum('first'),
    close: mean('close'),
    passes: mean('passes'),
    converted: sum('converted'),
    clutch: sum('clutch'),
    defeat: sum('defeat'),
    sprint: sum('sprint'),
    peak: sum('peak'),
    sprintAI: sum('sprintAI'),
    spent: mean('spent'),
    seconds: mean('t'),
    marks: sum('marks'),
    pressure: sum('pressure'),
    leaders: [0, 1, 2].map((j) => races.filter((r) => r.best === j).length).join('/'),
  }
  result.push(row)
  return row
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const lang of ['ru', 'de', 'en']) {
    assert.equal(new Set(roster.map((o) => o.name[lang])).size, 3)
    assert.ok(roster.every((o) => o.motto[lang].length > 12))
  }

  for (const mode of modes) {
    if (mode === 'side') {
      equalLine(2)
      equalLine(3)
    }
    identicalMotors(mode, false)
    identicalMotors(mode, true)
    assert.equal(chase(mode, true), true)
    assert.equal(chase(mode, false), false)
    if (mode === 'drive') assert.equal(chase('drive', true, false), false)
    buffer(mode)
    // Ruta protects the line when a rider attacks from her wake.
    if (mode !== 'drive') {
      for (const close of [false, true]) {
        const { g, rider, human } = scene(mode, 1, close ? -10 : -60)
        Object.assign(human, { v: 1.55, boost: true })
        Object.assign(human.branch, { draft: 22, target: rider.id })
        g.tick([A])
        assert.equal(rider.rival.action === 'guard', close)
        assert.equal(!!(rider.key & (mode === 'top' ? B : D)), close)
        if (close) assert.equal(rider.rival.target, 0)
      }
    }
    // With the very same heat and approach, Zero follows the rival's
    // exposed side. An unseen, distant car cannot influence that line.
    if (mode !== 'side') {
      for (const side of [-1, 1]) {
        const { g, rider, human } = scene(mode, 2, 21)
        human.x = side * 0.16
        g.tick([0])
        assert.equal(rider.rival.action, 'tow')
        assert.equal(rider.key & (L | R), side < 0 ? L : R)
      }
    }
    for (const distance of [12, 90]) {
      const { g, rider } = scene(mode, 0, distance)
      if (rider.branch) Object.assign(rider.branch, { target: 0, draft: 18 })
      g.tick([0])
      assert.equal(rider.rival.action === 'attack', distance < 20)
      if (distance < 20) assert.equal(rider.rival.target, 0)
    }
    // Cars after the line cannot give a tow, intercept a route or block
    // a live competitor, even while the finish camera is following them.
    const { g, rider, human } = scene(mode, 0, 9)
    human.arrived = 1
    g.tick([0])
    assert.notEqual(rider.rival.target, human.id)
    const second = scene(mode, 0, 9)
    if (second.rider.branch) Object.assign(second.rider.branch, { target: 0, draft: 18 })
    second.g.tick([0])
    assert.equal(second.rider.rival.target, second.human.id)
    second.human.arrived = 1
    second.g.tick([0])
    assert.notEqual(second.rider.rival.target, second.human.id)
    if (mode === 'drive') {
      human.s = rider.s + 3
      human.x = rider.x
      const copy = structuredClone(rider)
      paintTrade(g.race, () => {})
      assert.deepEqual(rider, copy)
    }
  }

  // A pursuer still needs to hit every mark. Close arrivals can use the
  // leader's wake, but they never acquire the leader's reservation or prizes.
  for (const mode of ['side', 'top']) {
    for (const [gap, perfect, expect] of [
      [15, true, true],
      [33, true, false],
      [13, false, false],
    ]) {
      const r = game(mode, { count: 2 }).race
      r.cars = r.cars.slice(0, 2)
      const [p, owner] = r.cars
      const q = r.branches[0],
        mark = q.marks[1]
      mark.claim = 2
      for (const o of r.cars) {
        o.x = mark.x
        o.key = mark.key
        o.s = mark.s + 0.1 + (o === owner ? gap : 0)
        Object.assign(o.branch, { lane: q.id, from: o === owner ? o.s : mark.s - 0.3, hits: perfect ? 1 : 0 })
      }
      const benefits = []
      branchFinish(
        r,
        (...args) => benefits.push(args),
        () => {}
      )
      assert.equal(p.branch.slips, +expect)
      assert.equal(p.branch.slipUntil > 0, expect)
      assert.equal(
        benefits.some(([o, tag]) => o === p && tag === 'draft'),
        expect
      )
      assert.equal(p.branch.prizes, 0)
      assert.equal(mark.claim, 2)
    }
  }
  {
    const p = game('side').race.cars[0]
    for (const trick of [-1, -1, 1, 0]) {
      Object.assign(p.branch, { trick, cleared: true })
      land(p, () => {}, 42)
    }
    assert.equal(p.branch.mixes, 1)
    assert.equal(p.branch.mix, 0)
    assert.ok(p.branch.mixUntil > 42 && p.burst >= 50)
  }

  for (const f of forks)
    for (const [heat, cut, leave, earned] of [
      [67, 0, false, true],
      [0, 32, false, true],
      [58, 0, false, false],
      [90, 0, true, false],
    ]) {
      const g = game('drive')
      const [p] = g.race.cars
      Object.assign(p, { s: f.entry - 0.5, x: -0.49 * f.sign, v: 1, heat, lock: cut })
      for (let i = 0; i < 115 && p.s < f.entry + 95; i++) {
        const aim = (leave && i > 38 ? 0 : -0.49) * f.sign
        const dx = aim - p.x
        g.tick([Math.abs(dx) < 0.06 ? 0 : dx < 0 ? L : R])
      }
      assert.equal(p.vents, +earned)
      assert.equal(p.ventUntil > g.race.t, earned)
      assert.equal(p.lock, 0)
    }

  console.log(
    'Equal controller physics at 3+3, final-corner sprint and buffer, defence, counterpassing, steering, cooling, three landings and drafting passed'
  )

  for (const mode of modes) {
    const tour = series(mode, 'tour', 5, false)
    const novice = series(mode, 'tour', 16, false)
    const simple = series(mode, 'simple', 4, true)
    const pro = series(mode, 'expert', 8, true)
    assert.ok(tour.won >= 22 && novice.won >= 16, JSON.stringify({ tour, novice }))
    assert.ok(simple.first <= 5 && pro.first >= 6 && pro.first >= simple.first + 4, JSON.stringify({ simple, pro }))
    assert.ok(pro.close >= 0.5)
    assert.ok(pro.sprint > 0 && pro.sprintAI > 0)
    assert.ok(pro.clutch + tour.clutch > 0)
    assert.ok(tour.pressure + pro.pressure >= 6)
    assert.ok(tour.passes + pro.passes > 0.7)
    assert.ok(new Set(tour.leaders.split('/')).size > 1 && tour.leaders.split('/').filter(Number).length >= 2)
  }
  const ring = series('drive', 'expert', 7, true)
  const ice = series('drive', 'ice', 7, true)
  const miss = series('drive', 'miss', 7, true)
  console.table(result)
  assert.ok(ice.marks > 0 && ice.first > 0 && ice.won >= 10)
  assert.ok(ring.first > 0 && ring.seconds < miss.seconds && ice.seconds < miss.seconds)
  assert.ok(result.reduce((s, n) => s + n.converted, 0) > 5)
}
