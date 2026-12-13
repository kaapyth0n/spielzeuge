import { carAngle } from './race-tyres'
import { relayModels } from './relay-race-gl'
import * as T from 'three'
import { interceptor } from './interceptor'
import { wheelhouse } from './interceptor-cabin'
import { viaductCamera } from './viaduct-camera'
import { lens } from './port-lens'
import { viaduct, roadFrame } from './viaduct'
import { blueTube, tintTube, midnight } from './viaduct-course'
import { fixtures } from './race-fixtures'
import { type Race, type Driver } from './races'
import type { Mirage } from './race-lap'

function pose(race: Race, o: T.Group, p: Pick<Driver, 's' | 'x' | 'vx' | 'flight' | 'pitch' | 'heading'>) {
  const base = roadFrame(race, p.s)
  o.position.set(p.x * 6.3, p.flight, 0).applyMatrix4(base)
  o.quaternion.setFromRotationMatrix(base)
  o.rotateY(-carAngle(p))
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
  const rig = viaductCamera(race, follow)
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
    rig.rear(rear, p)
    for (const o of race.cars) {
      const dz = p.s - o.s
      garage[o.id].group.visible = o !== p && !race.relay?.crew[o.id]?.docked && dz > -7 && dz < 146
    }
    const rival = shadow.group.visible
    shadow.group.visible = false
    road.update(p.s, race.t, true, p)
    renderer.setRenderTarget(mirror)
    renderer.render(scene, rear)
    renderer.setRenderTarget(null)
    shadow.group.visible = rival
  }

  function followCar(p: Driver, countdown: number, n: number, shot: number, driving?: number) {
    const ride = garage[p.id].ride
    const lens = rig.follow(camera, p, countdown, n, shot, driving, ride)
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
    return { ...lens, glow: 0.39 + 0.56 * (tube + blue) + night * 0.19, ride }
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
      pose(race, obj.group, o)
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
      const { speed, glow, inside, reverse, ride } = followCar(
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
            : !race.relay?.crew[o.id]?.docked && dz < (reverse ? 26 : 230) && dz > (reverse ? -145 : -26)
      }
      road.update(p.s, race.t, reverse, p)
      road.wetGlass(inside)
      road.reflect(renderer, camera, fleet)
      grade.expose(scene, camera, glow, p.boost ? 0.29 : p.burst ? 0.35 : 0, preview, n, speed * (inside ? 0.62 : 0.87))
      if (inside) {
        cockpit ??= wheelhouse(follow)
        cockpit.draw(renderer, p, race.t, camera.aspect, mirror!.texture, ride)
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
