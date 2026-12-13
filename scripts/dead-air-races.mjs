// The practice rider only reacts to cues within the range of the on-screen
// approach strip. Replays are plain inputs and use the same race as the game.
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { createServer } from 'vite'

const L = 1,
  R = 2,
  U = 4,
  D = 8,
  A = 16,
  B = 32
async function practice() {
  const server = await createServer({ logLevel: 'error', server: { middlewareMode: true, hmr: false, watch: null } })
  try {
    return await server.ssrLoadModule('/src/dead-air/races.ts')
  } finally {
    await server.close()
  }
}

export function pilot({ race }, id) {
  const p = race.cars[id]
  const g = race.gates.find((g) => g.s > p.s && g.s - p.s < 118 && g.type !== 'pad')
  let input = p.heat < (p.key & A ? 81 : 30) && p.charge > 7 && !p.burst ? A : 0
  if (race.mode === 'side') {
    if (g?.type === 'drone' && g.s - p.s < 24) return input | D
    if (g?.type === 'block' && g.s - p.s < 20 && !p.jump) return input | B
    if (p.jump > 39) return input | U
    return input
  }
  const pad = g && race.gates.find((a) => a.s === g.s && a.type === 'pad')
  const dx = (pad?.x ?? 0) - p.x - 3 * p.vx
  if (Math.abs(dx) > 0.076) input |= dx > 0 ? R : L
  const bend = (race.course(p.s + 6) + race.course(p.s - 6) - 2 * race.course(p.s)) / 36
  if (race.mode === 'drive' && g && Math.abs(dx) > 0.38 && bend * dx > 0.00013 && p.drift < 11) input |= B
  if (race.mode === 'top' && g && Math.abs(dx) > 0.37 && g.s - p.s < 26) input |= B
  return input
}

function run(races, mode, setup, policy = pilot, period = 5) {
  const game = races(mode, { count: 1, hero: 0, power: 0, seed: 42, level: 0, ...setup, fx: () => {} })
  const masks = []
  const events = new Set()
  let input = 0
  for (let t = 0; t < 5600 && !game.result; t++) {
    if (t % period === 0) input = policy(game, 0, t)
    game.tick([input])
    masks.push(input)
    if (game.race.cars[0].flash) events.add(game.race.cars[0].event)
  }
  assert.ok(game.result, mode + ' failed to finish')
  return { masks, events, drivers: game.race.cars, ...game.result }
}

export async function raceReplay(mode, setup) {
  const { races } = await practice()
  const run1 = run(races, mode, setup)
  assert.ok(run1.won, 'Race pilot lost ' + mode + ' ' + JSON.stringify(setup))
  return run1.masks
}

// A local team and every network slot receive the same input bundle. A camera
// choice must never alter opponent planning, timestamps, scoring or effects.
function checkViews(races, mode, count) {
  const setups = [undefined, ...Array.from({ length: count }, (_, i) => i)]
  const logs = setups.map(() => [])
  let t = 0
  const games = setups.map((view, i) =>
    races(mode, { count, view, level: 0, power: 0, hero: 0, seed: 42, fx: (event) => logs[i].push([t, event]) })
  )
  let inputs = []
  for (; !games[0].result && t < 5500; t++) {
    if (t % 6 === 0)
      inputs = Array.from({ length: count }, (_, id) =>
        id === 0 ? pilot(games[0], id) : id === 1 ? (t % 160 < 72 ? A | R : 0) : B | L
      )
    for (const game of games) game.tick([...inputs])
  }
  assert.equal(games[0].result?.won, true)
  assert.equal(games[0].result.scores.length, count)
  for (const [index, game] of games.entries()) {
    assert.deepEqual(game.result, games[0].result)
    assert.deepEqual(game.race.cars, games[0].race.cars)
    assert.deepEqual(logs[index], logs[0])
    const final = structuredClone(game.result)
    game.tick(Array(count).fill(A | B))
    assert.deepEqual(game.result, final)
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { races } = await practice()
  for (const [mode, level, power] of [
    ['side', 1, 2],
    ['top', 3, 3],
    ['drive', 6, 3],
  ]) {
    const campaign = { level, power, hero: 2, seed: 42 }
    const old = (_game, _id, t) =>
      mode === 'side' ? A | D | (t % 51 === 0 ? B : 0) : A | (t % 51 < 10 ? L : t % 51 < 20 ? R : 0)
    for (const setup of [{ seed: 42 }, campaign]) {
      const normal = run(races, mode, setup)
      assert.ok(normal.won && normal.drivers[0].best > 3, 'Precision pilot ' + mode)
      if (mode === 'drive') assert.ok(normal.events.has('skid'))
      if (mode === 'side') assert.ok(normal.events.has('stunt'))
      const idle = run(races, mode, setup, () => 0)
      const held = run(races, mode, setup, () => A)
      assert.ok(held.events.has('burn') && !held.won)
      assert.equal(idle.won, false)
      assert.equal(run(races, mode, setup, old, 1).won, false)
    }
    const novice = Array.from({ length: 12 }, (_, i) => run(races, mode, { seed: i * 129043 }, pilot, 16))
    const passed = novice.filter((x) => x.won).length
    assert.ok(passed >= 8, 'Inaccessible at 267 ms input intervals ' + mode)
    for (const count of [2, 3]) checkViews(races, mode, count)
    console.log(mode, passed + '/12 responsive pilots, solo, campaign, local and network views passed')
  }
}
