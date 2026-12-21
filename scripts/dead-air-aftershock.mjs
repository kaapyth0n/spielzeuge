// Real contacts, including a scripted final blast and a last-tick win.
// The observer is injected only by the practice harness in Node.
import assert from 'node:assert/strict'
import { practice } from './dead-air-shoot.mjs'
import { escortPilot } from './dead-air-shoot-escort.mjs'

const shoot = await practice()
const pause = 144
export function record(mode, count, choice = 0, seed = 899, boost = false, convoy = false) {
  let tick = 0
  const log = []
  const options = { count, hero: 0, power: 0, level: 0, seed, convoy, fx: (key) => log.push([tick, key]) }
  const g = shoot(mode, options)
  const masks = []
  let receipt,
    contact,
    shutter = 0
  const capture = () => JSON.stringify([g.view().crew, g.view().escort.team, g.view().escort.saved])
  for (; tick < 5200 && !g.result; tick++) {
    const view = g.view()
    const plan = view.crew.map((_, i) => escortPilot(mode, view, tick, i, choice))
    const boss = view.drones.find((d) => d.type === 3)
    if (boost && boss && boss.hp <= 4 && boss.hp > 0 && !view.relay) {
      view.crew[0].charge = 100
      view.crew[0].prev = 0
      plan[0] = 32
    }
    masks.push(plan)
    g.tick(plan)
    if (g.shutter) shutter++
    if (boss && boss.hp <= 0 && !receipt) {
      contact = tick
      receipt = capture()
      assert.equal(g.result, undefined)
      if (boost) assert.equal(plan[0], 32)
    }
    if (receipt) {
      assert.equal(capture(), receipt, 'late input or damage changed sealed combat state')
      if (tick < contact + pause) assert.equal(g.result, undefined)
    }
  }
  assert.ok(receipt && g.result?.won, mode + ' ' + count + 'P failed contact at ' + tick)
  assert.equal(tick, contact + pause + 1)
  assert.ok(shutter >= 8)
  assert.deepEqual(
    log
      .filter((x) => x[0] >= contact && ['reactor', 'rupture', 'slag', 'splash', 'taps'].includes(x[1]))
      .map(([k, f]) => [k - contact, f]),
    [
      [0, 'rupture'],
      [10, 'rupture'],
      [21, 'rupture'],
      [35, 'reactor'],
      [63, mode === 'run' ? 'slag' : 'splash'],
      [91, 'taps'],
    ]
  )
  for (const l of ['ru', 'de', 'en']) assert.ok(g.result.transmission[l].length > 7)
  if (!boost) {
    const other = shoot(mode, { ...options, fx: () => {} })
    masks.forEach((v, t) => other.tick(t <= contact ? v : v.map(() => 63)))
    assert.deepEqual(other.result, g.result)
    const logLength = log.length
    for (let i = 0; i < 60; i++) g.tick(masks[0])
    assert.equal(log.length, logLength, 'repeated payoff')
    assert.deepEqual(other.result, g.result)
  }
  return { masks, contact, result: g.result, log }
}

// Time out with a real shield-free Jammer. Set up one contact at the exact
// boundary, after 5040 live updates. No wall clock, RNG or renderer override.
function boundary(mode) {
  const g = shoot(mode, { count: 1, hero: 0, seed: 899, power: 0, level: 0, fx: () => {} })
  const { crew } = g.view()
  for (let n = 0; n < 5040; n++) {
    crew[0].shield = 100
    const v = g.view()
    const b = v.drones.find((d) => d.type === 3)
    const hold = b && v.phase === 2 && !v.relay
    if (hold) v.rays.length = 0
    g.tick([hold ? 0 : escortPilot(mode, v, n, 0)])
    assert.equal(g.result, undefined)
  }
  const v = g.view(),
    b = v.drones.find((d) => d.type === 3)
  assert.equal(v.phase, 2)
  assert.equal(v.relay, undefined)
  b.hp = 1
  crew[0].charge = 100
  crew[0].prev = 0
  if (mode === 'run') v.rays.push({ x: b.x - 9, y: b.y, dx: 9, dy: 0, owner: 0 })
  g.tick(mode === 'fly' ? [32] : [0])
  assert.equal(b.hp, 0)
  for (let n = 0; n < pause; n++) {
    assert.equal(g.result, undefined)
    g.tick([0])
  }
  assert.equal(g.result.won, true)
}

if (process.argv[1]?.endsWith('dead-air-aftershock.mjs')) {
  for (const mode of ['run', 'fly']) {
    for (const n of [1, 2, 3]) {
      const a = record(mode, n)
      console.log(mode, n + 'P', a.contact, a.result.scores, a.result.transmission.en)
    }
    if (mode === 'fly') record(mode, 1, 0, 899, true)
    boundary(mode)
    const lost = shoot(mode, { count: 1, hero: 0, seed: 899, power: 0, level: 0, fx: () => {} })
    let stopped = 0
    for (let n = 0; n < 5200 && !lost.result; n++) {
      lost.tick([0])
      if (!lost.view().crew[0].hp) stopped++
    }
    assert.equal(lost.result.won, false)
    assert.equal(stopped, 55)
  }
  const aid = record('fly', 1, 0).result.transmission
  const cargo = record('fly', 1, 1).result.transmission
  for (const l of ['ru', 'de', 'en']) assert.notEqual(aid[l], cargo[l])
  console.log('Both last hits, time boundaries, simultaneous seats, late input, assist, loss and radio calls passed.')
}
