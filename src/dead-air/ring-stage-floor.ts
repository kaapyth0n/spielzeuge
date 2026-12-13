import * as T from 'three'
import type { Air } from './ring-stage-air'
const vertexShader = `
varying vec2 deck;
void main(){
  deck=(modelMatrix*vec4(position,1.)).xz;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const fragmentShader = `
uniform float advance;
uniform float time;
uniform float inertia;
uniform float act;
uniform float alarm;
uniform float roof;
uniform vec3 focus;
uniform sampler2D silk;
varying vec2 deck;

float line(float value,float edge,float blur){
  return 1.-smoothstep(max(.0,edge-blur),edge+blur,abs(value));
}
float cycle(float v,float period){return abs(mod(v+period*.5,period)-period*.5);}
float windowAt(float a,float b,float value,float fade){return smoothstep(a-fade,a+fade,value)*(1.-smoothstep(b-fade,b+fade,value));}
float pool(float x,float z,float width,float depth){return exp(-abs(x)/width-abs(z)/depth);}

void main(){
  vec2 p=deck+vec2(advance,0.);
  float t=time*inertia;
  vec4 spot=texture2D(silk,p*.0473);
  vec4 fine=texture2D(silk,p*vec2(.237,.141));
  vec4 grit=texture2D(silk,p*.793);
  vec2 broad=texture2D(silk,p*.009).rg;
  float damp=spot.r*.31+fine.b*.13+grit.r*.029+broad.g*.531;
  float wet=smoothstep(.318,.631,damp);
  float grain=grit.b*.051+fine.r*.027;
  float stain=spot.g*.058+broad.r*.063;
  float sheen=.302+wet*.613;
  float x=p.x,z=p.y;
  float dx=clamp(fwidth(p.x)*.492,.003,.091),dz=clamp(fwidth(p.y)*.497,.008,.15);
  float fx=x+(spot.b-.5)*.069+(fine.a-.5)*.062+(grit.r-.5)*.051;
  float fz=z+(spot.a-.5)*.131+(fine.g-.5)*.113+(grit.g-.5)*.063;
  float paint=smoothstep(.194,.53,grit.r*.29+fine.g*.29+spot.r*.42);
  vec3 ink=vec3(.101,.089,.215);
  vec3 aqua=vec3(.019,.724,.857),red=vec3(1.,.037,.338),gold=vec3(.974,.438,.127),ivory=vec3(.908,.899,.833);
  vec3 tar;
  if(roof>.5){
    // Wet vinyl over a panelled broadcast roof. The cool and hot corners
    // are reflected separately from the warm crowd and a silver moon.
    tar=vec3(.081,.061,.161)+grain+stain*.521;
    float seam=cycle(x+.468,1.672);
    float cross=cycle(z+.347,1.297);
    tar*=1.-line(seam,.007,dx)*.622-line(cross,.013,dz)*.45;
    tar+=vec3(.036,.024,.059)*line(seam-.018,.004,dx);
    tar+=vec3(.061,.039,.08)*line(cross-.041,.007,dz);
    float bolt=length(vec2(seam-.058,cross-.077));
    tar+=vec3(.089,.057,.128)*line(bolt,.016,dx+.5*dz);
    float radius=length(p*vec2(.847,1.));
    float boundary=max(line(radius-2.252,.033,dz*.59),line(radius-2.121,.019,dz*.51));
    vec3 side=mix(red,aqua,smoothstep(-.397,.397,x));
    tar=mix(tar,side,boundary*(.298+.358*paint));
    float stripe=line(abs(x)-2.764,.016,dx)*windowAt(-1.95,1.72,z,.05);
    tar=mix(tar,ivory,stripe*paint*.527);
    tar+=side*pool(abs(fx)-2.923,-1.827-fz,.193,3.892)*sheen*.667;
    tar+=side*pool(abs(fx)-3.211,-1.819-fz,.413,3.883)*sheen*.504;
    tar+=mix(aqua,red,smoothstep(1.,3.,act))*pool(fx-.407,fz+.613,.487,4.118)*sheen*.296;
    tar+=red*pool(fx+2.151,fz-2.185,.647,4.936)*sheen*.422;
    tar+=vec3(.476,.254,.923)*exp(-abs(fz+1.179)*1.391)*sheen*.457;
    float rail=exp(-abs(fz+.946)*10.21)+exp(-abs(fz-1.742)*13.2);
    tar+=side*rail*sheen*.623;
    float edge=line(z+1.861,.021,dz);
    tar=mix(tar,side,edge*.72);
    tar+=gold*line(abs(fx)-.9,.064,.286)*sheen*.267;
    tar*=mix(.647,1.,smoothstep(-2.01,-1.081,z));
  }else{
    // One uninterrupted stretch of quay. Flood puddles pick up the
    // cinema, ramen stand and industrial lamps at their world positions.
    tar=vec3(.096,.081,.176)+grain+stain*.811;
    float joint=cycle(x+.472,1.856),row=cycle(z+.91,1.417);
    float wear=sin(x*21.416+p.y*2.411)*.003;
    tar*=1.-line(joint+wear,.011,dx)*.69-line(row,.014,dz)*.461;
    tar+=vec3(.091,.07,.131)*line(joint-.024,.008,dx);
    tar+=vec3(.102,.063,.12)*line(row-.046,.021,dz);
    tar+=.169*smoothstep(.823,.97,fine.a)*step(.717,grit.g);
    float warning=step(.49,fract((x-z*.69)*2.21));
    float border=line(z+2.661,.132,dz)+line(z-3.727,.111,dz);
    tar=mix(tar,mix(ink,gold,warning),border*(.362+.52*paint));
    float broken=line(z-1.042,.026,dz)*windowAt(.11,.843,fract(x*.492),.011);
    tar=mix(tar,ivory,broken*paint*.281);
    float datum=line(z+2.261,.022,dz)+line(z-3.421,.021,dz);
    tar=mix(tar,ivory,datum*paint*.543);
    float drain=line(z+2.025,.091,dz)*windowAt(.04,.973,fract(x*.46),.014);
    tar=mix(tar,mix(ink*.42,vec3(.402,.312,.452),line(cycle(x,.115),.012,dx)),drain*.896);
    vec3 glow=red*pool(fx+2.32,fz+.838,.866,5.6)*.861+aqua*pool(fx-2.642,fz-.416,.782,6.6)*.764;
    glow+=red*pool(fx-6.718,fz-.462,.616,5.779)*.596+gold*pool(fx-10.224,fz-.914,1.47,6.391)*.771;
    glow+=aqua*pool(fx-15.67,fz-.422,.741,6.973)*.713+red*pool(fx-17.606,fz-.972,.475,5.54)*.893;
    glow+=aqua*pool(fx-21.461,fz-.771,.538,6.789)*.817+red*pool(fx-24.893,fz+.467,.816,6.18)*.647;
    glow+=gold*pool(fx-28.297,fz+.973,.477,7.)+aqua*pool(fx-32.21,fz-.906,1.15,5.876)*.814;
    glow+=mix(red,aqua,.473+.429*sin(fx*1.16))*pool(cycle(fx-.431,3.81),fz+1.074,.167,4.267)*.39;
    glow+=vec3(.102,.257,.607)*pool(cycle(fx-.431,.875),fz+1.417,.07,1.37)*.52;
    if(alarm>.5){
      float warning=.63+.37*cos((76.-alarm)*.278*inertia);
      glow+=vec3(.81,.021,.015)*warning*pool(cycle(fx-.338,2.184),fz+1.654,.418,1.516);
    }
    tar+=glow*sheen;
    tar+=vec3(.062,.098,.107)*smoothstep(.34,.689,wet)*smoothstep(.11,.53,broad.g);
    tar*=mix(.46,1.,smoothstep(-3.161,-1.785,z));
    // Short, independently phased raindrop ripples in shallow pools.
    vec2 grid=p*1.183;
    vec3 emitter=texture2D(silk,(floor(grid)+.5)/128.).rgb;
    float progress=fract(t*1.47+emitter.z*16.);
    float d=distance(fract(grid),.246+emitter.xy*.487);
    float ripple=line(d-.181*progress,.009,dz*.783)*(1.-progress);
    tar+=vec3(.157,.18,.249)*ripple*wet*step(.442,emitter.g);
  }
  if(focus.z>0.) {
    vec2 pool=deck-focus.xy+vec2(fx-x,fz-z);
    float r=length(pool*vec2(.79,.81));
    float cone=1.-smoothstep(.63,1.47,r);
    vec3 pearl=mix(vec3(.86,.61,.41),vec3(.45,.82,1.),roof);
    float light=(.148*cone+.065*line(r-1.09,.042,.063))*(.36+sheen);
    tar=mix(tar,tar*(.69+.45*cone)+pearl*light,focus.z);
  }
  gl_FragColor=sRGBTransferEOTF(vec4(tar,1.));
  #include <colorspace_fragment>
}`
export function deck(scene: T.Scene, duel: boolean, air: Air, silk: T.Texture) {
  const mat = new T.ShaderMaterial({
    uniforms: { ...air.uniforms, silk: { value: silk } },
    vertexShader,
    fragmentShader,
  })
  const width = duel ? 8.23 : 13.12
  const back = duel ? -2.37 : -3.122
  const length = (duel ? 3.5 : 6.11) - back
  const ground = new T.Mesh(new T.PlaneGeometry(width, length), mat)
  ground.rotation.x = -Math.PI * 0.5
  ground.position.z = back + length * 0.5
  ground.name = '89.9 / deck'
  scene.add(ground)
  return () => {
    ground.removeFromParent()
    ground.geometry.dispose()
    mat.dispose()
  }
}
