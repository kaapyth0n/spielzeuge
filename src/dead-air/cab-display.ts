import * as T from 'three'
import { Fixtures } from './cab-fixtures'
import { ink, dark, iron, edge, white, gold, sides, type Vec } from './architecture-mesh'
import { printScreen } from './cab-screen'
import { clamp } from './port'

const sea = 0x3edbcc,
  mint = 0x97ffda,
  peach = 0xffbe73,
  brass = 0xbb6841,
  berry = 0xbc284e
const { sin, cos, PI } = Math

function merge(stage: T.Object3D, b: Fixtures) {
  const piece = new T.Mesh(b.finish(), new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }))
  stage.add(piece)
  return piece
}
function glow(stage: T.Object3D, x: number, y: number, z: number, r: number, tint: number) {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(r, r),
    new T.ShaderMaterial({
      vertexShader:
        'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying vec2 q;uniform vec3 tint;void main(){float d=dot(q,q);gl_FragColor=vec4(tint,exp(-5.*d)*.67+exp(-22.*d)*.48);}',
      uniforms: { tint: { value: new T.Color(tint) } },
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    })
  )
  mesh.position.set(x, y, z)
  stage.add(mesh)
  return mesh
}
function circle(b: Fixtures, x: number, y: number, z: number, r: number, tint: number, n = 16) {
  const p = (i: number): Vec => [x + r * cos((i * PI * 2) / n), y + r * sin((i * PI * 2) / n), z]
  for (let i = 0; i < n / 2; i++) b.quad(p(i), p(i + 1), p(n - i - 1), p(n - i), tint)
}

function clinic(stage: T.Group) {
  const b = new Fixtures()
  // An old heart monitor on a two-tier clinic trolley.
  b.box(0.48, 0.91, -0.15, 1.12, 0.064, 0.51, iron)
  b.box(0.48, 0.912, 0.112, 1.104, 0.019, 0.018, edge)
  b.box(0.48, 0.569, -0.152, 1.04, 0.039, 0.49, dark)
  b.box(0.48, 0.568, 0.078, 0.982, 0.011, 0.06, peach)
  for (const s of sides) {
    const x = 0.48 + s * 0.42
    for (const z of [-0.316, 0.056]) {
      b.box(x, 0.367, z, 0.044, 0.431, 0.045, edge)
      b.box(x, 0.165, z, 0.081, 0.074, 0.056, iron)
      b.box(x, 0.117, z, 0.106, 0.102, 0.072, dark)
      circle(b, x, 0.114, z + 0.039, 0.071, ink)
      circle(b, x, 0.114, z + 0.042, 0.039, edge)
      circle(b, x, 0.114, z + 0.044, 0.015, brass)
    }
    b.beam([x, 0.89, 0.061], [x, 0.559, -0.23], 0.022, edge)
    b.box(x, 1.317, -0.364, 0.059, 1.66, 0.056, iron)
    b.beam([x, 2.13, -0.424], [x, 2.13, -0.235], 0.024, edge)
    b.box(x, 0.69, -0.344, 0.05, 0.49, 0.046, dark)
  }
  b.box(0.3, 1.172, -0.15, 0.524, 0.393, 0.411, dark)
  b.box(0.3, 1.178, 0.057, 0.497, 0.352, 0.028, edge)
  b.box(0.3, 1.208, 0.077, 0.447, 0.239, 0.03, ink)
  for (let j = 0; j < 8; j++) b.box(0.11 + 0.052 * j, 1.037, 0.08, 0.036, 0.048, 0.024, [sea, iron, gold, iron][j % 4])
  const monitor = new Fixtures()
  const pulse = [0, 0, 0.009, 0.025, 0, 0, -0.012, 0.092, -0.046, 0.011, 0.003, 0.02, 0.014, 0, 0]
  for (let i = 1; i < pulse.length; i++)
    monitor.beam(
      [0.105 + (i - 1) * 0.027, 1.196 + pulse[i - 1], 0.098],
      [0.105 + i * 0.027, 1.196 + pulse[i], 0.098],
      0.0067,
      mint
    )
  for (const s of sides) b.box(0.322 + s * 0.16, 1.4, -0.18, 0.031, 0.114, 0.07, ink)
  b.box(0.322, 1.444, -0.18, 0.346, 0.034, 0.07, ink)
  // Labelled jars against the backstop.
  for (let i = 0; i < 3; i++) {
    const x = 0.699 + 0.113 * i,
      z = -0.035 - 0.223 * (i % 2),
      h = 0.24 - i * 0.055
    b.drum(x, 0.59, z, 0.055, h, brass)
    b.drum(x, 0.62, z, 0.057, h * 0.49, white)
    b.drum(x, 0.59 + h, z, 0.046, 0.046, i % 2 ? mint : berry)
  }
  b.beam([0.02, 2.13, -0.235], [1.15, 2.13, -0.235], 0.022, edge)
  // A stack of folded towels.
  for (let i = 0; i < 3; i++) {
    b.box(0.307 + i * 0.016, 0.633 + i * 0.083, -0.05, 0.329, 0.077, 0.249, i % 2 ? 0x30af9f : 0xbde3df)
    for (const s of sides)
      b.box(0.307 + i * 0.016 + s * 0.117, 0.633 + i * 0.083, 0.076, 0.012, 0.066, 0.003, s > 0 ? white : sea)
  }
  // Extend the awning over the blanket. Rain runs off the outer lip.
  for (const side of sides) {
    const x = 0.511 + side * 0.718
    b.beam([x, 2.55, 0.32], [x, 2.14, -0.407], 0.026, iron)
  }
  b.box(0.511, 2.487, 0.012, 1.61, 0.109, 1.131, 0x288582)
  b.box(0.511, 2.451, 0.58, 1.607, 0.064, 0.035, mint)
  merge(stage, b)
  const trace = merge(stage, monitor)
  const beat = glow(stage, 0.295, 1.23, 0.105, 0.57, sea)
  const drape = new Fixtures()
  // Tamara's blanket, now hanging from six clips. The checks follow its
  // folds and each panel has its own amount of light.
  const quilt = (i: number, j: number): Vec => [
    0.059 + i * 0.022,
    2.078 - j * 0.043 - 0.018 * sin(i * 0.656),
    -0.245 + 0.039 * cos(i * 0.656),
  ]
  for (let i = 0; i < 48; i++) {
    if (i % 8 === 3) drape.beam([0.059 + i * 0.022, 2.15, -0.235], quilt(i, 0), 0.016, gold)
    for (let j = 0; j < 26; j++) {
      const x = i % 8,
        y = j % 7
      const color =
        j === 1 || j === 24 || !x || !y ? 0xffb568 : x === 4 || y === 3 ? 0x892b4b : x > 4 === y > 3 ? berry : 0xe44757
      drape.quad(
        quilt(i, j),
        quilt(i + 1, j),
        quilt(i + 1, j + 1),
        quilt(i, j + 1),
        color,
        undefined,
        0.71 + 0.34 * sin(i * 0.656)
      )
    }
  }
  const curtain = merge(stage, drape)
  // When the window is open, the checks are still visible in folded
  // pleats just below the awning. Keep the same six hanger positions.
  const folds = new Fixtures()
  for (let j = 0; j < 4; j++) {
    const y = 2.065 - 0.06 * j
    folds.box(0.59, y, -0.216, 1.062, 0.062, 0.11, j % 2 ? berry : 0xe44757)
    for (let k = 0; k < 12; k++) {
      folds.box(0.065 + 0.088 * k, y, -0.158, 0.018, 0.058, 0.009, k % 2 ? 0x892b4b : gold)
    }
    folds.box(0.59, y - 0.018, -0.152, 1.06, 0.01, 0.006, j % 2 ? gold : 0x892b4b)
  }
  for (let k = 0; k < 6; k++)
    folds.beam([0.125 + k * 0.176, 2.15, -0.235], [0.125 + k * 0.176, 2.075, -0.186], 0.016, gold)
  const folded = merge(stage, folds)
  const shade = new Fixtures()
  shade.drum(0, -0.341, 0, 0.178, 0.039, brass)
  shade.drum(0, -0.314, 0, 0.146, 0.037, ink)
  shade.drum(0, -0.302, 0, 0.027, 0.331, brass)
  for (let i = 0; i < 24; i++) {
    const edge = (j: number, top: boolean): Vec => [
      cos((j * PI) / 12) * (top ? 0.14 : 0.235),
      top ? 0.248 : -0.079,
      sin((j * PI) / 12) * (top ? 0.14 : 0.235),
    ]
    shade.quad(edge(i, false), edge(i + 1, false), edge(i + 1, true), edge(i, true), i % 2 ? peach : 0xffde97)
  }
  shade.drum(0, 0.247, 0, 0.14, 0.012, brass)
  const lamp = merge(stage, shade)
  const light = glow(stage, 0.759, 1.638, 0.228, 1.24, gold)
  return (choice: number, time: number, rise: number) => {
    trace.material.color.setScalar(choice === 1 ? 1 : 0.43)
    beat.visible = choice === 1
    beat.scale.setScalar(0.45 + 0.71 * Math.exp(-((time * 1.12) % 1) * 6))
    folded.visible = choice !== 2
    curtain.visible = !folded.visible
    curtain.scale.y = 0.24 + 0.76 * rise
    curtain.position.y = 2.15 * (1 - curtain.scale.y)
    lamp.visible = choice !== 2
    lamp.position.set(0.817, 1.302, -0.002)
    const intensity = choice === 1 ? rise : 0
    lamp.material.color.setScalar(0.31 + 0.69 * intensity)
    light.position.set(0.818, 1.385, 0.237)
    light.scale.setScalar((1.18 + 0.07 * sin(time * 2)) * intensity)
    light.visible = intensity > 0
  }
}

function cinema(stage: T.Group) {
  const b = new Fixtures()
  b.box(0.468, 1.634, -0.272, 1.368, 0.878, 0.09, ink)
  b.box(0.468, 2.098, -0.22, 1.435, 0.053, 0.083, brass)
  b.box(0.468, 1.182, -0.22, 1.435, 0.053, 0.083, brass)
  for (const s of sides) b.box(0.468 + s * 0.68, 1.636, -0.22, 0.015, 0.842, 0.028, peach)
  for (const s of sides) {
    const x = 0.435 + s * 0.264
    b.box(x, 1.115, -0.249, 0.048, 0.24, 0.047, iron)
    b.box(x, 0.426, -0.198, 0.059, 0.771, 0.059, edge)
    b.box(x, 0.086, -0.122, 0.13, 0.054, 0.351, dark)
    b.beam([x, 1.29, -0.217], [x, 1.29, -0.581], 0.036, brass)
  }
  // An open pair of spools, pressure plate and a light leaking around
  // the shutter. The lens points toward the wall.
  b.box(0.435, 0.613, -0.157, 0.788, 0.376, 0.421, iron)
  b.box(0.435, 0.616, 0.066, 0.726, 0.311, 0.048, dark)
  b.box(0.42, 0.51, 0.096, 0.481, 0.047, 0.032, brass)
  b.box(0.327, 0.883, -0.034, 0.31, 0.231, 0.226, ink)
  b.box(0.323, 0.877, 0.086, 0.266, 0.184, 0.045, iron)
  b.box(0.517, 0.951, -0.087, 0.129, 0.157, 0.144, edge)
  b.box(0.531, 0.98, -0.087, 0.149, 0.092, 0.18, ink)
  for (const s of sides) {
    const x = 0.427 + s * 0.264
    b.beam([x, 0.62, -0.016], [x, 0.072, -0.182], 0.038, dark)
    b.beam([x, 0.669, -0.016], [x, 0.992, 0.033], 0.038, dark)
    b.beam([x, 0.992, 0.033], [0.407 + 0.221 * s, 1.057, 0.129], 0.04, brass)
  }
  for (let i = 0; i < 11; i++) b.box(0.193 + i * 0.028, 0.86, 0.117, 0.009, 0.084, 0.005, ink)
  for (let i = 0; i < 3; i++) circle(b, 0.241 + 0.143 * i, 0.643, 0.102, 0.041, [berry, peach, sea][i])
  merge(stage, b)
  const wheel = new Fixtures()
  circle(wheel, 0, 0, 0, 0.173, edge, 30)
  circle(wheel, 0, 0, 0.002, 0.16, ink, 30)
  circle(wheel, 0, 0, 0.004, 0.148, brass, 30)
  for (let i = 0; i < 5; i++) {
    const a = (i * 2 * PI) / 5
    circle(wheel, 0.093 * cos(a), 0.093 * sin(a), 0.007, 0.042, ink)
  }
  circle(wheel, 0, 0, 0.009, 0.038, peach)
  circle(wheel, 0, 0, 0.011, 0.017, ink)
  const left = merge(stage, wheel),
    right = left.clone()
  stage.add(right)
  left.position.set(0.186, 1.057, 0.128)
  right.position.set(0.628, 1.057, 0.128)
  const screen = printScreen(stage)
  const lamp = glow(stage, 0.508, 1.011, 0.157, 0.38, peach)
  return {
    update(choice: number, time: number) {
      left.rotation.z = -3 * time
      right.rotation.z = -2.36 * time
      screen.update(choice, time)
      lamp.scale.setScalar(0.88 + 0.16 * cos(Math.floor(time * 12)))
    },
    dispose: screen.dispose,
  }
}

function dock(stage: T.Group, chest: T.Bone) {
  const b = new Fixtures()
  const chain = (n: number): Vec => [-0.19 + 0.24 * n, 2.12 - 0.179 * sin((PI * n) / 5), -0.159]
  for (const s of sides) {
    const x = 0.41 + s * 0.733
    b.drum(x, 0.04, -0.18, 0.035, 2.114, iron)
    b.drum(x, 2.14, -0.18, 0.054, 0.135, brass)
  }
  for (let i = -1; i <= 5; i++) {
    const a = i === -1 ? ([-0.323, 2.195, -0.18] as Vec) : chain(i)
    const e = i === 5 ? ([1.143, 2.195, -0.18] as Vec) : chain(i + 1)
    b.beam(a, e, 0.009, brass)
  }
  // Hinged tide gauge, painted ruler and the trough the docker keeps
  // filled for the paper fleet.
  b.box(0.494, 0.92, -0.18, 1.27, 0.34, 0.522, ink)
  b.box(0.494, 0.967, 0.089, 1.231, 0.203, 0.032, iron)
  b.box(0.494, 0.982, 0.109, 1.16, 0.112, 0.026, 0x106987)
  b.box(0.494, 1.091, -0.18, 1.239, 0.021, 0.515, 0x2d88bc)
  for (let j = 0; j < 35; j++)
    b.box(
      0.52 + 0.58 * cos(j * 19),
      1.103,
      -0.196 + 0.186 * sin(j * 15),
      0.027 + 0.045 * sin(j) ** 2,
      0.003,
      0.013,
      j % 2 ? sea : 0x95c8e2
    )
  for (let i = 0; i < 23; i++) b.box(0.014 + i * 0.045, 0.916, 0.129, 0.008, i % 5 ? 0.036 : 0.098, 0.013, white)
  for (const s of sides) {
    b.box(0.49 + s * 0.61, 1.123, -0.172, 0.033, 0.123, 0.554, brass)
    const x = 0.48 + s * 0.45
    b.beam([x, 0.815, 0.013], [x, 0.488, -0.401], 0.05, iron)
    b.box(x, 0.409, -0.354, 0.099, 0.802, 0.115, iron)
    b.box(x, 0.084, -0.271, 0.16, 0.075, 0.311, dark)
    b.box(x, 0.902, 0.108, 0.089, 0.198, 0.044, gold)
    for (const y of [0.833, 0.967]) circle(b, x, y, 0.132, 0.016, dark, 8)
  }
  merge(stage, b)
  const garland = new Fixtures()
  const lit: { mesh: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>; light: T.Mesh }[] = []
  for (let i = 0; i < 6; i++) {
    const [x, y, z] = chain(i)
    const bulb = new Fixtures()
    garland.beam([x, y, z], [x, y - 0.139, z], 0.01, edge)
    bulb.drum(x, y - 0.416, z, 0.089, 0.266, i % 2 ? 0xff7452 : 0xffca67)
    bulb.drum(x, y - 0.379, z, 0.09, 0.19, i % 2 ? 0xff9971 : 0xffe37e)
    for (const dir of sides) bulb.drum(x, y - 0.301 + dir * 0.136, z, 0.069, 0.038, brass)
    for (let j = 0; j < 7; j++) bulb.drum(x, y - 0.38 + j * 0.031, z, 0.091, 0.005, i % 2 ? 0xd55b44 : 0xec994d)
    lit.push({ mesh: merge(stage, bulb), light: glow(stage, x, y - 0.267, 0.014, 0.551, gold) })
  }
  const lamps = merge(stage, garland)
  // The seventh light travels with him. Pin the old ship's light to
  // his left strap in the chest bone's own (centimetre) coordinates.
  const pin = new Fixtures()
  pin.box(-13, 16, 15, 6, 8, 3, ink)
  pin.box(-13, 16, 17, 4.7, 6.4, 1, gold)
  pin.box(-13, 16, 17.6, 3.8, 5.4, 0.71, peach)
  lit.push({ mesh: merge(chest, pin), light: glow(chest, -13, 16, 20, 47, gold) })
  const origami = new Fixtures()
  for (const s of sides) {
    origami.quad(
      [-0.118, 0, 0.047 * s],
      [0.118, 0, 0.047 * s],
      [0.19, 0.113, 0],
      [-0.19, 0.113, 0],
      s < 0 ? peach : white
    )
    origami.quad(
      [-0.19, 0.113, 0],
      [0, 0.091, 0.021 * s],
      [0.19, 0.113, 0],
      [0, 0.243, 0.012 * s],
      s < 0 ? white : peach
    )
    origami.quad([-0.19, 0.113, 0], [0, 0.091, 0.026 * s], [0, 0.091, 0.026 * s], [0, 0.243, 0.013 * s], 0xc36743)
    origami.quad(
      [-0.118, 0, 0.048 * s],
      [-0.064, 0.018, 0.043 * s],
      [0.008, 0.115, 0.024 * s],
      [-0.19, 0.113, 0],
      0xffdda4
    )
    origami.beam([-0.118, 0, 0.048 * s], [-0.014, 0.083, 0.019 * s], 0.0036, brass)
    origami.quad([-0.19, 0.113, 0], [0.19, 0.113, 0], [0.117, 0.072, 0.04 * s], [-0.117, 0.072, 0.04 * s], mint)
  }
  const launch = merge(stage, origami)
  const fleet = Array.from({ length: 6 }, () => launch.clone())
  stage.add(...fleet)
  return (choice: number, time: number, rise: number) => {
    lamps.visible = choice === 1
    for (const [i, { mesh, light }] of lit.entries()) {
      mesh.visible = light.visible = lamps.visible
      if (!lamps.visible) continue
      const level = clamp(8 * rise - i, 0, 1)
      mesh.material.color.setScalar(0.16 + 0.84 * level)
      light.scale.setScalar((1 + 0.076 * cos(time * 2.12 + i)) * level)
    }
    launch.position.set(0.44 + 0.063 * cos(time), 1.105, -0.02)
    launch.rotation.set(0.03 * sin(time), 0.13 * sin(0.84 * time), 0.04 * cos(1.3 * time))
    for (const [j, boat] of fleet.entries()) {
      boat.visible = choice === 2
      if (!boat.visible) continue
      boat.scale.setScalar(0.61)
      const x = [0.04, 0.87, 0.065, 0.339, 0.657, 0.94][j]
      boat.position.set(x + 0.009 * cos(time + j), 1.109 + 0.28 * (1 - rise), j < 2 ? 0.007 : -0.338)
      boat.rotation.set(0, 0.18 * sin(time + j), 0.058 * cos(time * 2 + j))
    }
  }
}

export function exhibit(stage: T.Group, n: number, chest: T.Bone) {
  if (n === 1) return cinema(stage)
  const animate = n ? dock(stage, chest) : clinic(stage)
  let last = -1,
    changed = -1
  return {
    update(choice: number, t: number, reduced: boolean) {
      if (choice !== last && last >= 0) changed = t
      last = choice
      const u = reduced ? 1 : clamp((t - changed) * (n ? 1 : 1.93), 0, 1)
      animate(choice, t, u * u * (3 - 2 * u))
    },
    dispose() {},
  }
}
