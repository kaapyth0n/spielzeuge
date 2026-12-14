import { chromium, webkit } from 'playwright-core'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
const engine = process.env.ENGINE || 'chrome'
const app = process.env.BASE_URL
  ? null
  : await createServer({
      cacheDir: 'tmp/dead-air-frequency',
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
await app?.listen()
const url = process.env.BASE_URL || app.resolvedUrls.local[0]
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const dir = process.env.SHOTS
if (dir) await mkdir(dir, { recursive: true })
const failures = []
async function scene(width, height, lang, hero = 0, mode = 'live') {
  const mobile = width < 1000
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: mode === 'reduce' ? 'reduce' : 'no-preference',
  })
  page.setDefaultTimeout(7500)
  page.on('pageerror', (e) => failures.push(e.message))
  await page.addInitScript((mode) => {
    if (mode === 'raster') {
      const original = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type.startsWith('webgl') ? null : original.call(this, type, ...args)
      }
    }
    window.buttons = 0
    Object.defineProperty(navigator, 'getGamepads', {
      configurable: true,
      value: () => [
        {
          buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: !!(window.buttons & (1 << i)) })),
          axes: [0, 0, 0, 0],
        },
      ],
    })
    if (mode === 'busy') localStorage.setItem('dead-air.port.1', JSON.stringify({ out: 1, clock: 103, x: 0, z: 58 }))
    if (mode === 'done') localStorage.setItem('dead-air.port.1', JSON.stringify({ victory: 15, clock: 175 }))
    localStorage.setItem('dead-air.mute', '1')
  }, mode)
  const click = (act) =>
    page
      .locator('[data-action="' + act + '"]:visible')
      .first()
      [mobile ? 'tap' : 'click']()
  const key = (name) => page.keyboard.press(name)
  const pad = async (bit) => {
    await page.evaluate(async (n) => {
      window.buttons = n
      for (let i = 0; i < 4; i++) await new Promise((r) => requestAnimationFrame(r))
    }, bit)
  }
  const pulse = async (bit) => {
    await pad(bit)
    await pad(0)
  }
  const step = (name) => page.locator('#shell[data-screen="' + name + '"]').waitFor()
  const status = () => page.evaluate(() => JSON.parse(localStorage.getItem('dead-air.tape.1'))?.hero || 0)
  async function shot(id) {
    const err = await page.evaluate(() => {
      const stage = document.querySelector('#stage')
      const bad = [...document.querySelectorAll('.fq button,.fq-log,#footer,#bar')]
        .filter((o) => {
          if (!o.offsetWidth) return false
          const a = o.getBoundingClientRect()
          return a.top < 0 || a.bottom > innerHeight + 2 || a.left < 0 || a.right > innerWidth + 2
        })
        .map((o) => o.dataset.action || o.className)
      const image = document.querySelector('.fq-logo')
      if (
        image &&
        image.getBoundingClientRect().bottom >= document.querySelector('[data-fm]').getBoundingClientRect().top
      )
        bad.push('logo')
      if (stage.scrollWidth > stage.clientWidth + 1) bad.push('horizontal overflow')
      if (stage.scrollHeight > stage.clientHeight + 1)
        bad.push('vertical overflow ' + (stage.scrollHeight - stage.clientHeight))
      return bad
    })
    if (err.length) failures.push([lang, id, width, ...err])
    if (dir) await page.screenshot({ path: dir + '/' + lang + width + '-' + id + '.jpg', quality: 94 })
  }
  await page.goto(new URL('/dead-air/?lang=' + lang, url).href)
  await step('home')
  const ready = async () => {
    if (mode === 'raster')
      await page.waitForFunction(
        () => !document.querySelector('.fq-stage') && !document.querySelector('.fq-mode')?.offsetWidth
      )
    else await page.locator('.fq-stage.receiving').waitFor()
  }
  await ready()
  if (mode === 'busy') {
    await click('heroRight')
    assert.equal(await status(), 2, 'Do not walk with a duplicate')
    await click('signals')
    assert.equal(await page.locator('.fq-answer').getAttribute('data-route'), 'resume')
    await click('intercept')
    await step('world')
    await page.close()
    return
  }
  if (mode === 'done') {
    await click('signals')
    await click('station2')
    await click('intercept')
    await page.locator('.drills').waitFor()
    await click('leaveGym')
    await step('arcade')
    await page.close()
    return
  }
  if (hero) await click(hero === 1 ? 'heroRight' : 'heroLeft')
  await page.waitForTimeout(770)
  await shot('title')
  assert.equal(await status(), hero)
  if (width === 1440) {
    await pulse(32768)
    assert.equal(await status(), 1)
    await pulse(16384)
    assert.equal(await status(), 0)
    await pulse(8192)
    await pulse(1)
    await page.locator('.fq-programme').waitFor()
    await pulse(32)
    assert.equal(await page.locator('.fq-answer').getAttribute('data-route'), 'trace')
    await pulse(2)
    await pulse(4096)
    await pad(1)
    await step('prologue')
    await pad(0)
    await click('flSkip')
    await step('world')
    assert(await page.locator('#pr-dialog').isHidden())
    await click('back')
    await ready()
  }
  if (mode !== 'raster') {
    await click('scenery')
    assert.equal(await page.locator('canvas.fq-stage').count(), 0)
    await page.reload()
    await step('home')
    assert.equal(await status(), hero)
    assert.equal(await page.locator('canvas.fq-stage').count(), 0)
    await click('scenery')
    await ready()
  }
  const routes = ['sky', 'trace', 'path0', 'path4', 'evacuate']
  for (let i = 0; i < routes.length; i++) {
    await click('signals')
    if (i) await click('station' + i)
    assert.equal(await page.locator('.fq-answer').getAttribute('data-route'), routes[i])
    await page.waitForFunction(() => document.querySelector('.fq-screen img')?.naturalWidth > 0)
    if (mode === 'reduce') assert.equal(await page.locator('video').count(), 0)
    else if (engine !== 'webkit')
      await page.waitForFunction(() => document.querySelector('.fq-screen video')?.currentTime > 0)
    await shot('call' + i)
    if (i === 1) {
      await click('lang')
      assert.notEqual(await page.locator('html').getAttribute('lang'), lang)
      for (let n = 0; n < 2; n++) await click('lang')
      assert.equal(await page.locator('html').getAttribute('lang'), lang)
    }
    if (i === 4 || width === 1440 || i === 0) {
      await click('intercept')
      await step(i === 4 ? 'arcade' : 'world')
      if (i === 4) assert(await page.locator('#shell.on-shift').count())
      else {
        await page.locator('#port[data-view]').waitFor()
        assert.equal(await page.locator('.fq-stage').count(), 0)
        const route = await page.evaluate(() => JSON.parse(localStorage.getItem('dead-air.port.1')))
        assert.equal(route.course, [22, 0, 1, 5][i])
        if (i === 1) assert.equal(route.target, 7)
      }
      await click('back')
      await step('home')
      await ready()
    } else await key('Escape')
  }
  if (width === 1440) {
    await page.evaluate(() =>
      document.querySelector('canvas.fq-stage').getContext('webgl2').getExtension('WEBGL_lose_context')?.loseContext()
    )
    await page.waitForFunction(() => !document.querySelector('canvas.fq-stage'))
    await click('scenery')
    await ready()
    await key('ArrowDown')
    await key('ArrowDown')
    await key('Enter')
    await step('arcade')
    await pulse(2)
    await step('home')
  }
  console.log(lang, width, height, mode, 'hero, saved preferences, intercepts and route handling OK')
  await page.close()
}
try {
  for (const a of [
    [1440, 900, 'ru'],
    [390, 844, 'en', 1],
    [844, 390, 'de', 2],
    [320, 568, 'ru', 2, 'raster'],
    [568, 320, 'de', 0, 'reduce'],
    [960, 720, 'ru', 0, 'busy'],
    [960, 720, 'en', 0, 'done'],
  ])
    await scene(...a)
  assert.deepEqual(failures, [])
  console.log(
    'DEAD AIR · controller, context loss and restore, carried progress, static cover, five broadcasts, three languages, six aspect ratios OK'
  )
} finally {
  await browser.close()
  await app?.close()
}
