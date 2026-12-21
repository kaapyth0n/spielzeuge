// Run from the repo root. Outputs stay in tmp, outside the playable build.
// node scripts/dead-air-promo.mjs [--proof | --draft] [--tall] [--only=glass,bay]
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { cast, shots } from './dead-air-promo/edit.mjs'
import { mix, conform } from './dead-air-promo/post.mjs'

const flag = { type: 'boolean', default: false }
const { values } = parseArgs({
  options: {
    proof: flag,
    draft: flag,
    tall: flag,
    audio: flag,
    join: flag,
    'reuse-mix': flag,
    masters: { type: 'string' },
    only: { type: 'string' },
  },
})
const { proof, draft, tall, audio: onlyAudio, join: joinOnly, masters, 'reuse-mix': reuse } = values
const filter = values.only?.split(',')
if ((proof && draft) || (joinOnly && (onlyAudio || proof || filter)) || (onlyAudio && (filter || proof || reuse))) {
  throw Error('Choose a single render, proof, audio or join pass')
}
const fps = draft ? 30 : 60
const [w, h] = tall ? [1080, 1920] : [1920, 1080]
const width = proof || draft ? w / 2 : w
const height = proof || draft ? h / 2 : h
const root = 'tmp/dead-air/promo'
const dir = root + '/' + (tall ? 'tall' : 'wide') + (proof ? '-proof' : draft ? '-draft' : '')
const selected = shots.filter((s) => !filter || filter.includes(s.id))
if (!selected.length || (filter && selected.length !== filter.length)) throw Error('Bad shot list')
await mkdir(dir, { recursive: true })

function encoder(name) {
  const cmd = spawn(
    'ffmpeg',
    [
      '-nostdin',
      '-v',
      'error',
      '-y',
      '-f',
      'mjpeg',
      '-framerate',
      String(fps),
      '-i',
      'pipe:0',
      '-vf',
      'scale=iw:ih:in_range=pc:out_range=tv:out_color_matrix=bt709:flags=lanczos,format=yuv420p',
      '-colorspace',
      'bt709',
      '-color_trc',
      'bt709',
      '-color_primaries',
      'bt709',
      '-an',
      '-c:v',
      'libx264',
      '-x264-params',
      'colorprim=bt709:transfer=bt709:colormatrix=bt709',
      '-preset',
      draft ? 'veryfast' : 'fast',
      '-crf',
      draft ? '18' : '15',
      '-threads',
      '4',
      '-video_track_timescale',
      '60000',
      dir + '/' + name + '.mp4',
    ],
    { stdio: ['pipe', 'ignore', 'inherit'] }
  )
  const done = once(cmd, 'close')
  return {
    async frame(data) {
      if (!cmd.stdin.write(data)) await once(cmd.stdin, 'drain')
    },
    async end() {
      cmd.stdin.end()
      const [code] = await done
      if (code !== 0) throw Error('Encoding failed for ' + name)
    },
  }
}

async function capture(browser, url) {
  const controls = {}
  for (const cut of selected) {
    let path
    const { id, match } = cut
    const start = Date.now()
    const page = await browser.newPage({ viewport: { width, height } })
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
    })
    await page.route('**/__reel', (r) =>
      r.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><meta charset=utf-8><style>body{margin:0}canvas{display:block;width:100vw;height:100vh}</style>',
      })
    )
    await page.goto(url + '__reel')
    if (match && !controls[match]) {
      const { pilot } = await import('./dead-air-pilots.mjs')
      controls[match] = await pilot(match, cast[match])
    }
    if (id === 'roofs') {
      const { rooftopDemo } = await import('./dead-air-loft-pilot.mjs')
      path = rooftopDemo({ seed: 4, delivery: true })
    }
    const enc = proof ? null : encoder(id)
    const stride = proof ? Math.ceil(cut.frames / 6) : 60 / fps
    let count = 0
    await page.exposeFunction('write', async (i, uri) => {
      if (i !== count * stride + (proof ? 0 : cut.from % stride)) throw Error('Dropped frame in ' + id)
      const jpeg = Buffer.from(uri.split(',')[1], 'base64')
      if (proof) await writeFile(dir + '/' + id + '-' + count + '.jpg', jpeg)
      else await enc.frame(jpeg)
      count++
    })
    try {
      await page.evaluate(
        async (opts) => {
          const { roll } = await import('/scripts/dead-air-promo/stage.mjs')
          await roll(opts)
        },
        { cut, keys: controls[match], path, w: width, h: height, stride, proof }
      )
      if (errors.length) throw Error(errors.join('\n'))
    } finally {
      await page.close()
      await enc?.end()
    }
    console.log(id, count + ' frames', ((Date.now() - start) / 1000).toFixed(1) + 's')
  }
}

if (reuse && !existsSync(root + '/score.m4a')) throw Error('Render the mix first')
if (!joinOnly) {
  const app = await createServer({
    configFile: false,
    cacheDir: root + '/cache',
    logLevel: 'error',
    server: { port: 0, host: '127.0.0.1', open: false, hmr: false, watch: null, ws: false },
  })
  try {
    await app.listen()
    const browser = await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
    try {
      const url = app.resolvedUrls.local[0]
      if (!onlyAudio) await capture(browser, url)
      if (!proof && !filter && !reuse) await mix(browser, url, root, masters)
    } finally {
      await browser.close()
    }
  } finally {
    await app.close()
  }
}
if (!proof && !filter && !onlyAudio) await conform(root, dir, width, height, fps)
