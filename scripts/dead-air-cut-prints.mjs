// Capture the original sets on a development machine. A still is fetched
// only if WebGL or the corresponding lazy chunk is unavailable.
import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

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
    for (const mode of modes)
      for (const phase of ['in', 'win', 'loss']) {
        const beat = {
          brawl: 0.76,
          duel: 0.7,
          jump: 0.49,
          drive: 0.27,
          fly: 0.62,
          top: 0.54,
          side: 0.43,
          run: 0.59,
          surge: 0.85,
        }
        list.push([mode, phase, phase === 'in' ? beat[mode] : phase === 'loss' ? 0.48 : 0.62])
      }
    list.push(['seat', 'win', 0.32], ['seat', 'in', 0.32])
    return list
  })
  for (const [shot, phase, p] of cues) {
    if (process.env.SHOT && process.env.SHOT !== shot) continue
    const data = await page.evaluate(
      async ({ shot, phase, p }) => {
        const view = await window.shoot({ shot, phase, actor: 0 }, () => true)
        try {
          for (let i = 1; i <= 5; i++) view.draw((p * i) / 5, (4 * p * i) / 5, 960, 540)
          return view.canvas.toDataURL('image/webp', 0.83)
        } finally {
          view.dispose()
        }
      },
      { shot, phase, p }
    )
    assert.match(data, /^data:image\/webp;base64,/)
    await writeFile(`${root}/${shot}-${phase}.webp`, Buffer.from(data.split(',')[1], 'base64'))
  }
  assert.deepEqual(errors, [])
  console.log(cues.filter(([shot]) => !process.env.SHOT || process.env.SHOT === shot).length, 'frames recorded')
} finally {
  await browser?.close()
  await server.close()
}
