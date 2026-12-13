import * as T from 'three'
import {
  Panels,
  type Paint,
  type V,
  sides,
  tau,
  ink,
  metal,
  steel,
  rubber,
  chrome,
  carbon,
  white,
  glass,
  activity,
  perks,
  part,
  collar,
  drum,
  enamel,
} from './surge-cast-enamel'
import type { Surge, Hunter } from './surge-model'

const vermilion: Paint = [0xe91d40, 2],
  ivory: Paint = [0xefe9d2, 2]
const graphite: Paint = [0x343650, 2]
const turbine = (c: Paint) => part(c, 1)
const moving = (c: Paint) => part(c, 2)

function nacelle(g: Panels, low: boolean, s: number) {
  const at = (x: number, y: number, z: number): V => [s * x, y, z]
  const x = 0.792 * s
  // Fan shroud, three braces, counterrotating impellers and side skids.
  const n = low ? 14 : 20
  collar(g, graphite, [x, 0.088, 0], 0.387, 0.087, 0.204, n)
  collar(g, ink, [x, 0.091, 0], 0.32, 0.022, 0.211, n)
  collar(g, vermilion, [x, 0.083, 0], 0.401, 0.043, 0.144, n)
  collar(g, activity, [x, 0.114, 0], 0.405, 0.022, 0.034, n)
  collar(g, activity, [x, 0.036, 0], 0.402, 0.026, 0.019, n)
  drum(g, ink, [x, 0.106, 0], 0.101, 0.206, 10)
  drum(g, activity, [x, 0.221, 0], 0.061, 0.026, 10)
  drum(g, activity, [x, -0.013, 0], 0.053, 0.023, 10)
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6
    const blade = (r: number, h: number, b: number): V => [x + Math.cos(a + b) * r, h, Math.sin(a + b) * r]
    g.face(
      turbine(steel),
      blade(0.085, 0.123, 0),
      blade(0.303, 0.151, 0.37),
      blade(0.303, 0.087, 0.83),
      blade(0.094, 0.093, 0.56)
    )
    if (i % 2 === 0) g.rod(metal, blade(0.064, 0.207, 0), blade(0.345, 0.193, 0), 0.017, 4)
  }
  g.rod(ink, at(0.229, 0.017, 0.302), at(0.567, 0.116, 0.14), 0.061, 6)
  g.rod(chrome, at(0.348, -0.036, -0.32), at(0.802, 0.056, -0.338), 0.043)
  g.rod(ink, at(0.371, -0.051, -0.302), at(0.765, 0.131, -0.297), 0.032)
  g.box(rubber, s * 0.472, 0.14, -0.098, 0.172, 0.182, 0.266)
  g.box(ivory, s * 0.457, 0.196, -0.118, 0.188, 0.113, 0.254)
  g.box(activity, s * 0.484, 0.178, 0.015, 0.136, 0.049, 0.015)
  for (const z of [-0.283, 0.283]) g.box(ink, s * 1.039, 0.092, z, 0.126, 0.218, 0.092)
  // Sensor vanes: dark exterior, bright interior reflection, white tip.
  const fin = (d: number): V[] => [
    at(0.958 + d, 0.038, -0.271),
    at(0.945 + d, 0.035, -0.476),
    at(0.977 + d, 0.371, -0.699),
    at(0.988 + d, 0.423, -0.615),
    at(0.987 + d, 0.203, -0.213),
  ]
  const a = fin(0),
    b = fin(0.047)
  g.face(vermilionTrim, ...a)
  g.join(metal, a, b)
  g.face(ink, ...b)
  g.rod(activity, at(0.99, 0.429, -0.629), at(0.989, 0.251, -0.282), 0.016, 4)
  g.rod(white, at(0.994, 0.429, -0.644), at(1.002, 0.383, -0.689), 0.017, 4)
}

const vermilionTrim = 0xa41037

function sentinel(low: boolean) {
  const g = new Panels()
  const shell = (z: number, w: number, h: number, o: number): V[] => [
    [-w, o, z],
    [-0.69 * w, o + h * 0.82, z],
    [0, o + h, z],
    [0.69 * w, o + h * 0.82, z],
    [w, o, z],
    [0.57 * w, o - h, z],
    [-0.57 * w, o - h, z],
  ]
  const sections = [
    shell(-0.617, 0.173, 0.103, 0.08),
    shell(-0.329, 0.346, 0.182, 0.055),
    shell(0.141, 0.424, 0.216, 0.09),
    shell(0.446, 0.289, 0.114, 0.087),
  ]
  for (let j = 1; j < sections.length; j++) {
    const a = sections[j - 1],
      b = sections[j]
    for (let i = 0; i < a.length; i++) {
      const n = (i + 1) % a.length
      const color = i < 4 ? (j === 2 ? vermilionTrim : vermilion) : carbon
      g.face(color, a[i], b[i], b[n], a[n])
    }
  }
  g.face(ink, ...sections[0])
  g.face(glass, ...sections[3])
  g.lens(ink, 0, 0.097, 0.435, 0.521, 0.164, 0.073, 0.052)
  g.lens(activity, 0, 0.108, 0.509, 0.414, 0.043, 0.014, 0.026)
  g.box(activity, 0, 0.073, -0.631, 0.286, 0.062, 0.025)
  g.box(carbon, 0, 0.263, -0.102, 0.253, 0.088, 0.354)
  for (let j = 0; j < 4; j++) g.box(steel, 0, 0.307, -0.209 + j * 0.071, 0.206, 0.025, 0.032)
  for (const s of sides) {
    nacelle(g, low, s)
    g.rod(ivory, [s * 0.058, 0.307, 0.126], [s * 0.222, 0.201, 0.431], 0.018, 5)
    g.rod(ink, [s * 0.174, 0.197, -0.32], [s * 0.289, 0.361, -0.782], 0.021, 5)
    g.rod(activity, [s * 0.289, 0.361, -0.782], [s * 0.304, 0.381, -0.857], 0.014, 5)
    g.lens(metal, s * 0.204, -0.122, 0.158, 0.103, 0.274, 0.087, 0.03)
    g.lens(steel, s * 0.207, -0.21, 0.165, 0.11, 0.104, 0.121, 0.046)
    // Articulated pectoral fins around the optical gimbal.
    const tip: V[] = [
      [s * 0.164, -0.021, 0.39],
      [s * 0.387, 0.019, 0.184],
      [s * 0.439, -0.176, 0.059],
      [s * 0.362, -0.411, 0.251],
      [s * 0.356, -0.202, 0.383],
    ]
    g.face(ink, ...tip)
    g.face(vermilionTrim, ...tip.map(([x, y, z]): V => [x + s * 0.021, y, z]))
    g.rod(activity, tip[3], tip[4], 0.014, 4)
    if (!low) {
      for (let j = 0; j < 3; j++)
        g.rod(
          steel,
          [s * (0.248 + j * 0.043), 0.069, -0.229 + j * 0.032],
          [s * (0.249 + j * 0.042), 0.121, -0.188 + j * 0.033],
          0.014
        )
    }
  }
  // Mechanically tilting monocular sensor and nested optics.
  const eye: V = [0, -0.19, 0.25]
  g.ring(
    moving(ink),
    eye,
    [
      [0, -0.218],
      [0.149, -0.167],
      [0.211, -0.074],
      [0.211, 0.068],
      [0.17, 0.179],
      [0, 0.179],
    ],
    18
  )
  g.ring(
    moving(chrome),
    eye,
    [
      [0.207, 0.069],
      [0.178, 0.181],
      [0.154, 0.192],
    ],
    18
  )
  g.ring(
    moving(activity),
    eye,
    [
      [0.17, 0.186],
      [0.168, 0.211],
      [0.142, 0.214],
    ],
    18
  )
  g.ring(
    moving(glass),
    eye,
    [
      [0.143, 0.211],
      [0.119, 0.235],
      [0.072, 0.246],
    ],
    18
  )
  g.ring(
    moving(activity),
    eye,
    [
      [0.075, 0.248],
      [0.052, 0.273],
      [0, 0.279],
    ],
    16
  )
  g.ring(
    moving(white),
    eye,
    [
      [0.035, 0.279],
      [0, 0.282],
    ],
    12
  )
  return g.finish()
}

function glyph(g: Panels, id: number) {
  // The kiosk projects a symbol that always faces the current viewer.
  const icon = (c: Paint) => part(c, 3)
  const rod = (a: number, b: number, c: number, d: number, w = 0.034) =>
    g.rod(icon(activity), [a, 2.411 + b, 0], [c, 2.411 + d, 0], w, 6, true)
  const center: V = [0, 2.411, 0]
  g.ring(
    icon(carbon),
    center,
    [
      [0.438, -0.04],
      [0.451, 0],
      [0.44, 0.029],
      [0.417, 0.031],
    ],
    30
  )
  g.ring(
    icon(activity),
    center,
    [
      [0.432, 0.027],
      [0.432, 0.035],
      [0.411, 0.035],
    ],
    30
  )
  g.ring(
    icon(activity),
    center,
    [
      [0.413, -0.044],
      [0.416, 0.002],
    ],
    30
  )
  if (id === 0) {
    for (const s of sides) {
      for (const y of [-0.164, 0.079]) {
        rod(s * 0.212, y - 0.056, 0, y + 0.142, 0.052)
      }
    }
  } else if (id === 1) {
    g.ring(
      icon(activity),
      center,
      [
        [0.133, 0.008],
        [0.115, 0.063],
        [0, 0.071],
      ],
      16
    )
    for (let i = 0; i < 8; i++) {
      const t = (tau * i) / 8,
        c = Math.cos(t),
        s = Math.sin(t)
      rod(0.219 * c, 0.219 * s, (i % 2 ? 0.291 : 0.329) * c, (i % 2 ? 0.291 : 0.329) * s, 0.022)
    }
  } else {
    for (const s of sides) {
      for (const r of [0.194, 0.303]) {
        const a = s === 1 ? -0.82 : Math.PI - 0.82
        g.ring(
          icon(activity),
          center,
          [
            [r, 0],
            [r - 0.042, 0],
          ],
          8,
          false,
          1.64,
          a
        )
      }
    }
    rod(-0.091, 0.262, 0.091, -0.262, 0.043)
  }
}

function relay(id: number, low: boolean) {
  const g = new Panels()
  const color: Paint = [perks[id], 2]
  drum(g, ink, [0, 0.064, 0], 0.812, 0.111, 12)
  drum(g, steel, [0, 0.139, 0], 0.694, 0.063, 12)
  drum(g, metal, [0, 0.174, 0], 0.514, 0.089, 8)
  collar(g, activity, [0, 0.168, 0], 0.653, 0.053, 0.028, 24)
  drum(g, ink, [0, 0.805, 0], 0.328, 1.271, 8)
  drum(g, metal, [0, 0.444, 0], 0.437, 0.492, 8)
  drum(g, color, [0, 0.264, 0], 0.443, 0.089, 8)
  drum(g, color, [0, 1.408, 0], 0.402, 0.452, 8)
  drum(g, ink, [0, 1.649, 0], 0.393, 0.106, 8)
  drum(g, activity, [0, 1.701, 0], 0.319, 0.043, 12)
  collar(g, steel, [0, 1.696, 0], 0.361, 0.039, 0.096, 24)
  for (let i = 0; i < 4; i++) {
    const a = (i * tau) / 4,
      c = Math.cos(a),
      s = Math.sin(a)
    const at = (u: number, y: number, z: number): V => [c * u + s * z, y, c * z - s * u]
    const panel = (m: Paint, d: number, r: number, b: number, t: number) =>
      g.face(m, at(-r, b, d), at(r, b, d), at(r, t, d), at(-r, t, d))
    g.rod(ink, at(0, 0.23, 0.591), at(0, 0.509, 0.359), 0.097, 6)
    g.rod(chrome, at(0, 0.276, 0.601), at(0, 0.589, 0.36), 0.033, 5)
    g.rod(activity, at(0, 0.692, 0.321), at(0, 1.198, 0.321), 0.066, 6)
    g.rod(steel, at(0.198, 0.482, 0.321), at(0.198, 1.484, 0.321), 0.039, 6)
    panel(ink, 0.389, 0.15, 1.238, 1.557)
    panel(glass, 0.399, 0.126, 1.267, 1.53)
    panel(activity, 0.401, 0.081, 1.37, 1.409)
    panel(activity, 0.404, 0.021, 1.309, 1.471)
    g.rod(part(activity, 4), at(-0.108, 1.593, 0.388), at(0.108, 1.593, 0.388), 0.011)
    for (const v of sides) g.rod(metal, at(v * 0.182, 1.155, 0.384), at(v * 0.182, 1.611, 0.384), 0.032)
    if (!low)
      for (let k = 0; k < 6; k++)
        panel(k % 2 === 1 ? carbon : steel, 0.417, 0.108, 0.427 + 0.033 * k, 0.455 + 0.033 * k)
  }
  for (const y of [0.719, 0.891, 1.054, 1.165]) {
    collar(g, metal, [0, y, 0], 0.427, 0.053, 0.051, 16)
    collar(g, y > 1 ? activity : color, [0, y + 0.018, 0], 0.433, 0.021, 0.022, 16)
  }
  for (const s of sides) {
    const x = s * 0.511
    g.rod(ink, [s * 0.586, 0.142, 0], [x, 1.789, 0], 0.085, 6)
    g.rod(steel, [x, 1.514, 0], [s * 0.564, 2.045, 0], 0.072, 6)
    g.rod(activity, [x, 1.621, 0.033], [s * 0.561, 2.038, 0.033], 0.05, 6)
    g.rod(chrome, [x, 1.621, -0.119], [s * 0.561, 2.038, -0.119], 0.041, 6)
    g.rod(activity, [s * 0.548, 1.984, 0], [s * 0.602, 2.191, 0], 0.029, 6)
  }
  glyph(g, id)
  for (let i = 0; i < 6; i++) {
    const a = (i * tau) / 6
    const arc = (r: number, d: number): V => [r * Math.sin(a + d), 1.893, r * Math.cos(a + d)]
    g.rod(turbine(activity), arc(0.361, 0), arc(0.361, 0.61), 0.012, 5)
    g.rod(turbine(steel), arc(0.424, 0), arc(0.445, 0.21), 0.026, 5)
  }
  return g.finish()
}

export const flight = (d: Hunter, i: number, t: number) => {
  const stricken = Math.min(1, d.stun * 1.63)
  return 2.533 + 0.19 * Math.sin(t * 2.39 + i * 5.7) + 0.031 * Math.sin(t * 6.05 + i * 3.1) - 1.667 * stricken
}

export function machines(scene: T.Scene, low: boolean, time: { value: number }, alarm: T.Vector2, hero: T.Vector3) {
  const geo = sentinel(low)
  const state = new T.InstancedBufferAttribute(new Float32Array(24), 4).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('pulse', state)
  const mat = enamel(
    time,
    alarm,
    { hero: { value: hero } },
    'attribute vec4 pulse;',
    `
    float jam=pulse.x;
    float lock=pulse.y;
    float index=pulse.w;
    if(id==1.){
      vec2 pivot=vec2(sign(p.x)*.792,0.);
      mat2 rotor=spin(time*sign(p.x)*mix(29.,2.,jam)+index);
      p.xz=rotor*(p.xz-pivot)+pivot;
      n.xz=rotor*n.xz;
    }else if(id==2.){
      vec2 pivot=vec2(-.19,.25);
      mat2 optic=spin(.29+.22*sin(time*1.8+index)+.16*lock);
      p.yz=optic*(p.yz-pivot)+pivot;
      n.yz=optic*n.yz;
    }
    if(kind>10.5)c=mix(vec3(1.,.017,.063)*(.84+lock+1.4*pulse.z),vec3(.09,.61,1.02),jam);
    else if(kind<3.&&c.r>.32)c=mix(c,vec3(.068,.103,.28),jam);
  `
  )
  const drones = new T.InstancedMesh(geo, mat, 6)
  drones.frustumCulled = false
  drones.instanceMatrix.setUsage(T.DynamicDrawUsage)
  scene.add(drones)
  const frame = new T.Object3D()
  const stops = perks.map((v, id) => {
    const info = new T.Vector4()
    const mat = enamel(
      time,
      alarm,
      { hero: { value: hero }, light: { value: new T.Color(v) }, state: { value: info } },
      'uniform vec3 light; uniform vec4 state;',
      `
      if(id==1.||id==3.){
        vec3 delta=cameraPosition-modelMatrix[3].xyz;
        float angle=id==1.?time*(1.71+state.x*3.):-atan(delta.x,delta.z);
        p.xz=spin(angle)*p.xz;
        n.xz=spin(angle)*n.xz;
        p.y+=.048*sin(3.*time+state.w)+state.x*.13;
      }
      if(kind>10.5){
        c=(id==4.?mix(vec3(.12,.06,.12),vec3(.26,1.58,.65),state.z):light)*mix(.96+.29*sin(time*3.6),2.13,state.x);
        if(id!=4.&&state.y>.5)c*=.23;
      }
    `
    )
    const obj = new T.Mesh(relay(id, low), mat)
    scene.add(obj)
    return { obj, info }
  })
  function update(sim: Surge, t: number) {
    drones.count = sim.drones.length
    for (let i = 0; i < sim.drones.length; i++) {
      const q = sim.drones[i]
      const jam = Math.min(1, q.stun * 1.63)
      const lock = q.warn ? 1 - q.warn : q.mark < 0 ? 0 : 0.19
      state.setXYZW(i, jam, lock, q.strike * 3, i)
      frame.position.set(q.x, flight(q, i, t), q.z)
      frame.rotation.set(
        0.11 + 0.04 * Math.cos(t * 3.571 + i) + jam * 0.23,
        q.yaw,
        0.095 * Math.sin(t * 2.6 + i) + jam * 0.34,
        'YXZ'
      )
      frame.updateMatrix()
      drones.setMatrixAt(i, frame.matrix)
    }
    drones.instanceMatrix.needsUpdate = state.needsUpdate = true
    for (const item of sim.stations) {
      const { obj, info } = stops[item.id]
      info.set(Math.min(1, item.active), item.cooldown && !item.active ? 1 : 0, (sim.lit >> item.id) & 1, item.id)
      obj.position.set(item.x, 0, item.z)
    }
  }
  return {
    update,
    dispose() {
      drones.removeFromParent()
      drones.dispose()
      geo.dispose()
      mat.dispose()
      for (const { obj } of stops) {
        obj.removeFromParent()
        obj.geometry.dispose()
        obj.material.dispose()
      }
    },
  }
}
