import { PerspectiveCamera } from 'three'
import { blocks, clamp, mix, obstacles, props, turn } from './port'
import type { Shift } from './surge-sim'
import type { Runner, Surge } from './surge-model'

const walls = obstacles.slice(0, blocks.length)
const stalls = props.flatMap((p, i) =>
  ['stall', 'sign', 'vending', 'tank', 'antenna'].includes(p.kind) ? [obstacles[blocks.length + i]] : []
)
const eaves = blocks.map((b) => ({ x: b.x, z: b.z + (b.d * 0.5 + 0.97) * Math.cos(b.yaw), a: b.w * 0.52, b: 1.04 }))

// Limit the boom with a ray against the actual facade. Marching in small
// steps is both more expensive in three views and unreliable in alleys.
function stop(o: (typeof walls)[number], x: number, z: number, dx: number, dz: number, margin: number) {
  const a = o.a + margin,
    b = o.b + margin
  const u = (o.x - x) / dx,
    v = (o.z - z) / dz
  const w = Math.abs(a / dx),
    h = Math.abs(b / dz)
  const near = Math.max(u - w, v - h),
    far = Math.min(u + w, v + h)
  return far >= 0 && far >= near ? Math.max(0.195, near - 0.083) : Infinity
}
function roof(x: number, z: number) {
  for (const a of eaves) if (Math.abs(a.x - x) < a.a && Math.abs(a.z - z) < a.b) return true
  return false
}

export function followRunner(reduced: boolean) {
  const camera = new PerspectiveCamera(60, 1, 0.045, 167)
  camera.layers.enable(2)
  let previous = -1,
    zoom = 4.16,
    side = 0.42,
    tilt = 0,
    roll = 0,
    action = 0,
    perch = 0,
    oldBearing = 0,
    lastX = 0,
    lastZ = 0,
    lastAspect = 0
  let boarded = false,
    rideYaw = 0,
    boom = 9
  function pose(s: Surge, p: Runner, aspect: number) {
    const t = s.clock,
      elapsed = t - previous
    const reset =
      previous < 0 ||
      elapsed < 0 ||
      elapsed > 0.3 ||
      Math.hypot(p.x - lastX, p.z - lastZ) > 4 ||
      Math.abs(lastAspect - aspect) > 0.15 ||
      boarded !== !!p.voted
    const dt = clamp(elapsed, 0, 0.09)
    const damp = (a: number, b: number, k: number) => (reset ? b : mix(a, b, 1 - Math.exp(-dt * k)))
    const lean = clamp(
      Math.atan2(Math.sin(p.bearing - oldBearing), Math.cos(p.bearing - oldBearing)) / Math.max(0.005, dt),
      -3.1,
      3.1
    )
    oldBearing = p.bearing
    previous = t
    lastX = p.x
    lastZ = p.z
    lastAspect = aspect
    const narrow = clamp((1.37 - aspect) * 1.23, 0, 1)
    boarded = !!p.voted
    // Keep an eye on stragglers from a second, wider chase rig once the
    // local player has boarded. Pull in at a corner or under the monorail.
    if (boarded) {
      const b = s.bus
      const waiting = clamp(b.dwell * 0.54, 0, 1)
      const orbit = reduced ? 0 : waiting * (0.51 + 0.08 * Math.sin(t * 0.56))
      const progress = reduced ? 0 : clamp(((s as Partial<Shift>).departure ?? 0) / 150, 0, 1)
      const part = progress * progress * (3 - 2 * progress)
      const yaw = b.yaw + (p.id === 1 ? 1 : -1) * (0.177 + orbit + part * 0.81) * (1 - narrow * 0.69)
      rideYaw = reset ? yaw : turn(rideYaw, yaw, 1 - Math.exp(-dt * 5.7))
      const dx = -Math.sin(rideYaw) || 0.00001,
        dz = -Math.cos(rideYaw) || 0.00001
      let radius = 9.31 + part * 2.35 + narrow * 0.77 + waiting * 0.39
      for (const o of walls) radius = Math.min(radius, stop(o, b.x, b.z, dx, dz, 0.85))
      radius = Math.max(4.34, radius)
      boom = Math.min(radius, damp(boom, radius, 3.8))
      const up = clamp((8.4 - boom) * 0.43, 0, 1)
      camera.position.set(b.x + dx * boom, 4.35 + up * 2.35 + part * 1.54, b.z + dz * boom)
      camera.aspect = aspect
      camera.fov = 52.7 + 14.1 * narrow + up * 17.6
      camera.updateProjectionMatrix()
      camera.lookAt(b.x - dx * 0.29, 1.66, b.z - dz * 0.29)
      camera.updateMatrixWorld()
      return camera
    }
    const down = p.down > 0
    const dash = reduced ? 0 : Math.min(1, p.rush * 4)
    action = damp(action, dash, 15)
    const fast = clamp((p.speed - 3.6) * 0.19, 0, 1)
    const motion = clamp(p.speed * 0.17, 0, 1)
    const hurt = reduced ? 0 : Math.min(1, p.hurt * 2) ** 3
    const forwardX = Math.sin(p.bearing),
      forwardZ = Math.cos(p.bearing)
    const drift = reduced || reset ? 0 : lean * 0.039
    const length = 4.36 + narrow * 0.47 + fast * 0.32 + action * 0.32 + (down ? 0.39 : 0)
    side = damp(side, down ? 0 : mix(0.42, 0.083, narrow) + drift, 8.3)
    const ux = -forwardX - (forwardZ * side) / length,
      uz = -forwardZ + (forwardX * side) / length
    const dx = Math.abs(ux) < 0.00001 ? 0.00001 : ux,
      dz = Math.abs(uz) < 0.00001 ? 0.00001 : uz
    let free = length
    for (const o of walls) free = Math.min(free, stop(o, p.x, p.z, dx, dz, 0.107))
    for (const o of stalls) free = Math.min(free, stop(o, p.x, p.z, dx, dz, 0.093))
    const bus = s.bus
    // A close fly-by should show the player at the kerb, even if the body
    // of the bus passes directly between character and lens.
    const bx = bus.x - p.x,
      bz = bus.z - p.z,
      co = Math.cos(bus.yaw),
      sn = Math.sin(bus.yaw)
    const body = stop(
      { x: 0, z: 0, a: 1.24, b: 3.72 },
      -co * bx + sn * bz,
      -sn * bx - co * bz,
      co * dx - sn * dz || 0.00001,
      sn * dx + co * dz || 0.00001,
      0.08
    )
    const pass = body < length && Math.abs(bx) < 10 && Math.abs(bz) < 10
    perch = damp(perch, pass ? 1 : 0, 13)
    // At arm's length, switching to an overhead view loses sight of the
    // escape route. The matching cutaway in lightBlocks lets the last two
    // metres of the boom pass through the wall behind the player instead.
    free = Math.max(2.07, free)
    zoom = Math.min(free, damp(zoom, free, 4.9))
    const lift = clamp(1 - zoom / 3.64, 0, 1)
    const shoulder = (side * zoom) / length
    const cx = p.x + ux * zoom,
      cz = p.z + uz * zoom
    let height = 2.675 + 0.27 * narrow + lift * 1.1 + 0.36 * fast + perch * 2.35 + (down ? 1.18 : 0)
    if (height > 2.66 && (roof(cx, cz) || roof(p.x, p.z))) height = 2.66
    const kick = reduced ? 0 : motion * Math.sin(t * 16.49) * 0.013 + hurt * 0.059 * Math.sin(t * 69)
    tilt = damp(tilt, height, 12)
    if (height <= 2.66) tilt = Math.min(tilt, height)
    camera.position.set(cx, tilt + kick, cz)
    camera.aspect = aspect
    camera.fov = damp(camera.fov, 58.4 + narrow * 13.7 + lift * 17 + 2.6 * fast + action * 5.2 + perch * 4.8, 11)
    camera.updateProjectionMatrix()
    const ahead = 1.84 + 0.63 * fast - 1.42 * lift
    const aim = 1.373 - 0.92 * lift - 0.47 * perch - 0.09 * narrow - (down ? 0.75 : 0)
    camera.lookAt(
      p.x + forwardX * ahead - forwardZ * shoulder * 1.2,
      aim + kick * 0.22,
      p.z + forwardZ * ahead + forwardX * shoulder * 1.2
    )
    roll = damp(roll, drift * 0.224, 7)
    if (!reduced) camera.rotateZ(roll + 0.017 * hurt * Math.cos(t * 42))
    camera.updateMatrixWorld()
    return camera
  }
  return { camera, pose }
}
