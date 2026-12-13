import * as T from 'three'
import { rng } from './engine'
import type { Race, Driver } from './races'
import { heading } from './viaduct-course'
import type { Day } from './viaduct-sky'
import type { WetRoad } from './viaduct-mirror'

// One instanced draw. Rain falls in a world-space volume. Its projected
// streak runs along the *relative* velocity between each drop and camera.
// The second group lives on the lens and slips upward and out of the way.
const vertexShader = `
attribute vec4 seed;
uniform float time;
uniform float Rain;
uniform float thunder;
uniform float beads;
uniform float pane;
uniform float reduced;
uniform vec3 travel;
varying vec4 light;
varying vec3 drop;
varying vec2 screen;
void main(){
  drop=vec3(position.xy,seed.w);
  if(seed.w>=0.){
    vec3 forward=-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
    vec3 box=vec3(34.,19.,34.);
    vec3 centre=cameraPosition+forward*11.;
    vec3 wind=vec3(5.7+2.256*cos(time*1.41),-24.73-8.31*seed.w,3.);
    vec3 q=seed.xyz*box+vec3(5.7*time+1.6*sin(time*1.41),time*wind.y,time*wind.z);
    q=mod(q-centre+.5*box,box)-.5*box;
    float edge=max(max(abs(q.x),abs(q.z))/17.,abs(q.y)/9.5);
    float weight=(1.-smoothstep(.87,1.,edge))*smoothstep(seed.w*.81,seed.w*.81+.19,Rain);
    vec3 p=q+centre;
    vec3 tail=(wind-travel)*(.0047+.0078*seed.y)*mix(1.,.51,reduced);
    vec4 projected=projectionMatrix*viewMatrix*vec4(p,1.);
    vec4 behind=projectionMatrix*viewMatrix*vec4(p-tail,1.);
    vec2 axis=projected.xy*behind.w-behind.xy*projected.w;
    float d=max(.0001,length(axis));
    vec2 flank=vec2(-axis.y,axis.x)/d;
    float size=.00091+.00127*seed.w;
    vec4 clip=mix(behind,projected,position.y*.5+.5);
    float inner=smoothstep(1.43,4.,clip.w);
    float zone=smoothstep(.12,.56,length(clip.xy/max(.01,clip.w)));
    clip.xy+=flank*position.x*size*(clip.w+4.1);
    light=vec4(mix(vec3(.33,.56,.94),vec3(.82,.86,1.),seed.z),
      weight*inner*(.241+.197*zone+thunder*.15)*mix(1.,.56,reduced)*(1.-smoothstep(16.,28.,clip.w)));
    gl_Position=clip;
    screen=vec2(0.);
  }else{
    float drip=fract(time*(.36+.56*seed.y)+seed.z);
    float side=seed.x<.5?-1.:1.;
    float radius=(.0042+.0124*seed.z*seed.z)*(.71+pane*.62);
    float wet=smoothstep(.0,.052,drip)*(1.-smoothstep(.527,.996,drip));
    float flow=smoothstep(.235+.23*seed.y,1.,drip);
    float aspect=projectionMatrix[0][0]/projectionMatrix[1][1];
    float scale=clamp(aspect,.41,1.27);
    vec2 centre=vec2((fract(seed.x*2.)*1.87-.935)*side,seed.y*1.85-.92);
    centre.y=mix(centre.y,centre.y*.717+.278,pane);
    float edge=max(abs(centre.y),abs(centre.x));
    float weight=smoothstep(.44+.136*pane,.846,edge);
    float speed=min(1.,length(travel)*.016);
    vec2 course=vec2(centre.x*.152*speed, .262*speed-.12+centre.y*.09*speed);
    centre+=course*flow+vec2(.0014*sin(drip*16.+seed.w*74.),-.009*drip);
    vec2 shift=vec2(position.x*scale,position.y*(1.+flow*1.16));
    shift.x+=position.y*centre.x*.21*speed;
    centre+=shift*radius*mix(.671,1.,wet);
    gl_Position=vec4(centre,-.996,1.);
    screen=centre*.5+.5;
    light=vec4(.71,.875,1.,beads*wet*(.041+.717*weight)*(1.-reduced));
  }
}
`
const fragmentShader = `
varying vec4 light;
varying vec3 drop;
varying vec2 screen;
#ifndef COMPACT
uniform sampler2D pool;
uniform float mirrored;
#endif
void main(){
  vec3 tone=light.rgb;
  float opacity=light.a;
  if(drop.z>=0.){
    opacity*=max(.0,1.-drop.x*drop.x)*(.27+.67*(.5+.5*drop.y));
  }else{
    vec2 point=drop.xy;
    point.x*=1.+point.y*.18;
    float r=dot(point,point);
    float rim=smoothstep(.37,.613,r)*(1.-smoothstep(.613,1.,r));
    float gleam=1.-smoothstep(.02,.177,length(point-vec2(-.24,.42)));
    vec3 glass=vec3(.087,.132,.267);
    #ifndef COMPACT
      if(mirrored>.5){
        vec2 ray=vec2(screen.x,(1.-screen.y)*.446)+vec2(.211,.13)*point;
        glass+=texture2D(pool,ray).rgb*.83;
      }
    #endif
    tone=mix(glass,vec3(.578,.821,1.),smoothstep(.05,.817,-point.y)*.78);
    tone+=rim*(.57-.56*point.y)+vec3(1.4)*gleam;
    opacity*=min(1.,rim*.669+.44+gleam)*(1.-smoothstep(.714,1.,r));
  }
  gl_FragColor=vec4(tone,opacity);
  #include <colorspace_fragment>
}
`

export function squall(scene: T.Scene, race: Race, day: Day, low: boolean, wet?: WetRoad) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const lines = low ? 803 : 1600
  const count = lines + (reduced ? 0 : low ? 127 : 260)
  const rand = rng(387115)
  const seed = new Float32Array(count * 4)
  for (let i = 0; i < count * 4; i++) seed[i] = rand() * (i % 4 === 3 && i >= lines * 4 ? -1 : 1)
  const geo = new T.InstancedBufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  geo.setAttribute('seed', new T.InstancedBufferAttribute(seed, 4))
  geo.instanceCount = count
  const travel = new T.Vector3(),
    pane = { value: 0 },
    beads = { value: 0 }
  const mat = new T.ShaderMaterial({
    uniforms: {
      ...day.uniforms,
      ...wet?.asphalt,
      travel: { value: travel },
      pane,
      beads,
      reduced: { value: reduced ? 1 : 0 },
    },
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    vertexShader,
    fragmentShader,
    defines: low ? { COMPACT: 1 } : {},
  })
  const mesh = new T.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.renderOrder = 70
  mesh.name = 'Aurora • monsoon'
  scene.add(mesh)
  return {
    update(s: number, reverse: boolean, pilot?: Driver) {
      const rain = day.uniforms.Rain.value
      const speed = (pilot?.v ?? 1) * 60
      pane.value = 0
      beads.value = reverse
        ? 0
        : Math.max(rain, 0.54 * T.MathUtils.smoothstep(s, 2310, 2360) * (1 - T.MathUtils.smoothstep(s, 2391, 2462)))
      mesh.visible = rain > 0.003 || beads.value > 0.003
      if (!mesh.visible) return
      travel.set(heading(race, s) * speed + (pilot?.vx || 0) * 378, 0, -speed)
    },
    wetGlass(cockpit: boolean) {
      pane.value = cockpit ? 1 : 0
    },
    dispose() {
      mesh.removeFromParent()
      geo.dispose()
      mat.dispose()
    },
  }
}
