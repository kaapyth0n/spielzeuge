import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit } from 'playwright-core'

const engine = process.env.ENGINE === 'webkit' ? webkit : chromium
const browser = await engine.launch(
  engine === chromium && !existsSync(engine.executablePath()) ? { channel: 'chrome' } : {}
)
const base = new URL('/dead-air/', process.env.BASE_URL || 'http://localhost:5173')
const dir = process.env.SHOTS
if (dir) await mkdir(dir, { recursive: true })
const issues = []
try {
  for (const [lang, width, height, missing] of [
    ['ru', 1366, 768, false],
    ['de', 390, 844, false],
    ['en', 844, 390, true],
    ['ru', 320, 568, true],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: width < 1000,
      reducedMotion: missing ? 'reduce' : 'no-preference',
      acceptDownloads: true,
    })
    p.on('pageerror', (e) => issues.push(e.message))
    p.setDefaultTimeout(11000)
    await p.addInitScript((missing) => {
      if (!missing) {
        localStorage.setItem('dead-air.89.9.side.1', '[71,338,504]')
        localStorage.setItem('dead-air.mute', '0')
      } else {
        for (const name of [
          'AudioContext',
          'OfflineAudioContext',
          'webkitAudioContext',
          'speechSynthesis',
          'localStorage',
        ]) {
          try {
            Object.defineProperty(window, name, {
              get() {
                return undefined
              },
              configurable: true,
            })
          } catch {}
        }
        const orig = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (id, ...args) {
          return id.startsWith('webgl') ? null : orig.call(this, id, ...args)
        }
      }
      window.controllers = []
      try {
        Object.defineProperty(navigator, 'getGamepads', { value: () => window.controllers })
      } catch {}
    }, missing)
    base.searchParams.set('lang', lang)
    const control = (name) => p.locator('[data-action="' + name + '"]:visible').first()
    const click = async (name) => control(name).click()
    const snap = async (label) => {
      if (dir) await p.screenshot({ path: dir + '/' + lang + width + '-' + label + '.jpg', quality: 94 })
    }
    const layout = async () => {
      const diff = await p.evaluate(() => {
        const stage = document.getElementById('stage')
        return [document.documentElement.scrollWidth - innerWidth, stage.scrollWidth - stage.clientWidth]
      })
      assert.ok(Math.max(...diff) <= 1, lang + ' ' + width + ' ' + diff.join(','))
    }
    await p.goto(base.href)
    await click('arcade')
    if (!missing) {
      await click('band')
      await p.locator('[data-action="band"][aria-pressed=true]').waitFor()
      await click('mute')
      await p.locator('[data-action="band"][aria-pressed=false]').waitFor()
      await click('mute')
      if (lang === 'ru') {
        const pending = p.waitForEvent('download')
        await click('wav')
        const wav = await pending
        const content = await wav.createReadStream()
        let total = 0,
          peak = 0
        for await (const chunk of content) {
          for (let j = total === 0 ? 44 : 0; j + 1 < chunk.length; j += 2)
            peak = Math.max(peak, Math.abs(chunk.readInt16LE(j)))
          total += chunk.length
        }
        assert.ok(total > 4000000 && peak > 3500, 'audible stereo file')
        console.log('Offline mix', total, 'bytes, peak', peak)
        if (dir) await wav.saveAs(dir + '/side.wav')
        await wav.delete()
      }
    }
    await click('count3')
    await click('switchSet')
    await click('mode6')
    await layout()
    await snap('set')
    if (width === 1366) {
      await p.keyboard.press('ArrowLeft')
      await p.locator('.card h1').filter({ hasText: 'Мёртвая вода' }).waitFor()
      await p.keyboard.press('ArrowRight')
      await p.keyboard.press('z')
    } else await click('launch')
    await p.locator('#game').waitFor()
    await p.waitForTimeout(2950)
    await p.keyboard.press('Backspace')
    await p.locator('.crew-signals span').filter({ hasText: 'P1' }).waitFor()
    await p.waitForTimeout(390)
    await p.keyboard.press('t')
    await p.locator('.crew-signals span').filter({ hasText: 'P2' }).waitFor()
    await p.keyboard.press('y')
    await p.locator('.crew-signals span').filter({ hasText: 'P3' }).waitFor()
    await layout()
    await snap('calls')
    assert.equal(await p.locator('.crew-signals span').count(), 3)
    await click('pause')
    await click('exit')
    await p.locator('#shell[data-screen="arcade"]').waitFor()
    await click('count1')
    assert.equal(await control('switchSet').count(), 0)
    console.log(engine.name(), lang, width, missing ? 'missing APIs' : 'audio', 'local 3P launch, calls and return')
    await p.close()
  }
  assert.deepEqual(issues, [])
} finally {
  await browser.close()
}
