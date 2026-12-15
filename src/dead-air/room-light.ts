import { prop } from './room-stories'
import * as T from 'three'
import type { RoomId } from './room-plan'
import type { Clocks } from './room-kit'

// Stylised area lights in linear space. The same moving beam is projected
// onto the fixtures and the tile floor as a car crosses the window.
export function illumination(id: RoomId) {
  return `
 uniform float time;
 uniform float night;
 uniform float day;
 uniform float lane;
 uniform int props;
 vec3 lamp(vec3 P, vec3 N, vec3 V, vec3 L, vec3 tint, float gloss){
   vec3 path=L-P;
   float d=dot(path,path);
   vec3 ray=path*inversesqrt(max(d,.0001));
   float shade=.1+.9*max(dot(N,ray),0.);
   vec3 H=normalize(V+ray);
   float rim=max(dot(H,N),0.);
   rim*=rim; rim*=rim; rim*=rim;
   rim*=rim; rim*=rim;
   return tint*(shade+gloss*rim*2.7)/(1.+d*.45);
 }
 vec3 illumination(vec3 P,vec3 N,vec3 V,float gloss){
   float rain=1.-.52*day;
   float bright=1.-night;
   float bounce=.9+.18*N.y;
   float low=1.-.32*exp(-P.y*4.);
   vec3 light;
   vec2 win;
   ${
     id === 1
       ? `
   vec3 slide=(props & ${prop.film})!=0?vec3(3.21,1.63,.45):(props & ${prop.faces})!=0?vec3(2.07,.42,.71):vec3(.32,.68,1.76);
   light=mix(vec3(.33,.21,.38),vec3(.2,.13,.31),night)*bounce;
   light+=lamp(P,N,V,vec3(.45,3.55,-4.95),slide*2.7,gloss);
   light+=lamp(P,N,V,vec3(-4.42,3.28,-2.36),vec3(3.12,.54,.32),gloss);
   light+=lamp(P,N,V,vec3(4.41,3.06,-2.27),vec3(2.31,.37,.31),gloss);
   light+=lamp(P,N,V,vec3(-3.93,2.52,2.08),vec3(2.34,1.3,.41),gloss);
   light+=lamp(P,N,V,vec3(2.03,3.12,2.38),vec3(.41,.89,2.32),gloss);
   light+=lamp(P,N,V,vec3(.5,2.11,4.94),vec3(1.48,.24,.31),gloss);
   light+=max(0.,-N.z)*slide*.28;
   win=P.xz+vec2(0.,26.);
   `
       : id === 8
         ? `
   light=mix(vec3(.37,.42,.51),vec3(.23,.24,.41),night)*bounce;
   light+=lamp(P,N,V,vec3(.58,3.42,-.65),vec3(.27,1.42,3.09),gloss);
   light+=lamp(P,N,V,vec3(-3.23,2.91,.73),vec3(3.81,.61,.35),gloss);
   light+=lamp(P,N,V,vec3(4.38,2.82,1.74),vec3(2.6,1.7,.64),gloss);
   light+=lamp(P,N,V,vec3(-4.48,2.47,3.67),vec3(.71,1.71,2.32),gloss);
   light+=lamp(P,N,V,vec3(-5.12,2.32,-3.18),vec3(2.71,1.15,.42),gloss);
   light+=lamp(P,N,V,vec3(4.97,2.62,-2.34), (props & ${prop.grid})!=0?vec3(.11,4.13,2.19):vec3(2.52,.11,.44),gloss);
   light+=max(0.,-N.z)*mix(vec3(.28,.65,1.32),vec3(1.08,.56,.31),bright);
   win=P.xz;
   `
         : id === 7
           ? `
   light=mix(vec3(.32,.33,.51),vec3(.17,.14,.29),night)*bounce;
   light+=lamp(P,N,V,vec3(-3.9,3.54,-2.61),vec3(1.95,.26,.56),gloss);
   light+=lamp(P,N,V,vec3(1.86,3.22,-2.34),vec3(.33,1.18,2.4),gloss);
   light+=lamp(P,N,V,vec3(4.21,2.66,1.72),vec3(2.57,.96,.53),gloss);
   light+=lamp(P,N,V,vec3(-4.44,2.68,2.3),vec3(.25,1.18,1.4),gloss);
   light+=lamp(P,N,V,vec3(-.6,2.82,5.25),vec3(1.04,.15,.46),gloss);
   light+=max(.0,-N.z)*mix(vec3(.37,.32,.6),vec3(.81,.52,.33),bright)*(.32+.68*bright);
   win=P.xz;
   `
           : `
   light=mix(vec3(.47,.35,.34),vec3(.29,.18,.23),night)*bounce;
   light+=lamp(P,N,V,vec3(-2.51,2.4,1.85),vec3(2.88,1.42,.51),gloss);
   light+=lamp(P,N,V,vec3(-3.08,3.01,-2.44),vec3(2.72,1.23,.54),gloss);
   light+=lamp(P,N,V,vec3(5.43,2.38,-1.34),vec3(3.21,1.1,.42),gloss);
   light+=lamp(P,N,V,vec3(5.43,2.38,2.6),vec3(3.21,1.14,.42),gloss);
   light+=lamp(P,N,V,vec3(3.62,1.73,-3.96),vec3(.31,1.25,1.42),gloss);
   light+=lamp(P,N,V,vec3(-4.51,2.4,5.14),vec3(.26,.65,1.41),gloss);
   light+=max(.0,N.x)*mix(vec3(.09,.36,.83),vec3(.54,.65,1.01),bright);
   win=vec2(P.z,-P.x);
   `
   }
   float beam=win.x-lane-(win.y+6.)*.53;
   float intensity=clamp(1.25-(win.y+6.)*.089,0.,1.);
   float bars=fract((win.x-(win.y+6.)*.48+4.)*.42);
   float shadows=smoothstep(.03,.092,min(bars,1.-bars));
   light+=vec3(.42,.85,1.32)*intensity*exp(-beam*beam*.73)*rain*(.16+.84*shadows)*exp(-abs(P.y-.8)*.62);
   light+=day*vec3(.19,.21,.23);
   return light*low*(1.-night*.17);
 }`
}
export function cabinetShader(id: RoomId, texture: T.Texture, clocks: Clocks) {
  return new T.ShaderMaterial({
    uniforms: { ...clocks, decor: { value: texture } },
    side: T.DoubleSide,
    vertexShader: `
    attribute vec2 localUV;
    attribute vec3 pigment;
    attribute vec3 finish;
    varying vec2 tile;
    varying vec2 face;
    varying vec3 hue;
    varying vec3 worldN;
    varying vec3 world;
    varying vec3 mode;
    void main(){
      tile=uv;face=localUV;hue=pigment;mode=finish;
      worldN=mat3(modelMatrix)*normal;
      vec4 pos=modelMatrix*vec4(position,1.);
      world=pos.xyz;
      gl_Position=projectionMatrix*viewMatrix*pos;
    }`,
    fragmentShader: `
    ${illumination(id)}
    uniform sampler2D decor;
    uniform int power;
    uniform float waitingTape;
    varying vec2 tile;
    varying vec2 face;
    varying vec3 hue;
    varying vec3 worldN;
    varying vec3 world;
    varying vec3 mode;
    vec3 screen(vec2 pos,int code){
       vec2 p=pos*2.-1.;
       p*=1.+.065*dot(p,p);
       float scan=sin(p.y*109.+time*4.)*.14+.91;
       if(code==1){
         float a=p.x*7.+time*5.;
         float line=sin(a)*.32+.14*cos(a*3.2-time)+sin(a*7.7+time*1.6)*.051;
         float k=abs(p.y-line);
         vec2 grid=abs(fract(p*6.)-.5);
         float g=1.-smoothstep(.0,.034,min(grid.x,grid.y));
         return (vec3(.02,.07,.092)+vec3(.06,1.,.72)*(g*.16+exp(-k*44.)+exp(-k*9.)*.4))*scan;
       }
       if(code==2){
         float i=floor(pos.x*26.);
         float live=.24+.57*abs(sin(i*.23+time*1.55)*cos(i*.47-time*3.))+.11*sin(time*6.+i*2.14);
         vec2 cell=fract(pos*vec2(26.,16.));
         float mask=step(.16,cell.y)*step(.154,cell.x);
         vec3 bars=mix(vec3(.04,1.,.71),vec3(1.,.22,.04),smoothstep(.4,.8,pos.y));
         return vec3(.01,.008,.032)+bars*(step(pos.y,live)*mask+step(abs(pos.y-live-.1),.027)*.67);
       }
       float light=sin(17.*p.x+time*5.)*cos(22.*p.y-time*7.);
       return vec3(.087,.38,.69)*(.71+.24*light)*scan;
    }
    void main(){
      vec3 N=normalize(worldN)*(gl_FrontFacing?1.:-1.);
      vec3 V=normalize(cameraPosition-world);
      float gloss=mode.y;
      vec3 c=texture2D(decor,tile).rgb*hue;
      float emit=mode.x;
      int code=int(mode.z+.1);
      if(code==1||code==2||code==5)c=screen(face,code);
      if(code==3)emit*=.24+.76*smoothstep(-.8,-.4,sin(time*4.+world.x*12.+world.y*16.));
      if(code==4)emit*=.91+.09*sin(time*4.2+world.x*2.2);
      if(code==6)emit*=.6+.4*sin(time*6.+world.x*17.+world.y*26.);
      if(code>=10){
        bool powered=(power & (1 << (code-10)))!=0;
        c=powered?vec3(.14,1.,.72):vec3(.46,.045,.02);
        emit=powered?1.34:.48;
      }
      vec3 ambient=illumination(world,N,V,gloss);
      vec3 outColor=c*(ambient*max(.0,1.-emit)+emit);
      if(gloss>.22){
        vec3 reflected=reflect(-V,N);
        float sky=reflected.y;
        float line=1.-smoothstep(.03,.16,abs(sky-.21));
        float low=1.-smoothstep(.004,.061,abs(sky+.23));
        float rim=1.-max(0.,dot(N,V));rim*=rim;
        outColor+=(vec3(.46,.65,.82)*line+vec3(.95,.29,.12)*low+vec3(.23,.32,.49)*rim)*gloss*.43;
      }
      ${id === 7 ? `
      // The lamp lights the mat even after the cassette is turned over.
      // The edge catches a slow glint only until the first inspection.
      if(world.y>.95 && world.y<1.06) {
        vec2 q=world.xz-vec2(4.25,1.65);
        float pool=1.-smoothstep(.02,.28,dot(q,q));
        if(world.y<.98) outColor+=pool*vec3(.34,.129,.028)*max(0.,N.y);
        vec2 local=mat2(.982,-.189,.189,.982)*q;
        if(world.y>.981 && abs(local.x)<.235 && abs(local.y)<.141) {
          float phase=fract(time*.24)*3.-.3;
          float glint=1.-smoothstep(.0,.066,abs(local.x+local.y*.39-phase));
          outColor+=vec3(.98,.63,.22)*(.19*(1.-max(0.,N.y))+waitingTape*glint);
        }
      }` : ''}
      gl_FragColor=vec4(outColor,1.);
      #include <colorspace_fragment>
    }`,
  })
}
