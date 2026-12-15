import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'

const app = process.env.BASE_URL
  ? null
  : await createServer({
      logLevel: 'error',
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
async function run(lang, width, height, n, flat, reduce = false) {
  if (process.env.LANG_TEST && process.env.LANG_TEST !== lang) return
  const touch = width < 1000
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: touch,
    hasTouch: touch,
    reducedMotion: reduce ? 'reduce' : 'no-preference',
  })
  page.setDefaultTimeout(7500)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (e) => {
    if (e.type() === 'error' && e.text().includes('Shader Error')) errors.push(e.text())
  })
  const button = (act) => page.locator('[data-action="' + act + '"]').first()
  const click = (act) => (touch ? button(act).tap() : button(act).click())
  const snap = async (label) => {
    if (shots) await page.screenshot({ path: shots + '/' + lang + '-' + n + '-' + label + '.jpg', quality: 94 })
  }
  const tick = async (ticks) => page.evaluate((t) => window.advanceBy(t), ticks)
  const layer = () => page.locator('#game').getAttribute('data-layer')
  try {
    await page.addInitScript((flat) => {
      try {
        localStorage.setItem('dead-air.mute', '1')
        localStorage.setItem('dead-air.cuts', 'off') // The rewind is measured in exact simulation ticks.
      } catch {}
      window.calls = []
      const fill = CanvasRenderingContext2D.prototype.fillText
      CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
        if (/^(Перемотка|На старт|Rewind|Rücklauf|Ready|Bereit)  /.test(text)) window.calls.push(text)
        return fill.call(this, text, ...args)
      }
      const queue = []
      let now = 0
      window.requestAnimationFrame = (cb) => queue.push(cb)
      window.advanceBy = (ticks) => {
        while (ticks > 0) {
          const step = Math.min(ticks, 7)
          ticks -= step
          now += (step * 1000) / 60 + 0.00001
          for (const cb of queue.splice(0)) cb(now)
        }
      }
      const get = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (mode, ...args) {
        if (flat && mode.includes('webgl')) return null
        const ctx = get.call(this, mode, ...args)
        if (mode === 'webgl2') window.lastGL = ctx
        return ctx
      }
    }, flat)
    await page.goto(new URL('/dead-air/?lang=' + lang, url).href)
    await page.locator('.menu').waitFor()
    await click('arcade')
    if (n === 0) await click('course')
    else if (n > 1) await click('count' + n)
    await click('launch')
    const rewind = button('splice')
    if (n !== 1) {
      assert.equal(await rewind.count(), 0)
      console.log(lang, width, n === 0 ? 'time trial' : 'versus', 'excluded')
      return
    }
    await tick(8)
    assert(await rewind.isDisabled())
    assert((await rewind.getAttribute('aria-label')).includes({ ru: 'Один', de: 'Einmal', en: 'Rewind' }[lang]))
    await page.keyboard.press('r')
    await tick(134)
    assert(await rewind.isDisabled())
    await tick(67)
    assert(await rewind.isEnabled())
    await tick(122)
    if (!flat)
      for (let k = 0; k < 40 && (await layer()) !== 'webgl'; k++) {
        await page.waitForTimeout(70)
        await tick(1)
      }
    assert.equal(await layer(), flat ? 'canvas' : 'webgl')
    const overflow = await page
      .locator('#bar button:visible')
      .evaluateAll((nodes) =>
        nodes
          .map((x) => [x.dataset.action, x.getBoundingClientRect()])
          .filter(
            ([, r]) => r.left < -0.25 || r.right > innerWidth + 0.25 || r.top < -0.25 || r.bottom > innerHeight + 0.25
          )
      )
    assert.deepEqual(overflow, [])
    await snap('before')
    await click('pause')
    await page.keyboard.press('r')
    await click('pause')
    await tick(3)
    assert(await rewind.isEnabled())
    if (touch) await click('splice')
    else await page.keyboard.press('r')
    await tick(8)
    assert(await rewind.isDisabled())
    await snap('winding')
    await tick(37)
    await snap('hold')
    const labels = await page.evaluate(() => window.calls)
    const wait = { ru: 'На старт', en: 'Ready', de: 'Bereit' }[lang]
    assert(
      labels.some((label) => label.startsWith(wait)),
      labels
    )
    assert.equal(
      labels.some((label) => !label.startsWith(wait)),
      !reduce
    )
    await tick(99)
    const total = await page.evaluate(() => window.calls.length)
    await page.keyboard.press('r')
    await tick(60)
    assert.equal(await page.evaluate(() => window.calls.length), total)
    assert(await rewind.isDisabled())
    if (flat || reduce) {
      // No steering: let the heat and missed gates cost the podium.
      await page.keyboard.down('z')
      for (let i = 0; i < 20 && !(await button('coach').count()); i++) await tick(335)
      await page.keyboard.up('z')
      await snap('result')
      assert(await button('coach').count())
      assert(await button('retrace').count())
      assert.match(await page.locator('#stage').innerText(), /перемоткой|Rücklauf|Rewind used/i)
      const advice = await button('coach').getAttribute('title')
      const before = await page.evaluate(() => localStorage.getItem('dead-air.sunset.3'))
      await click('coach')
      await tick(8)
      assert((await page.locator('.vhs-advice').innerText()).includes(advice))
      await tick(48)
      await snap('coach')
      await tick(272)
      assert.equal(await button('take').innerText(), '▶')
      await click('eject')
      assert.equal(before, await page.evaluate(() => localStorage.getItem('dead-air.sunset.3')))
      await click('retrace')
    } else {
      await click('pause')
      await click('exit')
      await click('launch')
    }
    await tick(224)
    assert(await rewind.isEnabled())
    assert.deepEqual(errors, [])
    console.log(
      lang,
      width,
      'rewind',
      flat ? 'fallback' : '3d',
      reduce ? 'reduced' : 'full',
      labels[0],
      labels.at(-1),
      'once, disabled, retry'
    )
  } finally {
    await page.close()
  }
}
try {
  await run('ru', 1280, 720, 1, false)
  await run('de', 390, 844, 1, false)
  await run('en', 844, 390, 1, false, true)
  await run('ru', 320, 568, 1, true)
  await run('de', 568, 320, 1, true)
  await run('de', 568, 320, 0, true)
  await run('en', 1280, 720, 3, true)
} finally {
  await browser.close()
  await app?.close()
}
