// Checkpoint migration, transmitter geometry, every story branch and replay safety.
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const v = await createServer({
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const load = (name) => v.ssrLoadModule('/src/dead-air/' + name + '.ts')
const { Tide, fresh, cells, readPort, PORT_SAVE } = await load('tide')
const { sites, pt, open, dist } = await load('port')
const {
  probe,
  radioNear,
  radioObjects,
  radioTalk,
  radioChoose,
  tune,
  listen,
  radioToggle,
  readRadioSave,
  fieldObjects,
} = await load('port-probe')
const { roomSpots, roomOpen } = await load('room-plan')
const { furniture, changeRoom } = await load('port-indoors')
const { triangulate, traced } = await load('port-probe-scan')
await v.close()
const languages = ['ru', 'de', 'en']
const count = { screens: 0, checkpoints: 0, branches: 0, locations: 0, masked: 0 }
function all(line) {
  assert(line)
  for (const lg of languages) assert(line[lg]?.trim() && !/undefined|[;:]/.test(line[lg]), JSON.stringify(line))
}
function talk(page) {
  count.screens++
  all(page.title)
  all(page.line)
  for (const option of page.choices) all(option.label)
  return page
}
function start(hero = 0, mode = 0) {
  const p = fresh(),
    ev = []
  const g = new Tide(p, { hero, cash: 0, xp: 0, gear: [0, 0, 0], relations: [0, 0, 0, 0, 0, 0] }, (n) => {
    all(n.message)
    ev.push(n.message.en)
  })
  if (mode === 0) g.guards = []
  const move = (x, z) => {
    assert(open(x, z, g.bridge), JSON.stringify({ x, z }))
    Object.assign(p, { x, z })
    g.vx = g.vz = g.speed = 0
  }
  const inside = (room, id) => {
    const q = sites[room]
    if (!p.room) {
      move(q.x, q.z)
      assert(changeRoom(g, room))
    }
    const aim = Object.values(roomSpots[room]).find((o) => o.id === id)
    for (let r = 0.85; r < 1.92; r += 0.1)
      for (let f = 0; f < 18; f++) {
        const x = aim.x + r * Math.sin((f * Math.PI) / 9),
          z = aim.z + r * Math.cos((f * Math.PI) / 9)
        if (!roomOpen(room, x, z, 0.32)) continue
        Object.assign(p, { rx: x, rz: z })
        if (furniture(g)?.id === id) return
      }
    assert.fail('unreachable ' + id)
  }
  const wait = (ticks = 69) => {
    while (ticks-- > 0) g.tick(1 / 60, { x: 0, z: 0, sprint: false })
  }
  function choose(id, key) {
    const old = talk(radioTalk(g, id))
    assert(old.choices.some((o) => o.key === key) || key === 'back', JSON.stringify({ id, key, old }))
    return talk(radioChoose(g, id, key))
  }
  function check() {
    const obj = structuredClone(p)
    globalThis.localStorage = { getItem: (k) => (k === PORT_SAVE ? JSON.stringify(obj) : null) }
    const out = readPort()
    assert.deepEqual(out, { ...p, radio: { ...p.radio, peak: 0, lock: 0 } })
    count.checkpoints++
  }
  function auto(freq, boost = false) {
    tune(g, freq - g.p.radio.freq)
    let best = -999,
      bearing
    for (let i = 0; i < 36; i++) {
      p.bearing = (i * Math.PI) / 18
      const { signal, echo } = probe(g)
      const power = signal * (echo > signal ? 0.28 : 1)
      if (power > best) {
        best = power
        bearing = p.bearing
      }
    }
    p.bearing = bearing
    if (!boost) wait()
    const info = probe(g)
    all(info.hint)
    all(info.objective)
    all(info.title)
    return listen(g, boost)
  }
  function local(id) {
    const o = fieldObjects.find((q) => q.id === id)
    move(o.x, o.z + 1.68 * Math.cos(o.yaw))
    wait(1)
    assert.equal(radioNear(g), id)
    assert(radioObjects(g).find((q) => q.id === id).known)
  }
  return { g, p, ev, inside, wait, move, choose, check, auto, local }
}
for (const bad of [
  {},
  { bus: 9, relay: 2, vera: 9, freq: -100, marks: [{}, null] },
  { marks: [{ x: 33, z: 8, bearing: NaN, freq: 892, range: 99 }] },
  null,
  'x',
  [],
]) {
  assert.deepEqual(readRadioSave(bad), readRadioSave(undefined))
}
for (const q of fieldObjects) {
  const obj = {
    ...fresh(),
    x: q.x,
    z: q.z,
    saved: 3,
    packages: 5,
    found: 1 << 14,
    power: 32,
    escort: 2,
    van: [pt(q.x, q.z)],
  }
  delete obj.radio
  globalThis.localStorage = { getItem: () => JSON.stringify(obj) }
  const p = readPort()
  assert.equal(p.saved, 3)
  assert.equal(p.packages, 5)
  assert.equal(p.found, 1 << 14)
  assert(open(p.x, p.z, true) && open(p.van[0].x, p.van[0].z, true))
}
for (let mask = 0; mask < 8; mask++) {
  const { g, p, ev, inside, wait, move, choose, check, auto, local } = start(mask % 3)
  assert.equal(probe(g).stage, 0)
  assert.equal(cells(p), 2)
  radioToggle(g)
  assert(!listen(g))
  assert(!listen(g, true))
  assert.equal(cells(p), 2)
  for (let room of [7, 9]) {
    for (const { id } of Object.values(roomSpots[room])) {
      inside(room, id)
      const tab = talk(radioTalk(g, id))
      if (id === 'kira') assert.equal(tab.person, mask % 3 === 2 ? 1 : 2)
      for (const action of tab.choices) choose(id, action.key)
      check()
    }
    assert(changeRoom(g, 0))
  }
  if (mask === 0) {
    local('horn')
    choose('horn', 'mute')
    assert(p.radio.muted)
    choose('horn', 'unmute')
    assert(!p.radio.muted)
  }
  const saveBefore = JSON.stringify(p)
  radioChoose(g, 'callbox', 'bus')
  assert.equal(JSON.stringify(p), saveBefore)
  local('callbox')
  assert(auto(892))
  assert(traced(p.radio))
  choose('callbox', 'knock')
  choose('callbox', 'ring')
  assert.equal(p.radio.taps, '')
  for (let j = 0; j < 3; j++) {
    choose('callbox', 'knock')
    check()
  }
  choose('callbox', mask & 1 ? 'bus' : 'cell')
  assert.equal(probe(g).stage, 1)
  assert.equal(cells(p), mask & 1 ? 2 : 3)
  const xp = g.crew.xp
  radioChoose(g, 'callbox', 'cell')
  assert.equal(g.crew.xp, xp)
  check()
  local('relay')
  assert(auto(913), JSON.stringify({ p, info: probe(g) }))
  choose('relay', 'middle')
  assert.equal(p.radio.patch, 0)
  choose('relay', 'middle')
  choose('relay', 'left')
  check()
  choose('relay', 'right')
  assert.equal(p.radio.patch, 2)
  choose('relay', mask & 2 ? 'clinic' : 'veil')
  assert.equal(g.active(4), !!(mask & 2))
  assert.equal(probe(g).stage, 2)
  check()
  local('buoy')
  assert(auto(888))
  assert(!traced(p.radio))
  check()
  assert(auto(910))
  assert(traced(p.radio))
  choose('buoy', 'cut')
  for (let round = 0; round < 2; round++) {
    const r = p.radio
    assert.equal(r.round, round)
    assert.equal(r.pattern.length, round * 2 + 3)
    const answer = [...r.pattern].reverse()
    assert.notEqual(answer.join(''), r.pattern)
    // No answer oracle while entering the first complete phrase.
    for (const [i, c] of answer.entries()) {
      choose('buoy', (i === 0 ? c !== '.' : c === '.') ? 'knock' : 'ring')
      assert.equal(r.mistake, i === answer.length - 1)
      assert.equal(r.assist, i === answer.length - 1)
      check()
    }
    assert.equal(r.taps, '')
    choose('buoy', 'again')
    for (const [i, c] of answer.entries()) {
      const before = r.taps
      choose('buoy', c === '.' ? 'ring' : 'knock')
      assert(r.mistake)
      assert.equal(r.taps, before)
      choose('buoy', 'again')
      assert(!r.mistake)
      assert.equal(r.taps, before)
      choose('buoy', c === '.' ? 'knock' : 'ring')
      if (i < answer.length - 1) assert.equal(r.taps.length, i + 1)
      check()
    }
  }
  assert.equal(p.radio.round, 2)
  choose('buoy', 'reply')
  choose('buoy', mask & 4 ? 'private' : 'cover')
  assert.equal(probe(g).stage, 3)
  check()
  assert.equal(g.crew.xp, 455)
  assert.equal(g.crew.cash, 215)
  radioChoose(g, 'buoy', 'cover')
  assert.equal(g.crew.xp, 455)
  if (mask & 4) {
    g.cooldown = 5
    wait(60)
    assert(Math.abs(g.cooldown - 3.28) < 1e-4)
  }
  inside(7, 'nika')
  for (const action of talk(radioTalk(g, 'nika')).choices) choose('nika', action.key)
  count.branches++
}
{
  const { g, p, auto, move, wait } = start(1, 1)
  const guard = g.guards[0]
  Object.assign(guard, { x: 4, z: 50, stun: 0 })
  assert(auto(892, true))
  assert.equal(cells(p), 1)
  assert(guard.pursuit > 4)
  assert(probe(g).fix)
  g.guards = []
  wait(841)
  assert.equal(cells(p), 2)
  g.switch(5)
  g.switch(6)
  assert.equal(cells(p), 0)
  move(44, 34)
  assert(!auto(892, true))
  assert(auto(892))
}
{
  const { g, p, wait, move } = start(0, 1)
  p.radio.bus = 1
  g.escort(0)
  Object.assign(g.guards[0], { x: 1, z: 57, stun: 0 })
  wait(1)
  assert.equal(p.radio.nextCover, 0, 'cover is not wasted at home')
  move(-18, 44)
  p.van = [pt(-18, 44)]
  Object.assign(g.guards[0], { x: -20, z: 44, stun: 0 })
  wait(2)
  assert(g.guards[0].stun > 3)
  assert(p.radio.nextCover > 18)
}
for (const [n, frequencies] of [
  [0, [892, 892]],
  [1, [913, 913]],
  [2, [888, 910]],
]) {
  const { g, p, move, wait, auto } = start()
  p.radio.bus = n > 0 ? 1 : 0
  p.radio.relay = n > 1 ? 1 : 0
  const target = fieldObjects[n]
  let ok = 0,
    bad = 0,
    blocked = 0,
    base = 0
  for (let run = 0; run < 1000; run++) {
    p.radio.marks = []
    for (let j = 0; j < 2; j++) {
      const x = ((run * 73 + j * 41) % 177) - 88,
        z = ((run * 83 + j * 47) % 159) - 79
      if (!open(x, z, false)) continue
      move(x, z)
      if (!auto(frequencies[j])) {
        // A bad baseline is now rejected before adding a useless ray.
        // Count that separately from a blocked or noisy signal.
        if (probe(g).move !== undefined) base++
        else blocked++
      }
    }
    if (p.radio.marks.length === 2) {
      const fix = triangulate(p.radio.marks)
      if (!fix) base++
      else if (dist(fix, target) > fix.radius) bad++
      else ok++
    }
  }
  count.locations += ok
  count.masked += blocked
  assert(ok >= 150)
  assert(base >= 1)
  assert.equal(bad, 0)
}
assert(count.masked > 0)
console.log('DEAD AIR · Receiver', count)
