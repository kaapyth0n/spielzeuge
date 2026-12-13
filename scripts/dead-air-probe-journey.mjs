// Walk each room and the full radio route with regular controls, no teleports.
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const v = await createServer({
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const load = (name) => v.ssrLoadModule('/src/dead-air/' + name + '.ts')
const { Tide, fresh } = await load('tide')
const { sites, pt, route, dist, lineOfSight } = await load('port')
const { probe, radioNear, radioTalk, radioChoose, tune, listen, fieldObjects } = await load('port-probe')
const { roomSpots, roomOpen } = await load('room-plan')
const { furniture, changeRoom } = await load('port-indoors')
const { traced } = await load('port-probe-scan')
await v.close()
function test(offset = 0, hero = 0, sprint = false) {
  const p = fresh(),
    ev = []
  p.clock = offset
  const g = new Tide(p, { hero, cash: 0, xp: 0, gear: [0, 0, 0], relations: [0, 0, 0, 0, 0, 0] }, (n) =>
    ev.push(n.message.en)
  )
  let health = 100,
    alarm = 0
  function tick(x = 0, z = 0) {
    if (!p.room && g.guards.some((a) => a.stun <= 0 && dist(a, p) < g.radius - 0.7 && lineOfSight(a, p))) g.pulse()
    g.tick(1 / 45, { x, z, sprint: sprint && g.guards.some((a) => a.pursuit > 0) })
    health = Math.min(health, p.integrity)
    if (g.guards.some((a) => a.pursuit > 0)) alarm++
    if (ev.at(-1)?.startsWith('Signal lost')) {
      assert.equal(p.integrity, 100)
      assert.equal(p.escort, -1)
      assert(p.radio.on)
      throw Error('lost ' + p.x + ' ' + p.z)
    }
  }
  function idle(ticks = 60) {
    for (let i = 0; i < ticks; i++) tick()
  }
  function go(q, stop = 1.05) {
    let path = route(p, q, g.bridge),
      i = 0
    for (let k = 0; k < 3600 && dist(p, q) > stop; k++) {
      while (i < path.length - 1 && dist(p, path[i]) < 0.63) i++
      const aim = path[i],
        d = dist(aim, p),
        dx = (aim.x - p.x) / d,
        dz = (aim.z - p.z) / d
      tick(dx * Math.cos(p.bearing) + dz * Math.sin(p.bearing), dz * Math.cos(p.bearing) - dx * Math.sin(p.bearing))
    }
    idle(12)
    assert(dist(p, q) < stop + 0.6, JSON.stringify({ p: [p.x, p.z], q, path: path.slice(i, i + 3) }))
  }
  function visit(id, items) {
    go(sites[id])
    assert(changeRoom(g, id))
    for (const [item, key] of [...items, ['door', null]]) {
      const queue = [[p.rx, p.rz]],
        prev = [-1],
        s = 0.25
      const seen = new Set()
      let found = -1
      const duplicate = { p: { ...p } }
      for (let i = 0; i < queue.length; i++) {
        const [x, z] = queue[i]
        duplicate.p.rx = x
        duplicate.p.rz = z
        if (furniture(duplicate)?.id === item) {
          const spot = furniture(duplicate)
          if (Math.hypot(x - spot.x, z - spot.z) < 1.36) {
            found = i
            break
          }
        }
        for (const [a, b] of [
          [x - s, z],
          [x + s, z],
          [x, z + s],
          [x, z - s],
        ]) {
          const q = 1000 * Math.round(a / s) + Math.round(b / s)
          if (seen.has(q) || !roomOpen(id, a, b, 0.42) || dist({ x: a, z: b }, roomSpots[id].host) < 0.88) continue
          queue.push([a, b])
          prev.push(i)
          seen.add(q)
        }
      }
      assert(found >= 0, item)
      const path = []
      for (let i = found; i >= 0; i = prev[i]) path.unshift(queue[i])
      let i = 0
      for (let k = 0; k < 1300; k++) {
        const near = () => Math.hypot(path[i][0] - p.rx, path[i][1] - p.rz)
        while (i < path.length - 1 && near() < 0.14) i++
        const d = near()
        if (d < 0.09) break
        tick(((path[i][0] - p.rx) / d) * 0.81, ((path[i][1] - p.rz) / d) * 0.81)
      }
      idle(9)
      assert.equal(furniture(g)?.id, item, JSON.stringify({ at: [p.rx, p.rz], target: item, next: path[i] }))
      if (key) choose(item, key)
    }
    assert(changeRoom(g, 0))
  }
  function choose(id, key) {
    const before = radioTalk(g, id)
    assert(
      before.choices.some((c) => c.key === key),
      id + ' ' + key + ' ' + JSON.stringify(before)
    )
    return radioChoose(g, id, key)
  }
  function aim(n, active = false) {
    tune(g, n - p.radio.freq)
    let best = 0,
      bearing = p.bearing
    for (let i = 0; i < 42; i++) {
      const { signal, echo } = probe(g)
      const power = signal * (echo > signal ? 0.28 : 1)
      if (power > best) {
        best = power
        bearing = p.bearing
      }
      p.bearing += Math.PI / 21
      tick()
    }
    p.bearing = bearing
    idle(50)
    const s = probe(g)
    assert(listen(g, active), JSON.stringify({ stage: s.stage, at: [p.x, p.z], n, active, s }))
  }
  function locate() {
    const { stage, fix } = probe(g)
    assert(fix && traced(p.radio))
    const q = fieldObjects[stage]
    assert(dist(fix, q) < fix.radius)
    go({ x: q.x, z: q.z + Math.cos(q.yaw) * 1.75 }, 0.54)
    assert.equal(radioNear(g), q.id)
  }
  visit(7, [
    ['nika', 'knocks'],
    ['mixer', 'sync'],
    ['tape', 'flip'],
  ])
  aim(892)
  go(pt(6, 76))
  aim(892)
  locate()
  for (const k of ['knock', 'knock', 'knock', 'bus']) choose('callbox', k)
  visit(9, [
    ['kira', 'order'],
    ['ticket', 'stamp'],
    ['jukebox', 'dial'],
  ])
  go(pt(-13, 20.56), 0.48)
  choose('horn', 'mute')
  aim(913)
  go(pt(-44, 13))
  aim(913)
  locate()
  for (const k of ['left', 'right', 'clinic']) choose('relay', k)
  aim(910)
  go(pt(68, -14))
  aim(888)
  locate()
  choose('buoy', 'cut')
  for (let round = 0; round < 2; round++) {
    const pattern = p.radio.pattern
    for (const sound of [...pattern].reverse()) choose('buoy', sound === '.' ? 'knock' : 'ring')
  }
  choose('buoy', 'reply')
  choose('buoy', 'private')
  assert.equal(probe(g).stage, 3)
  return {
    offset,
    hero,
    walk: Math.round(g.walk),
    time: Math.round(p.clock - offset),
    health,
    alarm: Math.round(alarm / 45),
    xp: g.crew.xp,
    cover: g.active(4),
  }
}
let done = 0,
  lost = 0,
  health = 0,
  metres = 0
for (let i = 0; i < 36; i++) {
  try {
    const r = test(i * 11, i % 3, i % 2 === 1)
    assert.equal(r.xp, 455)
    assert(r.cover && r.walk > 420)
    done++
    health += r.health
    metres += r.walk
  } catch (e) {
    if (!e.message.startsWith('lost')) throw e
    lost++
  }
}
// The same unupgraded route crosses variable patrols. If caught, verify
// the checkpoint instead of requiring a vulnerable walking bot to be perfect.
assert(done >= 30, 'Too many interceptions on foot')
console.log('DEAD AIR · Receiver walk', {
  done,
  lost,
  metres: Math.round(metres / done),
  meanLowestIntegrity: Math.round(health / done),
})
