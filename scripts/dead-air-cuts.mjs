// Exercise the real director from the arcade and the street. Measure the
// dialogue signal after the game's mixer without sending it to the host.
import { existsSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'

const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
const server = process.env.BASE_URL
  ? null
  : await createServer({
      configFile: false,
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
const errors = []
const shots = process.env.SHOTS
if (shots) mkdirSync(shots, { recursive: true })
let browser
try {
  await server?.listen()
  const url = new URL('/dead-air/', process.env.BASE_URL || server.resolvedUrls.local[0])
  browser =
    engine === 'webkit'
      ? await webkit.launch()
      : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
  async function visit(lang, width, height, mode) {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: width < 960,
      hasTouch: true,
      reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference',
    })
    page.setDefaultTimeout(10500)
    const files = []
    page.on('pageerror', (e) => errors.push(e.message))
    if (process.env.TRACE) page.on('console', (m) => console.log(m.type(), m.text().slice(0, 200)))
    page.on('response', (r) => {
      if (r.url().includes('/dead-air/voices/') && r.ok()) files.push(new URL(r.url()).pathname)
      if (r.status() >= 400 && r.url().includes('/dead-air/')) errors.push(r.status() + ' ' + r.url())
    })
    await page.addInitScript((mode) => {
      localStorage.setItem(
        'dead-air.mix.1',
        JSON.stringify({ pick: 'off', levels: { effects: 0, score: 0, speech: 100 } })
      )
      Object.defineProperty(window, 'speechSynthesis', { value: undefined })
      if (mode === 'room')
        localStorage.setItem('dead-air.port.1', JSON.stringify({ clock: 80, x: 10, z: 50, room: 0, ride: false }))
      if (mode === 'flat') {
        const original = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (name, ...args) {
          return name === 'webgl2' ? null : original.call(this, name, ...args)
        }
        for (const key of ['AudioContext', 'webkitAudioContext', 'localStorage'])
          Object.defineProperty(window, key, { value: undefined })
        return
      }
      const original = AudioNode.prototype.connect
      window.signal = () => {
        if (!window.meter || window.meter.context.state !== 'running') return false
        const data = new Float32Array(4096)
        window.meter.getFloatTimeDomainData(data)
        return data.some((n) => Math.abs(n) > 0.0005)
      }
      AudioNode.prototype.connect = function (node, ...args) {
        if (node === this.context.destination) {
          const meter = (window.meter = this.context.createAnalyser())
          meter.fftSize = 4096
          const quiet = this.context.createGain()
          quiet.gain.value = 0
          original.call(this, meter)
          original.call(meter, quiet)
          original.call(quiet, node)
          return node
        }
        return original.call(this, node, ...args)
      }
    }, mode)
    const action = (a, k = 'action') => page.locator(`[data-${k}="${a}"]:visible`).first().tap()
    const cut = (a) => action(a, 'cut')
    const shutter = page.locator('.cut[data-shot]')
    const ready = async (key) => {
      const format = key === 'studio' ? '3d' : 'live'
      await page.locator(`.cut[data-shot=${key}][data-format="${format}"].cut-lines`).waitFor()
      if (format === 'live') {
        assert.equal(await shutter.locator('img').count(), 0)
        const view = shutter.locator('canvas#entrance')
        await view.waitFor()
        if (mode === 'flat') assert.equal(await view.getAttribute('data-layer'), 'canvas')
        if (key === 'drive' && mode !== 'flat') await shutter.locator('canvas[data-layer="webgl"]').waitFor()
      }
      const trouble = await shutter.evaluate((el) => {
        const buttons = [...el.querySelectorAll('button')]
        return [...buttons, el.querySelector('#cut-location'), el.querySelector('.cut-dialogue')]
          .filter((n) => {
            const b = n.getBoundingClientRect()
            return (
              (!n.textContent.trim() && !n.getAttribute('aria-label')) ||
              b.left < -0.25 ||
              b.right > innerWidth + 0.25 ||
              b.top < 0 ||
              b.bottom > innerHeight + 0.25 ||
              n.scrollWidth - n.clientWidth > 2 ||
              (n.tagName === 'BUTTON' &&
                !n.contains(document.elementFromPoint(b.x + b.width * 0.5, b.y + b.height * 0.5)))
            )
          })
          .map((n) => n.outerHTML)
      })
      assert.deepEqual(trouble, [])
      if (shots) await page.screenshot({ path: shots + '/' + engine + '-' + lang + '-' + key + '.jpg', quality: 92 })
    }
    const play = () => page.locator('#shell[data-screen=play]:not([inert]) #game').waitFor()
    const has = (l, id) => files.includes('/dead-air/voices/' + l + '/' + id + '.mp3')
    try {
      await page.goto(url.href + '?lang=' + lang)
      if (mode === 'room') {
        await action('world')
        await page.locator('#port[data-view]').waitFor()
        await action('interact', 'port')
        await action('inside')
        await ready('studio')
        const before = await page.evaluate(() => JSON.parse(localStorage.getItem('dead-air.port.1')))
        assert.equal(before.room, 7)
        await page.waitForFunction(() => window.signal())
        assert.ok(has(lang, 'door-studio'))
        await page.keyboard.press('Escape')
        await page.locator('#port.pr-interior').waitFor()
        await action('mount', 'port')
        await action('interact', 'port')
        await action('inside')
        assert.equal(await shutter.count(), 0, 'repeat visit interrupted')
        await page.locator('#port.pr-interior').waitFor()
        return
      }
      await action('arcade')
      if (mode === 'flat') {
        await action('mode1')
        await action('launch')
        await ready('brawl')
        await cut('skip')
        await play()
        await action('pause')
        return
      }
      if (mode === 'reduced') {
        await action('mode6')
        await action('launch')
        await ready('jump')
        await page.waitForFunction(() => window.signal())
        assert.ok(has(lang, 'in-jump'))
        await play()
        await action('pause')
        assert.equal(await shutter.count(), 0)
        return
      }
      await action('launch')
      await ready('drive')
      await page.waitForFunction(() => window.signal())
      assert.ok(has(lang, 'in-drive'))
      await cut('pause')
      await page.waitForFunction(() => !window.signal())
      const time = () => shutter.evaluate((el) => el.style.getPropertyValue('--time'))
      const p = await time()
      await page.waitForTimeout(250)
      assert.equal(await time(), p)
      await cut('language')
      assert.equal(await page.locator('html').getAttribute('lang'), 'de')
      assert.match(await page.locator('.cut-dialogue').innerText(), /Vega/i)
      await cut('pause')
      await page.waitForFunction(() => window.signal())
      assert.ok(has('de', 'in-drive'))
      await cut('mute')
      await page.waitForFunction(() => !window.signal())
      await page.keyboard.press('Space')
      await play()
      await action('pause')
      await action('exit')
      await action('launch')
      assert.equal(await shutter.count(), 0)
      await play()
      await action('pause')
      await action('radio')
      const pref = page.locator('.sp-scenes')
      await pref.tap()
      assert.equal(await page.evaluate(() => localStorage.getItem('dead-air.cuts')), 'always')
      await pref.tap()
      await action('stop')
      await action('exit')
      await action('mode2')
      await action('launch')
      await play()
      assert.equal(await shutter.count(), 0)
      await page.reload()
      assert.equal(await page.evaluate(() => localStorage.getItem('dead-air.cuts')), 'off')
    } catch (e) {
      console.error(
        errors,
        files,
        await page.evaluate(() => [
          document.querySelector('#shell').dataset.screen,
          document.querySelector('.cut')?.outerHTML.slice(0, 260),
        ])
      )
      throw e
    } finally {
      await page.close()
    }
  }
  for (const item of [
    ['ru', 844, 390, 'audio'],
    ['de', 320, 568, 'room'],
    ['en', 390, 844, 'reduced'],
    ['ru', 568, 320, 'flat'],
  ]) {
    await visit(...item)
    console.log(engine, ...item, 'passed')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  await server?.close()
}
