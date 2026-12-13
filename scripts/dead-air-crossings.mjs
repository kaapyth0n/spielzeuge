import { createServer } from 'vite'
import assert from 'node:assert/strict'
const server = await createServer({ logLevel: 'error', server: { middlewareMode: true, hmr: false, watch: null } })
const { Tide, fresh, readPort } = await server.ssrLoadModule('/src/dead-air/tide.ts')
const { floatAt, gaps } = await server.ssrLoadModule('/src/dead-air/port-leap.ts')
const { open } = await server.ssrLoadModule('/src/dead-air/port.ts')
const player = () => ({ hero: 0, cash: 0, xp: 0, gear: [0, 0, 0], relations: [0, 0, 0, 0, 0, 0] })
const stand = { jump: false, sprint: false, x: 0, z: 0 }
const game = (x, z, clock) => new Tide({ ...fresh(), x, z, clock, ending: 2 }, player(), () => {})
const heights = []
function restore(g) {
  const data = JSON.stringify(g.leap.saved(g.p))
  global.localStorage = { getItem: () => data }
  const save = readPort()
  assert.equal(save.clock, g.p.clock, 'Checkpoint discarded: ' + data)
  assert.ok(open(save.x, save.z, g.bridge), 'Invalid jump checkpoint')
}
try {
  const g = game(0, 58, 8)
  for (let n = 0; n < 75; n++) {
    g.tick(1 / 60, { ...stand, jump: true })
    heights.push(g.leap.y)
  }
  assert.ok(Math.max(...heights) > 1.64 && Math.max(...heights) < 1.86)
  assert.equal(g.leap.air, false, 'Do not auto-repeat a held jump')
  for (const win of [false, true]) {
    const a = game(0, 58, 8)
    if (win) a.win(10)
    const ys = []
    let kicks = 0
    for (let n = 0; n < 128; n++) {
      const before = a.leap.kicked
      a.tick(1 / 60, { ...stand, jump: n === 0 || n === 25 || n === 39 })
      if (!before && a.leap.kicked) kicks++
      ys.push(a.leap.y)
    }
    assert.equal(kicks, win ? 1 : 0)
    assert.equal(a.leap.air, false)
    if (win) assert.ok(Math.max(...ys) > 2.7 && Math.max(...ys) < 3.05)
    else assert.ok(Math.max(...ys) < 1.86)
  }
  const fail = game(26, 8.36, 8)
  for (let n = 0; n < 104; n++) {
    fail.tick(1 / 60, { ...stand, jump: n === 0, z: -1 })
    restore(fail)
  }
  assert.equal(fail.p.reserve, 0)
  assert.ok(fail.p.z >= 7.88 && fail.leap.lane < 0)
  const ride = game(22, 8.21, 6)
  ride.ride()
  for (let n = 0; n < 66; n++) ride.tick(1 / 60, { ...stand, jump: n === 0, z: -1 })
  assert.equal(ride.leap.y, 0)
  assert.ok(ride.p.z >= 7.88)
  for (let lane = 0; lane < gaps.length; lane++) {
    const x = gaps[lane].x
    const trials = [0, 0]
    for (const dir of [-1, 1])
      for (let n = 0; n < 20; n++) {
        const runner = game(x, 8.44 * dir, n * 0.5 + 0.18)
        const p = runner.p
        let j = 0,
          stopped = 0,
          started = false
        const order = dir > 0 ? [2, 1, 0] : [0, 1, 2]
        let next = order[j]
        const path = []
        for (let i = 0; i < 388; i++) {
          const jump = !runner.leap.air && runner.leap.landing < 0.13 && stopped <= 0
          if (jump) {
            started = true
            stopped = 6
          }
          const lead = runner.leap.air ? Math.max(0.05, 0.81 - runner.leap.flight) : 0.81
          const q = j === 3 ? { x, z: -dir * 9.15 } : floatAt(lane * 3 + next, p.clock + lead)
          const dx = q.x - p.x,
            dz = q.z - p.z,
            dist = Math.hypot(dx, dz)
          const sprint = dist > lead * 4.49
          const control = Math.min(1, dist / (sprint ? 1.14 : 0.73))
          runner.tick(1 / 60, {
            x: (dx / Math.max(0.001, dist)) * control,
            z: (dz / Math.max(0.001, dist)) * control,
            sprint,
            jump,
          })
          if (i % 20 === 0) restore(runner)
          if (!runner.leap.air) {
            if (runner.leap.deck >= 0 && runner.leap.deck % 3 === next) {
              j++
              next = order[j]
              path.push([i, runner.leap.deck, runner.leap.crossed])
            }
            if (started && runner.leap.lane < 0) break
            stopped--
          }
        }
        if (p.ferries & (1 << lane)) {
          trials[dir === 1 ? 0 : 1]++
          assert.equal(p.reserve, 1)
          assert.equal(runner.crew.xp, 140)
          assert.ok(p.z * dir < -7.5)
          restore(runner)
        } else if (process.env.DEBUG_JUMP && n < 3) console.log(lane, n, dir, p.x, p.z, runner.leap.y, path)
      }
    console.log('Ferry', lane + 1, 'crossings out of 20 each way', trials)
    assert.ok(
      trials.every((n) => n > 2),
      'Unreachable ferry route'
    )
  }
} finally {
  await server.close()
}
