import * as T from 'three'
import { coupe } from './room-garage'
import { prop } from './room-stories'
import { gingerRig } from './ginger-rig'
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
  paper,
  decal,
  print,
  metal,
  light,
} from './cut-places-kit'

function warning() {
  return decal(
    paper(1024, 64, (c) => {
      c.fillStyle = '#ffae2c'
      c.fillRect(0, 0, 1024, 64)
      c.transform(1, 0, -0.637, 1, 0, 0)
      c.fillStyle = '#241127'
      for (let i = 0; i < 18; i++) c.fillRect(64 * i, 0, 32, 64)
    })
  )
}

function vinylFloor(s: Stage) {
  const grain = paper(768, 768, (c) => {
    const r = rng(521)
    const z = c.createLinearGradient(0, 0, 768, 0)
    for (const [i, col] of [
      '#150d23',
      '#713148',
      '#e94d65',
      '#7c3459',
      '#31213f',
      '#4398b3',
      '#363161',
      '#130e21',
    ].entries())
      z.addColorStop(i / 7, col)
    c.fillStyle = z
    c.fillRect(0, 0, 768, 768)
    for (let i = 0; i < 6900; i++) {
      c.fillStyle = i % 3 ? '#13112f41' : '#ffb8bb22'
      c.fillRect(r() * 768, r() * 768, r() * 53, r() * 2.9)
    }
    for (let i = 0; i < 10; i++) {
      c.fillStyle = '#100c1dc2'
      c.fillRect(0, i * 96, 768, 1)
      c.fillRect(i * 96, 0, 1.3, 768)
      c.fillStyle = '#ffceba3d'
      c.fillRect(0, i * 96 + 1, 768, 1)
    }
  })
  s.face(s.scene, 0, 0, 0, 12, 12, decal(grain)).rotation.x = -Math.PI * 0.5
}

export function garage(s: Stage) {
  const g = s.scene
  vinylFloor(s)
  // Same interceptor and same Ginger as on the viaduct and in the port.
  const bay = s.pivot(g, 2, -0.248, 0.327)
  bay.rotation.y = 1.185
  const car = coupe(bay)
  const cat = gingerRig(g)
  cat.root.position.set(-0.21, 0.014, 2.489)
  cat.root.rotation.y = 0.262
  s.shadow(g, -0.21, 0.009, 2.484, 0.754, 1.48)
  s.shadow(g, 0.09, 0.005, 0, 6.21, 8.35)
  const chrome = metal(tin),
    cyan = light(teal),
    cherry = light(0xff4382)
  const shutter = s.pivot(g, 0, 0, 3.257)
  for (let i = 0; i < 16; i++) {
    const h = i * 0.269
    s.box(shutter, 0, h + 0.144, 0, 5.83, 0.263, 0.093, 0x423e53, 0.024)
    s.box(shutter, 0, h + 0.1, 0.063, 5.81, 0.018, 0.024, chrome)
  }
  s.box(shutter, 0, 0.065, 0.044, 5.832, 0.13, 0.21, pitch)
  s.face(shutter, 0, 0.171, 0.19, 5.873, 0.204, warning())
  s.box(shutter, 0, 0.41, 0.178, 0.492, 0.056, 0.17, chrome)
  s.box(g, 0, 2.3, -4.58, 14, 5.5, 0.127, 0x32213e)
  for (let i = 0; i < 12; i++) {
    const h = 1.163 + i * 0.221
    s.box(g, 0, h, -3.93, 8, 0.128, 0.21, ink)
    s.box(g, 0, h + 0.06, -3.81, 8, 0.024, 0.021, i % 4 ? chrome : cherry)
  }
  for (const d of [-1, 1]) {
    const x = d * 2.444
    s.box(g, x, 1.331, -0.991, 0.17, 3.88, 0.372, ink)
    s.box(g, x, 2.741, 0.121, 0.121, 0.124, 5.48, d < 0 ? cherry : cyan)
    s.box(g, x, 1.3, -0.749, 0.075, 2.586, 0.039, d < 0 ? cherry : cyan)
    s.box(g, x, 0.788, -1.31, 1.392, 1.571, 1.037, 0x6f142e, 0.033)
    for (let i = 0; i < 7; i++) s.box(g, x, 0.191 + i * 0.207, -0.763, 0.962, 0.034, 0.079, chrome)
    s.box(g, d * 2.941, 1.9, 3.326, 0.29, 4.198, 0.527, ink)
    s.spark(g, x, 1.8, -0.348, 0.951, 4.251, d > 0 ? teal : pink, 0.591)
  }
  // A half-open oil container behind the row of spanners.
  const oil = s.pivot(g, 1.22, 0, 2.226)
  oil.rotation.y = -0.43
  s.box(oil, 0, 0.192, 0, 0.356, 0.376, 0.186, 0xaa2f48, 0.03)
  s.box(oil, -0.064, 0.408, 0, 0.122, 0.091, 0.102, pitch, 0.014)
  s.face(
    oil,
    0,
    0.224,
    0.098,
    0.292,
    0.126,
    decal(
      paper(256, 128, (c) => {
        c.fillStyle = '#f6d69d'
        c.fillRect(0, 0, 256, 128)
        print(c, '5W30', 128, 72, 93, '#422137')
      })
    )
  )
  for (let j = 0; j < 3; j++) {
    const tool = s.pivot(g, 0.731, 0.022, 2.53 + j * 0.158)
    tool.rotation.y = -0.434
    s.box(tool, 0, 0, 0, 0.389, 0.038, 0.06, chrome)
    s.ring(tool, 0.216, 0, 0, 0.056, 0.023, chrome).rotation.x = 0.5 * Math.PI
    s.ring(tool, -0.229, 0, 0, 0.049, 0.016, chrome).rotation.x = 0.5 * Math.PI
  }
  // Little trails of oily prints lead back to the culprit.
  const tracks = decal(
    paper(512, 256, (c) => {
      const r = rng(132)
      c.translate(5, 72)
      for (let i = 0; i < 5; i++) {
        c.save()
        c.translate(i * 104, r() * 16 + (i % 2) * 104)
        c.rotate(-Math.PI * 0.58)
        c.fillStyle = '#160b1cce'
        c.beginPath()
        c.ellipse(0, 8, 26, 22, 0, 0, tau)
        c.fill()
        for (let j = 0; j < 4; j++) {
          c.beginPath()
          c.ellipse((j - 1.5) * 22, -23 + (j === 0 || j === 3 ? 15 : 0), 9, 12, 0.24 * (j - 1.5), 0, tau)
          c.fill()
        }
        for (let j = 0; j < 13; j++) {
          c.fillStyle = j % 3 ? '#230c1aba' : '#9d549573'
          c.fillRect((r() - 0.5) * 68, r() * 37, r() * 6, 3)
        }
        c.restore()
      }
    }),
    true
  )
  const trail = s.face(g, 0.287, 0.009, 2.841, 0.887, 0.319, tracks)
  trail.rotation.set(-Math.PI * 0.5, 0, 0.187)
  const beams = [-1, 1].map((d) => {
    const flash = s.spark(g, 0.346 + d * 0.694, 0.835, 1.959, 2.392, 1.744, 0xd8f6ff, 0.593)
    const streak = s.spark(g, 0.346 + d * 0.694, 0.835, 1.968, 4.114, 0.088, teal, 0.68)
    return { flash, streak }
  })
  const flare = s.lamp(-1, 0.391, 2.525, 0xff7844, 0.481)
  const cold = s.lamp(1.48, 0.93, 2.327, teal, 0.318)
  let last = 0
  function move(p: number, t: number) {
    const roll = ease(p, 0.117, 0.764)
    const enter = ease(p, 0.168, 1)
    const on = ease(p, 0.512, 0.552)
    const shiver = Math.sin(58 * t) * 0.009 * Math.sin(Math.PI * roll)
    shutter.position.y = 0.075 + 2.641 * roll + shiver
    for (const { flash, streak } of beams) {
      flash.material.opacity = on * (0.487 + 0.16 * Math.cos(9 * t))
      streak.material.opacity = on * 0.621
    }
    flare.intensity = 0.381 + 2 * on
    cold.intensity = 0.662 + 1.11 * on
    car.update(t, 0.68, on > 0.5 ? prop.car : 0)
    cat.pose(t - last, 0, 0, p < 0.52 ? 'sit' : 'happy', 0.69 * Math.sin(t * 1.52))
    last = t
    s.lens(
      [lerp(0.19, -0.571, enter), lerp(0.401, 0.414, enter) + shiver, lerp(5.171, 3.94, enter)],
      [lerp(-0.091, -0.244 + 0.118 * s.portrait, enter), lerp(0.276, 0.366, enter), 2.369],
      lerp(31, 28 + s.portrait * 2.7, enter),
      -0.047 + 0.088 * enter
    )
  }
  // The parent releases geometries and InstancedMesh buffers. The cat,
  // unlike a static prop, also owns a bone texture.
  move.dispose = cat.dispose
  return move
}

function carriage(s: Stage) {
  const g = s.pivot(s.scene)
  const steel = metal(0x696882)
  const windows = decal(
    paper(1024, 256, (c) => {
      const r = rng(7)
      c.fillStyle = '#211a36'
      c.fillRect(0, 0, 1024, 256)
      for (let i = 0; i < 8; i++) {
        const x = i * 128 + 7
        const z = c.createLinearGradient(0, 16, 0, 233)
        z.addColorStop(0, '#ffefe1')
        z.addColorStop(0.24, i % 4 ? '#ffbf6a' : '#77dccd')
        z.addColorStop(1, i % 4 ? '#823352' : '#35488a')
        c.fillStyle = z
        c.fillRect(x, 18, 113, 216)
        c.fillStyle = '#69374f'
        c.fillRect(x, 61, 113, 7)
        c.fillRect(x + 113, 0, 6, 256)
        c.fillRect(x + 94, 18, 5, 215)
        for (let j = 0; j < 5; j++) {
          c.fillStyle = r() < 0.5 ? '#582f4c' : '#2f1e40'
          const px = x + 13 + r() * 86,
            py = 171 + r() * 23
          c.fillRect(px - 11, py, 22, 233 - py)
          c.beginPath()
          c.ellipse(px, py, 12, 16, 0, 0, tau)
          c.fill()
        }
        for (let k = 0; k < 4; k++) {
          c.fillStyle = '#fff9b219'
          c.fillRect(x + 13 + r() * 29, 18, 9, 214)
        }
      }
    })
  )
  const amber = light(0xff8b48),
    blue = light(0x65ecef)
  for (let i = 0; i < 2; i++) {
    const z = -4.328 - i * 8.796
    const side = s.pivot(g, 1.198, 0, z)
    side.rotation.y = Math.PI * 0.5
    s.box(g, 0, 1.64, z, 2.39, 2.519, 8.623, 0x796682, 0.21)
    s.box(g, 0, 0.293, z, 2.068, 0.428, 8.645, pitch)
    s.box(g, 0, 2.899, z, 1.683, 0.258, 7.196, steel, 0.052)
    s.face(side, 0.009, 1.884, 0.003, 8.214, 1.388, windows)
    s.box(side, 0, 0.826, 0, 8.479, 0.406, 0.039, 0x821634)
    s.box(side, 0, 1.063, 0.017, 8.478, 0.086, 0.029, amber)
    s.box(side, 0, 2.636, 0.017, 8.478, 0.058, 0.027, blue)
    for (let j = 0; j < 3; j++) {
      const x = (j - 1) * 3.086
      s.box(side, x, 1.525, 0.042, 0.958, 2.283, 0.078, ink)
      for (let d = -1; d < 2; d += 2) {
        s.box(side, x + d * 0.224, 1.514, 0.088, 0.404, 2.189, 0.031, 0x375681)
        s.box(side, x + d * 0.224, 1.911, 0.109, 0.319, 0.799, 0.023, blue)
      }
    }
  }
  s.box(g, 0, 1.699, -0.123, 2.323, 2.451, 0.376, ink, 0.218)
  s.box(g, 0, 1.91, 0.083, 2.051, 1.271, 0.066, 0x1e465b, 0.065)
  s.face(
    g,
    0,
    1.882,
    0.12,
    1.903,
    1.11,
    decal(
      paper(384, 220, (c) => {
        const z = c.createLinearGradient(0, 0, 0, 220)
        z.addColorStop(0, '#1a142c')
        z.addColorStop(0.21, '#309ca8')
        z.addColorStop(0.48, '#306389')
        z.addColorStop(0.71, '#a3586c')
        z.addColorStop(1, '#36283c')
        c.fillStyle = z
        c.fillRect(0, 0, 384, 220)
        c.fillStyle = '#ffcb6e'
        for (let i = 0; i < 15; i++) c.fillRect(9 + 25 * i, 19, 17, 5)
        c.fillStyle = '#221d38'
        c.fillRect(242, 119, 102, 77)
        c.beginPath()
        c.ellipse(289, 87, 27, 42, -0.33, 0, tau)
        c.fill()
        c.fillRect(0, 171, 384, 49)
        c.fillStyle = '#ff6544'
        for (let i = 0; i < 9; i++) c.fillRect(14 + i * 18, 165, 11, 7)
        c.transform(1, 0, -0.52, 1, 0, 0)
        c.fillStyle = '#97ffff43'
        for (let i = 0; i < 5; i++) c.fillRect(96 + 82 * i, 0, i % 2 ? 7 : 39, 220)
      })
    )
  )
  s.box(g, 0, 1.731, 0.14, 0.08, 1.472, 0.041, steel)
  s.box(g, 0, 1.166, 0.149, 2.245, 0.164, 0.063, 0xa62442)
  s.face(
    g,
    0,
    2.56,
    0.171,
    1.144,
    0.438,
    decal(
      paper(256, 96, (c) => {
        c.fillStyle = '#180e28'
        c.fillRect(0, 0, 256, 96)
        print(c, '◈ 07', 128, 54, 78, '#ffc565')
      })
    )
  )
  for (const d of [-1, 1]) {
    s.box(g, 0.54 * d, 1.586, 0.136, 0.716, 0.036, 0.035, pitch).rotation.z = d * 0.39
    s.drum(g, 0.779 * d, 0.822, 0.127, 0.189, 0.093, steel)
    s.drum(g, 0.779 * d, 0.822, 0.184, 0.146, 0.039, light(pearl))
    s.spark(g, 0.779 * d, 0.822, 0.244, 3.89, 2.91, gold, 0.946)
    s.spark(g, 0.779 * d, 0.822, 0.251, 5.61, 0.195, teal, 0.71)
  }
  s.box(g, 0, 0.337, 0.09, 2.564, 0.242, 0.289, pitch)
  return g
}

// An echo is visible through the salt haze on the descent. On dispatch
// the train itself rushes through camera and the platform signal clears.
export function metro(s: Stage, dispatch: boolean) {
  const g = s.scene
  g.fog = new T.FogExp2(0x251b4c, 0.057)
  g.background = new T.Color(0x251b4c)
  const blue = light(teal),
    amber = light(gold),
    steel = metal(tin)
  s.box(g, 0, -0.141, -13, 15, 0.283, 52, ink)
  const water = s.face(
    g,
    0,
    0.074,
    -13,
    9,
    52,
    decal(
      paper(256, 512, (c) => {
        const r = rng(28)
        const grad = c.createLinearGradient(0, 0, 256, 0)
        for (const [i, col] of [
          '#271949',
          '#225f7a',
          '#352046',
          '#732b50',
          '#2c1831',
          '#392038',
          '#224f62',
          '#241942',
        ].entries())
          grad.addColorStop(i / 7, col)
        c.fillStyle = grad
        c.fillRect(0, 0, 256, 512)
        for (let j = 0; j < 2100; j++) {
          c.fillStyle = j % 3 ? '#1911308a' : '#71deda4b'
          c.fillRect(r() * 256, r() * 512, r() * 27, 0.84)
        }
      })
    )
  )
  water.rotation.x = -Math.PI * 0.5
  for (const d of [-1, 1]) {
    s.box(g, 0.751 * d, 0.139, -12, 0.14, 0.192, 52, steel)
    s.box(g, 4 * d, 0.329, -12, 4, 0.831, 52, 0x372641)
    s.box(g, 2.059 * d, 0.744, -12, 0.102, 0.018, 52, amber)
    s.box(g, 2.516 * d, 0.756, -12, 0.058, 0.017, 52, 0xc35736)
    s.box(g, 5.031 * d, 2, -12, 0.153, 9, 52, 0x341e39)
    for (let j = 0; j < 4; j++) s.box(g, d * (3.52 + j * 0.287), 4, -12, 0.089, 0.129, 52, steel)
  }
  s.box(g, 0, 4.34, -12, 15, 0.361, 52, 0x21142b)
  for (let i = 0; i < 11; i++) {
    const z = 8 - i * 4
    s.box(g, 0, 3.944, z, 10, 0.281, 0.408, 0x3c3453)
    s.box(g, -0.56, 3.801, z, 5.637, 0.051, 0.208, blue)
    s.spark(g, 0, 3.695, z, 8, 1.51, teal, 0.41)
    for (const d of [-1, 1]) {
      const x = d * 3.449
      s.box(g, x, 2.158, z, 0.367, 3.4, 0.527, 0x29416b)
      s.box(g, x, 1.327, z, 0.418, 0.439, 0.569, 0x933544)
      s.box(g, x - d * 0.19, 2.758, z, 0.038, 1.023, 0.081, amber)
      s.spark(g, x - d * 0.31, 2.751, z + 0.21, 0.936, 1.93, gold, 0.51)
    }
  }
  const route = decal(
    paper(768, 320, (c) => {
      c.fillStyle = '#242043'
      c.fillRect(0, 0, 768, 320)
      c.fillStyle = '#392347'
      for (let j = 0; j < 320; j += 10) c.fillRect(0, j, 768, 2)
      c.fillStyle = '#7ed6d0'
      c.fillRect(53, 142, 660, 12)
      c.fillStyle = '#ed6d54'
      c.fillRect(416, 12, 16, 292)
      for (let i = 0; i < 7; i++) {
        const x = 52 + i * 110,
          y = i % 2 ? 210 : 78
        c.fillStyle = '#ad81ae'
        c.fillRect(x - 23, y, 46, 16)
        c.fillStyle = '#f0cf9d'
        c.beginPath()
        c.arc(x, 148, 19, 0, tau)
        c.fill()
        c.fillStyle = '#0f1226'
        c.beginPath()
        c.arc(x, 148, 10, 0, tau)
        c.fill()
      }
    })
  )
  for (const d of [-1, 1]) {
    for (let i = 0; i < 4; i++)
      s.face(g, 4.939 * d, 2.22, 2 - 8 * i, 3.63, 1.513, route).rotation.y = -d * Math.PI * 0.5
  }
  const sign = s.pivot(g, 2.409, 2.138, -0.371)
  sign.rotation.y = 0.206
  s.box(sign, 0, -0.046, -0.06, 0.174, 3.329, 0.172, ink)
  s.box(sign, 0, 0.481, 0, 0.938, 1.328, 0.232, ink, 0.071)
  s.face(
    sign,
    0,
    0.719,
    0.121,
    0.733,
    0.584,
    decal(
      paper(256, 206, (c) => {
        c.fillStyle = '#280f23'
        c.fillRect(0, 0, 256, 206)
        print(c, '07', 128, 114, 172, '#ffc260')
      })
    )
  )
  s.face(sign, 0, 0.303, 0.121, 0.716, 0.091, warning())
  const signal = light(pink)
  s.drum(sign, 0, 0.047, 0.217, 0.158, 0.095, signal)
  const ring = s.spark(sign, 0, 0.047, 0.287, 1.88, 1.647, pink, 0.896)
  // The old fleet is visible in the glass but dissolves before it can
  // pull in. On dispatch it is solid and travels clear of the platform.
  const ghost = carriage(s)
  const memory = new Set<T.Material>()
  if (!dispatch)
    ghost.traverse((node) => {
      if (!(node instanceof T.Mesh || node instanceof T.Sprite)) return
      let m = node.material as T.Material
      if (m instanceof T.MeshPhongMaterial) node.material = m = m.clone()
      m.transparent = true
      memory.add(m)
    })
  const ripples = decal(
    paper(256, 512, (c) => {
      const r = rng(71)
      for (let i = 0; i < 470; i++) {
        const k = r()
        const w = Math.pow(r(), 2) * 102 + 3
        c.fillStyle = 'rgba(255,192,87,' + Math.sin(k * Math.PI) ** 1.92 * 0.76 + ')'
        c.fillRect(128 - w * 0.5 + 63 * (r() - 0.5), k * 512, w, 0.41 + r() * 2)
      }
    }),
    true
  )
  ripples.blending = T.AdditiveBlending
  const flashes = [-1, 1].map((d) => {
    const strip = s.face(g, d * 0.848, 0.122, 0, 0.96, 8.29, ripples)
    strip.rotation.x = -Math.PI * 0.5
    return strip
  })
  const mist = s.spark(g, 0, 1.15, -7, 8, 2.4, teal, 0.29)
  s.pack(g)
  s.pack(ghost)
  const flood = s.lamp(-0.301, 1.426, -7, gold, 2.91)
  s.lamp(1.684, 2.841, 0.241, pink, 2.9)
  s.lamp(-1.338, 2, -3.643, teal, 3.859)
  return (p: number, t: number) => {
    const u = ease(p, 0, 1)
    const clear = dispatch && p > 0.143
    signal.color.setHex(clear ? teal : pink)
    ring.material.color.copy(signal.color)
    ring.material.opacity = 0.86 + 0.13 * Math.cos(t * 7)
    const z = dispatch ? lerp(-16, 26, p * p * 0.57 + p * 0.43) : lerp(-26, -3.96, ease(p, 0.088, 0.8))
    const vanish = dispatch ? 0 : ease(p, 0.581, 0.761)
    const trace = dispatch ? 0 : Math.sin(Math.PI * ease(p, 0.382, 0.963))
    ghost.position.z = z
    ghost.visible = vanish < 1
    for (const m of memory) m.opacity = (1 - vanish) * 0.82
    mist.position.z = z + 0.563
    mist.material.opacity = 0.68 * trace
    flood.position.z = z + 0.7
    flood.intensity = 3.56 * (1 - vanish)
    ripples.opacity = (1 - vanish) * (0.69 + 0.13 * Math.cos(21 * t))
    flashes.forEach((strip, i) => (strip.position.z = z + 3 + 0.164 * Math.sin(10 * t + i)))
    water.position.x = 0.051 * Math.sin(t * 2.4)
    if (dispatch)
      s.lens([2.112, lerp(1.296, 1.946, u), 3.761], [0.359, 1.729, lerp(-2.324, 1.93, u)], 38, -0.046 + 0.064 * u)
    else
      s.lens(
        [lerp(2.81, 0.82, u), lerp(3.094, 1.136, u), lerp(2.085, 3.474, u)],
        [lerp(2.371, 0.021, u), lerp(2.479, 1.658, u), lerp(-0.31, -6.719, u)],
        lerp(28, 38, u),
        0.062 - 0.084 * u
      )
  }
}
