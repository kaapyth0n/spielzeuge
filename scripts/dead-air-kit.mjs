import { createServer } from 'vite'
import assert from 'node:assert/strict'
import { quayPilot } from './dead-air-quay.mjs'

const vite = await createServer({
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const load = (name) => vite.ssrLoadModule('/src/dead-air/' + name + '.ts')
const { Tide, fresh, patrol, cells } = await load('tide')
const { pt, sites, dist, open, route } = await load('port')
const { pack, unpack, readKit } = await load('kit')
const { restore, power, tape } = await load('profile')
await vite.close()

const stock = [0, 0, 0],
  courier = [1, 2, 1],
  tow = [2, 1, 1],
  shade = [0, 2, 2]
const dt = 1 / 60,
  idle = { x: 0, z: 0, sprint: false }
function field(layout = stock, at = {}, patrols = false) {
  const events = []
  const p = { ...fresh(), ...at }
  const crew = { cash: 0, hero: 0, xp: 0, gear: [0, 0, 0], relations: [0, 0, 0, 0, 0, 0], kit: pack(layout) }
  const g = new Tide(p, crew, (n) => events.push(n.message))
  if (!patrols) g.guards = []
  const k = g.kit
  const step = (seconds, x = 0, z = 0, sprint = false, fps = 60) => {
    for (let i = 0; i < Math.round(seconds * fps); i++) g.tick(1 / fps, { x, z, sprint })
  }
  return { g, p, k, crew, step, events }
}
const old = {
  xp: 1407,
  clue: 4,
  cash: 614,
  chapter: 6,
  hero: 2,
  attempts: 7,
  unlocked: 3,
  relations: [2, 1, 2, 3, 1, 2],
  gear: [1, 3, 2],
  ending: -1,
  best: { drive: 20110, top: 540 },
}
function fromDisk(data) {
  globalThis.localStorage = { getItem: () => JSON.stringify(data) }
  try {
    return restore()
  } finally {
    delete globalThis.localStorage
  }
}
for (const kit of [undefined, null, {}, [], [2, 1, 1], -1, 27, 1.2, '14', false, 2 ** 32]) {
  const saved = fromDisk({ ...old, kit })
  assert.equal(saved.kit, 0)
  for (const [key, val] of Object.entries(old)) assert.deepEqual(saved[key], val, 'legacy ' + key)
}
for (let code = 0; code < 27; code++) {
  assert.equal(pack(unpack(code)), code)
  assert.equal(fromDisk({ ...old, kit: code }).kit, code)
  const modes = ['drive', 'top', 'run', 'jump', 'duel', 'fly']
  const before = modes.map(power)
  tape.kit = code
  assert.deepEqual(modes.map(power), before, 'no changes to arcade power')
}
assert.equal(readKit(Infinity), 0)
{
  const a = field(),
    b = field(),
    c = field()
  delete b.crew.kit
  c.crew.kit = 80
  for (const { g, step } of [a, b, c]) {
    g.ride()
    step(0.6, 0, -1, true)
    step(0.4, 1, 0, true)
    step(0.7, 0, -1, true)
    g.ride()
    step(0.3, 1, 0)
    g.pulse()
    step(0.55, 0, -1)
  }
  for (const test of [b, c]) {
    assert.deepEqual(test.p, a.p)
    assert.deepEqual(test.events, a.events)
    assert.equal(test.g.stamina, a.g.stamina)
    assert.equal(test.g.cooldown, a.g.cooldown)
    assert.equal(test.k.code, 0)
  }
  assert.equal('kit' in a.p, false, 'a city checkpoint cannot overwrite the selected build')
}

// The opening right turn towards the bus. Identical control recordings, no
// shortcuts in the geometry. A gyro trades straight-line endurance for exits.
function slide(layout, fps, pause = 0, late = false) {
  const test = field(layout)
  const { g, k, p, step } = test
  g.ride()
  step(late ? 0.93 : 0.65, 0, -1, true, fps)
  const inSpeed = g.speed
  step(late ? 0.34 : 0.5, 1, 0, true, fps)
  const coast = g.speed
  assert(coast <= inSpeed + 0.001, 'a coasting turn must not add speed')
  if (pause) step(pause, 0, 0, true, fps)
  step(0.8, 0, -1, true, fps)
  assert(open(p.x, p.z, g.bridge))
  return { ...test, coast, meters: p.x, charge: k.charge }
}
const summary = []
for (const fps of [30, 60, 120]) {
  const a = slide(stock, fps)
  const b = slide(courier, fps)
  assert(b.coast > a.coast + 6)
  assert(b.meters > a.meters + 3)
  assert.equal(b.charge, 3)
  assert(Math.abs(b.p.z - 44) < 2)
  assert.equal(slide(courier, fps, 0.1).charge, 3, 'brief key transition allowed')
  const crash = slide(courier, fps, 0, true)
  assert(crash.charge < 0.5, 'an impact drains the bank')
  const base = field(),
    mod = field(courier)
  for (const t of [base, mod]) {
    t.g.ride()
    t.step(1, 0, -1, true, fps)
  }
  assert(Math.abs(base.g.stamina - mod.g.stamina - 8) < 0.001)
  summary.push({ fps, stockExit: +a.meters.toFixed(2), gyroExit: +b.meters.toFixed(2), straightCost: 8 })
}
console.table(summary)

// The winch pulls along the group's own path. It must not move a parked
// group, reward pushing into a wall, debit city cells or affect date walks.
{
  const standard = field(),
    linked = field(tow)
  for (const t of [standard, linked]) {
    t.g.escort(0)
    t.step(2.8, 0, -1, true)
  }
  assert(standard.g.range > 8 && linked.g.range < 3)
  assert(standard.g.stamina > 40 && linked.g.stamina < 6)
  assert.equal(linked.k.charge, 3)
  assert.equal(cells(linked.p), cells(standard.p))
  console.log(
    '2.8 s sprint, separation',
    standard.g.range.toFixed(2),
    linked.g.range.toFixed(2),
    'stamina',
    standard.g.stamina.toFixed(1),
    linked.g.stamina.toFixed(1)
  )
  const { g, k, step } = linked
  assert.equal(g.pulsePeriod, standard.g.pulsePeriod + 2)
  g.pulse()
  assert(k.mirror > 4)
  g.pulse()
  assert.equal(k.charge, 3, 'no accidental double tap')
  step(1)
  g.pulse()
  assert.equal(k.charge, 0)
  assert.equal(g.cooldown, g.pulsePeriod)
  assert.equal(k.mirror, 4.5, 'replace rather than stack fields')
  const waiting = field(tow)
  waiting.g.escort(0)
  waiting.g.ride()
  waiting.step(1.7, 0, -1, true)
  assert.equal(waiting.k.tow, false)
  assert(waiting.g.range > 6)
  waiting.g.ride()
  waiting.step(0.2, 0, -1, true)
  assert.equal(waiting.k.tow, false, 'return to the group to catch the cable')
  const walk = field(tow)
  walk.g.stroll(1)
  walk.step(0.6, 0, -1, true)
  assert.equal(walk.k.tow, false)
  const stop = field(tow)
  stop.g.escort(0)
  stop.g.trafficFree = () => false
  stop.step(1.2, 0, -1, true)
  assert.equal(stop.k.charge, 0)
}

function evacuate(layout) {
  const start = sites[0],
    end = sites[3]
  const { g, p } = field(layout, pt(start.x, start.z))
  assert.equal(g.nearest(), 0)
  const path = route(p, end, g.bridge, false)
  g.escort(0)
  let i = 0,
    far = 0
  while (p.clock < 25 && p.escort >= 0) {
    while (i < path.length - 1 && dist(path[i], p) < 0.75) i++
    const q = path[i],
      d = dist(q, p)
    if (dist(p, end) > 1.1) g.tick(dt, { x: (q.x - p.x) / d, z: (q.z - p.z) / d, sprint: true })
    else g.tick(dt, idle)
    assert(open(g.tail.x, g.tail.z, false, 0.28), 'tail stayed on the road')
    far = Math.max(far, g.range)
    if (g.nearest() === 3) g.deposit(3)
  }
  assert.equal(p.saved, 1)
  return { time: p.clock, range: far }
}
{
  const a = evacuate(stock),
    b = evacuate(tow)
  assert(b.range < a.range)
  console.log('Shelter to bus', a, b)
}

// One-catch reflection versus immediate stun and a lure that requires motion.
function sentry(layout, at = { x: -19, z: 44 }) {
  // Patrols leave pedestrians alone. Test live lock-on while carrying
  // a delivery or escorting a group, with the same positions and equipment.
  if (at.escort === undefined) at = { ...at, job: 0, seconds: 30 }
  const s = field(layout, at, true)
  s.g.guards = s.g.guards.slice(0, 1)
  return { ...s, d: s.g.guards[0] }
}
{
  const a = sentry(),
    b = sentry([0, 1, 1]),
    c = sentry([0, 2, 1])
  for (const test of [a, b, c]) test.g.pulse()
  assert(a.d.stun > 0 && !b.d.stun && !c.d.stun)
  for (const test of [a, b, c]) {
    test.step(1.1)
    assert.equal(test.p.integrity, 100, 'an uninterrupted warning precedes impact')
    test.step(0.9)
  }
  assert.equal(b.p.integrity, 100)
  assert(b.d.stun > 0 && !b.k.mirror && b.k.charge === 1)
  assert(c.p.integrity < 100, 'stay by the decoy and you are still a target')
  const decoy = sentry([0, 2, 1])
  decoy.g.pulse()
  decoy.step(0.9, 0, 1)
  decoy.step(2.2)
  assert(dist(decoy.d, decoy.k.lure) < 1.3)
  assert(dist(decoy.d, patrol(0, decoy.p.clock)) > 3)
  assert.equal(decoy.k.charge, 1, 'one charge for the first visitor')
  assert.equal(decoy.p.integrity, 100)
  decoy.step(2.6)
  assert.equal(decoy.k.lure, undefined)
}
for (const gap of [4, 8]) {
  const { g, p, k, step } = sentry([0, 1, 1], { x: -19 + gap, z: 44, escort: 1, van: [pt(-19, 44)], waiting: true })
  g.pulse()
  step(2)
  assert.equal(p.integrity === 100, gap <= 6, 'mirror only reaches escorts within six metres')
  assert.equal(k.mirror === 0, gap <= 6)
}

// Below the tide line the shield protects close followers. The companion's
// independent protection still works after this field runs out.
{
  const at = { x: -44, z: 13, below: true }
  const a = field(stock, at),
    b = field(tow, at),
    c = field(stock, at)
  c.g.companionTide = 5.8
  for (const v of [a, b, c]) {
    v.g.pulse()
    v.step(4)
  }
  assert(a.p.integrity < 40)
  assert.equal(b.p.integrity, 100)
  assert.equal(c.p.integrity, 100)
  b.step(1)
  assert(b.p.integrity < 100)
}
{
  const a = field(stock),
    b = field(shade)
  for (const t of [a, b]) {
    t.g.stamina = 10
    t.step(1)
  }
  assert(Math.abs((a.g.stamina - 10) / (b.g.stamina - 10) - 2) < 0.01)
}
for (const clock of [0, 115]) {
  const { p, g, k, step, crew } = field(shade, { clock })
  k.add(3)
  g.pulse()
  step(0.8)
  const before = g.cooldown
  g.pulse()
  assert(k.lure, 'phase preserves a deployed lure')
  assert.equal(g.cooldown, before)
  assert.equal(k.phase, clock ? 4.5 : 2.5)
  assert(k.evade > 0 && k.charge === 0)
  step(0.5)
  assert.equal(k.evade, 0)
  crew.kit = 0
  step(0.1)
  assert(!k.phase && !k.lure && k.code === 0)
  assert.equal(p.integrity, 100)
}

// Fire phase just before the patrol locks on. A lone straggler remains
// reachable by the drone, even while the player is invisible.
for (const gap of [0, 4, 8]) {
  const { g, k, p, d, step } = sentry(shade, { x: -19 + gap, z: 44, escort: 1, van: [pt(-19, 44)], waiting: true })
  k.add(3)
  g.pulse()
  step(0.59)
  assert(d.alert > 0.8)
  g.pulse()
  step(0.65)
  assert.equal(d.pursuit > 0, gap > 6)
  step(0.8)
  assert.equal(d.pursuit, 0, 'a successful pass is followed by a cooldown')
  assert.equal(p.integrity === 100, gap <= 6)
}
// A dry platform is a safe place to park a group and cross alone. A group
// out of range *in water* still takes damage on a diver's behalf.
for (const tail of [0, 15, 20]) {
  const { g, p, step } = field(tow, { x: -44, z: 13, below: true, escort: 1, van: [pt(-44, tail)], waiting: true })
  g.pulse()
  step(2)
  assert.equal(p.integrity === 100, tail !== 20)
}
for (const clock of [0, 115]) {
  const { g, k, p, step } = field(shade, { x: -44, z: 13, below: true, clock })
  k.add(3)
  g.pulse()
  step(0.6)
  const integrity = p.integrity
  assert(integrity < 100, 'a lure does not stop water')
  g.pulse()
  step(2)
  assert.equal(p.integrity, integrity, 'phase protects against the surge')
}
// Duel preset, Red Market. A perfect parry pays two bars while keeping
// the mirror. Spending the third immediately wastes the brief evade.
function duel(tactic, fps) {
  const { g, k, p } = field([0, 1, 2], { x: -14, z: 46 })
  const dt = 1 / fps
  g.tick(dt, { ...idle, attack: true })
  g.pulse()
  let guarded = false,
    phased = false
  for (let i = 0; i < fps * 4; i++) {
    const contact = g.battle.threats.some((q) => q.eta < 0.12)
    if (!phased && k.ready(g) && (tactic === 'early' || (tactic === 'timed' && contact))) {
      g.pulse()
      phased = true
    }
    const guard = tactic !== 'passive' && !guarded && contact
    if (guard) guarded = true
    g.tick(dt, { ...idle, guard })
    if (i === fps && guarded) assert(k.mirror > 0 && k.charge === 2)
  }
  return p.integrity
}
for (const fps of [30, 60, 120]) {
  const passive = duel('passive', fps),
    early = duel('early', fps),
    timed = duel('timed', fps)
  assert(passive < early && early < timed && timed === 100)
  console.log('Red Market, first three hits (' + fps + ' fps)', { passive, early, timed })
}
// The Warden targets the lure for a new windup, never bends a telegraphed
// strike, and no longer opens both pods just because a pulse was used.
function aim(layout) {
  const s = field(layout, { x: -22, z: 14, victory: 7 })
  const { g, step } = s
  g.tick(dt, { ...idle, attack: true })
  assert(g.battle.active)
  g.pulse()
  step(0.15, -1, 0)
  const doors = g.battle.pods.filter((q) => q.open).length
  step(1.15, -1, 0)
  const x = g.battle.boss.x
  step(0.2, 1, 0)
  assert.equal(x, g.battle.boss.x)
  return { x, doors }
}
{
  const normal = aim(stock),
    fake = aim(shade)
  assert(normal.doors > 0 && fake.doors === 0)
  assert(Math.abs(fake.x + 22) < 0.05 && Math.abs(normal.x - fake.x) > 3)
}
for (const layout of [stock, [0, 1, 1], shade]) {
  const { g, p, k } = field(layout, { x: -14, z: 46 })
  const pilot = quayPilot(0.17)
  for (let tick = 0; tick < 1200 && !p.victory; tick++) {
    const input = pilot(g)
    if (input.pulse) g.pulse()
    g.tick(dt, input)
  }
  assert.equal(p.victory, 1)
  if (k.buffer) assert(k.charge >= 2, 'manual parries charge both bank types')
}
console.log(
  'All 27 layouts, legacy profiles, priced gear, motion, escort, lure, reflection, phase and Warden checks passed'
)
