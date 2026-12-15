// One fixed step per 60 Hz display sample. The controllers only react to
// their own presented scene. The real course receives the common input
// stream two steps at a time, just as it does in an online room.
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { roofInput } from './dead-air-highline.mjs'
const app = await createServer({
  configFile: false,
  logLevel: 'error',
  cacheDir: 'tmp/dead-air/echo-regression',
  server: { middlewareMode: true, watch: null, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
  plugins: [
    {
      name: 'observe-pilot',
      enforce: 'pre',
      transform(src, id) {
        if (id.endsWith('/street-jump.ts'))
          return src.replace('const game: Game = { tick, draw }', 'const game = { tick, draw, state: () => read() }')
      },
    },
  ],
})
const { jump } = await app.ssrLoadModule('/src/dead-air/street-jump.ts')
const { roofView } = await app.ssrLoadModule('/src/dead-air/roof-view.ts')
const { R, A, B } = await app.ssrLoadModule('/src/dead-air/engine.ts')
await app.close()
function pair(seed, count, seat) {
  const cues = [],
    effects = [],
    moves = []
  const real = jump({
    seed,
    count,
    view: seat,
    hero: 0,
    power: 0,
    level: 0,
    tide: true,
    fx: (s) => effects.push(s),
    speak: (id) => cues.push(id),
  })
  const view = roofView(real, seat, (s) => moves.push(s))
  assert.ok(view)
  return { real, view, cues, effects, moves }
}

// Latched tap just after the countdown. Resampling the same packet and
// then playing back the confirmed move must not cause a second sound.
for (const [bit, sound] of [
  [A, 'jump'],
  [B, 'boost'],
]) {
  const p = pair(899, 2, 1)
  const packet = [R, R | bit]
  const heard = ['select', 'select', 'select', 'boost']
  if (sound !== 'boost') heard.push(sound)
  for (const [left, lead, number] of [
    [120, 1, 3],
    [96, 17, 2],
    [94, 13, 2],
    [56, 17, 1],
  ]) {
    assert.equal(p.view.show({ ticks: lead }, left), p.real)
    assert.equal(p.view.countIn, number)
  }
  for (let i = 0; i < 9; i++) {
    const f = {
      frame: 52 + i,
      packets: Array.from({ length: 9 }, (_, n) => (i + n === 8 ? packet : [0, 0])),
      ticks: 17,
      leadPackets: 9,
    }
    const remaining = 16 - i * 2
    if (i === 0) assert.equal(p.view.show(f, remaining + 2), p.real)
    for (let draw = 0; draw < 4; draw++) {
      const shown = p.view.show(f, remaining)
      assert.notEqual(shown, p.real)
      assert.equal(shown.state().time, 1 + i * 2)
      assert.equal(p.real.state().time, 0)
      assert.deepEqual(p.cues, [])
      assert.equal(p.view.countIn, 0)
      assert.deepEqual(p.moves, heard)
    }
  }
  p.real.tick(packet)
  p.real.tick(packet)
  assert.deepEqual(p.moves, heard)
  assert.deepEqual(p.effects, [])
  assert.deepEqual(p.cues, ['roof-air'])
  assert.equal(p.view.show(undefined, 0), p.real)
}

const routes = ['gold', 'bridge', 'low']
const errors = []
function run(seed, count, lead, predict) {
  const screens = Array.from({ length: count }, (_, i) => pair(seed, count, i))
  const stream = Array.from({ length: lead }, () => Array(count).fill(0))
  const pending = screens.map(() => new Map())
  const buttons = Array(count).fill(0)
  for (let frame = 0; frame < 3000; frame++) {
    const packet = stream[frame]
    for (const p of screens) {
      p.real.tick(packet)
      p.real.tick(packet)
    }
    if (screens[0].real.result) break
    for (const [i, p] of screens.entries()) {
      const base = p.real.state()
      const local = base.runners[i]
      const previous = pending[i].get(base.time)
      if (previous && !local.rescue && !local.arrival && !previous.hidden)
        errors.push(Math.hypot(local.x - previous.x, local.y - previous.y))
      pending[i].delete(base.time)
      const packets = Array.from({ length: lead }, (_, k) => {
        const guess = packet.slice()
        guess[i] = stream[frame + 1 + k]?.[i] ?? buttons[i]
        return guess
      })
      function paint(ticks) {
        const forecast = predict ? { frame: frame + 61, ticks, packets, leadPackets: lead } : undefined
        const shown = p.view.show(forecast, 0)
        if (base.finale || p.real.shutter) assert.equal(shown, p.real)
        return shown.state()
      }
      const initial = paint(lead * 2 - 1)
      if (!base.finale && frame % 2 === 0) {
        buttons[i] = roofInput(initial, i, routes[i])
        packets.at(-1)[i] = buttons[i]
      }
      const now = paint(lead * 2)
      if (predict && !base.finale) {
        const pilot = now.runners[i]
        if (local.rescue) assert.ok(pilot.rescue, 'A teammate has not confirmed the respawn ledge yet')
        pending[i].set(now.time, { x: pilot.x, y: pilot.y, hidden: !!(pilot.rescue || pilot.arrival) })
        for (const peer of now.runners)
          if (peer.index !== i) {
            const owner = base.runners[peer.index]
            assert.equal(peer.fall, owner.fall)
            assert.equal(peer.records, owner.records)
            assert.equal(peer.arrival?.at, owner.arrival?.at)
            assert.equal(peer.rescue, owner.rescue)
          }
      }
    }
    stream.push([...buttons])
  }
  const first = screens[0]
  assert.ok(first.real.result)
  for (const p of screens) {
    assert.deepEqual(p.cues, first.cues)
    assert.deepEqual(p.real.result, first.real.result)
    assert.equal(p.cues.filter((id) => id === 'roof-check' || id === 'roof-lost').length, 1)
  }
  const runners = first.real.state().runners
  return { arrived: runners.filter((r) => r.arrival).length, falls: runners.reduce((n, p) => n + p.fall, 0) }
}
const trials = Number(process.env.ECHO_SEEDS) || 5
for (const predict of [false, true]) {
  let arrived = 0,
    falls = 0,
    total = 0
  for (let i = 0; i < trials; i++) {
    const count = i % 3 === 1 ? 2 : 3
    const r = run(7243662 + 83 * i, count, 9, predict)
    arrived += r.arrived
    falls += r.falls
    total += count
  }
  console.log({ predict, arrived, falls, total })
  if (predict) assert.ok(arrived / total >= 0.8)
}
errors.sort((a, b) => a - b)
const p95 = errors[Math.floor(0.95 * errors.length)]
console.log('Local position corrections', { p95, over4: errors.filter((e) => e > 4).length, samples: errors.length })
assert.ok(errors.length > 1000 && p95 <= 20)
