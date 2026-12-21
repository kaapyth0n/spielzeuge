// Check a local library for a complete pack. Also accepts the optional
// --compare <dir> argument used by voices:listen. Never generates speech.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { chromium, webkit } from 'playwright-core'

const args = process.argv.slice(2)
const output = execFileSync('uv', ['run', 'scripts/voice-room/build.py', ...(args.length ? args : ['dead-air'])], {
  encoding: 'utf8',
})
const url = new URL(output.trim().split('\n').at(-1))
assert.equal(url.protocol, 'file:')

for (const engine of [chromium, webkit]) {
  const browser = await engine.launch(existsSync(engine.executablePath()) ? {} : { channel: 'chrome' })
  try {
    for (const [width, height] of [
      [320, 640],
      [1180, 820],
    ]) {
      const page = await browser.newPage({ viewport: { width, height }, hasTouch: true })
      const errors = []
      page.setDefaultTimeout(10000)
      page.on('pageerror', (e) => errors.push(e.message))
      page.on('request', (r) => {
        if (!r.url().startsWith('file:')) errors.push(r.url())
      })
      await page.goto(url.href)
      await page.waitForSelector('#row-0')
      const first = await page.evaluate(() => {
        document.querySelector('#sound').muted = true
        const { rows } = JSON.parse(document.querySelector('#catalog').textContent)
        return rows[0]
      })
      const playing = () =>
        page.waitForFunction(() => {
          const a = document.querySelector('#sound')
          return a.currentTime > 0.04 && a.readyState >= 2 && !a.error
        })
      for (const lang of ['ru', 'de', 'en']) {
        await page.click('#langs button[lang=' + lang + ']')
        assert.equal(await page.textContent('#quote'), first[lang].text)
        if (first[lang].spoken) {
          await page.click('#say')
          assert.equal(await page.textContent('#quote'), first[lang].spoken)
          await page.click('#say')
        }
        await page.click('#play')
        await playing()
        assert((await page.getAttribute('#sound', 'src')).endsWith('/' + lang + '/' + first.id + '.mp3'))
        await page.evaluate(() => document.querySelector('#sound').pause())
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      }
      await page.click('#mark')
      await page.click('#stars')
      assert.equal(await page.locator('#results button').count(), 1)
      await page.click('#reset')
      await page.fill('#q', first.id)
      assert(await page.locator('#row-0').isVisible())
      if (args.includes('--compare')) {
        const sample = await page.evaluate(() => {
          const { rows, main, preview } = JSON.parse(document.querySelector('#catalog').textContent)
          for (const row of rows)
            for (const lang of ['ru', 'de', 'en']) {
              if (row[lang].main && row[lang].preview) return { lang, id: row.id, main, preview }
            }
        })
        assert(sample)
        await page.click('#reset')
        await page.click('#langs button[lang=' + sample.lang + ']')
        await page.selectOption('#category', 'alternate')
        await page.fill('#q', sample.id)
        const suffix = sample.lang + '/' + sample.id + '.mp3'
        for (const folder of [sample.preview, sample.main]) {
          await page.click('#take')
          await playing()
          assert.equal(await page.getAttribute('#sound', 'src'), folder + suffix)
        }
      }
      assert.deepEqual(errors, [])
      await page.close()
      console.log(engine.name(), width, height, 'local audition OK')
    }
  } finally {
    await browser.close()
  }
}
