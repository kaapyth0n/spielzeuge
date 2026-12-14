// Plan a control recording from public telegraphs and on-screen positions.
// Only this isolated Vite instance gets the observer.
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { createServer } from 'vite'

const L = 1,
  R = 2,
  U = 4,
  D = 8,
  A = 16,
  B = 32
export async function practice() {
  const server = await createServer({
    logLevel: 'error',
    server: { ws: false, middlewareMode: true, hmr: false, watch: null },
    plugins: [
      {
        name: 'dead-air-shoot-practice',
        enforce: 'pre',
        transform(code, id) {
          if (!id.endsWith('shoot.ts')) return
          return code.replace(
            'return game',
            'game.view=()=>({crew,drones,relay,gates,pulses,rays,pods,phase,escort,echoes,response,cycle,aftermath}); return game'
          )
        },
      },
    ],
  })
  try {
    const { shoot } = await server.ssrLoadModule('/src/dead-air/shoot.ts')
    return shoot
  } finally {
    await server.close()
  }
}

const toward = (dx, zone = 9) => (Math.abs(dx) < zone ? 0 : dx > 0 ? R : L)
function run({ crew: [p], drones, relay, gates, pulses, rays, escort }) {
  const boss = drones.find((d) => d.type === 3)
  const move = toward((relay?.x ?? (boss ? 226 : 112)) - p.x)
  const gate = gates.find((g) => !(g.passed & 1) && g.x - p.x > -12 && g.x - p.x < 105)
  if (gate) {
    if (gate.high) return A | D
    if (p.y === 258 && gate.x - p.x < 77) return A | B
    return A
  }
  const alert = pulses.find((g) => g.delay < 26)
  if (alert) return A | move | (alert.lane === 224 ? D : p.y === 258 ? B : 0)
  const strike = escort.warning
  if (strike && !strike.cancelled && strike.delay < 28 && Math.abs(p.x - strike.x) < 45 && p.y === 258)
    return A | B | move
  if (relay && Math.abs(p.x - relay.x) < 84 && relay.y < 230 && p.y === 258) return A | move | B
  if (
    p.y === 258 &&
    p.shield <= 0 &&
    rays.some((r) => r.owner < 0 && r.dx < 0 && r.x > p.x && r.x - p.x < 63 && r.y > 215)
  )
    return A | B | move
  if (boss && !relay && boss.y < 177 && p.y === 258) return A | B | move
  return A | move
}
function fly({ crew: [p], drones, relay, gates, pulses, rays, pods, escort }) {
  const boss = drones.find((d) => d.type === 3)
  const gate = gates.find((g) => !(g.passed & 1) && p.y - g.y > -10 && p.y - g.y < 105)
  const closest = drones.filter((d) => d.y < p.y).sort((a, b) => b.y - a.y)[0]
  const pod = pods.find((q) => q.y > p.y - 95 && q.y < p.y + 30)
  const aim = gate || relay || boss || pod || closest
  let x = aim?.x ?? 320
  let y = gate ? 282 : relay?.y ?? (boss ? 291 : 270)
  const strike = escort.warning
  if (strike && !strike.cancelled && strike.delay < 35 && Math.abs(y - strike.y) < 28)
    y = strike.y < 230 ? strike.y + 50 : strike.y - 50
  const pulse = pulses.find((w) => w.delay < 34 && Math.abs(w.lane - p.x) < 60)
  if (pulse) x = pulse.lane > 320 ? pulse.lane - 90 : pulse.lane + 90
  const danger = rays.find((r) => r.owner < 0 && Math.abs(r.x - p.x) < 32 && Math.abs(r.y - p.y) < 56)
  const urgent = drones.some((d) => Math.abs(d.x - p.x) < 45 && Math.abs(d.y - p.y) < 64)
  const burst = p.charge >= 100 && p.shield <= 0 && (urgent || danger || pulse)
  if (danger && !burst && !gate && !relay && !pulse && p.shield <= 0 && p.burst <= 0)
    x = p.x + (p.x < 210 || p.x > 420 ? (p.x < 320 ? 60 : -60) : danger.x > p.x ? -50 : 50)
  return A | toward(x - p.x) | (Math.abs(y - p.y) < 10 ? 0 : y > p.y ? D : U) | (burst ? B : 0)
}

export const pilots = { run, fly }
export function record(shoot, mode, setup, pilot = pilots[mode], period = 4) {
  const game = shoot(mode, { count: 1, level: 0, hero: 0, seed: 899, power: 0, ...setup, fx: () => {} })
  const masks = []
  let input = 0
  for (let t = 0; t < 6_000 && !game.result; t++) {
    if (t % period === 0) input = pilot(game.view(), t)
    game.tick([input])
    masks.push(input)
  }
  assert.ok(game.result)
  const state = game.view()
  return { masks, hp: state.crew[0].hp, phase: state.phase, ...game.result }
}

export async function shootReplay(mode, setup) {
  const result = record(await practice(), mode, setup)
  assert.ok(result.won, 'Practice pilot lost ' + mode + ' ' + JSON.stringify(setup))
  return result.masks
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const shoot = await practice()

  const old = {
    run: (_, t) => A | ((t < 1920 ? t % 230 === 17 : (t - 1920) % 53 === 0) ? B : 0),
    fly: (_, t) => {
      const heading = t < 1920 ? ((t + 32) % 128 < 64 ? 1 : -1) : Math.cos((t - 1920 + 23) * 0.024)
      return A | B | (heading > 0.35 ? R : heading < -0.35 ? L : 0)
    },
  }
  const results = []
  for (const mode of ['run', 'fly']) {
    const seeds = Array.from({ length: 24 }, (_, i) => (i === 0 ? 899 : i === 1 ? 42 : 13523 * i))
    const wins = seeds.filter((seed) => record(shoot, mode, { seed }).won).length
    const mash = seeds.filter((seed) => record(shoot, mode, { seed }, old[mode], 1).won).length
    const campaign = record(shoot, mode, { seed: 42, hero: 2, level: mode === 'run' ? 5 : 7, power: 3 })
    assert.equal(campaign.phase, 2)
    assert.equal(campaign.won, true)
    assert.ok(wins >= 18, mode + ' tactical win rate')
    assert.equal(mash, 0, mode + ' no movement to beacons')
    results.push({ mode, adaptive: wins, previous: mash, seeds: seeds.length })
  }
  console.table(results)
}
