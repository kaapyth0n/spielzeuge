import { roadMirrors } from './viaduct-mirror'
import * as T from 'three'
import { roadFrame } from './viaduct-course'
import { forks, grade, hoop, lip, target } from './race-switch'
import type { Race } from './types'

type Point = [number, number, number]
const amber = 0xffb747,
  hot = 0xff4664,
  ivory = 0xfffce3,
  night = 0x150b27,
  steel = 0x342440,
  carbon = 0x241933,
  ice = 0x41ffe6,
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
    // Floating pickup has a real opening, depth and pulsing segmented rim. It
    // hangs where the jump leads.
    x = f.sign * hoop.x * 6.3
    for (let i = 0; i < 48; i++) {
      const angle = Math.PI / 24
      const xy = (j: number, r: number, z: number): Point => [
        r * Math.cos(j * angle),
        hoop.y + r * Math.sin(j * angle),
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
    },
    dispose() {
      geo.dispose()
      material.dispose()
      mesh.removeFromParent()
    },
  }
}
