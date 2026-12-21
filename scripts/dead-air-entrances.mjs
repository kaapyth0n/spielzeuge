// Real route selection → filmed opening → match. Run on a build too:
// BASE_URL=http://127.0.0.1:4173 ENGINE=webkit npm run test:dead-air-entrances
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'

const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
const modes = ['drive', 'brawl', 'side', 'fly', 'duel', 'top', 'jump', 'run', 'surge']
const shots = process.env.SHOTS
if (shots) await mkdir(shots, { recursive: true })
const app = process.env.BASE_URL
  ? null
  : await createServer({
      configFile: false,
      cacheDir: 'tmp/dead-air-entrances',
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
const errors = []
let browser, url

// Sample decoded pixels, not just style animation, canvas dimensions or
// network events. The held frame should also survive a delayed GL import.
function sample(canvas) {
  const size = document.createElement('canvas')
  size.width = 48
  size.height = 27
  const c = size.getContext('2d')
  c.drawImage(canvas, 0, 0, 48, 27)
  const data = c.getImageData(0, 0, 48, 27).data
  let low = 255,
    high = 0,
    hash = 0
  for (let i = 0; i < data.length; i += 4) {
    const n = data[i] + data[i + 1] + data[i + 2]
    low = Math.min(low, n / 3)
    high = Math.max(high, n / 3)
    hash = Math.imul(hash, 31) + n
  }
  return { hash, contrast: high - low }
}

async function visit(lang, width, height, style, list) {
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: true,
    isMobile: width < 960,
    reducedMotion: style === 'held' ? 'reduce' : 'no-preference',
  })
  const tag = [engine, lang, style].join('-')
  const cut = page.locator('.cut[data-shot]')
  const tap = (key, attr = 'action') =>
    page
      .locator('[data-' + attr + '="' + key + '"]:visible')
      .first()
      .tap()
  const profile = () => page.evaluate(() => localStorage.getItem('dead-air.tape.1'))
  const still = async (label) => {
    if (shots) await page.screenshot({ path: shots + '/' + tag + '-' + label + '.jpg', quality: 92 })
  }
  let unblock,
    blocked = false
  page.setDefaultTimeout(13000)
  page.on('pageerror', (e) => errors.push(tag + ' ' + e.message))
  page.on('response', (r) => {
    if (r.status() >= 400 && r.url().includes('/dead-air/')) errors.push(r.status() + ' ' + r.url())
  })
  page.on('request', (r) => {
    const { pathname, searchParams } = new URL(r.url())
    if (/\/dead-air\/(film|broadcast|first-light)\/[^/]+\.(mp4|webp)$/.test(pathname) && !searchParams.has('roll'))
      errors.push(r.url())
    if (modes.some((m) => pathname.endsWith('/film/' + m + '-in.webp'))) errors.push(r.url())
  })
  if (style === 'slow') {
    const hold = new Promise((resolve) => {
      unblock = resolve
    })
    await page.route(list[0] === 'drive' ? /\/race-view[.-]/ : /\/ring-scene[.-]/, async (route) => {
      blocked = true
      await hold
      await route.continue()
    })
  }
  try {
    await page.addInitScript((style) => {
      localStorage.setItem(
        'dead-air.tape.1',
        JSON.stringify({
          xp: 100,
          cash: 81,
          chapter: 4,
          hero: 2,
          unlocked: 4,
          attempts: 1,
          ending: -1,
          gear: [0, 1, 1],
          relations: [0, 1, 2, 0, 1, 2],
          best: {},
        })
      )
      localStorage.setItem('dead-air.cuts', 'always')
      localStorage.setItem('dead-air.mute', '1')
      localStorage.setItem('dead-air.cover', 'flat')
      if (style === 'flat') {
        const original = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (name, ...args) {
          return name === 'webgl2' ? null : original.call(this, name, ...args)
        }
      }
    }, style)
    await page.goto(url.href + '?lang=' + lang)
    await tap('story')
    const proof = await page.locator('.arc-frame').evaluate((n) => n.style.backgroundImage)
    assert.match(proof, /\/film\/top-proof\.webp\?roll=[a-f0-9]{12}/)
    await page.evaluate(async (source) => {
      const photo = new Image()
      photo.src = source.split('"')[1]
      await photo.decode()
    }, proof)
    await still('archive')
    await tap('mainMenu')
    if (style === 'normal') await tap('heroLeft')
    const selected = style === 'normal' ? 1 : 2
    await tap('arcade')
    const save = await profile()
    assert.equal(JSON.parse(save).hero, selected)
    let fighter = selected,
      bike = selected
    for (const [i, name] of list.entries()) {
      const mode = name === 'coast' ? 'drive' : name
      await tap('mode' + modes.indexOf(mode))
      let hero = mode === 'surge' ? 0 : selected
      if (name === 'coast') await tap('seawall1')
      if (mode === 'brawl' || mode === 'duel') {
        await tap('fighter')
        hero = fighter = (fighter + 1) % 3
      } else if (mode === 'side') {
        for (let j = 0; j < 2; j++) await tap('bikePilot')
        hero = bike = (bike + 2) % 3
      }
      await tap('launch')
      await page.locator('.cut[data-format=live][data-shot=' + mode + '].cut-lines').waitFor()
      assert.equal(await cut.locator('img').count(), 0)
      const view = cut.locator('canvas#entrance')
      assert.equal(await view.getAttribute('data-course'), name === 'coast' ? 'breakwater' : mode)
      assert.equal(await view.getAttribute('data-hero'), String(hero), tag + ' ' + mode)
      const gl = ['brawl', 'drive', 'duel', 'surge'].includes(mode)
      if (style === 'slow') {
        assert(blocked)
        assert.equal(await view.getAttribute('data-layer'), 'loading')
        const early = await view.evaluate(sample)
        assert(early.contrast > 24)
        await still('waiting-' + name)
        await page.waitForFunction(
          () => Number(document.querySelector('.cut[data-shot]')?.style.getPropertyValue('--time')) > 0.21
        )
        assert.notEqual(early.hash, (await view.evaluate(sample)).hash, 'frozen while waiting')
        unblock()
      }
      const layer = gl && style !== 'flat' ? 'webgl' : mode === 'surge' ? 'map' : 'canvas'
      await cut.locator('canvas[data-layer=' + layer + ']').waitFor()
      const a = await view.evaluate(sample)
      assert(a.contrast > 24, tag + ' empty ' + mode)
      await page.waitForFunction(
        () => Number(document.querySelector('.cut[data-shot]')?.style.getPropertyValue('--time')) > 0.42
      )
      const b = await view.evaluate(sample)
      assert.equal(a.hash === b.hash, style === 'held', tag + ' motion ' + mode)
      await still(name)
      assert.equal(await profile(), save, 'preview wrote to the profile')
      if (i === list.length - 1) {
        await tap('home', 'cut')
        await page.locator('#shell[data-screen=home]:not([inert])').waitFor()
        assert.equal(await page.locator('#game').count(), 0)
      } else {
        await tap('skip', 'cut')
        await page.locator('#shell[data-screen=play]:not([inert]) #game').waitFor()
        await tap('pause')
        await tap('exit')
        await page.locator('#shell[data-screen=arcade]').waitFor()
      }
      assert.equal(await profile(), save, 'abort wrote to the profile')
      console.log(tag, name, layer, hero)
    }
  } catch (e) {
    await still('error')
    console.error(
      tag,
      errors,
      await page.evaluate(() => [
        document.querySelector('#shell')?.dataset.screen,
        document.querySelector('.cut[data-shot]')?.outerHTML.slice(0, 240),
      ])
    )
    throw e
  } finally {
    unblock?.()
    await page.close()
  }
}
try {
  await app?.listen()
  url = new URL('/dead-air/', process.env.BASE_URL || app.resolvedUrls.local[0])
  browser =
    engine === 'webkit'
      ? await webkit.launch()
      : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
  await visit('ru', 1366, 768, 'normal', [
    'drive',
    'coast',
    'brawl',
    'side',
    'fly',
    'duel',
    'top',
    'jump',
    'run',
    'surge',
  ])
  await visit('de', 390, 844, 'flat', ['drive', 'brawl', 'run', 'surge'])
  await visit('en', 740, 360, 'held', ['jump', 'side', 'drive'])
  await visit('ru', 844, 390, 'slow', ['brawl'])
  await visit('en', 390, 844, 'slow', ['drive'])
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  await app?.close()
}
