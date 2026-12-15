import * as T from 'three'
import { lens } from './night-lens'
import { guest, type Direction } from './night-performance'
import { shadowRig } from './night-shadow'
import type { NightMood } from './night-stage'
import { venue } from './date-venue'

const smooth = T.MathUtils.smoothstep

// The same performance and sample clock as the night train. Here the speaker
// shares the view with us, or retreats towards the window when we push.
export function dateStage(canvas: HTMLCanvasElement, id: number, reduced: boolean) {
  if (!Number.isInteger(id) || id < 0 || id > 5) return
  let renderer: T.WebGLRenderer
  try {
    const context = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'default',
      failIfMajorPerformanceCaveat: true,
    })
    if (!context || context.isContextLost()) return
    // Chromium may accept a caveat-free context even when its explicit
    // software backend is active. The still keeps choices responsive.
    const info = context.getExtension('WEBGL_debug_renderer_info')
    if (info && /swiftshader|llvmpipe|software rasterizer/i.test(context.getParameter(info.UNMASKED_RENDERER_WEBGL)))
      return
    renderer = new T.WebGLRenderer({ canvas, context, alpha: false })
  } catch {
    return
  }

  const small = reduced || window.matchMedia?.('(pointer:coarse)').matches
  const scene = new T.Scene()
  scene.background = new T.Color(0x251339)
  const time = { value: 0 }
  const light = shadowRig(small)
  const stage = lens(renderer, scene, time, small, light.uniforms, id % 3 === 1 ? 'cafe' : 'counter')
  const room = venue(scene, id, time, small)
  const direction: Direction = {
    keyColor: room.keyColor,
    edgeColor: room.edgeColor,
    focus: { yaw: 0, pitch: 0, weight: 0 },
    lean: 0,
    tilt: 0,
    smile: 0,
    reach: 0,
  }
  const companion = guest(scene, id, time, reduced, light.uniforms, direction)
  const { camera } = stage
  const target = new T.Vector3()
  const center = new T.Vector3()
  const position = new T.Vector3()
  const focus = new T.Vector3()
  const { response } = room
  let insert = false
  const sign = id === 0 || id === 3 || id === 4 ? -1 : 1
  let clock = 0,
    age = 0,
    previous = -1,
    closed = false

  function step(delta: number, text: string, mood: NightMood, shot: number) {
    if (closed || renderer.getContext().isContextLost()) return false
    const dt = T.MathUtils.clamp(delta, 0, 0.15)
    const first = previous < 0
    if (previous !== shot) {
      previous = shot
      age = 0
    }
    clock += dt
    age += dt
    time.value = reduced ? 0 : clock
    stage.resize()
    room.run(time.value)
    // Cut on the movement of the eyes. The first shot holds long
    // enough to see the intention, then we follow the hand and come
    // back to the same eyeline. Reduced motion uses two static views.
    const detail = shot === 6 && age >= 0.41 && age < 2.66
    const cut = insert !== detail
    insert = detail
    response.play(shot === 6 ? age : -1, reduced)
    const blend = reduced || first || cut ? 1 : 1 - Math.exp(-dt * 4.6)
    const pull = reduced ? 0 : 1 - Math.exp(-age * 0.53)
    const float = reduced ? 0 : Math.sin(clock * 0.423)
    const shift = shot === 3 ? 0.063 : shot === 4 ? -0.062 : shot === 2 ? 0.028 : 0
    const opening = 1 - smooth(age, 0.53, 1.45)
    const avoid = smooth(age, 0.05, 0.39) * (1 - smooth(age, 1.59, 2.02))
    const look = shot === 0 ? opening : shot === 4 || shot === 5 ? avoid : 0
    direction.focus.weight = reduced ? 0 : look
    direction.focus.yaw = shot === 4 ? -sign * 0.49 : sign * 0.57
    direction.focus.pitch = shot === 4 ? 0.21 : id % 3 === 1 ? 0.118 : -0.117
    direction.reach = shot === 6 ? smooth(age, 0, 0.63) * (1 - smooth(age, 2.38, 2.82)) : 0
    if (shot === 6) {
      direction.focus.yaw = id === 1 ? -0.27 : id === 4 ? 0.23 : 0
      direction.focus.pitch = 0.58
      direction.focus.weight = smooth(age, 0.02, 0.21) * (1 - smooth(age, 2.42, 2.89))
    }
    const cant = shot === 3 ? 0.084 : shot === 1 ? -0.054 : 0
    const smile = mood === 'warm' ? 0.4 + 0.36 * smooth(age, 0.56, 1.22) : mood === 'calm' ? 0.28 : 0
    direction.smile += (smile - direction.smile) * blend
    direction.tilt += (sign * cant - direction.tilt) * blend
    direction.lean += (shift - direction.lean) * blend

    // Keep a little room above the hair even when the choices leave a tall
    // strip on a landscape phone. The lens tracks the eyes, not the wrists.
    const wide = shot === 0 || shot === 4
    const close = shot === 3 || shot === 5 || shot === 6
    const fov = wide ? 40 : close ? 33.5 : 35
    const headroom = id === 3 || id === 4 ? 4.8 : 2.1
    const height = wide ? 28.5 + headroom * 0.245 : close ? 41.5 + headroom : 38 + headroom * 0.45
    const x = wide ? (id % 3 === 1 ? 8 : 20) : close ? 19 : shot === 1 ? 8 : 24
    const z = wide ? 156 : close ? 134 : 145
    position.set(x + float * 1.32, 48.2 + float * 0.62, z + (shot === 4 ? 6 : -4) * pull)
    let angle = fov * T.MathUtils.clamp(0.745 / camera.aspect, 1, 1.17)
    if (detail) {
      const drift = reduced ? 0.5 : smooth(age, 0.18, 2.67)
      position.set(response.center.x + 9 - drift * 9, 74 - 5 * drift, 98 - drift * 4)
      const size = response.width * Math.max(id === 1 ? 0.72 : 0.94, 1 / camera.aspect)
      angle = 2 * T.MathUtils.radToDeg(Math.atan(size / 158))
    }
    camera.position.lerp(position, blend)
    camera.fov += (angle - camera.fov) * blend
    const gaze = companion.pose(dt, text, mood, shot, camera.position, stage.wrists, stage.tips)
    const tracking = wide ? 0.24 : 0.66
    center.set(gaze.x * tracking, height + (gaze.y - 50) * tracking, 17)
    if (detail) center.copy(response.center)
    target.lerp(center, blend)
    focus.copy(detail ? center : gaze)
    light.project(renderer, scene)
    stage.draw(target, focus, detail ? 1.37 : wide ? 0.59 : 0.84)
    return true
  }
  let released = false
  function release() {
    if (released) return
    released = true
    canvas.removeEventListener('webglcontextlost', lost)
    companion.dispose()
    stage.dispose()
    light.dispose()
    room.dispose()
    scene.traverse((node) => {
      if (!(node instanceof T.Mesh)) return
      if (node.material instanceof T.MeshBasicMaterial) node.material.map?.dispose()
      node.geometry.dispose()
      node.material.dispose()
    })
    scene.clear()
    renderer.dispose()
  }
  // Keep the still visible while the browser links the programs. If
  // the player leaves mid-compile the scene stops immediately. Only the
  // GPU resources wait for the last pending program query before release.
  let waiting = true
  function ready() {
    waiting = false
    if (closed) release()
  }
  function lost() {
    closed = true
    release()
  }
  canvas.addEventListener('webglcontextlost', lost)
  try {
    stage.prepare().then(ready, ready)
  } catch {
    release()
    return
  }
  return {
    step,
    dispose() {
      if (closed) return
      closed = true
      if (!waiting) release()
    },
    replay() {
      age = 0
    },
    get detail() {
      return insert
    },
    get warming() {
      return !closed && waiting && !renderer.getContext().isContextLost()
    },
  }
}
