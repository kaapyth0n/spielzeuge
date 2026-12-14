import * as T from 'three'
import { setLids } from './actors-expression'
import { createActor } from './actors'
import { gestureRig } from './actors-gesture'
import { delivery } from './delivery'
import { clamp, dist, mix, type Point } from './port'
import { contact } from './port-light'
import type { Take } from './port-stage'
import { roomSpots } from './room-plan'
import { sill } from './room-porcelain'

type Rig = ReturnType<typeof createActor>
const smooth = (a: number, b: number, x: number) => {
  const u = clamp((x - a) / (b - a), 0, 1)
  return u * u * (3 - 2 * u)
}

function frame(
  camera: T.PerspectiveCamera,
  take: Take,
  x: number,
  y: number,
  z: number,
  yaw: number,
  tilt: number,
  depth: number,
  span: number,
  minWidth = 0
) {
  const ratio = camera.aspect
  const pad = take.bottom > 0 ? clamp(take.bottom, 0.23, 0.55) : 0
  const h = Math.max(span / (1 - Math.max(0.144, pad)), Math.max(span * 1.83, minWidth) / ratio)
  const horizontal = depth * Math.cos(tilt)
  camera.position.set(x + Math.sin(yaw) * horizontal, y + Math.sin(tilt) * depth, z + Math.cos(yaw) * horizontal)
  camera.lookAt(x, y, z)
  camera.fov = (Math.atan2(h * 0.5, depth) * 360) / Math.PI
  // Shift the sensor, not the lens axis. Subtitles can grow in any language.
  camera.setViewOffset(ratio, 1, 0, pad * 0.47, ratio, 1)
  camera.updateProjectionMatrix()
}
export function cupPortrait(camera: T.PerspectiveCamera, take: Take, phase: number, reduced: boolean) {
  const u = reduced ? 0.7 : smooth(0, 5, take.elapsed)
  const x = sill.x + (phase ? 0 : -0.054)
  frame(
    camera,
    take,
    x,
    sill.y + (phase ? 0.144 : 0.18),
    sill.z,
    0.165 - 0.242 * u,
    0.261 + 0.11 * u,
    0.854 - 0.116 * u,
    phase ? 0.43 - 0.057 * u : 0.472 - 0.038 * u,
    phase ? 0.877 : 0.737
  )
}

// Station blocking is local to the interior. No collision, additional
// talk target or save flag. They share Nika's existing personal space.
export function studioPair(scene: T.Scene, camera: T.PerspectiveCamera, reduced: boolean) {
  let sister: Rig | undefined, support: ReturnType<typeof gestureRig> | undefined
  let reply: ReturnType<typeof gestureRig> | undefined
  const target = new T.Vector3()
  function hide() {
    if (sister) sister.root.visible = false
  }
  function show(nika: Rig, player: Point, time: number, dt: number, take?: Take) {
    if (!sister) {
      sister = createActor(9)
      sister.root.add(contact(1.13, 0.91))
      scene.add(sister.root)
      support = gestureRig(sister.body.limbs[1], false)
    }
    const vera = sister
    const a = nika.root.position,
      b = vera.root.position
    const inset = take?.porcelain === 'sisters'
    const speaking = take?.object === 'nika'
    const u = inset ? take.elapsed : time % 11
    const old = reduced ? 0.75 : inset ? smooth(0.38, 2.4, u) : smooth(2.7, 4.1, u) * smooth(8.7, 6.6, u)
    // Keep them within Nika's existing 74 cm interaction margin in free
    // movement. A shared backward shift absorbs the nearest approach from
    // either side without crossing or teleporting past a moving player.
    const host = roomSpots[7].host
    const radius = dist(player, host)
    const dx = host.x - player.x,
      dz = host.z - player.z
    const shift = inset ? 0 : smooth(1.48, 0.72, radius)
    const gap = Math.max(0.095, 0.88 - radius) * shift
    a.set(
      host.x + (inset ? 0 : 0.251) + (dx * gap) / Math.max(0.01, radius),
      0.044,
      host.z + (inset ? 0 : 0.058) + (dz * gap) / Math.max(0.01, radius)
    )
    b.set(a.x - 0.503, 0.044, a.z - 0.116)
    vera.root.visible = true
    const near = radius < 3.12
    const turn = reduced
      ? 0.137
      : inset
      ? smooth(0.44, 1.21, u) * smooth(2.421, 1.46, u)
      : smooth(0, 1.14, u) * smooth(4.4, 2.47, u)
    const lean = (inset ? 0.36 + 0.56 * old : old) * (1 - shift)
    const tip = reduced ? 0 : Math.sin(time * 1.72)
    const age = inset ? take.elapsed : time
    const duration = inset ? take.duration : 600
    const performance = { duration, elapsed: age, reduced, reunion: true, mood: 'warm' as const }
    const yaw = near && !inset ? clamp(Math.atan2(player.x - b.x, player.z - b.z), -0.33, 0.71) : 0.25
    vera.root.rotation.y = mix(0.37, yaw, 0.37) + turn * 0.22
    vera.animate('idle', time * 60, {
      dt,
      speed: 0,
      performance: { ...performance, role: 'listen', focus: { yaw: 0.42 * turn, pitch: 0.03 } },
    })
    if (inset) {
      nika.root.rotation.y = -0.14 - 0.25 * turn
      const line = delivery.take(take.text, take.elapsed, duration)
      nika.animate('idle', time * 60, {
        dt,
        speed: 0,
        performance: {
          ...performance,
          ...line,
          text: take.text,
          role: line.speech >= duration ? 'wait' : 'speak',
          focus: { yaw: -0.34 * turn, pitch: 0.008 },
        },
      })
    } else if (!near) {
      nika.root.rotation.y = -0.18
      nika.animate('idle', time * 60, {
        dt,
        speed: 0,
        performance: { ...performance, role: 'wait', focus: { yaw: -0.47 * turn, pitch: -0.017 } },
      })
    }
    const happy = inset && !reduced ? smooth(1.11, 1.79, u) * smooth(4.46, 3.55, u) : 0
    const pose = (r: Rig, s: number, weight: number) => {
      const { chest, head, pelvis } = r.body
      pelvis.position.x += s * 2.7 * weight
      chest.rotation.z -= s * 0.084 * weight
      head.rotation.z -= s * (0.193 + 0.013 * tip) * weight
      head.rotation.y += s * 0.26 * turn
      head.rotation.x += weight * (0.062 + 0.017 * tip)
      if (happy > 0.001) {
        const { eyes, face } = r.body
        // Nika carries the line. Vera receives it, closes her eyes for
        // half a breath, then meets the player's gaze.
        if (face && s > 0) {
          const blink = smooth(2.17, 2.41, u) * smooth(3.21, 2.96, u)
          setLids(eyes, face, Math.min(eyes.scale.y, 1 - blink))
          for (const corner of face.corners) corner.position.y = Math.min(7.85, corner.position.y + 0.41 * happy)
        }
        chest.rotation.z -= s * 0.054 * happy
        head.rotation.x += happy * (s > 0 ? 0.098 : 0.025)
        head.rotation.z -= s * 0.071 * happy
      }
    }
    pose(vera, 1, lean)
    if (inset || !near) pose(nika, -1, lean)
    // Vera puts her arm behind Nika. Solve the wrist in Vera's local
    // chest space so the hand still lands during both actors' breathing.
    const wrap = inset ? 1 : smooth(1.72, 2.96, u) * smooth(9, 7.94, u) * (1 - shift) * (near ? 0 : 1)
    if (wrap > 0.001) {
      nika.body.chest.localToWorld(target.set(-3.2, 30, -15))
      vera.body.chest.worldToLocal(target)
      support!.actuate('folded', wrap, 0, target.x + 13, target.y - 24, target.z - 21, dt, true)
    }
    if (inset && speaking) {
      // Fingers brush the sleeve on her own shoulder. Aim through the
      // animated chest space so the hand doesn't slide as the head tips.
      const brush = reduced ? 0.73 : smooth(0.91, 1.91, u) * smooth(5.43, 4.14, u)
      if (brush > 0.001) {
        reply ??= gestureRig(nika.body.limbs[1], false)
        reply.actuate('folded', brush, 0, -0.8, 5 + 1.24 * tip, -6.4, dt, true)
      }
      const dolly = reduced ? 0.65 : smooth(0, 5.1, u)
      frame(
        camera,
        take,
        (a.x + b.x) * 0.5,
        take.bottom > 0 ? 1.584 : 1.55,
        (a.z + b.z) * 0.5,
        0.19 - 0.231 * dolly,
        0.049 + tip * 0.004,
        1.59 - 0.166 * dolly,
        0.678 - 0.066 * dolly
      )
    }
  }
  return { show, hide }
}
