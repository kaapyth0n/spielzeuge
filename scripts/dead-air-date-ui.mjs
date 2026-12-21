import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
import { hearRun, runAudio } from './dead-air-run-audio.mjs'

const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
const shots = process.env.SHOTS
if (shots) await mkdir(shots, { recursive: true })
const server = await createServer({
  configFile: false,
  cacheDir: 'tmp/dead-air/date-ui-' + engine,
  logLevel: 'error',
  server: { host: '127.0.0.1', open: false, hmr: false, watch: null },
})
const { script } = await server.ssrLoadModule('/src/dead-air/voice-lines.ts')
const browser =
  engine === 'webkit'
    ? await webkit.launch()
    : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const errors = []

async function run(base, id, lang, width, height, flat = false, mode = '') {
  const touch = width < 960,
    missing = mode === 'missing',
    fallback = mode === 'fallback'
  const actor = ['vega', 'ruslan', 'kira', 'sol', 'grom', 'nika'][id]
  const line = (part) => 'meet-' + actor + '-' + part
  const call = [24, 13, 12, 16, 14, 19][id]
  const memory = mode === 'mail' || mode === 'post'
  const fromLog = mode === 'call'
  const recover = mode === 'stay'
  const label = [engine, lang, id, width, height, flat ? 'flat' : '3d', mode].filter((tag) => tag !== '').join('-')
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: touch,
    hasTouch: touch,
    reducedMotion: mode === 'reduce' ? 'reduce' : 'no-preference',
    serviceWorkers: 'block',
  })
  page.setDefaultTimeout(12000)
  page.setDefaultNavigationTimeout(45000)
  page.on('pageerror', (error) => errors.push(label + ' ' + error.message))
  page.on('console', (message) => {
    if (message.type() === 'error' && message.text().includes('Shader Error')) errors.push(label + ' ' + message.text())
  })
  const press = async (action, attr = 'action') => {
    const button = page.locator('[data-' + attr + '="' + action + '"]:visible').first()
    if (!touch && action.startsWith('place')) {
      const key = await button.getAttribute('data-key')
      assert.match(key, /^[1-9]$/)
      assert.equal(await button.getAttribute('aria-keyshortcuts'), key)
      return page.keyboard.press(key)
    }
    if (touch) await button.tap()
    else await button.click()
  }
  const tape = () => page.evaluate(() => JSON.parse(localStorage.getItem('dead-air.tape.1')))
  const port = () => page.evaluate(() => JSON.parse(localStorage.getItem('dead-air.port.1')))
  const enter = async (diary = false) => {
    await press('world')
    await page.locator('#port[data-view]').waitFor()
    const webgl = (await page.locator('#port').getAttribute('data-view')) === '3d'
    if (diary) {
      await press('guide', 'port')
      await press('replayfm' + call)
      await hearRun(page, lang, script[line('incoming')])
    } else {
      await press('map', 'port')
      await press('people')
    }
    await press('date' + id)
    if (await page.locator('[data-cut=skip]').isVisible()) await press('skip', 'cut')
    await page.locator('#shell[data-screen=date]').waitFor()
    await page.evaluate(() => document.fonts.ready)
    if (flat) {
      await page.locator('.meet-stage .portrait').first().waitFor()
      assert.equal(await page.locator('.meet-stage.live').count(), 0)
    } else if (webgl) await page.locator('.meet-stage.live canvas').first().waitFor()
  }
  const check = async (step, cue) => {
    const caption = page.locator('.encounter [data-voice]').first()
    const take = script[cue]
    const replay = await page.locator('[data-action=replayDate]').getAttribute('aria-label')
    assert.equal(replay, { ru: 'Повторить реплику', de: 'Satz wiederholen', en: 'Replay line' }[lang])
    assert.equal((await caption.textContent()).trim(), take[lang], label + ' ' + step)
    if (!missing) await hearRun(page, lang, take, fallback)
    if (flat && (step === 'open' || step === 'stay')) {
      const portrait = await page.locator('.meet-stage .portrait').evaluate(async (node) => {
        const image = new Image()
        image.src = getComputedStyle(node).backgroundImage.slice(5, -2)
        await image.decode()
        return new URL(image.src).pathname
      })
      assert.equal(portrait, '/dead-air/art/' + (step === 'stay' ? 'stay' : 'meet') + id + '.webp')
    }
    // Check before Playwright can scroll the next control into view on tap.
    const layout = await page.locator('#stage').evaluate((stage) => {
      const controls = Array.from(
        stage.querySelectorAll('.encounter .choices button, [data-action=replayDate]')
      ).filter((el) => el.offsetHeight)
      const bounds = stage.getBoundingClientRect()
      const hidden = controls.filter((el) => {
        const { x, y, width, height, bottom, right } = el.getBoundingClientRect()
        return (
          x < bounds.left - 1 ||
          right > bounds.right + 1 ||
          y < bounds.top - 1 ||
          bottom > bounds.bottom + 1 ||
          !el.contains(document.elementFromPoint(x + width / 2, y + height / 2))
        )
      })
      return {
        overflow: Math.max(
          document.documentElement.scrollWidth - innerWidth,
          ...[stage, ...controls].map((el) => el.scrollWidth - el.clientWidth)
        ),
        hidden: hidden.map((el) => el.dataset.action),
        count: controls.length,
      }
    })
    if (shots) await page.screenshot({ path: shots + '/' + label + '-' + step + '.jpg', quality: 94 })
    assert(
      layout.count && layout.overflow < 4 && !layout.hidden.length,
      label + ' ' + step + ' ' + JSON.stringify(layout)
    )
  }
  try {
    if (!missing) await runAudio(page)
    if (fallback) await page.route('**/dead-air/voices/*/*.mp3*', (r) => r.abort())
    await page.addInitScript(
      ({ id, flat, missing, mode, memory, call }) => {
        if (flat) {
          const ctx = HTMLCanvasElement.prototype.getContext
          HTMLCanvasElement.prototype.getContext = function (name, ...args) {
            return name === 'webgl2' ? null : ctx.call(this, name, ...args)
          }
        }
        if (missing) {
          for (const name of ['localStorage', 'AudioContext', 'webkitAudioContext', 'speechSynthesis'])
            Object.defineProperty(window, name, { value: undefined })
          return
        }
        if (localStorage.getItem('dead-air.tape.1')) return
        localStorage.setItem('dead-air.cuts', 'off')
        localStorage.setItem(
          'dead-air.tape.1',
          JSON.stringify({
            xp: 99,
            cash: 630,
            chapter: 2,
            hero: (id + 1) % 3,
            unlocked: 3,
            attempts: 1,
            gear: [0, 1, 2],
            relations: Array.from({ length: 6 }, (_, i) => Number(memory && i === id)),
            ending: -1,
            best: { run: 549 },
          })
        )
        localStorage.setItem(
          'dead-air.port.1',
          JSON.stringify({
            x: 0,
            z: 58,
            clock: 4,
            target: 3,
            visitedPort: true,
            inbox: (1 << 30) | (mode === 'call' || mode === 'stay' || memory ? 1 << call : 0),
            heard: 1 << 30,
            lastCall: mode === 'call' || mode === 'stay' || memory ? call : -1,
            memories: memory ? 1 << id : 0,
            answers: mode === 'post' ? 1 << id : 0,
          })
        )
      },
      { id, flat, missing, mode, memory, call }
    )
    await page.goto(new URL('/dead-air/?lang=' + lang, base).href)
    await enter(fromLog)
    assert.equal(await page.locator('html').getAttribute('lang'), lang)
    await check('open', line(memory ? 'ask' : 'place'))
    if (fromLog || memory) {
      await press('ask' + id)
      await check(mode, memory ? 'walk-' + actor + '-' + mode : line('call'))
      const saved = await tape()
      assert.equal(saved.xp, 124)
      assert.equal(saved.cash, 630)
      assert.equal(saved.relations[id], memory ? 2 : 1)
      assert.equal(saved.sleeve.scenes[id].replied, true)
      if (fromLog) assert((await port()).heard & (1 << call))
      await press('talk')
      assert.equal(await page.locator('[data-action=ask' + id + ']').count(), 0)
      if (fromLog) {
        await page.reload()
        await enter()
        await check('resume', line('ask'))
        assert.equal(await page.locator('[data-action=ask' + id + ']').count(), 0)
        assert.equal((await tape()).xp, 124)
      } else await check('session', line('tape'))
    } else {
      if (width === 1280) {
        await press('lang')
        const next = await page.locator('html').getAttribute('lang')
        assert.notEqual(next, lang)
        assert.equal(
          await page.evaluate(
            (lang) => window.recordings.some((r) => r.lang === lang && !r.ended && !r.stopped && !r.disconnected),
            lang
          ),
          false
        )
        await hearRun(page, next, script[line('place')])
        await press('mute')
        await page.waitForFunction(() => window.peak() < 0.0001)
        await press('lang')
        await press('lang')
        assert.equal(await page.locator('html').getAttribute('lang'), lang)
        assert.equal(await page.evaluate(() => window.peak()), 0)
        await press('mute')
        await press('replayDate')
        await check('replay', line('place'))
      }
      if (!recover) {
        await press('place' + ((id + 1) % 3))
        await check('miss', line('instead'))
        assert.equal(await page.locator('[data-action=stay]').count(), 0)
        await press('talk')
      }
      await press('place' + (id % 3))
      await check('answer', line('ask'))
      await press('answer1')
      await check('miss2', line('pause'))
      if (recover) {
        await press('stay')
        await check('stay', line('stay'))
        const saved = await tape()
        assert.equal(saved.relations[id], 2)
        assert.equal(saved.xp, 149)
        assert.equal(saved.sleeve.scenes[id].slight, 2)
      }
      await press('talk')
      if (!recover) await press('answer0')
      await check('offer', line('tape'))
      if (missing) assert(await page.locator('[data-action=gift]').isDisabled())
      else {
        if (recover) {
          // At 2/3 an unanswered call still lets us finish without buying the tape.
          await press('ask' + id)
          await check('recall', line('call'))
          await press('talk')
        } else await press('gift')
        await check('bond', line('share'))
        const saved = await tape()
        assert.equal(saved.xp, 174)
        assert.equal(saved.cash, recover ? 630 : 580)
        assert.equal(saved.relations[id], 3)
        assert.equal(saved.sleeve.scenes[id].slight, recover ? 2 : 3)
        assert.equal(saved.best.run, 549)
      }
    }
    await press((memory ? 'trail' : 'walk') + id)
    await page.locator('#port[data-view]').waitFor()
    if (!missing) {
      const saved = await port()
      if (memory) assert.equal(saved.target, 28 + id)
      else assert.equal(saved.out, id)
      if (!memory && !fallback) await hearRun(page, lang, script['walk-' + actor + '-go'])
    }
    console.log(label, 'passed')
  } finally {
    await page.close()
  }
}
// Neither the walk nor a misstep should silence the other on the train.
async function promiseAfterWalk(base) {
  const page = await browser.newPage({
    viewport: { width: 320, height: 568 },
    isMobile: true,
    hasTouch: true,
    serviceWorkers: 'block',
  })
  try {
    await runAudio(page)
    const { emptySleeve } = await server.ssrLoadModule('/src/dead-air/sleeve.ts')
    const sleeve = emptySleeve()
    Object.assign(sleeve.scenes[4], { slight: 2, replied: true })
    await page.addInitScript((sleeve) => {
      localStorage.setItem('dead-air.cuts', 'off')
      localStorage.setItem(
        'dead-air.tape.1',
        JSON.stringify({
          sleeve,
          hero: 0,
          cash: 480,
          chapter: 2,
          unlocked: 3,
          attempts: 0,
          gear: [0, 1, 1],
          xp: 150,
          relations: [0, 0, 0, 0, 3, 0],
          ending: -1,
          best: {},
        })
      )
      localStorage.setItem(
        'dead-air.port.1',
        JSON.stringify({
          visitedPort: true,
          x: 0,
          z: 58,
          memories: 16,
          answers: 0,
        })
      )
    }, sleeve)
    await page.goto(new URL('/dead-air/?lang=ru', base).href)
    const tap = (action) =>
      page
        .locator('[data-action="' + action + '"]:visible')
        .first()
        .tap()
    await tap('crate')
    await tap('carriage4')
    await tap('arranger')
    await tap('press')
    await hearRun(page, 'ru', script['meet-nika-saved'])
    assert.equal(await page.locator('#car-story [role=status]').textContent(), script['meet-nika-saved'].ru)
    for (const id of ['meet-grom-remember', 'walk-grom-a', 'meet-grom-seat']) {
      await hearRun(page, 'ru', script[id])
      assert.equal(await page.locator('#car-story .nt-current').textContent(), script[id].ru)
    }
    await tap('seeChoices')
    await tap('pledge1')
    const tape = await page.evaluate(() => JSON.parse(localStorage.getItem('dead-air.tape.1')))
    assert.equal(tape.sleeve.scenes[4].pledge, 1)
    assert.equal(tape.sleeve.scenes[4].slight, 2)
    assert.equal(tape.sleeve.scenes[4].replied, true)
    assert.equal(tape.xp, 150)
    console.log(engine, 'Grom remembers both on the way to his promise')
  } finally {
    await page.close()
  }
}
try {
  if (!process.env.BASE_URL) await server.listen()
  const base = process.env.BASE_URL || server.resolvedUrls.local[0]
  for (const test of [
    [5, 'ru', 1280, 720],
    [2, 'de', 390, 844, false, 'call'],
    [1, 'en', 568, 320, true, 'stay'],
    [4, 'ru', 320, 568, true, 'mail'],
    [0, 'de', 568, 320, false, 'reduce'],
    [3, 'en', 390, 844, false, 'post'],
    [1, 'de', 320, 568, true, 'fallback'],
    [5, 'en', 390, 844, true, 'missing'],
  ])
    await run(base, ...test)
  await promiseAfterWalk(base)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
