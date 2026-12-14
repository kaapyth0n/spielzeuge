// An optional return during the sweep. Compare the same seed and reaction
// schedule with or without the call. A reply is never needed for the story.
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { practice } from './dead-air-shoot.mjs'
import { crossingTrial, approachPilot } from './dead-air-shoot-waves.mjs'

const L = 1,
  R = 2,
  U = 4,
  D = 8,
  A = 16
function reflect(mode, v, t, i, name) {
  const k = approachPilot(mode, v, t, i, name)
  const p = v.crew[i],
    l = v.response.lock
  if (!l || !p.hp) return k
  if (mode === 'run') {
    if (p.focus === 32) return k | A
    if (32 - p.focus >= l.delay) return k
    return k & ~A
  }
  const x = l.lanes.reduce((best, n) => (Math.abs(n - p.x) < Math.abs(best - p.x) ? n : best))
  const dx = x - p.x,
    dy = l.y - p.y
  return (Math.abs(dx) < 15 ? 0 : dx > 0 ? R : L) | (Math.abs(dy) < 14 ? 0 : dy > 0 ? D : U) | A
}

const app = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const { ReturnSignal } = await app.ssrLoadModule('/src/dead-air/shoot-return.ts')
const { Tide, readPort } = await app.ssrLoadModule('/src/dead-air/tide.ts')
const { callBits, liveLines, stops, drops, board, dispatch } = await app.ssrLoadModule('/src/dead-air/cab-lines.ts')
const { sites, taxiKiosks, open } = await app.ssrLoadModule('/src/dead-air/port.ts')
await app.close()

function register(save) {
  globalThis.localStorage = { getItem: () => JSON.stringify(save) }
  const fresh = readPort()
  delete globalThis.localStorage
  return fresh
}
for (const [x, z] of taxiKiosks) {
  assert(!open(x, z, true), 'collision at booth')
  const p = register({ x, z, target: 7, dispatch: 511, taxi: 7 })
  assert.equal(p.target, 7)
  assert(open(p.x, p.z, true), 'relocate an old checkpoint')
}
assert.equal(register({ taxi: 7 }).taxi, 0)
assert.equal(register({ taxi: 7, dispatch: 1 << 7 }).taxi, 2)
assert.equal(register({ taxi: 1, dispatch: 1.75 }).dispatch, 0)
for (const mode of ['jump', 'run', 'fly', 'brawl'])
  for (let n = 0; n < 8; n++) {
    const bits = callBits(mode, n)
    assert.equal(liveLines(bits), mode === 'brawl' ? 0 : n)
    if (!bits) continue
    for (const [i, site] of stops.entries()) {
      const pos = sites[site]
      const p = register({ x: pos.x, z: pos.z, dispatch: bits })
      const g = new Tide(p, { hero: 0, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) }, () => {})
      assert.equal(g.nearest(), site)
      if (!(n & (1 << i))) {
        assert.equal(dispatch(g, site, drops[i]), -1)
        continue
      }
      assert.equal(board(g, site), -1)
      assert.equal(dispatch(g, site, drops[(i + 1) % 3]), 0)
      assert.equal(dispatch(g, site, drops[i]), 1)
      assert.equal(dispatch(g, site, drops[i]), -1)
      assert.equal(g.crew.xp, 45)
      assert.equal(g.crew.cash, 35)
      for (const [k, v] of [
        ['ride', true],
        ['job', 0],
        ['escort', 1],
        ['out', 0],
        ['train', 0],
        ['below', true],
      ]) {
        const old = p[k]
        p[k] = v
        assert.equal(board(g, site), -1, k)
        p[k] = old
      }
      assert.equal(board(g, site), drops[i])
      assert.equal(g.nearest(), drops[i])
      assert.equal(board(g, drops[i]), site)
      assert.equal(g.nearest(), site)
      assert.equal(register(p).taxi, 1 << i)
    }
  }

// Deliberate simultaneous replies split the same reward. An uncharged
// release, an expired lock and a dead pilot cannot intercept a sweep.
for (const vertical of [true, false])
  for (const aid of vertical ? [undefined, 'jet', 'med'] : [undefined, 'spark']) {
    const all = new ReturnSignal(3)
    const crew = Array.from({ length: 3 }, () => ({ x: 320, y: 213, hp: 3, charge: 4, shield: 0, spread: 0, score: 0 }))
    const e = { crew, vertical, aid, warning: { x: 320, y: 213, delay: 60, cancelled: aid === 'spark' } }
    const calls = []
    const step = (release, cycle = 17) => all.step(e, 1, cycle, Array(3).fill(release), (s) => calls.push(s))
    assert(!step(false))
    assert.equal(all.lock.lanes.length, aid === 'jet' ? 2 : 1)
    const active = all.lock
    for (const p of crew) p.x = active.x
    crew[0].hp = 0
    e.warning.delay = 1
    assert(step(true, 76))
    assert(e.warning.cancelled)
    assert.deepEqual(all.takes, [0, 1, 1])
    assert.equal(crew[1].score, aid ? 240 : 160)
    assert.equal(crew[1].charge, aid === 'jet' ? 100 : 4)
    assert.equal(crew[1].shield, aid === 'med' ? 74 : 39)
    assert.equal(crew[1].spread, aid === 'spark' ? 117 : 62)
    assert.equal(crew[1].score, crew[2].score)
    assert(!step(true, 77))
    assert(!step(true, 225))
    assert(all.jammed(1, 88))
    assert(!all.jammed(1, 148))
    assert(!all.jammed(2, 88))
    assert.deepEqual(calls, ['swallow'])
    const late = new ReturnSignal(3)
    e.warning.delay = 0
    assert(!late.step(e, 1, 77, [true, true, true], () => {}))
  }

const shoot = await practice()
const samples = Number(process.env.RETURN_SEEDS) || 12
const rows = []
for (const mode of ['run', 'fly'])
  for (const [name, count, period, delay, power] of [
    ['rush', 1, 12, 4, 0],
    ['split', 1, 12, 4, 0],
    ['split', 1, 18, 6, 3],
    ['split', 3, 14, 4, 0],
  ]) {
    const profile = { name, count, period, delay, power }
    let plain = 0,
      win = 0,
      offered = 0,
      received = 0,
      rescued = 0,
      delta = 0
    for (let iteration = 0; iteration < samples; iteration++) {
      const seed = iteration === 0 ? 899 : iteration === 1 ? 42 : 13523 * iteration
      const cold = crossingTrial(shoot, mode, seed, profile)
      const options = []
      let g
      const warm = crossingTrial(
        (m, o) => {
          const a = shoot(m, o)
          if (!g) {
            g = a
            const step = a.view().response.step
            a.view().response.step = function (e, phase, ...args) {
              // Count all telegraphs, even if a teammate answers between observations.
              if (e.warning?.delay === 60) options[phase] = 1
              return step.call(this, e, phase, ...args)
            }
          }
          return a
        },
        mode,
        seed,
        profile,
        reflect,
        iteration === 0
      )
      assert.equal(cold.hp, warm.hp)
      assert.equal(cold.saved, warm.saved)
      const mask = g.view().response.cleared
      const replies = mask.toString(2).split('1').length - 1
      assert(replies <= 3)
      offered += options.filter(Boolean).length
      received += replies
      plain += cold.won
      win += warm.won
      delta += warm.endHP - cold.endHP
      if (g.result.won) {
        assert.equal(g.result.returned, g.view().escort.returned)
        rescued += g.result.returned.toString(2).split('1').length - 1
      } else assert.equal(g.result.returned, 0)
    }
    assert(received > 0 && received <= offered)
    assert(plain > 0 && win > 0)
    rows.push({
      mode,
      ...profile,
      samples,
      plain,
      win,
      offered,
      received,
      rescued,
      hpDifference: (delta / samples).toFixed(2),
    })
  }
console.table(rows)
console.log('Booths, old saves, nine routes, voluntary answers, fair credit and repeat playback passed.')
