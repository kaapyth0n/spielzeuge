import { hairLighting, hairVertex } from './hair-lustre'
import { illustration, gazeFragment, gazeVertex } from './actors-gaze'
import * as T from 'three'
import { penumbra, type KeyShadow } from './night-shadow'

// Light the painted surface in carriage space. The azimuth of the lamp
// stays fixed as the camera moves. Window light catches the hair from behind.
export type PortraitLight = { keyColor: T.Vector3; edgeColor: T.Vector3 }
export function portraitMaterial(
  time: { value: number },
  tender: { value: number },
  key: KeyShadow,
  light?: PortraitLight
) {
  return new T.ShaderMaterial({
    uniforms: {
      time,
      tender,
      ...key,
      keyColor: { value: light?.keyColor ?? new T.Vector3(1, 1, 1) },
      edgeColor: { value: light?.edgeColor ?? new T.Vector3(0.11, 0.68, 1.42) },
    },
    side: T.DoubleSide,
    vertexShader: `
    #include <common>
    #include <skinning_pars_vertex>
    ${gazeVertex}
    ${hairVertex}
    varying vec2 vPatch;
    attribute vec4 pigment;
    varying vec4 paint;
    varying vec3 normalW,world,bindPoint;
    void main() {
      #include <skinbase_vertex>
      #include <beginnormal_vertex>
      #include <skinnormal_vertex>
      #include <begin_vertex>
      #include <skinning_vertex>
      vPatch=aim(transformed,uv,pigment.a,boneMatX,boneMatY);
      brushDirection(vPatch,mat3(modelMatrix)*mat3(skinMatrix));
      world=(modelMatrix*vec4(transformed,1.)).xyz;
      normalW=mat3(modelMatrix)*objectNormal;
      paint=pigment;
      bindPoint=position;
      gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
    fragmentShader: `
    varying vec4 paint;
    varying vec3 normalW,world,bindPoint;
    ${gazeFragment}
      ${illustration}
      ${hairLighting}
    varying vec2 vPatch;
    uniform float time,tender;
    uniform vec3 keyColor,edgeColor;
    ${penumbra}
    float band(float a,float b,float x){
      return 1.-smoothstep(a,b,abs(x));
    }
    void main(){
      vec3 n=normalize(normalW)*(gl_FrontFacing?1.:-1.);
      vec3 eye=normalize(cameraPosition-world);
      float facing=clamp(dot(n,eye),0.,1.);
      vec3 lamp=normalize(vec3(-53.,68.,47.)-world);
      vec3 p=bindPoint-vec3(0.,148.,0.);
      float pulse=sin(time*1.35+world.z*.035+world.x*.057);
      float passer=smoothstep(4.5,5.67,mod(time,18.))*(1.-smoothstep(6.91,8.04,mod(time,18.)));
      float gleam=passer*(.52+.47*sin(time*32.+world.x*.046));
      float line=exp(-pow(abs(20.*fract(time*.128+.117+world.x*.004)-8.),2.));
      vec3 blue=edgeColor*(.91+.25*pulse)+vec3(.88,.057,.24)*line+vec3(.39,.091,.012)*gleam;
      vec3 gold=keyColor*vec3(1.,.51,.22);
      vec3 c=paint.rgb;
      if(vPatch.x<0.) c=iris(vPatch,c);
      float r=paint.a;
      if(r< -2.5){
        float throat=p.y+45.-.29*abs(p.x);
        c*=mix(vec3(1.),vec3(.43,.213,.33),smoothstep(38.1,43.,throat));
        float tend=abs(p.x)+(p.y+5.)*.46;
        c*=1.-.24*band(.0,.63,tend-5.06)*smoothstep(2.,5.,p.z);
      }else if(r<-.5){
        vec2 face=vec2(abs(p.x),p.y);
        float fringe=smoothstep(12.2,21.6,p.y+.273*abs(p.x));
        float jaw=1.-smoothstep(2.36,8.2,p.y-p.x*p.x*.027);
        float cheek=length((face-vec2(7.43,11.46))*vec2(.238,.39));
        float blush=(1.-smoothstep(0.,1.32,cheek))*smoothstep(2.,6.,p.z);
        vec3 rose=r< -1.5?vec3(1.,.81,.94):vec3(1.08,.72-.128*tender,.824);
        c*=mix(vec3(1.),rose,blush);
        c*=mix(vec3(1.),vec3(.48,.31,.52),fringe);
        c*=mix(vec3(1.),r< -1.5?vec3(.47,.42,.71):vec3(.93,.73,.81),jaw);
        c*=1.-.256*band(.24,1.72,p.y-7.12)*band(.9,4.27,p.x)*smoothstep(7.,10.,p.z);
      }
      float spot=dot(n,lamp);
      float warm=smoothstep(-.36,.18,spot);
      float side=clamp(dot(n,vec3(.86,.332,.41)),0.,1.);
      float fresnel=pow(1.-facing,3.);
      float glint=dot(n,normalize(lamp+eye));
      float ink=.94+.06*warm;
      float cloth=step(.51,r);
      float pore=smoothstep(.22,.91,abs(dot(n,normalize(vec3(-.6,.41,.69)))));
      float occ=shadow(world,mix(.45,.22,pore),.48+.38*cloth);
      vec3 dark=vec3(.17,.11,.26)+.09*side;
      vec3 light=keyColor*vec3(1.02,.778,.674)*(.81+.22*spot);
      vec3 color=c*mix(dark,light,warm)*ink;
      color+=blue*c*.33*side*side;
      float shine=smoothstep(.82,.92,glint);
      if(r<-.5){
        color+=c*vec3(.18,.133,.116)+shine*vec3(.048,.029,.018);
        float sheen=pow(max(0.,glint),32.);
        color+=gold*.042*sheen;
      }
      if(r>=0.&&r<.31) {
        color+=c*(.134+.132*warm);
        if(c.b>.41&&p.y>9.)color+=c*.19;
      }
      float attenuate=r<0.?.49:r<.21?.39:.77;
      color*=1.-occ*attenuate*vec3(.87,.98,.69);
      color+=occ*vec3(.017,.007,.031)*(.25+.75*side);
      vec3 rim=mix(gold*1.28,blue,smoothstep(-.25,.25,n.x));
      float fiber=clamp(r,0.,1.);
      float highlight=smoothstep(.73,.97,abs(n.x));
      float spec=pow(max(0.,glint),18.);
      if(abs(r-.86)<.002&&p.y>4.){
        float sheen=p.y-.136*abs(p.x)-2.84*n.y;
        float glimmer=(.46+.47*pow(.5+.5*sin(p.x*7.+p.y*.41),3.))*band(.28,2.4,sheen-23.4);
        color+=(c+vec3(.053,.028,.03))*glimmer*warm;
        spec*=.36;
      }
      float kick=smoothstep(-.62,.26,n.y);
      color+=rim*kick*((.174+fiber*.78)*fresnel+(.017+fiber*.094)*highlight);
      color+=fiber*gold*spec*(.08+c*.24)*(1.-occ*.7);
      color+=fiber*blue*((.017+.051*line)*smoothstep(.51,.91,n.x));
      if(r>1.3)color+=.19*c+gold*spec*.61+blue*pow(side,7.)*.14;
      color=unvarnish(color,c,bindPoint,n,facing,spot,r,vPatch);
      if(vPatch.x>1.5)color=hairSurface(c,vPatch,n,lamp,eye,rim,keyColor*vec3(1.13,.862,.831),occ);
      color*=.68+.29*smoothstep(-1.,34.,world.y);
      gl_FragColor=vec4(color,1.);
      #include <colorspace_fragment>
    }`,
  })
}
