import { cupPortrait, studioPair } from './room-sisters'
import { teaService } from './room-porcelain'
import { delivery } from './delivery'
import * as T from 'three'
import { clamp, dist, mix, pt, type Point } from './port'
import { goldCup, prop } from './room-stories'
import { room } from './room-view'
import { roomBoxes, roomSpots, type RoomId } from './room-plan'
import { localPoint, resident, furnishings, studioFrame, waitingForTape } from './port-indoors'
import { createActor, type ActorMood, type ActorPerformance } from './actors'
import { contact } from './port-light'
import { setupShot, type ShotKind } from './port-shot'
import type { Tide } from './tide'

// The simulation pauses during a conversation. A separate local clock keeps
// the actors' breath, eye contact and the framing of a line moving.
export type Take = {
  cab?: number
  walk?: { id: number; answer: -1 | 0 | 1; revisit: boolean; notes: number; beat: number; age: number }
  porcelain?: 'sill' | 'sisters'
  tapeSide?: 'back' | 'play'
  street?: number
  human?: boolean
  reunion?: boolean
  listen?: boolean
  rider?: number
  answer?: number
  site: number
  object?: string
  preview?: number
  text: string
  mood: ActorMood
  elapsed: number
  duration: number
  dt: number
  shot: ShotKind
  bottom: number
}
type Rig = ReturnType<typeof createActor>
function blocked(id: RoomId, x: number, z: number, r = 0.09) {
  if (Math.abs(x) > 6.86 - r || Math.abs(z) > 5.86 - r) return true
  return roomBoxes[id].some((b) => b.h > 1.49 && Math.abs(x - b.x) < b.a + r && Math.abs(z - b.z) < b.b + r)
}
function sight(id: RoomId, a: Point, b: Point) {
  const count = Math.ceil(dist(a, b) / 0.135)
  for (let i = 1; i <= count; i++) if (blocked(id, mix(a.x, b.x, i / count), mix(a.z, b.z, i / count))) return false
  return true
}
// Keep only one furnishing atlas and reflection target resident. Cast rigs
// can be reused between venues, notably Ruslan in the diner and garage.
function company(scene: T.Scene) {
  const actors = new Map<number, Rig>()
  function host(id: RoomId, n: number) {
    for (const entry of actors.values()) entry.root.visible = false
    let npc = actors.get(n)
    if (!npc) {
      npc = createActor([0, 1, 2, 6, 7, 8][n])
      npc.root.add(contact(1.37, 1.04))
      npc.root.rotation.y = id === 8 ? -0.91 : id === 7 ? 0.65 : 0.94
      scene.add(npc.root)
      actors.set(n, npc)
    }
    const a = roomSpots[id].host
    npc.root.visible = true
    npc.root.position.set(a.x, 0.044, a.z)
    return npc
  }
  return host
}
export function performances(camera: T.PerspectiveCamera, reduced: boolean) {
  const shot = setupShot(camera)
  let started = false
  function exchange(
    actor: Rig,
    focus: Point,
    hero: Rig,
    player: Point,
    take: Take,
    clock: number,
    clear: (a: Point, b: Point) => boolean,
    inside = false
  ) {
    const { dt, elapsed, mood, duration, text, bottom } = take
    const voice = delivery.take(text, elapsed, duration)
    const action: ActorPerformance = {
      reduced,
      reunion: take.reunion,
      ...voice,
      role: voice.speech >= duration ? 'wait' : 'speak',
      mood,
      elapsed,
      duration,
      text,
    }
    const other = dist(focus, player) < 0.95 ? pt(focus.x + 0.56, focus.z + 1.02) : player
    if (!started || elapsed < 0.002) {
      actor.root.rotation.y = Math.atan2(other.x - focus.x, other.z - focus.z)
      hero.root.rotation.set(0, Math.atan2(focus.x - other.x, focus.z - other.z), 0)
    }
    hero.root.position.set(other.x, 0.045, other.z)
    const time = (clock + elapsed) * 60
    const withActor = take.shot !== 'close'
    hero.root.visible = withActor
    // Room spots carry the height of the interaction badge above the
    // head. Aim at the partner's eyes, without feeding back their nod.
    const hostEyes = { x: focus.x, z: focus.z, y: actor.root.position.y + 1.62 * actor.root.scale.y }
    const heroEyes = { x: other.x, z: other.z, y: hero.root.position.y + 1.62 * hero.root.scale.y }
    actor.animate('idle', time, { dt, speed: 0, look: heroEyes, performance: action })
    hero.animate('idle', time, { dt, speed: 0, look: hostEyes, performance: { ...action, role: 'listen' } })
    shot.update(focus, other, { dt, elapsed, duration, interior: inside, shot: take.shot, clear, bottom, reduced })
    started = true
  }
  function resume() {
    if (started) shot.reset()
    started = false
  }
  return { exchange, resume }
}
// Object shots sit on the useful side of the control, even if the player
// managed to approach the machine from behind. Once the choice is made,
// cut to the result: the screen, the bank of chargers or the cab light.
function insert(camera: T.PerspectiveCamera, item: string, bits: number, bottom: number) {
  const narrow = camera.aspect < 0.94
  const gap = clamp(bottom, 0.22, 0.52)
  const frame = (x: number, y: number, z: number, a: number, b: number, c: number, fov: number, distance = 1.48) => {
    const pull = narrow ? distance : 1
    camera.position.set(a + (x - a) * pull, b + (y - b) * pull, c + (z - c) * pull)
    const pad = Math.tan((fov * Math.PI) / 360) * Math.hypot(x - a, y - b, z - c) * pull * gap * 0.79
    camera.lookAt(a, b - pad, c)
    camera.fov = fov
    camera.updateProjectionMatrix()
    return true
  }
  switch (item) {
    case 'tape':
      // Leave space for the spoon on the left and the transport below.
      frame(4.08, 1.9, 2.28, 4.21, 1.05, 1.65, 52, Math.max(1.16, 0.77 / camera.aspect))
      camera.rotateX(-Math.max(0, gap - 0.34) * 0.31)
      return true
    case 'booth':
      return frame(-4.83, 1.97, -3.11, -5.56, 1.49, -4.47, 44)
    case 'dispatch':
      return frame(-4.25, 1.86, -2.36, -5.81, 1.49, -2.77, 44, 1.25)
    case 'projector':
      if (bits & (prop.faces | prop.film))
        return frame(narrow ? 0.21 : -1.74, 2.4, narrow ? 4.7 : 2.17, 0, 2.73, -5.52, narrow ? 79 : 45, 1)
      return frame(0.1, 2.12, 1.65, 2.07, 1.52, 1.74, 51)
    case 'canister':
      return frame(-3.34, 2.25, 3.54, -3.78, 1.12, 2.38, 41)
    case 'seat':
      return frame(4.4, 1.64, -2.29, 4.36, 0.62, -1.47, 42, 1.25)
    case 'waybill':
      return frame(-3.95, 2.1, 4.39, -4.22, 1.054, 3.64, 41)
    case 'helmet':
      if (bits & goldCup)
        return frame(
          narrow ? 3.33 : 3.64,
          narrow ? 1.83 : 1.72,
          narrow ? 3.52 : 3.14,
          4.145,
          1.236,
          2.045,
          narrow ? 56 : 42
        )
      return frame(3.66, 1.74, 3.13, 4.29, 1.26, 1.97, 44)
    case 'starter':
      if (bits & prop.car) return frame(-3.2, 2.56, 2.14, -0.26, 1.26, -2.2, 44, 1.45)
      if (bits & prop.grid) return frame(3.1, 1.97, -1.96, 6.17, 1.54, -2.67, 48, 1.1)
      return frame(-2.01, 1.69, 2.4, -2.59, 0.898, 0.69, 45)
    default:
      return false
  }
}
type Stage = ReturnType<typeof performances>
export function interiors(camera: T.PerspectiveCamera, stage: Stage, reduced: boolean) {
  const scene = new T.Scene(),
    host = company(scene),
    pair = studioPair(scene, camera, reduced)
  let art: ReturnType<typeof room> | undefined, current: RoomId | undefined
  let prior: RoomId | undefined,
    zoom = 2.61
  function follow(g: Tide, id: RoomId, pitch: number, dt: number) {
    const p = g.p
    // Frame the host and the lamp together at the threshold. A shorter
    // boom on phones keeps the player large enough in the wider lens.
    const reveal = id === 7 ? studioFrame(g) : 0
    const narrow = reveal * clamp((1.5 - camera.aspect) / 1.04, 0, 1)
    const max = mix(camera.aspect < 0.9 ? 2.54 : 2.84, 1.77, narrow) * g.cameraDistance
    const s = Math.sin(p.ra),
      c = Math.cos(p.ra)
    const shoulder = mix(camera.aspect < 0.9 ? 0.2 : 0.5, 0.13, narrow)
    const x = -s + (c * shoulder) / max,
      z = c + (s * shoulder) / max
    let free = max
    for (let d = 0.13; d <= max + 0.066; d += 0.066) {
      const u = p.rx + x * d,
        v = p.rz + z * d
      if (blocked(id, u, v, 0.16)) {
        free = Math.min(free, Math.max(0.13, d - 0.078))
        break
      }
      // Walking right runs the end of the boom across the locker corner.
      // Give the lens a little lateral clearance before it reaches the edge.
      if (reveal && d > max * 0.45) {
        for (const b of roomBoxes[id]) {
          if (b.h <= 1.49) continue
          const clearance = Math.max(Math.abs(u - b.x) - b.a, Math.abs(v - b.z) - b.b) - 0.16
          free = Math.min(free, d - 0.078 + 2.1 * clearance)
        }
      }
    }
    if (id !== prior) zoom = free
    zoom = Math.min(free, mix(zoom, free, 1 - Math.exp(-dt * 6.8)))
    prior = id
    const lift = clamp(1 - zoom / 2.29, 0, 1)
    const sway = reduced ? 0 : Math.min(1, g.speed / 3) * Math.sin(g.walk * 5) * 0.011
    camera.position.set(
      p.rx + zoom * x,
      clamp(1.68 + zoom * (0.211 + pitch * 0.64) + 0.86 * lift + 0.23 * narrow + sway, 1.19, id === 7 ? 4.1 : 3.64),
      p.rz + zoom * z
    )
    const base = (camera.aspect < 1 ? 72 : 62) + lift * 12
    const wide = (Math.atan2(0.99, camera.aspect) * 360) / Math.PI
    camera.fov = mix(base, Math.max(base, wide), reveal)
    camera.updateProjectionMatrix()
    const gaze = 1.38 - 0.42 * lift + 0.6 * narrow - clamp(pitch, -0.56, 1.32) * 0.57
    const yaw = p.ra + 0.106 * reveal + 0.133 * narrow
    camera.lookAt(
      camera.position.x + Math.sin(yaw) * (zoom + 1.25),
      gaze,
      camera.position.z - Math.cos(yaw) * (zoom + 1.25)
    )
  }
  function draw(g: Tide, id: RoomId, hero: Rig, dt: number, dark: number, pitch: number, take?: Take) {
    if (!art || current !== id) {
      art?.dispose()
      scene.background = new T.Color(id === 7 ? 0x210f3d : 0x1e132c)
      art = room(scene, id)
      current = id
    }
    const p = g.p,
      at = localPoint(p)
    const npc = host(id, resident(g))
    const person = roomSpots[id].host
    const time = p.clock + (take?.elapsed ?? 0)
    const props = p.props | (take?.preview ?? 0) | (id === 8 && g.gold ? goldCup : 0)
    const service = id === 7 ? teaService(p) : 0
    const waitingTape = id === 7 && !take && !reduced && waitingForTape(g)
    art.update(time, dark, p.power, p.keepsakes, props, service, waitingTape, take, g.kit, p.courier.stars)
    pair.hide()
    if (hero.root.parent !== scene) scene.add(hero.root)
    hero.root.visible = true
    if (
      take?.object === 'nika' &&
      id === 7 &&
      (take.porcelain === 'sill' || (service === 3 && take.porcelain === 'sisters'))
    ) {
      stage.resume()
      hero.root.visible = false
      if (take.porcelain === 'sill') {
        npc.root.visible = false
        cupPortrait(camera, take, service, reduced)
      } else pair.show(npc, at, time, dt, take)
      return scene
    }
    if (take && take.object === person.id) {
      stage.exchange(npc, person, hero, at, take, p.clock, (a, b) => sight(id, a, b), true)
    } else {
      stage.resume()
      const inspect = take && furnishings[id].find((n) => n.id === take.object)
      if (inspect && take && insert(camera, inspect.id, props, take.bottom)) {
        hero.root.visible = false
      } else if (inspect && take) {
        // A detail shot starts on the player's side of the object.
        const yaw = Math.atan2(at.x - inspect.x, at.z - inspect.z)
        const d = Math.min(1.76, Math.max(1.0, dist(at, inspect)))
        const eye = pt(inspect.x + d * Math.sin(yaw), inspect.z + d * Math.cos(yaw))
        if (!sight(id, at, eye)) Object.assign(eye, at)
        // The relay board spans the west wall. Pull back until both rows
        // fit above the subtitles, even if the player walked up to a switch.
        const panel = inspect.id === 'power'
        if (panel) Object.assign(eye, pt(camera.aspect < 0.88 ? -1.31 : -3.35, 0.19))
        const rise = panel ? 0.35 : inspect.y < 1.38 ? 1.12 : 0.45
        camera.position.set(eye.x, inspect.y + rise, eye.z)
        const bias = clamp(take.bottom, 0.23, 0.54)
        camera.lookAt(inspect.x, inspect.y - bias * 0.79, inspect.z)
        camera.fov = (camera.aspect < 1 ? 54 : 44) - (reduced ? 0 : 1.75 * Math.min(1, take.elapsed * 0.63))
        camera.updateProjectionMatrix()
        hero.root.visible = false
      } else follow(g, id, pitch, dt)
      hero.root.position.set(p.rx, 0.045, p.rz)
      hero.root.rotation.set(0, p.ry, 0, 'YXZ')
      const look = dist(at, person) < 3.7 ? { x: person.x, z: person.z } : undefined
      hero.animate(g.speed > 3 ? 'run' : g.speed > 0.16 ? 'walk' : 'idle', time * 60, { dt, speed: g.speed, look })
      const goal =
        dist(at, person) < 4.2
          ? Math.atan2(at.x - person.x, at.z - person.z)
          : id === 8
          ? -0.91
          : id === 1
          ? 0.46
          : id === 7
          ? 0.64
          : 1.1
      const angle = npc.root.rotation.y
      npc.root.rotation.y = angle + (1 - Math.exp(-5 * dt)) * Math.atan2(Math.sin(goal - angle), Math.cos(goal - angle))
      if (service !== 3 || take || dist(at, person) < 3.12)
        npc.animate(dist(at, person) < 2.78 ? 'listen' : 'idle', time * 60 + 81, {
          dt,
          speed: 0,
          look: dist(at, person) < 4.6 ? at : undefined,
        })
    }
    if (service === 3 && !take) pair.show(npc, at, time, dt)
    return scene
  }
  function dispose() {
    art?.dispose()
    scene.traverse((n) => {
      if (n instanceof T.Mesh) {
        n.geometry.dispose()
        const materials = Array.isArray(n.material) ? n.material : [n.material]
        for (const mat of materials) mat.dispose()
        if (n instanceof T.SkinnedMesh) n.skeleton.dispose()
      }
    })
    scene.clear()
    art = undefined
  }
  return { draw, dispose }
}
