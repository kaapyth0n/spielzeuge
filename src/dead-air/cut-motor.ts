import * as T from 'three'
import { curve } from './interceptor-mesh'
import { dock, location, inversion, type Road, type Cue } from './cut-motor-light'
import { airlock } from './cut-motor-lock'
import { fairway, skiff } from './cut-motor-craft'
import { bike, highway } from './cut-motor-road'

const { sin, cos, PI } = Math
const smooth = T.MathUtils.smoothstep

/** The approach, return, and missed connection share one physical set per
 * location. Nothing in the vignette mutates a live race or the saved port. */
export function motorShot(scene: T.Scene, camera: T.PerspectiveCamera, key: Road, phase: Cue, hero = 0) {
  const opening = phase === 'in',
    lost = phase === 'loss'
  const shop = location(scene, key, phase)
  const set = key === 'run' ? undefined : dock(shop, scene, key)
  const gate = key === 'run' ? airlock(shop, scene) : undefined
  const road = key === 'drive' ? highway(scene, hero) : key === 'side' ? bike(shop, scene, hero) : undefined
  const craft = key === 'fly' || key === 'top' ? skiff(shop, scene, key === 'fly', hero) : undefined
  const buoys = key === 'top' ? fairway(shop, scene) : undefined
  if (key === 'fly') inversion(scene, shop)
  camera.near = 0.042
  camera.far = 496
  function frame(p: number, t: number) {
    const narrow = 1 - smooth(camera.aspect, 0.49, 1.66)
    const shape = curve(p)
    const slip = Math.sin(PI * p)
    function look(x: number, y: number, z: number, tx: number, ty: number, tz: number, fov: number, roll = 0) {
      camera.position.set(x, y, z)
      camera.lookAt(tx, ty, tz)
      camera.rotateZ(roll)
      camera.fov = fov
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
    }
    function orbit(a: number, r: number, h: number, fov: number, target: number, lead: number, roll: number) {
      look(sin(a) * r, h, -cos(a) * r, 0, target, lead, fov + narrow * 23.1, roll)
    }
    const launch = key === 'side' ? 0.441 : key === 'drive' ? 0.634 : 0.492
    const boost = smooth(p, launch - 0.11, launch + 0.128)
    const speed = opening ? 0.255 + 0.33 * p + 0.421 * boost : lost ? 0.941 * (1 - shape) : 0.113 + 0.591 * (1 - shape)
    // Integrate distances by phase so the same concrete landing and buoys
    // are in shot in a longer dub and in the silent version.
    const motion = opening
      ? 10 * p + 24 * p * p + 51 * Math.max(0, p - launch) ** 2
      : lost
        ? 18 * p * (2 - p)
        : 21 * p - 8 * p * p
    const lights = shop.uniforms
    lights.time.value = t
    lights.motion.value = key === 'run' ? 0 : motion
    lights.speed.value = speed
    if (set) set.position.z = motion
    if (gate) {
      // Rack through the latch to the little service kitchen in the tunnel.
      const k = opening ? p : lost ? 0.871 - 0.813 * p : 0.72 + 0.25 * p
      gate(k, t)
      const draw = smooth(k, 0, 0.389)
      const enter = smooth(k, 0.526, 1.043)
      const path = lost ? 0.71 * shape : 0
      if (phase === 'win') {
        look(0.147 + 0.872 * shape, 1.57 - 0.266 * shape, -3.76 - 0.402 * shape, 0.713, 1.046, -5.154, 37 + narrow * 22)
      } else {
        look(
          0.453 - 0.693 * draw + 0.927 * enter + path,
          2.64 - 0.79 * draw - 0.38 * enter,
          3.78 + 3.26 * draw - 11.316 * enter + narrow * 0.71,
          0.093 + enter * 0.608,
          2.44 - 0.546 * draw - 0.89 * enter - 0.256 * narrow * (1 - enter),
          0.713 - 5.866 * enter,
          32 + 13.8 * draw - 11.6 * enter + narrow * 22,
          0.052 * (1 - draw) - 0.041 * enter
        )
      }
    } else if (road) {
      const car = key === 'drive'
      const slide = lost ? 0.242 * slip : car ? 0.044 * slip : -0.157 * sin((p + 0.03) * PI * 1.72)
      road(motion, t, speed, slide, lost)
      if (opening) {
        if (car) {
          // Begin at the left lamp, run the wheelbase and fall into chase.
          const sweep = smooth(p, 0.072, 0.881),
            lift = smooth(p, 0.674, 1)
          const r = 5.22 + 0.344 * slip + 1.29 * lift + 0.392 * narrow
          const a = 0.363 + 2.691 * sweep
          look(
            sin(a) * r,
            0.737 + 0.381 * slip + 0.762 * lift,
            -cos(a) * r,
            0.43 * (1 - sweep),
            0.554 - 0.341 * narrow + 0.31 * lift,
            -1.476 * (1 - sweep) ** 3 - 0.157 * lift,
            29.1 + 10.2 * slip + 6.74 * lift + 27 * narrow,
            -0.089 * slip
          )
        } else {
          const drop = smooth(p, 0.03, 0.51),
            swivel = smooth(p, 0.324, 1)
          look(
            -1.48 - 2.67 * drop + 1.85 * swivel,
            0.32 + 1.224 * drop - 0.911 * swivel,
            1.66 - 0.87 * drop - 3.63 * swivel,
            0,
            0.476 + 0.377 * drop - 0.26 * narrow,
            0.748 * (1 - drop),
            37 + 4 * drop + 24 * narrow,
            0.066 * slip
          )
        }
      } else if (lost) {
        const scale = car ? 1 : 0.685
        orbit(
          0.812 - 1.114 * shape,
          (6.7 - 1.86 * shape) * scale,
          0.47 + 0.712 * (1 - shape),
          34,
          car ? 0.65 - 0.33 * narrow : 0.809 - 0.216 * narrow,
          car ? -1.31 : -0.411,
          0.081 * slip
        )
      } else {
        orbit(
          PI + 0.842 * (1 - shape),
          (car ? 5.47 : 3.72) + 2.19 * p,
          0.49 + 1.43 * shape,
          car ? 31 : 38,
          0.676 - 0.37 * narrow,
          -0.216 * shape,
          0.066 * slip
        )
      }
    } else if (craft && buoys) {
      buoys.position.z = motion % 30
      const rig = craft(t, speed)
      rig.rotation.set(
        0.034 + 0.023 * sin(t * 4.31),
        -0.084 * slip,
        (lost ? 0.254 : 0.113) * sin(p * PI * 1.623),
        'YXZ'
      )
      rig.position.y = 0.064 + 0.067 * speed + 0.048 * sin(t * 4)
      if (opening) {
        const rise = smooth(p, 0.18, 0.96),
          swing = smooth(p, 0.21, 0.892)
        const az = 0.381 + 2.809 * swing,
          range = 7.21 - 4.58 * rise
        look(
          -Math.sin(az) * range,
          0.86 + 9.734 * rise,
          -Math.cos(az) * range,
          -0.176 * (1 - rise),
          0.553 - 0.35 * narrow - 0.32 * rise,
          -0.29 - 0.027 * rise,
          30 + 17 * rise + 29 * narrow,
          -0.118 * slip
        )
      } else if (lost) {
        orbit(-0.509 + 1.12 * shape, 6.53, 3.98 - 3.09 * shape, 33, 0.61 - 0.45 * narrow, -0.26, 0.162 * slip)
      } else {
        orbit(
          2.84 + 0.77 * shape,
          5.92 + 2.14 * shape,
          0.46 + 2.38 * shape,
          36,
          0.631 - 0.503 * narrow,
          -0.61,
          0.099 * slip
        )
      }
    } else if (craft) {
      const rig = craft(t, speed)
      const climb = smooth(p, 0.224, 0.921)
      const h = opening ? 0.34 + 24 * climb : lost ? 23.4 - 23 * shape : 23.1 + 7 * shape
      rig.position.y = h + 0.047 * sin(t * 4)
      rig.rotation.set((lost ? -0.146 : 0.268) * slip, 0.12 * slip, (lost ? 0.45 : 0.31) * sin(p * PI * 1.89), 'YXZ')
      if (opening) {
        const track = smooth(p, 0.112, 0.924)
        look(
          3.32 - 5.22 * track,
          h + 1.33 + 3.42 * slip,
          4.36 + 3.48 * track,
          0.99 - 1.044 * track,
          h + 0.527 - 0.641 * narrow,
          -0.343 * track,
          39 + 10.36 * track + narrow * 39,
          0.132 * sin(PI * p * 2.013)
        )
      } else if (lost) {
        orbit(-0.838 + 0.451 * shape, 7.36, h + 2.145, 38, h + 0.806 - 0.733 * narrow, -0.44, -0.17 * slip)
      } else {
        orbit(
          2.434 + 0.642 * shape,
          7.99 + 2.669 * shape,
          h + 3.07 - 2.812 * shape,
          41,
          h + 0.753 - 0.611 * narrow,
          -0.19,
          0.084 * slip
        )
      }
    }
  }
  return frame
}
