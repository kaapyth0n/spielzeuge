import type { PerspectiveCamera } from 'three'
import { buoy } from './port-leap'
import { loftCamera } from './loft-view-camera'
import { blocks, clamp, mix, obstacles, props, tunnel } from './port'
import type { Tide } from './tide'

// Don't pull the lens forward when a bench or road marking passes below it.
// Leave a little room for the corners of the near plane.
const solids = obstacles.filter((_, i) => {
  if (i < blocks.length || i >= blocks.length + props.length) return true
  return !['bench', 'crate'].includes(props[i - blocks.length].kind)
})
const eaves = blocks.map((b) => ({ x: b.x, z: b.z + (b.d * 0.5 + 0.84) * Math.cos(b.yaw), a: b.w * 0.48, b: 1.04 }))
const awning = (x: number, z: number) =>
  eaves.some((o) => Math.abs(x - o.x) < o.a + 0.16 && Math.abs(z - o.z) < o.b + 0.15)
function clear(x: number, z: number, below: boolean) {
  if (below) return tunnel(x, z, 0.245)
  for (const o of solids) {
    if (Math.abs(x - o.x) < o.a + 0.2 && Math.abs(z - o.z) < o.b + 0.2) return false
  }
  return true
}
export function cameraRig(camera: PerspectiveCamera, reduced: boolean) {
  const altitude = loftCamera(camera, reduced)
  let zoom = 4.2,
    last = -5,
    x = 0,
    z = 0,
    roll = 0,
    ride = 0,
    lane = 0,
    inertia = 0,
    rise = 0,
    brawl = 0,
    flight = 0,
    crossing = 0,
    giant = 0,
    stagger = 0,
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
    const airborne = game.leap
    const main = game.battle
    const nearWater = buoy(p) >= 0 && Math.abs(c) > 0.53 && !p.below && !p.ride
    brawl = damp(brawl, Number(main.active), 5.2)
    const boss = main.active && main.pack === 3
    const wake = boss && main.boss.phase === 'wake'
    const skyline = !p.below && p.z >= 8 && p.z <= 29 && Math.abs(p.x + 22) < 12 && Math.cos(p.bearing) > 0.7
    giant = damp(giant, boss ? (wake ? 1 : 0.72) : skyline ? 0.78 : 0, 3.8)
    flight = damp(flight, game.loft.active ? 0 : Math.max(0, airborne.y), airborne.air ? 6.6 : 11.2)
    crossing = damp(crossing, nearWater ? 1 : 0, 4)
    const blow = game.events.at(-1)
    const shake =
      blow && !reduced
        ? Math.max(0, 1 - (p.clock - blow.time) * 5.5) *
          (blow.kind === 'slam'
            ? 0.18
            : blow.kind === 'hurt'
              ? 0.09
              : blow.kind === 'parry' || blow.kind === 'hit'
                ? 0.042
                : 0)
        : 0
    stagger = damp(stagger, shake, 44)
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
    const offset = (portrait ? 0.105 : 0.46) * (1 - ride) * (1 - 0.8 * brawl) + bank
    lane = damp(lane, offset, 8)
    const wanted =
      (portrait ? 4.56 : 4.08) +
      ride * 0.72 +
      inertia * 0.73 +
      brawl * (portrait ? 3.5 : 2.55) +
      crossing * 0.79 -
      giant * 0.08
    let free = wanted
    for (let depth = 0.28; depth <= wanted + 0.12; depth += 0.12) {
      const frac = Math.min(1, depth / wanted)
      const u = x - s * depth + c * lane * frac,
        v = z + c * depth + s * lane * frac
      // Extended canopies start above the regular follow camera. A raised
      // combat camera has to respect their footprint as well as the wall.
      if (!clear(u, v, p.below) || (!p.below && brawl > 0.18 && depth > 1.08 && awning(u, v))) {
        free = Math.max(0.22, depth - 0.12)
        break
      }
    }
    // Never blend through concrete. Let the spring recover only when the
    // space behind the character opens up again.
    zoom = Math.min(free, damp(zoom, free, free < zoom ? 21 : 4.8))
    const lift = clamp(1 - zoom / 3.5, 0, 1)
    const side = (lane * zoom) / wanted
    const fov =
      (portrait ? 68 : 55) +
      ride * 6.5 +
      inertia * 3 +
      (sprint ? 3 : 0) +
      lift * 16 +
      brawl * 10 +
      crossing * 4 +
      giant * 17
    camera.fov = damp(camera.fov, fov, 10)
    camera.updateProjectionMatrix()
    const bounce = Math.sin(game.walk * 4.29) * 0.012 * sway
    const vibration = stagger * Math.sin(p.clock * 67)
    let y =
      1.69 +
      zoom * (0.115 + rise) +
      lift * 1.63 +
      ride * 0.27 +
      bounce +
      flight * 0.79 +
      crossing * 2.7 +
      brawl * (portrait ? 3.68 : 2.63) * (1 - 0.64 * giant) +
      vibration
    if (
      !p.below &&
      brawl > 0.12 &&
      zoom < 3.6 &&
      (awning(x, z) || awning(x - s * zoom + c * side, z + c * zoom + s * side))
    )
      y = Math.min(y, 2.77)
    camera.position.set(
      x - s * zoom + c * side,
      clamp(y + kick, 1.04, p.below ? 4.23 : 9.5),
      z + c * zoom + s * side
    )
    const interest = 0.87 + brawl * 0.68 + 1.23 * crossing
    camera.lookAt(
      x + s * interest + c * side * 1.22,
      1.665 -
        0.3 * ride +
        0.07 * inertia +
        bounce * 0.42 +
        flight * 0.41 +
        giant * (boss ? 3.24 : 1.48) -
        0.32 * brawl -
        0.71 * crossing,
      z - c * interest + s * side * 1.22
    )
    camera.rotateZ(roll + stagger * Math.cos(p.clock * 83) * 0.113)
    altitude(game, pitch, dt, reset)
  }
}
