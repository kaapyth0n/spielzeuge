import { emblem } from './interceptor-enamel'
import * as T from 'three'
import {
  Panels,
  type Paint,
  type V,
  sides,
  ink,
  rubber,
  steel,
  carbon,
  metal,
  chrome,
  amber,
  glow,
} from './interceptor-mesh'
import { steering, instruments } from './interceptor-instruments'
import { gear } from './race-motor'
import type { Ride } from './interceptor-ride'
import { clamp, type Driver } from './races'
import { midnight, rainfall, tintTube, blueTube } from './viaduct-course'
import { playerColors } from './race-art'

// A second perspective scene attached to the eyeline. Near details are in
// eye coordinates rather than 4 km down the track. That keeps the tiny
// stitches stable, permits a proper depth buffer and keeps the speed blur
// outside the glass. All three mirrors sample the same live rear camera.
function upholstery() {
  const g = new Panels()
  const back = (u: number, v: number): V => {
    const x = (u - 0.5) * 3.2,
      d = Math.min(0.99, Math.abs(x) / 1.01)
    return [x, -0.263 + 0.028 * d + 0.011 * Math.sin(x * 6) + v * 0.016, -0.103 + 0.15 * v + d * d * 0.087]
  }
  g.grid([0x282039, 12], 44, 6, back)
  g.grid(ink, 44, 1, (u, v) => {
    const [x, y, z] = back(u, 1)
    return [x, y - v * 0.56, z]
  })
  g.grid([0x7d6274, 12], 44, 1, (u, v) => {
    const [x, y, z] = back(u, 1)
    return [x, y - v * 0.008, z + 0.002]
  })
  g.grid(carbon, 44, 1, (u, v) => {
    const [x, y, z] = back(u, 1)
    return [x, y - 0.008 - v * 0.084, z + 0.002]
  })
  g.grid([0xed4668, 13], 44, 1, (u, v) => {
    const [x, y, z] = back(u, 1)
    return [x, y - 0.094 - v * 0.013, z + 0.002]
  })
  g.grid(metal, 44, 1, (u, v) => {
    const [x, y, z] = back(u, 1)
    return [x, y - 0.108 - v * 0.01, z + 0.002]
  })
  for (const s of sides) {
    g.lens(steel, 0.514 * s, -0.299, 0.085, 0.202, 0.078, 0.012, 0.008)
    g.lens(rubber, 0.514 * s, -0.299, 0.099, 0.194, 0.072, 0.013, 0.008)
    for (let i = 0; i < 5; i++) {
      g.box(i === 2 ? steel : metal, 0.514 * s, -0.323 + i * 0.012, 0.113, 0.178, 0.005, 0.009)
      g.box(rubber, s * (0.441 + i * 0.036), -0.3, 0.115, 0.003, 0.055, 0.009)
    }
    g.lens(chrome, 0.512 * s, -0.299, 0.119, 0.024, 0.016, 0.009, 0.005, 0.002)
    g.lens(metal, 0.446 * s, -0.409, 0.119, 0.214, 0.045, 0.009, 0.004)
    for (let i = 0; i < 6; i++)
      g.lens(
        i === 2 ? amber : i === 4 ? glow(0x3acfbd) : ink,
        s * (0.378 + i * 0.027),
        -0.405,
        0.131,
        0.021,
        0.022,
        0.006,
        0.003,
        0.001
      )
    for (let i = 0; i < 8; i++) {
      const x = 0.53 + i * 0.025
      g.rod(ink, [x * s, -0.22, 0.022], [s * (x + 0.04), -0.26, 0.04], 0.006)
    }
    // Long trusses vanish down each side of the windscreen.
    const rib = (c: Paint, w: number, z: number) => {
      const p = (u: number, v: number): V => [s * (0.634 + u * w + v * 0.214), 0.519 - v * 0.86, z + 0.065 * v]
      g.grid(c, 1, 1, p)
    }
    rib(steel, 0.129, -0.014)
    rib(carbon, 0.124, -0.008)
    g.rod(rubber, [s * 0.711, 0.521, 0.02], [s * 0.929, -0.31, 0.089], 0.039)
    g.rod([0x8c7a8d, 12], [s * 0.696, 0.521, 0.05], [s * 0.923, -0.31, 0.124], 0.004)
    g.rod([0xf53e66, 13], [s * 0.682, 0.521, 0.039], [s * 0.891, -0.31, 0.113], 0.009)
    // Door linings below each outboard mirror.
    g.face(
      carbon,
      [s * 1.6, -0.54, 0.02],
      [s * 0.58, -0.54, 0.065],
      [s * 0.675, -0.201, 0.051],
      [s * 0.83, -0.162, 0.041],
      [s * 1.6, -0.13, 0.02]
    )
    g.rod(metal, [s * 0.666, -0.204, 0.058], [s * 1.13, -0.126, 0.04], 0.008)
  }
  g.lens(carbon, 0, 0.544, 0.041, 2.52, 0.221, 0.042, 0.087)
  g.rod([0x34293f, 12], [-0.7, 0.45, 0.092], [0.7, 0.45, 0.092], 0.017, 10)
  g.lens([0x281e35, 12], -0.371, 0.514, 0.089, 0.51, 0.189, 0.052, 0.025)
  return g.finish()
}

function rearView() {
  const g = new Panels()
  g.lens(carbon, 0, 0.121, -0.011, 0.092, 0.331, 0.031, 0.023)
  g.lens(metal, 0, 0.036, 0.014, 0.049, 0.107, 0.041, 0.013)
  g.lens(metal, 0, 0, 0.05, 0.403, 0.118, 0.023, 0.022, 0.003)
  g.lens(rubber, 0, 0, 0.074, 0.396, 0.112, 0.009, 0.02, 0.004)
  g.lens(steel, 0, 0, 0.084, 0.368, 0.094, 0.002, 0.013, 0.001)
  g.lens([0xffffff, 15], 0, 0, 0.087, 0.363, 0.089, 0.002, 0.011, 0.0006)
  g.lens(ink, -0.001, -0.059, 0.064, 0.035, 0.019, 0.016, 0.004, 0.002)
  for (let i = 0; i < 7; i++) g.box(ink, -0.144 + i * 0.007, -0.048, 0.086, 0.003, 0.003, 0.002)
  g.lens(glow(0x5dfefe), 0.135, -0.049, 0.085, 0.012, 0.002, 0.002, 0.001, 0)
  return g.finish()
}

function sideView() {
  const g = new Panels()
  for (const s of sides) {
    const x = 0.705 * s,
      y = -0.135
    g.rod(ink, [0.86 * s, -0.239, 0.026], [x, y, 0.04], 0.025)
    g.rod(steel, [0.89 * s, -0.242, 0.042], [x, y, 0.067], 0.005)
    g.lens([0xd64786, 14], x, y, 0.017, 0.229, 0.129, 0.025, 0.038, 0.004)
    g.lens(ink, x, y, 0.044, 0.222, 0.122, 0.014, 0.034, 0.002)
    g.lens(metal, x, y, 0.059, 0.203, 0.104, 0.003, 0.025, 0.002)
    g.lens([0xffffff, s < 0 ? 16 : 17], x, y, 0.063, 0.193, 0.094, 0.002, 0.021, 0.0005)
    g.box(amber, 0.754 * s, -0.189, 0.057, 0.032, 0.003, 0.002)
  }
  return g.finish()
}

function charm(pilot: number) {
  const g = new Panels()
  for (const s of sides) g.rod(steel, [s * 0.011, 0.016, 0], [0, -0.074, 0.003], 0.0014)
  g.ring(
    chrome,
    [0, -0.074, 0.002],
    [
      [0.006, 0],
      [0.004, 0.003],
    ],
    9
  )
  emblem(g, pilot, (x, y, d) => [x * 0.035, y * 0.035 - 0.102, 0.003 + d * 0.029])
  return g.finish()
}

const vertexShader = `
 attribute vec4 enamel;
 uniform vec4 gauge;
 uniform float speed;
 uniform vec4 grip;
 varying vec3 color;
 varying vec3 at;
 varying vec3 N;
 varying float kind;
 float digit(int k,int segment){
   int masks[10]=int[10](63,6,91,79,102,109,125,7,127,111);
   return float((masks[clamp(k,0,9)]>>segment)&1);
 }
 void main(){
   at=position;
   color=enamel.rgb;
   N=normalMatrix*normal;
   float code=enamel.w;
   vec3 p=position;
   // Finger pressure and thumb travel are in wheel space. The same
   // combined draw carries both hands; no additional cockpit pass.
   if(code>=399.){
     bool thumb=code>419.;
     code-=thumb?420.:400.;
     float s=sign(p.x);
     float press=s<0.?grip.y:grip.x;
     float squeeze=grip.w+.51*press+.48*max(0.,-s*grip.z);
     if(thumb){
       float flex=clamp((abs(p.x)-.303)*-13.,0.,1.)*smoothstep(.007,.081,p.y);
       vec3 origin=vec3(s*.291,.007,.039);
       vec3 reach=p-origin;
       float a=flex*(press*.492+.067*squeeze);
       float c=cos(a),b=sin(a);
       reach.yz=mat2(c,-b,b,c)*reach.yz;
       reach.x-=s*.013*press*flex;
       p=origin+reach;
     }else{
       float finger=smoothstep(.04,.087,p.y);
       p.y-=finger*squeeze*.0048;
       p.z-=finger*(p.z-.028)*squeeze*.13;
     }
   }
   kind=code;
   if(code>=21.&&code<=22.){
     bool tach=code<21.5;
     float x=tach?-.177:.177;
     float t=3.54-3.94*(tach?gauge.x:speed/380.);
     vec2 q=vec2(p.x-x,p.y+.296);
     p.xy=vec2(cos(t)*q.x-sin(t)*q.y,sin(t)*q.x+cos(t)*q.y)+vec2(x,-.296);
     kind=5.;
   }
   if(code>=30.){
     float on=0.;
     if(code>=260.)on=step(code-259.8,gauge.w*20.);
     else if(code>=240.)on=step(code-239.8,gauge.z*20.);
     else if(code>=220.)on=step(code-219.8,gauge.x*20.);
     else if(code>=160.)on=step(code-159.8,speed*42./380.);
     else if(code>=100.)on=step(code-99.8,gauge.x*42.);
     else {
       int k=int(floor(code/10.))-3;
       int v=k==3?int(gauge.y):k==2?int(speed)%10:k==1?(int(speed)/10)%10:int(speed)/100;
       on=digit(v,int(code)%10);
     }
     color*=.039+on;
     kind=5.;
   }
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }`
const fragmentShader = `
 uniform sampler2D mirror;
 uniform vec3 neon;
 uniform vec3 jacket;
 uniform vec3 wash;
 uniform vec4 state;
 varying vec3 at;
 varying vec3 color;
 varying vec3 N;
 varying float kind;
 void main(){
   vec3 c=color;
   if(kind>14.5&&kind<17.5){
     bool central=kind<15.5;
     vec2 uv=central?vec2(at.x/.362,at.y/.088):vec2((at.x-sign(at.x)*.705)/.192,(at.y+.135)/.093);
     vec2 p=uv*vec2(central?-.755:-.318,central?.75:.71)+vec2(central?.5:.5-.341*sign(at.x),.485);
     p+=uv*dot(uv,uv)*.048;
     c=texture2D(mirror,p).rgb*vec3(.78,1.,1.16);
     c+=vec3(.009,.027,.059)+.017*smoothstep(-.4,.48,uv.y)*wash;
     c*=1.-.52*smoothstep(.372,.531,max(abs(uv.x),abs(uv.y)));
     c+=vec3(.067,.098,.14)*(1.-smoothstep(.02,.11,abs(uv.x-.52*uv.y+.31)));
   }else if(kind>4.5&&kind<6.5){
     c*=1.23;
   }else{
     bool metal=kind>2.5&&kind<3.5;
     vec3 n=normalize(N);
     if(n.z<0.)n=-n;
     vec3 key=normalize(vec3(-.69,.75,.9));
     float edge=pow(1.-clamp(n.z,0.,1.),2.);
     float keyLight=clamp(dot(n,key),0.,1.);
     if(kind>13.5)c=neon;
     else if(kind>12.5)c=jacket*(.48+color.r);
     float phase=at.x*3.1+state.x*.087+at.z*1.3;
     float glint=pow(.5+.5*cos(phase),10.);
     vec3 rim=mix(vec3(.16,.88,1.),vec3(1.,.04,.29),(1.-smoothstep(-.11,.27,at.x)));
     vec3 lit=(vec3(.42,.42,.71)+wash*(.56*keyLight+.18)+rim*(.37*glint+.54*edge));
     c*=lit;
     if(kind>9.5){
       vec2 grid=(at.xy+at.zz)*164.;
       float grain=step(.49,fract(grid.x+.38*floor(grid.y)))*step(.49,fract(grid.y));
       c*=1.-grain*.143;
     }
     c+=vec3(.008,.003,.017);
     c+=mix(wash,rim,.52)*(metal?.94:kind<.5?.046:.32)*
       (pow(max(0.,dot(n,normalize(vec3(-.4,.48,1.)))),metal?74.:26.)*(.44+glint)+.52*edge);
     c+=.071*rim*glint*smoothstep(.27,.97,n.y);
     c+=state.y*vec3(.033,.13,.21)*(.32+keyLight);
     c+=state.z*vec3(.27,.023,.019);
   }
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
 }`

export function wheelhouse(reduced: boolean) {
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(53.130102, 16 / 9, 0.06, 4)
  const uniforms = {
    state: { value: new T.Vector4() },
    gauge: { value: new T.Vector4() },
    grip: { value: new T.Vector4() },
    speed: { value: 0 },
    neon: { value: new T.Color() },
    jacket: { value: new T.Color() },
    wash: { value: new T.Color() },
    mirror: { value: null as T.Texture | null },
  }
  const material = new T.ShaderMaterial({ vertexShader, fragmentShader, uniforms, side: T.DoubleSide })
  const all: T.Mesh[] = []
  function part(geo: T.BufferGeometry, depth: number) {
    const mesh = new T.Mesh(geo, material)
    mesh.scale.setScalar(depth)
    mesh.position.z = -depth
    scene.add(mesh)
    all.push(mesh)
    return mesh
  }
  part(upholstery(), 1.52)
  const side = part(sideView(), 1.4)
  const center = part(rearView(), 0.973)
  const gloves = [steering(0)]
  const pendants = [charm(0)]
  const bird = part(pendants[0], 0.855)
  const dash = part(instruments(), 0.916)
  const hands = part(gloves[0], 0.61)
  const pink = new T.Color(0xff47ad),
    blue = new T.Color(0x55caff),
    sky = new T.Color(0x8c7be2)
  function draw(renderer: T.WebGLRenderer, p: Driver, t: number, aspect: number, mirror: T.Texture, ride?: Ride) {
    const pilot = p.chassis === 1 || p.chassis === 2 ? p.chassis : 0
    hands.geometry = gloves[pilot] ??= steering(pilot)
    bird.geometry = pendants[pilot] ??= charm(pilot)
    const g = gear(p.v)
    uniforms.gauge.value.set(g.rpm, g.i, p.charge * 0.01, p.heat * 0.01)
    uniforms.speed.value = Math.round(p.v * 216)
    uniforms.neon.value.set(playerColors[p.rival ? 3 + p.rival.index : p.id])
    uniforms.jacket.value.setHex([0xd32749, 0x4f704c, 0xfda52c, 0x6935de, 0xd95623, 0x619c12][p.chassis] || 0xd32b4c)
    uniforms.state.value.set(p.s, p.boost ? 0.98 : p.burst ? 0.7 : 0, (p.hit / 42) ** 3, rainfall(p.s))
    uniforms.wash.value.setHex(0xfca365).lerp(sky, midnight(p.s)).lerp(blue, blueTube(p.s)).lerp(pink, tintTube(p.s))
    uniforms.mirror.value = mirror
    const turn = ride?.turn ?? clamp((p.rack ?? p.vx * 5.2) * 6, -1, 1),
      k = reduced ? 0 : 1
    const lean = (ride?.roll ?? p.roll ?? 0) * k
    const bounce = (ride?.heave ?? 0) * k
    uniforms.grip.value.set(
      k * (ride?.boost ?? Number(p.boost)),
      k * (ride?.brake ?? 0),
      turn * k,
      k * ((ride?.shock ?? 0) * 0.62 + g.rpm * 0.113 * (1 + Math.sin(t * 0.73)))
    )
    const narrow = aspect < 1.17
    const width = clamp(aspect / 1.26, 0.59, 1)
    const y = Math.pow(width, 0.47)
    dash.position.y = 0.024 - (1 - y) * 0.245
    dash.scale.set(width * 0.916, y * 0.916, 0.916)
    hands.scale.set(width * 0.61, y * 0.61, 0.61)
    hands.position.y = (-0.451 + 0.11 * (1 - y) + 0.003 * k * Math.sin(t * 0.23) * p.v) * 0.61
    hands.rotation.z = -turn * (narrow ? 0.154 : 0.279) - k * clamp(p.swing * 0.19, -0.09, 0.09)
    center.position.x = (narrow ? 0 : 0.187) * 0.973
    center.position.y = (narrow ? 0.265 : 0.284) * 0.973
    center.rotation.z = 0.017
    bird.position.x = ((narrow ? 0 : 0.187) + 0.159) * 0.855
    bird.position.y = ((narrow ? 0.265 : 0.284) - 0.052) * 0.855
    bird.rotation.z = k * (-lean * 10.8 - turn * 0.111 + 0.037 * Math.sin(t * 0.107))
    bird.position.y += bounce * 0.116
    dash.position.y += bounce * 0.149
    hands.position.y += bounce * 0.212
    bird.rotation.y = k * (0.23 * Math.sin(t * 0.081 + pilot) + Math.min(0.64, Math.max(-0.64, lean * 9)))
    bird.rotation.x = k * ((ride?.pitch ?? 0) * 8 + 0.06 * Math.sin(t * 0.063))
    bird.visible = !narrow
    side.visible = aspect > 1.41
    camera.aspect = aspect
    camera.updateProjectionMatrix()
    const old = renderer.autoClear
    renderer.autoClear = false
    renderer.clearDepth()
    renderer.render(scene, camera)
    renderer.autoClear = old
  }
  return {
    draw,
    dispose() {
      for (const obj of all) if (obj !== bird && obj !== hands) obj.geometry.dispose()
      for (const item of [...gloves, ...pendants]) item?.dispose()
      material.dispose()
      scene.clear()
    },
  }
}
