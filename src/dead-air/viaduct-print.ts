import * as T from 'three'
import { rng } from './engine'

// All printed surfaces and glass share one atlas. Each tower maps an entire
// floor stack, including blinds, fixtures and service shafts. The only image
// read is the crew sheet already used for the pilot portraits in-game.
export function signage(low: boolean) {
  const sheet = document.createElement('canvas'),
    rand = rng(278903)
  sheet.width = sheet.height = low ? 1024 : 2048
  const c = sheet.getContext('2d')!
  if (low) c.scale(0.5, 0.5)
  const ink = '#100e25',
    purple = '#271447',
    midnight = '#191332',
    gold = '#ffb040',
    milk = '#fff2ca',
    orange = '#ff581a',
    magenta = '#ed1973',
    frost = '#5dfff1',
    cyan = '#39b9fa',
    lavender = '#d490ff'
  const box = (x: number, y: number, w: number, h: number, tint: string | CanvasGradient) => {
    c.fillStyle = tint
    c.fillRect(x, y, w, h)
  }
  function tile(i: number, draw: () => void) {
    c.save()
    if (i >= 16) {
      c.translate((i % 2) * 272, i < 18 ? 0 : 272)
      c.scale(240 / 512, 240 / 512)
    } else c.translate((i % 4) * 512, (i >> 2) * 512)
    c.beginPath()
    c.rect(0, 0, 512, 512)
    c.clip()
    draw()
    c.restore()
  }
  function gradient(y: number, h: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, y, 0, y + h)
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    return g
  }
  function shape(fill: string, ...p: number[]) {
    c.beginPath()
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
    c.fillStyle = fill
    c.fill()
  }
  function rim(tint: string, line: number, ...p: number[]) {
    c.beginPath()
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
    c.strokeStyle = tint
    c.lineWidth = line
    c.stroke()
  }
  function type(name: string, x: number, y: number, size: number, width: number, color: string, italic = true) {
    c.font = (italic ? 'italic ' : '') + '900 ' + size + 'px "Russo One", "Arial Black", sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = color
    c.fillText(name, x, y, width)
  }
  function disc(x: number, y: number, r: number, fill: string | CanvasGradient) {
    c.fillStyle = fill
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
  }
  function scan() {
    for (let i = 0; i < 512; i += 5) box(0, i, 512, 1, '#13092759')
  }
  tile(0, () => box(0, 0, 512, 512, '#ffffff'))
  for (let i = 1; i <= 4; i++)
    tile(i, () => {
      const base = [ink, ink, '#161135', '#2b1843', '#140d32'][i]
      const lights = [milk, '#ff8159', frost, '#ffae84', lavender]
      const palette = [lights[i], i === 2 ? cyan : magenta, i % 2 ? milk : cyan, i % 2 ? '#f978a2' : '#58aeff']
      const rows = [0, 24, 17, 14, 9][i],
        cols = [0, 10, 9, 6, 5][i]
      box(0, 0, 512, 512, gradient(0, 512, base, '#291247', base))
      for (let j = 0; j < rows; j++) {
        const span = 512 / rows,
          y = j * span
        const floor = rand()
        const edge = i === 3 ? 5 : 3
        for (let k = 0; k < cols; k++) {
          const w = 512 / cols
          const x = k * w + edge,
            h = span * 0.71
          const lit = rand() < 0.11 + floor * 0.42
          const glass = lit ? palette[Math.floor(rand() * palette.length)] : i === 2 ? '#263059' : '#44204b'
          box(x, y + 3, w - edge * 2, h, glass)
          box(x, y + 3, w - edge * 2, h * 0.67, '#110e3952')
          if (rand() > 0.74) box(x, y + 3, w - edge * 2, h * (rand() * 0.5 + 0.235), '#1a113570')
          if (i !== 1) {
            box(x + w * 0.52, y + 3, 4, h, base)
            box(x, y + 4, w - 2 * edge, 2, '#ffffff65')
          }
          if (i > 2) {
            box(x, y + h * 0.63, w - edge * 2, h * 0.42, base)
            if (rand() > 0.35) box(x + 7, y + h * 0.44, w * 0.245, h * 0.4, '#27173c')
            if (rand() > 0.61) box(x + w * 0.47, y + h * 0.27, w * 0.214, h * 0.5, '#30123c')
            box(x, y + h * 0.79, w - edge * 2, 3, lit ? '#b694a6' : '#533764')
          }
        }
        if ((i === 2 && j % 4 === 2) || (i === 3 && j % 5 === 1)) box(0, y + span - 3, 512, 2, lights[i])
      }
      for (let j = 0; j < 3; j++) {
        const x = 41 + rand() * 417
        box(x, 0, 17, 512, '#130f26')
        box(x + 4, 0, 2, 512, '#523252')
      }
      if (i === 4) {
        box(0, 99, 512, 42, ink)
        for (let i = 0; i < 14; i++) box(3 + i * 37, 107, 14, 16, i % 2 ? milk : cyan)
        box(0, 284, 512, 82, midnight)
        box(0, 356, 512, 4, cyan)
        type('AURORA', 246, 324, 74, 427, milk)
      }
      if (i === 1 || i === 2) {
        const x = i === 2 ? 61 : 393
        box(x, 0, 45, 512, base)
        for (let y = 0; y < 512; y += 19) box(x + 12, y, 21, 6, y % 7 ? lights[i] : '#632757')
      }
      box(0, 0, 7, 512, '#1b1031')
      box(499, 0, 6, 512, '#7c3c6b')
    })
  function portrait(index: number, img?: HTMLImageElement) {
    tile(index, () => {
      const cast = index === 5 ? 0 : index === 6 ? 2 : index === 16 ? 1 : index - 14
      const name = ['89.9', 'RUSLAN', 'KIRA', 'SOL', 'GROM', 'NIKA'][cast]
      const aqua = cast % 2 === 0
      box(0, 0, 512, 512, gradient(0, 512, midnight, magenta, orange))
      if (img) {
        const w = img.naturalWidth / 3,
          h = img.naturalHeight * 0.5
        c.drawImage(img, (cast % 3) * w, Math.floor(cast / 3) * h, w, h, 0, 0, 512, 512)
      } else {
        disc(235, 192, 161, gradient(0, 332, milk, orange, magenta))
        for (let j = 0; j < 11; j++) box(0, 173 + j * 19, 512, j + 2, purple)
      }
      box(0, 313, 512, 199, gradient(313, 199, '#1c062500', ink))
      shape(aqua ? cyan : orange, 16, 24, 170, 24, 127, 59, 16, 59)
      type(aqua ? '07' : '★', 76, 42, 39, 85, ink)
      type(name, 240, 434, 146, 416, magenta)
      type(name, 233, 424, 146, 416, milk)
      for (let j = 0; j < 9; j++) box(25 + j * 48, 487, 28, 6, aqua ? frost : magenta)
      scan()
    })
  }
  const portraits = [5, 6, 16, 17, 18, 19]
  for (const i of portraits) portrait(i)
  tile(7, () => {
    box(0, 0, 512, 512, gradient(0, 512, purple, ink, midnight))
    for (let j = 0; j < 8; j++) {
      const x = j * 31
      shape('#351548', x, 0, x + 18, 0, x - 147, 512, x - 169, 512)
      shape('#351548', 512 - x, 0, 512 - x - 18, 0, 671 - x, 512, 687 - x, 512)
    }
    disc(239, 185, 118, gradient(56, 219, milk, gold, orange, magenta))
    for (let j = 0; j < 8; j++) box(80, 158 + j * 21, 354, 5 + j * 0.87, ink)
    type('AURORA', 249, 323, 179, 423, magenta)
    type('AURORA', 245, 315, 179, 423, milk)
    type('8 9 . 9', 242, 442, 91, 251, frost, false)
    box(16, 441, 109, 8, frost)
    box(384, 441, 107, 8, frost)
    scan()
  })
  tile(8, () => {
    box(0, 0, 512, 512, ink)
    for (const x of [32, 254]) {
      shape('#ffa91e', x, 57, x + 97, 57, x + 201, 245, x + 97, 454, x, 454, x + 99, 245)
      rim(milk, 11, x, 57, x + 97, 57, x + 201, 245, x + 97, 454, x, 454)
    }
    for (const y of [16, 486]) box(11, y, 489, 8, gold)
  })
  tile(9, () => {
    box(0, 0, 512, 512, gradient(0, 512, ink, '#3f2653', midnight, '#301c4d'))
    for (let i = 0; i < 6; i++) {
      const x = i * 86
      box(x, 0, 7, 512, ink)
      for (let k = 0; k < 3; k++) {
        const y = 16 + k * 164
        box(x + 11, y, 67, 144, '#19152e')
        for (let j = 0; j < 8; j++) box(x + 16, y + 11 + j * 16, 54, 7, j === 0 && k === 1 ? magenta : '#562c6f')
      }
    }
    for (const y of [137, 369]) {
      box(0, y, 512, 37, ink)
      box(0, y + 8, 512, 7, '#994692')
    }
    box(19, 15, 144, 73, ink)
    type('89.9', 89, 51, 61, 126, milk)
  })
  tile(10, () => {
    box(0, 0, 512, 512, gradient(0, 512, '#127b9b', '#133259', '#050f28'))
    for (let i = 0; i < 12; i++) {
      const left = rand() * 714 - 114
      shape(i % 3 ? '#5affff0f' : '#a2ffff2c', left, 0, left + rand() * 43, 0, left - 287, 512, left - 368, 512)
    }
    for (let i = 0; i < 47; i++) {
      const x = rand() * 512,
        y = rand() * 512
      disc(x, y, rand() * 3 + 1, '#b3feff88')
    }
    for (let i = 0; i < 21; i++) {
      const x = rand() * 532 - 10,
        y = 431 + rand() * 82
      shape('#080a1b', x, 512, x + 8, y, x + 44, y + 13, x + 81, 512)
    }
    for (const x of [0, 495]) {
      box(x, 0, 14, 512, ink)
      box(x + 9, 0, 4, 512, '#3d95a2')
    }
  })
  tile(11, () => {
    box(0, 0, 512, 512, ink)
    for (let i = -1; i < 10; i++) {
      const x = i * 64
      shape(i % 2 ? orange : gold, x, 0, x + 36, 0, x - 28, 512, x - 64, 512)
    }
    box(0, 451, 512, 61, midnight)
  })
  tile(12, () => {
    box(0, 0, 512, 512, ink)
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2 === 0) box(i * 64, j * 64, 64, 64, milk)
  })
  tile(13, () => {
    box(0, 0, 512, 512, gradient(0, 512, ink, '#164867'))
    for (let j = 0; j < 3; j++) {
      const x = j * 169 + 94
      shape(milk, x - 66, 288, x, 38, x + 63, 288, x + 28, 288, x + 28, 441, x - 28, 441, x - 28, 288)
      box(x - 41, 466, 81, 18, frost)
    }
    for (const x of [20, 467]) for (const y of [26, 482]) disc(x, y, 8, ink)
  })
  tile(14, () => {
    box(0, 0, 512, 512, '#3b2856')
    for (let i = 0; i < 10; i++) {
      box(14, i * 51 + 4, 484, 29, midnight)
      box(14, i * 51 + 7, 484, 4, '#682f62')
    }
    box(66, 63, 388, 372, ink)
    box(77, 81, 358, 67, magenta)
    type('07', 242, 289, 292, 319, milk)
    box(51, 282, 394, 10, ink)
  })
  // A single curved leaflet cutout is wrapped onto each of the palm fronds.
  tile(15, () => {
    c.clearRect(0, 0, 512, 512)
    for (const d of [-1, 1]) {
      for (let j = 0; j < 39; j++) {
        const f = j / 39,
          y = 483 - j * 12.2
        const reach = (0.75 + rand() * 0.24) * Math.max(0.001, Math.sin(f * Math.PI + 0.16)) ** 0.6 * 248
        const delta = 39 - 123 * f
        shape(
          d === -1 ? '#332353' : '#191433',
          251,
          y + 13,
          257,
          y - 12,
          252 + d * reach * 0.81,
          y + delta - 19,
          252 + d * reach,
          y + delta,
          252 + d * reach * 0.61,
          y + delta + 6
        )
        if (j % 2 === 0)
          rim(
            d === -1 ? '#c9548a' : '#57385a',
            4,
            250,
            y,
            252 + d * reach * 0.76,
            y + delta - 12,
            252 + d * reach,
            y + delta
          )
      }
    }
    shape('#351037', 239, 513, 270, 513, 257, 4, 252, 4)
    rim('#b34979', 4, 249, 515, 256, 33)
  })
  const map = new T.CanvasTexture(sheet)
  map.anisotropy = low ? 1 : 2
  let live = true
  map.addEventListener('dispose', () => {
    live = false
  })
  const cast = new Image()
  cast.src = '/dead-air/art/crew.webp'
  void cast
    .decode()
    .then(() => {
      if (!live) return
      for (const i of portraits) portrait(i, cast)
      map.needsUpdate = true
    })
    .catch(() => {})
  return map
}
