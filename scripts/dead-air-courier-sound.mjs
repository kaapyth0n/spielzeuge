// Exercise the same audio graph as the street, in isolation from traffic.
import assert from 'node:assert/strict'
import { existsSync, writeFileSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'

const wk = process.env.ENGINE === 'webkit'
const app = await createServer({
  configFile: false,
  cacheDir: 'tmp/dead-air/parcel-sound-' + (wk ? 'wk' : 'cr'),
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, watch: null, hmr: false },
})
let browser
try {
  await app.listen()
  browser = wk
    ? await webkit.launch()
    : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
  const page = await browser.newPage()
  await page.route('**/signal', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html>' }))
  await page.goto(app.resolvedUrls.local[0] + 'signal')
  const result = await page.evaluate(async (dump) => {
    const { courierSound, songAt } = await import('/src/dead-air/courier-sound.ts')
    const { sites } = await import('/src/dead-air/port.ts')
    const rate = 24000
    const length = 24
    const ctx = new OfflineAudioContext(2, length * rate, rate)
    const speakers = ctx.createGain()
    speakers.connect(ctx.destination)
    const music = ctx.createGain()
    music.gain.value = 0
    music.connect(ctx.destination)
    const street = courierSound(speakers, music)
    const g = {
      p: {
        ...sites[9],
        job: -1,
        out: -1,
        escort: -1,
        radio: { on: false },
        clock: 0,
        ride: false,
        packages: 0,
        bearing: 0,
      },
      loft: {},
      battle: {},
    }
    const p = g.p
    function tick(t) {
      p.clock = t
      street(g, t, songAt(g))
    }
    tick(0)
    p.ride = true
    for (const [t, job, move] of [
      [1, 0, 2],
      [5, 1, 1],
      [7, 2, 1],
      [8, 2, 2],
    ]) {
      p.job = job
      g.lastHandoff = { job, move, until: t + 1.5 }
      tick(t)
      // Reopening a map should not double the sound already in flight.
      courierSound(speakers)(g, t + 0.1, false)
    }
    p.job = -1
    p.packages = 4
    p.ride = false
    for (let i = 0; i < 9 * 60; i++) tick(9 + i / 60)
    p.radio.on = true
    tick(18)
    const radio = songAt(g)
    p.radio.on = false
    const diner = songAt(g)
    p.job = 0
    const carrying = songAt(g)
    p.job = -1
    const location = []
    for (const [site, t, packages] of [
      [4, 19, 1],
      [13, 22, 2],
    ]) {
      p.packages = packages
      p.x = sites[site].x
      p.z = sites[site].z
      location.push(songAt(g))
      courierSound(speakers)(g, t, false)
    }
    const buffer = await ctx.startRendering()
    const data = buffer.getChannelData(0)
    const rms = (from, to) => {
      const a = data.subarray(from * rate, to * rate)
      return Math.sqrt(a.reduce((sum, v) => sum + v * v, 0) / a.length)
    }
    const windows = [
      [0, 1],
      [1, 3],
      [5, 6],
      [7, 8],
      [8, 9],
      [9, 13],
      [13, 17],
      [18.8, 19],
      [19, 21],
      [22, 23],
    ]
    let take = ''
    if (dump) {
      const sample = new Int16Array(data.length)
      for (let i = 0; i < sample.length; i++) sample[i] = Math.round(data[i] * 32767)
      const bytes = new Uint8Array(sample.buffer)
      for (let i = 0; i < bytes.length; i += 8192) take += String.fromCharCode(...bytes.subarray(i, i + 8192))
    }
    return {
      levels: windows.map((w) => rms(...w)),
      peak: data.reduce((max, v) => Math.max(max, Math.abs(v)), 0),
      radio,
      diner,
      carrying,
      location,
      take: btoa(take),
    }
  }, !!process.env.AUDIO_OUT)
  if (process.env.AUDIO_OUT) writeFileSync(process.env.AUDIO_OUT, Buffer.from(result.take, 'base64'))
  delete result.take
  console.log(wk ? 'WebKit' : 'Chromium', result)
  assert(result.diner && !result.radio && !result.carrying)
  assert.deepEqual(result.location, [false, false])
  assert(result.peak < 0.58)
  result.levels.forEach((n, i) => assert(i === 0 || i === 7 ? n < 0.00002 : n > 0.001, 'window ' + i + ' rms ' + n))
} finally {
  await browser?.close()
  await app.close()
}
