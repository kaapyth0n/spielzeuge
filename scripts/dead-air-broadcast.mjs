// Refresh the silent FM previews with footage from the actual game.
// node scripts/dead-air-broadcast.mjs [--write] [air|bus|sea|quay|wire]
// Requires FFmpeg with libx264 and the cwebp command. The web build uses the checked-in clips.
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { mkdir, copyFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { quayPilot } from './dead-air-quay.mjs'
import { pilot as rescue } from './dead-air-surge-pilot.mjs'
import { rooftopDemo } from './dead-air-loft-pilot.mjs'
import { filmStock } from './dead-air-film-stock.mjs'

const clips = { wire: [8, 121], air: [28, 139], sea: [4, 125], quay: [14, 127], bus: [0, 124] }
const dest = 'tmp/dead-air/broadcast'
await mkdir(dest, { recursive: true })
const app = await createServer({
  configFile: false,
  cacheDir: dest + '/cache',
  logLevel: 'error',
  server: {
    host: '127.0.0.1',
    port: 0,
    open: false,
    hmr: false,
    watch: null,
    fs: { allow: [process.cwd(), fileURLToPath(new URL('../..', import.meta.resolve('three')))] },
  },
})
await app.listen()
const browser = await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const route = rooftopDemo({ seed: 4, delivery: true })
const selection = process.argv.slice(2).filter((name) => name !== '--write')
try {
  for (const shot of selection.length ? selection : Object.keys(clips)) {
    const [skip, frames] = clips[shot]
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
    const captured = []
    await page.route('**/__live', (r) =>
      r.fulfill({ contentType: 'text/html', body: '<!doctype html><canvas id="spar" width=1280 height=720></canvas>' })
    )
    await page.goto(app.resolvedUrls.local[0] + '__live')
    await page.exposeFunction('save', async (name, url) => {
      captured[name] = Buffer.from(url.split(',')[1], 'base64')
    })
    await page.evaluate(
      async ({ shot, route, quay, pilot, seed, frames, skip }) => {
        const c = document.querySelector('#spar')
        const cut = (i) => window.save(i, c.toDataURL('image/jpeg', 0.965))
        if (shot === 'bus') {
          const M = await import('/src/dead-air/surge-sim.ts')
          const { createSurge } = await import('/src/dead-air/surge-view.ts')
          const sim = M.makeSurge(3, seed)
          const driver = eval('(' + pilot + ')')(sim, M)
          const view = createSurge(c)
          const id = 0
          for (let i = 0; i < frames + skip + 8; i++) {
            for (let j = 0; j < 2; j++) M.stepSurge(sim, driver())
            if (i < skip) continue
            view.draw(sim, id, 1280, 720)
            if (i >= skip + 8) await cut(i - skip - 8)
          }
          view.dispose()
        } else {
          const { createView } = await import('/src/dead-air/port-view.ts')
          const { fresh, Tide } = await import('/src/dead-air/tide.ts')
          const { floatAt } = await import('/src/dead-air/port-leap.ts')
          const { tape } = await import('/src/dead-air/profile.ts')
          const view = createView(c)
          const p = fresh()
          if (shot === 'air') Object.assign(p, route.start)
          if (shot === 'wire') Object.assign(p, { x: 10, z: 50, room: 7, rx: -3.3, rz: -1.25, ra: 0, clock: 116 })
          if (shot === 'sea') Object.assign(p, { x: 22, z: 8.44, clock: 4.18 })
          if (shot === 'quay') Object.assign(p, { x: -14, z: 46, clock: 34 })
          tape.hero = shot === 'sea' ? 2 : 0
          const { post } = await import('/src/dead-air/loft-mail.ts')
          const inputs = route.clips.flatMap((q) =>
            Array.from({ length: q.ticks }, (_, i) => ({
              ...q.input,
              angle: i ? undefined : q.bearing,
              beat: i ? undefined : q.label,
            }))
          )
          const g = new Tide(p, tape, () => {})
          const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
          const stationary = { x: 0, z: 0, sprint: false }
          const toward = (p, q, margin = 0) => {
            const d = dist(q, p)
            return d <= margin ? { ...stationary } : { x: (q.x - p.x) / d, z: (q.z - p.z) / d, sprint: false }
          }
          const drive = eval('(' + quay + ')')()
          const take = {
            // Vera speaks on this frequency. Nika is listening in the booth.
            text: '',
            site: -1,
            object: 'nika',
            elapsed: 0,
            duration: 0.1,
            dt: 1 / 30,
            mood: 'sad',
            shot: 'close',
            bottom: 0.1,
          }
          let k = 0,
            stopped = 0,
            started = false
          const order = [2, 1, 0]
          const ferry = () => {
            if (k === 4) return stationary
            const jump = !g.leap.air && g.leap.landing < 0.13 && stopped <= 0
            if (jump) {
              started = true
              stopped = 6
            }
            const lead = g.leap.air ? Math.max(0.05, 0.81 - g.leap.flight) : 0.81
            const q = k === 3 ? { x: 22, z: -9.15 } : floatAt(order[k], p.clock + lead)
            const dx = q.x - p.x,
              dz = q.z - p.z,
              d = Math.hypot(dx, dz)
            const sprint = d > lead * 4.49
            const control = Math.min(1, d / (sprint ? 1.14 : 0.73))
            return { x: (dx / Math.max(0.001, d)) * control, z: (dz / Math.max(0.001, d)) * control, sprint, jump }
          }
          if (shot === 'quay') g.guards.length = 0
          for (let i = 0; i < frames + skip; i++) {
            for (let j = 0; j < 2; j++) {
              const key =
                shot === 'air'
                  ? inputs[i * 2 + j] || stationary
                  : shot === 'sea'
                  ? ferry()
                  : shot === 'quay'
                  ? drive(g)
                  : stationary
              if (key.pulse) g.pulse()
              if (key.angle != null) p.bearing = key.angle
              if (key.beat === 'ring') post(g, 'accept')
              if (key.beat === 'Ivo') post(g, 'beacon')
              g.tick(1 / 60, key)
              if (shot === 'sea' && !g.leap.air) {
                if (g.leap.deck >= 0 && g.leap.deck % 3 === order[k]) k++
                if (started && g.leap.lane < 0) k = 4
                stopped--
              }
            }
            take.elapsed = i / 30
            view.draw(g, shot === 'air' ? -0.069 : 0, 1280, 720, shot === 'wire' ? take : undefined)
            if (i >= skip) await cut(i - skip)
          }
          view.dispose()
        }
      },
      { shot, route, quay: quayPilot.toString(), pilot: rescue.toString(), seed: 877, frames, skip }
    )
    await page.close()
    const film = Buffer.concat(captured)
    if (captured.length !== frames) throw Error('Missing frames in ' + shot)
    const encode = (opts, ext, input) => {
      const file = shot + '.' + ext
      execFileSync(
        'ffmpeg',
        [
          '-hide_banner',
          '-v',
          'error',
          '-y',
          '-f',
          'mjpeg',
          '-framerate',
          '30',
          '-i',
          'pipe:',
          '-an',
          ...opts,
          dest + '/' + file,
        ],
        { input }
      )
      return file
    }
    const movie = encode(
      [
        '-vf',
        'scale=640:360:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p',
        '-colorspace',
        'bt709',
        '-color_primaries',
        'bt709',
        '-color_trc',
        'bt709',
        '-c:v',
        'libx264',
        '-preset',
        'slow',
        '-crf',
        '20',
        '-movflags',
        '+faststart',
      ],
      'mp4',
      film
    )
    const still = shot + '.webp'
    execFileSync('cwebp', ['-quiet', '-q', '87', '-resize', '800', '450', '-o', dest + '/' + still, '--', '-'], {
      input: captured[Math.floor(frames * 0.28)],
    })
    if (process.argv.includes('--write')) {
      for (const file of [movie, still]) await copyFile(dest + '/' + file, 'public/dead-air/broadcast/' + file)
    }
    console.log(shot, captured.length, 'frames')
  }
  if (process.argv.includes('--write')) await filmStock(true)
} finally {
  await browser.close()
  await app.close()
}
