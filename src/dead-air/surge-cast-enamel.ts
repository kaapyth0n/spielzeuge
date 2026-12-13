import * as T from 'three'
import {
  Panels,
  type Paint,
  type V,
  sides,
  tau,
  ink,
  metal,
  steel,
  rubber,
  porcelain,
  chrome,
  carbon,
  white,
  glass,
  red,
  amber,
  glow,
} from './interceptor-mesh'
export {
  Panels,
  type Paint,
  type V,
  sides,
  tau,
  ink,
  metal,
  steel,
  rubber,
  porcelain,
  chrome,
  carbon,
  white,
  glass,
  red,
  amber,
  glow,
}

export const mint = 0x70ffe5,
  brass = 0xffac37,
  magenta = 0xff2767
export const perks = [0xffad27, 0xa0ff35, 0xc17aff]
export const beacon: Paint = [0xff932d, 8],
  water: Paint = [0x28fff2, 9]
export const activity: Paint = [0xffffff, 11]
export const daylight: Paint = [0xffe6bc, 2]
export function part(c: Paint, id: number): Paint {
  return typeof c === 'number' ? [c, 100 * id + 1] : [c[0], 100 * id + c[1]]
}

export function drum(g: Panels, c: Paint, center: V, r: number, h: number, n = 16) {
  g.rod(c, [center[0], center[1] - h * 0.5, center[2]], [center[0], center[1] + h * 0.5, center[2]], r, n, true)
}
export function collar(g: Panels, c: Paint, [x, y, z]: V, r: number, width: number, h: number, n = 24) {
  g.grid(c, n, 4, (u, _v, _i, j) => {
    const a = tau * u,
      outer = j === 1 || j === 2
    const radius = outer ? r : r - width
    return [x + Math.sin(a) * radius, y + (j < 2 ? -0.5 : 0.5) * h, z + Math.cos(a) * radius]
  })
}

// The same two metal finishes, window reflections, storm tint and camera
// clearance test apply to the coach, the collectors and the signal booths.
// Parts use the hundreds of the finish index for rigid motion in the shader.
export function enamel(
  time: { value: number },
  alarm: T.Vector2,
  uniforms: Record<string, T.IUniform>,
  prelude: string,
  motion: string
) {
  return new T.ShaderMaterial({
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), ...uniforms, time, alarm: { value: alarm } },
    fog: true,
    toneMapped: false,
    side: T.DoubleSide,
    vertexShader: `
    #include <common>
    #include <fog_pars_vertex>
    uniform float time;
    uniform vec2 alarm;
    attribute vec4 enamel;
    varying vec4 paint;
    varying vec3 normalW,world,local;
    varying float visibility;
    ${prelude}
    mat2 spin(float a){
      float c=cos(a),s=sin(a);
      return mat2(c,s,-s,c);
    }
    void main() {
      float id=floor(enamel.w*.01+.0001);
      float kind=enamel.w-100.*id;
      vec3 p=position,n=normal,c=enamel.rgb;
      visibility=1.;
      local=position;
      ${motion}
      vec4 placed=vec4(p,1.);
      #ifdef USE_INSTANCING
        placed=instanceMatrix*placed;
        n=mat3(instanceMatrix)*n;
      #endif
      world=(modelMatrix*placed).xyz;
      normalW=mat3(modelMatrix)*n;
      paint=vec4(c,kind);
      vec4 mvPosition=viewMatrix*vec4(world,1.);
      gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`,
    fragmentShader: `
    #include <common>
    #include <fog_pars_fragment>
    uniform vec3 hero;
    uniform float time;
    uniform vec2 alarm;
    varying vec4 paint;
    varying vec3 normalW,world,local;
    varying float visibility;
    void main() {
      vec3 v=cameraPosition-world;
      float range=length(v);
      if(cameraPosition.y>0.){
        float weight=smoothstep(.78,2.38,range);
        #ifdef TRAVELLER
        // Fade one whole silhouette at a time when the queue crosses the
        // camera: clipping only the head leaves an unsettling empty hood.
        weight=1.;
        #else
        // A passenger crossing through the boarding aisle stays readable.
        // Cut the coach only between this camera and its own player.
        vec3 axis=hero-cameraPosition;
        float projection=dot(-v,axis)/max(.001,dot(axis,axis));
        float radial=length(v+projection*axis);
        weight*=1.-.975*(1.-smoothstep(.51,1.07,radial))*(1.-smoothstep(.89,.988,projection));
        #endif
        if(visibility*weight<1.){
          float noise=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
          if(noise>=visibility*weight)discard;
        }
      } else if(visibility<.5)discard;
      vec3 e=normalize(v);
      vec3 n=normalize(normalW)*(gl_FrontFacing?1.:-1.);
      float grazing=pow(1.-clamp(dot(n,e),0.,1.),3.);
      vec3 r=reflect(-e,n);
      vec3 c=paint.rgb;
      float k=paint.w;
      float wet=alarm.y;
      float key=clamp(dot(n,vec3(-.72,.56,.47)),0.,1.);
      float back=clamp(dot(n,vec3(.69,.61,-.39)),0.,1.);
      vec3 rim=mix(vec3(1.,.092,.247),vec3(.053,.62,1.14),smoothstep(-.4,.4,n.x));
      vec3 face=vec3(.22,.15,.3)+key*vec3(1.02,.58,.34)+back*vec3(.21,.56,.91);
      face+=vec3(.36,.28,.59)*smoothstep(-.29,.49,n.y);
      face=mix(face,face*vec3(.7,.74,.98),.65*wet);
      float road=smoothstep(-.63,-.17,r.y);
      float towers=sin(r.x*19.+r.z*8.6+world.x*.49+time*.13);
      float rails=pow(1.-min(1.,abs(r.y-.13)),29.);
      vec3 street=mix(vec3(.016,.006,.04),vec3(.17,.056,.31),road);
      street+=smoothstep(.06,.085,r.y)*smoothstep(.02,.21,r.y)*vec3(.17,.36,.63);
      street+=mix(vec3(.23,.046,.15),vec3(.014,.22,.52),.5+.5*towers)*smoothstep(.59,.62,towers)*road;
      street+=rim*(rails*.92+grazing*.38);
      float coat=k<.5?.046:k<1.5?.16:k<2.5?.095:k<3.5?.74:k<4.5?.54:.031;
      vec3 tint=c*face+street*coat*(.42+.69*grazing);
      if(k>3.5&&k<4.5) {
        float line=fract(local.z*.71+local.x*.34-local.y*.29);
        tint=c*.83+street*(.31+grazing*.42)+vec3(.091,.118,.165)*step(.89,line);
      }
      if(k>4.5&&k<9.5){
        float intensity=1.56;
        if(k>7.5)intensity=.24+1.94*smoothstep(-.31,.53,sin(9.2*time+(k>8.5?3.14:0.)));
        tint=c*intensity;
      }else if(k>9.5&&k<10.5){
        tint+=.021*step(.5,fract(71.*(local.x+local.y+local.z)));
      }else if(k>10.5)tint=c;
      gl_FragColor=vec4(tint,1.);
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`,
  })
}
