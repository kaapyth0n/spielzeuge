import { createServer } from 'vite'
import { PerspectiveCamera, Vector3 } from 'three'
import assert from 'node:assert/strict'
const server = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: { middlewareMode: true, ws: false, watch: null, hmr: false },
})
const load = (f) => server.ssrLoadModule('/src/dead-air/' + f + '.ts')
const { Tide, fresh } = await load('tide')
const { cameraRig } = await load('port-camera')
const { roofs } = await load('loft-plan')
const { tunnel } = await load('port')
await server.close()
const test = (place, aspect, reduced) => {
  const mode = place + ' ' + aspect.toFixed(2) + (reduced ? ' reduced' : '')
  const p = Object.assign(fresh(), { clock: 60 })
  if (place === 'metro') Object.assign(p, { below: true, x: 0, z: 0 })
  if (place === 'roof') {
    const roof = roofs[10]
    Object.assign(p.loft, { deck: roof.id, x: roof.x, z: roof.z })
  }
  if (place === 'bike') p.ride = true
  const g = new Tide(p, { gear: [0, 0, 0], hero: 0, cash: 0, xp: 0, relations: Array(6).fill(0) }, () => {})
  assert.equal(g.loft.active, place === 'roof')
  g.cameraFree = 1
  const eye = new PerspectiveCamera(55, aspect, 0.05, 214),
    point = new Vector3()
  const follow = cameraRig(eye, reduced)
  let samples = 0,
    minTilt = 90,
    maxTilt = -90
  function shot(bearing, scale, pitch, reset) {
    p.clock += reset ? 0.5 : 1 / 60
    p.bearing = bearing
    g.cameraDistance = scale
    follow(g, pitch, 1 / 60)
    eye.updateMatrixWorld()
    if (p.below) assert.ok(tunnel(eye.position.x, eye.position.z, 0.08))
    const project = (h) => point.set(p.x, g.leap.y + h, p.z).project(eye)
    for (const height of [0, 1.3, 2.02]) {
      const { x, y, z } = project(height)
      assert.ok(
        Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) < 1,
        mode + ' cropped at ' + JSON.stringify({ height, bearing, scale, pitch, x, y, z })
      )
    }
    assert.equal(p.bearing, bearing)
    const tilt = (Math.asin(eye.getWorldDirection(point).y) * 180) / Math.PI
    minTilt = Math.min(minTilt, tilt)
    maxTilt = Math.max(maxTilt, tilt)
    samples++
    return tilt
  }
  const radii = []
  for (const factor of [0.75, 1, 1.62]) {
    shot(0, factor, 0, true)
    radii.push(Math.hypot(eye.position.x - p.x, eye.position.z - p.z))
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2
      const low = shot(a, factor, 1.32, true),
        neutral = shot(a, factor, 0, true),
        high = shot(a, factor, -0.56, true)
      assert.ok(high >= neutral - 0.01 && neutral >= low - 0.01, mode + ' reversed pitch')
    }
  }
  assert.ok(radii[0] < radii[1] && radii[1] < radii[2], mode + ' ignored pinch ' + radii.join(','))
  // Ten seconds of simultaneous orbit, elevation and zoom at 60 fps.
  for (let j = 0; j < 600; j++) {
    const a = j / 60
    shot(a * 2.15, 1.185 + 0.435 * Math.cos(a * 2.53), 0.38 + 0.94 * Math.sin(a * 3.1), false)
  }
  assert.ok(minTilt < -39 && maxTilt > 10, mode + ' vertical travel lost')
  return samples
}
for (const place of ['dock', 'metro', 'roof', 'bike']) {
  let samples = 0
  for (const reduced of [false, true])
    for (const aspect of [844 / 390, 390 / 844, 568 / 320, 320 / 568]) samples += test(place, aspect, reduced)
  console.log(place, samples, 'views · orbit, pitch, zoom and framing passed')
}
