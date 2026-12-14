import * as T from 'three'
import { rng } from './engine'

// Wind, flying slips from the ticket counter and air coming out of the bus.
// The rain lives in world space so the camera can push through it. The foam
// and bubbles are close to the window and are drawn over the water composite.
function instances(count: number, material: T.ShaderMaterial) {
  const rand = rng(5213)
  const seeds = new Float32Array(count * 4)
  for (let i = 0; i < seeds.length; i++) seeds[i] = rand()
  const g = new T.InstancedBufferGeometry()
  g.setAttribute('seed', new T.InstancedBufferAttribute(seeds, 4))
  g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3))
  g.setIndex([0, 1, 2, 0, 2, 3])
  const mesh = new T.Mesh(g, material)
  mesh.frustumCulled = false
  return mesh
}

export function weather(scene: T.Scene, screen: T.Scene, uniforms: Record<string, T.IUniform>) {
  const rain = instances(
    1800,
    new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
     attribute vec4 seed;
     uniform float time,storm,still;
     varying float weight;
     varying vec2 uv0;
     void main(){
       vec3 box=vec3(19.,7.,13.);
       float gust=smoothstep(.011,.318,storm);
       vec3 wind=vec3(1.+gust*4.,-7.-5.*seed.z,1.3+gust*7.);
       vec3 point=mod(seed.xyz*box+time*wind,box)-vec3(9.5,.4,7.23);
       float range=length(point-cameraPosition);
       weight=(.021+.181*seed.w)*smoothstep(.75,2.,range)*(1.-smoothstep(8.,13.,range));
       weight*=1.-smoothstep(.351,.46,storm);
       weight*=1.-.94*still;
       point+=position.y*wind*.008;
       vec4 s=viewMatrix*vec4(point,1.);
       s.x+=position.x*.0057;
       gl_Position=projectionMatrix*s;
       uv0=position.xy;
     }`,
      fragmentShader: `
     varying float weight;
     varying vec2 uv0;
     void main(){
       float d=1.-smoothstep(.017,1.,dot(uv0,uv0));
       gl_FragColor=vec4(.71,.81,1.,weight*d);
       #include <colorspace_fragment>
     }`,
    })
  )
  scene.add(rain)
  const surf = instances(
    768,
    new T.ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      vertexShader: `
     attribute vec4 seed;
     uniform float storm,time,still;
     uniform vec2 span;
     varying vec2 uv0;
     varying vec4 style;
     void main(){
       float hit=smoothstep(.345,.456,storm)*(1.-smoothstep(.49,.61,storm));
       float under=smoothstep(.437,.52,storm)*(1.-smoothstep(.72,.94,storm));
       float near=pow(seed.x,6.);
       float step0=(storm-.366)*7.;
       float card=step(.991,seed.a);
       float phase=fract(step0*(.47+seed.r*.58)+seed.g);
       float s=sin(phase*3.14159);
       float size=(.00186+.016*near+.018*card)*(.62+phase*1.52);
       float radius=mix(.11,.38,seed.z);
       float posX=(seed.z-.5)*1.46;
       float posY=.58+radius*2.7*phase*(1.-phase)-.74*step0;
       posY+=.59*(seed.y-.5)+.37*seed.x;
       posX+=.28*(seed.y-.5)*phase;
       vec2 splash=vec2(posX,posY);
       float air=step(.31,seed.w);
       vec2 bubble=vec2((seed.z-.5)*1.18+.056*sin(time*4.+seed.y*63.),phase*1.28-.64);
       bubble.y+=.21*(seed.x-.5);
       vec2 center=mix(splash,bubble,under*air);
       float alpha=s*(.33+.67*seed.y)*max(hit,under*mix(.19,.81,air));
       alpha*=1.-still;
       float theta=(.5-seed.z)*time*8.;
       mat2 drape=mat2(cos(theta),sin(theta),-sin(theta),cos(theta));
       vec2 shape=position.xy*mix(vec2(.85,1.),vec2(1.33,.16+.52*abs(cos(theta))),card);
       vec2 q=mix(shape,drape*shape,card);
       center+=q*size*vec2(span.y/span.x,1.);
       uv0=position.xy;
       style=vec4(alpha,card,under,seed.z);
       gl_Position=vec4(2.*center,.0,1.);
     }`,
      fragmentShader: `
     varying vec2 uv0;
     varying vec4 style;
     void main(){
       float a=style.x;
       vec3 c=vec3(.62,.85,.96);
       if(style.y>.5){
         float stripe=step(.28,uv0.y);
         c=mix(vec3(.92,.69,.37),vec3(.83,.053,.077),stripe);
         float ink=step(.53,fract((uv0.x+.72)*6.))*step(.071,-uv0.y);
         c*=1.-.87*ink;
         c=mix(c,vec3(.17,.24,.31),smoothstep(.42,.64,style.w));
       }else{
         float r=length(uv0);
         float ring=exp(-abs(r-.76)*9.);
         float glint=1.-smoothstep(.08,.38,length(uv0-vec2(-.37,.46)));
         a*=mix(1.-smoothstep(.19,1.,r),.79*ring+glint,style.z);
       }
       c*=mix(vec3(1.),vec3(.28,.65,.79),style.z);
       gl_FragColor=vec4(c,a);
       #include <colorspace_fragment>
     }`,
    })
  )
  screen.add(surf)
  return {
    update() {
      rain.visible = uniforms.storm.value < 0.46 && uniforms.still.value === 0
      surf.visible = uniforms.storm.value > 0.345 && uniforms.storm.value < 0.94 && uniforms.still.value === 0
    },
    dispose() {
      surf.geometry.dispose()
      surf.material.dispose()
    },
  }
}
