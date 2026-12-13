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
import { clamp, mix, sides, tau } from './interceptor-mesh'
import type { Driver } from './races'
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
  group.add(glow.mesh, ash.mesh)
  const tint = new Color(color)
  const jetX = exhaust(plan)
  const samples = low ? 10 : 17
  const sections = Array.from({ length: samples }, () => ({
    left: new Vector3(),
    right: new Vector3(),
    rubber: 0,
    mist: 0,
  }))
  const inv = new Matrix4()
  const point = new Vector3()
  let head = 0,
    length = 0,
    last = -Infinity,
    previousS = 0,
    lift = 0,
    landing = -180,
    backfire = -180
  let prior = false

  function flame(p: Driver, t: number, s: number, power: number) {
    const ox = jetX * s
    const locked = p.lock > 0
    const a = locked ? ember : blue,
      b = locked ? orange : cyan
    const speed = p.boost || p.burst > 0
    const span =
      (speed ? 1.67 + 0.27 * clamp(p.v - 1) : locked ? 0.45 : 0.76) * power * (1 + 0.127 * Math.sin(t * 0.961 + s))
    const delta = -p.vx * span * 4
    const count = low ? 5 : 9
    for (let layer = 0; layer < (low ? 2 : 3); layer++) {
      const l = layer === 0 ? 1 : layer === 1 ? 0.79 : 0.46
      const rings = low ? 4 : 7
      const size = layer === 0 ? 0.194 : layer === 1 ? 0.123 : 0.081
      for (let j = 0; j <= rings; j++) {
        const u = j / rings
        const x = ox + delta * u * l + 0.039 * Math.sin(13 * u + t * 0.622) * u
        const y = 0.256 + 0.106 * u * u + 0.058 * Math.cos(8 * u + t * 0.591 + s) * u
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
      const x = ox + delta * phase + Math.cos(k) * radius
      const y = 0.269 + Math.sin(k) * radius * 0.83 + phase * phase * 0.132
      const z = 1.065 + phase * span * 1.13
      glow.fleck(
        x,
        y,
        z,
        delta * 0.19,
        0.043,
        span * (0.32 + 0.22 * Math.sin(k)),
        0.012 + (i % 3) * 0.008,
        i % 3 === 0 ? pearl : b,
        (1 - phase) * power
      )
    }
  }
  function sparks(s: number, t: number, p: Driver, stress: number) {
    const n = low ? 13 : 31
    const harm = p.scrape > 0 || p.hit > 0
    for (let i = 0; i < n; i++) {
      const life = fract(i * 0.618 + t * (0.039 + 0.012 * (i % 4)))
      const seed = i * 2.18
      const speed = 0.58 + 0.41 * Math.sin(seed)
      const d = life * (2.9 + speed * 2.2)
      const lateral = (0.24 + Math.sin(seed * 0.53) * 0.21) * life
      const h = harm ? mix(0.38, 1.28, speed) : mix(0.08, 0.38, speed)
      const y = (harm ? 0.17 : 0.052) + h * Math.abs(life * (1 - life * 1.37)) * 2.11
      const x = (1.017 + (harm ? 0.198 : 0.0) + lateral) * s - p.vx * 3.1 * d
      const z = (harm ? -0.81 : 0.16) + d
      const size = 0.007 + 0.012 * speed
      glow.fleck(
        x,
        y,
        z,
        s * lateral * 0.44 - p.vx,
        0.056 - 0.132 * life,
        0.21 + speed * 0.79,
        size,
        i % 5 === 0 ? pearl : i % 3 === 0 ? ember : orange,
        (1 - life) * stress * 1.15
      )
    }
  }
  function drift(t: number, wet: boolean, rubber: number, newFrame: boolean) {
    if (newFrame) {
      head = (head + 1) % samples
      length = Math.min(length + 1, samples)
      const frame = sections[head]
      group.updateWorldMatrix(true, false)
      frame.left.set(-1.04, 0.037, 0.103).applyMatrix4(group.matrixWorld)
      frame.right.set(1.04, 0.037, 0.103).applyMatrix4(group.matrixWorld)
      frame.rubber = rubber
      frame.mist = wet ? 1 : 0
    }
    if (!length) return
    inv.copy(group.matrixWorld).invert()
    let latest = -1
    for (const s of sides) {
      for (let j = 0; j < length; j++) {
        const q = sections[(head - j + samples) % samples]
        const u = j / (samples - 1)
        point.copy(s < 0 ? q.left : q.right).applyMatrix4(inv)
        const x = point.x,
          y = point.y,
          z = point.z
        const dark = q.rubber * (1 - u) * 0.74
        const mist = q.mist
        if (dark || mist) latest = Math.max(latest, j)
        ash.dot(x - 0.132, y, z, black, dark)
        ash.dot(x + 0.132, y, z, black, dark)
        if (j) ash.strip(2)
        const energy = (1 - u) * (0.47 * dark + 0.55 * mist)
        const light = mist ? cyan : tint
        glow.dot(x - 0.155, y + 0.005, z, light, energy * 0.22)
        glow.dot(x - 0.089, y + 0.01, z, light, energy)
        glow.dot(x + 0.089, y + 0.01, z, light, energy * 0.7)
        glow.dot(x + 0.155, y + 0.005, z, light, energy * 0.21)
        if (j) glow.strip(4)
      }
    }
    // Add smoke only after the ribbon is complete, keeping indices contiguous.
    if (latest < 0) {
      length = 0
      return
    }
    for (const s of sides)
      for (let j = 0; j < length; j++) {
        const q = sections[(head - j + samples) % samples]
        const u = j / (samples - 1)
        const intensity = Math.max(q.rubber, q.mist)
        if (intensity <= 0.01) continue
        point.copy(s < 0 ? q.left : q.right).applyMatrix4(inv)
        const radius = (0.149 + u * 0.47) * (0.84 + 0.19 * Math.sin(t * 0.18 - j * 1.2))
        const y = point.y + radius * 0.93
        const x = point.x + s * (0.023 + 0.53 * u)
        const z = point.z
        const alpha = intensity * (1 - u) * 0.42
        const n = low ? 6 : 10
        const air = q.mist ? glow : ash,
          tone = q.mist ? cyan : smoke
        for (let ring = 0; ring < 2; ring++) {
          for (let i = 0; i <= n; i++) {
            const angle = (tau * i) / n + t * 0.107 + u * 5.7
            const r = radius * (ring ? 0.87 + 0.19 * Math.sin(3 * angle) : 0)
            air.dot(x + r * Math.cos(angle) * 1.32, Math.max(0.052, y + r * Math.sin(angle)), z, tone, ring ? 0 : alpha)
          }
        }
        air.strip(n + 1)
        if (q.mist) glow.fleck(x, y, z, s * 0.124, 0.121, 0.618, 0.024, pearl, alpha * 1.83)
      }
  }
  function draft(t: number) {
    for (const s of sides)
      for (let j = 0; j < 4; j++) {
        const u = fract(t * 0.057 + j * 0.235)
        glow.fleck(
          s * (1.294 + 0.118 * u),
          0.346 + j * 0.074,
          -2.81 + u * 4.77,
          s * 0.104,
          0.047,
          1.71,
          0.016,
          cyan,
          0.31
        )
      }
  }

  function update(p: Driver, t: number, air: boolean, brake: boolean) {
    const fresh = t !== last
    const reset = t < last || t - last > 7 || Math.abs(p.s - previousS) > 12
    const boost = p.boost || p.burst > 0
    if (reset) {
      length = 0
      landing = backfire = -180
    } else {
      if (!air && lift > 0.15) landing = t
      if (prior && !boost && !p.hit) backfire = t
    }
    const land = clamp(1 - (t - landing) / 9)
    const wet = !!p.cooling
    const slide = clamp(p.drift / 14)
    const damage = clamp(p.hit / 36)
    const rub = clamp((p.scrape || 0) / 9)
    const power = boost ? 1 : p.lock ? 0.51 : clamp(1 - (t - backfire) / 9)
    const stress = Math.max(land, slide * 0.87, rub * 0.81, damage)
    if (!air && (length || stress || wet || brake))
      drift(t, wet, Math.max(land, slide, damage, rub * 0.5, brake ? 0.24 : 0), fresh)
    if (p.draft) draft(t)
    if (air) length = 0
    for (const s of sides) {
      if (power > 0.01) flame(p, t, s, power)
      if (!air && stress > 0.018 && (!rub || damage || s === Math.sign(p.x || p.swing || 1))) sparks(s, t, p, stress)
    }
    glow.submit()
    ash.submit()
    prior = boost
    lift = p.flight ?? 0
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
