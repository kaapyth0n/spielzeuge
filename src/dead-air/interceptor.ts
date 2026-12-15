import {
  Color,
  DynamicDrawUsage,
  Group,
  InstancedMesh,
  LOD,
  Mesh,
  Object3D,
  PlaneGeometry,
  ShaderMaterial,
  Vector2,
  Vector4,
} from 'three'
import { runningGear } from './interceptor-ride'
import { friction } from './race-friction'
import type { Driver } from './races'
import type { Traffic } from './race-plume'
import { playerColors } from './race-art'
import { Panels, sides, clamp, curve } from './interceptor-mesh'
import { coachwork } from './interceptor-paint'
import { axle, blueprint, cockpit, greenhouse, shell } from './interceptor-shell'
import { bonnet, prow, tail } from './interceptor-lamps'
import { insignia, aero, engineDeck } from './interceptor-kit'
import { wheel } from './interceptor-wheel'
import { halation, wake } from './interceptor-effects'
import { distant } from './interceptor-distant'
import { lights as exposure, spray, weather } from './interceptor-weather'

function contact(drive: Vector4, color: string, suspension: Vector4) {
  const plane = new PlaneGeometry(4.6, 10.8).rotateX(-Math.PI / 2)
  const mat = new ShaderMaterial({
    uniforms: {
      beams: { value: 1 },
      drive: { value: drive },
      accent: { value: new Color(color) },
      suspension: { value: suspension },
    },
    transparent: true,
    depthWrite: false,
    vertexShader: `
    varying vec2 ground;
    void main(){
      ground=position.xz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    uniform vec4 drive,suspension;
    uniform float beams;
    uniform vec3 accent;
    varying vec2 ground;
    void main(){
      vec2 p=ground+vec2(0.,-2.);
      float x=abs(p.x);
      float y=p.y;
      float shadow=length(max(abs(p+vec2(0.,1.27))-vec2(.974,2.08),0.));
      float ao=1.-smoothstep(.194,.796,shadow);
      float underWheel=min(abs(y),abs(y+2.64));
      float tire=length(max(vec2(abs(x-1.04),underWheel)-vec2(.119,.132),0.));
      float tread=1.-smoothstep(.036,.391,tire);
      float light=(1.-smoothstep(.17,.91,shadow))*smoothstep(1.05,1.32,x)*
        (1.-smoothstep(.45,1.48,abs(y+1.31)));
      vec2 rear=vec2(x-.67,y-1.52);
      float stop=exp(-dot(rear*vec2(7.7,1.65),rear))*smoothstep(1.,1.72,y);
      float nitro=exp(-dot(vec2(rear.x,rear.y-1.11)*vec2(5.1,.94),vec2(rear.x,rear.y-1.11)));
      float ahead=smoothstep(3.,3.71,-y)*(1.-smoothstep(3.63,7.4,-y));
      float lens=1.-smoothstep(.13,1.28,abs(x-.71));
      float beam=ahead*lens*beams;
      vec3 under=accent*(.049+.061*drive.y)*light;
      vec3 paint=under+stop*vec3(.55,.005,.046)*(.31+drive.z)+
        vec3(.03,.97,1.94)*nitro*drive.y+vec3(.26,.41,.61)*beam;
      float amount=clamp(.97*ao+.92*tread+.31*light+stop*(.38+.39*drive.z)+nitro*.78*drive.y+.34*beam,0.,.987);
      float edge=(1.-smoothstep(4.63,5.398,abs(ground.y)))*(1.-smoothstep(1.95,2.299,abs(ground.x)));
      gl_FragColor=vec4(vec3(.00076,.00021,.0031)+paint*(1.-.974*tread),amount*suspension.z*edge);
      #include <colorspace_fragment>
    }`,
  })
  const mesh = new Mesh(plane, mat)
  mesh.position.set(0, 0.028, -2)
  mesh.renderOrder = -2
  return mesh
}

export function interceptor(id: number, low: boolean, chassis = id, reduced = false, parked = false) {
  const color = playerColors[id]
  const p = blueprint(chassis, color, low, parked)
  const group = new Group(),
    sprung = new Group()
  const drive = new Vector4()
  const engine = new Vector2()
  const climate = weather()
  const material = coachwork(drive, engine, low, false, climate)
  const panels = new Panels()
  shell(panels, p)
  const glazing = new Panels()
  greenhouse(panels, p, glazing)
  cockpit(panels, p, parked)
  bonnet(panels, p)
  prow(panels, p)
  tail(panels, p)
  insignia(panels, p)
  aero(panels, p)
  engineDeck(panels, p)
  const skin = new Mesh(panels.finish(), material)
  const windows = new Mesh(glazing.finish(), coachwork(drive, engine, low, true, climate))
  // USE_INSTANCING is a vertex-only define. Give the fragment pass
  // an explicit tyre tag so the wheel shader actually sees the hub.
  const hubs = coachwork(drive, engine, low, false, climate)
  hubs.defines.WHEELS = 1
  const tires = new InstancedMesh(wheel(p), hubs, 4)
  tires.instanceMatrix.setUsage(DynamicDrawUsage)
  const shadow = contact(drive, color, climate.chassis.value)
  const lights = halation(p, drive)
  const matrix = new Object3D()
  // The renderer evaluates this distance separately for each split-screen
  // camera. Pilot state is sampled only once, before the views are drawn.
  const detail = new Group(),
    range = new LOD()
  const small = new Mesh(distant(p), material)
  sprung.name = 'sprung chassis'
  tires.name = 'unsprung hubs'
  sprung.add(skin, windows)
  detail.add(sprung, tires)
  range.addLevel(detail, 0)
  range.addLevel(small, low ? 24 : 36)
  group.add(shadow, range, lights)
  const fx = wake(group, p, color)
  const rain = spray(group, color, low, reduced, id)
  const gear = runningGear(reduced, -p.wheel)
  // Rotate about the roll centre at the waist of the car. The collision
  // hull, rear-axle datum, shadow and tyre contact patches stay on the road.
  const pivotY = 0.811
  const pivotZ = p.wheel * 0.496
  // Same shells and lacquer as the race. An unoccupied car has no
  // simulated suspension, downforce or driver under its windscreen.
  if (parked) {
    let i = 0
    for (const z of [0, p.wheel])
      for (const side of sides) {
        matrix.position.set(1.036 * side, axle, z)
        matrix.rotation.set(0.44, z ? -0.087 : 0, side < 0 ? Math.PI : 0, 'YXZ')
        matrix.updateMatrix()
        tires.setMatrixAt(i++, matrix.matrix)
      }
    tires.instanceMatrix.needsUpdate = true
    climate.chassis.value.set(0, 0, 1, 0)
    climate.motion.value.set(0, 0, 1, 0)
    shadow.layers.set(2)
    for (const paint of [material, windows.material, hubs]) paint.defines.INSPECTION = 1
    lights.material.defines.INSPECTION = 1
    lights.material.uniforms.beams = shadow.material.uniforms.beams
    climate.flash.value.w = 0
  }
  function display(t: number, course: number, age: number) {
    // All four wheel-contact patches and road dimensions remain fixed.
    // The stand tests the lamp circuit, then leaves it in the race state.
    const power = curve((age - 0.16) / 0.82)
    engine.x = power
    climate.rig.value.w = power
    shadow.material.uniforms.beams.value = curve((power - 0.44) * 2)

    drive.set(t * 1.6, 0, 0.088 + 0.063 * Math.sin(t * 2.7), 0)
    climate.district.value.set(course ? 0.78 : 0.28, 0.55, 0, 0)
  }
  function update(pilot: Driver, t: number, traffic?: Traffic) {
    const road = friction(pilot, t)
    const ride = gear.advance(pilot, t, road)
    exposure(climate, pilot, traffic?.cars, t, reduced)
    climate.chassis.value.set(ride.roll, ride.rotor, road.contact, ride.spin)
    rain.update(pilot, t, road.spray, road.direction, ride.roll)
    const injury = clamp(pilot.hit / 42)
    const rail = Math.abs(road.rail)
    const scrape = Math.sqrt(road.force)
    const flash = Math.max(injury ** 3, scrape, rail * 0.279)
    drive.set(pilot.s, ride.boost, ride.brake, (reduced ? 0.015 : 0.048) * injury ** 3)
    const panel = pilot.touch && flash === scrape ? pilot.touch : undefined
    const front = injury ** 3 > rail * 0.279
    const x = panel?.x ?? (front ? 0 : Math.sign(road.rail))
    const z = panel?.z ?? (front ? -3.49 : -1.64)
    climate.flash.value.set(x * 1.218, 0.453, z, (reduced ? 0.061 : 0.971) * flash)
    engine.set(clamp(pilot.heat * 0.01), clamp(pilot.lock * 0.02))
    climate.rig.value.set(-0.348, p.height - 0.269, (p.rake + p.back) / 2 - 0.051, ride.turn)
    small.position.y = ride.rearHub
    shadow.visible = road.contact > 0.016
    shadow.position.y = Math.max(0.028 + ride.rearHub, pilot.cooling ? 0.046 : 0.028)
    sprung.rotation.set(ride.pitch, 0, ride.roll)
    sprung.position.set(0, -pivotY, -pivotZ).applyQuaternion(sprung.quaternion)
    sprung.position.y += pivotY + ride.heave
    sprung.position.z += pivotZ
    lights.position.copy(sprung.position)
    lights.quaternion.copy(sprung.quaternion)
    let index = 0
    for (const z of [0, p.wheel])
      for (const side of sides) {
        const angle =
          z === 0 ? 0 : -Math.atan(Math.tan(ride.steer) / (1 + (side * Math.tan(ride.steer) * 1.036) / p.wheel))
        matrix.position.set(1.036 * side, axle - ride.lift + (z === 0 ? ride.rearHub : ride.frontHub), z)
        matrix.rotation.set(z === 0 ? ride.rear : ride.front, angle, side < 0 ? Math.PI : 0, 'YXZ')
        matrix.updateMatrix()
        tires.setMatrixAt(index++, matrix.matrix)
      }
    tires.instanceMatrix.needsUpdate = true
    fx.update(pilot, t, road, ride, reduced, traffic)
  }
  return {
    group,
    ride: gear.state,
    display,
    update,
    dispose() {
      skin.geometry.dispose()
      windows.geometry.dispose()
      windows.material.dispose()
      tires.geometry.dispose()
      tires.dispose()
      hubs.dispose()
      material.dispose()
      small.geometry.dispose()
      shadow.geometry.dispose()
      shadow.material.dispose()
      lights.geometry.dispose()
      lights.material.dispose()
      fx.dispose()
      rain.dispose()
      group.removeFromParent()
    },
  }
}
