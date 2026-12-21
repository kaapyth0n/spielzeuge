import * as T from 'three'
import { rng } from './engine'
import { packageCase } from './kit-cargo'
import { parcelColors } from './kit-rig'
import type { Exhibit } from './film-stock'
import { Stage, brassKey, decal, ease, ink, light, metal, paper, pink, pitch, print, teal, tin } from './cut-places-kit'

const { PI, sin, cos } = Math
const mint = '#79fff1',
  honey = '#ffbd69',
  bone = '#fff4da'
type Brush = CanvasRenderingContext2D
type Beat = (p: number, time: number) => void

// The same physical object fills the last shot of each recovered tape
// and the next chapter's evidence slot. The written clue stays in the UI.
function bench(s: Stage) {
  const g = s.pivot(s.scene)
  const grid = paper(1400, 780, (c) => {
    const grad = c.createLinearGradient(380, 0, 950, 690)
    grad.addColorStop(0, '#142741')
    grad.addColorStop(0.52, '#330f33')
    grad.addColorStop(1, '#112943')
    c.fillStyle = grad
    c.fillRect(0, 0, 1400, 780)
    const random = rng(93)
    for (let i = 0; i < 80; i++) {
      const x = i * 18
      c.fillStyle = i % 5 ? '#bcb8fd16' : '#83e7ff34'
      c.fillRect(x, 0, 1, 780)
      c.fillRect(0, x, 1400, 1)
      if (i % 5 === 0)
        for (let j = 0; j < 9; j++) {
          c.fillStyle = '#d7e3ff70'
          c.fillRect(x - 4, j * 90, 9, 1)
          c.fillRect(x, j * 90 - 4, 1, 9)
        }
    }
    for (let i = 0; i < 5400; i++) {
      c.fillStyle = i % 2 ? '#faeeec12' : '#06081942'
      c.fillRect(random() * 1400, random() * 780, 1 + random() ** 9 * 53, 1.5)
    }
  })
  s.face(g, 0, 0, -0.5, 10.5, 5.85, decal(grid))
  for (const d of [-1, 1]) {
    const rack = s.pivot(g, d * 2.48, d * 0.45, -0.29)
    rack.rotation.z = d * 0.16
    s.box(rack, 0, 0, 0, 1.06, 3.48, 0.26, metal(0x262843), 0.074)
    s.box(rack, -d * 0.43, 0, 0.13, 0.013, 3.14, 0.01, light(d < 0 ? pink : teal))
    for (let i = 0; i < 12; i++) {
      const y = i * 0.068 - 0.34
      s.box(rack, 0, y, 0.12, 0.61, 0.042, 0.04, pitch)
      s.box(rack, 0, y - 0.019, 0.14, 0.58, 0.006, 0.01, tin)
    }
    for (const side of [-1, 1]) {
      const y = 0.95 * side
      s.drum(rack, 0, y, 0.14, 0.31, 0.04, pitch)
      s.drum(rack, 0, y, 0.24, 0.209, 0.17, metal(0x895464))
      s.drum(rack, 0, y, 0.34, 0.185, 0.03, ink)
      s.ring(rack, 0, y, 0.317, 0.2, 0.012, light(side < 0 ? 0xff794a : teal))
      s.box(rack, 0, y + 0.116, 0.361, 0.023, 0.128, 0.01, light(0xffedb5))
      for (let j = -9; j <= 9; j++) {
        const a = j * 0.27
        s.box(rack, 0.258 * sin(a), y + 0.258 * cos(a), 0.168, 0.01, j % 3 ? 0.024 : 0.061, 0.008, tin).rotation.z = -a
      }
    }
    s.pack(rack)
    s.spark(g, d * 2.14, d * 0.62, 0.56, 2.16, 3.24, d < 0 ? pink : teal, 0.43)
    const wire = new T.CatmullRomCurve3([
      new T.Vector3(-0.88 * d, 2.6 * d, -0.32),
      new T.Vector3(-1.6 * d, 0.8 * d, -0.18),
      new T.Vector3(-1.48 * d, -1.03 * d, -0.16),
      new T.Vector3(-0.37 * d, -1.24 * d, -0.22),
      new T.Vector3(0.5 * d, -1.76 * d, -0.32),
    ])
    s.mesh(g, new T.TubeGeometry(wire, 64, 0.046, 8), metal(d > 0 ? 0x9d1c48 : 0x274ba5), 0, 0, 0)
  }
  s.lamp(-1.91, -0.82, 1.19, 0xff2e68, 2.6)
  s.lamp(1.46, 1.04, 1.49, 0x3eebff, 2.89)
  const shadow = s.shadow(g, 0.057, -0.11, -0.126, 4.91, 2.83)
  shadow.rotation.x = 0
}

function screws(s: Stage, group: T.Group, w: number, h: number, z: number) {
  const alloy = metal(0x9581ad)
  for (const x of [-w, w])
    for (const y of [-h, h]) {
      s.drum(group, x, y, z, 0.052, 0.026, pitch)
      s.drum(group, x, y, z + 0.012, 0.042, 0.022, alloy)
      s.box(group, x, y, z + 0.025, 0.062, 0.013, 0.006, ink).rotation.z = x * y
    }
}

function pass(s: Stage, g: T.Group): Beat {
  const pass = s.pivot(g)
  const label = paper(960, 542, (c) => {
    const rand = rng(899)
    c.fillStyle = '#ffc771'
    c.fillRect(0, 0, 960, 542)
    c.fillStyle = '#2c1838'
    c.fillRect(0, 339, 960, 149)
    c.fillRect(0, 0, 960, 68)
    c.fillStyle = '#df3c4b'
    c.fillRect(0, 83, 960, 20)
    c.fillRect(0, 316, 960, 8)
    for (let i = 0; i < 10; i++) {
      c.fillStyle = '#ea6152'
      c.fillRect(0, 132 + i * 16, 534, 1 + i)
    }
    print(c, '07', 257, 217, 240, '#1b1a3b')
    print(c, 'A U R O R A', 212, 34, 48, bone)
    print(c, '08.09.2089', 221, 414, 60, bone)
    print(c, '06:00', 640, 418, 95, honey)
    print(c, '89.9', 841, 35, 38, mint)
    c.fillStyle = '#4c1533'
    for (let i = 0; i < 76; i++) c.fillRect(577 + i * 4.7, 126, 1 + rand() * 3, 118)
    print(c, '7 0 0 0 4 2', 754, 282, 34, '#221839')
    for (let i = 0; i < 36; i++) {
      c.fillStyle = '#622441'
      c.fillRect(i * 28 - 3, 503, 15, 28)
    }
    for (let i = 0; i < 2000; i++) {
      c.fillStyle = i % 2 ? '#49204023' : '#ffebbe39'
      c.fillRect(rand() * 960, rand() * 542, rand() * 7 + 1, 2)
    }
  })
  s.box(pass, 0, 0, 0, 2.52, 1.53, 0.12, metal(0x302640), 0.072)
  s.box(pass, 0, 0, 0.055, 2.41, 1.39, 0.05, metal(0xf19e4f), 0.047)
  s.face(pass, 0, 0, 0.082, 2.34, 1.323, decal(label))
  s.box(pass, 0, 0.74, 0.09, 0.34, 0.24, 0.14, metal(tin), 0.022)
  s.box(pass, 0, 0.687, 0.176, 0.26, 0.023, 0.014, ink)
  s.ring(pass, 0, 0.875, 0.116, 0.094, 0.017, metal(0xffb056))
  s.box(pass, 0, 1.55, 0.09, 0.172, 1.29, 0.035, 0x961d44)
  const scanner = s.pivot(pass)
  s.box(scanner, 0, 0, 0.112, 0.012, 1.19, 0.01, light(teal))
  s.spark(scanner, 0, 0, 0.127, 0.31, 1.98, teal, 0.98)
  const status = s.drum(pass, 1.02, -0.36, 0.096, 0.084, 0.012, light(teal))
  const halo = s.spark(pass, 1.02, -0.36, 0.14, 0.78, 0.78, teal, 0.81)
  return (p) => {
    const u = ease(p, 0.24, 0.73)
    pass.rotation.z = 0.121 + 0.107 * (1 - u)
    pass.position.x = -1.81 * (1 - ease(p, -0.1, 0.38))
    scanner.position.x = 1.12 * (2 * u - 1)
    scanner.visible = u > 0 && u < 1
    halo.visible = status.visible = p > 0.67
  }
}

function weld(s: Stage, g: T.Group): Beat {
  const door = s.pivot(g, 0, 0, -0.19)
  for (const d of [-1, 1]) {
    s.box(door, 0.84 * d, 0, 0, 1.66, 4, 0.12, metal(0x252644))
    s.box(door, 0.29 * d, 0, 0.096, 0.48, 4, 0.062, metal(0x403451))
    for (let i = 0; i < 18; i++) {
      s.box(door, d * 1.17, -2 + i * 0.23, 0.08, 0.16, 0.08, 0.058, 0xf17838).rotation.z = d * 0.43
      s.drum(door, d * 0.19, -2 + i * 0.23, 0.136, 0.049, 0.026, tin)
    }
  }
  s.ring(door, 0, 0, 0.108, 0.86, 0.064, metal(tin))
  s.ring(door, 0, 0, 0.143, 0.777, 0.014, light(pink))
  s.drum(door, 0, 0, 0.151, 0.702, 0.111, metal(0x221b36))
  s.ring(door, 0, 0, 0.21, 0.671, 0.023, tin)
  const rand = rng(707)
  for (let i = 0; i < 68; i++) {
    s.bead(door, (rand() - 0.5) * 0.045, -1.69 + i * 0.05, 0.205, 0.048 + rand() * 0.04, 0.041, 0.039, 0x552d43)
    s.box(door, 0, -1.69 + i * 0.05, 0.252, 0.047 * rand(), 0.049, 0.016, light(i % 3 ? 0xff5842 : 0xffbd52))
  }
  const chain = s.pivot(g, 0.23, 1.59, 0.19)
  const key = s.pivot(chain, 0, -1.64, 0.007)
  key.scale.setScalar(7.51)
  key.rotation.z = -PI / 2
  brassKey(s, key)
  const spark = s.spark(g, -0.18, 0.24, 0.71, 2.38, 1.95, 0xff8844, 0.66)
  s.pack(door)
  return (p, t) => {
    chain.rotation.z = -0.1 + 0.26 * cos(t * 3.4) * Math.exp(-p * 2.9)
    key.rotation.y = 0.34 * sin(3.4 * t) * Math.exp(-p * 2.8)
    spark.material.opacity = 0.16 + Math.pow(Math.max(0, cos(t * 6.9)), 13) * 0.46
  }
}

function screen(s: Stage, g: T.Group) {
  s.box(g, 0, 0, 0, 3.26, 1.84, 0.39, metal(0x283349), 0.13)
  s.box(g, 0, 0, 0.19, 2.94, 1.57, 0.14, metal(0x9c6a6e), 0.096)
  s.box(g, 0, 0, 0.257, 2.86, 1.52, 0.11, pitch, 0.078)
  screws(s, g, 1.49, 0.77, 0.193)
  for (const d of [-1, 1]) {
    for (let i = 0; i < 12; i++) s.box(g, d * 1.531, (i - 5.5) * 0.102, 0.202, 0.084, 0.027, 0.02, ink)
    s.box(g, d * 0.92, 0.83, 0.198, 0.72, 0.027, 0.021, light(d === 1 ? teal : pink))
  }
  s.pack(g)
  const map = paper(864, 432, () => {})
  const c = map.image.getContext('2d')!
  s.face(g, 0, 0, 0.318, 2.748, 1.374, decal(map))
  s.spark(g, -0.54, -0.34, 0.4, 2.5, 1.18, teal, 0.18)
  return (time: number, draw: (ctx: Brush) => void) => {
    c.fillStyle = '#061d2d'
    c.fillRect(0, 0, 864, 432)
    c.fillStyle = '#1b3c52'
    for (let i = 0; i < 32; i++) {
      c.fillRect(0, i * 27, 864, 1)
      c.fillRect(i * 27, 0, 1, 432)
    }
    c.save()
    draw(c)
    c.restore()
    c.fillStyle = '#00071749'
    for (let j = 0; j < 432; j += 4) c.fillRect(0, j, 864, 1)
    c.fillStyle = '#baf7ff17'
    c.fillRect(0, ((time * 123) % 470) - 25, 864, 11)
    const glass = c.createLinearGradient(360, 0, 550, 440)
    glass.addColorStop(0, '#83ecff27')
    glass.addColorStop(0.31, '#83ecff13')
    glass.addColorStop(0.316, '#02235200')
    glass.addColorStop(1, '#02162e60')
    c.fillStyle = glass
    c.fillRect(0, 0, 864, 432)
    map.needsUpdate = true
  }
}

function rollCall(s: Stage, g: T.Group): Beat {
  const face = screen(s, g)
  return (p, t) =>
    face(t, (c) => {
      const count = Math.floor(42 * ease(p, 0.04, 0.69))
      print(c, '89.9', 656, 73, 48, bone)
      c.fillStyle = '#ee4167'
      c.fillRect(545, 118, 226, 9)
      for (let i = 0; i < 42; i++) {
        const n = i % 7,
          x = 68 + n * 66,
          y = 57 + Math.floor(i / 7) * 63
        const on = i < count
        c.shadowBlur = on ? 13 : 0
        c.shadowColor = mint
        c.fillStyle = on ? mint : '#396273'
        c.beginPath()
        c.arc(x, y, 10, 0, PI * 2)
        c.fill()
        c.beginPath()
        c.roundRect(x - 16, y + 12, 32, 14, [8, 8, 2, 2])
        c.fill()
      }
      c.shadowBlur = 17
      print(c, String(count).padStart(2, '0'), 664, 216, 154, mint)
      c.shadowBlur = 0
      print(c, '/ 42', 667, 336, 56, honey)
      for (let i = 0; i < 19; i++) {
        const h = 7 + 22 * Math.abs(sin(1.7 * i + t * 11))
        c.fillStyle = i > 15 ? '#ff6495' : mint
        c.fillRect(552 + i * 12, 404 - h, 8, h)
      }
    })
}

function signal(s: Stage, g: T.Group, reply: boolean): Beat {
  const face = screen(s, g)
  const max = reply ? 3 : 2
  return (p, t) =>
    face(t, (c) => {
      print(c, reply ? '89.9' : '07', 119, 60, 54, honey)
      print(c, reply ? '05:56' : '05:18', 720, 60, 51, bone)
      const sweep = ease(p, 0.08, 0.8)
      const ridge = [202, 349, 674]
      const positions = ridge.slice(0, max)
      for (let i = 0; i < 3; i++) {
        const lit = i < max && ridge[i] < 842 * sweep
        c.shadowColor = c.fillStyle = !lit ? '#3e5e6a' : i === 2 ? honey : mint
        c.shadowBlur = lit ? 17 : 0
        c.fillRect(345 + 66 * i, 47, 45, 19)
      }
      c.shadowColor = mint
      c.shadowBlur = 13
      c.lineWidth = 5
      for (const segment of [0, 1]) {
        c.strokeStyle = segment ? honey : mint
        c.beginPath()
        for (let x = segment ? 530 : 16; x <= (segment ? 847 : 530); x++) {
          let y = 218 + sin(x * 0.94 + t * 5) * 3 + sin(x * 1.313 + t * 9) * 1.6
          if (x < 842 * sweep)
            for (const at of positions) {
              const d = x - at
              if (d > -6) y -= (sin(d * 0.326) + 0.4 * sin(d * 0.78)) * Math.exp(-Math.abs(d) / (d < 0 ? 2 : 36)) * 124
            }
          c.lineTo(x, y)
        }
        c.stroke()
      }
      c.shadowBlur = 0
      c.fillStyle = '#c1ffff60'
      c.fillRect(842 * sweep, 96, 3, 242)
      for (let i = 0; i < 66; i++) {
        c.fillStyle = i < sweep * 66 ? (i > 55 ? '#ff8397' : mint) : '#29445b'
        c.fillRect(38 + i * 12, 388, 8, i % 5 === 0 ? 22 : 9)
      }
    })
}

// A fixed field of view can cut the timestamp, a column of passengers
// or the third knock off the edge on a tall phone. Preserve the dolly.
function fitBench(camera: T.PerspectiveCamera, width: number) {
  const distance = width / (2 * camera.aspect * Math.tan((camera.fov * PI) / 360))
  if (distance > camera.position.z) camera.translateZ(distance - camera.position.z)
}

export function exhibit(scene: T.Scene, camera: T.PerspectiveCamera, shot: Exhibit) {
  const s = new Stage(scene, camera)
  bench(s)
  const g = s.pivot(scene, 0, 0.055, 0)
  g.rotation.z = shot === 'top' ? -0.19 : shot === 'fly' ? 0.08 : -0.068
  const change =
    shot === 'side'
      ? pass(s, g)
      : shot === 'jump'
        ? rollCall(s, g)
        : shot === 'top'
          ? weld(s, g)
          : signal(s, g, shot === 'fly')
  return (p: number, t: number) => {
    change(p, t)
    const u = ease(p, -0.07, 1.14),
      zoom = shot === 'top' ? -0.42 : 0.28
    const distance = 4.09 + zoom + 0.55 * u + s.portrait * 2.1
    s.lens([-1.15 + 1.85 * u, 0.86 - 0.92 * u, distance], [0, -0.076, 0], 27.5, 0.033 * sin(p * PI))
    if (shot !== 'top') fitBench(camera, (shot === 'side' ? 2.92 : 3.27) + 0.34 * u)
  }
}

// Show the exact consignment for this order, even when the player left
// the diner on foot. The same geometry is strapped onto the port bike.
export function parcel(scene: T.Scene, camera: T.PerspectiveCamera, job: number) {
  const s = new Stage(scene, camera)
  bench(s)
  const rack = s.pivot(scene, 0, 0.1, 0.28)
  rack.rotation.set(1.11, 0, 0.12, 'ZXY')
  const band = light(parcelColors[job])
  const parcels = Array.from({ length: 3 }, () => {
    const box = packageCase(job)
    box.geometry.computeVertexNormals()
    box.material.dispose()
    const pack = s.mesh(
      rack,
      box.geometry,
      new T.MeshPhongMaterial({
        vertexColors: true,
        flatShading: true,
        side: T.DoubleSide,
        shininess: 21,
      }),
      0,
      0,
      0
    )
    pack.scale.setScalar(4.4)
    return pack
  })
  const line = s.pivot(scene, 0, 0, 1.53)
  s.box(line, 0, 0, 0, 2.56, 0.016, 0.003, band)
  s.spark(line, 0, 0, 0.02, 4.12, 0.22, parcelColors[job], 0.85)
  return (p: number) => {
    const u = ease(p, 0, 1)
    parcels.forEach((pack, i) => {
      const shift = 1 - ease(p, -0.07 + 0.14 * i, 0.31 + 0.14 * i)
      pack.position.set(1.58 * shift, i * 0.364 - 0.53 + 0.26 * shift, 0)
      pack.rotation.y = shift * 0.21
    })
    rack.rotation.y = 0.33 - 0.48 * u
    line.visible = p > 0.47 && p < 0.87
    line.position.y = 0.92 - 1.94 * ease(p, 0.47, 0.87)
    s.lens([-0.61 + 1.39 * u, -0.15 + 0.67 * u, 5.34 + 0.89 * u + s.portrait * 1.36], [0, -0.045, 0], 28)
    fitBench(camera, 3.05 + 0.32 * u)
  }
}
