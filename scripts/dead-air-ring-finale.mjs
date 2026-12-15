// Run with Node. The only test seam supplies starting positions and lets us
// inspect fixed-step state. All contacts and exits run through fight.tick.
import assert from 'node:assert/strict'
import { createServer } from 'vite'
const v = await createServer({
  configFile: false,
  logLevel: 'error',
  cacheDir: 'tmp/dead-air/ring-check',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
  plugins: [
    {
      name: 'ringside',
      enforce: 'pre',
      transform(code, id) {
        if (!id.endsWith('/street-fight.ts')) return
        return code.replace(
          'const game: Game = { tick, draw }',
          `const game={tick,draw,
          view:()=>({field,team,wave,timer,elapsed,round,transition,ending}),
          expire:()=>timer=roundTime*60-1,
          stage:n=>{wave=n;offset=n*640;spawn()},
          pulse:y=>{alarm=1;lane=y},
        }`
        )
      },
    },
  ],
})
const { fight } = await v.ssrLoadModule('/src/dead-air/street-fight.ts')
const { A, B, U, D, R, L } = await v.ssrLoadModule('/src/dead-air/engine.ts')
await v.close()

function fixture(duel, count, wave = 0, sound = true) {
  const events = []
  const game = fight(duel, {
    seed: 90158,
    level: 0,
    power: 0,
    hero: 0,
    count,
    speak: (id) => {
      if (sound) events.push([id, game.view().elapsed])
    },
    fx: (id) => {
      if (sound) events.push([id, game.view().elapsed])
    },
  })
  if (wave) game.stage(wave)
  const { team, field } = game.view()
  const tick = (a = 0, b = 0, c = 0) => game.tick([a, b, c])
  return { game, tick, team, field, events }
}
function end(run, kind, won) {
  const { game, tick } = run
  const frames = []
  let shutter = 0
  for (let i = 0; i < 410 && !game.result; i++) {
    const { elapsed, ending, transition, field } = game.view()
    if (ending) {
      assert.equal(ending.kind, kind)
      if (game.shutter) shutter++
      frames.push([elapsed, transition, ...field.flatMap((f) => [f.x, f.z, f.hp, f.death])])
      assert.ok(frames.at(-1).every(Number.isFinite))
    }
    tick(A | B, D, R)
  }
  if (kind === 'tape') {
    // The 156-tick offer, the spinning reels and all 2.75 seconds of Vera.
    assert.ok(frames.length >= 380 && frames.length <= 390)
    assert.equal(game.result?.lifted, 0, 'held attacks cannot offer help')
    assert.match(game.result.transmission.de, /Nika/)
  } else assert.ok(frames.length >= 60 && frames.length <= 106, 'short complete ending')
  assert.ok(shutter >= 9 && shutter <= 25, 'photo window')
  assert.equal(game.result?.won, won)
  assert.equal(game.shutter, false)
  assert.equal(game.result.scores.length, run.team.filter((f) => !f.ai).length)
  const poses = () => run.field.map((f) => [f.x, f.y, f.z, f.death, f.hp, f.rounds])
  const final = poses()
  for (let i = 0; i < 12; i++) tick(A | B)
  assert.deepEqual(poses(), final, 'result frame must hold the final poses')
  for (const f of run.field) assert.equal(f.z, 0, 'nobody left suspended in midair')
  return frames
}
function rounds(count, side, move, sound = true, wall = false) {
  const run = fixture(true, count, 0, sound)
  const {
    field: [a, b, c],
    tick,
    game,
    events,
  } = run
  const x = wall ? (side > 0 ? 510 : 130) : 320
  Object.assign(a, { rounds: 1, x, dir: side })
  Object.assign(b, { hp: 1, stun: 73, x: x + side * 72, dir: -side })
  if (c) Object.assign(c, { x: 61, hp: 0, death: 72 })
  const key = { launch: U | A, throw: (side > 0 ? R : L) | B, sweep: D | A, stagger: A, knockback: A | B }[move]
  tick(key)
  for (let i = 0; i < 24 && !game.view().ending; i++) tick()
  assert.equal(b.fall?.kind, move)
  assert.equal(b.death, 0)
  assert.equal(b.hp, 0)
  assert.ok(!game.result)
  const frames = end(run, 'round', true)
  const flight = frames.map((row) => row[7])
  assert.ok(Math.max(...flight) > 4, 'complete takeoff')
  assert.equal(flight.at(-1), 0)
  assert.ok(b.death > 60)
  assert.ok(b.x >= 49 && b.x < 591)
  if (move === 'throw' && !wall) assert.ok(side * (a.x - b.x) > 50, 'throw must cross the lead')
  assert.equal(a.rounds, 2)
  if (sound) {
    for (const id of ['knockout', 'crowd']) assert.equal(events.filter((e) => e[0] === id).length, 1, id)
    if (move === 'throw')
      assert.equal(events.find((e) => e[0] === 'knockout')[1], events.find((e) => e[0] === 'hit')[1] + b.fall.duration)
  }
  return { frames, result: game.result }
}

for (const count of [1, 2, 3]) {
  for (const move of ['throw', 'launch', 'sweep', 'knockback', 'stagger']) {
    for (const side of [-1, 1]) {
      const normal = rounds(count, side, move)
      assert.deepEqual(rounds(count, side, move, false), normal, 'mute never changes the fight')
      rounds(count, side, move, true, true)
    }
  }
  {
    const run = fixture(true, count)
    for (const f of run.team) f.hp = 111
    run.game.expire()
    run.tick()
    end(run, 'draw', false)
    assert.equal(run.team[0].rounds, 0)
  }
  {
    const run = fixture(false, count, 2)
    run.game.expire()
    run.tick()
    end(run, 'timeout', false)
  }
  for (const cleared of [true, false]) {
    const run = fixture(false, count, 2)
    const { team, field, tick, events } = run
    const boss = field[count]
    team.forEach((f) => Object.assign(f, { hp: cleared ? 39 : 1, y: cleared ? 320 : 253, stun: 30 }))
    field.slice(count).forEach((f) => Object.assign(f, { hp: cleared ? 1 : 55, y: cleared ? 253 : 320, stun: 36 }))
    run.game.pulse(253)
    tick()
    assert.equal(run.game.result, undefined)
    assert.ok((cleared ? boss : team[0]).fall)
    end(run, cleared ? 'tape' : 'down', cleared)
    if (cleared) {
      for (const id of ['rupture', 'crowd', 'taps', 'reactor', 'slag']) assert.ok(events.some((e) => e[0] === id))
    }
  }
}
{
  // CPU victory is also a complete round, not an instant game-over.
  const run = fixture(true, 1)
  Object.assign(run.team[0], { hp: 1, stun: 75, x: 280 })
  Object.assign(run.team[1], { rounds: 1, x: 340 })
  for (let i = 0; i < 80 && !run.game.view().ending; i++) run.tick()
  end(run, 'round', false)
  assert.equal(run.team[1].rounds, 2)
}
{
  // A non-final round resets only after its full curtain, with no photo.
  const run = fixture(true, 2)
  Object.assign(run.team[0], { x: 280 })
  Object.assign(run.team[1], { hp: 1, stun: 75, x: 340 })
  run.tick(U | A)
  for (let i = 0; i < 112 && run.game.view().round === 1; i++) {
    assert.ok(!run.game.shutter)
    run.tick()
  }
  assert.equal(run.game.view().round, 2)
  assert.equal(run.team[1].fall, undefined)
  assert.equal(run.team[1].death, 0)
  assert.ok(run.team[1].hp && !run.team[1].stun)
}
{
  // Break the Warden's equipment once and knock him down with guards
  // still alive. Continue the brawl with the body in its settled pose.
  const run = fixture(false, 1, 2)
  const { game, field, tick, events } = run
  const [p, boss] = field
  Object.assign(p, { x: 257, y: 269 })
  Object.assign(boss, { x: 298, y: 269, hp: 98 })
  for (const guard of field.slice(2)) Object.assign(guard, { x: 561, y: 315, stun: 171 })
  tick()
  assert.ok(boss.fury && boss.breach)
  assert.equal(events.filter((e) => e[0] === 'rupture').length, 1)
  Object.assign(boss, { hp: 1, stun: 36 })
  tick(A | U)
  for (let i = 0; i < 87; i++) tick()
  assert.ok(!boss.hp && boss.death > 48 && !boss.z)
  assert.equal(game.view().ending, undefined)
  assert.equal(game.result, undefined)
  assert.ok(!game.shutter)
  assert.equal(events.filter((e) => e[0] === 'rupture').length, 2)
  assert.equal(events.filter((e) => e[0] === 'reactor').length, 1)
  for (const g of field.slice(2)) Object.assign(g, { hp: 1, y: 315 })
  game.pulse(315)
  tick()
  const scene = game.view().ending
  assert.notEqual(scene.target, boss)
  assert.equal(scene.offer.warden, boss)
  for (let i = 0; i < 410 && !game.result; i++) tick(i >= 65 ? B : 0)
  assert.equal(game.result.lifted, 1)
  assert.ok(boss.graceBeat >= 120)
  assert.ok(Math.abs(Math.abs(boss.x - p.x) - 70) < 0.01)
  assert.equal(events.filter((e) => e[0] === 'reactor').length, 1)
}
for (const player of [0, 1, 2, -1, -2, -3, -4]) {
  const { team, game, tick, field, events } = fixture(false, 3, 2)
  const boss = field[3]
  field.slice(3).forEach((f) => Object.assign(f, { hp: 1, y: 300, stun: 77 }))
  team.forEach((f) => Object.assign(f, { y: 240 }))
  game.pulse(300)
  tick()
  const times = []
  for (let i = 0; i < 480 && !game.result; i++) {
    const { ending, transition } = game.view()
    const age = ending.length - transition
    const cmd =
      player === -1
        ? B
        : player === -2
          ? age >= 80 && age < 90
            ? B
            : 0
          : player === -3
            ? age >= 140
              ? B
              : 0
            : player === -4
              ? age >= 82
                ? A | B
                : 0
              : age >= 131
                ? B
                : 0
    tick(...team.map((_, j) => (player < 0 || j === player ? cmd : 0)))
    if (boss.graceBeat > 0) times.push(boss.graceBeat)
  }
  assert.equal(game.result.lifted, Math.max(0, player + 1))
  const lines = events.filter(([id]) => id === 'pier-hand' || id === 'window')
  assert.deepEqual(
    lines.map(([id]) => id),
    player >= 0 ? ['pier-hand', 'window'] : ['window']
  )
  if (player >= 0) assert.ok(lines[1][1] - lines[0][1] >= 120, 'Warden finishes speaking before playback')
  assert.ok(game.view().elapsed - lines.at(-1)[1] >= 165, 'Vera finishes speaking before the cut')
  assert.equal(events.filter((e) => e[0] === 'taps').length, 1)
  assert.equal(events.filter((e) => e[0] === 'reactor').length, 1)
  if (player >= 0) {
    const hero = team[player]
    assert.equal(hero.y, boss.y)
    assert.equal(hero.dir, -boss.dir)
    assert.ok(times.length >= 120 && times.every((n, i) => n === i + 1))
    assert.ok(Math.abs(Math.abs(boss.x - hero.x) - 70) < 0.01)
    assert.equal(hero.graceX, boss.x)
    assert.equal(boss.graceY, hero.y)
  } else assert.equal(times.length, 0)
}
{
  // An ordinary block transition revives the squad only after impact.
  const { game, team, field, tick } = fixture(false, 2, 1)
  Object.assign(team[1], { hp: 0, death: 32 })
  for (const f of field.slice(2)) Object.assign(f, { y: 236, hp: 1, stun: 20 })
  game.pulse(236)
  tick()
  assert.equal(game.view().ending.kind, 'advance')
  assert.equal(team[1].hp, 0)
  for (let i = 0; i < 112; i++) tick()
  assert.equal(game.view().wave, 2)
  assert.equal(team[1].hp, 59)
  assert.ok(!team[1].fall && !team[1].death && !game.result)
}
console.log(
  'Arcade exits passed: 1–3 players, launches, sweeps, throws, walls, phase change, pulse, KOs, clocks and photo timing.'
)
