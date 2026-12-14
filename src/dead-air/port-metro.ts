import {
  AdditiveBlending,
  BufferGeometry,
  CanvasTexture,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  Points,
  PointsMaterial,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  type Scene,
} from 'three'
import { Batch, aqua, gold, sides, white, type Vec } from './architecture-mesh'
import {
  danger,
  drain,
  floor,
  lid,
  lift,
  lockers,
  map,
  metroArt,
  ocean,
  plaques,
  posters,
  stopColors,
  strip,
  stripes,
  train,
  turbine,
  wall,
} from './port-metro-art'
import { rng } from './engine'

const shade = 0x081329,
  steel = 0x274358,
  lip = 0x537485,
  copper = 0xac6340,
  ironGrey = 0x416578
type Work = { s: Batch; l: Batch }
type Channel = { water: Batch; lamps: Batch; glow: Batch; bit: number }
type Center = { x: number; z: number; yaw: number }

function set(work: Work, center: Center) {
  work.s.origin(center)
  work.l.origin(center)
}

function code(x: number, z: number) {
  return x && z ? 0 : x < 0 ? 1 : x > 0 ? 2 : z < 0 ? 3 : z > 0 ? 5 : 4
}

function glass({ s, l }: Work, width: number, y: number, h: number, scene: 'train' | 'ocean' | 'lockers' | 'lift') {
  const tile = { train, ocean, lockers, lift }[scene]
  const tint = { train: gold, ocean: aqua, lockers: 0xf6a456, lift: 0xd192ff }[scene]
  s.front(0, y, -8.015, width, h, white, tile)
  for (const height of [y - 0.17, y + h]) {
    s.box(0, height, -8.09, width + 0.4, 0.18, 0.38, steel)
    s.front(0, height + 0.11, -7.883, width + 0.35, 0.043, lip)
  }
  for (const dir of sides) s.box(dir * (width * 0.5 + 0.07), y, -8.05, 0.17, h, 0.3, steel)
  if (scene === 'ocean') {
    for (let i = -2; i <= 2; i++) s.box((width * i) / 6, y, -7.98, 0.115, h, 0.21, steel)
    s.box(0, y + 0.87, -7.98, width, 0.081, 0.19, steel)
  }
  if (scene === 'train') {
    for (const dir of sides) s.box(dir * 5.2, 0, -8, 0.29, 5.5, 0.32, steel)
    s.top(0, 0.026, -7.49, width, 0.43, white, strip)
  }
  s.front(0, y + h + 0.32, -7.92, width * 0.75, 0.065, tint)
  l.glow(0, y + h * 0.54, -7.87, width * 1.52, h * 1.6, tint, 0.19)
  for (const dir of sides) l.spill(dir * width * 0.24, -7.3, width * 0.64, 6, tint, 0.3)
}

function roomWall(work: Work, x: number, z: number, dx: number, dz: number, poster: number) {
  const { s, l } = work
  const tx = x + 44 * dx,
    tz = z + 44 * dz
  const open = Math.max(Math.abs(tx), Math.abs(tz)) <= 44
  const stop = code(x, z),
    color = stopColors[stop]
  const exit = !open && stop === 0 && dz !== 0
  set(work, { x, z, yaw: dx ? (-dx * Math.PI) / 2 : dz > 0 ? Math.PI : 0 })
  if (open) {
    s.front(0, 4.52, -8, 8, 2.29, white, lid)
    for (const f of sides) {
      s.front(f * 6, 0, -8, 4, 6.8, white, wall)
      s.box(f * 4.29, 0, -7.96, 0.49, 5.6, 0.41, steel)
      s.front(f * 4.29, 0.34, -7.745, 0.48, 0.56, white, stripes)
      s.front(f * 4.29, 1.12, -7.745, 0.105, 3.54, color)
      s.box(f * 6.08, 1.12, -7.99, 2.54, 2.99, 0.16, shade)
      s.front(f * 6.08, 1.21, -7.894, 2.36, 2.8, white, f === 1 ? posters[poster] : map)
      l.glow(f * 4.29, 2.54, -7.69, 1.48, 5.11, color, 0.34)
    }
    const next = code(tx, tz)
    s.box(0, 4.3, -7.96, 9.23, 0.36, 0.53, steel)
    s.front(0, 4.34, -7.68, 9.1, 0.084, stopColors[next])
    s.box(0, 3.72, -7.81, 2.63, 1.33, 0.41, shade)
    s.front(0, 3.77, -7.59, 2.48, 1.24, white, plaques[next])
    // Approaching from the opposite side, name the hall being entered.
    s.box(0, 3.7, -8.16, 2.56, 0.81, 0.3, shade)
    s.front(0, 3.73, -8.32, -1.53, 0.75, white, plaques[stop])
    l.glow(0, 4.22, -7.55, 4.42, 2.57, stopColors[next], 0.31)
    for (const f of sides) {
      s.top(f * 2.7, 0.018, -7.68, 2.5, 0.39, white, strip)
      s.top(f * 2.7, 0.022, -7.39, 2.5, 0.081, stopColors[next])
    }
  } else {
    for (const f of sides) s.front(f * 4, 0, -8.09, 8, 6.8, white, wall)
    if (exit) glass(work, 8.52, 0.04, 4.32, 'lift')
    else if (stop === 0) glass(work, 14.2, 0.27, 4.21, x * z > 0 ? 'ocean' : 'train')
    else if (stop === 5) glass(work, 10, 0.06, 4.68, 'lockers')
    else {
      for (const f of sides) {
        s.front(f * 3.5, 0.51, -8.02, 4.62, 4.62, white, turbine)
        s.box(f * 6.1, 0.02, -7.98, 0.48, 5.8, 0.32, copper)
        for (let i = 0; i < 5; i++) s.box(f * 6.1, 0.43 + i * 1.13, -7.97, 0.59, 0.13, 0.43, lip)
        l.glow(f * 3.5, 2.7, -8, 5.76, 5.76, color, 0.31)
      }
    }
    const y = exit ? 4.39 : 4.84
    s.box(0, y, -7.92, 3.44, 1.63, 0.32, shade)
    s.front(0, y + 0.03, -7.75, 3.24, 1.57, white, plaques[stop])
    for (const f of sides) {
      s.box(f * 5.06, y + 0.66, -7.97, 6.5, 0.24, 0.31, shade)
      s.front(f * 5.06, y + 0.7, -7.803, 6.47, 0.15, color)
    }
    l.glow(0, y + 0.72, -7.7, 6.63, 3.9, color, 0.41)
  }
  // The side plates identify this hall. Over the tunnel,
  // the smaller hanging plate names the next hall along that route.
  for (const f of sides) {
    s.box(f * 7.77, 0, -7.86, 0.42, 6.8, 0.44, steel)
    s.front(f * 7.72, 0.41, -7.63, 0.19, 4.89, color)
    s.front(f * 7.72, 1.6, -7.62, 0.36, 0.52, white, stripes)
    if (open) s.front(f * 6, 4.42, -7.89, 1.97, 0.985, white, plaques[stop])
  }
  s.box(0, 6.12, -7.51, 15.78, 0.44, 0.89, steel)
  s.front(0, 6.47, -7.053, 15.8, 0.09, lip)
  s.top(0, 0.021, -7.04, 15.08, 0.12, color)
}

function hall(work: Work, x: number, z: number) {
  const { s, l } = work,
    stop = code(x, z),
    color = stopColors[stop]
  set(work, { x, z, yaw: 0 })
  for (const u of sides)
    for (const v of sides) {
      s.top(u * 4, 0, v * 4, 8, 8, white, floor)
      s.top(u * 4, 6.8, v * 4, 8, 8, white, lid)
    }
  for (const dir of sides) {
    for (const x1 of [-5, 0, 5]) {
      s.box(x1, 6.38, dir * 4.4, 0.31, 0.38, 7.37, steel)
      s.box(x1, 6.32, dir * 4.4, 0.16, 0.07, 5.12, color)
      l.spill(x1, dir * 4.3, 4.98, 7.01, color, 0.28)
      l.spill(x1, dir * 4.3, 1.06, 5.79, color, 0.19, 0.031)
    }
    s.box(0, 5.92, dir * 4.47, 15.61, 0.37, 0.45, steel)
    s.box(0, 5.85, dir * 4.47, 12.4, 0.09, 0.26, 0xcdfff9)
    s.top(0, 0.014, dir * 4.2, 13, 0.4, white, drain)
    s.top(dir * 4.2, 0.014, 0, 0.4, 13, white, drain)
  }
  // Suspended station halo and its coloured reflection in polished tiles.
  for (let i = 0; i < 24; i++) {
    const ring = (j: number, r: number, y: number): Vec => [
      Math.cos((j * Math.PI) / 12) * r,
      y,
      Math.sin((j * Math.PI) / 12) * r,
    ]
    const strip = (y: number, r: number, w: number, col: number) =>
      s.quad(ring(i, r, y), ring(i + 1, r, y), ring(i + 1, r + w, y), ring(i, r + w, y), col)
    strip(0.019, 2.88, 0.085, color)
    strip(0.019, 3.24, 0.037, lip)
    strip(5.42, 2.49, 0.62, steel)
    strip(5.4, 2.65, 0.21, white)
    s.quad(ring(i, 3.09, 5.41), ring(i + 1, 3.09, 5.41), ring(i + 1, 3.09, 5.72), ring(i, 3.09, 5.72), color)
    if (i % 4 === 0) s.beam(ring(i, 2.8, 5.52), ring(i, 2.8, 6.8), 0.065, ironGrey)
  }
  l.spill(0, 0, 9.6, 9.6, color, 0.23)
  for (const f of sides) {
    const motif = x < 0 ? (z < 0 ? 2 : 0) : z < 0 ? 3 : 1
    roomWall(work, x, z, f, 0, motif)
    roomWall(work, x, z, 0, f, motif)
  }
}

function gallery(work: Work, zone: Channel, center: Center, index: number) {
  const { s, l } = work,
    { water, lamps, glow } = zone
  set(work, center)
  for (const b of [water, lamps, glow]) b.origin(center)
  const tone = index % 2 ? 0x4ed5f6 : 0x9ca5fc
  for (const dir of sides) {
    for (const j of [-3, -1, 1, 3]) {
      s.top(dir * 2, 0, j * 3.5, 4, 7, white, floor)
      s.top(dir * 2, 5.2, j * 3.5, 4, 7, white, lid)
      const z = j * 3.5
      const x = dir * 4.06
      const window = Math.abs(j) === 1 && (j === dir || index % 3 === 0)
      const face = (depth: number, y: number, h: number, width: number, color: number, tile?: typeof floor) => {
        const left = z + (dir * width) / 2,
          right = z - (dir * width) / 2
        s.quad(
          [depth * dir, y, left],
          [depth * dir, y, right],
          [depth * dir, y + h, right],
          [depth * dir, y + h, left],
          color,
          tile
        )
      }
      face(4.09, 0, 5.2, 7, white, wall)
      if (window) {
        face(4.05, 0.58, 2.83, 6.72, white, ocean)
        for (const y of [0.5, 2.96, 3.43]) s.box(x, y, z, 0.17, 0.1, 6.91, steel)
        for (const dz of [-1.56, 0, 1.56]) s.box(x, 0.54, z + dz, 0.17, 2.95, 0.09, steel)
        l.spill(dir * 3.19, z, 5.14, 7.8, tone, 0.37)
      } else {
        face(4.04, 0.24, 0.52, 6.93, white, drain)
        face(4.04, 1.97, 0.33, 6.97, 0x0d3345)
        face(4.02, 2.01, 0.041, 6.97, tone)
        face(4.01, 1.21, 1.51, 1.51, white, turbine)
        l.spill(dir * 3.33, z, 3.75, 6.61, tone, 0.16)
      }
      s.top(dir * 3.49, 0.013, z, 0.62, 7, white, drain)
      s.top(dir * 2.94, 0.014, z, 0.26, 7, white, strip)
      lamps.top(dir * 2.71, 0.021, z, 0.1, 6.93, white)
      lamps.box(dir * 3.96, 1.29, z, 0.077, 0.136, 6.91, white)
      glow.spill(dir * 2.68, z, 2.06, 7.8, white, 0.43)
    }
    // Long service lines and a bevel between wall and soffit.
    for (const n of [0, 1, 2]) {
      const x = dir * (2.44 + n * 0.33),
        y = 4.83 - n * 0.22
      s.beam([x, y, -14], [x, y, 14], 0.13, n === 0 ? copper : steel, 8)
    }
    s.box(dir * 1.22, 5.01, 0, 0.39, 0.19, 28, steel)
    s.box(dir * 1.22, 4.96, 0, 0.096, 0.073, 28, tone)
    for (const z of [-14, -7, 0, 7, 14]) {
      const x = dir * 4.09
      s.box(x, 0, z, 0.32, 3.55, 0.37, steel)
      s.box(x, 0.21, z, 0.39, 0.18, 0.56, lip)
      s.beam([x, 3.24, z], [dir * 2.54, 4.74, z], 0.26, steel)
      s.beam([dir * 3.95, 3.24, z], [dir * 2.49, 4.66, z], 0.074, tone)
      s.box(dir * 1.32, 4.62, z, 2.88, 0.36, 0.37, steel)
      s.box(dir * 1.32, 4.57, z, 2.41, 0.054, 0.21, 0xc0fff8)
      lamps.box(dir * 3.82, 2.28, z, 0.19, 0.83, 0.3, white)
      glow.glow(dir * 3.82, 2.71, z, 2.84, 3.1, white, 0.49)
      glow.spill(dir * 3.04, z, 3.81, 4.67, white, 0.39)
      l.spill(dir * 1.29, z, 3.91, 6.43, 0xacfff2, 0.29)
    }
  }
  // Suspended cable runs help the observer read the length of a gallery.
  for (const x of [-3.47, 3.55]) {
    for (let i = 0; i < 4; i++) {
      const point = (k: number): Vec => [x, 3.61 - (0.4 + 0.12 * i) * 4 * k * (1 - k), -14 + 7 * (i + k)]
      for (let j = 0; j < 5; j++) s.beam(point(j / 5), point((j + 1) / 5), 0.041, shade)
    }
  }
  // A shallow grid lets the valves physically draw water away from a
  // moving group. Keep the 12 galleries in the same four draw calls.
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 56; j++) water.top(((i - 7.5) * 8.04) / 16, 1, (j - 27.5) * 0.5, 8.04 / 16, 0.5, white)
  for (const dir of sides) {
    water.front(0, 0, dir * 14, 8, 1, white)
    s.box(0, 3.17, dir * 13.96, 2.06, 0.54, 0.092, shade)
    for (const f of sides) {
      s.box(f * 0.75, 3.43, dir * 13.96, 0.073, 0.95, 0.083, steel)
      lamps.front(0, 3.21, dir * 13.96 + f * 0.056, 1.94, 0.44, white, danger)
    }
    s.top(0, 0.026, dir * 13.81, 7.99, 0.37, white, drain)
    glow.glow(0, 3.43, dir * 14.055, 4.8, 1.33, white, 0.29)
  }
}

const waveVertex = `
  varying vec3 v;
  varying float rim;
  uniform vec2 guide, last;
  uniform float pressure, time;
  void main(){
    v=(modelMatrix*vec4(position,1.)).xyz;
    rim=0.;
    if(pressure>0.){
      vec2 path=last-guide;
      vec2 point=v.xz-guide;
      float u=clamp(dot(path,point)/max(.001,dot(path,path)),0.,1.);
      float range=length(point-u*path);
      float drift=.08*sin(v.x*6.+time*3.)+.073*cos(v.z*7.-time*2.7);
      float d=range-pressure*2.68+drift;
      rim=(1.-smoothstep(.0,.68,abs(d)))*min(1.,pressure*3.);
      v.y*=smoothstep(-.78,.13,d)+rim*.68;
    }
    gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);
  }`
const waveFragment = `
varying vec3 v;
varying float rim;
uniform float time;
uniform float level;
uniform vec3 signal;
float hash(vec2 p){return fract(sin(dot(mod(p,1000.),vec2(19.76,61.73)))*4321.882);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
void main(){
  vec2 grid=abs(mod(v.xz+22.,44.)-22.);
  vec2 p=grid.x<grid.y?v.xz:v.zx;
  float wall=4.-min(grid.x,grid.y);
  float mouth=max(grid.x,grid.y)-8.;
  float n=noise(p*vec2(2.,6.)+vec2(time*.67,time*.93));
  float m=noise(p*vec2(4.,12.)+vec2(time*.36,-time*1.14));
  float foam=1.-smoothstep(.0,.48,min(mouth,wall)+.27*n);
  float lane=abs(wall+.72*n+.29*m-1.6);
  float shine=1.-smoothstep(.0,.44,lane);
  float streak=.5+.5*sin(p.y*18.+6.*n+2.*time);
  vec3 wet=mix(vec3(.015,.13,.29),vec3(.08,.47,.61),n*.65+.26*m);
  wet+=vec3(.11,.47,.51)*smoothstep(.61,.86,n)*streak;
  wet+=signal*shine*(.4+.55*m);
  wet+=vec3(.55,.95,1.)*foam*(.55+.45*streak);
  // A separate thin sheet at the boundary drains into a grille below
  // the platform. This keeps the flood strictly inside its corridor.
  float edge=smoothstep(.04,.18,level*.55-v.y);
  float runnel=noise(vec2(p.x*24.+n,v.y*6.+time*3.1));
  wet=mix(wet,vec3(.008,.142,.239)+vec3(.07,.46,.54)*runnel*runnel,edge);
  wet=mix(wet,vec3(.094,.208,.341),1.-exp(-.000729*dot(cameraPosition-v,cameraPosition-v)));
  wet=mix(wet, vec3(1.,.51,.045)+vec3(.09,.48,.77)*m, rim);
  gl_FragColor=sRGBTransferEOTF(vec4(wet,clamp(.27+.5*level+.26*shine+.5*foam+.32*rim,.0,.94)));
  #include <colorspace_fragment>
}`

// Each pump has two counter-rotating impellers. Power changes their
// illumination and rotation in the same frame as the corresponding channel.
function impeller(stop: number, side: number) {
  const b = new Batch()
  const point = (turn: number, r: number, z = 0): Vec => [Math.cos(turn) * r, Math.sin(turn) * r, z]
  const hub = (radius: number, y: number, color: number) => {
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8
      b.quad([0, 0, y], point(a, radius, y), point(a + Math.PI / 8, radius, y), [0, 0, y], color)
    }
  }
  hub(1.95, 0, shade)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    b.quad(
      point(a, 0.25, 0.005),
      point(a + 0.12, 1.87, 0.005),
      point(a + 0.43, 1.72, 0.005),
      point(a + 0.24, 0.42, 0.005),
      lip
    )
    b.quad(
      point(a, 0.25, 0.01),
      point(a + 0.12, 1.87, 0.01),
      point(a + 0.19, 1.87, 0.01),
      point(a + 0.06, 0.25, 0.01),
      0x92acbc
    )
    b.quad(
      point(a + 0.12, 1.67, 0.02),
      point(a + 0.12, 1.83, 0.02),
      point(a + 0.37, 1.72, 0.02),
      point(a + 0.35, 1.59, 0.02),
      0x79ffcc
    )
  }
  hub(0.53, 0.03, shade)
  hub(0.42, 0.04, 0x68fdac)
  hub(0.34, 0.05, steel)
  hub(0.14, 0.06, 0xe8ffd2)
  const rotor = new Mesh(b.finish(), new MeshBasicMaterial({ side: DoubleSide, vertexColors: true }))
  const yaw = stop === 1 ? Math.PI / 2 : stop === 2 ? -Math.PI / 2 : 0
  rotor.rotation.order = 'YXZ'
  rotor.rotation.y = yaw
  rotor.position.set(
    -Math.sin(yaw) * 51.96 + Math.cos(yaw) * 3.5 * side,
    2.82,
    -Math.cos(yaw) * 51.96 - Math.sin(yaw) * 3.5 * side
  )
  return { rotor, side, flag: 1 << (stop + 22) }
}

export function metro(scene: Scene) {
  const group = new Group()
  const atlas = new CanvasTexture(metroArt())
  atlas.colorSpace = SRGBColorSpace
  atlas.anisotropy = 2
  const work = { s: new Batch(), l: new Batch(true) }
  const channels = [23, 24, 25, -1].map((bit) => ({
    bit,
    water: new Batch(),
    lamps: new Batch(),
    glow: new Batch(true),
  }))
  for (const x of [-44, 0, 44])
    for (const z of [-44, 0, 44]) {
      hall(work, x, z)
      if (z < 44) gallery(work, channels[x < 0 ? 0 : x > 0 ? 1 : 3], { x, z: z + 22, yaw: 0 }, (x + z) / 44)
      if (x < 44) gallery(work, channels[z < 0 ? 2 : 3], { x: x + 22, z, yaw: Math.PI / 2 }, (x + z) / 44)
    }
  function bake(batch: Batch, glow = false) {
    const mat = new MeshBasicMaterial({ map: atlas, vertexColors: true, side: DoubleSide })
    if (glow) {
      mat.transparent = true
      mat.blending = AdditiveBlending
      mat.depthWrite = false
      mat.forceSinglePass = true
    }
    const obj = new Mesh(batch.finish(), mat)
    obj.renderOrder = glow ? 1 : 0
    group.add(obj)
    return mat
  }
  bake(work.s)
  const ambient = bake(work.l, true)
  const tracks = channels.map(({ water, lamps, glow, bit }) => {
    const leds = bake(lamps),
      bloom = bake(glow, true)
    const uniforms = {
      guide: { value: new Vector2() },
      last: { value: new Vector2() },
      pressure: { value: 0 },
      time: { value: 0 },
      level: { value: 0 },
      signal: { value: leds.color },
    }
    const mat = new ShaderMaterial({
      uniforms,
      vertexShader: waveVertex,
      fragmentShader: waveFragment,
      transparent: true,
      side: DoubleSide,
      depthWrite: false,
    })
    mat.forceSinglePass = true
    const flood = new Mesh(water.finish(), mat)
    flood.renderOrder = 2
    group.add(flood)
    return { flood, leds, bloom, uniforms, bit }
  })
  const fans = [1, 2, 3].flatMap((stop) => sides.map((side) => impeller(stop, side)))
  for (const f of fans) group.add(f.rotor)
  const rand = rng(4207)
  const flecks: number[] = []
  for (let k = 0; k < 1100; k++) {
    const x = ((k % 3) - 1) * 44 + rand() * 7.68 - 3.84,
      z = rand() * 102 - 51,
      h = rand() * 4.18
    flecks.push(...(k % 2 ? [x, h, z] : [z, h, x]))
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(flecks, 3))
  const motes = new Points(
    geo,
    new PointsMaterial({
      color: 0x63ffe1,
      transparent: true,
      size: 0.039,
      opacity: 0.7,
      depthWrite: false,
      blending: AdditiveBlending,
    })
  )
  group.add(motes)
  scene.add(group)
  return {
    update(time: number, tide: number, power = 0, g?: import('./tide').Tide) {
      const remaining = g ? g.airPocket - g.p.clock : 0
      const pressure = Math.max(0, Math.min(1, (4.5 - remaining) / 0.28, remaining / 0.41))
      for (const { rotor, side, flag } of fans) {
        const running = !!(power & flag)
        rotor.rotation.z = running ? side * time * 2.7 : side * 0.19
        rotor.material.color.setHex(running ? 0xafffec : 0xb6a6af)
      }
      const pulse = 0.5 + 0.5 * Math.sin(time * 5.23)
      ambient.opacity = 0.85 + 0.09 * Math.sin(time * 2.12)
      motes.position.y = 0.17 * Math.sin(time * 0.6)
      motes.material.opacity = 0.52 + 0.26 * Math.cos(time * 0.91)
      for (const { flood, leds, bloom, uniforms, bit } of tracks) {
        const pumped = bit >= 0 && !!(power & (1 << bit))
        const alert = !pumped && tide > 0.4
        flood.visible = !pumped && tide > 0.018
        flood.scale.y = 0.55 * tide
        uniforms.pressure.value = pressure
        if (pressure && g) {
          uniforms.guide.value.set(g.p.x, g.p.z)
          const end = g.tail ?? g.p
          uniforms.last.value.set(end.x, end.z)
        }
        uniforms.time.value = time
        uniforms.level.value = tide
        leds.color.setHex(pumped ? 0x47ff81 : alert ? 0xff263c : 0x43ccff)
        bloom.color.copy(leds.color)
        bloom.opacity = alert ? 0.74 + 0.26 * pulse : 0.69
      }
    },
    dispose() {
      group.removeFromParent()
      for (const obj of group.children)
        if (obj instanceof Mesh || obj instanceof Points) {
          obj.geometry.dispose()
          obj.material.dispose()
        }
      atlas.dispose()
    },
  }
}
