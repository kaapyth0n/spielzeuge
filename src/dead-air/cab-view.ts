import * as T from 'three'
import { clamp, dist, mix } from './port'
import type { Tide } from './tide'
import type { Take } from './port-stage'
import { afterChoice } from './cab-aftermath'
import { cabMarks, complete } from './cab-lines'
import { contact } from './port-light'
import { caller } from './cab-wardrobe'
import { exhibit } from './cab-display'
import { delivery } from './delivery'

// On the blanket and seventh light lines the speaker's hand stays over
// their heart. The other lines point to an object beside the speaker.
const replies = [
  [
    { pitch: 0.35, indicate: 'show' },
    { pitch: -0.04, indicate: undefined },
  ],
  [
    { pitch: -0.14, indicate: 'trace' },
    { pitch: -0.14, indicate: 'trace' },
  ],
  [
    { pitch: -0.05, indicate: undefined },
    { pitch: 0.41, indicate: 'release' },
  ],
] as const

function resident(scene: T.Scene, n: number) {
  const origin = cabMarks[n]
  const yaw = n ? 0 : Math.PI
  const side = Math.cos(yaw)
  const stage = new T.Group()
  stage.position.set(origin.x, 0, origin.z)
  stage.rotation.y = yaw
  const actor = caller(n)
  const work = exhibit(stage, n, actor.body.chest)
  const spot = { x: origin.x - 0.55 * side, z: origin.z }
  actor.root.name = ['Surgeon', 'Rita', 'Stevedore'][n]
  actor.root.position.set(spot.x, 0.044, spot.z)
  actor.root.add(contact(1.1, 0.91))
  scene.add(stage, actor.root)
  let motion = 0,
    turn = 0.29,
    aside = 0
  return {
    stage,
    actor,
    work,
    update(game: Tide, reduced: boolean, dt: number, take?: Take) {
      const { p } = game
      const delta = take?.dt ?? dt
      motion += clamp(delta, 0, 0.09)
      const t = reduced ? 0 : motion
      const placing = afterChoice(p, n)
      const reply = placing ? replies[n][placing - 1] : undefined
      work.update(placing, t, reduced)
      // Stay clear of the caller if they inspect the workbench on foot.
      // The props are tight against the wall, so the free side is along it.
      const previous = aside
      const current = (spot.x - p.x) * side
      const gap = Math.abs(p.z - spot.z)
      const foot = gap < 0.84 && current < 1.24 && current > -0.97 ? clamp(current + 0.88, 0, 1.26) : 0
      aside += clamp(foot - aside, -delta * 1.65, delta * 3.9)
      actor.root.position.x = spot.x - (take ? 0 : aside * side)
      const busy = !take && (dist(p, spot) > 5 || Math.sin(t * 1.43 + n) > 0.38)
      const look = busy
        ? { x: origin.x + 0.4 * side, z: origin.z + 0.23 * side, y: 1.28 }
        : take
        ? { x: origin.x, z: origin.z + 1.7 * side, y: 1.63 }
        : p
      turn = mix(turn, busy ? 0.73 : 0.29, 1 - Math.exp(-delta * 7))
      actor.root.rotation.y = yaw + turn
      const progress = take && delivery.take(take.text, take.elapsed, take.duration)
      const speed = take || delta <= 0 ? 0 : Math.abs(aside - previous) / delta
      actor.animate(speed > 0.15 ? 'walk' : 'idle', motion * 60, {
        dt: delta,
        look,
        speed,
        performance:
          take && progress
            ? {
                elapsed: take.elapsed,
                duration: take.duration,
                ...progress,
                role: take.listen || take.human ? 'listen' : progress.speech < take.duration ? 'speak' : 'wait',
                text: take.text,
                mood: take.mood,
                reduced,
                indicate: !reduced && take.answer ? reply?.indicate : undefined,
                focus:
                  !reduced && reply
                    ? {
                        yaw: 0.76,
                        pitch: reply.pitch,
                        weight: Math.sin(Math.PI * clamp((take.elapsed - 0.36) / 1.34, 0, 1)) ** 2,
                      }
                    : undefined,
              }
            : undefined,
      })
    },
  }
}

// Restore the follow rig's own lens after every take. It uses its last
// field of view in a damped spring, including on the first frame back.
export function cabWindows(scene: T.Scene, camera: T.PerspectiveCamera, reduced: boolean) {
  const windows = new Map<number, ReturnType<typeof resident>>()
  const previous = new T.PerspectiveCamera()
  const extras: T.Object3D[] = []
  let active = false
  function release() {
    if (active) camera.copy(previous)
    active = false
    for (const extra of extras) extra.visible = true
    extras.length = 0
  }
  function show(game: Tide, hero: T.Group, take: Take | undefined, dt: number, w: number, h: number) {
    const { p } = game
    const id = take?.cab
    for (let i = 0; i < 3; i++) {
      const visible = complete(p, i) && dist(cabMarks[i], p) < 22
      let entry = windows.get(i)
      if (visible && !entry) {
        entry = resident(scene, i)
        windows.set(i, entry)
      }
      if (!entry) continue
      entry.stage.visible = visible
      entry.actor.root.visible = visible
      if (visible) {
        entry.update(game, reduced, dt, i === id ? take : undefined)
        if (i !== id && dist(p, entry.actor.root.position) < 0.46) entry.actor.root.visible = false
      }
    }
    if (!take || id === undefined) return
    const activeWindow = windows.get(id)
    if (!activeWindow?.stage.visible) return
    // Cut to the shoulder view just before leaving the cab. Pulling the
    // camera all the way through the driver's back would break the shot.
    if (take.listen && take.elapsed > 1.08) return
    previous.copy(camera)
    active = true
    const start = cabMarks[id]
    const facing = id ? 1 : -1
    // An evacuee may already occupy the narrow foreground at the
    // clinic. Mask only the people inside this insert, never their state.
    scene.traverseVisible((mesh) => {
      if (!(mesh instanceof T.SkinnedMesh) || !mesh.parent || mesh.parent === activeWindow.actor.root) return
      const spot = mesh.parent.position
      if (mesh.parent === hero || (Math.abs(spot.x - start.x) < 2.21 && Math.abs(spot.z - start.z) < 2.464))
        extras.push(mesh.parent)
    })
    for (const extra of extras) extra.visible = false
    const inset = clamp(take.bottom, 0.06, 0.69)
    const progress = reduced ? 0.5 : 1 - Math.exp(-take.elapsed * 1.24)
    const approach = take.listen ? 0.23 : 0
    const aim = 1.518
    const depth = 1.56 + approach + 0.13 * (1 - progress)
    const width = 2.38 + approach - 0.16 * progress
    const span = Math.max((1.179 + approach) / (1 - inset), width / camera.aspect)
    const shift = mix(-0.2, 0.04, progress)
    camera.position.set(start.x + facing * shift, aim + 0.165 + 0.24 * approach, start.z + facing * depth)
    camera.lookAt(start.x, aim, start.z)
    camera.fov = (Math.atan(span / (2 * depth)) * 360) / Math.PI
    camera.setViewOffset(w, h, 0, h * inset * 0.5, w, h)
    return depth + 0.31
  }
  return {
    show,
    release,
    dispose() {
      for (const v of windows.values()) v.work.dispose()
    },
  }
}
