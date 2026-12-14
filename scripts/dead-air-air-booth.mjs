// Run a local server/dead-air/relay.mjs on 8789 or provide RELAY=ws://127.0.0.1:PORT.
// MATRIX=1 SHOTS=tmp/booth node scripts/dead-air-air-booth.mjs
// Test one browser, three real WebSocket connections, and no WebGL on both guest devices.
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
const before = !!process.env.BEFORE
const shots = process.env.SHOTS
if (shots) await mkdir(shots, { recursive: true })
const relay = process.env.RELAY || 'ws://127.0.0.1:8789'
const repo = path.dirname(fileURLToPath(import.meta.resolve('vite/package.json')))
const server = process.env.BASE_URL
  ? null
  : await createServer({
      configFile: false,
      cacheDir: shots?.startsWith('.work/') ? '.work/vite-booth' : 'tmp/vite-booth',
      logLevel: 'error',
      server: {
        host: '127.0.0.1',
        port: Number(process.env.PORT) || 0,
        strictPort: true,
        open: false,
        hmr: false,
        watch: null,
        fs: { allow: [process.cwd(), path.dirname(repo)] },
        proxy: { '/dead-air/wire': { target: relay, ws: true } },
      },
    })
const records = [],
  errors = []
let browser
try {
  await server?.listen()
  const url = new URL('/dead-air/?lang=', process.env.BASE_URL || server.resolvedUrls.local[0]).href
  browser = process.env.WEBKIT
    ? await webkit.launch()
    : await chromium.launch(
        process.env.CHROMIUM_PATH
          ? { executablePath: process.env.CHROMIUM_PATH }
          : existsSync(chromium.executablePath())
          ? {}
          : { channel: 'chrome' }
      )
  async function participant(lang, w, h, flat, reduced = false) {
    const page = await browser.newPage({
      viewport: { width: w, height: h },
      isMobile: w < 900,
      hasTouch: w < 900,
      reducedMotion: reduced ? 'reduce' : 'no-preference',
      serviceWorkers: 'block',
    })
    page.setDefaultTimeout(12000)
    page.on('pageerror', (e) => errors.push(String(e)))
    page.on('console', (e) => {
      if (e.type() === 'error' && e.text().includes('Shader Error')) errors.push(e.text())
    })
    await page.addInitScript(
      ({ lang, flat }) => {
        localStorage.setItem('spielzeuge.lang', lang)
        localStorage.setItem('dead-air.mute', '1')
        if (flat) {
          const original = HTMLCanvasElement.prototype.getContext
          HTMLCanvasElement.prototype.getContext = function (key, args) {
            return key === '2d' ? original.call(this, key, args) : null
          }
        }
      },
      { lang, flat }
    )
    await page.goto(url + lang, { waitUntil: 'domcontentloaded' })
    const control = (id) => page.locator('[data-action="' + id + '"]').first()
    const click = (id) => control(id).click()
    const shot = async (label) => {
      await page.evaluate(() => document.fonts.ready)
      await page.waitForTimeout(330)
      const dim = await page.evaluate(() => {
        const art = document.querySelector('air-booth')
        const scroll = document.querySelector('#stage').getBoundingClientRect()
        const launch = document.querySelector('.card .hot')
        const visible = !launch || launch.getBoundingClientRect().bottom <= scroll.bottom + 1
        const painted = !!art?.hasAttribute('data-painted')
        const clip = [...document.querySelectorAll('.arcade button,.arcade .air-title,.arcade .air-state')]
          .filter((a) => a.scrollWidth > a.clientWidth + 1)
          .map((a) => a.dataset.action || a.textContent)
        const seatNumbers = [...document.querySelectorAll('.crew-seats .seat')].map((e) =>
          e.classList.contains('filled')
        )

        const stage = document.querySelector('#stage')
        const positions = {}
        for (const id of ['.arcade', '.arcade article', '.crew-seats', '.modes', '.monitor', '.card .hot']) {
          const el = document.querySelector(id)
          if (!el) continue
          const { x, y, width, height } = el.getBoundingClientRect()
          positions[id] = [x, y, width, height].map(Math.round)
        }
        const records = [...document.querySelectorAll('.arcade .seat')].map((e) => [
          e.textContent.trim(),
          e.scrollWidth - e.clientWidth,
        ])
        return {
          w: innerWidth,
          h: innerHeight,
          x: stage.scrollWidth - stage.clientWidth,
          y: stage.scrollHeight - stage.clientHeight,
          overflow: document.documentElement.scrollWidth - innerWidth,
          positions,
          records,
          visible,
          painted,
          clip,
          seatNumbers,
        }
      })
      records.push({ lang, label, ...dim })
      if (shots) await page.screenshot({ path: shots + '/' + lang + '-' + label + '.png' })
      if (!before) {
        assert.ok(dim.overflow <= 1 && dim.x <= 1, JSON.stringify(dim))
        assert.ok(
          dim.records.every(([, v]) => v <= 1),
          JSON.stringify(dim.records)
        )
        assert.equal(dim.records.length, 3)
        assert.ok(dim.painted, '2D radio missing: ' + label)
        assert.deepEqual(dim.clip, [], 'Internal label overflow ' + JSON.stringify(dim))
        const { w, h } = dim
        if (w >= 375 && h >= 760) assert.ok(dim.visible, 'Launch not visible: ' + JSON.stringify(dim))
        assert.ok(dim.seatNumbers[0] && (!dim.seatNumbers[2] || dim.seatNumbers[1]))
      }
    }
    await control('arcade').waitFor()
    return { page, control, click, shot }
  }
  async function motion(page, moving) {
    await page.waitForTimeout(160)
    const frames = await page.locator('air-booth canvas').evaluate(async (c) => {
      const a = c.toDataURL()
      await new Promise((f) => setTimeout(f, 300))
      return [a !== c.toDataURL(), c.width, c.height]
    })
    assert.deepEqual(frames, [moving, 384, 136])
  }
  async function portrait(page) {
    const film = await page.evaluate(async () => {
      const s = document.createElement('canvas')
      s.width = 720
      s.height = 240
      const ctx = s.getContext('2d')
      const { drawBoothSeat } = await import('/src/dead-air/air-booth.ts')
      const colors = []
      for (let i = 0; i < 3; i++) {
        ctx.save()
        ctx.translate(i * 240, 0)
        drawBoothSeat(ctx, i)
        ctx.restore()
        const data = ctx.getImageData(i * 240, 0, 240, 240).data
        colors.push(new Set(new Uint32Array(data.buffer)).size)
      }
      return { image: s.toDataURL(), colors }
    })
    assert.ok(film.colors.every((v) => v > 300))
    assert.equal(new Set(film.colors).size, 3)
    if (shots) await writeFile(path.join(shots, 'print.png'), Buffer.from(film.image.split(',')[1], 'base64'))
  }
  async function pad(page) {
    await page.evaluate(() => {
      const pad = { index: 0, buttons: Array.from({ length: 16 }, () => ({ pressed: false })), axes: [0, 0] }
      Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [pad] })
      document.querySelector('[data-action=count1]').focus()
    })
    const press = async (code) =>
      page.evaluate(async (code) => {
        const b = navigator.getGamepads()[0].buttons[code]
        const wait = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))
        await wait()
        b.pressed = true
        await wait()
        b.pressed = false
        await wait()
      }, code)
    await press(15)
    assert.equal(await page.evaluate(() => document.activeElement?.dataset.action), 'count2')
    await press(0)
    await page.locator('air-booth[data-count="2"]').waitFor()
    await page.evaluate(() => {
      delete navigator.getGamepads
    })
  }
  async function unplug(user) {
    // Test in a real lobby, without breaking the separate game monitor.
    await user.page.evaluate(() => {
      const real = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (...args) {
        return this.closest('air-booth') ? null : real.apply(this, args)
      }
    })
    await user.click('count2')
    await user.page.locator('air-booth[data-count="2"]').waitFor()
    assert.equal(await user.page.locator('air-booth[data-painted]').count(), 0)
    assert.equal(await user.page.locator('.air-standin:visible').count(), 3)
    if (shots) await user.page.screenshot({ path: shots + '/standin.png' })
    await user.click('count3')
    assert.equal(await user.page.locator('.crew-seats .filled').count(), 3)
  }
  const host = await participant('ru', 1366, 768, !!process.env.FLAT)
  await host.click('arcade')
  await host.shot('one')
  if (!before) {
    await motion(host.page, true)
    if (!process.env.BASE_URL) await portrait(host.page)
    await pad(host.page)
  }

  await host.click('count3')
  await host.click('mode3')
  await host.shot('three')
  if (!before) {
    assert.equal(await host.page.locator('.crew-seats .filled').count(), 3)
  }
  await host.click('mode4')
  await host.click('fighter')
  await host.shot('rotate')
  if (!before) {
    const labels = await host.page.locator('.seat .air-title').allTextContents()
    assert.deepEqual(labels, ['Руслан', 'Кира', 'Вега'])
    await host.page.emulateMedia({ reducedMotion: 'reduce' })
    await motion(host.page, false)
    await host.page.emulateMedia({ reducedMotion: 'no-preference' })
    await motion(host.page, true)
  }

  await host.click('back')
  await host.click('online')
  await host.click('create')
  await host.page.locator('#pin').waitFor()
  const pin = (await host.page.locator('#pin').innerText()).trim()
  await host.shot('room1')
  const join = async (guest) => {
    await guest.click('online')
    await guest.page.locator('#code').fill(pin)
    await guest.click('join')
    await guest.page.locator('#pin').waitFor()
  }
  const peer = await participant('de', 390, 844, true, true)
  await peer.click('arcade')
  await peer.click('count2')
  await peer.shot('two')
  if (!before) await motion(peer.page, false)
  await peer.click('back')
  await join(peer)
  await host.page.locator('.crew-seats .filled:nth-of-type(2)').first().waitFor()
  await host.shot('room2')
  await peer.shot('guest2')
  const third = await participant('en', 844, 390, true)
  await third.click('arcade')
  await third.click('count3')
  await third.click('mode7')
  await third.shot('three')
  if (process.env.MATRIX) {
    for (const [width, height] of [
      [320, 568],
      [360, 640],
      [390, 844],
      [412, 845],
      [568, 320],
      [640, 360],
      [768, 1024],
      [1024, 768],
    ]) {
      await third.page.setViewportSize({ width, height })
      await third.shot('couch-' + width)
    }
    await third.page.setViewportSize({ width: 844, height: 390 })
  }
  await third.click('back')
  await join(third)
  await host.page.waitForFunction(() => document.querySelectorAll('.crew-seats .filled').length === 3)
  await host.page.locator('#match-selector').selectOption('surge')
  await host.shot('room3')
  if (process.env.MATRIX) {
    for (const [width, height] of [
      [390, 844],
      [320, 568],
      [844, 390],
      [1280, 720],
    ]) {
      await host.page.setViewportSize({ width, height })
      await host.shot('online-' + width)
    }
    await host.page.setViewportSize({ width: 1366, height: 768 })
  }
  await peer.shot('guest3')
  await third.shot('guest3')
  await third.page.setViewportSize({ width: 320, height: 568 })
  await third.shot('guest-mini')
  await third.page.close()
  await host.page.waitForFunction(() => document.querySelectorAll('.crew-seats .filled').length === 2)
  await host.shot('two-left')
  await host.click('back')
  await peer.page.waitForFunction(
    () => !document.querySelector('#pin') || document.querySelectorAll('.seat.filled').length === 1
  )
  if (!before) {
    if (!(await host.control('arcade').isVisible())) await host.click('back')
    await host.click('arcade')
    await unplug(host)
  }
  assert.deepEqual(errors, [])
} finally {
  if (shots) await writeFile(path.join(shots, 'metrics.json'), JSON.stringify(records, null, 2))
  for (const m of records)
    console.log(
      m.lang,
      m.label,
      m.w,
      m.h,
      'x',
      m.x,
      'y',
      m.y,
      'crew',
      m.positions['.crew-seats'],
      'monitor',
      m.positions['.monitor']
    )
  for (const error of errors) console.log(error)
  await browser?.close()
  await server?.close()
}
