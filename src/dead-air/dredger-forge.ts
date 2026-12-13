import * as T from 'three'
import { rng } from './engine'

export type Vec = [number, number, number]
export type Paint = number | { tint: number; tile: number; mode: number }
export const art = (tile: number, tint = 0xffffff, mode = 0): Paint => ({ tile, tint, mode })
export const light = (tint: number, mode = 1): Paint => ({ tile: 0, tint, mode })
export const color = {
  tar: 0x100e23,
  ink: 0x201e35,
  midnight: 0x26344a,
  ash: 0x586579,
  steel: 0x8597ae,
  cream: 0xffe6bd,
  oil: 0x633f3c,
  red: 0xdc3723,
  dust: 0xa43d28,
  orange: 0xff651f,
  gold: 0xffb32a,
}
export const lacquer = art(1, 0xfe6629),
  porcelain = art(1, 0xf6e3bf),
  plate = art(1, 0x444555),
  iron = art(1, 0x293449),
  chrome = art(0, 0x92a4b8, 6),
  stripes = art(2),
  vent = art(3),
  serial = art(5),
  gate = art(6),
  stencil = art(7),
  windows = art(8, 0xffffff, 5),
  anchor = art(9),
  grid = art(10),
  stencilWide = art(11),
  stair = art(12),
  glass = art(13, 0xffffff, 5),
  rivet = art(14),
  strip = art(15)
export const lamp = light(0xffecc0),
  warm = light(0xff9218),
  cold = light(0x44fff1),
  alarm = light(0xff183c, 3),
  core = light(0xff3f19, 2),
  pulse = light(0xff391e, 4)
export const sides = [-1, 1] as const
export const TAU = Math.PI * 2

// One skin, with the harbour's anchor, machine number, painted vents and corrosion.
// The decals are diegetic. No text is needed to read the colour of the latches.
export function paintShop(boat = false) {
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = boat ? 512 : 1024
  const c = sheet.getContext('2d')!,
    rand = rng(8707)
  if (boat) c.scale(0.5, 0.5)
  const black = '#131528',
    rust = '#592d28',
    orange = '#df5320',
    milk = '#ffedcd',
    gold = '#ffbb31',
    pale = '#aeb0b6',
    gray = '#595c69'
  function tile(i: number, paint: () => void) {
    c.save()
    c.translate((i % 4) * 256, (i >> 2) * 256)
    c.beginPath()
    c.rect(0, 0, 256, 256)
    c.clip()
    paint()
    c.restore()
  }
  function rect(x: number, y: number, w: number, h: number, tint: string) {
    c.fillStyle = tint
    c.fillRect(x, y, w, h)
  }
  function poly(tint: string, ...verts: number[]) {
    c.beginPath()
    for (let i = 0; i < verts.length; i += 2) c.lineTo(verts[i], verts[i + 1])
    c.fillStyle = tint
    c.fill()
  }
  function line(tint: string, width: number, ...verts: number[]) {
    c.beginPath()
    for (let i = 0; i < verts.length; i += 2) c.lineTo(verts[i], verts[i + 1])
    c.strokeStyle = tint
    c.lineWidth = width
    c.stroke()
  }
  function ring(x: number, y: number, r: number, width: number, tint: string) {
    c.beginPath()
    c.arc(x, y, r, 0, TAU)
    c.strokeStyle = tint
    c.lineWidth = width
    c.stroke()
  }
  function label(x: number, y: number, size: number, width: number, text: string, tint: string) {
    c.fillStyle = tint
    c.font = 'italic 1000 ' + size + 'px "Arial Black", "Russo One", Arial, sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(text, x, y, width)
  }
  function bolts(x: number, y: number) {
    for (const a of [x, 256 - x])
      for (const b of [y, 256 - y]) {
        ring(a, b + 2, 4, 4, milk)
        ring(a, b, 3.8, 5, black)
      }
  }
  function crest(tint: string) {
    ring(128, 128, 112, 12, tint)
    ring(128, 64, 18, 11, tint)
    line(tint, 15, 128, 82, 128, 203)
    line(tint, 12, 84, 102, 172, 102)
    line(tint, 16, 63, 149, 91, 178, 128, 194, 165, 178, 193, 149)
    poly(tint, 47, 128, 90, 138, 55, 167)
    poly(tint, 209, 128, 166, 138, 201, 167)
    poly(tint, 128, 218, 101, 190, 154, 190)
  }
  const shade = c.createLinearGradient(0, 0, 0, 256)
  shade.addColorStop(0, '#2620314c')
  shade.addColorStop(0.14, '#43819f0a')
  shade.addColorStop(0.57, '#22143000')
  shade.addColorStop(1, '#340b315e')
  rect(0, 0, 1024, 1024, '#ffffff')
  tile(1, () => {
    bolts(13, 15)
    rect(1, 0, 254, 5, pale)
    rect(0, 244, 256, 4, gray)
    for (let k = 0; k < 37; k++) {
      const x = rand() * 256,
        y = rand() * 256
      rect(x, y, rand() * 4, rand() * 82, '#4411201f')
      rect(x, y, rand() * 14, 2, '#2625342e')
    }
    line(pale, 3, 33, 0, 33, 36, 49, 53, 49, 256)
    rect(202, 194, 20, 7, gray)
    rect(202, 206, 20, 4, gray)
  })
  tile(2, () => {
    rect(0, 0, 256, 256, gold)
    for (let x = -64; x < 356; x += 64) poly(black, x, 0, x + 32, 0, x - 32, 256, x - 64, 256)
    rect(0, 235, 256, 21, black)
    rect(0, 0, 256, 15, black)
    bolts(10, 33)
  })
  tile(3, () => {
    rect(0, 0, 256, 256, black)
    for (let y = 9; y < 247; y += 24) {
      rect(3, y, 250, 10, gray)
      rect(3, y, 250, 3, pale)
    }
    for (const x of [6, 128, 241]) rect(x, 0, 9, 256, black)
  })
  tile(4, () => {
    rect(0, 0, 256, 256, orange)
    crest(milk)
    bolts(11, 12)
  })
  tile(5, () => {
    rect(0, 0, 256, 256, orange)
    rect(13, 22, 222, 10, milk)
    rect(22, 199, 97, 22, black)
    for (let i = 0; i < 7; i++) rect(154 + i * 11, 199, i % 2 ? 7 : 4, 24, milk)
    label(126, 122, 216, 226, '09', milk)
    rect(4, 118, 248, 4, orange)
    bolts(12, 13)
  })
  tile(6, () => {
    rect(0, 0, 256, 256, black)
    for (let y = 2; y < 258; y += 18) {
      for (let x = y % 36 ? 0 : 8; x < 256; x += 24) ring(x, y, 11, 2, gray)
    }
  })
  tile(7, () => {
    rect(0, 0, 256, 256, milk)
    rect(0, 7, 256, 35, orange)
    label(127, 136, 197, 225, '09', black)
    rect(0, 126, 256, 4, milk)
    for (let j = 0; j < 3; j++)
      poly(orange, 169 + j * 27, 211, 183 + j * 27, 211, 166 + j * 27, 240, 152 + j * 27, 240)
    bolts(11, 12)
  })
  tile(8, () => {
    rect(0, 0, 256, 256, black)
    for (let i = 0; i < 4; i++) {
      const x = 5 + i * 64
      rect(x, 16, 53, 207, i === 2 ? '#ffcd68' : '#ffc17b')
      poly('#7a4542', x, 190, x + 12, 143, x + 20, 108, x + 41, 94, x + 53, 152, x + 53, 223, x, 223)
      rect(x, 125, 53, 9, '#432a3a')
      rect(x, 43, 53, 7, '#ffffff')
    }
  })
  tile(9, () => {
    rect(0, 0, 256, 256, milk)
    crest(black)
    bolts(11, 12)
  })
  tile(10, () => {
    rect(0, 0, 256, 256, black)
    for (let x = 0; x < 256; x += 16) {
      rect(x, 0, 2, 256, gray)
      rect(0, x, 256, 2, gray)
    }
    for (let i = 0; i < 40; i++) rect(rand() * 244, rand() * 251, rand() * 18 + 3, 4, i % 2 ? gold : '#77ddff')
  })
  tile(11, () => {
    rect(0, 0, 256, 256, black)
    for (let i = 0; i < 6; i++) rect(13, 17 + i * 38, 50 + rand() * 55, 13, milk)
    label(177, 111, 113, 129, '09', gold)
    rect(127, 169, 116, 44, orange)
    bolts(8, 9)
  })
  tile(12, () => {
    rect(0, 0, 256, 256, black)
    for (let y = 15; y < 256; y += 31) {
      rect(0, y, 256, 11, pale)
      rect(0, y, 256, 4, milk)
    }
    for (const x of [4, 229]) {
      rect(x, 0, 22, 256, gray)
      rect(x, 0, 5, 256, milk)
    }
  })
  tile(13, () => {
    rect(0, 0, 256, 256, '#194d67')
    poly('#41879a', 0, 198, 256, 79, 256, 217, 0, 188)
    poly('#8cbacb', 0, 124, 256, 34, 256, 42, 0, 135)
    for (let i = 0; i < 6; i++) rect(0, 26 + i * 32, 256, 3, '#10162a92')
    rect(0, 196, 256, 60, black)
    for (let i = 0; i < 10; i++) rect(rand() * 244, 207 + rand() * 31, 8 + rand() * 19, 6, i % 2 ? gold : '#7ffdf1')
  })
  tile(14, () => {
    rect(0, 0, 256, 256, '#9b9ba0')
    for (let x = 12; x < 256; x += 59) {
      rect(x, 28, 34, 200, black)
      rect(x, 44, 20, 164, gray)
      rect(x + 19, 44, 4, 164, milk)
    }
    bolts(9, 9)
  })
  tile(15, () => {
    rect(0, 0, 256, 256, black)
    for (let i = 0; i < 3; i++) line(gold, 31, 9, 40 + i * 78, 125, 93 + i * 78, 247, 40 + i * 78)
  })
  if (boat) {
    tile(5, () => {
      rect(0, 0, 256, 256, '#155456')
      label(127, 122, 218, 234, '07', milk)
      rect(0, 206, 256, 29, orange)
      bolts(11, 14)
    })
    tile(6, () => {
      rect(0, 0, 256, 256, '#251422')
      rect(53, 28, 149, 118, '#bb5a37')
      poly('#4c2430', 0, 0, 54, 30, 54, 151, 0, 256)
      poly('#5b2938', 256, 0, 204, 30, 204, 148, 256, 256)
      poly('#fcb875', 0, 256, 56, 145, 199, 145, 256, 256)
      for (let i = 0; i < 7; i++) rect(0, 155 + i * i * 2.7, 256, 2, '#763b31')
      line('#622a23', 2, 71, 256, 101, 149)
      line('#622a23', 2, 190, 256, 170, 149)
      for (let i = 0; i < 2; i++) {
        const y = 77 + i * 55
        rect(58, y, 134, 9, '#432236')
        rect(58, y - 13, 134, 13, '#fff0c8')
        rect(101, y - 16, 89, 20, i ? '#287378' : '#c83933')
        rect(119, y - 16, 8, 20, '#d68d6e')
        rect(61, y - 22, 39, 9, '#fff9e1')
      }
      rect(47, 45, 11, 101, '#492535')
      rect(187, 46, 15, 99, '#4e2836')
      rect(118, 0, 6, 36, '#653822')
      ring(123, 38, 7, 12, '#fff8d5')
    })
    tile(7, () => {
      rect(0, 0, 256, 256, '#985733')
      for (let i = 0; i < 8; i++) {
        const y = i * 32
        rect(0, y, 256, 3, '#462520')
        rect(0, y + 3, 256, 1, '#e1a868')
        for (let j = 0; j < 28; j++)
          rect(rand() * 256, y + rand() * 28 + 3, rand() * 96, rand() * 3, j % 3 ? '#3b1a181e' : '#ffb88629')
      }
    })
    tile(8, () => {
      rect(0, 0, 256, 256, '#f8882b')
      rect(6, 7, 244, 238, '#ffb547')
      for (let j = 0; j < 4; j++) rect(0, 12 + j * 32, 256, 3, '#f59f19')
      rect(112, 6, 36, 39, black)
      poly(milk, 85, 58, 118, 29, 143, 29, 179, 58)
      ring(130, 61, 13, 14, '#fff6df')
      for (let j = 0; j < 50; j++) rect(4 + j * 5, 169 + rand() * 42, 4, 91, j % 2 ? '#88443c' : '#5d3441')
      for (const side of sides) {
        c.save()
        c.translate(side === 1 ? 0 : 256, 0)
        c.scale(side, 1)
        poly('#982d33', 0, 0, 82, 0, 21, 145, 44, 256, 0, 256)
        poly('#ce4247', 0, 0, 66, 0, 12, 141, 31, 256, 0, 256)
        for (let i = 0; i < 4; i++) line('#ff7a66', 2, 14 + i * 13, 0, 6 + i * 3, 149, 11 + i * 6, 256)
        rect(2, 141, 24, 17, '#ffe7a4')
        c.restore()
      }
      rect(120, 0, 8, 256, '#552b28')
      rect(0, 86, 256, 8, '#552b28')
      rect(0, 205, 256, 14, '#613333')
      rect(0, 242, 256, 14, black)
    })
    tile(11, () => {
      rect(0, 0, 256, 256, '#241830')
      rect(17, 21, 222, 10, gold)
      rect(17, 224, 222, 10, gold)
      label(127, 88, 103, 214, '88.8', milk)
      label(127, 168, 103, 214, '91.0', '#82ffff')
    })
    tile(14, () => {
      rect(0, 0, 256, 256, '#21364c')
      for (let j = 0; j < 5; j++)
        for (let k = 0; k < 8; k++) {
          rect(3 + j * 50, 3 + k * 31, 47, 29, '#315273')
          rect(3 + j * 50, 17 + k * 31, 47, 2, '#acb8d2')
        }
    })
  }
  for (let t = 1; t < 16; t++)
    tile(t, () => {
      for (let k = 0; k < 530; k++) {
        const x = rand() * 256,
          y = rand() ** 3 * 257
        const alpha = rand() ** 2
        c.globalAlpha = alpha * 0.59
        rect(x, rand() > 0.5 ? y : 256 - y, rand() * 6 + 0.6, rand() * 5 + 0.4, k % 2 ? rust : milk)
      }
      c.globalAlpha = 1
      c.fillStyle = shade
      c.fillRect(0, 0, 256, 256)
    })
  const map = new T.CanvasTexture(sheet)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 2
  return map
}

// Surface coordinates are local to a single rigid joint. A per-vertex index
// keeps the moving parts in the same draw as the fixed structure.
type Profile = [y: number, w: number, d: number, chamfer: number, cx?: number, cz?: number]
export class Forge {
  readonly rig = new T.Object3D()
  readonly bones: T.Object3D[] = []
  private bind = 0
  private frame = new T.Matrix4()
  private p = new T.Vector3()
  private color = new T.Color()
  private pos: number[] = []
  private tint: number[] = []
  private uv: number[] = []
  private flags: number[] = []
  private base: number[] = []
  private fine: number[] = []
  private detail = false
  joint(parent = this.rig, x = 0, y = 0, z = 0) {
    const b = new T.Object3D()
    b.position.set(x, y, z)
    parent.add(b)
    this.bones.push(b)
    this.bind = this.bones.length - 1
    return b
  }
  use(b: T.Object3D) {
    this.bind = this.bones.indexOf(b)
  }
  trim(fn: () => void) {
    const was = this.detail
    this.detail = true
    fn()
    this.detail = was
  }
  at(x: number, y: number, z: number, rx: number, ry: number, rz: number, f: () => void) {
    const old = this.frame
    this.frame = new T.Matrix4().makeRotationFromEuler(new T.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z)
    this.frame.premultiply(old)
    f()
    this.frame = old
  }
  quad(a: Vec, b: Vec, c: Vec, d: Vec, paint: Paint, gain = 1) {
    const id = this.pos.length / 3,
      lit = typeof paint === 'number' ? null : paint
    const tile = lit?.tile ?? 0
    const x = (tile % 4) * 0.25,
      y = 1 - (tile >> 2) * 0.25
    const tone = this.color.setHex(lit ? lit.tint : (paint as number)).multiplyScalar(gain)
    const left = x + 0.003,
      right = x + 0.247,
      bot = y - 0.247,
      top = y - 0.003
    for (const q of [a, b, c, d]) {
      const p = this.p.set(...q).applyMatrix4(this.frame)
      this.pos.push(p.x, p.y, p.z)
      this.tint.push(tone.r, tone.g, tone.b)
      this.flags.push(this.bind, lit?.mode ?? 0)
    }
    this.uv.push(left, bot, right, bot, right, top, left, top)
    const draw = this.detail ? this.fine : this.base
    draw.push(id, id + 1, id + 2, id, id + 2, id + 3)
  }
  front(x: number, y: number, z: number, w: number, h: number, p: Paint) {
    const a = x - w / 2,
      b = x + w / 2
    this.quad([a, y, z], [b, y, z], [b, y + h, z], [a, y + h, z], p)
  }
  side(x: number, y: number, z: number, d: number, h: number, p: Paint) {
    const a = z + d / 2,
      b = z - d / 2
    this.quad([x, y, a], [x, y, b], [x, y + h, b], [x, y + h, a], p)
  }
  top(x: number, y: number, z: number, w: number, d: number, p: Paint) {
    const a = x - w / 2,
      b = x + w / 2,
      l = z + d / 2,
      r = z - d / 2
    this.quad([a, y, l], [b, y, l], [b, y, r], [a, y, r], p)
  }
  // A stack of octagons, useful for rounded sheet-metal shells, pontoon shoes
  // and the cast-steel knuckles. The caps remain watertight on each taper.
  loft(levels: Profile[], p: Paint | Paint[]) {
    let prev: Vec[] = []
    const paints = Array.isArray(p) ? p : [p]
    for (const [i, [y, w, d, c, x = 0, z = 0]] of levels.entries()) {
      const l = x - w * 0.5,
        r = l + w,
        n = z - d * 0.5,
        f = n + d,
        b = Math.min(0.48 * w, 0.48 * d, c)
      const layer: Vec[] = [
        [l + b, y, f],
        [r - b, y, f],
        [r, y, f - b],
        [r, y, n + b],
        [r - b, y, n],
        [l + b, y, n],
        [l, y, n + b],
        [l, y, f - b],
      ]
      const mat = paints[Math.min(Math.max(0, i - 1), paints.length - 1)]
      if (i > 0)
        for (let k = 0; k < 8; k++) {
          const j = (k + 1) % 8
          this.quad(prev[k], prev[j], layer[j], layer[k], mat, k % 2 ? 1.13 : k === 0 ? 1 : 0.91)
        }
      if (i === 0 || i === levels.length - 1) {
        const pts = i === 0 ? [...layer].reverse() : layer
        for (let j = 1; j < 7; j += 2) this.quad(pts[0], pts[j], pts[j + 1], pts[j + 2], mat)
      }
      prev = layer
    }
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, p: Paint, b = 0) {
    if (b) {
      this.loft(
        [
          [y, w, d, b, x, z],
          [y + h, w, d, b, x, z],
        ],
        p
      )
      return
    }
    this.front(x, y, z + d * 0.5, w, h, p)
    this.front(x, y, z - d * 0.5, -w, h, p)
    this.side(x + w * 0.5, y, z, d, h, p)
    this.side(x - w * 0.5, y, z, -d, h, p)
    this.top(x, y + h, z, w, d, p)
    this.top(x, y, z, w, -d, p)
  }
  // Straight and conical turnings, with independent end caps.
  tube(a: Vec, b: Vec, r: number, p: Paint, n = 8, end = r, caps = false) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = b[2] - a[2]
    const l = Math.hypot(dx, dy, dz),
      xz = Math.hypot(dx, dz)
    if (l < 1e-4) return
    const ux = xz ? dz / xz : 1,
      uz = xz ? -dx / xz : 0
    const vx = (dy * uz) / l,
      vy = xz / l,
      vz = (-dy * ux) / l
    const vertex = (q: Vec, i: number, rad: number): Vec => {
      const angle = (i * TAU) / n,
        u = Math.cos(angle) * rad,
        v = Math.sin(angle) * rad
      return [q[0] + u * ux + v * vx, q[1] + v * vy, q[2] + u * uz + v * vz]
    }
    for (let i = 0; i < n; i++) {
      const v = vertex(a, i, r),
        w = vertex(a, i + 1, r),
        u = vertex(b, i + 1, end),
        q = vertex(b, i, end)
      this.quad(v, w, u, q, p)
      if (caps) this.quad(q, u, vertex(b, i + 1, 0.001), vertex(b, i, 0.001), p)
    }
  }
  wire(path: Vec[], r: number, p: Paint, n = 5) {
    for (let i = 1; i < path.length; i++) this.tube(path[i - 1], path[i], r, p, n)
  }
  drum(x: number, y: number, z: number, r: number, h: number, p: Paint, n = 10, end = r) {
    this.tube([x, y, z], [x, y + h, z], r, p, n, end, true)
  }
  dial(x: number, y: number, z: number, r: number, d: number, p: Paint, n = 12, end = r) {
    this.tube([x, y, z], [x, y, z + d], r, p, n, end, true)
  }
  ring(x: number, y: number, z: number, r: number, width: number, p: Paint, n = 24, start = 0, size = TAU) {
    const edge = (i: number, rad: number): Vec => [
      x + Math.cos(start + (size * i) / n) * rad,
      y + Math.sin(start + (size * i) / n) * rad,
      z,
    ]
    for (let i = 0; i < n; i++) this.quad(edge(i, r), edge(i + 1, r), edge(i + 1, r - width), edge(i, r - width), p)
  }
  finish() {
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    geo.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    geo.setAttribute('pigment', new T.Float32BufferAttribute(this.tint, 3))
    geo.setAttribute('rigid', new T.Float32BufferAttribute(this.flags, 2))
    geo.setIndex(this.base.concat(this.fine))
    geo.computeVertexNormals()
    geo.boundingSphere = new T.Sphere(new T.Vector3(0, 9, 2), 25)
    const simple = this.base.length,
      full = this.base.length + this.fine.length
    this.base = []
    this.fine = []
    this.pos = []
    this.tint = []
    this.flags = []
    this.uv = []
    return { geo, simple, full }
  }
}
