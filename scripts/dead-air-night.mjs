import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
const app = process.env.BASE_URL
  ? null
  : await createServer({
      logLevel: 'error',
      cacheDir: 'tmp/dead-air/vite-night-' + (process.env.ENGINE || 'chromium'),
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
await app?.listen()
const url = process.env.BASE_URL || app.resolvedUrls.local[0]
const browser =
  process.env.ENGINE === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(
        process.env.CHROMIUM_PATH
          ? { executablePath: process.env.CHROMIUM_PATH }
          : existsSync(chromium.executablePath())
          ? {}
          : { channel: 'chrome' }
      )
const shots = process.env.SHOTS
if (shots) await mkdir(shots, { recursive: true })
const errors = []
async function run(lang, width, height, flat = false) {
  if (process.env.LANG_TEST && process.env.LANG_TEST !== lang) return
  const touch = width < 1000
  const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch })
  page.setDefaultTimeout(5800)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.text().includes('Car 07') || e.type() === 'error') console.log(e.text().slice(-300))
    if (e.type() === 'error' && e.text().includes('Shader Error')) errors.push(e.text())
  })
  const button = (act) => page.locator('[data-action="' + act + '"]').first()
  const click = (act) => (touch ? button(act).tap() : button(act).click())
  const snap = async (label) => {
    if (shots) await page.screenshot({ path: shots + '/' + lang + '-' + label + '.jpg', quality: 94 })
  }
  page.setDefaultTimeout(13000)
  const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('dead-air.tape.1') || 'null'))
  const check = async () => {
    for (const sel of ['#stage', '#car-story', '.mx-board', '.pr-sheet']) {
      const el = page.locator(sel)
      if (await el.count())
        assert.ok(await el.evaluate((e) => e.scrollWidth - e.clientWidth < 3), sel + ' overflow ' + lang)
    }
  }
  const go = async () => page.goto(new URL('/dead-air/?lang=' + lang, url).href)
  const visible = async () => {
    await page.locator('#overnight').waitFor()
    if (!flat && process.env.ENGINE !== 'webkit')
      await page.waitForFunction(() => document.querySelector('#overnight').style.opacity === '1', null, {
        timeout: 13000,
      })
  }
  const save = 'dead-air.port.1'
  const move = async (x, z) => {
    await go()
    await button('world').waitFor()
    await page.evaluate(
      ({ save, x, z }) =>
        localStorage.setItem(save, JSON.stringify({ ...JSON.parse(localStorage.getItem(save)), x, z, ride: false })),
      { save, x, z }
    )
    await go()
    await click('world')
    await page.locator('#port[data-view]').waitFor()
    await page.keyboard.press('e')
    await page.locator('.record-card').waitFor()
    await check()
  }
  try {
    await page.addInitScript((flat) => {
      if (flat) {
        const normal = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (name, ...args) {
          return name === 'webgl2' ? null : normal.call(this, name, ...args)
        }
        for (const name of [
          'AudioContext',
          'webkitAudioContext',
          'OfflineAudioContext',
          'speechSynthesis',
          'localStorage',
        ])
          Object.defineProperty(window, name, {
            get() {
              return undefined
            },
          })
      } else {
        Object.defineProperty(window, 'speechSynthesis', {
          value: {
            addEventListener() {},
            getVoices: () => [],
            cancel() {},
            resume() {},
            speak(a) {
              window.spoken = [a.lang, a.text]
            },
          },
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
    }, flat)
    await go()
    await button('crate').waitFor()
    assert.equal(await page.locator('html').getAttribute('lang'), lang)
    await page.waitForTimeout(360)
    await snap('home')
    await click('crate')
    await check()
    await snap('album')
    await click('carriage0')
    await visible()
    await check()
    await page.waitForTimeout(550)
    await snap('vega')
    await click('pledge1')
    await check()
    await snap('pledge')
    await click('arranger')
    await check()
    await click('spin')
    await page.waitForSelector('.mx-cell.sounding')
    await click('note1')
    assert.equal(await button('note1').getAttribute('aria-pressed'), 'true')
    await click('undo')
    assert.equal(await button('note1').getAttribute('aria-pressed'), 'false')
    await click('tempo')
    await snap('edit')
    await click('mute')
    await click('mute')
    await click('press')
    if (flat) {
      await click('lang')
      await click('locate0')
      await page.locator('#port[data-view=map]').waitFor()
      console.log(lang, width, 'no WebGL, storage, audio or voice OK')
      return
    }
    assert.equal((await read()).relations[0], 2)
    assert.equal((await read()).sleeve.scenes[0].bpm, 2)
    await page.waitForTimeout(80)
    assert.equal((await page.evaluate(() => window.spoken[0])).slice(0, 2), lang)
    await click('locate0')
    await page.locator('#port[data-view]').waitFor()
    assert.equal(await page.evaluate((name) => JSON.parse(localStorage.getItem(name)).course, save), 10)
    await snap('route')
    await move(25, 47)
    await snap('record')
    await click('sample')
    await click('carriage0')
    await visible()
    await click('hear0')
    await click('dock')
    await click('decision')
    assert.ok(await button('cut2').isDisabled())
    assert.ok(await button('cut3').isDisabled())
    await click('cut1')
    await click('decision')
    await click('dock')
    await click('locate1')
    await move(72, -81)
    await click('carriage0')
    await visible()
    const repair = lang === 'de'
    if (repair) {
      await click('decision')
      await click('cut2')
      await click('commit')
      assert.equal((await read()).sleeve.scenes[0].trust, 1)
      await click('dock')
      assert.ok(await button('reconcile').isDisabled())
    }
    await click('arranger')
    await check()
    await click('note24')
    await click('note33')
    await click('spin')
    await page.waitForTimeout(500)
    await snap('mix')
    await click('spin')
    if (lang === 'ru' && process.env.ENGINE !== 'webkit') {
      const download = page.waitForEvent('download')
      await click('copywav')
      const wav = await download
      if (shots) await wav.saveAs(shots + '/Side-B.wav')
      const buf = await import('node:fs/promises').then(async (fs) => fs.readFile(await wav.path()))
      assert.equal(buf.toString('ascii', 0, 4), 'RIFF')
      assert.equal(buf.readUInt32LE(24), 44100)
      assert.equal(buf.readUInt16LE(22), 2)
      let peak = 0,
        power = 0,
        diff = 0
      for (let i = 44; i < buf.length; i += 4) {
        const s = buf.readInt16LE(i)
        peak = Math.max(peak, Math.abs(s))
        power += s * s
        diff += Math.abs(s - buf.readInt16LE(i + 2))
      }
      console.log(
        'WAV',
        buf.length,
        'peak',
        peak,
        'RMS',
        Math.sqrt((power * 4) / (buf.length - 44)),
        'stereo delta',
        diff
      )
      assert(peak > 50 && peak < 32767 && diff > 0)
    }
    await click('press')
    if (repair) await click('reconcile')
    else {
      await click('cut3')
      await check()
      await snap('confirm')
      await click('commit')
    }
    await click(repair ? 'heart1' : 'heart2')
    const t = await read()
    assert.equal(t.relations[0], 3)
    assert.equal(t.sleeve.selected, 0)
    assert.equal(t.sleeve.scenes[0].trust, 2)
    assert.equal(t.sleeve.scenes[0].cut, repair ? 2 : 3)
    assert.equal(t.cash, repair ? 200 : 125)
    await check()
    await page.waitForTimeout(340)
    await snap('bond')
    await click('world')
    await page.locator('#port[data-view]').waitFor()
    await page.keyboard.press('m')
    await button('crewcall').waitFor()
    await check()
    await snap('support')
    await click('trackscore0')
    await page.keyboard.press('m')
    assert.equal(await button('trackscore0').getAttribute('aria-pressed'), 'true')
    await click('trackscore0')
    await page.keyboard.press('m')
    assert.equal(await button('trackscore0').getAttribute('aria-pressed'), 'false')
    await click('crate')
    await click('carriage0')
    await visible()
    await click('crate')
    for (let i = 1; i < 6; i++) {
      await click('carriage' + i)
      await visible()
      await check()
      if (shots) await page.waitForTimeout(450)
      await snap('story' + i)
      await click('back')
    }
    console.log(lang, width, 'live route, two recordings, mixer, trust, contact, six guests OK')
  } catch (error) {
    await snap('failed')
    console.error(
      await page
        .locator('#stage')
        .innerText()
        .then((s) => s.slice(-240)),
      errors
    )
    throw error
  } finally {
    await page.close()
  }
}
try {
  await run('ru', 1440, 900)
  await run('de', 390, 844)
  await run('en', 844, 390)
  await run('en', 320, 640, true)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await app?.close()
}
