import * as T from 'three'
import { grates } from './undertow'
import type { Waves } from './undertow-motion'

// A single, reusable billow mask. Fading the density from both sides of
// the mask reads as boiling steam without a noisy full-screen pass.
function vapour() {
  const volume = 128,
    texture = new Uint8Array(volume * volume)
  let s = 374
  const rand = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
  for (let step = 4; step <= 128; step *= 2) {
    const grid = Array.from({ length: step * step }, rand)
    const value = (x: number, y: number) => grid[(Math.floor(x) % step) + (Math.floor(y) % step) * step]
    const f = (t: number) => t * t * (3 - 2 * t)
    for (let i = 0; i < texture.length; i++) {
      const x = ((i % volume) * step) / volume,
        y = (Math.floor(i / volume) * step) / volume
      const fx = f(x % 1),
        fy = f(y % 1)
      const top = value(x, y) * (1 - fx) + value(x + 1, y) * fx
      const bottom = value(x, y + 1) * (1 - fx) + value(x + 1, y + 1) * fx
      texture[i] += Math.round((top * (1 - fy) + bottom * fy) * 114 * Math.pow(4 / step, 0.75))
    }
  }
  const mist = new T.DataTexture(texture, volume, volume, T.RedFormat)
  mist.wrapS = mist.wrapT = T.RepeatWrapping
  mist.minFilter = T.LinearMipmapLinearFilter
  mist.magFilter = T.LinearFilter
  mist.generateMipmaps = true
  mist.needsUpdate = true
  return mist
}

// Billboard population sampled once. No object, texture, or random
// allocations in the render loop, even if a player keeps retrying.
export function spray(scene: T.Scene, uniforms: Waves) {
  let s = 9340
  const rand = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
  const data: number[] = [],
    p: number[] = [],
    uv: number[] = [],
    index: number[] = [],
    type: number[] = []
  const quad = (drain: number, kind: number) => {
    const n = type.length / 2,
      site = grates[drain]
    const a = rand() * Math.PI * 2,
      b = rand(),
      c = rand(),
      d = rand()
    for (let i = 0; i < 4; i++) {
      p.push(site.x, 0, site.z)
      uv.push(i % 2, i > 1 ? 1 : 0)
      data.push(a, b, c, d)
      type.push(kind, drain)
    }
    index.push(n, n + 2, n + 1, n + 1, n + 2, n + 3)
  }
  // Backlit clouds first, specular droplets second, fluttering
  // laminated tickets last. Only 12 large puffs per active manhole.
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 9; j++) quad(i, 0)
    for (let j = 0; j < 80; j++) quad(i, 1)
    for (let j = 0; j < 11; j++) quad(i, 2)
  }
  const compact = index.length
  for (let i = 0; i < 3; i++) for (let j = 0; j < 113; j++) quad(i, 1)
  const geo = new T.BufferGeometry()
  for (const [name, array, size] of [
    ['position', p, 3],
    ['uv', uv, 2],
    ['seed', data, 4],
    ['batchId', type, 2],
  ] as const)
    geo.setAttribute(name, new T.Float32BufferAttribute(array, size))
  geo.setIndex(index)
  const mist = vapour()
  const mesh = new T.Mesh(
    geo,
    new T.ShaderMaterial({
      uniforms: { ...uniforms, smoke: { value: mist } },
      vertexShader: `
    uniform vec4 lids[3];
    attribute vec4 seed;
    attribute vec2 batchId;
    varying vec2 cell;
    varying vec4 style;
    varying vec2 phase;
    void main(){
      float t=lids[int(batchId.y)].z;
      float type=batchId.x;
      float a=seed.x,b=seed.y,c=seed.z,d=seed.w;
      vec2 dir=vec2(cos(a),sin(a));
      vec2 q=uv-.5;
      float delay=type<.5?.08+b*.43:type<1.5?.038+c*.147:.08+b*.19;
      float time=t-delay;
      float heavy=1.-.265*step(.5,batchId.y);
      cell=uv;
      phase=vec2(d,c);
      vec3 at=position;
      float extent=0.;
      float fade=0.;
      float spin=0.;
      vec2 size=vec2(0.);
      if(time<0.||time>2.71){
        gl_Position=vec4(0.,2.,0.,1.);style=vec4(0.);return;
      }
      if(type<.5){
        float f=time/(.92+.83*c);
        float start=smoothstep(0.,.16,f);
        extent=(.25+1.6*sqrt(f))*(.54+.89*d);
        at.xz+=dir*(.17+.84*f)-vec2(.79,.48)*f*f*2.;
        at.y=.091+heavy*(2.18-.96*b)*pow(f,.58)+.03*d;
        size=vec2(1.47,1.3)*extent;
        fade=start*(1.-smoothstep(.17,1.,f));
        spin=a+.51*time*(b-.5);
      }else if(type<1.5){
        float vy=(2.1+5.04*b)*heavy;
        float speed=.92+c*4.12;
        float r=.26+speed*time;
        at.xz+=dir*r;
        at.y=.045+time*(vy-6.9*time);
        vec3 velocity=mat3(modelViewMatrix)*vec3(dir.x*speed,vy-13.8*time,dir.y*speed);
        size=vec2(.007+.018*d,.025+.018*length(velocity.xy)*d);
        spin=atan(velocity.y,velocity.x)-1.57;
        fade=smoothstep(.031,.083,at.y);
      }else{
        float f=time/(1.61+.84*c);
        float fly=sin(min(1.,f)*3.141593);
        at.xz+=dir*(.39+time*(.13+c*1.72))-vec2(3.14,.91)*f;
        at.y=.025+heavy*fly*(1.12+1.65*d+.34*sin(7.*time+a));
        float angle=a+(4.+9.*c)*time;
        vec3 axis=normalize(vec3(cos(angle),.47*b+.43*sin(2.*angle),sin(angle)));
        vec3 tangentDir=normalize(cross(axis,vec3(0.,1.,0.)));
        vec3 across=tangentDir*cos(1.64*angle)+cross(axis,tangentDir)*sin(1.64*angle);
        at+=.189*axis*q.x+.092*across*q.y;
        phase.x=abs(dot(cross(axis,across),normalize(vec3(.71,.34,-1.))));
        fade=smoothstep(.0,.06,f)*(1.-smoothstep(.83,1.,f));
      }
      vec4 view=modelViewMatrix*vec4(at,1.);
      view.xy+=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*(q*size);
      gl_Position=projectionMatrix*view;
      style=vec4(type,fade,time,at.y);
    }`,
      fragmentShader: `
    uniform sampler2D smoke;
    varying vec2 cell;
    varying vec4 style;
    varying vec2 phase;
    void main(){
     float type=style.x,fade=style.y,t=style.z,h=style.w;
     vec2 q=cell-.5;
     if(type<.5){
       float n=texture2D(smoke,cell*.84+phase+t*vec2(-.04,.1)).r;
       float m=texture2D(smoke,cell*1.48-phase+vec2(.088*t,.0)).r;
       float body=.46-length(q)+.29*(n-.53);
       float cloud=smoothstep(.0,.24,body)*smoothstep(.16,.78,.62*n+.38*m)*fade;
       vec3 mist=mix(vec3(.17,.28,.46),vec3(.86,.95,1.),smoothstep(.19,.77,n));
       vec3 fire=mix(vec3(1.,.216,.024),vec3(1.,.88,.27),n*.9+.36*m);
       vec3 c=mix(mist,fire,1.-smoothstep(.35,1.48,h+.19*t));
       gl_FragColor=vec4(c,cloud*.51);
     }else if(type<1.5){
       float glint=smoothstep(.2,.8,phase.x);
       vec3 colour=mix(vec3(1.,.72,.23),vec3(.59,.87,1.),glint);
       gl_FragColor=vec4(colour,fade*(1.-smoothstep(.22,.51,length(q))));
     }else{
       vec3 ticket=mix(vec3(.97,.61,.21),vec3(.98,.86,.63),phase.y);
       float stamp=step(.24,q.x)+step(abs(q.y),.1)*step(q.x,-.075)*step(.39,fract(q.x*20.));
       gl_FragColor=vec4(mix(ticket,vec3(.17,.06,.02),min(1.,stamp))*(.48+.65*phase.x),fade);
     }
    }`,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
    })
  )
  mesh.frustumCulled = false
  mesh.renderOrder = 4
  scene.add(mesh)
  return {
    mesh,
    detail: (low: boolean) => geo.setDrawRange(0, low ? compact : index.length),
    dispose: () => mist.dispose(),
  }
}
