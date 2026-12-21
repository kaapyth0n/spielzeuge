// Bake stills from the actual game camera for devices without WebGL2.
// Run after changes to the pier, actors, framing or glass shader.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { filmStock } from './dead-air-film-stock.mjs'

const output = 'public/dead-air/first-light'
await mkdir(output, { recursive: true })
const vite = await createServer({
  configFile: false,
  logLevel: 'error',
  cacheDir: 'tmp/first-light/plates',
  server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null },
})
const browser = await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
try {
  await vite.listen()
  const page = await browser.newPage()
  await page.route('**/pier.html', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: `<!doctype html>
 <style>body{margin:0}canvas{display:block;width:100vw;height:100vh}</style>
 <canvas></canvas><script type=module>
 import '/node_modules/@fontsource/russo-one/latin-400.css'
 import { firstLightView } from '/src/dead-air/first-light-view.ts'
 await document.fonts.load('36px "Russo One"','07')
 window.stage=firstLightView(document.querySelector('canvas'))
 </script>`,
    })
  )
  await page.goto(new URL('/pier.html', vite.resolvedUrls.local[0]).href)
  await page.waitForFunction(() => window.stage)
  for (const [prefix, width, height] of [
    ['', 1440, 810],
    ['tall-', 720, 1380],
  ]) {
    await page.setViewportSize({ width, height })
    const shots = [
      [1.1, 0, 0],
      [13.98, 0.339, 0],
      [14.32, 0.42, 0],
      [16.5, 0.65, 0],
      [18.8, 1, 0],
      [29, 1, 1],
      [10.7, 0, 0],
    ]
    for (const i of [0, 6, 1, 2, 3, 4, 5]) {
      const [time, flood, future] = shots[i]
      const encoded = await page.evaluate(
        (frame) => {
          window.stage.draw({ ...frame, tuning: 0, path: 0, reduced: false })
          return document.querySelector('canvas').toDataURL('image/webp', 0.89)
        },
        {
          time,
          flood,
          future,
          speaker: i === 6 ? 'vera' : 'nika',
          spoken: 1.28,
          duration: 2.5,
          text: 'Ника, оставь мне место у окна.',
        }
      )
      assert.match(encoded, /^data:image\/webp;base64,/)
      const data = Buffer.from(encoded.split(',')[1], 'base64')
      assert.ok(data.length > (i === 4 ? 1200 : 8000), 'Unexpectedly empty frame ' + prefix + i)
      await writeFile(output + '/' + prefix + i + '.webp', data)
    }
  }
  await page.evaluate(() => window.stage.dispose())
  await filmStock(true)
} finally {
  await browser.close()
  await vite.close()
}
