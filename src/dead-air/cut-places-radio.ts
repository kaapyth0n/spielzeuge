import * as T from 'three'
import { rng } from './engine'
import {
  Stage,
  ink,
  pitch,
  tin,
  pearl,
  pink,
  gold,
  teal,
  cherry,
  tau,
  ease,
  lerp,
  harbour,
  paper,
  decal,
  print,
  metal,
  light,
} from './cut-places-kit'

// One label cut out of two types of removable tape, a dull underside
// and a thin polished edge to catch intermittent highlights as it turns.
function reel(s: Stage, g: T.Object3D, x: number, y: number, z: number, radius: number, film = false) {
  const h = s.pivot(g, x, y, z)
  h.scale.setScalar(radius)
  const hub = metal(0x958ea3)
  s.drum(h, 0, 0, 0, 0.98, 0.088, hub)
  s.drum(h, 0, 0, 0.153, 0.92, 0.19, 0x21162c)
  // The lamp reflection holds still over the turning winding holes.
  const reflection = paper(512, 512, (c) => {
    c.translate(256, 256)
    const grad = c.createLinearGradient(-200, -230, 186, 219)
    for (const [i, col] of [
      film ? '#84433d' : '#275581',
      '#ffdaab',
      '#938197',
      '#402942',
      '#bdb2bc',
      '#ffefd2',
      '#4b5684',
    ].entries())
      grad.addColorStop(i / 6, col)
    c.fillStyle = grad
    c.beginPath()
    c.arc(0, 0, 252, 0, tau)
    c.fill()
    c.strokeStyle = '#46304266'
    for (let i = 40; i < 252; i += 5) {
      c.beginPath()
      c.arc(0, 0, i, 0, tau)
      c.stroke()
    }
  })
  const chrome = decal(reflection)
  chrome.alphaTest = 0.5
  s.face(g, x, y, z + 0.257 * radius, 2 * radius, 2 * radius, chrome)
  const map = paper(512, 512, (c) => {
    c.translate(256, 256)
    for (let i = 0; i < 6; i++) {
      c.rotate(tau / 6)
      c.fillStyle = '#ffddb7'
      c.beginPath()
      c.arc(0, 145, 67, 0, tau)
      c.fill()
      c.fillStyle = '#1b1020'
      c.beginPath()
      c.arc(0, 141, 66, 0, tau)
      c.fill()
      for (let j = 77; j < 205; j += 5) {
        c.strokeStyle = j % 3 ? '#834e4b85' : '#53314d82'
        c.beginPath()
        const width = Math.acos((j * j + 141 * 141 - 64 * 64) / (2 * j * 141))
        c.arc(0, 0, j, tau * 0.25 - width, tau * 0.25 + width)
        c.stroke()
      }
      c.fillStyle = i === 1 ? '#e82c54' : '#3e2e4c'
      c.fillRect(-6, 218, 12, 25)
    }
    c.fillStyle = film ? '#662433' : '#193042'
    c.beginPath()
    c.arc(0, 0, 70, 0, tau)
    c.fill()
    c.fillStyle = film ? '#ffcd79' : '#60d5cd'
    c.fillRect(-32, -61, 64, 15)
    print(c, film ? 'B 14' : '89.9', 0, 48, 18, '#fff5cd')
  })
  s.face(h, 0, 0, 0.268, 2, 2, decal(map, true))
  s.ring(h, 0, 0, 0.246, 0.984, 0.019, hub)
  s.drum(h, 0, 0, 0.294, 0.142, 0.065, hub)
  s.drum(h, 0, 0, 0.341, 0.112, 0.049, pitch)
  s.box(h, 0, 0, 0.377, 0.18, 0.04, 0.027, hub)
  return h
}

function meter(s: Stage, g: T.Object3D, x: number, y: number, z: number) {
  s.box(g, x, y, z, 0.877, 0.513, 0.106, pitch, 0.034)
  const map = paper(512, 256, (c) => {
    const grad = c.createLinearGradient(0, 0, 0, 256)
    for (const [i, color] of ['#8f422b', '#ffbe65', '#ffe8a6', '#f28949'].entries()) grad.addColorStop(i / 3, color)
    c.fillStyle = grad
    c.fillRect(0, 0, 512, 256)
    print(c, 'VU', 253, 156, 43, '#693233')
    c.translate(256, 269)
    c.rotate(-0.97)
    for (let i = 0; i <= 40; i++) {
      c.fillStyle = i >= 30 ? '#cf163c' : '#452135'
      c.fillRect(-2, -193, 3, i % 4 ? 12 : 26)
      c.fillRect(-6, -201, 12, i >= 30 ? 10 : 4)
      if (i % 8 === 0) print(c, ['−20', '−10', '−6', '−3', '0', '+3'][i / 8], 0, -221, 22, '#441124')
      c.rotate(1.94 / 40)
    }
  })
  s.face(g, x, y, z + 0.056, 0.788, 0.395, decal(map))
  const h = s.pivot(g, x, y - 0.204, z + 0.06)
  s.box(h, 0, 0.153, 0, 0.01, 0.306, 0.009, 0x34202d)
  s.drum(g, x, y - 0.193, z + 0.066, 0.049, 0.03, ink)
  s.spark(g, x, y, z + 0.092, 1.3, 0.52, gold, 0.19)
  return h
}

function rack(s: Stage, g: T.Object3D, x: number, z: number) {
  s.box(g, x, 1.29, z, 0.77, 4.76, 0.46, ink, 0.032)
  const atlas = paper(256, 1024, (c) => {
    const r = rng(495)
    c.fillStyle = '#2d213e'
    c.fillRect(0, 0, 256, 1024)
    for (let j = 0; j < 20; j++) {
      c.fillStyle = j % 2 ? '#362845' : '#463d55'
      c.fillRect(12, j * 51, 232, 46)
      for (let i = 0; i < 9; i++) {
        c.fillStyle = r() < 0.2 ? '#eb587a' : r() < 0.32 ? '#5addf1' : '#1f162a'
        c.fillRect(24 + 15 * i, 13 + j * 51, 8, 7)
        c.fillStyle = '#140e21'
        c.fillRect(24 + 15 * i, 26 + j * 51, 8, 13)
      }
      c.fillStyle = '#171228'
      c.beginPath()
      c.arc(198, 24 + 51 * j, 18, 0, tau)
      c.fill()
      c.fillStyle = '#bca2af'
      c.fillRect(197, 8 + 51 * j, 3, 14)
    }
  })
  s.face(g, x, 1.29, z + 0.24, 0.77, 4.76, decal(atlas))
  for (let i = 0; i < 6; i++) s.spark(g, x - 0.16, 2.4 - i * 0.472, z + 0.273, 0.82, 0.22, i % 2 ? pink : teal, 0.28)
}

export function studio(s: Stage) {
  const g = s.scene
  harbour(s)
  const steel = metal(tin),
    goldTrim = metal(0xde9068)
  const red = light(pink),
    ice = light(teal)
  s.lamp(-1.6, 2.2, 1.7, pink, 2.54)
  s.lamp(1.86, 0.55, 2, teal, 2.94)
  for (const d of [-1, 1]) {
    rack(s, g, d * 2.08, -0.32)
    rack(s, g, d * 2.94, -0.63)
  }
  s.box(g, 0, 0.933, -0.19, 3.32, 2.91, 0.54, ink, 0.14)
  s.box(g, 0, -0.644, -0.138, 9, 0.284, 1.69, 0x552637, 0.036)
  s.box(g, 0, -0.511, 0.608, 9, 0.052, 0.063, steel)
  for (let i = -6; i <= 6; i++) {
    s.box(g, 0.22 * i, -0.454, 0.491, 0.143, 0.097, 0.192, i === 0 ? 0xc64e43 : ink, 0.014)
  }
  s.box(g, 0, 0.933, 0.086, 3.021, 2.66, 0.08, steel, 0.037)
  s.box(g, 0, 1.375, 0.136, 2.912, 1.659, 0.057, 0x1d1b31, 0.02)
  const roll = [-1, 1].map((d) => {
    s.box(g, d * 1.584, 0.933, 0.048, 0.118, 2.768, 0.19, 0x863638, 0.038)
    s.box(g, d * 1.562, 0.933, 0.15, 0.016, 2.689, 0.02, goldTrim)
    s.box(g, d * 1.013, 0.09, 0.198, 0.671, 0.695, 0.12, ink, 0.035)
    for (let j = 0; j < 7; j++) s.box(g, d * 1.013, 0.35 - j * 0.055, 0.26, 0.56, 0.018, 0.02, steel)
    for (const y of [-0.336, 2.143]) s.drum(g, 1.396 * d, y, 0.168, 0.044, 0.035, steel)
    const motor = reel(s, g, 0.717 * d, 1.477, 0.178, 0.683)
    s.drum(g, 0.597 * d, 0.738, 0.225, 0.088, 0.143, steel)
    s.drum(g, 0.597 * d, 0.738, 0.295, 0.06, 0.021, pitch)
    s.drum(g, 0.597 * d, 0.738, 0.312, 0.032, 0.019, goldTrim)
    s.box(g, 0.958 * d, 0.882, 0.295, 0.015, 0.698, 0.05, 0x431322).rotation.z = d * -0.99
    return motor
  })
  s.box(g, 0, 0.651, 0.296, 1.221, 0.015, 0.076, 0x7d222a)
  s.box(g, 0, 0.761, 0.309, 0.89, 0.394, 0.153, 0x3e354e, 0.055)
  for (const x of [-0.397, 0.397]) for (const y of [0.625, 0.913]) s.drum(g, x, y, 0.385, 0.014, 0.026, steel)
  s.face(
    g,
    0,
    0.769,
    0.388,
    0.716,
    0.23,
    decal(
      paper(512, 160, (c) => {
        c.fillStyle = '#efcf90'
        c.fillRect(0, 0, 512, 160)
        print(c, '89.9', 261, 89, 135, '#471636')
        c.fillStyle = '#c81850'
        c.fillRect(16, 0, 13, 160)
        c.fillRect(485, 0, 13, 160)
      })
    )
  ).rotation.z = 0.035
  const needle = meter(s, g, 0, 0.207, 0.19)
  const rec = light(0x6a1637)
  s.drum(g, 0.551, 0.204, 0.2, 0.08, 0.08, pitch)
  s.drum(g, 0.551, 0.204, 0.26, 0.058, 0.068, rec)
  const shine = s.spark(g, 0.551, 0.204, 0.306, 0.82, 0.7, pink, 0.48)
  const keys = [-2, -1, 0, 1, 2].map((i) => {
    const key = s.pivot(g, i * 0.216, -0.186, 0.211)
    s.box(key, 0, 0, 0, 0.181, 0.143, 0.142, i === 1 ? cherry : 0xbac0c1, 0.016)
    s.face(
      key,
      0,
      0,
      0.072,
      0.149,
      0.112,
      decal(
        paper(96, 72, (c) => {
          c.fillStyle = i === 1 ? '#fff3c9' : '#312735'
          if (i === 1) {
            c.beginPath()
            c.arc(48, 36, 22, 0, tau)
            c.fill()
          } else if (i === 2) c.fillRect(28, 16, 40, 40)
          else {
            for (let j = 0; j < (i ? 2 : 1); j++) {
              c.save()
              c.translate(i ? 27 + j * 34 : 48, 36)
              c.scale(i === -2 ? -1 : 1, 1)
              c.beginPath()
              c.moveTo(-14, -21)
              c.lineTo(17, 0)
              c.lineTo(-14, 21)
              c.fill()
              c.restore()
            }
          }
        }),
        true
      )
    )
    return key
  })
  for (let i = 0; i < 18; i++) s.box(g, -1.276 + i * 0.147, 2.28, 0.157, 0.097, 0.022, 0.018, i >= 15 ? red : ice)
  return (p: number, t: number) => {
    const v = ease(p, 0.12, 0.32),
      u = ease(p, 0, 0.94)
    const spin = t * v * 3.1
    keys[2].position.z = 0.211 - 0.046 * v
    roll[0].rotation.z = -spin * 0.92
    roll[1].rotation.z = -spin
    needle.rotation.z = 0.92 - (0.97 + 0.39 * Math.sin(16 * t) + 0.18 * Math.cos(23 * t)) * v
    rec.color.setHex(v > 0.58 ? 0xff4347 : 0x581533)
    shine.material.opacity = 0.92 * v
    // Follow the moving tape from its supply reel to the first sound.
    s.lens(
      [lerp(-1.73, 0.81, u), lerp(2.41, 0.63, u), lerp(2.7, 3.74, u)],
      [lerp(-0.62, 0.02, u), lerp(1.428, 0.433, u), 0.34],
      lerp(24, 30, u),
      -0.096 + 0.132 * u
    )
  }
}

export function cinema(s: Stage) {
  const g = s.scene
  const bronze = metal(0xb78756),
    steel = metal(tin)
  for (let i = -27; i < 28; i++) {
    const h = s.drum(g, i * 0.433, 1, -2.62 + 0.17 * Math.sin(i), 0.309, 13, i % 3 ? 0x70182e : 0x4c0d29, false)
    h.scale.z = 0.224
  }
  s.lamp(-2, 1, -1.55, pink, 3)
  s.lamp(1, 3, -1.65, teal, 4)
  const body = s.pivot(g, -0.27, 0.05, 0)
  s.box(body, 0, 0.72, 0, 1.68, 1.422, 0.95, 0x342439, 0.124)
  s.box(body, 0, -0.056, 0, 1.984, 0.139, 1.171, bronze, 0.032)
  s.box(body, 0, -0.919, 0, 5.68, 1.671, 2.651, 0x382036, 0.067)
  s.box(body, 0, -0.221, 0, 5.716, 0.038, 2.677, bronze, 0.024)
  for (let j = 0; j < 3; j++) s.box(body, 0, -0.524 - 0.19 * j, 1.345, 5.441, 0.072, 0.054, ink)
  s.box(body, 0, 0.708, 0.483, 1.51, 1.19, 0.071, bronze, 0.047)
  s.box(body, 0, 0.708, 0.524, 1.448, 1.14, 0.056, ink, 0.041)
  for (let i = 0; i < 13; i++) s.box(body, -0.388, 0.406 + i * 0.059, 0.559, 0.469, 0.021, 0.022, 0x63536a)
  s.box(body, 0, 1.42, 0, 1.86, 0.094, 1, bronze, 0.03)
  s.shadow(body, 0, -0.124, 0, 4.93, 2.36)
  const rolls = [-1, 1].map((d) => {
    s.box(body, d * 0.502, 1.751, 0, 0.178, 1.372, 0.121, steel).rotation.z = -d * 0.56
    const wheel = reel(s, body, d * 0.77, 2.216, 0.162, 0.694, true)
    s.drum(body, d * 0.595, 1.377, 0.606, 0.081, 0.074, bronze)
    s.box(body, d * 0.902, 1.512, 0.264, 0.652, 0.031, 0.071, pitch).rotation.z = d * 0.657
    s.drum(body, d * 0.595, 1.377, 0.443, 0.071, 0.366, steel)
    s.drum(body, d * 0.595, 1.377, 0.665, 0.045, 0.045, pitch)
    s.drum(body, d * 0.634, 0.229, 0.58, 0.046, 0.066, steel)
    return wheel
  })
  for (let i = 0; i < 10; i++) {
    const barrel = s.drum(
      body,
      0.84 + 0.082 * i,
      0.961,
      0.06,
      i === 9 ? 0.362 : 0.304 + 0.019 * (i % 2),
      0.097,
      i % 2 ? bronze : ink
    )
    barrel.rotation.set(0, 0, -Math.PI / 2)
  }
  for (let d = -1; d <= 1; d += 2) {
    s.drum(body, 0.554 * d, 1.081, 0.591, 0.049, 0.09, steel)
    s.box(body, 0.554 * d, 1.081, 0.638, 0.071, 0.011, 0.008, ink).rotation.z = 0.216 * d
    s.box(body, 0.473 * d, 0.216, 0.579, 0.117, 0.038, 0.045, 0x964022)
  }
  const shade = s.pivot(body, 1.066, 0.961, 0.06)
  shade.rotation.y = Math.PI * 0.5
  const gauge = decal(
    paper(768, 200, (c) => {
      for (let i = 0; i < 44; i++) {
        c.fillStyle = i % 4 ? '#95847c' : '#fbe4b7'
        c.fillRect(i * 17, 8, 4, i % 4 ? 53 : 83)
        if (i % 4 === 0) print(c, String(i), i * 17, 146, 45, '#ffd3a6')
      }
    }),
    true
  )
  s.mesh(
    shade,
    new T.CylinderGeometry(0.337, 0.337, 0.107, 44, 1, true, -Math.PI, Math.PI),
    gauge,
    0,
    0,
    0
  ).rotation.x = Math.PI * 0.5
  const glass = light(0x2a1322)
  const lens = s.drum(body, 1.623, 0.961, 0.06, 0.282, 0.044, glass)
  lens.rotation.set(0, 0, -Math.PI / 2)
  s.drum(body, 0.21, 0.705, 0.576, 0.286, 0.061, bronze)
  s.drum(body, 0.21, 0.705, 0.613, 0.246, 0.04, steel)
  s.drum(body, 0.21, 0.705, 0.656, 0.151, 0.053, pitch)
  s.face(
    body,
    0.21,
    0.705,
    0.684,
    0.189,
    0.1,
    decal(
      paper(256, 128, (c) => print(c, 'B14', 128, 67, 116, '#ffdea6')),
      true
    )
  )
  const beam = new T.MeshBasicMaterial({
    color: 0xffe6a3,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
  })
  const wash = s.mesh(body, new T.CylinderGeometry(0.24, 1.66, 6.64, 36, 1, true), beam, 4.97, 0.961, 0.06)
  wash.rotation.z = Math.PI / 2
  const bulb = s.spark(body, 1.688, 0.961, 0.1, 3.12, 2.62, 0xffc467, 0.97)
  const streak = s.spark(body, 1.764, 0.961, 0.102, 7, 0.124, 0xffe8ab, 0.8)
  const hot = s.lamp(1.692, 1, 0.05, gold, 2)
  const r = rng(142)
  const v = []
  for (let i = 0; i < 460; i++) {
    const x = r() * 4.21
    v.push(x, (r() - 0.5) * (0.48 + x * 0.36), (r() - 0.5) * (0.48 + x * 0.36))
  }
  const dust = new T.BufferGeometry()
  dust.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  const dustCloud = s.place(
    body,
    new T.Points(dust, new T.PointsMaterial({ color: 0xffdb9e, size: 0.014, transparent: true, depthWrite: false })),
    1.71,
    0.961,
    0.057
  )
  return (p: number, t: number) => {
    const u = ease(p, 0.015, 1),
      v = ease(p, 0.12, 0.29)
    const flutter = v * (0.88 + 0.12 * Math.sin(42 * t))
    glass.color.setRGB(0.2 + flutter, 0.02 + flutter, 0.04 + flutter * 0.7)
    const spin = 3.12 * t * v
    rolls[0].rotation.z = -spin
    rolls[1].rotation.z = -spin * 1.24
    beam.opacity = flutter * 0.139
    hot.intensity = flutter * 3.53
    bulb.material.opacity = flutter
    streak.material.opacity = flutter
    dustCloud.material.opacity = flutter * 0.86
    dustCloud.rotation.x = t * 0.307
    s.lens(
      [lerp(0.43, 3.94, u), lerp(2.94, 1.161, u), lerp(3.63, 2.69, u)],
      [lerp(-0.146, 1.046 + s.portrait * 0.19, u), lerp(2.017, 1.198, u), 0.241],
      lerp(32, 34, u),
      -0.08 + 0.161 * u
    )
  }
}

// A mechanical VU arm wakes first. The same radio frequency lights up
// above it, then the windows across the harbour pick up the transmission.
export function broadcast(s: Stage) {
  const g = s.scene
  const { sky } = harbour(s)
  const steel = metal(0x9ca9be)
  s.box(g, 0, -0.074, 0, 10, 0.149, 5, 0x552740)
  s.shadow(g, -0.71, 0.009, 0.781, 1.972, 1.912)
  s.shadow(g, 0.462, 0.009, 0.047, 4.157, 1.788)
  for (let i = 0; i < 5; i++) {
    s.box(g, 0, 3.396 - i * 0.147, -1.34, 14, 0.102, 0.41, 0x321427).rotation.x = 0.329
  }
  const mic = s.pivot(g, -0.71, 1, 0.781)
  mic.rotation.y = 0.41
  s.drum(mic, 0, -0.91, 0, 0.502, 0.179, pitch, false)
  s.drum(mic, 0, -0.827, 0, 0.43, 0.041, steel, false)
  s.drum(mic, 0, -0.582, 0, 0.105, 0.63, steel, false)
  s.drum(mic, 0, -0.453, 0, 0.142, 0.114, ink, false)
  s.drum(mic, 0, -0.445, 0, 0.146, 0.039, steel, false)
  s.box(mic, 0, -0.296, 0, 1.14, 0.137, 0.166, steel, 0.052)
  for (const d of [-1, 1]) {
    s.box(mic, 0.52 * d, 0.106, 0, 0.126, 0.933, 0.166, steel, 0.055)
    const pin = s.drum(mic, 0.51 * d, 0.476, 0, 0.108, 0.264, ink)
    pin.rotation.set(0, 0, Math.PI * 0.5)
  }
  const grill = s.pivot(mic, 0, 0.466, 0)
  grill.rotation.x = 0.248
  s.box(grill, 0, 0, 0, 0.81, 1.064, 0.687, ink, 0.265)
  for (let i = -5; i <= 5; i++) {
    const inset = Math.max(0, Math.abs(i) - 3) ** 2 * 0.038
    s.box(grill, 0, i * 0.104, 0, 0.866 - inset, 0.048, 0.763 - inset, steel, 0.024)
  }
  s.box(grill, 0, 0, 0.392, 0.117, 1.035, 0.059, steel, 0.022)
  const louvres = decal(
    paper(512, 512, (c) => {
      c.fillStyle = '#181327'
      c.fillRect(0, 0, 512, 512)
      for (let i = 0; i < 52; i++) {
        for (let j = 0; j < 46; j++) {
          c.fillStyle = j % 2 ? '#45415a' : '#615171'
          c.fillRect(10 * i + (j % 2) * 5, 11 * j, 4, 4)
        }
      }
    }),
    true
  )
  s.face(grill, 0, 0, 0.363, 0.521, 0.792, louvres)
  for (const y of [-0.395, 0.432]) s.drum(grill, 0, y, 0.423, 0.023, 0.021, pitch)
  s.drum(grill, 0, -0.117, 0.423, 0.127, 0.046, pitch)
  s.drum(grill, 0, -0.117, 0.453, 0.093, 0.026, light(cherry))
  s.drum(grill, 0, -0.117, 0.472, 0.047, 0.021, light(pearl))
  const stage = s.pivot(g, 0.562, 0.287, 0.047)
  stage.rotation.y = -0.146
  s.box(stage, 0, 0, 0, 1.92, 0.564, 0.636, pitch, 0.051)
  const arm = meter(s, stage, -0.381, 0, 0.307)
  for (let i = 0; i < 3; i++) {
    s.drum(stage, 0.251 + i * 0.22, 0, 0.366, 0.093, 0.109, steel)
    s.box(stage, 0.251 + i * 0.22, 0.043, 0.426, 0.017, 0.078, 0.01, ink).rotation.z = i * 0.517
  }
  const lamp = light(0x511830)
  s.box(stage, 0, 0.886, 0, 2.14, 1.143, 0.686, 0x5c3f56, 0.181)
  s.box(stage, 0, 0.886, 0.112, 2.002, 1.008, 0.477, pitch, 0.142)
  s.box(stage, 0, 0.886, 0.178, 1.93, 0.954, 0.476, lamp, 0.146)
  const freq = decal(
    paper(640, 320, (c) => {
      print(c, '89.9', 316, 213, 187, '#fff8c4')
      print(c, 'F M', 316, 54, 49, '#fffcd7')
      for (let i = 0; i < 2; i++)
        for (let j = 0; j < 3; j++) {
          c.lineWidth = 7
          c.strokeStyle = '#fffcc5'
          c.beginPath()
          const a = Math.PI * i
          c.arc(i ? 210 : 424, 54, 21 + j * 19, a - 0.73, a + 0.73)
          c.stroke()
        }
    }),
    true
  )
  s.face(stage, 0, 0.886, 0.418, 1.652, 0.826, freq)
  const halo = s.spark(stage, 0, 0.886, 1.059, 3.64, 1.913, pink, 0.48)
  const shine = s.lamp(0.712, 1.26, 0.842, pink, 2.75)
  s.lamp(-1.928, 1.96, 1.13, teal, 3.52)
  const echo = [-1.6, -0.9, 0.15, 1.1, 1.7, 2.33].map((x, i) =>
    s.spark(g, x, 1.94 + 0.358 * Math.sin(i * 9), -2.44, 2.07, 1.51, i % 2 ? teal : gold, 0)
  )
  return (p: number, t: number) => {
    const u = ease(p, 0.02, 1)
    const v = ease(p, 0.154, 0.207) * (1 - 0.54 * ease(p, 0.234, 0.252) * (1 - ease(p, 0.254, 0.277)))
    lamp.color.setHex(0x4f1333).lerp(new T.Color(0xf71938), v)
    halo.material.opacity = v * 0.32
    freq.opacity = 0.19 + v * 0.81
    arm.rotation.z = 1 - v * (0.84 + 0.42 * Math.sin(16 * t) + 0.18 * Math.cos(23 * t))
    shine.intensity = v * 3.1
    sky.color.setScalar(0.23 + 0.91 * ease(u, 0.16, 0.71))
    echo.forEach((light, i) => (light.material.opacity = ease(u, 0.24 + i * 0.068, 0.31 + i * 0.068) * 0.37))
    s.lens(
      [lerp(-1.424, 1.18, u), lerp(2.189, 1.053, u), lerp(2.791, 4.998, u)],
      [lerp(-0.621, 0.061 + s.portrait * 0.281, u), lerp(1.33, 1.202, u), 0.602],
      lerp(26, 33 + s.portrait * 1.14, u),
      0.021 - 0.042 * u
    )
  }
}
