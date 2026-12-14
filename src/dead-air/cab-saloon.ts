import * as T from 'three'
import { axle, blueprint, shell, cockpit, greenhouse } from './interceptor-shell'
import { wheel } from './interceptor-wheel'
import { bonnet, prow, tail } from './interceptor-lamps'
import { coachwork } from './interceptor-paint'
import { halation } from './interceptor-effects'
import { weather } from './interceptor-weather'
import { Panels, sides, carbon, chrome, amber, ink, glow } from './interceptor-mesh'

// The night shift is the long-wheelbase, high roof fleet variant. Its
// door checker follows the belly of the shell down to the actual swage.
export function saloon(scene: T.Scene) {
  const p = blueprint(4, '#ffb634', false)
  p.paint = [0xffad25, 2]
  p.dark = [0x903127, 2]
  p.lamp = glow(0x55efff)
  const panels = new Panels(),
    clear = new Panels()
  shell(panels, p)
  greenhouse(panels, p, clear)
  cockpit(panels, p)
  bonnet(panels, p)
  prow(panels, p)
  tail(panels, p)
  for (const s of sides) {
    for (const z of [0, p.wheel]) panels.box(ink, 0.854 * s, 0.454, z, 0.1, 0.753, 0.875)
    panels.grid(carbon, 24, 4, (u, v) => p.door(s, -2.14 + u * 1.595, 0.397 + v * 0.335, 0.009))
    for (let i = 0; i < 14; i++)
      for (let j = 0; j < 2; j++) {
        panels.grid((i + j) % 2 ? [0xffc643, 2] : ink, 2, 2, (u, v) =>
          p.door(s, -2.112 + (i + u) * 0.1096, 0.464 + (j + v) * 0.109, 0.018)
        )
      }
    for (const z of [-1.485, -0.621]) {
      panels.box(carbon, s * 1.125, 0.791, z, 0.062, 0.047, 0.176)
      panels.box(chrome, s * 1.158, 0.805, z, 0.008, 0.009, 0.145)
    }
    for (const offset of [0, 0.013])
      panels.grid(offset ? chrome : ink, 1, 7, (u, v) =>
        p.door(s, -1.233 + offset + u * 0.012, 0.307 + v * 0.552, 0.023)
      )
    panels.box(ink, 0.281 * s, p.height + 0.032, -0.843, 0.071, 0.089, 0.256)
    panels.box(chrome, 0.281 * s, p.height + 0.055, -0.843, 0.089, 0.021, 0.285)
    panels.box(amber, 0.441 * s, p.height + 0.167, -0.844, 0.016, 0.082, 0.241)
  }
  panels.box(carbon, 0, p.height + 0.12, -0.844, 0.871, 0.224, 0.28)
  panels.lens(amber, 0, p.height + 0.153, -0.847, 0.81, 0.157, 0.301, 0.032)
  const glyphs = ['111101111101111', '111101111001111']
  for (const s of sides)
    for (let k = 0; k < 2; k++)
      for (let i = 0; i < 15; i++) {
        if (glyphs[k][i] === '1')
          panels.box(
            ink,
            s * ((k - 0.5) * 0.177 + ((i % 3) - 1) * 0.031),
            p.height + 0.208 - Math.floor(i / 3) * 0.028,
            -0.847 + s * 0.165,
            0.03,
            0.028,
            0.018
          )
      }
  for (const s of sides)
    for (let i = 0; i < 4; i++)
      panels.box(ink, (i - 1.5) * 0.039 + 0.283 * s, p.height + 0.146, -0.847, 0.018, 0.079, 0.335)
  const env = weather(),
    drive = new T.Vector4(),
    engine = new T.Vector2(0.29, 0)
  env.district.value.set(0.82, 0.87, 0.19, 0.3)
  env.rig.value.set(-0.348, p.height - 0.269, (p.rake + p.back) / 2 - 0.051, 0)
  const solid = coachwork(drive, engine, false, false, env)
  const glass = coachwork(drive, engine, false, true, env)
  const hubs = coachwork(drive, engine, false, false, env)
  hubs.defines.WHEELS = 1
  const body = new T.Group()
  body.add(new T.Mesh(panels.finish(), solid), new T.Mesh(clear.finish(), glass), halation(p, drive))
  const tyres = new T.InstancedMesh(wheel(p), hubs, 4)
  const chassis = new T.Group()
  chassis.rotation.y = Math.PI
  chassis.position.z = p.wheel / 2
  chassis.add(body, tyres)
  scene.add(chassis)
  const key = new T.DirectionalLight(0xffc98d, 2.1)
  key.position.set(1, 3, 2)
  const rim = new T.DirectionalLight(0xc189ff, 2.6)
  rim.position.set(-4, 1, -1)
  scene.add(key, rim)
  const axleRef = new T.Object3D()
  return (distance: number) => {
    const angle = -distance / axle
    env.motion.value.set(0.4, 19.5, 1, 0)
    env.chassis.value.set(0, angle, 1, angle)
    drive.set(580 + distance, 0, Math.max(0, (distance - 64) * 0.1), 0)
    body.position.y = 0.006 * Math.sin(distance * 2.37)
    body.rotation.x = 0.003 * Math.sin(distance * 1.14)
    body.rotation.z = 0.003 * Math.cos(distance * 0.35)
    let i = 0
    for (const z of [0, p.wheel])
      for (const side of sides) {
        axleRef.position.set(1.036 * side, axle, z)
        axleRef.rotation.set(angle, 0, side < 0 ? Math.PI : 0, 'YXZ')
        axleRef.updateMatrix()
        tyres.setMatrixAt(i++, axleRef.matrix)
      }
    tyres.instanceMatrix.needsUpdate = true
  }
}
