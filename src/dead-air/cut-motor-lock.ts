import * as T from 'three'
import {
  Panels,
  type V,
  type Paint,
  sides,
  ink,
  chrome,
  metal,
  white,
  glow,
  amber,
  steel,
  tau,
  porcelain,
  curve,
} from './interceptor-mesh'
import { lights, type Workshop } from './cut-motor-light'

const cyan = glow(0x43faff),
  hot = glow(0xff1742)
const rust = 0xcd3b21
const { sin, cos } = Math

// Pressure door 07. The round drive locks both halves together, then parks
// on the left before the camera travels through. There is a borrowed cabin
// past the last rail. Steam rising from a cup gives the line its answer.
export function airlock(shop: Workshop, scene: T.Scene) {
  const f = new Panels()
  const leaves: T.Mesh[] = []
  const pins: T.Mesh[] = []
  const aisle: V[] = []
  for (const d of sides) {
    const g = new Panels()
    g.box(ink, d * 1.63, 2.52, 0, 3.257, 5.04, 0.38)
    g.lens(0x514366, d * 1.68, 2.541, 0.174, 3.162, 4.84, 0.177, 0.14)
    g.lens(ink, d * 1.73, 2.54, 0.352, 2.476, 4.302, 0.023, 0.34)
    for (let i = 0; i < 30; i++) {
      const y = 0.562 + i * 0.136
      const taper = i < 3 ? (3 - i) * 0.101 : i > 26 ? (i - 26) * 0.101 : 0
      g.box(i % 2 ? metal : 0x43304f, d * 1.732, y, 0.383, 2.356 - taper * 2, 0.115, 0.037)
    }
    for (const n of [0.214, 2.981]) {
      for (let j = 0; j < 20; j++) {
        const y = 0.399 + j * 0.215
        g.lens(ink, d * n, y, 0.395, 0.097, 0.097, 0.02, 0.026)
        g.lens(steel, d * n, y, 0.416, 0.065, 0.065, 0.035, 0.02)
      }
    }
    const sign = (paint: Paint, x: number, y: number, u: number, v: number, t = 0.083) => {
      g.rod(paint, [x, y, t > 0.08 ? 0.466 : 0.566], [u, v, t > 0.08 ? 0.466 : 0.566], t, 8, true)
    }
    if (d === -1) {
      for (const y of [2.035, 3.015]) sign(porcelain, -2.324, y, -1.682, y)
      for (const x of [-2.324, -1.682]) sign(porcelain, x, 2.036, x, 3.015)
    } else {
      sign(porcelain, 1.598, 3.013, 2.309, 3.013)
      sign(porcelain, 2.308, 3.013, 1.73, 2.011)
    }
    for (const y of [1.124, 3.89]) {
      g.lens(ink, d * 1.708, y, 0.396, 2.461, 0.636, 0.109, 0.094)
      g.lens(rust, d * 1.708, y, 0.508, 2.432, 0.592, 0.013, 0.087)
      g.lens(ink, d * 1.708, y, 0.522, 2.194, 0.343, 0.012, 0.052)
      for (let i = 0; i < 9; i++) {
        const x = d * (0.831 + i * 0.199)
        sign(i % 2 ? 0xf9bc41 : steel, x, y - 0.119, x + 0.139 * d, y + 0.119, 0.061)
      }
      g.lens(white, d * 0.578, y, 0.523, 0.073, 0.309, 0.021, 0.022)
    }
    for (const y of [1.695, 3.354]) {
      g.rod(chrome, [d * 0.092, y, 0.495], [d * 0.436, y, 0.495], 0.056, 10)
      g.box(ink, d * 0.362, y, 0.483, 0.244, 0.208, 0.303)
      g.box(amber, d * 0.341, y, 0.639, 0.129, 0.054, 0.021)
    }
    g.box(hot, d * 0.061, 2.502, 0.207, 0.032, 4.818, 0.086)
    g.lens(metal, d * 0.575, 2.52, 0.403, 0.548, 1.465, 0.234, 0.089)
    g.lens(rust, d * 0.444, 2.52, 0.643, 0.506, 1.211, 0.064, 0.045)
    g.lens(ink, d * 0.472, 2.52, 0.709, 0.285, 1.112, 0.031, 0.072)
    for (let i = 0; i < 10; i++) g.box(amber, d * 0.5, 2.103 + 0.096 * i, 0.748, 0.073, 0.025, 0.024)
    leaves.push(shop.part(g))
    const b = new Panels()
    for (const y of [2.116, 2.943]) {
      b.rod(steel, [d * 0.109, y, 0.652], [d * 1.151, y, 0.652], 0.096, 12, true)
      b.rod(rust, [d * 0.519, y, 0.652], [d * 0.689, y, 0.652], 0.136, 12, true)
      b.rod(chrome, [d * 0.742, y, 0.652], [d * 0.796, y, 0.652], 0.122, 12, true)
    }
    pins.push(shop.part(b))
    const x = d * 3.47
    f.box(ink, x + d * 3.37, 2.356, -0.78, 7.88, 5.91, 0.891)
    f.box(ink, x, 2.651, 0.097, 0.897, 5.5, 1.472)
    f.box(0x7d3859, x, 2.651, 0.841, 0.647, 4.891, 0.081)
    for (let j = 0; j < 13; j++) {
      f.box(ink, x, 0.273 + j * 0.381, 0.913, 0.548, 0.349, 0.165)
      f.box(hot, x, 0.273 + j * 0.381, 1.002, 0.383, 0.082, 0.05)
    }
    f.box(0x504460, d * 4.76, 3.61, -18, 0.335, 7.22, 62)
    for (let j = 0; j < 20; j++) {
      const z = 4 - j * 2.7
      f.box(ink, d * 4.33, 2.006, z, 0.83, 4.03, 0.236)
      f.rod(metal, [d * 4.33, 4, z], [d * 3.2, 5.2, z], 0.41)
      f.box(ink, d * 1.71, 5.254, z, 3.51, 0.577, 0.463)
      f.box(j % 3 === 0 ? amber : cyan, d * 3.842, 2.951, z, 0.074, 1.26, 0.183)
      f.box(metal, d * 2.476, 0.29, z, 0.423, 0.534, 0.174)
      f.box(ink, d * 2.476, 0.54, z, 0.23, 0.112, 2.72)
      f.box(cyan, d * 2.476, 0.608, z, 0.102, 0.026, 2.42)
      if (z < 0) aisle.push([d * 3.588, 2.92, z])
    }
    for (let i = 0; i < 7; i++) {
      const x = d * (1.021 + 0.426 * i)
      f.rod(i % 3 === 2 ? rust : metal, [x, 4.764, 4], [x, 4.764, -47], 0.141, 10)
      for (let j = 0; j < 8; j++) {
        const z = 4 - j * 3.68
        f.rod(chrome, [x, 4.764, z], [x, 4.764, z - 0.134], 0.177, 10)
      }
    }
  }
  lights(scene, aisle, 0x44eaff, 2.5, 0.327)
  const red = lights(
    scene,
    [
      [-3.453, 2.51, 1.05],
      [3.453, 2.51, 1.05],
    ],
    0xff1934,
    5.34,
    0.68
  )
  f.box(ink, 0, 7.45, 0, 27, 5.021, 1.7)
  f.box(metal, 0, 5.147, 1.066, 7.32, 0.499, 0.45)
  f.box(white, 0, 5.015, 1.319, 3.9, 0.092, 0.063)
  f.box(ink, 0, 5.365, -22.1, 10.19, 0.347, 54)
  f.box(ink, 0, 2.63, -39.38, 11, 5.47, 0.72)
  f.box(amber, 0, 2.4, -38.91, 2.269, 4.602, 0.31)
  lights(scene, [[0, 2.41, -38.41]], 0xff8a33, 14.4)
  // A tiny kitchen on the service trolley, apparently abandoned.
  f.box(metal, 1.12, 0.813, -5.27, 1.899, 0.163, 0.94)
  for (const s of sides) {
    f.box(ink, 1.12 + s * 0.773, 0.409, -5.27, 0.138, 0.81, 0.74)
    f.box(0x764453, 1.13 + s * 0.11, 0.43, -5.27, 0.411, 0.621, 0.665)
    f.box(s < 0 ? cyan : amber, 1.49 + s * 0.23, 0.817, -4.786, 0.228, 0.027, 0.02)
  }
  f.rod(steel, [1.34, 0.94, -5.57], [1.34, 1.657, -5.57], 0.17, 20, true)
  f.rod(ink, [1.34, 1.54, -5.57], [1.34, 1.73, -5.57], 0.184, 20, true)
  f.rod(rust, [1.34, 1.02, -5.57], [1.34, 1.105, -5.57], 0.175, 20, true)
  f.rod(amber, [1.34, 1.07, -5.57], [1.34, 1.084, -5.57], 0.18, 20)
  for (const [x, z, r] of [
    [0.671, -5.151, 0.253],
    [1.34, -5.57, 0.196],
  ]) {
    f.rod(ink, [x, 0.891, z], [x, 0.899, z], r, 36, true)
    f.rod(steel, [x, 0.899, z], [x, 0.918, z], r * 0.95, 36, true)
    f.rod(ink, [x, 0.918, z], [x, 0.924, z], r * 0.84, 36, true)
  }
  f.rod(chrome, [1.34, 0.919, -5.57], [1.34, 0.978, -5.57], 0.173, 26, true)
  f.rod(ink, [0.671, 0.922, -5.151], [0.671, 1.178, -5.151], 0.167, 32, true)
  f.rod(porcelain, [0.671, 0.922, -5.151], [0.671, 1.166, -5.151], 0.189, 26, true)
  f.rod(chrome, [0.671, 1.161, -5.151], [0.671, 1.179, -5.151], 0.19, 32, true)
  f.rod(0x915340, [0.671, 1.179, -5.151], [0.671, 1.181, -5.151], 0.173, 32, true)
  f.rod(0x421717, [0.671, 1.181, -5.151], [0.671, 1.182, -5.151], 0.149, 32, true)
  f.rod(0xa84628, [0.671, 0.986, -5.151], [0.671, 0.999, -5.151], 0.19, 32, true)
  // Two printed tickets. One left folded under the saucer.
  f.box(0xd9894c, 0.478, 0.899, -5.238, 0.243, 0.004, 0.364)
  f.box(0xf6c192, 0.362, 0.896, -5.164, 0.177, 0.003, 0.334)
  for (let i = 0; i < 8; i++) f.box(ink, 0.309 + i * 0.014, 0.9, -5.061, 0.006, 0.003, 0.051)
  f.box(steel, 0.356, 0.9, -5.23, 0.131, 0.003, 0.023)
  f.box(ink, 0.371, 0.902, -5.183, 0.116, 0.003, 0.011)
  f.rod(rust, [0.671, 1.028, -5.151], [0.671, 1.091, -5.151], 0.19, 26, true)
  f.ring(
    porcelain,
    [0.91, 1.049, -5.151],
    [
      [0.091, -0.025],
      [0.12, -0.021],
      [0.121, 0.019],
      [0.09, 0.025],
      [0.091, -0.025],
    ],
    24
  )
  f.lens(0xd5a663, 0.671, 1.059, -4.964, 0.074, 0.127, 0.013, 0.028)
  f.lens(ink, 0.671, 1.059, -4.95, 0.056, 0.104, 0.007, 0.023)
  f.box(amber, 0.671, 1.091, -4.938, 0.039, 0.008, 0.006)
  f.rod(porcelain, [0.681, 1.088, -4.938], [0.665, 1.036, -4.938], 0.005)
  f.box(ink, 1.891, 1.471, -5.598, 0.096, 1.146, 0.074)
  f.box(steel, 1.284, 2.089, -5.606, 1.317, 0.081, 0.271)
  f.box(amber, 1.253, 2.037, -5.605, 1.198, 0.063, 0.193)
  lights(scene, [[1.31, 1.947, -5.566]], 0xff9931, 1.271, 0.82)
  shop.part(f)
  const motor = new Panels()
  const origin: V = [0, 0, 0]
  motor.ring(
    ink,
    origin,
    [
      [0.732, 0],
      [0.756, 0.05],
      [0.744, 0.23],
      [0.671, 0.274],
      [0.001, 0.25],
    ],
    48
  )
  motor.ring(
    chrome,
    origin,
    [
      [0.722, 0.201],
      [0.681, 0.278],
      [0.63, 0.278],
    ],
    48
  )
  motor.ring(
    rust,
    origin,
    [
      [0.654, 0.268],
      [0.644, 0.322],
      [0.541, 0.343],
      [0.536, 0.281],
    ],
    48
  )
  motor.ring(
    amber,
    origin,
    [
      [0.562, 0.333],
      [0.538, 0.333],
    ],
    48
  )
  motor.ring(
    steel,
    origin,
    [
      [0.299, 0.27],
      [0.291, 0.399],
      [0.211, 0.424],
      [0.002, 0.425],
    ],
    32
  )
  motor.ring(
    hot,
    origin,
    [
      [0.201, 0.431],
      [0.16, 0.437],
      [0.093, 0.439],
    ],
    32
  )
  for (let i = 0; i < 12; i++) {
    const a = (tau * i) / 12
    if (i % 2 === 0) motor.rod(rust, [0.26 * cos(a), 0.26 * sin(a), 0.341], [0.6 * cos(a), 0.6 * sin(a), 0.311], 0.057)
    motor.rod(
      i % 2 ? chrome : ink,
      [0.609 * cos(a), 0.609 * sin(a), 0.328],
      [0.609 * cos(a), 0.609 * sin(a), 0.359],
      0.031,
      8,
      true
    )
  }
  const lock = shop.part(motor)
  lights(lock, [[0, 0, 0.47]], 0xff4928, 1.29, 0.53)
  const steam = vapor(scene)
  return (p: number, t: number) => {
    const unlocked = curve((p - 0.063) / 0.254)
    const release = curve((p - 0.277) / 0.108)
    const separation = curve((p - 0.368) / 0.341) * 3.121
    const lift = 0.034 * sin(69 * p) * Math.sin(Math.PI * release)
    lock.rotation.z = -unlocked * 3.196
    lock.position.set(-separation, 2.514 + lift, 0.79 + 0.161 * release)
    for (const [j, d] of sides.entries()) {
      pins[j].position.set((separation + 0.631 * release) * d, lift, 0)
      leaves[j].position.set(separation * d, lift, 0)
    }
    red.value = 0.68 + 0.24 * cos(t * 5)
    steam(t)
  }
}

function vapor(scene: T.Scene) {
  const pos = new T.BufferAttribute(new Float32Array(126 * 3), 3)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', pos)
  const cloud = new T.Points(
    geo,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      vertexShader: `
      varying float mist;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        gl_Position=projectionMatrix*mv;
        float p=smoothstep(1.16,1.64,position.y);
        gl_PointSize=clamp((89.+92.*p)/-mv.z,3.,151.);
        mist=(1.-p)*smoothstep(1.18,1.26,position.y);
      }`,
      fragmentShader: `
      varying float mist;
      void main(){
        vec2 uv=gl_PointCoord*2.-1.;
        float intensity=exp(-dot(uv,uv)*4.)*mist;
        gl_FragColor=vec4(1.,.86,.71,.036*intensity);
      }`,
    })
  )
  cloud.frustumCulled = false
  scene.add(cloud)
  return (t: number) => {
    for (let i = 0; i < pos.count; i++) {
      const k = (i * 0.63691 + t * 0.55) % 1
      const y = k * 0.49
      pos.setXYZ(
        i,
        0.66 + sin(k * 11.01 - t * 2) * 0.033 + sin(i * 1.734) * (0.029 + y * 0.081),
        1.19 + y,
        -5.15 + 0.066 * cos(i * 0.813 + y * 4)
      )
    }
  }
}
