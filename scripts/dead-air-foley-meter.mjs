// End-to-end decoding, ordering, polyphony and offline renders in Web Audio.
// Run from project root. Optional ENGINE=webkit, SAVE=1, EVENTS=<json>,
// BED=<music file> or OUT=<output directory>. No microphone or system volume.
import { createServer } from 'vite'
import { chromium, webkit } from 'playwright-core'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { collect } from './dead-air-foley-events.mjs'

const env = process.env
const apple = env.ENGINE === 'webkit'
const save = !!env.SAVE
const out = env.OUT || 'tmp/foley/' + (apple ? 'webkit' : 'chrome')
const bed = env.BED || 'public/dead-air/music/redline.mp3'
const rate = Number(env.RATE || 48000)
const runs = env.EVENTS ? JSON.parse(readFileSync(env.EVENTS, 'utf8')) : await collect()
const durations = {
  hit: 240,
  heavy: 404,
  clang: 384,
  shot: 168,
  boom: 632,
  rush: 252,
  jump: 288,
  sling: 456,
  snap: 216,
  coin: 352,
  boost: 620,
  select: 120,
}
const schedules = []
for (const scene of ['night', 'cruise', 'battle']) {
  const events = []
  for (let i = 0; i < 60; i++) events.push([3 + 5 * i, 'select'])
  schedules.push({ label: 'scroll-' + scene, scene, events, duration: 5.5 })
}
for (const { count, mode, events, scene, max, start, tick } of runs) {
  const len = 360
  const from = Math.min(Math.max(0, start - 102), Math.max(0, tick - len))
  const selected = events.filter(([i]) => i >= from && i < from + len).map(([i, k]) => [i - from + 6, k])
  schedules.push({ label: mode + count, scene, events: selected, duration: 6.95, max, from })
  if (mode === 'brawl' && count === 1) {
    const from = tick - 360
    const selected = events.filter(([i]) => i >= from).map(([i, k]) => [i - from + 6, k])
    schedules.push({ label: 'finish', scene, events: selected, duration: 6.95, from })
  }
}
const palette = []
for (const k of ['select', 'snap', 'coin', 'jump', 'rush', 'sling', 'boost', 'shot', 'hit', 'heavy', 'clang', 'boom']) {
  for (let i = 0; i < 3; i++)
    palette.push([palette.length ? palette.at(-1)[0] + Math.round((durations[palette.at(-1)[1]] + 95) * 0.06) : 6, k])
}
schedules.push({ label: 'palette', scene: 'battle', events: palette, duration: palette.at(-1)[0] / 60 + 1 })
const controls = []
for (const base of [0, 1, 2]) {
  for (let i = 0; i < 4; i++) controls.push([base * 180 + 8 + 11 * i, 'select'])
  controls.push([base * 180 + 70, 'select'], [base * 180 + 70, 'coin'], [base * 180 + 122, 'snap'])
}
schedules.push({ label: 'keys', scene: 'night', events: controls, duration: 9 })
mkdirSync(out, { recursive: true })
const app = await createServer({
  configFile: false,
  cacheDir: out + '/vite',
  logLevel: 'error',
  server: { host: '127.0.0.1', port: apple ? 17944 : 17943, open: false, hmr: false, watch: null },
  plugins: [
    {
      name: 'meter-gap',
      enforce: 'pre',
      transform(source, id) {
        if (id.endsWith('/synth.ts') && /const\s+gap\s*[:=]/.test(source))
          return source + '\nexport { gap as gapForTest, effect as renderEffect }\n'
      },
    },
  ],
})
await app.listen()
const browser = apple
  ? await webkit.launch()
  : await chromium.launch(
      env.CHROMIUM_PATH
        ? { executablePath: env.CHROMIUM_PATH }
        : existsSync(chromium.executablePath())
        ? {}
        : { channel: 'chrome' }
    )
const errors = []
function writeWave(label, pcm) {
  const header = Buffer.alloc(44)
  header.write('RIFF', 0)
  header.writeUInt32LE(36 + pcm.length, 4)
  header.write('WAVEfmt ', 8)
  header.writeUInt32LE(16, 16)
  header.writeUInt16LE(1, 20)
  header.writeUInt16LE(2, 22)
  header.writeUInt32LE(rate, 24)
  header.writeUInt32LE(rate * 4, 28)
  header.writeUInt16LE(4, 32)
  header.writeUInt16LE(16, 34)
  header.write('data', 36)
  header.writeUInt32LE(pcm.length, 40)
  writeFileSync(out + '/' + label + '.wav', Buffer.concat([header, pcm]))
}
try {
  const page = await browser.newPage({ viewport: { width: 375, height: 720 }, hasTouch: true, isMobile: true })
  page.on('pageerror', (e) => errors.push(e.message))
  let missing = false
  const requests = []
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    if (url.hostname !== '127.0.0.1') return route.abort()
    if (url.pathname === '/test')
      return route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><button style="margin:90px;padding:24px">Play</button>',
      })
    if (url.pathname === '/bed') return route.fulfill({ path: bed, contentType: 'audio/mpeg' })
    if (url.pathname.endsWith('aftertouch.mp3') || url.pathname.endsWith('console-keys.wav')) {
      requests.push(url.pathname)
      if (missing) return route.fulfill({ status: 404, body: '' })
    }
    return route.continue()
  })
  await page.goto(app.resolvedUrls.local[0] + 'test')
  await page.exposeFunction('storeWave', (label, text) => writeWave(label, Buffer.from(text, 'base64')))
  const supported = await page.evaluate(
    async ({ rate, bed }) => {
      const { StreetFoley } = await import('/src/dead-air/street-foley.ts')
      const { gapForTest, renderEffect, drumKit } = await import('/src/dead-air/synth.ts')
      const { cues } = await import('/src/dead-air/finale-audio.ts')
      const bank = new StreetFoley()
      const ctx = new OfflineAudioContext(2, rate, rate)
      if (bank.trigger(ctx.destination, 'hit')) throw Error('cold hit should allow fallback')
      await Promise.all([bank.prime(ctx), bank.prime(ctx), bank.prime(ctx)])
      if (bank.trigger(ctx.destination, 'crowd')) throw Error('swallowed a cinematic cue')
      if (!bank.trigger(ctx.destination, 'boom')) throw Error('action bank unavailable')
      if (!bank.trigger(ctx.destination, 'select')) throw Error('key bank unavailable')
      bank.reset()
      const silent = await ctx.startRendering()
      if (silent.getChannelData(0).some((v) => v !== 0)) throw Error('reset left audio on the graph')
      const prime = new OfflineAudioContext(2, rate, rate)
      const music = bed ? await prime.decodeAudioData(await (await fetch('/bed')).arrayBuffer()) : null
      const films = {}
      await Promise.all(
        Object.keys(cues).map(async (key) => {
          const response = await fetch('/dead-air/foley/' + key + '.mp3')
          films[key] = await prime.decodeAudioData(await response.arrayBuffer())
        })
      )
      // Measurements on both channels plus a mono fold and two band-limited feeds.
      function meter(l, r) {
        const peakPower = (values) => Math.max(...values)
        const db = (x) => Number((10 * Math.log10(x + 1e-14)).toFixed(2))
        let peak = 0,
          sum = 0,
          mono = 0,
          high = 0,
          last = 0,
          acc = 0,
          laptop = 0
        let highpass = 0,
          midpass = 0,
          mids = 0
        const mellow = Math.exp((-2 * Math.PI * 1800) / rate)
        const mobile = Math.exp((-2 * Math.PI * 210) / rate)
        const midroll = Math.exp((-2 * Math.PI * 6800) / rate)
        const den = 2 * l.length
        const chunks = []
        for (let i = 0; i < l.length; i++) {
          const a = l[i],
            b = r[i],
            m = (a + b) * 0.5
          peak = Math.max(peak, Math.abs(a), Math.abs(b))
          const energy = a * a + b * b
          acc += energy
          if (i % Math.round(rate * 0.1) === Math.round(rate * 0.1) - 1) {
            chunks.push(acc / (rate * 0.2))
            acc = 0
          }
          sum += energy
          mono += m * m
          highpass = mellow * highpass + (1 - mellow) * m
          high += (m - highpass) ** 2
          midpass = midroll * midpass + (1 - midroll) * m
          mids = mobile * mids + (1 - mobile) * midpass
          laptop += (midpass - mids) ** 2
          if (Math.abs(m) > 0.0005) last = i
        }
        return {
          peak: db(peak ** 2),
          rms: db(sum / den),
          p100: db(peakPower(chunks)),
          mono: db(mono / l.length),
          laptop: db(laptop / l.length),
          treble: db(high / l.length),
          last: last / rate,
        }
      }
      async function wav(label, l, r) {
        const samples = new Int16Array(2 * l.length)
        for (let i = 0; i < l.length; i++) {
          samples[i * 2] = Math.round(32767 * Math.max(-1, Math.min(1, l[i])))
          samples[i * 2 + 1] = Math.round(32767 * Math.max(-1, Math.min(1, r[i])))
        }
        const raw = new Uint8Array(samples.buffer)
        let text = ''
        for (let i = 0; i < raw.length; i += 32768) text += String.fromCharCode(...raw.subarray(i, i + 32768))
        await window.storeWave(label, btoa(text))
      }
      window.run = async function ({ label, events, duration, scene }, save) {
        const c = new OfflineAudioContext(2, Math.round(duration * rate), rate)
        const master = c.createGain()
        master.gain.value = 0.39
        master.connect(c.destination)
        const last = {}
        let kit
        let variant = 0
        bank.reset()
        let count = 0
        const create = c.createBufferSource.bind(c)
        c.createBufferSource = () => {
          count++
          return create()
        }
        for (const [tick, key] of events) {
          const t = tick / 60
          if (t - (last[key] ?? -1) < gapForTest[key]) continue
          last[key] = t
          if (key in cues) {
            const src = c.createBufferSource(),
              gain = c.createGain()
            src.buffer = films[key]
            gain.gain.value = cues[key]
            if (key === 'rupture' || key === 'slag') src.playbackRate.value = [1, 0.84, 1.075, 0.94][variant++ % 4]
            src.connect(gain).connect(master)
            src.start(t)
          } else if (key === 'induction' || key === 'ground') {
            // These two contacts are synthesized live, not in the street bank.
            kit ??= drumKit(c)
            renderEffect(master, kit, key, t)
          } else if (!bank.trigger(master, key, scene, t)) throw Error(key + ' failed')
        }
        const output = await c.startRendering()
        const a = output.getChannelData(0),
          b = output.getChannelData(1)
        const dry = meter(a, b)
        const report = { label, requests: events.length, count, dry }
        if (save) await wav(label, a, b)
        if (label === 'palette') {
          report.shapes = events.map(([frame, key], index) => {
            const from = Math.floor((frame * rate) / 60)
            const to = Math.floor(((events[index + 1]?.[0] || duration * 60) * rate) / 60)
            const shape = meter(a.subarray(from, to), b.subarray(from, to))
            let first = from
            while (first < to && Math.abs(a[first]) < 0.0005) first++
            return { key, ...shape, atMs: ((first - from) / rate) * 1000 }
          })
        }
        if (music && label !== 'palette') {
          for (let i = 0; i < 2; i++) {
            const track = music.getChannelData(i)
            const channel = output.getChannelData(i)
            const start = 22 * rate
            for (let n = 0; n < channel.length; n++) channel[n] += track[(start + n) % track.length] * 0.52 * 0.39
          }
          report.mix = meter(a, b)
          if (save) await wav(label + '-mix', a, b)
        }
        return report
      }
      return !!gapForTest
    },
    { rate, bed: existsSync(bed) }
  )

  assert(supported, 'Synth.gap must be present in the test build')
  assert.equal(requests.length, 2, 'prime should deduplicate concurrent requests')
  const reports = []
  for (const schedule of schedules) {
    const report = await page.evaluate(([s, rec]) => window.run(s, rec), [schedule, save])
    reports.push(report)
    const { label, dry, mix } = report
    console.log(
      label.padEnd(14),
      report.requests,
      report.count,
      'peak',
      dry.peak,
      'mean',
      dry.rms,
      'HF',
      dry.treble,
      'laptop',
      dry.laptop,
      'mixed peak',
      mix?.peak
    )
    assert(Number.isFinite(dry.rms) && dry.peak < -0.3 && dry.peak > -51, label + ' level')
    assert(dry.mono >= dry.rms - 1.6, label + ' poor mono compatibility')
    if (mix) assert(mix.peak < 0, label + ' mixed clipping')
    if (label.startsWith('scroll')) {
      assert(dry.rms < -42 && dry.peak < -22, label + ' navigation too loud')
      assert(report.count >= 18 && report.count <= 40, 'rapid UI budget')
    }
  }
  writeFileSync(out + '/report.json', JSON.stringify({ rate, reports }, null, 2))
  writeFileSync(out + '/timings.json', JSON.stringify(schedules, null, 2))
  const shapes = reports.find((r) => r.shapes).shapes
  for (const shape of shapes) {
    assert(shape.atMs >= 1 && shape.atMs < 28, shape.key + ' first transient ' + shape.atMs)
    assert(shape.last < durations[shape.key] / 1000 + 0.075, shape.key + ' leaked into next slot')
    assert(shape.peak < -6 && shape.peak > -42, shape.key + ' extreme peak ' + shape.peak)
  }
  // Gesture-unlocked live playback, repeated keys, cancellation and reload.
  await page.evaluate(async () => {
    const { StreetFoley } = await import('/src/dead-air/street-foley.ts')
    window.played = false
    document.querySelector('button').onclick = async () => {
      const bank = new StreetFoley()
      const c = new AudioContext()
      await c.resume()
      await bank.prime(c)
      const sink = c.createGain()
      sink.gain.value = 0 // headless monitoring stays silent
      const meter = c.createAnalyser()
      meter.fftSize = 512
      meter.connect(sink).connect(c.destination)
      const energy = []
      const data = new Float32Array(512)
      for (const scene of ['night', 'cruise', 'battle']) {
        for (let i = 0; i < 6; i++) {
          if (!bank.trigger(meter, 'select', scene)) throw Error('cold navigation')
          for (let k = 0; k < 6; k++) {
            await new Promise((resolve) => setTimeout(resolve, 9))
            meter.getFloatTimeDomainData(data)
            energy.push(data.reduce((s, n) => s + n * n, 0))
          }
        }
      }
      bank.reset()
      await new Promise((resolve) => setTimeout(resolve, 180))
      meter.getFloatTimeDomainData(data)
      window.live = { max: Math.max(...energy), after: Math.max(...data.map(Math.abs)) }
      await c.close()
      window.played = true
    }
  })
  await page.locator('button').tap()
  await page.waitForFunction(() => window.played, null, { timeout: 6500 })
  const state = await page.evaluate(() => window.live)
  assert(state.max > 1e-5 && state.after < 1e-6, 'live keys or reset failed: ' + JSON.stringify(state))
  missing = true
  const fallback = await page.evaluate(async () => {
    const { StreetFoley } = await import('/src/dead-air/street-foley.ts')
    const bank = new StreetFoley(),
      ctx = new OfflineAudioContext(1, 24000, 24000)
    await bank.prime(ctx)
    return [bank.trigger(ctx.destination, 'select'), bank.trigger(ctx.destination, 'hit')]
  })
  assert.deepEqual(fallback, [false, false])
  assert.deepEqual(errors, [])
  console.log(
    'Passed',
    apple ? 'WebKit' : 'Chromium',
    rate,
    'Hz, live touch, cancellation, offline fallback, all schedules'
  )
} finally {
  await browser.close()
  await app.close()
}
