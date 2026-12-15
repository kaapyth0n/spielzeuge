import * as T from 'three'
import { interceptor } from './interceptor'
import { carAngle } from './race-tyres'
import type { Driver } from './races'

// Orthographic lens aligned to the race timing loop. No perspective,
// spectator camera or interpolation beyond the transponder crossing.
export function overhead(c: CanvasRenderingContext2D, pilots: Driver[], finish: number, t: number, scale: number) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return false
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true })
  const scene = new T.Scene()
  const width = c.canvas.width / (2 * scale),
    height = c.canvas.height / (2 * scale)
  const camera = new T.OrthographicCamera(-width, width, height, -height, 0.1, 46)
  // Each model is at full detail. X points down the print and -Z points
  // in the direction of travel.
  camera.position.set(0, 19, 0)
  camera.up.set(-1, 0, 0)
  camera.lookAt(0, 0, 0)
  const rigs: ReturnType<typeof interceptor>[] = []
  const traffic = { cars: pilots, course: () => 0 }
  try {
    renderer.setSize(c.canvas.width, c.canvas.height, false)
    const ambient = new T.HemisphereLight(0xffeff2, 0x423c75, 1.3)
    const fill = new T.DirectionalLight(0xffbe80, 2.1)
    fill.position.set(-2, 3, -0.6)
    scene.add(ambient, fill)
    for (const p of pilots) {
      const rig = interceptor(p.id, false, p.chassis, true)
      rigs.push(rig)
      scene.add(rig.group)
      rig.group.position.set(p.x * 6.3, 0, finish - p.s)
      rig.group.rotation.y = -carAngle(p)
      rig.update(p, t, traffic)
      // Keep the body, running gear and shadow. Turn off speed-line particles
      // and lens flare for the line scan.
      rig.group.children.forEach((node) => {
        if (node instanceof T.Points) node.visible = false
      })
    }
    renderer.setClearColor(0, 0)
    renderer.render(scene, camera)
    c.drawImage(canvas, 0, 0)
    return true
  } finally {
    rigs.forEach((q) => q.dispose())
    renderer.dispose()
    renderer.forceContextLoss()
  }
}
