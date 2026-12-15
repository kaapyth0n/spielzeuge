import * as T from 'three'
import { rng } from './engine'
import type { Turn } from './ring-view'

export function clock(duel: boolean) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const uniforms = {
    time: { value: 0 },
    focus: { value: new T.Vector3() },
    turbine: { value: new T.Vector2() },
    cheer: { value: 0 },
    alarm: { value: 0 },
    current: { value: new T.Vector3(0, 100, 0) },
    advance: { value: 0 },
    act: { value: 1 },
    roof: { value: duel ? 1 : 0 },
    inertia: { value: reduced ? 0.18 : 1 },
  }
  return {
    uniforms,
    update(state: Turn) {
      const { elapsed, wave, offset, round, alarm, lane, current } = state
      const impact = Math.max(state.audience ?? 0, Math.min(0.6, state.shake / 12))
      const delta = elapsed - uniforms.time.value * 60
      const release = delta < 0 ? 0 : uniforms.cheer.value * Math.exp(-delta / 19)
      uniforms.cheer.value = Math.max(release, impact)
      uniforms.time.value = elapsed / 60
      uniforms.alarm.value = alarm
      // The simulation owns impact time. A skipped frame, rewind or a
      // cancelled warning cannot fire a second pulse in the renderer.
      uniforms.current.value.set(alarm ? lane : current?.lane ?? 0, current?.age ?? 100, current?.grounded ? 1 : 0)
      uniforms.inertia.value = (state.reduced ?? reduced) ? 0.18 : 1
      uniforms.advance.value = duel ? 0 : offset / 54
      uniforms.act.value = duel ? round : wave + 1
    },
  }
}
export type Air = ReturnType<typeof clock>

// The orthographic projection fixes the world-space contacts. Scenery can
// stand much further behind the action, even below the roof in world Y.
export function elevation(duel: boolean, pixel: number, z: number) {
  const tilt = duel ? 0.2 : 0.32
  return ((duel ? (319 - pixel) / 90 : (269 - pixel) / 54) + z * tilt) / Math.sqrt(1 - tilt * tilt)
}

// A repeatable source of flow and grit shared by the sky and wet deck.
export function grain(low: boolean) {
  const n = low ? 128 : 256,
    buf = new Uint8Array(4 * n * n)
  const rand = rng(784582)
  for (let i = 0; i < buf.length; i++) buf[i] = rand() * 255
  const map = new T.DataTexture(buf, n, n)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

const vertexShader = `
varying vec2 tile;
void main(){
  tile=vec2(uv.x,1.-uv.y);
  gl_Position=vec4(position.xy,.99999,1.);
}`
const fragmentShader = `
uniform float time;
uniform float roof;
uniform float advance;
uniform float act;
uniform float inertia;
uniform float field;
uniform sampler2D silk;
varying vec2 tile;
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  return texture2D(silk,(i+f*f*(3.-2.*f)+.5)/field).r;
}
float fold(vec2 p){
   return noise(p)*.541+noise(p*2.293)*.286+noise(p*5.125)*.126+noise(p*11.772)*.047;
}
void main(){
  vec2 uv=tile;
  float t=time*inertia;
  float h=uv.y;
  vec3 horizon=mix(vec3(1.,.51,.223),vec3(.65,.21,.537),roof);
  vec3 high=mix(vec3(.157,.069,.349),vec3(.033,.023,.174),roof);
  vec3 mid=mix(vec3(.679,.112,.477),vec3(.217,.116,.42),roof);
  float night=(act-1.)*.37;
  high+=roof*night*vec3(.097,-.011,.019);
  vec3 col=mix(high,mid,smoothstep(.0,.397,h));
  col=mix(col,horizon,smoothstep(.187,.499,h));
  vec2 point=vec2(uv.x*1.777778+advance*.021,uv.y);
  vec2 stars=point*111.;
  vec3 layer=texture2D(silk,(floor(stars)+.5)/field).rgb;
  float halo=length(fract(stars)-.5);
  float scintilla=smoothstep(.943,.999,layer.r)*(.631+.367*sin(layer.g*640.+t*1.139));
  col+=vec3(.837,.811,1.)*scintilla*(1.-smoothstep(.007,.263,halo))*(.4+.6*roof);
  float x=mix(1.297,.984,roof);
  vec2 disk=point-vec2(x,mix(.292,.274,roof));
  float radius=mix(.177,.199,roof);
  vec2 v=disk/radius;
  float dist=length(v);
  vec3 tint=mix(vec3(1.,.42,.09),vec3(.087,.627,1.),roof);
  vec3 pearl=mix(vec3(1.,.982,.686),vec3(.976,.99,1.),roof);
  if(roof>.5){
     float event=smoothstep(1.,3.,act);
     tint=mix(tint,vec3(1.,.131,.415),event);
     pearl=mix(pearl,vec3(1.,.856,.636),event);
  }
  float glow=exp(-max(.0,dist-1.)*1.728);
  col+=tint*glow*.533;
  col+=pearl*exp(-abs(dist-1.)*17.)*.198;
  if(dist<1.014){
     float f=1.-smoothstep(.992,1.008,dist);
     vec3 face;
     if(roof>.5){
       // A carved lunar terminator with ridged seas on the dark side.
       float shell=sqrt(max(0.,1.-dist*dist));
       vec2 q=v*(1.317-.33*shell);
       float sea=fold(q*4.32+17.232)+.061*noise(q*114.);
       float land=smoothstep(.392,.665,sea);
       vec3 polar=normalize(vec3(v,shell));
       vec3 sun=normalize(vec3(-.571,-.422,1.19-(act-1.)*.614));
       float phase=smoothstep(-.111,.051,dot(polar,sun));
       vec3 lit=mix(tint,pearl,.632+.371*land);
       lit+=pearl*(1.-shell)*.146;
       face=mix(mix(vec3(.17,.064,.292),tint,.174*land),lit,phase);
       face+=tint*smoothstep(.971,1.,dist)*.548;
     }else{
       vec3 base=mix(vec3(1.,.082,.327),vec3(1.,.635,.175),1.-smoothstep(.192,.871,v.y));
       base=mix(base,pearl,1.-smoothstep(-.7,.117,v.y));
       float mask=(1.-smoothstep(.059,.122+.137*smoothstep(-.21,.95,v.y),fract((v.y+.209)*5.19)))*smoothstep(-.4,.13,v.y);
       face=mix(base,col*.724,mask);
     }
     col=mix(col,face,f);
  }
  // Wisps and long torn cloud banks use separate wind speeds.
  point.x+=t*.018;
  vec2 q=vec2(point.x*3.481,(point.y+point.x*.015)*35.63);
  float n=fold(q+vec2(.0,2.1));
  float shade=smoothstep(.512,.697,n);
  vec3 storm=mix(vec3(.312,.08,.374),vec3(.12,.06,.292),roof);
  vec3 base=mix(mix(vec3(1.,.512,.373),vec3(.583,.202,.501),roof),storm,smoothstep(.495,.68,n));
  col=mix(col,base,shade*mix(.72,.343,glow));
  float haze=noise(vec2(point.x*2.32+t*.078,point.y*172.));
  col+=vec3(.087,.032,.004)*smoothstep(.592,.881,haze)*glow;
  gl_FragColor=sRGBTransferEOTF(vec4(col,1.));
  #include <colorspace_fragment>
}`
export function firmament(scene: T.Scene, air: Air, silk: T.DataTexture) {
  const mat = new T.ShaderMaterial({
    uniforms: { ...air.uniforms, silk: { value: silk }, field: { value: silk.image.width } },
    depthTest: true,
    depthWrite: false,
    vertexShader,
    fragmentShader,
  })
  const sky = new T.Mesh(new T.PlaneGeometry(2, 2), mat)
  sky.name = '89.9 / upper air'
  sky.frustumCulled = false
  sky.renderOrder = 99
  scene.add(sky)
  return () => {
    sky.removeFromParent()
    sky.geometry.dispose()
    mat.dispose()
  }
}
