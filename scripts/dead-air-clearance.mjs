// Measure the projected *rendered* geometry from the axle pose in world
// metres. This intentionally does not import the game's collision solver.
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { createServer } from 'vite'
import { pilot } from './dead-air-races.mjs'
const server = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false, watch: null, ws: false },
})
const load = (f) => server.ssrLoadModule('/src/dead-air/' + f + '.ts')
const { races } = await load('races'),
  { roadFrame } = await load('viaduct-course')
const { Stripe } = await load('race-flag')
const { paintTrade } = await load('race-switch')
await server.close()
const box = [
  [-3.65, 1.036],
  [-3.65, 1.046],
  [-3.65, 1.036],
  [-3.65, 1.057],
  [-3.755, 1.133],
  [-3.65, 1.036],
]
export function body(r, p) {
  const [nose, tail] = box[p.chassis]
  const m = roadFrame(r, p.s).elements
  const turn = p.heading ?? p.vx * 4.85 + p.swing + (p.drift ? p.vx * 4.7 : 0)
  const a = Math.cos(turn),
    b = Math.sin(turn)
  const x = m[12] + m[0] * p.x * 6.3 + m[4] * p.flight,
    z = m[14] + m[2] * p.x * 6.3 + m[6] * p.flight
  const cx = m[0] * a + m[8] * b,
    cz = m[2] * a + m[10] * b
  const pitch = Math.cos(p.pitch)
  const sx = (-m[0] * b + m[8] * a) * pitch - m[4] * Math.sin(p.pitch),
    sz = (-m[2] * b + m[10] * a) * pitch - m[6] * Math.sin(p.pitch)
  const mid = (nose + tail) * 0.5
  return { x: x + mid * sx, z: z + mid * sz, front: [sx, sz], side: [cx, cz], length: (tail - nose) * 0.5 }
}
export function separation(a, b) {
  let best = -Infinity
  for (const [x, z] of [a.side, a.front, b.side, b.front]) {
    let gap = Math.abs((b.x - a.x) * x + (b.z - a.z) * z)
    for (const body of [a, b])
      gap -=
        Math.abs(x * body.side[0] + z * body.side[1]) * 1.324 +
        Math.abs(x * body.front[0] + z * body.front[1]) * body.length
    best = Math.max(best, gap)
  }
  return best
}
function snapshot(r) {
  return r.cars.map(({ s, x, v, heading, contact, arrived, flight }) =>
    [s, x, v, heading || 0, contact, arrived ?? -1, flight].map((n) => Math.round(n * 1000) / 1000)
  )
}
function run(mode, seed, count = 3) {
  const g = races('drive', { count, level: 0, power: 0, hero: 0, seed, league: seed % 2 === 0, fx() {} })
  const r = g.race
  const keys = Array(count).fill(0)
  let worst = 2,
    sideMax = 0,
    sMin = 100,
    worstAfter = 2,
    over = 0,
    jump = 0,
    after = 0,
    bumps = 0,
    sides,
    record,
    pairs = 0,
    ticks = 0,
    rail = 0,
    reverse = 0
  while (!g.result && r.t < 5700) {
    for (let id = 0; id < count; id++) {
      const p = r.cars[id]
      if (mode === 'traffic' && r.t % [6, 12, 16][id] === 0) keys[id] = pilot(g, id)
      if (mode === 'pinch') keys[id] = (id === 1 ? 2 : id === 2 ? 1 : 0) | (r.t % 160 < (id === 2 ? 79 : 64) ? 16 : 0)
      if (mode === 'weave') keys[id] = ((r.t + 31 * id) % 101 < 49 ? 1 : 2) | ((r.t + 83 * id) % 126 < 74 ? 16 : 0)
      if (mode === 'pile' && r.t % 12 === 0) keys[id] = pilot(g, id)
      if (mode === 'pile' && p.x > -0.6 && p.x < 0.6 && id === 0 && r.t % 403 < 65) keys[id] = 32
    }
    const before = r.cars.map((p) => [p.s, p.x])
    g.tick(keys)
    ticks++
    for (const p of r.cars) {
      if (p.contact === 27) bumps++
      const d = Math.abs(before[p.id][1] - p.x) * 6.3
      if (d > sideMax) {
        sideMax = d
        if (sideMax > 0.34) sides = [seed, r.t, p.id, before[p.id], snapshot(r)]
      }
      if (d > 0.34) jump++
      const ds = p.s - before[p.id][0]
      if (p.arrived === undefined) sMin = Math.min(sMin, ds)
      if (ds < -0.002) reverse++
      if (p.flight < 0.12) {
        const yaw = p.heading ?? p.vx * 4.85
        const w = 1.324 * Math.cos(yaw)
        const reach = p.x * 6.3
        for (const z of box[p.chassis]) rail = Math.max(rail, Math.abs(reach - z * Math.sin(yaw)) + w - 6.72)
      }
      for (const q of r.cars) {
        if (q.id >= p.id || Math.abs(q.s - p.s) > 7.1 || Math.abs(q.flight - p.flight) > 1.86) continue
        const gap = separation(body(r, p), body(r, q))
        pairs++
        if (gap < worst) {
          worst = gap
          if (gap < 0) record = [seed, r.t, p.id, q.id, snapshot(r)]
        }
        if (gap < -0.001) over++
        if (p.arrived !== undefined || q.arrived !== undefined) {
          worstAfter = Math.min(worstAfter, gap)
          if (gap < -0.001) after++
        }
      }
    }
  }
  return { worst, worstAfter, sideMax, jump, sMin, over, after, bumps, record, sides, pairs, ticks, rail, reverse }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const modes = ['traffic', 'pinch', 'weave', 'pile']
  for (const mode of modes) {
    const tests = Array.from({ length: Number(process.env.N ?? 8) }, (_, i) => run(mode, 4120 + 7915 * i))
    const min = (k) => Math.min(...tests.map((t) => t[k]))
    const max = (k) => Math.max(...tests.map((t) => t[k]))
    const sum = (k) => tests.reduce((n, t) => n + t[k], 0)
    console.log(
      mode,
      JSON.stringify({
        ticks: sum('ticks'),
        pairs: sum('pairs'),
        over: sum('over'),
        after: sum('after'),
        bumps: sum('bumps'),
        reverse: sum('reverse'),
        jump: sum('jump'),
        side: max('sideMax'),
        gap: min('worst'),
        finish: min('worstAfter'),
        rail: max('rail'),
      })
    )
    for (const [k, target, f] of [
      ['record', min('worst'), 'worst'],
      ['sides', max('sideMax'), 'sideMax'],
    ]) {
      const detail = tests.find((t) => t[f] === target)[k]
      if (detail) console.log(mode, k, JSON.stringify(detail))
    }

    assert.equal(sum('reverse'), 0)
    assert.equal(sum('over'), 0)
    assert.equal(sum('after'), 0)
    assert.equal(sum('jump'), 0)
    assert.equal(max('rail'), 0)
    assert.ok(sum('bumps') > 0)
  }
  const frames = finishTape()
  const minGap = Math.min(...frames.map((f) => f.min))
  assert(minGap > 0)
  console.log(
    'Sunset 40777588',
    frames.at(-1).cars.map((p) => p.arrived),
    'min gap',
    minGap,
    'm, at the end',
    frames.at(-1).gap
  )
}

// Transponder records from the three-car queue seen at the end of the
// original Sunset clip. Use the actual crossing, not a fictional pair of
// stationary cars. Before each crossing the next car is still on its lap.
export function finishTape() {
  const crossings = [
    // chassis, last station before line, speed in m/tick, lateral position,
    // lateral velocity, sensor timestamp
    [0, 3499.9005860341554, 1.4360411369775368, -0.07259026974027386, 0.000779238174417423, 2732.0692277980656],
    [3, 3498.868089536284, 1.3828375959708759, -0.003231314872986637, 0.000003718533775298771, 2738.8185418642174],
    [4, 3499.9756908690856, 1.3889716014601352, 0.00559221939866171, 0.000023785085216024233, 2744.0175015319887],
  ]
  const { race: r } = races('drive', { count: 1, level: 0, power: 0, hero: 0, seed: 40777588, fx() {} })
  r.cars.length = 3
  const stripe = new Stripe(r.cars, () => {})
  const captures = []
  for (const p of r.cars) {
    const [chassis, s, v, x, vx, at] = crossings[p.id]
    Object.assign(p, { chassis, s: s - (Math.floor(at) - 2732) * v, v, x, vx })
  }
  for (r.t = 2733; r.t <= 2865; r.t++) {
    for (const p of r.cars) if (r.t === Math.ceil(crossings[p.id][5])) p.s = crossings[p.id][1]
    stripe.capture(r)
    for (const p of r.cars) {
      if (p.arrived !== undefined) stripe.coast(r, p)
      else p.s += p.v
    }
    paintTrade(r, () => {})
    const result = stripe.step(r)
    for (const p of r.cars)
      if (r.t >= Math.ceil(crossings[p.id][5])) {
        assert(Math.abs(p.arrived - crossings[p.id][5]) < 1e-8)
        assert.equal(p.place, p.id + 1)
      }
    const [a, b, c] = r.cars.map((p) => body(r, p))
    const gap = separation(a, b),
      min = Math.min(gap, separation(b, c), separation(a, c))
    captures.push({ tick: r.t, cars: structuredClone(r.cars), gap, min })
    if (r.t === 2865) assert(result.won)
  }
  return captures
}
