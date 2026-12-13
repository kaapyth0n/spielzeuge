import assert from 'node:assert/strict'
import { existsSync, mkdirSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'

const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const server = process.env.BASE_URL
  ? null
  : await createServer({
      cacheDir: 'tmp/dead-air/vite-investigation-' + engine,
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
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
async function run(lang, width, height, flat) {
  const touch = width < 1000
  const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch })
  const key = 'dead-air.port.1'
  const radioPage = new URL('/dead-air/?lang=' + lang, url).href
  page.setDefaultTimeout(12800)
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(-190))
  })
  if (flat)
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (id, ...args) {
        return id === 'webgl2' ? null : get.call(this, id, ...args)
      }
    })
  if (!touch)
    await page.addInitScript(() => {
      window.btn = -1
      Object.defineProperty(navigator, 'getGamepads', {
        value: () => [
          {
            buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === window.btn })),
            axes: [0, 0, 0, 0],
          },
        ],
      })
    })
  const pad = async (number) => {
    await page.evaluate(async (n) => {
      const frame = () => new Promise((r) => requestAnimationFrame(r))
      window.btn = n
      await frame()
      await frame()
      window.btn = -1
      await frame()
    }, number)
  }
  const click = (selector) => {
    const loc = page.locator(selector + ':visible').first()
    return touch ? loc.tap() : loc.click()
  }
  const action = (a) => click('[data-action="' + a + '"]')
  const pick = (a) => click('[data-choice="' + a + '"]')
  const wheel = (a) => click('[data-port="' + a + '"]')
  const press = (a) => page.keyboard.press(a)
  const read = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  const shot = async (n) => {
    if (shots) await page.screenshot({ path: shots + '/' + lang + '-' + n + '.jpg', quality: 92 })
    const wide = await page.evaluate(() =>
      [...document.querySelectorAll('#pr-rec,.pr-sheet,.pr-deck,.pr-lines')]
        .filter((o) => o.offsetWidth && o.scrollWidth - o.clientWidth > 3)
        .map((o) => o.className + ' +' + (o.scrollWidth - o.clientWidth))
    )
    assert.deepEqual(wide, [], n + ': ' + wide)
  }
  async function start(props = {}) {
    // Move the existing save between locations. No test hooks in the game.
    if (await page.locator('#port').count()) await page.goto(radioPage)
    await page.evaluate(
      ({ key, props }) => {
        const prior = JSON.parse(localStorage.getItem(key)) || {}
        localStorage.setItem('dead-air.mute', '1')
        localStorage.setItem(key, JSON.stringify({ ...prior, clock: 12, ...props }))
      },
      { key, props }
    )
    await page.reload()
    await action('world')
    await page.waitForSelector('#port[data-view]')
    await page.waitForTimeout(210)
  }
  async function encounter() {
    if (touch) await wheel('interact')
    else await press('e')
    await page.locator('[data-script]').waitFor()
  }
  async function dial(freq) {
    if (!(await page.locator('#pr-rec').isVisible())) await wheel('receiver')
    await page.locator('#pr-frequency').evaluate((o, n) => {
      o.value = n
      o.dispatchEvent(new Event('input', { bubbles: true }))
    }, freq)
    await page.waitForSelector('[data-port=measure].armed')
    if (touch) await wheel('measure')
    else await press('f')
  }
  try {
    await page.goto(radioPage)
    if (!touch) {
      await start()
      await action('trace')
      assert.equal((await read()).target, 7)
      await pad(3)
      await page.waitForSelector('#pr-rec:visible')
      await pad(14)
      await page.waitForFunction(() => document.querySelector('#pr-frequency').value === '898')
      await pad(15)
      await pad(3)
      await page.waitForSelector('#pr-rec', { state: 'hidden' })
    }
    await start({ x: 10, z: 48 })
    await encounter()
    await action('inside')
    assert.equal((await read()).room, 7)
    await shot('studio')
    await page.keyboard.down('w')
    await page.waitForTimeout(465)
    await page.keyboard.up('w')
    await press('m')
    assert.ok((await read()).rz < 3.12, 'Walk inside')
    await action('closeport')
    await start({ rx: 3.77, rz: 0.25, ra: 3 })
    await encounter()
    await shot('cassette')
    if (!touch) {
      await pad(13)
      await pad(13)
      assert.equal(await page.evaluate(() => document.activeElement?.dataset?.choice), 'flip')
      await pad(0)
    } else await pick('flip')
    assert.ok((await read()).radio.clues & 4)
    await start({ rx: -4.6, rz: 1.55, ra: Math.PI })
    await encounter()
    await page.locator('.pr-souvenir').evaluate((im) => im.decode())
    await shot('photo')
    await pick('branch')
    assert.equal((await read()).keepsakes, 1)
    assert.equal(await page.locator('.pr-souvenir').count(), 0)
    await action('closeport')
    await wheel('mount')
    assert.equal((await read()).room, 0)
    await start({ x: -31, z: 39 })
    await encounter()
    await action('inside')
    assert.equal((await read()).room, 9)
    await shot('cafe')
    const letter = { rx: -5.22, rz: 4.47, ra: 2.4 }
    const cup = { rx: 3.76, rz: -1.34, ra: 1.57 }
    const boat = lang === 'de'
    await start(boat ? cup : letter)
    await encounter()
    await pick(boat ? 'mast' : 'send')
    const token = (await read()).keepsakes
    assert.equal(token, boat ? 9 : 7)
    await start(boat ? letter : cup)
    await encounter()
    assert.equal(await page.locator('[data-choice]').count(), 0)
    await action('closeport')
    await wheel('mount')
    await start({ x: -57, z: 19.5, bearing: Math.PI })
    if (touch) await wheel('receiver')
    else await press('t')
    for (let i = 0; i < 7; i++) await press('z')
    await page.waitForSelector('[data-port=measure].armed')
    await shot('wave')
    await wheel('measure')
    await encounter()
    await pick('ring')
    if (touch) await pick('knock')
    else await press('1')
    assert.equal((await read()).radio.taps, '.')
    await shot('knock')
    await pick('knock')
    await pick('knock')
    await pick('bus')
    assert.equal((await read()).radio.bus, 1)
    await start({ x: 31, z: -20.3, bearing: 0 })
    await dial(913)
    await encounter()
    await pick('left')
    assert.equal((await read()).radio.patch, 4)
    await shot('lights')
    await pick('right')
    await pick('veil')
    assert.equal((await read()).radio.relay, 2)
    await start({ x: 56, z: 9.98, bearing: 0 })
    await dial(888)
    await dial(910)
    await encounter()
    await pick('cut')
    for (let round = 0; round < 2; round++) {
      const { pattern } = (await read()).radio
      assert.equal(pattern.length, round ? 5 : 3)
      const signals = pattern.split('').reverse()
      if (round === 0) {
        await pick(signals[0] === '.' ? 'ring' : 'knock')
        assert.equal((await read()).radio.mistake, true)
        await pick('again')
      }
      await shot('hydrophone' + round)
      for (const c of signals) await pick(c === '.' ? 'knock' : 'ring')
      assert.equal((await read()).radio.round, round + 1)
    }
    await pick('reply')
    await pick(boat ? 'private' : 'cover')
    assert.equal((await read()).radio.vera, boat ? 2 : 1)
    assert.equal((await read()).keepsakes, token)
    console.log(
      engine,
      lang,
      width,
      flat ? '2D' : '3D',
      'rooms, branching keepsake, 4 bearings, 3 encounters and persistent outcome passed'
    )
  } catch (e) {
    console.error(
      lang,
      await page
        .locator('#pr-dialog')
        .innerText({ timeout: 2000 })
        .catch(() => ''),
      await read()
        .then((p) => [p?.room, p?.rx, p?.rz, p?.radio])
        .catch(() => null)
    )
    if (shots) await page.screenshot({ path: shots + '/' + lang + '-error.jpg' })
    throw e
  } finally {
    await page.close()
  }
}
try {
  for (const c of [
    ['ru', 1366, 768, false],
    ['de', 390, 844, false],
    ['en', 844, 390, true],
  ])
    if (!process.env.LANG_TEST || process.env.LANG_TEST === c[0]) await run(...c)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
