import * as T from 'three'
import { rng } from './engine'

// All printed surfaces and glass share one atlas. Each tower maps an entire
// floor stack, including blinds, fixtures and service shafts. The only image
// read is the crew sheet already used for the pilot portraits in-game.
export function signage(low: boolean, breakwater = false) {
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
    if (i === 14 || i >= 20) {
      const cell = i === 14 ? 0 : i - 19
      c.translate(1024 + (cell % 4) * 128, 1536 + (cell >= 4 ? 256 : 0))
      c.scale(0.25, 0.5)
    } else if (i >= 16) {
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
  // Six spectator ink cells share the utility-sign tile. Raised arms and
  // lightsticks are separate articulated geometry in the stands.
  const silverGrey = '#bb9abc'
  for (let i = 0; i < 6; i++)
    tile(i + 20, () => {
      c.clearRect(0, 0, 512, 512)
      const coat = ['#352249', '#943353', '#27375c', '#4d3e6e', '#2b1d44', '#2f5766'][i]
      const trim = [frost, orange, milk, magenta, lavender, gold][i]
      const skin = ['#ab5268', '#e38061', '#db9279', '#8b4762', '#ffb693', '#bf7668'][i]
      const hair = ['#20112e', '#46284b', '#284e6b', '#331739', '#c22964', '#553059'][i]
      shape('#130f2c', 88, 509, 105, 327, 76, 237, 201, 170, 325, 159, 426, 228, 401, 380, 442, 509)
      shape(coat, 126, 356, 197, 271, 309, 271, 402, 361, 399, 422, 301, 509, 259, 380, 223, 508, 132, 516)
      if (i === 2 || i === 4) {
        shape(hair, 162, 183, 120, 143, 158, 56, 223, 18, 289, 34, 385, 88, 443, 219, 322, 203)
      }
      shape(skin, 223, 105, 300, 107, 305, 163, 364, 182, 239, 265, 131, 180, 212, 162)
      shape('#5a2641', 217, 99, 305, 127, 302, 176, 213, 167)
      shape(coat, 23, 183, 199, 151, 257, 223, 310, 151, 474, 192, 399, 330, 388, 384, 146, 384, 128, 321)
      shape(ink, 97, 158, 201, 140, 263, 205, 345, 138, 414, 154, 327, 251, 264, 238, 168, 240)
      shape('#161231', 131, 315, 225, 323, 287, 278, 410, 269, 382, 346, 146, 351)
      shape(trim, 38, 195, 173, 163, 141, 186, 66, 213)
      shape(trim, 378, 170, 477, 191, 453, 213, 383, 197)
      rim(i % 2 ? trim : lavender, 11, 45, 210, 149, 327, 255, 339, 317, 407)
      rim(silverGrey, 9, 272, 236, 262, 316, 269, 349)
      box(300, 205, 72, 37, ink)
      box(308, 209, 59, 12, trim)
      box(144, 338, 237, 18, ink)
      box(254, 339, 46, 16, silverGrey)
      shape(skin, 174, 86, 201, 58, 306, 51, 331, 104, 300, 139, 249, 153, 191, 127)
      shape('#713655', 196, 94, 214, 119, 255, 146, 224, 142, 188, 128, 166, 96)
      shape(ink, 209, 124, 297, 121, 272, 137, 231, 137)
      box(222, 124, 62, 4, milk)
      if (i % 2 === 0) {
        shape(ink, 172, 78, 331, 76, 317, 108, 197, 107)
        shape(trim, 169, 88, 330, 83, 319, 95, 190, 103)
      } else {
        rim(ink, 12, 191, 89, 231, 96)
        rim(ink, 12, 267, 95, 309, 88)
      }
      if (i === 0 || i === 3) {
        shape(hair, 147, 98, 137, 42, 247, 17, 321, 30, 364, 87, 291, 70, 223, 82)
        rim(trim, 13, 129, 78, 226, 65, 344, 69)
      } else {
        shape(
          hair,
          161,
          120,
          132,
          94,
          142,
          65,
          97,
          41,
          194,
          44,
          174,
          18,
          276,
          36,
          310,
          15,
          320,
          43,
          373,
          63,
          347,
          113,
          308,
          71,
          255,
          76,
          220,
          59
        )
        rim(i === 1 ? gold : trim, 9, 143, 55, 216, 36, 269, 45)
      }
    })
  tile(26, () => {
    box(0, 0, 512, 512, gradient(0, 512, '#a52859', ink, '#5e1757'))
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 7; j++)
        if ((i + j) % 2 === 0) {
          box(74 * j, i * 36, 74, 36, milk)
          box(74 * j, 406 + i * 36, 74, 36, milk)
        }
    shape(gold, 242, 121, 282, 181, 429, 181, 329, 229, 372, 311, 243, 272, 117, 308, 159, 231, 54, 181, 197, 181)
    shape(milk, 244, 154, 279, 204, 348, 203, 248, 244, 138, 202, 210, 204)
    shape(gold, 139, 354, 352, 354, 272, 317, 254, 265, 228, 314)
    box(109, 359, 280, 14, milk)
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
  if (breakwater) {
    // A breaker crest at the approach buoys. Every warning panel survives
    // the small split-screen cut without relying on type.
    tile(1, () => {
      box(0, 0, 512, 512, '#041831')
      box(12, 9, 488, 493, '#37d5dc')
      box(26, 26, 460, 460, '#092752')
      c.fillStyle = '#beffff'
      c.beginPath()
      c.moveTo(53, 316)
      c.bezierCurveTo(195, 298, 124, 44, 330, 74)
      c.bezierCurveTo(422, 87, 437, 164, 436, 199)
      c.bezierCurveTo(385, 150, 299, 149, 301, 217)
      c.bezierCurveTo(323, 257, 386, 233, 452, 301)
      c.lineTo(445, 344)
      c.bezierCurveTo(377, 365, 333, 291, 264, 329)
      c.bezierCurveTo(218, 366, 108, 327, 48, 348)
      c.fill()
      for (let i = 0; i < 3; i++) rim(frost, 17, 59 + i * 138, 405, 119 + i * 138, 383, 182 + i * 138, 404)
    })
    tile(4, () => {
      box(0, 0, 512, 512, '#102637')
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 10; i++) {
          const x = i * 51,
            y = 22 + j * 124
          box(x, y, 36, 65, '#08101d')
          box(x + 3, y + 1, 30, 58, (i + j * 3) % 7 === 0 ? frost : (i * 2 + j) % 5 ? '#9a4341' : '#ffaf53')
          box(x + 3, y + 1, 32, 14, '#613449')
          box(x + 15, y, 4, 61, '#34283d')
        }
      for (let j = 0; j < 4; j++) {
        box(0, 98 + j * 124, 512, 19, '#9b6681')
        box(0, 98 + j * 124, 512, 4, '#ecd18c')
      }
    })
    tile(3, () => {
      box(0, 0, 512, 512, '#162447')
      for (let i = 0; i < 20; i++) box(3 + i * 26, 0, 8, 512, i % 4 ? '#213a5a' : '#49607a')
      box(18, 9, 476, 21, '#ef5037')
      box(18, 485, 476, 20, '#ef5037')
      type('07', 254, 203, 343, 442, milk, false)
      type('89.9', 255, 419, 84, 390, frost)
      scan()
    })
  }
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
