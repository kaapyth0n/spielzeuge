// Real taps on saved profiles. No game API, scene hooks or advance-time cheats.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir } from 'node:fs/promises'
import { chromium, webkit } from 'playwright-core'

const engine = process.env.ENGINE === 'webkit' ? webkit : chromium
const url = new URL('/kvisti/', process.env.BASE_URL || 'http://localhost:5173/')
const browser = await engine.launch(
  engine === chromium && !existsSync(chromium.executablePath()) ? { channel: 'chrome' } : {},
)
const dir = 'tmp/kvisti-adventures'
await mkdir(dir, { recursive: true })
const profiles = [
  ['ru', 390, 844],
  ['de', 320, 700],
  ['en', 740, 360],
]
async function tryOut([lang, width, height]) {
  const errors = []
  const page = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width, height },
    serviceWorkers: 'block',
  })
  page.setDefaultTimeout(10500)
  page.on('pageerror', (e) => errors.push(String(e)))
  const key = (action, root = '#body') => page.locator(root + ' [data-do="' + action + '"]:visible').first()
  const tap = (action, root) => key(action, root).tap()
  const dock = (k) => tap(k, '#dock')
  const bar = (k) => tap(k, '#playbar')
  const help = async (k) => {
    await tap('help', '#settings')
    await tap('guide:' + k)
  }
  const close = () => page.locator('#close').tap()
  const go = async (k) => {
    await dock('map')
    await tap(k)
  }
  const track = async (selector) => {
    // A real target is centred in the cut-out. Also check that the pointer is
    // on screen and that the coach has not swallowed the target.
    await page.waitForFunction((selector) => {
      const target = Array.from(document.querySelectorAll(selector)).find((el) => el.offsetWidth)
      const frame = document.getElementById('spotlight'),
        arrow = document.getElementById('guideArrow')
      if (!target || frame.hidden || arrow.hidden || !document.querySelector('#coach span')?.innerText) return false
      const pos = target.getBoundingClientRect(),
        r = frame.getBoundingClientRect(),
        p = arrow.getBoundingClientRect()
      const x = pos.left + pos.width / 2,
        y = pos.top + pos.height / 2
      return (
        x > r.left &&
        x < r.right &&
        y > r.top &&
        y < r.bottom &&
        p.left >= 0 &&
        p.right <= innerWidth + 1 &&
        p.top >= 0 &&
        p.bottom <= innerHeight + 1 &&
        target.contains(document.elementFromPoint(x, y))
      )
    }, selector)
  }
  const guided = async (action, root = '#body') => {
    await track(root + ' [data-do="' + action + '"]')
    await tap(action, root)
  }
  const game = () => page.evaluate(() => JSON.parse(localStorage.getItem('spielzeuge.kvisti.1')))
  const shot = async (key) => {
    await page.waitForTimeout(275)
    await page.screenshot({ path: dir + '/' + engine.name() + '-' + lang + '-' + key + '.png' })
  }
  const done = () => page.locator('#coach').waitFor({ state: 'hidden' })
  await page.addInitScript((lang) => {
    if (localStorage.getItem('spielzeuge.kvisti.1')) return
    const pets = [0, 7, 12, 13, 14].map((kind) => ({ kind, stage: 2, progress: 0, wear: 0 }))
    localStorage.setItem('spielzeuge.lang', lang)
    localStorage.setItem('spielzeuge.kvisti.1', JSON.stringify({ pets }))
    localStorage.setItem('spielzeuge.kvisti.mute', '1')
  }, lang)
  try {
    await page.goto(url.href)
    await page.locator('#dock button').first().waitFor()
    assert.equal(await page.locator('html').getAttribute('lang'), lang)
    await help('sound')
    await guided('sound', '#settings')
    await track('#mix-voice')
    const slider = page.locator('#mix-voice')
    const box = await slider.boundingBox()
    await slider.tap({ position: { x: box.width * 0.22, y: box.height * 0.5 } })
    await track('.trackList')
    assert.ok(+(await slider.inputValue()) < 48)
    await shot('music')
    await tap('tune:lanterns')
    await done()
    await close()
    await tap('wardrobe', '#player')
    for (const [tab, amount, n] of [
      ['face', 16, 9],
      ['iris', 8, 3],
      ['outfit', 22, 15],
      ['accessory', 10, 7],
    ]) {
      await tap('tab:' + tab)
      assert.equal(await page.locator('.wardrobeGrid button').count(), amount)
      await tap('look:' + n)
      assert.equal((await game()).style[tab], n)
    }
    await tap('done')
    await help('home')
    await guided('map', '#dock')
    await shot('atlas')
    await guided('visit:home')
    await guided('decorate', '#playbar')
    await track('#markers .slot')
    assert.equal(await page.locator('#markers .slot').count(), 6)
    await shot('layout')
    await tap('slot:4', '#markers')
    await guided('place:1', '#playbar')
    await done()
    await bar('wall:3')
    await bar('resume')
    assert.equal((await game()).room[4], 1)
    assert.equal((await game()).wall, 3)
    await tap('theatre:4', '#roomTools')
    await bar('puppet0')
    await bar('duet')
    await page.waitForTimeout(510)
    await shot('theatre')
    await bar('resume')
    await tap('piano:5', '#roomTools')
    for (const i of [0, 2, 4, 7]) await bar('note:' + i)
    await bar('resume')
    await bar('leave')
    await help('jobs')
    await guided('quest', '#left')
    await guided('jobs')
    await done()
    assert.equal(await page.locator('.jobBoard button').count(), 4)
    await tap('job:0')
    await tap('errand:0')
    await bar('bath')
    assert.equal((await game()).orders[0], 1)
    await bar('soap')
    await shot('bath')
    await bar('rinse')
    await bar('resume')
    assert.equal((await game()).orders[0], 2)
    await tap('job:0', '#returnJob')
    await tap('errand:0')
    const earned = await game()
    assert.equal(earned.orders[0], 3)
    assert.equal(earned.pets[earned.active].kind, 9)
    assert.equal(earned.xp, 35)
    await close()
    await bar('leave')
    await help('lab')
    await guided('map', '#dock')
    await guided('house:0')
    await guided('machine', '#playbar')
    await done()
    assert.equal(await key('pick:1').count(), 0)
    for (const i of [2, 3, 4]) await tap('pick:' + i)
    await tap('reviewFusion')
    await shot('review')
    await tap('revise')
    assert.deepEqual(await game(), earned)
    await tap('reviewFusion')
    await tap('combine')
    const result = await game()
    assert.deepEqual(
      result.pets.map((p) => p.kind),
      [0, 7, 9, 15],
    )
    assert.equal(result.pets[result.active].stage, 2)
    await bar('ride:3')
    await shot('mount')
    await tap('ride:4', '#action')
    await key('land', '#action').waitFor()
    await page.waitForTimeout(580)
    await tap('land', '#action')
    await tap('ride:0', '#action')
    await dock('pets')
    await tap('pet:0')
    await close()
    await help('fly')
    await guided('pets', '#dock')
    await guided('pet:1')
    await guided('ride:4')
    await done()
    await key('land', '#action').waitFor()
    console.log(lang, 'voice guide, wardrobe, furniture, theatre, piano, bath, errand, fusion and guided flight OK')
    await help('levels')
    await guided('map', '#dock')
    await guided('visit:park')
    await guided('level:1')
    await done()
    await close()
    await help('wedding')
    await guided('map', '#dock')
    await guided('visit:wedding')
    await track('.audience [data-do]')
    await tap('inviteGuest:5')
    await done()
    await tap('party')
    await page.locator('body.celebrating').waitFor()
    await bar('endParty')
    if (lang === 'ru') {
      // Hold takeoff while riding past the tree. Replacing the button when
      // the closest villager changes loses the click on Safari.
      await go('visit:tree')
      await tap('light')
      await tap('ride:3', '#action')
      const takeoff = await key('ride:4', '#action').elementHandle()
      const wings = await takeoff.boundingBox()
      await page.mouse.move(wings.x + wings.width / 2, wings.y + wings.height / 2)
      await page.mouse.down()
      await page.keyboard.down('ArrowRight')
      await page.waitForTimeout(540)
      await page.keyboard.up('ArrowRight')
      assert.ok(await takeoff.evaluate((el) => el.isConnected), 'Replaced the takeoff button mid-press')
      await page.mouse.up()
      await key('land', '#action').waitFor()
      console.log('Took off while moving past a villager')
      const wishesDone = async () => {
        const state = await game()
        return state.pets[state.active].progress
      }
      const choose = async (key) => {
        await dock('pets')
        await tap('pickWish')
        await tap('choose:' + key)
        await close()
      }
      await choose('wantScoop')
      const beforeScoop = await wishesDone()
      await go('house:1')
      await bar('scoop')
      for (let i = 0; i < 3; i++) {
        const flavours = await page.locator('.chiller button').allTextContents()
        const order = await page.locator('.menuStand .cone').first().locator('.scoop').allTextContents()
        assert.equal(order.length, i + 2)
        if (!i) await tap('flavour:' + ((flavours.indexOf(order[0]) + 1) % 5))
        for (const fruit of order) await tap('flavour:' + flavours.indexOf(fruit))
        if (i !== 2) {
          assert.equal(await wishesDone(), beforeScoop)
          await tap('serve')
        }
      }
      assert.equal((await game()).records[3], 2)
      assert.equal(await wishesDone(), (beforeScoop + 1) % 4)
      await close()
      await bar('leave')
      await choose('wantPairs')
      const beforePairs = await wishesDone()
      await go('house:2')
      await bar('pairs')
      assert.equal(await wishesDone(), beforePairs)
      const memory = new Map()
      for (let n = 0; n < 12; n += 2) {
        for (const i of [n, n + 1]) {
          await tap('card:' + i)
          const species = (await key('card:' + i).getAttribute('aria-label')).split(' · ')[1].replace(' ✓', '')
          if (!memory.has(species)) memory.set(species, [])
          memory.get(species).push(i)
        }
        await page.locator('.cardTable .revealed').first().waitFor({ state: 'hidden' })
      }
      assert.equal(memory.size, 6)
      for (const pair of memory.values()) {
        assert.equal(pair.length, 2)
        if (await key('card:' + pair[0]).evaluate((node) => node.classList.contains('found'))) continue
        for (const n of pair) await tap('card:' + n)
      }
      assert.equal(await page.locator('.found').count(), 12)
      assert.ok((await game()).records[2] >= 6)
      assert.equal(await wishesDone(), (beforePairs + 1) % 4)
      await shot('pairs')
      await close()
      await bar('leave')
      await page.setViewportSize({ width: 1024, height: 768 })
      await go('house:3')
      await bar('theatre')
      await bar('duet')
      await page.waitForTimeout(700)
      await shot('tablet')
      await bar('resume')
      await bar('leave')
      console.log('Three ice cream orders, one mistake, twelve memory cards, visiting the theatre on tablet OK')
    }
    const before = await game()
    await page.reload()
    await page.locator('#dock button').first().waitFor()
    assert.deepEqual(await game(), before)
    assert.deepEqual(errors, [])
    console.log(engine.name(), lang, 'cloud selector, wedding guest selection, save and reload OK')
  } catch (error) {
    console.error(lang, errors, await page.locator('#coach').innerText(), await page.locator('#heading').innerText())
    await shot('failure')
    throw error
  } finally {
    await page.close()
  }
}
try {
  for (const profile of profiles)
    if (!process.env.LANG_TEST || profile[0] === process.env.LANG_TEST) await tryOut(profile)
} finally {
  await browser.close()
}
