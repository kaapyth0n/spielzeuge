import { createServer } from 'vite'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

const v = await createServer({
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const load = (name) => v.ssrLoadModule('/src/dead-air/' + name + '.ts')
const { Tide, fresh } = await load('tide')
const { packs } = await load('quay')
const { dist, open, route, sites } = await load('port')
await v.close()

function game(pack, hero = 0, patrol = false, offset = 0) {
  const p = fresh()
  p.x = packs[pack].x
  p.z = packs[pack].z + (pack === 2 ? 3 : pack === 3 ? 0 : -3)
  p.clock = offset
  p.victory = (1 << pack) - 1
  const g = new Tide(p, { hero, cash: 0, xp: 0, gear: [0, 0, 0], relations: [0, 0, 0, 0, 0, 0] }, () => {})
  const events = []
  const tick = g.tick.bind(g)
  g.tick = (dt, input) => {
    tick(dt, input)
    for (const e of g.events) if (e.time === p.clock) events.push(e)
  }
  if (!patrol) g.guards.length = 0
  return { g, p, b: g.battle, events }
}
const stationary = { x: 0, z: 0, sprint: false }
const toward = (p, q, margin = 0) => {
  const d = dist(q, p)
  return d <= margin ? { ...stationary } : { x: (q.x - p.x) / d, z: (q.z - p.z) / d, sprint: false }
}

// Only the public HUD state and controls. A focus pad biases target selection
// toward the nearest upright fighter. Pulses interrupt groups and open pods.
export function quayPilot(delay = 0, mode = 'skill') {
  let attackReady = 0,
    release = 0
  const plan = (g) => {
    const { p, battle: b } = g
    const input = { ...stationary }
    if (!b.active) return { ...input, attack: true }
    const send = (i, heavy = false) => {
      if (p.clock < attackReady) return i
      attackReady = p.clock + (heavy ? 0.71 : 0.32)
      return { ...i, ...(heavy ? { heavy: true } : { attack: true }) }
    }
    const threats = b.threats.filter((q) => q.eta > -0.08).sort((a, b) => a.eta - b.eta)
    if (b.pack === 3) {
      const slam = threats.find((q) => q.kind === 'slam')
      const ring = threats.find((q) => q.kind === 'wave' && q.eta > 0)
      const jump = ring && ring.eta < 0.43 + delay && !g.leap.air
      const pods = b.pods.filter((t) => t.hp > 0).sort((a, b) => dist(p, a) - dist(p, b))
      const q = mode === 'fist' ? undefined : pods[0]
      if (mode === 'skill' && q && !g.cooldown && dist(q, p) < 4) input.pulse = true
      if (slam && dist(p, slam) < slam.radius + 0.47) {
        const away = toward(slam, p)
        if (dist(p, slam) < 0.16) {
          away.x = p.x > -22 ? -1 : 1
          away.z = 0
        }
        if (p.z < 9.3 && away.z < -0.3) {
          away.z = 0.1
          away.x = 1
        }
        return { ...away, guard: slam.eta < 0.34 && dist(slam, p) < 2, jump }
      }
      const wrist = b.boss.vulnerable
      const aim = wrist ? b.boss : q ?? packs[3]
      const walk = { ...toward(p, aim, 1.56), pulse: input.pulse }
      if (jump) return { ...walk, jump }
      if ((wrist || q?.open) && dist(p, aim) < 2.78) return send(walk)
      return walk
    }
    const opponent = b.enemies.filter((a) => a.pack === b.pack && a.hp > 0).sort((a, b) => dist(a, p) - dist(b, p))[0]
    const t = threats[0]
    if (g.guards.some((a) => a.pursuit > 0 && dist(a, p) < g.radius) && !g.cooldown) input.pulse = true
    if (t && t.kind === 'sweep' && t.eta < 0.46 + delay && dist(t, p) < 3.54 && !g.leap.air)
      return { ...input, jump: true }
    if (t && t.eta < 0.16 + delay && t.kind !== 'sweep' && release < p.clock) {
      release = p.clock + 0.51
      return { ...input, guard: true }
    }
    if (t && t.eta < 0.43 + delay && t.kind !== 'sweep' && !g.leap.air) return input
    if (!g.cooldown && (g.stamina < 22 || (b.pack > 0 && p.integrity < 75))) input.pulse = true
    const walk = { ...toward(p, opponent, 1.42), pulse: input.pulse }
    if (dist(opponent, p) > 2.25) return walk
    const heavy = opponent.role === 'wall' && opponent.guard > 0 && !g.leap.air
    return send(walk, heavy)
  }
  const queue = []
  let last = stationary
  return (g) => {
    if (!delay) return plan(g)
    const t = g.p.clock
    const input = plan(g)
    const angle = Math.sin(t * 2.7 + g.crew.hero * 1.72) * 0.32
    const x = input.x * Math.cos(angle) + input.z * Math.sin(angle)
    const z = input.z * Math.cos(angle) - input.x * Math.sin(angle)
    queue.push({ at: t + delay + Math.sin(4.4 * t) * 0.018, input: { ...input, x, z } })
    while (queue.length && queue[0].at <= t) last = queue.shift().input
    return last
  }
}
export function trial(
  pack,
  hero,
  mode = 'skill',
  fps = 60,
  patrol = false,
  offset = 0,
  debug = false,
  delay = 0,
  hp0 = 100,
  stamina = 100
) {
  const { p, g, b, events } = game(pack, hero, patrol, offset)
  const pilot = quayPilot(delay, mode)
  p.integrity = hp0
  g.stamina = stamina
  const n = 1 / fps
  assert(open(p.x, p.z, g.bridge))
  let hp = p.integrity,
    locked = false,
    unlocked = false
  const seen = new Set()
  for (let id = 0; id < fps * 144; id++) {
    const input = ['skill', 'bait', 'fist'].includes(mode)
      ? pilot(g)
      : {
          ...stationary,
          attack: id === 0 || mode === 'hold' || (mode === 'mash' && id % 2 === 0),
          heavy: mode === 'heavy' && id % Math.round(0.8 * fps) === 1,
        }
    const idx = events.length
    if (input.pulse) g.pulse()
    g.tick(n, input)
    if (debug && (events.length !== idx || id % fps === 1)) {
      console.log(
        p.clock.toFixed(2),
        [p.x, p.z].map((x) => x.toFixed(1)),
        p.integrity,
        Math.round(g.stamina),
        b.hero.move,
        b.combo,
        pack === 3
          ? [b.boss.phase, b.boss.hp.toFixed(2), b.pods.map((a) => a.hp)]
          : b.enemies.filter((a) => a.pack === pack).map((a) => a.hp),
        events
          .slice(idx)
          .map((e) => [e.kind, e.key, e.amount].join('_'))
          .join(' ')
      )
    }
    hp = Math.min(hp, p.integrity)
    assert(g.stamina >= 0 && g.stamina <= 100)
    assert(b.boss.hp >= 0 && b.boss.hp <= 1)
    if (b.active && pack === 3) {
      const a = b.boss
      assert(a.x >= -33 && a.x <= -11 && a.z >= 10 && a.z <= 18)
      assert(a.side === 1 ? a.x >= -25 : a.x <= -19)
      if (a.phase === 'recover' && a.progress < 0.65 && a.hp < 0.5) {
        if (a.vulnerable) unlocked = true
        else locked = true
      }
    }
    for (const q of b.threats) {
      assert(q.progress >= 0 && q.progress <= 1 && Number.isFinite(q.eta))
      seen.add(q.kind)
    }
    assert(open(p.x, p.z, g.bridge) || g.leap.elevated)
    for (const a of b.enemies) assert(open(a.x, a.z, g.bridge))
    if (!b.active && events.length) break
  }
  const win = !!(p.victory & (1 << pack))
  assert(!b.active, 'combat did not end')
  assert.equal(events.filter((e) => e.kind === 'start').length, 1)
  assert.equal(events.filter((e) => e.kind === 'win').length, +win)
  assert.equal(g.crew.cash, win ? (pack === 3 ? 410 : 140) : 0)
  assert.equal(g.crew.xp, win ? (pack === 3 ? 720 : 230) : 0)
  assert.equal(b.threats.length, 0)
  assert(b.pods.every((a) => !a.active && !a.open))
  if (win && pack === 3) {
    assert.equal(events.filter((e) => e.kind === 'rage').length, 1)
    assert(seen.has('wave') && seen.has('slam'))
    assert(locked && unlocked, 'phase two needs both fist states')
  }
  return {
    pack,
    hero,
    mode,
    fps,
    patrol,
    win,
    hp: Math.round(hp),
    time: +(p.clock - offset).toFixed(2),
    parry: events.filter((e) => e.kind === 'parry').length,
    hit: events.filter((e) => e.kind === 'hit').length,
    broken: events.filter((e) => e.kind === 'break' && e.key < -1).length,
    end: events.at(-1)?.kind,
  }
}
function features() {
  const dt = 1 / 60
  const tick = (g, n, i = {}) => {
    for (let j = 0; j < n; j++) g.tick(dt, { ...stationary, ...i })
  }
  const keys = { ...stationary, attack: false, heavy: false, guard: false, pulse: false, jump: false }
  // Walk from spawn to the Works, pause next to a fighter, then look
  // directly at him. Neither the route nor the pause is a challenge.
  {
    const { g, b, p, events } = game(0)
    Object.assign(p, fresh())
    for (const [frames, x, z] of [
      [114, 0, -1],
      [210, -1, 0],
      [180, 0, 0],
    ]) {
      for (let j = 0; j < frames; j++) {
        tick(g, 1, { x, z })
        assert(!b.active && !b.provoked && !b.invitesChallenge(g))
      }
    }
    assert.equal(b.near, 0)
    const foe = b.enemies[0]
    assert(dist(p, foe) < 1.4)
    p.bearing = Math.atan2(foe.x - p.x, p.z - foe.z)
    tick(g, 150)
    assert(b.invitesChallenge(g) && !b.provoked && !b.active && !events.length)
    tick(g, 1, { attack: true })
    assert(b.active && b.pack === 0)
  }
  // Deliberately plotting a course, choosing another destination or
  // returning after a rescue restores the normal warning and encounter.
  for (const progress of [{ course: 1 }, { target: 1 }, { saved: 1 }]) {
    const { g, b, p } = game(0)
    Object.assign(p, progress, { x: b.enemies[0].x, z: b.enemies[0].z - 1 })
    tick(g, 65)
    assert(b.invitesChallenge(g) && b.provoked > 0.5 && !b.active)
    tick(g, 48)
    assert(b.active && b.pack === 0)
  }
  // The encounter is optional even when the ordinary navigation path runs
  // through a group. No camp overlaps a destination or the nearest metro.
  for (const [from, to] of [
    [4, 1],
    [4, 21],
    [4, 10],
    [7, 0],
  ]) {
    const { g, b, p, events } = game(0)
    for (const a of b.enemies) assert(sites.every((site) => dist(a, site) > 8))
    p.x = sites[from].x
    p.z = sites[from].z
    for (const q of route(p, sites[to], false)) {
      for (let j = 0; j < 90 && dist(p, q) > 0.45; j++) tick(g, 1, toward(p, q))
    }
    assert(dist(p, sites[to]) < 0.75)
    assert.equal(events.length, 0, 'a passer-by was attacked')
  }
  // No field mutation from inactive combat, no surprise fight while using FM.
  {
    const { g, b, p, events } = game(2)
    p.x = b.enemies.at(-1).x
    p.z = b.enemies.at(-1).z + 0.91
    for (const blocked of [
      { train: 0 },
      { job: 0 },
      { ride: true },
      { escort: 0 },
      { out: 1 },
      { room: 7 },
      { below: true },
    ]) {
      const save = structuredClone(p)
      Object.assign(p, blocked)
      const before = structuredClone(p)
      for (let j = 0; j < 130; j++) b.step(g, dt, { ...keys, attack: j % 2 === 0 })
      assert.deepEqual(p, before)
      assert(!b.active && b.near < 0)
      Object.assign(p, save)
    }
    p.radio.on = true
    const saved = structuredClone(p)
    for (let j = 0; j < 120; j++) b.step(g, dt, keys)
    assert.deepEqual(p, saved)
    assert.equal(b.provoked, 0)
    assert(!events.length && !b.active)
    p.radio.on = false
    tick(g, 98)
    assert(!b.active && b.provoked > 0.88)
    tick(g, 11)
    assert(b.active && b.pack === 2 && b.provoked === 0)
  }
  {
    const { g, b, p, events } = game(3)
    p.victory = 3
    tick(g, 20, { attack: true })
    assert(!b.active && b.near < 0 && !events.length)
    p.victory = 7
    tick(g, 140)
    assert(!b.active && b.near === 3)
    tick(g, 1, { attack: true })
    assert(b.pods.every((a) => a.active && !a.open))
    g.pulse()
    tick(g, 1)
    assert(b.pods.every((a) => a.active && a.open))
    tick(g, 90)
    assert(b.threats.some((q) => q.kind === 'slam'))
    tick(g, 165, { x: 1, sprint: true })
    assert(!b.active && !b.threats.length && !b.pods.some((a) => a.active || a.open))
    assert.equal(p.victory, 7)
    assert.equal(g.crew.cash, 0)
    assert(events.some((e) => e.kind === 'flee'))
    assert.equal(events.filter((e) => e.kind === 'hurt').length, 0)
  }
  {
    const { g, b, p } = game(0)
    const p0 = { x: p.x, z: p.z }
    tick(g, 1, { attack: true })
    g.pulse()
    tick(g, 1)
    assert(b.enemies.filter((a) => a.pack === 0).every((a) => a.move === 'stun'))
    g.trafficFree = (x) => x < p0.x + 0.72
    tick(g, 28, { x: 1, guard: true })
    assert(p.x <= p0.x + 0.72, 'evaded through traffic')
    g.trafficFree = undefined
    tick(g, 1)
    tick(g, 175, { x: 1, sprint: true })
    assert(!b.active && !b.threats.length)
  }
  {
    const { g, p, b, events } = game(0)
    tick(g, 1, { attack: true })
    tick(g, 30)
    assert(b.threats.length)
    tick(g, 29, { guard: true })
    assert(events.some((e) => e.kind === 'block' && e.key === -1))
    assert.equal(p.integrity, 100)
    b.reset()
    assert(!b.active && b.threats.length === 0)
  }
  {
    const { g, b, p, events } = game(0)
    tick(g, 1, { attack: true })
    tick(g, 44)
    tick(g, 1, { guard: true })
    tick(g, 18)
    assert(events.some((e) => e.kind === 'parry'))
    assert.equal(p.integrity, 100)
    assert(b.enemies.some((a) => a.move === 'stun'))
  }
  {
    const { g, p, b, events } = game(0)
    p.x = b.enemies[1].x
    p.z = b.enemies[1].z - 1.6
    tick(g, 1, { heavy: true })
    g.pulse()
    tick(g, 43, { heavy: true })
    assert(b.charge > 0.74)
    tick(g, 15)
    assert(events.some((e) => e.kind === 'charge'))
    assert(events.some((e) => e.kind === 'hit' && e.amount >= 50))
  }
  {
    const { g, b, p, events } = game(0)
    const pilot = quayPilot()
    for (let j = 0; j < 1800 && p.victory === 0; j++) {
      const i = pilot(g)
      if (i.pulse) g.pulse()
      tick(g, 1, i)
    }
    assert.equal(p.victory, 1)
    assert(events.some((e) => e.kind === 'combo'))
    for (let j = 0; j < 230; j++) tick(g, 1, { attack: j % 2 === 0, heavy: j % 3 === 0 })
    assert.equal(events.filter((e) => e.kind === 'win').length, 1)
    assert.equal(g.crew.cash, 140)
    assert(!b.active && !b.threats.length)
  }
}

function suite() {
  features()
  const rows = []
  for (let pack = 0; pack < 4; pack++) {
    for (let hero = 0; hero < 3; hero++) {
      for (const mode of ['idle', 'hold', 'mash', 'heavy']) rows.push(trial(pack, hero, mode))
      for (const fps of [20, 30, 45, 60, 90, 120, 144])
        for (const patrol of [false, true]) {
          const r = trial(pack, hero, 'skill', fps, patrol)
          assert(r.win, JSON.stringify(r))
          rows.push(r)
        }
    }
  }
  assert(!rows.some((r) => r.mode === 'idle' && r.win))
  assert(rows.filter((r) => r.mode === 'hold' && r.win).length <= 1)
  assert(rows.filter((r) => r.mode === 'mash' && r.win).length <= 2)
  assert(!rows.some((r) => r.mode === 'heavy' && r.pack >= 2 && r.win))
  // Both indirect strategies must work with a depleted pulse. Luring a slam
  // onto a closed pod opens it. Ignoring the pods prolongs the duel.
  for (const hero of [0, 1, 2]) {
    const bait = trial(3, hero, 'bait'),
      fist = trial(3, hero, 'fist')
    assert(bait.win && fist.win)
    assert.equal(bait.broken, 2)
    assert.equal(fist.broken, 0)
    assert(bait.time < fist.time)
  }
  const results = []
  for (let pack = 0; pack < 4; pack++) {
    const tests = []
    for (const hero of [0, 1, 2])
      for (const fps of [30, 60, 90])
        for (const delay of [0.18, 0.22, 0.26])
          for (const offset of [1, 28, 47]) {
            tests.push(
              trial(
                pack,
                hero,
                'skill',
                fps,
                true,
                offset,
                false,
                delay,
                offset === 47 ? 62 : 85,
                offset === 1 ? 22 : 47
              )
            )
          }
    const wins = tests.filter((r) => r.win)
    assert(wins.length >= tests.length * 0.58, packs[pack].name.en + ' delayed controls')
    const rounds = rows.filter((r) => r.pack === pack)
    results.push({
      arena: packs[pack].name.en,
      held: rounds.filter((r) => r.mode === 'hold' && r.win).length + '/3',
      mash: rounds.filter((r) => r.mode === 'mash' && r.win).length + '/3',
      heavy: rounds.filter((r) => r.mode === 'heavy' && r.win).length + '/3',
      reactive: rounds.filter((r) => r.mode === 'skill' && r.win).length + '/42',
      delayed: wins.length + '/' + tests.length,
      medianSeconds: wins.map((r) => r.time).sort((a, b) => a - b)[Math.floor(wins.length / 2)],
    })
  }
  console.table(results)
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  if (process.argv.length > 2)
    console.log(
      trial(
        +process.argv[2],
        +process.argv[3] || 0,
        process.argv[4] || 'skill',
        +process.argv[5] || 60,
        process.argv[6] === 'yes',
        0,
        true,
        +process.argv[7] || 0,
        +process.argv[8] || 100,
        +process.argv[9] || 100
      )
    )
  else suite()
}
