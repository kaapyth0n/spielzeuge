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
import { B } from './engine'
import type { Driver } from './races'
import { playerColors } from './race-art'
import { Panels, sides, clamp } from './interceptor-mesh'
import { coachwork } from './interceptor-paint'
import { axle, blueprint, cockpit, greenhouse, shell } from './interceptor-shell'
import { bonnet, prow, tail } from './interceptor-lamps'
import { insignia, aero, engineDeck } from './interceptor-kit'
import { wheel } from './interceptor-wheel'
import { halation, wake } from './interceptor-effects'
import { distant } from './interceptor-distant'
import { lights as exposure, spray, weather } from './interceptor-weather'

function contact(drive: Vector4, color: string) {
  const plane = new PlaneGeometry(4.6, 10.8).rotateX(-Math.PI / 2)
  const mat = new ShaderMaterial({
    uniforms: { drive: { value: drive }, accent: { value: new Color(color) } },
    transparent: true,
    depthWrite: false,
    vertexShader: `
    varying vec2 ground;
    void main(){
      ground=position.xz;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    uniform vec4 drive;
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
      float beam=ahead*lens;
      vec3 under=accent*(.049+.061*drive.y)*light;
      vec3 paint=under+stop*vec3(.55,.005,.046)*(.31+drive.z)+
        vec3(.03,.97,1.94)*nitro*drive.y+vec3(.26,.41,.61)*beam;
      float amount=clamp(.97*ao+.92*tread+.31*light+stop*(.38+.39*drive.z)+nitro*.78*drive.y+.34*beam,0.,.987);
      gl_FragColor=vec4(vec3(.00076,.00021,.0031)+paint*(1.-.974*tread),amount);
      #include <colorspace_fragment>
    }`,
  })
  const mesh = new Mesh(plane, mat)
  mesh.position.set(0, 0.028, -2)
  mesh.renderOrder = -2
  return mesh
}

export function interceptor(id: number, low: boolean, chassis = id, reduced = false) {
  const color = playerColors[id]
  const p = blueprint(chassis, color, low)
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
  cockpit(panels, p)
  bonnet(panels, p)
  prow(panels, p)
  tail(panels, p)
  insignia(panels, p)
  aero(panels, p)
  engineDeck(panels, p)
  const skin = new Mesh(panels.finish(), material)
  const windows = new Mesh(glazing.finish(), coachwork(drive, engine, low, true, climate))
  const tires = new InstancedMesh(wheel(p), material, 4)
  tires.instanceMatrix.setUsage(DynamicDrawUsage)
  const shadow = contact(drive, color)
  const lights = halation(p, drive)
  const matrix = new Object3D()
  // The renderer evaluates this distance separately for each split-screen
  // camera. Pilot state is sampled only once, before the views are drawn.
  const detail = new Group(),
    range = new LOD()
  const small = new Mesh(distant(p), material)
  sprung.add(skin, windows)
  detail.add(sprung, tires)
  range.addLevel(detail, 0)
  range.addLevel(small, low ? 24 : 36)
  group.add(shadow, range, lights)
  const fx = wake(group, p, color)
  const rain = spray(group, color, low, reduced, id)
  let last = -Infinity,
    damped = 0,
    bank = 0,
    travel = 0,
    braking = 0,
    boosting = 0,
    land = -200

  function update(pilot: Driver, t: number, cars?: Driver[]) {
    const wet = exposure(climate, pilot, cars, t, reduced)
    rain.update(pilot, t, wet)
    const flight = pilot.flight ?? 0
    const boosted = pilot.boost || pilot.burst > 0
    const brake = !!(pilot.key & B)
    const impact = clamp(pilot.hit / 42)
    const turn = Math.min(1, Math.max(-1, pilot.vx * 31))
    const dt = t - last
    const cut = dt < 0 || dt > 8
    if (cut) land = -200
    if (!cut && travel > 0.15 && flight <= 0.15) land = t
    travel = flight
    last = t
    const ease = cut ? 1 : 1 - Math.exp(-dt * 0.231)
    const stamp = t - land
    const compress = Math.exp(-stamp * 0.241) * Math.sin(stamp * 0.513)
    const skid = pilot.swing || 0
    braking += ((brake ? 1 : 0) - braking) * ease
    boosting += ((boosted ? 1 : 0) - boosting) * ease
    damped += ((boosted ? 0.014 : brake ? -0.019 : 0) - damped) * ease
    bank += (turn * 0.026 - bank) * ease
    drive.set(pilot.s, boosting, braking, impact ** 3 * (0.24 + 0.19 * Math.sin(t * 0.91)))
    engine.set(clamp(pilot.heat * 0.01), clamp(pilot.lock * 0.02))
    climate.rig.value.set(-0.348, p.height - 0.269, (p.rake + p.back) / 2 - 0.051, turn)
    shadow.visible = flight < 0.15
    sprung.rotation.x = damped + impact * 0.032 * Math.cos(t * 0.32) - compress * 0.011
    sprung.rotation.z = bank + impact * 0.048 * Math.sin(t * 0.57) + skid * 0.26
    sprung.position.y =
      0.0037 * Math.sin(t * 0.27 + id) * pilot.v + impact * 0.051 + 0.026 * clamp(flight) - compress * 0.052
    lights.position.copy(sprung.position)
    lights.quaternion.copy(sprung.quaternion)
    let index = 0
    for (const z of [0, p.wheel])
      for (const s of sides) {
        matrix.position.set(1.036 * s, axle, z)
        matrix.rotation.set(-pilot.s / axle, z === 0 ? 0 : -turn * 0.22, s < 0 ? Math.PI : 0, 'YXZ')
        matrix.updateMatrix()
        tires.setMatrixAt(index++, matrix.matrix)
      }
    tires.instanceMatrix.needsUpdate = true
    fx.update(pilot, t, !shadow.visible, brake)
  }
  return {
    group,
    update,
    dispose() {
      skin.geometry.dispose()
      windows.geometry.dispose()
      windows.material.dispose()
      tires.geometry.dispose()
      tires.dispose()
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
