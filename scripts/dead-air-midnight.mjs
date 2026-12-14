import { chromium, webkit } from 'playwright-core'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { sportPilot } from './dead-air-race-sport.mjs'
const app = await createServer({
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
})
const { races } = await app.ssrLoadModule('/src/dead-air/races.ts')
const { courses, cupSlot } = await app.ssrLoadModule('/src/dead-air/race-cup.ts')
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
const attempts = [
  [1, 2],
  [0, 1],
  [2, 0],
]
function run(course, pick, run) {
  const game = races(courses[course], {
    count: 1,
    seed: run + course * 43387,
    league: true,
    pick,
    hero: 0,
    power: 0,
    level: 0,
    fx() {},
  })
  const input = []
  const { race } = game
  const driver = race.cars[0]
  let mask = 0
  while (!game.result && input.length < 5700) {
    if (race.t % 6 === 0) mask = sportPilot(race, driver)
    input.push(mask)
    game.tick([mask])
  }
  assert.ok(game.result)
  return {
    input,
    rank: driver.place,
    arrived: driver.arrived,
    won: driver.place < race.cars.find((c) => c.rival?.index === pick).place,
  }
}
let chosen = 0,
  legs
for (let n = 1; n < 80; n++) {
  chosen = 9921 * n + 427
  legs = attempts.map(([course, pick]) => run(course, pick, chosen))
  if (legs.every((l) => l.rank === 1)) break
}
assert(legs.every((l) => l.rank === 1))
console.log(
  'Full run seed',
  chosen,
  'times',
  legs.map((l) => stamp(l.arrived))
)
async function session(lang, width, height, flat, full = false, garage = false) {
  const touch = width < 1000
  const page = await browser.newPage({ viewport: { width, height }, isMobile: touch, hasTouch: touch })
  page.setDefaultTimeout(7500)
  page.on('pageerror', (e) => errors.push(e.message))
  const el = (act) => page.locator('[data-action="' + act + '"]').first()
  const click = (act) => (touch ? el(act).tap() : el(act).click())
  const advance = (n) => page.evaluate((n) => window.advanceBy(n), n)
  const snap = async (label) => {
    const spill = await page
      .locator('#stage,.night-cup,.cup-sign,.cup-centre aside,.cup-roads button,.cup-tools,.result')
      .evaluateAll((nodes) =>
        nodes.map((el) => [el.className, el.scrollWidth - el.clientWidth]).filter((a) => a[1] > 2)
      )
    assert.deepEqual(spill, [], JSON.stringify([lang, width, label, spill]))
    if (shots)
      await page.screenshot({
        path: shots + '/' + lang + '-' + width + '-' + label + '.jpg',
        quality: 94,
        animations: 'disabled',
      })
  }
  const read = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), cupSlot)
  await page.addInitScript(
    ({ flat, slot, chosen, garage }) => {
      if (!localStorage.getItem(slot)) {
        localStorage.setItem(slot, JSON.stringify({ run: chosen, wins: 0, season: 1, legs: [], learned: 0 }))
        if (garage) localStorage.setItem('dead-air.port.1', JSON.stringify({ x: 75, z: 41, clock: 0, target: 8 }))
      }
      localStorage.setItem('dead-air.mute', '1')
      localStorage.setItem('dead-air.cuts', 'off') // Keep each grid start aligned with the manual tick clock.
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
        const ctx = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (mode, ...args) {
          return mode.includes('webgl') ? null : ctx.call(this, mode, ...args)
        }
      }
    },
    { flat, slot: cupSlot, chosen, garage }
  )
  const drive = async (input) =>
    page.evaluate((input) => {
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
    await page.goto(new URL('/dead-air/?lang=' + lang, url).href)
    await page.locator('.menu').waitFor()
    await advance(7)
    if (garage) {
      await click('world')
      await page.locator('#port[data-view]').waitFor()
      await advance(22)
      await page.keyboard.press('KeyE')
      await advance(2)
      await snap('garage')
      await click('midnight')
    } else {
      await click('arcade')
      await click('midnight')
    }
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(300)
    await snap('league')
    await click('rival2')
    await click('asphalt1')
    assert.equal((await read()).pick, 2)
    await snap('lineup')
    if (!full) {
      await click('gridgo')
      await advance(230)
      await snap('hunt')
      await click('pause')
      await click('exit')
      await el('gridgo').waitFor()
      assert.equal((await read()).legs.length, 0)
      await click('back')
      await page.locator(garage ? '#port[data-view]' : '.arcade').waitFor()
      return
    }
    for (const [i, [course, pick]] of attempts.entries()) {
      await click('asphalt' + course)
      await click('rival' + pick)
      await click('gridgo')
      await advance(120)
      if (course === 2 && !flat) {
        for (let n = 0; n < 40 && !(await el('drivercam').count()); n++) await page.waitForTimeout(100)
        await click('drivercam')
        await click('drivercam')
      }
      const { input, arrived } = legs[i]
      await drive(input.slice(0, 132))
      await snap('leg' + i)
      await drive(input.slice(132, -72))
      await snap('finish' + i)
      await drive(input.slice(-72))
      await el('nextcup').waitFor()
      const current = await read()
      assert.equal(current.legs.length, i + 1)
      assert.equal(current.legs[i].pick, pick)
      assert.equal(current.legs[i].time, arrived)
      assert((await page.locator('.stopwatch').innerText()).includes(stamp(arrived)))
      assert.equal(await page.locator('#frame-film canvas').count(), 1)
      assert.equal(await page.locator('.cup-times span').count(), 4)
      await snap('result' + i)
      if (i === 0) {
        await page.reload()
        await click('arcade')
        await click('midnight')
        assert(await el('rival2').isDisabled())
        assert(await el('asphalt1').isDisabled())
      } else await click('nextcup')
      await click('equipcup' + (pick + 1))
      assert.equal((await read()).tune, pick)
      await snap('part' + i)
    }
    assert.equal((await read()).wins, 1)
    await click('newcup')
    const state = await read()
    assert.equal(state.season, 2)
    assert.equal(state.learned, 7)
    assert.equal(state.tune, 0)
    assert.equal(state.legs.length, 0)
    await snap('newcup')
    // Resume in the same profile at the garage. Use the actual walk and the same
    // inspection as the key, ensuring the trophy never consumes a story choice.
    await page.evaluate(() =>
      localStorage.setItem('dead-air.port.1', JSON.stringify({ x: 75, z: 41, clock: 80, target: 8 }))
    )
    await page.reload()
    await click('world')
    await page.locator('#port[data-view]').waitFor()
    await advance(28)
    await page.keyboard.press('KeyE')
    await advance(3)
    await click('inside')
    await advance(18)
    await page.keyboard.down('KeyD')
    await advance(80)
    await page.keyboard.up('KeyD')
    await advance(28)
    await page.keyboard.press('KeyE')
    await advance(27)
    const pick = (k) => page.locator('[data-choice="' + k + '"]').first()
    await pick('sunset').waitFor()
    assert(await pick('lift').count())
    await snap('cup')
    await pick('sunset').click()
    await advance(21)
    assert((await page.locator('.pr-sheet').innerText()).includes('7'))
    await snap('inscription')
  } finally {
    await page.close()
  }
}
try {
  for (const [l, w, h, f, full, garage] of [
    ['ru', 1440, 900, false, true, false],
    ['de', 390, 844, true, false, false],
    ['en', 844, 390, true, false, true],
    ['ru', 360, 740, true, false, true],
  ]) {
    if (process.env.LANG_TEST && process.env.LANG_TEST !== l) continue
    await session(l, w, h, f, full, garage)
    console.log(
      l,
      w,
      full ? 'three real legs, trophy, reply, equipment, save and second season' : 'lineup, abort and back',
      garage ? 'from garage' : 'from arcade'
    )
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await app.close()
}
