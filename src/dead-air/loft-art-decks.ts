import * as T from 'three'
import { aqua, Batch, dark, edge, gold, ink, iron, pink, sides, white, type Vec } from './architecture-mesh'
import { eaves, constellation } from './loft-art-trim'
import { model } from './traffic'
import { rng } from './engine'
import { roofs, type Roof } from './loft-plan'
import { dist } from './port'
import type { Tide } from './tide'

// The paint on the steel walkways is all one atlas. Operators identify
// landing decks by their stencil and by the colour of the perimeter lights.
export const spectrum = [
  0xff754f, 0x71d6ff, 0xffcf48, 0xff582b, 0x35ffb9, 0xcf74ff, 0xff699c, 0x55ffd7, 0x92dbff, 0xffac45, 0x55f4ff,
  0xff739b,
]
const oxide = 0x9a4150,
  rust = 0xcf5837,
  tan = 0xf5c591,
  pearl = 0xfff1de,
  pine = 0x2a6478,
  navy = 0x23254a,
  lead = 0x67597b
const tau = Math.PI * 2
const sign = ['KINO', '09', '04', 'ORION', '+', 'PLAY', 'SOL', '07', 'VEGA', '03', '89.9', '24']
function helidecks() {
  const page = document.createElement('canvas'),
    r = rng(2664)
  page.width = page.height = 2048
  const c = page.getContext('2d')!
  const rect = (x: number, y: number, w: number, h: number, tone: string) => {
    c.fillStyle = tone
    c.fillRect(x, y, w, h)
  }
  const line = (t: string, width: number, ...xy: number[]) => {
    c.strokeStyle = t
    c.lineWidth = width
    c.beginPath()
    for (let i = 0; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1])
    c.stroke()
  }
  const stamp = (x: number, y: number, s: number, max: number, value: string, col: string) => {
    c.font = '900 ' + s + 'px "Russo One", Arial, sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = col
    c.fillText(value, x, y, max)
  }
  for (const [id, d] of roofs.entries()) {
    const x = (id % 4) * 512,
      y = Math.floor(id / 4) * 512,
      signal = '#' + spectrum[id].toString(16).padStart(6, '0')
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, 512, 512)
    c.clip()
    rect(0, 0, 512, 512, '#18142c')
    const tint = ['#513858', '#44415f', '#49456e', '#3f3656', '#325165'][id % 5]
    for (let a = 0; a < 8; a++)
      for (let b = 0; b < 8; b++) {
        const left = a * 64,
          top = b * 64
        rect(left, top, 63, 63, tint)
        rect(left, top, 63, 1.3, '#c9b8cb51')
        if (r() < 0.7) rect(left, top, 63, 63, '#18132b32')
        for (const m of [3, 58]) for (const n of [3, 58]) rect(left + m, top + n, 2, 2, '#170f28b3')
        if (r() < 0.31) {
          rect(left + 12, top + 14, 21, 6, '#2517367a')
          for (let j = 0; j < 4; j++) rect(left + 15, top + 15 + j, 16, 0.47, '#ad899b72')
        }
      }
    const rain = c.createLinearGradient(54, 0, 466, 512)
    rain.addColorStop(0, '#1c10262b')
    rain.addColorStop(0.4, '#abd4ff1c')
    rain.addColorStop(0.5, '#c57bdd0f')
    rain.addColorStop(0.7, '#be9ab316')
    rain.addColorStop(1, '#1115286a')
    c.fillStyle = rain
    c.fillRect(0, 0, 512, 512)
    const ring = (radius: number, w: number, col: string, a = 0, b = tau) => {
      c.lineWidth = w
      c.strokeStyle = col
      c.beginPath()
      c.arc(256, 256, radius, a, b)
      c.stroke()
    }
    ring(121, 1.3, signal)
    ring(112, 6, '#312945')
    ring(105, 1.81, '#ffd3c181')
    ring(102, 1, '#372945')
    for (let j = 0; j < 8; j++) {
      const a = (j * tau) / 8
      ring(112, 7, signal, a + 0.038, a + 0.653)
      ring(127, 3, '#f3d9b3a5', a, a + 0.091)
      for (let k = 0; k < 6; k++) ring(131, 3, '#2b1d3b', a + 0.054 + k * 0.092, a + 0.11 + k * 0.092)
    }
    // A winged envelope in deck colours, visible from high above the port.
    c.globalAlpha = 0.74
    rect(211, 228, 90, 54, '#221b33')
    c.lineJoin = 'round'
    line(signal, 6, 211, 228, 301, 228, 301, 282, 211, 282, 211, 228, 256, 259, 301, 228)
    line(signal, 3, 214, 278, 241, 253)
    line(signal, 3, 298, 278, 271, 253)
    for (let i = 0; i < 3; i++)
      for (const f of sides) {
        const start = 256 + 52 * f,
          end = 256 + f * (89 - i * 9)
        line(signal, 4.6, start, 241 + i * 11, end, 234 + i * 11)
      }
    stamp(256, 194, 44, 114, String(id + 1).padStart(2, '0'), '#f7d8b3')
    stamp(256, 314, 26, 132, sign[id], signal)
    c.globalAlpha = 1
    for (let d = 0; d < 4; d++) {
      c.translate(512, 0)
      c.rotate(Math.PI / 2)
      // Tactile ribs and launch arrows on all four approach lanes.
      rect(0, 0, 512, 18, '#221930')
      rect(14, 18, 484, 4, '#18122a')
      rect(24, 22, 464, 2.1, signal)
      rect(21, 27, 470, 1.2, '#cda3ad')
      rect(109, 28, 292, 2, '#272139')
      for (let j = 0; j < 27; j++) {
        rect(34 + j * 16.8, 4, 11, 8, '#594661')
        rect(34 + j * 16.8, 5, 11, 1.3, '#918098')
      }
      for (const s of sides) {
        rect(256 + s * 141, 38, s * 65, 19, '#19152b')
        for (let j = 0; j < 14; j++) rect(256 + s * (144 + j * 4.4), 39, s * 2.35, 16, '#7c6681')
        line('#f4ae6e', 3, 256 + s * 52, 104, 256 + s * 52, 49, 256 + s * 74, 38, 256 + s * 127, 38)
        line('#271d3a', 1.2, 256 + s * 56, 108, 256 + s * 56, 52, 256 + s * 79, 41)
        for (let j = 0; j < 11; j++)
          line(j % 3 ? '#ffc478b0' : '#51394b', 3, 256 + s * (79 + j * 5), 60, 256 + s * (84 + j * 5), 48)
      }
      for (let j = 0; j < 3; j++)
        line(j ? '#ffd3b486' : signal, 5.7, 218, 65 + j * 17, 256, 44 + j * 17, 294, 65 + j * 17)
    }
    rect(
      0,
      id === 10 ? 512 * (1 - 2.65 / (d.b * 2)) : 0,
      512 * (2.34 / (d.a * 2)),
      512 * (2.65 / (d.b * 2)),
      '#19152c'
    )
    for (let j = 0; j < 3200; j++) {
      rect(r() * 512, r() * 512, 0.46 + r() ** 4 * 11, 0.32 + r() ** 3 * 1.72, j % 3 ? '#17152a47' : '#ccb0d842')
    }
    for (let i = 0; i < 18; i++) {
      const x = r() * 512,
        y = r() * 512
      line('#1a172d7d', 0.5 + r(), x, y, x + 12, y - 7, x + 30, y - 4, x + 45, y - 12)
    }
    c.restore()
    // Backlit dual-sided signs share the fourth row of the roof atlas.
    c.save()
    c.translate(x, 1536 + Math.floor(id / 4) * 160)
    rect(0, 0, 512, 160, '#191432')
    rect(4, 4, 504, 4, signal)
    rect(4, 152, 504, 4, signal)
    for (let j = 0; j < 18; j++) for (const s of [0, 1]) rect(20 + s * 463, 12 + 7.61 * j, 9, 4, signal)
    c.shadowBlur = 15
    c.shadowColor = signal
    stamp(256, 82, 117, 423, sign[id], signal)
    c.restore()
  }
  const texture = new T.CanvasTexture(page)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function cabinet(b: Batch, x: number, z: number, height: number, tone: number) {
  b.box(x, 0.13, z, 1.83, height, 1.51, lead)
  b.box(x, height + 0.13, z, 1.91, 0.068, 1.64, navy)
  b.front(x, 0.24, z + 0.76, 1.681, height - 0.19, dark)
  b.front(x, 0.26, z + 0.772, 1.61, height - 0.24, iron)
  b.front(x, 0.26, z + 0.78, 0.04, height - 0.24, ink)
  for (let j = 0; j < 5; j++) b.front(x - 0.42, height - 0.12 - j * 0.077, z + 0.784, 0.48, 0.046, navy)
  b.front(x + 0.364, height - 0.16, z + 0.794, 0.461, 0.113, tone)
  b.box(x - 0.133, height * 0.5, z + 0.812, 0.088, 0.231, 0.077, ink)
}

function lattice(b: Batch, x: number, z: number, h: number, tone: number) {
  const n = Math.ceil(h / 1.1)
  for (let j = 0; j < n; j++) {
    const y = 1.64 + (h * j) / n,
      top = y + h / n,
      width = 0.328 - (0.216 * j) / n
    b.box(x, y, z, width * 2.15, 0.048, width * 2.15, iron)
    for (const s of sides) {
      b.beam([x + s * width, y, z + width], [x - s * width, top, z + width * 0.91], 0.026, oxide)
      b.beam([x + width, y, z + s * width], [x + width * 0.91, top, z - s * width], 0.038, iron)
      for (const f of sides)
        b.beam(
          [x + s * width, y, z + f * width],
          [x + s * width * 0.91, top, z + f * width * 0.91],
          0.057,
          j % 3 ? rust : edge
        )
    }
    if (j % 3 === 0) b.box(x, y + 0.059, z, width * 2.2, 0.069, width * 2.2, tone)
  }
  b.drum(x, 1.53 + h, z, 0.143, 0.844, dark, 8)
  b.drum(x, 2.19 + h, z, 0.176, 0.193, pink, 8)
}

function equipment(b: Batch, r: Roof, tone: number) {
  const x = -r.a + 1.173,
    z = (r.id === 10 ? 1 : -1) * (r.b - 1.317)
  const id = r.id
  b.box(x, 0, z, 2.35, 0.143, 2.65, navy)
  b.box(x, 0.111, z, 2.37, 0.042, 2.68, tone)
  for (let i = 0; i < 8; i++)
    b.beam([x - 1.11 + i * 0.263, 0.006, z + 1.332], [x - 1.036 + i * 0.263, 0.133, z + 1.332], 0.066, gold)
  if (id === 1 || id === 2 || id === 7 || id === 10) {
    cabinet(b, x, z, 1.31, tone)
    if (id === 10) {
      lattice(b, x - 0.47, z - 0.41, 10.32, tone)
      // A steerable parabolic collector with a suspended feed horn.
      const dish = (n: number, r: number): Vec => [
        x + 0.244 + r * Math.cos((n * tau) / 20),
        2.13 + r * Math.sin((n * tau) / 20),
        z + 0.54 + r * r * 0.639,
      ]
      for (let i = 0; i < 20; i++) {
        b.quad(dish(i, 0.025), dish(i + 1, 0.025), dish(i + 1, 0.676), dish(i, 0.676), i % 2 ? edge : 0xc2b1c9)
        b.beam(dish(i, 0.679), dish(i + 1, 0.679), 0.034, tone)
        if (i % 5 === 0) b.beam(dish(i, 0.617), [x + 0.244, 2.13, z + 1.19], 0.023, dark)
      }
      b.box(x + 0.244, 2.13, z + 1.163, 0.118, 0.123, 0.19, kevlar)
    } else if (id === 7) {
      for (const f of sides) {
        b.drum(x + f * 0.42, 1.52, z, 0.341, 0.81, pine, 10)
        b.drum(x + f * 0.42, 2.21, z, 0.36, 0.069, aqua, 10)
        b.drum(x + f * 0.42, 2.28, z, 0.29, 0.12, ink, 10)
      }
    } else {
      b.box(x, 1.58, z, 1.6, 0.59, 1.14, id === 1 ? rust : gold)
      for (const f of sides) b.front(x + f * 0.41, 1.69, z + 0.578, 0.741, 0.38, navy)
      b.box(x, 2.14, z, 1.71, 0.123, 1.21, dark)
      b.beam([x - 0.74, 2.266, z], [x + 0.54, 2.57, z + 0.83], 0.089, tone)
    }
  } else if (id === 0 || id === 5) {
    cabinet(b, x, z, 1.04, tone)
    if (id === 0) {
      b.box(x, 1.21, z, 0.971, 0.55, 0.72, ink)
      for (const s of sides) {
        const cx = x + 0.37 * s
        b.beam([cx, 2.084, z - 0.16], [cx, 2.084, z + 0.15], 0.397, edge, 16)
        b.box(cx, 2.09, z, 0.286, 0.22, 0.11, dark)
        for (let j = 0; j < 8; j++) {
          const a = (j * tau) / 8
          b.beam([cx, 2.09, z + 0.16], [cx + Math.cos(a) * 0.368, 2.09 + Math.sin(a) * 0.368, z + 0.16], 0.046, iron)
        }
      }
      b.beam([x, 1.468, z + 0.32], [x, 1.468, z + 0.87], 0.211, dark, 10)
      b.front(x, 1.343, z + 0.88, 0.226, 0.221, tan)
    } else {
      b.box(x, 1.15, z, 1.31, 1.21, 1.16, ink)
      b.front(x, 1.309, z + 0.59, 1.12, 0.8, 0x59479b)
      for (let i = 0; i < 13; i++) b.front(x, 1.375 + i * 0.044, z + 0.601, 1.01, 0.017, teal)
      for (const s of sides) b.front(x + s * 0.36, 1.54, z + 0.61, 0.133, 0.244, white)
      b.front(x, 1.67, z + 0.61, 0.442, 0.057, white)
    }
  } else if (id === 3 || id === 6 || id === 11) {
    cabinet(b, x, z, 0.946, tone)
    for (const f of sides) {
      b.box(x + f * 0.975, 0.136, z - 0.39, 0.086, 2.204, 0.084, iron)
      if (id === 6) {
        b.drum(x + f * 0.711, 1.38, z + 0.09, 0.225, 0.566, 0xfb6959, 12)
        for (let i = 0; i < 6; i++) b.drum(x + f * 0.711, 1.411 + i * 0.1, z + 0.09, 0.231, 0.027, tan)
        b.box(x + f * 0.711, 1.91, z + 0.09, 0.11, 0.44, 0.11, ink)
      } else {
        b.box(x + f * 0.71, 1.237, z, 0.121, 0.94, 0.13, lead)
        b.box(x + f * 0.71, 1.493, z, 0.412, 0.559, 0.34, amber)
      }
    }
    for (let i = 0; i < 7; i++) {
      const x0 = x - 1.113 + i * 0.318
      b.quad(
        [x0, 2.4, z - 0.63],
        [x0 + 0.318, 2.4, z - 0.63],
        [x0 + 0.318, 2.16, z + 1.047],
        [x0, 2.16, z + 1.047],
        i % 2 ? tone : pearl
      )
      b.front(x0 + 0.159, 2.03, z + 1.05, 0.318, 0.138, i % 2 ? tone : tan)
    }
    b.box(x, 1.12, z + 0.47, 1.52, 0.083, 0.73, oxide)
  } else if (id === 4) {
    cabinet(b, x, z, 1.48, tone)
    b.box(x, 1.72, z, 0.27, 0.831, 0.227, tone)
    b.box(x, 1.997, z, 0.862, 0.274, 0.261, tone)
    for (const f of sides) b.drum(x + f * 0.968, 0.15, z + 0.641, 0.134, 1.173, pearl, 8)
  } else {
    for (const s of sides) {
      const cx = x + s * 0.472
      b.drum(cx, 0.165, z, 0.451, 1.97, s < 0 ? teal : oxide)
      for (const h of [0.33, 0.47, 1.74, 2.031]) b.drum(cx, h, z, 0.48, 0.049, edge)
      b.drum(cx, 2.139, z, 0.21, 0.115, ink)
      b.beam([cx, 2.19, z], [cx, 2.364, z], 0.086, gold)
      b.beam([cx, 2.354, z], [x, 2.354, z], 0.087, lead)
      b.front(cx, 0.91, z + 0.461, 0.264, 0.321, tone)
    }
  }
}

const kevlar = 0xff522e,
  teal = 0x439bb2,
  amber = 0xffa756
export function decks(scene: T.Scene) {
  const texture = helidecks()
  const signs = new T.MeshBasicMaterial({ map: texture, side: T.DoubleSide })
  const tables: { r: Roof; item: T.Mesh; metal: T.Mesh }[] = []
  const group = new T.Group()
  scene.add(group)
  for (const r of roofs) {
    const b = new Batch(),
      floor = new Batch(),
      id = r.id,
      tone = spectrum[id]
    // Deep braces close the 1.5 m space over the old concrete slab.
    b.box(0, -1.521, 0, r.a * 2 + 0.32, 1.492, r.b * 2 + 0.32, dark)
    b.box(0, -0.331, 0, r.a * 2 + 0.394, 0.281, r.b * 2 + 0.393, lead)
    b.box(0, -0.21, 0, r.a * 2 + 0.416, 0.061, r.b * 2 + 0.416, tone)
    for (const s of sides) {
      for (let i = -5; i <= 5; i++) {
        const x = (i * (r.a - 0.38)) / 5,
          z = (i * (r.b - 0.38)) / 5
        b.beam([x, -1.49, s * (r.b + 0.198)], [x + 0.464, -0.385, s * (r.b + 0.219)], 0.11, iron)
        b.beam([s * (r.a + 0.201), -1.49, z], [s * (r.a + 0.201), -0.385, z + 0.422], 0.11, iron)
      }
      b.box(s * (r.a + 0.043), -0.077, 0, 0.24, 0.079, r.b * 2 + 0.21, navy)
      b.box(0, -0.076, s * (r.b + 0.043), r.a * 2, 0.078, 0.24, navy)
      for (const f of sides) {
        const x = s * (r.a - 0.58),
          z = f * (r.b - 0.58)
        b.box(x, 0.011, z, 1.12, 0.069, 0.174, ink)
        b.box(x, 0.076, z, 0.98, 0.061, 0.092, tone)
        b.box(x, 0.013, z - 0.18 * f, 0.192, 0.054, 0.25, tone)
      }
      // Displaced rooftop lettering remains visible from the street.
      const width = id === 10 ? 5.577 : 4.1
      floor.front(0, -1.474, s * (r.b + 0.338), s * width, 1.11, white, [
        (id % 4) * 512,
        1536 + Math.floor(id / 4) * 160,
        512,
        160,
      ])
      b.box(0, -1.479, s * (r.b + 0.251), width + 0.134, 1.129, 0.151, ink)
    }
    floor.top(0, 0, 0, r.a * 2, r.b * 2, white, [(id % 4) * 512, Math.floor(id / 4) * 512, 512, 512])
    equipment(b, r, tone)
    eaves(b, floor, r, tone)
    if ([0, 3, 6, 10, 11].includes(id)) constellation(b, r, tone)
    const item = model(b),
      metal = new T.Mesh(floor.finish(), signs)
    item.position.set(r.x, r.y, r.z)
    metal.position.copy(item.position)
    group.add(item, metal)
    tables.push({ r, item, metal })
  }
  return {
    group,
    update(g: Tide) {
      for (const { r, item, metal } of tables) metal.visible = item.visible = dist(r, g.p) < 112
    },
    dispose() {
      texture.dispose()
    },
  }
}
