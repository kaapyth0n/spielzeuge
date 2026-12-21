// Real browser contexts own their saves. Never read or reset a player's profile.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
import { audioProbe, expectRecording } from './dead-air-audio-probe.mjs'

const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
const server = process.env.BASE_URL
  ? null
  : await createServer({
      configFile: false,
      cacheDir: 'tmp/dead-air/navigation-' + engine,
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
await server?.listen()
const url = new URL('/dead-air/', process.env.BASE_URL || server.resolvedUrls.local[0])
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })

const profile = 'dead-air.tape.1'
const port = 'dead-air.port.1'
const song = 'dead-air.89.9.side.1'
const ghost = { time: 1200, frames: Array.from({ length: 241 }, (_, i) => [i * 90, 0, 0, 0, 0]) }
const progress = {
  [profile]: {
    xp: 1402,
    cash: 701,
    chapter: 4,
    hero: 2,
    unlocked: 3,
    attempts: 1,
    ending: -1,
    gear: [0, 1, 2],
    relations: [0, 1, 2, 0, 1, 2],
    best: { drive: 101 },
    dockLights: 7,
    dockGold: true,
    clue: 3,
    oldField: 17,
    sleeve: { found: 4095, ready: 88, selected: -1, scenes: Array.from({ length: 6 }, () => ({})) },
  },
  [port]: { clock: 78, visitedPort: true, known: 1, course: 6, saved: 3, damBest: 871 },
  'dead-air.midnight.1': { run: 812, season: 4, wins: 2, legs: [], learned: 7, tune: 1 },
  'dead-air.sunset.3': ghost,
  'dead-air.sunset.2': ghost,
  'dead-air.breakwater.2': ghost,
  'dead-air.breakwater.1': ghost,
}
const errors = []
const button = (page, action) => page.locator('[data-action="' + action + '"]:visible').first()
const screen = (page, name) => page.locator('#shell[data-screen="' + name + '"]:not([inert])').waitFor()
const read = (page) => page.evaluate(() => Object.fromEntries(Object.entries(localStorage)))
const menu = (page) => page.locator('.fq-directory')
const warning = (page) => page.locator('dialog[open]')
const confirm = (page) => page.locator('[data-choice=confirm]')
const cancel = (page) => page.locator('[data-choice=cancel]')

async function open(lang, width, height, options = {}) {
  const mobile = width < 1000
  const context = await browser.newContext({
    viewport: { width, height },
    isMobile: mobile,
    hasTouch: mobile,
    serviceWorkers: 'block',
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()
  page.setDefaultTimeout(18000)
  page.on('pageerror', (e) => errors.push(e.message))
  if (options.audio) {
    await page.addInitScript(audioProbe)
    // The full room suite exercises the relay. Isolate the confirmation
    // recordings from network timing here.
    await page.routeWebSocket('**/dead-air/wire', (ws) => {
      ws.onMessage((data) => {
        const request = JSON.parse(data)
        if (request.kind === 'create')
          ws.send(JSON.stringify({ kind: 'lobby', count: 1, code: 'P48EC', mode: request.mode, slot: 0 }))
      })
    })
  }
  await page.addInitScript(
    ({ lang, values, options }) => {
      if (options.block) {
        Object.defineProperty(window, 'localStorage', {
          get() {
            throw new DOMException('Denied', 'SecurityError')
          },
        })
        Object.defineProperty(window, 'AudioContext', { value: undefined })
        Object.defineProperty(window, 'speechSynthesis', { value: undefined })
      } else if (!localStorage.getItem('another-game')) {
        for (const [k, v] of Object.entries(values)) localStorage.setItem(k, JSON.stringify(v))
        localStorage.setItem('spielzeuge.lang', lang)
        localStorage.setItem('another-game', 'keep')
        localStorage.setItem('dead-air.cockpit', '2')
        localStorage.setItem('dead-air.unknown', 'keep')
        localStorage.setItem('dead-air.cuts', options.cuts || 'off')
        localStorage.setItem('dead-air.cover', 'flat')
        localStorage.setItem('dead-air.mix.1', JSON.stringify({ levels: { score: 0, effects: 0, speech: 100 } }))
        localStorage.setItem('dead-air.mute', options.audio ? '0' : '1')
      }
      const context = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type.startsWith('webgl') ? null : context.call(this, type, ...args)
      }
      window.mask = 0
      Object.defineProperty(navigator, 'getGamepads', {
        value: () => [
          {
            index: 0,
            axes: [0, 0, 0, 0],
            buttons: Array.from({ length: 16 }, (_, i) => ({ pressed: !!(window.mask & (1 << i)) })),
          },
        ],
      })
    },
    { lang, values: options.fresh ? {} : { ...progress, [song]: [3, 42, 99] }, options }
  )
  await page.goto(url.href + '?lang=' + lang, { waitUntil: 'domcontentloaded' })
  await menu(page).waitFor()
  await page.evaluate(() => document.fonts.ready)
  return page
}

async function visibleControls(page, selector = '#bar button, #bar a, .fl-skip, .pause-options button') {
  const issues = await page.evaluate((selector) => {
    const nodes = [...document.querySelectorAll(selector)].filter((n) => n.getClientRects().length)
    const problems = []
    const rects = []
    for (const n of nodes) {
      const { top, bottom, left, right, width, height } = n.getBoundingClientRect()
      const name = n.dataset.action || n.innerText
      if (
        top < -1 ||
        left < -1 ||
        bottom > innerHeight + 1 ||
        right > innerWidth + 1 ||
        n.scrollWidth > n.clientWidth + 2
      )
        problems.push([name, 'bounds', left, right, top, bottom, n.scrollWidth, n.clientWidth])
      if (!n.disabled && !n.contains(document.elementFromPoint(left + width / 2, top + height / 2)))
        problems.push([name, 'covered'])
      for (const r of rects)
        if (
          Math.min(r.right, right) - Math.max(r.left, left) > 1 &&
          Math.min(r.bottom, bottom) - Math.max(r.top, top) > 1
        )
          problems.push([r.name, name, 'overlap'])
      rects.push({ name, top, bottom, left, right })
    }
    return problems
  }, selector)
  assert.deepEqual(
    issues,
    [],
    JSON.stringify(page.viewportSize()) +
      ' ' +
      (await page.locator('#shell').getAttribute('data-screen')) +
      ' ' +
      JSON.stringify(issues)
  )
}

async function pad(page, button) {
  for (const mask of [1 << button, 0]) {
    await page.evaluate(async (mask) => {
      window.mask = mask
      for (let i = 0; i < 3; i++) await new Promise((resolve) => requestAnimationFrame(resolve))
    }, mask)
  }
}

async function routes(lang, width, height, eraseSong) {
  const page = await open(lang, width, height)
  const tap = (act) => button(page, act)[width < 1000 ? 'tap' : 'click']()
  const checkMenu = async () => {
    await menu(page).waitFor()
    assert.equal(await page.locator('#shell').getAttribute('data-screen'), 'home')
    await visibleControls(page)
  }
  try {
    await checkMenu()
    assert.equal(
      await button(page, 'newGame').getAttribute('aria-label'),
      { ru: 'Новая игра', de: 'Neues Spiel', en: 'New game' }[lang]
    )
    await tap('signals')
    await tap('mainMenu')
    await checkMenu()
    await tap('story')
    await tap('mods')
    await tap('mainMenu')
    await checkMenu()
    await tap('world')
    await page.locator('#port[data-view]').waitFor()
    await page.locator('[data-port=map]').first().click()
    await page.locator('.pr-sheet').waitFor()
    await visibleControls(page)
    await tap('mainMenu')
    await checkMenu()
    const first = await read(page)
    assert.equal(JSON.parse(first[port]).saved, 3)
    assert.equal(JSON.parse(first[profile]).xp, 1402)
    await tap('world')
    await page.locator('#port[data-view]').waitFor()
    assert(await page.locator('#pr-dialog').isHidden())
    await tap('mainMenu')
    await tap('arcade')
    assert.match(await button(page, 'course').textContent(), /0:20\.000/)
    await tap('launch')
    await screen(page, 'play')
    await visibleControls(page)
    await tap('back')
    await page.locator('.pause-options').waitFor()
    await visibleControls(page)
    await page.locator('.pause-options [data-action=pause]').click()
    await page.locator('.overlay').waitFor({ state: 'hidden' })
    await page.keyboard.press('Escape')
    await tap('exit')
    await screen(page, 'arcade')
    await tap('launch')
    await tap('pause')
    await tap('mainMenu')
    await checkMenu()
    const before = await read(page)
    await tap('newGame')
    assert(await cancel(page).evaluate((n) => n === document.activeElement))
    await visibleControls(page, 'dialog button,dialog input')
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('Escape')
    await warning(page).waitFor({ state: 'hidden' })
    assert.deepEqual(await read(page), before, 'Escape must keep the entire save')
    await tap('newGame')
    await page.locator('dialog input').check()
    await cancel(page).click()
    assert.deepEqual(await read(page), before, 'Cancel must preserve Side A too')
    await tap('newGame')
    assert(!(await page.locator('dialog input').isChecked()))
    if (eraseSong) await page.locator('dialog label').click()
    await confirm(page).click()
    await screen(page, 'prologue')
    assert.equal(await page.locator('.fl').getAttribute('data-beat'), 'ticket')
    await visibleControls(page)
    const after = await read(page)
    for (const k of Object.keys(progress)) assert(!(k in after), k + ' survived reset')
    for (const k of Object.keys(before)) if (!(k in progress) && k !== song) assert.equal(after[k], before[k], k)
    assert.equal(after[song], eraseSong ? undefined : before[song])
    await tap('back')
    await checkMenu()
    assert.equal(await page.locator('[data-fm="0"]').getAttribute('data-action'), 'prologue')
    assert.match(await button(page, 'story').textContent(), /01\s*\/\s*08/)
    assert.match(await page.locator('.fq-person').textContent(), /01\s*\/\s*03/)
    await tap('arcade')
    await tap('course')
    assert.doesNotMatch(await button(page, 'course').textContent(), /0:20\.000/)
    await tap('mainMenu')
    await tap('world')
    await page.locator('#port[data-view]').waitFor()
    await tap('mainMenu')
    const restarted = await read(page)
    const p = JSON.parse(restarted[profile])
    for (const k of ['xp', 'cash', 'chapter', 'hero', 'unlocked', 'attempts', 'clue', 'dockLights'])
      assert.equal(p[k], 0, k)
    assert.deepEqual(p.gear, [0, 0, 0])
    assert.deepEqual(p.relations, [0, 0, 0, 0, 0, 0])
    assert.deepEqual(p.best, {})
    assert.equal(p.sleeve.found, 0)
    assert.equal(p.sleeve.ready, 0)
    assert(!('oldField' in p))
    const city = JSON.parse(restarted[port])
    assert.equal(city.saved, 0)
    assert.equal(city.damBest, 0)
    assert(city.clock < 78)
    await page.reload({ waitUntil: 'domcontentloaded' })
    await checkMenu()
    assert.equal(await page.locator('[data-fm="0"]').getAttribute('data-action'), 'world')
    assert.equal(JSON.parse((await read(page))[profile]).xp, 0)
    console.log(engine, lang, width, height, 'home, resume, cancel, restart, Side A', eraseSong ? 'removed' : 'kept')
  } finally {
    await page.context().close()
  }
}

async function edgeCases() {
  const blocked = await open('en', 390, 844, { block: true })
  await button(blocked, 'world').tap()
  await blocked.locator('#port[data-view]').waitFor()
  await button(blocked, 'mainMenu').tap()
  await button(blocked, 'newGame').tap()
  assert.match(await warning(blocked).textContent(), /this tab only/)
  await confirm(blocked).tap()
  await screen(blocked, 'prologue')
  await blocked.context().close()

  const page = await open('ru', 1280, 800, { fresh: true })
  assert.equal(await button(page, 'newGame').count(), 0)
  await button(page, 'heroRight').click()
  await pad(page, 2)
  await warning(page).waitFor()
  await pad(page, 0)
  assert.equal(await warning(page).count(), 0, 'Controller defaults to Cancel')
  await button(page, 'world').click()
  await page.locator('#port[data-view]').waitFor()
  await pad(page, 9)
  await page.locator('.pr-sheet').waitFor()
  await pad(page, 12)
  await pad(page, 0)
  await menu(page).waitFor()
  await pad(page, 2)
  await pad(page, 15)
  await pad(page, 0)
  await screen(page, 'prologue')
  await page.context().close()
  console.log(engine, 'no storage, fresh profile and controller passed')
}

async function audioAndTabs(lang) {
  const page = await open(lang, 390, 844, { audio: true })
  const hear = async (target, id) => {
    const at = await page.evaluate(() => recordings.length)
    await target.tap()
    await expectRecording(page, lang, id, at)
    await page.waitForFunction(() => peak() > 0.003, undefined, { polling: 20 })
    return at
  }
  await button(page, 'online').tap()
  await button(page, 'create').tap()
  await screen(page, 'room')
  await hear(button(page, 'mainMenu'), 'menu-leave')
  await hear(confirm(page), 'menu-home')
  await page.evaluate(() => {
    const read = Storage.prototype.getItem
    Storage.prototype.getItem = function (key) {
      if (key === 'dead-air.reset') {
        Storage.prototype.getItem = read
        throw new DOMException('Denied', 'SecurityError')
      }
      return read.call(this, key)
    }
  })
  await hear(button(page, 'newGame'), 'menu-session')
  await cancel(page).tap()
  const question = await hear(button(page, 'newGame'), 'menu-reset')
  await hear(page.locator('dialog label'), 'menu-erase-song')
  assert(await page.evaluate((i) => recordings[i].stopped && recordings[i].disconnected, question))
  await hear(page.locator('dialog label'), 'menu-keep-song')
  await hear(cancel(page), 'menu-cancel')
  await button(page, 'mute').tap()
  await page.waitForFunction(() => peak() === 0)
  const silent = await page.evaluate(() => recordings.length)
  await button(page, 'newGame').tap()
  await page.waitForTimeout(300)
  assert.equal(await page.evaluate(() => recordings.length), silent)
  await cancel(page).tap()
  await button(page, 'mute').tap()
  const before = await read(page)
  await page.evaluate(() => {
    const real = Storage.prototype.removeItem
    Storage.prototype.removeItem = function (key) {
      if (key === 'dead-air.port.1') {
        Storage.prototype.removeItem = real
        throw new DOMException('Denied', 'SecurityError')
      }
      return real.call(this, key)
    }
  })
  await hear(button(page, 'newGame'), 'menu-reset')
  await hear(confirm(page), 'menu-failed')
  assert(await warning(page).isVisible())
  assert.deepEqual(await read(page), before, 'Restore the first slot if removing the second fails')
  await cancel(page).tap()
  await button(page, 'mute').tap()
  const other = await page.context().newPage()
  await other.goto(page.url(), { waitUntil: 'domcontentloaded' })
  await button(other, 'world').tap()
  await other.locator('#port[data-view]').waitFor()
  await page.bringToFront()
  await button(page, 'newGame').tap()
  await confirm(page).tap()
  await screen(page, 'prologue')
  if (lang === 'de') {
    // Let an active tab finish playing. Its next trip to the menu must
    // reload the new state instead of advertising the obsolete checkpoint.
    await other.bringToFront()
    await screen(other, 'world')
    await button(other, 'mainMenu').tap()
    await menu(other).waitFor()
    assert.equal(await other.locator('[data-fm="0"]').getAttribute('data-action'), 'prologue')
  } else await other.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide')))
  await other.close()
  await page.reload({ waitUntil: 'domcontentloaded' })
  await menu(page).waitFor()
  const left = await read(page)
  assert(!left[port] && !left[profile], 'A stale pagehide must not resurrect the deleted checkpoint')
  assert.equal(await page.locator('[data-fm="0"]').getAttribute('data-action'), 'prologue')
  // Side A remains available to delete. Simulate a missing recording on
  // this fresh page and require the complete localized warning as fallback.
  await page.route('**/dead-air/voices/' + lang + '/menu-reset.mp3*', (route) => route.abort())
  await hear(button(page, 'mute'), 'control-sound')
  await button(page, 'newGame').tap()
  await page.waitForFunction(() => window.nativeLines.length > 0)
  assert.deepEqual(await page.evaluate(() => window.nativeLines), [await page.locator('#nav-question').textContent()])
  await cancel(page).tap()
  await page.context().close()
  console.log(engine, lang, 'recorded warnings, cancellation, mute, failed deletion and stale tab passed')
}

async function cutExit() {
  const page = await open('de', 320, 568, { cuts: 'first' })
  const start = async () => {
    await button(page, 'arcade').tap()
    await button(page, 'launch').tap()
    await page.locator('.cut [data-cut=pause]').tap()
    await visibleControls(page, '.cut-keys button')
    await page.locator('.cut [data-cut=home]').tap()
    await menu(page).waitFor()
    assert.equal(await page.locator('#game,.cut[data-shot]').count(), 0)
  }
  await start()
  await button(page, 'newGame').tap()
  await confirm(page).tap()
  await button(page, 'back').tap()
  await start()
  await page.context().close()
  console.log(engine, 'leaving a cut cancels launch and a new playthrough restores first-view cuts')
}

try {
  for (const entry of [
    ['de', 320, 568, true],
    ['ru', 390, 844, false],
    ['de', 568, 320, false],
    ['en', 820, 1180, true],
    ['ru', 1366, 800, true],
  ])
    await routes(...entry)
  await cutExit()
  await edgeCases()
  for (const lang of ['ru', 'de', 'en']) await audioAndTabs(lang)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server?.close()
}
