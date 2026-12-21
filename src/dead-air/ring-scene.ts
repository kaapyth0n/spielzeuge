import * as T from 'three'
import { company } from './ring-cast'
import { stadium } from './ring-stage'
import { lens } from './port-lens'
import type { Turn } from './ring-view'

export function openRing(duel: boolean, preview: boolean) {
  const canvas = document.createElement('canvas')
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
  if (!gl) return
  const scene = new T.Scene()
  const u = duel ? 90 : 54,
    sin = duel ? 0.2 : 0.32,
    cos = Math.sqrt(1 - sin * sin),
    floor = duel ? 319 : 269
  const low = preview || window.innerWidth < 900 || (navigator.hardwareConcurrency || 6) < 5
  const camera = new T.OrthographicCamera(-320 / u, 320 / u, 180 / u, -180 / u, 0.1, 86)
  const offset = (floor - 180) / (u * cos)
  camera.position.set(0, offset + 17 * sin, 17 * cos)
  camera.lookAt(0, offset, 0)
  const key = new T.DirectionalLight(0xffb871, 2.25)
  const blue = new T.DirectionalLight(0x55eaff, 2.46)
  const back = new T.DirectionalLight(0xff478d, 1.65)
  key.position.set(-3, 5, 4)
  blue.position.set(1, 1, -1)
  back.position.set(-2, 0.1, -1)
  scene.add(key, blue, back, new T.HemisphereLight(0xffe6ec, 0x855bcb, 1.66))
  const stage = stadium(scene, duel, low)
  const stencil = !duel && !preview
  const players = company(scene, duel, low, stencil)
  function display() {
    const renderer = new T.WebGLRenderer({ canvas, context: gl!, alpha: false })
    const width = preview ? 640 : low ? 960 : 1280
    renderer.setSize(width, (width * 9) / 16, false)
    return { renderer, grade: lens(renderer, low ? 0 : 4, stencil) }
  }
  let video: ReturnType<typeof display> | undefined = display()
  let lost = false
  const recover = (e: Event) => {
    e.preventDefault()
    lost = true
    // Drop the old context's listeners while its handles are invalid.
    // WebKit rejects freeing those buffers after restoration. Keep the
    // scene and the animated joints so the next draw can resume in place.
    video?.grade.dispose()
    video?.renderer.dispose()
    video = undefined
  }
  const restore = () => {
    lost = false
  }
  canvas.addEventListener('webglcontextlost', recover)
  canvas.addEventListener('webglcontextrestored', restore)
  function draw(c: CanvasRenderingContext2D, state: Turn) {
    if (lost || gl!.isContextLost()) return false
    video ??= display()
    const { elapsed, offset, field, victor, transition } = state
    const focus = state.focus ?? 0
    const starX = victor ? (victor.x - 320) / u : 0
    const starZ = victor ? (victor.y - floor) / (u * sin) : 0
    // Arc the dolly around the lead after impact. Keeping the winner in
    // place avoids a second framing jump when the HUD leaves the picture.
    const entry = state.entrance
    const close = entry === undefined ? 0 : 1 - T.MathUtils.smoothstep(entry, 0.07, 0.96)
    const bearing = focus * (victor?.dir ?? 1) * (duel ? 0.107 : 0.062) + close * 0.37
    const dip = sin - focus * (duel ? 0.036 : 0.041) - close * (sin - 0.073)
    const forward = Math.sqrt(1 - dip * dip)
    const side = Math.sin(bearing)
    const front = Math.cos(bearing)
    const narrow = entry === undefined ? 0 : 1 - T.MathUtils.smoothstep(c.canvas.width / c.canvas.height, 0.5, 1.46)
    const lead = entry !== undefined && field.length ? (field[0].x - 320) / u : 0
    const tx = starX * (1 - front) - starZ * side + T.MathUtils.lerp(close * (lead + 0.28), lead + 0.41 - 0.34 * close, narrow)
    const tz = starZ * (1 - front) + starX * side
    const ty = T.MathUtils.lerp((floor - 180) / (u * forward), 1.03, close)
    if (entry !== undefined) {
      camera.zoom = 1.03 + close * (duel ? 0.72 : 1.94) * (1 - narrow * 0.24)
      camera.updateProjectionMatrix()
    }
    camera.position.set(tx + 17 * forward * side, ty + 17 * dip, tz + 17 * forward * front)
    camera.lookAt(tx, ty, tz)
    const boss = field.find((f) => f.id === 5)
    const drop = boss && !boss.hp ? Math.max(0, boss.death - (boss.fall?.duration ?? 19)) : 0
    stage.turbine.set(boss?.fury ? 1 : 0, drop)
    stage.focus.set(starX, starZ, focus)
    stage.update(state)
    players.update(field, elapsed, victor, transition, offset)
    const flare = !state.reduced && state.stop > 0 ? Math.min(1, state.shake / 6) : 0
    key.intensity = 2.25 + flare * 0.74
    blue.intensity = 2.46 + flare * 0.7
    const charge = state.alarm > 0 ? 1 - state.alarm / 76 : 0
    back.intensity = 1.65 + (state.reduced ? 0 : 0.74 * charge)
    video.grade.expose(scene, camera, 0.46, flare * 0.19, preview)
    c.save()
    c.imageSmoothingEnabled = true
    c.drawImage(canvas, 0, 0, 640, 360)
    c.restore()
    return true
  }
  function dispose() {
    canvas.removeEventListener('webglcontextlost', recover)
    canvas.removeEventListener('webglcontextrestored', restore)
    stage.dispose()
    players.dispose()
    video?.grade.dispose()
    scene.clear()
    video?.renderer.dispose()
    video?.renderer.forceContextLoss()
    video = undefined
  }
  return { draw, dispose, canvas }
}
