import * as T from 'three'
import { lens } from './port-lens'
import { pairing } from './interceptor-grid'
import { slipway } from './interceptor-slip'
import { quay } from './interceptor-quay'
import { curve } from './interceptor-mesh'

/** One exposable, orbitable bay. id = actual pilot & chassis, slot = player colour.
 * angle is absolute radians. At zero the near side and front are both visible. */
export function pit(canvas: HTMLCanvasElement, reduced: boolean) {
  let renderer: T.WebGLRenderer
  try {
    const context = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
    if (!context) return
    renderer = new T.WebGLRenderer({ canvas, context })
  } catch {
    return
  }
  const camera = new T.PerspectiveCamera(26, 1, 0.08, 128)
  camera.rotation.order = 'YXZ'
  camera.layers.enable(2)
  const scene = new T.Scene()
  const stage = slipway()
  const backdrop = quay()
  const glass = lens(renderer, 4)
  const sun = new T.DirectionalLight(0xffb98a, 2.1)
  sun.position.set(-4, 5, -4)
  const sky = new T.HemisphereLight(0xffe6df, 0x985bda, 1.56)
  const rim = new T.DirectionalLight(0x54f4ff, 2.55)
  rim.position.set(1, 1, 1)
  const edge = new T.DirectionalLight(0xff1a68, 1.75)
  edge.position.set(-1.5, 0.4, 1)
  scene.add(stage.sky, stage.slab, sun, sky, rim, edge, backdrop.scene)
  let pair: ReturnType<typeof pairing> | undefined
  let time = 0.71,
    disposed = false
  function step(dt: number, id: number, angle: number, course: number, slot = 0, zoom = 0) {
    if (disposed || renderer.getContext().isContextLost()) return false
    const width = canvas.clientWidth || canvas.width || 1
    const height = canvas.clientHeight || canvas.height || 1
    const ratio = width / height
    const dpr = Math.min(globalThis.devicePixelRatio || 1, 1.75, Math.sqrt(2190000 / (width * height)))
    const w = Math.max(2, Math.round(width * dpr))
    const h = Math.max(2, Math.round(height * dpr))
    if (w !== canvas.width || h !== canvas.height) renderer.setSize(w, h, false)
    const night = course === 1 ? 1 : 0
    const pilot = id === 1 || id === 2 ? id : 0
    const paint = slot === 2 || slot === 1 ? slot : 0
    if (!pair || pair.id !== pilot || pair.slot !== paint) {
      pair?.dispose()
      pair = pairing(pilot, paint)
      scene.add(pair.scene)
    }
    const lapse = reduced ? 0 : Math.min(0.083, Math.max(0, dt))
    time += lapse
    const orbit = angle - 0.827 + (reduced ? 0 : 0.066 * Math.sin((time - 0.71) * 0.531))
    const portrait = 1 - curve((ratio - 0.64) / 0.61)
    const close = curve(zoom)
    const driver = close * curve(0.23 - Math.sin(orbit))
    const radius = 7.8 - 2.28 * close
    const span = T.MathUtils.lerp(Math.max(3.52, Math.min(7.25, 5.89 / ratio)), 1.59 + portrait * 1.68, close)
    const ox = T.MathUtils.lerp(-0.12 - 0.43 * portrait, -1.586, driver)
    const oz = T.MathUtils.lerp(-1.34 - 0.18 * portrait, -2.066, driver)
    const eye = 1.43 + 0.58 * portrait + (reduced ? 0 : 0.112 * Math.sin(time * 0.49))
    camera.position.set(ox + radius * Math.sin(orbit), eye, oz - radius * Math.cos(orbit))
    camera.lookAt(ox, T.MathUtils.lerp(0.766 - 0.54 * portrait, 0.86 + 0.48 * driver - 0.24 * portrait, close), oz)
    camera.aspect = ratio
    camera.fov = T.MathUtils.radToDeg(2 * Math.atan2(span * 0.5, radius))
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    sun.color.setHex(night ? 0xffcad6 : 0xffae79)
    sky.color.setHex(night ? 0xc0e5ff : 0xffe5ec)
    edge.color.setHex(night ? 0x9262ff : 0xff236b)
    pair.step(time, lapse, camera.position, night, reduced)
    backdrop.step(time, night)
    stage.capture(renderer, scene, camera, time, night, pair.boots)
    glass.expose(scene, camera, night * 0.54, 0, false, 1, 0, radius + 5.88)
    return true
  }
  return {
    step,
    dispose() {
      if (disposed) return
      disposed = true
      pair?.dispose()
      stage.dispose()
      backdrop.dispose()
      glass.dispose()
      renderer.dispose()
    },
  }
}
