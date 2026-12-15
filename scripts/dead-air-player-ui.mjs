// Drive the real desk with deterministic audio snapshots. This tests the UI,
// including progress preview, without fetching songs or creating audio hardware.
import assert from 'node:assert/strict'
import { existsSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { createRequire } from 'node:module'
import { createServer } from 'vite'
import { chromium, webkit } from 'playwright-core'

const folder = process.env.SHOTS
if (folder) mkdirSync(folder, { recursive: true })
const html = `<!DOCTYPE html><html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,">
<body><div id="shell" data-screen="home"><div id="sky"></div><header id="bar"></header><main id="stage"><button id="outside">DA</button></main><footer id="footer"></footer><aside id="player"></aside></div>
<script type="module" src="/fixture-player.ts"></script></body></html>`
const source = `
import '@fontsource/russo-one/latin-400.css'
import '@fontsource/russo-one/cyrillic-400.css'
import '@fontsource/ibm-plex-mono/latin-600.css'
import '@fontsource/ibm-plex-mono/cyrillic-600.css'
import '@fontsource-variable/manrope'
import '/src/dead-air/style.css'
import '/src/dead-air/world.css'
import '/src/dead-air/frequency.css'
import { studioPanel } from '/src/dead-air/studio-player.ts'
import { chrome, changeLanguage } from '/src/dead-air/ui.ts'
const params=new URLSearchParams(location.search)
const screen=params.get('scene')||'home'
const host=document.querySelector('#player')
document.querySelector('#shell').dataset.screen=screen
host.dataset.online=String(params.has('online'))
const state=window.state={
 pick:'auto',playing:'salt',muted:false,loading:false,fallback:false,current:85.7,duration:205.6,
 bands:[.31,.45,.72,.56,.63,.94,.64,.41,.25,.42,.3,.2],
 levels:{score:80,effects:65,speech:35}
}
window.events=[]
let panel
function bar(){ chrome(screen,'night',params.has('online'),false) }
const mix={
 read:()=>state,
 select(pick){
  window.events.push(['pick',pick])
  Object.assign(state,{pick,playing:pick==='auto'?'salt':pick==='synth'?'night':pick,current:0,duration:pick==='redline'?179.3:pick==='platform'?206.4:205.6,loading:false,fallback:false})
 },
 volume(f,v){window.events.push(['volume',f,v]);state.levels[f]=v},
 seek(s){window.events.push(['seek',s]);state.current=s},
 mute(){state.muted=!state.muted;window.events.push(['mute',state.muted]);bar()},
 close(){window.events.push(['close']);panel.dispose();host.hidden=true}
}
window.openDeck=()=>{host.hidden=false;bar();window.panel=panel=studioPanel(host,mix)}
document.addEventListener('keydown',e=>window.events.push(['leak',e.code]))
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-action]')?.dataset.action
 if(action==='lang'){panel.dispose();changeLanguage();window.openDeck()}
 if(action==='mute')mix.mute()
 if(action==='stop')window.events.push(['leak','stop'])
})
window.openDeck()
`
const modules = dirname(dirname(createRequire(import.meta.url).resolve('playwright-core')))
const vite = await createServer({
  configFile: false,
  logLevel: 'error',
  cacheDir: 'tmp/dead-air/studio-vite',
  server: {
    host: '127.0.0.1',
    port: 5499,
    open: false,
    watch: null,
    hmr: false,
    fs: { allow: [process.cwd(), modules] },
  },
  plugins: [
    {
      name: 'player-fixture',
      resolveId(id) {
        if (id === '/fixture-player.ts') return id
      },
      load(id) {
        if (id === '/fixture-player.ts') return source
      },
      configureServer(dev) {
        dev.middlewares.use('/__player', (_, res) => {
          res.setHeader('content-type', 'text/html')
          res.end(html)
        })
      },
    },
  ],
})
await vite.listen()
let browser
const errors = []
async function check(width, height, lang, scene, online = false) {
  const short = height < 400
  const mobile = width < 560 || short
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: mobile ? 'reduce' : 'no-preference',
  })
  const id = width + '-' + height + '-' + lang
  try {
    page.on('pageerror', (err) => errors.push(id + ' ' + String(err)))
    page.on('console', (e) => {
      if (e.type() === 'error') errors.push(id + ' ' + e.text())
    })
    page.setDefaultTimeout(4500)
    await page.addInitScript(() => {
      for (const key of ['localStorage', 'speechSynthesis', 'AudioContext', 'webkitAudioContext'])
        Object.defineProperty(window, key, { value: undefined })
    })
    await page.goto(
      vite.resolvedUrls.local[0] + '__player?lang=' + lang + '&scene=' + scene + (online ? '&online' : '')
    )
    await page.waitForFunction(() => window.panel && document.querySelector('.sp-art img')?.naturalWidth === 480)
    await page.evaluate(() => document.fonts.ready)
    async function shot(key) {
      if (folder)
        await page.screenshot({ path: resolve(folder, id + '-' + key + '.jpg'), quality: 94, animations: 'disabled' })
    }
    async function layout(key) {
      const result = await page.evaluate((live) => {
        const fail = []
        const host = document.querySelector('#player')
        const warning = host.querySelector('.sp-warning')
        const label = warning.getBoundingClientRect()
        const controls = document.querySelector('#bar .utilities').getBoundingClientRect()
        const scenes = host.querySelector('.sp-scenes').getBoundingClientRect()
        const visible = label.width && label.height && getComputedStyle(warning).visibility === 'visible'
        const fits = label.left >= scenes.right + 4 && label.right <= controls.left - 4 && label.bottom <= scenes.bottom
        if (live !== Boolean(visible) || (live && !fits))
          fail.push(['match warning', warning.textContent, label.toJSON()])
        if (host.scrollWidth > host.clientWidth + 1 || host.scrollHeight > host.clientHeight + 1)
          fail.push(['scroll', host.scrollWidth - host.clientWidth, host.scrollHeight - host.clientHeight])
        for (const el of document.querySelectorAll(
          '#player :is(button,input,.sp-title,.sp-fader-name,.sp-mode,.sp-state,.sp-song-name),#bar .utilities button'
        )) {
          const { x, y, width, height } = el.getBoundingClientRect()
          const hit = document.elementFromPoint(x + width / 2, y + height / 2)
          if (
            !width ||
            !height ||
            x < 0 ||
            y < 0 ||
            x + width > innerWidth + 0.5 ||
            y + height > innerHeight + 0.5 ||
            el.scrollWidth > el.clientWidth + 1 ||
            (el.matches('button,input') && !el.contains(hit))
          )
            fail.push([
              el.className,
              el.dataset.action || el.textContent.trim(),
              [x, y, width, height].map(Math.round),
              hit?.className,
              el.scrollWidth - el.clientWidth,
            ])
        }
        return fail
      }, online)
      if (result.length) errors.push([id, key, result])
    }
    // Starting at the selector, the D-pad must reach every control, including
    // both utility buttons and each mixer fader. Horizontal range presses
    // adjust the fader and do not count as a way out.
    async function checkDPad() {
      const hidden = await page.evaluate(() => {
        const buttons = [
          ...document.querySelectorAll('#bar .utilities button,#player button,#player input:not(:disabled)'),
        ].filter((el) => el.getClientRects().length)
        const found = new Set()
        const initial = document.activeElement
        const queue = [document.querySelector('[data-pick=auto]')]
        for (const el of queue) {
          if (found.has(el)) continue
          found.add(el)
          const indices = el instanceof HTMLInputElement ? [12, 13] : [12, 13, 14, 15]
          for (const index of indices) {
            el.focus()
            window.panel.pad(1 << index)
            if (!found.has(document.activeElement)) queue.push(document.activeElement)
          }
        }
        initial.focus()
        return buttons.filter((el) => !found.has(el)).map((el) => el.getAttribute('aria-label'))
      })
      assert.deepEqual(hidden, [], id)
    }
    await shot('front')
    await layout('front')
    await checkDPad()
    await page.locator('#bar [data-action=mute]').focus()
    await page.keyboard.press('Enter')
    assert.ok(await page.evaluate(() => window.state.muted))
    await page.keyboard.press('Enter')
    assert.ok(!(await page.evaluate(() => window.state.muted)))
    await page.keyboard.press('2')
    await page.waitForFunction(() => window.state.pick === 'platform' && document.querySelector('.sp-art img').complete)
    await shot('platform')
    await layout('platform')
    await page.locator('[data-pick=redline]').click()
    await shot('redline')
    await layout('redline')
    const press = (b) => page.evaluate((b) => window.panel.pad(b), b)
    await press(32)
    assert.equal(await page.evaluate(() => window.state.playing), 'salt')
    await press(16)
    assert.equal(await page.evaluate(() => window.state.playing), 'redline')
    await page.locator('.sp-power').click()
    assert.equal(await page.evaluate(() => window.state.playing), 'off')
    assert.equal(await page.locator('.sp-seek').isDisabled(), true)
    await page.locator('.sp-power').click()
    assert.equal(await page.evaluate(() => window.state.playing), 'redline')
    const range = page.locator('.sp-seek')
    const r = await range.boundingBox()
    await page.mouse.move(r.x + r.width * 0.17, r.y + r.height * 0.5)
    await page.mouse.down()
    await page.mouse.move(r.x + r.width * 0.78, r.y + r.height * 0.5, { steps: 10 })
    await page.mouse.up()
    const seek = await page.evaluate(() => window.events.filter((e) => e[0] === 'seek'))
    assert.equal(seek.length, 1)
    assert.ok(seek[0][1] > 131 && seek[0][1] < 155)
    // A score cue can change in a live match while the thumb is still down.
    // The old cue's pending seek must never be applied to the new one.
    await range.evaluate((el) => {
      el.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 53 }))
      el.value = '20'
      el.dispatchEvent(new Event('input'))
      window.state.playing = 'platform'
      el.value = '90'
      el.dispatchEvent(new Event('input'))
      el.dispatchEvent(new Event('change'))
      window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 53 }))
    })
    assert.equal(await page.evaluate(() => window.events.filter((e) => e[0] === 'seek').length), 1)
    const score = page.locator('[data-fader=score]')
    await score.focus()
    await page.keyboard.press('ArrowLeft')
    assert.equal(await page.evaluate(() => window.state.levels.score), 79)
    await press(16384)
    assert.equal(await page.evaluate(() => window.state.levels.score), 74)
    assert.equal(await score.evaluate((el) => parseFloat(el.style.getPropertyValue('--pos'))), 74)
    const speech = page.locator('[data-fader=speech]')
    const b = await speech.boundingBox()
    const nearMax = { x: b.width * 0.92, y: b.height / 2 }
    if (mobile) await speech.tap({ position: nearMax })
    else await speech.click({ position: nearMax })
    assert.ok(await page.evaluate(() => window.state.levels.speech > 80))
    await page.locator('[data-pick=synth]').click()
    await shot('synth')
    await checkDPad()
    assert.ok(await page.locator('.sp-seek').isDisabled())
    await page.evaluate(() => Object.assign(window.state, { fallback: true, bands: undefined }))
    await page.waitForFunction(() => document.querySelector('.sp-standby'))
    await layout('fallback')
    await page.evaluate(() =>
      Object.assign(window.state, { fallback: false, pick: 'auto', playing: 'tape', current: 12, duration: 95 })
    )
    await page.waitForFunction(() => document.querySelector('.sp-state').textContent === '89.9 FM')
    assert.ok(await page.locator('.sp-seek').isDisabled())
    await layout('tape')
    await press(4)
    await page.waitForFunction(() => document.querySelector('.sp-muted'))
    await shot('muted')
    await page.locator('#bar [data-action=mute]').click()
    assert.equal(await page.evaluate(() => window.state.muted), false)
    await page.locator('#bar [data-action=lang]').click()
    assert.notEqual(await page.locator('html').getAttribute('lang'), lang)
    await layout('language')
    await page.keyboard.press('0')
    assert.equal(await page.evaluate(() => window.events.filter((e) => e[0] === 'pick' && e[1] === 'auto').length), 1)
    await page.keyboard.press('Escape')
    assert.ok(await page.locator('#player').isHidden())
    await page.evaluate(() => window.openDeck())
    await press(2)
    assert.equal(await page.evaluate(() => document.querySelector('#stage').inert), false)
    await page.evaluate(() => window.openDeck())
    await page.locator('[data-action=stop]').click()
    assert.equal(await page.evaluate(() => window.events.filter((e) => e[0] === 'close').length), 3)
    assert.deepEqual(await page.evaluate(() => window.events.filter((e) => e[0] === 'leak')), [])
    console.log('desk', id, scene, 'ok')
  } finally {
    await page.close()
  }
}
try {
  browser =
    process.env.ENGINE === 'webkit'
      ? await webkit.launch()
      : await chromium.launch(
          process.env.CHROMIUM_PATH
            ? { executablePath: process.env.CHROMIUM_PATH }
            : existsSync(chromium.executablePath())
            ? {}
            : { channel: 'chrome' }
        )
  await check(1440, 900, 'ru', 'home')
  await check(320, 568, 'de', 'world', true)
  await check(568, 320, 'en', 'play', true)
  await check(390, 844, 'ru', 'home')
  await check(390, 844, 'en', 'play', true)
  await check(844, 390, 'de', 'world')
  await check(960, 540, 'en', 'play')
  assert.deepEqual(errors, [])
} finally {
  if (errors.length) console.error(JSON.stringify(errors, null, 2))
  await browser?.close()
  await vite.close()
}
