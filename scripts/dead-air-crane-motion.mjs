import { createServer } from 'vite'
import { PerspectiveCamera, Quaternion, Vector3, Matrix4 } from 'three'
import { pilot } from './dead-air-races.mjs'
import assert from 'node:assert/strict'
// SEEDS='42 40777588 18582192' node scripts/dead-air-crane-motion.mjs
// Test car-space clipping independently of the GPU: the rig must keep
// the driver's car on screen and the lens out of every other body.
const app = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  logLevel: 'error',
  server: { middlewareMode: true, ws: false, watch: null, hmr: false },
})
const load = (n) => app.ssrLoadModule('/src/dead-air/' + n + '.ts')
const { races } = await load('races'),
  { roadFrame } = await load('viaduct-course'),
  { viaductCamera } = await load('viaduct-camera'),
  { carAngle } = await load('race-tyres')
const { runningGear } = await load('interceptor-ride'),
  { friction } = await load('race-friction')
const { Kit } = await load('viaduct-kit')
let vertices = 0
// Recover the nearest track station in the local tangent frame, including
// banking, so a flag post cannot quietly move into a car's clearance.

const keys = [
  ['viaduct-deck', 'deck'],
  ['viaduct-tunnels', 'tunnels'],
  ['viaduct-festival', 'gallery'],
  ['viaduct-blocks', 'quarter'],
  ['viaduct-harbor', 'port'],
]
const station = new Vector3()
for (const [id, method] of keys) {
  const draw = (await load(id))[method]
  const test = []
  let all = 0
  for (const seed of [42, 40777588]) {
    const game = races('drive', { count: 3, level: 0, power: 1, hero: 0, seed, fx: () => {} })
    const { race } = game
    const k = new Kit(race),
      m = new Kit(race)
    if (method === 'quarter') draw(k, false)
    else draw(k, m, false)
    const geo = k.finish().geo,
      pos = geo.attributes.position
    const point = new Vector3()
    for (let i = 0; i < pos.count; i++) {
      point.fromBufferAttribute(pos, i)
      if (point.y > 11 || point.y < -8) continue
      let s = -point.z
      if (Math.abs(point.x - 6.3 * race.course(s)) > 9) continue
      for (let j = 0; j < 4; j++) {
        station.copy(point).applyMatrix4(roadFrame(race, s).invert())
        s -= station.z
      }
      if (s < -13 || s > race.finish + 246) continue
      all++
      const x = Math.abs(station.x),
        y = station.y
      if (x < 6.692 && y > 0.021 && y < 2.34) test.push([x, y, s, i])
    }
    geo.dispose()
    game.dispose?.()
  }
  vertices += all
  assert.deepEqual(test.slice(0, 4), [], method + ' static intrusion')
}
await app.close()

const round = (n) => +n.toFixed(3)
const Y = new Vector3(0, 1, 0),
  X = new Vector3(1, 0, 0)
const q = new Quaternion(),
  pitch = new Quaternion(),
  eye = new Vector3(),
  target = new Vector3(),
  point = new Vector3()
const worst = {},
  totals = {}
const screen = new Vector3()
const blind = {}
const mirror = new PerspectiveCamera(26, 3.8, 0.17, 650)
let mirrors = 0
function overlaps(a, b, low, high) {
  const d = b - a
  if (Math.abs(d) < 1e-5) return a < low || a > high ? [1, 0] : [0, 1]
  return d > 0 ? [(low - a) / d, (high - a) / d] : [(high - a) / d, (low - a) / d]
}
function occludes(eye, aim) {
  const [x0, x1] = overlaps(eye.x, aim.x, -1.15, 1.15)
  const [y0, y1] = overlaps(eye.y, aim.y, 0.06, 1.26)
  const [z0, z1] = overlaps(eye.z, aim.z, -3.47, 1.09)
  return Math.max(0.02, x0, y0, z0) <= Math.min(0.96, x1, y1, z1)
}
let failures = 0,
  unsafe = 0,
  frames = 0,
  tests = 0,
  obscured = 0
function volume(race, p) {
  const base = roadFrame(race, p.s)
  q.setFromRotationMatrix(base)
    .multiply(pitch.setFromAxisAngle(Y, -carAngle(p)))
    .multiply(pitch.setFromAxisAngle(X, p.pitch))
  const pos = new Vector3(p.x * 6.3, p.flight, 0).applyMatrix4(base)
  const world = new Matrix4().compose(pos, q, new Vector3(1, 1, 1))
  return { p, world, inverse: world.clone().invert() }
}
for (const seed of (process.env.SEEDS || '42 40777588').split(' ').map(Number)) {
  const n = seed === 42 ? 1 : 3
  const game = races('drive', { count: n, level: 0, power: 1, hero: 0, seed, fx: () => {} })
  const { race } = game
  const gear = Array.from({ length: n }, () => runningGear(false))
  const slots = [
    [0, 0],
    [1, 0],
    [2, 0],
    [3, 0],
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [-1, 0],
  ].map(([driving, shot]) => ({
    rig: viaductCamera(race, driving === -1),
    driving: Math.max(0, driving),
    shot,
    key: shot ? 'v' + shot : driving === -1 ? 'safe' : 'p' + driving,
    cams: Array.from({ length: n }, () => new PerspectiveCamera(55, 16 / (9 * n), 0.11, 650)),
  }))
  let keys = Array(n).fill(0)
  for (let tick = -120; tick < 5100 && !game.result; tick++) {
    if (tick >= 0) {
      for (let i = 0; i < n; i++) if (!(tick % (7 + i * 2))) keys[i] = pilot(game, i)
      game.tick(keys)
    }
    const boxes = race.cars.map((p) => volume(race, p))
    for (let id = 0; id < n; id++) {
      const { p, world } = boxes[id]
      const base = roadFrame(race, p.s)
      const frame = base.clone().invert()
      const ride = gear[id].advance(p, race.t, friction(p, race.t))
      for (const { rig, shot, driving, key, cams } of slots) {
        const cam = cams[id]
        const state = rig.follow(cam, p, Math.max(0, -tick), n, shot, driving, ride)
        if (state.inside) {
          rig.rear(mirror, p)
          mirrors++
        }
        cam.updateMatrixWorld(true)
        frames++
        const prev = cam.userData
        const where = (axis) => [seed, tick, id, Math.round(p.s), axis]
        const audit = (field, k) => {
          const item = (worst[key] ??= {})
          if (!item[field] || k > item[field].value) item[field] = { value: round(k), at: where(field) }
        }
        eye.copy(cam.position).applyMatrix4(frame)
        assert.ok(Number.isFinite(eye.x + eye.y + eye.z + cam.fov), key + ' ' + where('finite'))
        if (prev.q && state.finish === prev.finish) {
          audit('yaw', (prev.q.angleTo(cam.quaternion) * 180) / Math.PI)
          audit('fov', Math.abs(prev.fov - cam.fov))
          audit('height', Math.abs(eye.y - prev.height))
        }
        prev.q = cam.quaternion.clone()
        prev.height = eye.y
        prev.finish = state.finish
        prev.fov = cam.fov
        const local = eye.x
        if (Math.abs(local) > 6.49 || eye.y < 0.46) {
          if (unsafe++ < 4) console.log('outside', key, where('camera'), eye.toArray())
        }
        target.set(0, 0.84, -1.3).applyMatrix4(world).project(cam)
        if (!state.inside && driving !== 3) {
          audit('side', Math.abs(target.x))
          audit('down', target.y < -1 ? -target.y : 0)
          if (Math.abs(target.x) > 0.88 || Math.abs(target.y) > 0.94) {
            if (obscured++ < 5) console.log('occluded', key, where('projection'), target.toArray())
          }
        }
        for (const box of boxes) {
          if (box.p.id === id || Math.abs(box.p.s - p.s) > 16) continue
          if (state.inside) {
            const { x, y, z } = point.copy(mirror.position).applyMatrix4(box.inverse)
            if (Math.abs(x) < 1.49 && y < 1.78 && y > -0.13 && z > -3.95 && z < 1.36) {
              if (failures++ < 5) console.log('mirror', key, where('mirror'), box.p.id, point.toArray())
            }
          }
          const { x, y, z } = point.copy(cam.position).applyMatrix4(box.inverse)
          tests++
          if (!state.inside && driving !== 3) {
            screen.set(0, 0.92, -1.3).applyMatrix4(world).applyMatrix4(box.inverse)
            if (occludes(point, screen)) {
              if (!blind[key]) console.log('blocked', key, where('ahead'), box.p.id, point.toArray().map(round))
              blind[key] = (blind[key] ?? 0) + 1
            }
          }
          if (Math.abs(x) < 1.49 && y < 1.78 && y > -0.13 && z > -3.95 && z < 1.36) {
            const f = (totals[key] ??= { fail: 0 })
            f.fail++
            if (failures++ < 5) console.log('inside', key, where('lens'), box.p.id, point.toArray())
          }
        }
      }
    }
  }
  game.dispose?.()
}
if (process.env.VERBOSE) console.log(JSON.stringify(worst))
console.table(
  Object.fromEntries(
    Object.entries(worst).map(([k, v]) => [
      k,
      Object.fromEntries(Object.entries(v).map(([n, row]) => [n, row.value + ' @ ' + row.at[1]])),
    ])
  )
)
console.log({ failures, unsafe, frames, vertices, tests, obscured, totals, blind, mirrors })
assert.deepEqual(blind, {})
assert.equal(failures + unsafe + obscured, 0)
assert.ok(mirrors > 0 && frames > 0 && vertices > 0)
assert.equal(worst.safe.fov.value, 0)
