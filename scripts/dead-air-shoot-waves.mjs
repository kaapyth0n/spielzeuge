// WAVES_SEEDS=6 for smoke. The full report uses 24 independent routes.
// Input is delayed, with the same sample jitter for each policy. Pilots
// still observe exact positions. These are probes, not human playtests.
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { practice, pilots } from './dead-air-shoot.mjs'
import { escortPilot } from './dead-air-shoot-escort.mjs'

const L = 1,
  R = 2,
  U = 4,
  D = 8,
  A = 16,
  B = 32
const approach = 1920
const towards = (dx, n = 16) => (Math.abs(dx) < n ? 0 : dx < 0 ? L : R)
function playerView(v, i) {
  const own = { ...v, crew: [v.crew[i]], gates: v.gates.map((g) => ({ ...g, passed: g.passed >> i })) }
  if (v.echoes.length) own.relay = [v.relay, ...v.echoes][i % (v.echoes.length + 1)]
  return own
}
export function approachPilot(mode, v, t, i, policy) {
  const p = v.crew[i],
    e = v.escort
  // Mixed teams have only one intermittent shooter on the wing.
  if (policy === 'mixed' && i === v.crew.length - 1 && t < approach) return t % 177 < 149 ? A : 0
  if (policy === 'mixed') policy = 'split'
  const route = policy === 'rescue' || policy === 'freight' || policy === 'split'
  const haul = policy === 'freight' || (policy === 'split' && e.section === 1) ? 1 : 0
  const base = route ? escortPilot(mode, v, t, i, haul) : pilots[mode](playerView(v, i), t)
  const atRisk = e.team.some((q) => q.down)
  if (!p.hp || atRisk || t >= approach) return base
  if (policy === 'hold') return A
  if (policy === 'duck') return A | D
  if (policy === 'mash') return A | (mode === 'fly' ? B | (t % 144 < 72 ? L : R) : t % 60 < 16 ? B : 0)
  if (policy === 'rush' || policy === 'rescue' || policy === 'freight') return base

  const gate = v.gates.find((g) => !(g.passed & (1 << i)) && !g.broken)
  const dist = gate ? (mode === 'fly' ? p.y - gate.y : gate.x - p.x) : Infinity
  const spare = policy === 'split' && (e.section + 1) % v.crew.length === i
  if (mode === 'fly') {
    // A wingman leaves formation to earn a free defence. When solo,
    // a pilot can make the same crossing on their own.
    if (gate?.branch !== undefined && (!route || spare) && dist < 168 && dist >= -9) {
      const dx = gate.branch - p.x
      return (
        towards(dx, 18) | (Math.abs(dx) < 85 ? A : 0) | (p.y < 254 ? D : 0) | (p.charge >= 100 && dist < 80 ? B : 0)
      )
    }
    return base
  }
  const q = e.supply
  if (route && q && ((!q.taken && e.section % v.crew.length === i) || (q.carrier === -1 && q.taken))) return base
  if (q?.carrier === i && e.rear && e.rear.x - p.x < 104) return base
  let mask = base
  const winding = !!gate?.plug && dist > 65 && dist < 425
  if (winding && p.focus < 32 && dist > 130) mask &= ~A
  else if (winding && p.focus >= 32 && p.y < 225) mask &= ~A
  else if (winding && p.focus >= 32 && p.y >= 225) mask |= A
  // Aiming to intercept the fuse and miss an incoming shot require
  // separate judgements. Duck under the crossbar if the first one fails.
  if (gate && dist < 137 && dist >= -12 && !e.onDeck(i)) {
    if (gate.high) return (mask & A) | D
    if (dist < 119 && p.y === 258) return (mask & A) | B
  }
  if (p.y === 258 && !winding) {
    const kit = v.pods.some((o) => o.heal && o.x - p.x < 75 && o.x >= p.x + 12)
    const nearFloor = v.rays.some((r) => r.owner < 0 && r.dx < 0 && r.x > p.x && r.x - p.x < 120 && r.y >= 256)
    if (kit || nearFloor) return (mask & A) | B
  }
  return mask
}

const profile = (name, count, period, delay, power = 0) => ({ name, count, period, delay, power })
export const crossingProfiles = [
  profile('hold', 1, 12, 4),
  profile('duck', 1, 12, 4),
  profile('mash', 1, 12, 4),
  profile('rush', 1, 4, 0),
  profile('rush', 1, 12, 4),
  profile('rush', 1, 15, 5),
  profile('rush', 1, 18, 6),
  profile('signal', 1, 12, 4),
  profile('signal', 1, 15, 5),
  profile('signal', 1, 18, 6),
  profile('signal', 1, 15, 5, 3),
  profile('signal', 1, 18, 6, 3),
  profile('rescue', 1, 12, 4),
  profile('split', 1, 12, 4),
  profile('split', 1, 15, 5, 3),
  profile('split', 2, 14, 4),
  profile('split', 3, 14, 4),
  profile('split', 2, 18, 6),
  profile('split', 3, 18, 6),
  profile('mixed', 2, 14, 4),
  profile('mixed', 3, 14, 4),
]
// Draws and recordings cannot affect this clock. Exact observations on
// tick t produce a button change on tick t+delay, held until the next one.
export function crossingTrial(shoot, mode, seed, profile, bossPilot = approachPilot, repeat = false) {
  const { name, count, period, delay, power } = profile
  const options = { count, hero: power ? 2 : 0, level: power ? (mode === 'run' ? 5 : 7) : 0, power, seed, fx() {} }
  const g = shoot(mode, options)
  const keys = Array(count).fill(0)
  const next = keys.slice(),
    waiting = keys.slice(),
    due = keys.map(() => -1)
  const rolls = keys.map((_, i) => {
    let n = (seed ^ 8172 ^ (i * 74137)) >>> 0
    return () => {
      n = (Math.imul(n, 1664525) + 1013904223) >>> 0
      return n / 4294967296
    }
  })
  const record = []
  const counted = new Set()
  const tally = {
    through: 0,
    alive: 0,
    saved: 0,
    hp: 0,
    hit: 0,
    tricks: 0,
    pairs: 0,
    focus: 0,
    pulse: 0,
    score: 0,
    phase: 0,
    won: 0,
    endHP: 0,
  }
  for (let t = 0; t < 6200 && !g.result; t++) {
    const v = g.view()
    for (let i = 0; i < count; i++) {
      if (t === next[i]) {
        waiting[i] = (t < approach ? approachPilot : bossPilot)(mode, v, t, i, name)
        due[i] = t + delay
        next[i] = t + period + (delay ? Math.floor(rolls[i]() * 5) - 2 : 0)
      }
      if (t === due[i]) keys[i] = waiting[i]
    }
    const before = v.crew.map((p) => p.hp)
    if (t < approach - 1)
      for (let i = 0; i < count; i++) {
        const p = v.crew[i]
        if (p.hp > 0 && p.focus >= 32 && keys[i] & A) tally.focus++
        if (mode === 'fly' && p.hp > 0 && p.charge >= 100 && !(p.prev & B) && keys[i] & B) tally.pulse++
      }
    if (repeat) record.push([...keys])
    g.tick(keys)
    if (t < approach - 1) {
      for (const [i, p] of v.crew.entries()) if (p.hp < before[i]) tally.hit++
      for (const gate of v.gates) if (gate.windows === 3) counted.add(gate)
      tally.pairs = counted.size
      if (t === approach - 2 || g.result) {
        tally.alive = v.crew.filter((p) => p.hp > 0).length
        tally.through = Number(t === approach - 2 && tally.alive > 0)
        tally.saved = v.escort.saved.length
        tally.hp = v.crew.reduce((s, p) => s + p.hp, 0) / count
        tally.score = v.crew.reduce((s, p) => s + p.score, 0) / count
        tally.tricks = v.escort.team.reduce((s, p) => s + (p.splits || 0), 0)
      }
    }
  }
  assert.ok(g.result, 'must resolve without external timers')
  const result = g.view()
  if (result.escort.returned !== undefined) {
    assert.equal(result.escort.returned.toString(2).split('1').length - 1, tally.saved)
    assert.ok(result.escort.returned >= 0 && result.escort.returned < 8)
  }
  tally.phase = result.phase
  tally.won = +g.result.won
  tally.endHP = result.crew.reduce((s, p) => s + p.hp, 0) / count
  tally.hit /= count
  if (repeat) {
    const replay = shoot(mode, options)
    for (const k of record) replay.tick(k)
    assert.deepEqual(replay.result, g.result)
    assert.deepEqual(replay.view().crew, result.crew)
    assert.deepEqual(replay.view().escort.team, result.escort.team)
    assert.equal(replay.view().escort.returned, result.escort.returned)
  }
  return tally
}
export function crossingReport(shoot, n = 24, bossPilot) {
  const seeds = Array.from({ length: n }, (_, i) => (i === 0 ? 899 : i === 1 ? 42 : 13523 * i))
  const all = []
  for (const mode of ['run', 'fly']) {
    const rows = []
    for (const plan of crossingProfiles.concat(mode === 'fly' ? [profile('freight', 1, 12, 4)] : [])) {
      const cases = seeds.map((seed, i) =>
        crossingTrial(shoot, mode, seed, plan, bossPilot, !i && plan.name === 'split')
      )
      const avg = (key) => +(cases.reduce((a, r) => a + r[key], 0) / cases.length).toFixed(2)
      const stats = Object.fromEntries(Object.keys(cases[0]).map((k) => [k, avg(k)]))
      rows.push({ mode, ...plan, ...stats })
    }
    all.push(...rows)
    console.table(rows)
  }
  return all
}
const setup = (count, seed = 42) => ({ hero: 0, power: 0, level: 0, seed, count, fx() {} })
// An invulnerable observer keeps the entire formation alive so all
// variations get scheduled. No shots are fired during the observation.
function forecast(shoot, mode, count) {
  const g = shoot(mode, setup(count))
  const v = g.view()
  for (const p of v.crew) p.shield = 2100
  const open = new Set(),
    pending = new Set(),
    alarms = new Set(),
    marks = new Set(),
    track = new Map()
  let entries = 0,
    dual = 0,
    locks = 0
  const pulses = []
  for (let t = 1; t < approach; t++) {
    const keys = Array(count).fill(0)
    g.tick(keys)
    for (const a of v.escort.arrivals) {
      if (pending.has(a)) continue
      assert.ok(a.due - t >= 43, 'each new opponent advertised at least 43 ticks before contact')
      pending.add(a)
    }
    for (const d of v.drones) {
      const cross = mode === 'run' ? d.y : d.x
      if (track.has(d) && d.type !== 2)
        assert.ok(Math.abs(cross - track.get(d)) <= 2.001, 'no snap back to an old course after a telegraphed attack')
      track.set(d, cross)
      if (d.age === 1) {
        const a = [...pending].find(
          (a) => a.due === t && a.type === d.type && a.lane === d.lane && (mode === 'fly' ? a.x : a.y) === d.base
        )
        assert.ok(a, 'entry must match the advertised frame, type and position')
        pending.delete(a)
        entries++
      }
    }
    assert.ok(
      [...pending].every((a) => a.due > t),
      'no phantom arrivals'
    )
    for (const w of v.pulses) {
      if (!marks.has(w)) {
        assert.equal(w.delay, 57)
        marks.add(w)
        if (pulses.at(-1) !== t) pulses.push(t)
      }
      if (w.delay <= 0)
        assert.ok(
          v.gates.every((g) => g.y <= 52 || g.y >= 337),
          'pulse overlaps an active shutter'
        )
    }
    for (const gate of v.gates) {
      if (gate.alarm) alarms.add(gate)
      if (!open.has(gate)) {
        open.add(gate)
        if (gate.branch !== undefined) dual++
        if (gate.plug !== undefined) locks++
      }
      if (gate.branch !== undefined) {
        assert.ok(Math.abs(gate.branch - gate.x) > gate.slot + gate.half)
        assert.ok(gate.slot >= 24 && gate.branch - gate.slot >= 155 && gate.branch + gate.slot <= 485)
      }
    }
  }
  assert.equal(pending.size, 0)
  assert.equal(alarms.size, open.size)
  assert.equal(open.size, mode === 'fly' ? 8 : 10)
  assert.equal(dual, mode === 'fly' ? 4 : 0)
  assert.equal(locks, mode === 'fly' ? 0 : 8)
  assert.equal(pulses.length, mode === 'fly' && count > 1 ? 8 : 0)
  for (let t = 1; t < pulses.length; t++) assert.ok(pulses[t] - pulses[t - 1] > 100)
  return entries
}
const barge = (age = 40) => ({
  hp: 2,
  age,
  x: 320,
  y: 280,
  lane: 320,
  shield: 0,
  flash: 0,
  kind: 'med',
  who: 0,
  pilots: [0],
})
function medical(shoot) {
  const orders = [
    [0, 1, 2],
    [2, 1, 0],
    [1, 2, 0],
    [2, 0, 1],
    [1, 0, 2],
    [0, 2, 1],
  ]
  for (const order of orders) {
    const { crew, escort: e } = shoot('fly', setup(3)).view()
    const home = crew.slice()
    crew.splice(0, 3, ...order.map((i) => home[i]))
    for (let section = 0; section < 3; section++) {
      e.start(section * 570 + 1)
      for (const p of crew) Object.assign(p, { hp: 3, x: 240, y: 220, shield: 0 })
      e.barge = barge(339)
      e.moveEscort([0, 0, 0], [])
      assert.deepEqual(
        home.map((p) => p.hp),
        home.map((_, i) => (i === section ? 4 : 3)),
        'exact ties rotate by berth'
      )
      e.phase(section)
      assert.deepEqual(
        home.map((p) => p.hp),
        home.map((_, i) => (i === section ? 5 : 4)),
        'medic treats the whole squad at boss'
      )
    }
    assert.equal(e.returned, 7)
    e.start(1)
    e.barge = barge(339)
    home[0].hp = 0
    home[1].hp = 1
    home[2].hp = 2
    e.moveEscort([0, 0, 0], [])
    assert.deepEqual(
      home.map((p) => p.hp),
      [0, 2, 2],
      'one kit goes to the most injured living pilot'
    )
  }
}
function pact(shoot) {
  for (const flags of [
    [false, true, true],
    [true, false, true],
    [true, true, false],
  ]) {
    const { crew, escort: e } = shoot('fly', setup(3)).view()
    e.start(1)
    e.barge = barge()
    const gate = { x: 225, y: 272, branch: 415 }
    const hunter = () => ({ x: 320, y: 280, hp: 3, age: 90, flash: 0, marks: [0, 0, 0], volley: [0, 0, 0] })
    const play = () => {
      e.hunters = [hunter()]
      e.moveEscort([0, 0, 0], [])
    }
    for (let i = 0; i < crew.length; i++) {
      Object.assign(crew[i], { x: 320, y: 280, charge: 0 })
      e.pass(gate, i, flags[i])
      assert.equal(!!e.barge.cell, flags.slice(0, i + 1).includes(false) && flags.slice(0, i + 1).includes(true))
    }
    assert.equal(gate.windows, 3)
    assert.equal(e.barge.cell, 7)
    assert.deepEqual(
      crew.map((p) => p.score),
      flags.map((b) => (b ? 400 : 185))
    )
    play()
    assert.equal(e.barge.hp, 2)
    assert.equal(e.barge.cell, 0)
    assert.ok(e.team.every((p) => p.cover === 1))
    play()
    assert.equal(e.barge.hp, 1, 'no second free shield')
  }
  const g = shoot('fly', setup(2))
  const v = g.view()
  for (let n = 0; n < 91; n++) g.tick([0, 0])
  assert.equal(v.pulses.length, 2)
  const x = v.crew[0].x
  const hp = v.crew.map((p) => p.hp)
  for (let t = 0; t < 57; t++) g.tick([t < 16 ? L : 0, 0])
  assert.equal(v.pulses[0].lane, x, 'pulse must not track a sidestep')
  assert.deepEqual(
    v.crew.map((p) => p.hp),
    [hp[0], hp[1] - 1]
  )
}
function fuse(shoot) {
  const g = shoot('run', setup(3))
  const v = g.view()
  const next = (x) => ({ x, y: 263, plug: 248, passed: 0, high: false, center: 0 })
  const shot = (owner, x) => ({ owner, x, y: 248, charged: true, dx: 0, dy: 0 })
  const far = next(658)
  v.gates.push(far)
  v.rays.push(shot(0, 650))
  g.tick([0, 0, 0])
  assert.ok(!far.broken, 'no offscreen switch')
  v.gates.length = 0
  v.rays.length = 0
  const first = next(360),
    second = next(367)
  v.gates.push(first, second)
  v.rays.push(shot(2, 358), shot(1, 358))
  g.tick([0, 0, 0])
  assert.ok(first.broken && !second.broken, 'one fuse per charged shot')
  assert.deepEqual(
    v.crew.map((p) => p.score),
    [0, 115, 115]
  )
  assert.deepEqual(
    v.escort.team.map((p) => p.splits),
    [0, 1, 1]
  )
}
export function crossingSpecifications(shoot) {
  for (const mode of ['run', 'fly']) {
    const waves = [1, 2, 3].map((count) => forecast(shoot, mode, count))
    assert.ok(waves[0] < waves[1] && waves[1] < waves[2])
  }
  medical(shoot)
  pact(shoot)
  fuse(shoot)
}
function guardReport(rows) {
  for (const mode of ['run', 'fly']) {
    const pick = (name, period = 12, count = 1, power = 0) =>
      rows.find(
        (r) => r.mode === mode && r.name === name && r.period === period && r.count === count && r.power === power
      )
    assert.ok(pick('hold').through <= 0.33 && pick('duck').through <= 0.33, mode + ' stationary fire is not a solution')
    assert.ok(
      pick('signal').through >= 0.8 && pick('signal').tricks >= (mode === 'run' ? 3 : 2),
      mode + ' optional route accessible'
    )
    assert.ok(pick('signal').score > pick('rush').score, mode + ' route rewards must be meaningful')
    assert.ok(pick('split').saved >= 1, mode + ' delivery remains accessible')
    for (const tick of [15, 18]) {
      const story = pick('signal', tick, 1, 3)
      assert.ok(story.through >= 0.8 && story.won >= 0.5, mode + ' delayed campaign pilot')
    }
    for (const n of [2, 3]) {
      const team = pick('split', 14, n)
      assert.ok(team.alive >= n * 0.8 && team.saved >= 1, mode + ' squad survival')
      if (mode === 'fly') assert.ok(team.pairs >= 2)
    }
  }
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const n = Math.max(6, Math.floor(Number(process.env.WAVES_SEEDS) || 24))
  assert.ok(Number.isSafeInteger(n))
  const shoot = await practice()
  crossingSpecifications(shoot)
  guardReport(crossingReport(shoot, n))
}
