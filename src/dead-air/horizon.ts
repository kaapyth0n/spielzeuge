import * as T from 'three'
import type { Tide } from './tide'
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
      for (let x = 0; x < 4096;) {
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
const air = `
float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float noise(vec2 v){
 vec2 p=floor(v);vec2 f=fract(v);f=f*f*(3.-2.*f);
 return mix(mix(hash(p),hash(p+vec2(1.,0.)),f.x),mix(hash(p+vec2(0.,1.)),hash(p+1.),f.x),f.y);
}`
const skyFrag = `varying vec3 ray;
uniform sampler2D city;
uniform float time;
uniform float night;
uniform float day;
uniform float dawn;
uniform vec3 fogCol;
${air}
void main(){
 vec3 d=normalize(ray);
 float angle=atan(d.x,-d.z)/6.2831853+.5;
 float h=max(0.,d.y);
 vec3 dusk=mix(vec3(1.,.51,.45),vec3(.66,.09,.43),smoothstep(.0,.37,h));
 dusk=mix(dusk,vec3(.115,.062,.28),smoothstep(.23,.66,h));
 vec3 morning=mix(vec3(1.,.72,.47),vec3(.72,.33,.72),smoothstep(.01,.29,h));
 morning=mix(morning,vec3(.13,.21,.56),smoothstep(.16,.71,h));
 vec3 noon=mix(vec3(.96,.81,.76),vec3(.07,.55,.75),smoothstep(.0,.47,h));
 noon=mix(noon,vec3(.063,.21,.54),smoothstep(.3,.88,h));
 vec3 midnight=mix(vec3(.15,.16,.48),vec3(.015,.021,.10),smoothstep(.0,.51,h));
 vec3 sky=mix(mix(mix(dusk,morning,dawn),noon,day),midnight,night);
 // Sun and moon follow the harbour clock. The lamp behind the stripes
 // narrows and sinks below the skyline before the moon emerges.
 float height=.189+day*.39-smoothstep(.04,.77,night)*.39;
 vec2 p=vec2(d.x+.036*dawn*sin(time*.01365),h-height);
 float radius=length(p)+step(0.,d.z)*2.;
 float stripe=smoothstep(.0,.05,fract((h-height)*39.)-clamp(-p.y*2.,.0,.38))+step(.001,p.y);
 vec3 orb=mix(vec3(1.,.11,.31),vec3(1.,1.,.70),smoothstep(-.13,.089,p.y));
 orb=mix(orb,vec3(1.,1.,.89),day);
 sky+=vec3(.68,.27,.12)*(1.-night)*exp(-radius*5.7);
 sky=mix(sky,orb,(1.-smoothstep(.153,.155,radius))*min(1.,stripe)*(1.-night));
 vec2 m=vec2(d.x-.25*cos(time*.013659),h-.274+.17*(1.-night));
 float moon=length(m)+step(0.,d.z)*2.;
 float phase=1.-.56*(1.-smoothstep(.066,.070,length(m+vec2(.039,-.026))));
 sky+=night*vec3(.18,.37,.77)*exp(-moon*9.);
 sky=mix(sky,vec3(.84,.98,1.)*phase,night*(1.-smoothstep(.064,.065,moon)));
 // Stretch streaks toward the vanishing point. Two winds carry separate
 // banks of vapour above the port and let the sky show through the gaps.
 vec2 q=d.xz/max(.055,h)*vec2(.38,1.37);
 q.x+=time*.013;
 float cloud=noise(q)*.61+noise(q*2.9+time*.009)*.25+noise(q*7.4)*.14;
 float edge=smoothstep(.52,.61,cloud);
 float cover=(.44*edge+.41*smoothstep(.69,.75,cloud))*smoothstep(.02,.23,h);
 vec3 trim=mix(vec3(1.,.65,.55),vec3(.93,.93,1.),day);
 vec3 body=mix(vec3(.49,.15,.45),vec3(.61,.72,.95),day);
 vec3 tint=mix(trim,body,smoothstep(.55,.65,cloud));
 sky=mix(sky,mix(tint,vec3(.11,.12,.32),night),cover*.75);
 // In flight the distant waterfront has a visible waterline. Project it
 // onto the horizon at the same distance where the sea fades into mist.
 float altitude=smoothstep(5.,16.,abs(cameraPosition.y));
 float coast=d.y+cameraPosition.y*.00318*altitude;
 vec4 a=texture2D(city,vec2(angle,asin(clamp(coast,0.,1.))*.637));
 vec3 towers=a.rgb*(1.-night*.43)+vec3(.12,.28,.26)*day;
 sky=mix(sky,mix(towers,fogCol,.36*altitude),a.a);
 sky=mix(sky,fogCol,altitude*(1.-smoothstep(-.017,.063,coast)));
 gl_FragColor=sRGBTransferEOTF(vec4(sky,1.));
 #include <colorspace_fragment>
}`
const floorFrag = `varying vec3 world;
uniform sampler2D streets;
uniform sampler2D mirror;
uniform vec2 size;
uniform float time;
uniform float night;
uniform float day;
uniform float span;
uniform vec3 fogCol;
uniform vec3 ping;
uniform vec3 runner;
${air}
void main(){
 vec2 xz=world.xz;
 vec2 p=abs(xz);
 bool bridge=abs(p.x-44.)<4.4||(p.x<4.4&&span>.5);
 bool water=(p.y<7.5&&!bridge)||p.x>93.4||p.y>84.4;
 vec3 ground=texture2D(streets,vec2(.5)+vec2(xz.x,-xz.y)/192.).rgb;
 float d=distance(cameraPosition,world);
 float grain=hash(floor(xz*64.));
 float n=noise(xz*vec2(.9,1.5));
 float wet=smoothstep(.35,.76,n*.66+.44*noise(xz*.4)+grain*.074);
 vec2 uv=gl_FragCoord.xy/size;uv.y=1.-uv.y;
 float wave=noise(xz*vec2(1.7,7.)+vec2(time*.55,time*.48));
 float ripple=0.;
 if(night>.08&&d<26.){
   vec2 cell=xz*1.35;
   float random=hash(floor(cell));
   float t=fract(time*1.79+random*13.);
   float radius=length(fract(cell)-.5-.31*vec2(cos(random*81.),sin(random*81.)));
   ripple=(1.-smoothstep(.0,.022,abs(radius-.34*t)))*(1.-t)*step(random,night*.67);
 }
 vec2 grainScale=vec2(.003,.011)*mix(1.5,.4,wet);
 uv+=water?vec2(.017*(n-.5),.087*(wave-.5)):grainScale*(grain-.5)+vec2(.002,.006)*(n-.5);
 uv.y+=ripple*.014;
 vec3 refl=sRGBTransferOETF(texture2D(mirror,clamp(uv,.001,.999))).rgb;
 float fresnel=1.-clamp(cameraPosition.y/d,0.,1.);
 vec3 rgb=ground*(.82+grain*.28-night*.35+day*.21);
 float coat=(.055+.50*wet)*(.48+.58*fresnel);
 rgb=mix(rgb,refl,coat)+max(vec3(0.),refl-.39)*(.30+.09*night)*wet;
 rgb+=.17*wet*ripple;
 if(water)rgb=mix(vec3(.035,.07,.2),refl,.49+wave*.34)+vec3(.045,.15,.22)*smoothstep(.74,.82,wave);
 if(!water&&p.y<7.55&&bridge&&mod(p.y,.62)<.04)rgb*=.55;
 if(ping.z>0.){
   float ds=distance(ping.xy,xz)-ping.z;
   float fade=1.-smoothstep(-.01,.09,ds);
   rgb+=vec3(.16,.84,.96)*fade*exp(min(0.,ds)*1.8)*(.44+.26*sin(ds*18.)+.31*wet);
 }
 // Contact light under the chassis casts a soft tail on the wet road.
 vec2 f=xz-runner.xy;
 if(runner.z>0.)rgb+=vec3(.72,.013,.21)*runner.z*exp(-dot(f,f)*.54);
 rgb=mix(rgb,fogCol,smoothstep(8.,128.,d)*.8);
 rgb=mix(rgb,fogCol,smoothstep(5.,16.,cameraPosition.y)*smoothstep(127.,195.,d));
 gl_FragColor=sRGBTransferEOTF(vec4(max(rgb,vec3(0.)),1.));
 #include <colorspace_fragment>
}`
export function horizon(scene: T.Scene, renderer: T.WebGLRenderer, camera: T.PerspectiveCamera) {
  const city = panorama(),
    streets = asphalt()
  const reflected = new T.PerspectiveCamera()
  const target = new T.WebGLRenderTarget(384, 220, { depthBuffer: true })
  target.texture.colorSpace = T.SRGBColorSpace
  const night = { value: 0 },
    time = { value: 0 },
    day = { value: 0 },
    dawn = { value: 0 },
    ping = { value: new T.Vector3() },
    runner = { value: new T.Vector3() },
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
      uniforms: { time, night, day, dawn, fogCol, city: { value: city } },
    })
  )
  sky.renderOrder = -9999
  const floor = new T.Mesh(
    new T.PlaneGeometry(660, 660).rotateX(-Math.PI / 2),
    new T.ShaderMaterial({
      uniforms: {
        streets: { value: streets },
        mirror: { value: target.texture },
        time,
        span,
        day,
        night,
        size,
        fogCol,
        ping,
        runner,
      },
      vertexShader:
        'varying vec3 world;void main(){world=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: floorFrag,
    })
  )
  scene.add(sky, floor)
  const fog = (scene.fog = new T.FogExp2(0xf8859a, 0.0135))
  const dir = new T.Vector3(),
    a = new T.Color(0xf1799a),
    dawnFog = new T.Color(0xf6a188),
    dayFog = new T.Color(0x7bbdd6),
    b = new T.Color(0x424390),
    c = new T.Color()
  let last = -100
  return {
    reflect(game: Tide, dark: number, low: boolean) {
      const { clock, x, z, ride, yaw } = game.p
      day.value = Math.max(0, -Math.sin((clock * Math.PI) / 230)) ** 1.5
      dawn.value = (1 - Math.cos((clock * Math.PI) / 230)) * 0.5
      ping.value.set(x, z, game.scan > 0 ? game.radius * (1 - game.scan / 0.75) : 0)
      runner.value.set(
        x - 1.08 * Math.sin(yaw),
        z - 1.08 * Math.cos(yaw),
        ride ? 0.55 + 0.38 * Math.min(1, game.speed / 13) : 0
      )
      time.value = clock
      night.value = dark
      span.value = Number(game.bridge)
      fog.color.copy(a).lerp(dawnFog, dawn.value).lerp(dayFog, day.value).lerp(b, dark)
      fog.density = 0.0135 - 0.0049 * T.MathUtils.smoothstep(camera.position.y, 6, 26)
      c.copy(fog.color).convertLinearToSRGB()
      fogCol.value.set(c.r, c.g, c.b)
      sky.position.copy(camera.position)
      renderer.getDrawingBufferSize(size.value)
      if (!low || Math.abs(clock - last) > 0.07) {
        last = clock
        const w = Math.min(size.value.x, (low ? 252 : 656) * Math.min(1, Math.sqrt(camera.aspect)))
        target.setSize(Math.round(w), Math.max(1, Math.round(w / camera.aspect)))
        reflected.copy(camera)
        reflected.layers.disable(2)
        reflected.position.y *= -1
        camera.getWorldDirection(dir)
        dir.y *= -1
        reflected.up.set(0, 1, 0).applyQuaternion(camera.quaternion)
        reflected.up.x *= -1
        reflected.up.z *= -1
        reflected.lookAt(dir.add(reflected.position))
        sky.position.copy(reflected.position)
        floor.visible = false
        renderer.setRenderTarget(target)
        renderer.render(scene, reflected)
        renderer.setRenderTarget(null)
        floor.visible = true
        sky.position.copy(camera.position)
      }
    },
    dispose() {
      target.dispose()
      streets.dispose()
      city.dispose()
    },
  }
}
