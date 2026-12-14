// Reverse investigation with real walking controls, passive bearings and
// checkpoint boundaries. The standard order is covered by dead-air-probe-journey.
import assert from 'node:assert/strict'
import { createServer } from 'vite'

const ssr = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const load = (name) => ssr.ssrLoadModule('/src/dead-air/' + name + '.ts')
const { Tide, fresh, readPort, PORT_SAVE, cells } = await load('tide')
const { dist, route, open, sites } = await load('port')
const { roomSpots, roomOpen } = await load('room-plan')
const { furniture, changeRoom } = await load('port-indoors')
const { radioNear, radioTalk, radioChoose, tune, probe, listen, readRadioSave, selectSignal, fieldObjects } =
  await load('port-probe')
const { stage, readings } = await load('port-probe-state')
const { traced, clue } = await load('port-probe-scan')
await ssr.close()
const measures = { phrases: 0, trips: 0, metres: 0, checks: 0, screens: 0, rays: 0, choices: 0, legacy: 0 }
function translated(text) {
  for (const key of ['ru', 'de', 'en'])
    assert(text?.[key]?.trim() && !/undefined|NaN|\[object|[;:]/.test(text[key]), JSON.stringify(text))
}
function page(cue) {
  translated(cue.title)
  translated(cue.line)
  cue.choices.forEach((o) => translated(o.label))
  measures.screens++
  return cue
}
const loadCheckpoint = (p) => {
  const snapshot = JSON.stringify(p)
  globalThis.localStorage = { getItem: (k) => (k === PORT_SAVE ? snapshot : null) }
  const out = readPort()
  assert.equal(out.saved, p.saved)
  assert.equal(out.found, p.found)
  assert.equal(out.reserve, p.reserve)
  return out.radio
}
function start(hero = 0, clock = 0, fps = 45) {
  const p = fresh()
  p.clock = clock
  const g = new Tide(p, { hero, cash: 0, xp: 0, gear: [0, 0, 0], relations: [0, 0, 0, 0, 0, 0] }, (notice) =>
    translated(notice.message)
  )
  function save() {
    const restored = loadCheckpoint(p)
    assert.deepEqual(restored, { ...p.radio, peak: 0, lock: 0 })
    p.radio = restored
    measures.checks++
  }
  function choose(id, key) {
    const before = page(radioTalk(g, id))
    assert(
      before.choices.some((c) => c.key === key),
      id + ' / ' + key + ' / ' + JSON.stringify(before)
    )
    const result = page(radioChoose(g, id, key))
    save()
    measures.choices++
    return result
  }
  function stale(id, key) {
    const snapshot = structuredClone([p, g.crew])
    radioChoose(g, id, key)
    assert.deepEqual([p, g.crew], snapshot, id + ' stale ' + key)
  }
  const tick = (x = 0, z = 0) => g.tick(1 / fps, { x, z, sprint: false })
  const hold = (seconds = 1.2) => {
    for (let i = 0; i < seconds * fps; i++) tick()
  }
  function walk(q) {
    const path = route(p, q, g.bridge)
    let i = 0
    for (let k = 0; k < fps * 87 && dist(p, q) > 0.56; k++) {
      while (i < path.length - 1 && dist(p, path[i]) < 0.63) i++
      const d = dist(path[i], p),
        x = (path[i].x - p.x) / d,
        z = (path[i].z - p.z) / d
      tick(x * Math.cos(p.bearing) + z * Math.sin(p.bearing), z * Math.cos(p.bearing) - x * Math.sin(p.bearing))
    }
    hold(0.3)
    assert(dist(p, q) < 1.02, JSON.stringify({ x: p.x, z: p.z, q, path: path.slice(i, i + 2) }))
  }
  function visit(n, localOnly = false) {
    const { id, x, z, yaw } = fieldObjects[n]
    const destination = { x, z: z + Math.cos(yaw) * 1.7 }
    if (localOnly) {
      assert(open(destination.x, destination.z, g.bridge))
      Object.assign(p, destination)
      hold(0.2)
    } else walk(destination)
    assert.equal(radioNear(g), id)
    assert(p.radio.seen & (1 << n))
  }
  function bearing(freq, nearest = false) {
    tune(g, freq - p.radio.freq)
    if (nearest) {
      p.bearing += Math.PI
    } else {
      // Follow the display, not a vector from the level data.
      let best = -1,
        face = 0
      for (let i = 0; i < 48; i++) {
        p.bearing = (i * Math.PI) / 24
        const { signal, echo, hint } = probe(g)
        translated(hint)
        const power = signal * (echo > signal ? 0.28 : 1)
        if (power > best) {
          best = power
          face = p.bearing
        }
      }
      p.bearing = face
    }
    hold()
    const info = probe(g)
    assert(info.ready && listen(g), JSON.stringify({ x: p.x, z: p.z, info }))
    assert.equal(p.radio.loadUntil, 0)
    save()
    measures.rays++
  }
  function resolveBuoy(privateChannel) {
    choose('buoy', 'cut')
    for (let round = 0; round < 2; round++) {
      const reply = [...p.radio.pattern].reverse()
      for (const token of reply) choose('buoy', token === '.' ? 'knock' : 'ring')
      assert.equal(p.radio.round, round + 1)
    }
    choose('buoy', 'reply')
    choose('buoy', privateChannel ? 'private' : 'cover')
    stale('buoy', 'cover')
    stale('buoy', 'private')
    assert.equal(g.crew.xp, 455)
    assert.equal(g.crew.cash, 215)
    assert.equal(stage(p.radio), 3)
    assert.equal(p.radio.freq, 899)
  }
  return { p, g, save, choose, stale, hold, walk, visit, bearing, resolveBuoy }
}

for (let mask = 0; mask < 8; mask++) {
  const { p, g, save, choose, stale, hold, walk, visit, bearing, resolveBuoy } = start(
    mask % 3,
    mask * 21,
    [30, 45, 60][mask % 3]
  )
  visit(2)
  hold(2)
  assert(!p.radio.on && !p.radio.clues, 'No unprompted interruption on the waterfront')
  stale('buoy', 'cut')
  choose('buoy', 'arm')
  assert.equal(stage(p.radio), 2)
  bearing(888, true)
  // Two real shore signals. A partial hydrophone sample can survive both.
  bearing(913)
  bearing(892)
  selectSignal(g, 2)
  assert.equal(p.radio.freq, 888)
  save()
  bearing(910, true)
  assert(traced(p.radio, 2))
  stale('buoy', 'reply')
  stale('buoy', 'cut')
  choose('buoy', 'seek1')
  assert.equal(stage(p.radio), 1)
  walk({ x: 0, z: 58 })
  bearing(913)
  assert(traced(p.radio, 1))
  assert(dist(probe(g).fix, fieldObjects[1]) <= probe(g).fix.radius)
  selectSignal(g, 0)
  assert.equal(p.radio.freq, 892)
  bearing(892)
  assert(traced(p.radio, 0))
  assert(dist(probe(g).fix, fieldObjects[0]) <= probe(g).fix.radius)
  for (const n of [0, 1, 2]) assert.equal(readings(p.radio, n).length, 2)
  // Never redo the two taps or the two water measurements after switching.
  visit(0)
  choose('callbox', 'knock')
  choose('callbox', 'knock')
  selectSignal(g, 1)
  save()
  visit(1)
  const preview = page(radioTalk(g, 'relay'))
  assert(preview.choices[1].label.en.replace(/\s/g, '').includes('○○○'))
  choose('relay', 'middle')
  assert.equal(p.radio.patch, 0)
  assert(p.radio.fuse)
  assert(!g.guards.some((a) => a.pursuit > 0), 'first blackout protected')
  choose('relay', 'middle')
  choose('relay', 'left')
  selectSignal(g, 0)
  save()
  choose('relay', 'right')
  assert.equal(p.radio.patch, 2)
  choose('relay', mask & 2 ? 'clinic' : 'veil')
  stale('relay', 'veil')
  stale('relay', 'clinic')
  assert.equal(p.radio.bus, 0)
  assert.equal(stage(p.radio), 0)
  assert.equal(p.radio.taps, '..')
  assert.equal(g.active(4), !!(mask & 2))
  assert.equal(g.crew.xp, 135)
  visit(0)
  choose('callbox', 'knock')
  choose('callbox', mask & 1 ? 'bus' : 'cell')
  stale('callbox', 'cell')
  assert.equal(stage(p.radio), 2)
  assert.equal(cells(p), mask & 1 ? 2 : 3)
  assert.equal(p.radio.marks.length, 2)
  assert(traced(p.radio))
  visit(2)
  resolveBuoy(mask & 4)
  measures.metres += Math.round(g.walk)
  measures.trips++
}

// A player may enter from Salt first, find the physical switchboard without
// a receipt, or pick up the handset before ever tuning anything.
function inside(g, room, id) {
  const p = g.p
  if (!p.room) {
    p.x = sites[room].x
    p.z = sites[room].z
    assert(changeRoom(g, room))
  }
  const q = Object.values(roomSpots[room]).find((o) => o.id === id)
  for (let d = 1; d <= 1.8; d += 0.1)
    for (let i = 0; i < 24; i++) {
      const x = q.x + Math.sin((i * Math.PI) / 12) * d,
        z = q.z + Math.cos((i * Math.PI) / 12) * d
      if (!roomOpen(room, x, z, 0.4)) continue
      Object.assign(p, { rx: x, rz: z })
      if (furniture(g)?.id === id) return
    }
  assert.fail('No access to ' + id)
}
for (const hero of [0, 1, 2]) {
  const { p, g, choose, visit, stale, bearing, resolveBuoy } = start(hero)
  inside(g, 9, 'kira')
  const original = page(radioTalk(g, 'kira'))
  assert.equal(original.person, hero === 2 ? 1 : 2)
  assert(choose('kira', 'order').line.en.includes('91.3'))
  assert.equal(stage(p.radio), 1)
  assert(p.radio.on)
  inside(g, 9, 'ticket')
  assert(choose('ticket', 'stamp').line.en.includes('91.3'))
  assert(changeRoom(g, 0))
  visit(1, true)
  const cabinet = page(radioTalk(g, 'relay'))
  assert(cabinet.line.en.includes('91.3'))
  stale('relay', 'right')
  choose('relay', 'arm')
  bearing(913, true)
  assert(page(radioTalk(g, 'relay')).line.en.includes('Cinema'))
  choose('relay', 'left')
  inside(g, 9, 'kira')
  assert.notDeepEqual(page(radioTalk(g, 'kira')).line, original.line)
  assert(changeRoom(g, 0))
  visit(1, true)
  choose('relay', 'right')
  choose('relay', 'veil')
  assert(p.radio.relay === 2 && !p.radio.bus)
  inside(g, 9, 'kira')
  choose('kira', 'seek0')
  assert.equal(stage(p.radio), 0)
  assert(changeRoom(g, 0))
  visit(0, true)
  choose('callbox', 'arm')
  bearing(892, true)
  for (const key of ['knock', 'knock', 'knock', 'bus']) choose('callbox', key)
  visit(2, true)
  bearing(910, true)
  bearing(888, true)
  resolveBuoy(false)
}
{
  const { g, p, choose, visit, stale, bearing } = start()
  visit(0, true)
  assert(choose('callbox', 'lift').line.en.includes('89.2'))
  assert(!p.radio.on && p.radio.clues & clue.callbox)
  stale('callbox', 'cell')
  choose('callbox', 'arm')
  bearing(892, true)
  choose('callbox', 'knock')
  visit(1, true)
  choose('relay', 'arm')
  bearing(913, true)
  assert(!page(radioTalk(g, 'relay')).line.en.includes('Cinema'))
  choose('relay', 'left')
  selectSignal(g, 0)
  visit(0, true)
  choose('callbox', 'knock')
  choose('callbox', 'knock')
  choose('callbox', 'cell')
  assert.equal(stage(p.radio), 1)
  assert.equal(p.radio.patch, 4)
  assert(traced(p.radio))
}

// Legacy saves lack focus, archive and a fuse. Do not lose a partial bearing,
// an unreplied knock, the reverse rhythm, story inventory or an ending.
const sample = (freq) => ({ freq, x: 0, z: 58, range: 0, bearing: 0 })
for (const [legacy, n] of [
  [{ bus: 0, relay: 0, marks: [sample(892)], taps: '..' }, 0],
  [{ bus: 2, relay: 0, marks: [sample(913)], patch: 1 }, 1],
  [{ bus: 2, relay: 1, marks: [sample(888)] }, 2],
  [{ bus: 1, relay: 2, marks: [sample(888), sample(910)], pattern: '.--..', round: 1, taps: '..', clues: 512 }, 2],
  [{ bus: 2, relay: 2, vera: 1, marks: [] }, 3],
]) {
  const p = { ...fresh(), saved: 3, found: 1 << 14, reserve: 3, radio: legacy }
  const out = loadCheckpoint(p)
  assert.equal(stage(out), n)
  assert.equal(out.focus, n)
  assert(!out.fuse)
  for (const [key, value] of Object.entries(legacy)) assert.deepEqual(out[key], value)
  assert.deepEqual(readRadioSave(out), out)
  measures.legacy++
}
{
  const bad = readRadioSave({
    focus: 2,
    seen: 1,
    bus: 0,
    relay: 2,
    vera: 2,
    marks: [sample(888), null],
    archive: [null, {}, [{ ...sample(888), bearing: Infinity }, sample(913)]],
  })
  assert.equal(stage(bad), 0)
  assert.equal(bad.relay, 2)
  assert.equal(bad.vera, 0)
  assert.deepEqual(bad.archive, [[], [], []])
  assert.deepEqual(bad.marks, [])
}
// Break power at each possible wrong note. Even incorrect, uncommitted
// input must survive save/load with no oracle, until the final note.
const keyFor = (s) => (s === '.' ? 'knock' : 'ring')
const gauge = (r, round) => assert.equal(r.round, round)
function atWater(legacy) {
  const game = start()
  const { p, visit } = game
  visit(2, true)
  const marks = [888, 910].map((f) => ({ ...sample(f), x: p.x, z: p.z }))
  p.radio = readRadioSave({ on: true, bus: 1, relay: 2, marks, ...legacy })
  assert(traced(p.radio))
  return game
}
function notesFrom(prompt) {
  const notes = [...prompt.line.en.matchAll(/([●━])\s+(tap|ring)/g)]
  assert(notes.length === 3 || notes.length === 5, prompt.line.en)
  return notes.map((m) => (m[1] === '●' ? '.' : '-')).reverse()
}
for (const round of [0, 1])
  for (let wrong = 0; wrong < (round === 0 ? 3 : 5); wrong++) {
    const { p, g, choose, save } = atWater({})
    let cue = choose('buoy', 'cut')
    if (round === 1) for (const note of notesFrom(cue)) cue = choose('buoy', keyFor(note))
    const notes = notesFrom(cue)
    for (const [i, note] of notes.entries()) {
      if (i === wrong) cue = choose('buoy', note === '.' ? 'ring' : 'knock')
      else cue = choose('buoy', keyFor(note))
      gauge(p.radio, round)
      if (i === notes.length - 1) break
      assert(!p.radio.mistake && !p.radio.assist)
      assert.equal(p.radio.taps.length, i + 1)
      assert(!/Correct|Missed/i.test(cue.line.en))
      if (i === wrong) choose('buoy', 'again')
      save()
    }
    assert(p.radio.assist && p.radio.mistake)
    assert.equal(p.radio.taps, notes.slice(0, wrong).join(''))
    assert.match(cue.line.ru, /Подсказка включена/)
    assert.match(cue.line.de, /Hilfe aktiv/)
    assert.match(cue.line.en, /Help is on/)
    assert.deepEqual(notesFrom(page(radioTalk(g, 'buoy'))), notes)
    choose('buoy', 'again')
    for (const note of notes.slice(wrong)) choose('buoy', keyFor(note))
    gauge(p.radio, round + 1)
    assert(!p.radio.assist)
    measures.phrases++
  }
// An old in-flight error was already using per-note feedback. A damaged
// second phrase can be reconnected without replaying the first.
for (const broken of [false, true]) {
  const { p, g, choose } = atWater({
    round: 1,
    pattern: broken ? 'invalid' : '..-.-',
    clues: clue.cut,
    taps: '-.',
    mistake: true,
  })
  const cue = broken ? choose('buoy', 'cut') : page(radioTalk(g, 'buoy'))
  const notes = notesFrom(cue)
  assert.equal(notes.length, 5)
  if (!broken) {
    assert(p.radio.assist && p.radio.mistake)
    assert.equal(p.radio.taps, '-.')
    choose('buoy', 'again')
  }
  for (const note of notes.slice(p.radio.taps.length)) choose('buoy', keyFor(note))
  assert.equal(p.radio.round, 2)
  choose('buoy', 'reply')
  choose('buoy', 'private')
  assert.equal(stage(p.radio), 3)
  measures.legacy++
}
console.log('DEAD AIR · Independent radio circuits', measures)
