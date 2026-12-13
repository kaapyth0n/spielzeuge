import { gateFields } from './viaduct-fields'
import { roadMirrors } from './viaduct-mirror'
import * as T from 'three'
import { roadFrame } from './viaduct-course'
import { centre, forks, grade, lip, target } from './race-switch'
import type { Race } from './races'

type Point = [number, number, number]
const amber = 0xffb747,
  hot = 0xff4664,
  ivory = 0xfffce3,
  night = 0x150b27,
  steel = 0x342440,
  carbon = 0x241933,
  ice = 0x41ffe6,
  foam = 0xebffff,
  purple = 0xb060ff

// The geometry follows the same banked centreline as tyres, including
// the seam of the sloping deck. Long marks are tessellated every few metres.
export function fixtures(scene: T.Scene, race: Race) {
  const pos: number[] = [],
    col: number[] = [],
    pages: number[][] = [],
    shine: number[] = [],
    colour = new T.Color(),
    local = new T.Vector3()
  let s = 0,
    x = 0
  const transform = new Map<number, T.Matrix4>()
  function vertex(x1: number, h: number, d: number, tint: number, gain: number, glare: number) {
    const z = s + d
    let m = transform.get(z)
    if (!m) {
      m = roadFrame(race, z)
      transform.set(z, m)
    }
    local.set(x + x1, h, 0).applyMatrix4(m)
    pos.push(local.x, local.y, local.z)
    colour.setHex(tint).multiplyScalar(gain)
    col.push(colour.r, colour.g, colour.b)
    shine.push(glare)
  }
  function quad(a: Point, b: Point, c: Point, d: Point, tint: number, gain = 1, glare = 0) {
    const j = pos.length / 3
    for (const v of [a, b, c, d]) vertex(...v, tint, gain, glare)
    const page = Math.max(0, Math.floor((s + a[2]) / 24))
    const indices = (pages[page] ??= [])
    indices.push(j, j + 1, j + 2, j, j + 2, j + 3)
  }
  function front(u: number, v: number, z: number, w: number, h: number, paint: number, glare = 0) {
    quad([u - w / 2, v, z], [u + w / 2, v, z], [u + w / 2, v + h, z], [u - w / 2, v + h, z], paint, 1, glare)
  }
  function stripe(l: number, r: number, a: number, b: number, h: number, k: number, tint: number, glare = 0) {
    quad([l, h, a], [r, h, a], [r, k, b], [l, k, b], tint, 1, glare)
  }
  function arrows(radius: number, d: number, y: number, tint: number, tangent = 0) {
    for (const side of [-1, 1]) {
      const u = side * radius
      quad(
        [u, y, d],
        [0, y + 1.04 * tangent, d + 1.04],
        [0, y + 1.74 * tangent, d + 1.74],
        [u, y + 0.7 * tangent, d + 0.7],
        tint,
        1,
        2
      )
    }
  }
  // These signs are lit only on the approach. At racing speed the inlaid
  // pad itself projects to less than one pixel in height at decision range.
  function beacon(clear: boolean) {
    const tint = clear ? ice : hot
    const base = 2.29
    front(0, base, 0, 2.52, 1.67, clear ? 0x0d3348 : 0x47122c, 3)
    for (const d of [-1, 1]) {
      front(d * 1.12, base + 0.09, -0.02, 0.21, 1.49, tint, 3)
      if (clear) {
        for (const y of [base + 0.13, base + 0.81]) {
          quad([d * 0.77, y, -0.04], [0, y + 0.42, -0.04], [0, y + 0.83, -0.04], [d * 0.77, y + 0.41, -0.04], ice, 1, 3)
        }
      } else {
        const a: Point = [d * 0.53, base + 0.175, -0.04],
          b: Point = [-d * 0.53, base + 1.5, -0.04]
        quad(
          [a[0] - 0.219, a[1], a[2]],
          [a[0] + 0.219, a[1], a[2]],
          [b[0] + 0.219, b[1], b[2]],
          [b[0] - 0.219, b[1], b[2]],
          ivory,
          1,
          3
        )
      }
    }
  }
  function hazard() {
    // Centres of cars reaching beyond these scarlet studs can pass. The
    // inward facing brackets follow the exact .264 normalised threshold.
    const edge = 6.3 * 0.264
    for (const d of [-1, 1]) {
      const x = d * edge
      for (let j = 0; j < 5; j++) {
        const a = -1.24 - j * 2.84
        stripe(x, x - 0.14 * d, a, a - 1.42, 0.046, 0.046, hot, 2)
      }
      const cross = (u: number, z: number): Point => [d * u, 0.051, z]
      quad(cross(0.84, -8.1), cross(1.38, -8.1), cross(-0.84, -11.63), cross(-1.38, -11.63), hot, 1, 2)
    }
  }
  for (const gate of race.gates) {
    s = gate.s
    x = 6.3 * gate.x
    if (forks.some((f) => f.entry === s)) continue
    beacon(gate.type === 'pad')
    if (gate.type === 'pad') {
      stripe(-1.61, 1.61, -4.8, 4.2, 0.039, 0.039, 0x236f88)
      for (const i of [-1, 1]) {
        stripe(i * 1.58, i * 1.49, -4.8, 4.2, 0.062, 0.062, ice)
        stripe(i * 1.77, i * 1.69, -5.7, 4.8, 0.064, 0.064, foam)
        for (let j = 0; j < 4; j++) stripe(i * 1.71, i * 1.39, -6.8 - j * 1.4, -6.3 - j * 1.4, 0.046, 0.046, ice)
      }
      for (let j = -4; j <= 2; j += 2) arrows(1.34, j, 0.088, ice)
      continue
    }
    hazard()
    // Recessed emitter. The projected trip lines above it can shear
    // and recover; there is no solid object for the nose to drive through.
    stripe(-1.658, 1.658, -0.33, 0.33, 0.021, 0.021, night)
    stripe(-1.655, 1.655, -0.16, 0.16, 0.029, 0.029, hot, 2)
    for (const sign of [-1, 1]) {
      const u = sign * 1.56
      stripe(u, u - 0.17 * sign, -0.56, 0.63, 0.039, 0.039, amber, 2)
      for (let j = 0; j < 5; j++) {
        const tip = 0.077 + j * 0.275
        stripe(sign * tip, sign * (tip + 0.12), -0.075, 0.03, 0.046, 0.046, ivory)
      }
    }
  }
  for (const f of forks) {
    s = f.entry
    x = 0
    hazard()
    // Paint and travelling pulses, all flush with the road. Mark the
    // actual centre band where the route decision is made.
    for (let i = 0; i < 6; i++) {
      const d = 4 * i - 2
      stripe(-1.59, 1.59, d, d + 4, 0.016, 0.016, 0x451138)
      for (const side of [-1, 1]) {
        stripe(1.51 * side, 1.59 * side, d, d + 4, 0.023, 0.023, hot, 4)
        const point = (u: number, z: number): Point => [side * u, 0.035, z + d]
        quad(point(0.076, 0.48), point(1.22, 1.75), point(1.22, 2.13), point(0.076, 0.86), hot, 1, 4)
        quad(point(0.076, 1.33), point(1.22, 2.6), point(1.22, 2.74), point(0.076, 1.47), ivory, 1, 4)
      }
    }
    // Raised route, orange-white launch deck.
    x = 3.82 * f.sign
    for (let j = 0; j < lip; j += 2) {
      const h = 0.022 + j * grade,
        top = h + 2 * grade
      stripe(-2.2, 2.2, j, j + 2, h, top, carbon)
      for (const i of [-1, 1]) {
        const u = 2.19 * i
        quad([u, 0, j], [u, 0, j + 2], [u, top, j + 2], [u, h, j], steel)
        stripe(i * 1.88, u, j, j + 1.97, h + 0.013, top + 0.013, j % 4 ? amber : ivory)
        stripe(i * 1.62, i * 1.7, j, j + 2, h + 0.013, top + 0.013, amber)
        if (j % 4 === 0) stripe(i * 2.08, u, j, j + 1.58, h + 0.03, h + 0.03 + 1.58 * grade, ivory, 4)
      }
      if (j % 4 === 0) arrows(1.44, j, h + 0.03, amber, grade)
    }
    // A continuous cold-water line. The bright marks run along the drain.
    x = -3.82 * f.sign
    for (let j = 0; j < 90; j += 3) {
      stripe(-2.07, 2.07, j, j + 3, 0.017, 0.017, 0x174d7c)
      for (const i of [-1, 1]) {
        stripe(i * 1.98, i * 1.85, j, j + 3, 0.027, 0.027, ice, 4)
        const u = (0.75 + 0.48 * Math.sin(j)) * i
        stripe(u, u + 0.08, j, j + 1.89, 0.034, 0.034, ice, 4)
        stripe(i * 0.12, i * 1.6, j, j + 0.27, 0.039, 0.039, j % 2 ? purple : ice, 4)
      }
    }
    // Floating pickup has a real opening, depth and pulsing segmented rim.
    x = -f.sign * centre * 6.3
    for (let i = 0; i < 48; i++) {
      const angle = Math.PI / 24
      const xy = (j: number, r: number, z: number): Point => [
        r * Math.cos(j * angle),
        4.97 + r * Math.sin(j * angle),
        target + z,
      ]
      quad(xy(i, 2.57, 0), xy(i + 1, 2.57, 0), xy(i + 1, 2.57, 0.82), xy(i, 2.57, 0.82), steel)
      quad(xy(i, 2.24, 0), xy(i + 1, 2.24, 0), xy(i + 1, 2.24, 0.82), xy(i, 2.24, 0.82), purple)
      quad(xy(i, 2.21, 0), xy(i + 1, 2.21, 0), xy(i + 1, 2.57, 0), xy(i, 2.57, 0), i % 4 ? amber : night)
      quad(xy(i, 2.33, -0.02), xy(i + 0.88, 2.33, -0.02), xy(i + 0.88, 2.53, -0.02), xy(i, 2.53, -0.02), ivory, 1, 2)
      if (i % 2 === 0) quad(xy(i, 2.91, 0), xy(i + 1, 2.91, 0), xy(i + 1, 2.99, 0), xy(i, 2.99, 0), amber)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  geo.setAttribute('lamp', new T.Float32BufferAttribute(shine, 1))
  const offsets = [0]
  const all: number[] = []
  for (const page of pages) {
    if (page) all.push(...page)
    offsets.push(all.length)
  }
  geo.setIndex(all)
  function range(a: number, b: number) {
    const start = offsets[T.MathUtils.clamp(Math.floor(a / 24), 0, pages.length)]
    const end = offsets[T.MathUtils.clamp(Math.ceil(b / 24), 0, pages.length)]
    geo.setDrawRange(start, end - start)
  }
  const fields = gateFields(scene, race)
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const time = { value: 0 }
  const material = new T.ShaderMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    blending: T.CustomBlending,
    blendSrc: T.SrcAlphaFactor,
    blendDst: T.OneMinusSrcAlphaFactor,
    uniforms: { time, fog: { value: scene.fog?.color ?? new T.Color(0xe65e97) } },
    vertexShader: `
    attribute float lamp;
    varying vec3 vColour;
    uniform float time;
    varying float depth;
    varying float beacon;
    void main() {
      vec4 p=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*p;
      beacon=step(2.5,lamp)*(1.-step(3.5,lamp));
      float strobe=(lamp==0.||beacon>.5)?1.:lamp==2.?.72+.28*cos(position.z*.76+time*.12):.63+.37*lamp*sin(time*.27);
      if(lamp>3.5){
        float pulse=fract((-position.z-.347*time)*.072);
        strobe=.59+1.84*smoothstep(.57,1.,pulse);
      }
      vColour=color*strobe;
      depth=-p.z;
    }`,
    fragmentShader: `
      varying vec3 vColour;
      varying float depth;
    varying float beacon;
      uniform vec3 fog;
      void main(){
        float fade=smoothstep(83.,245.,depth);
        if(depth>246.)discard;
        float amount=beacon>.5?smoothstep(19.,34.,depth)*(1.-smoothstep(102.,141.,depth)):1.;
        if(amount<.01)discard;
        gl_FragColor=vec4(mix(vColour,fog,fade),amount);
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new T.Mesh(geo, material)
  mesh.name = 'Aurora • launch lanes'
  mesh.frustumCulled = false
  mesh.renderOrder = 1.1
  const forward = new T.Vector3()
  mesh.onBeforeRender = (_renderer, _scene, camera) => {
    const s = -camera.position.z
    const front = camera.getWorldDirection(forward).z < 0
    range(s - (front ? 56 : 283), s + (front ? 283 : 56))
  }
  const wet = roadMirrors.get(scene)
  if (wet)
    wet.add(
      geo,
      range,
      new T.ShaderMaterial({
        side: T.DoubleSide,
        vertexColors: true,
        uniforms: { grade: wet.plane },
        vertexShader: `
    uniform vec4 grade;
    attribute float lamp;
    varying vec4 paint;
    void main(){
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      paint=vec4(sqrt(color),lamp>2.5?-.1:dot(grade,vec4(position,1.)));
    }`,
        fragmentShader: `
    varying vec4 paint;
    void main(){
      if(paint.a<.139)discard;
      gl_FragColor=vec4(paint.rgb,1.);
    }`,
      })
    )
  scene.add(mesh)
  return {
    update(t: number) {
      time.value = reduced ? 0 : t
      fields.update(t)
    },
    dispose() {
      fields.dispose()
      geo.dispose()
      material.dispose()
      mesh.removeFromParent()
    },
  }
}
