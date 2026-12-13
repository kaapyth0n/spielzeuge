import { portraitMaterial } from './night-portrait'
import type { KeyShadow } from './night-shadow'

export function poster(time: { value: number }, warmth: { value: number }, key: KeyShadow, id: number) {
  const mat = portraitMaterial(time, warmth, key)
  mat.uniforms.character = { value: id }
  mat.vertexShader = mat.vertexShader
    .replace('attribute vec4 pigment;', 'attribute vec4 pigment; uniform float time;')
    .replace(
      '#include <skinning_vertex>',
      `
    // The scarf-length locks, fringe and headset cable lag a gust by
    // different amounts. Weight bends from zero at each root to the tip.
    if(pigment.a>3.){
      float loose=step(3.27,pigment.a);
      vec3 local=position-vec3(0.,148.,1.5);
      float cut=smoothstep(.04,1.,1.-local.y*.033);
      float reach=smoothstep(8.,56.,-local.z);
      float freeEnd=mix(cut,reach,loose);
      float speed=sin(time*2.67+local.z*.093)+.451*sin(time*4.29+local.x*.141+local.y*.098);
      float beat=sin(time*1.63+local.x*.09+local.y*.131);
      float wave=sin(time*4.31+local.z*.217+local.y*.16);
      transformed.x+=freeEnd*(beat*1.12+speed*2.16+1.81)*(.41+.59*loose);
      transformed.y+=freeEnd*(1.31*speed+2.01*beat+2.69*wave)*(.23+.77*loose);
      transformed.z+=freeEnd*(.73*speed+1.47*beat+1.21*wave)*(.51+.49*loose);
      objectNormal.y+=.21*freeEnd*wave;
    }
    #include <skinning_vertex>`
    )
  mat.fragmentShader = mat.fragmentShader
    .replace('uniform float time,tender;', 'uniform float time,tender,character;')
    .replace(
      'vec3 c=paint.rgb;',
      `
      blue=mix(vec3(.063,.48,1.34),vec3(.88,.07,.533),.234+.114*pulse)+vec3(.41,.21,.057)*gleam;
      gold=vec3(1.,.51,.196);
      vec3 c=paint.rgb;`
    )
    .replace('if(r< -2.5){', 'if(r< -4.5){c*=vec3(1.05,.81,.76);}else if(r< -2.5){')
    .replace('vec3 dark=vec3(.17,.11,.26)+.09*side;', 'vec3 dark=vec3(.133,.064,.186)+.069*side;')
    .replace('vec3 light=vec3(1.02,.778,.674)*(.81+.22*spot);', 'vec3 light=vec3(1.09,.61,.41)*(.92+.129*spot);')
    .replace(
      'float warm=smoothstep(-.36,.18,spot);',
      'float warm=.64*smoothstep(-.17,.071,spot)+.36*smoothstep(-.42,.39,spot);'
    )
    .replace('float fiber=clamp(r,0.,1.);', 'float fiber=clamp(r,0.,1.);if(r>3.)fiber=.69;')
    .replace(
      'if(r>1.3)color+=.19*c+gold*spec*.61+blue*pow(side,7.)*.14;',
      `
      vec3 refl=reflect(-eye,n);
      float salt=.59+.41*sin(31.*p.x+19.*p.y+14.*p.z);
      float sun=smoothstep(.481,.572,dot(n,normalize(vec3(-.74,.44,-.89))));
      float edge=pow(1.-facing,2.1);
      float guard=step(1.,p.y)+step(p.y,-5.);
      vec3 reflex=vec3(1.,.633,.239)*(.91+.49*salt);
      float isHair=max(step(3.16,r),step(.819,r)*step(r,.886)*step(1.,p.y));
      if(isHair>.5) {
        color+=c*(.21+.181*smoothstep(-.371,.17,-n.x));
        float part=sin(p.x*3.1+p.y*.47+p.z*.241);
        float sheen=p.y-.28*abs(p.x)-3.4*n.y+1.41*part;
        float g=band(.17,1.96,sheen-23.9);
        float lit=smoothstep(-.23,.312,n.y);
        color+=(c+.041)*g*lit*1.69;
        color+=reflex*lit*.91*sun*(.31+.69*edge);
        color*=.87+.13*smoothstep(.21,.57,facing);
      }else if(r>1.3&&r<3.){
        color+=.17*c+gold*spec*.55+blue*pow(side,7.)*.17;
        color+=vec3(.47,.37,.31)*smoothstep(.846,.945,refl.y)*.87;
        if(r>2.12)color+=1.17*c;
      }else if(r>.49&&r<1.38&&p.y<-.31){
        // Wet leather: broad grazing reflections cut by fine creases.
        float line=dot(refl,normalize(vec3(.32,.68,.921)));
        float strip=band(.024,.131,line-.674);
        float fold=cos(p.z*.094+p.x*.276-p.y*.181);
        float fine=smoothstep(.314,.372,fract(line*2.81+fold*.142))*(1.-smoothstep(.41,.469,fract(line*2.81+fold*.142)));
        vec3 hue=vec3(1.08,.41,.214);
        color*=vec3(1.49,.95,.91);
        color+=hue*strip*(.131+edge*.28)*(.69+.31*salt);
        color+=blue*fine*edge*.29;
        color+=gold*smoothstep(.88,.97,glint)*.144;
        if(character<.5&&c.r>.27)color*=vec3(1.21,.68,.571);
      }else if(r<-.5){
        float comic=band(.011,.061,spot+.16);
        color=mix(color,vec3(.209,.047,.061),.31*comic);
        color+=c*vec3(.134,.049,.015);
        color*=vec3(1.,.939,.859);
        if(r< -4.5)color+=vec3(.323,.129,.054)*warm*.644;
      }
      color+=reflex*sun*edge*guard*.461;
      color+=vec3(.214,.056,.091)*line*edge;
      // Broken reflections on damp fabric, tied to bind coordinates so
      // individual droplets stay with the shoulder as the arm rises.
      if((r>.51&&p.y<-.31)||r< -4.5){
        vec2 local=vec2(p.x*.577+p.z*.83,p.y)*vec2(.673,.513);
        vec2 cell=floor(local);
        float dotId=fract(sin(dot(cell,vec2(13.13,43.98)))*5213.32);
        vec2 offset=fract(local)-vec2(.31+.38*fract(dotId*17.64),.25+.49*fract(dotId*29.12));
        float drop=1.-smoothstep(.015,.139,length(offset*vec2(1.37,1.)));
        float mark=step(.803,dotId)*(.68+.32*cos(time*2.761+dotId*54.1));
        color*=1.-drop*mark*.34;
        float bead=1.-smoothstep(.014,.073,length(offset+vec2(.026,.039)));
        color+=bead*mark*vec3(.24,.217,.254)*(.47+.53*warm);
      }
      float outline=smoothstep(.806,.954,1.-facing)*.38;
      if(r<1.4||r>3.)color=mix(color,vec3(.012,.006,.02),outline);
      float pulseGlow=smoothstep(.994,.999,cos(dot(refl,vec3(.392,.191,.081))*19.+p.y*.37+p.z*.16));
      color+=vec3(.14,.39,1.)*edge*pulseGlow*(r>.3?.13:.018);
    `
    )
  return mat
}
