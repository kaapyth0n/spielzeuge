import * as T from 'three'
import { shadowRig } from './night-shadow'
import { printStage } from './frequency-lens'
import { terrace } from './frequency-roof'
import { port } from './frequency-port'
import { backdrop } from './frequency-air'
import { protagonist } from './frequency-avatar'
import type { ActorPerformance } from './actors-performance'

export interface FrequencyStage {
  step(dt: number, id: number, over: number, px: number, py: number, take?: ActorPerformance): boolean
  dispose(): void
}

export function frequencyStage(canvas: HTMLCanvasElement, id: number, reduced: boolean): FrequencyStage | undefined {
  if (typeof window === 'undefined' || !Number.isInteger(id) || id < 0 || id > 2) return
  let renderer: T.WebGLRenderer
  try {
    const context = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
    if (!context || context.isContextLost()) return
    renderer = new T.WebGLRenderer({ canvas, context, alpha: false })
  } catch {
    return
  }
  const small = window.matchMedia?.('(pointer:coarse)').matches ?? false
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(29, 1, 5, 85000)
  const background = new T.Scene()
  background.background = new T.Color(0x39203b)
  const key = shadowRig(small)
  const time = { value: 0 }
  const sky = backdrop(background, time)
  const town = port(background, sky.sky, small)
  const roof = terrace(scene, sky.sky, small, reduced)
  const print = printStage(renderer, sky.sky, small)
  const cast: ReturnType<typeof protagonist>[] = []
  const aim = new T.Vector3()
  let closed = false,
    last = -1,
    cut = 0,
    eyeX = 0,
    eyeY = 0
  let width = 0,
    height = 0
  function step(delta: number, who: number, over: number, px: number, py: number, take?: ActorPerformance) {
    if (closed || renderer.getContext().isContextLost()) return false
    const dt = Math.max(0, Math.min(0.1, delta))
    if (!reduced) time.value += dt
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return true
    if (width !== w || height !== h) {
      width = w
      height = h
      const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt((small ? 1.18e6 : 2.54e6) / (w * h)))
      renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false)
      print.resize(canvas.width, canvas.height)
    }
    who = Number.isInteger(who) && who >= 0 && who < 3 ? who : id
    const actor = (cast[who] ??= protagonist(scene, who, time, reduced, key.uniforms))
    cast.forEach((a) => (a.root.visible = a === actor))
    const reset = last !== who
    if (reset && last >= 0 && !reduced) cut = 0.65
    last = who
    cut *= Math.exp(-dt * 19)
    const eyes = actor.pose(dt, over, px, py, reset, take)
    const a = width / height
    const mobile = Math.max(0, Math.min(1, (1.02 - a) * 3.1))
    sky.frame(a, mobile)
    const anchorX = 0.751 - 0.094 * mobile
    const anchorY = 0.357 - 0.088 * mobile
    const depth = 152
    const span = 76 + mobile * 68
    camera.fov = (Math.atan2(span * 0.5, depth) * 360) / Math.PI
    camera.setViewOffset(a, 1, (0.5 - anchorX) * a, 0.5 - anchorY, a, 1)
    const t = time.value
    const smooth = reset ? 1 : 1 - Math.exp(-dt * 3.49)
    eyeX += ((reduced ? 0 : px) - eyeX) * smooth
    eyeY += ((reduced ? 0 : py) - eyeY) * smooth
    camera.position.set(
      eyeX * 3.76 + Math.sin(t * 0.412) * 2.141,
      32 - eyeY * 1.79 + 0.58 * Math.sin(t * 0.33),
      depth + 1.79 * Math.sin(t * 0.56)
    )
    aim.set(eyes.x * 0.18 - 2.37, 48.861 + (eyes.y - 49) * 0.16, 7.36)
    camera.lookAt(aim)
    camera.updateProjectionMatrix()
    key.project(renderer, scene)
    print.draw(camera, background, scene, cut)
    return true
  }
  function dispose() {
    if (closed) return
    closed = true
    for (const a of cast) if (a) a.dispose()
    roof.dispose()
    print.dispose()
    town.dispose()
    sky.dispose()
    key.dispose()
    renderer.dispose()
  }
  return { step, dispose }
}
