// Run from the project root. SAVE_DIR=tmp/wheels writes snapshots from
// the game's own camera, including rear, overhead, split and cockpit views.
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
import { createRequire } from 'node:module'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import assert from 'node:assert/strict'

const save = process.env.SAVE_DIR
const vite = await createServer({
  configFile: false,
  logLevel: 'error',
  cacheDir: 'tmp/vite-springs',
  optimizeDeps: { include: ['three'], entries: ['src/dead-air/race-view.ts'] },
  server: {
    host: '127.0.0.1',
    port: 0,
    hmr: false,
    watch: null,
    open: false,
    fs: {
      allow: [process.cwd(), path.dirname(path.dirname(createRequire(import.meta.url).resolve('playwright-core')))],
    },
  },
})
let browser
try {
  await vite.listen()
  browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({
    viewport: process.env.PHONE ? { width: 744, height: 390 } : { width: 1366, height: 768 },
    reducedMotion: process.env.REDUCED ? 'reduce' : 'no-preference',
  })
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (m) => errors.push(String(m)))
  await page.route('**/springs', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,">',
    })
  )
  await page.goto(vite.resolvedUrls.local[0] + 'springs')
  if (save) {
    await mkdir(save, { recursive: true })
    await page.exposeFunction('pcm', async (data) =>
      writeFile(path.join(save, 'tyres.s16le'), Buffer.from(data, 'base64'))
    )
    await page.exposeFunction('save', async (id, data) =>
      writeFile(path.join(save, id + '.jpg'), Buffer.from(data.split(',')[1], 'base64'))
    )
  }
  const metrics = await page.evaluate(async () => {
    const { races, bendAt } = await import('/src/dead-air/races.ts')
    const { forkNear, forks, grade, lip, launchLane } = await import('/src/dead-air/race-switch.ts')
    const { createRaceView } = await import('/src/dead-air/race-view.ts')
    const { interceptor } = await import('/src/dead-air/interceptor.ts')
    const T = await import('/@id/three')
    const setup = { seed: 12227, count: 1, hero: 0, power: 0, level: 0, fx() {} }
    const screen = document.createElement('canvas')
    screen.width = innerWidth < 900 ? 960 : 1280
    screen.height = (screen.width * 9) / 16
    const c = screen.getContext('2d')
    const captures = []
    async function record(n) {
      const game = races('drive', { ...setup, count: n })
      const { race } = game
      const { cars } = race
      const film = []
      const p = cars[0]
      let mask = 0
      const events = {}
      function mark(name, on, angle = 0, mode = 0, delay = 0) {
        if (on && !events[name]) events[name] = { time: race.t + delay, angle, mode }
      }
      while (!game.result && race.t < 5600) {
        if (race.t % 12 === 0) {
          const pad = race.gates.find((k) => k.s > p.s && k.s < p.s + 114 && k.type === 'pad')
          const f = forkNear(p.s)
          const target = f ? f.sign * (p.s > f.entry + 15 ? -0.35 : 0.57) : pad?.x ?? 0
          const x = target - p.x - 3 * p.vx
          const brake = Math.abs(x) > 0.44 && bendAt(race, p.s) * x > 0.00013 && p.drift < 12 && !f
          mask =
            (Math.abs(x) < 0.1 ? 0 : x > 0 ? 2 : 1) |
            (brake ? 32 : p.charge > 12 && p.heat < (p.key & 16 ? 80 : 22) && !p.burst ? 16 : 0)
        }
        game.tick([mask, 1 | 16, 2 | 32])
        film.push(cars.map((q) => ({ ...q })))
        if (n === 1) {
          mark('grid', race.t === 24, 1)
          mark('chase', race.t === 362, 0, 1)
          mark('bumper', p.touch?.tick === race.t && p.touch.force > 0.29, 1, 0, 1)
          mark('bend', p.drift >= 10 && !p.hit, 1)
          mark('brake', p.drift >= 8 && !p.hit, 0, 1)
          mark('slide', p.drift >= 10 && !p.hit, 2)
          mark('roll', Math.abs(p.roll) > 0.013 && p.v > 1.3, 1)
          mark('rail', p.rail === 9, 0, 0, 1)
          mark('tap', p.touch?.tick === race.t && p.touch.force > 0.06, 0, 0, 3)
          mark('exchange', p.touch?.tick === race.t && p.touch.x, 2, 0, 4)
          mark('launch', p.flight > 3, 0)
          mark('landing', p.s > 1644 && p.s < 1656, 1)
          mark('rain', p.s > 1860 && p.flight === 0 && p.v > 1.12, 0, 1)
          mark('window', p.s > 1960 && p.flight === 0, 0, 2)
          mark('stripe', p.arrived !== undefined, 0, 0, 45)
        } else mark('split', race.t > 67)
      }
      const stage = createRaceView(race, false)
      if (!stage) throw Error('Missing race view')
      try {
        for (let [name, { time, angle, mode }] of Object.entries(events)) {
          if (time > film.length) continue
          for (let t = Math.max(1, time - 12); t <= time; t += 2) {
            race.t = t
            for (const q of cars) {
              const data = film[t - 1][q.id]
              for (const key of Object.keys(q)) if (!(key in data)) delete q[key]
              Object.assign(q, data)
            }
            if (!stage.draw(c, cars.slice(0, n), 0, undefined, angle, mode)) throw Error('Lost race view')
          }
          if (window.save) await window.save(name, screen.toDataURL('image/jpeg', 0.965))
          captures.push([name, time])
        }
      } finally {
        stage.dispose()
      }
    }
    await record(1)
    await record(3)
    // Exercise the same wheel assemblies at 15, 30 and 60 Hz with repeat
    // renders, braking, directional changes, a side brush, a landing and a
    // replay seek. Test the actual mesh points against the contact hull.
    const { friction } = await import('/src/dead-air/race-friction.ts')
    const { runningGear } = await import('/src/dead-air/interceptor-ride.ts')
    const base = races('drive', setup).race.cars[0]
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const trials = []
    function test(ok, why) {
      if (!ok) throw Error(why)
    }
    function series(id, low) {
      const car = interceptor(id, low, id, reduced)
      const hubs = car.group.getObjectByName('unsprung hubs')
      const body = car.group.getObjectByName('sprung chassis')
      const geometry = body.children[0].geometry
      const pos = geometry.attributes.position
      const points = []
      const length = id === 4 ? 2.49 : 2.41
      for (let j = 0; j < pos.count; j++) {
        const point = new T.Vector3().fromBufferAttribute(pos, j)
        if (point.y < 0.153 || Math.abs(point.x) > 1.24 || Math.abs(point.z + 1.31) > length - 0.076) points.push(point)
      }
      test(hubs.material.defines.WHEELS === 1, 'wheel fragment shader')
      let dive = 0,
        front = 0,
        left = 0,
        right = 0,
        land = 0,
        shock = 0,
        lag = 0,
        heave = 0,
        minY = Infinity,
        span = 0,
        extent = 0
      let previous = 0,
        s = 0
      const m = new T.Matrix4(),
        v = new T.Vector3()
      for (let t = 0; t < 208; t++) {
        const key = t >= 32 && t < 62 ? 32 : 0
        const v0 = t < 32 ? 0.64 + t * 0.028 : key ? 1.536 - (t - 32) * 0.026 : 1.04
        const side = t >= 24 && t < 56 ? 1 : t >= 56 && t < 88 ? -1 : 0
        const flight = t >= 97 && t < 122 ? Math.sin(((t - 96) * Math.PI) / 26) * 2.8 : 0
        s += v0
        const p = Object.freeze({
          ...base,
          id,
          s,
          x: 0,
          v: v0,
          vx: side * 0.026,
          key,
          heading: 0.166 * side,
          rack: 0.174 * side,
          boost: t < 32,
          roll: side * 0.036,
          slip: Math.abs(side) * 0.31,
          flight,
          hit: t >= 154 ? Math.max(0, 42 - (t - 154)) : 0,
          touch: t >= 133 ? { tick: 133, x: 1, z: -1.3, force: 0.48 } : undefined,
        })
        car.group.position.set(p.x * 6.3, flight, -s)
        car.group.rotation.y = -p.heading
        car.update(p, t)
        const a = { ...car.ride }
        car.update(p, t)
        test(JSON.stringify(a) === JSON.stringify(car.ride), 'renderer advanced twice')
        test(Object.values(a).every(Number.isFinite), 'invalid response')
        if (t === 33) lag = a.pitch
        if (t < 26) front = Math.max(front, a.pitch)
        if (key) dive = Math.min(dive, a.pitch)
        left = Math.min(left, a.roll)
        right = Math.max(right, a.roll)
        if (t >= 122 && t < 133) land = Math.min(land, a.heave)
        if (t >= 133 && t < 148) shock = Math.max(shock, a.shock)
        heave = Math.max(heave, Math.abs(a.heave - previous))
        previous = a.heave
        for (let j = 0; j < 4; j++) {
          hubs.getMatrixAt(j, m)
          test(Math.abs(m.elements[13] + a.lift - 0.367) < 0.00001, 'unseated hub')
          test(Math.abs(m.determinant() - 1) < 0.0001, 'nonrigid hub')
        }
        body.updateMatrix()
        for (const point of points) {
          v.copy(point).applyMatrix4(body.matrix)
          minY = Math.min(minY, v.y)
          span = Math.max(span, Math.abs(v.x))
          extent = Math.max(extent, Math.abs(v.z + 1.31))
        }
        if (a.landing) test(!flight, 'false landing')
      }
      car.update({ ...base, s: 0 }, 0)
      test(!car.ride.shock && !car.ride.landing, 'stale tape impulse')
      // Run the real launch code at a grazing angle. The near axle must
      // climb first and the valance behind the timing beam must stay clear
      // of the flat strip while the nose is already on the steel deck.
      const level = races('drive', setup).race
      const fork = forks[0]
      const entry = fork.entry
      const approach = {
        ...base,
        id,
        chassis: id,
        s: entry - 9,
        x: fork.sign * 0.624,
        v: 0.462,
        pitch: 0,
        flight: 0,
        heading: fork.sign * 0.07,
        rack: fork.sign * 0.115,
        roll: 0.019,
      }
      const lead = new T.Matrix4(),
        yaw = new T.Matrix4()
      let ramp = Infinity,
        overhang = Infinity,
        stroke = 0
      previous = 0
      for (let tick = 0; approach.s <= entry + lip; tick++) {
        const before = approach.s
        approach.s += approach.v
        level.t = 300 + tick
        launchLane(level, approach, before, () => {})
        car.update(approach, level.t)
        const height = car.ride.heave
        stroke = Math.max(stroke, Math.abs(height - previous))
        previous = height
        body.updateMatrix()
        lead.makeRotationX(approach.pitch).premultiply(yaw.makeRotationY(-approach.heading)).multiply(body.matrix)
        for (const point of points) {
          if (point.y > 0.12) continue
          v.copy(point).applyMatrix4(lead)
          const d = approach.s - entry - v.z
          const y = v.y + approach.flight
          if (d < 0) overhang = Math.min(overhang, y)
          else if (d <= lip) ramp = Math.min(ramp, y - 0.035 - d * grade)
        }
      }
      test(approach.jumpLine === fork.sign, 'missed ramp')
      // Inspect the submitted flame and ember vertices, including cone tips.
      // The long chassis reaches 3.8 m ahead of its rear axle in the hull.
      const jet = car.group.getObjectByName('exhaust and sparks').geometry
      function tips(gap, x) {
        const p = { ...base, s: 40, x: 0, v: 1.4, chassis: id, boost: true }
        const q = { ...base, s: 40 - gap, x: x / 6.3, chassis: 4 }
        car.update(p, 0, { cars: [p, q], course: () => 0 })
        const ends = [0, 0]
        const pos = jet.attributes.position
        for (let k = 0; k < jet.drawRange.count; k++) {
          const vertex = jet.index.getX(k)
          const side = Number(pos.getX(vertex) > 0)
          ends[side] = Math.max(ends[side], pos.getZ(vertex))
        }
        return ends
      }
      const free = tips(8, 0)
      test(free.every((z) => z > 1.6), 'missing free exhaust')
      test(tips(5.44, 0).every((z) => z > 1.4 && z < 1.55), 'plume entering following bonnet')
      test(tips(4.98, 0).every((z) => z < 1.08), 'plume crossing touching bumpers')
      const offset = tips(5.44, 1.84)
      test(offset[0] === free[0] && offset[1] < 1.55, 'both outlets blocked by one corner')
      car.dispose()
      return {
        id,
        low,
        ramp,
        overhang,
        stroke,
        dive,
        front,
        lag,
        left,
        right,
        land,
        shock,
        heave,
        minY,
        span,
        extent,
        length,
      }
    }
    for (const lite of [true, false]) for (let n = 0; n < 6; n++) trials.push(series(n, lite))
    const turn = []
    for (const dt of [1, 2, 4]) {
      const rig = runningGear(false)
      for (let t = 0; t <= 60; t += dt) {
        const p = {
          ...base,
          v: 1.13,
          s: t * 1.13,
          rack: t >= 12 ? 0.18 : 0,
          heading: t >= 12 ? 0.164 : 0,
          roll: t >= 12 ? 0.012 : 0,
        }
        rig.advance(p, t, friction(p, t))
      }
      turn.push(rig.state.roll)
    }
    test(Math.max(...turn) - Math.min(...turn) < 0.0001, 'framerate changes cornering')
    const hot = { ...base, s: 1870, v: 1.19, roll: 0.02, slip: 0.32, drift: 10 }
    const rain = friction(hot, 1)
    const dry = friction({ ...hot, s: 160 }, 1)
    const air = friction({ ...hot, flight: 2 }, 1)
    test(!dry.spray && rain.spray > 0.94 && rain.scrub >= dry.scrub, 'wet surface')
    test(!air.rolling && !air.scrub && !air.spray, 'airborne tracks')
    // Exercise the real material graph in isolation, using an identical
    // speed and the same noise seed on each surface. A residual in the
    // airborne section would mean that road sound followed the jump.
    async function roadSound() {
      const { rolling } = await import('/src/dead-air/race-rolling.ts')
      const { airTape } = await import('/src/dead-air/motor-voice.ts')
      const rate = 24000
      const samples = rate * 7
      const ctx = new OfflineAudioContext(2, samples, rate)
      const air = ctx.createBufferSource()
      air.buffer = airTape(ctx)
      air.loop = true
      const tread = rolling(ctx.destination, air, air.buffer)
      air.start(0)
      for (let tick = 0; tick < 7 * 60; tick += 2) {
        const mode = Math.floor(tick / 60)
        const load = mode === 1
        const slide = mode === 2
        const wet = mode === 3
        const fly = mode === 4
        const scrape = mode === 5
        const impulse = mode === 6
        const p = {
          ...base,
          v: 1.16,
          s: (wet ? 1700 : 200) + 1.16 * tick,
          x: scrape ? -0.79 : 0,
          rail: scrape ? 9 : 0,
          roll: slide ? 0.019 : load ? 0.012 : 0,
          slip: slide ? 0.37 : load ? 0.203 : 0,
          flight: fly ? 2 : 0,
          touch: impulse ? { tick: 360, x: 1, z: -1.3, force: 0.5 } : undefined,
        }
        tread.move(p, tick, tick / 60, false, tick === 0)
      }
      const result = await ctx.startRendering()
      const left = result.getChannelData(0),
        right = result.getChannelData(1)
      if (window.pcm) {
        let encoded = ''
        for (let i = 0; i < samples; i++) {
          for (const x of [left[i], right[i]]) {
            const q = Math.round(x * 32767)
            encoded += String.fromCharCode(q & 255, (q >> 8) & 255)
          }
        }
        await window.pcm(btoa(encoded))
      }
      function energy(mode, from = 0.43, length = 0.49) {
        const a = Math.round((mode + from) * rate),
          b = a + Math.round(length * rate)
        let l = 0,
          r = 0
        for (let i = a; i < b; i++) {
          l += left[i] * left[i]
          r += right[i] * right[i]
        }
        const db = (x) => +(10 * Math.log10(x + 1e-14)).toFixed(2)
        return { rms: db(((l + r) * 0.5) / (b - a)), balance: db((l + 1e-14) / (r + 1e-14)) }
      }
      return {
        road: energy(0),
        load: energy(1),
        sliding: energy(2),
        rain: energy(3),
        air: energy(4),
        rail: energy(5),
        right: energy(6, 0.0, 0.13),
        tail: energy(6, 0.61, 0.32),
      }
    }
    const audio = await roadSound()

    return { captures, trials, turn, audio }
  })
  if (save) await writeFile(path.join(save, 'metrics.json'), JSON.stringify(metrics, null, 2))
  console.table(
    metrics.trials
      .filter((r) => !r.low)
      .map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, typeof v === 'number' ? +v.toFixed(5) : v])))
  )
  console.log(metrics.captures, metrics.turn)
  console.table(metrics.audio)
  for (const sample of metrics.trials) {
    assert.ok(sample.minY > 0.012, 'splitter contact')
    assert.ok(sample.ramp > 0.005 && sample.overhang > 0.004 && sample.stroke < 0.031, 'ramp transition')
    assert.ok(sample.span < 1.35 && sample.extent < sample.length, 'spring movement exceeds collision volume')
    assert.ok(sample.dive < -0.007 && sample.front > 0.007 && sample.lag > 0, 'weight transfer')
    assert.ok(sample.left < -0.015 && sample.right > 0.015, 'corner load')
    assert.ok(sample.land < -0.006 && sample.shock > 0.7, 'landing and panel impact')
    assert.ok(sample.heave < 0.03, 'discontinuous spring')
  }
  const { road, load, sliding, rain, air, rail, right, tail } = metrics.audio
  assert.ok(sliding.rms > load.rms + 3 && load.rms > road.rms + 3, 'missing traction phase')
  assert.ok(rain.rms > road.rms + 2 && air.rms < -77, 'surface volume')
  assert.ok(rail.balance > 1 && right.balance < -1, 'reversed impact')
  assert.ok(tail.rms <= road.rms + 2, 'repeating contact')

  assert.deepEqual(errors, [])
  assert.ok(metrics.captures.length >= 7)
} finally {
  await browser?.close()
  await vite.close()
}
