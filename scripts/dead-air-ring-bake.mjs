// node scripts/dead-air-ring-bake.mjs          writes tmp/dead-air/ring/ring.webp
// node scripts/dead-air-ring-bake.mjs --write  updates the shipped sprite sheet
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
const tmp = 'tmp/dead-air/ring'
const dest = process.argv.includes('--write') ? 'public/dead-air/actors' : tmp
await mkdir(tmp, { recursive: true })
const server = await createServer({
  configFile: false,
  logLevel: 'error',
  cacheDir: tmp + '/vite',
  server: { host: '127.0.0.1', port: 0, open: false, hmr: false, watch: null, ws: false },
  plugins: [
    {
      name: 'studio',
      enforce: 'pre',
      transform(code, id) {
        if (id.endsWith('/street-fight.ts')) return code + '\nexport {fighter}\n'
      },
      resolveId(id) {
        if (id === '/ring-three.js') return '\0ring-three'
      },
      load(id) {
        if (id === '\0ring-three') return "export * from 'three'"
      },
    },
  ],
})
let browser
try {
  await server.listen()
  const launch = process.env.CHROMIUM_PATH
    ? { executablePath: process.env.CHROMIUM_PATH }
    : existsSync(chromium.executablePath())
    ? {}
    : { channel: 'chrome' }
  browser = await chromium.launch(launch)
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.route('**/__bake', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><link rel="icon" href="data:,">' })
  )
  await page.goto(new URL('/__bake', server.resolvedUrls.local[0]).href)
  const result = await page.evaluate(async () => {
    const { createActor, createFighter } = await import('/src/dead-air/actors.ts')
    const { fighter } = await import('/src/dead-air/street-fight.ts')
    const { windUp } = await import('/src/dead-air/street-skill.ts')
    const { performance } = await import('/src/dead-air/ring-cast-motion.ts')
    const { lightRig } = await import('/src/dead-air/ring-cast-ink.ts')
    const { kit } = await import('/src/dead-air/ring-cast-kit.ts')
    const { cell, poses } = await import('/src/dead-air/ring-sheet.ts')
    const { WebGLRenderer, Scene, OrthographicCamera } = await import('/ring-three.js')
    const { width: w, height: h, x, y, columns, scale } = cell
    const render = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
    render.setSize(w * 2, h * 2, false)
    const scene = new Scene()
    const canvas = document.createElement('canvas')
    canvas.width = w * columns
    canvas.height = h * Math.ceil((6 * poses.length) / columns)
    const out = canvas.getContext('2d', { willReadFrequently: true })
    out.imageSmoothingEnabled = true
    out.imageSmoothingQuality = 'high'
    const density = scale * 54
    const cam = new OrthographicCamera(-x / density, (w - x) / density, y / density, (y - h) / density, 0.1, 80)
    const sin = 0.26,
      cos = Math.sqrt(1 - sin * sin)
    const duration = { stagger: 17, sweep: 15, launch: 26, throw: 22, fall: 24, rest: 20, stand: 20, win: 20 }
    const clipped = []
    for (let id = 0; id < 6; id++) {
      const actor = id < 3 ? createActor(id) : createFighter(id)
      const { root, body } = actor
      const mesh = body.pelvis.parent
      if (id < 3) mesh.geometry = kit(mesh, id, body)
      const ink = lightRig(mesh, body, id, false, false)
      // No scenery, shadows or reflected duplicate on the transparent sheet.
      for (const child of root.children) if (child !== mesh && child.material?.transparent) child.visible = false
      scene.add(root)
      const f = fighter(id, 0, 100, 320, 269, id >= 3)
      f.dir = 1
      const play = performance(body, f, false)
      for (const [j, { name, at }] of poses.entries()) {
        const ticks = duration[name]
        const won = name === 'win'
        const give = name === 'offer' || name === 'turn'
        const held = name === 'held'
        const partner = fighter(1, 1, 100, 390, 269, false)
        partner.dir = -1
        const attack = { toss: 'throw', upper: 'uppercut', low: 'sweep' }[name]
        f.hp = won || attack || held || (give && id !== 5) ? 100 : 0
        f.grabbed = held ? { by: partner, age: at } : undefined
        f.graceBeat = give ? at : undefined
        f.graceSide = 1
        f.graceX = 390
        f.graceY = 269
        f.swing = f.skill = undefined
        if (attack) {
          windUp(f, attack)
          f.swing.tick = f.swing.wind + at
          f.swing.landed = true
        }
        f.fall = f.hp ? undefined : { kind: name === 'fall' ? 'launch' : name, duration: ticks }
        f.stand = name === 'stand' ? at : 0
        f.death = f.hp ? 0 : name === 'stand' ? 80 : name === 'rest' ? ticks + at : ticks * at
        f.z = !f.hp && f.death < ticks ? 54 : 0
        if (give && !f.hp) {
          f.fall = { kind: 'stagger', duration: 17, direction: name === 'turn' ? 1 : -1 }
          f.death = 64
        }
        if (held) {
          partner.x = f.x + 46 * Math.cos((at * Math.PI) / 16)
          f.z = 12 + 60 * Math.sin((at * Math.PI) / 16)
        }
        const elapsed = 100 + j * 24
        play([f], elapsed, won ? f : undefined, won ? 82 - at : 0)
        ink.update(f, elapsed, 0, 0, 0, 0)
        const z = root.position.y
        cam.position.set(0, z + 17 * sin, 17 * cos)
        cam.lookAt(0, z, 0)
        render.render(scene, cam)
        const n = id * poses.length + j,
          dx = (n % columns) * w,
          dy = Math.floor(n / columns) * h
        out.drawImage(render.domElement, dx, dy, w, h)
        const pixels = out.getImageData(dx, dy, w, h).data
        let touches = 0,
          inked = 0
        for (let i = 0; i < w * h; i++)
          if (pixels[i * 4 + 3] > 16) {
            inked++
            if (i < w || i >= w * (h - 1) || i % w === 0 || i % w === w - 1) touches++
          }
        if (inked < 350) throw Error('Missing fighter ' + id + ' / ' + name)
        if (touches) clipped.push([id, name, at, touches])
      }
      scene.clear()
      ink.dispose()
      if (id < 3) mesh.geometry.dispose()
      actor.dispose()
    }
    render.dispose()
    return { image: canvas.toDataURL('image/webp', 0.68).split(',')[1], clipped, count: 6 * poses.length }
  })
  if (errors.length) throw Error(errors.join('\n'))
  const data = Buffer.from(result.image, 'base64')
  if (data.toString('ascii', 8, 12) !== 'WEBP') throw Error('WebP encoding unavailable')
  const path = dest + '/ring.webp'
  await writeFile(path, data)
  console.log(path, data.length, 'bytes', result.count, 'frames')
  if (result.clipped.length) throw Error('Check framing ' + JSON.stringify(result.clipped))
} finally {
  await browser?.close()
  await server.close()
}
