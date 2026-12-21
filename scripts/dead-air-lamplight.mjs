import { audioProbe, expectRecording } from './dead-air-audio-probe.mjs'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
const app = process.env.BASE_URL
  ? null
  : await createServer({
      logLevel: 'error',
      cacheDir: 'tmp/dead-air/vite-table-' + (process.env.ENGINE || 'chromium'),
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
async function run(lang, width, height, flat = false, fallback = false) {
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
  try {
    if (fallback) await page.route('**/dead-air/voices/*/*.mp3*', (route) => route.abort())
    else if (!flat) await page.addInitScript(audioProbe)
    await page.addInitScript(({ flat, fallback }) => {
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
      } else if (fallback) {
        Object.defineProperty(window, 'speechSynthesis', {
          value: {
            addEventListener() {},
            getVoices: () => [],
            cancel() {},
            resume() {},
            speak(a) {
              window.spoken = [a.lang, a.text]
              ;(window.lines ??= []).push(a)
              a.dispatchEvent(new Event('start'))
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
    }, { flat, fallback })
    await go()
    await button('crate').waitFor()
    assert.equal(await page.locator('html').getAttribute('lang'), lang)
    await click('crate')
    for (const id of lang === 'ru' && !flat ? [0, 1, 2, 3, 4, 5] : [0]) {
      await click('carriage' + id)
      await visible()
      await click('lamplight')
      await check()
      const ray = page.locator('#nt-ray')
      await ray.waitFor()
      if (id === 0) {
        await page.keyboard.press('ArrowLeft')
        assert.equal(await ray.inputValue(), '46')
        await page.keyboard.press('ArrowRight')
        assert.equal(await ray.inputValue(), '50')
        await page.keyboard.press('Escape')
        await click('lamplight')
      }
      const locate = async (value) => {
        await ray.evaluate((el, v) => {
          el.value = String(v)
          el.dispatchEvent(new Event('input', { bubbles: true }))
        }, value)
        assert.ok(await button('asklight').isEnabled())
      }
      await locate(28)
      if (shots) {
        await page.waitForTimeout(960)
        await snap('glint' + id)
      }
      const name = await button('asklight').innerText()
      await click('asklight')
      const reply = page.locator('#car-story [data-voice]')
      await reply.waitFor()
      if (!flat) assert.equal((await read()).sleeve.scenes[id].memory, 1)
      if (fallback) {
        await page.waitForFunction((text) => window.spoken?.[1] === text, await reply.innerText())
        const message = await page.evaluate(() => window.spoken)
        assert.equal(message[0].slice(0, 2), lang)
        assert.equal(message[1], await reply.innerText())
        await page.evaluate(() => {
          for (const node of window.lines.slice(0, -1)) {
            node.dispatchEvent(new Event('end'))
            node.dispatchEvent(new Event('error'))
          }
        })
      } else if (!flat) {
        const role = ['vega', 'ruslan', 'kira', 'sol', 'grom', 'nika'][id]
        await expectRecording(page, lang, 'glint-' + role + '-a')
      }
      if (shots) {
        await page.waitForTimeout(1340)
        await snap('held' + id)
      }
      const first = await reply.innerText()
      await click('lamplight')
      await locate([90, 84, 69, 57, 54, 70][id])
      assert.notEqual(await button('asklight').innerText(), name)
      await click('asklight')
      assert.notEqual(await reply.innerText(), first)
      if (!flat) assert.equal((await read()).sleeve.scenes[id].memory, 2)
      await click('lamplight')
      await click('lampshade')
      await page.locator('#nt-time').waitFor()
      if (id === 5 || flat) {
        await click('replynow')
        await ray.waitFor()
        if (!flat) assert.equal((await read()).sleeve.scenes[id].memory, 2)
        await click('lampshade')
      }
      await reply.waitFor({ timeout: 26000 })
      if (!flat) assert.equal((await read()).sleeve.scenes[id].memory, 3)
      await check()
      await click('unlight')
      await click('back')
    }
    if (!flat) {
      await go()
      await click('crate')
      await click('carriage0')
      await visible()
      assert.equal((await read()).sleeve.scenes[0].memory, 3)
      await click('lamplight')
      await click('lang')
      await page.locator('#nt-ray').waitFor()
      await click('mute')
      await page.keyboard.press('Escape')
      await check()
    }
    console.log(
      lang,
      width,
      flat ? 'no WebGL, storage, voice or audio' : 'lamp, details, quiet, return, mute, reload and language OK'
    )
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
  await run('de', 844, 390, false, true)
  await run('en', 320, 640, true)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await app?.close()
}
