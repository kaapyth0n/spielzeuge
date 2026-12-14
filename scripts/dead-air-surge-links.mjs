import { createServer } from 'vite'
import { pathToFileURL } from 'node:url'
import { pilot } from './dead-air-surge-pilot.mjs'
import assert from 'node:assert/strict'
const C = 64
// A pilot may follow the amber side circuit, ask for a rescue and
// volunteer a sprint charge. All other steering, A and B come from
// the previous public navigation pilot. Observation remains exact.
export function volunteer(
  s,
  model,
  radio,
  { route = false, assist = false, slow = false, delay = 15, drops = 0, all = false, weak = false } = {}
) {
  const assignment = (s, p) => {
    const l = route && radio.currentLamp(s, p)
    if (l && Math.hypot(p.x - l.x, p.z - l.z) < 24) return l
    return model.assignment(s, p)
  }
  const guide = pilot(s, { ...model, assignment }, all ? 'clear' : 'normal', false, delay, slow ? 0.37 : 0.11)
  const taps = s.runners.map(() => 0)
  let n = s.seed ^ 714
  const coin = () => {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0
    return n / 4294967296
  }
  return () => {
    const keys = guide()
    const drop = coin() < drops
    for (const p of s.runners) {
      const i = p.id
      if (weak && i === 0) keys[i] &= ~32
      if (drop) keys[i] &= 15
      if (!assist || s.runners.length === 1) continue
      if (s.tick % delay === 0) {
        const need = radio.incoming(s, p)
        const charity = need && !p.down && p.energy >= 40
        const family = s.groups[s.drivers[i].convoy]
        const threat =
          p.down ||
          family?.panic > 0.39 ||
          p.life <= 48 ||
          ((p.cooldown > 1.3 || (weak && i === 0)) && s.drones.some((h) => h.mark === i))
        if (charity || (!p.shell && !p.voted && threat && !s.drivers[i].ping)) taps[i] = 5
      }
      if (taps[i]) {
        keys[i] |= C
        taps[i]--
      }
    }
    return keys
  }
}
export function sortie(s, model, radio, options = {}) {
  const plan = volunteer(s, model, radio, options)
  const replay = options.record ? [] : undefined
  let losses = 0,
    hits = 0,
    down = 0
  const prev = s.runners.map(() => 0)
  let frame
  for (let t = 0; t < s.duration * 60 && !s.extracted; t++) {
    const requested = plan()
    if (t % (options.packet || 1) === 0) frame = requested
    const keys = frame
    if (replay) replay.push(keys)
    model.stepSurge(s, keys)
    for (const [i, p] of s.runners.entries()) {
      if (p.down === 8) down++
      if (p.hurt === 0.5) hits++
      if (prev[i] && s.drivers[i].convoy === -1 && !s.groups[prev[i] - 1].saved) losses++
      prev[i] = s.drivers[i].convoy + 1
    }
  }
  const count = (f) => s.net.radios.reduce((v, r) => v + r[f], 0)
  const stats = {
    won: +s.extracted,
    people: s.total,
    seconds: s.clock,
    hits,
    down,
    losses,
    lamps: radio.litCount(s),
    byAlly: s.net.lamps.filter((l) => l.on && !(l.hands & (1 << l.leader))).length,
    replies: count('favours'),
    points: s.runners.reduce((v, p) => v + p.points, 0),
  }
  return { replay, stats }
}
export function runs(model, radio, n = 12) {
  const report = []
  for (const count of [1, 2, 3]) {
    for (const [how, settings] of [
      ['direct', {}],
      ['detour', { route: true }],
      ['extra', { all: true, route: true }],
      ['rush', { team: true }],
      ...(count > 1
        ? [
            ['shaky', { weak: true, delay: 18, drops: 0.06 }],
            ['aid', { weak: true, delay: 18, drops: 0.06, assist: true }],
            ['storm', { team: true, weak: true, delay: 18, drops: 0.06 }],
            ['radio', { team: true, weak: true, delay: 18, drops: 0.06, assist: true }],
            ['wobble', { team: true, slow: true, delay: 21, drops: 0.125, assist: true }],
          ]
        : []),
    ]) {
      const sample = []
      for (let i = 0; i < n; i++) {
        const s = model.makeSurge(count, 8927 + i * 1291, !!settings.team)
        const shadow = !i ? structuredClone(s) : null
        const { replay, stats } = sortie(s, model, radio, { ...settings, record: !i })
        if (shadow) {
          for (const keys of replay) model.stepSurge(shadow, keys)
          assert.deepEqual(s, shadow)
        }
        assert.equal(
          s.total,
          s.groups.filter((g) => g.saved).reduce((a, b) => a + b.size, 0)
        )
        assert.ok(s.runners.every((p) => Number.isSafeInteger(p.points) && p.energy >= 0 && p.energy <= 100))
        sample.push(stats)
      }
      const row = { count, how }
      for (const name of Object.keys(sample[0]))
        row[name] = +(sample.reduce((t, v) => t + v[name], 0) / (name === 'won' ? 1 : n)).toFixed(2)
      report.push(row)
    }
  }
  console.table(report)
  return report
}
export function proveLinks(model, radio, port) {
  const { makeSurge, stepSurge } = model
  const { dist, open } = port
  const advance = (s, keys, n = 1) => {
    for (let i = 0; i < n; ++i) stepSurge(s, keys)
  }
  const send = (s, ids, n = 4) => {
    const keys = s.runners.map((p) => (ids.includes(p.id) ? C : 0))
    advance(s, keys, n)
    advance(s, [])
  }
  const cases = new Set()
  for (let i = 0; i < 512; i++) {
    const s = makeSurge(3, i * 2132 + 101)
    const { lamps } = s.net
    assert.equal(new Set(lamps.map((l) => l.family)).size, 3)
    for (const lamp of lamps) {
      const f = s.groups[lamp.family]
      cases.add([f.x, f.z, lamp.x, lamp.z].join(' '))
      assert.ok(open(lamp.x, lamp.z, true, 1.3) && dist(f, lamp) > 6 && model.straight(f, lamp))
    }
  }
  assert.ok(cases.size > 80)
  for (const target of [0, 1, 2]) {
    const s = makeSurge(3, 43)
    const donors = s.runners.filter((p) => p.id !== target)
    const who = s.runners[target]
    who.down = 8
    who.life = 0
    send(s, [target])
    advance(s, [], 18)
    for (const p of donors) assert.equal(radio.incoming(s, p), who)
    const ids = donors.map((d) => d.id)
    send(s, ids, 24)
    assert.equal(who.life, 0, 'map cannot spend a charge')
    send(s, ids)
    for (const helper of donors) {
      assert.equal(helper.revives, 1)
      assert.equal(helper.energy, 84.5)
      assert.equal(helper.points, 130)
      assert.equal(helper.cooldown, 0)
    }
    assert.ok(who.life === 65 && who.shell >= 3 && who.down === 0)
    assert.ok(!radio.requesting(s, who))
  }
  {
    const s = makeSurge(2, 89)
    send(s, [0, 1])
    advance(s, [], 19)
    send(s, [0, 1])
    assert.deepEqual(
      s.runners.map((p) => p.energy),
      [100, 100],
      'reciprocal charges settle simultaneously'
    )
    assert.deepEqual(
      s.runners.map((p) => p.points),
      [0, 0],
      'repeated empty calls do not grant score'
    )
  }
  {
    const s = makeSurge(2, 891)
    const [caller, helper] = s.runners
    helper.x = -44
    helper.z = 44
    send(s, [0])
    advance(s, [], 16)
    advance(s, [0, 32])
    assert.ok(helper.shell > 0 && helper.cooldown > 4 && !caller.shell, 'local B never answers a call')
    helper.energy = 2
    send(s, [1])
    assert.equal(radio.receipt(s, helper).kind, 'spent')
    assert.equal(caller.shell, 0)
    advance(s, [], 367)
    assert.ok(!radio.requesting(s, caller))
  }
  {
    const s = makeSurge(2, 44)
    s.total = s.goal
    s.lit = 3
    const [p, q] = s.runners
    q.x = 3
    q.z = 46
    advance(s, [0, 16], 58)
    assert.ok(q.voted && !s.extracted)
    p.down = 8
    p.life = 0
    send(s, [0])
    advance(s, [], 19)
    send(s, [1])
    assert.ok(p.life > 0 && q.voted && q.energy === 69, 'help from 07')
    advance(s, [0, 32])
    assert.ok(!q.voted, 'B still steps off the bus')
  }
  {
    const s = makeSurge(1, 43)
    const p = s.runners[0]
    const q = s.stations[0]
    p.x = q.x
    p.z = q.z
    advance(s, [16], 74)
    const charge = p.charge
    advance(s, [0])
    assert.ok(p.charge < charge && p.charge > 0.84 && !s.lit, 'brief releases retain some progress')
    advance(s, [0], 38)
    assert.ok(p.charge === 0 && !s.lit, 'a release cannot finish')
    advance(s, [16], 46)
    p.x = 0
    p.z = 62
    advance(s, [16])
    assert.equal(p.charge, 0, 'leaving clears the action')
  }
  // A caller can keep leading while two other runners close the circuit.
  for (const id of [0, 1, 2]) {
    const s = makeSurge(3, 42),
      [owner, a, b] = s.runners
    const lamp = s.net.lamps[id],
      family = s.groups[lamp.family]
    owner.x = family.x
    owner.z = family.z
    for (const p of [a, b]) {
      p.x = lamp.x
      p.z = lamp.z
    }
    advance(s, [])
    assert.equal(s.drivers[0].convoy, family.id)
    assert.equal(lamp.hands, 6)
    assert.ok(lamp.on)
    assert.equal(s.lit, 0, 'lamps are optional, not substitute stations')
    assert.deepEqual(
      s.runners.map((p) => p.points),
      [260, 180, 180]
    )
    assert.equal(radio.litCount(s), 1)
    assert.ok(radio.litStreet(s, a))
    advance(s, [], 12)
    assert.deepEqual(
      s.runners.map((p) => p.points),
      [260, 180, 180]
    )
    const controlled = structuredClone(s)
    for (const run of [s, controlled]) {
      const target = run.runners[1]
      target.shell = 0
      Object.assign(run.drones[2], { warn: 0.001, stun: 0, hit: { x: target.x, z: target.z } })
    }
    controlled.net.lamps[id].on = 0
    // The control leaves everyone in place, but the socket belongs to another group.
    controlled.net.lamps[id].family = 0
    advance(s, [])
    advance(controlled, [])
    assert.equal(a.life, 100)
    assert.ok(controlled.runners[1].life < 100)
  }
  {
    const s = makeSurge(1, 431)
    const p = s.runners[0]
    s.total = s.goal
    s.lit = 1
    p.x = 2
    p.z = 46
    advance(s, [16], 58)
    assert.ok(s.extracted)
    const shot = structuredClone(s)
    const closing = model.departure(s)
    for (let i = 1; i <= 150; i++) assert.equal(model.stepDeparture(closing), i === 150)
    assert.deepEqual(s, shot, 'presentation cannot affect the receipt')
    assert.ok(dist(closing.bus, s.bus) > 9)
  }
  {
    const s = makeSurge(3, 14, true)
    advance(s, [], s.duration * 60)
    assert.equal(s.extracted, false)
    const shot = structuredClone(s)
    const closing = model.departure(s)
    for (let i = 1; i <= 84; i++) assert.equal(model.stepDeparture(closing), i === 84)
    assert.equal(closing.bus.speed, 0)
    assert.deepEqual(s, shot, 'losing cannot trigger a late rescue')
  }
  // The relay sends one mask for two simulation ticks. The experiment
  // checks that call/reply edges survive that quantisation and that
  // clients joining the same seed from scratch get identical receipts.
  for (const count of [2, 3]) {
    const s = makeSurge(count, 8927)
    const { stats, replay } = sortie(s, model, radio, {
      record: true,
      packet: 2,
      route: true,
      assist: true,
      delay: 18,
      weak: true,
      drops: 0.06,
    })
    const peers = Array.from({ length: count }, () => makeSurge(count, 8927))
    for (let i = 0; i < replay.length; i += 2) {
      const packet = JSON.parse(JSON.stringify(replay[i]))
      for (const peer of peers) advance(peer, packet, 2)
    }
    for (const peer of peers) assert.deepEqual(peer, s)
    assert.ok(stats.won && stats.replies && stats.lamps)
    console.log(
      'Paired packets',
      count,
      stats.replies,
      'replies,',
      stats.lamps,
      'lights,',
      stats.people,
      'saved in',
      stats.seconds.toFixed(2)
    )
  }
  console.log(
    'Checked',
    cases.size,
    'route pairs, requests, split costs, true street protection, release grace and unchanged final clock'
  )
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const app = await createServer({
    configFile: false,
    optimizeDeps: { noDiscovery: true },
    logLevel: 'error',
    server: { middlewareMode: true, ws: false, watch: null, hmr: false },
  })
  try {
    const model = await app.ssrLoadModule('/src/dead-air/surge-sim.ts')
    const radio = await app.ssrLoadModule('/src/dead-air/surge-links.ts')
    const port = await app.ssrLoadModule('/src/dead-air/port.ts')
    proveLinks(model, radio, port)
    const n = Math.max(1, Math.floor(Number(process.env.SHIFT_SEEDS) || 12))
    assert.ok(Number.isSafeInteger(n))
    const report = runs(model, radio, n)
    for (const count of [1, 2, 3]) {
      const at = (how) => report.find((q) => q.count === count && q.how === how)
      assert.ok(at('direct').won >= n * 0.8 && at('detour').won >= n * 0.8)
      if (n >= 8) {
        assert.ok(at('detour').lamps > at('direct').lamps + 0.6, 'following lights changes the route')
        if (count > 1) assert.ok(at('aid').replies > 1 && at('aid').losses < at('shaky').losses)
      }
    }
  } finally {
    await app.close()
  }
}
