import { Vector3, Quaternion, type PerspectiveCamera } from 'three'
import type { Point } from './port'

export type ShotKind = 'shoulder' | 'close' | 'pair'
export type ShotOptions = {
  /** Seconds since the previous frame and the start of this line. */
  dt: number
  elapsed: number
  /** Optional line duration for a cut from shoulder to close-up. */
  duration?: number
  /** Set when changing sides to film the other speaker. */
  reverse?: boolean
  interior?: boolean
  shot?: ShotKind
  /** True when a line from the subject to the camera is unoccluded. */
  clear?: (a: Point, b: Point) => boolean
  /** Reserve a larger subtitle area on compact displays. */
  bottom?: number
  reduced?: boolean
}

type Layout = {
  kind: ShotKind
  side: number
  angle: number
  depth: number
  height: number
  offset: number
}

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))

/**
 * A shot/reverse-shot pair shares the same world-space side of the line
 * between the speakers. The near shoulder stays at the edge of frame, not
 * in front of the speaking mouth, even when the characters stand closer.
 */
export function setupShot(camera: PerspectiveCamera) {
  let savedFov = 0,
    lastTime = 0,
    shotTime = 0
  let lastKind: ShotKind | undefined,
    lastReverse = false
  let side = 0
  const savedEye = new Vector3(),
    savedRotation = new Quaternion()
  const aim = new Vector3(),
    eye = new Vector3()
  const candidate = { x: 0, z: 0 }
  const forward = { x: 0, z: 0 }
  const focus = { x: 0, z: 0 }

  function reset() {
    if (savedFov) {
      camera.fov = savedFov
      camera.position.copy(savedEye)
      camera.quaternion.copy(savedRotation)
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
    }
    savedFov = side = lastTime = shotTime = 0
    lastKind = undefined
  }

  function update(actor: Point, other: Point, options: ShotOptions) {
    if (!savedFov) {
      savedFov = camera.fov
      savedEye.copy(camera.position)
      savedRotation.copy(camera.quaternion)
    }
    const { interior = false, reverse = false, clear, reduced = false } = options
    const aspect = Math.max(0.18, camera.aspect)
    const gap = Math.hypot(other.x - actor.x, other.z - actor.z)
    const nx = gap < 0.01 ? 0 : (other.x - actor.x) / gap
    const nz = gap < 0.01 ? 1 : (other.z - actor.z) / gap
    const bottom = clamp(options.bottom ?? 1 / 3, 0.18, 0.55)
    let kind = options.shot ?? (interior ? 'close' : 'shoulder')
    if (
      !reduced &&
      kind === 'shoulder' &&
      options.duration &&
      options.duration >= 7.7 &&
      options.elapsed > options.duration * 0.585
    )
      kind = 'close'
    if (kind === 'pair' && (gap < 0.72 || (gap + 0.84) / aspect > 2.55)) kind = 'shoulder'
    if (kind === 'shoulder' && (gap < 0.89 || gap > 3.18 || aspect < 0.71)) kind = 'close'
    const changed = lastKind !== kind || lastReverse !== reverse
    const t = Math.max(0, options.elapsed)
    if (changed) shotTime = 0
    // A held frame (pause, a transition, GPU warmup) cannot advance the dolly.
    else if (t > lastTime && options.dt > 0) shotTime += Math.min(0.1, t - lastTime, options.dt)
    lastTime = t
    lastKind = kind
    lastReverse = reverse

    const push = reduced ? 0 : 1 - Math.exp(-shotTime * 0.42)
    const drift = reduced ? 0 : Math.sin(shotTime * 0.86) * 0.012
    const flip = reverse ? -1 : 1
    const frame: Layout = { kind, side: (side || 1) * flip, angle: 0, depth: 0, height: 0, offset: 0 }
    function compose(layout: Layout) {
      const { kind, angle, offset, depth, height } = layout
      const group = kind === 'pair'
      const distance = group ? gap * 0.5 : aspect < 0.74 ? 0.018 : 0.072
      focus.x = actor.x + nx * distance
      focus.z = actor.z + nz * distance
      const sn = Math.sin(angle) * layout.side,
        cs = Math.cos(angle)
      forward.x = nx * cs + nz * sn
      forward.z = nz * cs - nx * sn
      const x = focus.x - forward.z * offset * layout.side
      const z = focus.z + forward.x * offset * layout.side
      const above = Math.min(0.342, Math.max(0.278 / height, 0.217 - (bottom - 0.333) * 0.3))
      aim.set(x, 1.648 - (0.5 - above) * height, z)
      eye.set(x + forward.x * depth, 1.638 + drift + (0.019 - (group ? 0.011 : 0)) * layout.side, z + forward.z * depth)
      candidate.x = eye.x
      candidate.z = eye.z
    }

    function fits() {
      compose(frame)
      if (Math.hypot(eye.x - other.x, eye.z - other.z) < 0.43) return false
      if (frame.kind !== 'pair') {
        // Keep the camera out of the listener's hair, including when a wall
        // forces a wider lens and the camera slips between the speakers.
        const lateral = Math.abs((other.x - actor.x) * (eye.z - actor.z) - (other.z - actor.z) * (eye.x - actor.x))
        const range = Math.hypot(eye.x - actor.x, eye.z - actor.z)
        if (gap < range && lateral < 0.253 * range) return false
      }
      return !clear || (clear(actor, candidate) && (frame.kind !== 'pair' || clear(other, candidate)))
    }

    function place(style: ShotKind, dir: number, scale: number, angleBias: number) {
      const group = style === 'pair'
      const shoulder = style === 'shoulder'
      const close = style === 'close'
      frame.kind = style
      frame.side = dir
      const base = group ? Math.max(1.15, (gap + 0.94) / aspect) : shoulder ? 1.13 : interior ? 0.878 : 0.936
      // The floor plan determines one fixed tripod point per take. A slow
      // optical push and a slight vertical drift happen after line of sight
      // has been checked, without sweeping the eye through a thin wall.
      frame.height = Math.max(0.605 / aspect, base + (bottom - 0.333) * 0.74)
      const width = frame.height * aspect
      frame.offset = group ? 0 : Math.min(0.43, width * (aspect < 0.74 ? 0.027 : shoulder ? 0.131 : 0.117))
      frame.depth = (group ? Math.max(1.84, frame.height * 1.52) : shoulder ? gap + 0.92 : 1.55) * scale
      let angle = group ? Math.PI * 0.5 : 0.46
      if (shoulder) {
        for (let i = 0; i < 4; i++) {
          const near = 1 - ((gap - 0.08) * Math.cos(angle)) / frame.depth
          const displacement = frame.offset + width * 0.257 * near + 0.196
          angle = Math.asin(clamp(displacement / (gap - 0.08), 0.24, 0.92))
        }
      } else if (close) {
        angle += Math.atan2(frame.offset, frame.depth)
      }
      frame.angle = angle + angleBias
      return fits()
    }

    // Prefer a small change of focal length or angle over crossing the line.
    // Once a side is chosen in a narrow room it also governs the reverse cut.
    const preferred = (side || 1) * flip
    const attempt = (dir: number) => {
      if (place(kind, dir, 1, 0)) return true
      if (kind === 'pair' && place(kind, dir, 0.73, 0)) return true
      if (kind === 'shoulder' && place(kind, dir, 0.85, 0.13)) return true
      for (const depth of [1, 0.75, 0.53, 0.39]) {
        if (place('close', dir, depth, 0) || place('close', dir, depth, 0.43) || place('close', dir, depth, -0.32))
          return true
      }
      return false
    }
    if (!attempt(preferred) && !attempt(-preferred)) {
      // Degenerate case, e.g. two people inside one collision hull. Stay by
      // the face instead of falling back behind the wall.
      place('close', preferred, 0.32, 0)
    }
    side = frame.side * flip
    frame.height *= 1 - push * (frame.kind === 'close' ? 0.064 : 0.041)
    compose(frame)
    camera.position.copy(eye)
    camera.lookAt(aim)
    camera.fov = (2 * Math.atan2(frame.height * 0.5, frame.depth) * 180) / Math.PI
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    return frame.kind
  }
  return { update, reset }
}
