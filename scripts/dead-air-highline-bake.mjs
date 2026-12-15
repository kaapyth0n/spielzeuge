// Regenerate the original parkour animation sheet from our live rigs.
// node scripts/dead-air-highline-bake.mjs [--write]
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
const tmp = 'tmp/dead-air/highline'
const dest = process.argv.includes('--write') ? 'public/dead-air/actors' : tmp
await mkdir(tmp, { recursive: true })
const server = await createServer({
  configFile: false,
  logLevel: 'error',
  cacheDir: tmp + '/vite',
  server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null, ws: false },
  plugins: [
    {
      name: 'highline',
      resolveId(id) {
        if (id === '/studio') return '\0studio'
      },
      load(id) {
        if (id === '\0studio') return "export * from 'three'"
      },
    },
  ],
})
let browser
try {
  await server.listen()
  browser = await chromium.launch(
    process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : existsSync(chromium.executablePath())
      ? {}
      : { channel: 'chrome' }
  )
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.route('**/proof', (r) =>
    r.fulfill({ contentType: 'text/html', body: '<!doctype html><link rel="icon" href="data:,">' })
  )
  await page.goto(new URL('/proof', server.resolvedUrls.local[0]).href)
  const result = await page.evaluate(async () => {
    const { cell, frames, grip } = await import('/src/dead-air/street-jump-cast.ts')
    const { createActor } = await import('/src/dead-air/actors.ts')
    const { lightRig } = await import('/src/dead-air/ring-cast-ink.ts')
    const { rig } = await import('/scripts/dead-air-highline-poses.mjs')
    const T = await import('/studio')
    const { x, y, width: w, height: h, density: d, columns } = cell
    const scene = new T.Scene()
    const render = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
    const cam = new T.OrthographicCamera(-x / d, (w - x) / d, y / d, (y - h) / d, 0.1, 80)
    cam.position.set(0, 0.45, 17)
    cam.lookAt(0, 0, 0)
    cam.updateMatrixWorld()
    render.setSize(w * 2, h * 2, false)
    const canvas = document.createElement('canvas')
    canvas.width = w * columns
    canvas.height = h * Math.ceil((frames.length * 3) / columns)
    const out = canvas.getContext('2d', { willReadFrequently: true })
    out.imageSmoothingQuality = 'high'
    const clipped = [],
      hold = []
    // A small cylinder, brake and a protected LED on the back of each belt.
    for (let id = 0; id < 3; id++) {
      const actor = createActor(id)
      const { body, root } = actor
      const mesh = body.pelvis.parent
      const play = rig(actor, id)
      const ink = lightRig(mesh, body, id, false, false)
      for (const kid of root.children) if (kid !== mesh && kid.material?.transparent) kid.visible = false
      const tools = []
      const accent = [0x4af9ff, 0xffcf53, 0xff71a7][id]
      function wheel(radius, width, z, color) {
        const b = new T.Mesh(new T.CylinderGeometry(radius, radius, width, 14), new T.MeshBasicMaterial({ color }))
        b.position.set(-11, 5, z)
        b.rotation.z = Math.PI / 2
        body.pelvis.add(b)
        tools.push(b)
      }
      wheel(9.4, 11, -15.7, 0x151433)
      wheel(6.7, 11.7, -15.7, accent)
      wheel(4.5, 12, -15.7, 0x25163f)
      wheel(2.2, 12.4, -15.7, 0xfff9c5)
      for (const { ankle } of body.limbs) {
        for (const [color, y, depth] of [
          [0x241938, 1, 7],
          [accent, 2, 2],
          [0xfffbc3, 4, 1],
        ]) {
          const b = new T.Mesh(new T.BoxGeometry(15, depth, 5), new T.MeshBasicMaterial({ color }))
          b.position.set(0, y, -6.8)
          ankle.add(b)
          tools.push(b)
        }
      }
      // The solid receiver is parented to the fingers rather than
      // stamped on the image. It follows each character's salute.
      const receiver = new T.Group()
      body.limbs[1].wrist.add(receiver)
      receiver.position.set(-4, -7, 4.6)
      for (const [w, h, a, z, col] of [
        [11, 15, 0, 0, 0x211533],
        [9, 9, 1, 1.3, accent],
        [6, 4, 0, 2, 0xfceaae],
        [2, 8, 11, 0, 0x1b1123],
      ]) {
        const part = new T.Mesh(new T.BoxGeometry(w, h, 2), new T.MeshBasicMaterial({ color: col }))
        part.position.set(0, a, z)
        receiver.add(part)
        tools.push(part)
      }
      scene.add(root)
      for (const [j, { name, at }] of frames.entries()) {
        receiver.visible = name === 'reply' || (name === 'answer' && at > 0)
        play(name, at)
        ink.update({ hp: 1 }, j, 0, 0.51, 0.57, 0)
        if (name === 'sling') {
          // Keep the actual glove on a common grip centre even as the
          // shoulder dips to load the line and the knees swing forward.
          const glove = () => body.limbs[1].wrist.localToWorld(new T.Vector3(-3, -6, 0)).project(cam)
          const before = glove()
          root.position.x += (x + 2 * grip.x - ((1 + before.x) * w) / 2) / d
          root.position.y += (((1 - before.y) * h) / 2 - y - 2 * grip.y) / d
          root.updateMatrixWorld(true)
        }
        render.render(scene, cam)
        if (name === 'sling') {
          const v = body.limbs[1].wrist.localToWorld(new T.Vector3(-3, -6, 0)).project(cam)
          hold.push([id, at, Math.round(((1 + v.x) * w) / 2 - x), Math.round(((1 - v.y) * h) / 2 - y)])
        }
        const step = id * frames.length + j,
          dx = (step % columns) * w,
          dy = Math.floor(step / columns) * h
        out.drawImage(render.domElement, dx, dy, w, h)
        const pix = out.getImageData(dx, dy, w, h).data
        let touches = 0,
          painted = 0
        for (let i = 0; i < w * h; i++)
          if (pix[i * 4 + 3] > 16) {
            painted++
            if (i < w || i >= w * (h - 1) || i % w === 0 || i % w === w - 1) touches++
          }
        if (painted < 370) throw Error('Missing athlete ' + id + ' / ' + name)
        if (touches) clipped.push([id, name, at, touches])
      }
      scene.clear()
      ink.dispose()
      for (const b of tools) {
        b.geometry.dispose()
        b.material.dispose()
      }
      actor.dispose()
    }
    render.dispose()
    if (hold.some(([, , x, y]) => x !== 2 * grip.x || y !== 2 * grip.y)) throw Error('A hand left the cable')
    return { image: canvas.toDataURL('image/webp', 0.81).split(',')[1], clipped, hold, count: frames.length * 3 }
  })
  if (errors.length) throw Error(errors.join('\n'))
  const data = Buffer.from(result.image, 'base64')
  if (data.toString('ascii', 8, 12) !== 'WEBP') throw Error('No WebP encoder')
  await writeFile(tmp + '/hands.json', JSON.stringify(result.hold))
  await writeFile(tmp + '/highline.webp', data)
  if (result.clipped.length) throw Error('Clipped artwork ' + JSON.stringify(result.clipped))
  if (dest !== tmp) await writeFile(dest + '/highline.webp', data)
  console.log(dest + '/highline.webp', data.length, 'bytes', result.count, 'frames')
} finally {
  await browser?.close()
  await server.close()
}
