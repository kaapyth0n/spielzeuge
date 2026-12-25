// The camera. Films single takes of the running game, frame by frame.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

// A hair more than a 60th, so that rounding never costs a tick of the rules.
const STEP = 1000 / 60 + 1e-7
export const TAIL = 36
// All shots with the same settings: the trailer is glued together without another encode.
const LOOK = '-preset medium -crf 19 -maxrate 24M -bufsize 36M -profile:v high'.split(' ')
const here = fileURLToPath(new URL('.', import.meta.url))
export async function studio() {
  const server = await createServer({ logLevel: 'error', server: { port: 0, hmr: false, watch: null, ws: false }, cacheDir: 'tmp/on-air-promo/cache' })
  await server.listen()
  const args = ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--force-color-profile=srgb']
  const browser = await chromium.launch(existsSync(chromium.executablePath()) ? { args } : { channel: 'chrome', args })
  return { url: server.resolvedUrls.local[0], browser, close: async () => (await browser.close(), await server.close()) }
}
export function wav(pcm, rate = 48000) {
  const head = Buffer.alloc(44)
  head.write('RIFF', 0)
  head.writeUInt32LE(36 + pcm.length, 4)
  head.write('WAVEfmt ', 8)
  head.writeUInt32LE(16, 16)
  head.writeUInt16LE(1, 20)
  head.writeUInt16LE(2, 22)
  head.writeUInt32LE(rate, 24)
  head.writeUInt32LE(rate * 4, 28)
  head.writeUInt16LE(4, 32)
  head.writeUInt16LE(16, 34)
  head.write('data', 36)
  head.writeUInt32LE(pcm.length, 40)
  return Buffer.concat([head, pcm])
}
// A shot of edit.mjs. `from` is on the clock of its scene: ticks of a ride, beats
// under the bridge, seconds elsewhere. Returns that clock for every frame.
export async function film({ url, browser }, take, { dir, width = 1920, height = 1080, every = 1, stills }) {
  mkdirSync(dir, { recursive: true })
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: take.sharp ?? 1 })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  // The reload channel of the server is switched off on purpose.
  page.on('console', (m) => m.type() === 'error' && !/websocket|vite/i.test(m.text()) && errors.push(m.text()))
  await page.addInitScript({ path: join(here, 'clock.js') })
  const css = '#corner,#hint,#touch,#goal,#use' + (take.lines ? '' : ',#caption') + '{display:none!important}'
  await page.route('**/__set', (r) =>
    r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="ru"><meta charset="utf-8"><body><main id="game"></main><style>${css}</style><script type="module" src="/scripts/on-air-promo/stage.js"></script></body></html>` })
  )
  await page.goto(url + '__set')
  await page.waitForFunction(() => window.go)
  await page.evaluate(([kind, setup]) => window.go(kind, setup), [take.kind, take.setup ?? {}])
  await page.evaluate((ids) => window.ready(ids), (take.lines ?? []).flatMap((l) => l.say ?? []))
  await page.evaluate((shot) => window.dress(shot), take)
  // Quickly to the place, the last second and a half at normal speed.
  const near = { ride: 100, side: 3 }[take.kind] ?? 0
  await page.evaluate(
    async ([from, near, kind, STEP]) => {
      let n = 0
      const soon = () => window.at() >= from - near
      while (!soon()) {
        window.fast = kind === 'ride' && window.at() > 5 ? 6 : 1
        await window.advance(STEP)
        if (++n > 20000) throw new Error('The shot never came: ' + window.at())
      }
      window.fast = 1
      while (window.at() < from) await window.advance(STEP)
    },
    [take.from, near, take.kind, STEP]
  )
  const heardFrom = await page.evaluate(() => window.tape())
  let pipe, done
  if (!stills) {
    pipe = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(60 / every), '-i', 'pipe:0', '-vf', `scale=${width}:${height}:flags=lanczos:in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p`, '-colorspace', 'bt709', '-color_trc', 'bt709', '-color_primaries', 'bt709', '-c:v', 'libx264', ...LOOK, join(dir, take.id + '.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] })
    done = once(pipe, 'close')
  }
  const log = []
  // Half a second more for the ear: an explosion rings on after the cut.
  for (let i = 0; i < take.frames + (stills ? 0 : TAIL); i++) {
    // The game answers in the next frame, so a word is given one frame early.
    for (const line of take.lines ?? []) if (line.at === i) await page.evaluate((l) => window.speak(l), line)
    await page.evaluate((f) => (window.frame = f), i)
    if (i) await page.evaluate((step) => window.advance(step), STEP)
    if (i >= take.frames) continue
    log.push(await page.evaluate(() => window.at()))
    if (stills ? !stills.includes(i) : i % every) continue
    await page.evaluate((f) => (window.paint(f), window.painted()), i)
    const shot = await page.screenshot({ type: 'jpeg', quality: 96, animations: 'allow', caret: 'initial' })
    if (stills) writeFileSync(join(dir, `${take.id}-${String(i).padStart(4, '0')}.jpg`), shot)
    else if (!pipe.stdin.write(shot)) await once(pipe.stdin, 'drain')
  }
  if (!stills) {
    pipe.stdin.end()
    const [code] = await done
    if (code) throw new Error('ffmpeg failed for ' + take.id)
    const pcm = Buffer.from(await page.evaluate(() => window.recording()), 'base64')
    writeFileSync(join(dir, take.id + '.wav'), wav(pcm.subarray(Math.round(heardFrom * 48000) * 4)))
  }
  await page.close()
  if (errors.length) throw new Error(take.id + ': ' + [...new Set(errors)].join('\n'))
  return log
}
