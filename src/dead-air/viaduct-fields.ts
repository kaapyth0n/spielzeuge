import * as T from 'three'
import { rng } from './engine'
import type { Race } from './races'
import { half, roadFrame } from './viaduct-course'
import { forks } from './race-switch'
import { roadMirrors } from './viaduct-mirror'

// A field and its debris share a station, a right axis and a normal. One
// instance buffer covers every gate, both steam vents and all breakaways.
// phases: age in race ticks, hit point, nose proximity and current X.
const vertex = `
attribute vec3 anchor;
attribute vec3 upright;
attribute vec3 across;
attribute vec4 stamp;
uniform vec4 phases[COUNT];
uniform float time;
uniform float motion;
varying vec2 point;
varying vec4 pulse;
varying vec4 band;
void main(){
  float type=stamp.y;
  vec3 p=anchor;
  vec3 forward=cross(upright,across);
  point=position.xy;
  pulse=phases[int(stamp.x)];
  float age=pulse.x;
  float weight=1.;
  float seed=stamp.z;
  float key=stamp.w;
  vec2 shift=vec2(0.);
  if(type<.5){
    p+=1.67*point.x*across+(.811+.788*point.y)*upright;
  }else if(type<1.5){
    if(age>31.||motion<.5) {
      gl_Position=vec4(3.,3.,3.,1.);
      return;
    }
    // Project the tips of the actual ballistic path. Streaks shrink to
    // pinpoints at the apex instead of rotating to face a fixed camera.
    float t=.016667*age;
    float r=fract(seed*7.143);
    vec3 speed=key*(3.25+seed*9.)*across+(2.6+7.5*r)*upright+forward*(5.+13.*fract(seed*31.09));
    p+=across*(pulse.y*1.65)+upright*(.24+.84*fract(seed*5.45));
    float u=t-.027*(1.-point.y);
    p+=speed*u-upright*(14.9*u*u);
    weight=smoothstep(.03,.54,dot(p-anchor,upright))*(1.-smoothstep(8.,18.+13.*seed,age));
    shift.x=point.x*(.009+.021*r);
  }else{
    // A crosswind carries cold spray away from the drains. The shapes
    // are attached to the banked deck and can also be seen from behind.
    float t=fract(seed+.017*time*(.83+.41*fract(seed*33.6)));
    float r=fract(seed*12.23);
    float h=(.867+r*.69)*t;
    p+=upright*(.085+h)+across*key*(.26+.85*r)*t+forward*(1.72-.88*r)*t;
    weight=(.146+.32*r)*smoothstep(0.,.21,t)*(1.-smoothstep(.42,1.,t));
    shift=point*(.095+.465*t)*vec2(.84,1.27);
  }
  vec4 view=modelViewMatrix*vec4(p,1.);
  view.xy+=shift;
  gl_Position=projectionMatrix*view;
  band=vec4(type,weight,-view.z,seed);
}`
const fragment = `
uniform float time;
uniform float motion;
varying vec2 point;
varying vec4 pulse;
varying vec4 band;
void main(){
  float fade=(1.-smoothstep(114.,194.,band.z))*smoothstep(.37,1.28,band.z);
  vec3 led=vec3(1.,.049,.101);
  float opacity=1.;
  if(band.x<.5){
    float age=pulse.x;
    float y=point.y*.5+.5;
    float x=abs(point.x);
    float at=abs(point.x-pulse.y);
    float nose=abs(point.x-pulse.w);
    float crossed=1.-smoothstep(4.,20.,age);
    float pressure=pulse.z*(1.-smoothstep(.26,1.07,nose));
    // The light buckles around the nose before the transponder trips.
    float ripple=motion*(.067*pressure*sin(16.*nose-9.*y+time*.16)+.122*crossed*cos(11.*at-age*.48));
    float row=y*13.+ripple*3.86;
    float width=clamp(.65*fwidth(row),.048,.57);
    float line=1.-smoothstep(.16-width,.16+width,abs(fract(row)-.5));
    float core=1.-smoothstep(.46,.51,abs(y-.5));
    float wind=smoothstep(.63,.98,fract(y-.014*time));
    float frame=smoothstep(.45,.48,abs(y-.5))+smoothstep(.955,.986,x);
    float arc=1.-smoothstep(.057,.107,abs(x-.436-.284*abs(y-.5)*1.6));
    float arrow=1.-smoothstep(.067,.098,abs(x-.73+.43*abs(y-.5)));
    float crossMark=(1.-smoothstep(.038,.078,abs(x-.48*abs(y-.5))))*step(.19,y)*step(y,.81);
    float mark=max(max(arc*.43,arrow),crossMark)*core;
    float delay=motion*(fract(floor(row)*.722)-.5);
    float radius=age*1.07+.184+.34*delay;
    float breach=1.-smoothstep(radius-.27,radius+.51,at);
    float arcFront=max(0.,1.-abs(at-radius)*2.3)*crossed;
    float heat=max(mark,frame*.24);
    float live=max(1.-breach*crossed,.054);
    float power=.095+line*.682+mark*.54+frame*.45+.19*wind;
    vec3 warm=vec3(1.,.815,.45);
    led=mix(led,warm,clamp(heat+arcFront,.0,1.));
    led+=vec3(.18,.017,.007)*line+warm*motion*arcFront;
    opacity=power*live*(1.-.91*pressure)*(.72+.28*core);
  }else if(band.x<1.5){
    led=mix(vec3(1.,.062,.019),vec3(1.,.956,.56),band.w);
    opacity=(1.-abs(point.x))*(1.+point.y)*band.y;
  }else{
    led=vec3(.39,.92,1.);
    float t=point.x*3.9+point.y*4.8+band.w*12.;
    opacity=band.y*pow(max(0.,1.-dot(point,point)),2.)*(.74+.26*sin(t));
  }
  gl_FragColor=vec4(led,clamp(opacity*fade,0.,1.));
  #include <colorspace_fragment>
}`

export function gateFields(scene: T.Scene, race: Race) {
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const slots = race.gates.filter((g) => g.type === 'block')
  const phases = Array.from({ length: Math.max(1, slots.length) }, () => new T.Vector4(40, 0, 0, 1))
  const uniforms = { time: { value: 0 }, motion: { value: reduced ? 0 : 1 }, phases: { value: phases } }
  const geo = new T.InstancedBufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  const anchor: number[] = [],
    upright: number[] = [],
    across: number[] = [],
    stamp: number[] = []
  const a = new T.Vector3(),
    rand = rng(24560)
  function patch(base: T.Matrix4, x: number, i: number, type: number, side: number) {
    anchor.push(...a.set(x, 0, 0).applyMatrix4(base).toArray())
    across.push(...a.setFromMatrixColumn(base, 0).toArray())
    upright.push(...a.setFromMatrixColumn(base, 1).toArray())
    stamp.push(i, type, rand(), side)
  }
  for (const [i, g] of slots.entries()) {
    const base = roadFrame(race, g.s)
    const fork = forks.find((f) => f.entry === g.s)
    if (!fork) patch(base, g.x * half, i, 0, 0)
    if (reduced) continue
    for (let j = 0; j < 20; j++) patch(base, g.x * half, i, 1, j % 2 ? -1 : 1)
    if (fork)
      for (let y = 0; y < 52; y++) {
        const side = -fork.sign
        const edge = roadFrame(race, g.s + 68 + 4 * (y % 5) + rand() * 0.31)
        patch(edge, side * (5.78 + rand() * 0.29), i, 2, side)
      }
  }
  geo.instanceCount = stamp.length / 4
  for (const [name, values, size] of [
    ['anchor', anchor, 3],
    ['upright', upright, 3],
    ['across', across, 3],
    ['stamp', stamp, 4],
  ] as const)
    geo.setAttribute(name, new T.InstancedBufferAttribute(new Float32Array(values), size))
  const material = new T.ShaderMaterial({
    uniforms,
    defines: { COUNT: phases.length },
    vertexShader: vertex,
    fragmentShader: fragment,
    depthWrite: false,
    transparent: true,
    side: T.DoubleSide,
    forceSinglePass: true,
    blending: T.AdditiveBlending,
  })
  const mesh = new T.Mesh(geo, material)
  mesh.frustumCulled = false
  mesh.name = 'Aurora • trip lights'
  mesh.renderOrder = 12
  scene.add(mesh)
  const wet = roadMirrors.get(scene)
  if (wet) {
    const image = material.clone()
    image.uniforms = uniforms
    wet.add(geo, () => {}, image)
  }
  return {
    update(t: number) {
      uniforms.time.value = reduced ? 0 : t
      for (let i = 0; i < slots.length; i++) {
        const g = slots[i]
        let age = 40,
          origin = 0,
          pressure = 0,
          centre = 0
        for (const car of race.cars) {
          if (race.relay?.crew[car.id]?.docked) continue
          const hit = car.field
          if (hit && hit.s === g.s && hit.x === g.x && hit.tick <= t && t - hit.tick < age) {
            age = t - hit.tick
            origin = T.MathUtils.clamp(((hit.impact ?? hit.x) - g.x) / 0.264, -1, 1)
          }
          const distance = car.s - g.s
          if (distance < -6 || distance > 2 || car.flight > 1.55) continue
          const x = (car.x - g.x) / 0.264
          const weight =
            T.MathUtils.smoothstep(distance, -5.7, -2.61) *
            (1 - T.MathUtils.smoothstep(distance, 0.67, 2)) *
            (1 - T.MathUtils.smoothstep(Math.abs(x), 1.25, 1.86))
          if (weight > pressure) {
            pressure = weight
            centre = x
          }
        }
        phases[i].set(age, origin, pressure, centre)
      }
    },
    dispose() {
      mesh.removeFromParent()
      geo.dispose()
      material.dispose()
    },
  }
}
