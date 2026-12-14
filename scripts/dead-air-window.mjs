import assert from 'node:assert/strict'
import { existsSync, mkdirSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
const wk = process.env.ENGINE === 'webkit'
const server = process.env.BASE_URL
  ? null
  : await createServer({
      cacheDir: 'tmp/vite-window-' + (wk ? 'wk' : 'chrome'),
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
await server?.listen()
const url = process.env.BASE_URL || server.resolvedUrls.local[0]
const browser = wk
  ? await webkit.launch()
  : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const path = process.env.SHOTS
if (path) mkdirSync(path, { recursive: true })
const errors = []
async function run(lang, width, height, flat, late) {
  const tag = lang + width
  const p = await browser.newPage({ viewport: { width, height }, isMobile: width < 1000, hasTouch: true })
  p.on('pageerror', (err) => errors.push(err.message))
  p.setDefaultTimeout(10800)
  const key = 'dead-air.port.1'
  const radio = late ? { bus: 2, relay: 1, vera: 2 } : { seen: 0 }
  await p.addInitScript(
    ({ key, radio, late, flat }) => {
      localStorage.setItem('dead-air.mute', '1')
      if (!localStorage.getItem(key))
        localStorage.setItem(
          key,
          JSON.stringify({
            x: 10,
            z: 48,
            room: 7,
            rx: -3.35,
            rz: -1.1,
            clock: 55,
            radio,
            victory: late ? 8 : 0,
            berth: late ? 2 : 0,
          })
        )
      if (flat) {
        const native = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (k, ...a) {
          return k.startsWith('webgl') ? null : native.call(this, k, ...a)
        }
      }
    },
    { key, radio, late, flat }
  )
  const hit = async (s) =>
    width < 1000
      ? p
          .locator(s + ':visible')
          .first()
          .tap()
      : p
          .locator(s + ':visible')
          .first()
          .click()
  const pick = (k) => hit('[data-choice="' + k + '"]')
  const read = () => p.evaluate((key) => JSON.parse(localStorage.getItem(key)), key)
  const line = () => p.locator('[data-script] [data-voice]').innerText()
  const frame = async (label) => {
    await p.waitForTimeout(path ? 620 : 130)
    const overflow = await p
      .locator('.pr-lines,.pr-script,.port-talk,#pr-dialog')
      .evaluateAll((nodes) =>
        nodes.filter((n) => n.clientWidth && n.scrollWidth > n.clientWidth + 3).map((n) => n.className)
      )
    assert.deepEqual(overflow, [], tag + ' ' + label + ' ' + overflow)
    assert((await p.locator('[data-script] [data-voice]').innerText()).length > 12)
    if (path) await p.screenshot({ path: path + '/' + tag + '-' + label + '.jpg', quality: 94 })
  }
  const meet = async () => {
    await p.goto(new URL('/dead-air/?lang=' + lang, url).href)
    await hit('[data-action="world"]')
    await p.locator('#port[data-view]').waitFor()
    await p.waitForTimeout(330)
    if (width < 1000) await hit('[data-port="interact"]')
    else await p.keyboard.press('KeyE')
    await p.locator('[data-script]').waitFor()
    assert.match(await p.locator('[data-script] h2').innerText(), /Ника|Nika/)
  }
  try {
    await meet()
    await frame('hello')
    const before = await line()
    assert(!/ящик|vase|Sarg|empty box/i.test(before))
    if (!late) {
      await pick('knocks')
      await frame('one')
      assert((await read()).radio.clues & 8192)
      await pick('vase')
      await frame('secret')
      assert.match(await line(), /ящик|Sarg|empty box/i)
      await pick('back')
      assert.notEqual(await line(), before)
      await meet()
      assert((await read()).radio.clues & 16384)
      assert.notEqual(await line(), before)
      await pick('how')
      assert.equal((await read()).radio.on, true)
    } else {
      await pick('tea')
      await frame('two')
      await pick('back')
      await pick('brew')
      await frame('third')
      await meet()
      assert((await read()).radio.clues & 32768)
      assert.match(await line(), /окна|Fenster|window seat/i)
      await frame('home')
    }
    console.log(
      wk ? 'webkit' : 'chrome',
      tag,
      height,
      flat,
      late ? 'porcelain and third seat' : 'unprompted first line, taps, optional memory and focus',
      'passed'
    )
  } finally {
    await p.close()
  }
}
try {
  for (const args of [
    ['ru', 1440, 810, false, false],
    ['ru', 1360, 780, false, true],
    ['de', 390, 844, false, true],
    ['en', 844, 390, false, false],
    ['de', 568, 320, true, false],
    ['en', 320, 568, true, true],
  ])
    await run(...args)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
