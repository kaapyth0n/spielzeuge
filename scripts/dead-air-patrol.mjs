// Exercise the same city and controller path that run in the browser. Saves
// set up each outing. No drone position, alert or pursuit is injected.
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const v = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const load = (id) => v.ssrLoadModule('/src/dead-air/' + id + '.ts')
const { Tide, fresh, readPort, PORT_SAVE } = await load('tide')
const { restore, SAVE } = await load('profile')
const { open, sites, pt, route, dist, blocks } = await load('port')
const { armed, patrolSight, sanctuary } = await load('port-patrol')
const { patrolTip } = await load('port-patrol-hud')
const { tune, listen } = await load('port-probe')
const { packs } = await load('quay')
const { pack } = await load('kit')
await v.close()

const idle = { x: 0, z: 0, sprint: false }
const off = (i) => Math.floor((460 * i) / 24)
function outing(start = {}, profile = {}, fps = 60) {
  const events = [],
    dt = 1 / fps
  const data = { ...fresh(), ...start }
  const defaults = restore()
  const crew = { ...defaults, ...profile }
  globalThis.localStorage = {
    getItem: (k) => (k === PORT_SAVE ? JSON.stringify(data) : k === SAVE ? JSON.stringify(crew) : null),
  }
  const p = readPort(),
    live = restore()
  delete globalThis.localStorage
  assert.equal(p.x, data.x)
  assert.equal(p.z, data.z)
  assert.equal(live.chapter, crew.chapter)
  const game = new Tide(p, live, (n) => events.push({ t: p.clock, ...n }))
  let warning = 0,
    min = p.integrity
  const ticks = (n, input = idle) => {
    for (let i = 0; i < Math.round(fps * n); i++) {
      game.tick(dt, input)
      min = Math.min(min, p.integrity)
      if (game.patrol.threat) warning++
    }
  }
  function go(site, support = false, fast = false, regroup = support) {
    const path = route(p, site, game.bridge)
    let i = 0
    const until = p.clock + 85
    while (dist(site, p) > 1.24) {
      assert(p.clock < until, JSON.stringify({ site, where: pt(p.x, p.z) }))
      while (i + 1 < path.length && dist(p, path[i]) < 0.81) i++
      const q = path[i],
        gap = dist(q, p)
      const guard = game.patrol.threat
      if (
        support &&
        guard &&
        !game.cooldown &&
        guard.alert > 0.62 &&
        dist(guard, p) < game.radius - 0.7 &&
        patrolSight(p, guard)
      )
        game.pulse()
      if (regroup && game.range > 7) ticks(dt)
      else {
        const dx = (q.x - p.x) / gap,
          dz = (q.z - p.z) / gap,
          s = Math.sin(p.bearing),
          c = Math.cos(p.bearing)
        ticks(dt, { x: dx * c + dz * s, z: dz * c - dx * s, sprint: fast })
      }
      if (events.at(-1)?.fx === 'boom') return false
    }
    return true
  }
  return {
    game,
    p,
    events,
    ticks,
    go,
    get min() {
      return min
    },
    get warning() {
      return warning / fps
    },
  }
}

const clocks = Array.from({ length: 24 }, (_, i) => off(i))
let quiet = 0
for (const clock of clocks) {
  for (const save of [{}, { saved: 1 }, { saved: 3 }, { saved: 1, x: -31, z: -39, power: 16 }]) {
    const s = outing({ clock, ...save }, {}, 30)
    s.ticks(60)
    assert.equal(s.min, 100)
    assert.equal(s.warning, 0)
    assert(!s.events.length)
    quiet++
  }
}
console.log('Minutes at fresh, progressed and clinic recovery points, no warnings or hits', quiet)
for (const [id, q] of sites.slice(0, 23).entries()) {
  assert(sanctuary(q))
  const s = outing({ ...pt(q.x, q.z), clock: off(id), escort: 2, saved: 3 }, {}, 30)
  s.ticks(19)
  assert.equal(s.warning, 0)
  assert.equal(s.min, 100)
  assert.equal(s.p.escort, 2)
}

// Continuous walk across all four districts, with backtracking and stops at
// intersections. Chapter 8 + open frequency + three rescues puts every
// still-operational unit on the street. Sprinting is fine off duty too.
for (const [chapter, saved, ending, hero, kit, clock] of [
  [0, 0, -1, 0, 0, 0],
  [8, 3, 0, 2, 7, 38],
  [8, 7, 0, 1, 25, 121],
]) {
  const s = outing({ clock, saved, ending }, { chapter, ending, hero, kit }, 30)
  const order = [7, 0, 19, 9, 13, 14, 11, 1, 16, 10, 4, 20, 8, 2, 15, 6, 9, 7, 3]
  for (const id of order) {
    assert(s.go(sites[id], false, id % 4 === 0))
    s.ticks(2.4 + (id % 5))
  }
  assert.equal(s.min, 100)
  assert.equal(s.warning, 0)
  assert.equal(s.p.saved, saved)
  assert(s.game.walk > 1100)
  console.log('Free exploration', {
    chapter,
    saved,
    metres: Math.round(s.game.walk),
    seconds: Math.round(s.p.clock - clock),
    threat: s.warning,
  })
}

const delivery = { x: -16, z: 44, job: 0, seconds: 50 }
for (const fps of [30, 60, 120]) {
  const s = outing(delivery, {}, fps)
  const { game: g, p } = s
  s.ticks(0.25)
  assert.equal(g.patrol.threat.phase, 'mark')
  for (const code of ['ru', 'de', 'en']) assert(patrolTip(g)[code])
  s.ticks(0.66)
  assert.equal(g.patrol.threat.phase, 'track')
  s.ticks(0.35)
  assert.equal(g.patrol.threat.phase, 'charge')
  assert.equal(p.integrity, 100)
  g.patrol.resume()
  s.ticks(1.5)
  assert.equal(p.integrity, 100, 'time to reorient after map')
  g.patrol.resume()
  s.ticks(0.95)
  assert.equal(p.integrity, 65, 'second map toggle does not restart this warning')
  assert(!g.patrol.lead)
  s.ticks(6)
  assert.equal(p.integrity, 65)
  assert.equal(s.events.filter((e) => e.fx === 'hit').length, 1)

  const dodger = outing(delivery, {}, fps)
  dodger.ticks(1.1)
  assert.equal(dodger.game.patrol.threat.phase, 'charge')
  const aim = { ...dodger.game.patrol.threat.point }
  dodger.ticks(0.29)
  dodger.ticks(0.43, { x: 1, z: 0, sprint: true })
  assert.deepEqual(dodger.game.patrol.threat.point, aim, 'ring must stay where it was aimed')
  dodger.ticks(0.8, { x: 1, z: 0, sprint: true })
  assert.equal(dodger.min, 100)
  assert(!dodger.game.patrol.lead)

  const corner = outing({ x: -24, z: 37.5, job: 0, seconds: 50, clock: 30.5 }, {}, fps)
  corner.ticks(0.2)
  corner.ticks(0.5, { ...idle, x: 1 })
  corner.ticks(1.12, { ...idle, z: -1 })
  const d = corner.game.patrol.lead
  assert.equal(d.phase, 'search')
  assert.equal(patrolSight(d, corner.p), false)
  const origin = { ...d.point }
  corner.ticks(1, { ...idle, z: -1 })
  assert.deepEqual(d.point, origin, 'no tracking round corners')
  assert(dist(origin, corner.p) > 4)
  assert(!armed(d))
  for (let i = 0; i < fps * 6; i++) {
    corner.ticks(1 / fps)
    for (const b of blocks)
      assert(Math.abs(d.x - b.x) > b.w / 2 || Math.abs(d.z - b.z) > b.d / 2, 'drone may not cut through a building')
  }
  assert.equal(corner.min, 100)
  assert.equal(d.phase, 'route')
  assert.equal(corner.warning > 0, true)
  console.log(fps + ' Hz, early warning, drop behind cover, single pass, fixed aim, sprint dodge and map grace passed')
}

// One of the busiest crossings in the port. Multiple units may be in sight
// at once. They may not pile on, alert endlessly or hand off a target.
{
  const s = outing({ x: -44, z: 13, escort: 2, saved: 3, clock: 38 }, { gear: [0, 0, 3], hero: 1 })
  const g = s.game,
    times = []
  let last = g.patrol.serial
  for (let i = 0; i < 60 * 48 && s.p.escort >= 0; i++) {
    s.ticks(1 / 60)
    assert(g.guards.filter(armed).length <= 1)
    if (last !== g.patrol.serial) {
      last = g.patrol.serial
      times.push(s.p.clock)
    }
  }
  assert(times.length >= 2)
  for (let i = 3; i < times.length; i++) assert(times[i] - times[i - 3] >= 20)
  const hits = s.events.filter((e) => e.fx === 'hit' || e.fx === 'boom')
  for (let i = 1; i < hits.length; i++) assert(hits[i].t - hits[i - 1].t >= 4.75)
  console.log(
    'Multiple units, warning starts',
    times.map((n) => n.toFixed(2))
  )
}

// A failed high-alert save returns once. The operation ends, the campaign
// and earlier rescues survive. Waiting at the respawn never restarts it.
{
  const s = outing({ ...delivery, saved: 3, clock: 34, integrity: 11, known: 1 << 14 }, { chapter: 8 })
  s.ticks(67)
  assert.equal(s.events.filter((e) => e.fx === 'boom').length, 1)
  assert.equal(s.p.saved, 3)
  assert.equal(s.p.job, -1)
  assert(s.p.known & (1 << 14))
  assert.equal(s.p.integrity, 100)
  assert.equal(s.game.crew.chapter, 8)
  assert.equal(s.p.z, 58)
}

// Waiting by a protected door must not consume allied support or play
// repeating calls. A range ping may be investigated but never hit us here.
{
  const s = outing({ x: 10, z: 50, escort: 1, saved: 1 })
  Object.assign(s.p.radio, { bus: 1, relay: 1, vera: 1 })
  s.game.patrol.broadcast(s.game, 31, 4.5)
  s.ticks(30)
  assert.equal(s.min, 100)
  assert.equal(s.warning, 0)
  assert.equal(s.p.radio.nextCover, 0)
  assert.equal(s.events.length, 0)
}
for (const variant of [{ ending: 2 }, { ending: 1, clock: 115 }, { cleared: 1 }, { victory: 1 }]) {
  const s = outing({ ...delivery, ...variant })
  s.ticks(6)
  assert(s.game.guards[0].offline)
  assert.equal(s.warning, 0)
}
{
  const s = outing({ x: -19, z: 44 }, { kit: pack([0, 2, 1]) })
  assert.equal(s.game.kit.pulse, 2)
  s.game.pulse()
  s.ticks(0.9, { ...idle, z: 1 })
  s.ticks(2.2)
  assert.equal(s.game.kit.charge, 1, 'off-duty lure still pays for a first visitor')
  assert.equal(s.warning, 0)
  assert.equal(s.min, 100)
  const stock = outing({ x: -19, z: 44 })
  stock.game.pulse()
  assert(stock.p.jams > 0, 'unmodified pulse can still stun a passing drone')
}

for (const active of [false, true]) {
  for (const power of [0, 64]) {
    const s = outing({ x: -44, z: 13, clock: 153, power })
    const { p, game: g } = s
    Object.assign(p.radio, { on: true, clues: 127, bus: 1, muted: true })
    tune(g, 913 - p.radio.freq)
    if (active) assert(listen(g, true))
    s.ticks(13)
    assert.equal(s.min < 100, active && !power)
    assert.equal(s.warning > 0, active && !power)
  }
}

for (const id of [0, 1, 2, 3]) {
  const pack = packs[id]
  const s = outing({ x: pack.x, z: pack.z + (id === 2 ? 3 : id === 3 ? 0 : -3), victory: (1 << id) - 1 })
  s.game.patrol.broadcast(s.game, 31, 4.5)
  s.ticks(0.1, { ...idle, attack: true })
  assert(s.game.battle.active)
  assert(!s.game.patrol.lead)
  s.game.patrol.broadcast(s.game, 31, 4.5)
  assert(!s.game.patrol.lead)
  s.ticks(3)
  assert.equal(s.warning, 0)
}

// Compare against a walker who ALSO keeps the group together, so no
// tactical advantage comes just from avoiding a straggler at the finish.
const scores = []
for (const id of [0, 1, 2]) {
  for (const [name, react, power] of [
    ['plain', false, 0],
    ['pulse', true, 0],
    ['jammer', true, 64],
    ['allies', true, 0],
  ]) {
    let saved = 0,
      hits = 0,
      clean = 0
    for (const clock of clocks) {
      const q = sites[id]
      assert(open(q.x, q.z, false))
      const s = outing({ ...pt(q.x, q.z), clock, power }, {}, 30)
      if (name === 'allies') Object.assign(s.p.radio, { bus: 1, relay: 1, vera: 1 })
      s.game.escort(id)
      s.go(sites[3], react, false, true)
      s.ticks(5)
      s.game.deposit(3)
      if (s.p.saved & (1 << id)) saved++
      if (s.min === 100) clean++
      hits += s.events.filter((e) => ['hit', 'boom'].includes(e.fx)).length
    }
    scores.push({ id: id + 1, name, saved, clean, hits })
  }
}
console.table(scores)
for (let i = 0; i < 12; i += 4) {
  const [plain, pulse, jammer, allies] = scores.slice(i, i + 4)
  assert(pulse.saved >= (i ? 18 : 24))
  assert(jammer.saved >= 21)
  assert(allies.saved >= 21 && allies.hits <= pulse.hits, 'a false call may not make escorts less safe')
  assert(plain.clean < pulse.clean && plain.hits > pulse.hits)
  if (i) assert(jammer.hits < pulse.hits)
  else assert(plain.saved >= 15)
}
