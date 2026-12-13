import * as T from 'three'
import { traffic, fly } from './frequency-traffic'
import { Panels, type Paint, type V } from './interceptor-mesh'
import { type Atmosphere, generator } from './frequency-air'

const velvet: Paint = [0x292243, 0],
  hull: Paint = [0x433452, 0],
  edge: Paint = [0x63506e, 0]
const indigo: Paint = [0x141430, 0],
  signal: Paint = [0xff3769, 4]
const gold: Paint = [0xff9951, 5],
  ice: Paint = [0x7ad4fa, 5],
  violet: Paint = [0x8c74ff, 5],
  pink: Paint = [0xff418e, 5]
const waterLevel = -17.4
const brand = [ice, pink, ice, gold, violet]

function tower(g: Panels, rand: () => number, x: number, y: number, z: number, w: number, d: number, tier: number) {
  const height = y - waterLevel
  const front = z + d * 0.5
  const light = brand[Math.floor(rand() * brand.length)]
  const tone = [0x34234d, 0x231e40, 0x393354, 0x241e39, 0x342441][Math.floor(rand() * 5)]
  const cladding: Paint = [tone, rand() < 0.72 ? 1 : 2]
  g.box(cladding, x, waterLevel + 0.5 * height, z, w, height, d)
  g.box(hull, x, y - 0.41, z, w + 0.263, 1.02, d + 0.286)
  g.box(velvet, x, y + 0.51, z, w * 0.84, 1.01, d * 0.87)
  if (rand() < 0.43) {
    const l = rand() < 0.5 ? 1 : -1
    const a = height * (0.18 + rand() * 0.71)
    const f = 0.076 + rand() * 0.442
    g.box(hull, x + l * w * 0.47, y - a * 0.5, front, 0.19 + f, a, 0.23)
    g.box(light, x + l * w * 0.47, y - a * 0.5, front + 0.16, f, a, 0.079)
  }
  if (rand() < 0.41) {
    const v = y - 0.77 - rand() * 1.7
    g.box(light, x, v, z, w + 0.12, 0.14 + rand() * 0.327, d + 0.119)
    g.box(velvet, x, v - 0.62, z, w + 0.16, 0.5, d + 0.19)
  }
  const m = 1 + Math.floor(rand() * 3)
  for (let i = 0; i < m; i++) {
    const a = x + (rand() - 0.5) * w * 0.73
    const h = 1 + rand() * 3.92
    g.box(i % 2 ? edge : hull, a, y + h * 0.5, z, w * (0.11 + rand() * 0.35), h, d * 0.47)
    if (i === 1 && rand() < 0.46) {
      g.box(light, a, y + h - 0.29, z + d * 0.245, w * 0.16, 0.41, 0.13)
    }
  }
  if (rand() < 0.63) {
    const a = x + (rand() - 0.5) * w * 0.73
    const h = 3 + rand() * 9
    g.box(velvet, a, y + h * 0.5, z, 0.34, h, 0.36)
    g.box(signal, a, y + h + 0.206, z, 0.47, 0.47, 0.47)
  }
  if (tier === 0) return
  if (rand() < 0.35) {
    // Luminous bands interrupt the dark mechanical stories.
    const n = 1 + Math.floor(rand() * 4)
    for (let i = 1; i <= n; i++) {
      const o = y - 4 - i * 5.91
      g.box(velvet, x, o, z, w + 0.28, 2.7, d + 0.31)
      g.box(hull, x, o - 0.69, z, w + 0.34, 0.23, d + 0.36)
      if (i === n - 1) g.box(light, x, o - 0.993, z, w + 0.34, 0.133, d + 0.36)
    }
  }
  if (!tier || rand() < 0.43) return
  const s = rand() < 0.5 ? 1 : -1
  const u = x + w * 0.42 * s
  g.box(velvet, u, y * 0.5, front + 0.27, w * 0.16, Math.max(1, y + 8), 1.26)
  for (let i = 0; i < 6; i++) g.box(steel, u, y - 2 - i * 0.57, front + 0.981, w * 0.13, 0.243, 0.229)
  for (let i = 0; i < 4; i++) g.box(light, u, y - 8 - i * 1.68, front + 0.975, w * (i % 2 ? 0.1 : 0.06), 1.36, 0.171)
  if (rand() < 0.55) {
    const q = x - w * 0.36 * s
    g.box(velvet, q, y * 0.56, front + 0.169, 1.28, Math.max(1, y), 0.621)
    for (const k of [-0.29, 0.29]) g.box(steel, q + k, y * 0.56, front + 0.646, 0.231, Math.max(1, y), 0.431)
  }
}

const steel: Paint = [0x5d5a77, 0]
function transmitter(g: Panels, x: number, z: number, y: number, h: number, w: number) {
  const n = 11
  const at = (i: number, s: number): V => [x + s * (1 - (i / n) * 0.691) * w, y + (i * h) / n, z]
  for (let i = 0; i < n; i++) {
    for (const s of [-1, 1]) {
      g.rod(velvet, at(i, s), at(i + 1, s), w * 0.073, 5)
      g.rod(hull, at(i, s), at(i + 1, -s), w * 0.029, 4)
    }
    g.rod(velvet, at(i, -1), at(i, 1), w * 0.074, 5)
    if (i === n - 3 || i === n - 7) {
      g.box(velvet, x, y + (i * h) / n, z, 2.13 * w, 0.062 * h, w)
      g.box(signal, x, y + (i * h) / n, z + w * 0.511, 1.93 * w, 0.017 * h, 0.123)
    }
  }
  g.rod(velvet, [x, y + h * 0.932, z], [x, y + h * 1.389, z], w * 0.061, 5)
  g.box(velvet, x, y + h, z, w, 1.1, w)
  g.box(signal, x, y + h * 1.38, z, 0.48, 0.48, 0.48)
  g.box(signal, x + w * 0.35, y + h + 0.67, z, 0.423, 0.389, 0.375)
}

function town(g: Panels, low: boolean) {
  const rand = generator(191184)
  for (let j = 0; j < 4; j++) {
    const depth = [594, 426, 342, 274][j]
    let pos = -0.83
    while (pos < 0.45) {
      const size = 6 + rand() * 16
      const d = depth * (0.98 + rand() * 0.12)
      const x = pos * d
      const center = Math.exp(-((pos + 0.176) ** 2) * 35)
      const east = Math.exp(-((pos - 0.27) ** 2) * 65)
      const height = (0.034 + 0.079 * rand() + center * (0.041 + 0.029 * rand()) + 0.06 * east - 0.019 * j) * d
      if (!(low && !j)) tower(g, rand, x, Math.max(-8, height), -d, size, 7 + rand() * 10, j > 1 ? 1 : 0)
      pos += (size + 0.28 + rand() * 1.7) / d
    }
  }
  for (const [x, z, w, d, h] of [
    [-34, -207, 11, 11, 23],
    [-54, -279, 15, 12, 39],
    [-71, -255, 22, 17, 28],
    [-93, -281, 17, 14, 21],
    [-26, -309, 21, 17, 34],
    [-65, -367, 14, 11, 48],
    [-112, -321, 22, 15, 22],
    [-193, -379, 11, 18, 24],
    [53, -261, 20, 19, 32],
    [44, -386, 24, 18, 51],
    [76, -322, 22, 23, 29],
  ]) {
    tower(g, rand, x, h, z, w, d, 1)
    transmitter(g, x, z, h + 1.23, 9 + rand() * 14, 1.71 + rand() * 0.76)
  }
  // Shipyard. Shafts of the gantries stand above the light from the docks.
  for (const [x, z, h] of [
    [-94, -225, 19],
    [-31, -228, 17],
    [-16, -184, 12],
    [39, -221, 16],
  ]) {
    g.box(velvet, x, h * 0.5 - 5, z, 2, h + 12, 2)
    g.box(hull, x, h, z, 4.31, 2.39, 3)
    g.rod(velvet, [x - 12, h + 0.08, z], [x + 5, h + 0.08, z], 0.41, 6)
    g.rod(velvet, [x - 12, h + 0.08, z], [x, h + 5, z], 0.12, 4)
    g.rod(hull, [x + 5, h + 0.08, z], [x, h + 5, z], 0.097, 4)
    g.box(velvet, x - 8, h - 4, z, 0.092, 8, 0.121)
    g.box(signal, x - 12, h + 0.45, z, 0.34, 0.3, 0.28)
  }
  // Waterfront warehouses and continuous quay lighting.
  for (let i = 0; i < 46; i++) {
    const x = -183 + i * 7.91
    const z = -201 - rand() * 13
    const height = 4 + rand() * 9
    const w = 4.5 + rand() * 4
    g.box([0x282044, 1], x, waterLevel + height * 0.5, z, w, height, 12)
    g.box(brand[i % 5], x, waterLevel + height * 0.73, z + 6.172, w * 0.947, 0.415, 0.44)
    g.box(hull, x, waterLevel + 0.85, -194, 8, 2.47, 2.76)
    g.box(i % 3 ? pink : ice, x, waterLevel + 1.471, -192.554, 3.8, 0.287, 0.221)
  }
}

function bay(g: Panels) {
  const z = -129
  const high = -5.11
  const pierX = [-97, -53, -9, 35]
  for (let k = 0; k < pierX.length; k++) {
    const x = pierX[k]
    g.box(velvet, x, high - 6, z, 3.24, 13.4, 6.42)
    g.box(indigo, x, high - 11.28, z, 4.31, 2.34, 8.94)
    g.box(edge, x, high - 8, z, 3.491, 0.724, 6.731)
    g.box(ink, x, high - 0.991, z, 4.261, 1.491, 7.42)
    for (const d of [-1, 1]) {
      const zz = z + d * 2.731
      g.rod(velvet, [x, high - 0.2, zz], [x, high + 18.194, zz], 0.547, 6)
      g.rod(edge, [x + 0.192, high + 0.11, zz + 0.372], [x + 0.192, high + 17.437, zz + 0.372], 0.183, 5)
      g.box(signal, x, high + 18.219, zz, 0.511, 0.338, 0.44)
      for (let j = 0; j < 22; j++) {
        const point = (t: number): V => [x + t * 44, high + 1.639 + 15.992 * (t * 2 - 1) ** 2, zz]
        const a = point(j / 22),
          b = point((j + 1) / 22)
        g.rod(velvet, a, b, 0.149, 4)
        g.rod(steel, a, [a[0], high, a[2]], 0.053, 4)
      }
    }
    g.box(hull, x, high + 15.104, z, 1.041, 0.784, 5.637)
    g.box(hull, x, high + 9.043, z, 1.13, 0.704, 5.692)
    g.box(ice, x, high + 15.132, z + 0.09, 1.079, 0.127, 5.644)
    g.box(edge, x, high + 5.372, z, 0.906, 0.347, 5.49)
    g.box(velvet, x + 22, high, z, 44, 1.574, 6.717)
    g.box(steel, x + 22, high - 0.125, z + 3.46, 44, 0.227, 0.427)
    g.box(pink, x + 22, high + 0.547, z + 3.47, 44, 0.166, 0.34)
    for (let j = 0; j < 13; j++) {
      const u = x + j * 3.37
      g.box(ice, u, high - 0.451, z + 3.471, 0.84, 0.114, 0.34)
      if (j % 2 === 0) {
        g.box(velvet, u, high + 1.56, z + 3.36, 0.06, 2.287, 0.092)
        g.box(gold, u, high + 2.737, z + 3.387, 0.454, 0.131, 0.287)
      }
    }
  }
}

const ink: Paint = [0x0b0c1a, 0]
export function port(scene: T.Scene, at: Atmosphere, low: boolean) {
  const g = new Panels()
  town(g, low)
  bay(g)
  traffic(g)
  const geometry = g.finish()
  const material = new T.ShaderMaterial({
    uniforms: at,
    side: T.DoubleSide,
    toneMapped: false,
    vertexShader: `
    attribute vec4 enamel;
    uniform float time;
    varying vec4 pigment;
    varying vec3 local,norm;
    void main(){
      local=position;norm=normal;
      pigment=enamel;
      ${fly}
      gl_Position=projectionMatrix*modelViewMatrix*vec4(local,1.);
    }`,
    fragmentShader: `
    varying vec4 pigment;
    varying vec3 local,norm;
    uniform vec4 sky;
    uniform float time;
    uniform sampler2D grain;
    float hash(vec2 id){return texture2D(grain,(id+.5)/256.).r;}
    void main(){
      float dist=-local.z;
      float faraway=smoothstep(188.,696.,dist);
      float type=pigment.a;
      vec3 n=normalize(norm);
      vec3 c=pigment.rgb;
      float sun=exp(-abs(local.x/max(dist,1.)+.121)*7.2);
      float sea=exp(-(local.y+18.)*.047);
      vec3 fog=mix(vec3(.006,.003,.018),vec3(.109,.028,.102),faraway);
      fog+=vec3(.41,.049,.043)*sun*(.04+faraway*.19+sea*.28);
      fog+=vec3(.022,.013,.047)*sea;
      vec3 base=c*(.526+.41*abs(n.y)+n.x*.31);
      if(type>.5&&type<3.){
        float s=step(1.6,type);
        vec2 face=vec2(dot(local.xz,vec2(1.13,.867)),local.y*.946);
        vec2 tile=face*mix(vec2(.84,.431),vec2(.31,.53),s);
        vec2 block=floor(tile);
        vec2 f=fract(tile);
        float key=hash(block);
        float run=hash(floor(tile*.246));
        float burn=smoothstep(.521,.583,key+run*.173);
        float windowX=smoothstep(.081,.143,f.x)*(1.-smoothstep(.694,.771,f.x));
        float windowY=smoothstep(.233,.341,f.y)*(1.-smoothstep(.611,.772,f.y));
        float light=windowX*windowY*burn;
        float pulse=hash(block.yx+vec2(197.,-31.));
        vec3 bulb=mix(vec3(.192,.319,.533),vec3(.86,.384,.177),step(.731,pulse));
        bulb=mix(bulb,vec3(1.,.139,.364),step(.872,run));
        bulb*=.23+.82*pow(key,5.);
        float shutter=1.-smoothstep(.0001,.004,abs(f.y-.47));
        base+=max(.0,n.y*.2+.87)*light*bulb*(.47+run*1.29);
        base+=vec3(.035,.023,.067)*windowY*key;
        base*=1.-.094*shutter;
      }
      if(type>3.) {
        float ping=.21+.88*smoothstep(-.4,.69,sin(time*3.52+local.x*.114+local.z*.087));
        base=c*(type>4.5?1.64:ping*1.69);
      }
      vec3 outColor=base*(1.-faraway*.67)+fog;
      gl_FragColor=vec4(outColor,1.);
      #include <colorspace_fragment>
    }`,
  })
  const mesh = new T.Mesh(geometry, material)
  mesh.scale.setScalar(100)
  scene.add(mesh)
  const mirror = new T.Mesh(geometry, material)
  mirror.scale.set(100, -100, 100)
  mirror.position.y = waterLevel * 200
  scene.add(mirror)
  return {
    dispose() {
      mirror.removeFromParent()
      mesh.removeFromParent()
      geometry.dispose()
      material.dispose()
    },
  }
}
