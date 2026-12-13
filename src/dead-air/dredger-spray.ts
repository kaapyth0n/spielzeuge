import * as T from 'three'
import { rng } from './engine'
import type { arm } from './dredger-arms'
import type { hullArt } from './dredger-hull'
import type { DredgerAction } from './dredger'

// The wash, two broken streams of bilge water, search beacons and flying
// spindrift share one draw. UV corners are expanded by the vertex shader.
export function undertow(scene: T.Scene, main: ReturnType<typeof hullArt>, arms: ReturnType<typeof arm>[]) {
  const rnd = rng(33297)
  const flags: number[] = [],
    pos: number[] = [],
    idx: number[] = []
  const quad = (kind: number, source = 0, seed = rnd(), shape = rnd()) => {
    const begin = pos.length / 3
    for (const [x, y] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      pos.push(x, y, 0)
      flags.push(kind, source, seed, shape)
    }
    idx.push(begin, begin + 1, begin + 2, begin, begin + 2, begin + 3)
  }
  // Position indices. 0 eye, 1/2 funnels, 3/4 grabs, 5 beacon, 6/7 drainage.
  for (let i = 0; i < 3; i++) quad(3, i)
  quad(0)
  quad(8)
  for (let i = 0; i < 2; i++) quad(5, i + 6)
  quad(6)
  for (let i = 0; i < 2; i++) quad(10, i + 3)
  quad(1, 0, 0, 0)
  quad(1, 0, 0, 1)
  const far = idx.length
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 13; j++) quad(2, i + 1)
    for (let j = 0; j < 27; j++) quad(4, i + 3)
    for (let j = 0; j < 31; j++) quad(4, i + 6)
  }
  for (let j = 0; j < 36; j++) quad(7)
  const basic = idx.length
  for (let i = 0; i < 2; i++) {
    for (let j = 0; j < 17; j++) quad(2, i + 1)
    for (let j = 0; j < 51; j++) quad(4, i + 3)
    for (let j = 0; j < 45; j++) quad(4, i + 6)
  }
  for (let j = 0; j < 62; j++) quad(7)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('state', new T.Float32BufferAttribute(flags, 4))
  geo.setIndex(idx)
  geo.boundingSphere = new T.Sphere(new T.Vector3(0, 31, 2), 42)
  const points = Array.from({ length: 8 }, () => new T.Vector3())
  const signal = new T.Vector4(),
    event = new T.Vector4(),
    beam = new T.Vector3(),
    jam = new T.Vector2()
  const uniforms = {
    points: { value: points },
    time: { value: 0 },
    night: { value: 0 },
    signal: { value: signal },
    event: { value: event },
    beam: { value: beam },
    jam: { value: jam },
  }
  const mat = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `
    uniform vec3 points[8];
    uniform float time;
    uniform float night;
    uniform vec4 signal;
    uniform vec4 event;
    uniform vec3 beam;
    uniform vec2 jam;
    attribute vec4 state;
    varying vec2 uv0;
    varying float kind;
    varying vec4 tone;
    varying vec2 seed;
    void main(){
       int code=int(state.x+.1);
       int index=int(state.y+.1);
       float a=state.z,b=state.w;
       seed=state.zw;kind=state.x;
       vec2 q=position.xy;uv0=q;
       float y=q.y*.5+.5;
       vec3 P=points[index];
       vec2 billboard=vec2(0.);
       float surge=signal.z,warning=signal.x,peace=signal.y;
       vec3 hot=mix(vec3(1.,.092,.014),vec3(.02,1.,.82),peace);
       hot=mix(hot,vec3(1.,.014,.042),warning);
       tone=vec4(.15,.83,1.,.6);
       if(code==0){
         P=vec3(q.x*10.,.082,q.y*7.465);
       }
       if(code==1){
         billboard=q*(b<.5?vec2(2.17,1.31):vec2(4.05,.121))*(1.+warning*.73);
         tone=vec4(hot,b<.5?.247:.583);
       }
       if(code==2){
         float age=fract(time*(.316+.133*b)+a*47.);
         float sway=sin(age*4.83+b*35.)*.52;
         P.y+=age*(5.2+b*.51);
         P.x+=age*(1.37+sway*.8)+.242*cos(a*89.);
         P.z+=sway*.56+age*.64;
         billboard=q*(.36+age*(1.1+b*.62));
         tone=vec4(mix(vec3(.48,.46,.49),vec3(.063,.049,.12),night),(.131+warning*.12)*sin(age*3.14));
       }
       if(code==3){
         P=points[5];
         float wide=index==0?1.:.42;
         float axis=index==0?.09*sin(time*.434):(index==1?1.:-1.)*(.26+.14*cos(time*.916));
         float len=y*(index==0?68.:44.);
         P+=vec3(axis*len,len,.076*len*sin(time*.221));
         vec2 view=normalize(cameraPosition.xz-P.xz-vec2(-22.,.0));
         P.xz+=vec2(view.y,-view.x)*wide*(.676+len*.091)*q.x;
         float wake=smoothstep(.12,.83,cos((time-2.)*.412));
         float glow=night*(.13+1.23*wake)+warning*.61;
         tone=vec4(mix(vec3(.18,.83,1.),hot,index==0?.1:.71),glow*wide*.85);
         if(glow<.025)P=vec3(0.);
       }
       if(code==4){
         float s=fract(a*24.+time*(.79+b*.43));
         float angle=a*61.73;
         bool fromGrab=index==3||index==4;
         float impact=fromGrab?surge:0.;
         float strength=fromGrab?(1.-smoothstep(.0,1.16,P.y))+.89*impact:1.;
         float radius=fromGrab?1.31+(s*b)*(.92+impact*1.41):1.66+s*b*1.41;
         P.xz+=vec2(sin(angle),cos(angle))*radius;
         float top=fromGrab?.69+impact*2.83:.481;
         P.y=.042+4.*s*(1.-s)*top*(.31+.69*a);
         billboard=vec2(q.x*.033,q.y*(.043+top*.033))*(.49+b);
         tone=vec4(mix(vec3(.21,.71,.99),vec3(.82,.98,1.),a),min(1.,strength*(1.-s*s))*.81);
         if(abs(P.z)>7.46||strength<.02)billboard=vec2(0.);
       }
       if(code==5){
         float sway=sin(y*6.+time*2.73)*.19;
         float side=index==6?-1.:1.;
         P.x+=side*(.973*(1.-y*y)+sway*(1.-y))+.291*q.x*(1.-.53*y);
         P.z+=(1.-y*y)*.814+.121*q.x;
         P.y*=y;
         tone=vec4(.14,.49,.64,.44);
       }
       if(code==6||code==7){
         P=vec3(event.x,.079,event.y);
         float age=1.-event.z;
         if(code==6){
           P.xz+=q*3.21;
           tone=vec4(1.,.39,.082,event.z);
         }else{
           float az=a*87.12;
           float r=1.019+age*(1.371+1.394*b);
           P.xz+=vec2(cos(az),sin(az))*r;
           P.y+=4.*age*(1.-age)*(.35+1.497*a);
           billboard=q*vec2(.027,.124)*(.44+b);
           billboard.x+=q.y*cos(az)*.067;
           tone=vec4(mix(vec3(.41,.19,.15),vec3(1.,.71,.19),a),event.z*.98);
         }
         if(event.z<.01){billboard=vec2(0.);P=vec3(0.);}
       }
       if(code==8){
         vec3 from=points[0];
         vec3 axis=beam-from;
         vec3 view=cameraPosition-from-vec3(-22.,0.,0.);
         vec3 across=normalize(cross(view,axis));
         P=from+axis*y+across*q.x*(.272+1.953*y);
         tone=vec4(hot,.213+warning*.31+night*.09);
       }
       if(code==10){
         float x=index==3?jam.x:jam.y;
         float earth=P.y;
         P.y=.072; P.xz+=q*2.232;
         tone=vec4(.04,.81,.72,x);
         if(earth>.64||P.z<8.)P=vec3(0.);
       }
       vec4 outPos=modelViewMatrix*vec4(P,1.);
       outPos.xy+=billboard;
       gl_Position=projectionMatrix*outPos;
    }`,
    fragmentShader: `
    uniform vec3 points[8];
    uniform float time;
    uniform vec4 signal;
    uniform vec4 event;
    varying vec2 uv0;
    varying vec4 tone;
    varying vec2 seed;
    varying float kind;
    float froth(vec2 v){
      float a=sin(dot(v,vec2(5.4,8.62))+time*2.51);
      float b=sin(dot(v,vec2(-6.7,11.86))-time*3.87);
      float c=sin(dot(v,vec2(13.45,17.4))-time*1.861);
      return a*.46+b*.34+c*.2;
    }
    void main(){
      int code=int(kind+.1);
      vec2 p=uv0;
      float y=p.y*.5+.5;
      float r=dot(p,p);
      vec4 c=tone;
      if(code==0){
        vec2 X=p*vec2(10.,7.465);
        vec2 offset=vec2(abs(X.x)-2.84,X.y-.46*sign(X.x));
        float n=froth(X);
        float d=length(offset*vec2(1.,.783))-.077*n;
        float belt=exp(-abs(d-2.27)*3.29);
        float lace=sin(d*13.-time*6.37+n*.653);
        float wash=belt*(.427+max(.0,n)*.741+lace*.321);
        wash+=exp(-abs(d-2.826-mod(time*.827,1.96))*6.31)*(.38+.26*n)*(1.-fract(time*.422));
        float basin=0.;
        for(int i=3;i<5;i++){
          vec3 arm=points[i];
          if(arm.z<7.49){
            float wet=1.-smoothstep(.12,1.44,arm.y);
            float ds=length(X-arm.xz);
            basin+=wet*exp(-abs(ds-1.397-.077*n)*4.23)*(.47+.46*n);
          }
        }
        float wave=signal.z;
        float impact=exp(-abs(length(vec2(X.x,X.y-4.1))-1.22-7.81*(1.-wave))*2.2)*wave;
        float foam=(wash+basin+impact)*(1.-smoothstep(.86,1.,abs(p.x)));
        c=vec4(mix(vec3(.03,.52,.78),vec3(.81,1.,1.),smoothstep(.26,1.,foam)),clamp(foam,.0,.93));
      }
      if(code==1)c.a*=exp(-r*3.9)*max(0.,1.-r);
      if(code==2){
        float cloud=r+.186*froth(p*.76+seed);
        c.a*=1.-smoothstep(.08,1.01,cloud);
      }
      if(code==3){
        float centre=exp(-p.x*p.x*10.);
        c.a*=(.15+.65*centre+.21*exp(-abs(p.x)*33.))*(1.-smoothstep(.23,1.,abs(p.x)))*(1.-smoothstep(.09,.98,y));
      }
      if(code==5){
        float streak=sin(p.x*23.+y*4.-time*1.31)+sin(y*113.+time*17.64);
        c.a*=(.71+.28*streak)*(1.-smoothstep(.56,1.,abs(p.x)));
        c.rgb+=max(0.,streak)*.23;
      }
      if(code==6){
        float range=length(p);
        float edge=abs(range-.367-.612*(1.-event.z)-.019*froth(p*4.));
        c.a*=exp(-edge*31.)+.32*exp(-edge*9.);
      }
      if(code==8)c.a*=max(0.,1.-p.x*p.x)*(1.-y)*(1.-y);
      if(code==10){
        float rr=length(p);
        float ring=exp(-abs(rr-.742)*99.)+.32*exp(-abs(rr-.742)*11.);
        c=vec4(mix(vec3(.013,.012,.027),c.rgb,min(1.,ring*c.a)),max((1.-smoothstep(.5,.91,rr))*.78,ring*c.a));
      }
      gl_FragColor=c;
      #include <colorspace_fragment>
    }`,
  })
  mat.forceSinglePass = true
  const mesh = new T.Mesh(geo, mat)
  mesh.position.x = -22
  mesh.layers.set(2)
  mesh.renderOrder = 3
  mesh.name = '09 • wake'
  scene.add(mesh)
  return {
    update(
      time: number,
      night: number,
      d: number,
      charge: number,
      peaceful: number,
      splash: number,
      hit: number,
      a: DredgerAction,
      low: boolean,
      reduced: boolean
    ) {
      mesh.visible = d < 126
      if (!mesh.visible) return
      geo.setDrawRange(0, d > 49 || reduced ? far : low ? basic : idx.length)
      uniforms.time.value = time
      uniforms.night.value = night
      signal.set(charge, peaceful, splash, 0)
      event.set(a.x + 22, a.z, reduced ? 0 : hit, 0)
      points[0].set(0, 0, 0.526).applyMatrix4(main.lens.matrixWorld)
      points[5].set(0, 5.789, -1.51).applyMatrix4(main.hull.matrixWorld)
      points[5].x = 0
      beam.set(2.989 * Math.sin(time * 0.611), 2.1, 10.971)
      if (a.phase === 'tell' || a.phase === 'slam') beam.set(a.x + 22, 0.3, a.z)
      for (let i = 0; i < 2; i++) {
        points[i + 1]
          .set(3.494 + i * 1.003, 6.273 - i * 1.084, 0.015 - i * 0.418)
          .applyMatrix4(main.hull.matrixWorld)
        points[i + 3].copy(arms[i].hand.position)
        points[i + 6].set((i === 0 ? -1 : 1) * 2.34, 6.097, 2.063)
        jam.setComponent(i, Number(a.vulnerable && a.side === arms[i].side))
      }
    },
    dispose() {
      mesh.removeFromParent()
      geo.dispose()
      mat.dispose()
    },
  }
}
