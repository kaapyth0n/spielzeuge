import * as T from 'three'
import { rng } from './engine'
import type { Race } from './races'
import { blueTube, heading, tintTube } from './viaduct-course'

export type Day = ReturnType<typeof daylight>
export function daylight(race: Race, low: boolean) {
  const sun = { value: new T.Vector3() },
    light = { value: new T.Vector4() },
    fog = { value: new T.Color() },
    time = { value: 0 },
    far = { value: low ? 268 : 392 },
    station = { value: 0 }
  const colors = [new T.Color(0xe65e97), new T.Color(0x513b94), new T.Color(0xed8463)]
  const { smoothstep: s, lerp } = T.MathUtils
  // Each covered leg is a cut in time from sunset to midnight, then dawn.
  const west = Math.atan(heading(race, 25)) - 0.04
  const east = Math.atan(heading(race, race.finish - 189)) + 0.096
  const midnight = 0.037
  return {
    uniforms: { sun, light, fog, time, far, station },
    update(pos: number, ticks: number) {
      const dark = s(pos, 967, 1117)
      const dawn = s(pos, 2461, 2593)
      const bearing = lerp(lerp(west, midnight, dark), east, dawn)
      sun.value.set(Math.sin(bearing), 0.187 + 0.024 * dark - 0.018 * dawn, -Math.cos(bearing)).normalize()
      light.value.set(dark * (1 - dawn), dawn, tintTube(pos), blueTube(pos))
      fog.value.copy(colors[0]).lerp(colors[1], dark).lerp(colors[2], dawn)
      time.value = ticks / 60
      station.value = pos
    },
  }
}

function coast(low: boolean) {
  const c = document.createElement('canvas'),
    rand = rng(870604)
  c.width = low ? 2048 : 4096
  c.height = low ? 256 : 512
  const g = c.getContext('2d')!
  if (low) g.scale(0.5, 0.5)
  const w = 4096,
    h = 512
  const path = (fill: string, ...coords: number[]) => {
    g.beginPath()
    for (let i = 0; i < coords.length; i += 2) g.lineTo(coords[i], coords[i + 1])
    g.fillStyle = fill
    g.fill()
  }
  // The ridges tile across the back seam. Far facets catch the dying light.
  for (let ridge = 0; ridge < 3; ridge++) {
    const count = 82 + ridge * 37
    const heights = Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2
      return (
        19 + Math.sin(a * 7 + ridge * 3) ** 2 * 26 + Math.sin(a * 14.23 + 0.6) ** 4 * 17 + rand() * 35 - ridge * 8
      )
    })
    for (let i = 0; i < count; i++) {
      const left = (w * i) / count,
        right = (w * (i + 1)) / count
      const a = h - heights[i],
        b = h - heights[(i + 1) % count]
      const tint = ['#aa4266', '#5b305f', '#2a174c'][ridge]
      path(tint, left - 1, h, left - 1, a, right + 1, b, right + 1, h)
      if (b < a) path(['#d5586a', '#853664', '#502257'][ridge], left, a, right, b, right - rand() * 54, h)
      if (i % 3 === 0)
        path(['#742665', '#35164e', '#1a1547'][ridge], right, b, right + rand() * 38, h, right - 14, h)
    }
  }
  // The abandoned lower floors are lost beneath the waterline.
  for (let x = 0; x < w;) {
    const width = 6 + rand() * 32
    const tall = rand() > 0.931
    const height = 8 + rand() * 32 + (tall ? rand() * 61 : 0)
    const tint = rand() > 0.5 ? '#261541' : '#1c1738'
    g.fillStyle = tint
    g.fillRect(x, h - height, width, height + 1)
    if (tall) {
      g.fillRect(x + width * 0.19, h - height - 6, width * 0.61, 8)
      g.fillRect(x + width * 0.37, h - height - 17, 1.3, 18)
      g.fillStyle = '#ff5379'
      g.fillRect(x + width * 0.37 - 1, h - height - 19, 3, 3)
    }
    for (let k = 0; k < height * 0.29; k++) {
      g.fillStyle = rand() > 0.61 ? '#a44583' : '#ef936b'
      g.fillRect(x + rand() * (width - 5), h - 2 - rand() * (height - 4), 2 + rand() * 3, 1.21)
    }
    x += width + rand() * 7
  }
  const map = new T.CanvasTexture(c)
  map.wrapS = T.RepeatWrapping
  return map
}
const vertexShader = `
varying vec3 ray;
void main(){
  vec3 v=vec3(position.xy/vec2(projectionMatrix[0][0],projectionMatrix[1][1]),-1.);
  ray=v*mat3(viewMatrix);
  gl_Position=vec4(position.xy,.999999,1.);
}`
const fragmentShader = `
varying vec3 ray;
uniform sampler2D hills;
uniform vec3 sun;
uniform vec4 light;
uniform float time;
float hash(vec2 p){
  vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
void main(){
  vec3 dir=normalize(ray);
  float night=light.x,morn=light.y;
  bool water=dir.y<0.;
  float az=atan(dir.x,-dir.z);
  float flow=0.;
  vec2 sea=vec2(0.);
  if(water){
    sea=cameraPosition.xz+dir.xz*((cameraPosition.y+17.)/max(-dir.y,.002));
    flow=noise(sea*vec2(.31,2.1)+time*vec2(.3,1.2));
    dir.y=abs(dir.y);
    dir.x+=.014*(flow-.5);
    dir.y+=.087*(flow-.5)*smoothstep(.0,.034,dir.y);
  }
  float h=max(.0,dir.y);
  float d=distance(sun,dir);
  vec3 high=mix(vec3(.146,.044,.369),vec3(.055,.056,.241),night);
  high=mix(high,vec3(.087,.245,.509),morn);
  vec3 mid=mix(vec3(.753,.109,.533),vec3(.334,.112,.583),night);
  mid=mix(mid,vec3(.825,.237,.56),morn);
  vec3 low=mix(vec3(1.,.492,.318),vec3(.99,.165,.526),night);
  low=mix(low,vec3(1.,.686,.326),morn);
  vec3 sky=mix(low,mid,smoothstep(.044,.27,h));
  sky=mix(sky,high,smoothstep(.143,.418,h));
  sky=mix(sky,vec3(.032,.016,.132),smoothstep(.43,.92,h)*.79);
  float glow=exp(-d*5.4);
  sky+=mix(vec3(.49,.24,.055),vec3(.132,.12,.43),night)*glow;
  // Long bands of vapour lit from underneath.
  vec2 q=vec2(az*3.47+time*.019,h*38.+time*.017);
  float n=noise(q)*.592+noise(q*1.94+time*.011)*.286+noise(q*4.11)*.122;
  float cover=smoothstep(.498,.659,n)*smoothstep(.008,.113,h);
  vec3 cirrus=mix(vec3(1.,.527,.414),vec3(.392,.183,.501),night);
  cirrus=mix(cirrus,vec3(.29,.094,.395),smoothstep(.588,.718,n));
  sky=mix(sky,cirrus,cover*(.256+.1*morn));
  vec2 cell=vec2(az,h)*91.;
  float star=hash(floor(cell));
  float point=length(fract(cell)-.5);
  sky+=smoothstep(.148,.438,h)*step(.97,star)*(1.-smoothstep(.013,.109,point))*(.48+.38*night);
  // A cut vinyl sun. The bands grow thinner at the crown rather than
  // aliasing into a solid disk on the smaller split-screen viewports.
  float radius=mix(.162,.143,night);
  float slice=(dir.y-sun.y)/radius;
  float phase=fract((slice+1.)*6.96);
  float gap=clamp(.211-slice*.563,0.,.78);
  float strip=max(smoothstep(.285,.34,slice),smoothstep(gap,gap+.041,phase));
  vec3 orb=mix(vec3(1.,.063,.31),vec3(1.,.612,.17),smoothstep(-.85,.24,slice));
  orb=mix(orb,vec3(1.,1.,.732),smoothstep(-.031,.821,slice));
  orb=mix(orb,mix(vec3(.96,.078,.396),vec3(1.,.751,.986),smoothstep(-.769,.966,slice)),night);
  float face=1.-smoothstep(radius-.00083,radius+.00091,d);
  sky=mix(sky,mix(sky*.66,orb,strip),face);
  vec4 cliff=texture2D(hills,vec2(.5+az/3.14159265,clamp(h*1.247,.0,1.)));
  vec3 skyline=mix(cliff.rgb,cliff.rgb*vec3(.56,.75,1.),night);
  skyline+=vec3(.26,.066,.059)*glow;
  sky=mix(sky,skyline,cliff.a);
  if(water){
     vec2 gridPoint=sea*.103;
     vec2 line=abs(fract(gridPoint-.5)-.5)/max(vec2(.001),fwidth(gridPoint));
     float grid=(1.-min(1.,min(line.x,line.y)))*smoothstep(.041,.201,h);
     float streak=exp(-abs(dir.x-sun.x)*12.)*pow(max(flow,.01),1.6);
     sky=mix(vec3(.047,.031,.17),sky,.47+flow*.37);
     sky+=vec3(.253,.087,.33)*grid+vec3(.46,.19,.107)*streak;
  }
  gl_FragColor=sRGBTransferEOTF(vec4(sky,1.));
  #include <colorspace_fragment>
}`
export function seascape(scene: T.Scene, day: Day, low: boolean) {
  const hills = coast(low)
  const sky = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: { ...day.uniforms, hills: { value: hills } },
      vertexShader,
      fragmentShader,
      depthTest: true,
      depthWrite: false,
    })
  )
  sky.name = 'Aurora • last light'
  sky.frustumCulled = false
  sky.renderOrder = 999
  scene.add(sky)
  return () => {
    sky.removeFromParent()
    sky.material.dispose()
    sky.geometry.dispose()
    hills.dispose()
  }
}
