import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { pathToFileURL } from 'node:url'
const app = await createServer({
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null },
  plugins: [
    {
      name: 'view-cable',
      enforce: 'pre',
      transform(code, id) {
        if (id.endsWith('/street-jump.ts'))
          return code.replace(
            'const game: Game = { tick, draw }',
            'const game = { tick, draw, view:()=>({hooks,runners,ledges,scroll,time,tapes,goal,train}) }'
          )
      },
    },
  ],
})
const { jump } = await app.ssrLoadModule('/src/dead-air/street-jump.ts')
const { A, B, U, D, L, R, rng } = await app.ssrLoadModule('/src/dead-air/engine.ts')
await app.close()
const play = (seed = 899, count = 1) => jump({ count, seed, power: 0, hero: 0, level: 0, fx: () => {} })
function move({ hooks, runners: [p], ledges }, aim, route) {
  if (p.rescue) return 0
  if (p.line) {
    const { hook, span } = p.line
    const d = p.x - hook.x
    if (p.vx > 4.5 && d > span * aim && d < 0.72 * span) return R
    return (p.vx < -1 ? L : R) | U
  }
  const link = hooks.find((h) => h.x > p.x - 3 && h.x - p.x < 154 && !(h.lit & 1))
  const ledge = p.checkpoint
  const to = ledges[ledge.index + 1]
  const edge = ledge.x + ledge.w - p.x
  const hazard = ledge.x + ledge.w / 2 - p.x
  if (route && [9, 18].includes(ledge.index) && !p.ledge) {
    if (p.vy >= -1 && p.jumps) return R | A
    return R
  }
  if (ledge.deck === 'rail') {
    const next = ledges.find((l) => l.x > ledge.x + ledge.w - 7)
    if (p.ledge) return edge < 21 ? R | A : R
    return p.vy > 3 && p.jumps && next.x - p.x > 57 ? R | A : R
  }
  if (p.ledge) {
    if ((ledge.deck === 'spikes' || ledge.deck === 'shutter') && hazard < 37 && hazard > 9) return p.charge ? 0 : R | B
    if (link && edge < 47) return R | U
    return edge < 19 ? R | A : R
  }
  if (link && !p.lock && !p.dash) return R | U
  if (!to || p.rocket) return R
  if (!p.dash && p.jumps && p.vy > 2.3 && p.x < to.x + 8 && (to.x - p.x > 17 || p.y + 39 > to.y)) return R | A | D
  if (!p.jumps && !p.charge && to.x - p.x > 81 && p.vy >= 0 && p.y + 11 > to.y) return R | B
  return R | D
}
export function lineReplay(seed = 899, period = 4, aim = 0.18, debug = false, route = false) {
  const game = play(seed)
  const {
    runners: [p],
  } = game.view()
  const plan = [],
    shots = []
  let key = 0,
    fall = 0,
    links = 0
  for (let t = 0; t < 6200 && !game.result; t++) {
    if (t % period === 0) key = move(game.view(), aim, route)
    game.tick([key])
    plan.push(key)
    if (fall !== p.fall || links !== p.links) {
      if (debug)
        console.log(
          t,
          p.fall > fall ? 'slip' : '↑',
          p.x | 0,
          p.y | 0,
          p.checkpoint.index,
          p.held,
          p.vx.toFixed(2),
          p.vy.toFixed(2),
          p.links
        )
      if (links < p.links) shots.push(t)
      fall = p.fall
      links = p.links
    }
  }
  return {
    ...game.result,
    plan,
    shots,
    links,
    fall,
    express: !game.view().train.finish && game.result.won,
    bands: p.records,
  }
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const debug = process.env.DEBUG_LINES
  const a = lineReplay(899, 4, 0.18, debug)
  if (debug) console.log(a.scores, a.plan.length, a.shots)
  const dice = rng(997)
  const data = []
  for (const period of [1, 4, 7, 9, 12]) {
    let win = 0,
      perfect = 0,
      lines = 0,
      slips = 0
    for (let i = 0; i < 24; i++) {
      const r = lineReplay(Math.round(dice() * 1e6), period, 0.07 + dice() * 0.12)
      if (r.won) win++
      if (r.links === 9 && r.won) perfect++
      lines += r.links
      slips += r.fall
    }
    data.push({ period, win, perfect, lines: lines / 24, slips: slips / 24 })
  }
  console.table(data)
  assert.ok(a.won && a.links === 9)
  assert.ok(data.every((v) => v.win >= 19 && v.perfect >= 15))
  let mixed = 0,
    wires = 0
  for (let i = 0; i < 36; i++) {
    const seed = 899 + 83 * i
    if (lineReplay(seed, 4, 0.18, false, false).express) wires++
    if (lineReplay(seed, 4, 0.18, false, true).express) mixed++
  }
  console.log('Beat express on cables', wires, 'on mixed route', mixed, 'of 36')
  assert.ok(wires > 0 && mixed > wires && mixed < 36)
  const game = play(899, 3)
  const {
    runners: [lead, friend, last],
    hooks: [h],
  } = game.view()
  // Arrange two people below the lead runner. Pull them up in the same
  // simulation step. A second drop and another swing cannot farm credits.
  Object.assign(lead, {
    x: h.x + 20,
    y: h.y + 124,
    vx: 5,
    vy: -2,
    ledge: null,
    line: { hook: h, span: 97, ticks: 11 },
    held: U,
  })
  const drop = (p, x) => Object.assign(p, { ledge: null, x, y: 193, vy: 1, vx: 3, jumps: 0, charge: 30 })
  drop(friend, h.x - 30)
  drop(last, h.x + 38)
  game.tick([R, R, R])
  assert.equal(lead.links, 1)
  assert.equal(h.lit, 1)
  assert.equal(h.used, 6)
  assert.equal(lead.bonus, 570)
  for (const p of [friend, last]) {
    assert.ok(p.jumps === 1 && p.assists === 1 && p.vy < 0 && p.charge === 0)
    drop(p, h.x - 15)
  }
  game.tick([0, 0, 0])
  for (const p of [friend, last]) assert.ok(p.jumps === 0 && p.assists === 1 && p.vy > 0)
  assert.equal(lead.bonus, 570)
  console.log('Team updraft restored two partners once on the same catch')
}
