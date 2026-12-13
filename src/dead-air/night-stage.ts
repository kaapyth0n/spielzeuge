import * as T from 'three'
import { carriage } from './night-carriage'
import { interiorLight } from './night-forge'
import { keepsake } from './night-keepsakes'
import { lamplight } from './night-light'
import { shadowRig } from './night-shadow'
import { lens } from './night-lens'
import { guest } from './night-performance'

export type NightMood = 'warm' | 'sad' | 'guarded' | 'calm' | 'urgent'
export interface NightStage {
  step(dt: number, text: string, mood: NightMood, shot: number, beam?: number): boolean
  dispose(): void
}

export function night(canvas: HTMLCanvasElement, id: number, reduced: boolean): NightStage | undefined {
  if (typeof window === 'undefined' || !Number.isInteger(id) || id < 0 || id > 5) return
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
  scene.background = new T.Color(0x190f27)
  const time = { value: 0 }
  const surface = interiorLight(time)
  const key = shadowRig(small)
  const stage = lens(renderer, scene, time, small, key.uniforms)
  const room = carriage(scene, surface, time)
  const parcel = keepsake(scene, surface, id)
  const turn = lamplight(parcel, surface, id)
  const companion = guest(scene, id, time, reduced, key.uniforms)
  const { camera } = stage
  const aim = new T.Vector3(),
    position = new T.Vector3(),
    center = new T.Vector3(),
    focus = new T.Vector3(),
    item = new T.Vector3(1, 1.1, 66)
  let previous = '',
    previousShot = -1,
    variant = 0,
    age = 0,
    clock = 0,
    distance = 0,
    closed = false
  const side = [-1, 1, 1, -1, 1, -1][id]
  function step(delta: number, text: string, mood: NightMood, shot: number, beam?: number) {
    if (closed || renderer.getContext().isContextLost()) return false
    const dt = Math.max(0, Math.min(0.1, delta))
    stage.resize()
    const first = previousShot < 0
    if (previousShot !== shot || previous !== text) {
      age = 0
      previousShot = shot
      previous = text
      variant = (variant + 1) % 3
    }
    age += dt
    clock += dt
    time.value = reduced ? 0 : clock
    room.run(time.value)
    const offset = turn(beam, dt, reduced || first)
    const a = camera.aspect
    const width = Math.min(1, a)
    const sway = reduced ? 0 : Math.sin(clock * 0.527)
    const push = reduced ? 0 : 1 - Math.exp(-age * 0.31)
    const sign = side * (variant === 2 ? -1 : 1)
    let fov = 40,
      z = 153 - push * 5,
      x = 22 * side,
      y = 49
    center.set(-2 * side, 30.5, 20)
    if (shot === 1) {
      fov = 34
      x = sign * 29
      z = 139 - 6 * push
      y = 48
      center.set(-3 * sign, 39, 19)
    } else if (shot === 2) {
      fov = 28
      z = 115 - 3 * push
      x = sign * 18
      y = 52
      center.set(1 * sign, 45, 19)
    } else if (shot === 3) {
      fov = 24
      z = 111
      x = 16 * side
      y = 75 - 4 * push
      center.set(1, 1.7, 65.9)
      if (beam !== undefined) {
        x = 2 + offset * 0.24
        y = 78
        z = 99
        center.x += offset * 0.27
        fov = 21.5
      }
    } else if (shot === 4) {
      fov = 38
      x = side * -25
      z = 158 + 14 * push
      center.set(side * 3.1, 28, 21)
    }
    fov *= Math.max(1, (shot === 2 ? 0.86 : 0.8) / a)
    position.set(x * width + sway * 1.72, y + sway * 0.48, z)
    const blend = first || reduced ? 1 : 1 - Math.exp(-dt * 5.7)
    camera.position.lerp(position, blend)
    camera.fov += (fov - camera.fov) * blend
    const gaze = companion.pose(dt, text, mood, shot, camera.position, stage.wrists, stage.tips, beam)
    if (shot === 1 || shot === 2) {
      const follow = shot === 2 ? 0.88 : 0.51
      center.x += gaze.x * follow
      center.y += (gaze.y - 50) * follow
    }
    aim.lerp(center, blend)
    distance += ((shot === 3 ? 1 : 0) - distance) * blend
    focus.copy(gaze).lerp(item, distance)
    key.project(renderer, scene)
    stage.draw(aim, focus, 1.07 + distance * 0.44)
    return true
  }
  function dispose() {
    if (closed) return
    closed = true
    companion.dispose()
    room.cleanup()
    stage.dispose()
    key.dispose()
    scene.traverse((child) => {
      if (child instanceof T.Mesh) {
        child.geometry.dispose()
        if (child.material instanceof T.MeshBasicMaterial) child.material.map?.dispose()
        child.material.dispose()
      }
    })
    scene.clear()
    renderer.dispose()
  }
  return { step, dispose }
}
