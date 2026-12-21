// Capture the story inserts, locations and outcomes. Every match entrance
// runs the real level and has no print, even without WebGL.
import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { filmStock } from './dead-air-film-stock.mjs'

const root = 'public/dead-air/film'
const server = await createServer({
  configFile: false,
  logLevel: 'error',
  server: { port: 0, host: '127.0.0.1', hmr: false, watch: null, open: false },
})
let browser
try {
  await mkdir(root, { recursive: true })
  await server.listen()
  browser = await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.route('**/__prints', (r) =>
    r.fulfill({ contentType: 'text/html', body: '<!doctype html><link rel="icon" href="data:,">' })
  )
  await page.goto(server.resolvedUrls.local[0] + '__prints')
  const cues = await page.evaluate(async () => {
    const { modes } = await import('/src/dead-air/story.ts')
    const { shoot } = await import('/src/dead-air/cut-frame.ts')
    const { filmKey, isExhibit } = await import('/src/dead-air/film-stock.ts')
    window.shoot = shoot
    const frames = {
      studio: 0.66,
      cinema: 0.67,
      garage: 0.72,
      diner: 0.66,
      date: 0.8,
      broadcast: 0.76,
      metro: 0.58,
      return: 0.78,
      wing: 0.47,
      bridge: 0.65,
    }
    const list = Object.entries(frames).map(([shot, p]) => [shot, 'in', p])
    list.push(['metro', 'win', 0.46], ['dawn', 'win', 0.32], ['return', 'win', 0.56])
    list.push(['delivery', 'in', 0.76])
    for (const mode of modes) {
      list.push([mode, 'loss', 0.48], [mode, 'win', 0.62])
      if (isExhibit(mode)) list.push([mode, 'win', 0.82, true])
    }
    list.push(['seat', 'win', 0.32], ['seat', 'in', 0.32])
    const stocks = new Map()
    for (const [shot, phase, p, story] of list) {
      for (const actor of [0, 1, 2]) {
        const key = filmKey(shot, phase, actor, story)
        if (!stocks.has(key))
          stocks.set(key, {
            key,
            shot,
            phase,
            p,
            actor,
            parcel: shot === 'delivery' ? actor : undefined,
            voice: story ? 'after-' + shot : undefined,
          })
      }
    }
    return Array.from(stocks.values())
  })
  let count = 0
  for (const cue of cues) {
    if (process.env.SHOT && process.env.SHOT !== cue.shot) continue
    const prints = await page.evaluate(async (cue) => {
      const { p } = cue
      const view = await window.shoot(cue, () => true)
      try {
        const print = (w, h) => {
          for (let i = 1; i <= 5; i++) view.draw((p * i) / 5, (4 * p * i) / 5, w, h)
          return view.canvas.toDataURL('image/webp', 0.83)
        }
        return { [cue.key]: print(960, 540), ['tall-' + cue.key]: print(456, 960) }
      } finally {
        view.dispose()
      }
    }, cue)
    for (const [key, data] of Object.entries(prints)) {
      assert.match(data, /^data:image\/webp;base64,/)
      await writeFile(`${root}/${key}.webp`, Buffer.from(data.split(',')[1], 'base64'))
      count++
    }
  }
  assert.deepEqual(errors, [])
  await filmStock(true)
  console.log(count, 'frames recorded')
} finally {
  await browser?.close()
  await server.close()
}
