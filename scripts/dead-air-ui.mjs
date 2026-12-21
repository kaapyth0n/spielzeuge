import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'

const base = (process.env.BASE_URL || 'http://localhost:5173').replace(/\/$/, '')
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
const locales = ['ru', 'de', 'en']
const errors = []
async function check(index, missing = false) {
  const [width, height] = [
    [320, 568],
    [844, 390],
    [390, 844],
    [1366, 800],
  ][index]
  const lang = locales[index % 3]
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: true,
    isMobile: index < 3,
    serviceWorkers: 'block',
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(7500)
  page.on('pageerror', (e) => errors.push(e.message))
  // Exercise device speech when the packaged Archive recording is unavailable.
  // The Archive and meeting tests cover playback of the actual files.
  if (!missing) await page.route('**/dead-air/voices/*/*.mp3*', (route) => route.abort())
  await page.addInitScript((missing) => {
    if (missing) {
      for (const key of ['localStorage', 'speechSynthesis', 'AudioContext', 'webkitAudioContext'])
        Object.defineProperty(window, key, { value: undefined })
    } else {
      window.voices = []
      window.cancels = 0
      Object.defineProperty(window, 'speechSynthesis', {
        value: Object.assign(new EventTarget(), {
          getVoices: () => [],
          cancel: () => window.cancels++,
          resume: () => {},
          speak: (u) => {
            if (u.text.trim()) window.voices.push([u.lang, u.text])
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
    }
  }, missing)
  await page.goto(base + '/?lang=' + lang)
  const game = page.locator('.toy-card[href="./dead-air/"]')
  assert.equal(await game.count(), 1)
  assert.match(await game.innerText(), /16\+/)
  if (!missing) {
    await page.evaluate((lang) => localStorage.setItem('spielzeuge.lang', lang), lang)
    await game.tap()
    await page.waitForURL('**/dead-air/')
  } else await page.goto(base + '/dead-air/')
  const act = (name) =>
    page
      .locator('[data-action="' + name + '"]:visible')
      .first()
      .tap()
  const screen = async (name) => {
    const skip = page.locator('[data-cut=skip]')
    if (await skip.isVisible()) await skip.tap()
    await page.locator('#shell[data-screen="' + name + '"]').waitFor()
    const excess = await page.locator('#stage').evaluate((el) => el.scrollWidth - el.clientWidth)
    assert.ok(excess < 3, lang + ' ' + name + ' horizontal overflow ' + excess + 'px')
  }
  await screen('home')
  assert.equal(await page.locator('html').getAttribute('lang'), lang)
  await act('story')
  await screen('story')
  if (!missing) {
    const expectSpeech = async (locale) => {
      await page.waitForFunction((l) => window.voices.at(-1)?.[0].slice(0, 2) === l, locale)
      assert.equal(await page.evaluate(() => window.voices.at(-1)[1]), await page.locator('[data-voice]').innerText())
    }
    await expectSpeech(lang)
    await act('lang')
    await expectSpeech(locales[(index + 1) % 3])
    assert.ok(await page.evaluate(() => window.cancels > 0))
    await act('mute')
    await page.reload()
    await screen('home')
    assert.equal(await page.evaluate(() => localStorage.getItem('spielzeuge.lang')), locales[(index + 1) % 3])
    assert.ok(await page.locator('body.muted').count())
    await act('radio')
    assert.equal(await page.locator('iframe').count(), 0)
    await act('stop')
    await act('story')
    assert.equal(await page.evaluate(() => window.voices.length), 0)
  }
  await act('quest')
  await screen('quest')
  await act('inspect1')
  await act('clue')
  for (const n of [5, 3, 2, 4, 0]) await act('inspect' + n)
  assert.ok(await page.locator('.ginger').count())
  await act('story')
  if (!missing) assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('dead-air.tape.1')).cash), 120)
  await act('people')
  await screen('people')
  for (let n = 0; n < 6; n++) {
    await act('date' + n)
    await screen('date')
    await act('place' + (n % 3))
    await screen('date')
    assert.ok(await page.locator('.on-date').count())
    await act('back')
  }
  await act('back')
  await act('mods')
  await screen('mods')
  await act('buy0')
  await act('back')
  await act('back')
  await act('arcade')
  await screen('arcade')
  await act('count3')
  for (let i = 0; i < 8; i++) {
    await act('mode' + i)
    assert.equal(await page.locator('.bindings span').count(), 3)
    await act('launch')
    await screen('play')
    await act('pause')
    await act('exit')
  }
  await act('back')
  await act('online')
  await screen('online')
  await act('join')
  assert.ok(await page.locator('[data-voice]').count())
  console.log(
    width,
    height,
    lang,
    missing ? 'no storage, audio or voice' : 'speech and persisted preferences',
    'passed'
  )
  await page.close()
}
try {
  await Promise.all([0, 1, 2, 3].map((i) => check(i, i === 3)))
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
