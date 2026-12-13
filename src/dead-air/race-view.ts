import { relayModels } from './relay-race-gl'
import * as T from 'three'
import { interceptor } from './interceptor'
import { wheelhouse } from './interceptor-cabin'
import { sprintForce } from './race-photo'
import { lens } from './port-lens'
import { viaduct, roadFrame } from './viaduct'
import { blueTube, tintTube, midnight } from './viaduct-course'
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
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: !low && race.cars.length <= 4,
    powerPreference: 'high-performance',
  })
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
  const follow = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const garage = race.cars.map((car) =>
    car.rival
      ? interceptor(3 + car.rival.index, low, 3 + car.rival.index, follow)
      : interceptor(car.id, low, car.chassis, follow)
  )
  const fleet = garage.map((o) => o.group)
  const shadow = ghost(garage[0].group)
  scene.add(...garage.map((v) => v.group), shadow.group)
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
  const key = new T.Color(0xff914d),
    violet = new T.Color(0x9582ff)
  const rear = new T.PerspectiveCamera(26, 3.8, 0.17, 650)
  let mirror: T.WebGLRenderTarget | undefined
  let cockpit: ReturnType<typeof wheelhouse> | undefined

  // One rearward pass covers three mirrors. A broad frustum means the outer
  // glasses show the blind spots, not copies of the central rear view.
  function lookBack(p: Driver, n: number) {
    if (!mirror) {
      const size = compact || n > 1 ? 76 : 120
      mirror = new T.WebGLRenderTarget(Math.round(size * 3.8), size, { colorSpace: T.SRGBColorSpace })
    }
    const base = roadFrame(race, p.s)
    rear.position.set(p.x * 6.3, 1.31 + p.flight, 1.02).applyMatrix4(base)
    rear.up.setFromMatrixColumn(base, 1)
    aim.set(p.x * 6.3 - 0.27 * p.vx, 1.02 + p.flight * 0.8, 11).applyMatrix4(base)
    rear.lookAt(aim)
    for (const o of race.cars) {
      const dz = p.s - o.s
      garage[o.id].group.visible = o !== p && !race.relay?.crew[o.id]?.docked && dz > -0.04 && dz < 146
    }
    const rival = shadow.group.visible
    shadow.group.visible = false
    road.update(p.s, race.t, true, p)
    renderer.setRenderTarget(mirror)
    renderer.render(scene, rear)
    renderer.setRenderTarget(null)
    shadow.group.visible = rival
  }

  const f = (t: number) => t * t * (3 - 2 * t)
  // Minimum crane height relative to the focal car. Project the traffic
  // onto the eye-to-subject segment, keeping motion continuous even when
  // a spectator seeks or edits a tape frame by frame.
  function clearance(p: Driver, dx: number, dz: number, high: number) {
    const reach = Math.hypot(dx, dz)
    let top = high
    for (const other of race.cars) {
      if (p === other || race.relay?.crew[other.id]?.docked || Math.abs(other.s - p.s) > reach + 5.1) continue
      const x = 6.3 * (other.x - p.x),
        z = p.s - other.s
      const along = (x * dx + z * dz) / reach,
        across = Math.abs(x * dz - z * dx) / reach
      const weight =
        f(clamp((4 - across) / 1.9, 0, 1)) *
        f(clamp((along + 0.75) / 2.4, 0, 1)) *
        f(clamp((reach + 4.1 - along) / 2.4, 0, 1))
      const lift = clamp((1.42 * reach) / Math.max(1.6, along - 0.78), 1.81, 4.68)
      top = Math.max(top, 0.83 + weight * (lift + other.flight))
    }
    return top
  }
  function frameVHS(p: Driver, base: T.Matrix4, side: number, z: number, y: number) {
    const height = clearance(p, side, z + 1.27, y + p.flight)
    camera.position.set(p.x * 6.3 + side, height, z).applyMatrix4(base)
  }

  function followCar(p: Driver, countdown: number, n: number, shot: number, driving?: number) {
    const compact = n > 1 || camera.aspect < 1.46
    const base = roadFrame(race, p.s)
    const m = follow ? 0 : 1
    const age = !shot && driving !== undefined && p.arrived !== undefined ? race.t - p.arrived : -1
    const director = age >= 0 && !follow
    const mode = shot === 4 ? 2 : shot ? 0 : driving ?? 0
    const board = mode === 2 || mode === 3
    const lowChase = mode === 1
    const intro = (board ? 0 : 1) * f(clamp((countdown - 22) / 98, 0, 1)) * m
    const kick = m * (shot ? 0 : sprintForce(race, p))
    const speed = clamp((p.v - 0.97) * 1.48, 0, 1)
    const shake = clamp((p.hit - 31) / 11, 0, 1) * m
    const sway = shake * 0.147 * Math.cos(race.t * 1.41) + m * p.vx * 5.7
    // A diagonal dolly across the paint on the grid, then an undamped
    // view of the road ahead. Don't change input when camera motion is off.
    const azimuth = intro * (p.id === 2 ? -0.96 : 1.04)
    const back =
      (compact ? 7.93 : 7.16) + 0.27 * speed + kick * (compact ? 0.29 : 0.52) - 2.03 * intro - (lowChase ? 1.31 : 0)
    const height =
      (lowChase ? 1.86 : 3.26) - (lowChase ? 0.18 : 1.04) * intro - speed * 0.182 + kick * 0.19 + p.flight * 0.78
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
    aim.set(p.x * 5.86 + sway * 0.77, (lowChase ? 1.89 : 2.04) + p.flight * 0.76, -0.55).applyMatrix4(base)
    aim.addScaledVector(forward, -11 * (1 - intro))
    aim.addScaledVector(up, -1.03 * (1 - intro) - 1.04 * intro)
    camera.lookAt(aim)
    camera.rotateZ(-p.vx * 0.64 * m)
    camera.fov = (compact ? 56 + (n - 2) * 5 : 50.5) + m * speed * 6 + kick * 3.4 + intro * 3 + (lowChase ? 5.5 : 0)
    let reverse = shot === 3
    const finish = director && age > 10
    const inside = mode === 2 && !finish
    if (finish) {
      // Track alongside on a low crane, pass the finish together and
      // settle into the front quarter portrait. Use road-relative
      // coordinates so the shot can be interrupted at any simulation tick.
      // End-of-rollout lane, including the remaining geometric steering
      // decay. The camera must not jump across as x passes through zero.
      const side = p.x + (p.vx * 0.79) / 0.21 > 0 ? -1 : 1
      const a = f(clamp((age - 10) / 69, 0, 1))
      const q = f(clamp((age - 64) / 155, 0, 1))
      const az = 1.127 + a * 1.522 + q * 0.31
      const radius = (compact ? (n > 2 ? 9.12 : 8.16) : 6.41) + 1.17 * q - 0.37 * Math.sin(a * Math.PI)
      const x0 = p.x * 6.3
      const dx = clamp(x0 + side * radius * Math.sin(az), -6.55, 6.55) - x0,
        dz = radius * Math.cos(az)
      const reach = Math.hypot(dx, dz)
      // A neighbouring car can occupy the normal crane path in a photo
      // finish. Raise the eyes above the line to it rather than cutting
      // it out of the picture or driving through its windows.
      const top = 1.99 - 0.87 * Math.sin(a * Math.PI) + q * 0.63 + p.flight
      const y = clearance(p, dx, dz, top)
      camera.position.set(x0 + dx, y, -1.27 + dz).applyMatrix4(base)
      aim.set(x0, 0.81, -1.27).applyMatrix4(base)
      camera.lookAt(aim)
      const halfWidth = 2.28 + 0.86 * Math.abs(dx / reach)
      const fit = (Math.atan(halfWidth / (camera.aspect * Math.hypot(reach, y - 0.81))) * 360) / Math.PI
      camera.fov = Math.max(fit, (compact ? (n === 3 ? 49 : 42) : 31.9) + 3.6 * Math.sin(a * Math.PI))
      reverse = az > 1.5
    } else if (board) {
      const car = garage[p.id].group
      const hood = mode === 3
      // Keep roll/pitch from the chassis on the bonnet. The cabin follows
      // a driver looking through a corner; small glances lead the steering.
      const rock = m * (0.0028 * p.v * Math.cos(p.s * 0.167) + shake * 0.033 * Math.sin(race.t * 1.64))
      if (hood) {
        camera.position
          .set(0, 1.37 + rock, -2.14)
          .applyQuaternion(car.quaternion)
          .add(car.position)
      } else {
        camera.position.set(-0.21, 1.34 + rock + p.flight, -1.48).applyMatrix4(base)
      }
      const lead = roadFrame(race, p.s + 16)
      aim
        .set(p.x * 6.23 + (hood ? 0 : -0.19) + m * p.vx * 27, 0.41 + p.flight * 0.77 + p.pitch * 3, -0.24)
        .applyMatrix4(lead)
      camera.lookAt(aim)
      camera.rotateZ(-p.vx * m * 0.61)
      camera.fov = (compact ? (n === 3 ? 78 : 68) : hood ? 59 : 63) + m * speed * 6 + kick * (inside ? 1.7 : 2.6)
    } else if (shot > 0) {
      const look = garage[p.id].group
      const side = -clamp(0.65 + p.x * 1.98, -1, 1)
      const tick = race.t / 60
      if (shot === 1) {
        // Camera car just off the rear quarter, always on the free side.
        frameVHS(
          p,
          base,
          side * (4.12 + Math.sin(tick * 0.83) * 0.44),
          4.8 - 1.42 * side * side + Math.cos(tick * 0.92) * 0.32,
          1.41
        )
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
        frameVHS(p, base, side * 2.88, -9.41, 1.86)
        aim.set(0, 0.78, -1.43).applyQuaternion(look.quaternion).add(look.position)
        camera.fov = 34
      }
      camera.lookAt(aim)
    }
    camera.updateProjectionMatrix()
    const tube = tintTube(p.s),
      blue = blueTube(p.s),
      night = midnight(p.s)
    sun.color.copy(key).lerp(violet, night).lerp(pink, tube).lerp(ice, blue)
    sun.intensity = 2.45 + 0.62 * (tube + blue)
    hemi.color
      .copy(sky)
      .lerp(violet, night * 0.78)
      .lerp(pink, tube * 0.8)
      .lerp(ice, blue * 0.8)
    hemi.intensity = 1.65 - 0.65 * (tube + blue)
    return { speed: finish ? 0 : speed * m, glow: 0.39 + 0.56 * (tube + blue) + night * 0.19, inside, reverse, finish }
  }
  function draw(
    c: CanvasRenderingContext2D,
    views: Driver[],
    countdown: number,
    trace?: Mirage,
    shot = 0,
    driving?: number | number[]
  ) {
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
      obj.update(o, race.t, race.cars)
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
      const { speed, glow, inside, reverse, finish } = followCar(
        p,
        countdown,
        n,
        shot,
        Array.isArray(driving) ? driving[index] : driving
      )
      if (inside) lookBack(p, n)
      for (const o of race.cars) {
        const dz = o.s - p.s
        garage[o.id].group.visible =
          o === p
            ? !inside
            : !race.relay?.crew[o.id]?.docked &&
              dz < (reverse ? 6 : 230) &&
              dz > (reverse ? -115 : -5) &&
              !(
                (reverse || finish ? Math.abs(dz) < 3.05 : dz < 0.1) &&
                Math.abs(o.x - p.x) < 0.335 &&
                Math.abs(o.flight - p.flight) < 1.9
              )
      }
      road.update(p.s, race.t, reverse, p)
      road.wetGlass(inside)
      road.reflect(renderer, camera, fleet)
      grade.expose(scene, camera, glow, p.boost ? 0.29 : p.burst ? 0.35 : 0, preview, n, speed * (inside ? 0.62 : 0.87))
      if (inside) {
        cockpit ??= wheelhouse(follow)
        cockpit.draw(renderer, p, race.t, camera.aspect, mirror!.texture)
      }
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
    cockpit?.dispose()
    mirror?.dispose()
    scene.clear()
    renderer.dispose()
    renderer.forceContextLoss()
  }
  return { draw, dispose, canvas }
}
