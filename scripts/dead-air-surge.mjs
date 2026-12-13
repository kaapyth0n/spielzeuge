import { createServer } from 'vite'
import { pilot } from './dead-air-surge-pilot.mjs'
import assert from 'node:assert/strict'
const app = await createServer({
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
try {
  const model = await app.ssrLoadModule('/src/dead-air/surge-sim.ts')
  const { makeSurge, stepSurge, opportunity, gate, canDepart } = model
  const { open, dist } = await app.ssrLoadModule('/src/dead-air/port.ts')
  const initial = () => makeSurge(3, 877)
  const qi = initial()
  assert.equal(new Set(qi.runners.map((r) => model.assignment(qi, r))).size, 3)
  const activate = (q, h, steps) => {
    for (let i = 0; i < steps; i++) stepSurge(q, h)
  }
  for (const count of [1, 2, 3]) {
    for (let i = 0; i < 64; i++) {
      const s = makeSurge(count, 173 + i * 779)
      assert.equal(
        s.groups.reduce((n, g) => n + g.size, 0),
        18
      )
      for (const q of [...s.stations, ...s.groups, ...s.runners]) assert(open(q.x, q.z, true))
    }
  }
  {
    const q = initial()
    const p = q.runners[0]
    const drone = q.drones[0]
    p.life = 15
    Object.assign(drone, { x: p.x, z: p.z - 5, warn: 0.01, hit: { x: p.x, z: p.z } })
    stepSurge(q, [0])
    assert.equal(p.down, 8)
    assert.equal(opportunity(q, q.runners[1]), 0)
    activate(q, [0, 16], 65)
    assert.equal(p.down, 0)
    assert.equal(q.runners[1].revives, 1)
    assert(p.shell > 0)
  }
  {
    const q = initial()
    activate(q, [4, 0, 0], 74)
    const p = q.runners[0],
      driver = q.drivers[0],
      group = q.groups[driver.convoy]
    assert.equal(group.leader, 0)
    group.panic = 0.88
    Object.assign(q.drones[1], { warn: 0.01, hit: { x: p.x, z: p.z } })
    stepSurge(q, [32, 64, 0])
    assert(q.runners[0].cooldown < 3 && q.drones[1].stun > 6)
    assert(group.panic < 0.55)
    assert(q.drivers[1].ping > 5)
    p.shell = 0
    group.panic = 0.97
    Object.assign(q.drones[2], { warn: 0.01, hit: { x: p.x, z: p.z } })
    activate(q, [0], 2)
    assert.equal(group.leader, -1)
    assert.equal(driver.convoy, -1)
    assert(!group.saved)
  }
  {
    const s = initial(),
      p = s.runners[0]
    s.total = s.goal
    assert(!gate(s))
    s.lit = 3
    assert(canDepart(s))
    Object.assign(p, { x: 0, z: 47 })
    activate(s, [16], 57)
    assert(p.voted && !s.extracted)
    stepSurge(s, [32])
    assert(!p.voted)
    assert(open(p.x, p.z, true) && dist(p, s.bus) < 6)
    const hard = makeSurge(1, 334, true)
    hard.total = 18
    hard.lit = 3
    assert(!gate(hard))
    hard.lit = 7
    assert(canDepart(hard))
  }
  const report = []
  for (const n of [1, 2, 3]) {
    for (const how of ['up', 'lone', 'normal', 'storm', 'wobble']) {
      if (n === 1 && how === 'lone') continue
      const rounds = ['up', 'lone'].includes(how) ? 4 : 12
      let wins = 0,
        last = 0,
        stunned = 0,
        lifted = 0
      for (let id = 0; id < rounds; id++) {
        const hard = how === 'storm' || how === 'wobble'
        const run = makeSurge(n, 8927 + 1291 * id, hard)
        const shadow = id === 0 ? structuredClone(run) : null
        const input = pilot(
          run,
          model,
          how === 'wobble' || hard ? 'normal' : how,
          false,
          how === 'wobble' ? 21 : 17,
          how === 'wobble' ? 0.37 : 0.11
        )
        let rng = 899 + id
        for (let i = 0; i < run.duration * 60 && !run.extracted; i++) {
          let v = input()
          if (how === 'wobble') {
            rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0
            if (rng >>> 28 < 2) v = v.map((k) => k & 15)
          }
          stepSurge(run, v)
          if (shadow) stepSurge(shadow, v)
          if (run.runners.some((p) => p.down === 8)) stunned++
        }
        if (shadow) assert.deepEqual(run, shadow)
        for (const p of run.runners) {
          assert(open(p.x, p.z, true))
          lifted += p.revives
        }
        assert.equal(
          run.total,
          run.groups.filter((g) => g.saved).reduce((a, b) => a + b.size, 0)
        )
        if (run.extracted) {
          assert(canDepart(run) && run.drivers.every((d) => d.voted))
          wins++
          last += run.clock
        }
      }
      if (how === 'lone' || how === 'up') assert.equal(wins, 0)
      else if (how === 'normal') assert(wins >= rounds * 0.75)
      else if (how === 'storm') assert(wins >= rounds * 0.4)
      report.push({ n, how, wins, rounds, seconds: wins ? Math.round(last / wins) : 0, stunned, lifted })
    }
  }
  console.table(report)
  console.log(
    'Surge: route allocation, revives, station power, boarding, panic, shield timing, ping, clock and 14 deterministic pairs OK'
  )
} finally {
  await app.close()
}
