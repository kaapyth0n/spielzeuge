import { relayModels } from './relay-race-gl'
import * as T from 'three'
import { interceptor } from './interceptor'
import { lens } from './port-lens'
import { viaduct, roadFrame } from './viaduct'
import { blueTube, tintTube } from './viaduct-course'
import { fixtures } from './race-fixtures'
import { clamp, type Race, type Driver } from './races'
import type { Mirage } from './race-lap'

function pose(race: Race, o: T.Group, p: Pick<Driver, 's' | 'x' | 'vx' | 'flight' | 'pitch'>, slew = 0) {
  const base = roadFrame(race, p.s)
  o.position.set(p.x * 6.3, p.flight, 0).applyMatrix4(base)
  o.quaternion.setFromRotationMatrix(base)
  o.rotateY(-p.vx * 4.85 - slew)
  o.rotateX(p.pitch)
}
function ghost(car: T.Group) {
  const group = new T.Group()
  const cyan = new T.ShaderMaterial({
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.FrontSide,
    uniforms: {},
    vertexShader: `varying vec3 local;
      void main(){
       local=position;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `varying vec3 local;
      void main(){
        float line=step(.73,fract(local.y*9.));
        gl_FragColor=vec4(.19,.89,1.,.04+.134*line);
        #include <colorspace_fragment>
      }`,
  })
  let skin: T.BufferGeometry | undefined
  car.traverse((o) => {
    if (
      o instanceof T.Mesh &&
      !(o instanceof T.InstancedMesh) &&
      o.geometry.getAttribute('position').count > 300 &&
      !skin
    ) {
      skin = o.geometry
      group.add(new T.Mesh(skin, cyan))
    }
  })
  return {
    group,
    dispose() {
      cyan.dispose()
    },
  }
}

export function createRaceView(race: Race, preview: boolean) {
  // One depth buffer and renderer for all pilots. A camera is allowed to
  // cull cars and scenery but never to update the simulation.
  const canvas = document.createElement('canvas')
  const compact = window.innerWidth < 900 || (navigator.hardwareConcurrency || 6) < 5
  const low = preview || compact
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
  if (!gl) return
  const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: false })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(51, 16 / 9, 0.11, 650)
  const hemi = new T.HemisphereLight(0xffe6ec, 0x7d52c4, 1.65)
  const sun = new T.DirectionalLight(0xff914d, 2.45)
  const rim = new T.DirectionalLight(0x80eaff, 1.85)
  sun.position.set(-0.7, 0.45, -1)
  rim.position.set(1, 0.67, 0.67)
  scene.add(sun, rim, hemi)
  const grade = lens(renderer, race.cars.length > 4 || compact ? 0 : 4)
  const road = viaduct(race, scene, low)
  const works = fixtures(scene, race)
  const relay = race.relay ? relayModels(scene, race) : undefined
  const garage = race.cars.map((car) => interceptor(car.id, low, car.chassis))
  const shadow = ghost(garage[0].group)
  scene.add(...garage.map((v) => v.group), shadow.group)
  const follow = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let lost = false,
    disposed = false
  const lose = (e: Event) => {
    e.preventDefault()
    lost = true
  }
  const restore = () => {
    lost = false
  }
  canvas.addEventListener('webglcontextlost', lose)
  canvas.addEventListener('webglcontextrestored', restore)
  const aim = new T.Vector3(),
    up = new T.Vector3(),
    forward = new T.Vector3()
  const ice = new T.Color(0x70eaff),
    pink = new T.Color(0xff57aa),
    sky = new T.Color(0xffe6ec)
  const key = new T.Color(0xff914d)
  const f = (t: number) => t * t * (3 - 2 * t)
  function followCar(p: Driver, countdown: number, n: number, shot: number) {
    const compact = n > 1 || camera.aspect < 1.46
    const base = roadFrame(race, p.s)
    const m = follow ? 0 : 1
    const intro = f(clamp((countdown - 22) / 98, 0, 1)) * m
    const speed = clamp((p.v - 0.97) * 1.48, 0, 1)
    const shake = clamp((p.hit - 31) / 11, 0, 1) * m
    const sway = shake * 0.147 * Math.cos(race.t * 1.41) + m * p.vx * 5.7
    // A diagonal dolly across the paint on the grid, then an undamped
    // view of the road ahead. Don't change input when camera motion is off.
    const azimuth = intro * (p.id === 2 ? -0.96 : 1.04)
    const back = (compact ? 8.2 : 7.46) + 0.21 * speed - 2.31 * intro
    const height = 3.14 - 0.92 * intro + speed * 0.11 + p.flight * 0.78
    const tx = clamp(p.x * 6.16 - sway + Math.sin(azimuth) * back, -5.7, 5.7)
    camera.position
      .set(
        tx,
        height + 0.018 * m * Math.sin(race.t * 0.31) + shake * 0.12 * Math.sin(race.t * 2.7),
        Math.cos(azimuth) * back
      )
      .applyMatrix4(base)
    up.setFromMatrixColumn(base, 1).lerp(T.Object3D.DEFAULT_UP, 0.43).normalize()
    camera.up.copy(up)
    forward.setFromMatrixColumn(roadFrame(race, p.s + 16), 2)
    aim.set(p.x * 5.86 + sway * 0.77, 2.04 + p.flight * 0.76, -0.55).applyMatrix4(base)
    aim.addScaledVector(forward, -11 * (1 - intro))
    aim.addScaledVector(up, -1.03 * (1 - intro) - 1.04 * intro)
    camera.lookAt(aim)
    camera.rotateZ(-p.vx * 0.64 * m)
    camera.fov = (compact ? 56 + (n - 2) * 5 : 50.5) + m * speed * 6 + intro * 3
    if (shot > 0) {
      const look = garage[p.id].group
      const side = -clamp(0.65 + p.x * 1.98, -1, 1)
      const tick = race.t / 60
      if (shot === 1) {
        // Camera car just off the rear quarter, always on the free side.
        camera.position
          .set(
            p.x * 6.3 + side * (4.12 + Math.sin(tick * 0.83) * 0.44),
            1.41 + p.flight,
            4.8 - 1.42 * side * side + Math.cos(tick * 0.92) * 0.32
          )
          .applyMatrix4(base)
        aim
          .set(0.05 * side, 0.81, -1.47)
          .applyQuaternion(look.quaternion)
          .add(look.position)
        camera.fov = 38.2
      } else if (shot === 2) {
        // High pursuit, keeping below the trusses in the tunnels.
        camera.position.set(p.x * 4.3, 5.3 + p.flight * 0.78, 3.74).applyMatrix4(base)
        aim.set(0, 0.33, -1.62).applyQuaternion(look.quaternion).add(look.position)
        camera.fov = 52
      } else {
        // Front-facing view mounted on the bonnet of the chase vehicle.
        camera.position.set(p.x * 6.3 + side * 2.88, 1.77 + p.flight, -9.41).applyMatrix4(base)
        aim.set(0, 0.78, -1.43).applyQuaternion(look.quaternion).add(look.position)
        camera.fov = 34
      }
      camera.lookAt(aim)
    }
    camera.updateProjectionMatrix()
    const tube = tintTube(p.s),
      blue = blueTube(p.s)
    sun.color.copy(key).lerp(pink, tube).lerp(ice, blue)
    sun.intensity = 2.45 + 0.62 * (tube + blue)
    hemi.color
      .copy(sky)
      .lerp(pink, tube * 0.8)
      .lerp(ice, blue * 0.8)
    hemi.intensity = 1.65 - 0.65 * (tube + blue)
    return { speed: speed * m, glow: 0.39 + 0.56 * (tube + blue) }
  }
  function draw(c: CanvasRenderingContext2D, views: Driver[], countdown: number, trace?: Mirage, shot = 0) {
    if (disposed || lost || gl!.isContextLost()) return false
    const w = c.canvas.width,
      h = c.canvas.height
    const width = preview ? 640 : Math.min(w, compact ? 960 : 1600),
      height = Math.round((width * h) / w)
    if (canvas.width !== width || canvas.height !== height) renderer.setSize(width, height, false)
    const n = views.length
    for (const o of race.cars) {
      const obj = garage[o.id]
      pose(race, obj.group, o, o.swing + (o.drift ? o.vx * 4.7 : 0))
      obj.update(o, race.t)
    }
    works.update(race.t)
    relay?.update()
    const rival =
      trace &&
      n === 1 &&
      trace.s > views[0].s - 2.5 &&
      trace.s < views[0].s + 170 &&
      (Math.abs(trace.x - views[0].x) > 0.39 || Math.abs(trace.s - views[0].s) > 5)
    shadow.group.visible = !!rival
    if (rival) pose(race, shadow.group, trace)
    renderer.setScissorTest(n > 1)
    for (const [index, p] of views.entries()) {
      const x = Math.floor((index * width) / n),
        span = Math.floor(((index + 1) * width) / n) - x
      camera.aspect = span / height
      renderer.setViewport(x, 0, span, height)
      renderer.setScissor(x, 0, span, height)
      const { speed, glow } = followCar(p, countdown, n, shot)
      for (const o of race.cars) {
        const dz = o.s - p.s
        garage[o.id].group.visible =
          o === p ||
          (!race.relay?.crew[o.id]?.docked &&
            dz < (shot === 3 ? 4 : 230) &&
            dz > (shot === 3 ? -115 : -5) &&
            !(dz < 0.1 && Math.abs(o.x - p.x) < 0.335 && Math.abs(o.flight - p.flight) < 1.9))
      }
      road.update(p.s, race.t, shot === 3)
      grade.expose(scene, camera, glow, p.boost ? 0.29 : p.burst ? 0.35 : 0, preview, n, speed * 0.87)
    }
    c.save()
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.imageSmoothingEnabled = true
    c.drawImage(canvas, 0, 0, w, h)
    c.restore()
    return true
  }
  function dispose() {
    disposed = true
    canvas.removeEventListener('webglcontextlost', lose)
    canvas.removeEventListener('webglcontextrestored', restore)
    for (const car of garage) car.dispose()
    shadow.dispose()
    works.dispose()
    relay?.dispose()
    road.dispose()
    grade.dispose()
    scene.clear()
    renderer.dispose()
    renderer.forceContextLoss()
  }
  return { draw, dispose, canvas }
}
