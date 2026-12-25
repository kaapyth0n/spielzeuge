import type { Finale } from './finale'
import * as T from 'three'
import atlas from './atlas.json'
import wind from './wind.json'
import { lens } from './road/lens'
import { viaduct, roadFrame } from './road/viaduct'
import { half } from './road/viaduct-course'
import { fixtures } from './road/ramps'
import { chordWindow, grace, perfectWindow, type Foe, type Hero, type Ride, type RideEvent, type Thing } from './ride'

// A real 3D highway with hand-drawn riders on it. Every rider is a flat cel
// that stands on the banked road and faces the camera; everything that glows
// (lamps, sparks, waves, beams) is real light in the scene, so both end up in
// the same bloom.
type Sheet = { w: number; h: number; frames: (number[] | null)[] }
const sheets = atlas as unknown as Record<string, Sheet>
export const RIDERS = ['ride-vega', 'ride-ruslan', 'ride-kira'].map((n) => (sheets[n] ? n : 'ride-vega'))
const tint = [0xffffff, 0xb9ffb0, 0xffe08a]
const X = new T.Vector3(1, 0, 0)

const textures = new Map<string, Promise<T.Texture>>()
function load(name: string) {
  let t = textures.get(name)
  if (!t) {
    const slow = new Promise<never>((_, fail) => setTimeout(() => fail(new Error('slow art: ' + name)), 25_000))
    t = Promise.race([new T.TextureLoader().loadAsync(`/on-air/art/${name}.webp`), slow]).then((map) => {
      map.colorSpace = name.endsWith('-wind') ? T.NoColorSpace : T.SRGBColorSpace
      map.anisotropy = 4
      map.generateMipmaps = true
      return map
    })
    // The next ride tries again.
    t.catch(() => textures.delete(name))
    textures.set(name, t)
  }
  return t
}
const drawings = () => {
  const names = [...new Set([...RIDERS, 'ride-gang', 'ride-iskra', 'ride-kai', 'ride-fall', 'ride-still', 'ride-jammer', 'fx-boom'])]
  return [...names, ...names.flatMap((n) => windName(n) ?? [])]
}
export const loadRideArt = () => Promise.all(drawings().map(load))

function falloff(kind: 'soft' | 'ring' | 'bar') {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')!
  if (kind === 'bar') {
    const s = g.createLinearGradient(0, 0, 0, 128)
    s.addColorStop(0, 'rgba(255,255,255,0)')
    s.addColorStop(0.72, 'rgba(255,255,255,.34)')
    s.addColorStop(0.93, 'rgba(255,255,255,1)')
    s.addColorStop(1, 'rgba(255,255,255,.5)')
    g.fillStyle = s
  } else {
    const s = g.createRadialGradient(64, 64, 0, 64, 64, 64)
    if (kind === 'soft') {
      s.addColorStop(0, 'rgba(255,255,255,1)')
      s.addColorStop(0.24, 'rgba(255,255,255,.52)')
      s.addColorStop(0.6, 'rgba(255,255,255,.12)')
    } else {
      s.addColorStop(0.7, 'rgba(255,255,255,0)')
      s.addColorStop(0.87, 'rgba(255,255,255,1)')
    }
    s.addColorStop(1, 'rgba(255,255,255,0)')
    g.fillStyle = s
  }
  g.fillRect(0, 0, 128, 128)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  return map
}
function noteShape() {
  const c = document.createElement('canvas')
  c.width = c.height = 96
  const g = c.getContext('2d')!
  g.strokeStyle = g.fillStyle = '#fff'
  g.lineWidth = 7
  g.beginPath()
  g.ellipse(33, 70, 13, 10, -0.4, 0, 7)
  g.ellipse(69, 61, 13, 10, -0.4, 0, 7)
  g.fill()
  g.beginPath()
  g.moveTo(43, 68)
  g.lineTo(43, 24)
  g.lineTo(79, 15)
  g.lineTo(79, 59)
  g.stroke()
  g.lineWidth = 14
  g.beginPath()
  g.moveTo(43, 30)
  g.lineTo(79, 21)
  g.stroke()
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  return map
}

// One drawn figure. The geometry's origin is the point that touches the road.
class Cel {
  readonly mesh: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>
  private readonly uv: T.BufferAttribute
  private readonly at: T.BufferAttribute
  protected readonly sheet: Sheet
  // The last of the three angles of a rider.
  drawn = 0
  private last = ''
  constructor(name: string, map: T.Texture, color = 0xffffff) {
    this.sheet = sheets[name]
    const geo = new T.BufferGeometry()
    this.at = new T.BufferAttribute(new Float32Array(12), 3)
    this.uv = new T.BufferAttribute(new Float32Array(8), 2)
    geo.setAttribute('position', this.at)
    geo.setAttribute('uv', this.uv)
    geo.setIndex([0, 1, 2, 0, 2, 3])
    this.mesh = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({ map, color, transparent: true, alphaTest: 0.04, side: T.DoubleSide, fog: false })
    )
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = 6
  }
  // `more` pixels around the drawing are for a shader that needs them.
  frame(index: number, flip: boolean, metres: number, more = 0) {
    const key = index + (flip ? 'f' : '') + metres
    if (key === this.last) return
    this.last = key
    const f = this.sheet.frames[index] ?? this.sheet.frames[0]!
    const [x, y, w, h, foot] = f
    const m = flip ? -metres : metres
    const l = (-foot - more) * m,
      r = (w - foot + more) * m,
      t = (h + more) * metres
    this.at.array.set([l, 0, 0, r, 0, 0, r, t, 0, l, t, 0])
    this.at.needsUpdate = true
    const { w: W, h: H } = this.sheet
    const u0 = (x - more) / W,
      u1 = (x + w + more) / W,
      v0 = 1 - (y + h) / H,
      v1 = 1 - (y - more) / H
    this.uv.array.set([u0, v0, u1, v0, u1, v1, u0, v1])
    this.uv.needsUpdate = true
  }
  dispose() {
    this.mesh.removeFromParent()
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
  }
}

// What the wind and the road do to a rider. The sheets hold one drawing per
// pose; `scripts/on-air-wind.py` marked the hair, the coat and the tyre on them.
// The shader lifts the hair off and waves it, rolls the tread, shakes the
// sleeves and lets the rider bob on the springs.
type Marks = { roots: number[][]; split?: number; tyre?: number[] }
const marked = wind as unknown as Record<string, Marks[]>
const windName = (name: string) => (marked[name]?.some((f) => f.roots.length) ? name + '-wind' : undefined)
// Hair may swing out of its frame: so many pixels are added around it.
const room = 30
const gust = /* glsl */ `
uniform sampler2D windMap;
uniform vec2 sheet;
uniform vec4 box;
uniform vec3 roots[2];
uniform float split, hairy, flames;
uniform vec4 tyre;
// Phase of the wind, its strength, sideways pull, phase of the wheel.
uniform vec4 blow;
uniform vec2 bob;
vec4 cut(sampler2D m, vec2 p) {
  vec2 q = step(box.xy, p) * step(p, box.zw);
  return texture2D(m, vec2(p.x, sheet.y - p.y) / sheet) * q.x * q.y;
}
// Where a flying strand at p comes from.
vec2 strand(vec2 p, vec3 root) {
  vec2 a = p - root.xy;
  float d = length(a), u = d / root.z;
  // The whole mane swings like a flag, the tips later than the root.
  float swing = (0.3 * sin(blow.x * 0.62 - u * 2.1) + 0.16 * sin(blow.x * 1.07 - u * 3.0)) * blow.y * smoothstep(0.1, 0.9, u);
  a = mat2(cos(swing), -sin(swing), sin(swing), cos(swing)) * a;
  p = root.xy + a;
  vec2 n = vec2(-a.y, a.x) / max(d, 1.0);
  float w = smoothstep(0.08, 1.05, u);
  float turn = atan(a.y, a.x);
  float s = sin(u * 5.4 - blow.x) + 0.55 * sin(u * 9.7 - blow.x * 1.73 + turn * 3.0) + 0.3 * sin(u * 17.0 - blow.x * 2.6 + turn * 7.0);
  float pull = blow.z * w * w * root.z;
  return p - n * s * w * blow.y * root.z * 0.1 - vec2(pull, 0.0) - a * w * (0.07 + 0.05 * sin(blow.x * 1.31)) * blow.y;
}
vec4 rider(vec2 uv) {
  vec2 p = vec2(uv.x, 1.0 - uv.y) * sheet;
  float high = (box.w - p.y) / (box.w - box.y);
  // The springs: the wheel stays on the road, the shoulders move.
  p.y -= bob.x * smoothstep(0.3, 0.75, high);
  p.x -= bob.y * smoothstep(0.4, 1.0, high);
  vec2 hair = p;
  // Sleeves and trouser legs ripple.
  p.x += sin(p.y * 0.21 + blow.x * 1.9) * blow.y * 0.9 * smoothstep(0.42, 0.55, high) * smoothstep(0.98, 0.8, high);
  vec2 axis = tyre.xy - tyre.zw;
  float tall = max(length(axis), 1.0);
  axis /= tall;
  vec2 b = p - tyre.zw;
  float along = dot(b, axis), across = abs(b.x * axis.y - b.y * axis.x);
  if (flames > 0.5 && across > 44.0 && high < 0.3) {
    float f = 0.3 - high;
    p.y = box.w - (box.w - box.y) * (0.3 - f / (0.94 + 0.2 * sin(blow.x * 3.1 + p.x * 0.05)));
    p.x += sin(p.y * 0.3 - blow.x * 4.0) * f * 14.0;
  }
  vec4 c = cut(map, p);
  if (tall > 2.0) {
    // The tread runs upwards. Two copies fade into each other, so the
    // pattern never jumps.
    float on = smoothstep(33.0, 26.0, across) * smoothstep(0.0, 16.0, along) * smoothstep(tall, tall - 12.0, along);
    if (on > 0.0) {
      float reach = 34.0, f = fract(blow.w), g = fract(blow.w + 0.5);
      float left = tall - 5.0 - along;
      vec4 one = cut(map, p + axis * min(left, reach * f)), two = cut(map, p + axis * min(left, reach * g));
      vec4 roll = mix(one, two, abs(1.0 - 2.0 * f));
      roll.rgb *= 1.0 + 0.22 * sin((along + blow.w * reach) * 0.37);
      c = mix(c, roll, on * step(0.5, c.a));
    }
  }
  if (hairy > 0.5) {
    vec2 m = cut(windMap, p).rg;
    c.rgb *= 1.0 - 0.62 * m.r;
    c.a *= mix(1.0, m.g, step(box.x, p.x) * step(p.x, box.z) * step(box.y, p.y));
    vec3 root = split > 0.0 && hair.y > split ? roots[1] : roots[0];
    vec2 q = strand(hair, root);
    vec4 h = cut(map, q);
    h.a *= cut(windMap, q).r;
    float a = h.a + c.a * (1.0 - h.a);
    c = vec4((h.rgb * h.a + c.rgb * c.a * (1.0 - h.a)) / max(a, 0.001), a);
  }
  return c;
}
`
class Rider extends Cel {
  private readonly u
  private readonly name: string
  private phase = Math.random() * 60
  private wheel = 0
  private pull = 0
  private speed = 0
  constructor(name: string, maps: Map<string, T.Texture>, color?: number) {
    super(name, maps.get(name)!, color)
    this.name = name
    const { w, h } = sheets[name]
    const map = windName(name)
    const u = (this.u = {
      windMap: { value: map ? maps.get(map)! : null },
      sheet: { value: new T.Vector2(w, h) },
      box: { value: new T.Vector4() },
      roots: { value: [new T.Vector3(0, 0, 1), new T.Vector3(0, 0, 1)] },
      split: { value: 0 },
      hairy: { value: map ? 1 : 0 },
      flames: { value: 0 },
      tyre: { value: new T.Vector4() },
      blow: { value: new T.Vector4() },
      bob: { value: new T.Vector2() },
    })
    this.mesh.material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, u)
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <map_pars_fragment>', '#include <map_pars_fragment>\n' + gust)
        .replace('#include <map_fragment>', 'diffuseColor *= rider(vMapUv);')
    }
  }
  frame(index: number, flip: boolean, metres: number) {
    super.frame(index, flip, metres, room)
    const [x, y, w, h] = this.sheet.frames[index] ?? this.sheet.frames[0]!
    const m = marked[this.name][index]
    this.u.box.value.set(x, y, x + w, y + h)
    this.u.flames.value = this.name.startsWith('ride-') && RIDERS.includes(this.name) && index === 3 ? 1 : 0
    this.u.split.value = m.split ?? 0
    m.roots.forEach((r, i) => this.u.roots.value[i].fromArray(r))
    if (m.tyre) this.u.tyre.value.fromArray(m.tyre)
    else this.u.tyre.value.set(0, 0, 0, 0)
    this.flip = flip ? -1 : 1
  }
  private flip = 1
  // Speed in the units of the rules (1 is cruising), sideways speed on the
  // road, `rough` for a hard ride. `dt` counts in sixtieths of a second.
  move(dt: number, v: number, vx: number, rough: number, calm: boolean) {
    this.speed += (v - this.speed) * Math.min(1, dt * 0.08)
    const s = Math.max(0, this.speed)
    this.phase += dt * (0.16 + 0.3 * s)
    this.wheel += dt * (0.02 + 0.105 * s)
    // Hair trails behind a swerve and overshoots a little.
    this.pull += (T.MathUtils.clamp(-vx * 8, -0.26, 0.26) - this.pull) * Math.min(1, dt * 0.09)
    const force = Math.min(1.5, 0.35 + 0.6 * s) * (calm ? 0.45 : 1)
    this.u.blow.value.set(this.phase, force, this.pull * this.flip * (calm ? 0.5 : 1), this.wheel)
    const t = this.phase
    const shake = calm ? 0 : Math.min(1.4, s) * (0.6 + rough)
    this.u.bob.value.set(
      (Math.sin(t * 0.61) * 1.5 + Math.sin(t * 1.37) * 0.9 + Math.sin(t * 5.1) * 0.35) * shake,
      (Math.sin(t * 0.43) * 1.1 + Math.sin(t * 4.3) * 0.25) * shake
    )
  }
}

// A pool of glowing quads. Rebuilt every frame in one draw call.
class Glow {
  readonly mesh: T.InstancedMesh<T.PlaneGeometry, T.MeshBasicMaterial>
  private readonly m = new T.Matrix4()
  private readonly c = new T.Color()
  constructor(scene: T.Scene, map: T.Texture, max: number, additive = true) {
    this.mesh = new T.InstancedMesh(
      new T.PlaneGeometry(),
      new T.MeshBasicMaterial({
        map,
        transparent: true,
        depthWrite: false,
        fog: false,
        side: T.DoubleSide,
        blending: additive ? T.AdditiveBlending : T.NormalBlending,
      }),
      max
    )
    this.mesh.frustumCulled = false
    this.mesh.renderOrder = additive ? 7 : 4
    this.mesh.count = 0
    this.mesh.setColorAt(0, this.c.set(0))
    scene.add(this.mesh)
  }
  clear() {
    this.mesh.count = 0
  }
  // Position, orientation and size; the colour carries the brightness.
  add(p: T.Vector3, q: T.Quaternion, w: number, h: number, color: number, gain: number) {
    if (this.mesh.count >= this.mesh.instanceMatrix.count || gain <= 0.003) return
    this.m.compose(p, q, scale.set(w, h, 1))
    this.mesh.setMatrixAt(this.mesh.count, this.m)
    this.mesh.setColorAt(this.mesh.count++, this.c.setHex(color).multiplyScalar(gain))
  }
  finish() {
    this.mesh.instanceMatrix.needsUpdate = true
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true
  }
  dispose() {
    this.mesh.removeFromParent()
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
    this.mesh.dispose()
  }
}
const scale = new T.Vector3()

type Spark = { p: T.Vector3; v: T.Vector3; life: number; max: number; size: number; color: number }
type Boom = { cel: Cel; s: number; x: number; h: number; v: number; age: number; size: number; hold?: boolean }
type Ring = { s: number; x: number; v: number; age: number; color: number; size: number; h?: number }

// A blow that is about to land, in the picture of one rider. `left` runs
// from 1 to 0; `hot` marks the ticks in which a dodge is perfect.
// The circles meet on the beat. `key` is the button that belongs to it.
export type Mark = { x: number; y: number; size: number; left: number; hot: boolean; key?: 'A' }
// The lightning of a Solo, from the guitar to whoever it hits.
type Bolt = { hero: number; s: number; x: number; h: number; v: number; age: number; hit: boolean }

export async function createRideView(ride: Ride, options: { low?: boolean } = {}) {
  const maps = new Map(await Promise.all(drawings().map(async (n) => [n, await load(n)] as const)))
  const { race } = ride
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const compact = window.innerWidth < 900 || (navigator.hardwareConcurrency || 6) < 5
  const low = options.low ?? compact
  const canvas = document.createElement('canvas')
  const renderer = new T.WebGLRenderer({ canvas, antialias: !low, powerPreference: 'high-performance' })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(58, 16 / 9, 0.12, 650)
  const grade = lens(renderer, low ? 0 : 4)
  const world = viaduct(race, scene, low)
  const ramps = fixtures(scene, race)

  const soft = falloff('soft'),
    ringMap = falloff('ring'),
    barMap = falloff('bar'),
    noteMap = noteShape()
  const shade = new Glow(scene, soft, 48, false)
  const glow = new Glow(scene, soft, 520)
  const rings = new Glow(scene, ringMap, 40)
  const bars = new Glow(scene, barMap, 96)
  const notes = new Glow(scene, noteMap, 80)
  const cels = new Map<string, Cel>()
  const sparks: Spark[] = []
  const booms: Boom[] = []
  const waves: Ring[] = []
  const bolts: Bolt[] = []
  // 1 on every beat of the song, fading until the next one.
  let beat = 0
  const flat = new T.Quaternion()
  const face = new T.Quaternion()
  const point = new T.Vector3(),
    aim = new T.Vector3(),
    eye = new T.Vector3(),
    up = new T.Vector3()
  const turn = new T.Quaternion()
  const rig = race.cars.map(() => ({ x: 0, y: 2.3, roll: 0, back: 5.4, fov: 58, kick: 0, set: false }))
  let shake = 0
  let clock = 0

  // Station, offset and height to world space.
  function spot(out: T.Vector3, s: number, x: number, h: number) {
    return out.set(x * half, h, 0).applyMatrix4(roadFrame(race, s))
  }
  function figure(key: string, name: string, color?: number) {
    let cel = cels.get(key)
    if (!cel) {
      cel = marked[name] ? new Rider(name, maps, color) : new Cel(name, maps.get(name)!, color)
      cels.set(key, cel)
      scene.add(cel.mesh)
    }
    cel.mesh.visible = true
    return cel
  }
  function blown(key: string, dt: number, v: number, vx: number, rough: number) {
    const cel = cels.get(key)
    if (cel instanceof Rider) cel.move(dt, v, vx, rough, reduced)
  }
  function stand(cel: Cel, s: number, x: number, h: number, tilt: number) {
    spot(cel.mesh.position, s, x, h)
    cel.mesh.quaternion.copy(face)
    // A back right in front of the lens would cover the road, so whoever
    // drives past the camera melts away.
    // In the last picture of a duel she stands there on purpose.
    const near = ride.finale?.man ? 1.2 : 2.6
    cel.mesh.material.opacity = T.MathUtils.smoothstep(cel.mesh.position.distanceTo(camera.position), near, near + 1.8)
    if (tilt) cel.mesh.rotateZ(tilt)
  }
  function lying(s: number) {
    flat.setFromRotationMatrix(roadFrame(race, s)).multiply(turn.setFromAxisAngle(X, -Math.PI / 2))
    return flat
  }
  function burst(s: number, x: number, h: number, v: number, n: number, color: number, power = 1) {
    if (reduced) n = Math.ceil(n / 3)
    for (let i = 0; i < n && sparks.length < 260; i++) {
      const p = spot(new T.Vector3(), s, x, h)
      const a = Math.random() * 6.283,
        f = (0.03 + Math.random() * 0.1) * power
      sparks.push({
        p,
        v: new T.Vector3(Math.cos(a) * f, 0.03 + Math.random() * 0.1 * power, -v * 0.86 + Math.sin(a) * f),
        life: 0,
        max: 16 + Math.random() * 26,
        size: 0.05 + Math.random() * 0.12,
        color,
      })
    }
  }
  // `hold`: the fire stays with what is burning.
  function boom(s: number, x: number, h: number, v: number, size: number, hold = false) {
    const cel = new Cel('fx-boom', maps.get('fx-boom')!)
    cel.mesh.renderOrder = 8
    scene.add(cel.mesh)
    booms.push({ cel, s, x, h, v, age: 0, size, hold })
  }

  // The rules only say what happened. Everything here is decoration.
  function react(events: RideEvent[]) {
    for (const e of events) {
      const h = ride.heroes[e.hero]
      const v = h?.v ?? 1
      if (e.type === 'perfect') {
        waves.push({ s: h.s, x: h.x, v, age: 0, color: 0x6ff7ff, size: 7 })
        burst((h.s + e.s) / 2, (h.x + e.x) / 2, 1, v, 22, 0x8ffbff, 1.2)
        rig[h.id].kick = 1
      } else if (e.type === 'hurt') {
        shake = 1
        burst(h.s, h.x, 1, v, 18, 0xffb04a)
      } else if (e.type === 'ram' || e.type === 'touch') {
        shake = Math.max(shake, 0.5)
        burst(e.s, e.x, 0.8, v, 20, 0xffc36b, 1.3)
        waves.push({ s: e.s, x: e.x, v, age: 0, color: 0xffb65c, size: 4 })
      } else if (e.type === 'clank') burst(e.s, e.x, 0.8, v, 9, 0xfff0b0)
      else if (e.type === 'kill') {
        shake = Math.max(shake, 0.72)
        boom(e.s + 0.4, e.x, 0, v * 0.72, 1)
        burst(e.s, e.x, 0.9, v, 34, 0xff8a3c, 1.7)
      } else if (e.type === 'smash') {
        shake = Math.max(shake, 0.7)
        boom(e.s, e.x, -0.2, v * 0.5, 0.72)
        burst(e.s, e.x, 0.6, v, 26, 0xffa24a, 1.4)
      } else if (e.type === 'solo') {
        waves.push({ s: h.s, x: h.x, v, age: 0, color: 0xff4fd0, size: 16 }, { s: h.s, x: h.x, v, age: -7, color: 0xffd04f, size: 16 })
        rig[h.id].kick = 1.6
      } else if (e.type === 'chord') {
        rig[h.id].kick = Math.max(rig[h.id].kick, 0.8)
        waves.push({ s: h.s, x: h.x, v, age: 0, color: 0xff4fd0, size: 9 })
        bolts.push({ hero: h.id, s: e.s, x: e.x, h: e.id ? 1 : 1.6, v, age: 0, hit: !!e.id })
        if (e.id) {
          shake = Math.max(shake, 0.4)
          burst(e.s, e.x, 1, v, 14, 0xff9be8, 1.1)
          waves.push({ s: e.s, x: e.x, v, age: 0, color: 0xffffff, size: 6 })
        }
      } else if (e.type === 'ring') {
        // Through the amplifier: three rings run ahead of the rider.
        rig[h.id].kick = 1.8
        burst(h.s + 1, h.x, h.flight + 1, v, 44, 0xffd23f, 1.8)
        for (const [i, color] of [0xffd23f, 0xff4fd0, 0x59f2ff].entries())
          waves.push({ s: h.s + 2 + i * 3, x: e.x, v: v * 1.12, age: -i * 5, color, size: 12, h: h.flight + 0.9 })
      } else if (e.type === 'final') {
        shake = 1.2
        burst(e.s, e.x, 1, v, e.id === 'kai' ? 46 : 16, e.id === 'kai' ? 0xfff0c8 : 0xff8ad8, 1.7)
        for (const [i, color] of [0xffffff, 0xff4fd0].entries()) waves.push({ s: e.s, x: e.x, v, age: -i * 4, color, size: 12 })
      } else if (e.type === 'blast' && e.id === 'iskra') {
        waves.push({ s: e.s, x: e.x, v, age: 0, color: 0xff8ad8, size: 6 })
        burst(e.s, e.x, 1.4, v, 10, 0xffb0e4, 0.8)
      } else if (e.type === 'blast') {
        // One loudspeaker after the other, left and right in turn.
        const x = e.x + (e.power! % 2 ? -0.1 : 0.1)
        shake = Math.max(shake, 0.7)
        boom(e.s - 0.2, x, -0.1, v, 0.42, true)
        burst(e.s, x, 0.6, v, 30, 0x7de9ff, 1.5)
        waves.push({ s: e.s, x, v, age: 0, color: e.power! % 2 ? 0xff40bd : 0x59f2ff, size: 6 })
      } else if (e.type === 'fall') {
        shake = 1.4
        // Behind him, so that one sees him fly.
        boom(e.s + 2.5, e.x, -0.1, v, 0.95, true)
        boom(e.s + 2, e.x - 0.16, 0.4, v, 0.5, true)
        burst(e.s, e.x, 0.9, v, 70, 0xffa24a, 2.2)
        for (const [i, color] of [0xff4fd0, 0x59f2ff].entries()) waves.push({ s: e.s + 2, x: e.x, v, age: -i * 6, color, size: 13 })
      } else if (e.type === 'boost') rig[h.id].kick = Math.max(rig[h.id].kick, 0.7)
      else if (e.type === 'shot') {
        burst(e.s, e.x, 0.1, v, 14, 0xff4a4a)
        waves.push({ s: e.s, x: e.x, v: 0.2, age: 0, color: 0xff3b4e, size: 3 })
      } else if (e.type === 'land') {
        shake = Math.max(shake, 0.45)
        burst(h.s, h.x, 0.05, v, 16, 0xfff0c8)
      } else if (e.type === 'phase') {
        shake = 1
        waves.push({ s: e.s, x: e.x, v: 1, age: 0, color: 0xff38b4, size: 20 }, { s: e.s, x: e.x, v: 1, age: -9, color: 0xff38b4, size: 20 })
      } else if (e.type === 'clear') {
        const l = ride.heroes[0]
        waves.push({ s: l.s, x: l.x, v: l.v, age: 0, color: 0xff4fd0, size: 18 }, { s: l.s, x: l.x, v: l.v, age: -8, color: 0x59f2ff, size: 18 })
      } else if (e.type === 'note') burst(e.s + 1, e.x, 0.9, v, 3, 0x9dfff0, 0.5)
    }
  }

  function leanFrame(cel: Cel, lean: number, top = 2): [number, boolean, number] {
    // Three drawn angles, and a small rotation in between to join them. A stick
    // can hold any angle, so near a border the last drawing stays.
    const a = Math.abs(lean),
      flip = lean < 0
    const stay = (border: number, index: number) => border + (cel.drawn < index ? 0.05 : -0.05)
    const index = a < stay(0.22, 1) ? 0 : a < stay(0.7, 2) || top < 2 ? 1 : 2
    cel.drawn = index
    const drawn = [0, 0.42, 0.95][index]
    return [index, flip, -Math.sign(lean) * (a - drawn) * 0.36]
  }
  const rider = 2.02 / 401
  function hero(h: Hero) {
    const cel = figure('h' + h.id, RIDERS[h.id], RIDERS[h.id] === 'ride-vega' ? tint[h.id] : 0xffffff)
    let [index, flip, tilt] = leanFrame(cel, h.lean)
    if (h.down) {
      index = 5
      tilt = Math.min(1.25, h.lying * 0.03)
    } else if (h.hit > 8) {
      index = 5
      tilt = Math.sin(h.hit * 0.5) * 0.13
    } else if (h.air) {
      index = 4
      tilt = -h.vx * 6
    } else if (h.boost && index === 0) index = 3
    // Protected after a hit: blink instead of a mysterious immunity.
    cel.mesh.visible = !(h.safe > 0 && h.hurts && !h.down && h.safe % 8 < 3)
    cel.frame(index, flip, rider)
    cel.mesh.material.color.setHex(RIDERS[h.id] === 'ride-vega' ? tint[h.id] : 0xffffff)
    if (h.solo) cel.mesh.material.color.setRGB(1.25, 1.02 + 0.2 * Math.sin(clock * 0.4), 1.3)
    stand(cel, h.s, h.x, h.flight, tilt)
    lamps(h.s, h.x, h.flight, h.v, h.boost ? 1.2 : 0.8, 0xff3d2e, h.dodge > 0 ? 0x7ff6ff : 0)
    if (h.boost && !h.down) {
      const hot = h.solo ? 0xff5cd6 : 0x4be9ff
      for (const side of [-1, 1])
        for (let i = 0; i < 4; i++)
          glow.add(
            spot(point, h.s - 0.2 - i * 0.34 - Math.random() * 0.2, h.x + side * 0.055, h.flight + 0.42),
            face,
            0.62 - i * 0.1,
            0.5 - i * 0.08,
            hot,
            1.1 - i * 0.22
          )
    }
    if (h.dodge > 0) {
      // Afterimages of the hop.
      for (let i = 1; i < 4; i++)
        glow.add(spot(point, h.s - i * 0.3, h.x - h.dodgeDir * i * 0.05, h.flight + 1), face, 1.5, 2.3, 0x3de0ff, 0.17 / i)
    }
    if (h.solo) glow.add(spot(point, h.s - 0.4, h.x, h.flight + 1), face, 4.6, 4.6, 0xff45c8, 0.34 + 0.1 * Math.sin(clock * 0.31))
  }
  function lamps(s: number, x: number, h: number, v: number, gain: number, tail: number, aura = 0) {
    const q = lying(s)
    shade.add(spot(point, s, x, 0.03), q, 1.5, 3.1, 0x05020f, 0.95)
    glow.add(spot(point, s + 5.4, x, 0.05), q, 3, 9, 0xffe9c0, 0.42 * gain)
    glow.add(spot(point, s - 0.9, x, 0.05), q, 1.3, 2.6 + v, tail, 0.5 * gain)
    glow.add(spot(point, s - 0.1, x, h + 0.92), face, 0.95, 0.5, tail, 0.55 * gain)
    if (aura) glow.add(spot(point, s - 0.2, x, h + 1), face, 3.1, 3.1, aura, 0.34)
  }

  // Kai and his motorcycle after the fall, each on its own way along the road.
  function wreck(end: Finale) {
    const { man, bike } = end
    if (!man || !bike) return
    const size = 0.0042
    const slide = 1 - end.calm
    const low = figure('bike', 'ride-fall')
    low.frame(bike.pose === 2 ? 5 : 4, false, size * 1.12)
    stand(low, bike.s, bike.x, bike.h, bike.turn)
    shade.add(spot(point, bike.s, bike.x, 0.03), lying(bike.s), 3, 3, 0x05020f, 0.95)
    glow.add(spot(point, bike.s - 0.2, bike.x, bike.h + 0.9), face, 1.1, 0.6, 0xff7a1e, 0.5 + 0.3 * Math.sin(clock * 0.7) * slide)
    const him = figure('man', 'ride-fall')
    him.frame(man.pose, end.lean > 0, size)
    // The burning machine and the morning stand behind him.
    glow.add(spot(point, man.s + 0.7, man.x, 0.95), face, 4.6, 3.6, 0xff4f8e, 0.42 * end.calm)
    glow.add(spot(point, man.s, man.x, 0.05), lying(man.s), 5, 3.4, 0xffd9b0, 0.3 * end.calm)
    stand(him, man.s, man.x, man.h, man.turn)
    shade.add(spot(point, man.s, man.x, 0.03), lying(man.s), 2.4 - Math.min(1, man.h), 1.7, 0x05020f, 0.95)
    // Steel on asphalt, as long as anything moves.
    if (slide > 0.06 && end.flow) {
      if (bike.h < 0.1) burst(bike.s - 0.3, bike.x + (Math.random() - 0.5) * 0.12, 0.08, 0.5 * slide, Math.ceil(5 * slide * end.flow), 0xffb04a, 0.9 * slide + 0.2)
      if (man.pose === 1) burst(man.s - 0.2, man.x - 0.08, 0.05, 0.4 * slide, 1, 0xffe0a0, 0.5)
    }
    // Smoke rises from the torn loudspeakers.
    for (let i = 0; i < 7; i++) {
      const k = (((clock * 0.011 + i / 7) % 1) + 1) % 1
      const x = bike.x + (i % 2 ? 0.1 : -0.12) + 0.05 * Math.sin(k * 5 + i)
      shade.add(spot(point, bike.s + 0.2, x, bike.h + 0.7 + k * 2.6), face, 0.5 + k * 1.7, 0.5 + k * 1.7, 0x6a5f86, 0.34 * Math.sin(k * Math.PI) * end.calm)
    }
  }

  function foe(f: Foe) {
    if (f.kind === 'kai' && ride.finale?.man) return
    const name = f.kind === 'van' || f.kind === 'drone' ? 'ride-still' : 'ride-' + f.kind
    const cel = figure('f' + f.id, name)
    const { phase } = f
    cel.mesh.material.color.setRGB(1, 1, 1)
    if (phase === 'tell' && f.age % 12 < 5) cel.mesh.material.color.setRGB(1.5, 1.12, 1.12)
    if (phase === 'stagger') cel.mesh.material.color.setRGB(1.12, 1.24, 1.42)
    if (f.kind === 'drone') {
      cel.frame(3, false, 0.0042)
      stand(cel, f.s, f.x, phase === 'dead' ? Math.max(0.2, f.flight - f.age * 0.06) : f.flight, phase === 'dead' ? f.age * 0.12 : -f.vx * 8)
      cel.mesh.visible = phase !== 'dead' || f.age < 26
      glow.add(spot(point, f.s - 0.1, f.x, f.flight + 0.36), face, 0.8, 0.8, 0xff2f3f, phase === 'tell' ? 1.2 : 0.5)
      if (phase === 'tell') {
        // The locked beam turns white just before it fires.
        const h = ride.heroes[f.target]
        const heat = Math.min(1, f.age / 50)
        const q = lying(h.s + 6)
        for (let i = 0; i < 9; i++)
          glow.add(spot(point, h.s - 3 + i * 1.9, f.aim, 0.06), q, 0.5 + heat * 0.9, 3.4, heat > 0.8 ? 0xffd0c0 : 0xff2f46, 0.3 + heat * 0.65)
      }
      return
    }
    if (f.kind === 'van') {
      const size = 2.75 / 329
      const index = phase === 'dead' || f.hp <= 1 ? 2 : phase === 'tell' || phase === 'strike' ? 1 : 0
      cel.frame(index, f.vx < 0, size)
      stand(cel, f.s, f.x, 0, phase === 'dead' ? f.spin * -0.02 * f.age : -f.vx * 4)
      const q = lying(f.s)
      shade.add(spot(point, f.s, f.x, 0.03), q, 3, 5.4, 0x05020f, 0.95)
      glow.add(spot(point, f.s - 2, f.x, 0.05), q, 3, 4.6, 0xff3030, 0.5)
      if (phase === 'tell' || phase === 'strike')
        glow.add(spot(point, f.s - 0.2, f.x, 2.75), face, 3.4, 3.4, 0xff2626, f.age % 14 < 7 ? 0.95 : 0.25)
      return
    }
    if (f.kind === 'jammer') {
      const size = 0.0104
      const hurt = f.max - f.hp
      const index = phase === 'dead' ? 5 : hurt >= 2 ? 4 : hurt >= 1 ? 3 : phase === 'tell' ? 1 : Math.abs(f.lean) > 0.55 ? 2 : 0
      cel.frame(index, index === 2 && f.lean < 0, size)
      stand(cel, f.s, f.x, 0, phase === 'dead' ? f.spin * -0.02 * f.age : phase === 'stagger' ? 0.05 * Math.sin(f.age * 0.7) : -f.vx * 4)
      shade.add(spot(point, f.s, f.x, 0.03), lying(f.s), 3, 5.4, 0x05020f, 0.95)
      if (phase === 'dead') return
      // Cold rings of silence run back from the dish over the road.
      glow.add(spot(point, f.s - 0.3, f.x, 3.45), face, 3.4, 3.4, 0xbfefff, 0.55 + 0.25 * Math.sin(clock * 0.5))
      for (let i = 0; i < 4; i++) {
        const k = ((clock * 0.022 + i / 4) % 1 + 1) % 1
        rings.add(spot(point, f.s - 0.4 - k * 13, f.x, 3.4 - k * 1.9), face, 1.4 + k * 9, 1.4 + k * 9, 0xc9f4ff, 0.75 * (1 - k) * Math.min(1, k * 6))
      }
      return
    }
    const big = f.kind === 'kai' ? 1.16 : f.kind === 'gang' ? 1.06 : 1
    let [index, flip, tilt] = leanFrame(cel, f.lean, f.kind === 'gang' ? 1 : 2)
    const h = ride.heroes[f.target]
    const left = h.x < f.x
    if (f.kind === 'gang') {
      if (phase === 'tell' && f.swung) [index, flip, tilt] = [3, left, 0]
      else if (phase === 'tell') [index, flip, tilt] = [2, left, 0.05 * Math.sin(f.age * 0.8)]
      else if (phase === 'strike') [index, flip, tilt] = [3, left, 0]
      else if (phase === 'stagger') [index, flip, tilt] = [4, left, 0.12 * Math.sin(f.age * 0.4)]
      else if (phase === 'dead') [index, flip, tilt] = [5, f.spin < 0, 0]
    } else if (f.kind === 'kai') {
      if (phase === 'tell' && f.aim !== 9 && f.swung) [index, flip, tilt] = [4, !left, 0]
      else if (phase === 'tell' && f.aim !== 9) [index, flip, tilt] = [3, !left, 0.04 * Math.sin(f.age * 0.8)]
      else if (phase === 'strike' && f.aim !== 9) [index, flip, tilt] = [4, !left, 0]
      else if (phase === 'stagger') [index, flip, tilt] = [5, left, 0.1 * Math.sin(f.age * 0.4)]
    } else {
      if (phase === 'tell') [index, flip, tilt] = [3, false, 0]
      else if (phase === 'recover') [index, flip, tilt] = [4, false, 0]
      else if (phase === 'stagger') [index, flip, tilt] = [5, false, 0.1 * Math.sin(f.age * 0.4)]
    }
    cel.frame(index, flip, rider * big)
    stand(cel, f.s, f.x, 0, tilt)
    cel.mesh.visible = phase !== 'dead' || f.age < 46 || f.age % 6 < 3
    lamps(f.s, f.x, 0, f.v, phase === 'dead' ? 0.3 : 0.9, f.kind === 'kai' ? 0xff9a30 : 0xff7a1e)
    if (f.kind === 'kai') {
      const loud = f.aim === 9 && (phase === 'tell' || phase === 'strike')
      // His loudspeakers swell towards the beat on which the next wave leaves.
      const swell = loud ? Math.max(0, 1 - Math.max(0, ride.left(f)) / (ride.beatTicks * 1.2)) : 0
      for (const side of [-1, 1]) {
        glow.add(spot(point, f.s - 0.1, f.x + side * 0.1, 0.58), face, loud ? 2 + swell * 2.4 : 0.9, loud ? 2 + swell * 2.4 : 0.9, loud ? 0xff3fc0 : 0x46d8ff, loud ? 0.8 + swell * 0.6 : 0.36)
        if (swell) rings.add(spot(point, f.s - 0.2, f.x + side * 0.1, 0.62), face, 3.4 - swell * 2, 3.4 - swell * 2, 0xffffff, swell)
      }
    }
    if (phase === 'stagger') glow.add(spot(point, f.s - 0.3, f.x, 1), face, 3.2, 3.2, 0x59f2ff, 0.2 + 0.12 * Math.sin(f.age * 0.5))
    if (phase === 'strike' && f.aim !== 9) glow.add(spot(point, f.s - 0.2, (f.x + h.x) / 2, 1.1), face, 3, 1.4, f.kind === 'kai' ? 0xff5bd8 : 0xffe2a0, 0.8)
  }

  function thing(o: Thing) {
    if (o.kind === 'note') {
      if (!o.live) return
      const y = 0.85 + (o.h ?? 0) + 0.1 * Math.sin(clock * 0.1 + o.id)
      const size = 0.66 + 0.24 * beat
      notes.add(spot(point, o.s, o.x, y), face, size, size, o.id % 2 ? 0x7dfff0 : 0xff86e4, 1)
      glow.add(point, face, 1.3, 1.3, o.id % 2 ? 0x28cfc0 : 0xd040b0, 0.4)
      return
    }
    if (o.kind === 'wave') {
      // A wall of sound over the whole road, taller the nearer it comes: a pink
      // body, a white hot edge and a cold line that runs ahead on the asphalt.
      const near = Math.min(1, Math.max(0, 1 - ride.left(o) / (2 * ride.beatTicks)))
      const fade = Math.min(1, o.age / 5)
      const tall = 1.7 + 1.1 * near
      for (let i = 0; i < 7; i++) {
        const x = -0.84 + i * 0.28
        bars.add(spot(point, o.s, x, tall * 0.42), face, 2.1, tall, 0xff40bd, (0.85 + 0.35 * near) * fade)
        bars.add(spot(point, o.s - 0.05, x, 0.42), face, 2.1, 0.62, 0xffffff, 1.1 * fade)
      }
      for (let i = 0; i < 4; i++) bars.add(spot(point, o.s, -0.7 + i * 0.46, tall * 0.86), face, 3.2, 0.3, 0xffd9f4, 0.9 * fade)
      glow.add(spot(point, o.s, 0, 0.05), lying(o.s), 15, 4.4, 0xff40bd, 0.85 * fade)
      glow.add(spot(point, o.s, 0, 0.06), lying(o.s), 14.5, 1, 0xffffff, 1.1 * fade)
      glow.add(spot(point, o.s - 1.7, 0, 0.06), lying(o.s), 14.5, 0.7, 0x59f2ff, 1.3 * fade)
      return
    }
    const cel = figure('t' + o.id, 'ride-still')
    if (o.kind === 'mine') {
      cel.frame(5, false, 0.0038)
      cel.mesh.visible = o.live
      if (!o.live) return
      stand(cel, o.s, o.x, 0, 0)
      const blink = clock % 20 < 9
      glow.add(spot(point, o.s, o.x, 0.42), face, blink ? 1.9 : 0.9, blink ? 1.9 : 0.9, 0xff2238, blink ? 1 : 0.4)
      glow.add(spot(point, o.s, o.x, 0.04), lying(o.s), 2.6, 2.6, 0xff2238, blink ? 0.5 : 0.2)
    } else {
      cel.frame(4, false, 0.0076)
      cel.mesh.visible = o.live
      if (!o.live) return
      stand(cel, o.s, o.x, 0, 0)
      for (const side of [-1, 1]) glow.add(spot(point, o.s, o.x + side * 0.16, 1.27), face, 1.2, 1.2, 0xffa028, 0.55 + 0.4 * Math.sin(clock * 0.24 + side))
    }
  }

  function follow(h: Hero, n: number, dt: number) {
    const r = rig[h.id]
    const base = roadFrame(race, h.s)
    const speed = T.MathUtils.smoothstep(h.v, 0.7, 1.55)
    const ease = r.set ? 1 - 0.86 ** dt : 1
    r.set = true
    r.x += (h.x * 0.82 - r.x) * ease
    r.y += (2.35 + h.flight * 0.82 - r.y) * ease
    r.roll += (h.lean * 0.055 - r.roll) * ease * 0.7
    r.kick *= 0.93 ** dt
    const wide = camera.aspect < 1 ? 1.5 : 1
    r.back += (5.1 + 0.9 * speed + (h.solo ? 0.9 : 0) - r.back) * ease * 0.6
    r.fov += (56 + 15 * speed + (n > 1 ? 4 : 0) + r.kick * 5 - r.fov) * ease
    const tremble = reduced ? 0 : shake * 0.16 + (h.boost ? 0.012 : 0.004)
    eye
      .set(r.x * half + (Math.random() - 0.5) * tremble, r.y + (Math.random() - 0.5) * tremble, 0)
      .applyMatrix4(roadFrame(race, h.s - r.back * wide))
    aim.set(h.x * half * 0.7, 1.32 + h.flight * 0.8, 0).applyMatrix4(roadFrame(race, h.s + 13))
    const end = ride.finale
    if (end?.kind === 'away') {
      // She is gone, and the camera is left behind.
      r.back += end.t * 0.0065 * dt
    } else if (end?.man) {
      // Down over her shoulder, and there he kneels.
      const k = end.calm
      const slim = camera.aspect < 1.3
      const mid = (end.man.x + h.x) / 2
      eye.set(T.MathUtils.lerp(r.x, mid, k) * half + (Math.random() - 0.5) * tremble, T.MathUtils.lerp(r.y, 1.45, k), 0)
      eye.applyMatrix4(roadFrame(race, h.s - T.MathUtils.lerp(r.back * wide, 3, k)))
      point.set(T.MathUtils.lerp(end.man.x, mid, slim ? 0.15 : 0.8) * half, 1.3, 0).applyMatrix4(roadFrame(race, end.man.s))
      aim.lerp(point, Math.min(1, k * 1.5))
      r.fov += ((slim ? 44 : 35) - r.fov) * ease * k
    }
    camera.position.copy(eye)
    camera.up.copy(up.setFromMatrixColumn(base, 1))
    camera.lookAt(aim)
    if (!reduced) camera.rotateZ(-r.roll)
    camera.fov = r.fov
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld(true)
    face.copy(camera.quaternion)
    // Riders stay upright on the road while the camera leans with them.
    if (!reduced) face.multiply(turn.setFromAxisAngle(aim.set(0, 0, 1), r.roll))
    return speed
  }

  const marks: Mark[][] = race.cars.map(() => [])
  function mark(h: Hero, s: number, x: number, height: number, ticks: number, all: number, size: number, key?: 'A', hot = ticks <= perfectWindow) {
    if (ticks < 0) return
    spot(point, s, x, height).project(camera)
    if (point.z > 1) return
    marks[h.id].push({
      x: Math.max(0.08, Math.min(0.92, point.x * 0.5 + 0.5)),
      // The button of a Solo floats above the head: below it is the one it hits.
      y: Math.max(0.12, Math.min(0.88, 0.5 - point.y * 0.5 - (key ? 0.07 : 0))),
      size,
      // For a dodge the beat comes a little before the blow.
      left: key ? ticks / all : Math.max(0, ticks - grace) / all,
      hot,
      key,
    })
  }
  function warn(h: Hero) {
    marks[h.id].length = 0
    if (h.down) return
    if (h.solo) {
      // The Solo shows whom the next chord will hit, and when.
      const late = (ride.beat - Math.round(ride.beat)) * ride.beatTicks
      const next = h.struck < Math.round(ride.beat) && late > 0 ? 0 : (Math.floor(ride.beat) + 1 - ride.beat) * ride.beatTicks
      const { foe, thing } = ride.prey(h)
      const o = foe ?? thing ?? { s: h.s + 16, x: h.x * 0.6 }
      const { level } = ride.setup
      mark(h, Math.max(o.s, h.s + 1.4), o.x, (foe?.flight || 0) + (foe ? 2.1 : 1.1), next, ride.beatTicks, 1, 'A', next <= chordWindow[level])
      return
    }
    for (const f of ride.foes) {
      if (f.phase !== 'tell' || f.kind === 'iskra' || f.kind === 'jammer' || (f.kind === 'kai' && f.aim === 9) || f.target !== h.id) continue
      const all = ride.beatTicks * 2,
        left = ride.left(f)
      if (f.kind === 'drone') mark(h, h.s + 3, f.aim, 0.9, left, all, 1)
      else mark(h, f.s, f.x, f.kind === 'van' ? 1.5 : 1.1, left, all, f.kind === 'van' ? 1.25 : 1)
    }
    for (const o of ride.things) {
      if (!o.live || o.s < h.s || (o.kind !== 'wave' && o.kind !== 'mine')) continue
      if (o.kind === 'mine' && Math.abs(o.x - h.x) > 0.3) continue
      if (o.kind === 'wave') {
        mark(h, h.s, h.x, 1, ride.left(o), ride.beatTicks * 2, 1.35)
        continue
      }
      const ticks = (o.s - h.s - 1.1) / Math.max(0.05, h.v - o.v)
      if (ticks < 46) mark(h, h.s, h.x, 1, ticks, 46, 1.2)
    }
  }
  function resize(width: number, height: number) {
    renderer.setSize(width, height, false)
  }
  // `ahead` is the fraction of a tick since the last one, for smooth 120 Hz.
  function draw(dt: number, look: { mute: number[]; beat: number }) {
    // The night of the duel is over: behind him the sky turns red.
    if (ride.finale?.man && race.mood) race.mood = { ...race.mood, dawn: [ride.finale.calm * 0.85, ride.finale.calm * 0.85] }
    clock = ride.t
    beat = reduced ? 0 : look.beat
    shake *= 0.88 ** dt
    const w = canvas.width,
      h = canvas.height
    const n = ride.heroes.length
    ramps.update(ride.t)
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]
      s.life += dt
      if (s.life > s.max) {
        sparks.splice(i, 1)
        continue
      }
      s.v.y -= 0.006 * dt
      s.p.addScaledVector(s.v, dt)
    }
    for (let i = booms.length - 1; i >= 0; i--) {
      const b = booms[i]
      b.age += dt
      b.s += b.v * dt
      b.v *= (b.hold ? 0.985 : 0.95) ** dt
      if (b.age > 47) {
        b.cel.dispose()
        booms.splice(i, 1)
      }
    }
    for (let i = waves.length - 1; i >= 0; i--) {
      waves[i].age += dt
      waves[i].s += waves[i].v * dt
      if (waves[i].age > 26) waves.splice(i, 1)
    }
    for (let i = bolts.length - 1; i >= 0; i--) {
      bolts[i].age += dt
      bolts[i].s += bolts[i].v * dt
      if (bolts[i].age > 11) bolts.splice(i, 1)
    }
    for (const o of ride.heroes) blown('h' + o.id, dt, o.down ? 0.1 : o.v, o.vx, o.hit || o.scrape ? 1.4 : o.air ? 0 : 0.4)
    for (const f of ride.foes) blown('f' + f.id, dt, f.phase === 'dead' ? 0.2 : f.v, f.vx, f.phase === 'stagger' ? 1.4 : 0.4)
    renderer.setScissorTest(n > 1)
    for (const p of ride.heroes) {
      const x = Math.floor((p.id * w) / n),
        span = Math.floor(((p.id + 1) * w) / n) - x
      camera.aspect = span / h
      renderer.setViewport(x, 0, span, h)
      renderer.setScissor(x, 0, span, h)
      const speed = follow(p, n, dt)
      for (const g of [shade, glow, rings, bars, notes]) g.clear()
      for (const cel of cels.values()) cel.mesh.visible = false
      for (const o of ride.things) thing(o)
      for (const f of ride.foes) foe(f)
      if (ride.finale) wreck(ride.finale)
      for (const o of ride.heroes) hero(o)
      for (const s of sparks) glow.add(s.p, face, s.size, s.size * 2.2, s.color, 1.5 * (1 - s.life / s.max))
      for (const b of booms) {
        b.cel.frame(Math.min(7, Math.floor(b.age / 6)), false, 0.0118 * b.size)
        stand(b.cel, b.s, b.x, b.h, 0)
        glow.add(spot(point, b.s - 0.3, b.x, 1.3), face, 9 * b.size, 7 * b.size, 0xff7a28, Math.max(0, 0.9 - b.age / 22))
      }
      for (const r of waves) {
        if (r.age < 0) continue
        const k = r.age / 26
        const size = r.size * (1 - (1 - k) ** 3)
        rings.add(spot(point, r.s, r.x, r.h ?? 0.9), face, size, size, r.color, 1.4 * (1 - k))
        if (r.h === undefined) rings.add(spot(point, r.s, r.x, 0.06), lying(r.s), size * 1.5, size * 1.5, r.color, 0.8 * (1 - k))
      }
      for (const b of bolts) {
        // Jagged light from the guitar to the enemy.
        const o = ride.heroes[b.hero]
        const k = 1 - b.age / 11
        const n = 18
        for (let i = 0; i <= n; i++) {
          const u = i / n
          const wild = reduced ? 0 : Math.sin(u * Math.PI) * 0.12
          const at = spot(point, o.s + 0.6 + (b.s - o.s - 0.6) * u, o.x + (b.x - o.x) * u + (Math.random() - 0.5) * wild, 1 + o.flight * (1 - u) + (b.h - 1) * u + (Math.random() - 0.5) * wild * 4)
          glow.add(at, face, 0.95, 0.7, 0xff5cd6, 0.9 * k)
          glow.add(at, face, 0.34, 0.26, 0xffffff, 1.5 * k)
        }
        if (b.hit) glow.add(spot(point, b.s, b.x, 1), face, 5.4 * k, 5.4 * k, 0xffb0f0, k)
      }
      for (const g of [shade, glow, rings, bars, notes]) g.finish()
      world.update(p.s, ride.t, false, p)
      world.reflect(renderer, camera)
      const mute = look.mute[p.id] ?? 0
      grade.uniforms.mute.value = mute
      // The last blow and the fall: for a few frames only ink and paper.
      const end = ride.finale
      grade.uniforms.struck.value = !reduced && end?.kind === 'kai' && end.t < 6 ? 1 : 0
      // The whole picture breathes with the drums, in a Solo it shakes.
      grade.uniforms.pulse.value = reduced ? 0 : p.solo ? 0.35 + 0.65 * beat : 0.16 * beat * (1 - mute)
      grade.expose(scene, camera, 0.52 + (p.solo ? 0.3 : 0.16) * beat, p.boost ? 0.3 : 0, low, n, reduced ? 0 : speed * (p.solo ? 1.25 : 0.72))
      warn(p)
    }
    // Forget figures that left the road.
    if (cels.size > 40) {
      const live = new Set([
        ...ride.heroes.map((o) => 'h' + o.id),
        ...ride.foes.map((o) => 'f' + o.id),
        ...ride.things.map((o) => 't' + o.id),
      ])
      for (const [key, cel] of cels)
        if (!live.has(key)) {
          cel.dispose()
          cels.delete(key)
        }
    }
  }
  return {
    canvas,
    marks,
    react,
    draw,
    resize,
    dispose() {
      for (const cel of cels.values()) cel.dispose()
      for (const b of booms) b.cel.dispose()
      for (const g of [shade, glow, rings, bars, notes]) g.dispose()
      for (const m of [soft, ringMap, barMap, noteMap]) m.dispose()
      ramps.dispose()
      world.dispose()
      grade.dispose()
      scene.clear()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
export type RideView = Awaited<ReturnType<typeof createRideView>>
