import assert from 'node:assert/strict'
import { existsSync, mkdirSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'

const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chrome'
const server = process.env.BASE_URL
  ? null
  : await createServer({
      cacheDir: 'tmp/dead-air/vite-yard-' + engine,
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
  const click = (selector) => {
    const loc = page.locator(selector + ':visible').first()
    return touch ? loc.tap() : loc.click()
  }
  const action = (a) => click('[data-action="' + a + '"]')
  const pick = (a) => click('[data-choice="' + a + '"]')
  const wheel = (a) => click('[data-port="' + a + '"]')
  const skill = (a) => click('[data-skill="' + a + '"]')
  const press = (a) => page.keyboard.press(a)
  const read = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  const shot = async (n) => {
    if (shots) await page.screenshot({ path: shots + '/' + lang + '-' + n + '.jpg', quality: 92 })
    const wide = await page.evaluate(() =>
      [...document.querySelectorAll('#pr-bout,.pr-acts,.pr-sheet,.pr-courses,.pr-counters,.pr-lines')]
        .filter((o) => o.offsetWidth && o.scrollWidth - o.clientWidth > 3)
        .map((o) => o.className + ' +' + (o.scrollWidth - o.clientWidth))
    )
    assert.deepEqual(wide, [], n + ': ' + wide)
  }
  async function start(props = {}) {
    await page.goto(radioPage)
    await page.evaluate(
      ({ key, props }) => {
        localStorage.setItem('dead-air.mute', '1')
        localStorage.setItem(key, JSON.stringify({ clock: 12, ...props }))
      },
      { key, props }
    )
    await page.reload()
    await action('world')
    await page.waitForSelector('#port[data-view]')
    await page.waitForTimeout(210)
  }
  try {
    await start({ x: 22, z: 9.2 })
    await wheel('map')
    await action('field')
    await shot('instructions')
    await action('path4')
    assert.equal((await read()).course, 5)
    await shot('bank')
    await page.keyboard.down('w')
    if (touch) await skill('jump')
    else await press('c')
    await page.waitForTimeout(443)
    await shot('jump')
    await page.keyboard.up('w')
    await press('m')
    const saved = await read()
    assert.ok(saved.z >= 7.88 && saved.course === 5, 'Suspend on solid ground')
    // Resuming next to the sentry on Lada's route must keep the Works in
    // the compass and leave the movement controls in their usual places.
    await start({ x: -16.27, z: 49.16, bearing: 0, clock: 7.35 })
    await page.locator('#pr-hint').waitFor() // The opening chapter card briefly covers the compass.
    assert.match(await page.locator('#pr-hint').innerText(), /Цех|Werk|Works/i)
    assert.equal(await page.locator('#port.pr-ready, #port.pr-combat').count(), 0)
    await start({ x: -14, z: 45, bearing: Math.PI, yaw: 0, clock: 30 })
    await page.waitForSelector('#port.pr-ready')
    await shot('challenge')
    if (touch) await skill('attack')
    else await press('j')
    await page.waitForSelector('#port.pr-combat')
    await page.keyboard.down('k')
    await page.waitForTimeout(260)
    await shot('bout')
    await page.keyboard.up('k')
    if (touch) await skill('guard')
    else await press('l')
    await press('m')
    await page.locator('.pr-book').waitFor()
    await action('closeport')
    await page.waitForSelector('#pr-bout:visible')
    await start({ x: -22, z: 17, bearing: 0, clock: 46, victory: 7 })
    await page.waitForSelector('#port.pr-ready')
    await shot('warden')
    if (touch) await skill('heavy')
    else await press('k')
    await page.waitForSelector('#port.pr-combat')
    await press('Space')
    await page.waitForTimeout(720)
    await shot('first')
    await page.waitForTimeout(1550)
    await shot('mark')
    await skill('jump')
    await shot('fist')
    const completed = {
      x: -75.3,
      z: 11.67,
      bearing: 0,
      clock: 142,
      victory: 15,
      radio: { bus: 2, relay: 2, vera: 1 },
      ferries: 3,
    }
    await start(completed)
    await shot('ferry')
    await wheel('interact')
    await shot('vera')
    await pick('tea')
    const boat = lang !== 'de'
    await pick(boat ? 'rescue' : 'tower')
    await page.locator('.pr-harbour').evaluate((o) => o.decode())
    await shot('reunion')
    const end = await read()
    assert.equal(end.berth, boat ? 1 : 2)
    assert.equal(end.victory, 15)
    assert.equal(end.ferries, 3)
    await action('closeport')
    await wheel('interact')
    await pick('remember')
    assert.equal((await read()).berth, boat ? 1 : 2)
    if (boat) {
      await start({ ...completed, berth: 1, escort: 0, van: [{ x: -75, z: 12 }] })
      await wheel('interact')
      await pick('dock')
      const local = await read()
      assert.equal(local.saved, 1)
      assert.equal(local.escort, -1)
    }
    console.log(
      engine,
      lang,
      width,
      flat ? '2D' : '3D',
      'field journal, route, jump checkpoint, melee, block, Warden, reunion, berth state passed'
    )
  } catch (e) {
    console.error(
      lang,
      await page
        .locator('#port')
        .getAttribute('class', { timeout: 1500 })
        .catch(() => ''),
      await page
        .locator('#pr-dialog')
        .textContent({ timeout: 1500 })
        .then((s) => s.slice(0, 200))
        .catch(() => '')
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
