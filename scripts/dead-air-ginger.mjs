import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { Tide, fresh, GingerTrail, den, dist, gingerDemo, open, pt } from './dead-air-ginger-pilot.mjs'

const rest = { x: 0, z: 0, sprint: false, jump: false }
const seeds = Array.from({ length: 89 }, (_, i) => i)
const tick = (a, input = rest, n = 1) => {
  for (let i = 0; i < n; i++) a.tick(1 / 60, input)
}
function free(p) {
  return Math.abs(p.x) < 46.5 && p.z > 37.7 && p.z < 81.1 && open(p.x, p.z, false, 0.2)
}
function closed(a) {
  const before = JSON.stringify(a)
  tick(a, { x: -1, z: 1, sprint: true, jump: true }, 180)
  assert.equal(JSON.stringify(a), before, 'Completed game should be immutable')
}

// Sample every street, including turns, with clearance for the cat as well as a mouse.
const map = new GingerTrail()
assert.ok(free(den))
assert.equal(map.mice.length, 3)
for (const m of map.mice) {
  let n = 0
  let p = m.track.at(-1)
  for (const q of m.track) {
    const steps = Math.ceil(dist(p, q) / 0.05)
    for (let j = 0; j <= steps; j++) {
      const t = j / steps,
        v = pt(p.x + (q.x - p.x) * t, p.z + (q.z - p.z) * t)
      assert.ok(free(v), 'Blocked track ' + m.id + ' at ' + JSON.stringify(v))
      n++
    }
    p = q
  }
  console.log('Clockwork mouse', m.id, 'valid street samples', n)
}

function validate(a) {
  assert.ok(free(a), 'Cat entered an obstacle')
  assert.ok(Number.isFinite(a.y) && a.y >= 0 && a.y <= 0.8)
  assert.ok(a.charge >= 0 && a.charge <= 1)
  assert.ok(a.air >= 0 && a.air <= 0.36)
  assert.ok(a.cooldown >= 0 && a.remaining >= 0)
  assert.equal(a.mice.filter((m) => m.found).length, a.count)
  assert.ok(a.mice.every(free), 'Mouse entered an obstacle')
  assert.ok(!a.closest || !a.closest.found)
}

// Replay a keyboard movie exactly as a browser with grouped 100 ms frames.
// The pounce is an edge at the start of a clip, never a repeated key event.
function browserReplay(clips, seed, hard) {
  const cat = new GingerTrail(hard, seed)
  for (const c of clips) {
    assert.ok([-1, 0, 1].includes(c.x) && [-1, 0, 1].includes(c.z))
    for (let i = 0; i < c.ticks; i += 6) {
      let jump = !i && c.jump
      const ms = (1000 * Math.min(6, c.ticks - i)) / 60
      for (let dt = ms / 1000; dt > 0; dt -= 1 / 60) {
        cat.tick(Math.min(dt, 1 / 60), { ...c, jump })
        jump = false
      }
    }
  }
  tick(cat, rest, 3)
  assert.equal(cat.result, 'won', 'Keyboard replay diverged at ' + seed)
  assert.equal(cat.count, 3)
}

const scores = []
function run(hard, mode = 'hunt', fps = 60, period = 12, browser = false) {
  const times = []
  let alarms = 0,
    misses = 0,
    atLeastOne = 0
  for (const seed of seeds) {
    const {
      state: a,
      events,
      clips,
    } = gingerDemo(seed, hard, { mode, period, fps, check: browser ? validate : undefined })
    assert.ok(a.elapsed <= a.limit + 1 / fps + 1e-8)
    if (seed === 0) closed(a)
    const found = events.filter((e) => e.note === 'found').map((e) => e.id)
    if (a.count) atLeastOne++
    assert.equal(new Set(found).size, found.length, 'Duplicate capture')
    assert.equal(found.length, a.count)
    assert.equal(a.misses, events.filter((e) => e.note === 'miss').length)
    if (a.result === 'won') {
      assert.equal(a.count, 3)
      assert.equal(a.closest, undefined)
      times.push(a.elapsed)
    } else {
      assert.equal(a.result, 'lost')
      assert.ok(a.count < 3)
      assert.equal(a.remaining, 0)
    }
    if (mode === 'watch') {
      const first = events.findIndex((e) => e.note === 'found')
      assert.ok(first > 0 && events[first].id === 0)
      assert.ok(
        clips.every((c) => !c.x && !c.z && !c.sprint),
        'Ambush moved before jumping'
      )
      assert.equal(a.count, 1)
    }
    alarms += events.filter((e) => e.note === 'alarm').length
    misses += a.misses
    if (browser) browserReplay(clips, seed, hard)
  }
  times.sort((a, b) => a - b)
  const summary = {
    hard,
    mode,
    fps,
    latency: Math.round((1000 * period) / fps),
    won: times.length,
    one: atLeastOne,
    alarms,
    misses,
    best: times[0]?.toFixed(2),
    median: times[Math.floor(times.length / 2)]?.toFixed(2),
    worst: times.at(-1)?.toFixed(2),
  }
  scores.push(summary)
  return summary
}
for (const hard of [false, true]) {
  const log = []
  const cat = new GingerTrail(hard, 0, (note, id) => log.push({ note, id }))
  assert.equal(cat.limit, hard ? 30 : 89)
  tick(cat, rest, 24)
  assert.equal(cat.sniff, 0)
  tick(cat, rest, 4)
  assert.ok(cat.sniff > 0 && cat.mood === 'sniff')
  assert.equal(dist(cat, den), 0)
  tick(cat, rest, cat.limit * 60)
  assert.equal(cat.result, 'lost')
  assert.equal(cat.count, 0)
  assert.equal(log.filter((e) => e.note === 'last').length, 1)
  closed(cat)

  log.length = 0
  const sprinter = new GingerTrail(hard, 0, (note, id) => log.push({ note, id }))
  tick(sprinter, { ...rest, z: -1, sprint: true }, 224)
  assert.equal(sprinter.count, 0, 'Standing on a mouse is not a pounce')
  assert.ok(sprinter.charge < 0.05)
  assert.ok(log.some((e) => e.note === 'alarm' && e.id === 0))
  tick(sprinter, rest, 251)
  assert.equal(sprinter.charge, 1)
  assert.ok(sprinter.mice.every((m) => !m.alarm))
  assert.ok(free(sprinter))

  log.length = 0
  const away = new GingerTrail(hard, 0, (n) => log.push(n))
  tick(away, { ...rest, z: 1, jump: true }, 180)
  assert.equal(away.count, 0)
  assert.equal(away.misses, 1)
  assert.equal(log.filter((e) => e === 'leap').length, 1, 'Held jump retriggered')
  assert.equal(away.air, 0)
  assert.equal(away.y, 0)
  tick(away)
  tick(away, { ...rest, jump: true })
  assert.ok(away.cooldown > 0)
  tick(away)
  tick(away, { ...rest, jump: true })
  assert.equal(log.filter((e) => e === 'leap').length, 2, 'Cooldown bypass')

  const keyboard = run(hard, 'hunt', 60, 6, true)
  assert.equal(keyboard.won, 89)
  assert.equal(keyboard.alarms, 0)
  const routed = run(hard, 'hunt')
  assert.equal(routed.won, 89)
  for (const [fps, reaction] of [
    [30, 6],
    [60, 16],
    [60, 19],
    [120, 30],
  ])
    assert.ok(run(hard, 'hunt', fps, reaction).won >= 86)
  // Tracking by scent alone forces the player to stop, and the closest mouse can change.
  assert.ok(run(hard, 'trail', 60, 16).won >= 82, 'Unreachable scent route')
  const scent = run(hard, 'scent', 60, 16)
  assert.ok(scent.won >= (hard ? 68 : 83))
  const walk = run(hard, 'walk')
  const noisy = run(hard, 'loud')
  const mash = run(hard, 'mash')
  const still = run(hard, 'watch')
  assert.equal(still.one, 89)
  assert.equal(still.won, 0)
  assert.equal(walk.alarms, 0)
  assert.ok(noisy.alarms >= 50)
  assert.ok(+walk.median > +routed.median + 4)
  assert.ok(+noisy.median > +routed.median + 1)
  assert.ok(mash.won < 30 && mash.misses > 200)
}
console.table(scores)
console.log(
  'All 89 patrol starts per row. Ambush, track clearance, stealth, charge, cooldown, loss, capture, replay and terminal states passed.'
)

// Simulate the same start under all three choices. Each charm must affect
// one statistic, persist outside the chase and leave the other two alone.
const compare = (purr, ride) => {
  const data = Object.assign(fresh(), { ride })
  const g = new Tide(data, { purr, hero: 0, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) }, () => {})
  for (let n = 0; n < 45; n++) g.tick(1 / 60, { x: 0, z: -1, sprint: true })
  return [g.radius, g.speed, g.stamina]
}
for (const ride of [true, false]) {
  const [base, metro, radio, motor] = [0, 1, 2, 3].map((p) => compare(p, ride))
  assert.equal(radio[0], base[0] + 2)
  assert.equal(radio[1], base[1])
  assert.equal(motor[2], base[2])
  assert.ok(metro[2] > base[2])
  if (ride) assert.ok(motor[1] > base[1] + 1)
  else assert.equal(motor[1], base[1])
}

// Exercise both camera entry points from a restored roof and the final
// fraction of a frame through the same save/restore path as the real HUD.
const cameraServer = await createServer({
  cacheDir: 'tmp/ginger-camera-cache',
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const storage = new Map()
const globals = ['window', 'document', 'localStorage'].map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)])
try {
  const page = {
    window: { location: { search: '' } },
    document: { hidden: true, querySelector: () => ({ classList: { add() {}, remove() {} } }) },
    localStorage: { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, v) },
  }
  for (const [k, value] of Object.entries(page)) Object.defineProperty(globalThis, k, { configurable: true, value })
  const load = (n) => cameraServer.ssrLoadModule('/src/dead-air/' + n + '.ts')
  const link = await load('ginger-link')
  const { tape, restore } = await load('profile')
  const { roofs } = await load('loft-plan')
  const p = fresh()
  const roof = roofs[3]
  Object.assign(p.loft, { deck: roof.id, x: roof.x, z: roof.z, mail: 1, sealed: true })
  const player = new Tide(p, tape, () => {})
  assert.equal(player.loft.roof, roof.id)
  const before = JSON.stringify(player.leap.saved(p))
  tape.clue = 5
  tape.purr = 1
  const verifyCamera = (cam) => {
    assert.equal(cam.guards.length, 0)
    assert.equal(cam.loft.active, false)
    assert.equal(cam.leap.y, 0)
    assert.equal(dist(cam.p, den), 0)
    assert.notEqual(cam.p.loft, p.loft)
    assert.notEqual(cam.p.radio, p.radio)
  }
  link.catPortrait(player, true)
  verifyCamera(link.portraitLink)
  link.catPortrait(player, false)
  link.catStart(player, true)
  verifyCamera(link.remote.cam)
  const cat = link.remote.cat
  const target = cat.mice[2]
  cat.mice[0].found = cat.mice[1].found = true
  Object.assign(cat, { count: 2, x: target.x, z: target.z, air: 0.1, elapsed: cat.limit - 0.003 })
  assert.equal(link.catTick(1000 / 60, rest), true)
  assert.equal(cat.result, 'won')
  assert.equal(cat.elapsed, cat.limit)
  assert.equal(restore().pawBest, 3000)
  assert.equal(restore().pawGift, true)
  assert.equal(JSON.stringify(player.leap.saved(p)), before)
  assert.equal(player.loft.roof, roof.id)
  console.log('Both collar cameras isolated from the rooftop. A final catch at 30.00 survives reload.')
} finally {
  for (const [k, desc] of globals) {
    if (desc) Object.defineProperty(globalThis, k, desc)
    else delete globalThis[k]
  }
  await cameraServer.close()
}
