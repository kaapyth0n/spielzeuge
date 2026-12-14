import { createServer } from 'vite'
import { chromium, webkit } from 'playwright-core'
import { existsSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const server = process.env.BASE_URL
  ? null
  : await createServer({
      configFile: false,
      cacheDir: 'tmp/dead-air/airwaves-' + engine,
      logLevel: 'error',
      optimizeDeps: { entries: ['dead-air/index.html'] },
      server: {
        host: '127.0.0.1',
        port: 0,
        open: false,
        hmr: false,
        watch: null,
        fs: { allow: [process.cwd(), fileURLToPath(new URL('../..', import.meta.resolve('three')))] },
      },
    })
await server?.listen()
const url = process.env.BASE_URL || server.resolvedUrls.local[0]
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const errors = []
const shots = process.env.SHOTS
if (shots) mkdirSync(shots, { recursive: true })
async function run(lang, width, height, mode, missing = false) {
  const full = mode === 2,
    mobile = width < 1000
  const p = await browser.newPage({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: true,
    reducedMotion: lang === 'de' ? 'reduce' : 'no-preference',
  })
  p.setDefaultTimeout(16000)
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(-270))
  })
  p.on('pageerror', (e) => errors.push(e.message))
  const key = 'dead-air.port.1'
  const read = () => p.evaluate((key) => JSON.parse(localStorage.getItem(key)), key)
  const click = async (a, type = 'action') => {
    const loc = p.locator('[data-' + type + '="' + a + '"]:visible').first()
    if (mobile) await loc.tap()
    else await loc.click()
  }
  const action = async (i) => {
    await click('cast' + i)
    if (i === 8 && (await p.locator('[data-cut=skip]').isVisible())) await click('skip', 'cut')
  }
  const voice = () => p.locator('#pr-dialog [data-voice]').innerText()
  const capture = async (tag) => {
    if (shots) await p.screenshot({ path: shots + '/' + lang + '-' + width + '-' + tag + '.jpg', quality: 94 })
    const overflow = await p.evaluate(() =>
      [...document.querySelectorAll('.af-desk,.af-strip,.af-board,.pr-sheet,.af-cells,.af-desk button,.af-pick span')]
        .filter((o) => o.scrollWidth - o.clientWidth > 3)
        .map((o) => [o.className, o.scrollWidth - o.clientWidth])
    )
    assert.deepEqual(overflow, [], lang + ' / ' + tag + ' ' + JSON.stringify(overflow))
  }
  const resume = async () => {
    await p.reload()
    await click('world')
    await p.locator('#port[data-view]').waitFor()
    if (mobile) assert.equal(await p.locator('#port').getAttribute('data-view'), 'map')
    await click('interact', 'port')
  }
  try {
    await p.addInitScript(
      ({ mobile, missing }) => {
        if (mobile) {
          const native = HTMLCanvasElement.prototype.getContext
          HTMLCanvasElement.prototype.getContext = function (n, ...other) {
            return n === 'webgl2' ? null : native.call(this, n, ...other)
          }
        }
        window.spoken = []
        if (missing) {
          for (const k of ['AudioContext', 'webkitAudioContext', 'speechSynthesis'])
            Object.defineProperty(window, k, { value: undefined })
        } else {
          Object.defineProperty(window, 'speechSynthesis', {
            value: Object.assign(new EventTarget(), {
              speak(u) {
                if (u.text.trim()) window.spoken.push([u.lang, u.text])
              },
              cancel() {},
              getVoices() {
                return []
              },
              resume() {},
            }),
          })
          Object.defineProperty(window, 'SpeechSynthesisUtterance', {
            value: class extends EventTarget {
              constructor(text) {
                super()
                this.text = text
              }
            },
          })
        }
      },
      { mobile, missing }
    )
    await p.goto(new URL('/dead-air/?lang=' + lang, url).href)
    const seed = { x: 10, z: 50, clock: 80, saved: full ? 7 : 3, found: full ? 7 << 14 : 0, landing: full ? 57 : 4 }
    if (full)
      Object.assign(seed, {
        room: 7,
        rx: 0,
        rz: -1,
        radio: { bus: 2, relay: 1, vera: 2 },
        victory: 15,
        berth: 2,
        keepsakes: 5,
      })
    await p.evaluate(({ key, seed }) => localStorage.setItem(key, JSON.stringify(seed)), { key, seed })
    await resume()
    if (full) await action(9)
    await capture('door')
    if (!full) assert.equal(await p.locator('[data-action="cast2"]:disabled').count(), 1)
    const spoiler = /затопить нижний|затоплени|Tunnel fluten|Flutbefehl|flood the lower|flood the tunnel/i
    assert.doesNotMatch(await p.locator('#pr-dialog').innerText(), spoiler)
    await action(mode)
    await capture('mix')
    assert((await read()).airwaves.draft)
    assert.equal((await read()).ending, -1)
    if (!missing) {
      assert.equal((await p.evaluate(() => window.spoken.at(-1)))[0].slice(0, 2), lang)
      await click('mute')
      const silent = await p.evaluate(() => window.spoken.length)
      await action(5)
      await action(11)
      await p.waitForTimeout(140)
      assert.equal(await p.evaluate(() => window.spoken.length), silent)
      await click('mute')
    } else await action(11)
    const stored = (await read()).airwaves.draft
    await click('lang')
    assert.notEqual(await p.locator('html').getAttribute('lang'), lang)
    await capture('lang')
    await click('lang')
    await click('lang')
    assert.deepEqual((await read()).airwaves.draft, stored)
    await resume()
    if (full) await action(9)
    await action(mode)
    assert.deepEqual((await read()).airwaves.draft, stored)
    for (let i = 0; i < 3 && (await p.locator('[data-action="cast6"]').count()); i++) await action(6)
    await capture('clear')
    await action(7)
    await capture('choose')
    await action(20 + mode)
    await capture('review')
    assert.equal((await read()).ending, -1)
    await action(8)
    await capture('sent')
    const sent = await read()
    assert.equal(sent.ending, mode)
    assert.equal(sent.airwaves.tapes.length, 1)
    assert.equal(sent.airwaves.tapes[0].lead, mode)
    if (server && !mobile) {
      // Render the actual Web Audio graph independently from speech.
      // Production builds do not expose source modules, so keep this local.
      const audio = await p.evaluate(async (record) => {
        const { phrase } = await import('/src/dead-air/port-airwaves-audio.ts')
        const Context = window.OfflineAudioContext || window.webkitOfflineAudioContext
        const seen = []
        for (const [kind, take] of [
          ['send', record],
          ['answer', record],
          ['answer', { ...record, vera: 2, backing: 217 }],
          ['answer', { ...record, vera: 2, backing: 0 }],
          // A single note inside a silent slot must survive on the private return.
          ['answer', { ...record, vera: 2, backing: 1 << record.cue }],
          ['answer', { ...record, landing: 63 }],
        ]) {
          const c = new Context(2, 35200 * 3, 35200)
          phrase(c.destination, take, kind, 0)
          const b = await c.startRendering()
          const signal = b.getChannelData(0)
          let peak = 0,
            sum = 0,
            checksum = 0
          for (let n = 0; n < signal.length; n++) {
            peak = Math.max(peak, Math.abs(signal[n]))
            sum += signal[n] ** 2
            checksum += Math.round(signal[n] * 12345) * (n + 1)
          }
          seen.push({ peak, rms: Math.sqrt(sum / signal.length), checksum })
        }
        return seen
      }, sent.airwaves.tapes[0])
      assert(audio.every((row) => row.peak < 0.95 && row.rms > 0.002))
      assert.equal(new Set(audio.map((row) => row.checksum)).size, audio.length)
      console.log(
        engine,
        'airwaves OfflineAudioContext',
        audio.map((row) => [row.peak.toFixed(3), row.rms.toFixed(4)])
      )
    }
    if (full) assert.match(await voice(), spoiler)
    await action(17)
    await capture('witness')
    await action(18)
    await capture('reply')
    if (full) assert.match(await voice(), /тамариск|Tamaris|tamarisk/i)
    await action(9)
    assert.equal(await p.locator('[data-action=cast0],[data-action=cast1]').count(), 0)
    await action(3)
    await action(5)
    assert.deepEqual((await read()).airwaves, sent.airwaves)
    await click('closeport')
    if (!full) {
      await click('back')
      await p.evaluate((key) => {
        const state = JSON.parse(localStorage.getItem(key))
        localStorage.setItem(
          key,
          JSON.stringify({
            ...state,
            saved: 7,
            found: 7 << 14,
            victory: 15,
            radio: { bus: 2, relay: 2, vera: 1 },
            berth: 1,
          })
        )
      }, key)
      await resume()
      await action(2)
      for (let i = 0; i < 3 && (await p.locator('[data-action="cast6"]').count()); i++) await action(6)
      await action(7)
      await action(22)
      await action(8)
      await action(17)
      await action(18)
      const all = await read()
      assert.equal(all.ending, 2)
      assert.equal(all.airwaves.tapes.length, 2)
      assert.deepEqual(all.airwaves.tapes[0], sent.airwaves.tapes[0])
      await resume()
      await action(3)
      await action(17)
      await action(18)
      assert.doesNotMatch(await voice(), /Вера|Vera/)
      await action(9)
      await action(4)
      await action(17)
      await action(18)
      assert.match(await voice(), /Вера|Vera/)
    }
    console.log(
      engine,
      lang,
      width,
      mode,
      missing ? 'missing APIs' : 'speech and mute',
      full ? 'indoor desk' : 'studio door, sealed original and upgrade',
      'passed'
    )
  } catch (e) {
    if (shots) await p.screenshot({ path: shots + '/fail.jpg' })
    console.log(errors)
    throw e
  } finally {
    await p.close()
  }
}
try {
  await run('ru', 1280, 720, 0)
  await run('de', 320, 568, 1)
  await run('en', 844, 390, 2, true)
  await run('ru', 390, 844, 2)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
