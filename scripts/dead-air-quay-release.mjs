import { createServer } from 'vite'
import { strict as assert } from 'node:assert'
import { quayPilot } from './dead-air-quay.mjs'

const server = await createServer({
  configFile: false,
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const load = (name) => server.ssrLoadModule('/src/dead-air/' + name + '.ts')
const { Tide, fresh, readPort, PORT_SAVE } = await load('tide')
const { packs, release } = await load('quay')
const { endMix } = await load('port-impact')
const { dist, open } = await load('port')
await server.close()

function replay(pack, hero, mode, fps) {
  const boss = pack === 3
  const won = mode === 'skill' || mode === 'fist'
  const expected = won ? 'win' : mode
  const pilot = quayPilot(0, mode)
  const p = Object.assign(fresh(), {
    x: packs[pack].x,
    z: packs[pack].z + (pack === 2 ? 3 : boss ? 0 : -3),
    victory: (1 << pack) - 1,
  })
  const crew = { hero, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) }
  const notices = [],
    events = [],
    fx = [],
    level = []
  const g = new Tide(p, crew, (n) => notices.push(n.message))
  const b = g.battle
  const base = p.victory
  const dt = 1 / fps
  const idle = { x: 0, z: 0, sprint: false }
  function tick(input) {
    if (input.pulse) g.pulse()
    g.tick(dt, input)
    for (const e of g.events) if (e.time === p.clock) events.push(e)
    // Called twice with the same simulation tick, as on a redraw.
    for (let i = 0; i < 2; i++)
      endMix(
        g,
        (c) => fx.push(c),
        (s) => level.push(s)
      )
  }
  function checkpoint(success) {
    const saved = JSON.stringify(g.battleCheckpoint())
    const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
    let state
    try {
      Object.defineProperty(globalThis, 'localStorage', {
        configurable: true,
        value: { getItem: (key) => (key === PORT_SAVE ? saved : null) },
      })
      state = readPort()
    } finally {
      if (original) Object.defineProperty(globalThis, 'localStorage', original)
      else Reflect.deleteProperty(globalThis, 'localStorage')
    }
    const restored = new Tide(state, structuredClone(crew), () => {})
    assert.equal(state.victory, base + Number(success) * (1 << pack))
    assert.ok(state.integrity > 0)
    if (!success) assert.equal(state.integrity, 100)
    assert.ok(!restored.battle.active && !restored.battle.outcome)
    if (boss && success) {
      assert.equal(restored.battle.boss.phase, 'rest')
      assert.ok(restored.battle.pods.every((q) => q.hp === 0))
    }
    return state
  }
  let last
  for (let i = 0; i < fps * 150; i++) {
    last = { x: p.x, z: p.z, move: b.hero.move, arm: { ...b.boss }, pods: b.pods.map((q) => q.hp) }
    tick(won ? pilot(g) : mode === 'flee' && i > 0 ? { ...idle, x: 1, sprint: true } : { ...idle, attack: i === 0 })
    if (!b.active && events.length) break
  }
  const done = (kind) => events.filter((e) => e.kind === kind)
  assert.equal(done('start').length, 1)
  assert.equal(done(expected).length, 1, JSON.stringify({ pack, hero, mode, fps, events: events.slice(-4) }))
  if (mode === 'flee') {
    assert.equal(b.outcome, undefined)
    assert.equal(p.victory, base)
    assert.deepEqual(fx, [])
    assert.equal(crew.cash, 0)
    return
  }
  const onset = p.clock
  const recover = checkpoint(won)
  const cash = won ? (boss ? 410 : 140) : 0
  assert.ok(dist(p, last) < 0.7)
  assert.equal(b.outcome.kind, expected)
  assert.equal(b.outcome.elapsed, 0)
  assert.equal(crew.cash, cash)
  assert.equal(crew.xp, won ? (boss ? 720 : 230) : 0)
  if (won && boss) {
    assert.equal(b.boss.phase, 'down')
    assert.equal(b.boss.hp, 0)
    assert.ok(dist(b.boss, last.arm) < 0.05)
    assert.equal(b.boss.side, last.arm.side)
    assert.deepEqual(
      b.pods.map((q) => q.hp),
      last.pods
    )
    assert.notEqual(b.hero.move, 'idle')
  } else if (!won) assert.equal(b.hero.move, 'down')
  const duration = won ? (boss ? release.clear : release.street) : release.wake
  for (let k = 0; k < fps * 6 && b.outcome; k++) {
    assert.ok(!b.active && !b.threats.length)
    assert.equal(b.near, -1)
    if (!won && b.outcome.elapsed < release.rescue) {
      assert.equal(p.integrity, 0)
      assert.ok(dist(p, last) < 2)
    }
    tick({ x: 1, z: 1, sprint: true, jump: true, attack: true, pulse: true, heavy: true, guard: true })
    if (won && boss) {
      assert.equal(b.boss.hp, 0)
      if (p.clock - onset > release.blast + 0.01) assert.ok(b.pods.every((q) => q.hp === 0))
    }
  }
  assert.ok(!b.outcome)
  assert.ok(Math.abs(p.clock - onset - duration) < dt + 0.0001)
  assert.equal(done('settled').length, 1)
  assert.equal(done('rescued').length, Number(!won))
  assert.equal(crew.cash, cash)
  const lastMessage = notices.at(-1)
  for (const lang of ['ru', 'de', 'en']) assert.ok(lastMessage[lang]?.trim().length > 4)
  assert.deepEqual(
    fx,
    won && boss ? ['knockout', 'rupture', 'reactor', 'splash'] : won ? ['knockout', 'slag'] : ['knockout']
  )
  assert.deepEqual(level, won ? (boss ? [release.blast] : []) : [release.rescue])
  if (won && boss) {
    assert.equal(b.boss.phase, 'rest')
    for (const [kind, at] of [
      ['rupture', release.crack],
      ['reactor', release.blast],
      ['splash', release.water],
    ]) {
      const row = done(kind)
      assert.equal(row.length, 1)
      assert.ok(Math.abs(row[0].time - onset - at) < dt + 0.0001)
    }
  } else if (!won) assert.ok(dist(p, recover) < 0.001)
  checkpoint(won)
  if (won && !boss) {
    const mark = b.street.signal(pack, p.clock)
    assert.ok(open(mark.x, mark.z, g.bridge, 0.32))
    assert.ok(b.street.leaving.size >= 2)
    if (fps === 60) {
      for (let i = 0; i < 60 * 13; i++) tick(idle)
      assert.ok([...b.street.leaving.values()].every((e) => dist(p, e) > 7))
      const q = b.street.signal(pack, p.clock)
      assert.equal(dist(mark, q), 0)
    }
  }
  const here = { x: p.x, z: p.z }
  for (let i = 0; i < fps * 0.75; i++) tick({ ...idle, x: -1 })
  assert.ok(dist(p, here) > 0.5)
  assert.equal(done(expected).length, 1)
}
for (const pack of [0, 1, 2, 3]) {
  for (const hero of [0, 1, 2]) {
    for (const fps of [20, 60, 144]) {
      for (const mode of ['skill', 'fail']) replay(pack, hero, mode, fps)
    }
    if (pack === 3) replay(pack, hero, 'fist', 60)
  }
  replay(pack, 0, 'flee', 60)
  console.log(packs[pack].name.en, '· 3 pilots · 20/60/144Hz · win, fail, exit, checkpoint and audio passed')
}
