import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'

const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
const server = await createServer({
  configFile: false,
  cacheDir: 'tmp/dead-air/escort-foley-' + engine,
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, open: false, watch: null, hmr: false },
})
let browser
try {
  await server.listen()
  browser =
    engine === 'webkit'
      ? await webkit.launch()
      : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  await page.route('**/listen', (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }))
  await page.goto(server.resolvedUrls.local[0] + 'listen')
  const result = await page.evaluate(async () => {
    const { escortFoley } = await import('/src/dead-air/escort-foley.ts')
    const { Tide, fresh } = await import('/src/dead-air/tide.ts')
    const { streetScene } = await import('/src/dead-air/port-audio.ts')
    const rate = 24000,
      seconds = 4
    async function render(mode, fps = 60) {
      const ctx = new OfflineAudioContext(2, rate * seconds, rate)
      // The script drives the same JS clock as streetScene. Only native
      // Web Audio nodes render the PCM.
      let time = 0
      Object.defineProperty(ctx, 'currentTime', { configurable: true, get: () => time })
      const p = fresh()
      Object.assign(p, { x: 0, z: 44, escort: 0, van: [{ x: -3, z: 44 }], clock: 33 })
      const game = new Tide(p, { cash: 0, hero: 0, xp: 0, gear: [0, 0, 0], relations: Array(6).fill(0) }, () => {})
      const mix = ctx.createGain()
      mix.connect(ctx.destination)
      const scene = mode.startsWith('street') ? streetScene(mix) : null
      const play = escortFoley(mix)
      p.bearing = mode === 'right' ? Math.PI : 0
      p.radio.on = mode === 'radio'
      p.waiting = mode === 'waiting'
      if (mode === 'patrol') game.patrol.lead = { phase: 'track', stun: 0 }
      if (mode === 'mono') Object.defineProperty(ctx, 'createStereoPanner', { value: undefined })
      if (mode === 'mute') mix.gain.value = 0
      if (mode === 'walk') {
        p.x = -31
        p.z = 49
        p.escort = -1
        game.escort(0)
      }
      if (mode === 'alone') p.escort = -1
      for (let i = 0; i < seconds * fps; i++) {
        time = i / fps
        if (mode === 'walk') {
          game.tick(1 / fps, { x: 0, z: i < 1.4 * fps ? -1 : 0, sprint: false })
          play(game, time, false)
          continue
        }
        p.clock = 33 + time
        const x = Math.min(time, 3) * 4.15
        p.x = x
        game.tail.x = x - (mode === 'far' ? 10 : mode === 'outside' ? 15 : 3)
        if (mode === 'stationary' || mode === 'street-still') game.tail.x = -3
        if (mode === 'warp') game.tail.x = i % 2 ? -7 : -3
        if (mode === 'turn') p.bearing = (time * Math.PI) / 3
        if (mode === 'catch') p.x = 12
        if (scene) scene.update(game, [])
        else play(game, time, mode === 'quiet')
      }
      delete ctx.currentTime
      const audio = await ctx.startRendering()
      const left = audio.getChannelData(0),
        right = audio.getChannelData(1)
      return [left, right]
    }
    const rms = (samples) => Math.sqrt(samples.reduce((n, x) => n + x * x, 0) / samples.length)
    const delta = (a, b) => rms(a.map((x, i) => x - b[i]))
    const [left, right] = await render('left')
    const [reverseL, reverseR] = await render('right')
    const [street] = await render('street')
    const [still] = await render('street-still')
    const silent = {}
    for (const name of ['alone', 'outside', 'stationary', 'waiting', 'quiet', 'radio', 'warp', 'mute', 'patrol'])
      silent[name] = (await render(name)).map(rms)
    return {
      pan: [left, right, reverseL, reverseR].map(rms),
      walk: rms((await render('walk'))[0]),
      mono: rms((await render('mono'))[0]),
      fps20: rms((await render('left', 20))[0]),
      far: rms((await render('far'))[0]),
      catchUp: rms((await render('catch'))[0]),
      repeat: delta(left, (await render('left'))[0]),
      afterStop: rms(left.subarray(Math.round(3.3 * rate))),
      streetDelta: delta(street, still),
      peak: (await render('turn'))[0].reduce((p, x) => Math.max(p, Math.abs(x)), 0),
      silent,
    }
  })
  console.log(engine, result)
  const [l, r, backL, backR] = result.pan
  assert(l > 2 * r && backR > 2 * backL && l > 0.001)
  assert(result.walk > 0.0005 && result.mono > 0.001)
  assert(result.fps20 > l * 0.75 && result.fps20 < l * 1.25)
  assert(result.far > 0 && result.far < l / 3)
  assert(result.catchUp > 0.0005 && result.streetDelta > 0.0005)
  assert(result.peak > 0.01 && result.peak < 0.08)
  assert.equal(result.afterStop, 0)
  assert(result.repeat < 1e-7)
  for (const [key, pair] of Object.entries(result.silent)) assert.deepEqual(pair, [0, 0], key)

  // The two original taps must read over Lada’s line without raising
  // the gain for a radio puzzle or bypassing the user's effects setting.
  const knocks = await page.evaluate(async () => {
    const { sound } = await import('/src/dead-air/ui.ts')
    const { strikeSign, thirdKnock } = await import('/src/dead-air/port-signals.ts')
    const rate = 24000
    async function render(story, volume) {
      const ctx = new OfflineAudioContext(2, 2 * rate, rate)
      sound.ctx = { state: 'running' }
      sound.master = ctx.createGain()
      sound.master.connect(ctx.destination)
      sound.volume('effects', volume)
      strikeSign(0, 0, 0, story)
      strikeSign(0, 1, 0.5, story)
      if (story) strikeSign(0, 2, thirdKnock, true)
      const pcm = await ctx.startRendering()
      return [0, 1].map((ear) => {
        const samples = pcm.getChannelData(ear)
        function rms(start) {
          const part = samples.subarray(Math.floor(start * rate), Math.floor((start + 0.2) * rate))
          return Math.sqrt(part.reduce((sum, v) => sum + v * v, 0) / part.length)
        }
        return [rms(0), rms(0.5), rms(thirdKnock), samples.reduce((v, s) => Math.max(v, Math.abs(s)), 0)]
      })
    }
    return { bus: await render(true, 100), radio: await render(false, 100), off: await render(true, 0) }
  })
  for (const ear of [0, 1]) {
    const bus = knocks.bus[ear],
      radio = knocks.radio[ear]
    assert(bus[0] > 2 * radio[0] && bus[1] > 2 * radio[1] && bus[2] > 0.015)
    assert.equal(radio[2], 0)
    assert(bus[3] < 0.75)
    assert.equal(knocks.off[ear][3], 0)
  }
  assert(knocks.bus[0][2] > 1.5 * knocks.bus[1][2])
} finally {
  await browser?.close()
  await server.close()
}
