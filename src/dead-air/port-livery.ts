import { CanvasTexture, SRGBColorSpace } from 'three'
import { rng } from './engine'
import type { Tile } from './architecture-atlas'

export const windows: Tile = [0, 0, 1024, 512]
export const freight: Tile = [0, 512, 1024, 512]
export const door: Tile = [0, 1024, 1024, 512]
export const badge: Tile = [0, 1536, 1024, 512]
export const windshield: Tile = [1024, 0, 1024, 512]
export const taxiDoor: Tile = [1024, 512, 1024, 512]
export const shutter: Tile = [1024, 1024, 640, 512]
export const plates: Tile[] = Array.from({ length: 5 }, (_, i) => [
  1024 + (i % 2) * 512,
  1536 + Math.floor(i / 2) * 164,
  512,
  164,
])

// Night reflections, weathered fleet numbers and recessed door seams share
// one small texture with the paint swatch used by the rest of each body.
export function livery() {
  const rand = rng(317)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const c = canvas.getContext('2d')!
  c.scale(0.5, 0.5)
  function box(x: number, y: number, w: number, h: number, fill: string | CanvasGradient) {
    c.fillStyle = fill
    c.fillRect(x, y, w, h)
  }
  function shape(fill: string, ...pts: number[]) {
    c.beginPath()
    for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
    c.fillStyle = fill
    c.fill()
  }
  function label(value: string, x: number, y: number, size: number, fill: string) {
    c.fillStyle = fill
    c.font = '900 italic ' + size + 'px Arial, sans-serif'
    c.fillText(value, x, y)
  }
  function gradient(...colors: string[]) {
    const g = c.createLinearGradient(0, 0, 0, 512)
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    return g
  }
  function tile([x, y, w, h]: Tile, draw: () => void) {
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    draw()
    c.restore()
  }
  box(0, 0, 2048, 2048, '#ffffff')
  const night = '#18142d',
    bone = '#ffdeb2',
    hot = '#ff6358',
    metal = '#20243a'
  for (const t of [windows, windshield]) {
    tile(t, () => {
      box(0, 0, 1024, 512, gradient('#16243f', '#44375c', '#221932', '#122942'))
      for (let x = 0; x < 1024; x += 18 + rand() * 39) {
        const y = rand() * 240 + 42
        box(x, y, rand() * 78 + 13, 390 - y, '#0e122955')
        for (let i = 0; i < 8; i++)
          box(x + 8, y + 18 * i, 8 + rand() * 19, 6, rand() > 0.88 ? '#fe83998a' : '#74ccff26')
      }
      for (const f of [-1, 1]) {
        const x = 512 + f * 272
        box(x - 100, 295, 201, 156, '#14142aa8')
        box(x - 56, 214, 119, 82, '#19152bad')
        box(x - 45, 223, 88, 7, '#3e2e4a95')
      }
      box(0, 397, 1024, 115, '#101126ba')
      box(0, 410, 1024, 8, '#138ed184')
      for (let i = 0; i < 13; i++) box(624 + i * 16, 425, 11, rand() * 29, rand() > 0.5 ? '#ff857c' : '#5f9ed6')
      for (let i = 0; i < 4; i++) {
        const x = rand() * 1094,
          w = rand() * 56 + 11
        shape('#77e0ff19', x, 0, x + w, 0, x - 214 + w, 512, x - 214, 512)
      }
      shape('#ffa9b926', 0, 311, 1024, 214, 1024, 232, 0, 334)
      box(0, 0, 1024, 32, '#0710238a')
      box(0, 25, 1024, 9, '#94ecfb90')
      if (t === windshield) {
        box(448, 40, 128, 19, night)
        box(503, 0, 12, 52, night)
        for (const x of [23, 542]) shape(night, x, 470, x + 392, 384, x + 398, 394, x + 3, 487)
        box(94, 328, 61, 52, '#dca27f')
        label('7', 109, 373, 53, night)
      }
    })
  }
  for (const t of [door, taxiDoor])
    tile(t, () => {
      box(0, 0, 1024, 512, gradient('#989898', '#e6e6e6', '#aaaaaa', '#777777'))
      shape('#20212699', 798, 400, 986, 217, 985, 342, 908, 401)
      for (let j = 0; j < 4; j++) box(912, 324 + j * 15, 46, 5, '#18142dc6')
      box(0, 373, 1024, 11, '#18142d63')
      box(0, 384, 1024, 8, '#ffffff55')
      box(0, 420, 1024, 104, '#211d367b')
      for (let j = 0; j < 12; j++) box(73 + j * 17, 394, rand() * 14, 14, '#eeeeee')
      for (let j = 0; j < 5; j++) box(371 + j * 20, 353, rand() * 49, 2 + rand() * 5, '#ffffff73')
      for (const x of [7, 1009]) box(x, 0, 9, 512, '#18142dbd')
      if (t === taxiDoor) {
        box(40, 71, 944, 217, night)
        for (let j = 0; j < 16; j++) box(54 + j * 57, 110 + (j % 2) * 63, 58, 65, bone)
        box(347, 37, 326, 270, bone)
        label('89', 362, 262, 230, night)
      } else {
        label('R', 91, 273, 151, '#2c2140c4')
        for (let j = 0; j < 4; j++) box(226, 167 + j * 18, 133 - j * 29, 12, '#201531a3')
        shape('#f6f7ff94', 423, 292, 497, 207, 702, 207, 552, 232)
      }
    })
  tile(freight, () => {
    box(0, 0, 1024, 512, gradient('#3cafaa', '#2f8192', '#16526c'))
    for (let j = 0; j < 21; j++) box(20 + j * 48, 27, 6, 447, '#95dbe21d')
    box(0, 41, 1024, 7, '#66c9ca')
    box(0, 60, 1024, 321, metal)
    box(0, 385, 1024, 12, hot)
    box(0, 398, 1024, 6, bone)
    for (let j = 0; j < 5; j++) box(64, 106 + j * 24, 173 - j * 14, 13, '#4ef5fe')
    label('07', 118, 343, 236, '#81f1ff')
    shape(hot, 414, 318, 505, 127, 566, 127, 482, 318)
    shape(bone, 506, 318, 598, 127, 641, 127, 552, 318)
    box(738, 119, 191, 181, '#ede7d6')
    for (let j = 0; j < 17; j++) box(750 + j * 10, 133, 2 + rand() * 7, 75, night)
    label('307-08', 749, 279, 49, night)
    box(57, 433, 426, 12, '#a4e6ed')
    for (let j = 0; j < 17; j++) box(58 + 26 * j, 456, rand() * 25, 10, '#b3d2c3')
    for (let j = 0; j < 6; j++) shape(bone, 753 + j * 31, 461, 771 + j * 31, 425, 786 + j * 31, 425, 768 + j * 31, 461)
    for (let j = 0; j < 218; j++) box(rand() * 1024, rand() * 512, rand() * 17, rand() * 4, '#0f294568')
    for (let j = 0; j < 21; j++) box(rand() * 1024, rand() * 512, rand() * 36, rand() * 6, '#ffd7b768')
  })
  tile(shutter, () => {
    box(0, 0, 640, 512, '#17243a')
    for (let i = 0; i < 18; i++) {
      box(21, 17 + 26 * i, 598, 21, '#2f556b')
      box(21, 17 + 26 * i, 598, 4, '#54799a')
    }
    label('07', 186, 317, 218, bone)
    box(56, 449, 530, 16, hot)
  })
  tile(badge, () => {
    box(0, 0, 1024, 512, night)
    label('89.9', 98, 384, 364, bone)
    for (let i = 0; i < 7; i++) box(58, 72 + i * 29, 142 - 14 * i, 19, hot)
  })
  plates.forEach((t, i) =>
    tile(t, () => {
      box(0, 0, 512, 164, night)
      box(12, 11, 488, 142, bone)
      box(18, 18, 42, 128, hot)
      label(['07-54', '89-04', '30-78', '38-17', '88-91'][i], 76, 136, 137, night)
    })
  )
  for (let i = 0; i < 36000; i++) box(rand() * 2048, rand() * 2048, 3, 3, '#140f2331')
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 4
  return tex
}
