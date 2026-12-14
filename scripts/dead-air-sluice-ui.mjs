import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
const web = process.env.ENGINE === 'webkit'
const server = process.env.BASE_URL
  ? null
  : await createServer({
      configFile: false,
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
await server?.listen()
const url = new URL('/dead-air/', process.env.BASE_URL || server.resolvedUrls.local[0])
const browser = web
  ? await webkit.launch()
  : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const dir = process.env.SHOTS
if (dir) await mkdir(dir, { recursive: true })
const key = 'dead-air.port.1'
async function check(lang, w, h, flat = false, missing = false) {
  const page = await browser.newPage({
    viewport: { width: w, height: h },
    isMobile: w < 1000,
    hasTouch: true,
    locale: lang,
    reducedMotion: flat ? 'reduce' : 'no-preference',
  })
  page.setDefaultTimeout(12000)
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.addInitScript(
    ({ flat, missing }) => {
      localStorage.setItem('dead-air.cuts', 'off') // Preserve the fixed tide clock across the metro stairs.
      const frames = []
      let t = 0
      window.requestAnimationFrame = (f) => frames.push(f)
      window.tick = (n) => {
        while (n-- > 0) {
          t += 50
          for (const f of frames.splice(0)) f(t)
        }
      }
      if (flat) {
        const get = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (m, ...a) {
          return m === 'webgl2' ? null : get.call(this, m, ...a)
        }
      }
      if (missing)
        for (const prop of ['localStorage', 'AudioContext', 'speechSynthesis', 'webkitAudioContext'])
          Object.defineProperty(window, prop, { value: undefined })
    },
    { flat, missing }
  )
  const pass = (n) => page.evaluate((n) => window.tick(n), n)
  const button = (a) => page.locator(`[data-action="${a}"]:visible,[data-port="${a}"]:visible`).first()
  const tap = (a) => button(a).tap()
  const snap = async (tag) => {
    const overlaps = await page.evaluate(() => {
      const visible = (q) => [...document.querySelectorAll(q)].filter((e) => e.getBoundingClientRect().width > 0)
      const hits = []
      for (const a of visible('.pr-use button')) {
        const x = a.getBoundingClientRect()
        if (x.left < -1 || x.right > innerWidth + 1) hits.push('off screen')
        for (const b of visible('#pr-air,.pr-keys button,#pr-stick,.pr-alert,.pr-open')) {
          const y = b.getBoundingClientRect()
          if (
            Math.min(x.right, y.right) > Math.max(x.left, y.left) + 2 &&
            Math.min(x.bottom, y.bottom) > Math.max(x.top, y.top) + 2
          )
            hits.push(b.id || b.className)
        }
      }
      return hits
    })
    if (dir) await page.screenshot({ path: dir + '/' + lang + w + '-' + tag + '.jpg', quality: 94 })
    assert.deepEqual(overlaps, [], tag + ': ' + overlaps)
  }
  const enter = async (patch = null) => {
    if (patch) {
      await tap('back')
      await button('world').waitFor()
      await page.evaluate(
        ([k, o]) => localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k)), ...o })),
        [key, patch]
      )
      await page.reload()
    }
    await tap('world')
    await page.locator('#port[data-view]').waitFor()
    await pass(5)
  }
  const get = () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)), key)
  const hit = async (i) => {
    const el = button('interact')
    await el.waitFor()
    assert.match(await el.innerText(), /Постучать|Anklopfen|Knock/)
    await snap('valve' + i)
    await tap('interact')
    if (!i) {
      await pass(8)
      await tap('interact')
      await pass(17)
    }
    await pass([21, 27, 32][i])
    await snap('beat' + i)
    assert.match(await el.innerText(), /Сейчас|Jetzt|Now/)
    if (i === 1) await page.keyboard.press('Space')
    else await tap('interact')
    await pass(5)
    await snap('answer' + i)
    if (!missing) assert.equal((await get()).sluice, (2 << i) - 1)
  }
  try {
    url.searchParams.set('lang', lang)
    await page.goto(url.href)
    await enter()
    await pass(49)
    await snap('start')
    assert.equal(await button('trace').count(), 0)
    await page.keyboard.down('w')
    await pass(13)
    await page.keyboard.up('w')
    await pass(6)
    await hit(0)
    if (missing) {
      await tap('guide')
      await button('underlisten').waitFor()
      return
    }
    await enter({ x: -10.9, z: 48.66 })
    await hit(1)
    await enter({ x: -23.7, z: 48.66 })
    await hit(2)
    assert.equal((await get()).target, 0)
    assert.equal((await get()).synchrony, 7)
    await tap('guide')
    await tap('underlisten')
    await button('undertrack').scrollIntoViewIfNeeded()
    await snap('diary')
    await tap('undertrack')
    assert.equal((await get()).target, 19)
    await enter({ x: -44, z: 49 })
    await tap('interact')
    await tap('stairs')
    assert.equal((await get()).target, 27)
    await enter({ x: 0, z: 44 })
    await tap('interact')
    const text = await page.locator('.pr-sheet').innerText()
    assert.match(text, /Ника, в детстве|Nika, als Kind|Nika, you never/)
    await snap('ticket')
    await tap('keep')
    await tap('guide')
    assert.equal(await button('undertrack').count(), 0)
    await tap('closeport')
    await enter({ x: -44, z: 19, clock: 22 })
    await tap('pulse')
    await pass(20)
    assert.match(await page.locator('#pr-tip').innerText(), /Шлюз|Schleuse|Sluice/)
    await snap('flood')
    await enter({ x: 0, z: 54.4, below: false, sluice: 0, synchrony: 0, clock: 80 })
    await pass(50)
    await tap('guide')
    assert.equal((await get()).sluice, 1)
    assert.equal((await get()).synchrony, 0)
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
}
try {
  for (const args of [
    ['ru', 1280, 720],
    ['de', 390, 844],
    ['en', 844, 390, true],
    ['ru', 320, 568, true],
    ['de', 568, 320, true, true],
  ]) {
    await check(...args)
    console.log(web ? 'webkit' : 'chrome', ...args, 'grates, timing and log passed')
  }
} finally {
  await browser.close()
  await server?.close()
}
