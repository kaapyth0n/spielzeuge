import * as T from 'three'
import { rng } from './engine'
import {
  Stage,
  tau,
  ink,
  pitch,
  tin,
  pearl,
  pink,
  gold,
  teal,
  ease,
  lerp,
  harbour,
  paper,
  decal,
  print,
  metal,
  light,
} from './cut-places-kit'

function counter(s: Stage) {
  const g = s.scene
  const grain = paper(768, 256, (c) => {
    const r = rng(413)
    const z = c.createLinearGradient(0, 0, 768, 0)
    for (const [i, col] of ['#180f23', '#764047', '#315466', '#62203a', '#965746', '#351934'].entries())
      z.addColorStop(i / 5, col)
    c.fillStyle = z
    c.fillRect(0, 0, 768, 256)
    for (let i = 0; i < 1800; i++) {
      c.fillStyle = i % 2 ? '#ffdebc14' : '#140e2122'
      c.fillRect(r() * 768, r() * 256, r() * 86, r() * 1.34)
    }
  })
  s.face(g, 0, 0, 0, 10, 5, decal(grain)).rotation.x = -Math.PI * 0.5
  for (let i = -1; i < 2; i++) {
    s.box(g, 0, -0.013, 0.65 + i * 1.41, 10, 0.03, 0.021, ink)
  }
  const shade = s.pivot(g, -1.96, 2.4, -1.96)
  s.drum(shade, 0, 0.717, 0, 0.037, 0.975, pitch, false)
  s.bead(shade, 0, 0, 0, 0.56, 0.628, 0.56, light(0xff9254))
  for (let i = -5; i <= 5; i++) {
    s.ring(shade, 0, 0.1 * i, 0, 0.56 * Math.sqrt(1 - (i * 0.16) ** 2), 0.016, 0x852d32).rotation.x = 0.5 * Math.PI
  }
  s.drum(shade, 0, 0.594, 0, 0.235, 0.164, ink, false)
  s.spark(g, -1.96, 2.37, -1.38, 4, 3.8, 0xff682f, 0.58)
  s.lamp(-1.64, 1.891, -1.21, 0xff7939, 4.173)
  s.lamp(1.74, 1.342, 0.261, teal, 2.36)
  for (let i = 0; i < 8; i++) {
    const h = s.box(g, 0, 3.52 - i * 0.194, -2.62, 15, 0.086, 0.423, ink)
    h.rotation.x = 0.251
  }
  for (const x of [-1.97, -0.96, 1.36, 2.42]) {
    s.drum(g, x, 2.817, -2.45, 0.013, 1.947, 0xc3765b, false)
  }
}

// A little paper ferry folded from the last ticket, same as the one
// in the Salt booth. Every fold has a return side.
function ferry(s: Stage, owner: T.Group) {
  const fold = (a: number[], b: number[], d: number[], col: number) => {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...d], 3))
    geometry.computeVertexNormals()
    s.mesh(owner, geometry, new T.MeshPhongMaterial({ color: col, side: T.DoubleSide }), 0, 0, 0)
  }
  for (const side of [-1, 1]) {
    const center = [0, 0.287, side * 0.267]
    for (const d of [-1, 1]) {
      const edge = [d * 0.731, 0.446, 0]
      const joint = [d * 0.355, 0.009, side * 0.157]
      fold([0, 0.015, side * 0.182], center, joint, 0xffdc9e)
      fold(joint, center, edge, 0xf2bb89)
      fold(joint, edge, [d * 0.355, 0.009, -side * 0.157], 0xdc8954)
      fold(joint, [0, 0.015, side * 0.17], [0, 0.647, 0], d > 0 ? 0xffab68 : pearl)
      s.box(owner, d * 0.361, 0.361, side * 0.136, 0.793, 0.02, 0.018, 0xc62641).rotation.set(
        0,
        d * side * 0.35,
        d * 0.211
      )
    }
  }
  const number = decal(
    paper(192, 96, (c) => print(c, '0 7', 96, 48, 76, '#722039')),
    true
  )
  s.face(owner, 0, 0.148, 0.237, 0.267, 0.137, number).rotation.x = 0.248
}

function coffee(s: Stage, x: number, z: number, side: number) {
  const g = s.pivot(s.scene, x, 0, z)
  const col = side < 0 ? 0x4498a2 : 0xde694a
  const glaze = metal(col)
  const china = metal(0xffe6c6)
  const profile = [
    [0, 0.042],
    [0.267, 0.046],
    [0.313, 0.103],
    [0.364, 0.217],
    [0.392, 0.524],
    [0.387, 0.548],
    [0.365, 0.553],
    [0.352, 0.537],
    [0.316, 0.171],
    [0.264, 0.102],
    [0, 0.104],
  ]
  s.mesh(
    g,
    new T.LatheGeometry(
      profile.map(([r, y]) => new T.Vector2(r, y)),
      56
    ),
    glaze,
    0,
    0,
    0
  )
  s.ring(g, 0, 0.516, 0, 0.389, 0.021, china).rotation.x = Math.PI * 0.5
  s.ring(g, 0, 0.477, 0, 0.39, 0.009, china).rotation.x = Math.PI * 0.5
  s.ring(g, 0, 0.171, 0, 0.349, 0.013, metal(0xe4b65d)).rotation.x = Math.PI * 0.5
  const handle = s.ring(g, side * 0.387, 0.326, 0, 0.139, 0.044, glaze, Math.PI * 1.349)
  handle.rotation.z = (side < 0 ? Math.PI : 0) - Math.PI * 0.6745
  handle.scale.set(1.187, 0.945, 1)
  s.drum(g, 0, 0.452, 0, 0.349, 0.029, 0x3a141d, false)
  const foam = decal(
    paper(256, 256, (c) => {
      const r = rng(4282)
      c.translate(128, 128)
      c.strokeStyle = '#ffae63'
      c.lineWidth = 7
      c.beginPath()
      c.arc(0, 0, 122, 0, tau)
      c.stroke()
      for (let i = 0; i < 280; i++) {
        c.rotate(r() * tau)
        c.fillStyle = i % 2 ? '#faca85' : '#81412f'
        c.beginPath()
        c.arc(100 + r() * 20, 0, 0.7 + r() * 2.9, 0, tau)
        c.fill()
      }
      c.strokeStyle = '#ffdb90bf'
      c.lineWidth = 5
      c.beginPath()
      c.arc(0, 0, 94, 0.24, 1.16)
      c.stroke()
      c.fillStyle = '#ab704e8a'
      c.beginPath()
      c.arc(0, 0, 92, 3.71, 5.21)
      c.fill()
    }),
    true
  )
  const cap = s.face(g, 0, 0.469, 0, 0.696, 0.696, foam)
  cap.rotation.x = -Math.PI * 0.5
  s.drum(g, 0, 0.038, 0, 0.523, 0.056, china, false)
  s.shadow(g, 0.016, 0.067, 0, 1.166, 1.153).material.opacity = 0.634
  // Brush a narrow maritime motif onto the glaze.
  const transfer = decal(
    paper(512, 144, (c) => {
      c.lineWidth = 6
      for (let j = 0; j < 3; j++) {
        c.strokeStyle = j ? '#fff5b981' : '#fff6b8'
        c.beginPath()
        for (let i = 0; i < 513; i++) c.lineTo(i, 33 + 37 * j + 13 * Math.cos((i * tau) / 128 - j))
        c.stroke()
      }
    }),
    true
  )
  s.mesh(g, new T.CylinderGeometry(0.383, 0.372, 0.124, 56, 1, true, -1.7, 3.4), transfer, 0, 0.312, 0)
  s.ring(g, 0, 0.069, 0, 0.518, 0.017, glaze).rotation.x = Math.PI * 0.5
  s.shadow(g, 0.046, 0.006, 0.02, 1.864, 1.858)
  // Translucent steam ribbons have different pitch and cool as they rise.
  const ribbons = [0, 1, 2].map((i) => {
    const m = paper(64, 256, (c) => {
      for (let j = 1; j < 25; j++) {
        c.strokeStyle = 'rgba(255,235,213,' + (j % 3 ? 0.061 : 0.027) + ')'
        c.lineWidth = j
        c.beginPath()
        for (let y = 0; y < 256; y++) c.lineTo(32 + 15 * Math.sin(y * 0.049 + i * 4), y)
        c.stroke()
      }
      c.globalCompositeOperation = 'destination-in'
      const a = c.createLinearGradient(0, 0, 0, 256)
      a.addColorStop(0, '#0000')
      a.addColorStop(0.67, '#000')
      a.addColorStop(1, '#0000')
      c.fillStyle = a
      c.fillRect(0, 0, 64, 256)
    })
    const fog = decal(m, true)
    fog.blending = T.AdditiveBlending
    return s.face(g, (i - 1) * 0.134, 0.973, 0, 0.215, 1, fog)
  })
  return {
    g,
    heat(t: number) {
      cap.rotation.z = 0.51 * Math.sin(t * 2.7 + side)
      ribbons.forEach((f, i) => {
        const a = t * 3 + side + i * 1.4
        f.position.x = (i - 1) * 0.154 + 0.039 * Math.cos(a)
        f.scale.y = 0.976 + 0.267 * Math.cos(a * 0.51)
        f.position.y = 0.445 + 0.5 * f.scale.y
        f.rotation.z = 0.15 * Math.sin(a * 0.83)
        f.material.opacity = 0.215 + 0.147 * Math.sin(a)
      })
    },
  }
}

export function diner(s: Stage) {
  const g = s.scene
  harbour(s)
  counter(s)
  const left = coffee(s, -0.833, 0.218, -1),
    right = coffee(s, 0.862, -0.142, 1)
  left.g.rotation.y = 0.31
  right.g.rotation.y = -0.462
  const boat = s.pivot(g, -0.223, 0.01, -0.715)
  ferry(s, boat)
  s.shadow(g, -0.207, 0.002, -0.725, 1.833, 0.836)
  boat.rotation.y = -0.154
  const shine = s.spark(g, -0.12, 0.709, -1.62, 3.14, 1.158, gold, 0.78)
  // The empty seat is revealed just as a cup comes to rest.
  for (let i = 0; i < 9; i++) {
    s.box(g, 2.25, 0.285, -1.383 + i * 0.29, 0.45, 0.971, 0.28, i % 4 ? 0xa32045 : 0xffbc8d, 0.121)
  }
  s.box(g, 2.25, 0.765, -0.224, 0.468, 0.084, 2.796, metal(tin), 0.042)
  return (p: number, t: number) => {
    const u = ease(p, 0.02, 0.936)
    const arrive = ease(p, 0.078, 0.469)
    left.heat(t)
    right.heat(t + 1)
    right.g.position.x = 0.862 + 1.23 * (1 - arrive)
    right.g.position.z = -0.131 + 0.452 * (1 - arrive)
    boat.rotation.z = 0.034 * Math.sin(13 * t) * Math.sin(Math.PI * ease(p, 0.39, 0.71))
    shine.material.opacity = 0.45 + 0.21 * Math.cos(1.6 * t)
    const narrow = s.portrait
    s.lens(
      [lerp(0.284, -0.644 + narrow * 0.55, u), lerp(1.49, 1.123, u), lerp(2.099, 3.799 + narrow * 0.64, u)],
      [lerp(-0.244, 0, u), lerp(0.31, 0.463, u), lerp(-0.481, 0, u)],
      lerp(23, 30 + narrow * 6, u),
      0.058 - 0.078 * u
    )
  }
}

function single(s: Stage) {
  const g = s.pivot(s.scene, 0, 0, 0.235)
  g.rotation.y = -0.208
  const trim = metal(tin)
  s.shadow(g, 0, 0.006, 0, 5.93, 4.35)
  s.box(g, 0, 0.137, 0, 2.729, 0.238, 2.248, 0x873936, 0.071)
  s.box(g, 0, 0.253, 0, 2.695, 0.038, 2.201, 0x352139, 0.036)
  s.box(g, 0, 0.291, 0, 2.603, 0.032, 2.126, ink, 0.024)
  const disc = s.pivot(g, -0.201, 0.35, 0)
  s.drum(disc, 0, 0, 0, 0.96, 0.061, trim, false)
  s.drum(disc, 0, 0.051, 0, 0.939, 0.038, pitch, false)
  const grooves = paper(512, 512, (c) => {
    c.translate(256, 256)
    for (let i = 76; i < 254; i += 2) {
      c.strokeStyle = i % 21 === 0 ? '#976f94' : '#65526e'
      c.beginPath()
      c.arc(0, 0, i, 0, tau)
      c.stroke()
    }
    c.fillStyle = '#f34070'
    c.beginPath()
    c.arc(0, 0, 74, 0, tau)
    c.fill()
    c.fillStyle = '#ffb05f'
    c.fillRect(-18, -72, 36, 142)
    print(c, 'B', -43, 0, 34, '#381326')
  })
  s.face(disc, 0, 0.074, 0, 1.85, 1.85, decal(grooves, true)).rotation.x = -Math.PI * 0.5
  s.drum(g, -0.201, 0.472, 0, 0.037, 0.146, trim, false)
  s.drum(g, 0.994, 0.391, -0.689, 0.168, 0.216, trim, false)
  s.drum(g, 0.994, 0.536, -0.689, 0.12, 0.143, ink, false)
  const tone = s.pivot(g, 0.994, 0.581, -0.689)
  s.box(tone, 0, 0, 0.355, 0.053, 0.054, 1.431, trim, 0.026)
  s.box(tone, 0, -0.011, -0.332, 0.188, 0.186, 0.292, ink, 0.033)
  s.box(tone, 0, -0.068, 1.044, 0.121, 0.137, 0.174, 0xb52743, 0.022)
  s.box(tone, 0, -0.137, 1.044, 0.019, 0.038, 0.019, pearl)
  for (let i = 0; i < 3; i++) s.box(g, 0.961, 0.335, 0.861 - i * 0.11, 0.336, 0.063, 0.087, i ? tin : 0xc42438, 0.014)
  return { tone, disc }
}

export function date(s: Stage) {
  const g = s.scene
  const { wet } = harbour(s, true)
  counter(s)
  const { tone, disc } = single(s)
  const pendant = s.pivot(g, 0.142, 3.071, -1.231)
  pendant.rotation.order = 'ZXY'
  const trim = metal(0xf3b263)
  s.drum(pendant, 0, -0.861, 0, 0.008, 1.75, pearl, false)
  for (let j = 0; j < 5; j++) s.bead(pendant, 0, -1.649 - j * 0.045, 0, 0.026, 0.037, 0.026, j % 2 ? trim : teal)
  const h = s.pivot(pendant, 0, -1.943, 0)
  for (const d of [-1, 1]) {
    const half = s.pivot(h)
    half.scale.x = d
    s.ring(half, 0.118, 0, 0, 0.118, 0.021, trim, Math.PI * 1.25).rotation.z = -Math.PI * 0.25
    s.box(half, 0.1, -0.184, 0, 0.039, 0.296, 0.043, trim, 0.018).rotation.z = -Math.PI * 0.25
  }
  const crystal = s.mesh(h, new T.OctahedronGeometry(0.097), metal(0xff4275), 0, -0.075, 0)
  crystal.scale.y = 1.53
  s.bead(h, 0, -0.282, 0, 0.028, 0.028, 0.028, trim)
  s.bead(h, 0, 0.012, 0, 0.023, 0.023, 0.024, trim)
  s.ring(h, 0, 0.046, 0, 0.027, 0.009, trim)
  const spark = s.spark(h, 0, -0.069, 0.08, 1.87, 0.937, gold, 0.81)
  const flare = s.spark(h, 0, -0.069, 0.119, 2.274, 0.072, pink, 0.74)
  s.lamp(0.126, 1.11, -0.754, pink, 2.1)
  return (p: number, t: number) => {
    const u = ease(p, 0, 0.941)
    tone.rotation.y = -0.263 - 0.375 * ease(p, 0.061, 0.421)
    tone.rotation.x = -0.099 * (1 - ease(p, 0.294, 0.442))
    disc.rotation.y = -t * 3.49
    pendant.rotation.z = 0.133 * Math.sin(2.93 * t) * Math.exp(-t * 0.29)
    h.rotation.y = 0.46 * Math.sin(t * 2.82)
    crystal.rotation.y = t * 4.12
    wet.position.y = 2 - 0.19 * t
    const catchLight = 0.26 + 0.71 * Math.pow(Math.sin(t * 3.212), 8)
    spark.material.opacity = catchLight
    flare.material.opacity = catchLight
    s.lens(
      [lerp(1.125, -0.636, u), lerp(2.535, 1.324, u), lerp(2.295, 1.093, u)],
      [lerp(0.302, 0.163, u), lerp(0.524, 1.123, u), lerp(-0.051, -1.18, u)],
      lerp(32, 23, u),
      -0.027 + 0.087 * u
    )
  }
}
