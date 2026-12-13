import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { mkdir, readFile } from 'node:fs/promises'
import { createServer } from 'vite'
import { chromium, webkit } from 'playwright-core'
import assert from 'node:assert/strict'
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const server = process.env.BASE_URL
  ? undefined
  : await createServer({
      configFile: false,
      cacheDir: 'tmp/dead-air/camera-' + engine,
      server: {
        host: '127.0.0.1',
        port: 0,
        open: false,
        hmr: false,
        watch: null,
        fs: { allow: [process.cwd(), fileURLToPath(new URL('../..', import.meta.resolve('three')))] },
      },
      logLevel: 'error',
    })
if (server) await server.listen()
const root = new URL('/dead-air/', process.env.BASE_URL || server.resolvedUrls.local[0])
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const shots = process.env.SHOTS
if (shots) await mkdir(shots, { recursive: true })
const errors = []
async function check(lang, w, h, hero, missing = false) {
  const page = await browser.newPage({
    viewport: { width: w, height: h },
    hasTouch: true,
    isMobile: w < 1000,
    reducedMotion: hero === 2 ? 'reduce' : 'no-preference',
    acceptDownloads: true,
  })
  page.setDefaultTimeout(15500)
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error' || /WebGL.*INVALID/.test(m.text())) {
      errors.push(m.text())
      console.error(m.text().slice(-440))
    }
  })
  const capture = async (tag) => {
    if (shots) await page.screenshot({ path: shots + '/' + lang + '-' + w + '-' + tag + '.jpg', quality: 94 })
  }
  const touch = (action) =>
    page
      .locator('[data-action="' + action + '"]:visible')
      .first()
      .tap()
  const shot = (id) => page.locator('[data-shot="' + id + '"]')
  const key = (code) => page.keyboard.press(code)
  const save = () => page.evaluate(() => localStorage.getItem('dead-air.port.1'))
  if (missing)
    await page.addInitScript(() => {
      const prior = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (n, ...args) {
        return n === 'webgl2' ? null : prior.call(this, n, ...args)
      }
    })
  try {
    await page.goto(root.href + '?lang=' + lang)
    for (let i = 0; i < hero; i++) await touch('heroRight')
    await touch('world')
    await page.locator('#port[data-view]').waitFor()
    const render = await page.locator('#port').getAttribute('data-view')
    assert.equal(render, missing ? 'map' : '3d')
    if (w === 1366 && !missing) {
      // Sprint drains the visible meter only while both controls remain active.
      const gas = () => page.locator('#pr-gas').evaluate((n) => parseFloat(n.style.width))
      const waitMeter = (below, value) =>
        page.waitForFunction(
          ([below, value]) => {
            const energy = parseFloat(document.querySelector('#pr-gas').style.width)
            return below ? energy < value : energy > value
          },
          [below, value],
          { timeout: 5000 }
        )
      await page.keyboard.down('ShiftLeft')
      await page.keyboard.down('KeyW')
      await waitMeter(true, 95)
      await key('KeyP')
      await shot('shoot').waitFor()
      const held = await gas()
      await key('KeyP')
      await waitMeter(true, held - 4)
      await key('KeyM')
      await page.locator('#pr-big').waitFor()
      await key('KeyP')
      await shot('shoot').waitFor()
      const paused = await gas()
      await page.keyboard.up('KeyW')
      await page.keyboard.up('ShiftLeft')
      await key('KeyP')
      await waitMeter(false, paused + 3)
    }
    await page.locator('[data-port="map"]').tap()
    await page.locator('#pr-big').waitFor()
    await capture('map')
    if (missing) {
      assert.equal(await page.locator('[data-action=film]').count(), 0)
      await key('KeyP')
      assert.equal(await page.locator('#pr-big').count(), 1)
      return
    }
    const before = await save()
    await touch('film')
    await shot('shoot').waitFor()
    await capture('open')
    const dims = await page.locator('.pic-room button').evaluateAll((ns) =>
      ns.map((n) => {
        const r = n.getBoundingClientRect()
        return [n.ariaLabel, r.x, r.y, r.right, r.bottom]
      })
    )
    const bad = dims.filter(
      ([name, x, y, right, bottom]) => !name || x < -0.25 || y < 0 || right > w + 0.25 || bottom > h + 0.25
    )
    assert.deepEqual(bad, [])
    const label = { ru: 'Сохранить кадр', de: 'Bild speichern', en: 'Save frame' }[lang]
    assert.equal(await shot('shoot').getAttribute('aria-label'), label)
    await shot('closer').tap()
    await shot('closer').tap()
    await shot('left').tap()
    await shot('stock').tap()
    await shot('focus').tap()
    await shot('focus').tap()
    await key('KeyQ')
    await capture('zoom')
    await page.touchscreen.tap(Math.round(w * 0.15), Math.round(h * 0.36))
    await page.locator('.pic-aim').waitFor()
    await capture('refocus')
    await page.mouse.move(w * 0.62, h * 0.45)
    await page.mouse.down()
    await page.mouse.move(w * 0.65, h * 0.44, { steps: 5 })
    await page.mouse.up()
    await page.locator('.pic-aim').waitFor({ state: 'hidden' })
    if (w === 1366) {
      await touch('lang')
      assert.notEqual(await shot('shoot').getAttribute('aria-label'), label)
      await touch('lang')
      await touch('lang')
      assert.equal(await shot('shoot').getAttribute('aria-label'), label)
      await capture('remount')
    }
    const wait = page.waitForEvent('download')
    await shot('shoot').tap()
    const download = await wait
    const png = await readFile(await download.path())
    const width = png.readUInt32BE(16),
      height = png.readUInt32BE(20)
    assert.ok(png.length > 21000 && width >= w && height >= h, [width, height, png.length])
    assert.match(download.suggestedFilename(), /^DEAD-AIR-89-9-\d+-2\.png$/)
    if (shots) await download.saveAs(shots + '/' + lang + '-' + w + '-print.png')
    await download.delete()
    await shot('reset').tap()
    assert.equal(await save(), before)
    await shot('exit').tap()
    await page.locator('#pr-dialog').waitFor({ state: 'hidden' })
    await key('KeyP')
    await shot('shoot').waitFor()
    await key('ArrowLeft')
    await key('KeyF')
    assert.equal(await shot('focus').getAttribute('aria-pressed'), 'false')
    await key('Escape')
    await page.locator('#pr-dialog').waitFor({ state: 'hidden' })
    await key('KeyC')
    // Let the buffered jump reach the simulation before freezing it.
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
    )
    await key('KeyP')
    await shot('shoot').waitFor()
    await capture('leap')
    const view = await shot('frame').getAttribute('aria-pressed')
    await key('KeyV')
    assert.notEqual(await shot('frame').getAttribute('aria-pressed'), view)
    await shot('frame').tap()
    assert.equal(await shot('frame').getAttribute('aria-pressed'), view)
    await key('KeyP')
    await page.locator('#pr-dialog').waitFor({ state: 'hidden' })
    await key('KeyM')
    await page.locator('#pr-big').waitFor()
    assert.equal(await page.locator('#port').getAttribute('data-view'), '3d')
    console.log(
      engine,
      lang,
      w,
      h,
      hero,
      download.suggestedFilename(),
      png.length,
      width,
      height,
      'frozen, exit, map and reentry'
    )
  } catch (e) {
    await capture('fail')
    throw e
  } finally {
    await page.close()
  }
}
try {
  await check('ru', 1366, 800, 0)
  await check('de', 390, 844, 1)
  await check('en', 844, 390, 2)
  await check('ru', 320, 568, 2)
  await check('en', 375, 812, 0, true)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
