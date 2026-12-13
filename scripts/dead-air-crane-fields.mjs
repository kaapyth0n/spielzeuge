import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

// Sample unmodified simulation snapshots from both sides of a collision.
// Seeking back over the transponder must rewind the break and the spray.
const out = process.env.OUT || 'tmp/dead-air/fields'
await mkdir(out, { recursive: true })
const app = await createServer({
  configFile: false,
  plugins: [
    {
      name: 'field-test',
      enforce: 'pre',
      transform(code, id) {
        if (!id.endsWith('/race-view.ts')) return
        return code.replace('const scene = new T.Scene()', 'const scene = window.inspection = new T.Scene()')
      },
    },
  ],
  cacheDir: out + '/vite',
  logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, watch: null, hmr: false, ws: false },
})
await app.listen()
const browser = await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
const err = []
const reduced = !!process.env.REDUCED,
  mobile = !!process.env.MOBILE
try {
  const page = await browser.newPage({
    viewport: mobile ? { width: 844, height: 390 } : { width: 1280, height: 720 },
    hasTouch: mobile,
    isMobile: mobile,
    reducedMotion: reduced ? 'reduce' : 'no-preference',
  })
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
  const { hit, measures, dry, wire, bounds } = await page.evaluate(async () => {
    const { races } = await import('/src/dead-air/races.ts')
    const { drawDrive } = await import('/src/dead-air/race-drive.ts')
    const { createRaceView } = await import('/src/dead-air/race-view.ts')
    const { forks, grade, lip } = await import('/src/dead-air/race-switch.ts')
    const { roadFrame } = await import('/src/dead-air/viaduct-course.ts')

    const sim = races('drive', { count: 1, level: 0, power: 0, hero: 0, seed: 42, fx: () => {} })
    const { race } = sim
    const film = []
    let hit
    while (!sim.result && race.t < (hit?.tick + 41 || 700)) {
      sim.tick([0])
      film[race.t] = structuredClone(race.cars)
      const current = race.cars[0].field
      if (current && !hit) hit = current
    }
    if (!hit) throw Error('Pilot did not find a gate')
    const gates = race.gates.filter((g) => g.type === 'block')
    const slot = gates.findIndex((g) => hit.s === g.s && hit.x === g.x)
    const view = createRaceView(race, false)
    const canvas = document.createElement('canvas'),
      c = canvas.getContext('2d')
    canvas.width = innerWidth
    canvas.height = innerHeight
    const fields = inspection.getObjectByName('Aurora • trip lights')
    const measures = {}
    async function snap(key, photo = 0, mode = 0) {
      const before = JSON.stringify(race.cars)
      if (!view.draw(c, [race.cars[0]], 0, undefined, photo, mode)) throw Error('No WebGL')
      if (JSON.stringify(race.cars) !== before) throw Error('Effect changed simulation')
      const pulse = fields.material.uniforms.phases.value[slot]
      measures[key] = pulse.toArray()
      await save(key, canvas.toDataURL('image/jpeg', 0.952))
      c.save()
      c.clearRect(0, 0, innerWidth, innerHeight)
      c.scale(innerWidth / 640, innerHeight / 360)
      drawDrive(c, race, race.cars[0], 640)
      c.restore()
      if (!c.getImageData(innerWidth / 2, innerHeight / 2, 1, 1).data[3]) throw Error('Empty software fallback')
      if (JSON.stringify(race.cars) !== before) throw Error('Software effect changed simulation')
      await save('soft-' + key, canvas.toDataURL('image/jpeg', 0.952))
    }
    for (const [key, d, angle, mode] of [
      ['road', -54],
      ['near', -17],
      ['nose', -7, 0, 2],
      ['wave', -3, 1],
      ['hit', 0, 1],
      ['flash', 1, 1],
      ['debris', 3, 2],
      ['lift', 6, 3],
      ['recover', 13, 3],
      ['clear', 28, 3],
      ['rewind', -17],
    ]) {
      race.t = hit.tick + d
      race.cars = structuredClone(film[race.t])
      await snap(key, angle, mode)
    }
    const dry = race.cars[0].field == null
    // Fixed visual checkpoints of both inclines and the full cooling lane.
    for (const [i, f] of forks.entries()) {
      for (const [key, s, side, angle] of [
        ['entry', -26, 1],
        ['lip', -3, 1, 2],
        ['cold', 11, -1],
        ['bay', 54, -1],
        ['steam', 70, -1, 1],
      ]) {
        race.t += 300
        for (const [j, car] of race.cars.entries()) {
          car.x = 0.623 * side * f.sign
          car.s = f.entry + s + j * 46
          car.heading = 0
          car.flight = 0
          car.pitch = 0
          car.vx = 0
        }
        await snap(key + i, angle)
      }
    }
    // Recover the road frame at each vertex: a reintroduced stanchion or
    // a discontinuous upper surface would jut through one of the tyres.
    const upper = inspection.getObjectByName('Aurora • launch lanes').geometry.attributes.position
    const bounds = Array.from(forks, () => ({ deck: 0, band: 0, channel: 0 }))
    const vertex = inspection.position.clone()
    for (let i = 0; i < upper.count; i++) {
      vertex.fromBufferAttribute(upper, i)
      let s = -vertex.z
      if (!forks.some((f) => s > f.entry - 3 && s < f.entry + lip + 3)) continue
      const q = vertex.clone()
      for (let n = 0; n < 4; n++) {
        q.copy(vertex).applyMatrix4(roadFrame(race, s).invert())
        s -= q.z
      }
      for (const [idx, f] of forks.entries()) {
        const d = s - f.entry,
          x = q.x * f.sign
        if (d < -0.002 || d > lip + 0.002) continue
        const region = x > 1.615 ? 'deck' : x < -1.615 ? 'channel' : 'band'
        bounds[idx][region] = Math.max(bounds[idx][region], q.y - (region === 'deck' ? d * grade : 0))
      }
    }
    const wire = fields.geometry.instanceCount
    view.dispose()
    sim.dispose?.()
    return { hit, measures, dry, wire, bounds }
  })
  console.log({ hit, wire, dry, bounds, measures })
  for (const surface of bounds)
    for (const height of Object.values(surface))
      assert.ok(height > 0.012 && height < 0.06, 'launch lane height ' + height)
  assert.deepEqual(err, [])
  assert.ok(dry)
  assert.ok(measures.wave[2] > 0.16)
  assert.equal(measures.hit[0], 0)
  assert.equal(measures.recover[0], 13)
  assert.equal(measures.clear[0], 28)
  assert.deepEqual(measures.near, measures.rewind)
} finally {
  if (err.length) console.error(err[0])
  await browser.close()
  await app.close()
}
