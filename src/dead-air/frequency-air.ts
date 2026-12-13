import * as T from 'three'

export function generator(seed: number) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
}

function gradientNoise() {
  const size = 256
  const data = new Uint8Array(size * size * 4)
  const random = generator(71)
  for (let i = 0; i < data.length; i++) data[i] = random() * 256
  const map = new T.DataTexture(data, size, size, T.RGBAFormat)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}

export const panelVertex = `
  varying vec2 coord;
  void main(){
    coord=.5+.5*position.xy;
    gl_Position=vec4(position.xy,1.,1.);
  }`

export function backdrop(scene: T.Scene, time: { value: number }) {
  const sun = new T.Vector4()
  const noise = gradientNoise()
  const sky = { sky: { value: sun }, grain: { value: noise }, time }
  const geometry = new T.PlaneGeometry(2, 2)
  const material = new T.ShaderMaterial({
    uniforms: sky,
    depthWrite: false,
    depthTest: false,
    toneMapped: false,
    vertexShader: panelVertex,
    fragmentShader: `
    varying vec2 coord;
    uniform vec4 sky;
    uniform float time;
    uniform sampler2D grain;
    float wisps(vec2 uv) {
      vec4 c=texture2D(grain,uv);
      vec4 b=texture2D(grain,uv*2.52+vec2(.052,.098));
      vec4 f=texture2D(grain,uv*5.87+vec2(.17,.032));
      vec4 g=texture2D(grain,uv*17.84);
      return dot(vec4(c.x,b.y,f.z,g.a),vec4(.48,.28,.16,.08));
    }
    void main(){
      vec2 uv=coord;
      float aspect=sky.x;
      float t=time;
      vec2 p=(uv-sky.yz)*vec2(aspect,1.);
      float y=1.-uv.y;
      float d=length(p);
      float horizon=1.-sky.w;
      float h=y-horizon;
      float loft=clamp(uv.y,0.,1.);
      vec3 violet=vec3(.049,.016,.099);
      vec3 high=vec3(.011,.005,.043);
      vec3 base=vec3(.146,.022,.129);
      vec3 c=mix(base,high,smoothstep(.15,.98,loft));
      c+=vec3(.12,.018,.105)*exp(-abs(h)*8.1);
      float radius=mix(.189,.296,smoothstep(.51,1.37,aspect));
      float dist=d/radius;
      float orange=exp(-max(0.,dist-1.)*6.);
      float rouge=exp(-max(0.,dist-.61)*1.76);
      c+=vec3(.3,.039,.065)*orange+vec3(.161,.016,.051)*rouge;
      vec2 ridge=p*vec2(.54,5.1)+vec2(-.0022*t,0.);
      float bank=wisps(ridge*.23)+.043*sin(44.*p.y+sin(p.x*7.));
      float mid=wisps(ridge*.52+vec2(-.00057*t,.23));
      float light=smoothstep(.44,.67,bank);
      float bright=pow(1.-smoothstep(.0,.081,abs(mid-.52)),2.);
      c=mix(c,violet,.39*light);
      c+=bright*light*vec3(.067,.009,.041)*(.57+.41*orange);
      // A gold star's lower limb breaks into an uneven
      // ladder of hot pink and purple horizontal slits.
      float v=.5+.5*p.y/radius;
      vec3 disc=mix(vec3(1.43,.022,.21),vec3(1.66,.196,.087),smoothstep(.031,.61,v));
      disc=mix(disc,vec3(1.83,.819,.228),smoothstep(.41,1.,v));
      float band=fract(v*15.274);
      float width=clamp(.646-1.024*v,0.,.61);
      float slits=(1.-smoothstep(width-.016,width+.016,band))*smoothstep(.0,.012,width);
      float boundary=smoothstep(.003,.011,1.-dist);
      c=mix(c,disc,boundary*(1.-slits*.942));
      // Long torn clouds are illuminated from behind the towers.
      float haze=smoothstep(.33,.86,y);
      vec2 cl=p*vec2(.088,1.32)+vec2(-t*.00081,.43);
      float ribbons=wisps(cl)+.09*(bank-.5);
      float cloud=smoothstep(.558,.63,ribbons);
      cloud*=smoothstep(.217,.61,y+.27*bank);
      vec3 cloudColor=mix(vec3(.056,.013,.087),vec3(.69,.045,.112),orange*.64+.36*rouge);
      c=mix(c,cloudColor,cloud*.86);
      c+=.111*vec3(1.,.092,.33)*(1.-smoothstep(.0,.031,abs(ribbons-.584)))*orange*haze;
      c+=vec3(.061,.019,.078)*exp(-abs(h)*18.);
      vec2 starUv=floor((p+2.)*831.)/256.;
      vec4 star=texture2D(grain,starUv);
      float sparkle=step(.987,star.b)*step(.89,star.a);
      c+=vec3(.84,.72,.95)*sparkle*max(0.,loft-.52)*(.74+.32*sin(t*4.6+star.r*8.))*smoothstep(1.14,1.81,dist);
      c*=1.-.474*smoothstep(.49,1.19,d);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
  })
  const mesh = new T.Mesh(geometry, material)
  mesh.frustumCulled = false
  mesh.renderOrder = -100
  scene.add(mesh)
  function frame(aspect: number, mobile: number) {
    sun.set(aspect, 0.59 - 0.421 * mobile, 0.68 - 0.036 * mobile, 0.328 + 0.185 * mobile)
  }
  return {
    sky,
    frame,
    dispose() {
      mesh.removeFromParent()
      geometry.dispose()
      material.dispose()
      noise.dispose()
    },
  }
}

export type Atmosphere = ReturnType<typeof backdrop>['sky']
