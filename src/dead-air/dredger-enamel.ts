import * as T from 'three'
import { paintShop, type Forge } from './dredger-forge'

export function bodywork(scene: T.Scene, f: Forge, boat = false) {
  const skin = paintShop(boat),
    { geo, simple, full } = f.finish()
  const u = {
    skin: { value: skin },
    bones: { value: f.bones.map((b) => b.matrixWorld) },
    time: { value: 0 },
    night: { value: 0 },
    day: { value: 0 },
    signal: { value: new T.Vector4() },
    hands: { value: new T.Vector4() },
    hero: { value: new T.Vector3() },
    fracture: { value: new T.Vector4() },
    stations: { value: new T.Vector4() },
    haze: { value: new T.Color(0x584679) },
  }
  const enamel = new T.ShaderMaterial({
    uniforms: u,
    side: T.DoubleSide,
    vertexShader: `
    uniform mat4 bones[${f.bones.length}];
    attribute vec2 rigid;
    attribute vec3 pigment;
    varying vec2 v;
    varying vec3 normalW;
    varying vec3 pos;
    varying vec3 paint;
    varying float finish;
    void main(){
      int joint=int(rigid.x+.1);
      mat4 m=modelMatrix*bones[joint];
      vec4 world=m*vec4(position,1.);
      pos=world.xyz;normalW=normalize(mat3(m)*normal);paint=pigment;
      v=uv;finish=rigid.y;
      gl_Position=projectionMatrix*viewMatrix*world;
    }`,
    fragmentShader: `
    uniform sampler2D skin;
    uniform vec3 haze;
    uniform float time;
    uniform float night;
    uniform float day;
    uniform vec4 signal;
    uniform vec4 hands;
    uniform vec3 hero;
    uniform vec4 fracture;
    uniform vec4 stations;
    varying vec2 v;
    varying vec3 normalW;
    varying vec3 pos;
    varying vec3 paint;
    varying float finish;
    vec3 plated(vec3 dye,vec3 N,vec3 V,float chrome){
       vec3 sun=normalize(vec3(-.69,.67+day*.45,.45));
       vec3 key=mix(vec3(1.,.51,.27),vec3(.77,.89,1.),day);
       key=mix(key,vec3(.46,.51,.92),night);
       float facing=dot(N,sun);
       float bounce=N.y*.16+.17;
       vec3 ambient=mix(vec3(.26,.26,.38),vec3(.08,.095,.196),night);
       vec3 lit=ambient+key*(max(facing,0.)*.54+smoothstep(.0,.11,facing)*.28);
       lit+=vec3(.15,.24,.31)*bounce;
       float sky=reflect(-V,N).y;
       float spec=max(dot(N,normalize(V+sun)),0.);
       spec*=spec;spec*=spec;spec*=spec;spec*=spec;
       float rim=1.-clamp(dot(N,V),0.,1.);rim*=rim;
       // Painted edges catch the pink sky on one side and cool canal light
       // on the other. The index texture carries seams and corrosion.
       vec3 edge=mix(vec3(1.,.16,.19),vec3(.22,.74,.94),smoothstep(-.5,.4,N.x));
       float sheen=smoothstep(.22,.25,sky)-smoothstep(.48,.53,sky);
       float over=smoothstep(-.4,-.33,sky)-smoothstep(-.31,-.29,sky);
       float underside=1.-smoothstep(.0,4.,pos.y);
       float flood=exp(-abs(pos.y-1.42)*2.3);
       vec3 result=dye*lit*(1.-underside*.46)+vec3(.01,.09,.16)*flood;
       result+=edge*(rim*(.12+.31*chrome)+spec*(.21+chrome)+sheen*(.021+.54*chrome)+over*(.034+.18*chrome));
       result+=vec3(.04,.081,.11)*max(.0,-N.y)*(.25+.26*night);
       result*=mix(.713,1.,smoothstep(.0,.069,abs(dot(N,V))));
       ${
         boat
           ? `
       vec3 from=pos-vec3(-77.05,2.4,5.16);
       vec3 tea=pos-vec3(-73.66,2.44,4.7);
       result+=(.018+dye*.89)*(vec3(1.,.4,.113)/(1.+dot(from,from))+vec3(.85,.21,.066)/(1.+dot(tea,tea)))*(.23+.52*night);
       `
           : `
       float heat=max(.0,1.-distance(pos,vec3(-22.,13.2,3.8))*.2);
       result+=heat*mix(vec3(.53,.04,.01),vec3(.01,.56,.47),signal.y)*(.32+signal.x*.71);
       `
       }
       return result;
    }
    void main(){
       int kind=int(finish+.1);
       ${
         boat
           ? ''
           : `
       // Reveal the actor only where a grab occludes them. A stationary
       // stipple avoids sorting transparent steel and flashing at the edge.
       if(pos.z>6.8 && pos.y<5.4){
         vec3 axis=hero-cameraPosition;
         vec3 ray=pos-cameraPosition;
         float k=dot(axis,ray)/max(.001,dot(axis,axis));
         if(k>0. && k<1.04){
           vec3 offset=(ray/max(k,.11)-axis)*vec3(1.,.51,1.);
           float coverage=1.-smoothstep(.42,.78,length(offset));
           float h=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
           if(h<coverage*.94)discard;
         }
       }`
       }

       vec3 V=normalize(cameraPosition-pos);
       vec3 N=normalize(normalW)*(gl_FrontFacing?1.:-1.);
       vec3 c=texture2D(skin,v).rgb*paint;
       bool glowing=kind!=0&&kind!=6;
       if(!glowing){
         c=plated(c,N,V,kind==6?.86:.036);
       }else{
         float flare=.92+.08*sin(time*6.);
         vec3 flux=mix(vec3(1.,.071,.019),vec3(1.,.014,.078),signal.x);
         flux=mix(flux,vec3(.035,1.,.83),signal.y);
         if(kind==2)c=flux*(.89+signal.x*.35)*flare;
         if(kind==3)c=mix(c,vec3(.07,.88,.79),signal.y)*(.25+.81*smoothstep(.13,.5,sin(time*6.+pos.x*.17)));
         if(kind==4)c=flux*(.36+.63*smoothstep(-.4,.74,sin(time*4.+pos.x*.69+pos.y*.91)));
         if(kind==5)c*=.65+night*.53;
         if(kind==7||kind==8){
           vec2 status=kind==7?hands.xy:hands.zw;
           c=mix(flux*.4,vec3(1.,.025,.006),status.y);
           c=mix(c,vec3(.03,1.,.84),status.x)*flare;
         }
         if(kind==9||kind==10){
           vec2 status=kind==9?stations.xy:stations.zw;
           c=mix(vec3(.53,.054,1.),vec3(.058,1.,.92),status.x);
           c=mix(c,vec3(1.,.84,.44),status.y);
         }
         if(kind==11)c=mix(vec3(1.,.013,.16), vec3(1.,.49,.18),fracture.x)*(.83+.16*sin(pos.x*3.+time*9.));
         c*=1.13*(1.-fracture.z*.91);
       }
       ${
         boat
           ? ''
           : `
       if(fracture.y>0.){
         vec3 toCore=pos-vec3(-22.,10.1,4.1);
         c+=vec3(1.,.196,.037)*fracture.y*(.23+1.35/(1.+dot(toCore,toCore)*.073))*(.4+max(0.,-dot(normalize(toCore),N)));
       }
       if(fracture.w>0.)c+=vec3(.11,.88,1.)*fracture.w*exp(-abs(pos.y-17.*signal.y)*1.41);
       `
       }
       if(pos.z<8.)c+=signal.w*(.14+.66*c)*vec3(.84,.24,.082)*.57;
       if(signal.z>0.)c=mix(c,vec3(.26,.65,1.),signal.z*.29);
       float dist=length(pos-cameraPosition);
       float keep=smoothstep(21.,112.,dist)*(glowing?.42:.82);
       c=mix(c,haze,keep);
       gl_FragColor=vec4(c,1.);
       #include <colorspace_fragment>
    }`,
  })
  const mesh = new T.Mesh(geo, enamel)
  if (boat) {
    mesh.position.set(-76, 0, 4)
    mesh.name = 'Aurora • 07'
    geo.boundingSphere = new T.Sphere(new T.Vector3(0, 2.3, 0.61), 6.2)
  } else {
    mesh.name = 'Aurora • 09'
    mesh.position.x = -22
  }
  scene.add(mesh)
  return {
    u,
    update(t: number, night: number, d: number, low: boolean, clock = t) {
      mesh.visible = d < 126
      if (!mesh.visible) return
      if (scene.fog) u.haze.value.copy(scene.fog.color)
      u.time.value = t
      u.night.value = night
      u.day.value = Math.max(0, -Math.sin((Math.PI * clock) / 230)) ** 1.5
      geo.setDrawRange(0, d > (low ? 27 : 49) ? simple : full)
      f.rig.updateMatrixWorld()
    },
    dispose() {
      mesh.removeFromParent()
      geo.dispose()
      skin.dispose()
      enamel.dispose()
    },
  }
}
