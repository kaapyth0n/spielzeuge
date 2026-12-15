// Inputs only. The scout uses visible edges and lamps, sampled intermittently.
// node scripts/dead-air-highline.mjs
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { createServer } from 'vite'
const server = await createServer({
  configFile: false,
  cacheDir: 'tmp/dead-air/highline-test',
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, watch: null, ws: false, hmr: false },
  plugins: [
    {
      name: 'highline-eye',
      enforce: 'pre',
      transform(s, id) {
        if (id.endsWith('/street-jump.ts'))
          return s.replace(
            'const game: Game = { tick, draw }',
            'const game = { tick, draw, view:()=>({hooks,runners,ledges,scroll,time,tapes,goal,train,limit,lines,arrivals,finale}) }'
          )
      },
    },
  ],
})
const load = (name) => server.ssrLoadModule('/src/dead-air/' + name + '.ts')
const { jump } = await load('street-jump')
const { A, B, U, D, L, R, rng } = await load('engine')
const { closingTicks, lostTicks, waitForCrew } = await load('street-jump-end')
await server.close()

function run(seed, count = 1, events = [], hero = 0, view = 0) {
  return jump({ count, seed, power: 0, hero, level: 0, view, fx: (s) => events.push(s) })
}
function play(view, index = 0, mode = 'top') {
  const { hooks, runners, ledges } = view
  const p = runners[index]
  if (p.arrival) return B
  if (p.rescue) return 0
  if (p.zip) return mode === 'gold' && p.zip.track.end - p.x < 121 ? R | A : R
  if (p.line) {
    const { hook, span } = p.line
    const x = p.x - hook.x
    if (p.vx > 4.1 && x > span * 0.1 && x < span * 0.72) return R
    return U | (p.vx < -1 ? L : R)
  }
  if (p.reserved) return R
  const l = p.checkpoint
  const d = l.x + l.w - p.x
  const x = l.x + l.w * 0.5 - p.x
  const upper = [2, 9, 18].includes(l.index)
  if (mode !== 'low' && l.deck === 'rail') {
    if (p.ledge && d < l.w * 0.47) return R | B
    if (p.ledge) return R
    if (p.rocket) return R
    if (p.vy > 3 && p.jumps && p.x < l.x + l.w + 20) return R | A
    return R
  }
  if (mode !== 'low' && upper && !p.ledge) {
    if (p.jumps && p.vy >= -1.6) return R | A
    return R
  }
  const next = ledges[l.index + 1]
  if (!next || next.deck === 'rail') return R
  const h = hooks.find((h) => !(h.lit & (1 << index)) && h.x > p.x - 5 && h.x - p.x < 154)
  if (p.ledge) {
    if ((l.deck === 'shutter' || l.deck === 'spikes') && x < 43 && x > 7 && !l.breaker) return !p.charge ? R | B : 0
    if (l.waterway && mode === 'bridge') return R
    if (mode === 'low' && d < 16) return l.waterway && p.charge ? 0 : R | A
    if (h && mode !== 'low' && d < 47) return R | U
    return d < 17 ? R | A : R
  }
  if (l.waterway && mode === 'bridge') return R
  if (h && mode !== 'low' && !p.lock && !p.dash) return R | U
  if (p.dash || p.rocket) return R
  if ((l.waterway || next.x - l.x - l.w >= 160) && p.vy >= -0.75 && p.jumps === 1 && -d < 80) return R | B
  if (p.jumps && p.vy >= 2.4 && p.x < next.x + 4 && (next.x - p.x > 18 || p.y + 39 > next.y)) return R | A | D
  return R | D
}

export { play as roofInput }

export function highlineReplay(seed = 982, modes = ['gold'], interval = 4, jitter = false, hero = 0, minTicks = 3) {
  const count = modes.length
  const effects = []
  const g = run(seed, count, effects, hero)
  const dice = rng(seed)
  const sched = modes.map(() => ({ now: 0, apply: 0, command: 0, key: 0 }))
  const plan = [],
    contacts = [],
    lines = [],
    crew = []
  let crossed = 0,
    photo = 0,
    max = 0
  const prev = modes.map(() => ({ lines: 0, records: 0, arrival: 0, catches: 0, links: 0 }))
  for (let t = 0; t < 6200 && !g.result; t++) {
    const field = g.view()
    const keys = modes.map((mode, i) => {
      const p = sched[i]
      if (t >= p.now) {
        p.now = t + (jitter ? Math.floor(dice() * interval) + minTicks : interval)
        p.apply = t + (jitter ? Math.floor(dice() * Math.min(3, p.now - t)) : 0)
        p.command = mode === 'idle' ? 0 : play(field, i, mode)
      }
      if (t >= p.apply) p.key = p.command
      return p.key
    })
    plan.push(keys)
    g.tick(keys)
    const v = g.view()
    for (const [i, p] of v.runners.entries()) {
      if (!p.rescue && !p.arrival && !v.finale) max = Math.max(max, p.x - v.scroll)
      const old = prev[i]
      if (old.links !== p.links || old.catches !== p.catches) contacts.push([t + 1, i, p.links, p.catches])
      if (old.lines !== p.lines || old.records !== p.records) lines.push([t + 1, i, p.lines, p.records])
      if (!old.arrival && p.arrival) {
        if (!crossed) crossed = t + 1
        assert.ok(!g.result && !p.rescue && p.groundedTower && p.ledge === v.ledges[25])
        assert.ok(p.x >= v.goal && p.vy === 0)
        crew.push([t + 1, i])
      }
      Object.assign(old, { links: p.links, catches: p.catches, lines: p.lines, records: p.records, arrival: p.arrival })
    }
    if (g.shutter && !photo) photo = t + 1
  }
  assert.ok(g.result)
  assert.ok(max < 612, 'runner left the shared camera at ' + max.toFixed(1) + ' on ' + seed)
  const r = g.view().runners
  assert.equal(g.result.won, crew.length > 0)
  assert.equal(g.result.returned, crew.length ? r.reduce((a, p) => a | p.records, 0) : 0)
  if (crossed) {
    assert.equal(g.photoTime, crossed)
    assert.ok(photo > crossed && photo < plan.length)
    const cut = crew.length === count ? crew.at(-1)[0] : crossed + waitForCrew
    assert.equal(plan.length, cut + closingTicks - 1)
    for (const p of r)
      if (p.arrival) assert.equal(p.arrival.beat, !g.view().train.finish || p.arrival.at < g.view().train.finish)
  } else {
    assert.equal(photo, 0)
    assert.equal(plan.length, g.view().limit + lostTicks - 1)
  }
  return { seed, count, hero, plan, effects, contacts, lines, crew, photo, result: g.result, runners: r, max }
}

function rejoin() {
  const g = run(899, 3)
  const [first, held, idle] = g.view().runners
  for (let t = 0; t < 640; t++) g.tick([play(g.view(), 0, 'gold'), R, 0])
  assert.equal(idle.rescue, 1)
  assert.ok(idle.regroup && idle.fall === 0 && idle.assisted === 0)
  assert.equal(held.rescue, 1)
  g.tick([R, R, A])
  for (let t = 0; t < 5000 && !g.result; t++) g.tick([play(g.view(), 0, 'gold'), R, play(g.view(), 2, 'low')])
  assert.ok(first.arrival && idle.arrival && idle.assisted > 0)
  assert.ok(!held.arrival && !held.records)
}

function falseArrivals() {
  const g = run(411, 2)
  const {
    runners: [a, b],
    ledges,
    goal,
  } = g.view()
  const tower = ledges[25]
  // One runner passes the mast under the floor, another is on the way
  // back from a fall. Neither of those states constitutes an arrival.
  Object.assign(a, { x: goal + 6, y: tower.y + 8, vy: 1, vx: 3, ledge: null })
  Object.assign(b, { x: goal + 3, y: tower.y, rescue: 2, ledge: tower, checkpoint: tower })
  g.tick([R, 0])
  assert.equal(g.view().arrivals, 0)
  g.tick([R, 0])
  assert.equal(b.ledge, ledges[24])
  assert.equal(g.view().arrivals, 0)
  // A fresh landing on the correct side is credited. Catch-up can
  // borrow another runner's penultimate roof but never the tower.
  Object.assign(a, { x: goal - 1, y: tower.y - 1, vy: 1, vx: 3, ledge: null, rescue: 0 })
  Object.assign(b, { x: 160, rescue: 2, ledge: null, checkpoint: ledges[0] })
  g.tick([R, 0])
  assert.ok(a.arrival && !g.result)
  for (let i = 0; i < 80; i++) g.tick([B, 0])
  assert.ok(!b.arrival && !g.result)
  assert.equal(b.ledge, ledges[24])
  // A real teammate holding B powers a rescue over the last canal.
  // The jump still has to land and reach the beacon before the deadline.
  Object.assign(b, { x: tower.x - 61, y: 271, vy: 3, vx: 3, ledge: null, jumps: 0 })
  g.tick([B, R])
  assert.ok(b.vy < 0 && b.hoist && b.jumps === 1 && !b.arrival)
  for (let i = 0; !b.ledge && i < 61; i++) g.tick([B, R])
  assert.equal(b.ledge, tower)
  assert.ok(!b.arrival)
  for (let i = 0; !b.arrival && i < 82; i++) g.tick([B, R])
  assert.ok(b.arrival && !g.result && b.arrival.at > a.arrival.at)
  assert.equal(a.saved, 2)
  for (let i = 1; i < closingTicks; i++) g.tick([0, 0])
  assert.ok(g.result?.won)
}

function replicate(record) {
  for (let seat = 0; seat < record.count; seat++) {
    const log = []
    const g = run(record.seed, record.count, log, record.hero, seat)
    let shot = 0
    for (const [tick, input] of record.plan.entries()) {
      assert.equal(g.result, undefined)
      g.tick(input)
      if (!shot && g.shutter) shot = tick + 1
    }
    assert.equal(shot, record.photo)
    assert.deepEqual(g.result, record.result)
    assert.deepEqual(log, record.effects)
    g.tick(record.plan[0])
    assert.deepEqual(g.result, record.result)
    assert.deepEqual(log, record.effects)
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  falseArrivals()
  rejoin()
  const expert = highlineReplay()
  const r = expert.runners[0]
  assert.ok(r.arrival.beat && r.links === 9 && r.lines === 7 && r.records === 7)
  assert.equal(expert.effects.filter((f) => f === 'catapult').length, 3)
  const safety = highlineReplay(899, ['bridge'], 1)
  assert.equal(safety.runners[0].catches, 3)
  assert.ok(safety.effects.filter((s) => s === 'whistle').length >= 3)
  const lower = highlineReplay(899, ['low'])
  assert.ok(lower.result.won && !lower.result.returned && lower.result.scores[0] < expert.result.scores[0])
  const absent = highlineReplay(982, ['gold', 'idle'])
  assert.ok(absent.result.won && !absent.runners[1].arrival && absent.crew.length === 1)
  assert.equal(absent.result.scores[1], 0)
  const trio = highlineReplay(1397, ['gold', 'bridge', 'low'], 14, true)
  assert.equal(trio.crew.length, 3)
  const loss = highlineReplay(74, ['idle', 'idle', 'idle'])
  assert.ok(!loss.result.won && !loss.result.returned && !loss.photo)
  for (const trial of [loss, trio, safety, expert, absent, lower]) replicate(trial)
  const data = []
  for (const modes of [['gold'], ['low'], ['gold', 'bridge', 'low']]) {
    for (const interval of [4, 7, 10, 14]) {
      const batch = Array.from({ length: 36 }, (_, i) => highlineReplay(899 + i * 83, modes, interval, true, i % 3))
      const wins = batch.filter((q) => q.result.won).length
      const complete = batch.filter((q) => q.crew.length === modes.length).length
      const express = batch.filter((q) => q.runners.some((p) => p.arrival?.beat)).length
      const clean = batch.filter((q) => q.runners.some((p) => p.links === 9 && p.lines === 7)).length
      assert.ok(wins >= 29 && complete >= 26)
      data.push({ route: modes.join('/'), interval, wins, complete, express, clean })
    }
  }
  console.table(data)
  const slow = Array.from({ length: 36 }, (_, i) =>
    highlineReplay(899 + i * 83, ['gold', 'bridge', 'low'], 7, true, i % 3, 12)
  )
  const arrived = slow.reduce((n, r) => n + r.crew.length, 0)
  assert.ok(arrived >= 100)
  console.log('Mixed crew, 12–18 ticks per decision plus up to two ticks of delay', arrived, '/ 108 arrived')
  console.log('Tower, team rescue, delayed input, track branches, independent seats, low and high route verified')
}
