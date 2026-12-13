// Run from the repository root with Node. Set AI_SEEDS=120 for a long run.
// Inputs are sampled by the pilots at the listed periods, never at render
// rate. The pilots are deterministic. Human players may perform differently.
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { sportPilot } from './dead-air-race-sport.mjs'
import { pilot as practice } from './dead-air-races.mjs'

const s = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: { middlewareMode: true, ws: false, watch: null, hmr: false },
})
const load = (name) => s.ssrLoadModule('/src/dead-air/' + name + '.ts')
const { races } = await load('races')
const { A, B, D, L, R } = await load('engine')
await s.close()

const game = (seed, options = {}) =>
  races('drive', { count: 1, hero: 0, power: 0, level: 0, seed, fx() {}, ...options })

// An occupied lane on the left must
// send the pursuer right and vice versa, even with no visible gate.
function clearSide(direction, index) {
  const reference = index < 0
  const g = game(101, { league: true, count: reference ? 3 : 2 })
  const r = g.race,
    p = r.cars[reference ? 0 : 2 + index],
    [leader, wall] = r.cars.slice(reference ? 1 : 0)
  r.course = () => 0
  r.gates.length = 0
  const start = r.finish - 150
  for (const q of r.cars) Object.assign(q, { v: 1.13, s: start - 190 - 20 * q.id, x: 0 })
  Object.assign(p, { s: start, kick: 10, kickGrace: 24, boost: true, key: A })
  Object.assign(leader, { s: start + 16 })
  Object.assign(wall, { s: start + 4, x: -direction * 0.585 })
  let furthest = 0,
    hits = 0,
    mask = A
  for (let t = 0; t < 61; t++) {
    if (reference && t % 7 === 0) mask = sportPilot(r, p)
    g.tick(reference ? [mask, A, A] : [A, A])
    if (t === 0) assert.equal(p.key & (L | R), direction > 0 ? R : L)
    furthest = Math.max(furthest, p.x * direction)
    hits += Number(p.contact > 0)
  }
  assert.ok(
    p.kickUntil > 0 && furthest > 0.44 && p.s > leader.s && hits === 0,
    JSON.stringify({ direction, index, furthest, hits, pos: p.s, leader: leader.s })
  )
}

function blocked() {
  const g = game(121, { league: true, count: 3 })
  const r = g.race,
    p = r.cars[3]
  r.course = () => 0
  r.gates.length = 0
  r.cars.forEach((q, i) => Object.assign(q, { s: i < 3 ? 221 : 50, v: 0.99, x: [0, -0.55, 0.55][i % 3] }))
  Object.assign(p, { s: 209, v: 1.49, x: 0 })
  g.tick([0, 0, 0])
  assert.ok(p.key & (D | B), 'an occupied road should trigger a lift or braking')
  assert.ok(!(p.key & A))
  for (let i = 0; i < 24; i++) g.tick([0, 0, 0])
  assert.equal(p.contact, 0)
}

// Compare the same button recording, including a bend and both forks.
// This exercises the AI's latent route, chosen boosts and reaction timers.
function splice(seed, ticks, reduce) {
  const g = game(seed, { splice: true })
  const r = g.race,
    inputs = []
  let key = 0
  for (let n = 0; n < ticks; n++) {
    if (n % 7 === 0) key = sportPilot(r, r.cars[0])
    inputs.push(key)
    g.tick([key])
  }
  const before = structuredClone(r.cars)
  assert.equal(g.splice.rewind(reduce), true)
  for (let t = 0; t < 240 && g.splice.winding; t++) g.splice.advance()
  assert.ok(!g.splice.winding && r.t < ticks)
  while (r.t < ticks) g.tick([inputs[r.t]])
  assert.deepEqual(r.cars, before)
}

// The HUD identifies the nearest active caller after the start montage.
// Measure uninterrupted visibility in ticks, including interruptions by
// another driver. The race must not flicker between tactics on every key.
const calls = []
function probe(seed, periods, options, phase = 0, slowStart = false) {
  const { style = 'tour', level = 0, power = 0, league = false, errors = 0, crashes = 0 } = options
  const count = periods.length
  const g = game(seed, { count, level, power, league })
  const r = g.race
  const keys = periods.map(() => 0)
  const priorHit = r.cars.map(() => 0)
  const priorContact = r.cars.map(() => 0)
  const distances = r.cars.map((p) => r.cars.map((q) => q.s - p.s))
  const faults = r.gates.filter((o) => o.type === 'pad')
  const wrong = [faults[3], faults[14]]
  const stats = r.cars.map(() => ({
    arrived: 0,
    first: 0,
    podium: 0,
    hits: 0,
    glancing: 0,
    contact: 0,
    rail: 0,
    queue: 0,
    passes: 0,
    late: 0,
    brake: 0,
    lift: 0,
    sprint: 0,
    ring: 0,
    vent: 0,
  }))
  let mistake = 0,
    previous = '',
    length = 0
  for (let n = 0; n < 5500 && !g.result; n++) {
    for (let j = 0; j < count; j++) {
      if (n % periods[j] !== phase && (n !== 0 || slowStart)) continue
      const p = r.cars[j]
      let k = style === 'tour' ? practice(g, j) : style === 'idle' ? 0 : style === 'hold' ? A : sportPilot(r, p, style)
      if (j === 0 && mistake < errors) {
        const marker = wrong[mistake]
        // A late wrong-direction tap for one whole sampling period.
        if (marker.s - p.s < periods[j] * p.v + 7) {
          k = (k & A) | (marker.x > p.x ? L : R)
          mistake++
        }
      }
      if (j === 0 && crashes) {
        const marker = wrong.slice(0, crashes).find((q) => q.s > p.s && q.s - p.s < 110)
        if (marker) {
          // The learner mistakes a blocked lane for the charging mat.
          const block = r.gates.find((q) => q.type === 'block' && q.s === marker.s)
          const dx = block.x - p.x - 4 * p.vx
          k = (k & A) | (Math.abs(dx) < 0.1 ? 0 : dx < 0 ? L : R)
        }
      }
      keys[j] = k
    }
    g.tick(keys)
    if (options.radio && n > 165 && r.cars[0].arrived === undefined) {
      const x = r.cars[0]
      const q = r.cars
        .slice(1)
        .filter(
          (o) => o.arrived === undefined && o.rival.target === 0 && Math.abs(o.s - x.s) < 50 && r.t - o.rival.since < 76
        )
        .sort((a, b) => Math.abs(a.s - x.s) - Math.abs(b.s - x.s))[0]
      const label = q ? q.id + q.rival.action : ''
      if (label !== previous) {
        if (previous) calls.push(length)
        previous = label
        length = 0
      }
      length++
    }
    for (const p of r.cars) {
      const a = stats[p.id]
      if (a.arrived) continue
      if (p.arrived !== undefined) {
        a.arrived = 1
        a.first = +(p.place === 1)
        a.podium = +(p.place <= 3)
      }
      // A glance may last fewer ticks than a square hit. Count onsets
      // separately from the other car’s bumper or wing mirror.
      if (p.hit > priorHit[p.id]) {
        a.hits++
        if (p.hit < 42) a.glancing++
      }
      if (p.contact > priorContact[p.id]) a.contact++
      priorHit[p.id] = p.hit
      priorContact[p.id] = p.contact
      if (p.rail === 9) a.rail++
      if (p.key & B) a.brake++
      if (p.key & D) a.lift++
      if (p.kickUntil) a.sprint = 1
      a.ring = p.rings
      a.vent = p.vents
      let queued = false
      for (const q of r.cars) {
        if (p === q || q.arrived !== undefined) continue
        const ds = q.s - p.s
        if (ds > 0 && ds < 6 && Math.abs(q.x - p.x) < 0.39 && Math.abs(q.flight - p.flight) < 1.86) queued = true
        if (ds <= 0 && distances[p.id][q.id] > 0) {
          a.passes++
          if (r.finish - p.s < 165) a.late++
        }
        distances[p.id][q.id] = ds
      }
      if (queued) a.queue++
    }
  }
  assert.ok(g.result && g.result.scores.every(Number.isFinite))
  assert.equal(mistake, errors)
  if (previous) calls.push(length)
  return stats
}

const n = Math.max(24, Math.floor(Number(process.env.AI_SEEDS) || 24))
assert.ok(Number.isSafeInteger(n))
const records = []
const mean = (rows, key) => rows.reduce((sum, row) => sum + row[key], 0) / rows.length
const summary = (rows) => Object.fromEntries(Object.keys(rows[0]).map((k) => [k, +mean(rows, k).toFixed(2)]))
function series(title, periods, options = {}) {
  const field = Array.from({ length: n }, (_, i) => probe(i * 125711, periods, options))
  const human = summary(field.flatMap((a) => a.slice(0, periods.length)))
  const bots = summary(field.flatMap((a) => a.slice(periods.length)))
  records.push({ title, group: 'P', ...human }, { title, group: 'AI', ...bots })
  return { human, bots, field }
}
for (const i of [-1, 0, 1, 2]) for (const direction of [1, -1]) clearSide(direction, i)
blocked()
for (const ticks of [168, 1240, 2370]) for (const reduced of [true, false]) splice(125711, ticks, reduced)
console.log('Both sides of a pass, braking for a blocked lane, three mid-race rewinds with and without motion passed')
const expert = series('league 8', [8], { league: true, style: 'expert', radio: true })
const split = series('league 5/7/10', [5, 7, 10], { league: true, style: 'expert' })
const casual = series('street 15', [15])
const slow = series('street 18', [18])
const one = series('street 15 + error', [15], { errors: 1 })
const two = series('street 18 + two', [18], { errors: 2 })
const campaign = series('story 18 + two', [18], { errors: 2, level: 6, power: 3 })
const both = series('story 15/18', [15, 18], { level: 6, power: 0 })
const crash = series('street 15 + hit', [15], { crashes: 1 })
const crash2 = series('street 18 + hits', [18], { crashes: 2 })
const retry = series('story 18 + hits', [18], { crashes: 2, level: 6, power: 3 })
const held = series('hold A', [18], { style: 'hold' })
console.table(records)

// A second sample of the same routes. Spread the first adjustment evenly
// across the remaining ticks, then keep the exact 15/18 tick cadence.
// Five is coprime to both 14 and 17. On one run, press A on the lights as
// in the baseline. On the other, leave the keys alone until the first read.
// Keep both reports separate from the original, unshifted assertions.
const shifted = []
for (const period of [15, 18]) {
  for (const slowStart of [false, true]) {
    const runs = Array.from({ length: n }, (_, i) =>
      probe(i * 125711, [period], {}, 1 + ((5 * i) % (period - 1)), slowStart)
    )
    const cars = runs.map((r) => r[0])
    shifted.push({ period, slowStart, routes: n, top3: cars.filter((c) => c.podium).length, ...summary(cars) })
  }
}
console.table(shifted)
const flicker = calls.filter((t) => t < 24).length
console.log(
  'Overtakes, guards and drafting calls',
  calls.length,
  'mean ticks',
  mean(
    calls.map((length) => ({ length })),
    'length'
  ).toFixed(2),
  'under 400ms',
  flicker
)
assert.ok(calls.length > n * 4 && flicker / calls.length < 0.1)
assert.ok(expert.human.podium >= 0.68 && expert.human.first >= 0.2 && expert.human.first <= 0.85)
assert.ok(expert.human.contact < 10 && expert.human.queue < 210)
assert.ok(expert.bots.contact < 8 && expert.bots.queue < 55 && expert.bots.hits < 0.45)
assert.ok(expert.bots.lift > 0 && expert.bots.brake > 0 && expert.bots.passes > 1)
assert.ok(split.bots.contact < 12 && split.bots.queue < 90 && split.human.queue < 320)
assert.ok(split.human.arrived >= 0.96 && split.human.passes > 2 && split.human.late > 0)
const [kai, ruta, zero] = [0, 1, 2].map((i) => summary(expert.field.map((a) => a[1 + i])))
assert.ok(kai.ring > ruta.ring && ruta.vent > kai.vent && ruta.brake > zero.brake)
assert.ok(casual.human.podium >= 0.75 && slow.human.podium >= 0.6)
assert.ok(one.human.podium >= 0.65 && two.human.podium >= 0.5 && campaign.human.podium >= 0.6)
assert.ok(both.human.arrived >= 0.8)
assert.ok(crash.human.hits >= 0.65 && crash.human.podium >= 0.6)
assert.ok(crash2.human.hits >= 1.55 && crash2.human.podium >= 0.33)
assert.ok(retry.human.hits >= 1.55 && retry.human.podium >= 0.5)
assert.equal(held.human.podium, 0)
