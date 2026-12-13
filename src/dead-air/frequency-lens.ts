import * as T from 'three'
import { type Atmosphere, panelVertex } from './frequency-air'

const paint = `
varying vec2 coord;
uniform vec4 sky;
uniform float time;
uniform sampler2D grain,scenery,person;
uniform vec2 pixel;
uniform float coast,cut;
vec3 harbor(vec2 p){
  return texture2D(scenery,p).rgb;
}
vec3 block(vec2 p){
  vec2 step0=pixel*1.168;
  return (harbor(p+step0)+harbor(p-step0)+harbor(p+step0*vec2(-1.,1.))+harbor(p+step0*vec2(1.,-1.)))*.25;
}
void main(){
  vec2 uv=coord;
  vec2 p=(uv-sky.yz)*vec2(sky.x,1.);
  float t=time;
  float y=uv.y;
  vec2 water=vec2(uv.x*sky.x,y);
  vec2 film=texture2D(grain,water*vec2(.594,2.1)+fract(t*.46)).rg;
  float level=coast-y;
  float shine=smoothstep(-.004,.012,level);
  if(level>-.004){
    vec2 sampleAt=water*vec2(.071,1.699);
    vec2 small=texture2D(grain,sampleAt+vec2(.012*t,.057*t)).rg-.5;
    vec2 broad=texture2D(grain,sampleAt*.41+vec2(-t*.0046,.014*t)).ab-.5;
    vec2 ripple=small+.74*broad;
    uv+=ripple*vec2(.041,.091)*smoothstep(.0,.12,level);
  }
  float focus=1.417*pixel.y;
  vec3 c=block(uv)*.71+harbor(uv)*.29;
  vec3 glow=texture2D(scenery,uv,2.52).rgb;
  vec3 mist=texture2D(scenery,uv,4.76).rgb;
  vec3 rays=texture2D(scenery,uv,6.1).rgb;
  c+=mix(glow,mist,.632)*vec3(.387,.259,.267);
  float reflection=smoothstep(-.01,.021,level);
  vec3 beam=vec3(1.,.112,.093)*exp(-abs(p.x+.024)*8.71);
  c=mix(c,c*vec3(.47,.467,.622)+beam*.1+(film.y-.5)*.021,reflection);
  float rim=exp(-abs(y-(sky.z-.196))*9.);
  c+=rays*vec3(.121,.063,.071)*rim;
  float flare=exp(-length(p)*3.94);
  c+=vec3(.101,.041,.013)*flare;
  float bright=exp(-abs(p.y+.084)*223.);
  c+=vec3(.083,.017,.007)*bright*flare;
  float night=.43+.53*smoothstep(.15,.769,coord.x);
  float cover=mix(.521,1.,smoothstep(.371,.654,sky.x));
  c*=mix(1.,night,cover);
  c*=.922+.081*smoothstep(.01,.33,y);
  // A thin ink contour keeps fine hair in front of the neon skyline.
  vec4 a=texture2D(person,coord);
  vec4 a0=texture2D(person,coord+vec2(0.,focus));
  vec4 a1=texture2D(person,coord-vec2(0.,focus));
  vec4 a2=texture2D(person,coord+vec2(pixel.x*1.33,0.));
  vec4 a3=texture2D(person,coord-vec2(pixel.x*1.33,0.));
  float line=smoothstep(.35,.91,max(max(a0.a,a1.a),max(a2.a,a3.a)));
  c=mix(c,vec3(.018,.006,.029),line*.794);
  float rimLight=max(0.,a.a-min(a0.a,a2.a));
  vec3 ink=a.rgb+rimLight*vec3(.169,.047,.005);
  c=c*(1.-a.a)+ink;
  float radius=dot(coord-.5,coord-.5);
  float edge=smoothstep(.122,.647,radius);
  c*=1.-edge*.526;
  c=mix(c,vec3(.764,.206,.253),cut*.56);
  c=clamp(c,0.,1.);
  c*=vec3(1.047,.973,1.018);
  c=mix(c,c*c*vec3(2.27,2.43,2.34),.141);
  c+=vec3(.003,.002,.006);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=vec3(.024*(film.x-.5)+.011*(film.y-.5));
  gl_FragColor.rgb*=.992+.008*sin(gl_FragCoord.y*2.99);
}`

export function printStage(renderer: T.WebGLRenderer, sky: Atmosphere, low: boolean) {
  const scene = new T.Scene()
  const scenery = new T.WebGLRenderTarget(1, 1, {
    colorSpace: T.SRGBColorSpace,
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
  })
  const portrait = new T.WebGLRenderTarget(1, 1, {
    colorSpace: T.SRGBColorSpace,
    samples: Math.min(low ? 2 : 4, renderer.capabilities.maxSamples),
  })
  const view = new T.Camera()
  const uniforms = {
    ...sky,
    person: { value: portrait.texture },
    scenery: { value: scenery.texture },
    pixel: { value: new T.Vector2() },
    cut: { value: 0 },
    coast: { value: 0 },
  }
  const shade = new T.ShaderMaterial({
    vertexShader: panelVertex,
    fragmentShader: paint,
    uniforms,
    depthWrite: false,
    depthTest: false,
  })
  const plate = new T.Mesh(new T.PlaneGeometry(2, 2), shade)
  plate.frustumCulled = false
  scene.add(plate)
  const water = new T.Vector3()
  function resize(w: number, h: number) {
    const scale = low ? 0.819 : 0.941
    scenery.setSize(Math.ceil(w * scale), Math.ceil(h * scale))
    portrait.setSize(w, h)
    uniforms.pixel.value.set(1 / w, 1 / h)
  }
  function draw(camera: T.PerspectiveCamera, background: T.Scene, front: T.Scene, cut: number) {
    renderer.setRenderTarget(scenery)
    renderer.render(background, camera)
    renderer.setRenderTarget(portrait)
    renderer.setClearColor(0, 0)
    renderer.render(front, camera)
    renderer.setRenderTarget(null)
    water.set(0, -1740, -19200).project(camera)
    uniforms.coast.value = 0.5 + 0.5 * water.y
    uniforms.cut.value = cut
    renderer.render(scene, view)
  }
  return {
    resize,
    draw,
    dispose() {
      plate.geometry.dispose()
      shade.dispose()
      scenery.dispose()
      portrait.dispose()
    },
  }
}
