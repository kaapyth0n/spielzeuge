import * as T from 'three'
import { rng } from './engine'
import { Panels, type V, type Paint, sides, ink, metal, white, glow, amber, steel } from './interceptor-mesh'

export type Road = 'drive' | 'side' | 'top' | 'fly' | 'run'
export type Cue = 'in' | 'win' | 'loss'

// A single horizon is visible directly, on the rain-slick deck and in the creases
// of the vehicle. Window lights and masts stay aligned as the camera passes.
function city(key: Road, phase: Cue) {
  const c = document.createElement('canvas')
  const h = (c.height = 384),
    w = (c.width = 3072)
  const p = c.getContext('2d')!
  const rand = rng(892)
  const dawn = key === 'drive',
    storm = key === 'fly' || key === 'run'
  const grad = p.createLinearGradient(0, 0, 0, h)
  const shades = dawn
    ? ['#191540', '#712c88', '#ed417e', '#ffbe65']
    : storm
      ? ['#0e1438', '#301758', '#663495', '#f57586']
      : ['#121144', '#16186c', '#6550bf', '#ee529a']
  shades.forEach((v, i) => grad.addColorStop([0, 0.48, 0.78, 1][i], v))
  p.fillStyle = grad
  p.fillRect(0, 0, w, h)
  for (let i = 0; i < 1300; i++) {
    const x = rand() * w,
      y = rand() * h
    p.fillStyle = i % 7 ? '#b5e3ff66' : '#f6fcfdb2'
    p.fillRect(x, y, rand() * 1.55, 1)
  }
  // Directions face the lens at either end of the tracking move.
  const bearing =
    key === 'drive'
      ? phase === 'loss'
        ? 0.919
        : 0.52
      : key === 'top'
        ? phase === 'win'
          ? 0.537
          : 0.921
        : key === 'side'
          ? phase === 'win'
            ? 0.576
            : 0.888
          : 0.539
  {
    const x = bearing * w
    const radius = dawn ? 72 : 62,
      y = dawn ? 305 : 246
    const corona = p.createRadialGradient(x, y, 0, x, y, 205)
    corona.addColorStop(0, dawn ? '#ffffa6' : '#fffedd')
    corona.addColorStop(0.45, dawn ? '#ff8b38a0' : '#ff2a6399')
    corona.addColorStop(1, '#ff278100')
    p.fillStyle = corona
    p.fillRect(x - 205, 0, 410, h)
    p.save()
    p.beginPath()
    p.arc(x, y, radius, 0, Math.PI * 2)
    p.clip()
    const sun = p.createLinearGradient(0, y - radius, 0, y + radius)
    sun.addColorStop(0, '#fff6b8')
    sun.addColorStop(0.5, dawn ? '#ffdf5b' : '#ff8d8a')
    sun.addColorStop(1, '#ff2479')
    p.fillStyle = sun
    for (let i = 0; i < 14; i++)
      p.fillRect(x - radius, y - radius + (i * radius) / 7, 2 * radius, radius / 7 + 1 - Math.max(0, i - 5) * 0.81)
    p.restore()
  }
  for (let i = 0; i < 830; i++) {
    const x = rand() * w,
      y = 124 + rand() * 218
    p.fillStyle = i % 7 ? '#50166620' : '#ffbaab44'
    p.fillRect(x, y, rand() ** 3 * 144 + 6, rand() * 3)
  }
  for (let i = 0; i < 3; i++) {
    for (let x = 0; x < w;) {
      const size = 8 + Math.floor(rand() * 21)
      const boulevard = dawn ? 1 - 0.86 * Math.exp(-(((x - w * bearing) / 97) ** 2)) : 1
      const y = Math.round(h - (rand() ** 2 * 91 + 26) * (1 - 0.18 * i) * boulevard)
      p.fillStyle = ['#964484', '#4b3173', '#201944'][i]
      p.fillRect(x, y, size, h - y)
      const mast = rand() > 0.79
      p.fillRect(x + size * 0.22, y - 6, size * 0.51, 9)
      if (mast) {
        p.fillRect(x + size * 0.3, y - 31, 1, 39)
        p.fillRect(x + size * 0.36, y - 14, 2, 20)
        p.fillStyle = '#ff5a6c'
        p.fillRect(x + size * 0.3, y - 31, 2, 2)
      }
      const col = ['#5fbbfc', '#e15995', '#ff9f82', '#8057da'][Math.floor(rand() * 4)]
      if (rand() > 0.74) {
        p.fillStyle = col
        p.fillRect(x + 1, y + 1, 1, h - y)
      }
      for (let u = y + 2; u < h; u += 4) {
        p.fillStyle = rand() > 0.37 ? col : '#fefbad'
        p.globalAlpha = 0.12 + 0.62 * rand()
        for (let v = x + 2; v < x + size - 3; v += 4) if (rand() > 0.55) p.fillRect(v, u, 3, 1.5)
      }
      p.globalAlpha = 1
      x += size + rand() * 8
    }
  }
  const map = new T.CanvasTexture(c)
  map.wrapS = T.RepeatWrapping
  return map
}

const projection = `
  varying vec3 pos;
  uniform sampler2D city;
  uniform float motion;
  vec3 skyline(vec3 r) {
    vec2 uv=vec2(atan(r.x,-r.z)*.15915494+.5,min(.999,abs(r.y)*1.24));
    vec3 rgb=texture2D(city,uv).rgb;
    return rgb*rgb;
  }
  float noise(vec2 p) {
    vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  float grain(vec2 p){
    vec2 a=floor(p);
    vec2 q=smoothstep(vec2(0.),vec2(1.),fract(p));
    return mix(mix(noise(a),noise(a+vec2(1.,0.)),q.x),
               mix(noise(a+vec2(0.,1.)),noise(a+1.),q.x),q.y);
  }
  float band(float a,float b,float v){ return 1.-smoothstep(a,b,abs(v)); }
`
const world = `
  varying vec3 pos;
  void main() {
    pos=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
  }
`

export function location(scene: T.Scene, key: Road, phase: Cue = 'in') {
  const map = city(key, phase)
  const uniforms = { city: { value: map }, motion: { value: 0 }, time: { value: 0 }, speed: { value: 0 } }
  const bay = key === 'top' || key === 'fly'
  const sky = new T.Mesh(
    new T.SphereGeometry(325, 40, 20),
    new T.ShaderMaterial({
      uniforms,
      side: T.BackSide,
      depthWrite: false,
      vertexShader: world,
      fragmentShader:
        projection +
        `
      void main(){
        gl_FragColor=vec4(skyline(normalize(pos-cameraPosition)),1.);
        #include <colorspace_fragment>
      }`,
    })
  )
  scene.add(sky)
  const path = new T.Mesh(
    new T.PlaneGeometry(510, 510).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms,
      defines: {
        BAY: bay ? 1 : 0,
        TUNNEL: key === 'run' ? 1 : 0,
        BIKE: key === 'side' ? 1 : 0,
        FLIGHT: key === 'fly' ? 1 : 0,
      },
      vertexShader: world,
      fragmentShader:
        projection +
        `
    uniform float time;
    uniform float speed;
    void main() {
      vec3 r=normalize(pos-cameraPosition);
      vec2 uv=vec2(pos.x,pos.z-motion);
      vec2 pix=uv*vec2(24.,63.);
      float fade=1.-smoothstep(.06,.68,fwidth(uv.y));
      float n=mix(.5,noise(floor(pix*1.67)),fade);
      float m=mix(.5,grain(pix*vec2(.43,.58)),fade);
      float x=abs(uv.x);
      float a=length(pos.xz);
      float z=pos.z;
      float w=sin(uv.x*.87+sin(uv.y*.7)+.66*time);
      float b=sin(uv.y*8.+uv.x*.28+sin(uv.x*2.)*2.+time);
      vec3 cold=vec3(.02,.84,1.);
      vec3 hot=vec3(1.,.026,.22);
      vec3 tint=uv.x<0.?cold:hot;
      vec3 col;
      #if BAY
        float rollers=grain(uv*vec2(.51,1.97)+vec2(.16*time,.11*time));
        float ruts=grain(uv*vec2(2.17,8.1)+rollers*1.23);
        float ripple=(rollers*1.19+ruts*1.21+n*.28+m*.64-1.66)*fade;
        vec3 ref=normalize(vec3(r.x+.021*ripple,abs(r.y)+.123*ripple,r.z));
        col=vec3(.011,.013,.068)+skyline(ref)*(.18+.51*pow(1.-abs(r.y),3.))+.019*ripple;
        float shimmer=abs(sin((uv.y+.677*ripple)*.314159)-.2);
        col+=tint*.61*band(.24,1.7,x-3.66+ripple*.42)*max(0.,.48+ripple)*exp(-shimmer*3.);
        #if !FLIGHT
          float wash=band(.17,.62+abs(z)*.13,x-1.06-max(0.,z+.2)*.34+ripple*.32);
          col+=vec3(.36,.83,1.)*wash*smoothstep(-1.3,1.4,z)*max(0.,n*.8+.39*ripple+.22)*speed*exp(-abs(z)*.074);
          col+=cold*exp(-abs(x-.94)*2.1)*smoothstep(.2,2.,z)*exp(-abs(z)*.16)*(.4+n*.4)*speed;
          col*=1.-.78*band(.62,1.93,x)*band(1.48,2.57,z);
          float lamp=exp(-abs(x-.89+.15*ripple)*4.)*band(.18,1.57,z+2.29);
          col+=cold*lamp*max(0.,.27+ripple)*.64;
        #endif
      #else
        vec3 ref=normalize(vec3(r.x+(n-.5)*.026,abs(r.y)+.083*(m+n-1.)+.013*w,r.z));
        float wet=smoothstep(-.67,.85,w+.42*b);
        col=vec3(.014,.007,.029)+skyline(ref)*(.09+.197*wet)*(.3+.9*m);
        col+=tint*(.018+.12*m+.07*wet)*band(.12,1.8,x-3.1)*(.46+.44*sin(uv.y*.58));
        col+=vec3(.021)*n*m;
        #if TUNNEL
          col+=mix(cold,hot,smoothstep(-3.,3.,z))*band(.006,.19,x-1.38)*.74;
          col+=cold*band(.015,.056,x-1.22)*.69;
          col*=.21+.34*smoothstep(-6.,2.,z);
          col+=exp(-abs(z+5.25)*1.3-abs(x-1.32)*1.4)*vec3(.19,.084,.013);
        #else
          float lane=band(.016,.052,x-2.03)*smoothstep(.28,.306,fract(uv.y*.11));
          col+=vec3(.32,.23,.23)*lane*(.61+.6*n);
          col+=tint*(.14*band(.029,.36,x-4.8)+.82*band(.012,.061,x-4.8));
          col+=vec3(.37,.23,.12)*band(.012,.052,x-4.38);
          col*=1.-.14*band(.003,.031,mod(uv.y,5.));
          #if BIKE
            col*=1.-.96*band(.16,.71,x)*band(.77,1.45,z);
            col*=1.-.99*band(.14,.28,x)*band(.07,.33,abs(z)-.88);
            col+=vec3(.25,.37,.45)*exp(-x*3.2-abs(z+1.86)*1.3)*m;
            col+=vec3(.01,.43,.63)*exp(-abs(x-.19)*7.-abs(z)*2.1)*(.5+n);
            col+=vec3(.65,.014,.028)*exp(-x*3.1-abs(z-1.43)*1.2)*m;
          #endif
        #endif
      #endif
      gl_FragColor=vec4(mix(max(col,vec3(.002)),vec3(.10,.055,.22),smoothstep(27.,195.,a)*.97),1.);
      #include <colorspace_fragment>
    }`,
    })
  )
  scene.add(path)
  const lacquer = new T.ShaderMaterial({
    uniforms,
    side: T.DoubleSide,
    defines: { TUNNEL: key === 'run' ? 1 : 0 },
    vertexShader: `
      varying vec3 pos;
      varying vec4 paint;
      varying vec3 norm;
      attribute vec4 enamel;
      void main() {
        pos=(modelMatrix*vec4(position,1.)).xyz;
        norm=mat3(modelMatrix)*normal;
        paint=enamel;
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader:
      projection +
      `
      varying vec4 paint;
      varying vec3 norm;
      void main(){
        vec3 eye=normalize(cameraPosition-pos);
        vec3 n=normalize(norm);
        if(dot(n,eye)<0.)n=-n;
        vec3 reflec=reflect(-eye,n);
        float rim=pow(1.-max(0.,dot(n,eye)),3.);
        vec3 fill=vec3(.21,.17,.35)+max(0.,dot(n,normalize(vec3(.64,.53,-.42))))*vec3(1.32,.81,.56)
              +max(0.,dot(n,normalize(vec3(-.72,.45,.17))))*vec3(.11,.76,1.);
        vec3 col=paint.rgb*fill;
        float glass=step(3.5,paint.w);
        vec3 ref=skyline(reflec)+.64*band(.008,.04,reflec.y-.63)*vec3(.27,.75,1.);
        ref+=vec3(.42,.12,.19)*band(.008,.07,reflec.y+.33);
        col+=ref*(.016+.14*rim+paint.w*.026+glass*.55);
        col*=.82+.19*smoothstep(-.4,.86,n.y);
        col+=mix(vec3(.012,.77,.94),vec3(.98,.039,.19),smoothstep(-.28,.25,n.x))*rim*.45;
        if(paint.w>=4.5)col=paint.rgb*1.73+.051;
        #if TUNNEL
          col*=.53+.47*smoothstep(.03,1.37,pos.y);
          col+=exp(-abs(pos.z+5.2)*2.1)*vec3(.30,.122,.034)
              *smoothstep(.79,1.63,pos.y)*max(.23,n.y);
        #endif
        gl_FragColor=vec4(mix(col,vec3(.118,.054,.21),smoothstep(7.,66.,distance(cameraPosition,pos))),1.);
        #include <colorspace_fragment>
      }`,
  })
  function part(g: Panels, parent: T.Object3D = scene) {
    const mesh = new T.Mesh(g.finish(), lacquer)
    parent.add(mesh)
    return mesh
  }
  return { part, uniforms }
}

export function lights(parent: T.Object3D, at: V[], tint: number, size: number, strength = 0.87) {
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(at.flat(), 3))
  const material = new T.ShaderMaterial({
    uniforms: {
      stamp: { value: new T.Color(tint) },
      radius: { value: size },
      power: { value: strength },
      extent: { value: 354 },
    },
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    vertexShader: `
      uniform float radius; uniform float extent;
      void main() {
        vec4 mv=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=clamp(radius*projectionMatrix[1].y*extent/max(-mv.z,.12),2.,min(270.,extent*.51));
      }`,
    fragmentShader: `
      uniform vec3 stamp;
      uniform float power;
      void main(){
        vec2 uv=gl_PointCoord*2.-1.;
        float r=dot(uv,uv);
        float f=exp(-r*6.)+.51*exp(-r*118.)+.44*exp(-1440.*uv.y*uv.y-4.*uv.x*uv.x);
        gl_FragColor=vec4(stamp,power*f*max(0.,1.-r));
        #include <colorspace_fragment>
      }`,
  })
  const halos = new T.Points(geometry, material)
  const sizePx = new T.Vector2()
  halos.onBeforeRender = (renderer) => {
    material.uniforms.extent.value = 0.5 * renderer.getDrawingBufferSize(sizePx).y
  }
  parent.add(halos)
  return material.uniforms.power
}

export type Workshop = ReturnType<typeof location>
export function dock(shop: Workshop, scene: T.Scene, key: Road) {
  const path = new T.Group()
  scene.add(path)
  const rail = new Panels()
  const cold = glow(0x64fffb),
    hot = glow(0xff1955)
  const canal = key === 'top' || key === 'fly'
  const width = canal ? 8.7 : 6.7
  const lamps: V[] = []
  for (const d of sides) {
    const x = width * d,
      neons = d < 0 ? cold : hot
    rail.box(ink, x + d * 0.96, 0.48, -12, 2.05, 1, 168)
    rail.box(metal, x, 0.98, -12, 0.24, 0.14, 168)
    rail.box(neons, x - d * 0.16, 0.73, -12, 0.034, 0.044, 168)
    rail.box(steel, x - d * 0.09, 0.26, -12, 0.064, 0.21, 168)
    for (let i = -7; i <= 5; i++) {
      const z = 12 * i
      rail.box(metal, x, 1.89, z, 0.21, 2.54, 0.21)
      rail.box(ink, x, 1.28, z, 0.35, 0.85, 0.39)
      rail.rod(metal, [x, 2.82, z], [x - d * 1.23, 3.55, z], 0.085)
      rail.box(white, x - d * 0.81, 3.23, z, 0.58, 0.071, 0.18)
      lamps.push([x - d * 0.75, 3.12, z])
      rail.box(amber, x - d * 0.18, 0.88, z, 0.04, 0.16, 0.41)
      rail.box(metal, x, 1.27, z, 0.197, 0.14, 12)
      rail.box(neons, x, 1.47, z, 0.053, 0.041, 12)
      if (canal || key === 'side') {
        for (let j = 0; j < 3; j++) {
          const u = z + j * 3.85
          const color: Paint = i % 3 === 0 ? 0x463978 : j === 2 ? 0xa03254 : 0x306698
          rail.box(color, x + d * 3.8, 1.89, u, 4.8, 1.86, 3.79)
          for (let n = 0; n < 11; n++) rail.box(ink, x + d * 1.38, 1.83, u + n * 0.327 - 1.67, 0.072, 1.64, 0.077)
          rail.box(white, x + d * 1.31, 2.46, u + 0.84, 0.06, 0.24, 0.41)
          rail.box(color, x + d * 1.3, 1.24, u + 0.96, 0.08, 0.23, 0.82)
        }
      }
      if (i % 3 === 0 && (canal || key === 'side')) {
        const foot = x + d * 8,
          tip = x - d * 4
        for (const s of sides) {
          rail.rod(ink, [foot, 1, z + s * 2], [foot, 13, z + s * 0.24], 0.28)
          rail.rod(metal, [foot, 14, z], [tip, 9, z + s * 0.28], 0.059)
          rail.rod(ink, [foot, 14, z], [foot + 5 * d, 9, z + s * 0.28], 0.062)
          rail.rod(metal, [tip, 9, z + s * 0.28], [foot + d * 6, 9, z + s * 0.28], 0.21)
          rail.box(amber, foot, 14, z, 0.27, 0.25, 0.27)
        }
        rail.box(0x532651, foot + d * 5, 8.35, z, 2.8, 2, 1.56)
        rail.box(ink, foot - d * 2, 9.25, z, 1.9, 1.56, 1.84)
        rail.box(cold, foot - d * 2, 9.43, z, 1.92, 0.34, 1.86)
        rail.rod(ink, [tip, 9, z], [tip, 6, z], 0.053)
        rail.box(amber, tip, 6, z, 0.52, 0.52, 0.59)
      }
    }
  }
  shop.part(rail, path)
  lights(path, lamps, 0xffba70, 3, 0.54)
  return path
}

// A bank of low cloud between the canal and the carrier band. The two
// drifting noise fields are sampled on the way through from either side.
export function inversion(scene: T.Scene, shop: Workshop) {
  const shape = new T.PlaneGeometry(330, 330).rotateX(-Math.PI * 0.5)
  for (const altitude of [12, 16, 19]) {
    const mist = new T.Mesh(
      shape,
      new T.ShaderMaterial({
        uniforms: shop.uniforms,
        side: T.DoubleSide,
        transparent: true,
        depthWrite: false,
        forceSinglePass: true,
        vertexShader: world,
        fragmentShader:
          projection +
          `
        uniform float time;
        void main(){
          float h=pos.y;
          vec2 uv=vec2(pos.x+.73*time+12.3*h,pos.z-motion);
          float broad=grain(uv*.047);
          float medium=grain(uv*.113+broad*.46);
          float fine=grain(uv*.304+medium);
          float edge=grain(uv*.817+.2*fine);
          float depth=.48*broad+.28*medium+.167*fine+.073*edge;
          float gradient=smoothstep(.22,.64,depth);
          float fade=1.-smoothstep(74.,151.,length(pos-cameraPosition));
          float vertical=smoothstep(12.,19.,h);
          float sunlight=smoothstep(.24,.56,broad+.031*fine);
          vec3 tone=mix(vec3(.065,.033,.206),vec3(.204,.091,.33),vertical);
          tone+=vec3(.037,.129,.19)*medium;
          tone+=vec3(.81,.196,.146)*vertical*(1.-sunlight)*(.46+fine);
          tone+=vec3(.183,.28,.391)*(.38+vertical*.62)*band(.001,.144,depth-.41)*(.27+.66*edge);
          gl_FragColor=vec4(tone,gradient*fade*.87*smoothstep(.02,1.56,abs(cameraPosition.y-h)));
          #include <colorspace_fragment>
        }`,
      })
    )
    mist.renderOrder = 1
    mist.position.y = altitude
    scene.add(mist)
  }
  // Soften the near-plane crossing and leave space for the skyline.
  const fog = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: shop.uniforms,
      vertexShader: `
      varying vec2 screen;
      void main(){
        screen=position.xy;
        gl_Position=vec4(position.xy,0.,1.);
      }`,
      fragmentShader: `
      varying vec2 screen;
      uniform float time;
      void main(){
        float haze=exp(-.082*pow(abs(cameraPosition.y-15.),2.));
        float a=sin(time*2.7+screen.y*4.77+cos(screen.x*3.43-time*2.48));
        vec3 c=mix(vec3(.45,.165,.48),vec3(.12,.49,.79),.5+.37*a);
        gl_FragColor=vec4(c,haze*(.41+.13*a));
        #include <colorspace_fragment>
      }`,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    })
  )
  fog.frustumCulled = false
  fog.renderOrder = 8
  scene.add(fog)
}
