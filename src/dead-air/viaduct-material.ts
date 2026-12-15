import type { WetRoad } from './viaduct-mirror'
import * as T from 'three'
import type { Kit } from './viaduct-kit'
import type { Day } from './viaduct-sky'

const vertexShader = `
uniform float time;
uniform float flood;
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
  }else if(code==11.||code==12.){
    if(code==12.){
      float a=time*(v.z<0.?-10.62:10.62);
      float c=cos(a),s=sin(a);
      p.xy=pivot.xy+mat2(c,s,-s,c)*v.xy;
    }
    p.x+=sin(time*.486-10.)*21.;
    p.y+=1.29*sin(time*.95)+cos(time*.444)*.013*v.x;
  }else if(code==13.){
    float swell=time*1.481+pivot.z;
    p.y+=.23*sin(swell)+v.x*.017*cos(swell)+v.z*.007*sin(swell*.65);
    p.x-=v.y*.017*cos(swell);
  }else if(code==14.){
    float wing=abs(v.x);
    float phase=time*2.61+v.z*.61+pivot.x*3.47;
    p.y+=wing*.261*sin(phase)+sin(time*2.61+pivot.x*3.47)*.163;
    p.z+=sin(time*.74+pivot.z)*1.881;
    p.x+=.691*sin(time*.89+v.z*.62);
  }else if(code==15.||code==16.){
    float angle=time*(code==15.?1.141:-1.44);
    vec3 shaft=normalize(vec3(.335,0.,code==15.?.942:-.942));
    vec2 h=vec2(dot(v,shaft),v.y);
    float c=cos(angle),s=sin(angle);
    vec2 delta=mat2(c,s,-s,c)*h-h;
    p+=delta.x*shaft+vec3(0.,delta.y,0.);
  }else if(code==17.){
    float phase=time*1.7+pivot.z;
    p.y+=.439*sin(phase)+.113*v.y*cos(phase);
    p.x+=.317*cos(phase+v.y*2.);
    p.z+=1.392*sin(phase*.326);
  #ifdef COAST
  }else if(code==18.||code==19.){
    float dir=code==18.?1.:-1.;
    float aft=-v.x*dir;
    float phase=time*1.96+pivot.z*.219;
    float fluke=smoothstep(-1.,15.,aft);
    p.y+=sin(phase-aft*.193)*fluke*1.46;
    p.y+=sin(phase*.47)*.34+v.z*.046*cos(phase*.53);
    p.y+=smoothstep(2.24,5.8,abs(v.z))*.33*sin(phase-aft*.09);
    p.x+=dir*5.73*sin(phase*.237);
    p.z+=.19*v.x+sin(phase*.51)*1.59;
  #endif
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
  p.y=flood*2.-p.y;
  #endif
  world=p;
  #ifdef ROAD_MIRROR
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  #else
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  #endif
}`
const fragmentShader = `
uniform sampler2D labels;
uniform float station;
uniform vec4 traction;
#ifdef ROAD_MIRROR
uniform vec4 grade;
#endif
uniform vec3 fog;
uniform vec4 light;
uniform float time;
uniform float flood;
uniform float far;
uniform float Rain;
uniform float thunder;
varying vec4 ink;
varying vec3 world;
varying vec2 tile;
void main(){
  #ifdef ROAD_MIRROR
    if(dot(grade,vec4(world,1.))<.32)discard;
  #endif
  if(world.y<flood){
    #ifndef MIRROR
      discard;
    #endif
  }
  #ifdef MIRROR
    if(world.y>flood)discard;
    vec2 sea=cameraPosition.xz+(world.xz-cameraPosition.xz)*((cameraPosition.y-flood)/(cameraPosition.y-world.y));
    float flow=.52*sin(sea.y*7.31+time*2.7+sin(sea.x*2.3+time)*1.12)
              +.32*sin(sea.y*19.113+time*4.141+sea.x*.981)
              +.22*cos(sea.x*3.47+sea.y*31.422-time*2.11);
    float spread=smoothstep(.0,7.,flood-world.y);
    if(flow<-.67+spread*.286)discard;
    vec2 uv=tile+vec2(.0006,.0023)*flow*spread;
  #else
    vec2 uv=tile;
  #endif
  #ifdef MOVING
    // Tile 7 is the AURORA cloth print. The opposite face has its own
    // reading direction when the finish camera looks back down the deck.
    #ifdef MIRROR
      bool back=gl_FrontFacing;
    #else
      bool back=!gl_FrontFacing;
    #endif
    if(back && tile.x>.75 && tile.y>.5 && tile.y<.75)uv.x=1.75-uv.x;
  #endif
  vec4 a=texture2D(labels,uv);
  float d=distance(world,cameraPosition);
  if(a.a<.391||d>far)discard;
  float opacity=1.-smoothstep(far*.735,far,d);
  vec3 hue=a.rgb*ink.rgb;
  float mode=ink.a*255.;
  float night=light.x,morn=light.y;
  vec3 sunset=mix(vec3(1.,.876,1.),vec3(.588,.868,1.065),night);
  sunset=mix(sunset,vec3(.948,.984,1.),morn);
  vec3 color=hue;
  if(mode>11.5){
    // Release cue on the two chevrons nearest the charged drift. Distant
    // boards retain the approach colour, including on switchbacks.
    float ready=traction.y*(1.-smoothstep(19.,44.,abs(-world.z-station)));
    color=mix(hue,hue.bgr*vec3(.39,1.67,.87),ready);
  }else if(mode<.5){
    color*=sunset;
    color+=vec3(.023,.011,.029)*(1.-night);
  }else if(mode<1.5){
    color*=1.067+.13*night;
  }else if(mode<2.5){
    color*=.672+.459*smoothstep(-.6,.67,sin(time*5.26+world.x*.11-world.z*.126));
  }else if(mode<3.5){
    color*=1.04+.067*sin(time*6.71+world.y*16.);
  }else if(mode<4.5){
    color*=mix(vec3(.924,.857,.972),vec3(.976,1.104,1.26),night);
    color+=smoothstep(.42,.91,hue.r+hue.b)*vec3(.062,.04,.074);
  }else if(mode<5.5){
    float rider=sin(world.z*.79+time*16.);
    color*=.677+.47*smoothstep(.0,.68,rider);
  #ifdef COAST
  }else if(mode>10.5){
    float caustic=sin(world.z*.417+world.x*.744+time*1.1+sin(world.y*.367+world.z*.191+time*.49));
    float foam=sin(world.y*.79+world.z*.567+time*.913+sin(world.z*.61+world.x+time));
    float lights=sin(world.x*.61+world.z*.13+world.y*.287+time*.37);
    color=mix(vec3(.016,.052,.198),vec3(.009,.557,.724),smoothstep(.0,24.,world.y));
    color+=vec3(.051,.217,.198)*smoothstep(.3,.995,lights);
    color+=vec3(.06,.387,.355)*smoothstep(1.476,1.97,caustic+foam);
  }else if(mode>9.5){
    float flow=world.y*.242+time*5.87+sin(world.x*3.25+world.z*.43);
    float seam=sin(world.x*4.77+world.z*1.369+sin(flow));
    float wash=smoothstep(.03,1.,seam)*(.36+.2*cos(flow*3.));
    float thin=sin(world.z*11.87+world.x*4.83+sin(world.y*.62+time*11.21)*.57);
    float mist=smoothstep(.22,1.,thin*.47+seam*.61-.12*sin(flow*7.));
    color+=vec3(.23,.317,.32)*(wash+.38*sin(flow)+.81*mist);
    color+=vec3(.48,.49,.5)*smoothstep(.59,.997,thin)*(1.-smoothstep(-2.,4.,world.y));
  #endif
  }else if(mode>8.5){
    float wav=sin(world.z*.91+world.x*1.32+time*1.34+sin(world.y*.86+world.z*.57+time*.67));
    float seam=sin(world.y*3.44+world.z*1.613+time*.718+sin(world.z+world.x));
    color+=vec3(.11,.34,.31)*smoothstep(1.33,1.89,wav+seam);
    color+=vec3(.0,.137,.214)*(.3+.23*wav);
  }else if(mode>6.5){
    float flash=smoothstep(.04,.77,sin(world.z*.21+time*7.84));
    color=mix(hue*.42,mode<7.5?vec3(1.,.989,.89):vec3(1.,.192,.61),flash);
  }else if(mode<6.5){
    color*=mix(vec3(.497,.578,.743),vec3(.878,.599,.75),night);
  }
  #ifdef ROAD_MIRROR
  gl_FragColor=vec4(color,1.-smoothstep(27.,78.,d));
  return;
  #endif
  float distanceFog=smoothstep(29.,far*.73,d);
  float lower=1.-smoothstep(5.,54.,world.y);
  float diff=night*lower*distanceFog;
  color+=vec3(.045,.109,.183)*thunder*(.49+.51*distanceFog);
  color+=vec3(.007,.124,.23)*Rain*(1.-smoothstep(.0,4.,world.y-flood));
  vec3 rgb=sRGBTransferEOTF(vec4(color,1.)).rgb;
  float mist=.407*distanceFog+.37*smoothstep(.42*far,far,d);
  mist*=.61+.39*lower;
  mist+=.148*diff;
  if(mode>.5&&mode<4.5)mist*=.776;
  vec3 haze=mix(fog,fog*vec3(.38,1.13,1.36),diff);
  rgb=mix(rgb,haze,mist);
  #ifdef MIRROR
    rgb=mix(vec3(.033,.014,.078),rgb,clamp(.895-.49*spread+.197*flow,.08,.936));
    rgb+=mix(vec3(.049,.016,.063),vec3(.016,.039,.096),night)*smoothstep(.41,.961,flow);
  #endif
  gl_FragColor=vec4(rgb,opacity);
  #include <colorspace_fragment>
}`
export function district(
  scene: T.Scene,
  day: Day,
  kit: Kit,
  labels: T.Texture,
  name: string,
  mirror = false,
  rain?: WetRoad
) {
  const { geo, select, range } = kit.finish()
  const mat = new T.ShaderMaterial({
    uniforms: { ...day.uniforms, labels: { value: labels } },
    side: T.DoubleSide,
    blending: T.CustomBlending,
    blendSrc: T.SrcAlphaFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
    defines: { ...(geo.hasAttribute('pivot') ? { MOVING: 1 } : {}), ...(day.coast ? { COAST: 1 } : {}) },
    vertexShader,
    fragmentShader,
  })
  if (rain)
    rain.add(
      geo,
      range,
      new T.ShaderMaterial({
        side: T.DoubleSide,
        uniforms: { ...mat.uniforms, grade: rain.plane },
        defines: { ...mat.defines, ROAD_MIRROR: 1 },
        vertexShader,
        fragmentShader,
      })
    )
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
      blending: T.CustomBlending,
      blendSrc: T.SrcAlphaFactor,
      blendDst: T.OneMinusSrcAlphaFactor,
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
