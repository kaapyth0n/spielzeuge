import assert from 'node:assert/strict'
import { createServer } from 'vite'
const v = await createServer({
  configFile: false,
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const src = (id) => v.ssrLoadModule('/src/dead-air/' + id + '.ts')
const { fight } = await src('street-fight')
const { Bout, watchRing } = await src('ring-log')
const { Rewind } = await src('ring-rewind')
const { rng } = await src('engine')
await v.close()
const state = (g) => {
  const { field, alarm, lane, round, wave, stop, ending } = watchRing(g)
  return [
    alarm,
    lane,
    round,
    wave,
    stop,
    ending,
    g.result,
    ...field.map((f) => [
      f.id,
      f.index,
      f.x,
      f.y,
      f.z,
      f.vx,
      f.vz,
      f.hp,
      f.charge,
      f.death,
      f.score,
      f.counters,
      f.guard,
      f.safe,
      f.stun,
      f.combo,
      f.rounds,
      f.swing?.move,
      f.swing?.tick,
      f.skill,
      f.grabbed?.age,
      f.graceBeat,
      f.signatures,
      f.previous,
    ]),
  ]
}
let total = 0,
  branches = 0,
  change = 0,
  countNotes = 0
for (const count of [1, 2, 3])
  for (const duel of [true, false])
    for (let hero = 0; hero < 3; hero++) {
      const seed = 52477 + count * 1202 + hero * 5 + Number(duel)
      const rand = rng(seed)
      const config = { count, hero, level: 3, power: 1, view: count - 1, seed, fx: () => {} }
      const game = fight(duel, config)
      const tape = new Bout(duel, config)
      tape.begin(game)
      const marks = new Map([[0, state(game)]])
      let input = []
      for (let i = 0; i < 18000 && !game.result; i++) {
        if (i % 8 === 0) input = Array.from({ length: count }, () => Math.floor(rand() * 64))
        game.tick(input)
        tape.record(game, input)
        if (i % 357 === 0) marks.set(i + 1, state(game))
        assert.deepEqual(tape.mask(i), input)
      }
      assert.ok(game.result)
      const locked = state(game)
      marks.set(tape.duration, locked)
      let heard = 0
      const r = new Rewind(tape, () => heard++, game.result.won)
      for (const [t, expected] of marks) {
        r.seek(t)
        assert.deepEqual(state(r.game), expected, 'seek ' + t + ' seed ' + seed)
      }
      r.seek(9)
      r.seek(tape.duration)
      assert.deepEqual(state(r.game), locked)
      assert.equal(heard, 0)
      if (count === 1) {
        for (const n of [0, Math.floor(r.changes.length / 2), r.changes.length - 1]) {
          r.jump(n)
          assert.ok(r.retry())
          for (let i = 0; i < 54; i++) r.step(0)
          assert.equal(r.branch, 'on')
          for (let i = 0; i < 405 && !r.stopped; i++) r.step(i % 30 < 12 ? 8 : 33)
          assert.equal(r.branch, 'done')
          const { then, now } = r.marks
          if (then.lost !== now.lost || then.hit !== now.hit) change++
          branches++
          r.seek(tape.duration)
          assert.deepEqual(state(r.game), locked)
          assert.deepEqual(state(game), locked)
        }
      } else assert.equal(r.retry(), false)
      r.dispose()
      game.dispose?.()
      total += tape.duration
      countNotes += tape.notes.length
    }
assert.ok(change > branches / 2)
console.log({ total, countNotes, branches, change })
