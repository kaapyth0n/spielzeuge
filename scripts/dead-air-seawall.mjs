import { chromium, webkit } from 'playwright-core'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { breakwaterPilot } from './dead-air-race-breakwater.mjs'
const app = await createServer({
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
})
const { races } = await app.ssrLoadModule('/src/dead-air/races.ts')
const { club } = await app.ssrLoadModule('/src/dead-air/race-lap.ts')
const { stamp } = await app.ssrLoadModule('/src/dead-air/race-lap.ts')
if (!process.env.BASE_URL) await app.listen()
const url = process.env.BASE_URL || app.resolvedUrls.local[0]
const wk = process.env.ENGINE === 'webkit'
const browser = wk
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

const port = 'dead-air.port.1',
  clock = 'dead-air.breakwater.2',
  sunset = 'dead-air.sunset.3'
const road = ['Волнорез', 'Wellenbrecher', 'Breakwater']
async function run(lang, width, height, flat, full = false, field = false) {
  const p = await browser.newPage({ viewport: { width, height }, isMobile: width < 1000, hasTouch: true })
  p.setDefaultTimeout(15500)
  const a = (k) => p.locator('[data-action="' + k + '"]').first()
  const click = (key) => (width < 1000 ? a(key).tap() : a(key).click())
  const note = road[['ru', 'de', 'en'].indexOf(lang)]
  p.on('pageerror', (e) => errors.push(e.message))
  const shot = async (n) => {
    const cropped = await p
      .locator('#stage,.road-switch button,.pit-tray button,.pit-bill,.pit-tray,.card,.result')
      .evaluateAll((nodes) =>
        nodes
          .filter((el) => el.clientWidth && el.scrollWidth - el.clientWidth > 3)
          .map((el) => [el.className, el.scrollWidth - el.clientWidth])
      )
    assert.deepEqual(cropped, [], lang + ' ' + width + ' ' + n + ' ' + JSON.stringify(cropped))
    if (shots) await p.screenshot({ path: shots + '/' + lang + width + '-' + n + '.jpg', quality: 94 })
  }
  const tick = (n) => p.evaluate((n) => window.advanceBy(n), n)
  const read = (k) => p.evaluate((k) => JSON.parse(localStorage.getItem(k)), k)
  const boot = async () => {
    await p.goto(new URL('/dead-air/?lang=' + lang, url).href)
    await p.locator('.menu').waitFor()
    await tick(8)
  }
  await p.addInitScript(
    ({ port, flat, field }) => {
      localStorage.setItem('dead-air.mute', '1')
      localStorage.setItem('dead-air.cuts', 'off') // Keep the dam pilot aligned with the manual tick clock.
      if (!localStorage.getItem(port))
        localStorage.setItem(
          port,
          JSON.stringify(
            field
              ? { x: 75, z: 41, clock: 50, target: 8 }
              : { x: 84, z: -14, yaw: 1.75, bearing: 1.38, clock: 80, found: 1 << 15 }
          )
        )
      const queue = []
      let now = 0
      window.requestAnimationFrame = (cb) => queue.push(cb)
      window.advanceBy = (ticks) => {
        while (ticks > 0) {
          const dt = Math.min(7, ticks)
          ticks -= dt
          now += (dt * 1000) / 60 + 0.00001
          for (const cb of queue.splice(0)) cb(now)
        }
      }
      if (flat) {
        const fn = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (n, ...args) {
          return n.includes('webgl') ? null : fn.call(this, n, ...args)
        }
      }
    },
    { port, flat, field }
  )
  const drive = async (input) =>
    p.evaluate((input) => {
      const codes = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyZ', 'KeyX']
      function emit(prev, next) {
        codes.forEach((code, i) => {
          const bit = 1 << i
          if ((prev ^ next) & bit)
            window.dispatchEvent(new KeyboardEvent(next & bit ? 'keydown' : 'keyup', { code, bubbles: true }))
        })
      }
      let prev = 0
      for (let i = 0; i < input.length; ) {
        const m = input[i]
        emit(prev, m)
        let n = 1
        while (n < 7 && input[i + n] === m) n++
        window.advanceBy(n)
        prev = m
        i += n
      }
      emit(prev, 0)
    }, input)

  try {
    await boot()
    if (field) {
      await click('world')
      await p.locator('#port[data-view]').waitFor()
      await tick(23)
      await p.keyboard.press('KeyE')
      await tick(3)
      await click('pitlane')
    } else {
      await click('arcade')
      await click('seawall1')
      assert.equal(
        await p
          .locator('.card h1')
          .innerText()
          .then((s) => s.toLowerCase()),
        note.toLowerCase()
      )
      if (full) await click('course')
      await tick(10)
      await shot('menu')
      await click('garage')
    }
    if (!flat) await p.locator('.pit-in').waitFor()
    await tick(23)
    await shot('pit')
    if (!flat) {
      await click('orbit0')
      await tick(24)
      await click('zoom')
      await tick(36)
      assert.equal(await a('zoom').getAttribute('aria-pressed'), 'true')
      await shot('detail')
      await click('zoom')
      await tick(35)
    }
    await click('seawall0')
    await click('driver1')
    await tick(42)
    assert.equal(await p.locator('.pit-id h1').innerText(), 'RIGA GT')
    await shot('car')
    await click('driver2')
    await click('seawall1')
    await tick(37)
    await shot('kite')
    await click('pitgo')
    let remaining = 120
    do {
      await tick(2)
      remaining -= 2
      if (flat || (await p.locator('#game').getAttribute('data-layer')) === 'webgl') break
      await p.waitForTimeout(70)
    } while (remaining > 0)
    if (remaining) await tick(remaining)
    const sim = races('drive', { count: 1, hero: 2, seed: club, level: 0, power: 0, breakwater: true, fx() {} })
    const keys = [],
      pilot = sim.race.cars[0]
    let key = 0
    while (!sim.result && keys.length < 5500) {
      if (sim.race.t % 7 === 0) key = breakwaterPilot(sim.race, pilot, 'foam', 7)
      keys.push(key)
      sim.tick([key])
    }
    await drive(keys.slice(0, 416))
    await shot('crest')
    assert.equal(await p.locator('#game').getAttribute('data-layer'), flat ? 'canvas' : 'webgl')
    if (!full) {
      await click('drivercam')
      await click('drivercam')
      await drive(keys.slice(416, 600))
      await shot('cockpit')
      await click('splice')
      await tick(18)
      await shot('rewind')
      return
    }
    assert(pilot.arrived && pilot.surfs > 0)
    assert.equal(await a('splice').count(), 0)
    await drive(keys.slice(416))
    await p.locator('.result').waitFor()
    await shot('result')
    await click('onLine')
    await p.locator('#frame-film canvas[data-render]').waitFor()
    await shot('axle')
    await click('onLine')
    const board = await read(clock)
    assert.equal(board.time, pilot.arrived)
    assert.equal(await read(sunset), null)
    assert((await p.locator('#frame-film').getAttribute('aria-label')).includes(note))
    assert((await p.locator('.stopwatch').innerText()).includes(stamp(pilot.arrived)))
    assert.equal((await read(port)).rangeLights, 1)
    await click('findBeam')
    await p.locator('#port[data-view]').waitFor()
    await tick(40)
    await shot('mast')
    await p.keyboard.press('Space')
    await tick(47)
    await shot('lit')
    await p.keyboard.press('KeyH')
    await tick(6)
    assert((await p.locator('.pr-dam-log').innerText()).includes('2/2'))
    await p.keyboard.press('Escape')
    await tick(35)
    await click('back')
    await boot()
    assert.equal((await read(port)).rangeLights, 2)
    await click('arcade')
    await click('seawall1')
    if (!(await a('course').innerText()).includes(stamp(pilot.arrived))) await click('course')
    assert((await a('course').innerText()).includes(stamp(pilot.arrived)))
    await click('seawall0')
    assert(!(await a('course').innerText()).includes(stamp(pilot.arrived)))
    await click('seawall1')
    await click('launch')
    await tick(384)
    await shot('ghost')
  } finally {
    await p.close()
  }
}
try {
  for (const args of [
    ['ru', 1400, 800, false, false, true],
    ['ru', 1376, 800, false, true],
    ['de', 390, 844, false],
    ['en', 320, 568, true, true],
    ['ru', 800, 380, true],
  ]) {
    await run(...args)
    console.log(...args, 'pit and dam passed')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await app.close()
}
