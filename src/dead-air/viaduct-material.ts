import * as T from 'three'
import type { Kit } from './viaduct-kit'
import type { Day } from './viaduct-sky'

const vertexShader = `
uniform float time;
attribute vec4 dye;
varying vec4 ink;
varying vec3 world;
varying vec2 tile;
#ifdef MOVING
attribute vec4 pivot;
#endif
void main(){
  vec3 p=position;
  ink=dye;
  tile=uv;
  #ifdef MOVING
  float code=pivot.w;
  vec3 v=p-pivot.xyz;
  if(code<=2.){
    float angle=time*(code<1.5?.163:.89);
    float c=cos(angle),s=sin(angle);
    p.xy=pivot.xy+mat2(c,s,-s,c)*v.xy;
  }else if(code==3.){
    p.x+=mod(time*29.+64.,180.)-90.;
  }else if(code==4.){
    p.x+=mod(-time*23.+69.,175.)-87.5;
  }else if(code==5.){
    p.y+=sin(time*2.7+v.x*.67+v.z*2.)*.19;
    p.z+=8.7*sin(time*.27+pivot.z);
  }else if(code==6.){
    p.y+=.126*sin(time*6.+pivot.x*37.-pivot.z)*v.y;
  }else if(code==7.){
    p.x+=mod(time*19.+87.,214.)-107.;
    p.y+=sin(time*1.748)*.43;
  }else if(code==10.){
    p.y+=min(1.,-v.y*.10417)*4.41*sin(time*.773+pivot.z);
  }else if(code==9.){
    float angle=time*.163;
    float c=cos(angle),s=sin(angle);
    vec2 polar=pivot.xy;
    p.xy+=mat2(c,s,-s,c)*polar-polar;
  }else{
    p.x+=.125*sin(time*1.63+position.z*.124)*max(.0,v.y);
  }
  #endif
  #ifdef MIRROR
  p.y=-34.-p.y;
  #endif
  world=p;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const fragmentShader = `
uniform sampler2D labels;
uniform vec3 fog;
uniform vec4 light;
uniform float time;
uniform float far;
varying vec4 ink;
varying vec3 world;
varying vec2 tile;
void main(){
  if(world.y< -17.){
    #ifndef MIRROR
      discard;
    #endif
  }
  #ifdef MIRROR
    if(world.y> -17.)discard;
    vec2 sea=cameraPosition.xz+(world.xz-cameraPosition.xz)*((cameraPosition.y+17.)/(cameraPosition.y-world.y));
    float flow=.52*sin(sea.y*7.31+time*2.7+sin(sea.x*2.3+time)*1.12)
              +.32*sin(sea.y*19.113+time*4.141+sea.x*.981)
              +.22*cos(sea.x*3.47+sea.y*31.422-time*2.11);
    float spread=smoothstep(.0,7.,-17.-world.y);
    if(flow<-.67+spread*.286)discard;
    vec2 uv=tile+vec2(.0006,.0023)*flow*spread;
    vec4 a=texture2D(labels,uv);
  #else
    vec4 a=texture2D(labels,tile);
  #endif
  float d=distance(world,cameraPosition);
  if(a.a<.391||d>far)discard;
  if(d>far*.787){
    float grain=fract(52.982*.01*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.005837)))*100.);
    if(grain<smoothstep(far*.791,far,d))discard;
  }
  vec3 hue=a.rgb*ink.rgb;
  float mode=ink.a*255.;
  float night=light.x,morn=light.y;
  vec3 sunset=mix(vec3(1.,.876,1.),vec3(.76,.784,1.),night);
  sunset=mix(sunset,vec3(.948,.984,1.),morn);
  vec3 color=hue;
  if(mode<.5){
    color*=sunset;
    color+=vec3(.023,.011,.029)*(1.-night);
  }else if(mode<1.5){
    color*=1.067+.13*night;
  }else if(mode<2.5){
    color*=.672+.459*smoothstep(-.6,.67,sin(time*5.26+world.x*.11-world.z*.126));
  }else if(mode<3.5){
    color*=1.04+.067*sin(time*6.71+world.y*16.);
  }else if(mode<4.5){
    color*=mix(.911,1.128,night);
    color+=smoothstep(.42,.91,hue.r+hue.b)*vec3(.062,.04,.074);
  }else if(mode<5.5){
    float rider=sin(world.z*.79+time*16.);
    color*=.677+.47*smoothstep(.0,.68,rider);
  }else if(mode<6.5){
    color*=mix(vec3(.497,.578,.743),vec3(.878,.599,.75),night);
  }
  vec3 rgb=sRGBTransferEOTF(vec4(color,1.)).rgb;
  float mist=(.48*smoothstep(19.,far*.78,d)+.47*smoothstep(.42*far,far,d));
  if(mode>.5&&mode<4.5)mist*=.776;
  rgb=mix(rgb,fog,mist);
  #ifdef MIRROR
    rgb=mix(vec3(.033,.014,.078),rgb,clamp(.895-.49*spread+.197*flow,.08,.936));
    rgb+=vec3(.049,.016,.063)*smoothstep(.41,.961,flow);
  #endif
  gl_FragColor=vec4(rgb,1.);
  #include <colorspace_fragment>
}`
export function district(scene: T.Scene, day: Day, kit: Kit, labels: T.Texture, name: string, mirror = false) {
  const { geo, select } = kit.finish()
  const mat = new T.ShaderMaterial({
    uniforms: { ...day.uniforms, labels: { value: labels } },
    side: T.DoubleSide,
    defines: geo.hasAttribute('pivot') ? { MOVING: 1 } : {},
    vertexShader,
    fragmentShader,
  })
  const mesh = new T.Mesh(geo, mat)
  mesh.frustumCulled = false
  mesh.name = name
  mesh.renderOrder = 1
  scene.add(mesh)
  // A second view of this same packed buffer, no texture render pass or
  // duplicate geometry. The mobile profile falls back to the sky on water.
  let reflection: T.Mesh<T.BufferGeometry, T.ShaderMaterial> | undefined
  if (mirror) {
    const material = new T.ShaderMaterial({
      uniforms: mat.uniforms,
      side: T.DoubleSide,
      defines: { ...mat.defines, MIRROR: 1 },
      vertexShader,
      fragmentShader,
    })
    reflection = new T.Mesh(geo, material)
    reflection.frustumCulled = false
    reflection.name = name + ' • water'
    reflection.renderOrder = 2
    scene.add(reflection)
  }
  return {
    update(s: number, reverse = false) {
      select(s, day.uniforms.far.value, reverse)
      if (reflection) reflection.visible = day.uniforms.light.value.z + day.uniforms.light.value.w < 0.97
    },
    dispose() {
      reflection?.removeFromParent()
      reflection?.material.dispose()
      mesh.removeFromParent()
      mat.dispose()
      geo.dispose()
    },
  }
}
