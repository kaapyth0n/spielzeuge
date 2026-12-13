import { chromium, webkit } from 'playwright-core'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { createRequire } from 'node:module'

const dir = process.env.SAVE_DIR || 'tmp/eyes'
const server = await createServer({
  configFile: false,
  plugins: [
    {
      name: '__eyes',
      configureServer(dev) {
        dev.middlewares.use('/__eyes', (_, res) => {
          res.setHeader('content-type', 'text/html')
          res.end('<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,">')
        })
      },
    },
  ],
  logLevel: 'error',
  cacheDir: 'tmp/eyes-vite',
  optimizeDeps: { include: ['three'], entries: ['src/dead-air/actors.ts'] },
  server: {
    host: '127.0.0.1',
    port: 0,
    hmr: false,
    watch: null,
    open: false,
    fs: {
      allow: [process.cwd(), path.dirname(path.dirname(createRequire(import.meta.url).resolve('playwright-core')))],
    },
  },
})
await server.listen()
const browser = process.env.WEBKIT ? await webkit.launch() : await chromium.launch({ channel: 'chrome' })
const errors = []
try {
  await mkdir(dir, { recursive: true })
  const phone = !!process.env.PHONE
  const page = await browser.newPage(
    phone
      ? { viewport: { width: 390, height: 844 }, hasTouch: true, deviceScaleFactor: 2 }
      : { viewport: { width: 1366, height: 768 } }
  )
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (m) => errors.push(String(m)))
  await page.goto(server.resolvedUrls.local[0] + '__eyes')
  await page.exposeFunction('save', async (key, url) =>
    writeFile(path.join(dir, key + '.png'), Buffer.from(url.split(',')[1], 'base64'))
  )
  const result = await page.evaluate(
    async ({ quick, only, phone }) => {
      const { createActor, createResident } = await import('/src/dead-air/actors.ts')
      const { setLids } = await import('/src/dead-air/actors-expression.ts')
      const T = await import('/@id/three')
      const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
      const stage = new T.Scene()
      stage.background = new T.Color(0x302442)
      const cam = new T.PerspectiveCamera(26, 1, 0.05, 12)
      const lines = ['Скажи, у вас там всё в порядке?', 'Seht ihr unser Licht?', 'Do you still see our light?']
      const results = []
      const probe = document.createElement('canvas')
      probe.width = 120
      probe.height = 72
      const ctx = probe.getContext('2d', { willReadFrequently: true })
      async function importStage(mode, id) {
        const canvas = document.createElement('canvas')
        canvas.style.cssText =
          'display:block;width:' +
          (mode === 'title' ? 1280 : 680) +
          'px;height:' +
          (mode === 'title' ? 720 : 680) +
          'px'
        if (phone) canvas.style.cssText = 'display:block;width:390px;height:' + (mode === 'title' ? 844 : 304) + 'px'
        const { night } = await import('/src/dead-air/night-stage.ts')
        const { frequencyStage } = await import('/src/dead-air/frequency-stage.ts')
        if (night(canvas, -1, false) || frequencyStage(canvas, -1, false)) throw Error('Invalid character')
        const software = { getContext: () => null }
        if (night(software, 0, false) || frequencyStage(software, 0, false)) throw Error('Missing GPU fallback')
        document.body.appendChild(canvas)
        const player = mode === 'title' ? frequencyStage(canvas, id, false) : night(canvas, id, false)
        if (!player) throw Error('Missing ' + mode)
        for (let j = 0; j <= 8; j++) {
          const ok =
            mode === 'title' ? player.step(1 / 15, id, -1, 0, 0) : player.step(1 / 15, lines[id % 3], 'warm', 2)
          if (!ok) throw Error('Lost ' + mode)
        }
        if (phone && canvas.width < 390) throw Error('Phone not sized')
        await window.save(mode + id, canvas.toDataURL())
        player.dispose()
        canvas.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext()
        canvas.remove()
      }
      const variants = phone
        ? []
        : [
            ['portraits', [0, 1, 2], [-29, 0, 41, 81], 430],
            ['company', [6, 7, 8, 9], [0, 36, 72], 365],
            ['talk', [0, 1, 2], [0, 29, 60, 85], 430],
            ['blink', [0, 1, 2, 7, 9], [1, 0.63, 0.3, 0.085, 0.006], 325],
            ['shapes', [0, 1, 2, 6, 7, 8, 9], [0, 0, 0, 0, 85], 296],
            ['read', [0, 1, 9], [-0.074, 0, 0.074, 0.094], 325],
            ['local', [16, 17, 18, 19], [0, 42, 65], 335],
            ['crowd', [16, 17, 18, 19], [0, 42, 65], 162],
          ]
      for (const [name, ids, angles, width] of variants) {
        if (only && !only.includes(name)) continue
        const far = name === 'crowd'
        const eyes = name === 'blink' || name === 'read'
        const shapes = name === 'shapes'
        const h = eyes ? Math.round(width * 0.49) : shapes ? Math.round(width * 0.56) : width
        const canvas = document.createElement('canvas')
        canvas.width = width * angles.length
        canvas.height = h * ids.length
        const board = canvas.getContext('2d')
        renderer.setSize(width, h, false)
        cam.aspect = width / h
        cam.updateProjectionMatrix()
        for (const [row, id] of ids.entries()) {
          const a = id >= 16 ? createResident(id, !far) : createActor(id)
          stage.add(a.root)
          const { head, face, pupils, eyes: lid, pelvis } = a.body
          const { uv, skinIndex } = pelvis.parent.geometry.attributes
          const skeleton = pelvis.parent.skeleton
          for (let vertex = 0; vertex < uv.count; vertex++) {
            if (uv.getX(vertex) < 0 && uv.getX(vertex) > -5) {
              if (Math.abs(uv.getY(vertex)) > 2 || skeleton.bones[skinIndex.getX(vertex)] !== lid)
                throw Error('Corrupt eyelid UV ' + id)
            }
          }
          if (name === 'talk') {
            for (let t = 0; t < 27; t++)
              a.animate('talk', t, {
                dt: 1 / 60,
                speed: 0,
                performance: { mood: 'warm', role: 'speak', elapsed: t / 60, duration: 1.75, text: lines[id % 3] },
              })
          }
          let previous
          const differences = [],
            exposure = []
          for (const [col, angle] of angles.entries()) {
            if (eyes) {
              setLids(lid, face, name === 'blink' ? angle : 1)
              if (name === 'read') pupils.rotation.set(col === 3 ? 0.045 : 0, angle, 0)
            }
            // Explicit channel limits, independent of automatic phoneme timing.
            // Rest, rounded, open, smile and open in a grazing profile.
            if (shapes) {
              const gape = [0, 0.844, 1.53, 0.129, 1.53][col],
                purse = col === 1 ? 0.269 : 0,
                lift = col === 3 ? 0.85 : 0
              const stretch = col === 1 ? -0.58 : col === 2 ? 0.41 : col === 3 ? 0.38 : 0
              face.upper.position.set(0, 7 + 0.124 * gape, 12.3 + purse)
              face.lower.position.set(0, 7 - gape, 12.3 + purse - 0.119 * gape)
              face.jaw.rotation.x = 0.067 * gape
              face.corners.forEach((corner, i) =>
                corner.position.set(
                  (i ? 1 : -1) * (3.48 + stretch),
                  7 + lift - 0.314 * gape,
                  11.72 - 0.248 * stretch + 0.79 * purse
                )
              )
            }
            a.root.updateMatrixWorld(true)
            const target = head.localToWorld(
              new T.Vector3(0, far ? -46 : eyes ? 14.4 : shapes ? 5.4 : 12.9, eyes ? 9 : shapes ? 12.4 : 1)
            )
            const q = head.getWorldQuaternion(new T.Quaternion())
            const r = eyes ? 0 : (angle * Math.PI) / 180
            cam.position
              .set(Math.sin(r), 0, Math.cos(r))
              .multiplyScalar(far ? 4.7 : eyes ? 0.272 : shapes ? 0.191 : 0.862)
              .applyQuaternion(q)
              .add(target)
            cam.up.set(0, 1, 0).applyQuaternion(q)
            cam.lookAt(target)
            renderer.render(stage, cam)
            board.drawImage(renderer.domElement, col * width, row * h)
            if (eyes || shapes) {
              ctx.drawImage(renderer.domElement, 0, 0, 120, 72)
              const current = ctx.getImageData(0, 0, 120, 72).data
              // Sample the eye line or the centre of the mouth. Whites and pale
              // blue highlights expose visible teeth or an iris on a closed lid.
              let white = 0
              for (let y = 24; y < 47; y++)
                for (let x = 14; x < 106; x++) {
                  if (x > 48 && x < 72 && !shapes) continue
                  const k = 4 * (120 * y + x)
                  const r = current[k],
                    g = current[k + 1],
                    b = current[k + 2]
                  if (r > 139 && g > 131 && b > 127 && b > 0.818 * r) white++
                }
              exposure.push(white)
              let diff = 0
              if (previous) {
                for (let k = 0; k < current.length; k++) diff += Math.abs(previous[k] - current[k])
                differences.push(+(diff / (120 * 72 * 3)).toFixed(2))
              }
              previous = current
            }
          }
          results.push({
            name,
            id,
            tris: pelvis.parent.geometry.index.count / 3,
            calls: renderer.info.render.calls,
            differences,
            exposure,
          })
          stage.remove(a.root)
          a.dispose()
        }
        await window.save(name, canvas.toDataURL())
      }
      renderer.dispose()
      if (!quick)
        for (let id = 0; id < 6; id++) {
          if (!only || only.includes('night' + id)) await importStage('night', id)
          if (id < 3 && (!only || only.includes('title' + id))) await importStage('title', id)
        }
      return results
    },
    { phone, quick: !!process.env.QUICK, only: process.env.ONLY?.split(' ') }
  )
  assert.deepEqual(errors, [])
  await writeFile(path.join(dir, 'metrics.json'), JSON.stringify(result, null, 2))
  for (const { id, name, tris, calls, differences, exposure } of result) {
    assert.equal(calls, 1, name + ' draw calls ' + id)
    if (differences.length) assert.ok(differences[0] > 0.25, name + ' no movement ' + id)
    if (name === 'crowd') assert.ok(tris < 5500, 'distant rig over budget ' + id)
    if (name === 'read') assert.ok(differences[0] > 1 && differences[1] > 1, 'unresponsive gaze ' + id)
    if (name === 'shapes') assert.ok(exposure[2] > exposure[0] + 10, 'teeth missing on open vowel ' + id)
    if (name === 'blink') {
      assert.ok(exposure[0] > 35, 'missing eyes ' + id)
      assert.ok(exposure[1] > exposure[2] && exposure[2] > exposure[4], 'stuck lid ' + id)
      assert.ok(exposure[4] < 0.14 * exposure[0], 'eye open during blink ' + id)
    }
  }
  console.table(result.filter((x) => ['blink', 'read', 'shapes'].includes(x.name)))
} finally {
  await browser.close()
  await server.close()
}
