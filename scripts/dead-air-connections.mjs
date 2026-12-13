import { createServer } from 'vite'
import { chromium, webkit } from 'playwright-core'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
const server = await createServer({
  configFile: false,
  cacheDir: 'tmp/dead-air/vite-bonds-' + engine,
  logLevel: 'error',
  server: { host: '127.0.0.1', port: engine === 'webkit' ? 19561 : 19562, open: false, hmr: false, watch: null },
})
await server.listen()
const browser = await (engine === 'webkit'
  ? webkit.launch()
  : chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' }))
const shots = process.env.SHOTS
if (shots) await mkdir(shots, { recursive: true })
const url = server.resolvedUrls.local[0] + 'dead-air/?lang='
const errors = []
const load = (name) => server.ssrLoadModule('/src/dead-air/' + name + '.ts')
const saveKey = 'dead-air.tape.1'
try {
  const { requests, fitsRequest, greeting, grievance, duet, peace } = await load('sleeve-bonds')
  const { initialPattern, emptySleeve } = await load('sleeve')
  const { tape, crewCount, power, restore } = await load('profile')
  const { contacts } = await load('story')
  const fresh = () => ({
    xp: 0,
    cash: 0,
    chapter: 0,
    unlocked: 0,
    hero: 0,
    attempts: 0,
    clue: 0,
    ending: -1,
    relations: [0, 0, 0, 0, 0, 0],
    gear: [0, 0, 0],
    best: {},
    sleeve: emptySleeve(),
  })
  for (const [i, request] of requests.entries()) {
    const pattern = initialPattern[i].slice()
    assert(!fitsRequest(i, pattern))
    pattern[2] = request.hits.reduce((v, n) => v | (1 << (n - 1)), 0)
    assert(fitsRequest(i, pattern))
    const q = emptySleeve().scenes[i]
    for (const lang of ['ru', 'en', 'de']) {
      const terms = [request.cue, duet[i], peace(i)]
      for (const pledge of [1, 2]) {
        const split = { ...q, pledge, cut: 3 - pledge, trust: 1 }
        const friend = { ...split, trust: 2, heart: 1 }
        const romance = { ...friend, heart: 2 }
        assert.deepEqual(greeting(i, split), grievance(i, split))
        assert.notEqual(greeting(i, friend)[lang], greeting(i, romance)[lang])
        assert.equal(greeting(i, romance)[lang], contacts[i][7][lang])
        terms.push(greeting(i, split), greeting(i, friend), greeting(i, romance), greeting(i, q))
      }
      for (const word of terms) assert(word[lang]?.trim() && !word[lang].includes('undefined'))
    }
  }
  const old = fresh()
  delete old.sleeve
  Object.assign(old, { ending: 2, chapter: 8, relations: [3, 3, 0, 0, 0, 0], clue: 5, purr: 3 })
  globalThis.localStorage = { getItem: (k) => (k === saveKey ? JSON.stringify(old) : null) }
  const loaded = restore()
  delete globalThis.localStorage
  assert(loaded.homeTape)
  assert.equal(loaded.purr, 3)
  assert.equal(loaded.ticketStamps, 0)
  Object.assign(tape, loaded)
  assert.equal(crewCount(), 2)
  tape.sleeve.scenes[0].trust = 1
  assert.equal(crewCount(), 1)
  assert.equal(power('drive'), 1)
  console.log('Six requested synth phrases, consent, repair, three locales and old save OK')
  async function fixture(lang, width, height, seed, route, flat = false) {
    const touch = width < 1000
    const p = await browser.newPage({
      viewport: { width, height },
      isMobile: touch,
      hasTouch: touch,
      reducedMotion: 'reduce',
    })
    p.setDefaultTimeout(7500)
    p.on('pageerror', (e) => errors.push(e.message))
    await p.route('**/*', (r) => (new URL(r.request().url()).hostname === '127.0.0.1' ? r.continue() : r.abort()))
    await p.addInitScript(
      ({ seed, saveKey, flat }) => {
        if (seed && !localStorage.getItem(saveKey)) localStorage.setItem(saveKey, JSON.stringify(seed))
        if (flat) {
          const original = HTMLCanvasElement.prototype.getContext
          HTMLCanvasElement.prototype.getContext = function (mode, ...a) {
            return mode === 'webgl2' ? null : original.call(this, mode, ...a)
          }
        }
        window.voices = []
        window.pad = { axes: [0, 0, 0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) }
        Object.defineProperty(navigator, 'getGamepads', { value: () => [window.pad] })
        Object.defineProperty(window, 'speechSynthesis', {
          value: Object.assign(new EventTarget(), {
            speak(a) {
              window.voices.push([a.lang, a.text])
            },
            cancel() {},
            resume() {},
            getVoices() {
              return []
            },
          }),
        })
        Object.defineProperty(window, 'SpeechSynthesisUtterance', {
          value: class extends EventTarget {
            constructor(text) {
              super()
              this.text = text
            }
          },
        })
      },
      { seed, saveKey, flat }
    )
    const pad = (i) =>
      p.evaluate(async (i) => {
        const frame = () => new Promise((r) => requestAnimationFrame(r))
        await frame()
        window.pad.buttons[i].pressed = true
        await frame()
        await frame()
        window.pad.buttons[i].pressed = false
        await frame()
        await frame()
      }, i)
    const profile = () => p.evaluate((key) => JSON.parse(localStorage.getItem(key)), saveKey)
    const button = (k) => p.locator('[data-action="' + k + '"]:visible').first()
    const click = async (...steps) => {
      for (const k of steps) {
        if (k.startsWith('!')) await p.keyboard.press(k.slice(1))
        else if (k === 'reload') await p.reload()
        else if (touch) await button(k).tap()
        else await button(k).click()
      }
    }
    const words = () => p.locator('[data-voice]:visible').first().innerText()
    const check = async (k) => {
      for (const sel of [
        '#stage',
        '#car-story',
        '.mx-board',
        '.nt-sheet',
        '.nt-ticket',
        '.people',
        '.encounter',
        '.pr-sheet',
      ]) {
        const problem = await p
          .locator(sel)
          .evaluateAll((list) =>
            list
              .filter((el) => el.offsetWidth && el.scrollWidth > el.clientWidth + 3)
              .map((el) => el.outerHTML.slice(0, 200))
          )
        assert.equal(problem.length, 0, k + ' ' + lang + ' ' + problem.join(' '))
      }
      assert(!/undefined|NaN/.test(await p.locator('body').innerText()))
      if (shots) {
        await p.waitForTimeout(330)
        await p.screenshot({ path: shots + '/' + lang + '-' + width + '-' + k + '.jpg', quality: 90 })
      }
    }
    try {
      await p.goto(url + lang)
      await button('story').waitFor()
      await route({ p, pad, profile, button, click, words, check })
      const voices = await p.evaluate(() => window.voices)
      assert(
        voices.some(([l, w]) => l?.startsWith(lang) && w.trim()),
        'speech ' + lang
      )
    } catch (e) {
      console.error((await p.locator('body').innerText()).slice(0, 820))
      throw e
    } finally {
      await p.close()
    }
  }
  for (const [lang, w, h] of [
    ['ru', 1366, 800],
    ['de', 390, 844],
    ['en', 320, 568],
  ]) {
    if (process.env.LANG_TEST && process.env.LANG_TEST !== lang) continue
    const id = 5
    await fixture(
      lang,
      w,
      h,
      undefined,
      async ({ p, pad, profile, button, click, check }) => {
        await click('story')
        await check('archive')
        await click('people', 'date5', 'place2', 'answer0', 'arrange5')
        await check('request')
        assert(await button('press').isDisabled())
        await click('guidebeat')
        await p.locator('.mx-cell.echo.sounding').first().waitFor()
        await click('guidebeat', 'shownotes')
        assert.equal(await p.locator('.mx-target button.written').count(), 3)
        await check('notes')
        if (lang === 'ru') {
          await click('!3')
          assert.equal(await button('note18').getAttribute('aria-pressed'), 'false')
          await click('undo')
          await button('note16').focus()
          await p.keyboard.press('ArrowRight')
          assert.equal(await p.evaluate(() => document.activeElement.dataset.action), 'note17')
          await pad(15)
          assert.equal(await p.evaluate(() => document.activeElement.dataset.action), 'note18')
          await pad(0)
          assert.equal(await button('note18').getAttribute('aria-pressed'), 'false')
          await pad(1)
        } else await click('retire')
        assert.equal((await profile()).relations[5], 2)
        assert.equal((await profile()).sleeve.scenes[5].mix, 0)
        await click('arrange5')
        for (let j = 0; j < 8; j++) {
          const b = button('note' + (16 + j))
          if (((await b.getAttribute('aria-pressed')) === 'true') !== requests[id].hits.includes(j + 1))
            await click('note' + (16 + j))
        }
        assert(await button('press').isEnabled())
        await click('press')
        const saved = await profile()
        assert.equal(saved.relations[5], 3)
        assert.equal(saved.sleeve.scenes[5].heart, 0)
        assert.equal(saved.sleeve.scenes[5].cut, 0)
        await check('shared')
        await click('carriage5', 'pledge1', 'crate', 'back', 'date5')
        await check('promise')
      },
      lang === 'en'
    )
    const aged = fresh()
    Object.assign(aged, { chapter: 8, unlocked: 8, clue: 5, purr: 1, relations: [3, 0, 0, 0, 0, 2] })
    aged.sleeve.found = 3 << 10
    await fixture(
      lang,
      w,
      h,
      aged,
      async ({ p, profile, button, click, words, check }) => {
        await click('crate', 'carriage5', 'pledge1', 'decision', 'cut2', 'commit')
        const hurt = await words()
        assert.equal(hurt, grievance(5, { pledge: 1 })[lang])
        await check('hurt')
        await click('crate', 'back', 'story', 'people', 'date5')
        assert.equal(hurt, await words())
        assert.equal(await button('gift').count(), 0)
        await click('back', 'back', 'end')
        assert(await button('ending2').isDisabled())
        await click('carriage5', 'dock', 'arranger', 'press', 'reconcile', 'heart1')
        assert.equal((await profile()).sleeve.scenes[5].heart, 1)
        await click('crate', 'back', 'date5')
        assert.equal(await words(), greeting(5, { heart: 1 })[lang])
        await check('friend')
        await click('people')
        await check('roster')
        await click('back', 'end')
        assert(await button('ending2').isEnabled())
        await click('ending2')
        assert.equal((await profile()).ending, 2)
        await click('reload', 'story', 'quest', 'carriage1', 'ticket')
        await check('ticket')
        await click('splice2')
        assert.equal((await profile()).ticketStamps, 0)
        await click(
          lang === 'ru' ? '!3' : 'splice0',
          'unticket',
          'ticket',
          'splice1',
          'reload',
          'crate',
          'carriage1',
          'ticket'
        )
        assert.equal((await profile()).ticketStamps, 2)
        await click('splice2')
        await check('score')
        assert(await button('pressfare').isDisabled())
        await click('sidecut1', 'pressfare')
        const first = await profile()
        assert.equal(first.ticket43, 1)
        assert.equal(first.relations[1], 1)
        await click('repress', 'sidecut2', 'pressfare')
        assert.equal((await profile()).relations[1], 1)
        assert.equal((await profile()).ticket43, 2)
        await check('quiet')
        await click('world')
        await p.locator('#port[data-view]').waitFor()
        await click('!m', 'trackscore6', '!m')
        assert.equal(await button('trackscore6').getAttribute('aria-pressed'), 'true')
        await click('trackscore6')
        if (lang === 'ru') {
          const levels = await p.evaluate(async () => {
            const { ticketSong } = await import('/src/dead-air/ticket-audio.ts')
            const { masterTape } = await import('/src/dead-air/sleeve-audio.ts')
            const values = []
            for (let i = 1; i <= 2; i++) {
              const blob = await masterTape(ticketSong(i))
              const data = new Int16Array(await blob.arrayBuffer(), 44)
              let peak = 0,
                sum = 0
              for (const sample of data) {
                peak = Math.max(peak, Math.abs(sample))
                sum += sample * sample
              }
              values.push({ peak, rms: Math.round(Math.sqrt(sum / data.length)), n: data.length })
            }
            return values
          })
          for (const l of levels) assert(l.rms > 100 && l.peak < 32767)
          assert.notEqual(levels[0].n, levels[1].n)
          console.log('Offline arrangements', levels)
        }
      },
      lang === 'en'
    )
    console.log(lang, w + '×' + h, 'duet, repair, friendship, special ending, ticket, reload and city cassette OK')
  }
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
