// Compare the negotiated rule set against the original room on identical
// inputs. CONVOY_SEEDS=48 repeats the slower paired calibration.
import assert from 'node:assert/strict'
import { practice } from './dead-air-shoot.mjs'
import { crossingTrial, approachPilot } from './dead-air-shoot-waves.mjs'

const shoot = await practice()
const setup = (count, convoy) => ({ seed: 899, hero: 0, power: 0, level: 0, count, convoy, fx() {} })
const A = 16
const noop = () => {}

// The first warning is answerable once per phase. A delayed press does
// not cancel a hit already applied by sweep(), nor a later repeat.
function warnings(convoy, phase) {
  const { escort: e, response: r } = shoot('run', setup(2, convoy)).view()
  const calls = []
  for (let tick = 1; tick <= 285; tick++) {
    e.sweep(phase, tick, () => calls.push(tick))
    assert.equal(r.step(e, phase, tick, [tick === 77 || tick === 226, false], noop), false)
    assert.equal(Boolean(r.lock), tick >= 17 && tick < 77)
    if (tick === 17) assert.equal(r.lock.delay, 60)
    if (tick === 76) assert.equal(r.lock.delay, 1)
  }
  assert.equal(calls[0], 77)
  assert.equal(calls.at(-1), 285)
  assert.equal(r.cleared, 0)
}

function directions(convoy) {
  const { crew, escort: e, response: r } = shoot('run', setup(3, convoy)).view()
  e.sweep(0, 17, noop)
  r.step(e, 0, 17, [false, false, false], noop)
  const charge = (i) => (crew[i].focus = r.charge(e, i, 32))
  const total = convoy ? 20 : 32
  for (let i = 0; i < total - 1; i++) assert(charge(1) < 32)
  assert.equal(charge(1), 32)
  // Charging once, firing early and trying again never renews the loan.
  for (let i = 0; i < 12; i++) charge(0)
  crew[0].focus = 0
  assert.equal(charge(0), 1)
  for (const lang of ['ru', 'de', 'en']) {
    assert.match(r.cue(e, lang), /P2/)
    assert.equal(r.cue(e, lang, 1), r.cue(e, lang))
    assert.doesNotMatch(r.cue(e, lang, 0), /P2/)
    assert.notEqual(r.cue(e, lang, 0), r.cue(e, lang, 1))
  }
  assert.match(r.cue(e, 'en', 1), /TAP A ONCE/)
  r.lock.delay = total + 2
  assert.match(r.cue(e, 'en', 2), /RELEASE A/)
  r.lock.delay--
  assert.match(r.cue(e, 'en', 2), /STEP ASIDE/)
  r.lock.delay = 1
  assert.match(r.cue(e, 'en', 1), /STEP ASIDE/)
  assert.equal(r.step(e, 0, 18, [false, true, false], noop), true)
  assert.deepEqual(r.takes, [0, 1, 0])
  assert.equal(r.charge(e, 2, 32), 1)
}

// P2 spawns inside the ring. P3 crosses the white rim, then leaves
// before it arms. Legacy rules only checked occupancy at the arm tick.
function crossings(convoy) {
  const { crew, escort: e, response: r } = shoot('fly', setup(3, convoy)).view()
  const x = crew[0].x + 106
  crew[1].x = x
  crew[2].x = x + 21
  for (let tick = 17; tick <= 27; tick++) {
    if (tick === 18) crew[2].x -= 3.2
    if (tick === 19) crew[2].x += 3.2
    e.sweep(0, tick, noop)
    assert.equal(r.step(e, 0, tick, [false, false, false], noop), tick === 27)
  }
  assert.deepEqual(r.takes, convoy ? [0, 0, 1] : [0, 1, 0])
  r.open()
  e.phase(1)
  crew[0].x = 320
  for (let tick = 17; tick <= 76; tick++) {
    e.sweep(1, tick, noop)
    assert.equal(r.step(e, 1, tick, [false, false, false], noop), false)
  }
  assert.match(r.cue(e, 'en', 1), /LEAVE THE RED STRIPE/)
}

function payment(convoy, kind, hp, pilots) {
  const { crew, escort: e } = shoot('fly', setup(3, convoy)).view()
  e.start(1)
  e.barge = { x: 320, y: 41, lane: 320, who: pilots[0], pilots, kind, hp, age: 339, flash: 0, shield: 0 }
  e.team[2].watch = 65
  e.moveEscort([0, 0, 0], [])
  assert.equal(e.returned, 1)
  assert.deepEqual(e.saved, [kind])
  const contract = kind === 'jet' ? 1980 : 1200
  const launch = convoy ? contract / 2 : kind === 'jet' ? 440 : 300
  const participants = new Set([...pilots, 2])
  for (let i = 0; i < 3; i++) {
    const earned = (pilots.includes(i) ? launch / pilots.length : 0) + (i === 2 ? 160 : 0)
    const share = convoy && hp === 2 && participants.has(i) ? contract / 2 / participants.size : 0
    assert.equal(crew[i].score, Math.floor(earned) + share)
    assert(Number.isSafeInteger(crew[i].score))
  }
  assert.equal(e.note.fare, convoy ? (contract * hp) / 2 : undefined)
}

// The final pair arrives less than a second before the lock. An escort
// can stop both, intercept one and pay for one, or take the hull loss.
function finalPair(charge, cell, hp) {
  const {
    crew: [p],
    escort: e,
  } = shoot('fly', setup(1, true)).view()
  e.start(1141)
  e.barge = {
    x: 438,
    y: 123,
    lane: 438,
    who: 0,
    pilots: [0],
    kind: 'jet',
    hp: 2,
    age: 236,
    flash: 0,
    shield: 0,
    cell,
  }
  p.charge = charge
  const follow = () => {
    p.x = e.barge.x
    p.y = e.barge.y + 40
    e.moveEscort([A], [])
  }
  follow()
  assert.equal(e.hunters.length, 2)
  for (let i = 0; i < 90; i++) follow()
  assert.equal(e.barge?.hp ?? 0, hp)
  assert.equal(p.charge, 0)
  assert.equal(e.hunters.length, 0)
  if (!hp) {
    assert.equal(e.returned, 0)
    assert.equal(p.score, 0)
    assert.equal(e.note.kind, 'lost')
  }
}
finalPair(48, 0, 2)
finalPair(24, 1, 2)
finalPair(24, 0, 1)
finalPair(0, 0, 0)

for (const convoy of [undefined, false, true]) {
  for (let phase = 0; phase < 3; phase++) warnings(convoy, phase)
  directions(convoy)
  crossings(convoy)
  for (const kind of ['med', 'jet'])
    for (const hp of [1, 2]) for (const pilots of [[0], [0, 1], [0, 1, 2]]) payment(convoy, kind, hp, pilots)
}

// No editor state: ordinary inputs only, including the delayed second
// press. A player who never releases A still has the old dodge route.
function reply(mode, v, t, i, name) {
  const k = approachPilot(mode, v, t, i, name)
  if (!v.response.lock || !v.crew[i].hp) return k
  return v.crew[i].focus === 32 ? k | A : k & ~A
}
const samples = Number(process.env.CONVOY_SEEDS) || 12
for (const [period, delay] of [
  [12, 4],
  [18, 6],
]) {
  let sent = 0
  for (let i = 0; i < samples; i++) {
    const seed = i === 0 ? 899 : i === 1 ? 42 : 13523 * i
    const profile = { name: 'split', count: 1, period, delay, power: 0 }
    const play = (convoy, pilot) => {
      let game
      const result = crossingTrial(
        (mode, opts) => {
          const instance = shoot(mode, { ...opts, convoy })
          game ??= instance
          return instance
        },
        'run',
        seed,
        profile,
        pilot,
        i === 0
      )
      return { result, sent: game.view().response.takes[0] }
    }
    const baseline = play(undefined, approachPilot)
    assert.deepEqual(play(false, approachPilot), baseline)
    assert.deepEqual(play(true, approachPilot), baseline)
    const warm = play(true, reply)
    assert.equal(warm.result.saved, baseline.result.saved)
    assert(warm.sent <= 3)
    sent += warm.sent
  }
  assert(sent >= 2 * samples, 'A slow pilot must have time for two replies on average')
  console.log('Train, period', period, 'lag', delay, 'replies', sent, 'of', samples * 3)
}

for (const count of [1, 3])
  for (const policy of ['rescue', 'freight']) {
    const profile = { name: policy, count, period: count === 1 ? 12 : 14, delay: 4, power: 0 }
    const play = (convoy) =>
      crossingTrial((mode, o) => shoot(mode, { ...o, convoy }), 'fly', 899, profile, approachPilot, true)
    assert.deepEqual(play(false), play(undefined))
    assert(play(true).saved > 0)
  }
console.log('Convoy fares, signal timing, local and remote prompts, active crossings and deterministic replays passed.')
