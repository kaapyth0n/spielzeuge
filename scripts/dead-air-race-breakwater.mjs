import { createServer } from 'vite'
import { sportPilot } from './dead-air-race-sport.mjs'
import { pilot as practice } from './dead-air-races.mjs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const srv = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: { middlewareMode: true, ws: false, watch: null, hmr: false },
})
const load = (name) => srv.ssrLoadModule('/src/dead-air/' + name + '.ts')
const { races, bendAt } = await load('races')
const { swells, surfAt, firstPad } = await load('race-breakwater')
const { forks, lip, target, forkNear } = await load('race-switch')
const { A, B, L, R, rng } = await load('engine')
const { momentumX } = await load('race-sport-guide')
await srv.close()
const game = (seed, options = {}) =>
  races('drive', { count: 1, hero: 0, power: 0, level: 0, seed, fx() {}, breakwater: true, ...options })
// React only to the next visible opening, heat, inertia and position. The
// strategy is an explicit choice, never selected by reading future contacts.
// The caller holds each returned mask for the stated number of fixed ticks.
export function breakwaterPilot(r, p, style = 'foam', period = 7) {
  if (style === 'practice') return practice({ race: r }, p.id)
  if (style === 'idle') return 0
  if (style === 'mash') return A
  if (style === 'sport') return sportPilot(r, p)
  const ramp = forks.find((k) => p.s >= k.entry - 105 && p.s < k.entry + 100)
  if (ramp) {
    const dir = ramp.sign,
      d = p.s - ramp.entry
    if (p.arc) return 0
    const aim = dir * (d < Math.max(-8, 5 - period * 0.66) ? 0.55 : -0.32)
    const dx = aim - p.x - 4 * p.vx - (p.heading ?? 0) * 0.24 - (p.slide ?? 0) * 8
    return (
      (p.charge > 7 && !p.lock && p.heat < 86 ? A : 0) |
      (Math.abs(dx) < Math.max(0.065, period * 0.011) ? 0 : dx > 0 ? R : L)
    )
  }
  const shore = swells.find((q) => q.start - p.s < 91 && q.end >= p.s)
  if (!shore) return sportPilot(r, p)
  const gate = r.gates.find((g) => g.s > p.s && g.s - p.s < 118 && g.type === 'block')
  if (gate && gate.s < shore.start) return sportPilot(r, p)
  const crest = surfAt(Math.max(shore.start, Math.min(shore.end, p.s + 16)))
  // Two possible transitions. On the first bend collect a pad then
  // cross onto the foam. In the S, brake right off a full crest.
  const wetside =
    ((style === 'cut' || style === 'double') &&
      !(crest.id === 1 && p.swell === 1 && p.s < shore.end) &&
      !(style === 'double' && crest.id === 0 && p.s < firstPad)) ||
    style === 'foam' ||
    style === 'deep' ||
    style === crest.id
  if (!wetside && (!gate || gate.s > shore.end) && shore.end - p.s < 93) return sportPilot(r, p)
  if (wetside && p.swell === crest.id && (!gate || gate.s > shore.end) && shore.end - p.s < 85) return sportPilot(r, p)
  const launch = !!p.water && wetside
  const x = shore.side * (style === 'deep' ? 0.805 : wetside ? crest.line : -0.56)
  const out = p.x + 4 * p.vx + (p.heading ?? 0) * 0.24 + (p.slide ?? 0) * 8
  const gas = p.charge > 7 && !p.lock && p.heat < (launch ? 96 : p.key & A ? 84 : 27)
  const dx = x - out
  if (
    (style === 'cut' || style === 'double') &&
    crest.id === 1 &&
    p.swell === 1 &&
    p.x < 0.11 &&
    dx > 0.22 &&
    p.v > 1.12 &&
    p.s < 2140
  )
    return B | R
  return (gas ? A : 0) | (Math.abs(dx) < Math.max(0.065, period * 0.011) ? 0 : dx > 0 ? R : L)
}

function chart() {
  const ordinary = game(77, { breakwater: false }).race
  const chart = game(77).race
  assert.ok(chart.breakwater && !ordinary.breakwater)
  assert.equal(ordinary.finish, chart.finish)
  assert.notDeepEqual(ordinary.gates, chart.gates)
  for (const mode of ['side', 'top']) {
    const setup = { seed: 7, hero: 1, level: 2, power: 2, count: 3, fx() {} }
    const a = races(mode, setup),
      b = races(mode, { ...setup, breakwater: true })
    assert.equal(b.race.breakwater, undefined)
    for (let i = 0; i < 320; i++) for (const g of [a, b]) g.tick([L, A, R | A])
    assert.deepEqual(a.race.cars, b.race.cars)
    assert.deepEqual(a.race.gates, b.race.gates)
  }
  for (const [count, team, level] of [
    [1, false, 0],
    [2, false, 8],
    [2, true, 0],
    [3, true, 8],
  ]) {
    const r = game(172, { count, team, level }).race
    assert.equal(r.finish, 3500 + level * 24 + (team ? 1440 : 0))
    let maxCurvature = 0
    for (let s = -100; s < r.finish + 250; s++) {
      maxCurvature = Math.max(maxCurvature, Math.abs(bendAt(r, s)))
      if (s > r.finish - 90 && s < r.finish) assert.ok(Math.abs(bendAt(r, s)) < 0.000001)
    }
    assert.ok(maxCurvature > 0.00072 && maxCurvature < 0.00138)
    const pads = r.gates.filter((g) => g.type === 'pad')
    for (let i = 0; i < pads.length; i++) {
      const g = pads[i],
        wave = surfAt(g.s)
      if (i) assert.ok(g.s - pads[i - 1].s >= 100)
      for (const b of r.gates.filter((q) => q.s === g.s && q.type === 'block')) {
        assert.ok(Math.abs(g.x - b.x) > 0.54)
        if (wave) {
          assert.ok(g.x * wave.side < 0)
          // Both edges of the indicated opening really are clear.
          assert.ok(wave.edge - b.x * wave.side > 0.264)
        }
      }
    }
    for (const f of forks) {
      assert.ok(pads.some((g) => g.s === f.entry && g.x * f.sign === 0.64))
      for (let d = 0; d < 165; d++) assert.equal(r.course(f.entry + d), r.course(f.entry))
    }
  }
}

function trial(f, pedal, wheel = 0, turnAt = 11) {
  const g = game(742),
    r = g.race,
    p = r.cars[0]
  r.cars.length = 1
  Object.assign(p, { s: f.entry - 0.5, x: 0.607 * f.sign, v: 1.14, charge: 100 })
  let take,
    peak = 0,
    gate,
    angle = 0,
    land,
    lipY,
    impact = 0
  for (let t = 0; t < 210; t++) {
    const d = p.s - f.entry,
      airborne = !!p.arc
    const turn = d > turnAt ? (f.sign < 0 ? R : L) : 0
    const from = p.s
    g.tick([airborne ? wheel : pedal | turn])
    assert.ok(p.s > from)
    const q = { x: p.x, s: p.s - f.entry, y: p.flight, yaw: p.heading }
    if (!airborne && p.arc) {
      take = { ...q, v: p.v, vx: p.vx }
      lipY = p.flight
    }
    if (take) angle = Math.max(angle, Math.abs(p.heading - take.yaw))
    if (p.rail) impact++
    peak = Math.max(peak, p.flight)
    if (d < target && q.s >= target) gate = q
    if (airborne && !p.arc) {
      land = q
      break
    }
    if (p.arc) {
      assert.ok(p.flight > 0.0)
      // No hidden sideways assistance is allowed after release.
      if (!impact) assert.ok(Math.abs(p.x - take.x - (take.vx * (q.s - take.s)) / take.v) < 1e-8)
    }
  }
  assert.ok(take && land && lipY >= lip * 0.09 && lipY < 2.08)
  return { take, peak, gate, angle, land, impact, touch: p.touch, ring: p.rings, charge: p.charge }
}

function arcs() {
  const table = []
  for (const f of forks) {
    const slow = trial(f, B),
      normal = trial(f, 0),
      fast = trial(f, A)
    assert.ok(slow.take.v < normal.take.v && normal.take.v < fast.take.v)
    assert.ok(slow.peak + 0.25 < normal.peak && normal.peak + 0.16 < fast.peak)
    assert.ok(slow.land.s + 15 < normal.land.s && normal.land.s + 16 < fast.land.s)
    assert.equal(slow.ring, 0)
    assert.equal(fast.ring, 1)
    assert.equal(normal.ring, 1)
    // Equal launch. Opposite input alters body attitude but not trajectory.
    const left = trial(f, A, L | B),
      right = trial(f, A, R | A)
    for (const q of [left, right]) {
      assert.equal(q.impact, 0)
      assert.ok(q.angle > 0.02 && q.angle <= 0.046)
      assert.equal(q.land.s, fast.land.s)
      assert.equal(q.land.x, fast.land.x)
      assert.equal(q.charge, fast.charge)
      assert.equal(q.ring, 1)
    }
    assert.ok(left.gate.yaw < right.gate.yaw)
    assert.equal(trial(f, A, f.sign < 0 ? R : L, lip + 1).ring, 0)
    // An early cut can catch the ring yet graze the safety fence.
    const early = trial(f, A, f.sign < 0 ? R : L, 2)
    assert.equal(early.ring, 1)
    assert.ok(early.impact > 0 && early.touch?.x === -f.sign)

    for (const q of [slow, normal, fast])
      table.push({
        entry: f.entry,
        speed: q.take.v.toFixed(3),
        peak: q.peak.toFixed(3),
        range: (q.land.s - lip).toFixed(2),
        ringX: q.gate?.x.toFixed(3),
        ringY: q.gate?.y.toFixed(3),
        scored: q.ring,
      })
  }
  console.table(table)
}

function splice(until, reduced) {
  const g = game(8, { splice: true })
  const r = g.race,
    p = r.cars[0],
    log = []
  let mask = 0
  while (p.s < until) {
    if (r.t % 7 === 0) mask = breakwaterPilot(r, p)
    log.push(mask)
    g.tick([mask])
  }
  const before = structuredClone(r.cars)
  assert.equal(g.splice.rewind(reduced), true)
  while (g.splice.winding) g.splice.advance()
  assert.ok(r.t < log.length)
  while (r.t < log.length) g.tick([log[r.t]])
  assert.deepEqual(r.cars, before)
}

function probe(seed, style, period, league) {
  const g = game(seed, { league }),
    r = g.race,
    p = r.cars[0]
  let k = 0,
    blips = 0,
    deep = 0,
    drifting = 0
  const claims = [0, 0, 0]
  for (let t = 0; t < 5500 && !g.result; t++) {
    if (!t || (t + seed) % period === 0) k = breakwaterPilot(r, p, style, period)
    g.tick([k])
    if (p.surfUntil === r.t + 90) claims[p.swell]++
    if (p.water > 0.65) deep++
    if (p.hit > 0) blips++
    if (p.drift && p.s > 2050 && p.s < 2187) drifting++
  }
  assert.ok(g.result && p.arrived)
  assert.equal(
    claims.reduce((x, y) => x + y),
    p.surfs
  )
  assert.ok(claims.every((x) => x <= 1))
  return {
    win: +g.result.won,
    first: +(p.place === 1),
    time: p.arrived / 60,
    pads: p.clean,
    waves: p.surfs,
    rings: p.rings,
    deep,
    blips,
    drifting,
    kai: r.cars[1].surfs,
    ruta: r.cars[2].surfs,
    zero: r.cars[3].surfs,
  }
}
// A deliberately slower observer. Quantize to HUD pixels and wait before
// reacting. Look only at the next visible charge pad, not the wet shortcut,
// future path, opponent input or engine internals.
function delayed(seed, period, story) {
  const g = game(seed, story ? { power: 3, level: 6 } : {}),
    r = g.race,
    p = r.cars[0]
  const lag = Math.floor(period / 3),
    roll = rng(seed ^ 0x39e12)
  const memory = []
  let next = 0,
    boost = false,
    key = 0
  while (!g.result && p.arrived === undefined && r.t < 5200) {
    const f = p.jumpLine && forkNear(p.s)
    const pad =
      f && p.s < f.entry + target ? undefined : r.gates.find((q) => q.type === 'pad' && q.s > p.s && q.s - p.s <= 138)
    memory.push({
      gap: pad ? pad.x - Math.round(momentumX(p) * 54) / 54 : 0,
      red: p.heat > 70 || !!p.lock,
      cold: p.heat < 28,
    })
    if (r.t >= next) {
      const prior = memory[Math.max(0, r.t - lag)]
      next = r.t + period + Math.floor(roll() * 7) - 3
      if (prior.red) boost = false
      else if (prior.cold) boost = true
      const dx = prior.gap + (roll() - 0.5) * 0.136
      key = (boost ? A : 0) | (Math.abs(dx) < 0.127 ? 0 : dx < 0 ? L : R)
    }
    g.tick([key])
  }
  assert.ok(p.arrived)
  return { podium: +(p.place <= 3), first: +(p.place === 1), time: p.arrived / 60, pads: p.clean, rings: p.rings }
}

function benchmarks() {
  const count = Math.max(12, Math.floor(Number(process.env.BREAKWATER_SEEDS) || 24))
  assert.ok(Number.isSafeInteger(count))
  const table = []
  const rows = (fn) => {
    const data = Array.from({ length: count }, (_, i) => fn(i))
    return Object.fromEntries(
      Object.keys(data[0]).map((k) => [k, +(data.reduce((a, b) => a + b[k], 0) / count).toFixed(3)])
    )
  }
  function batch(style, period, league = true) {
    const sample = rows((i) => probe(131 * (i + 1) + 17, style, period, league))
    table.push({ style, period, league, ...sample })
    return sample
  }
  const hold = batch('mash', 9, false),
    idle = batch('idle', 9, false)
  const foam = batch('foam', 7),
    dry = batch('dry', 7),
    deep = batch('deep', 7)
  const cut = batch('cut', 7)
  batch('double', 7)
  batch('foam', 16)
  batch('dry', 16)
  const late = batch('foam', 19)
  const tour = batch('practice', 15, false)
  console.log('Breakwater', count, 'independent starts per row')
  console.table(table)
  assert.equal(hold.win + idle.win, 0)
  assert.ok(tour.win >= 0.6)
  assert.equal(dry.waves, 0)
  assert.ok(foam.waves >= 2.4 && foam.rings >= 1.55 && foam.time < dry.time - 0.26 && dry.time < deep.time - 1.6)
  assert.ok(foam.win >= 0.6 && foam.first > late.first && foam.first > dry.first)
  assert.ok(foam.kai > foam.ruta + 0.33 && foam.zero > foam.ruta + 0.33)
  assert.ok(cut.drifting > 2 && cut.pads > foam.pads + 0.35 && cut.time < dry.time - 0.15)
  const guide = []
  for (const story of [false, true])
    for (const period of [15, 18]) {
      guide.push({ period, lag: Math.floor(period / 3), story, ...rows((i) => delayed(i * 125711, period, story)) })
    }
  console.table(guide)
  assert.ok(guide.every((q) => q.podium >= (q.period === 15 ? 0.6 : 0.4)))
}

function views(count, team, play) {
  const effects = Array.from({ length: count + 1 }, () => [])
  const games = effects.map((log, k) =>
    game(298, { count, team, view: k ? k - 1 : undefined, fx: (name) => log.push(name) })
  )
  const g = games[0],
    r = g.race,
    buttons = []
  for (let t = 0; t < 5800 && !g.result; t++) {
    for (let i = 0; i < count; i++) {
      const delay = team ? 14 : [7, 12, 16][i]
      if (t === 0 || (t + 3 * i) % delay === 0)
        buttons[i] = team ? play(r, i, t) : breakwaterPilot(r, r.cars[i], ['foam', 'dry', 'cut'][i], delay)
    }
    for (const sim of games) sim.tick(buttons)
  }
  assert.ok(g.result)
  for (const [i, sim] of games.entries()) {
    assert.deepEqual(sim.result, g.result)
    assert.deepEqual(sim.race.cars, r.cars)
    assert.deepEqual(sim.race.relay, r.relay)
    assert.deepEqual(effects[i], effects[0])
  }
  if (team) assert.ok(g.result.won && r.relay.valid && r.relay.passes)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  chart()
  arcs()
  splice(700, true)
  splice(1740, false)
  splice(2220, true)
  const { play } = await import('./dead-air-race-team.mjs')
  for (const count of [2, 3]) for (const team of [false, true]) views(count, team, play)
  benchmarks()
}
