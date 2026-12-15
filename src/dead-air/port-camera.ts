import { stillOnGrid } from './undertow-motion'
import type { PerspectiveCamera } from 'three'
import { release } from './quay-types'
import { buoy } from './port-leap'
import { loftCamera } from './loft-view-camera'
import { blocks, clamp, lineOfSight, mix, obstacles, props, tunnel, type Point } from './port'
import { installSite } from './street-work'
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
function ease(x: number, lo: number, hi: number) {
  const u = clamp((x - lo) / (hi - lo), 0, 1)
  return u * u * (3 - 2 * u)
}
// Keep the entire shoulder move away from corners. A lamp or the nose
// of a parked car can otherwise force the follow spring forward in one tick.
function inspectRail(p: Point, s: number, c: number, lane: number, distance: number, width: number, zoom: number) {
  if (zoom < 2.8) return 0
  const nearby = solids.filter((o) => Math.abs(p.x - o.x) < o.a + 5.4 && Math.abs(p.z - o.z) < o.b + 5.4)
  for (let i = 1; i <= 9; i++) {
    const u = i / 9
    const to = mix(lane, width, u),
      depth = mix(distance, distance - 1.08, Math.sqrt(u))
    for (let d = 0.28; d <= Math.min(zoom, depth) + 0.05; d += 0.12) {
      const offset = to * Math.min(1, d / depth)
      const x = p.x - s * d + c * offset,
        z = p.z + c * d + s * offset
      if (nearby.some((o) => Math.abs(x - o.x) < o.a + 0.28 && Math.abs(z - o.z) < o.b + 0.28)) return (i - 1) / 9
    }
  }
  return 1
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
    service = 0,
    stagger = 0,
    bank = 0,
    meet = 0,
    pair = 0,
    overlap = 0,
    escort = 0,
    close = 0,
    stopped = 0,
    study = 0,
    observe = 0,
    flank = 1,
    setup = -1,
    room = 0,
    shoulder = 1,
    opening = 0,
    start = true
  return function follow(game: Tide, pitch: number, dt: number, neighbour?: Point) {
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
    const finish = main.outcome
    const ageing = finish?.elapsed ?? 0
    const street =
      !reduced && finish?.kind === 'win' && finish.pack !== 3
        ? ease(ageing, 0.06, 0.69) * (1 - ease(ageing, 1.08, 1.65))
        : 0
    const machine = finish?.pack === 3 && finish.kind === 'win'
    const hold = finish ? (finish.recovered ? 0 : 1 - ease(ageing, finish.duration - 0.72, finish.duration)) : 0
    const skyline = !p.below && p.z >= 8 && p.z <= 29 && Math.abs(p.x + 22) < 12 && c > 0.7
    // Keep a clean view of the working dredger when the controls return.
    // Walking, looking away or touching the camera releases this framing.
    const facing = Math.cos(p.bearing - Math.atan2(-22 - p.x, p.z))
    const admire =
      skyline && !p.ride && !game.loft.active && (machine || main.boss.phase === 'rest') && !game.cameraFree
    const linger = admire
      ? ease(facing, 0.887, 0.989) * (1 - ease(game.speed, 0.1, 2.1)) * (1 - ease(Math.abs(pitch), 0.045, 0.17))
      : 0
    service = damp(service, linger * (1 - hold), machine ? 19 : 5.7)
    const reveal = clamp((machine ? ease(ageing, 0.1, reduced ? 0.54 : 0.94) * hold : 0) + 0.93 * service, 0, 1)
    const boom = machine && !reduced ? Math.max(0, ageing - release.blast) : 0
    const pressure = boom ? Math.sin(boom * 32) * Math.exp(-boom * 6) : 0
    const action = main.active || !!(hold && !finish?.recovered)
    brawl = damp(brawl, main.active ? 1 : Math.min(1, hold + 0.52 * service), 5.2)
    const boss = action && main.pack === 3
    const wake = boss && main.boss.phase === 'wake'
    giant = damp(giant, boss ? (wake ? 1 : 0.72) : skyline ? 0.78 : 0, 3.8)
    flight = damp(flight, game.loft.active ? 0 : Math.max(0, airborne.y), airborne.air ? 6.6 : 11.2)
    crossing = damp(crossing, nearWater ? 1 : 0, 4)
    const blow = game.events.findLast(
      (e) => e.kind === 'slam' || e.kind === 'hit' || e.kind === 'hurt' || e.kind === 'parry'
    )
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
    // Keep the leader visible over the first row of passengers. Ease back
    // to the player's own sightline as soon as they orbit or change pitch.
    const leading = p.escort >= 0 && !p.ride && !action && !finish && !game.cameraFree && !game.loft.active
    // The two walkers trade sides while rounding corners. Frame their
    // midpoint in screen space, never by changing the player's bearing.
    // Release the shared frame on a manual look or when leaving one behind.
    const partner = p.out >= 0 && !action && !finish && !game.cameraFree && !game.loft.active ? game.tail : undefined
    const sideBySide = partner ? (partner.x - x) * c + (partner.z - z) * s : 0
    const together = partner ? (1 - ease(game.range, 2.25, 3.9)) * (1 - ease(Math.abs(pitch), 0.025, 0.18)) : 0
    pair = damp(pair, together, 6.8)
    overlap = damp(overlap, reduced ? 0 : together * (1 - ease(Math.abs(sideBySide), 0.1, 1.04)), 5.2)
    // Keep the avatar just inside the left third when walking. In portrait
    // and when riding the bike, move back towards the centre line.
    // On a direct walk-up the back of the player can cover the entire
    // person ahead. Make a little space over the clearest shoulder. Manual
    // look or a turn away immediately eases control back to the walker.
    let social = 0,
      nearby = 0
    if (neighbour && !game.cameraFree && !reduced && !action && !together) {
      const dx = neighbour.x - x,
        dz = neighbour.z - z
      const forward = dx * s - dz * c,
        right = dx * c + dz * s
      const d = Math.hypot(dx, dz)
      social =
        (1 - ease(d, 3.64, 6.85)) *
        ease(forward, 0.37, 1) *
        (1 - ease(Math.abs(right), 0.24, 0.91)) *
        (1 - ease(Math.abs(pitch), 0.045, 0.185))
      nearby = social * (1 - ease(d, 1.42, 3.52))
      if (meet < 0.12 || reset) {
        shoulder = right < -0.12 ? -1 : 1
        // At the market a vendor's canopy can occupy one shoulder. Choose
        // the open side before easing out of a manual camera turn.
        if (social > 0.18 && Math.abs(right) < 0.24 && game.speed < 0.085 && zoom > 2.8) {
          const width = portrait ? 1.44 : 1.75,
            depth = portrait ? 4.56 : 4.08
          if (
            inspectRail(p, s, c, lane, depth, shoulder * width, zoom) < 0.52 &&
            inspectRail(p, s, c, lane, depth, -shoulder * width, zoom) > 0.78
          )
            shoulder *= -1
        }
      }
    }
    close = damp(close, nearby, 7.88)
    meet = damp(meet, social, social > meet ? 7.46 : 4.7)
    // A waist-high kit directly under the reticle disappears behind the
    // player's back. Only offer the view after a deliberate stop and after
    // manual yaw has been released. Never change movement or aim direction.
    const calm =
      p.fitted &&
      !p.ride &&
      !p.below &&
      !reduced &&
      !action &&
      !finish &&
      !airborne.air &&
      !game.loft.active &&
      !game.cameraFree &&
      game.speed < 0.085 &&
      Math.abs(pitch) < 0.11
    stopped = calm ? (reset ? 0 : stopped) + dt : 0
    let inspect = 0,
      selected = -1
    const width = portrait ? 1.23 : 1.53
    if (stopped > 0.16) {
      for (let id = 0; id < 4; id++) {
        const station = installSite(p, id)
        if (!station) continue
        const dx = station.x - x,
          dz = station.z - z
        const reach = dx * s - dz * c,
          right = dx * c + dz * s
        if (reach < 0.75 || reach > 5.85 || Math.abs(right) > Math.min(0.94, reach * 0.32) || !lineOfSight(p, station))
          continue
        inspect = ease(stopped, 0.16, 0.68) * (1 - ease(reach, 4.55, 5.85)) * (1 - ease(Math.abs(right), 0.32, 0.94))
        selected = id
        if (setup !== id || reset) {
          const worker = neighbour ? (neighbour.x - x) * c + (neighbour.z - z) * s : 0
          // Put the worker and equipment on the same side of the player's silhouette.
          flank =
            meet > 0.35 ? shoulder : Math.sign(Math.abs(right) > 0.32 ? right : Math.abs(worker) > 0.25 ? worker : 1)
          room = inspectRail(p, s, c, lane, portrait ? 4.56 : 4.08, flank * width, zoom)
        }
        break
      }
    }
    observe = damp(observe, inspect, 3.8)
    setup = selected
    inspect *= room < 0.62 ? 0 : room
    study = damp(study, inspect, inspect > study ? 3.2 : 7.7)
    // The first drain lies behind the player's shoulders in a centred view.
    // Compose once at spawn. Never pan to a clue or reacquire it from a walker.
    if (reset) start = p.clock < 1.32
    if (start && !stillOnGrid(game, pitch)) start = false
    opening = damp(opening, start ? 1 : 0, reduced ? 11 : 5.7)
    const base = mix(portrait ? 0.105 : 0.46, portrait ? 1.18 : 1.37, opening) * (1 - ride) * (1 - 0.8 * brawl)
    const address = mix(base, shoulder * (portrait ? 1.44 : 1.75), meet)
    const offset = mix(address, flank * width, study) + bank + reveal * (portrait ? 0.42 : 1.35)
    const shared = mix(clamp(sideBySide * 0.43, -0.74, 0.74), portrait ? 1.33 : 1.6, overlap)
    lane = damp(lane, mix(offset, shared, pair), 8)
    // Change the length of the boom *before* testing it against the scene.
    // Contract its horizontal projection when looking down over the street.
    const overhead = ease(rise, 0.62, 1.32)
    const skylineView = ease(-rise, 0.17, 0.56) * (1 - brawl) * (1 - reveal)
    const framing = mix(game.cameraDistance, 1, Math.max(reveal, brawl))
    const wanted =
      ((portrait ? 4.56 : 4.08) -
        Math.max(meet * 0.81, study * 1.08) +
        pair * (portrait ? 0.48 : 0.16) +
        ride * 0.72 +
        inertia * 0.73 +
        brawl * (portrait ? 3.5 : 2.55) +
        crossing * 0.79 -
        giant * 0.08 -
        street * (portrait ? 1.03 : 1.55) +
        reveal * (portrait ? 0.13 : 0.63)) *
      framing *
      (1 - overhead * (p.below ? 0.36 : 0.2))
    const signal = !p.below && p.fitted ? installSite(p, 0) : undefined
    let free = wanted
    let covered = (leading || pair > 0.2) && !p.below && awning(x, z)
    for (let depth = 0.28; depth <= wanted + 0.12; depth += 0.12) {
      const frac = Math.min(1, depth / wanted)
      const u = x - s * depth + c * lane * frac,
        v = z + c * depth + s * lane * frac
      if ((leading || pair > 0.2) && !p.below && awning(u, v)) covered = true
      // Extended canopies start above the regular follow camera. A raised
      // combat camera has to respect their footprint as well as the wall.
      if (
        (signal && Math.abs(signal.x - u) < 0.48 && Math.abs(signal.z - v) < 0.35) ||
        !clear(u, v, p.below) ||
        (!p.below && (brawl > 0.18 || close > 0.42) && depth > 1.08 && awning(u, v))
      ) {
        free = Math.max(0.22, depth - 0.12)
        break
      }
    }
    // Never blend through concrete. Let the spring recover only when the
    // space behind the character opens up again.
    zoom = Math.min(free, damp(zoom, free, free < zoom ? 21 : 4.8))
    const liftTarget = leading && !covered ? ease(game.range, 0.28, 1.37) * (1 - ease(Math.abs(pitch), 0.02, 0.16)) : 0
    escort = damp(escort, Math.max(liftTarget, covered ? 0 : overlap * 0.77 + pair * 0.12), 4.6)
    const lift = clamp(1 - zoom / 3.5, 0, 1)
    const side = (lane * zoom) / wanted
    const fov =
      (portrait ? 68 : 55) +
      ride * 6.5 +
      inertia * 3 +
      (sprint ? 3 : 0) +
      lift * 16 +
      // At a shallow dead end the feet would push the other face above
      // the frame. Let the lens widen until both fit on a single screen.
      (portrait ? 0 : 22) * ease(lift, 0.24, 0.92) * observe +
      brawl * 10 +
      crossing * 4 +
      giant * 17 +
      brawl * lift * (portrait ? 16 : 5) -
      street * 4
    const range = Math.hypot(p.x + 22, p.z)
    const finaleFov = (portrait ? 91 : 80) + clamp((14 - range) * 1.6, -4, 11) + lift * 9
    camera.fov = damp(camera.fov, mix(fov, finaleFov, reveal) + pressure * 2.98, 10)
    camera.updateProjectionMatrix()
    const bounce = Math.sin(game.walk * 4.29) * 0.012 * sway
    const vibration = stagger * Math.sin(p.clock * 67)
    let y =
      1.69 +
      opening * (portrait ? 0.72 : 0.26) +
      zoom * (0.115 + rise) +
      Math.max(close * (portrait ? 1.12 : 0.45), study * 0.52, escort * (portrait ? 1.94 : 1.49)) * (1 - lift) +
      lift * 1.63 +
      ride * 0.27 +
      bounce +
      flight * 0.79 +
      crossing * 2.7 +
      brawl * (portrait ? 3.68 : 2.63) * (1 - 0.64 * giant) +
      vibration -
      street * 0.94
    y = mix(y, 2.36 + (reduced ? 0 : 0.98 * ease(ageing, 1.37, 3.3) * hold + pressure * 0.19), reveal)
    if (
      !p.below &&
      ((brawl > 0.12 && zoom < 3.6) || close > 0.22) &&
      (awning(x, z) || awning(x - s * zoom + c * side, z + c * zoom + s * side))
    )
      y = Math.min(y, 2.77)
    camera.position.set(
      x - s * zoom + c * side,
      clamp(y + kick, 1.04 - 0.51 * skylineView, p.below ? 4.23 : 9.5),
      z + c * zoom + s * side
    )
    const interest = 0.87 + brawl * 0.68 + 1.23 * crossing
    const cy = camera.position.y
    const look =
      1.665 +
      0.85 * skylineView -
      overhead * 0.32 +
      (portrait ? 0 : opening * 0.074) -
      0.3 * ride +
      0.07 * inertia +
      bounce * 0.42 +
      flight * 0.41 +
      giant * (1.48 + 1.76 * (boss ? (main.active ? 1 : hold) : 0)) -
      0.21 * study -
      0.32 * brawl -
      0.71 * crossing
    // Aim from both angular limits, not the midpoint in metres. The wheel
    // is twenty metres away and the boots almost touch the near plane.
    const floor = Math.atan2(cy - airborne.y, zoom)
    const crown = Math.atan2(cy - 23.56, zoom + range + 1)
    const axis = (floor + crown) * 0.5
    let tilt = mix(Math.atan2(cy - look, zoom + interest), axis, reveal)
    if (!p.ride && !game.loft.active) {
      // The market canopy and metro ceiling shorten the boom. Keep both
      // ends of the silhouette in frame while orbiting at close range.
      const pane = Math.tan((camera.fov * Math.PI) / 360)
      const minTilt =
        floor - Math.atan(pane * (p.below ? 0.88 : 0.76 + 0.12 * reveal - 0.17 * lift * brawl * (1 - reveal)))
      const head = Math.atan2(cy - airborne.y - 2.02, zoom)
      tilt = Math.max(minTilt, Math.min(tilt, head + Math.atan(pane * 0.82)))
    }
    const ahead = zoom + interest
    const aim =
      mix(1.22, portrait ? 0.17 : 0.54, opening) -
      0.65 * reveal -
      Math.max(1.02 * meet, overlap, (portrait ? 0.916 : 1.02) * study)
    camera.lookAt(x + s * interest + c * side * aim, cy - Math.tan(tilt) * ahead, z - c * interest + s * side * aim)
    camera.rotateZ(roll + stagger * Math.cos(p.clock * 83) * 0.113 + pressure * 0.014)
    altitude(game, pitch, dt, reset)
  }
}
