import assert from 'node:assert/strict'
import { createServer } from 'vite'
const v = await createServer({
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null },
  plugins: [
    {
      name: 'view-ringside',
      enforce: 'pre',
      transform(code, id) {
        if (id.endsWith('/street-fight.ts'))
          return code.replace(
            'const game: Game = { tick, draw }',
            'const game = { tick, draw, view:()=>({field,wave,alarm,round,transition,timer,elapsed,stop}) }'
          )
      },
    },
  ],
})
const { fight } = await v.ssrLoadModule('/src/dead-air/street-fight.ts')
const { A, B, U, D, L, R, rng } = await v.ssrLoadModule('/src/dead-air/engine.ts')
await v.close()
function pair({ duel = true, count = 2, seed = 12, view, side = 1, gap = 69, level = 0 } = {}) {
  const events = []
  const game = fight(duel, { count, level, seed, hero: 0, power: 0, view, fx: (x) => events.push(x) })
  const { field } = game.view()
  const [a, b] = field
  const x = side > 0 ? 270 : 370
  Object.assign(a, { dir: side, x, y: duel ? 319 : 244 })
  Object.assign(b, { dir: -side, x: x + side * gap, y: a.y })
  const tick = (p = 0, q = 0, t = 1) => {
    while (t-- > 0) game.tick([p, q, 0])
  }
  return { game, tick, a, b, field, events }
}
for (const side of [-1, 1]) {
  const back = side === 1 ? L : R,
    forward = side === 1 ? R : L
  for (const [lead, finish, move] of [
    [A, B, 'elbow'],
    [B, A, 'elbow'],
    [A, U, 'uppercut'],
    [U, A, 'uppercut'],
    [D, A, 'sweep'],
    [A, D, 'sweep'],
  ]) {
    const { tick, a, b } = pair({ side })
    tick(lead, 0, 3)
    tick(lead | finish)
    assert.equal(a.skill, move)
    tick(0, 0, 19)
    assert.ok(b.hp < b.max)
  }
  // A normal guard can be sustained, but a close throw switches sides.
  {
    const { tick, a, b } = pair({ side })
    tick(forward | B, D)
    assert.equal(a.skill, 'throw')
    tick(0, D, 11)
    assert.equal(b.grabbed?.by, a)
    tick(0, D, 33)
    assert.ok((b.x - a.x) * side < 0)
    assert.ok(!b.grabbed && b.hp < b.max)
    assert.ok(b.x >= 50 && b.x <= 590)
  }
  {
    const { tick, a, b } = pair({ side })
    tick(B | back, 0, 8)
    assert.ok(a.safe && a.skill === 'roll' && a.charge === 10)
    tick(0, A, 26)
    assert.equal(a.hp, a.max)
    assert.ok(Math.abs(a.x - b.x) > 135)
  }
  {
    const { tick, a, b } = pair({ side })
    tick(A | U)
    assert.equal(a.skill, 'uppercut')
    tick(0, 0, 12)
    assert.ok(b.juggle)
    tick(A, 0, 16)
    assert.ok(b.airHits && a.hits === 2, 'second airborne contact')
  }
  {
    const { tick, a, b } = pair({ side })
    tick(A | D)
    assert.equal(a.skill, 'sweep')
    tick(0, 0, 15)
    assert.ok(b.hp < b.max && b.vx)
  }
  {
    const { tick, a, b } = pair({ side })
    tick(U)
    tick(0, 0, 11)
    tick(A)
    assert.equal(a.skill, 'air')
    tick(0, 0, 18)
    assert.ok(b.hp < b.max)
  }
  {
    const { tick, a, b } = pair({ side })
    tick(A | B, D)
    assert.equal(a.skill, 'elbow')
    tick(0, D, 22)
    assert.ok(b.hp < b.max - 40 && b.broken)
  }
  {
    const { tick, a, b } = pair({ side })
    a.charge = 100
    tick(A | B)
    assert.equal(a.skill, 'super')
    assert.equal(a.charge, 0)
    tick(0, 0, 65)
    assert.equal(a.hits, 3)
    assert.equal(b.hp, b.max - 69)
  }
  {
    const { tick, a, b } = pair({ side, gap: 146 })
    tick(B | forward)
    assert.equal(a.skill, undefined)
    assert.equal(a.swing.move, 'dash')
    tick(0, 0, 40)
    assert.ok(b.hp < b.max)
  }
}
{
  const { tick, a, b, field } = pair({ duel: false, gap: 35 })
  b.hp = 0
  b.death = 23
  for (const f of field.slice(2)) {
    f.x = 520
    f.wait = 160
  }
  tick(B, 0, 24)
  assert.ok(b.stand > 0 && !b.hp)
  tick(0, 0, 15)
  assert.equal(b.stand, 0)
  tick(B, 0, 42)
  assert.ok(b.hp > 0 && b.saved && a.assist === 1)
  b.hp = 0
  b.death = 23
  tick(B, 0, 44)
  assert.equal(b.hp, 0)
}
{
  const { tick, a, b, field } = pair({ duel: false, gap: 41 })
  const target = field[2]
  Object.assign(target, { x: 320, y: 244, hp: 200, wait: 180, stun: 60 })
  Object.assign(a, { x: 280, y: 238 })
  Object.assign(b, { x: 357, y: 250 })
  tick(A, 0, 12)
  tick(0, A, 18)
  assert.ok(a.assist && b.assist, 'matched team contacts')
}
console.log('Launch links, sweeps, roll, air, guard break, throw, 3-part special, dash, rescue and relay passed')
for (const duel of [true, false]) {
  const trials = []
  for (const mode of ['held', 'tap', 'pulse', 'walk', 'guard', 'react']) {
    let won = 0,
      ended = 0,
      secs = 0,
      hits = 0
    for (let i = 0; i < 24; i++) {
      const { game, a } = pair({ duel, count: 1, seed: 42 + i * 6842, gap: 300 })
      const rand = rng(i * 49851)
      let mask = 0,
        next = 0
      for (let j = 0; j < 8000 && !game.result; j++) {
        const { field, alarm } = game.view()
        if (j >= next) {
          next = j + 8 + Math.floor(rand() * 8)
          const target = field
            .filter((f) => f.ai && f.hp)
            .sort((l, r) => Math.hypot(l.x - a.x, l.y - a.y) - Math.hypot(r.x - a.x, r.y - a.y))[0]
          const dx = target ? target.x - a.x : 310
          const x = Math.abs(dx)
          const dir = dx > 0 ? R : L
          const dy = target ? target.y - a.y : 0
          const step = !duel && Math.abs(dy) > 12 ? (dy < 0 ? U : D) : 0
          const open = target?.swing
          const close = open ? open.wind - open.tick : 99
          if (mode === 'held') mask = A | B
          if (mode === 'tap') mask = j % 26 < 12 ? A : 0
          if (mode === 'walk') mask = dir | A | step
          if (mode === 'guard') mask = D
          if (mode === 'pulse') mask = j % 66 < 24 ? dir | A | B : step
          if (mode === 'react') {
            if (!duel && alarm && alarm < 34) mask = a.y < 279 ? D : U
            else if (close >= -1 && close < 16 && x < (duel ? 222 : 148))
              mask = duel ? (open.move === 'dash' ? U : D) : B
            else if (duel && a.punish) mask = dir | A
            else if (!duel && step) mask = step | (x > 56 ? dir : 0)
            else if (x > (duel ? 106 : 53)) mask = dir
            else if (a.charge === 100) mask = A | B
            else if (target?.guard && !a.dash) mask = B
            else if (a.combo === 1 && !(a.previous & A)) mask = A | U
            else mask = A
          }
        }
        game.tick([mask])
      }
      if (game.result?.won) won++
      if (game.result) ended++
      secs += game.view().elapsed / 60
      hits += a.score
    }
    trials.push({ duel, mode, ended, won, seconds: Math.round(secs / 24), score: Math.round(hits / 24) })
  }
  console.table(trials)
  assert.ok(trials.every((t) => t.ended === 24))
  const adaptive = trials.at(-1),
    repeat = trials.slice(0, -1)
  assert.ok(adaptive.won >= 8 && adaptive.won < 24)
  assert.ok(repeat.every((t) => t.won <= 3 && t.score < adaptive.score))
}
