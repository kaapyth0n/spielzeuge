// Feed a second copy of the course the real future controls, then the wrong
// ones. No runner, award or clock in the authoritative copy may be moved.
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { highlineReplay } from './dead-air-highline.mjs'

const server = await createServer({
  configFile: false,
  cacheDir: 'tmp/dead-air/roof-preview',
  logLevel: 'error',
  server: { middlewareMode: true, watch: null, ws: false, hmr: false },
  optimizeDeps: { noDiscovery: true },
  plugins: [
    {
      name: 'observe-course',
      enforce: 'pre',
      transform(code, id) {
        if (id.endsWith('/street-jump.ts'))
          return code.replace(
            'const game: Game = { tick, draw }',
            'const game = { tick, draw, state: () => ({ runners, ledges, hooks, lines, tapes, train, sparks, time, scroll, limit, arrivals, first, finale, hold, lastThud }) }'
          )
      },
    },
  ],
})
const { jump, roofPreview } = await server.ssrLoadModule('/src/dead-air/street-jump.ts')
const { R, A, B } = await server.ssrLoadModule('/src/dead-air/engine.ts')
await server.close()

const create = (setup, cues = []) =>
  jump({ power: 0, level: 0, hero: 0, fx: (e) => cues.push(e), speak: (id) => cues.push(id), ...setup })
const pair = { count: 2, view: 1, seed: 899 }
assert.equal(roofPreview(create({ ...pair, tide: false })), undefined)
assert.equal(roofPreview(create({ ...pair, view: undefined })), undefined)
assert.equal(roofPreview(create({ ...pair, count: 1, view: 0 })), undefined)

// Unconfirmed input may only notify the optional preview listener. The real
// feed retains all of the teammate's actions and every prerecorded cue.
for (const [bit, kind, left] of [
  [A, 'jump', 1],
  [B, 'boost', 0],
]) {
  const cues = [],
    actions = []
  const main = create(pair, cues)
  const preview = roofPreview(main, (...args) => actions.push(args))
  preview.sync()
  const keys = [R | bit, R | bit]
  preview.game.tick(keys)
  assert.deepEqual(cues, [])
  assert.deepEqual(actions, [[kind, 1, left, true]])
  main.tick(keys)
  assert.deepEqual(cues, ['roof-air', kind])
  assert.deepEqual(actions, [
    [kind, 1, left, true],
    [kind, 1, left, false],
  ])
}

const state = (g) => JSON.parse(JSON.stringify(g.state()))
// An updraft from a newly confirmed teammate can move a falling runner
// a long way. Keep a boot on its landing, ease a large airborne correction
// and ensure neither the original nor the next snapshot inherits that pose.
{
  const main = create(pair)
  const copy = roofPreview(main)
  copy.sync()
  copy.present(0, 96)
  assert.equal(copy.predicted.runners[1].y, copy.confirmed.runners[1].y)
  const resting = copy.confirmed.runners[1].y
  copy.sync()
  for (let i = 0; i < 14; i++) copy.game.tick([0, R | A])
  assert.ok(copy.predicted.runners[1].y < resting - 60)
  copy.present(0, resting)
  assert.equal(copy.predicted.runners[1].y, resting - 32)
  assert.equal(copy.confirmed.runners[1].y, resting)
  copy.sync()
  assert.deepEqual(state(copy.game), state(main))
}
const coverage = new Set()
let copies = 0,
  matches = 0,
  ticks = 0
for (const trial of [
  [982, ['gold', 'bridge', 'low'], 4, false],
  [1397, ['gold', 'bridge', 'low'], 14, true],
  [899, ['bridge', 'bridge', 'bridge'], 4],
  [899, ['low', 'low'], 4],
  [414, ['idle', 'idle', 'idle'], 4],
  [961, ['idle', 'low'], 4],
]) {
  const { seed, count, hero, plan } = highlineReplay(...trial)
  const view = seed % count
  const sounds = [],
    control = []
  const main = create({ seed, count, hero, view }, sounds)
  const truth = create({ seed, count, hero, view }, control)
  const preview = roofPreview(main)
  const twin = preview.game
  let t = 0
  while (t < plan.length && !main.state().finale) {
    preview.sync()
    const start = state(main)
    assert.deepEqual(state(twin), start)
    assert.equal(preview.confirmed.time, t)
    assert.equal(preview.predicted.time, t)
    const end = Math.min(plan.length, t + [1, 5, 16, 24][copies++ % 4])
    for (let i = t; i < end; i++) {
      twin.tick(plan[i])
      truth.tick(plan[i])
    }
    const projected = twin.state()
    if (!truth.state().arrivals && !truth.state().finale) {
      assert.deepEqual(state(twin), state(truth))
      matches++
    } else if (truth.state().arrivals && !start.arrivals) {
      assert.equal(projected.arrivals, 0)
      assert.ok(projected.runners.some((p) => p.x >= preview.confirmed.goal))
      coverage.add('mast')
    }
    assert.ok(!twin.result && !twin.shutter)
    assert.equal(twin.photoTime, undefined)
    for (const p of projected.runners) {
      if (p.zip) {
        assert.equal(p.zip.track, projected.lines[p.zip.track.id - 1])
        coverage.add('zip')
      }
      if (p.line) {
        assert.equal(p.line.hook, projected.hooks[p.line.hook.id])
        coverage.add('line')
      }
      if (p.ledge?.deck === 'return') {
        assert.ok(projected.lines.some((l) => l.bridge === p.ledge))
        coverage.add('return')
      }
    }
    // Force late corrections. A very different set of moves should still
    // leave teammates at their confirmed coordinates relative to the deck.
    for (let i = 0; i < 13; i++) twin.tick([R | A, R | B, 0])
    const pilot = state(twin).runners[view]
    preview.present(108.5)
    assert.equal(preview.predicted.scroll, 108.5)
    assert.deepEqual(state(twin).runners[view], pilot)
    for (const p of preview.predicted.runners) {
      if (p.index === view) continue
      const original = preview.confirmed.runners[p.index]
      const dx = (p.ledge?.x ?? 0) - (original.ledge?.x ?? 0)
      const dy = (p.ledge?.y ?? 0) - (original.ledge?.y ?? 0)
      assert.equal(p.x, original.x + dx)
      assert.equal(p.y, original.y + dy)
      if (dx || dy) coverage.add(p.ledge.deck)
      assert.notEqual(p.gear.trail, original.gear.trail)
      assert.notEqual(p.checkpoint, original.checkpoint)
    }
    assert.deepEqual(state(main), start)
    for (; t < end; t++) main.tick(plan[t])
    assert.deepEqual(sounds, control)
  }
  for (; t < plan.length; t++) {
    main.tick(plan[t])
    truth.tick(plan[t])
    if (main.shutter) {
      preview.sync()
      assert.ok(main.photoTime)
      assert.equal(twin.shutter, false)
      assert.equal(twin.photoTime, undefined)
      coverage.add('photo')
    }
  }
  assert.deepEqual(sounds, control)
  assert.deepEqual(main.result, truth.result)
  ticks += t
}
assert.ok(matches > 500)
assert.deepEqual([...coverage].sort(), ['lift', 'line', 'mast', 'photo', 'return', 'skiff', 'zip'])
console.log({ ticks, copies, matches, coverage: [...coverage] })
