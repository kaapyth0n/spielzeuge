import * as T from 'three'
import { rng } from './engine'
import type { Driver } from './races'
import { midnight, rainfall, tintTube, blueTube } from './viaduct-course'
import { clamp, curve } from './interceptor-mesh'

// World light as seen by this car. Every driver may be in a different
// district; the rear and split-screen cameras must agree on the weather.
export function weather() {
  return {
    district: { value: new T.Vector4() },
    motion: { value: new T.Vector4() },
    traffic: { value: new T.Vector4() },
    rig: { value: new T.Vector4() },
    chassis: { value: new T.Vector4() },
    flash: { value: new T.Vector4() },
  }
}
export type Weather = ReturnType<typeof weather>

function ribbon(s: number, a: number, b: number) {
  return T.MathUtils.smoothstep(s, a - 26, a + 26) * (1 - T.MathUtils.smoothstep(s, b - 26, b + 26))
}

export function lights(uniforms: Weather, p: Driver, cars: Driver[] | undefined, t: number, reduced: boolean) {
  const wet = rainfall(p.s)
  uniforms.district.value.set(midnight(p.s), wet, tintTube(p.s), blueTube(p.s))
  const town = ribbon(p.s, 336, 872) + ribbon(p.s, 1769, 2180) + ribbon(p.s, 2908, 3315)
  const lightning = (t / 60 + 1.36) % 8.71
  const flash = reduced ? 0 : wet * curve(lightning / 0.24) * (1 - curve((lightning - 0.24) / 0.97))
  uniforms.motion.value.set(p.x * 6.3, p.v, town, flash)
  // Analytic spill from the nearest vehicle. A following headlamp paints
  // the wing and rear bumper, an overtaking tail leaves a red glint.
  let along = 0,
    across = 0,
    distance = 14,
    headlamp = 0
  if (cars)
    for (const o of cars) {
      if (o === p) continue
      const z = p.s - o.s
      if (Math.abs(z) > 15) continue
      const x = (o.x - p.x) * 6.3
      const span = Math.hypot(z, x * 1.3, (o.flight - p.flight) * 3)
      if (span < distance) {
        along = z
        across = x
        distance = span
        headlamp = Number(z > 0)
      }
    }
  uniforms.traffic.value.set(across, along, (1 - clamp((distance - 2) / 12)) ** 2, headlamp)
  return wet
}

// Closed-form image of the road, vertical signs and overhead rails in
// body-space. Reflected positions take the travel and lane into account
// and use the viaduct's cross-section. No six-face cubemap per driver.
export const reflections = `
    uniform vec4 district, motion, traffic, chassis, flash;
    uniform mat4 modelViewMatrix;
    float band(float q, float halfWidth, float feather){
      return 1.-smoothstep(halfWidth,halfWidth+feather,abs(q));
    }
    vec3 mirrored(vec3 ray,vec3 world){
      float y=world.y;
      float warm=.48-.42*world.x;
      float tube=district.z+district.w;
      vec3 sky=mix(vec3(.048,.22,.52),vec3(.69,.09,.26),warm);
      sky=mix(sky,vec3(.12,.06,.37),smoothstep(.05,.81,y));
      sky+=vec3(.96,.41,.19)*band(y-.15,.021,.34);
      vec3 moonlight=mix(vec3(.038,.21,.56),vec3(.027,.015,.083),smoothstep(.042,.71,y));
      float towardMoon=length(world.xy-vec2(.037,.21));
      moonlight+=vec3(.52,.92,1.34)*band(towardMoon,.039,.102)*smoothstep(.45,.94,-world.z);
      sky=mix(sky,moonlight,district.x);
      float side=sign(ray.x);
      vec3 neon=mix(vec3(1.,.049,.167),vec3(.064,.8,1.),smoothstep(-.4,.4,ray.x));
      vec3 tubeTint=mix(vec3(1.,.048,.48),vec3(.023,.8,1.),district.w);
      sky=mix(sky,vec3(.054,.021,.12)+tubeTint*.13,tube);
      float originX=motion.x+local.x;
      vec3 pavement=vec3(.014,.009,.038);
      float stripe=abs(y+.16+.036*ray.z);
      pavement+=mix(vec3(.4,.014,.089),vec3(.017,.29,.48),warm)*band(stripe,.008,.037);
      #ifndef COMPACT
        float eyeSide=max(.073,abs(ray.x));
        float distanceWall=(15.84-side*originX)/eyeSide;
        float height=local.y+distanceWall*ray.y;
        float station=drive.x-local.z-distanceWall*ray.z;
        float city=motion.z;
        float tower=floor(station/24.);
        float roof=9.+fract(tower*.614)*26.;
        float vertical=band(fract((station+1.6)/24.)-.5,.021,.087);
        float floorLight=band(fract(height*.27)-.5,.034,.064);
        float flashes=band(fract(station*.061)-.5,.072,.077);
        vec3 wall=vec3(.019,.011,.057);
        wall+=floorLight*flashes*neon*.69+vertical*neon*1.41;
        wall+=vec3(.27,.036,.13)*band(height-4.,.11,.26);
        float walls=city*step(0.,y)*smoothstep(.24,.54,eyeSide)*(1.-smoothstep(roof-4.,roof+2.,height));
        sky=mix(sky,wall,walls);
        float valley=(6.34-originX*side)/eyeSide;
        float guard=band(local.y+valley*ray.y-.174,.06,.24)*smoothstep(.17,.5,eyeSide);
        float plate=fract((drive.x-local.z-valley*ray.z)/30.);
        pavement+=mix(vec3(1.,.021,.18),vec3(.88,.9,1.),1.-smoothstep(.08,.27,plate))*guard*.62;
        // A superellipse of ribs traverses both tubes. Luminous strips
        // run down the length of the ceiling; the posts pass over the roof.
        float distanceRoof=min(distanceWall,(10.19-local.y)/max(.066,ray.y));
        float lateral=abs(originX+ray.x*distanceRoof);
        float ribs=band(fract((drive.x-local.z-distanceRoof*ray.z)/21.)-.5,.021,.086);
        float high=band(lateral-5.8,.118,.41)+band(lateral-2.67,.08,.28);
        sky+=tubeTint*tube*1.72*(high*.84+ribs*.49)*smoothstep(.06,.32,ray.y);
        float post=band(local.y+distanceWall*ray.y-5.43,.2,.96)*smoothstep(.21,.57,eyeSide);
        sky+=neon*post*.72*(.24+.76*city);
        float lane=abs(originX-ray.x*local.y/min(-.074,ray.y));
        pavement+=vec3(.37,.48,.65)*band(lane-2.10,.033,.13)*smoothstep(.1,.46,-ray.y);
      #else
        float overhead=abs(fract((drive.x-local.z)*.04+ray.x*1.34+ray.z*.83)-.5);
        sky+=tubeTint*band(overhead,.073,.082)*(.16+.48*tube);
      #endif
      sky+=motion.w*vec3(.21,.38,.76)*(.5+y*y);
      return mix(pavement,sky,smoothstep(-.1,.07,y));
    }
    float beads(vec3 n){
      // A stable field of drops, in panel coordinates. Suppress the
      // tiny droplets before they turn into sparkling pixel noise.
      vec2 uv=abs(n.y)>.54?local.xz:abs(n.x)>.69?local.zy:local.xy;
      uv*=vec2(42.,29.);
      vec2 cell=floor(uv);
      vec3 h=fract(cell.xyx*vec3(.1031,.103,.0973));
      h+=dot(h,h.yzx+33.33);
      vec2 rnd=fract((h.xx+h.yz)*h.zy);
      vec2 offset=fract(uv)-.24-rnd*.52;
      float s=length(offset);
      float spark=band(length(offset+vec2(.047,-.085)),.031,.076);
      return (spark*.72+band(s-.145,.011,.043)*.21)*step(.38,rnd.x);
    }
    vec3 spill(vec3 n,vec3 view){
      vec3 point=vec3(traffic.x, .61, traffic.y+(traffic.w>.5?-3.41:1.04));
      point.x+=clamp(local.x-traffic.x,-.74,.74);
      vec3 l=normalize(point-local);
      float source=pow(max(0.,dot(view,l)),26.);
      vec3 tint=mix(vec3(.92,.032,.048),vec3(.76,.91,1.),traffic.w);
      return tint*(.18*max(0.,dot(l,n))+.63*source)*traffic.z;
    }
`

const mistVertex = `
  attribute vec4 seed;
  uniform vec4 track;
  uniform float weight;
  uniform vec3 accent;
  varying vec2 uv0;
  varying vec3 tint;
  varying float opacity;
  varying float streak;
  void main(){
    float side=seed.w>.5?1.:-1.;
    float life=fract(seed.x+track.x*(.085+.059*seed.y));
    float speed=clamp(track.y*.84,0.,1.24);
    float h=.15+seed.y*.77;
    float lateral=seed.z*1.43-.13;
    streak=step(.351,fract(seed.w*2.));
    float phase=life*(1.1-.12*life);
    float range=mix(5.83,4.4,streak);
    float x=side*(1.036+phase*lateral);
    float y=.081+h*speed*life*(1.-life*.82)*2.89;
    float z=.171+speed*phase*range;
    x-=track.w*z;
    float load=clamp(1.-side*weight*11.,.64,1.34);
    y*=load;
    vec4 clip=modelViewMatrix*vec4(x,y,z,1.);
    float face=clamp(.24+seed.z*.48+seed.y*.42,.4,1.);
    vec3 sky=vec3(.26,.64,1.);
    tint=mix(mix(sky,accent,.26),vec3(.99,.16,.28),(1.-smoothstep(.06,.25,abs(life-.13))));
    tint=mix(tint,vec3(.72,.93,1.),streak*.67);
    opacity=load*(1.-life)*smoothstep(0.,.11,life)*face*track.z*speed;
    opacity*=smoothstep(.21,1.8,-clip.z)*(1.-smoothstep(27.,58.,-clip.z));
    uv0=position.xy;
    if(streak>.5){
      vec3 end=vec3(side*lateral*.092,(.31-life*.45)*h,.18+seed.z*.38);
      clip.xyz+=mat3(modelViewMatrix)*end*uv0.y;
      clip.x+=position.x*(.009+.01*seed.y);
      opacity*=.717;
    }else{
      float w=(.17+.59*life)*(.41+seed.y);
      clip.xy+=vec2(w*1.28,w*.77)*uv0;
      opacity*=.143;
    }
    gl_Position=projectionMatrix*clip;
  }
`
const mistFragment = `
  varying vec2 uv0;
  varying vec3 tint;
  varying float opacity;
  varying float streak;
  void main(){
    float q=dot(uv0,uv0);
    float f=max(0.,1.-q);
    gl_FragColor=vec4(tint,opacity*f*mix(f,1.,streak));
    #include <colorspace_fragment>
  }
`

/** Streaks and soft tyre spray in a single transparent draw per wet car. */
export function spray(group: T.Group, color: string, low: boolean, reduced: boolean, id: number) {
  const count = low ? 49 : 113
  const rand = rng(52169 + id)
  const geo = new T.InstancedBufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  const seed = new Float32Array(count * 4)
  for (let i = 0; i < seed.length; i++) seed[i] = rand()
  geo.setAttribute('seed', new T.InstancedBufferAttribute(seed, 4))
  geo.instanceCount = count
  const weight = { value: 0 }
  const track = new T.Vector4()
  const mat = new T.ShaderMaterial({
    uniforms: { weight, track: { value: track }, accent: { value: new T.Color(color) } },
    blending: T.AdditiveBlending,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    vertexShader: mistVertex,
    fragmentShader: mistFragment,
  })
  mat.forceSinglePass = true
  const mesh = new T.Mesh(geo, mat)
  mesh.visible = false
  mesh.renderOrder = 3
  mesh.frustumCulled = false
  group.add(mesh)
  return {
    update(p: Driver, t: number, wet: number, slip: number, roll: number) {
      mesh.visible = !reduced && wet > 0.008
      weight.value = roll
      track.set(t, p.v, wet, slip)
    },
    dispose() {
      geo.dispose()
      mat.dispose()
      mesh.removeFromParent()
    },
  }
}
