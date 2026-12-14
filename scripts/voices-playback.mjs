import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'

// Exercise the shared player with real files and no native speech service.
// Measure the Web Audio mix, then silence it before the computer's speakers.
export async function checkPlayback(url, packs, locales) {
  const engine = process.env.ENGINE === 'webkit' ? 'webkit' : 'chromium'
  const browser =
    engine === 'webkit'
      ? await webkit.launch()
      : await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
  try {
    for (const { game, takes } of packs) {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
      page.setDefaultTimeout(7500)
      const errors = []
      page.on('pageerror', (err) => errors.push(err.message))
      await page.route('**/voice-test.html', (route) =>
        route.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><meta name="viewport" content="width=device-width"><button>Play</button>',
        })
      )
      await page.goto(new URL('/voice-test.html', url).href)
      await page.evaluate(
        async ({ game, takes, locales }) => {
          Object.defineProperty(window, 'speechSynthesis', { value: undefined })
          const { ToySpeech } = await import('/src/speech.ts')
          const decoder = new OfflineAudioContext(1, 1, 24000)
          // Do this sequentially so a long script uses at most one decoded clip at a time.
          for (const lang of locales)
            for (const { id } of takes) {
              const path = '/' + game + '/voices/' + lang + '/' + id + '.mp3'
              const r = await fetch(path)
              if (!r.ok) throw Error('Missing ' + path)
              const b = await decoder.decodeAudioData(await r.arrayBuffer()).catch(() => {
                throw Error('Undecodable ' + path)
              })
              if (b.duration < 0.08 || !b.getChannelData(0).some((x) => Math.abs(x) > 0.005))
                throw Error('Short or silent ' + path)
            }
          const connect = AudioNode.prototype.connect
          const meters = []
          AudioNode.prototype.connect = function (node, ...args) {
            if (node !== this.context.destination) return connect.call(this, node, ...args)
            const meter = this.context.createAnalyser(),
              mute = this.context.createGain()
            mute.gain.value = 0
            connect.call(this, meter)
            connect.call(meter, mute)
            connect.call(mute, node)
            meters.push(meter)
            return node
          }
          const samples = new Float32Array(2048)
          window.audible = () =>
            meters.some((m) => {
              m.getFloatTimeDomainData(samples)
              return m.context.state === 'running' && samples.some((sample) => Math.abs(sample) > 0.001)
            })
          const voice = (window.voice = new ToySpeech({ game, takes }))
          document.querySelector('button').onclick = () => {
            voice.prime()
            voice.speak(takes[0], window.language)
          }
        },
        { game, takes, locales }
      )
      for (const lang of locales) {
        await page.evaluate((lang) => {
          window.language = lang
        }, lang)
        const clip = page.waitForRequest(
          (r) => new URL(r.url()).pathname === '/' + game + '/voices/' + lang + '/' + takes[0].id + '.mp3'
        )
        await Promise.all([clip, page.locator('button').tap()])
        await page.waitForFunction(() => window.audible(), null, { polling: 15 })
        await page.evaluate(() => window.voice.silence())
        await page.waitForTimeout(125)
        assert.equal(await page.evaluate(() => window.audible()), false, 'silence() left audio playing')
      }
      await page.evaluate(() => window.voice.destroy())
      assert.deepEqual(errors, [])
      await page.close()
      console.log(engine, game, 'all clips decoded, speech output and silence verified in', locales.join('/'))
    }
  } finally {
    await browser.close()
  }
}
