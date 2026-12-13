import { createServer } from 'vite'
import assert from 'node:assert/strict'
const server = await createServer({
  configFile: false,
  optimizeDeps: { entries: ['dead-air/index.html'] },
  cacheDir: 'tmp/dead-air/stride-landing',
  logLevel: 'error',
  server: { middlewareMode: true, ws: false, watch: null, hmr: false },
})
let Tide, fresh, open, roofs, gaps, readPort, PORT_SAVE
try {
  ;({ Tide, fresh, readPort, PORT_SAVE } = await server.ssrLoadModule('/src/dead-air/tide.ts'))
  ;({ open } = await server.ssrLoadModule('/src/dead-air/port.ts'))
  ;({ gaps } = await server.ssrLoadModule('/src/dead-air/port-leap.ts'))
  ;({ roofs } = await server.ssrLoadModule('/src/dead-air/loft-plan.ts'))
} finally {
  await server.close()
}
function game(x, z, roof) {
  const p = Object.assign(fresh(), { x, z, clock: 22, bearing: 0, yaw: Math.PI })
  if (roof) Object.assign(p.loft, { deck: roof.id, x: roof.x, z: roof.z })
  return new Tide(p, { hero: 0, cash: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) }, () => {})
}
const rates = [20, 24, 25, 30, 40, 45, 48, 50, 59, 60, 72, 75, 80, 90, 100, 120, 144, 165, 240]
let pairs = 0,
  maxLoss = 0
const ranges = []
for (const fps of rates) {
  // Same stick on the same road. No loss of stride on the last descending
  // substep, even when the vertical solver briefly overshoots the road.
  for (const [speed, sprint] of [
    [0.33, false],
    [1, false],
    [1, true],
  ])
    for (const direction of [1, -1]) {
      const a = game(0, 54),
        b = game(0, 54)
      const start = Math.floor(fps * 1.1)
      let air = false,
        landed = false,
        at,
        peak = 0
      for (let frame = 0; frame < fps * 2.35; frame++) {
        for (let left = 1 / fps; left > 1e-9; left -= 1 / 60) {
          const dt = Math.min(left, 1 / 60)
          const key = { x: 0, z: speed * direction, sprint }
          if (frame === start && at === undefined) at = a.p.z
          a.tick(dt, { ...key, jump: frame === start })
          peak = Math.max(peak, a.leap.y)
          b.tick(dt, key)
          if (a.leap.air) air = true
          if (air && !landed && !a.leap.air) {
            landed = true
            const distance = (a.p.z - at) * direction
            assert(peak > 1.7 && peak < 1.83, 'jump height at ' + fps)
            if (sprint) {
              assert(distance > 5.7 && distance < 6.02, 'unexpected sprint distance at ' + fps)
              if (direction === 1) ranges.push({ fps, m: +distance.toFixed(3), peak: +peak.toFixed(3) })
            }
          }
          if (frame >= start) {
            maxLoss = Math.max(maxLoss, Math.abs(a.p.z - b.p.z))
            assert(Math.abs(a.speed - b.speed) < 0.001, 'landing changed speed at ' + fps + ' fps')
            assert(Math.abs(a.p.z - b.p.z) < 0.001, 'landing changed range at ' + fps + ' fps')
          }
        }
      }
      assert(landed && !a.leap.air && a.leap.y === 0)
      pairs++
    }
  for (const sign of [-1, 1]) {
    // Miss the first float. A submerged runner pressing back against the
    // bank must be pulled to the last safe point instead of climbing air.
    const g = game(26.4, 8.34 * sign)
    let dipped = false,
      returned = false
    for (let frame = 0; frame < fps * 2 && !returned; frame++) {
      for (let left = 1 / fps; left > 1e-9; left -= 1 / 60) {
        g.tick(Math.min(left, 1 / 60), { x: 0, z: -sign * (dipped ? -1 : 0.32), sprint: dipped, jump: frame === 0 })
        if (g.leap.y < -0.01) dipped = true
        if (dipped && Math.abs(g.p.z) >= 7.88) {
          assert.equal(g.p.z, 8.34 * sign)
          assert(g.grace > 1 && g.leap.lane < 0)
          returned = true
          break
        }
      }
    }
    assert(dipped && returned, 'miss was not rescued at ' + fps)
  }
}
console.table(ranges)
console.log('Maximum loss against control trajectory in mm', maxLoss * 1000)
console.log(pairs + ' matched straight trajectories and ' + rates.length * 2 + ' rescues at both banks')
// Jump onto a parked car, then step off. No retrigger while holding jump.
for (const fps of [30, 60, 120]) {
  const g = game(55, 46.6)
  let air = false,
    top = false,
    off = false
  for (let i = 0; i < fps * 2.2; i++)
    for (let left = 1 / fps; left > 1e-9; left -= 1 / 60) {
      const dt = Math.min(left, 1 / 60)
      g.tick(dt, { x: 0, z: top ? -1 : 1, sprint: false, jump: i >= Math.floor(fps * 0.16) })
      if (g.leap.air) air = true
      if (air && !g.leap.air && g.leap.y > 1) top = true
      if (top && g.leap.air) off = true
    }
  assert(top && off && !g.leap.air && g.leap.y === 0, 'parked vehicle at ' + fps)
}
for (const roof of roofs) {
  const g = game(0, 54, roof)
  assert.equal(g.loft.roof, roof.id)
  let launched = false
  for (let i = 0; i < 60 * 15; i++) {
    g.tick(1 / 60, { x: 0, z: launched ? 0 : 1, sprint: !launched })
    if (g.loft.gliding) launched = true
    if (launched && !g.loft.gliding) break
  }
  assert(launched)
  assert(g.loft.roof >= 0 || (!g.loft.active && open(g.p.x, g.p.z, g.bridge)))
}
console.log('Parkour from a parked vehicle at 30, 60 and 120 fps, step off all ' + roofs.length + ' roofs')

// A wider takeoff corridor than the HUD radius used to produce an
// invisible floor in mid-channel. Check every accessible strip, both ways.
let banks = 0
for (const gap of gaps)
  for (const sign of [-1, 1]) {
    const z = 8.33 * sign
    for (const offset of [4.9, 5.25, 5.9, 6.42, 6.51, -5.7]) {
      const x = gap.x + offset
      if (!open(x, z, true)) continue
      const g = game(x, z)
      let rescued = false
      for (let n = 0; n < 140; n++) {
        g.tick(1 / 60, { x: 0, z: -sign * (n > 72 ? -1 : 0.58), sprint: false, jump: n === 0 })
        if (g.grace > 1.3) rescued = true
        const checkpoint = g.leap.saved(g.p)
        assert(open(checkpoint.x, checkpoint.z, g.bridge), 'Invalid jump checkpoint')
        if (!g.leap.air && g.leap.deck < 0) assert(open(g.p.x, g.p.z, g.bridge), 'Landed on water at ' + x)
      }
      assert.equal(rescued, Math.abs(offset) < 6.5)
      assert(g.p.z * sign > 10, 'Unable to move after a miss at ' + x)
      banks++
    }
  }
assert(banks >= 12)
console.log(banks + ' positions at the edges of crossing lanes returned to a walkable shore')

// A real pre-fix position could previously fail the readPort validity
// check and discard the whole history. Only the coordinates may differ.
const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
let legacy = 0
try {
  const sample = Object.assign(fresh(), {
    x: 0,
    z: 58,
    clock: 406.1,
    yaw: 0.7,
    bearing: -1.3,
    memories: 251,
    answers: 68,
    heard: 531,
    found: 28,
    power: 39,
    cleared: 2047,
    saved: 15,
    packages: 6,
    ending: 2,
    target: 7,
    integrity: 70,
    drained: true,
    jams: 3,
    reserve: 6,
    known: 571,
    best: 44,
    moves: 1,
    entered: 12,
    wired: 2,
    keepsakes: 3,
    props: 7,
    berth: 2,
    course: 5,
    victory: 15,
    ferries: 5,
    trainUsed: true,
  })
  Object.assign(sample.radio, { bus: 1, relay: 2, vera: 2, clues: 4095, round: 2, seen: 15, patch: 4, freq: 910 })
  Object.assign(sample.loft, { quests: 7, visits: 207, rings: 53, beacons: 10, clean: 5, mail: 3 })
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: (key) => (key === PORT_SAVE ? JSON.stringify(sample) : null) },
  })
  // The R13 migration recovers the first tape, delivers old heard calls to
  // the diary and reconnects the three relay boxes. No other history changes.
  const converted = readPort()
  sample.inbox = sample.heard
  sample.wired |= 112
  sample.airwaves.tapes.push({
    mode: 2,
    lead: 0,
    backing: 0,
    groups: 7,
    landing: 0,
    berth: 0,
    cue: 0,
    offsets: [2, 5, 1],
    sprig: false,
    trust: false,
    vera: 0,
    legacy: true,
  })
  assert.deepEqual(converted, sample)
  assert.deepEqual(readPort(), sample, 'The same migration must be idempotent')
  for (const gap of gaps)
    for (const sign of [-1, 1])
      for (const offset of [-6.48, -5.3, 5.25, 5.9, 6.42]) {
        sample.x = gap.x + offset
        sample.z = sign * 6.36
        const saved = readPort()
        assert(open(saved.x, saved.z, !!(sample.power & 32)))
        assert(saved.z * sign > 7.88 && Math.abs(saved.x - gap.x) < 6.5)
        assert.deepEqual({ ...saved, x: sample.x, z: sample.z }, sample)
        legacy++
      }
  sample.x = 27.9
  sample.z = 8.02
  assert.deepEqual(readPort(), sample, 'A safe shore checkpoint must not move')
  sample.z = 6.36
  sample.x = 26.2
  assert.deepEqual(readPort(), fresh(), 'Unknown invalid checkpoints still use the standard validator')
} finally {
  if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
  else delete globalThis.localStorage
}
console.log(legacy + ' pre-fix checkpoints kept all progress on moving to the nearest bank')
