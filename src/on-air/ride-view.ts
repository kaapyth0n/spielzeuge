import * as T from 'three'
import atlas from './atlas.json'
import { lens } from './road/lens'
import { viaduct, roadFrame } from './road/viaduct'
import { half } from './road/viaduct-course'
import { fixtures } from './road/ramps'
import { perfectWindow, warning, type Foe, type Hero, type Ride, type RideEvent, type Thing } from './ride'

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
      map.colorSpace = T.SRGBColorSpace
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
export const loadRideArt = () =>
  Promise.all([...new Set([...RIDERS, 'ride-gang', 'ride-iskra', 'ride-kai', 'ride-still', 'ride-jammer', 'fx-boom'])].map(load))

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
  private readonly sheet: Sheet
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
  frame(index: number, flip: boolean, metres: number) {
    const key = index + (flip ? 'f' : '') + metres
    if (key === this.last) return
    this.last = key
    const f = this.sheet.frames[index] ?? this.sheet.frames[0]!
    const [x, y, w, h, foot] = f
    const m = flip ? -metres : metres
    const l = -foot * m,
      r = (w - foot) * m,
      t = h * metres
    this.at.array.set([l, 0, 0, r, 0, 0, r, t, 0, l, t, 0])
    this.at.needsUpdate = true
    const { w: W, h: H } = this.sheet
    const u0 = x / W,
      u1 = (x + w) / W,
      v0 = 1 - (y + h) / H,
      v1 = 1 - y / H
    this.uv.array.set([u0, v0, u1, v0, u1, v1, u0, v1])
    this.uv.needsUpdate = true
  }
  dispose() {
    this.mesh.removeFromParent()
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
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
type Boom = { cel: Cel; s: number; x: number; h: number; v: number; age: number; size: number }
type Ring = { s: number; x: number; v: number; age: number; color: number; size: number }

// A blow that is about to land, in the picture of one rider. `left` runs
// from 1 to 0; `hot` marks the ticks in which a dodge is perfect.
export type Mark = { x: number; y: number; size: number; left: number; hot: boolean }

export async function createRideView(ride: Ride, options: { low?: boolean } = {}) {
  const maps = new Map(
    await Promise.all(
      [...new Set([...RIDERS, 'ride-gang', 'ride-iskra', 'ride-kai', 'ride-still', 'ride-jammer', 'fx-boom'])].map(
        async (n) => [n, await load(n)] as const
      )
    )
  )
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
  const glow = new Glow(scene, soft, 420)
  const rings = new Glow(scene, ringMap, 24)
  const bars = new Glow(scene, barMap, 24)
  const notes = new Glow(scene, noteMap, 80)
  const cels = new Map<string, Cel>()
  const sparks: Spark[] = []
  const booms: Boom[] = []
  const waves: Ring[] = []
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
      cel = new Cel(name, maps.get(name)!, color)
      cels.set(key, cel)
      scene.add(cel.mesh)
    }
    cel.mesh.visible = true
    return cel
  }
  function stand(cel: Cel, s: number, x: number, h: number, tilt: number) {
    spot(cel.mesh.position, s, x, h)
    cel.mesh.quaternion.copy(face)
    // A back right in front of the lens would cover the road, so whoever
    // drives past the camera melts away.
    cel.mesh.material.opacity = T.MathUtils.smoothstep(cel.mesh.position.distanceTo(camera.position), 2.6, 4.4)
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
  function boom(s: number, x: number, h: number, v: number, size: number) {
    const cel = new Cel('fx-boom', maps.get('fx-boom')!)
    cel.mesh.renderOrder = 8
    scene.add(cel.mesh)
    booms.push({ cel, s, x, h, v, age: 0, size })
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

  function leanFrame(lean: number, top = 2): [number, boolean, number] {
    // Three drawn angles, and a small rotation in between to join them.
    const a = Math.abs(lean),
      flip = lean < 0
    const index = a < 0.22 ? 0 : a < 0.7 || top < 2 ? 1 : 2
    const drawn = [0, 0.42, 0.95][index]
    return [index, flip, -Math.sign(lean) * (a - drawn) * 0.36]
  }
  const rider = 2.02 / 401
  function hero(h: Hero) {
    const cel = figure('h' + h.id, RIDERS[h.id], RIDERS[h.id] === 'ride-vega' ? tint[h.id] : 0xffffff)
    let [index, flip, tilt] = leanFrame(h.lean)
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

  function foe(f: Foe) {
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
    let [index, flip, tilt] = leanFrame(f.lean, f.kind === 'gang' ? 1 : 2)
    const h = ride.heroes[f.target]
    const left = h.x < f.x
    if (f.kind === 'gang') {
      if (phase === 'tell') [index, flip, tilt] = [2, left, 0.05 * Math.sin(f.age * 0.8)]
      else if (phase === 'strike') [index, flip, tilt] = [3, left, 0]
      else if (phase === 'stagger') [index, flip, tilt] = [4, left, 0.12 * Math.sin(f.age * 0.4)]
      else if (phase === 'dead') [index, flip, tilt] = [5, f.spin < 0, 0]
    } else if (f.kind === 'kai') {
      if (phase === 'tell' && f.aim !== 9) [index, flip, tilt] = [3, !left, 0.04 * Math.sin(f.age * 0.8)]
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
      for (const side of [-1, 1])
        glow.add(spot(point, f.s - 0.1, f.x + side * 0.1, 0.58), face, loud ? 2.1 : 0.9, loud ? 2.1 : 0.9, loud ? 0xff3fc0 : 0x46d8ff, loud ? 0.9 : 0.36)
    }
    if (phase === 'stagger') glow.add(spot(point, f.s - 0.3, f.x, 1), face, 3.2, 3.2, 0x59f2ff, 0.2 + 0.12 * Math.sin(f.age * 0.5))
    if (phase === 'strike' && f.aim !== 9) glow.add(spot(point, f.s - 0.2, (f.x + h.x) / 2, 1.1), face, 3, 1.4, f.kind === 'kai' ? 0xff5bd8 : 0xffe2a0, 0.8)
  }

  function thing(o: Thing) {
    if (o.kind === 'note') {
      if (!o.live) return
      const y = 0.85 + 0.1 * Math.sin(clock * 0.1 + o.id)
      notes.add(spot(point, o.s, o.x, y), face, 0.72, 0.72, o.id % 2 ? 0x7dfff0 : 0xff86e4, 1)
      glow.add(point, face, 1.3, 1.3, o.id % 2 ? 0x28cfc0 : 0xd040b0, 0.4)
      return
    }
    if (o.kind === 'wave') {
      const q = face
      const fade = Math.min(1, o.age / 10)
      for (let i = 0; i < 7; i++) bars.add(spot(point, o.s, -0.84 + i * 0.28, 0.62), q, 2, 1.3, 0xff40bd, 0.85 * fade)
      glow.add(spot(point, o.s, 0, 0.05), lying(o.s), 14, 2.4, 0xff40bd, 0.5 * fade)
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
  function mark(h: Hero, s: number, x: number, height: number, ticks: number, all: number, size: number) {
    if (ticks < 0) return
    spot(point, s, x, height).project(camera)
    if (point.z > 1) return
    marks[h.id].push({
      x: Math.max(0.08, Math.min(0.92, point.x * 0.5 + 0.5)),
      y: Math.max(0.12, Math.min(0.88, 0.5 - point.y * 0.5)),
      size,
      left: ticks / all,
      hot: ticks <= perfectWindow,
    })
  }
  function warn(h: Hero) {
    marks[h.id].length = 0
    if (h.down) return
    const { level } = ride.setup
    for (const f of ride.foes) {
      if (f.phase !== 'tell' || f.kind === 'iskra' || f.kind === 'jammer' || (f.kind === 'kai' && f.aim === 9) || f.target !== h.id) continue
      const all = warning(f, level)
      if (f.kind === 'drone') mark(h, h.s + 3, f.aim, 0.9, all - f.age, all, 1)
      else mark(h, f.s, f.x, f.kind === 'van' ? 1.5 : 1.1, all - f.age, all, f.kind === 'van' ? 1.25 : 1)
    }
    for (const o of ride.things) {
      if (!o.live || o.s < h.s || (o.kind !== 'wave' && o.kind !== 'mine')) continue
      if (o.kind === 'mine' && Math.abs(o.x - h.x) > 0.3) continue
      const ticks = (o.s - h.s - (o.kind === 'wave' ? 0.6 : 1.1)) / Math.max(0.05, h.v - o.v)
      if (ticks < 46) mark(h, h.s, h.x, 1, ticks, 46, 1.2)
    }
  }
  function resize(width: number, height: number) {
    renderer.setSize(width, height, false)
  }
  // `ahead` is the fraction of a tick since the last one, for smooth 120 Hz.
  function draw(dt: number, look: { mute: number[]; beat: number }) {
    clock = ride.t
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
      b.v *= 0.95 ** dt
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
        rings.add(spot(point, r.s, r.x, 0.9), face, size, size, r.color, 1.4 * (1 - k))
        rings.add(spot(point, r.s, r.x, 0.06), lying(r.s), size * 1.5, size * 1.5, r.color, 0.8 * (1 - k))
      }
      for (const g of [shade, glow, rings, bars, notes]) g.finish()
      world.update(p.s, ride.t, false, p)
      world.reflect(renderer, camera)
      const mute = look.mute[p.id] ?? 0
      grade.uniforms.mute.value = mute
      grade.uniforms.pulse.value = p.solo && !reduced ? 0.45 + 0.55 * look.beat : 0
      grade.expose(scene, camera, 0.52, p.boost ? 0.3 : 0, low, n, reduced ? 0 : speed * (p.solo ? 1.25 : 0.72))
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
