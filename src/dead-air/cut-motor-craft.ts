import * as T from 'three'
import { liveries } from './shoot-art-skiff'
import { hulls } from './race-top-craft'
import {
  Panels,
  type V,
  type Paint,
  sides,
  ink,
  chrome,
  metal,
  white,
  glass,
  glow,
  amber,
  steel,
  tau,
  porcelain,
} from './interceptor-mesh'
import { lights, type Workshop } from './cut-motor-light'
import { rng } from './engine'

const cyan = glow(0x33faff),
  hot = glow(0xff1342)
const { sin, cos } = Math

// Successive stations, measured from the cockpit. The chine breaks the
// reflection just above the waterline, even in a low bow-on shot.
function loft(g: Panels, paint: Paint, sections: [z: number, x: number, y: number, width: number, height: number][]) {
  let prev: V[] = []
  for (const [z, x, y, w, h] of sections) {
    const edge: V[] = [
      [x - w * 0.68, y - h, z],
      [x - w, y - h * 0.09, z],
      [x - w * 0.9, y + h * 0.54, z],
      [x - w * 0.55, y + h, z],
      [x + w * 0.55, y + h, z],
      [x + w * 0.9, y + h * 0.54, z],
      [x + w, y - h * 0.09, z],
      [x + w * 0.68, y - h, z],
    ]
    if (prev.length) g.join(paint, prev, edge)
    else g.face(paint, ...edge)
    prev = edge
  }
  g.face(paint, ...prev)
}

export function skiff(shop: Workshop, scene: T.Scene, flight: boolean, hero: number) {
  const rig = new T.Group()
  scene.add(rig)
  const g = new Panels()
  const shape = hulls[hero]
  const tone = flight ? new T.Color(liveries[hero][1]).getHex() : 0x11acb6
  const gap = flight ? 1.31 : (0.87 * shape.width) / 16
  const nose = flight ? -2.81 : (2.81 * shape.nose) / 29
  const tip = flight ? -1.746 : (1.746 * shape.tip) / 20
  const end = flight ? 1.87 : 1.55
  loft(g, tone, [
    [nose, 0, 0.47, 0.036, 0.047],
    [-1.31, 0, 0.56, 0.45, 0.26],
    [-0.47, 0, 0.57, 0.65, 0.38],
    [0.68, 0, 0.54, 0.67, 0.39],
    [1.56, 0, 0.55, 0.42, 0.21],
  ])
  loft(g, ink, [
    [nose + 0.14, 0, 0.405, 0.071, 0.047],
    [-1.26, 0, 0.38, 0.43, 0.22],
    [0.1, 0, 0.42, 0.69, 0.32],
    [1.48, 0, 0.41, 0.53, 0.2],
  ])
  loft(g, porcelain, [
    [-1.66, 0, 0.758, 0.04, 0.031],
    [-0.22, 0, 0.92, 0.491, 0.24],
    [0.49, 0, 0.89, 0.45, 0.26],
    [1.28, 0, 0.79, 0.38, 0.06],
  ])
  // Tinted aerodynamic canopy and frame
  loft(g, glass, [
    [-1.47, 0, 0.85, 0.155, 0.05],
    [-0.52, 0, 1.121, 0.411, 0.22],
    [-0.08, 0, 1.14, 0.42, 0.254],
    [0.48, 0, 1.13, 0.37, 0.11],
  ])
  loft(g, metal, [
    [0.146, 0, 1.145, 0.43, 0.205],
    [0.184, 0, 1.143, 0.424, 0.21],
  ])
  for (let j = 0; j < 7; j++) {
    const z = 0.54 + j * 0.114
    g.box(ink, 0, 1.113 - j * 0.044, z, 0.68, 0.052, 0.121)
    g.box(j === 1 ? cyan : steel, 0, 1.146 - j * 0.044, z, 0.66, 0.013, 0.043)
  }
  // A rear deck of recessed scoops and running lights keeps the two
  // silhouettes distinct even as they bank away from the camera.
  g.lens(ink, 0, 0.532, 1.554, 0.824, 0.378, 0.051, 0.079)
  g.lens(metal, 0, 0.562, 1.606, 0.738, 0.278, 0.026, 0.046)
  g.lens(ink, 0, 0.592, 1.636, 0.683, 0.185, 0.022, 0.035)
  for (let j = 0; j < 12; j++) g.box(steel, -0.313 + j * 0.057, 0.59, 1.666, 0.018, 0.174, 0.022)
  g.box(hot, 0, 0.436, 1.649, 0.61, 0.039, 0.037)
  const tails = new T.Group()
  rig.add(tails)
  const flame = new Panels()
  for (const d of sides) {
    const x = gap * d
    g.rod(steel, [0.089 * d, 0.9, -1.47], [0.289 * d, 1.336, -0.47], 0.022)
    g.rod(ink, [0.124 * d, 0.82, -1.45], [0.393 * d, 0.999, 0.29], 0.054)
    g.rod(cyan, [0.041 * d, 0.54, nose + 0.19], [0.187 * d, 0.811, -1.44], 0.015)
    g.rod(metal, [0.63 * d, 0.616, -0.6], [0.26 * d, 0.435, -2.1], 0.039)
    g.rod(porcelain, [0.47 * d, 0.62, -1.24], [0.654 * d, 0.71, -0.25], 0.043)
    g.rod(amber, [0.678 * d, 0.68, -0.23], [0.671 * d, 0.69, 0.16], 0.023)
    // Floating outriggers have a stepped keel. Each feeds its own turbine.
    loft(g, metal, [
      [-0.87, x, 0.348, 0.12, 0.16],
      [0.27, x, 0.331, 0.321, 0.25],
      [end - 0.07, x, 0.322, 0.32, 0.294],
    ])
    loft(g, tone, [
      [tip, x, 0.44, 0.037, 0.062],
      [-0.45, x, 0.509, 0.25, 0.273],
      [0.46, x, 0.56, 0.37, 0.335],
      [end - 0.1, x, 0.46, 0.325, 0.31],
    ])
    if (!flight) {
      loft(g, ink, [
        [-1.46, x, 0.279, 0.101, 0.1],
        [0.11, x, 0.12, 0.328, 0.318],
        [end, x, 0.109, 0.29, 0.344],
      ])
      g.rod(cyan, [x + d * 0.112, 0.374, -1.36], [x + d * 0.347, 0.256, 0.11], 0.026)
      g.rod(ink, [0.046 * d, 0.415, nose + 0.139], [0.286 * d, 0.398, -1.553], 0.055)
      g.rod(porcelain, [0.057 * d, 0.471, nose + 0.176], [0.29 * d, 0.458, -1.53], 0.016)
      if (hero === 1) {
        g.box(metal, x, 0.886, 0.53, 0.32, 0.08, 0.67)
        for (let k = 0; k < 3; k++) g.box(ink, x, 0.933, 0.34 + 0.19 * k, 0.29, 0.02, 0.085)
      } else if (hero === 2) {
        g.face(tone, [x, 0.71, 0.61], [d * 1.58, 0.94, 1.44], [x, 0.68, 1.35])
        g.rod(cyan, [x, 0.71, 0.61], [d * 1.58, 0.94, 1.44], 0.023)
      }
      for (let j = 0; j < 5; j++) {
        const s = j * 0.121
        g.rod(
          j === 1 ? amber : ink,
          [d * (0.188 + s * 0.331), 0.729 + s * 0.133, -1.59 + s],
          [d * (0.239 + s * 0.343), 0.702 + s * 0.144, -1.52 + s],
          0.022
        )
      }
      g.rod(cyan, [x + d * 0.347, 0.256, 0.11], [x + d * 0.312, 0.241, end], 0.024)
      g.rod(chrome, [x + d * 0.109, 0.492, -1.33], [x + d * 0.324, 0.629, 0.36], 0.021)
      g.box(steel, x + d * 0.367, 0.493, 0.812, 0.126, 0.31, 1.14)
      g.box(ink, x + d * 0.433, 0.507, 0.817, 0.021, 0.231, 0.968)
      for (let j = 0; j < 11; j++)
        g.box(j === 2 ? hot : chrome, x + d * 0.446, 0.52, 0.396 + j * 0.083, 0.012, 0.191, 0.031)
    } else {
      // The wings follow the selected pilot's sprite in the flight itself.
      loft(g, steel, [
        [-1.2, 0.51 * d, 0.47, 0.091, 0.092],
        [0.02, d, 0.481, 0.78, 0.164],
        [1.21, 0.93 * d, 0.527, 0.61, 0.094],
      ])
      loft(g, tone, [
        [-0.45, 1.23 * d, 0.548, 0.155, 0.144],
        [0.29, 2.1 * d, 0.53, 1.104, 0.087],
        [0.85, 2.136 * d, 0.522, 1.108, 0.085],
        [1.36, 1.87 * d, 0.536, 0.542, 0.056],
      ])
      loft(g, porcelain, [
        [0.67, d * 2.71, 0.56, 0.49, 0.11],
        [0.846, d * 2.688, 0.54, 0.492, 0.11],
      ])
      loft(g, metal, [
        [-0.49, d * 3.06, 0.688, 0.096, 0.095],
        [0.63, d * 3.04, 0.596, 0.29, 0.19],
        [1.005, d * 3.05, 0.537, 0.118, 0.074],
      ])
      g.rod(cyan, [d * 3.081, 0.811, -0.42], [3.177 * d, 0.726, 0.647], 0.049)
      g.rod(ink, [d * 1.72, 0.485, 1.325], [d * 2.96, 0.488, 0.91], 0.076)
      g.rod(white, [d * 1.63, 0.65, -0.18], [d * 2.56, 0.634, 0.183], 0.037)
      g.rod(hot, [3.07 * d, 0.589, 0.937], [d * 2.19, 0.588, 1.25], 0.024)
      // Service panels, intake shutters, cooling ducts and navigation strobes.
      g.lens(ink, 3.051 * d, 0.523, 1.012, 0.261, 0.162, 0.024, 0.021)
      g.lens(hot, 3.051 * d, 0.531, 1.041, 0.194, 0.073, 0.023, 0.013)
      g.rod(metal, [1.664 * d, 0.607, 0.478], [2.885 * d, 0.601, 0.754], 0.037)
      g.rod(porcelain, [1.664 * d, 0.64, 0.484], [2.69 * d, 0.631, 0.727], 0.014)
      g.lens(ink, d * 1.958, 0.569, 1.354, 0.626, 0.165, 0.032, 0.029)
      g.lens(cyan, d * 1.958, 0.573, 1.391, 0.49, 0.032, 0.031, 0.011)
      for (let j = 0; j < 5; j++) {
        const x = d * (1.71 + j * 0.102)
        g.rod(ink, [x, 0.636, 0.611 + j * 0.019], [x, 0.63, 0.914], 0.039)
        g.rod(chrome, [x + 0.029, 0.649, 0.629 + j * 0.019], [x + 0.029, 0.654, 0.938], 0.011)
      }
      g.rod(ink, [d * 0.506, 0.612, 0.561], [d * 0.968, 0.514, 1.62], 0.099)
      g.rod(steel, [d * 0.488, 0.523, 0.926], [d * 0.97, 0.511, 1.51], 0.054)
      g.rod(cyan, [d * 0.571, 0.587, 1.146], [d * 0.96, 0.582, 1.579], 0.026)
      for (let j = 0; j < 3; j++) {
        g.rod(
          j === 2 ? hot : chrome,
          [2.345 * d, 0.643, 0.322 + j * 0.068],
          [d * 2.51, 0.644, 0.363 + j * 0.066],
          0.018
        )
      }
    }
    g.lens(white, x, 0.488, -1.718, 0.147, 0.102, -0.062, 0.026)
    g.rod(porcelain, [x, 0.61, -1.34], [x, 0.792, -0.418], 0.037)
    for (let i = 0; i < 5; i++) {
      const z = -0.184 + i * 0.109
      g.box(i === 3 ? amber : ink, x, 0.817 + 0.011 * i, z, 0.321, 0.05, 0.077)
      g.box(steel, x, 0.841 + 0.011 * i, z, 0.27, 0.019, 0.016)
    }
    // Fin, registration stripe and exposed bolts
    const base = gap + 0.118
    const fin = (ox: number): V[] => [
      [d * (base + ox), 0.71, 0.35],
      [d * (base + 0.23 + ox), 1.455, 1.26],
      [d * (base + 0.22 + ox), 1.49, 1.681],
      [d * (base + ox), 0.702, 1.44],
    ]
    g.join(ink, fin(-0.051), fin(0.051))
    for (const s of sides) {
      const corners = fin(s * 0.051)
      g.face(tone, ...corners)
      g.rod(porcelain, corners[0], corners[1], 0.032)
      g.rod(cyan, corners[1], corners[2], 0.027)
      g.rod(chrome, corners[2], corners[3], 0.019)
      for (let i = 0; i < 3; i++) {
        const a = i * 0.042
        const u = (base + 0.071 + a + s * 0.06) * d
        g.rod(i < 2 ? ink : white, [u, 0.921 + 3.1 * a, 0.69 + 3.8 * a], [u, 0.93 + 3.1 * a, 1.38 + 1.04 * a], 0.022)
      }
    }
    const hub: V = [x, 0.45, end]
    g.ring(
      ink,
      hub,
      [
        [0.33, -0.176],
        [0.364, -0.12],
        [0.36, 0.1],
        [0.303, 0.193],
        [0.224, 0.184],
        [0.001, 0.007],
      ],
      28
    )
    g.ring(
      steel,
      hub,
      [
        [0.347, -0.149],
        [0.373, -0.12],
        [0.37, 0.029],
        [0.332, 0.079],
      ],
      32
    )
    g.ring(
      hot,
      hub,
      [
        [0.366, 0.05],
        [0.361, 0.096],
      ],
      32
    )
    for (let j = 0; j < 16; j++) {
      const a = (j * tau) / 16
      g.rod(
        chrome,
        [x + 0.375 * sin(a), 0.45 + 0.375 * cos(a), end - 0.081],
        [x + 0.293 * sin(a), 0.45 + 0.293 * cos(a), end + 0.19],
        0.015
      )
    }
    g.ring(
      cyan,
      hub,
      [
        [0.244, 0.2],
        [0.188, 0.192],
        [0.164, 0.109],
      ],
      32
    )
    g.ring(
      white,
      hub,
      [
        [0.175, 0.105],
        [0.004, 0.095],
      ],
      24
    )
    flame.ring(
      cyan,
      [x, 0.45, 0],
      [
        [0.187, 0.003],
        [0.161, 0.153],
        [0.101, 0.45],
        [0.049, 0.77],
        [0.011, 1.24],
      ],
      24
    )
  }
  shop.part(g, rig)
  tails.position.z = end + 0.184
  const jets = new T.Mesh(
    flame.finish(),
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      uniforms: shop.uniforms,
      vertexShader: `
      varying vec3 pos;
      void main(){
        pos=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
      }`,
      fragmentShader: `
      varying vec3 pos;
      uniform float time;
      void main(){
        float wave=sin(pos.z*29.-time*41.)*.099+sin(pos.z*13.-time*22.)*.147;
        float power=clamp(1.11-pos.z*.89+wave,0.,1.);
        gl_FragColor=vec4(mix(vec3(.021,.356,1.),vec3(.58,1.,1.),power*power),power*.98);
        #include <colorspace_fragment>
      }`,
    })
  )
  tails.add(jets)
  lights(rig, [[0, 0.451, 1.681]], 0xff1235, 1.26, 0.413)
  if (flight)
    lights(
      rig,
      sides.map((d) => [d * 2, 0.569, 1.455]),
      0x24ffff,
      1.461,
      0.413
    )
  const radiance = lights(
    rig,
    [
      [-gap, 0.455, end + 0.25],
      [gap, 0.455, end + 0.25],
    ],
    0x55faff,
    2.28,
    1
  )
  lights(
    rig,
    [
      [-gap, 0.48, -1.794],
      [gap, 0.48, -1.794],
    ],
    0x82fbff,
    0.87
  )
  lights(
    rig,
    [
      [-gap - 0.31, 1.49, 1.714],
      [gap + 0.31, 1.49, 1.714],
    ],
    0xf91566,
    0.74,
    0.54
  )
  const mist = flight ? undefined : spindrift(scene)
  return (t: number, power: number) => {
    tails.scale.z = 0.076 + power * (1.93 + 0.21 * sin(t * 34))
    radiance.value = 0.44 + power * 0.77
    mist?.(t, power)
    return rig
  }
}

// Simulate only the transient droplets, with the longer wake written into the
// same water shader as the reflected lights.
function spindrift(scene: T.Scene) {
  const random = rng(171),
    n = 660
  const geo = new T.BufferGeometry()
  const pos = new T.BufferAttribute(new Float32Array(3 * n), 3)
  const particles = Array.from({ length: n }, () => [random(), random() ** 1.53, random(), random()])
  geo.setAttribute('position', pos)
  const spray = new T.Points(
    geo,
    new T.PointsMaterial({
      color: 0x96edff,
      size: 0.043,
      transparent: true,
      opacity: 0.61,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  )
  spray.frustumCulled = false
  scene.add(spray)
  return (t: number, power: number) => {
    for (let i = 0; i < particles.length; i++) {
      const [seed, h, reach, z] = particles[i]
      const a = (seed + t * (1.4 + h * 0.49)) % 1
      pos.setXYZ(
        i,
        (i % 2 ? -1 : 1) * (1.08 + reach * a * 2.08),
        0.019 + 3.24 * h * power * a * (1 - a),
        z * 1.97 - 0.223 + a * (0.92 + power * 4.18)
      )
    }
    pos.needsUpdate = true
  }
}

export function fairway(shop: Workshop, scene: T.Scene) {
  const row = new T.Group()
  scene.add(row)
  const g = new Panels()
  for (const d of sides) {
    const lit: V[] = []
    for (let j = -2; j < 4; j++) {
      const x = d * (3.46 + Math.sin((j * tau) / 3) * 0.569),
        z = -j * 10
      g.rod(porcelain, [x, 0.13, z], [x, 0.78, z], 0.17, 12, true)
      g.rod(d < 0 ? 0x019ba4 : 0xc52659, [x, 0.16, z], [x, 0.322, z], 0.36, 16, true)
      g.rod(ink, [x, 0.38, z], [x, 1.62, z], 0.056)
      g.rod(amber, [x, 0.88, z], [x, 1.02, z], 0.14, 12, true)
      g.rod(d < 0 ? cyan : hot, [x, 1.22, z], [x, 1.58, z], 0.156, 12, true)
      lit.push([x, 1.41, z])
    }
    lights(row, lit, d < 0 ? 0x11fbff : 0xff1839, 2.28, 1)
  }
  shop.part(g, row)
  return row
}
