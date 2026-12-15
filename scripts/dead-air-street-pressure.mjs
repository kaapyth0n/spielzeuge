import assert from 'node:assert/strict'
import { createServer } from 'vite'

// Record at the same seam as a replay. Only the six ordinary buttons enter
// fight.tick. Neither viewport size nor a debug stage skip affects a run.
const server = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const src = (id) => server.ssrLoadModule('/src/dead-air/' + id + '.ts')
const { fight } = await src('street-fight')
const { watchRing } = await src('ring-log')
const { crossing, signatureReady } = await src('street-skill')
const { positionGang, separateStreet, inPost } = await src('street-pressure')
const { planStreet } = await src('street-read')
const { rng, A, B, U, D, L, R } = await src('engine')
await server.close()

// Body pressure cannot undo an intentional lane change or carry someone
// back into the pulse. The outside track remains open for a cross.
{
  const a = { hp: 1, x: 316, y: 282, z: 0 }
  const b = { ...a, y: 302 }
  for (let i = 0; i < 8; i++) separateStreet([a, b])
  assert.ok(b.x - a.x >= 30)
  assert.deepEqual([a.y, b.y], [282, 302])
  Object.assign(a, { x: 316, y: 238, run: true })
  Object.assign(b, { x: 316, y: 325 })
  separateStreet([a, b])
  assert.equal(a.x, b.x)
  assert.equal(inPost(a, b), false)
  Object.assign(b, { x: 438, y: 262 })
  assert.equal(inPost(a, b), true)
}

// The runner can be intercepted before getting behind the crew. A post
// draws the Warden out once, even if the player steps away immediately.
for (const seed of [0, 32]) {
  const warden = { id: 5, ai: true, hp: 231, max: 231, x: 404 }
  const runner = { id: 3, ai: true, hp: 80, max: 80, x: 476, y: 261 }
  const player = { hp: 164, x: 145, y: 282 }
  const field = [player, warden, runner]
  positionGang(warden, 2, 0, seed)
  positionGang(runner, 2, 3, seed)
  assert.notEqual(runner.flank, warden.post)
  assert.equal(planStreet(warden, player, field), 0)
  assert.equal(planStreet(runner, player, field), L | (runner.flank < runner.y ? U : D))
  Object.assign(player, { x: runner.x - 100, y: runner.flank })
  runner.y = runner.flank
  assert.equal(planStreet(runner, player, field), B)
  assert.equal(runner.flank, undefined)
  assert.equal(planStreet(warden, player, field), 0)
  Object.assign(player, { x: warden.x - 100, y: warden.post })
  assert.equal(planStreet(warden, player, field), B)
  assert.equal(warden.post, undefined)
  player.x = 145
  assert.equal(planStreet(warden, player, field), L)
}

function control({ field, alarm, lane }, f) {
  if (!f.hp || f.stun) return 0
  const distance = (g) => Math.abs(g.x - f.x) + Math.abs(g.y - f.y) * 1.6
  const foes = field.filter((g) => g.ai && g.hp).sort((a, b) => distance(a) - distance(b) || a.x - b.x)
  const nearest = foes[0]
  if (!nearest) return 0
  if (alarm && alarm < 45 && Math.abs(f.y - lane) < 24) return lane < 282 ? D : U
  const danger = foes.find(
    (g) =>
      g.swing &&
      g.swing.wind > g.swing.tick &&
      Math.abs(f.y - g.y) <= 23 &&
      Math.abs(f.x - g.x) < (g.swing.move === 'dash' ? 142 : 74)
  )
  if (danger) {
    // Read the visible bar and estimate eight ticks of latency. The future
    // delay varies and the pilot doesn't know whether the press will land.
    const cue = danger.swing.wind - danger.swing.tick
    if (danger.swing.volley === 2 || (f.dash && cue > 18)) return danger.y < 282 ? D : U
    if (!f.dash && cue > 7) return cue <= 22 ? B : 0
  }
  if (signatureReady(f)) return B
  const row = Math.abs(nearest.y - f.y) > 12 ? (nearest.y > f.y ? D : U) : 0
  const dx = Math.abs(nearest.x - f.x)
  if (dx < 67 && !row) return f.charge >= 100 ? A | B : A
  return row | (dx > 50 ? (nearest.x > f.x ? R : L) : 0)
}

function overlap(field) {
  const bodies = field.filter((f) => f.hp && !f.grabbed && !crossing(f))
  return bodies.some((f, i) =>
    bodies.some((g, j) => i < j && Math.abs(f.x - g.x) < 14 && Math.abs(f.y - f.z - g.y + g.z) < 27)
  )
}

function run(options, adaptive, stats) {
  const sim = fight(false, { ...options, fx: () => {} })
  const crew = watchRing(sim).field.slice(0, options.count)
  const keys = crew.map(() => 0)
  const controllers = crew.map((_, i) => ({ random: rng(719 * options.seed + i), read: 0 }))
  let post
  for (let t = 0; t < 15000 && !sim.result; t++) {
    const frame = watchRing(sim)
    if (!frame.ending && !frame.stop) {
      stats.frames++
      if (overlap(frame.field)) stats.stacks++
      if (frame.wave === 2) {
        const boss = frame.field[options.count]
        if (!post) {
          post = boss.post
          assert.ok(post === 238 || post === 325)
          assert.ok(crew.every((p) => Math.abs(p.y - post) > 24), 'clear ramp')
          stats.posts.add(post)
        }
        if (!adaptive) assert.equal(boss.hp, boss.max, 'unattended post took damage')
      }
    }
    if (adaptive) {
      for (const f of crew) {
        const i = f.index
        const c = controllers[i]
        if (c.at === t) keys[i] = c.mask
        if (t < c.read) continue
        c.read = t + 12 + Math.floor(c.random() * 7)
        const at = t + 6 + Math.floor(c.random() * 5)
        const mask = control(frame, f)
        stats.reads++
        if (c.random() < 0.08) {
          stats.drops++
          continue
        }
        c.at = at
        c.mask = mask
      }
    } else keys.fill(t % 24 < 12 ? A : B)
    sim.tick(keys)
    stats.duration++
  }
  assert.ok(sim.result)
  return Number(sim.result.won)
}

const rows = []
const seeds = 24
for (const count of [1, 2, 3]) {
  for (const [power, level] of [[0, 0], [3, 4]]) {
    for (const adaptive of [false, true]) {
      const stats = { frames: 0, stacks: 0, duration: 0, reads: 0, drops: 0, posts: new Set() }
      let clears = 0
      for (let i = 0; i < seeds; i++) {
        clears += run({ count, seed: 23 * i + 39, hero: i % 3, power, level }, adaptive, stats)
      }
      const report = {
        count,
        power,
        level,
        style: adaptive ? 'delayed' : 'alternating',
        clears,
        seeds,
        seconds: +(stats.duration / (seeds * 60)).toFixed(1),
        overlapPct: +(100 * stats.stacks / stats.frames).toFixed(1),
        missedPct: stats.reads ? +(100 * stats.drops / stats.reads).toFixed(1) : 0,
      }
      rows.push(report)
      assert.equal(stats.posts.size, 2, 'both guard positions reached')
      assert.ok(report.overlapPct < 7, JSON.stringify(report))
      assert.ok(adaptive ? clears >= 18 : clears === 0, JSON.stringify(report))
    }
  }
}
console.table(rows)
