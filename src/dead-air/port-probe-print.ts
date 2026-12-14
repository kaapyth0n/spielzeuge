import { CanvasTexture, SRGBColorSpace } from 'three'
import { halo, type Tile } from './architecture-atlas'
import { rng } from './engine'

// One half-resolution atlas shared by all four street devices. Physical
// plates keep the port's numeric identifiers independent of interface language.
export const handset: Tile = [0, 0, 768, 256]
export const keys: Tile = [768, 0, 384, 512]
export const hazard: Tile = [1152, 0, 896, 128]
export const lineTest: Tile = [1152, 128, 896, 192]
export const call: Tile = [0, 256, 768, 128]
export const phoneDial: Tile = [0, 384, 768, 128]
export const plate: Tile = [0, 512, 1024, 256]
export const hydro: Tile = [1024, 512, 1024, 256]
export const cable: Tile = [0, 768, 768, 512]
export const signal: Tile = [768, 768, 896, 512]
export const survey: Tile = [0, 1280, 768, 768]
export const mesh: Tile = [768, 1280, 384, 768]
export const grille: Tile = [1536, 1280, 512, 768]

export const hearing: Tile[] = [
  [1152, 1280, 384, 384],
  [1152, 1664, 384, 384],
  [1664, 768, 384, 384],
]
export const cups: Tile = [1152, 320, 448, 192]
export const slip: Tile = [1600, 320, 194, 192]
export const scuff: Tile = [1794, 320, 254, 192]
export const plugs: Tile = [1664, 1152, 128, 128]

export function probePrint() {
  const rand = rng(427)
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = 1024
  const c = sheet.getContext('2d')!
  c.scale(0.5, 0.5)
  const black = '#110e25',
    violet = '#352647',
    yellow = '#ffbd48',
    cream = '#ffdbab',
    red = '#ce193c',
    aqua = '#63fadd'
  function rect(x: number, y: number, w: number, h: number, tint: string | CanvasGradient) {
    c.fillStyle = tint
    c.fillRect(x, y, w, h)
  }
  function disk(x: number, y: number, r: number, tint: string) {
    c.fillStyle = tint
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
  }
  function stroke(col: string, w: number, ...pts: number[]) {
    c.beginPath()
    for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
    c.strokeStyle = col
    c.lineWidth = w
    c.stroke()
  }
  function text(s: string, x: number, y: number, size: number, tint: string) {
    c.fillStyle = tint
    c.font = '900 ' + size + 'px Arial, sans-serif'
    c.fillText(s, x, y)
  }
  function tile([x, y, w, h]: Tile, draw: () => void) {
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    draw()
    for (let i = 0; i < (w * h) / 650; i++)
      rect(rand() * w, rand() * h, 2 + rand() * 12, rand() * 5, rand() > 0.67 ? '#ffe9c031' : '#12112c37')
    for (let j = 0; j < 23; j++) {
      const u = rand() * w,
        v = rand() * h
      stroke('#3119332e', 2 + rand() * 3, u, v, u + rand() * 14, v - rand() * 75)
    }
    c.restore()
  }
  rect(0, 0, 2048, 2048, '#ffffff')
  tile(handset, () => {
    rect(0, 0, 768, 256, black)
    rect(9, 9, 750, 238, red)
    stroke(cream, 43, 82, 71, 81, 112, 101, 154, 144, 191, 205, 202)
    stroke(cream, 48, 68, 61, 126, 56)
    stroke(cream, 48, 202, 218, 204, 156)
    text('07', 287, 214, 238, cream)
    for (let i = 0; i < 4; i++) rect(637, 56 + i * 39, 84 - 8 * i, 14, cream)
  })
  tile(keys, () => {
    rect(0, 0, 384, 512, black)
    for (let i = 0; i < 12; i++) {
      const x = 128 * (i % 3),
        y = 128 * Math.floor(i / 3)
      rect(x + 10, y + 10, 107, 107, '#c7c0af')
      rect(x + 13, y + 15, 101, 91, '#92899b')
      text('123456789*0#'[i], x + 35, y + 94, 90, black)
    }
  })
  tile(hazard, () => {
    rect(0, 0, 896, 128, black)
    for (let i = 0; i < 7; i++) stroke(yellow, 54, i * 138 - 30, 138, i * 138 + 58, -10)
    rect(0, 15, 896, 8, '#ffffff55')
  })
  tile(lineTest, () => {
    c.scale(1, 0.5)
    rect(0, 0, 896, 384, black)
    for (let i = 0; i < 20; i++) rect(i * 47, 0, 2, 384, '#38989b')
    for (let i = 0; i < 8; i++) rect(0, i * 54, 896, 2, '#39898f')
    for (let i = 0; i < 3; i++) {
      const x = 63 + i * 243
      stroke(aqua, 10, x - 63, 235, x, 235, x + 46, 91, x + 75, 299, x + 111, 209, x + 148, 235, x + 183, 235)
    }
    text('91.3', 687, 105, 82, cream)
  })
  for (const plate of [call, phoneDial])
    tile(plate, () => {
      c.scale(1, 0.5)
      rect(0, 0, 768, 256, black)
      for (let i = 0; i < 4; i++) rect(23, 44 + i * 39, 92, 18, aqua)
      text(plate === call ? '89.9' : '89.2', 163, 201, 218, cream)
      for (let i = 0; i < 5; i++) rect(661 + i * 18, 53, 10, 140 - i * 19, yellow)
    })
  tile(plate, () => {
    rect(0, 0, 1024, 256, cream)
    rect(29, 23, 214, 211, red)
    stroke(cream, 24, 154, 50, 91, 131, 168, 131, 101, 213)
    text('07', 278, 217, 243, black)
    text('11 · 14 · 17', 619, 108, 66, violet)
    for (let i = 0; i < 37; i++) rect(618 + i * 10, 142, rand() * 6 + 2, 61, black)
  })
  tile(hydro, () => {
    rect(0, 0, 1024, 256, black)
    text('88.8', 32, 177, 181, cream)
    text('91.0', 602, 177, 181, aqua)
    for (let i = 0; i < 4; i++) {
      const y = 76 + i * 39
      stroke('#bd8dce', 9, 444, y, 484, y - 12, 526, y, 565, y - 12)
    }
    for (let i = 0; i < 52; i++) rect(22 + i * 19, 209, 6, i % 5 ? 15 : 32, yellow)
  })
  tile(cable, () => {
    rect(0, 0, 768, 512, '#cdb8a2')
    for (let i = 0; i < 3; i++) {
      const x = 121 + 264 * i
      text(['I', 'II', 'III'][i], x - 34 - i * 18, 130, 127, black)
      stroke(violet, 19, x, 176, x, 281, 373, 281, 373, 393)
      disk(x, 185, 26, red)
      disk(x, 185, 11, cream)
    }
    disk(373, 393, 40, black)
    disk(373, 393, 20, red)
    for (let i = 0; i < 12; i++) rect(488, 327 + i * 10, 88 + rand() * 134, 5, black)
    text('42', 32, 455, 137, black)
  })
  tile(signal, () => {
    rect(0, 0, 896, 512, black)
    for (let i = 0; i < 47; i++) rect(40 + i * 18, 58, 8, i % 5 ? 28 : 60, cream)
    for (let i = 0; i < 30; i++) rect(42 + i * 28, 122, 4, 311, '#372e51')
    for (let i = 0; i < 17; i++) rect(32, 144 + 16 * i, 828, 3, '#372e51')
    stroke(
      aqua,
      11,
      30,
      328,
      170,
      328,
      194,
      163,
      221,
      328,
      288,
      328,
      310,
      163,
      342,
      328,
      417,
      328,
      443,
      163,
      472,
      328,
      704,
      328,
      712,
      355,
      744,
      328,
      871,
      328
    )
    rect(731, 23, 7, 436, '#fe6882')
    text('+380', 576, 237, 99, cream)
  })
  for (const t of [survey, mesh])
    tile(t, () => {
      const grad = c.createLinearGradient(0, 0, 124, 768)
      grad.addColorStop(0, '#e2daf6')
      grad.addColorStop(0.14, '#f3edfd')
      grad.addColorStop(0.73, '#b3acbf')
      grad.addColorStop(1, '#716683')
      rect(0, 0, 768, 768, grad)
      for (let i = 0; i < 80; i++) {
        const x = rand() * 768
        rect(x, 0, rand() * 8, rand() * 278, '#65303622')
        rect(x, 727, rand() * 12, 45, '#471c2a28')
      }
      if (t === survey) {
        for (const x of [36, 732])
          for (const y of [26, 737]) {
            disk(x, y, 17, black)
            disk(x, y, 13, '#a49daf')
            stroke(black, 5, x - 8, y + 5, x + 8, y - 5)
          }
        for (let j = 0; j < 5; j++) rect(402, 620 + j * 15, 167 + rand() * 111, 8, violet)
        text('0 7', 64, 675, 71, violet)
      } else {
        for (let y = 15; y < 768; y += 31) for (let x = 14; x < 768; x += 31) disk(x, y, 9, '#17162766')
      }
    })
  tile(grille, () => {
    rect(0, 0, 512, 768, black)
    for (let j = 0; j < 24; j++) {
      rect(13, 15 + j * 31, 486, 19, '#56425a')
      rect(19, 15 + j * 31, 474, 6, '#a29db6')
    }
  })
  // Backlit symbols in cast lamp housings. These are parts of the
  // electronics, not HUD icons, and the same three lamps are on the sidewalk.
  for (const [id, mark] of hearing.entries())
    tile(mark, () => {
      rect(0, 0, 384, 384, black)
      disk(192, 192, 189, '#223351')
      for (let i = 0; i < 36; i++) {
        const a = (i * Math.PI) / 18
        disk(192 + Math.sin(a) * 171, 192 + Math.cos(a) * 171, i % 3 ? 3 : 7, cream)
      }
      disk(192, 192, 150, black)
      const tint = [red, yellow, aqua][id]
      c.lineCap = 'round'
      c.lineJoin = 'round'
      c.shadowBlur = 6
      c.shadowColor = tint
      function arc(x: number, y: number, r: number, a: number, d: number, col = tint, w = 12) {
        c.strokeStyle = col
        c.lineWidth = w
        c.beginPath()
        c.arc(x, y, r, a, d)
        c.stroke()
      }
      arc(192, 192, 140, 1.98, 7.44)
      if (id === 0) {
        stroke(cream, 25, 132, 110, 117, 127, 123, 164, 159, 213, 218, 250, 258, 254, 275, 239)
        stroke(cream, 30, 134, 109, 155, 140)
        stroke(cream, 30, 242, 219, 273, 239)
        for (let i = 0; i < 3; i++) arc(180, 191, 26 + i * 30, -1.37, -0.15)
      } else if (id === 1) {
        for (let i = 0; i < 5; i++) stroke('#285468', 5, 96 + i * 48, 117, 96 + i * 48, 257)
        stroke(cream, 13, 78, 202, 130, 202, 161, 188, 183, 93, 207, 265, 231, 173, 252, 205, 302, 205)
      } else {
        for (let j = 0; j < 3; j++) {
          const pts: number[] = []
          for (let i = 0; i <= 36; i++) pts.push(94 + i * 5.45, 147 + j * 44 + Math.sin(i * 0.35) * 16)
          stroke(j === 1 ? cream : aqua, 16, ...pts)
        }
      }
      for (let i = -1; i <= 1; i++) disk(192 + 31 * i, 327, 8, tint)
    })
  tile(cups, () => {
    c.scale(1, 0.75)
    rect(0, 0, 448, 256, '#42283d')
    rect(8, 8, 432, 240, '#bd845b')
    rect(13, 13, 422, 230, '#663740')
    c.lineCap = 'round'
    for (const x of [128, 320]) {
      stroke(cream, 11, x - 52, 109, x - 40, 188, x + 37, 188, x + 55, 109, x - 52, 109)
      stroke(cream, 10, x - 68, 207, x + 66, 207)
      stroke(cream, 9, x + 53, 124, x + 78, 126, x + 80, 142)
      if (x === 128) stroke(cream, 9, x + 80, 142, x + 70, 167, x + 43, 167)
      else stroke(cream, 7, x + 42, 166, x + 52, 169)
      stroke(cream, 9, x, 90, x - 6, 75, x + 7, 52, x, 33)
    }
  })
  tile(slip, () => {
    c.scale(1, 0.75)
    rect(0, 0, 194, 256, '#ffdea6')
    text('SOL', 21, 67, 65, '#582533')
    for (let i = 0; i < 7; i++) rect(21, 83 + i * 15, i % 3 ? 150 : 120, 6, '#93524a')
    for (let i = 0; i < 34; i++) rect(21 + i * 4.5, 199, rand() * 3 + 1, 36, black)
    for (let i = 0; i < 11; i++) disk(129, 156, 38 - i * 3, i % 2 ? '#77373134' : '#ffc78d27')
  })
  tile(scuff, () => {
    c.scale(1, 0.75)
    rect(0, 0, 254, 256, '#352f44')
    disk(128, 128, 112, '#907472')
    disk(128, 128, 102, '#62515d')
    for (let i = 0; i < 165; i++) rect(rand() * 254, rand() * 256, rand() * 17, rand() * 7, '#24172c66')
    text('7', 73, 196, 188, '#f3c998')
  })
  tile(plugs, () => {
    rect(0, 0, 128, 128, black)
    disk(64, 64, 61, '#6a5868')
    disk(64, 64, 47, black)
    for (let i = -1; i <= 1; i++) disk(64 + i * 26, 64, 10, '#ffc471')
  })
  const x = halo[0] + 64,
    y = halo[1] + 64
  const light = c.createRadialGradient(x, y, 0, x, y, 63)
  light.addColorStop(0, '#ffffff')
  light.addColorStop(0.31, '#ffffff82')
  light.addColorStop(1, '#ffffff00')
  c.clearRect(halo[0], halo[1], 128, 128)
  rect(halo[0], halo[1], 128, 128, light)
  const map = new CanvasTexture(sheet)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 2
  return map
}
