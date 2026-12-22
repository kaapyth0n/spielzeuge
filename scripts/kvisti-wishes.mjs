// Play the public game with real taps. Read only the saved profile and rendered UI.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit } from 'playwright-core'

const engine = process.env.ENGINE === 'webkit' ? webkit : chromium
const url = new URL('/kvisti/', process.env.BASE_URL || 'http://localhost:5173/')
const browser = await engine.launch(
  engine === chromium
    ? {
        ...(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' }),
        args: ['--enable-unsafe-swiftshader'],
      }
    : {},
)
const dir = 'tmp/kvisti-wishes'
await mkdir(dir, { recursive: true })

async function story(lang, width, height) {
  const page = await browser.newPage({
    viewport: { width, height },
    isMobile: true,
    hasTouch: true,
    serviceWorkers: 'block',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(String(e)))
  page.setDefaultTimeout(12500)
  const target = (key, root = '#body') => page.locator(root + ' [data-do="' + key + '"]')
  const tap = (key, root) => target(key, root).tap()
  const dock = (k) => tap(k, '#dock')
  const bar = (k) => tap(k, '#playbar')
  const go = (k) => tap(k, '#action')
  const close = () => page.locator('#close').tap()
  const game = () => page.evaluate(() => JSON.parse(localStorage.getItem('spielzeuge.kvisti.1')))
  const active = async () => {
    const s = await game()
    return s.pets[s.active]
  }
  const shot = async (name) => {
    await page.waitForTimeout(300)
    const overflow = await page
      .locator('#overlay:not([hidden]) #body')
      .evaluateAll((nodes) => nodes.some((n) => n.scrollWidth > n.clientWidth + 1))
    assert.ok(!overflow, name + ' overflow on ' + lang)
    await page.screenshot({ path: dir + '/' + engine.name() + '-' + lang + '-' + name + '.png' })
  }
  const choose = async (key) => {
    await tap('pickWish')
    await tap('choose:' + key)
    const p = await active()
    assert.equal(p.plan[p.progress], key)
    assert.equal(await page.locator('.wishPath .current').count(), 1)
  }
  try {
    await page.addInitScript((lang) => {
      localStorage.setItem('spielzeuge.lang', lang)
      localStorage.setItem('spielzeuge.kvisti.mute', '1')
    }, lang)
    await page.goto(url.href)
    await go('claimNow')
    await dock('pets')
    await tap('pickWish')
    assert.equal(await page.locator('.chooseWish button').count(), 11)
    await shot('wishes')
    await tap('choose:wantMix')
    const before = await game()
    assert.equal(before.pets.length, 1)
    await tap('wingLab')
    const preview = () => page.locator('.wingPreview div img').getAttribute('src')
    const images = new Set([await preview()])
    for (const k of [12, 15]) {
      await tap('helper:' + k)
      images.add(await preview())
    }
    assert.equal(images.size, 3)
    await shot('wings')
    await tap('pets')
    assert.deepEqual(await game(), before)
    await tap('wingLab')
    await tap('helper:15')
    await tap('mixNow:15')
    await page.waitForTimeout(1450)
    await shot('winged-egg')
    assert.equal((await game()).pets.length, 1)
    assert.equal((await active()).mix, 15)
    assert.equal((await active()).progress, 1)
    await bar('resume')
    await bar('leave')
    await dock('pets')
    await tap('pickWish')
    assert.equal(await target('choose:wantMix').count(), 0)
    await tap('choose:wantLights')
    await tap('visit:tree')
    assert.equal(await page.locator('#body .lightCount').textContent(), '0/2')
    await tap('light')
    assert.equal((await game()).xp, 10)
    assert.equal((await active()).lit, 1)
    const half = await game()
    await page.reload()
    await target('visit:tree', '#action').waitFor()
    assert.equal(await page.locator('#action .lightCount').textContent(), '1/2')
    await shot('first-light')
    await go('visit:tree')
    assert.equal(await page.locator('#body .lightCount').textContent(), '1/2')
    await close()
    assert.deepEqual(await game(), half)
    await go('visit:tree')
    await tap('light')
    const hatch = await active()
    assert.equal(hatch.stage, 1)
    assert.equal(hatch.lit, undefined)
    assert.equal(hatch.mix, 15)
    assert.equal((await game()).xp, 20)
    await dock('pets')
    assert.equal(await target('ride:4').count(), 0)
    await choose('wantPark')
    await tap('visit:park')
    await tap('level:2')
    await tap('run:park')
    await go('end')
    assert.equal((await active()).progress, 2)
    assert.equal((await game()).xp, 20)
    await dock('pets')
    await choose('wantBath')
    await tap('bubbleBath')
    assert.equal(await target('rinse', '#playbar').count(), 0)
    await bar('soap')
    await bar('resume')
    assert.equal((await active()).progress, 2)
    await bar('bath')
    await bar('soap')
    await bar('rinse')
    assert.equal((await active()).progress, 3)
    await bar('resume')
    await bar('leave')
    await dock('pets')
    await choose('home')
    await shot('last-heart')
    await tap('visit:home')
    await bar('sleep')
    assert.equal((await active()).stage, 2)
    await bar('resume')
    await bar('leave')
    assert.equal((await game()).xp, 40)
    await dock('pets')
    await tap('ride:4')
    await target('land', '#action').waitFor()
    await page.waitForTimeout(1120)
    await shot('flight')
    await go('land')
    await target('ride:0', '#action').waitFor()
    await go('ride:0')
    // A previous build stored the old care counter without an itinerary.
    await page.evaluate(() => {
      const old = { kind: 0, stage: 0, wear: 1, progress: 0 }
      localStorage.setItem(
        'spielzeuge.kvisti.1',
        JSON.stringify({
          pets: [
            { ...old, progress: 1 },
            { ...old, kind: 1 },
            { ...old, kind: 2 },
            { ...old, kind: 3 },
          ],
          daily: 20260104,
          quest: ['race', 'games', 'fish'],
          xp: 10,
        }),
      )
    })
    await page.reload()
    await target('visit:fish', '#action').waitFor()
    await tap('gift', '#left')
    await tap('today')
    assert.equal(await page.locator('.eggGift').count(), 1)
    await close()
    assert.equal((await game()).active, 0)
    await tap('quest', '#left')
    await tap('prize')
    const batch = await game()
    assert.equal(batch.pets.length, 10)
    assert.equal(batch.active, 0)
    assert.equal(batch.pets[0].progress, 1)
    assert.deepEqual(
      batch.pets.slice(1, 4).map((p) => p.plan[0]),
      ['wantMix', 'wantLights', 'wantPark'],
    )
    assert.equal(new Set(batch.pets.slice(-5).map((p) => p.plan[0])).size, 5)
    assert.equal(await page.locator('.eggGift').count(), 5)
    await shot('gifts')
    await tap('newPet:9')
    assert.equal((await game()).active, 9)
    assert.ok(await target('pet:9').evaluate((b) => b.classList.contains('picked')))
    await tap('page:-1')
    assert.equal(await page.locator('.collection .wishBadge').count(), 8)
    await tap('pet:2')
    await shot('collection')
    await tap('visit:tree')
    await tap('light')
    await dock('pets')
    await tap('pet:3')
    await close()
    await go('visit:park')
    await close()
    await dock('pets')
    await tap('pet:2')
    assert.equal(await page.locator('#body .lightCount').textContent(), '1/2')
    await tap('visit:tree')
    await tap('light')
    const last = await game()
    assert.equal(last.pets[2].progress, 1)
    assert.equal(last.pets[3].progress, 0)
    assert.equal(last.pets[0].progress, 1)
    assert.equal(last.xp, 70)
    assert.deepEqual(errors, [])
    console.log(
      engine.name(),
      lang,
      'solo egg, three previews, cancel, cross, half lights on refresh, park exit, bath, growth, flight, old saves and 5 new wishes OK',
    )
  } catch (error) {
    await page.screenshot({ path: dir + '/' + engine.name() + '-' + lang + '-failure.png' }).catch(() => {})
    console.error(
      lang,
      errors,
      await page
        .locator('#heading')
        .innerText()
        .catch(() => ''),
      await active().catch(() => {}),
    )
    throw error
  } finally {
    await page.close()
  }
}

try {
  for (const args of [
    ['ru', 390, 844],
    ['de', 320, 676],
    ['en', 740, 360],
  ])
    await story(...args)
} finally {
  await browser.close()
}
