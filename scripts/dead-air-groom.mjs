import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import { writeFile, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
// Optional evidence with the actual materials in the street, ring, and coach.
const mobile = process.env.MOBILE === '1'
const out = process.env.SHOTS || 'tmp/dead-air/groom'
await mkdir(out, { recursive: true })
const port = Number(process.env.PORT || 4857)
const app = await createServer({
  configFile: false,
  plugins: [
    {
      name: 'groom-tests',
      resolveId(id) {
        if (id === '/groom.js') return id
      },
      load(id) {
        if (id === '/groom.js') return "export * from 'three'"
      },
    },
  ],
  cacheDir: out + '/vite',
  logLevel: 'error',
  optimizeDeps: { include: ['three'] },
  server: { port, watch: null, hmr: false, strictPort: true },
})
await app.listen()
const browser = await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const err = []
try {
  const page = await browser.newPage(
    mobile
      ? { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }
      : { viewport: { width: 1092, height: 768 } }
  )
  page.on('pageerror', (e) => err.push(String(e)))
  page.on('console', (e) => {
    if (e.type() === 'error') err.push(e.text())
  })
  await page.route('**/proof', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html>' }))
  await page.goto(new URL('/proof', app.resolvedUrls.local[0]).href)
  await page.exposeFunction('save', async (file, url) => {
    if (!/^[a-z0-9-]+$/.test(file)) throw Error(file)
    await writeFile(out + '/' + file + '.jpg', Buffer.from(url.split(',')[1], 'base64'))
  })
  const stats = await page.evaluate(
    async ({ ids, views, train, mobile }) => {
      const T = await import('/groom.js')
      const { createActor, createResident } = await import('/src/dead-air/actors.ts')
      const { lightRig } = await import('/src/dead-air/ring-cast-ink.ts')
      const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
      const scene = new T.Scene(),
        camera = new T.PerspectiveCamera(26, 1, 0.05, 30)
      const side = mobile ? 390 : 592
      renderer.setSize(side, side)
      scene.background = new T.Color(0x301e45)
      scene.fog = new T.FogExp2(0x492656, 0.032)
      const rows = []
      for (const id of ids) {
        const actor = id < 10 ? createActor(id) : createResident(id - 10, true)
        const { body, root } = actor,
          skin = body.pelvis.parent
        scene.add(root)
        for (let t = 0; t <= 49; t++) {
          actor.animate('talk', t, {
            dt: 1 / 60,
            speed: 0,
            look: { x: -0.19, y: 1.64, z: 2 },
            performance: {
              role: 'listen',
              mood: 'warm',
              elapsed: t / 60,
              duration: 3.2,
              text: 'Хочешь, покажу, как раньше светил маяк?',
            },
          })
        }
        const target = body.head.localToWorld(new T.Vector3(0, 12.4, 0))
        for (const [i, yaw] of views.entries()) {
          camera.position
            .copy(target)
            .add(new T.Vector3(0.98 * Math.sin(yaw), i === 2 ? 0.124 : 0.018, 0.98 * Math.cos(yaw)))
          camera.lookAt(target)
          renderer.render(scene, camera)
          if (!i)
            rows.push({
              id,
              tris: renderer.info.render.triangles,
              draws: renderer.info.render.calls,
              bones: skin.skeleton.bones.length,
            })
          await save('actor-' + id + '-' + i, renderer.domElement.toDataURL('image/jpeg', 0.965))
        }
        if (id === 0 || id === 2) {
          const rig = lightRig(skin, body, id, true, mobile)
          camera.position.copy(target).add(new T.Vector3(-0.57, 0.013, 0.91))
          camera.lookAt(target)
          renderer.render(scene, camera)
          await save('ring-' + id, renderer.domElement.toDataURL('image/jpeg', 0.965))
          rig.dispose()
        }
        scene.clear()
        actor.dispose()
      }
      renderer.dispose()
      if (train.length) {
        const { night } = await import('/src/dead-air/night-stage.ts')
        for (const id of train) {
          const el = document.createElement('canvas')
          el.style.cssText = mobile ? 'width:844px;height:390px' : 'width:1092px;height:680px'
          document.body.append(el)
          const play = night(el, id, false)
          for (let i = 0; i < 17; i++) play.step(1 / 30, 'Хочешь, покажу, как раньше светил маяк?', 'warm', 1)
          await save('night-' + id, el.toDataURL('image/jpeg', 0.965))
          play.dispose()
          el.remove()
        }
      }
      return rows
    },
    {
      mobile,
      ids: (process.env.CAST || '0 1 2 6 7 8 9 10 17 25 26 27 28 29').split(' ').map(Number),
      views: (process.env.VIEWS || '.16 -.95 2.91').split(' ').map(Number),
      train: (process.env.TRAIN ?? '0 1 2 3 4 5').split(' ').filter(Boolean).map(Number),
    }
  )
  assert.ok(stats.every(({ draws, tris }) => draws === 1 && tris > 1000 && tris < 65000))
  console.table(stats)
  await writeFile(out + '/stats.json', JSON.stringify(stats, null, 2))
  assert.deepEqual(err, [])
} finally {
  if (err.length) console.error(err[0])
  await browser.close()
  await app.close()
}
