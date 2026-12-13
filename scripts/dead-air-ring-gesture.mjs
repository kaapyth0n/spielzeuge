// Final-wave test with real input and both renderers. Only the starting
// positions, damage already done and observation seam are injected.
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
const tmp = process.env.OUT || 'tmp/dead-air/ring-gesture'
const from = process.env.SERVE
await mkdir(tmp, { recursive: true })
const server = from
  ? undefined
  : await createServer({
      configFile: false,
      logLevel: 'error',
      cacheDir: tmp + '/vite',
      server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null, ws: false },
    })
let browser
try {
  await server?.listen()
  const launch = process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH }
    : existsSync(chromium.executablePath())
    ? {}
    : { channel: 'chrome' }
  browser = await chromium.launch(launch)
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.route('**/__gesture', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><link rel="icon" href="data:,">' })
  )
  await page.route('**/src/dead-air/ring-view.ts*', async (route) => {
    const response = await route.fetch()
    const src = await response.text()
    const body = src.replace(/catch\s*\{\s*failed = true/, 'catch (e) { throw e; failed=true')
    await route.fulfill({ response, body })
  })
  await page.route('**/src/dead-air/street-fight.ts*', async (route) => {
    const response = await route.fetch()
    const src = await response.text()
    const body = src.replace(
      /const game\s*=\s*\{\s*tick,\s*draw\s*\}/,
      `const game={tick,draw,stage:()=>{wave=2;offset=1280;spawn();return field},view:()=>({elapsed,stop,transition,ending})}`
    )
    await route.fulfill({ response, body })
  })
  if (process.env.SHEET)
    await page.route('**/dead-air/actors/ring.webp*', (route) => route.fulfill({ path: process.env.SHEET }))
  await page.exposeFunction('save', async (name, data) =>
    writeFile(tmp + '/' + name + '.jpg', Buffer.from(data.split(',')[1], 'base64'))
  )
  await page.goto(new URL('/__gesture', from || server.resolvedUrls.local[0]).href)
  const outcomes = []
  for (const [hero, lang, web, side, reduce, mobile] of [
    [0, 'ru', true, 1, false, false],
    [1, 'de', true, -1, false, true],
    [2, 'en', false, 1, false, false],
    [1, 'ru', false, -1, true, true],
  ]) {
    await page.emulateMedia({ reducedMotion: reduce ? 'reduce' : 'no-preference' })
    await page.setViewportSize(mobile ? { width: 390, height: 844 } : { width: 1280, height: 720 })
    const data = await page.evaluate(
      async ({ hero, lang, web, side }) => {
        const { fight } = await import('/src/dead-air/street-fight.ts')
        const { A, B, L, R } = await import('/src/dead-air/engine.ts')
        const { invite, hold } = await import('/src/dead-air/ring-offer.ts')
        const audio = []
        const game = fight(false, { hero, seed: 90158, count: 1, power: 0, level: 0, fx: (id) => audio.push(id) })
        const field = game.stage()
        const [f, w, ...others] = field
        if (w.id !== 5) throw Error('Missing Warden')
        for (const [i, o] of others.entries()) Object.assign(o, { hp: 0, death: 72, x: 53 + i * 490, y: 295 })
        Object.assign(f, { x: 320 - 21 * side, y: 278, dir: side })
        Object.assign(w, { x: f.x + 42 * side, y: 278, hp: 1, stun: 73, dir: -side })
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        canvas.id = web ? 'game' : 'flat'
        canvas.width = 1280
        canvas.height = 720
        ctx.scale(2, 2)
        const name = (web ? 'web' : 'map') + hero
        game.draw(ctx, lang)
        await Promise.all([import('/src/dead-air/ring-scene.ts'), new Promise((r) => setTimeout(r, 120))])
        if (web)
          for (let j = 0; j < 20 && canvas.dataset.layer !== 'webgl'; j++) {
            await new Promise((r) => setTimeout(r, 45))
            game.draw(ctx, lang)
          }
        if (!web) {
          const art = new Image()
          art.src = '/dead-air/actors/ring.webp?cast=16'
          await art.decode()
        }
        const frames = [0, 5, 8, 11, 15, 19, 24, 29, 34, 41, 46, 48, 50, 53, 56, 62, 72, 81, 92, 112]
        const contact = []
        let last = -1
        for (let i = 0; i < 460 && !game.result; i++) {
          const state = game.view()
          const age = state.ending ? state.ending.length - state.transition : -1
          game.tick([i === 0 ? B | (side === 1 ? R : L) : age > invite + 3 && age < invite + hold + 9 ? B : 0])
          const beat = f.graceBeat
          if (beat !== undefined && beat > 0 && beat <= 56 && beat !== last && beat !== last + 1)
            throw Error('Skipped gesture frame ' + last + ' -> ' + beat)
          const capture = beat !== undefined && frames.includes(beat) && beat !== last
          if (web || capture || i < 14 || age === 18) {
            game.draw(ctx, lang)
            if (web && i > 8 && canvas.dataset.layer !== 'webgl') throw Error('Lost WebGL on ' + i)
          }
          if (capture || age === 18 || i === 11)
            await window.save(
              name + '-' + (i === 11 ? 'lift' : age === 18 ? 'exit' : String(beat).padStart(2, '0')),
              canvas.toDataURL('image/jpeg', 0.92)
            )
          if (beat > 37 && beat < 52) contact.push([w.x - f.x, w.y - f.y])
          if (beat !== undefined) last = beat
        }
        if (
          !game.result?.won ||
          !audio.includes('taps') ||
          last < 56 ||
          !contact.length ||
          contact.some(([x, y]) => Math.abs(Math.abs(x) - 70) > 0.01 || Math.abs(y) > 0.01)
        )
          throw Error(JSON.stringify({ name, last, audio, contact, won: game.result?.won }))
        game.dispose()
        return { name, last, contact: contact.length }
      },
      { hero, lang, web, side }
    )
    outcomes.push(data)
  }
  if (errors.length) throw Error(errors.join('\n'))
  console.log(outcomes)
} finally {
  await browser?.close()
  await server?.close()
}
