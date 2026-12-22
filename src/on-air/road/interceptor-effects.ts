import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  DynamicDrawUsage,
  Float32BufferAttribute,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  ShaderMaterial,
  Vector3,
  type Group,
  type Vector4,
} from 'three'
import { beamHeight, exhaust, waist } from './interceptor-lamps'
import { clamp, sides, tau } from './interceptor-mesh'
import type { Driver } from './types'
import { plumeLimit, type Traffic } from './race-plume'
import type { Friction } from './race-friction'
import type { Ride } from './interceptor-ride'
import type { Plan } from './interceptor-shell'

// One billboard per cluster, anchored to the corresponding lens. Visibility
// and apparent size are computed per view, never against a shared camera.
export function halation(plan: Plan, drive: Vector4) {
  const pos: number[] = [],
    uv: number[] = [],
    data: number[] = [],
    faces: number[] = []
  function source(x: number, y: number, z: number, w: number, h: number, kind: number) {
    const start = pos.length / 3
    for (const v of sides)
      for (const u of sides) {
        pos.push(x, y, z)
        uv.push(u, v)
        data.push(w, h, kind)
      }
    faces.push(start, start + 1, start + 2, start + 2, start + 1, start + 3)
  }
  for (const s of sides) {
    source(0.684 * s, waist(plan), 1.032, 0.841, 0.55, 0)
    source(0.681 * s, beamHeight(plan), plan.id === 0 ? -3.436 : -3.646, 0.944, 0.61, 1)
    source(s * exhaust(plan), 0.257, 1.076, 0.69, 0.48, 2)
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geo.setAttribute('fixture', new Float32BufferAttribute(data, 3))
  geo.setIndex(faces)
  const mat = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { drive: { value: drive } },
    vertexShader: `
    #ifdef INSPECTION
    uniform float beams;
    #endif
    attribute vec3 fixture;
    varying vec2 coord;
    varying vec3 tint;
    varying float visibility;
    uniform vec4 drive;
    void main(){
      coord=uv;
      vec4 lens=modelViewMatrix*vec4(position,1.);
      float head=fixture.z;
      float facing=dot(normalize(-lens.xyz),normalize(modelViewMatrix[2].xyz))*sign(position.z);
      tint=head==0.?vec3(1.,.017,.061):head==1.?vec3(.713,.88,1.):vec3(.14,.66,1.);
      visibility=smoothstep(.04,.77,facing)*(1.-smoothstep(36.,96.,-lens.z));
      visibility*=head==0.?(.63+.62*drive.z):head==1.?.72:drive.y;
      #ifdef INSPECTION
      visibility*=beams;
      #endif
      lens.xy+=fixture.xy*uv;
      gl_Position=projectionMatrix*lens;
    }`,
    fragmentShader: `
    varying vec2 coord;
    varying vec3 tint;
    varying float visibility;
    void main(){
      float r=dot(coord,coord);
      float alpha=.33*exp(-5.4*r)+.27*exp(-16.*r);
      alpha+=.36*max(0.,1.-abs(coord.y)*19.)*(1.-abs(coord.x));
      gl_FragColor=vec4(tint,alpha*visibility);
      #include <colorspace_fragment>
    }`,
  })
  const flare = new Mesh(geo, mat)
  flare.renderOrder = 5
  return flare
}

// The two reusable buffers separate lit plasma/sparks from the darker
// rubber and smoke. A car outside a slide allocates no new geometry.
function batch(luminous: boolean) {
  const capacity = luminous ? 3300 : 1900
  const pos = new BufferAttribute(new Float32Array(capacity * 3), 3).setUsage(DynamicDrawUsage)
  const rgb = new BufferAttribute(new Float32Array(capacity * 4), 4).setUsage(DynamicDrawUsage)
  const faces = new BufferAttribute(new Uint16Array(capacity * 6), 1).setUsage(DynamicDrawUsage)
  const geo = new BufferGeometry()
  geo.setAttribute('position', pos)
  geo.setAttribute('color', rgb)
  geo.setIndex(faces)
  geo.setDrawRange(0, 0)
  const mat = new MeshBasicMaterial({
    transparent: true,
    vertexColors: true,
    side: DoubleSide,
    depthWrite: false,
    fog: false,
    blending: luminous ? AdditiveBlending : NormalBlending,
  })
  mat.forceSinglePass = true
  const mesh = new Mesh(geo, mat)
  mesh.visible = false
  mesh.frustumCulled = false
  mesh.renderOrder = luminous ? 4 : 2
  let size = 0,
    indices = 0
  function dot(x: number, y: number, z: number, c: Color, a: number) {
    pos.setXYZ(size, x, y, z)
    rgb.setXYZW(size, c.r, c.g, c.b, a)
    size++
  }
  function quad(a: number, b: number, c: number, d: number) {
    faces.setX(indices++, a)
    faces.setX(indices++, b)
    faces.setX(indices++, c)
    faces.setX(indices++, a)
    faces.setX(indices++, c)
    faces.setX(indices++, d)
  }
  function strip(n: number) {
    const at = size - n * 2
    for (let j = 0; j < n - 1; j++) {
      quad(at + j, at + j + 1, at + n + j + 1, at + n + j)
    }
  }
  function fleck(
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    dz: number,
    width: number,
    color: Color,
    a: number
  ) {
    const start = size
    dot(x - width, y + width, z, color, a)
    dot(x + width, y - width, z, color, a)
    dot(x + dx + width * 0.11, y + dy - width * 0.11, z + dz, color, 0)
    dot(x + dx - width * 0.11, y + dy + width * 0.11, z + dz, color, 0)
    quad(start, start + 1, start + 2, start + 3)
  }
  function submit() {
    mesh.visible = indices > 0
    geo.setDrawRange(0, indices)
    if (indices) {
      pos.clearUpdateRanges()
      pos.addUpdateRange(0, size * 3)
      pos.needsUpdate = true
      rgb.clearUpdateRanges()
      rgb.addUpdateRange(0, size * 4)
      rgb.needsUpdate = true
      faces.clearUpdateRanges()
      faces.addUpdateRange(0, indices)
      faces.needsUpdate = true
    }
    size = indices = 0
  }
  return {
    mesh,
    dot,
    fleck,
    strip,
    submit,
    dispose() {
      mesh.removeFromParent()
      geo.dispose()
      mat.dispose()
    },
  }
}

const black = new Color(0x080412)
const smoke = new Color(0xac9fda)
const blue = new Color(0x2876ff)
const cyan = new Color(0x25fcff)
const ember = new Color(0xff4421)
const orange = new Color(0xffb42e)
const pearl = new Color(0xfff6d5)
const fract = (x: number) => x - Math.floor(x)

export function wake(group: Group, plan: Plan, color: string) {
  const { low } = plan
  const glow = batch(true),
    ash = batch(false)
  glow.mesh.name = 'exhaust and sparks'
  group.add(glow.mesh, ash.mesh)
  const tint = new Color(color)
  const jetX = exhaust(plan)
  const samples = low ? 14 : 23
  const sections = Array.from({ length: samples }, () => ({
    left: new Vector3(),
    right: new Vector3(),
    rubber: 0,
    mist: 0,
    rain: 0,
    roll: 0,
    tick: 0,
    station: 0,
  }))
  const inv = new Matrix4()
  const point = new Vector3()
  let head = 0,
    length = 0,
    last = -Infinity,
    previousS = 0,
    prevHit = 0,
    backfire = -180
  let prior = false

  function flame(p: Driver, t: number, s: number, power: number, flow: number, ride: Ride, traffic?: Traffic) {
    const ox = jetX * s + ride.roll * 0.541
    const limit = traffic ? plumeLimit(traffic, p, ox, flow) : Infinity
    if (limit <= 1.055) return
    const outlet = ride.heave - 2.31 * ride.pitch + ride.roll * ox
    const locked = p.lock > 0
    const a = locked ? ember : blue,
      b = locked ? orange : cyan
    const speed = p.boost || p.burst > 0
    const span = Math.min(
      limit - 1.028,
      (speed ? 1.67 + 0.27 * clamp(p.v - 1) : locked ? 0.45 : 0.76) * power * (1 + 0.127 * Math.sin(t * 0.961 + s))
    )
    power *= clamp((limit - 1.055) / 0.25)
    const delta = -flow * span
    const count = low ? 5 : 9
    for (let layer = 0; layer < (low ? 2 : 3); layer++) {
      const l = layer === 0 ? 1 : layer === 1 ? 0.79 : 0.46
      const rings = low ? 4 : 7
      const size = layer === 0 ? 0.194 : layer === 1 ? 0.123 : 0.081
      for (let j = 0; j <= rings; j++) {
        const u = j / rings
        const x = ox + delta * u * l + 0.039 * Math.sin(13 * u + t * 0.622) * u
        const y = 0.256 + outlet + 0.106 * u * u + 0.058 * Math.cos(8 * u + t * 0.591 + s) * u
        const z = 1.028 + span * l * u
        const radius = (1 - u) ** 0.69 * size * (0.87 + 0.28 * Math.sin(u * 19 - t * 0.94)) * (1 + 0.25 * u)
        for (let i = 0; i <= count; i++) {
          const k = (i * tau) / count + u * 0.88
          const scale = radius * (1 + u * 0.21 * Math.sin(k * 2 + t * 0.58))
          glow.dot(
            x + scale * Math.cos(k),
            y + scale * 0.72 * Math.sin(k),
            z,
            layer === 2 || j === 0 ? pearl : layer === 1 ? b : a,
            (1 - u ** 1.5) * (0.23 + 0.19 * layer) * power
          )
        }
        if (j > 0) glow.strip(count + 1)
      }
    }
    for (let i = 0; i < (low ? 6 : 14); i++) {
      const phase = fract(i * 0.618 + t * 0.062)
      const k = i * 2.39 + t * 0.141
      const radius = (0.057 + 0.173 * phase) * power
      const z = 1.065 + phase * span * 1.13
      if (z >= limit) continue
      const trail = Math.min(limit - z, span * (0.32 + 0.22 * Math.sin(k)))
      const x = ox - flow * (z - 1.028) + Math.cos(k) * radius
      const y = 0.269 + outlet + Math.sin(k) * radius * 0.83 + phase * phase * 0.132
      glow.fleck(
        x,
        y,
        z,
        -flow * trail,
        0.043,
        trail,
        0.012 + (i % 3) * 0.008,
        i % 3 === 0 ? pearl : b,
        (1 - phase) * power
      )
    }
  }

  // One shower starts at the contact point in WORLD space. The fragments
  // inherit part of the closing velocity, lose height and fade independently
  // of subsequent steering. No sparks just for turning the wheel or drifting.
  const strike = new Matrix4()
  const transform = new Matrix4()
  const tip = new Vector3()
  let at = -Infinity,
    sx = 0,
    sz = 0,
    speed = 0,
    impulse = 0
  function impact(p: Driver, t: number, cut: boolean) {
    const touch = p.touch
    const bumper = touch && touch.tick > last && touch.tick <= t
    const block = p.hit > prevHit
    if (!cut && (block || bumper)) {
      const sample = block ? undefined : touch
      at = sample?.tick ?? t
      sx = sample?.x ?? 0
      sz = sample?.z ?? -3.59
      speed = p.v
      impulse = block ? 1 : Math.sqrt(clamp((sample?.force ?? 0) * 3.19))
      strike.copy(group.matrixWorld)
    }
    const age = t - at
    if (age < 0 || age >= 17 || impulse <= 0.01) return
    transform.multiplyMatrices(inv, strike)
    const n = Math.ceil((low ? 19 : 44) * (0.31 + 0.69 * impulse))
    for (let i = 0; i < n; i++) {
      const side = sx || (i % 2 ? 1 : -1)
      const phase = fract(i * 0.618)
      const jitter = fract(i * 0.371 + sx * 0.339 + sz * 0.071)
      const life = (age - jitter * 2.7) / (7 + phase * 6.8)
      if (life < 0 || life >= 1) continue
      const velocity = speed * (0.25 + 0.64 * jitter)
      const lateral = sx ? side * (0.084 + 0.414 * jitter) : side * (0.42 + 0.691 * phase)
      const z = sz + (0.54 - jitter) * 0.31
      const x = sx ? side * 1.259 : lateral
      const flight = (u: number, v: Vector3) => {
        const h = (0.177 + 0.526 * phase) * (1 - u) + u * (1 - u) * impulse * (1.96 + 2.77 * jitter)
        return v.set(x + lateral * u * 0.856, 0.047 + h, z - u * velocity * 8.6).applyMatrix4(transform)
      }
      flight(life, point)
      flight(Math.min(1, life + 0.067 + 0.086 * jitter), tip)
      glow.fleck(
        point.x,
        point.y,
        point.z,
        tip.x - point.x,
        tip.y - point.y,
        tip.z - point.z,
        (0.012 + 0.013 * phase) * (0.72 + 0.71 * impulse),
        i % 4 === 0 ? pearl : i % 3 === 0 ? ember : orange,
        (1 - life) * (0.48 + 0.92 * impulse)
      )
    }
    // A blink of light travels along the lower edge of the scraped panel.
    // The highlights are tied to the impulse and never flash the screen.
    if (age < 5) {
      for (const s of sides) {
        if (sx && s !== sx) continue
        point.set(s * (sx ? 1.273 : 0.866), 0.36, sz).applyMatrix4(transform)
        glow.fleck(
          point.x,
          point.y,
          point.z,
          sx ? 0 : 0.46 * s,
          0.082,
          sx ? 1.35 : 0.28,
          0.066,
          orange,
          impulse * (1 - age / 5)
        )
      }
    }
  }

  function scrape(p: Driver, t: number, side: number, stress: number) {
    const n = low ? 9 : 18
    for (let i = 0; i < n; i++) {
      const k = fract(i * 0.75487766)
      const life = fract(i * 0.618 + t * (0.112 + k * 0.061))
      const q = life * (0.56 + 0.74 * k) * p.v
      const z = (i % 2 ? -0.022 : plan.wheel) + 2.21 * q
      const x = side * (1.23 + 0.082 * k - life * life * 0.35)
      const y = 0.051 + 0.123 * k + life * (1 - life) * (0.22 + 0.39 * k)
      glow.fleck(
        x,
        y,
        z,
        -side * 0.071,
        0.064 - 0.15 * life,
        0.31 + q * 0.5,
        0.014 + k * 0.009,
        i % 5 === 0 ? pearl : i % 3 === 0 ? ember : orange,
        (1 - life) * stress
      )
    }
  }

  // Reproject previously sampled contact patches from world space, including
  // the bank of the road. Both the fading and span use the race clock and
  // metres. Repeated frames, low FPS and a slow VHS rate cannot draw a
  // longer trail or move an existing one sideways with the driver's wheel.
  const lateral = new Vector3()
  function drift(p: Driver, t: number, rubber: number, road: Friction, ride: Ride, newFrame: boolean) {
    if (newFrame) {
      head = (head + 1) % samples
      length = Math.min(length + 1, samples)
      const frame = sections[head]
      frame.left.set(-1.036, 0.022, 0.037).applyMatrix4(group.matrixWorld)
      frame.right.set(1.036, 0.022, 0.037).applyMatrix4(group.matrixWorld)
      frame.rubber = rubber
      frame.mist = p.cooling ? road.rolling : 0
      frame.rain = road.spray
      frame.tick = t
      frame.station = p.s
      frame.roll = ride.roll
    }
    const sample = (j: number) => sections[(head - j + samples) % samples]
    for (let j = 0; j < length; j++) {
      const q = sample(j)
      if (t - q.tick >= 19 || p.s - q.station >= 12) {
        length = j
        break
      }
    }
    let latest = -1
    for (let j = 0; j < length; j++) if (sample(j).rubber || sample(j).mist) latest = j
    if (latest < 0) {
      length = 0
      return
    }
    for (const s of sides) {
      for (let j = 0; j < length; j++) {
        const q = sample(j)
        const u = Math.max((t - q.tick) / 19, (p.s - q.station) / 12)
        point.copy(s < 0 ? q.left : q.right).applyMatrix4(inv)
        lateral.subVectors(q.right, q.left).transformDirection(inv)
        const load = 1 - s * q.roll * 12
        const age = clamp(1 - u)
        const dark = clamp(q.rubber * load) * age * (0.74 - 0.59 * q.rain)
        const mist = q.mist
        const energy = age * (0.11 * q.rubber + 0.49 * mist + 0.127 * q.rain * q.rubber) * load
        const light = mist || q.rain > 0.3 ? cyan : tint
        const band = (d: number, shade: number, shine: number) => {
          const w = (0.124 + 0.023 * (load - 1)) * d
          const x = point.x + lateral.x * w,
            y = point.y + lateral.y * w,
            z = point.z + lateral.z * w
          ash.dot(x, y, z, black, dark * shade)
          glow.dot(x, y + 0.002, z, light, energy * shine)
        }
        band(-1, 0, 0)
        band(-0.84, 0.93, 0.97)
        band(0.61, 1, 0.28)
        band(1, 0, 0)
        if (j) {
          ash.strip(4)
          glow.strip(4)
        }
      }
    }
    // Low tyre smoke on dry asphalt, only water kicked up in the rain.
    // A cooling lane carries deliberately luminous coolant instead.
    for (const s of sides)
      for (let j = 0; j < length; j++) {
        const q = sample(j)
        const u = Math.max((t - q.tick) / 19, (p.s - q.station) / 12)
        const intensity = Math.max(q.rubber * (1 - q.rain), q.mist)
        if (intensity <= 0.043) continue
        point.copy(s < 0 ? q.left : q.right).applyMatrix4(inv)
        const radius = (0.114 + u * 0.36) * (0.89 + 0.133 * Math.sin(q.station * 1.722))
        const y = point.y + radius * 0.98
        const x = point.x + s * (0.023 + 0.48 * u)
        const z = point.z
        const alpha = intensity * (1 - u) ** 1.39 * (0.287 - s * q.roll * 2.86)
        const n = low ? 5 : 9
        const air = q.mist ? glow : ash,
          tone = q.mist ? cyan : smoke
        for (let ring = 0; ring < 2; ring++) {
          for (let i = 0; i <= n; i++) {
            const angle = (tau * i) / n + t * 0.107 + u * 5.7
            const r = radius * (ring ? 0.87 + 0.19 * Math.sin(3 * angle) : 0)
            air.dot(
              x + r * Math.cos(angle) * 1.32,
              Math.max(point.y, y + r * Math.sin(angle)),
              z,
              tone,
              ring ? 0 : alpha
            )
          }
        }
        air.strip(n + 1)
        if (q.mist) glow.fleck(x, y, z, s * 0.124, 0.121, 0.618, 0.024, pearl, alpha * 1.83)
      }
  }
  function draft(p: Driver, t: number, flow: number) {
    for (const s of sides)
      for (let j = 0; j < 4; j++) {
        const u = fract(t * 0.071 + j * 0.237 + 0.11 * s)
        // The lines peel away from the back wheel in the wake. Keep
        // horizontal strokes off the door where they read as trim.
        const lateral = (0.166 + 0.35 * u) * s
        glow.fleck(
          s * 1.216 + u * lateral - u * flow,
          0.198 + j * 0.067 + 0.17 * u * u,
          -0.24 + 2.27 * u,
          lateral - flow,
          0.08 + 0.053 * u,
          1.039 + p.v * 0.449,
          0.016 + 0.004 * j,
          j === 3 ? pearl : cyan,
          Math.sin(u * Math.PI) * (0.16 + 0.064 * p.v)
        )
      }
  }

  function update(p: Driver, t: number, road: Friction, ride: Ride, reduced: boolean, traffic?: Traffic) {
    const fresh = t !== last
    const cut = t < last || t - last > 8 || Math.abs(p.s - previousS) > 16
    const boost = p.boost || p.burst > 0
    if (cut) {
      length = 0
      backfire = at = -Infinity
    } else if (prior && !boost && !p.hit && p.arrived === undefined) backfire = t
    const power = boost ? 1 : p.lock ? 0.51 : clamp(1 - (t - backfire) / 9)
    const mark =
      road.rolling *
      Math.max(
        ride.landing,
        road.slide,
        Math.abs(road.rail) * 0.26,
        clamp((p.hit - 24) / 18) * 0.44,
        road.brake ? road.speed * 0.148 : 0
      )
    if (!reduced) {
      group.updateWorldMatrix(true, false)
      inv.copy(group.matrixWorld).invert()
      if (road.contact < 0.99) length = 0
      else if (length || mark > 0.01 || p.cooling) drift(p, t, mark, road, ride, fresh)
      impact(p, t, cut)
      if (road.rail) scrape(p, t, Math.sign(road.rail), Math.abs(road.rail))
      if (p.draft) draft(p, t, road.direction)
    }
    if (power > 0.01) for (const s of sides) flame(p, t, s, power * (reduced ? 0.44 : 1), road.direction, ride, traffic)
    glow.submit()
    ash.submit()
    prior = boost
    prevHit = p.hit
    previousS = p.s
    last = t
  }
  return {
    update,
    dispose() {
      glow.dispose()
      ash.dispose()
    },
  }
}
