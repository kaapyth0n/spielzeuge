// node scripts/dead-air-actors.mjs --proof  (character turnarounds in tmp/)
// node scripts/dead-air-actors.mjs          (also refreshes public arcade art)
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const tmp = 'tmp/dead-air/actors'
const dest = 'public/dead-air/actors'
const proof = process.argv.includes('--proof')
await mkdir(tmp, { recursive: true })
if (!proof) await mkdir(dest, { recursive: true })
const server = await createServer({
  configFile: false,
  logLevel: 'error',
  cacheDir: tmp + '/vite',
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
})
let browser
try {
  await server.listen()
  const launch = process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH }
    : existsSync(chromium.executablePath())
    ? {}
    : { channel: 'chrome' }
  browser = await chromium.launch({ ...launch, args: ['--enable-unsafe-swiftshader'] })
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
    if (m.type() === 'log') console.log(m.text())
  })
  await page.route('**/__bake', (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }))
  await page.goto(new URL('/__bake', server.resolvedUrls.local[0]).href)
  await page.exposeFunction('save', async (file, url) => {
    if (!/^[a-z0-9-]+\.(png|webp)$/.test(file)) throw Error(file)
    const data = Buffer.from(url.split(',')[1], 'base64')
    const path = file.endsWith('.png') ? tmp : dest
    await writeFile(path + '/' + file, data)
    console.log(file, data.length, 'bytes')
  })
  await page.evaluate(async (proof) => {
    const { createActor } = await import('/src/dead-air/actors.ts')
    const { WebGLRenderer, Scene, OrthographicCamera, Vector3 } = await import(
      '/node_modules/three/build/three.module.js'
    )
    // The arcade frames below are sampled in isolation. Also run the live
    // gait on a flat street at 60 Hz and check the measured boot transforms.
    for (let id = 0; id < 3; id++) {
      const probe = createActor(id)
      const boots = ['Left boot', 'Right boot'].map((name) => probe.root.getObjectByName(name))
      let peak = 0
      for (const speed of [1.32, 2.1, 3.8, 4.65, 7.2]) {
        const previous = [null, null]
        let step = null,
          count = 0,
          contacts = 0
        for (let i = 0; i < 300; i++) {
          probe.root.position.z += speed / 60
          probe.animate(speed < 3 ? 'walk' : 'run', i, { dt: 1 / 60, speed })
          if (i < 60) continue
          const next = probe.root.userData.step
          if (next && step !== next) {
            if (step && step.side === next.side) throw Error('Repeated footfall: ' + id)
            step = next
            contacts++
          }
          for (const [j, boot] of boots.entries()) {
            const heel = boot.localToWorld(new Vector3(0, -8, -7.3))
            const toe = boot.localToWorld(new Vector3(0, -8, id === 1 ? 20 : 18.3))
            if (Math.min(heel.y, toe.y) < -0.003) throw Error('Boot through ground: ' + id)
            const planted = Math.max(heel.y, toe.y) < 0.003
            if (planted && previous[j]) {
              peak = Math.max(peak, toe.distanceTo(previous[j]))
              count++
            }
            previous[j] = planted ? toe : null
          }
        }
        if (peak > 0.004 || count < 10 || contacts < 6)
          throw Error('Gait regression: ' + [id, speed, peak, count, contacts])
      }
      console.log(id, 'maximum sole slip per planted frame', (peak * 1000).toFixed(2), 'mm')
      probe.dispose()
    }
    const renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
    const scene = new Scene()
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 50)
    const canvas = (w, h) => {
      const c = document.createElement('canvas')
      c.width = w
      c.height = h
      return c.getContext('2d')
    }
    function render(actor, pose, t, yaw, pitch, w, h, x, y, density, superSample) {
      if (scene.children[0] !== actor.root) {
        scene.clear()
        scene.add(actor.root)
      }
      actor.animate(pose, t)
      camera.left = -x / density
      camera.right = (w - x) / density
      camera.bottom = (y - h) / density
      camera.top = y / density
      camera.position.set(-Math.sin(yaw) * 6, pitch * 6, Math.cos(yaw) * 6)
      camera.lookAt(0, 0, 0)
      camera.updateProjectionMatrix()
      if (renderer.domElement.width !== w * superSample || renderer.domElement.height !== h * superSample) {
        renderer.setSize(w * superSample, h * superSample, false)
      }
      renderer.render(scene, camera)
      return renderer.domElement
    }
    const actors = Array.from({ length: 9 }, (_, i) => createActor(i))
    const preview = (w, h) => {
      const c = canvas(w, h)
      const grad = c.createLinearGradient(0, 0, 0, h)
      grad.addColorStop(0, '#180d33')
      grad.addColorStop(1, '#625388')
      c.fillStyle = grad
      c.fillRect(0, 0, w, h)
      return c
    }
    const shots = preview(1350, 1080)
    const eyes = preview(1350, 1260)
    const poses = preview(1440, 1200)
    for (const [i, actor] of actors.entries()) {
      const x = (i % 3) * 450,
        row = Math.floor(i / 3)
      for (let j = 0; j < 2; j++) {
        const img = render(actor, 'idle', 27, j ? 3.14 : 0.26, 0.02, 225, 360, 112, 338, 172, 2)
        shots.drawImage(img, x + j * 225, row * 360, 225, 360)
      }
      console.log(i, renderer.info.render.triangles, 'triangles,', renderer.info.render.calls, 'draw calls')
      const img = render(actor, 'idle', 27, i > 5 ? -0.37 : 0.21, 0, 450, 420, 223, 1532, 838, 2)
      eyes.drawImage(img, x, row * 420, 450, 420)
    }
    await window.save('lineup.png', shots.canvas.toDataURL())
    await window.save('heads.png', eyes.canvas.toDataURL())
    const actions = ['ready', 'run', 'guard', 'rise', 'fall', 'jab', 'cross', 'kick', 'dash', 'wind', 'hurt', 'ride']
    for (const [i, pose] of actions.entries()) {
      const img = render(actors[0], pose, 2, 1.16, 0.038, 360, 400, 148, 364, 181, 2)
      poses.drawImage(img, (i % 4) * 360, Math.floor(i / 4) * 400, 360, 400)
    }
    await window.save('poses.png', poses.canvas.toDataURL())
    const aims = preview(1520, 360)
    for (const [i, pose] of ['aim', 'aimRise', 'aimFall', 'duck'].entries()) {
      const img = render(actors[0], pose, 2, 1.16, 0.03, 380, 360, 162, 323, 164, 2)
      aims.drawImage(img, i * 380, 0, 380, 360)
    }
    await window.save('aims.png', aims.canvas.toDataURL())
    if (proof) return
    const { frames, tile, frameIndex } = await import('/src/dead-air/actors-atlas.ts')
    const { width: w, height: h, columns } = tile
    const small = canvas(w, h)
    const silhouette = canvas(w, h)
    const proofSheet = preview(w * 4, h * 5)
    let cut = 0
    for (let id = 0; id < 6; id++) {
      const actor = actors[id]
      const count = id < 3 ? frames.length : frameIndex('aim', 0)
      const sheet = canvas(columns * w, Math.ceil(count / columns) * h)
      for (let i = 0; i < count; i++) {
        const { name, pose, t } = frames[i]
        if (frameIndex(name, t) !== i) throw Error('Atlas index drift: ' + name + ' ' + t)
        const portrait = name === 'portrait'
        const img = portrait
          ? render(actor, pose, t, 0.24, 0.01, w, h, w / 2, 803, 437, 2)
          : render(
              actor,
              pose,
              t,
              1.14,
              0.022,
              w,
              h,
              76 * tile.scale - tile.offset,
              104 * tile.scale,
              id === 1 || id === 5 ? 107 : 103,
              2
            )
        small.clearRect(0, 0, w, h)
        small.drawImage(img, 0, 0, w, h)
        if (!portrait) {
          const pixels = small.getImageData(0, 0, w, h).data
          const edge = (x, y) => pixels[4 * (y * w + x) + 3] > 45
          let bad = false,
            opaque = 0
          for (let x = 0; x < w; x++) bad ||= edge(x, 0) || edge(x, h - 1)
          for (let y = 0; y < h; y++) bad ||= edge(0, y) || edge(w - 1, y)
          for (let j = 3; j < pixels.length; j += 4) opaque += +(pixels[j] > 127)
          if (opaque < 2100) throw Error('Missing model: ' + id + ' ' + name + ' ' + t)
          if (bad) {
            cut++
            console.log('Clipped', id, name, t)
          }
        }
        const x = (i % columns) * w,
          y = Math.floor(i / columns) * h
        // A thin ink border holds dark limbs together against busy signage.
        silhouette.globalCompositeOperation = 'copy'
        silhouette.drawImage(small.canvas, 0, 0)
        silhouette.globalCompositeOperation = 'source-in'
        silhouette.fillStyle = '#100a21'
        silhouette.fillRect(0, 0, w, h)
        for (const [dx, dy] of [
          [-2, 0],
          [2, 0],
          [0, -2],
          [0, 2],
        ]) {
          sheet.drawImage(silhouette.canvas, x + dx, y + dy)
        }
        if (!portrait) {
          silhouette.fillStyle = '#ff429b'
          silhouette.fillRect(0, 0, w, h)
          sheet.globalAlpha = 0.62
          sheet.drawImage(silhouette.canvas, x - 1.48, y - 0.6)
          silhouette.fillStyle = '#77eaff'
          silhouette.fillRect(0, 0, w, h)
          sheet.drawImage(silhouette.canvas, x + 1.48, y - 0.8)
          sheet.globalAlpha = 1
        }
        sheet.drawImage(small.canvas, x, y)
      }
      if (!id) {
        proofSheet.drawImage(sheet.canvas, 0, 0, sheet.canvas.width / 2, sheet.canvas.height / 2)
        await window.save('game.png', proofSheet.canvas.toDataURL())
      }
      if (!cut) await window.save('rig-' + id + '.webp', sheet.canvas.toDataURL('image/webp', 0.94))
    }
    if (cut) throw Error(cut + ' clipped arcade animation frames')
  }, proof)
  if (errors.length) throw Error(errors.join('\n'))
} finally {
  await browser?.close()
  await server.close()
}
