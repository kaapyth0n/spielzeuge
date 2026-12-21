// Check composed speech in the game. With music and effects down, the only
// signal at the final output must come from the requested recordings.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
import { audioProbe, expectRecording } from './dead-air-audio-probe.mjs'

const engine = process.env.ENGINE || 'chromium'
const server = process.env.BASE_URL
  ? null
  : await createServer({
      configFile: false,
      cacheDir: 'tmp/dead-air/readings-' + engine,
      logLevel: 'error',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
    })
await server?.listen()
const base = process.env.BASE_URL || server.resolvedUrls.local[0]
let browser

const locales = ['ru', 'de', 'en']
const kit = ['slot-base', 'slot-power-0', 'slot-pulse-0', 'slot-cell-0', 'slot-keep']
const receipt = ['upgrade-engine-1', 'number-500', 'number-37', 'unit-credits']

async function run(lang, viewport) {
  const page = await browser.newPage({ viewport, hasTouch: true, isMobile: true, reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.setDefaultTimeout(18000)
  await page.addInitScript(audioProbe)
  await page.addInitScript(() => {
    localStorage.setItem('dead-air.mute', '0')
    localStorage.setItem('dead-air.mix.1', JSON.stringify({ levels: { score: 0, effects: 0, speech: 100 } }))
    localStorage.setItem(
      'dead-air.tape.1',
      JSON.stringify({
        xp: 99,
        cash: 637,
        chapter: 2,
        hero: 0,
        unlocked: 3,
        attempts: 1,
        ending: -1,
        gear: [0, 1, 2],
        relations: [0, 1, 2, 0, 1, 2],
        best: {},
      })
    )
  })
  const tap = async (action) => {
    const n = await page.evaluate(() => recordings.length)
    await page
      .locator('[data-action="' + action + '"]:visible')
      .first()
      .tap()
    return n
  }
  async function hear(action, clips) {
    const before = await tap(action)
    await expectRecording(page, lang, clips[0], before)
    const paths = await page.evaluate((i) => recordings.slice(i).map((r) => r.path), before)
    assert.deepEqual(
      paths,
      clips.map((k) => '/dead-air/voices/' + lang + '/' + k + '.mp3')
    )
    const joins = await page.evaluate((i) => {
      const rows = recordings.slice(i)
      return rows.slice(1).map((r, j) => rows[j].start + rows[j].duration - r.start)
    }, before)
    for (const [j, shared] of joins.entries()) {
      if (clips === receipt && j >= 1) assert(shared > 0.045 && shared <= 0.1201, 'Quantity spacing: ' + shared)
      else assert(Math.abs(shared) < 0.0001, 'Unexpected gap or overlap: ' + shared)
    }
    await page.waitForFunction(() => peak() > 0.003, undefined, { polling: 20 })
    return before
  }
  async function cancelled(before, n) {
    await page.waitForFunction(
      ([i, count]) => recordings.slice(i, i + count).every((r) => r.stopped && r.disconnected),
      [before, n],
      { polling: 25 }
    )
  }
  try {
    await page.goto(new URL('/dead-air/?lang=' + lang, base).href, { waitUntil: 'domcontentloaded' })
    await hear('story', ['archive-3'])
    await hear('mods', ['control-mods'])
    const bought = await hear('buy0', receipt)
    // Wait for the balance and its currency with no gesture between short clips.
    await page.waitForFunction(() => recordings.at(-2).ended && !recordings.at(-1).ended && peak() > 0.003, undefined, {
      polling: 16,
    })
    await page.waitForFunction(() => recordings.at(-1).ended)
    assert(await page.evaluate((i) => recordings.slice(i).every((r) => r.ended && !r.stopped), bought))

    await hear('kit0', ['run-bench'])
    const cancelAt = await hear('kit2', kit)
    const mutedAt = await tap('mute')
    await cancelled(cancelAt, kit.length)
    await page.waitForFunction(() => peak() === 0)
    await tap('kit0')
    assert.equal(await page.evaluate(() => recordings.length), mutedAt)
    await hear('mute', ['control-sound'])
    const switchAt = await hear('kit2', kit)
    const next = locales[(locales.indexOf(lang) + 1) % locales.length]
    const after = await tap('lang')
    await cancelled(switchAt, kit.length)
    await expectRecording(page, next, 'language', after)
    assert.deepEqual(await page.evaluate(() => window.nativeLines), [])

    // A real failed middle segment must trigger one complete fallback.
    // No earlier or later part may have been scheduled.
    await page.route('**/dead-air/voices/' + next + '/slot-pulse-0.mp3*', (route) => route.abort())
    await expectRecording(page, next, 'run-bench', await tap('kit0'))
    const failsAt = await tap('kit2')
    await page.waitForFunction(() => window.nativeLines.length > 0)
    const fallback = await page.evaluate((i) => [window.nativeLines, recordings.length - i], failsAt)
    assert.equal(fallback[0].length, 1)
    assert(fallback[0][0].length > 45)
    assert.equal(fallback[1], 0)
    assert.deepEqual(errors, [])
    console.log(
      engine,
      lang,
      viewport.width,
      'receipt through last digit, kit, mute, change of language and failed segment OK'
    )
  } catch (e) {
    console.error(
      lang,
      await page.evaluate(() => ({
        speech: window.nativeLines,
        paths: window.recordings?.map((r) => r.path.split('/').slice(-2).join('/')).slice(-18),
        peak: window.peak?.(),
        title: document.querySelector('h1')?.innerText,
      }))
    )
    throw e
  } finally {
    await page.close()
  }
}
// Many actions close a dialog and start a reply in the same frame.
// Drive Web Audio normally while holding patrols and automatic calls still.
async function portPage(lang, port, tape) {
  const page = await browser.newPage({
    viewport: { width: 950, height: 710 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(18000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(audioProbe)
  await page.addInitScript(
    ({ port, tape }) => {
      localStorage.setItem('dead-air.mute', '0')
      localStorage.setItem('dead-air.cuts', 'off')
      localStorage.setItem('dead-air.mix.1', JSON.stringify({ levels: { score: 0, effects: 0, speech: 100 } }))
      localStorage.setItem('dead-air.port.1', JSON.stringify({ clock: 30, visitedPort: true, reserve: 2, ...port }))
      if (tape) localStorage.setItem('dead-air.tape.1', JSON.stringify(tape))
      const contexts = HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext = function (name, ...args) {
        return name === 'webgl2' ? null : contexts.call(this, name, ...args)
      }
      const frames = []
      window.requestAnimationFrame = (f) => frames.push(f)
      let now = performance.now()
      window.tick = (count = 6) => {
        for (let i = 0; i < count; i++) {
          now += 35
          for (const frame of frames.splice(0)) frame(now)
        }
      }
    },
    { port, tape }
  )
  const tap = async (act, kind = 'action') =>
    page
      .locator('[data-' + kind + '="' + act + '"]:visible')
      .first()
      .tap()
  try {
    await page.goto(new URL('/dead-air/?lang=' + lang, base).href)
    await tap('world')
    await page.locator('#port[data-view]').waitFor()
    await page.evaluate(() => window.tick())
    return { page, errors, tap }
  } catch (e) {
    await page.close()
    throw e
  }
}

async function actions(lang, port, trials, tape) {
  const { page, tap, errors } = await portPage(lang, port, tape)
  try {
    for (const [buttons, id] of trials) {
      const [command, ...menu] = buttons.split(' ')
      await tap(command, 'port')
      for (const button of menu.slice(0, -1)) await tap(button)
      const before = await page.evaluate(() => recordings.length)
      await tap(menu.at(-1))
      await expectRecording(page, lang, id, before)
      // The menu greeting may have finished downloading during the tap.
      const start = await page.evaluate(
        ([i, id]) => recordings.findIndex((r, n) => n >= i && r.path.endsWith('/' + id + '.mp3')),
        [before, id]
      )
      assert(start >= before)
      await page.waitForFunction(() => peak() > 0.003, undefined, { polling: 20 })
      await page.waitForFunction(() => recordings.at(-1).ended, undefined, { polling: 35 })
      assert(await page.evaluate((i) => recordings.slice(i).every((r) => r.ended && !r.stopped), start), buttons)
      assert.deepEqual(errors, [])
    }
  } catch (e) {
    console.error(
      lang,
      port,
      await page.evaluate(() => [
        document.getElementById('pr-dialog')?.innerText.slice(0, 250),
        recordings.map((r) => [r.path, r.ended, r.stopped]),
        nativeLines,
      ]),
      errors
    )
    throw e
  } finally {
    await page.close()
  }
}

async function checkReplies(lang) {
  const tape = {
    xp: 99,
    cash: 637,
    chapter: 2,
    hero: 0,
    unlocked: 3,
    attempts: 1,
    ending: -1,
    gear: [0, 1, 2],
    relations: [0, 1, 2, 0, 1, 2],
    best: {},
    clue: 5,
    pawGift: true,
    sleeve: {
      selected: 3,
      found: 3 << 6,
      scenes: Array.from({ length: 6 }, (_, id) =>
        id !== 3
          ? null
          : {
              mix: 1,
              pledge: 1,
              cut: 3,
              heart: 0,
              trust: 2,
              bpm: 2,
              slight: 0,
              pattern: [36, 12, 3, 0, 0],
            }
      ),
    },
  }
  await actions(lang, { x: -31, z: -39 }, [
    ['interact supply', 'harbour-power'],
    ['interact supply', 'harbour-cell'],
  ])
  await actions(lang, { x: -44, z: 49 }, [
    ['interact stairs', 'harbour-surge'],
    ['interact stairs', 'harbour-street'],
  ])
  await actions(
    lang,
    { x: 0, z: 0, below: true, power: (1 << 23) | (1 << 25) },
    [
      ['map crewcall', 'help-sol'],
      ['interact train2', 'harbour-train'],
    ],
    tape
  )
  await actions(
    lang,
    { x: 0, z: 58 },
    [
      ['map trackscore3', 'lounge-tape'],
      ['map trackscore3', 'lounge-stop'],
      ['map catlog catgift1', 'cat-pulse'],
    ],
    tape
  )
  await actions(lang, { x: 10, z: 50 }, [['interact inside', 'place-station']])
  console.log(engine, lang, 'port actions play to completion after closing the menu')
}

// Run ahead of the sound card. The game reaches the reply while Lada
// is still speaking and must leave her time to finish the question.
async function firstBus(lang) {
  const { page, errors, tap } = await portPage(lang, {
    x: 13,
    z: 39,
    van: [{ x: 13, z: 39 }],
    power: 1 << 4,
    target: 3,
    escort: 0,
    knocks: 1,
  })
  try {
    await tap('interact', 'port')
    const before = await page.evaluate(() => recordings.length)
    await tap('drop')
    await expectRecording(page, lang, 'cue-lada', before)
    await page.waitForFunction(() => peak() > 0.003, undefined, { polling: 20 })
    await page.evaluate(() => window.tick(230))
    const answer = page.locator('#pr-air')
    assert.notEqual(await answer.getAttribute('data-cue'), 'nika-answer' + lang)
    await page.waitForFunction(() => recordings.at(-1).ended, undefined, { polling: 30 })
    const after = await page.evaluate(() => recordings.length)
    await page.evaluate(() => window.tick(4))
    await expectRecording(page, lang, 'nika-answer', after)
    assert(await answer.isVisible())
    assert.match(await answer.innerText(), /НИКА|Ника|NIKA|Nika/)
    await page.waitForFunction(() => peak() > 0.003, undefined, { polling: 20 })
    await page.waitForFunction(() => recordings.at(-1).ended, undefined, { polling: 30 })
    const [lada, nika] = await page.evaluate((i) => recordings.slice(i - 1), after)
    assert(lada.path.endsWith('/cue-lada.mp3') && lada.ended && !lada.stopped)
    assert(nika.path.endsWith('/nika-answer.mp3') && nika.ended && !nika.stopped)
    assert(nika.start >= lada.start + lada.duration - 0.001)
    // Time spent waiting for Lada must not eat into Nika's subtitle.
    await page.evaluate(() => window.tick(152))
    assert(await answer.isVisible())
    assert.match(await answer.innerText(), /НИКА|Ника|NIKA|Nika/)
    assert.deepEqual(errors, [])
    console.log(engine, lang, 'first boarding and radio reply heard in order')
  } catch (e) {
    console.error(lang, await page.evaluate(() => [recordings, nativeLines, document.body.innerText.slice(-250)]))
    throw e
  } finally {
    await page.close()
  }
}

// The same shelter has different dialogue before, during and after a rescue.
// Pause the port's clock so a patrol cannot interrupt an audio assertion.
const shelters = [
  [-31, 49, /Лада|Lada/i, 'lada-gate', 'visit-together', 'visit-spoons', 'empty-mug'],
  [-75, -49, /Майя|Maja|Maya/i, 'visit-play', 'visit-together-maya', 'visit-credits', 'empty-scene'],
  [75, -49, /Егор|Egor|Jegor/i, 'visit-hinges', 'visit-together-egor', 'visit-doors', 'empty-bed'],
]

async function shelter(lang, site, escort, rescued = false) {
  const [x, z, name, first, together, waiting, empty] = shelters[site]
  // On the first visit Grom and Sol introduce us to Maya and Egor.
  const firstContact = [/Лада|Lada/i, /Гром|Grom/i, /Соль|Sol/i][site]
  const saved = rescued ? 1 << site : 0
  const id = saved ? empty : escort === -1 ? first : escort === site ? together : waiting
  const { page, errors } = await portPage(lang, { x, z, target: site, escort, saved })
  try {
    const before = await page.evaluate(() => recordings.length)
    await page.locator('[data-port="interact"]:visible').first().tap()
    await page.locator('#pr-dialog [data-voice]').waitFor()
    if (!saved)
      assert.match(await page.locator('#pr-dialog h2').first().innerText(), id === first ? firstContact : name)
    await expectRecording(page, lang, id, before)
    await page.waitForFunction(() => peak() > 0.003, undefined, { polling: 20 })
    assert.deepEqual(errors, [])
  } catch (e) {
    console.error(lang, id, await page.evaluate(() => document.getElementById('pr-dialog')?.innerText), errors)
    throw e
  } finally {
    await page.close()
  }
}

// A room code is the only spoken label supplied by the relay. Exercise
// both copy outcomes without touching the actual clipboard or a live room.
async function invitation(lang) {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })
  page.setDefaultTimeout(18000)
  await page.addInitScript(audioProbe)
  await page.addInitScript(() => {
    localStorage.setItem('dead-air.mute', '0')
    localStorage.setItem('dead-air.mix.1', JSON.stringify({ levels: { score: 0, effects: 0, speech: 100 } }))
    let first = true
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        async writeText() {
          if (!first) throw new Error('Clipboard unavailable')
          first = false
        },
      },
    })
  })
  await page.routeWebSocket('**/dead-air/wire', (ws) => {
    ws.onMessage((message) => {
      const request = JSON.parse(message)
      if (request.kind === 'create') {
        ws.send(JSON.stringify({ kind: 'lobby', count: 1, code: 'P48EC', mode: request.mode, slot: 0, aborted: false }))
      }
    })
  })
  const tap = async (action) =>
    page
      .locator('[data-action="' + action + '"]:visible')
      .first()
      .tap()
  try {
    await page.goto(new URL('/dead-air/?lang=' + lang, base).href)
    await tap('online')
    await tap('create')
    await page.locator('#pin').waitFor()
    await tap('copy')
    await expectRecording(page, lang, 'booth-copied')
    const before = await page.evaluate(() => recordings.length)
    await tap('copy')
    await expectRecording(page, lang, 'letter-p', before)
    const paths = await page.evaluate((i) => recordings.slice(i).map((r) => r.path), before)
    assert.deepEqual(
      paths,
      ['letter-p', 'number-4', 'number-8', 'letter-e', 'letter-c'].map(
        (id) => '/dead-air/voices/' + lang + '/' + id + '.mp3'
      )
    )
    const gap = await page.evaluate(
      (i) => recordings[i + 2].start - recordings[i + 1].start - recordings[i + 1].duration,
      before
    )
    assert(Math.abs(gap) < 0.0001, 'Keep adjacent invitation digits separate')
    await page.waitForFunction(() => recordings.at(-2).ended && !recordings.at(-1).ended && peak() > 0.003, undefined, {
      polling: 20,
    })
    console.log(engine, lang, 'invitation copied and room code read to the last letter OK')
  } finally {
    await page.close()
  }
}

try {
  browser =
    engine === 'webkit'
      ? await webkit.launch()
      : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
  for (const [i, lang] of locales.entries()) {
    await run(
      lang,
      [
        { width: 390, height: 844 },
        { width: 1180, height: 820 },
        { width: 820, height: 1180 },
      ][i]
    )
    await invitation(lang)
    await checkReplies(lang)
    await firstBus(lang)
    for (let site = 0; site < shelters.length; site++) {
      await shelter(lang, site, -1)
      await shelter(lang, site, site)
      await shelter(lang, site, (site + 1) % shelters.length)
      await shelter(lang, site, -1, true)
    }
    console.log(engine, lang, 'all three shelters before, during and after rescue OK')
  }
} finally {
  await browser?.close()
  await server?.close()
}
