import * as T from 'three'
import { buildArchitecture } from './architecture'
import { blocks, props, type Point } from './port'
import { skyline } from './port-train'
import { lens } from './port-lens'
import { canal } from './traffic'
import { surgeCast } from './surge-cast'
import { followRunner } from './surge-scene-camera'
import { climate } from './surge-scene-sky'
import { streets } from './surge-scene-road'
import { lightBlocks, rainfall } from './surge-scene-storm'
import { harbour } from './surge-scene-harbor'
import { footfalls } from './surge-scene-splash'
import type { Surge } from './surge-model'

export interface SurgeView {
  draw(sim: Surge, view: number, w: number, h: number, entrance?: number): void
  project(q: Point, y: number): { x: number; y: number } | undefined
  step(id: number): { x: number; z: number; side: number } | undefined
  dispose(): void
}

export function createSurge(canvas: HTMLCanvasElement): SurgeView | undefined {
  const compact = matchMedia('(pointer:coarse)').matches || navigator.hardwareConcurrency <= 4
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  // The full renderer antialiases into a multisample target before grading.
  // On touch devices we skip that pass and resolve at the canvas instead.
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: compact, powerPreference: 'high-performance' })
  if (!gl) return
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: false, antialias: compact })
  const scene = new T.Scene()
  const city = buildArchitecture(scene, blocks, props)
  const sky = climate(scene, reduced)
  const focus = lightBlocks(scene, sky)
  const express = skyline(scene)
  const edge = canal()
  edge.closed.visible = false
  scene.add(edge.fixed, edge.moving, edge.closed)
  const cast = surgeCast(scene, compact)
  const steps = reduced ? undefined : footfalls(scene, sky, cast.step, compact)
  const asphalt = streets(scene, renderer, sky, compact)
  const weather = rainfall(scene, sky, compact, reduced)
  const flotilla = harbour(scene, sky)
  const cameras = Array.from({ length: 3 }, () => followRunner(reduced))
  const grade = lens(renderer, compact ? 0 : 4)
  const vec = new T.Vector3()
  let camera: T.PerspectiveCamera | undefined
  let prior: Surge | undefined,
    last = -2,
    stamp = -1,
    late = 0,
    low = compact
  function draw(s: Surge, view: number, w: number, h: number, entrance?: number) {
    const p = s.runners[view]
    if (!p || w < 1 || h < 1) return
    if (canvas.width !== w || canvas.height !== h) renderer.setSize(w, h, false)
    const time = s.clock,
      split = w / h < 1.14
    if (prior !== s || time !== last) {
      const now = performance.now()
      const delta = now - stamp
      if (prior === s && time > last && delta < 124 && time - last < 0.14) {
        late = Math.max(0, Math.min(96, late + (delta > 35 ? 3 : -1)))
        if (late > 67) low = true
        else if (!compact && late < 15) low = false
      }
      stamp = now
      last = time
      prior = s
      sky.update(s)
      weather(low)
      flotilla()
      express.update(reduced ? 0 : time + 0.61, 0.89)
      asphalt.update(s)
      cast.update(s, time)
      steps?.(s)
    }
    camera = cameras[view].pose(s, p, w / h)
    if (entrance !== undefined) {
      // Leave the bus at the actual pick-up point, climbing back above
      // the wet roadway to reveal the runner and the first street.
      const pull = T.MathUtils.smoothstep(entrance, -0.05, 0.95)
      const high = Math.sin(Math.PI * pull)
      const bus = s.bus
      camera.position.set(bus.x + (6.2 + 1.1 * high) * (1 - pull), 0.98 + pull * 1.69 + high * 4.7,
        T.MathUtils.lerp(bus.z + 5.2, p.z + 4.36, pull))
      camera.lookAt(T.MathUtils.lerp(bus.x, p.x, pull), 1.49, T.MathUtils.lerp(bus.z, p.z - 1.84, pull ** 2))
      camera.fov = (split ? 63 : 44) + pull * 14
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
    }
    focus(p)
    cast.focus(p)
    city.update(reduced ? 0 : time, 0.82 + 0.16 * sky.at.fronts.value.x, p)
    asphalt.reflect(camera, view, time, low, split)
    grade.expose(scene, camera, 0.83, Math.min(1, p.wave * 1.31), low, 1, reduced ? 0 : Math.min(1, p.rush * 3))
  }
  function project(q: Point, y: number) {
    if (!camera) return
    vec.set(q.x, y, q.z).project(camera)
    if (vec.z < 0 || vec.z > 1 || Math.abs(vec.x) > 1 || Math.abs(vec.y) > 1) return
    return { x: (vec.x + 1) * 0.5, y: (1 - vec.y) * 0.5 }
  }
  function dispose() {
    cast.dispose()
    city.dispose()
    asphalt.dispose()
    sky.dispose()
    grade.dispose()
    scene.traverse((obj) => {
      if (obj instanceof T.InstancedMesh) obj.dispose()
      if (obj instanceof T.Mesh || obj instanceof T.Points) {
        obj.geometry.dispose()
        for (const m of Array.isArray(obj.material) ? obj.material : [obj.material]) m.dispose()
        if (obj instanceof T.SkinnedMesh) obj.skeleton.dispose()
      }
    })
    scene.clear()
    renderer.dispose()
  }
  return { draw, project, step: cast.step, dispose }
}
