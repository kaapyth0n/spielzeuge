// Ground dash, jump buffering and moving landing lights, exercised through
// controller masks. No runner, deck or timer is moved by this script.
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({
  configFile: false,
  cacheDir: 'tmp/dead-air/jump-aim',
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, watch: null, ws: false, hmr: false },
  plugins: [
    {
      name: 'canal-camera',
      enforce: 'pre',
      transform(code, id) {
        if (id.endsWith('/street-jump.ts'))
          return code.replace(
            'const game: Game = { tick, draw }',
            'const game = { tick, draw, view:()=>({p:runners[0],ledges,time,guide,finale, target:aim(runners[0],ledges,lines,time,goal,setup.seed,power,tide)}) }'
          )
      },
    },
  ],
})
const load = (name) => server.ssrLoadModule('/src/dead-air/' + name + '.ts')
const { jump } = await load('street-jump')
const { R, U, A, B, rng } = await load('engine')
await server.close()

function run(seed = 899, tide = true, power = 0) {
  return jump({ seed, count: 1, power, level: 0, hero: 0, tide, fx: () => {} })
}

// Check close taps in both orders. Before the fix the first four
// frames of a boost ate a jump, and A+B lifted the feet just one pixel.
for (const tide of [true, false]) {
  for (let lag = -4; lag <= 4; lag++) {
    const g = run(899, tide)
    const { p } = g.view()
    const start = p.y
    let lift = 0
    for (let t = 0; t < 30; t++) {
      g.tick([R | (t === Math.max(0, -lag) ? A : 0) | (t === Math.max(0, lag) ? B : 0)])
      lift = Math.max(lift, start - p.y)
    }
    if (tide) assert.ok(lift >= 30, 'jump lift ' + lift + ' at offset ' + lag)
    else if (!lag) assert.equal(lift, 1)
  }
  const g = run(899, tide)
  const { p } = g.view()
  for (let t = 0; t < 105 && !p.line; t++) {
    const leap = (p.x >= 231 && p.x < 260) || p.x >= 345
    g.tick([R | (leap ? A : 0) | (p.x >= 350 ? U : 0)])
  }
  assert.equal(!!p.line, tide)
  if (tide) assert.equal(p.jumps, 1)
  else assert.match(g.view().guide('en'), /LET GO OF A AND B/)
}

// A simultaneous tap one to five ticks past the lip still takes off
// from the roof, preserving the second jump.
for (let late = 1; late <= 5; late++) {
  const g = run()
  const { p } = g.view()
  for (let t = 0; p.ledge && t < 65; t++) g.tick([R])
  assert.ok(!p.ledge)
  for (let t = 1; t < late; t++) g.tick([R])
  g.tick([R | A | B])
  assert.ok(!p.dash && p.jumps === 1 && p.vy < 0)
}

// Grounded overlap must take off. Over a canal the same input dashes
// first, then fires the queued jump at the end of the thrust.
for (let wait = 0; wait <= 10; wait++) {
  const g = run()
  g.tick([R | A | B])
  const { p } = g.view()
  assert.ok(p.vy < 0 && !p.dash && p.jumps === 1)
  for (let t = 0; t < 18; t++) g.tick([R])
  for (let t = 0; t < 11; t++) g.tick([R | (t === 0 ? B : 0) | (t === wait ? A : 0)])
  assert.ok(!p.dash && p.queue && p.jumps === 1)
  g.tick([R])
  assert.ok(p.vy < 0 && !p.jumps && !p.queue)
}

// The signs are around the edge at -38, +38 and +166. The runner only
// sees those signs and nearby floors, with 3–6 ticks between decisions.
function readSigns({ p, ledges }) {
  if (p.rescue) return 0
  if (p.arrival) return B
  if (p.zip || p.rocket || p.dash) return R
  const l = p.checkpoint
  const edge = l.x + l.w - p.x
  const hazard = edge - l.w * 0.5
  if (p.ledge) {
    if ((l.deck === 'shutter' || l.deck === 'spikes') && hazard >= 11 && hazard < 48) return p.charge ? 0 : R | B
    if (l.deck === 'rail' && hazard < 0) return R | B
    return edge < (l.waterway ? 40 : 24) ? R | A : R
  }
  if (l.waterway) return edge < -166 ? R | A : edge < -38 ? R | B : R
  const to = ledges.find((q) => q.x > l.x + l.w - 8)
  if (!to) return R
  if (to.x - l.x - l.w > 145 && p.jumps && p.vy >= -1 && -edge < 118) return R | B
  return p.jumps && p.vy >= 2.5 && to.x - p.x > 11 ? R | A : R
}

const contacts = {}
const near = (a, b) => Math.abs(a - b) < 1e-6
function trial(seed, tide, power = 0) {
  const g = run(seed, tide, power)
  const dice = rng(seed)
  let now = 0,
    apply = 0,
    command = 0,
    key = 0,
    water = 0,
    last = 0,
    expected
  let beforePeak = 0
  for (let t = 0; t < 6100 && !g.result; t++) {
    const f = g.view()
    const { p, ledges } = f
    if (t >= now) {
      now = t + Math.floor(dice() * 4) + 3
      apply = t + Math.floor(dice() * 3)
      command = readSigns(f)
    }
    if (t >= apply) key = command
    if (
      tide &&
      p.checkpoint.waterway &&
      !p.rescue &&
      p.y < p.checkpoint.y &&
      !p.dash &&
      p.x < p.checkpoint.x + p.checkpoint.w + 40
    ) {
      for (const lang of ['ru', 'de', 'en']) assert.match(f.guide(lang), /A.+B.+A/)
      beforePeak++
    }
    // An input change legitimately moves the forecast. Compare every
    // completed arc from the first tick its controls remain steady.
    if (key !== last) expected = undefined
    else if (!expected && f.target) expected = { ...f.target, time: t + f.target.inTicks }
    last = key
    g.tick([key])
    if (p.rescue === 35) water++
    if (!f.finale && expected) {
      const actual = p.stun
        ? 'danger'
        : p.rescue
        ? 'water'
        : p.ledge?.deck === 'return'
        ? 'spring'
        : p.ledge
        ? 'deck'
        : null
      if (actual || t + 1 === expected.time) {
        const note = JSON.stringify({ seed, tide, power, expected, actual, tick: t + 1, x: p.x, y: p.y })
        assert.equal(expected.time, t + 1, note)
        assert.equal(actual, expected.kind, note)
        assert.ok(near(p.x, expected.x), note)
        if (p.ledge) assert.ok(near(p.y, expected.y), note)
        const kind = p.ledge?.deck || actual
        contacts[kind] = (contacts[kind] || 0) + 1
        expected = undefined
      }
    }
  }
  assert.ok(g.result)
  return { won: Number(g.result.won), water, beforePeak }
}
for (const [tide, power] of [
  [false, 0],
  [true, 0],
  [true, 3],
]) {
  const trials = Array.from({ length: 36 }, (_, i) => trial(899 + 83 * i, tide, power))
  const wins = trials.reduce((n, r) => n + r.won, 0)
  const water = trials.reduce((n, r) => n + r.water, 0)
  console.log({ tide, power, wins, water })
  if (tide) assert.ok(wins >= 32 && water < 100 && trials.every((q) => q.beforePeak))
  else assert.ok(wins < 6 && water > 900)
}
console.log('Verified held-input forecasts', contacts)
assert.ok(contacts.skiff && contacts.lift && contacts.water && contacts.danger)
let blind = 0
for (let a = 8; a <= 33; a++)
  for (let b = 8; b <= 33; b++) {
    const g = run()
    for (let t = 0; t < 6100 && !g.result; t++) g.tick([R | (t % a < 3 ? A : 0) | (t % b < 3 ? B : 0)])
    if (g.result.won) blind++
  }
console.log('Periodic A/B, seed 899', blind, 'of 676')
assert.ok(blind < 165)
