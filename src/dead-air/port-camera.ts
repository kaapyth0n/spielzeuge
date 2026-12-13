import type { PerspectiveCamera } from 'three'
import { blocks, clamp, mix, obstacles, props, tunnel } from './port'
import type { Tide } from './tide'

// Don't pull the lens forward when a bench or road marking passes below it.
// Leave a little room for the corners of the near plane.
const solids = obstacles.filter((_, i) => {
  if (i < blocks.length || i >= blocks.length + props.length) return true
  return !['bench', 'crate'].includes(props[i - blocks.length].kind)
})
function clear(x: number, z: number, below: boolean) {
  if (below) return tunnel(x, z, 0.245)
  for (const o of solids) {
    if (Math.abs(x - o.x) < o.a + 0.2 && Math.abs(z - o.z) < o.b + 0.2) return false
  }
  return true
}
export function cameraRig(camera: PerspectiveCamera, reduced: boolean) {
  let zoom = 4.2,
    last = -5,
    x = 0,
    z = 0,
    roll = 0,
    ride = 0,
    lane = 0,
    inertia = 0,
    rise = 0,
    bank = 0
  return function follow(game: Tide, pitch: number, dt: number) {
    const { p } = game
    const reset = p.clock < last || p.clock - last > 0.35 || (x - p.x) ** 2 + (z - p.z) ** 2 > 9
    x = p.x
    z = p.z
    last = p.clock
    const damp = (a: number, b: number, rate: number) => (reset ? b : mix(a, b, 1 - Math.exp(-dt * rate)))
    const s = Math.sin(p.bearing),
      c = Math.cos(p.bearing)
    const portrait = camera.aspect < 1
    const sprint = game.sprint && !reduced
    ride = damp(ride, +p.ride, 5.75)
    const stride = reduced ? 0 : Math.min(1, game.speed / 6)
    const sway = (1 - ride) * stride
    const kick = reduced ? 0 : Math.sin(p.clock * 52) * game.impact * 0.14
    roll = damp(roll, reduced ? 0 : -game.lean * 0.087, 7)
    bank = damp(bank, reduced ? 0 : clamp((c * game.vx + s * game.vz) * 0.03, -0.35, 0.35), 5)
    inertia = damp(inertia, reduced ? 0 : clamp((s * game.vx - c * game.vz) * 0.047, -0.2, 0.73), 4.6)
    rise = damp(rise, pitch, 19)
    // Keep the avatar just inside the left third when walking. In portrait
    // and when riding the bike, move back towards the centre line.
    const offset = (portrait ? 0.105 : 0.46) * (1 - ride) + bank
    lane = damp(lane, offset, 8)
    const wanted = (portrait ? 4.56 : 4.08) + ride * 0.72 + inertia * 0.73
    let free = wanted
    for (let depth = 0.28; depth <= wanted + 0.12; depth += 0.12) {
      const frac = Math.min(1, depth / wanted)
      if (!clear(x - s * depth + c * lane * frac, z + c * depth + s * lane * frac, p.below)) {
        free = Math.max(0.22, depth - 0.12)
        break
      }
    }
    // Never blend through concrete. Let the spring recover only when the
    // space behind the character opens up again.
    zoom = Math.min(free, damp(zoom, free, free < zoom ? 21 : 4.8))
    const lift = clamp(1 - zoom / 3.5, 0, 1)
    const side = (lane * zoom) / wanted
    const fov = (portrait ? 68 : 55) + ride * 6.5 + inertia * 3 + (sprint ? 3 : 0) + lift * 16
    camera.fov = damp(camera.fov, fov, 10)
    camera.updateProjectionMatrix()
    const bounce = Math.sin(game.walk * 4.29) * 0.012 * sway
    const y = 1.69 + zoom * (0.115 + rise) + lift * 1.63 + ride * 0.27 + bounce
    camera.position.set(x - s * zoom + c * side, clamp(y + kick, 1.04, p.below ? 4.23 : 7), z + c * zoom + s * side)
    camera.lookAt(
      x + s * 0.87 + c * side * 1.22,
      1.665 - 0.3 * ride + 0.07 * inertia + bounce * 0.42,
      z - c * 0.87 + s * side * 1.22
    )
    camera.rotateZ(roll)
  }
}
