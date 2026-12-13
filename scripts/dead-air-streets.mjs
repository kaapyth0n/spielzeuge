// Node-only practice partners read visible positions and attack tells. Feed
// their recorded buttons to an unmodified browser client for end-to-end tests.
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
  const server = await createServer({
    logLevel: 'error',
    server: { ws: false, middlewareMode: true, hmr: false, watch: null },
    plugins: [
      {
        name: 'dead-air-practice',
        enforce: 'pre',
        transform(code, id) {
          const view = id.endsWith('street-fight.ts')
            ? '{ field, alarm, lane, repair }'
            : id.endsWith('street-jump.ts')
            ? '{ runners, ledges, goal, time, tapes }'
            : null
          if (!view) return
          return code.replace(
            'const game: Game = { tick, draw }',
            'const game = { tick, draw, view: () => (' + view + ') }'
          )
        },
      },
    ],
  })
  try {
    const { streets } = await server.ssrLoadModule('/src/dead-air/streets.ts')
    return streets
  } finally {
    await server.close()
  }
}

function brawl({ field, alarm, lane, repair }) {
  const [p, ...foes] = field
  const dx = (f) => f.x - p.x
  const dy = (f) => f.y - p.y
  const distance = (f) => Math.abs(dx(f)) + 2 * Math.abs(dy(f))
  const live = foes.filter((f) => f.ai && f.hp).sort((a, b) => distance(a) - distance(b))
  if (!live.length || p.stun) return 0
  if (alarm && alarm <= 32 && Math.abs(p.y - lane) < 23) return lane < 280 ? D : U
  const incoming = live.find(
    (f) =>
      f.swing &&
      f.swing.tick <= f.swing.wind &&
      Math.abs(dy(f)) <= 23 &&
      Math.abs(dx(f)) < (f.swing.move === 'dash' ? 138 : 70)
  )
  if (incoming && !p.dash) return incoming.swing.wind - incoming.swing.tick <= 12 ? B : 0
  const target = repair && p.max - p.hp >= 45 && distance(repair) < 225 ? repair : live[0]
  if (distance(target) < 82 && Math.abs(dy(target)) < 21 && target !== repair) return A
  return (
    (Math.abs(dx(target)) < 17 ? 0 : dx(target) > 0 ? R : L) | (Math.abs(dy(target)) < 12 ? 0 : dy(target) > 0 ? D : U)
  )
}

function duel({ field: [p, cpu] }) {
  const forward = p.x < cpu.x ? R : L
  const dist = Math.abs(p.x - cpu.x)
  if (p.stun || !cpu.hp || !p.hp) return 0
  if (p.punish) return A | forward
  const s = cpu.swing
  if (s) {
    const wait = s.wind - s.tick
    if (s.move === 'dash') {
      if (wait >= 0 && wait <= 17 && !p.z) return U
      if (wait <= -8) return A | forward
      return 0
    }
    if (wait >= -6) return wait <= 11 ? D : 0
    if (wait <= -10) return A | forward
  }
  if (cpu.guard && !p.dash && dist < 160) return B
  if (cpu.stun) return A | forward
  return dist > 96 ? forward : 0
}

function relay(view) {
  const {
    runners: [p],
    ledges,
  } = view
  const i = [2, 9, 18].indexOf(p.checkpoint.index)
  if (i >= 0 && !p.ledge && p.vy >= -1 && p.jumps) return R | A
  if (i >= 0) return jump(view) & ~D
  if (p.checkpoint.deck === 'rail') {
    const next = ledges.find((l) => l.x > p.checkpoint.x + p.checkpoint.w - 6)
    if (p.ledge) return p.x + 23 > p.ledge.x + p.ledge.w ? R | A : R
    if (p.vy > 3 && p.jumps && next.x - p.x > 57) return R | A
    return R
  }
  return jump(view)
}

function jump({ runners: [p], ledges }) {
  const edge = p.checkpoint.x + p.checkpoint.w
  const next = ledges[p.checkpoint.index + 1]
  if (!next || next.deck === 'rail') return R
  if (p.ledge) {
    const hazard = p.ledge.x + p.ledge.w / 2 - p.x
    if ((p.ledge.deck === 'shutter' || p.ledge.deck === 'spikes') && hazard >= 10 && hazard < 36)
      return p.charge ? 0 : R | B
    if (edge - p.x < 16) return p.checkpoint.waterway && p.charge ? 0 : A | R
    return R
  }
  if (p.dash) return R
  if ((p.checkpoint.waterway || next.x - edge >= 160) && p.vy >= -0.75 && p.jumps === 1 && p.x - edge < 80) return R | B
  if (p.jumps && p.vy >= 3 && p.x < next.x + 1 && (next.x - p.x > 18 || p.y + 39 > next.y)) return R | A | D
  return R | D
}
const pilots = { brawl, duel, jump }
function record(streets, mode, setup, pilot = pilots[mode], period = 4) {
  const game = streets(mode, { count: 1, level: 0, hero: 0, seed: 899, power: 0, ...setup, fx: () => {} })
  const masks = []
  let input = 0
  for (let t = 0; t < 16_000 && !game.result; t++) {
    if (t % period === 0) input = pilot(game.view(), t)
    game.tick([input])
    masks.push(input)
  }
  assert.ok(game.result, 'No result for ' + mode)
  return { masks, records: game.view().runners?.[0].records, ...game.result }
}

export async function streetReplay(mode, setup) {
  const run = record(await practice(), mode, setup)
  assert.ok(run.won, 'Practice pilot lost ' + mode + ' ' + JSON.stringify(setup))
  return run.masks
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const streets = await practice()

  const old = {
    brawl: (_, t) => A | B | (t % 498 < 249 ? D : U),
    duel: () => A | B,
    jump: (_, t) => R | (t % 41 === 0 ? A : 0),
  }
  const results = []
  for (const mode of Object.keys(pilots)) {
    const seeds = Array.from({ length: 24 }, (_, i) => (i === 0 ? 899 : i === 1 ? 42 : 13523 * i))
    const won = seeds.filter((seed) => record(streets, mode, { seed }).won).length
    const mash = seeds.filter((seed) => record(streets, mode, { seed }, old[mode], 1).won).length
    results.push({ mode, adaptive: won, previous: mash, seeds: seeds.length })
    assert.equal(won, seeds.length, mode + ' tactical route')
    assert.equal(mash, 0, mode + ' held controls')
  }
  console.table(results)
  const upper = record(streets, 'jump', {}, relay)
  const lower = record(streets, 'jump', {})
  assert.equal(upper.won, true)
  assert.equal(upper.records, 7, 'all three optional recordings')
  assert.equal(lower.records, 0, 'lower route')
  assert.ok(upper.scores[0] > lower.scores[0])
  console.log('Both routes completed. Lower score', lower.scores[0], 'with three recordings', upper.scores[0])
}
