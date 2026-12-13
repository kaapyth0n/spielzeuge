import * as T from 'three'
import { rng } from './engine'
import { roadsX, roadsZ } from './port'

function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!)
  const map = new T.CanvasTexture(canvas)
  map.anisotropy = 4
  return map
}
function panorama() {
  const r = rng(399)
  return paint(4096, 1024, (c) => {
    for (let i = 0; i < 790; i++) {
      c.fillStyle = 'rgba(233,255,255,' + r() + ')'
      c.fillRect(4096 * r(), 1024 * r(), 1 + r(), 1 + r())
    }
    for (let i = 0; i < 140; i++) {
      let x = r() * 4096,
        y = 710 + r() * 280,
        w = 40 + r() * 200
      c.fillStyle = 'rgba(255,168,173,' + (0.03 + r() * 0.13) + ')'
      for (let j = 0; j < 10; j++) {
        c.fillRect(x + r() * w * 0.4, y + r() * 8, w * r(), r() * 4)
      }
    }
    for (let level = 0; level < 3; level++) {
      for (let x = 0; x < 4096; ) {
        const w = 9 + r() * 31,
          h = (10 + r() ** 2 * 240) * (1 - 0.2 * level) * Math.min(1, 0.17 + Math.abs(x - 2048) / 245),
          y = 1024 - h
        c.fillStyle = ['#a04d84', '#623c74', '#362a55'][level]
        c.fillRect(x, y, w, h)
        c.fillRect(x + w * 0.22, y - 5, w * 0.45, 6)
        if (r() < 0.4) {
          c.fillRect(x + w * 0.5, y - 25, 1, 25)
          c.fillStyle = '#ff5578'
          c.fillRect(x + w * 0.5, y - 26, 1.9, 1.9)
        }
        const color = r() < 0.5 ? '#f4af92' : '#78ceee'
        c.fillStyle = color
        c.globalAlpha = 0.5
        for (let i = x + 1; i < x + w - 2; i += 4)
          for (let j = y + 2; j < 1024; j += 6) if (r() < 0.25) c.fillRect(i, j, 2, 2)
        if (r() < 0.21) c.fillRect(x + w - 4, y + 2, 1.5, h)
        c.globalAlpha = 1
        x += w + r() * 7
      }
    }
  })
}
function asphalt() {
  const r = rng(111)
  return paint(3072, 3072, (c) => {
    c.scale(16, 16)
    c.translate(96, 96)
    const rect = (color: string, x: number, z: number, w: number, d: number) => {
      c.fillStyle = color
      c.fillRect(x, z, w, d)
    }
    rect('#403955', -96, -96, 192, 192)
    for (let i = -96; i < 96; i++) {
      rect('#29253f', i, -96, 0.036, 192)
      rect('#29253f', -96, i, 192, 0.036)
    }
    function road(x: number, z: number, l: number, vertical: boolean) {
      c.save()
      c.translate(x, z)
      if (vertical) c.rotate(Math.PI / 2)
      rect('#221f3a', -l / 2, -4.8, l, 9.6)
      rect('#302940', -l / 2, -4.35, l, 8.7)
      for (const f of [-1, 1]) {
        rect('#615974', -l / 2, f * 4.68, l, 0.12)
        rect('#a6adc5', -l / 2, f * 3.71, l, 0.065)
        rect('#a36256', -l / 2, f * 0.13, l, 0.08)
        for (let i = -l / 2; i < l / 2; i += 4) {
          rect('#9e476c', i, f * 4.5, 1.85, 0.13)
          rect('#8683a5', i, f * 2, 1.4, 0.07)
          if (r() < 0.25) for (let j = 0; j < 8; j++) rect('#14172c', i + j * 0.1, f * 4, 0.055, 0.32)
        }
      }
      for (let i = -l / 2; i < l / 2; i += 16) {
        c.fillStyle = 'rgba(200,192,227,.54)'
        c.beginPath()
        c.moveTo(i + 1, 1.05)
        c.lineTo(i, 1.55)
        c.lineTo(i + 0.18, 1.05)
        c.lineTo(i, 0.55)
        c.fill()
        rect('#827c97', i - 0.72, 1, 0.95, 0.1)
      }
      c.restore()
    }
    for (const x of roadsX) road(x, 0, 168, true)
    for (const z of roadsZ) road(0, z, 188, false)
    for (const x of roadsX)
      for (const z of roadsZ) {
        rect('#302940', x - 4.9, z - 4.9, 9.8, 9.8)
        for (let f = -1; f <= 1; f += 2)
          for (let k = -3.6; k <= 3.6; k += 0.64) {
            rect('#9991ab', x + k, z + f * 6 - 0.82, 0.33, 1.64)
            rect('#9991ab', x + f * 6 - 0.82, z + k, 1.64, 0.33)
          }
      }
    for (let i = 0; i < 16000; i++) {
      const x = r() * 192 - 96,
        z = r() * 192 - 96
      rect(r() < 0.5 ? '#ef8aa71d' : '#10112844', x, z, 0.05 + r() * 0.5, 0.04 + r() * 0.11)
    }
    for (let i = 0; i < 290; i++) {
      const x = r() * 184 - 92,
        z = r() * 168 - 84
      c.strokeStyle = '#16132e85'
      c.lineWidth = 0.055
      c.beginPath()
      c.moveTo(x, z)
      for (let j = 1; j < 8; j++) c.lineTo(x + j * 0.24, z + r() * 0.55)
      c.stroke()
      if (r() < 0.3) {
        c.fillStyle = '#211f37'
        c.beginPath()
        c.arc(x, z, 0.44, 0, Math.PI * 2)
        c.fill()
        c.strokeStyle = '#736482'
        c.stroke()
        for (let h = -2; h <= 2; h++) rect('#625573', x - 0.28, z + 0.1 * h, 0.56, 0.035)
      }
    }
  })
}
const skyVert = `varying vec3 ray;
 void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`
const skyFrag = `varying vec3 ray;
uniform sampler2D city;
uniform float night;
void main(){
 vec3 d=normalize(ray);
 float angle=atan(d.x,-d.z)/6.2831853+.5;
 float h=max(0.,d.y);
 vec3 dusk=mix(vec3(1.,.51,.45),vec3(.69,.17,.48),smoothstep(.0,.37,h));
 dusk=mix(dusk,vec3(.115,.062,.28),smoothstep(.23,.66,h));
 vec3 sky=mix(dusk,mix(vec3(.26,.17,.49),vec3(.022,.035,.15),smoothstep(.0,.46,h)),night);
 vec2 p=vec2(d.x,h-.217);
 float radius=length(p)+step(0.,d.z)*2.;
 float stripe=step(.16,fract(h*39.)) + step(.225,h);
 vec3 orb=mix(vec3(1.,.18,.38),vec3(1.,.98,.63),smoothstep(.08,.33,h));
 sky+=mix(vec3(.57,.25,.07),vec3(.05,.16,.3),night)*exp(-radius*5.7);
 sky=mix(sky,mix(orb,vec3(.82,.98,1.),night),(1.-smoothstep(.156,.158,radius))*min(1.,stripe));
 vec4 a=texture2D(city,vec2(angle,asin(h)*.637));
 sky=mix(sky,a.rgb*(1.-night*.5),a.a);
 gl_FragColor=vec4(sky,1.);
}`
const floorFrag = `varying vec3 world;
uniform sampler2D streets;
uniform sampler2D mirror;
uniform vec2 size;
uniform float time;
uniform float night;
uniform float span;
uniform vec3 fogCol;
float hash(vec2 p){return fract(sin(dot(mod(p,1000.),vec2(67.1,397.7)))*465.09);}
float noise(vec2 v){
 vec2 p=floor(v);vec2 f=fract(v);f=f*f*(3.-2.*f);
 return mix(mix(hash(p),hash(p+vec2(1.,0.)),f.x),mix(hash(p+vec2(0.,1.)),hash(p+1.),f.x),f.y);
}
void main(){
 vec2 xz=world.xz;
 vec2 p=abs(xz);
 bool bridge=abs(p.x-44.)<4.4||(p.x<4.4&&span>.5);
 bool water=(p.y<7.5&&!bridge)||p.x>93.4||p.y>84.4;
 vec3 ground=texture2D(streets,vec2(.5)+vec2(xz.x,-xz.y)/192.).rgb;
 float d=distance(cameraPosition,world);
 float grain=hash(floor(xz*64.));
 float n=noise(xz*vec2(.9,1.5));
 float wet=smoothstep(.22,.78,n*.62+.4*noise(xz*.4)+grain*.19);
 vec2 uv=gl_FragCoord.xy/size;uv.y=1.-uv.y;
 float wave=noise(xz*vec2(1.7,7.)+vec2(time*.55,time*.48));
 uv.y+=water?(wave-.5)*.084:(grain-.5)*.022+(n-.5)*.018;
 uv.x+=water?(n-.5)*.023:(grain-.5)*.008;
 vec3 refl=texture2D(mirror,clamp(uv,.001,.999)).rgb;
 vec3 rgb=ground*(.82+grain*.34-night*.31);
 rgb+=pow(refl,vec3(1.6))*(.11+.53*wet)*smoothstep(.5,5.,d);
 if(water)rgb=mix(vec3(.035,.07,.2),refl,.49+wave*.34)+vec3(.045,.15,.22)*smoothstep(.74,.82,wave);
 if(!water&&p.y<7.55&&bridge&&mod(p.y,.62)<.04)rgb*=.55;
 rgb=mix(rgb,fogCol,smoothstep(8.,128.,d)*.8);
 gl_FragColor=vec4(rgb,1.);
}`
export function horizon(scene: T.Scene, renderer: T.WebGLRenderer, camera: T.PerspectiveCamera) {
  const city = panorama(),
    streets = asphalt()
  const reflected = new T.PerspectiveCamera()
  const target = new T.WebGLRenderTarget(384, 220, { depthBuffer: true })
  target.texture.colorSpace = T.SRGBColorSpace
  const night = { value: 0 },
    time = { value: 0 },
    span = { value: 0 },
    size = { value: new T.Vector2() },
    fogCol = { value: new T.Vector3() }
  const sky = new T.Mesh(
    new T.SphereGeometry(193, 32, 24),
    new T.ShaderMaterial({
      vertexShader: skyVert,
      fragmentShader: skyFrag,
      side: T.BackSide,
      depthWrite: false,
      uniforms: { night, city: { value: city } },
    })
  )
  sky.renderOrder = -9999
  const floor = new T.Mesh(
    new T.PlaneGeometry(390, 390).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: { streets: { value: streets }, mirror: { value: target.texture }, time, span, night, size, fogCol },
      vertexShader:
        'varying vec3 world;void main(){world=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: floorFrag,
    })
  )
  scene.add(sky, floor)
  const fog = (scene.fog = new T.FogExp2(0xf8859a, 0.0135))
  const dir = new T.Vector3(),
    a = new T.Color(0xf1799a),
    b = new T.Color(0x584498)
  let last = -100
  return {
    draw(clock: number, dark: number, bridge: boolean, low: boolean) {
      time.value = clock
      night.value = dark
      span.value = Number(bridge)
      fog.color.copy(a).lerp(b, dark)
      const c = fog.color.clone().convertLinearToSRGB()
      fogCol.value.set(c.r, c.g, c.b)
      sky.position.copy(camera.position)
      renderer.getDrawingBufferSize(size.value)
      if (!low || Math.abs(clock - last) > 0.07) {
        last = clock
        const w = Math.min(size.value.x, low ? 218 : 440)
        target.setSize(Math.round(w), Math.max(1, Math.round(w / camera.aspect)))
        reflected.copy(camera)
        reflected.position.y *= -1
        camera.getWorldDirection(dir)
        dir.y *= -1
        reflected.lookAt(dir.add(reflected.position))
        floor.visible = false
        renderer.setRenderTarget(target)
        renderer.render(scene, reflected)
        renderer.setRenderTarget(null)
        floor.visible = true
      }
      renderer.render(scene, camera)
    },
    dispose() {
      target.dispose()
      streets.dispose()
      city.dispose()
    },
  }
}
