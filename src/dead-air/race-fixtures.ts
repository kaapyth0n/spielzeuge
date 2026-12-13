import * as T from 'three'
import { roadFrame } from './viaduct-course'
import { centre, forks, grade, lip, target } from './race-switch'
import type { Race } from './races'

type Point = [number, number, number]
const amber = 0xffb747,
  hot = 0xff4664,
  ivory = 0xfffce3,
  night = 0x150b27,
  edge = 0x7d628e,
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
    indices: number[] = [],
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
    indices.push(j, j + 1, j + 2, j, j + 2, j + 3)
  }
  function front(u: number, v: number, z: number, w: number, h: number, paint: number, glare = 0) {
    quad([u - w / 2, v, z], [u + w / 2, v, z], [u + w / 2, v + h, z], [u - w / 2, v + h, z], paint, 1, glare)
  }
  function stripe(l: number, r: number, a: number, b: number, h: number, k: number, tint: number, glare = 0) {
    quad([l, h, a], [r, h, a], [r, k, b], [l, k, b], tint, 1, glare)
  }
  function box(u: number, v: number, z: number, w: number, h: number, d: number, tint: number, gain = 1) {
    const l = u - w / 2,
      r = u + w / 2,
      a = z - d / 2,
      b = z + d / 2
    front(u, v, a, w, h, tint)
    for (const i of [l, r]) quad([i, v, a], [i, v, b], [i, v + h, b], [i, v + h, a], tint, 0.56 * gain)
    quad([l, v + h, a], [r, v + h, a], [r, v + h, b], [l, v + h, b], tint, 1.34 * gain)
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
  for (const gate of race.gates) {
    s = gate.s
    x = 6.3 * gate.x
    if (forks.some((f) => f.entry === s)) continue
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
    // Rub rails, bolted legs, hazard striping and alternating amber strobes.
    box(0, 0.14, 0, 2.77, 0.98, 0.85, night)
    box(0, 0.18, -0.18, 2.68, 0.9, 0.68, 0x882236)
    front(0, 0.29, -0.53, 2.58, 0.65, 0xd71649)
    front(0, 1.035, -0.54, 2.64, 0.064, hot)
    front(0, 0.181, -0.54, 2.64, 0.068, hot)
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const w = i * 0.41
        quad(
          [sign * w, 0.33, -0.55],
          [sign * (w + 0.208), 0.33, -0.55],
          [sign * (w + 0.424), 0.92, -0.55],
          [sign * (w + 0.216), 0.92, -0.55],
          ivory
        )
      }
      const u = sign * 1.12
      box(u, 0, 0, 0.33, 0.2, 1.68, carbon)
      box(u, 1.1, 0, 0.26, 0.23, 0.27, night)
      box(u, 1.32, 0, 0.18, 0.17, 0.22, hot)
      front(u, 1.33, -0.12, 0.19, 0.16, amber, sign)
      for (let j = 0; j < 3; j++) stripe(u - 0.17, u + 0.17, -1.0 - 1.6 * j, -1.47 - 1.6 * j, 0.047, 0.047, hot)
    }
    front(0, 0.29, -0.565, 0.1, 0.65, night)
  }
  for (const f of forks) {
    s = f.entry
    x = 0
    for (let i = 0; i < 6; i++) {
      const z = 4 * i
      box(0, 0, z, 2.76, 0.76, 3.98, steel)
      box(0, 0.71, z, 2.79, 0.084, 3.82, hot)
      for (const side of [-1, 1]) box(1.37 * side, 0.49, z, 0.13, 0.09, 3.98, ivory)
    }
    box(0, 0, -1.75, 2.65, 1.46, 1.04, night)
    for (let i = 0; i < 5; i++) {
      const left = -1.24 + 0.48 * i
      quad([left, 0.1, -2.31], [left + 0.27, 0.1, -2.31], [left + 0.54, 1.35, -2.31], [left + 0.27, 1.35, -2.31], hot)
    }
    for (const side of [-1, 1]) {
      box(side * 0.95, 1.45, -1.72, 0.23, 0.31, 0.31, carbon)
      front(side * 0.95, 1.62, -1.91, 0.24, 0.14, ivory, side)
    }
    // Raised route, orange-white launch deck.
    x = 3.82 * f.sign
    for (let j = 0; j < lip; j += 2) {
      const h = 0.035 + j * grade,
        top = h + 2 * grade
      stripe(-2.2, 2.2, j, j + 2, h, top, carbon)
      for (const i of [-1, 1]) {
        const u = 2.19 * i
        quad([u, 0, j], [u, 0, j + 2], [u, top, j + 2], [u, h, j], steel)
        stripe(i * 1.88, u, j, j + 1.97, h + 0.013, top + 0.013, j % 4 ? amber : ivory)
        stripe(i * 1.62, i * 1.7, j, j + 2, h + 0.013, top + 0.013, amber)
        if (j % 4 === 0) {
          box(i * 2.15, h, j, 0.132, 0.59, 0.19, edge)
          front(i * 2.15, h + 0.21, j - 0.117, 0.14, 0.31, amber)
        }
      }
      if (j % 4 === 0) arrows(1.44, j, h + 0.03, amber, grade)
    }
    // A continuous cold-water line. The bright marks run along the drain.
    x = -3.82 * f.sign
    for (let j = 0; j < 90; j += 3) {
      stripe(-2.07, 2.07, j, j + 3, 0.043, 0.043, 0x174d7c)
      for (const i of [-1, 1]) {
        stripe(i * 1.98, i * 1.85, j, j + 3, 0.066, 0.066, ice)
        const u = (0.75 + 0.48 * Math.sin(j)) * i
        stripe(u, u + 0.08, j, j + 1.89, 0.063, 0.063, ice, 2)
        stripe(i * 0.12, i * 1.6, j, j + 0.27, 0.069, 0.069, j % 2 ? purple : ice, 2)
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
  geo.setIndex(indices)
  const time = { value: 0 }
  const material = new T.ShaderMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    uniforms: { time },
    vertexShader: `
    attribute float lamp;
    varying vec3 vColour;
    uniform float time;
    varying float depth;
    void main() {
      vec4 p=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*p;
      float strobe=lamp==0.?1.:lamp==2.?.72+.28*cos(position.z*.76+time*.12):.63+.37*lamp*sin(time*.27);
      vColour=color*strobe;
      depth=-p.z;
    }`,
    fragmentShader: `
      varying vec3 vColour;
      varying float depth;
      void main(){
        float fade=smoothstep(83.,245.,depth);
        if(depth>246.)discard;
        gl_FragColor=vec4(mix(vColour,vec3(.39,.085,.23),fade),1.);
        #include <colorspace_fragment>
      }`,
  })
  const mesh = new T.Mesh(geo, material)
  mesh.frustumCulled = false
  scene.add(mesh)
  return {
    update(t: number) {
      time.value = t
    },
    dispose() {
      geo.dispose()
      material.dispose()
      mesh.removeFromParent()
    },
  }
}
