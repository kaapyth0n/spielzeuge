// One-tick fixtures. Exercise the actual controller, collision, HUD and
// replay readers, including the last living opponent at the time limit.
import assert from 'node:assert/strict'
import { createServer } from 'vite'
const host = await createServer({
  configFile: false,
  logLevel: 'error',
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  plugins: [
    {
      name: 'pier-starts',
      enforce: 'pre',
      transform(code, id) {
        if (!id.endsWith('/street-fight.ts')) return
        return code.replace(
          'const game: Game = { tick, draw }',
          `const game = {tick,draw,
          wave(n){wave=n;offset=640*n;spawn()},
          pulse(i,y){alarm=1;lane=y;mark=team[i]},
          expire(){timer=roundTime*60-1},
          start(f,move,remaining){begin(f,move);f.swing.tick=f.swing.wind-remaining}
        }`
        )
      },
    },
  ],
})
const load = (path) => host.ssrLoadModule('/src/dead-air/' + path + '.ts')
const { fight } = await load('street-fight')
const { replies } = await load('street-tell')
const { Bout, watchRing } = await load('ring-log')
const { B } = await load('engine')
await host.close()

function match(count, wave = 0, view) {
  const sounds = []
  const options = { count, view, seed: 89, level: 0, hero: 0, power: 0, fx: (id) => sounds.push(id) }
  const game = fight(false, options)
  if (wave) game.wave(wave)
  const state = () => watchRing(game)
  const field = state().field
  const team = field.slice(0, count)
  const foe = field[count]
  for (const f of field.slice(count + 1)) Object.assign(f, { x: 520, y: 320, stun: 150 })
  const tape = new Bout(false, options)
  tape.begin(game)
  function tick(...inputs) {
    game.tick(inputs)
    tape.record(game, inputs)
  }
  return { game, field, team, foe, tape, tick, state, sounds }
}
// A teammate with a full gauge must not invite this seat to spend
// 24 charge on an elbow when the label promises the triple strike.
for (const view of [undefined, 0, 1, 2]) {
  const { team, state } = match(3, 0, view)
  const player = team[view ?? 0]
  for (const f of team) f.charge = f === player ? 42 : 100
  for (const [lang, hint] of [
    ['ru', 'ПОЛНЫЙ ЗАРЯД'],
    ['de', 'VOLLE ENERGIE'],
    ['en', 'FULL CHARGE'],
  ]) {
    assert.ok(!state().prompt(lang).includes(hint))
    player.charge = 100
    assert.ok(state().prompt(lang).includes(hint))
    player.charge = 42
  }
}
function swing() {
  const m = match(2)
  const {
    team: [a, b],
    field,
    team,
    foe,
    game,
  } = m
  Object.assign(a, { x: 280, y: 280 })
  Object.assign(b, { x: 214, y: 280 })
  Object.assign(foe, { x: 331, y: 280, dir: -1 })
  game.start(foe, 'jab', 15)
  const read = (slot) =>
    replies(field, team, slot)
      .get(foe)
      ?.map((f) => f.index) ?? []
  return { ...m, a, b, read }
}
{
  const { a, b, foe, read, tick, state } = swing()
  assert.deepEqual(read(), [0, 1])
  assert.deepEqual(read(0), [0])
  assert.deepEqual(read(1), [1])
  assert.match(state().prompt('en'), /ON GOLD/)
  foe.swing.tick--
  assert.deepEqual(read(), [])
  foe.swing.tick++
  a.previous = B
  assert.deepEqual(read(), [1])
  a.previous = 0
  a.dash = 2
  b.z = 3
  assert.deepEqual(read(), [])
  a.dash = 1
  assert.deepEqual(read(), [0])
  tick(B)
  assert.equal(a.counters, 1)
  assert.equal(a.swing.counterFor, foe.index)
  assert.deepEqual(read(), [])
}
{
  const { a, b, foe, read, tick } = swing()
  a.x = 350
  assert.deepEqual(read(), [])
  a.x = 269
  a.vx = -5
  assert.deepEqual(read(0), [])
  a.vx = 0
  b.x = 230
  b.hp = 0
  b.death = 75
  assert.deepEqual(read(), [])
  tick(B)
  assert.equal(a.helping, b.index)
  assert.equal(b.stand, 1)
  assert.equal(foe.hp, foe.max)
}
{
  const { a, b, foe, read, tick } = swing()
  // Crossing in front of the target: the second seat can take the hit.
  b.x = 366
  b.y = 278
  assert.deepEqual(read(1), [1])
  a.swing = { counterFor: foe.index }
  assert.deepEqual(read(), [])
  a.swing = undefined
  tick(0, B)
  assert.equal(b.assist, 1)
  assert.equal(b.swing.cover, 0)
}
for (const stepOff of [false, true]) {
  const {
    game,
    team: [a, b],
    foe,
    tick,
    tape,
    sounds,
    state,
  } = match(2, 1, 1)
  Object.assign(a, { x: 115, y: 310 })
  Object.assign(b, { x: 230, y: stepOff ? 305 : 258, charge: 62 })
  Object.assign(foe, { x: 320, y: 258, stun: 55 })
  game.pulse(1, 258)
  tick()
  const discharge = state().current
  assert.equal(discharge.grounded, stepOff)
  assert.equal(discharge.owner, stepOff ? 1 : -1)
  assert.equal(foe.max - foe.hp, 24)
  assert.equal(b.max - b.hp, stepOff ? 0 : 22)
  assert.equal(b.charge, stepOff ? 62 : 38)
  assert.equal(b.score, stepOff ? 300 : 0)
  assert.equal(a.score, 0)
  const cue = tape.notes.find((c) => c.target === foe.index)
  assert.equal(cue.kind, 'pulse')
  assert.equal(cue.owned, stepOff)
  assert.equal(cue.source, discharge.owner)
  assert.equal(tape.awards.damage, stepOff ? 24 : 0)
  assert.equal(sounds.includes('taps'), stepOff)
  game.wave(2)
  assert.equal(state().breaker, stepOff)
  const boss = state().field[2]
  const answer = () => {
    Object.assign(boss, { hp: 90, x: 367, y: 267, post: undefined, stun: 0, answer: true, swing: undefined })
    tick()
    assert.equal(state().breaker, false)
  }
  if (stepOff) {
    answer()
    assert.equal(boss.swing, undefined)
    assert.equal(boss.stun, 47)
    assert.equal(boss.call.kind, 'short')
  }
  answer()
  assert.equal(boss.swing.volley, 2)
  boss.swing.tick = boss.swing.wind - 10
  Object.assign(b, { x: 310, y: 267, stun: 0, dash: 0, previous: 0, safe: 0 })
  assert.deepEqual([...replies(state().field, [a, b])], [])
  assert.match(state().prompt('de'), /SPUR WECHSELN/)
  tick(0, B)
  assert.ok(!b.swing?.counter)
}
{
  const { game, team, field, tick, state } = match(3, 2)
  for (const f of team) f.y = 240
  for (const f of field.slice(3)) Object.assign(f, { y: 315, hp: 1, stun: 90 })
  game.expire()
  game.pulse(2, 315)
  tick()
  assert.equal(state().ending, 'tape')
  for (let i = 0; i < 62; i++) tick()
  assert.match(state().prompt('ru'), /ПРОТЯНУТЬ РУКУ/)
}
console.log(
  'Pier circuit passed. Fresh input, cover, rescue, strip ownership, replay, one grounded return and last-tick victory.'
)
