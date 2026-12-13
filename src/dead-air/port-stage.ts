import * as T from 'three'
import { clamp, dist, mix, pt, type Point } from './port'
import { room } from './room-view'
import { roomBoxes, roomSpots, type RoomId } from './room-plan'
import { localPoint, resident, furnishings } from './port-indoors'
import { createActor, type ActorMood, type ActorPerformance } from './actors'
import { contact } from './port-light'
import { setupShot, type ShotKind } from './port-shot'
import type { Tide } from './tide'

// The simulation pauses during a conversation. A separate local clock keeps
// the actors' breath, eye contact and the framing of a line moving.
export type Take = {
  site: number
  object?: string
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
function general(scene: T.Scene, id: RoomId) {
  scene.background = new T.Color(id === 7 ? 0x210f3d : 0x1e132c)
  const art = room(scene, id)
  const actors = new Map<number, Rig>()
  function host(n: number) {
    for (const entry of actors.values()) entry.root.visible = false
    let npc = actors.get(n)
    if (!npc) {
      npc = createActor([0, 1, 2, 6, 7, 8][n])
      npc.root.add(contact(1.37, 1.04))
      npc.root.rotation.y = id === 7 ? 0.65 : 0.94
      scene.add(npc.root)
      actors.set(n, npc)
    }
    const a = roomSpots[id].host
    npc.root.visible = true
    npc.root.position.set(a.x, 0.044, a.z)
    return npc
  }
  return { scene, art, host }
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
    const action: ActorPerformance = {
      reduced,
      role: elapsed > duration ? 'wait' : 'speak',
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
    actor.animate('idle', time, { dt, speed: 0, look: other, performance: action })
    hero.animate('idle', time, { dt, speed: 0, look: focus, performance: { ...action, role: 'listen', text: '' } })
    shot.update(focus, other, { dt, elapsed, duration, interior: inside, shot: take.shot, clear, bottom, reduced })
    started = true
  }
  function resume() {
    if (started) shot.reset()
    started = false
  }
  return { exchange, resume }
}
type Stage = ReturnType<typeof performances>
export function interiors(camera: T.PerspectiveCamera, stage: Stage, reduced: boolean) {
  const rooms = new Map<RoomId, ReturnType<typeof general>>()
  let prior: RoomId | undefined,
    zoom = 2.61
  function follow(g: Tide, id: RoomId, pitch: number, dt: number) {
    const p = g.p
    const max = camera.aspect < 0.9 ? 2.54 : 2.84
    const s = Math.sin(p.ra),
      c = Math.cos(p.ra)
    const shoulder = camera.aspect < 0.9 ? 0.2 : 0.5
    const x = -s + (c * shoulder) / max,
      z = c + (s * shoulder) / max
    let free = max
    for (let d = 0.13; d <= max + 0.066; d += 0.066) {
      if (blocked(id, p.rx + x * d, p.rz + z * d, 0.16)) {
        free = Math.max(0.13, d - 0.078)
        break
      }
    }
    if (id !== prior) zoom = free
    zoom = Math.min(free, mix(zoom, free, 1 - Math.exp(-dt * 6.8)))
    prior = id
    const arm = clamp(zoom / max, 0, 1)
    const lift = clamp(1 - zoom / 2.29, 0, 1)
    const sway = reduced ? 0 : Math.min(1, g.speed / 3) * Math.sin(g.walk * 5) * 0.011
    camera.position.set(
      p.rx + zoom * x,
      clamp(1.68 + zoom * (0.211 + pitch * 0.64) + 0.86 * lift + sway, 1.19, id === 7 ? 4.1 : 3.64),
      p.rz + zoom * z
    )
    camera.fov = (camera.aspect < 1 ? 72 : 62) + lift * 12
    camera.updateProjectionMatrix()
    camera.lookAt(p.rx + s * 1.25 + c * shoulder * arm, 1.38 - 0.42 * lift, p.rz - c * 1.25 + s * shoulder * arm)
  }
  function draw(g: Tide, id: RoomId, hero: Rig, dt: number, dark: number, pitch: number, take?: Take) {
    let interior = rooms.get(id)
    if (!interior) {
      interior = general(new T.Scene(), id)
      rooms.set(id, interior)
    }
    const { scene, art } = interior
    const p = g.p,
      at = localPoint(p)
    const npc = interior.host(resident(g))
    const person = roomSpots[id].host
    const time = p.clock + (take?.elapsed ?? 0)
    art.update(time, dark, p.power, p.keepsakes)
    if (hero.root.parent !== scene) scene.add(hero.root)
    hero.root.visible = true
    if (take && take.object === person.id) {
      stage.exchange(npc, person, hero, at, take, p.clock, (a, b) => sight(id, a, b), true)
    } else {
      stage.resume()
      const inspect = take && furnishings[id].find((n) => n.id === take.object)
      if (inspect && take) {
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
      const goal = dist(at, person) < 4.2 ? Math.atan2(at.x - person.x, at.z - person.z) : id === 7 ? 0.64 : 1.1
      const angle = npc.root.rotation.y
      npc.root.rotation.y = angle + (1 - Math.exp(-5 * dt)) * Math.atan2(Math.sin(goal - angle), Math.cos(goal - angle))
      npc.animate(dist(at, person) < 2.78 ? 'listen' : 'idle', time * 60 + 81, {
        dt,
        speed: 0,
        look: dist(at, person) < 4.6 ? at : undefined,
      })
    }
    return scene
  }
  function dispose() {
    for (const entry of rooms.values()) {
      entry.art.dispose()
      entry.scene.traverse((n) => {
        if (n instanceof T.Mesh) {
          n.geometry.dispose()
          const materials = Array.isArray(n.material) ? n.material : [n.material]
          for (const mat of materials) mat.dispose()
          if (n instanceof T.SkinnedMesh) n.skeleton.dispose()
        }
      })
    }
    rooms.clear()
  }
  return { draw, dispose }
}
