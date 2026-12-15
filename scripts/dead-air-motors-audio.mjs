// Render the production graphs in a real browser, including a full minute
// of port traffic. The offline clock advances in game frames, never by sleeps.
import assert from 'node:assert/strict'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'

const capture = process.env.MOTOR_SAMPLES
const vite = await createServer({
  configFile: false,
  cacheDir: 'tmp/vite-motor',
  logLevel: 'error',
  optimizeDeps: { entries: ['dead-air/index.html'] },
  server: { host: '127.0.0.1', port: 5854, hmr: false, watch: null },
})
let browser
try {
  await vite.listen()
  browser =
    process.env.ENGINE === 'webkit'
      ? await webkit.launch()
      : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/engine-check', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset="utf-8">' })
  )
  await page.goto(vite.resolvedUrls.local[0] + 'engine-check')
  if (capture) {
    mkdirSync(capture, { recursive: true })
    await page.exposeFunction('savePcm', (id, pcm) =>
      writeFileSync(capture + '/' + id + '.s16le', Buffer.from(pcm, 'base64'))
    )
  }
  const metrics = await page.evaluate(async () => {
    const { races } = await import('/src/dead-air/races.ts')
    const { Feed } = await import('/src/dead-air/race-feed.ts')
    const { launch, roofs } = await import('/src/dead-air/loft-plan.ts')
    const { primePassage } = await import('/src/dead-air/underpass-audio.ts')
    const { streetScene } = await import('/src/dead-air/port-audio.ts')
    const { Tide, fresh } = await import('/src/dead-air/tide.ts')
    const { circulation } = await import('/src/dead-air/port-flow.ts')
    const sampleRate = 24000
    const db = (x) => Math.round(100 * Math.log10(Math.max(1e-12, x))) / 10
    const engines = []
    let reference
    async function record(id, duration, render) {
      const ctx = new OfflineAudioContext(4, Math.round((duration + 0.3) * sampleRate), sampleRate)
      let clock = 0
      // Only our JS observes these properties. No node creation or automation
      // method is stubbed. AudioParams and filters are rendered by Web Audio.
      Object.defineProperty(ctx, 'currentTime', { get: () => clock, configurable: true })
      Object.defineProperty(ctx, 'state', { get: () => 'running', configurable: true })
      const out = ctx.createGain(),
        split = ctx.createChannelSplitter(2),
        sum = ctx.createChannelMerger(4)
      out.channelCount = 2
      out.channelCountMode = 'explicit'
      out.connect(split)
      for (let i = 0; i < 2; i++) {
        split.connect(sum, i, i)
        const hi = ctx.createBiquadFilter()
        hi.type = 'highpass'
        hi.frequency.value = 1800
        hi.Q.value = -3
        split.connect(hi, i, 0)
        hi.connect(sum, 0, i + 2)
      }
      sum.connect(ctx.destination)
      const start = performance.now()
      const { tick, close } = render(out)
      for (let i = 0; i < duration * 60; i++) {
        clock = i / 60
        tick(i, clock)
      }
      clock = duration
      close()
      const cost = Math.round(performance.now() - start)
      delete ctx.currentTime
      delete ctx.state
      const buffer = await ctx.startRendering()
      const [l, r, hl, hr] = [0, 1, 2, 3].map((i) => buffer.getChannelData(i))
      const n = sampleRate * duration
      if (id === 'drive' || id === 'crew') reference = l.slice()
      // Compare the left-channel waveforms under identical controls.
      // A volume difference alone doesn't establish distinct engines.
      const residuals = []
      if (id.startsWith('seawall')) {
        for (const other of engines) {
          let power = 0
          for (let i = 0; i < n; i++) power += (other[i] - l[i]) ** 2
          residuals.push(db(power / n))
        }
        engines.push(l.slice())
      }
      const compare = id === 'repeat' || id === 'net'
      let delta = 0
      const pcm = window.savePcm ? new Int16Array(n * 2) : undefined
      let peak = 0,
        tail = 0,
        side = 0,
        high = 0,
        total = 0,
        slice = 0
      const levels = []
      for (let i = 0; i < n; i++) {
        const w = (l[i] ** 2 + r[i] ** 2) * 0.5
        if (compare) delta += (l[i] - reference[i]) ** 2
        peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]))
        high += (hl[i] ** 2 + hr[i] ** 2) * 0.5
        total += w
        side += ((l[i] - r[i]) * 0.5) ** 2
        slice += w
        if ((i + 1) % (sampleRate / 5) === 0) {
          levels.push(db((slice * 5) / sampleRate))
          slice = 0
        }
        if (pcm) {
          pcm[i * 2] = l[i] * 32767
          pcm[i * 2 + 1] = r[i] * 32767
        }
      }
      if (pcm) {
        const bytes = new Uint8Array(pcm.buffer)
        let raw = ''
        for (let i = 0; i < bytes.length; i += 16000) raw += String.fromCharCode(...bytes.subarray(i, i + 16000))
        await window.savePcm(id, btoa(raw))
      }
      for (let i = n + 0.18 * sampleRate; i < l.length; i++) tail = Math.max(tail, Math.abs(l[i]), Math.abs(r[i]))
      levels.sort((a, b) => a - b)
      const quantile = (q) => levels[Math.floor(levels.length * q)]
      return {
        id,
        rms: db(total / n),
        p10: quantile(0.1),
        p90: quantile(0.9),
        peak: db(peak ** 2),
        high: db(high / n),
        width: total ? db(side / total) : null,
        tail,
        delta: compare ? db(delta / n) : residuals.length ? Math.min(...residuals) : null,
        cost,
      }
    }
    const { listener, approach } = await import('/src/dead-air/race-hearing.ts')
    const { shelter } = await import('/src/dead-air/port-air.ts')
    const { blocks } = await import('/src/dead-air/port.ts')
    const block = blocks[0]
    const spot = { x: block.x + block.w / 2 + 1, z: block.z }
    if (!(shelter(spot, { x: 1, z: 0 }) > shelter(spot, { x: -1, z: 0 }))) throw Error('Missing wind shadow')
    const setup = { seed: 42, hero: 0, power: 0, level: 0, count: 1, fx: () => {} }
    const pilot = races('drive', { ...setup, count: 3 }).race
    const [a, b] = pilot.cars
    b.s = 10
    if (listener(pilot, undefined, a) !== a || listener(pilot, 1) !== b) throw Error('Listener flicker')
    b.s = 17
    if (listener(pilot, undefined, a) !== b) throw Error('Missing lead')
    pilot.cars = [a, b]
    a.v = 1.4
    b.v = 0.79
    b.s = 7
    const before = approach(pilot, a)
    b.s = -7
    const after = approach(pilot, a)
    if (!(before.doppler > 1 && after.doppler < 1 && before.pan < 0)) throw Error('Doppler or listener axis reversed')
    const team = races('side', { ...setup, count: 3, team: true }).race
    team.relay.owner = 2
    team.relay.crew[1].docked = true
    if (listener(team).id !== 2 || listener(team, 1).id !== 2 || listener(team, 0).id !== 0)
      throw Error('Stale relay listener')
    function race(mode, count = 1, slot, breakwater = false, hero = 0) {
      return (out) => {
        const g = races(mode, { ...setup, count, team: count > 1, breakwater, hero })
        const audio = new Feed()
        const r = g.race,
          p = r.cars[0]
        return {
          tick(i) {
            if (i >= 120) {
              let k = p.heat < (p.key & 16 ? 82 : 30) && p.charge > 7 && !p.burst ? 16 : 0
              const gate = r.gates.find((a) => a.s > p.s && a.s - p.s < 118 && a.type !== 'pad')
              const next = p.branch?.lane >= 0 ? r.branches[p.branch.lane] : r.branches?.find((q) => q.s === gate?.s)
              const token = next?.marks.find((m) => m.s > p.s)
              if (mode === 'side') {
                if (p.branch.lane >= 0) k |= token?.key ?? 0
                else if (gate?.type === 'drone' && gate.s - p.s < 24) k |= 8
                else if (gate?.type === 'block' && gate.s - p.s < 23 && !p.jump) k |= 32
                else if (r.branches.some((q) => q.s > p.s && q.s - p.s < 37)) k |= 2
                else if (p.jump > 39) k |= 4
              } else {
                const pad = gate && r.gates.find((a) => a.s === gate.s && a.type === 'pad')
                const water = breakwater
                  ? p.s >= 411 && p.s < 755
                    ? 0.5
                    : p.s >= 1832 && p.s < 2225
                    ? -0.44
                    : p.s >= 2680 && p.s < 2850
                    ? 0.47
                    : undefined
                  : undefined
                const dx = (water ?? token?.x ?? pad?.x ?? 0) - p.x - 3 * p.vx
                if (Math.abs(dx) > 0.058) k |= dx > 0 ? 2 : 1
                const bend = (r.course(p.s + 6) + r.course(p.s - 6) - 2 * r.course(p.s)) / 36
                if (mode === 'drive' && gate && Math.abs(dx) > 0.38 && bend * dx > 0.00013 && p.drift < 11) k |= 32
                if (
                  mode === 'top' &&
                  !p.branch.cool &&
                  p.branch.turn < 9 &&
                  ((Math.abs(dx) > 0.57 && p.v > 1.14) || (p.branch.turn > 0 && Math.abs(dx) > 0.08))
                )
                  k |= 32
              }
              g.tick([k, (i % 198 < 42 ? 16 : 0) | 1, (i % 149 < 29 ? 16 : 0) | 2])
            }
            audio.listen(g, Math.max(0, 120 - i), out, slot)
          },
          close: () => audio.close(),
        }
      }
    }
    function port(id) {
      return (out) => {
        const p = fresh()
        if (id === 'bike') p.ride = true
        if (id === 'spawn') p.clock = 7 // Measure the ambient bed after the one-time valve event.
        if (id === 'rain') p.clock = 108
        if (id === 'soar') Object.assign(p, { x: launch[0].x, z: launch[0].z, bearing: launch[0].angle })
        if (id === 'cinema') p.room = 1
        if (id === 'garage') p.room = 8
        if (id.startsWith('score')) {
          p.loft.deck = 3
          p.loft.quests = 15
          p.loft.x = roofs[3].x
          p.loft.z = roofs[3].z
        }

        if (id === 'canal') Object.assign(p, { z: 10, x: 18 })
        if (id === 'metro' || id === 'dry') Object.assign(p, { z: 49, x: 44, below: true, drained: id === 'dry' })
        if (id === 'salt' || id === 'studio') p.room = id === 'salt' ? 9 : 7
        const crew = { hero: 0, gear: [0, 0, 0], relations: Array(10).fill(0), cash: 0, xp: 0 }
        const g = new Tide(p, crew, () => {})
        const flow = circulation()
        flow.reset(p, p.ride, p.yaw)
        g.trafficFree = (x, z) => flow.free(x, z, p, p.ride, p.yaw)
        const mute = out.context.createGain()
        mute.gain.value = 0
        mute.connect(out)
        const scene = id === 'score' ? streetScene(mute, out) : id === 'scoreOff' ? streetScene(mute) : streetScene(out)
        return {
          tick(i, t) {
            const walking = id === 'walk' && t >= 0.5 && t < 9
            const bike = id === 'bike' && t >= 1 && t < 4.2
            g.tick(1 / 60, {
              x: bike && t > 3 ? 0.47 : 0,
              z: walking || bike || id === 'soar' ? -1 : 0,
              sprint: bike || (walking && t > 4),
              jump: id === 'soar' && i === 5,
            })
            if (id === 'soar' && i === 35 && !g.loft.active) throw Error('Missing updraft')
            if (id === 'score' && i === 55 && g.loft.roof !== 3) throw Error('Missing projector')
            flow.advance(p.clock, 1 / 60, [p], p.ride, p.yaw)
            scene.update(g, flow.cars)
          },
          close: () => scene.close(),
        }
      }
    }
    const rows = []
    for (const mode of ['drive', 'top', 'side']) rows.push(await record(mode, mode === 'drive' ? 31 : 20, race(mode)))
    rows.push(await record('repeat', 31, race('drive')))
    rows.push(await record('crew', 12, race('side', 3)))
    rows.push(await record('net', 12, race('side', 3, 2)))
    for (let i = 0; i < 3; i++) rows.push(await record('seawall' + i, 48, race('drive', 1, undefined, true, i)))
    rows.push(await record('underFallback', 7, port('under')))
    await primePassage(new OfflineAudioContext(2, 2400, sampleRate).destination)
    for (const [scene, n] of Object.entries({
      under: 7,
      spawn: 60,
      rain: 12,
      walk: 12,
      bike: 7,
      canal: 13,
      metro: 24,
      dry: 24,
      studio: 8,
      salt: 8,
      cinema: 8,
      garage: 8,
      soar: 7,
      score: 4,
      scoreOff: 4,
    }))
      rows.push(await record(scene, n, port(scene)))
    return rows
  })
  console.table(metrics)
  assert.deepEqual(errors, [])
  const m = Object.fromEntries(metrics.map((r) => [r.id, r]))
  for (const s of metrics) {
    if (s.id === 'scoreOff') {
      assert.equal(s.peak, -120, 'projector must not play via effects')
      continue
    }
    assert.ok(s.rms > -80 && s.peak < -6, s.id + ' headroom')
    assert.ok(s.high < -44, s.id + ' treble budget')
    assert.ok(s.tail < 1e-6, s.id + ' stale release')
  }
  // WebKit and Blink do not promise bit-exact filter arithmetic. Subtract
  // whole waveforms instead of comparing hashes of rounded PCM samples.
  assert.ok(m.repeat.delta < -80, 'same inputs should null below -80 dBFS')
  assert.ok(m.net.delta > -45, 'online listener')
  assert.ok(m.spawn.rms < -40 && m.spawn.peak < -18, 'parked at first spawn')
  assert.ok(m.under.p90 > m.spawn.p90 + 5, 'the third knock must stand above the street')
  assert.ok(m.under.rms > m.underFallback.rms, 'long rail sample present')
  assert.ok(m.bike.p90 > m.spawn.p90 + 3, 'audible ride')
  assert.ok(m.rain.rms > m.spawn.rms, 'weather')
  assert.ok(m.metro.p90 > m.dry.p90 + 5, 'tide')
  assert.ok(m.seawall1.delta > -48 && m.seawall2.delta > -48, 'chassis waveform separation')
  assert.equal(new Set([m.seawall0.rms, m.seawall1.rms, m.seawall2.rms]).size, 3, 'engine colours')
  for (const id of ['drive', 'top', 'side', 'crew', 'net', 'seawall0', 'seawall1', 'seawall2']) {
    const s = m[id]
    assert.ok(s.rms > -42 && s.rms < -25, id + ' overall balance')
    assert.ok(s.p90 - s.p10 > 2.5, id + ' dynamic range')
    assert.ok(s.width > -25, id + ' stereo image')
  }
} finally {
  await browser?.close()
  await vite.close()
}
