import * as T from 'three'
import { caller } from './first-light-caller'
import { optics } from './first-light-glass'
import { pier, stop } from './first-light-pier'

export type FirstLightFrame = {
  time: number
  flood: number
  future: number
  tuning: number
  path: number
  reduced: boolean
  speaker?: string
  spoken?: number
  text?: string
  duration?: number
  touch?: { x: number; y: number; age: number }
  reply?: number
}

const { smoothstep: smooth, lerp: mix, clamp } = T.MathUtils
export function firstLightView(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
  if (!context) throw new Error('No 3D context')
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: false })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(42, 1, 0.075, 350)
  const quay = pier(scene)
  const vera = caller(scene, quay)
  const glass = optics(renderer, scene)
  const u = glass.uniforms
  let closed = false
  let old = 0,
    look = 0,
    tilt = 0,
    approach = 0
  function pin(p: T.Vector3, x: number, y: number, z: number, radius: number) {
    p.set(x, y, z).project(camera)
    p.set(0.5 + 0.5 * p.x, 0.5 + 0.5 * p.y, radius)
  }
  function draw(frame: FirstLightFrame) {
    if (closed) return
    if (renderer.getContext().isContextLost()) throw new Error('3D context lost')
    const cw = Math.max(1, canvas.clientWidth || canvas.parentElement?.clientWidth || innerWidth)
    const ch = Math.max(1, canvas.clientHeight || canvas.parentElement?.clientHeight || innerHeight)
    // Capping the drawing buffer matters here. The glass uses a second
    // camera, a depth surface and two mip chains, even on a phone.
    const scale = Math.min(devicePixelRatio || 1, 2.08, Math.sqrt(1760000 / (cw * ch)), 1860 / Math.max(cw, ch))
    const w = Math.round(cw * scale),
      h = Math.round(ch * scale)
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false)
    const { flood, future, reduced, tuning, path, time } = frame
    const dt = clamp(time - old, 0, 0.2)
    old = time
    const t = reduced ? 1.66 : time
    const narrow = 1 - smooth(w / h, 0.51, 1.52)
    const width = clamp(w / h, 0.32, 2.52)
    const response = 1 - smooth(Math.abs(tuning), 0, 0.23)
    const active = smooth(future, 0.3, 1)
    const dir = path || tuning * 0.63
    look = reduced ? 0 : mix(look, active * dir, 1 - Math.exp(-dt * 5.7))
    tilt = reduced ? 0 : mix(tilt, path, 1 - Math.exp(-dt * 4.29))
    // A quick tap through the first replies still gets the close-up.
    if (frame.speaker === 'vera' && !future) approach = Math.min(1, approach + dt * 0.87)
    const close = smooth(time, 2.84, 8.17)
    const dolly = reduced
      ? Number(frame.speaker === 'vera' && !flood)
      : Math.max(smooth(approach, 0, 1), close) * (1 - smooth(flood, 0, 0.23))
    const rolling = reduced ? 0 : Math.sin(time * 1.1)
    const collision = reduced ? 0 : Math.sin(flood * Math.PI) * smooth(flood, 0.06, 0.33)
    const water = -0.018 + 3.26 * smooth(flood, 0.22, 0.78)
    const height = 1.35 + (0.39 - 0.12 * narrow) * dolly + 0.2 * smooth(flood, 0, 0.56)
    const surface = mix(height, 3.59, smooth(future, 0.05, 0.83))
    const wide = 1 + Math.max(0, 1.03 - width) * 0.82
    const z = mix(6.31 * wide, 2.34 * wide, dolly) + 1.18 * future
    const chase = reduced ? 0 : smooth(flood, 0.223, 0.412) * (1 - smooth(flood, 0.462, 0.715))
    const x =
      mix(
        (0.14 - 0.61 * (1 - smooth(t, 0.1, 3.94))) * (1 - 0.9 * narrow) - 0.156 * narrow,
        0.551 - 0.056 * narrow,
        dolly
      ) -
      future * 0.53 +
      look * 0.53 -
      0.72 * chase
    const pitch = mix(-0.056 - 0.009 * dolly, -0.14 + 0.036 * narrow, future) + collision * 0.019 * Math.sin(time * 8.6)
    const yaw = 0.013 - 0.021 * dolly - 0.098 * look
    camera.fov = mix(42, 31.7, dolly) + 9 * future + 7 * narrow
    camera.aspect = w / h
    camera.position.set(
      x + rolling * 0.026,
      surface + 0.01 * Math.sin(t * 1.4) + collision * 0.054 * Math.cos(time * 12.7),
      z + 0.05 * Math.sin(t * 0.59)
    )
    camera.rotation.set(pitch, yaw + collision * 0.022 * Math.sin(time * 9.3), 0, 'YXZ')
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    const span = Math.tan((camera.fov * Math.PI) / 360)
    const spread = Math.min(width, 1.8) * 0.379
    const spacing = Math.max(0.144, 0.57 * spread)
    quay.mast.position.x = -spacing * 61.5
    quay.worksMesh.position.x = spacing * 52.7
    // The line across the bay is open again, on a much slower schedule.
    const railTime = future > 0.11 ? t * 0.65 + 11 : Math.min(11.1, t + 0.92)
    quay.traffic.update(reduced ? 1.14 : railTime, 1)
    vera.animate(frame, time)
    u.closeup.value = dolly
    u.nearWater.value = z
    u.time.value = quay.uniforms.time.value = t
    u.late.value = quay.uniforms.late.value = future
    u.storm.value = flood
    quay.uniforms.storm.value = collision
    u.still.value = +reduced
    const tap = frame.touch
    if (tap && !reduced) u.touch.value.set(tap.x, 1 - tap.y, tap.age)
    else u.touch.value.z = -1
    u.level.value = quay.uniforms.water.value = water
    // The studio answers Nika and the factory's line comes alive for Lada.
    const calling = frame.speaker === 'lada' ? 1 : frame.speaker === 'nika' ? -0.82 : 0
    u.selection.value = quay.uniforms.choice.value = path ? (reduced ? path : tilt) : calling * 0.46 * active
    u.focus.value = response
    const beats = reduced ? 0.7 : (1 + Math.cos(t * 6.28)) * 0.5
    const pulse = active * response * (0.47 + 0.53 * beats * beats * beats)
    u.beat.value = quay.uniforms.pulse.value = pulse
    pin(u.stop.value, ...stop, 0.058 / (span * z))
    pin(u.phone.value, 1.19, 1.71, -0.1, 0.048 / (span * z))
    pin(u.mast.value, quay.mast.position.x, 18.86, -57, 0.048 / span)
    pin(u.mill.value, quay.worksMesh.position.x - 1.6, 11.86, -45, 0.046 / span)
    glass.draw(camera, quay.uniforms.mirror)
  }
  function dispose() {
    if (closed) return
    closed = true
    vera.dispose()
    const objects = new Set<T.Material | T.BufferGeometry>()
    scene.traverse((node) => {
      if (node instanceof T.Mesh) {
        objects.add(node.geometry)
        for (const mat of [node.material].flat()) objects.add(mat)
      }
    })
    for (const resource of objects) resource.dispose()
    quay.atlas.dispose()
    glass.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
  }
  return { draw, dispose }
}
