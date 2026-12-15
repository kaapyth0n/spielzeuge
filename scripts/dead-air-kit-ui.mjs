import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
import { hearRun, runAudio } from './dead-air-run-audio.mjs'

const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
const server = await createServer({
  configFile: false,
  cacheDir: 'tmp/dead-air/kit-ui-' + engine,
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
})
const { script } = await server.ssrLoadModule('/src/dead-air/voice-lines.ts')
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const errors = []
async function run(base, width, height, lang, flat, missing = false, fallback = false) {
  const touch = width < 960
  const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch })
  page.on('pageerror', (err) => errors.push(err.message))
  page.setDefaultTimeout(10500)
  if (!missing) await runAudio(page, fallback)
  const hear = (line) => !missing && hearRun(page, lang, script['run-' + line], fallback)
  await page.addInitScript(
    ({ flat, missing, width }) => {
      const queue = []
      let now = 0
      window.requestAnimationFrame = (cb) => queue.push(cb)
      window.next = (ticks) => {
        for (let i = 0; i < ticks; i++) {
          now += 1000 / 30
          for (const cb of queue.splice(0)) cb(now)
        }
      }
      if (flat) {
        const ctx = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (name, ...args) {
          return name === 'webgl2' ? null : ctx.call(this, name, ...args)
        }
      }
      if (missing) {
        for (const prop of ['localStorage', 'AudioContext', 'speechSynthesis', 'webkitAudioContext'])
          Object.defineProperty(window, prop, { value: undefined })
        return
      }
      if (!localStorage.getItem('dead-air.tape.1')) {
        localStorage.setItem(
          'dead-air.tape.1',
          JSON.stringify({
            xp: 99,
            cash: 630,
            chapter: 2,
            hero: 0,
            unlocked: 3,
            attempts: 1,
            gear: [0, 1, 2],
            relations: [0, 1, 2, 0, 1, 2],
            ending: -1,
            best: { run: 549 },
          })
        )
        const position =
          width === 320
            ? { x: 0, z: 58, escort: 0, van: [{ x: 0, z: 58 }], target: 3, cleared: 1 }
            : width === 740
            ? { x: 0, z: 58 }
            : { x: -19, z: 44 }
        localStorage.setItem('dead-air.port.1', JSON.stringify(position))
      }
    },
    { flat, missing, width }
  )
  const next = (n) => page.evaluate((n) => window.next(n), n)
  const button = (name, attr = 'action') => page.locator('[data-' + attr + '="' + name + '"]:visible').first()
  const hit = async (name, attr) => {
    const b = button(name, attr)
    if (touch) await b.tap()
    else await b.click()
  }
  const port = (name) => hit(name, 'port')
  const get = () => page.evaluate(() => JSON.parse(localStorage.getItem('dead-air.tape.1')))
  const location = () => page.evaluate(() => JSON.parse(localStorage.getItem('dead-air.port.1')))
  const shot = async (label) => {
    if (process.env.SHOTS)
      await page.screenshot({
        path: process.env.SHOTS + '/kit-' + [engine, width, lang, label].join('-') + '.jpg',
        quality: 94,
      })
  }
  const check = async () => {
    const [pageSpill, panelSpill, controlSpill] = await page.evaluate(() => {
      const k = document.querySelector('#kit-rig')
      return [
        document.documentElement.scrollWidth - innerWidth,
        k.scrollWidth - k.clientWidth,
        Math.max(...Array.from(k.querySelectorAll('button'), (b) => b.scrollWidth - b.clientWidth)),
      ]
    })
    assert(
      Math.max(pageSpill, panelSpill, controlSpill) < 4,
      JSON.stringify({ width, lang, pageSpill, panelSpill, controlSpill })
    )
  }
  await page.goto(new URL('/dead-air/?lang=' + lang, base).href)
  await hit('world')
  await page.locator('#port[data-view]').waitFor()
  const webgl = (await page.locator('#port').getAttribute('data-view')) === '3d'
  await next(3)
  assert(!(await page.locator('#kit-hud').isVisible()))
  await port('map')
  await hit('mods')
  await check()
  if (width === 320) assert.equal(await button('todiner').count(), 0, 'active escort cannot be redirected')
  await shot('initial')
  await hit('kit0')
  assert.equal(await button('todiner').count(), 0, 'a draft cannot start a route')
  await hear('bench')
  assert.equal(await button('kit3').getAttribute('aria-pressed'), 'true')
  await hit('kit4')
  await hear('courier')
  const cycle = page.locator('#kit-cycle')
  assert.equal(await cycle.getAttribute('data-bike-code'), '16')
  const picture = cycle.locator(flat ? 'svg' : 'canvas,svg').first()
  await picture.waitFor()
  if (!flat && !missing && engine === 'chromium' && webgl) await cycle.locator('canvas').waitFor()
  await next(4)
  assert.deepEqual(
    await page.locator('#kit-board button').evaluateAll((items) =>
      items
        .filter((b) => {
          const r = b.getBoundingClientRect()
          return !b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
        })
        .map((b) => b.dataset.action)
    ),
    [],
    'all preset, socket and confirmation controls reachable'
  )
  assert.equal(await button('kit11').getAttribute('aria-pressed'), 'true')
  await check()
  await shot('courier')
  if (!missing) {
    assert.equal((await get()).kit, 0, 'preview cannot modify the saved loadout')
    assert.equal(await page.locator('.kit-actions span').textContent(), script['run-courier'][lang])
    await hit('mute')
    const counts = () => page.evaluate(() => [window.recordings.length, window.nativeLines.length])
    const before = await counts()
    await hit('kit5')
    await page.waitForTimeout(300)
    assert.deepEqual(await counts(), before, 'mute applies to workshop')
    assert.equal(await page.evaluate(() => window.peak()), 0)
    await hit('mute')
    await hit('kit2')
    assert.equal((await get()).kit, 0)
    await hit('kit0')
    await hit('kit6')
    await hear('shade')
    await hit('lang')
    assert.equal(
      await page.evaluate(
        (l) => window.recordings.some((r) => r.lang === l && !r.ended && !r.stopped && !r.disconnected),
        lang
      ),
      false,
      'voice from previous language stopped'
    )
    assert.equal(await button('kit6').getAttribute('aria-pressed'), 'true')
    await hit('lang')
    await hit('lang')
    assert.equal(await page.locator('html').getAttribute('lang'), lang)
  }
  // Try combinations without installing anything. Include the three
  // factory slots, whose descriptions depend on the socket.
  if (!missing && !fallback && width !== 1280) {
    for (const [action, line, code] of [
      [7, 'duel', 21],
      [3, 'stock', 0],
      [11, 'gyro', 1],
      [12, 'winch', 2],
      [10, 'stock', 0],
      [14, 'mirror', 3],
      [15, 'decoy', 6],
      [13, 'regular', 0],
      [17, 'repeat', 9],
      [18, 'phase', 18],
      [16, 'empty', 0],
    ]) {
      await hit('kit' + action)
      await hear(line)
      assert.equal(await cycle.getAttribute('data-bike-code'), String(code))
      assert.equal(await page.locator('.kit-actions span').textContent(), script['run-' + line][lang])
    }
    assert.equal((await get()).kit, 0)
  }
  await hit('kit5')
  await hear('escort')
  await check()
  await shot('escort')
  await hit('kit1')
  await hear('fitted')
  assert.equal(await button('kit0').getAttribute('aria-expanded'), 'false')
  if (!missing) {
    const profile = await get()
    assert.equal(profile.kit, 14)
    assert.equal(profile.xp, 99)
    assert.equal(profile.cash, 630)
    assert.deepEqual(profile.gear, [0, 1, 2])
    assert.equal(profile.best.run, 549)
    await hit('buy0')
    assert.deepEqual((await get()).gear, [1, 1, 2])
    assert.equal((await get()).cash, 530)
  }
  if (!missing && width !== 320) {
    const before = await location()
    await hit('todiner')
    await next(3)
    await hear('orders')
    const after = await location()
    assert.equal(after.target, 9)
    assert.equal(after.job, -1)
    assert.equal(after.x, before.x)
    assert.equal(after.z, before.z)
    assert.equal((await get()).kit, 14)
    await shot('pin')
  } else await hit('back')
  await next(3)
  assert.equal(await page.locator('#shell').getAttribute('data-screen'), 'world')
  assert.equal(await page.locator('[data-port=pulse] #kit-hud').count(), 1)
  await port('pulse')
  await next(4)
  await shot('mirror')
  const hud = page.locator('#kit-hud')
  const thrust = page.locator('#kit-thrust')
  assert.equal(await hud.getAttribute('data-tone'), 'field')
  assert(await hud.locator('svg').isVisible())
  if (width === 320) {
    // A narrow phone uses the same bindings. Earn a second pulse by moving
    // the group, then spend the charge by tapping its live control.
    await page.keyboard.down('Shift')
    await page.keyboard.down('w')
    await next(84)
    assert(await thrust.isVisible())
    assert.equal(await hud.getAttribute('data-tone'), 'ready')
    await shot('towing')
    await page.keyboard.up('w')
    await page.keyboard.up('Shift')
    await port('pulse')
    await next(5)
    assert.equal(await hud.getAttribute('data-tone'), 'field')
    assert.equal(
      await hud
        .locator('em')
        .first()
        .evaluate((n) => n.style.getPropertyValue('--kit-fill')),
      '0%'
    )
    await shot('replay')
  }
  await port('map')
  await hit('mods')
  await hit('kit0')
  await hit('kit15')
  await hit('kit18')
  await check()
  await hit('kit1')
  if (!missing) assert.equal((await get()).kit, 26)
  await hit('back')
  await next(300)
  await port('pulse')
  await next(3)
  await shot('lure')
  assert.equal(await hud.getAttribute('data-tone'), 'field')
  assert(await hud.locator('svg').isVisible())
  assert.equal(
    await button('pulse', 'port').evaluate((n) => n.scrollWidth <= n.clientWidth + 1),
    true,
    'timed field fits the existing control'
  )
  if (width === 740) {
    await port('map')
    await hit('mods')
    await hit('kit0')
    await hit('kit4')
    await hit('kit1')
    await hit('back')
    await next(245)
    await port('mount')
    await port('pulse')
    await page.keyboard.down('Shift')
    await page.keyboard.down('w')
    await next(19)
    await page.keyboard.up('w')
    await page.keyboard.down('d')
    await next(12)
    await shot('slide')
    assert.equal(await thrust.textContent(), 'Go!')
    assert.equal(await hud.getAttribute('data-tone'), 'field')
    await page.keyboard.up('d')
    await page.keyboard.down('w')
    await next(18)
    await shot('exit')
    assert.equal(await hud.getAttribute('data-tone'), 'ready')
    await page.keyboard.up('w')
    await page.keyboard.up('Shift')
    await page.keyboard.press('Space')
    await next(4)
    assert.equal(await hud.getAttribute('data-tone'), 'field')
  }
  if (!missing) {
    await page.reload()
    await hit('world')
    await next(4)
    await port('map')
    await hit('mods')
    await hit('kit0')
    assert.equal(await button(width === 740 ? 'kit17' : 'kit18').getAttribute('aria-pressed'), 'true')
    await hit('kit3')
    await hit('kit1')
    assert.equal((await get()).kit, 0)
  }
  console.log(
    engine,
    width,
    height,
    lang,
    flat ? 'map' : '3D',
    missing ? 'storage and audio absent' : fallback ? 'missing recordings, fallback' : 'speech, mute, purchase, reload'
  )
  await page.close()
}
try {
  if (!process.env.BASE_URL) await server.listen()
  const base = process.env.BASE_URL || server.resolvedUrls.local[0]
  for (const test of [
    [320, 640, 'de', true],
    [390, 844, 'ru', false],
    [740, 360, 'en', true],
    [1280, 790, 'ru', false],
    [375, 700, 'en', true, true],
    [568, 320, 'de', true, false, true],
  ])
    await run(base, ...test)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
