import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { createServer } from 'vite'
const v = await createServer({
  cacheDir: 'tmp/relay-07/vite-pilot',
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const { races } = await v.ssrLoadModule('/src/dead-air/races.ts')
await v.close()
const L = 1,
  R = 2,
  U = 4,
  D = 8,
  A = 16,
  B = 32
export function race(mode, seed = 42, count = 2, view, fx = () => {}) {
  return races(mode, { seed, count, power: 0, hero: 0, level: 0, fx, view, team: true })
}
export function line(r, i, t, style = 0) {
  const p = r.cars[i],
    b = p.branch
  const lift = r.relay.jam?.id === i && r.relay.jam.left < 85 && r.relay.guard < 0
  let k = !lift && p.heat < (p.key & A ? 72 : 22) && p.charge > 7 && !p.burst ? A : 0
  const g = r.gates.find((g) => g.type !== 'pad' && g.s > p.s && g.s - p.s < 118)
  if (r.mode === 'side') {
    if (b.lane >= 0) {
      const q = r.branches[b.lane],
        next = q.marks.find((m) => m.s > p.s)
      return k | (next?.key ?? 0)
    }
    const q = r.branches.find((q) => q.s > p.s && q.s - p.s < 37)
    if (g?.type === 'drone' && g.s - p.s < 24) return k | D
    if (g?.type === 'block' && g.s - p.s < 24 && !p.jump) return k | B
    if (q && style === 1) return k | R
    if (p.jump > 39 && style !== 2) return k | L
    return k
  }
  const pad = g && r.gates.find((a) => a.s === g.s && a.type === 'pad')
  let x = pad?.x ?? 0
  if (r.mode === 'top' && style === 1) {
    const q = b.lane >= 0 ? r.branches[b.lane] : g && r.branches.find((q) => q.s === g.s)
    const m = q?.marks.find((m) => m.s > p.s)
    if (m) x = m.x
  }
  if (r.mode === 'drive' && style === 1) {
    const y = [1520, 2990].find((j) => j - p.s < 90 && j - p.s > -102)
    if (y) x = (y === 1520 ? -1 : 1) * (y + 20 < p.s ? -0.35 : 0.6)
  }
  const dx = x - p.x - 3 * p.vx
  if (Math.abs(dx) > 0.076) k |= dx > 0 ? R : L
  const bend = (r.course(p.s + 6) + r.course(p.s - 6) - 2 * r.course(p.s)) / 36
  if (r.mode === 'drive' && g && Math.abs(dx) > 0.38 && bend * dx > 0.00013 && p.drift < 11) k |= B
  if (r.mode === 'top' && g && Math.abs(dx) > 0.37 && g.s - p.s < 26) k |= B
  return k
}
export function play(r, i, t, opts = {}) {
  const q = r.relay,
    p = r.cars[i],
    s = q.crew[i],
    o = q.crew[q.owner]
  if (opts.fail === 'idle' || (opts.weak && i === 2)) return 0
  if (opts.fail === 'mash')
    return (
      (t % 121 < 58 ? A : 0) |
      (r.mode === 'side' ? (t % 50 < 5 ? B : 0) : t % 120 < 60 ? L : R) |
      (t % 120 < 12 ? U : 0)
    )
  let k = line(r, i, t, opts.style ?? (i === 1 ? 1 : 0))
  if (opts.fail === 'blind') return k
  if (p.key & U || p.jump || p.jumpLine || (p.branch?.lane >= 0 && r.mode === 'side') || (r.mode === 'side' && k & B))
    return k
  if (s.docked && !s.used) return k | U
  if (q.free) {
    if (Math.abs(q.free.s - p.s) < 30) return k | U
    return k
  }
  if (q.secure || q.link >= 0 || s.request > 0) return k
  const target = q.crew.findIndex((a, j) => j !== q.owner && a.stamps < 2 && !(opts.weak && j === 2))
  const next = target < 0 ? (q.owner + 1) % (opts.weak ? 2 : q.crew.length) : target
  const want = o.stamps === 2 && (target >= 0 || (q.jam && q.jam.left > 70) || q.crack)
  if (want && (i === q.owner || i === next)) k |= U
  return k
}
export function run(mode, seed, count, period, opts = {}) {
  const g = race(mode, seed, count),
    r = g.race,
    q = r.relay
  let keys = [],
    events = []
  for (let t = 0; t < 5600 && !g.result; t++) {
    for (let i = 0; i < count; i++) if (!t || (t + i * 3) % period === 0) keys[i] = play(r, i, t, opts)
    const prev = q.call
    g.tick(keys)
    if (q.call && q.call !== prev) {
      events.push([r.t, q.call.tag, q.call.id, q.owner, ...r.cars.slice(0, count).map((p) => Math.round(p.s))])
    }
  }
  const sum = (key) => q.crew.reduce((a, p) => a + p[key], 0)
  if (opts.log) console.table(events)
  return {
    out: q.outcome,
    time: r.t / 60,
    gap: r.finish - q.train,
    seals: q.seals,
    passes: q.passes,
    saves: sum('aided'),
    backup: sum('backup'),
    drops: sum('drops'),
    catches: sum('catches'),
    fans: events.filter((e) => e[1] === 'debt').length,
  }
}

// Real-time room smoke uses the same pilots, but sends their decisions via the
// keyboard. Here we separately check identical outcomes with staggered inputs
// at ~233 ms intervals and very different camera ownership.
const step = (g, n, keys) => {
  for (let i = 0; i < n && !g.result; i++) g.tick(keys)
}
function compare(mode, count, seed, weak = false) {
  const effects = Array.from({ length: count + 1 }, () => [])
  const games = effects.map((log, k) =>
    race(mode, seed, count, k === 0 ? undefined : k - 1, (event) => log.push(event))
  )
  const g = games[0],
    r = g.race,
    q = r.relay
  const keys = []
  for (let t = 0; t < 5400 && !g.result; t++) {
    for (let i = 0; i < count; i++) if (!t || (t + i * 3) % 14 === 0) keys[i] = play(r, i, t, { weak })
    for (const game of games) game.tick(keys)
  }
  const message = [mode, count, seed, weak ? 'reserve' : 'all'].join(' ')
  assert.equal(g.result?.won, true, message)
  assert.equal(q.tower, 3, message)
  assert.ok(q.passes >= 1 && q.seals >= 2, message)
  assert.equal(g.result.scores.length, count, message)
  if (weak) assert.equal(g.result.scores[2], 0, message)
  for (const x of ['ru', 'de', 'en']) {
    assert.ok(q.summary(x).includes(String(q.passes)))
    for (const v of g.result.highlights) assert.ok(v[x]?.includes('/2'))
  }
  for (const [index, other] of games.entries()) {
    assert.deepEqual(other.race.cars, r.cars, message)
    assert.deepEqual(other.race.relay, q, message)
    assert.deepEqual(effects[index], effects[0], message)
    assert.deepEqual(other.result, g.result, message)
    const result = other.result
    other.tick([A, A, A])
    assert.equal(other.result, result)
  }
  return [
    mode,
    count,
    weak ? 'one idle' : 'all',
    seed,
    (r.t / 60).toFixed(2),
    q.seals,
    q.passes,
    q.escaped,
    q.shieldUsed,
    Math.round(r.finish - q.train),
  ]
}
function drills(mode) {
  const one = race(mode, 42, 1)
  const solo = races(mode, { count: 1, seed: 42, hero: 0, power: 0, level: 0, fx() {} })
  const free = races(mode, { count: 3, seed: 42, hero: 0, power: 0, level: 0, fx() {} })
  assert.equal(one.race.relay, undefined)
  assert.equal(free.race.relay, undefined)
  step(one, 5400, [A])
  step(solo, 5400, [A])
  assert.deepEqual(one.result, solo.result)
  assert.deepEqual(one.race.cars, solo.race.cars)
  const opt = race(mode),
    q = opt.race.relay
  step(opt, 10, [U | A, A])
  assert.equal(q.owner, 0)
  assert.equal(q.link, -1)
  step(opt, 20, [U | A, U | A])
  assert.equal(q.owner, 1)
  assert.equal(q.passes, 0) // no credit until the next live gate
  step(opt, 85, [U, U])
  assert.equal(q.owner, 1)
  assert.equal(q.link, -1)
  assert.equal(q.passes, 0)
  const distance = race(mode),
    dr = distance.race,
    d = dr.relay
  dr.cars[1].s = -95
  step(distance, 12, [U, U])
  assert.equal(d.owner, 0)
  assert.equal(d.link, 1)
  assert.ok(d.crew[1].pull > 0 && d.crew[0].pull < 0)
  const idle = race(mode, 42, 3),
    backup = idle.race.relay
  backup.crew[0].idle = 299
  step(idle, 14, [0, U, 0])
  assert.equal(backup.owner, 1)
  assert.equal(backup.crew[0].stamps, 0)
  const hit = race(mode, 42, 3),
    r = hit.race,
    h = r.relay,
    car = r.cars[0]
  for (const p of r.cars.slice(1, 3)) {
    if (mode === 'drive') p.rings++
    else p.branch.clears++
  }
  hit.tick([A, A, A])
  assert.deepEqual(
    h.crew.map((s) => s.backup),
    [0, 1, 1]
  )
  assert.equal(
    h.incident(r, car, () => {}),
    true
  )
  assert.equal(h.shieldUsed, 1)
  assert.deepEqual(
    h.crew.map((s) => s.aided),
    [0, 1, 1]
  )
  assert.equal(
    h.incident(r, car, () => {}),
    false
  )
  assert.equal(h.crack, 2)
  h.incident(r, car, () => {})
  assert.equal(h.free.from, 0)
  hit.tick([U, 0, 0])
  assert.ok(h.free, 'thrower cannot immediately farm a catch')
  hit.tick([U, U, 0])
  assert.equal(h.free, undefined)
  assert.equal(h.owner, 1)
  assert.equal(h.crew[1].catches, 0)
  r.cars[1].clean++
  hit.tick([0, A, 0])
  assert.equal(h.crew[1].catches, 1)
  const overheat = race(mode),
    ba = overheat.race.relay
  step(overheat, 67, [A, A])
  assert.equal(ba.free?.from, 0)
  assert.ok(overheat.race.cars[0].lock > 0)
  assert.equal(overheat.race.cars[1].lock, 0)
  const mistake = race(mode),
    lost = mistake.race.relay
  lost.jam = { id: 0, left: 1, quiet: 65 }
  mistake.tick([A, 0])
  assert.equal(lost.lost, 1)
  assert.ok(lost.free)
  const silent = race(mode),
    quiet = silent.race.relay
  quiet.jam = { id: 0, left: 66, quiet: 0 }
  quiet.guard = 1
  step(silent, 66, [0, A])
  assert.equal(quiet.escaped, 1)
  assert.equal(quiet.guard, 1, 'coasting conserves the shield')
  quiet.jam = { id: 0, left: 1, quiet: 0 }
  silent.tick([A, A])
  assert.equal(quiet.guard, -1)
  assert.equal(quiet.shieldUsed, 1)
  assert.equal(quiet.escaped, 2)
  assert.equal(quiet.free, undefined)
  const move = race(mode),
    switching = move.race.relay
  switching.jam = { id: 0, left: 18, quiet: 0 }
  step(move, 14, [U, U])
  assert.equal(switching.escaped, 1)
  assert.ok(move.race.cars.every((p) => !p.human || p.burst > 0))
  const tower = race(mode),
    watch = tower.race.relay
  // This car is crossing at cruising speed, not leaving the starting grid.
  Object.assign(tower.race.cars[1], { s: tower.race.finish - 0.1, v: 1 })
  tower.tick([0, A])
  assert.ok(watch.crew[1].docked)
  assert.equal(watch.camera(tower.race, tower.race.cars[1]).id, 0)
  tower.tick([0, U])
  assert.ok(tower.race.cars[0].burst > 0)
  tower.tick([0, 0])
  tower.tick([0, U])
  assert.equal(watch.crew[1].aided, 1)
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const rows = []
  for (const mode of ['side', 'top', 'drive']) {
    drills(mode)
    for (const count of [2, 3]) {
      for (const seed of [42, 899, 812903]) rows.push(compare(mode, count, seed))
      if (count === 3) rows.push(compare(mode, count, 42, true))
      for (const fail of ['mash', 'idle', 'blind']) {
        const test = run(mode, 42, count, 14, { fail })
        assert.equal(test.out, fail === 'blind' ? 'missing' : 'late', [mode, count, fail].join(' '))
        if (fail === 'blind') assert.ok(test.gap > 0 && test.seals === 1)
      }
    }
  }
  console.log('Mode, players, pilots, seed, seconds, riders signed, passes, jams evaded, shields spent, lead (m)')
  console.table(rows)
  console.log(
    'Relay solo isolation, consent, recovery, overheating, shields, train, operator, no-pass losses and split/remote parity OK'
  )
}
