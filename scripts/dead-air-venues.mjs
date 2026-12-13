// Take all four branches from the street spawn. Walk on real collision
// geometry, operate the props at arm's length and reload mid-call.
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const server = await createServer({
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const load = (name) => server.ssrLoadModule('/src/dead-air/' + name + '.ts')
const { Tide, fresh, readPort, PORT_SAVE } = await load('tide')
const { sites, route, dist, lineOfSight } = await load('port')
const { roomSpots, roomOpen } = await load('room-plan')
const { changeRoom, furniture, resident, furnishings } = await load('port-indoors')
const { detail, isDetail } = await load('port-relics')
const { prop, venueObjective } = await load('room-stories')
await server.close()

function restore(p) {
  const before = globalThis.localStorage
  globalThis.localStorage = { getItem: (k) => (k === PORT_SAVE ? JSON.stringify(p) : null) }
  try {
    return readPort()
  } finally {
    if (before) globalThis.localStorage = before
    else delete globalThis.localStorage
  }
}

function journey(taxi, faces, hero, cinemaFirst) {
  const p = fresh(),
    crew = { hero, cash: 0, xp: 0, gear: [0, 0, 0], relations: [0, 0, 0, 0, 0, 0] }
  const g = new Tide(p, crew, () => {})
  const found = new Set()
  function tick(x = 0, z = 0) {
    if (!p.room && g.guards.some((a) => a.stun <= 0 && dist(a, p) < g.radius - 0.72 && lineOfSight(a, p))) g.pulse()
    g.tick(1 / 50, { x, z, sprint: false })
  }
  function stop() {
    for (let i = 0; i < 18; i++) tick()
  }
  function arrive(room) {
    const target = sites[room],
      path = route(p, target, g.bridge)
    assert.ok(path.length)
    let i = 0
    for (let step = 0; step < 4400 && dist(p, target) > 1.05; step++) {
      while (i + 1 < path.length && dist(p, path[i]) < 0.63) i++
      const x = path[i].x - p.x,
        z = path[i].z - p.z,
        d = Math.max(0.001, Math.hypot(x, z))
      const c = Math.cos(p.bearing),
        s = Math.sin(p.bearing)
      tick((x * c + z * s) / d, (z * c - x * s) / d)
    }
    stop()
    assert.equal(g.nearest(), room, JSON.stringify({ room, x: p.x, z: p.z, path: path.slice(i, i + 2) }))
    assert.ok(changeRoom(g, room))
    assert.ok(!changeRoom(g, room))
    assert.equal(resident(g), room === 1 ? 4 : hero === 0 ? 1 : 0)
    assert.equal(restore(p).room, room)
  }
  function approach(id) {
    const room = p.room
    const spot = furnishings[room].find((a) => a.id === id)
    assert.ok(spot)
    const points = [{ x: p.rx, z: p.rz, prev: -1 }],
      used = new Set()
    const step = 0.23
    let at = 0
    for (; at < points.length; at++) {
      const q = points[at]
      if (dist(q, spot) < 1.29) break
      for (const [dx, dz] of [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ]) {
        const x = q.x + dx * step,
          z = q.z + dz * step
        const k = Math.round(x / step) * 1000 + Math.round(z / step)
        if (used.has(k) || !roomOpen(room, x, z, 0.433) || dist({ x, z }, roomSpots[room].host) < 0.92) continue
        used.add(k)
        points.push({ x, z, prev: at })
      }
    }
    assert.ok(at < points.length, 'no clear path to ' + id)
    const path = []
    for (; at >= 0; at = points[at].prev) path.unshift(points[at])
    for (const q of path)
      for (let k = 0; k < 15; k++) {
        const x = q.x - p.rx,
          z = q.z - p.rz,
          d = Math.hypot(x, z)
        if (d < 0.135) break
        tick((x / d) * 0.82, (z / d) * 0.82)
        assert.ok(roomOpen(room, p.rx, p.rz, 0.319))
      }
    stop()
    assert.equal(furniture(g)?.id, id, JSON.stringify([id, p.rx, p.rz, furniture(g)]))
    found.add(id)
  }
  function use(id, key = '') {
    assert.equal(furniture(g)?.id, id)
    assert.ok(isDetail(id))
    const result = detail(g, id, key)
    for (const t of ['ru', 'de', 'en']) {
      for (const s of [result.title, result.line, venueObjective(g), ...result.choices.map((a) => a.label)])
        assert.ok(s[t]?.trim(), id + ' ' + t)
    }
    return result
  }
  function visit(room, second) {
    arrive(room)
    const [host, item, part, note, call] = furnishings[room].map((s) => s.id)
    const pickup = room === 8 ? 'lift' : 'unpack',
      pick = room === 8 ? (taxi ? 'car' : 'grid') : faces ? 'faces' : 'film'
    approach(host)
    const cue = use(host)
    assert.equal(cue.person, resident(g))
    if (room === 8 && hero === 0) assert.match(cue.line.en, /Vega/)
    use(host, cue.choices[0].key)
    approach(item)
    assert.equal(use(item).choices.length, 0, 'must recover the part first')
    approach(part)
    assert.equal(use(part).choices[0].key, pickup)
    assert.equal(use(part, pickup).choices.length, 0)
    approach(item)
    assert.equal(use(item).choices.length, 2)
    const old = p.props,
      alternate = room === 8 ? (taxi ? 'grid' : 'car') : faces ? 'film' : 'faces'
    for (const choice of [pick, alternate, pick]) {
      const cue = use(item, choice)
      assert.equal(cue.preview, prop[choice])
      assert.equal(cue.choices[0].key, 'keep-' + choice)
      assert.equal(p.props, old)
      assert.equal(restore(p).props, old)
    }
    assert.equal(use(item, 'keep-' + pick).choices.length, 0)
    const before = [p.props, crew.xp, crew.cash, p.reserve]
    for (const action of ['car', 'grid', 'faces', 'film']) use(item, 'keep-' + action)
    assert.deepEqual([p.props, crew.xp, crew.cash, p.reserve], before)
    approach(note)
    use(note)
    approach(call)
    const phone = use(call)
    if (second) {
      assert.deepEqual(
        phone.choices.map((c) => c.key),
        ['1', '4', '7']
      )
      use(call, '7')
      assert.equal(p.props & (prop.first | prop.second), 0)
      use(call, '4')
      const saved = restore(p)
      assert.equal(saved.room, room)
      assert.equal(saved.props, p.props)
      assert.ok(saved.props & prop.first)
      assert.equal(saved.rx, p.rx)
      Object.assign(p, saved)
      use(call, '1')
      assert.ok(p.props & prop.second)
      const connected = use(call, '7')
      assert.equal(connected.choices[0].key, 'listen')
      const text = use(call, 'listen').line.en
      assert.match(text, /Marta/)
      assert.equal(use(call, '7').line.en, text)
    } else assert.equal(phone.choices.length, 0)
    approach('door')
    assert.ok(changeRoom(g, 0))
    assert.equal(g.nearest(), room)
  }
  visit(cinemaFirst ? 1 : 8, false)
  visit(cinemaFirst ? 8 : 1, true)
  assert.equal(crew.cash, (taxi ? 320 : 0) + (faces ? 0 : 240) + 150)
  assert.equal(crew.xp, 140 + (faces ? 220 : 120) + 240)
  assert.equal(crew.relations[4], faces ? 1 : 0)
  assert.equal(p.reserve, Number(!taxi))
  assert.equal(p.entered & 12, 12)
  assert.equal(
    p.props,
    prop.key |
      prop.log |
      prop.seat |
      prop.lamp |
      prop.connected |
      (taxi ? prop.car : prop.grid) |
      (faces ? prop.faces : prop.film)
  )
  assert.equal(restore(p).props, p.props)
  assert.equal(found.size, 11)
  console.log(
    'B14',
    hero,
    cinemaFirst ? 'cinema first' : 'garage first',
    taxi ? 'cab' : 'grid',
    faces ? 'faces' : 'newsreel',
    Math.round(p.clock) + 's',
    p.props,
    crew.cash + '₡'
  )
}
for (const [id, room] of [
  [8, 8],
  [1, 1],
  [9, 9],
  [7, 7],
  [7, 1],
  [1, 8],
  [7, 3],
]) {
  const q = { ...fresh(), x: sites[id].x, z: sites[id].z, room }
  delete q.props
  const p = restore(q)
  assert.equal(p.props, 0)
  assert.equal(p.room, id === room ? id : 0)
  for (const off of [{ ride: true }, { out: 1 }, { escort: 1 }, { job: 1 }])
    assert.equal(restore({ ...q, ...off }).room, 0)
  if (room === id) {
    const b = restore({ ...q, rx: 41, rz: 33 })
    assert.equal(b.room, room)
    assert.equal(b.rx, 0)
    assert.equal(b.rz, 3.12)
  }
}
for (const taxi of [false, true])
  for (const faces of [false, true]) journey(taxi, faces, Number(taxi) + Number(faces), faces)
