import * as T from 'three'
import { Panels, type Paint, type V, glow, carbon, metal, steel, ink, sides, tau } from './interceptor-mesh'

// The port service platform sits beside the night line. Both courses use
// the same pit apron. Behind it are either the commuter bridge or the
// offshore machines of the Breakwater.
const cyan = glow(0x71ecff),
  pink = glow(0xff1868),
  amber = glow(0xffb43d)
const ember: Paint = [0xff2337, 7]
const orange: Paint = [0xcb422c, 1]
const zinc: Paint = [0xdeddec, 1]
const slate: Paint = [0x1e1e3d, 1]

function piers(g: Panels) {
  const rail = (a: V, b: V) => {
    const dx = b[0] - a[0],
      dz = b[2] - a[2]
    const divisions = Math.ceil(Math.hypot(dx, dz) / 2.52)
    for (const y of [0.23, 0.61, 0.955]) g.rod(y === 0.955 ? steel : metal, [a[0], y, a[2]], [b[0], y, b[2]], 0.036, 5)
    for (let i = 0; i <= divisions; i++) {
      const x = a[0] + (dx * i) / divisions,
        z = a[2] + (dz * i) / divisions
      g.box(carbon, x, 0.488, z, 0.083, 0.977, 0.083)
      g.box(metal, x, 0.104, z, 0.177, 0.208, 0.177)
      if (i % 3 === 0) g.box(i % 2 ? amber : cyan, x, 0.876, z, 0.094, 0.1, 0.094)
    }
  }
  rail([-11, 0, 10.48], [12, 0, 10.48])
  rail([12, 0, 10.48], [12, 0, -12])
  g.box(slate, 0.52, 0.025, 10.53, 23.18, 0.05, 0.27)
  g.box(slate, 12.1, 0.025, -0.74, 0.34, 0.05, 22.764)
  // Suspended charging harnesses and a pair of tall docking latches.
  for (const s of sides) {
    const x = 8.71,
      z = s > 0 ? -1.35 : -6.21
    for (const shift of [-0.403, 0.403]) {
      g.box(carbon, x + shift, 3.8, z, 0.156, 7.6, 0.15)
      g.box(metal, x + shift, 3.8, z - 0.063, 0.176, 7.6, 0.05)
    }
    for (let k = 0; k < 8; k++) {
      const a = k % 2 === 0 ? 0.391 : -0.391
      g.rod(metal, [x + a, k * 0.926, z], [x - a, (k + 1) * 0.926, z], 0.05, 4)
    }
    g.box(ink, x, 0.74, z, 1.14, 1.48, 0.61)
    g.box(orange, x, 0.777, z, 1.16, 0.417, 0.64)
    g.box(steel, x, 1.45, z, 1.21, 0.114, 0.69)
    g.box(s === 1 ? pink : cyan, x - 0.5, 2.77, z, 0.094, 2.63, 0.092)
    g.box(ink, x - 0.69, 2.31, z, 0.35, 0.92, 0.339)
    g.box(s === 1 ? pink : cyan, x - 0.883, 2.43, z, 0.048, 0.558, 0.291)
    g.box(ink, x, 6.16, z, 1.21, 0.47, 0.77)
    g.rod(metal, [x, 7.09, z], [x, 8.15, z], 0.03, 5)
    g.rod(ember, [x, 8.13, z], [x, 8.29, z], 0.066, 5)
  }
  for (const d of [0, 0.49]) {
    let a: V = [8.71, 4.2 + d, -6.21]
    for (let k = 1; k <= 25; k++) {
      const u = k / 25
      const next: V = [
        8.71 - 0.24 * Math.sin(u * Math.PI),
        4.2 + d - (1.4 - d) * Math.sin(u * Math.PI),
        -6.21 + 4.86 * u,
      ]
      g.rod(ink, a, next, 0.019, 4)
      a = next
    }
  }
  for (const s of sides) {
    for (let j = 0; j < 4; j++) {
      const x = -8.94 + j * 3.94,
        z = 9.61
      if (j > 1) continue
      g.box(ink, x, 0.68, z, 3.89, 1.36, 1.2)
      g.box(j === 1 ? orange : steel, x, 0.64, z, 3.814, 1.18, 1.25)
      for (let k = 0; k < 17; k++)
        g.box(j === 1 ? orange : metal, x - 1.822 + k * 0.226, 0.64, z + 0.628 * s, 0.106, 1.091, 0.083)
      for (const sign of sides) g.box(metal, x + sign * 1.86, 0.68, z + 0.631 * s, 0.114, 1.36, 0.091)
    }
  }
  // Twin cable runs descending from the frame, away from the turntable.
  for (const s of sides) {
    let prev: V = [-8.51, 0.254, 1.7 + s * 0.13]
    for (let i = 0; i < 36; i++) {
      const u = i / 35
      const a: V = [
        -8.51 + 4.74 * Math.sin(u * Math.PI) + s * 0.115,
        0.023,
        1.7 + u * 2.85 + 0.9 * Math.sin(u * tau) + s * 0.061,
      ]
      g.rod(s < 0 ? ink : orange, prev, a, 0.024, 5)
      prev = a
    }
  }
}

function service(g: Panels) {
  // Air compressors, stacked slicks, lift hose and low tool drawers.
  for (let i = 0; i < 6; i++) {
    const x = -8.49 + 3.4 * i,
      z = -10.89
    g.box(slate, x, 2.39, z, 3.4, 4.78, 0.482)
    g.box(ink, x, 1.873, z + 0.272, 2.973, 3.59, 0.182)
    for (let j = 0; j < 15; j++) {
      const y = 0.417 + j * 0.212
      g.box(j % 3 === 0 ? metal : carbon, x, y, z + 0.388, 2.71, 0.19, 0.076)
    }
    g.box(carbon, x, 3.87, z + 0.445, 3.364, 0.363, 0.591)
    g.box(i % 2 ? pink : cyan, x, 3.81, z + 0.77, 2.83, 0.061, 0.043)
    g.box(metal, x - 1.607, 2.16, z + 0.42, 0.18, 4.32, 0.56)
    g.box(metal, x - 1.607, 0.52, z + 0.44, 0.41, 1.04, 0.71)
    g.box(i % 2 ? cyan : amber, x - 1.607, 1.71, z + 0.731, 0.044, 1.02, 0.024)
    g.box(orange, x, 0.226, z + 0.442, 2.67, 0.147, 0.079)
    g.box(zinc, x, 0.364, z + 0.442, 2.67, 0.032, 0.079)
    for (let k = 0; k < 3; k++) {
      const y = 2.08 - 0.119 * k
      g.rod(i % 2 ? cyan : amber, [x - 0.412, y - 0.237, z + 0.46], [x, y, z + 0.46], 0.036, 4)
      g.rod(i % 2 ? cyan : amber, [x + 0.412, y - 0.237, z + 0.46], [x, y, z + 0.46], 0.036, 4)
    }
  }
  g.box(metal, 0, 4.22, -9.41, 21.32, 0.187, 3.75)
  g.box(carbon, 0, 4.22, -7.521, 21.32, 0.38, 0.174)
  g.box(pink, 0, 4.22, -7.42, 20.86, 0.042, 0.049)
  g.box(slate, -10.51, 2.2, -1, 1.51, 4.4, 18.86)
  g.box(carbon, -8.84, 4.43, -1, 4.77, 0.27, 19.1)
  g.box(ink, -6.431, 4.31, -1, 0.16, 0.44, 19.24)
  g.box(cyan, -6.332, 4.331, -1, 0.06, 0.053, 19.17)
  for (let i = -2; i < 3; i++) {
    const z = i * 3.66 - 1
    g.box(carbon, -9.66, 2.11, z, 0.34, 4.22, 3.64)
    g.box(metal, -9.388, 1.94, z - 1.71, 0.53, 3.88, 0.18)
    g.box(i % 2 ? pink : cyan, -9.079, 2.11, z - 1.71, 0.088, 2.24, 0.072)
    g.box(ink, -9.456, 2.52, z, 0.12, 1.56, 2.901)
    g.box(i % 2 ? steel : metal, -9.372, 2.52, z, 0.092, 1.426, 2.821)
    for (let j = 0; j < 5; j++) g.box(ink, -9.28, 2.52, z + (j - 2) * 0.49, 0.14, 1.488, 0.048)
    for (const s of sides) g.box(ink, -9.27, 2.52 + 0.44 * s, z, 0.121, 0.043, 2.867)
    g.box(orange, -9.33, 1.111, z, 0.42, 0.239, 3.27)
    g.box(cyan, -8.41, 4.194, z, 0.092, 0.064, 2.07)
    g.rod(metal, [-8.9, 3.05, z + 1.867], [-6.44, 4.396, z + 1.867], 0.063, 4)
  }
  for (const [x, z] of [
    [-5.67, 4.41],
    [4.36, -6.27],
    [5.91, 2.28],
    [-7.89, -4.73],
  ]) {
    g.box(ink, x, 0.13, z, 1.143, 0.21, 0.76)
    g.box(orange, x, 0.587, z, 1.08, 0.738, 0.684)
    g.box(ink, x, 0.964, z, 1.14, 0.074, 0.769)
    for (const s of sides) {
      for (let j = 0; j < 5; j++) {
        g.box(carbon, x, 0.288 + j * 0.131, z + 0.344 * s, 0.956, 0.099, 0.022)
        g.box(steel, x, 0.301 + j * 0.131, z + 0.371 * s, 0.801, 0.031, 0.034)
      }
      g.box(metal, x + 0.436 * s, 1.03, z, 0.072, 0.149, 0.22)
      g.box(s === 1 ? pink : cyan, x + 0.558 * s, 0.621, z, 0.031, 0.51, 0.076)
      const tire: V = [x + 1.063, 0.349, z + 0.216 * s]
      g.ring(
        ink,
        tire,
        [
          [0.267, -0.164],
          [0.322, -0.157],
          [0.351, -0.113],
          [0.351, 0.121],
          [0.314, 0.157],
          [0.26, 0.162],
          [0.241, 0.111],
          [0.241, -0.144],
          [0.267, -0.164],
        ],
        18
      )
      g.ring(
        s < 0 ? metal : orange,
        tire,
        [
          [0.295, s * 0.168],
          [0.303, s * 0.168],
        ],
        18
      )
    }
  }
}

function horizon(g: Panels, night: boolean) {
  let seed = 846
  const dice = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  // Distant flats are single-sided extrusions facing the centre. Leave
  // a clear slice of sky between the cranes for the sun at low tide.
  for (let i = 0; i < 135; i++) {
    const a = (i / 135) * tau,
      r = 56 + dice() * 24
    const front = a < 1.24 && a > 0.03
    const h = front ? (night ? 0.76 : 1.55) + dice() * 1.85 : 2.41 + dice() ** 1.6 * 15.3
    const w = 2.02 + dice() * 3.88
    const x = Math.cos(a),
      z = Math.sin(a)
    const plate = (c: Paint, l: number, b: number, width: number, height: number, d = 0) => {
      const p = (u: number, y: number): V => [x * (r - d) - z * u, y, z * (r - d) + x * u]
      g.face(c, p(l, b), p(l + width, b), p(l + width, b + height), p(l, b + height))
    }
    plate(i % 4 === 0 ? metal : slate, -w / 2, -1, w, h + 1)
    if (i % 4 === 1) plate(cyan, -w / 2, h - 0.27, w, 0.086, 0.02)
    if (i % 3 === 1) {
      plate(ink, 0.3, h - 0.51, 0.051, 2, 0.021)
      plate(ember, 0.277, h + 1.44, 0.093, 0.12, 0.021)
    }
    for (let f = 0; f < 7; f++) {
      const y = 0.15 + dice() * (h - 0.51)
      plate(
        dice() < 0.38 ? pink : dice() < 0.38 ? cyan : amber,
        (dice() - 0.62) * w * 0.73,
        y,
        0.081 + dice() * 0.262 * w,
        0.078,
        0.072
      )
    }
  }
  for (const [x, z] of [
    [-4.9, 27],
    [31, 2.67],
  ]) {
    const m = x > 0 ? -1 : 1
    const shape = night ? metal : orange
    for (const s of sides) {
      g.rod(ink, [x + s * 1.76, -1, z], [x + s * 0.43, 6.17, z], 0.191, 5)
      g.rod(shape, [x + s * 0.53, 6.17, z], [x + s * 0.08, 10.36, z], 0.084, 5)
    }
    g.box(slate, x, 3.59, z, 2.7, 0.377, 1.81)
    g.box(shape, x, 4.51, z, 1.39, 1.6, 1.391)
    g.box(shape, x, 6.2, z, 7.14, 0.43, 0.81)
    g.box(cyan, x, 6.26, z - 0.419, 6.97, 0.035, 0.042)
    const point: V = [x + 8.88 * m, 7.93, z]
    g.rod(shape, [x, 6.239, z], point, 0.157, 4)
    g.rod(shape, [x, 6.661, z], point, 0.085, 4)
    g.rod(ink, [x, 10.3, z], point, 0.038, 4)
    g.rod(ink, [x, 10.3, z], [x - m * 3.47, 6.23, z], 0.036, 4)
    for (const s of sides) g.rod(ink, point, [point[0] + s * 0.11, 3.427, z], 0.027, 3)
    g.box(slate, point[0], 3.286, z, 0.51, 0.32, 0.31)
    g.box(ember, x, 10.36, z, 0.133, 0.131, 0.13)
  }
  if (!night) {
    g.box(ink, 0, 1.52, 20.37, 63, 0.448, 2.55)
    g.box(cyan, 0, 1.602, 19.051, 63, 0.039, 0.037)
    for (let j = -5; j <= 5; j++) {
      g.box(metal, j * 5.61, 0.269, 20.32, 0.693, 2.08, 0.98)
      g.box(steel, j * 5.61, 1.109, 20.32, 1.99, 0.313, 1.208)
    }
  }
}

function carriages(g: Panels) {
  for (let i = 0; i < 4; i++) {
    const x = i * 7.27
    g.box(ink, x, 0.946, 0, 6.89, 1.791, 1.81)
    g.box(zinc, x, 1.771, 0, 6.84, 0.151, 1.807)
    g.box(orange, x, 0.483, 0, 6.877, 0.364, 1.821)
    g.box(pink, x, 0.665, 0, 6.87, 0.038, 1.834)
    for (let k = 0; k < 8; k++) {
      const q = x + (k - 3.5) * 0.8
      g.box((k + i) % 5 === 0 ? steel : amber, q, 1.183, 0, 0.643, 0.668, 1.821)
      g.box(ink, q, 1.414, 0, 0.649, 0.064, 1.831)
    }
    g.box(i === 3 ? cyan : ember, x + 3.469, 0.702, 0, 0.05, 0.184, 1.24)
  }
}
// The harbour ferry comes into view beneath the offshore turbines.
function ferry(g: Panels) {
  const keel: V[] = [
    [-6, 0.004, -0.51],
    [6.76, 0.004, -0.51],
    [5.86, 0.911, -0.89],
    [-6.23, 0.911, -0.89],
  ]
  const twin = keel.map(([x, y, z]): V => [x, y, -z])
  g.join(carbon, keel, twin)
  g.face(carbon, ...keel)
  g.face(carbon, ...twin)
  g.box(metal, -0.15, 0.93, 0, 12.41, 0.2, 1.85)
  g.box(cyan, -0.16, 0.862, 0, 12.2, 0.069, 1.88)
  g.box(slate, -0.34, 1.574, 0, 10.43, 1.112, 1.67)
  g.box(orange, -0.34, 2.053, 0, 10.54, 0.088, 1.73)
  g.box(zinc, -0.29, 2.18, 0, 10.89, 0.093, 1.81)
  for (let i = 0; i < 16; i++) {
    const x = -5 + i * 0.62
    g.box(i === 2 || i === 13 ? steel : amber, x, 1.64, 0, 0.49, 0.56, 1.71)
    g.box(metal, x, 1.765, 0, 0.522, 0.042, 1.723)
  }
  g.box(zinc, -3.3, 2.633, 0, 2.06, 1.1, 1.41)
  g.box(ink, -3.29, 2.912, 0, 2.17, 0.442, 1.46)
  g.box(cyan, -3.297, 2.906, 0, 2.224, 0.28, 1.49)
  g.box(slate, -3.201, 3.221, 0, 2.58, 0.184, 1.73)
  g.rod(metal, [-2.65, 3.3, 0], [-2.65, 4.76, 0], 0.041)
  g.rod(ember, [-2.65, 4.72, 0], [-2.65, 4.88, 0], 0.077)
  g.box(carbon, 0.78, 2.61, 0, 1.04, 0.83, 0.642)
  g.box(orange, 0.78, 2.927, 0, 1.06, 0.144, 0.664)
  for (const s of sides) {
    for (let i = 0; i < 6; i++)
      g.ring(
        ink,
        [i * 1.74 - 4.3, 0.67, s * 0.967],
        [
          [0.277, 0],
          [0.268, s * 0.119],
          [0.131, s * 0.116],
          [0.129, 0],
        ],
        9
      )
    g.rod(steel, [-0.6, 2.22, s * 0.69], [4.99, 2.22, s * 0.69], 0.033, 4)
    for (let i = 0; i < 9; i++) {
      const d = (i / 8) ** 2
      g.rod(cyan, [6 + 3.46 * d, 0.131, s * (1.02 + 0.46 * d)], [6.32 + 3.8 * d, 0.131, s * (1.09 + 0.4 * d)], 0.014, 3)
    }
  }
}

function blade(g: Panels) {
  for (let i = 0; i < 3; i++) {
    const a = (i * tau) / 3
    const point = (d: number, s: number): V => [d * Math.cos(a) - s * Math.sin(a), s * Math.cos(a) + d * Math.sin(a), 0]
    g.face(zinc, point(0.14, -0.132), point(1.47, -0.22), point(6.11, 0.021), point(1.49, 0.29), point(0.14, 0.08))
    g.face(orange, point(4.81, -0.04), point(6.13, 0.021), point(4.81, 0.112))
    g.rod(ember, point(5.96, 0.014), point(6.07, 0.014), 0.049, 5)
  }
  g.rod(metal, [0, 0, -0.418], [0, 0, 0.418], 0.395, 12, true)
  g.rod(cyan, [0, 0, -0.45], [0, 0, -0.435], 0.238, 12, true)
}

export function quay() {
  const scene = new T.Group()
  const tone = { value: 0 },
    time = { value: 0 }
  const lit = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { tone, time },
    vertexShader: `
    attribute vec4 enamel;
    varying vec4 c;
    varying vec3 N,P;
    void main(){
      c=enamel;
      vec4 point=modelMatrix*vec4(position,1.);
      N=mat3(modelMatrix)*normal;
      P=point.xyz;
      gl_Position=projectionMatrix*viewMatrix*point;
    }`,
    fragmentShader: `
    varying vec4 c;
    varying vec3 N,P;
    uniform float tone,time;
    void main(){
      vec3 n=normalize(N);
      float depth=length(P.xz);
      vec3 shade=mix(vec3(.108,.065,.247),vec3(.039,.071,.22),tone);
      vec3 rim=mix(vec3(.98,.232,.082),vec3(.163,.782,.944),tone);
      float f=.5+.5*dot(n,normalize(vec3(-.84,.71,-.25)));
      vec3 rgb=c.rgb*(f*rim*.69+shade*.93);
      rgb+=rim*.035*max(0.,n.y)+shade*.039;
      rgb+=.006*vec3(.18,.331,.61)*P.y;
      if(c.w>4.5){
        float power=c.w>6.5?.22+.78*smoothstep(.55,.95,sin(time*3.9+P.x*.2)):1.;
        rgb=c.rgb*power*1.32;
      }
      float fog=smoothstep(9.,68.,depth);
      rgb=mix(rgb,mix(vec3(.236,.043,.144),vec3(.031,.111,.215),tone),fog*.69);
      gl_FragColor=vec4(rgb,1.);
      #include <colorspace_fragment>
    }`,
  })
  const build = (paint: (g: Panels) => void) => {
    const g = new Panels()
    paint(g)
    const mesh = new T.Mesh(g.finish(), lit)
    scene.add(mesh)
    return mesh
  }
  const steady = build((g) => {
    piers(g)
    service(g)
  })
  const bridge = build((g) => horizon(g, false))
  const night = build((g) => horizon(g, true))
  const train = build(carriages)
  const vessel = build(ferry)
  const rotors = [
    [26, 7.6, 35],
    [-13, 8, 29],
    [28, 8, -11],
  ].map(([x, y, z]) => {
    const mesh = build(blade)
    mesh.position.set(x, y, z)
    mesh.rotation.y = 0.72
    return mesh
  })
  const supports = build((g) => {
    for (const {
      position: { x, y, z },
    } of rotors) {
      g.rod(steel, [x, 0, z], [x, y, z], 0.172, 7)
      g.rod(ember, [x, y + 0.21, z], [x, y + 0.44, z], 0.069, 5)
    }
  })
  return {
    scene,
    step(t: number, course: number) {
      tone.value = course
      time.value = t
      bridge.visible = train.visible = !course
      train.position.set(-49 + ((t * 5.34 + 26) % 83), 1.77, 20.37)
      night.visible = supports.visible = vessel.visible = !!course
      vessel.position.set(45 - ((t * 2.83 + 16.7) % 78), 0.063 * Math.sin(t * 2.04), 20.31)
      vessel.rotation.z = 0.014 * Math.sin(t * 1.2)
      for (let i = 0; i < rotors.length; i++) {
        rotors[i].visible = !!course
        rotors[i].rotation.z = t * 0.473 + i
      }
    },
    dispose() {
      for (const o of [steady, bridge, night, train, vessel, ...rotors, supports]) o.geometry.dispose()
      lit.dispose()
    },
  }
}
