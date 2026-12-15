import { CanvasTexture, SRGBColorSpace } from 'three'
import { venuePrint } from './room-venue-print'
import { rng } from './engine'
import type { Tile } from './room-kit'
import type { RoomId } from './room-plan'

export const print = {
  steel: [32, 0, 480, 256],
  grate: [32, 256, 480, 256],
  wood: [512, 0, 512, 512],
  wall: [1024, 0, 512, 512],
  vinyl: [1536, 0, 512, 512],
  sign: [0, 512, 1024, 256],
  rack: [0, 768, 1024, 256],
  chart: [1024, 512, 1024, 512],
  desk: [0, 1024, 768, 512],
  tape: [768, 1024, 512, 128],
  tapeB: [768, 1152, 512, 128],
  meter: [768, 1280, 512, 256],
  page: [1280, 1024, 256, 512],
  umbrella: [1280, 1024, 256, 256],
  cups: [1280, 1280, 256, 256],
  cover: [1536, 1024, 512, 512],
  emblem: [0, 1536, 512, 512],
  library: [512, 1536, 512, 512],
  notices: [1024, 1536, 512, 512],
  photos: [
    [1536, 1536, 256, 256],
    [1792, 1536, 256, 256],
    [1536, 1792, 256, 256],
    [1792, 1792, 256, 256],
  ],
} as const satisfies Record<string, Tile | readonly Tile[]>

// Normalized coordinates on the relay chart and corresponding port bit.
export const relays = [
  [4, 0.375, 0.327],
  [5, 0.5, 0.5],
  [6, 0.625, 0.327],
  [23, 0.322, 0.5],
  [24, 0.678, 0.5],
  [25, 0.5, 0.305],
] as const

type Paint = string | CanvasGradient | CanvasPattern
export function roomAtlas(id: RoomId) {
  const radio = id === 7
  const rand = rng(2060899 + id)
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = 2048
  const c = sheet.getContext('2d')!
  const ink = '#0e0c1e',
    coal = '#221c30',
    iron = '#463f59',
    cream = '#ffedcd',
    gold = '#ffb659',
    cyan = '#4beee9',
    pink = '#fb4288',
    red = '#f34a43',
    ivory = '#fff9e2',
    grey = '#a396aa'
  const paper = document.createElement('canvas')
  paper.width = paper.height = 256
  const pc = paper.getContext('2d')!,
    noise = pc.createImageData(256, 256)
  for (let i = 0; i < noise.data.length; i += 4) {
    noise.data[i] = noise.data[i + 1] = noise.data[i + 2] = rand() > 0.42 ? 4 : 251
    noise.data[i + 3] = rand() ** 3 * 35
  }
  pc.putImageData(noise, 0, 0)
  const grain = c.createPattern(paper, 'repeat')!
  function rect(x: number, y: number, w: number, h: number, fill: Paint) {
    c.fillStyle = fill
    c.fillRect(x, y, w, h)
  }
  function path(color: Paint, ...points: number[]) {
    c.beginPath()
    c.fillStyle = color
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
    c.fill()
  }
  function line(color: Paint, width: number, ...points: number[]) {
    c.beginPath()
    c.lineWidth = width
    c.strokeStyle = color
    c.lineJoin = 'round'
    c.lineCap = 'round'
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
    c.stroke()
  }
  function disc(x: number, y: number, r: number, color: Paint, width = 0) {
    c.beginPath()
    c.arc(x, y, r, 0, 2 * Math.PI)
    if (width) {
      c.strokeStyle = color
      c.lineWidth = width
      c.stroke()
    } else {
      c.fillStyle = color
      c.fill()
    }
  }
  function gradient(y: number, h: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, y, 0, y + h)
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    return g
  }
  function type(s: string, x: number, y: number, px: number, fill: Paint, w: number, face = 0) {
    c.font =
      (face === 1 ? 'italic ' : '') +
      '900 ' +
      px +
      'px ' +
      (face === 2 ? 'monospace' : '"Russo One", Arial, sans-serif')
    c.fillStyle = fill
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(s, x, y, w)
  }
  function glow(x: number, y: number, r: number, fill: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, fill)
    g.addColorStop(1, fill.slice(0, 7) + '00')
    rect(x - r, y - r, r * 2, r * 2, g)
  }
  function tile([x, y, w, h]: Tile, draw: (w: number, h: number) => void) {
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    draw(w, h)
    rect(0, 0, w, h, grain)
    c.restore()
  }
  function bolts(x: number, y: number, w: number, h: number, r = 4) {
    for (const a of [x + r * 2, x + w - r * 2])
      for (const b of [y + r * 2, y + h - r * 2]) {
        disc(a, b + 1, r, grey)
        disc(a, b, r, ink)
        line(iron, 1, a - r * 0.5, b + 1, a + r * 0.5, b - 1)
      }
  }
  function scan(w: number, h: number, delta = 4) {
    for (let y = 0; y < h; y += delta) rect(0, y, w, 1.3, '#16112952')
  }
  function scratch(w: number, h: number, n: number) {
    for (let i = 0; i < n; i++)
      rect(
        w * rand(),
        h * rand(),
        rand() ** 5 * 19 + 1,
        rand() < 0.04 ? rand() * 24 : rand() * 3,
        i % 3 ? '#1a102847' : '#fff4d746'
      )
  }
  rect(0, 0, 32, 32, '#ffffff')
  tile(print.steel, (w, h) => {
    rect(0, 0, w, h, gradient(0, h, '#604f65', '#aea3ab', '#858597', '#665e79', '#74677d', '#453849'))
    for (let i = 0; i < 730; i++)
      rect(rand() * w, rand() * h, rand() * w * 0.45, 0.67, i % 3 ? '#160a231e' : '#ffedd928')
    for (const y of [6, h - 8]) rect(0, y, w, 2, '#19152e')
    bolts(6, 5, w - 12, h - 10, 5)
    scratch(w, h, 550)
  })
  tile(print.grate, (w, h) => {
    rect(0, 0, w, h, gradient(0, h, iron, '#888394', '#665d71', '#393449'))
    for (let j = 0; j < 20; j++)
      for (let i = 0; i < 29; i++) {
        const x = 14 + i * 16 + (j % 2) * 7,
          y = 13 + j * 12
        disc(x, y + 1.6, 5, '#aa8d94')
        disc(x, y, 5, ink)
      }
    bolts(3, 3, w - 6, h - 6)
  })
  tile(print.wood, (w, h) => {
    rect(0, 0, w, h, gradient(0, h, '#845040', '#bd7752', '#78463b', '#a6684c', '#81503a'))
    for (let i = 0; i < 380; i++) {
      const y = h * rand(),
        height = rand() * 9
      c.strokeStyle = ['#552b2f6d', '#eea26144', '#5e2e3694'][i % 3]
      c.lineWidth = 0.2 + rand() ** 2 * 4.5
      c.beginPath()
      c.moveTo(0, y)
      for (let j = 0; j < 16; j++)
        c.lineTo(36 * j, y + height * (Math.cos(j * 0.7 + y) * 0.7 + Math.sin(j * 0.68 - y * 0.03) * 1.23))
      c.stroke()
    }
    scratch(w, h, 350)
  })
  tile(print.wall, (w, h) => {
    rect(0, 0, w, h, radio ? '#110d21' : '#b29888')
    if (radio) {
      for (let j = 0; j < 8; j++)
        for (let i = 0; i < 8; i++) {
          const x = 64 * i,
            y = 64 * j
          path('#524961', x, y, x + 62, y, x + 31, y + 31)
          path('#39384d', x, y, x + 31, y + 31, x, y + 62)
          path('#312b42', x + 62, y, x + 31, y + 31, x + 62, y + 62)
          path('#241e36', x, y + 62, x + 31, y + 31, x + 62, y + 62)
        }
    } else {
      for (let j = 0; j < 8; j++)
        for (let i = -1; i <= 4; i++) {
          const x = 128 * i + (j % 2) * 64,
            y = 64 * j
          const base = rand() > 0.22 ? '#7cafa9' : '#71a09b'
          rect(x, y, 126, 61, gradient(y, 61, '#447277', '#a7c8b7', base, '#729595', '#47606a'))
          rect(x + 3, y + 3, 119, 2, '#ecedcd78')
          rect(x + 1, y + 1, 3, 56, '#33233130')
          if (rand() > 0.87) line('#3a233f92', 2, x + 69, y + 61, x + 75, y + 41, x + 68, y + 22, x + 97, y + 5)
        }
    }
    scratch(w, h, 530)
  })
  tile(print.vinyl, (w, h) => {
    rect(0, 0, w, h, ink)
    if (radio) {
      for (let i = 1; i < 280; i++) disc(256, 256, i * 1.03, i % 9 === 1 ? '#bd93bcad' : '#7860904f', 0.54)
      for (let j = 0; j < 2; j++) {
        c.save()
        c.translate(256, 256)
        c.rotate(0.35 + Math.PI * j)
        path('#c4beff31', 0, 0, -70, -282, 14, -282)
        path('#c4beff20', 0, 0, 31, -283, 67, -282)
        c.restore()
      }
      disc(256, 256, 100, '#b7315f')
      disc(256, 256, 93, gold, 3)
      type('A', 256, 210, 61, cream, 78)
      type('89.9', 256, 298, 36, ivory, 130, 1)
      disc(256, 256, 9, ink)
    } else {
      rect(0, 0, w, h, gradient(0, h, '#ad524f', '#d45b53', '#9f3c45', '#641c31'))
      for (let j = 0; j < 7; j++) {
        const x = j * 76
        rect(x, 0, 3, h, '#470e28')
        rect(x + 3, 0, 2, h, '#ffb79c84')
        for (let i = 0; i < 50; i++) rect(x + 5, i * 11, 2, 5, '#f3c183cc')
      }
    }
  })
  tile(print.sign, (w, h) => {
    rect(0, 0, w, h, gradient(0, h, radio ? '#160f23' : '#60202b', radio ? '#5e194a' : '#ae4939', '#221027'))
    const lit = radio ? pink : gold
    if (radio) {
      for (let i = 0; i < 90; i++) {
        const height = 18 + rand() ** 2 * 173
        rect(i * 11.7, 126 - height * 0.5, 6, height, i % 4 ? pink : cyan)
      }
      path(ink, 153, 242, 216, 10, 885, 10, 822, 242)
      for (const y of [19, 231]) line(cyan, 4, 36, y, 989, y)
      glow(518, 114, 351, '#f8247433')
      c.shadowBlur = 22
      c.shadowColor = lit
      type('89.9', 506, 141, 235, lit, 583, 1)
      c.shadowBlur = 0
      type('89.9', 501, 133, 235, '#ffe9ed', 583, 1)
      scan(w, h, 5)
    } else {
      for (let y = 0; y < 256; y += 31) rect(0, y, w, 3, '#230d26a6')
      for (let i = 0; i < 4; i++) line(gold, 7, 30, 27 + i * 61, 97, 26 + i * 61)
      disc(254, 128, 114, ink)
      disc(254, 128, 104, gold, 6)
      for (let i = 0; i < 3; i++)
        line(cream, 7, 223 + i * 31, 104, 235 + i * 31, 89, 222 + i * 31, 73, 230 + i * 31, 54)
      path(cream, 177, 116, 331, 116, 293, 179, 211, 179)
      rect(212, 186, 82, 9, cream)
      rect(189, 130, 127, 7, red)
      c.save()
      c.translate(600, 125)
      c.rotate(-0.07)
      c.shadowColor = lit
      c.shadowBlur = 17
      type('SOL', 4, 8, 212, lit, 446, 1)
      c.shadowBlur = 0
      type('SOL', 0, 0, 212, '#fff6b8', 446, 1)
      path('#ff9450', -186, 89, 260, 76, 156, 98)
      c.restore()
      for (let i = 0; i < 3; i++)
        path(gold, 856, 82 + i * 33, 992 - i * 23, 69 + i * 33, 992 - i * 23, 87 + i * 33, 856, 96 + i * 33)
    }
  })
  tile(print.rack, (w, h) => {
    rect(0, 0, w, h, gradient(0, h, iron, '#2c283e', '#130e20'))
    for (let i = 0; i < 3; i++) {
      const y = 4 + 84 * i
      rect(0, y, 1024, 78, gradient(y, 78, '#948594', iron, coal))
      bolts(3, y, w - 6, 76, 5)
      for (let j = 0; j < 6; j++) {
        const x = j * 156 + 35
        rect(x, y + 8, 137, 60, ink)
        if ((i + j) % 3 === 1) {
          rect(x + 6, y + 14, 125, 48, '#713245')
          type((i * 167 + j * 98 + 30).toFixed(1), x + 68, y + 39, 34, red, 118, 2)
        } else
          for (let k = 0; k < 8; k++) {
            rect(x + k * 16 + 6, y + 14, 11, 45, '#332139')
            rect(x + k * 16 + 6, y + 14, 11, rand() * 34 + 8, k % 4 ? gold : pink)
            disc(x + k * 16 + 11, y + 54, 3, cyan)
          }
      }
    }
  })
  function bowl(x: number, y: number) {
    c.save()
    c.translate(x, y)
    for (let k = 0; k < 12; k++) disc(rand() * 84 - 42, -rand() * 14, 14, '#eda449')
    for (let i = 0; i < 20; i++)
      disc(rand() * 84 - 42, -rand() * 16 - 7, rand() * 4 + 2, i % 2 ? '#799947' : '#db5e3a')
    disc(-21, -10, 18, cream)
    disc(-20, -14, 11, '#eb9033')
    path(cream, -68, -1, 68, -1, 39, 42, -39, 42)
    rect(-60, 8, 120, 7, '#c04832')
    rect(-32, 43, 64, 5, cream)
    for (let i = 0; i < 2; i++) line('#46263e', 5, 18, 4, 48 + i * 23, -54)
    c.restore()
  }
  tile(print.chart, (w, h) => {
    if (radio) {
      rect(0, 0, w, h, gradient(0, h, '#132841', '#192239', '#123243'))
      for (let x = 0; x < w; x += 24) rect(x, 0, 1, h, '#81ffe92b')
      for (let y = 0; y < h; y += 24) rect(0, y, w, 1, '#81ffe92b')
      for (const z of [-60, -29, 29, 60])
        for (let i = 0; i < 8; i++) {
          const v = z * 2.26 + 256,
            u = 512 + 4.14 * ((Math.floor(i / 2) - 1.5) * 44 + (i % 2 ? 9 : -9))
          rect(u - 31, v - 15, 62, 31, '#4b7f90')
          rect(u - 28, v - 13, 56, 27, '#294d68')
          for (let j = 0; j < 4; j++) rect(u - 22 + j * 11, v - 9, 6, 6, '#569698')
        }
      for (const x of [-88, -44, 0, 44, 88]) rect(510 + 4.14 * x, 75, 3, 361, '#72adbb')
      for (const y of [-76, -44, -14, 14, 44, 76]) rect(123, 255 + 2.26 * y, 775, 3, '#72adbb')
      rect(0, 241, 1024, 31, '#245d8c')
      rect(0, 254, 1024, 3, '#69bfd4')
      for (const [id, u, v] of relays) {
        const x = u * w,
          y = v * h
        line('#6fcad4', 2, x - 21, y, x - 45, y - 24, x - 85, y - 24)
        disc(x, y, 24, ink)
        disc(x, y, 19, '#cfbca4', 2)
        type(String(id).padStart(2, '0'), x - 62, y - 40, 25, cream, 55, 2)
      }
      rect(36, 12, 931, 36, '#1b3c58')
      type('89.9    ◉    05   /   2089', 229, 31, 26, cyan, 340)
      type('35° 39′  N      139° 42′ E', 753, 31, 23, cream, 380, 2)
      for (let i = 0; i < 42; i++) rect(i * 22 + 53, 471, 15, 12, i % 6 ? cyan : pink)
      for (const x of [44, 951]) for (let j = 0; j < 11; j++) rect(x, 74 + j * 33, 24, 21, j % 5 === 1 ? gold : iron)
      scan(w, h)
    } else {
      rect(0, 0, w, h, '#382634')
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 4; i++) {
          const x = 8 + i * 254,
            y = 10 + j * 248
          rect(x, y, 241, 236, '#d58e61')
          rect(x + 5, y + 5, 231, 226, '#322634')
          type('0' + (1 + i + j * 4), x + 36, y + 27, 23, cream, 43, 2)
          for (let n = 0; n < 3; n++) rect(x + 75, y + 16 + n * 8, 68 + rand() * 74, 4, n % 2 ? red : gold)
          bowl(x + 119, y + 107)
          type('★  ' + (3 + ((i * 3 + j) % 7)) + ' ₡', x + 122, y + 192, 43, cream, 195, 1)
        }
    }
    scratch(w, h, 800)
  })
  tile(print.desk, (w, h) => {
    rect(0, 0, w, h, gradient(0, h, '#7c707e', '#41374c', '#27253b'))
    for (let j = 0; j < 16; j++) {
      const x = 48 * j
      rect(x + 1, 0, 45, 512, gradient(0, 512, '#a4a0a5', '#51465c', '#36374c'))
      rect(x + 2, 0, 2, 512, '#170e2f')
      rect(x + 6, 3, 38, 19, [pink, red, cyan, gold][Math.floor(j / 4)])
      for (let k = 0; k < 5; k++) {
        const y = 45 + k * 33
        rect(x + 6, y - 9, 8, 3, cream)
        disc(x + 24, y, 13, ink)
        disc(x + 24, y - 1, 8, k === 1 ? cyan : k === 4 ? gold : grey)
        line(cream, 2, x + 24, y, x + 21, y - 9)
      }
      rect(x + 17, 205, 15, 220, ink)
      for (let i = 0; i < 16; i++) {
        rect(x + 7, 213 + i * 13, i % 4 ? 5 : 9, 2, ivory)
        rect(x + 33, 213 + i * 13, i % 4 ? 5 : 9, 2, ivory)
      }
      rect(x + 11, 439, 25, 15, ink)
      rect(x + 14, 441, 17, 11, j % 3 ? red : cyan)
      type(String(j + 1).padStart(2, '0'), x + 23, 481, 22, cream, 34, 2)
    }
  })
  // Two sides share a single atlas slot. Reverse the physical deck
  // features on B but keep the writing upright after the turnover.
  function label(back: boolean) {
    tile(back ? print.tapeB : print.tape, (w) => {
      c.save()
      c.scale(1, 0.5)
      if (back) {
        c.translate(0, 256)
        c.scale(1, -1)
      }
      rect(0, 0, w, 256, '#232035')
      rect(19, 20, 474, 180, '#e6c695')
      rect(24, 26, 464, 67, '#fff0d7')
      const bands = back ? [cyan, '#3db8bc', '#4676a6', '#514d81'] : [pink, red, '#e98644', gold]
      for (let i = 0; i < 4; i++) rect(23, 107 + i * 22, 466, 21, bands[i])
      rect(74, 108, 365, 86, ink)
      for (const x of [118, 394]) {
        disc(x, 151, 35, '#e4b476')
        disc(x, 151, 24, ink)
        for (let i = 0; i < 8; i++) disc(x + Math.cos(i * 0.785) * 22, 151 + Math.sin(i * 0.785) * 22, 4, '#e4b476')
      }
      if (back) {
        c.save()
        c.translate(0, 119)
        c.scale(1, -1)
        rect(34, 32, 56, 54, ink)
        type('B', 62, 62, 48, cyan, 48, 2)
        type('89.2', 218, 62, 65, ink, 207, 2)
        for (const x of [350, 386, 444]) line('#9e2340', 11, x - 5, 75, x + 4, 45)
        c.restore()
      } else {
        type('A  89.9', 198, 64, 46, '#312440', 208, 2)
        c.save()
        c.translate(361, 59)
        c.rotate(-0.08)
        type('7', -15, 0, 49, '#902d45', 58, 1)
        line('#902d45', 5, 26, -18, 26, 19, 14, 9)
        line('#902d45', 5, 26, 19, 37, 8)
        c.restore()
      }
      rect(185, 136, 137, 27, '#514358')
      for (let i = 0; i < 9; i++) rect(196 + i * 15, 141, 3, i % 2 ? 8 : 16, ivory)
      path(iron, 46, 252, 89, 209, 424, 209, 466, 252)
      for (const x of [139, 182, 339, 382]) disc(x, 229, 9, ink)
      bolts(2, 2, 508, 252)
      c.restore()
    })
  }
  label(false)
  if (radio) label(true)
  tile(print.meter, (w, h) => {
    rect(0, 0, w, h, ink)
    for (const x of [11, 263]) {
      rect(x, 11, 238, 234, gradient(0, 256, '#92755a', '#f7d795', '#faac54'))
      c.save()
      c.translate(x + 119, 212)
      for (let i = -9; i <= 9; i++) {
        c.save()
        c.rotate(i * 0.073)
        rect(-2, -151, 4, i % 3 === 0 ? 24 : 12, i > 4 ? '#b52e31' : coal)
        c.restore()
      }
      c.rotate(x > 200 ? 0.23 : -0.16)
      rect(-2, -155, 5, 167, red)
      c.restore()
      type('–   0   +', x + 119, 134, 22, coal, 103, 2)
      disc(x + 119, 212, 13, coal)
    }
  })
  tile(print.page, (w, h) => {
    rect(0, 0, w, h, gradient(0, 512, ivory, '#ffedcd', '#c9aa8a'))
    type(radio ? '89.9' : 'SOL', 126, 61, 64, coal, 202, 1)
    type('•   0  7   •', 126, 127, 28, ink, 205, 2)
    for (let i = 0; i < 5; i++) {
      const y = 153 + i * 43
      rect(23, y, 206, i === 3 ? 4 : 2, iron)
      type(['Ⅰ', 'Ⅱ', 'Ⅲ', 'Σ', '0'][i], 59, y + 23, 25, ink, 56)
      type(['11', '14', '17', '42', '0'][i], 184, y + 23, 25, ink, 58, 2)
      line(iron, 2, 99, y + 21, 125, y + 21)
    }
    c.save()
    c.translate(106, 346)
    c.rotate(-0.28)
    disc(0, 0, 52, '#ae2447ce', 6)
    disc(0, 0, 43, '#a11b49ad', 2)
    type('Ⅱ', 0, 1, 44, '#b82246c3', 57)
    for (let i = 0; i < 8; i++) disc(Math.cos(i * 0.786) * 35, Math.sin(i * 0.786) * 35, 3, '#b82246c3')
    c.restore()
    for (let i = 0; i < 49; i++) rect(28 + i * 4.2, 414, rand() * 3.2 + 0.65, 47, ink)
    type('8 9 9 0 0 0 7', 128, 481, 15, coal, 186, 2)
  })
  function framed(t: Tile, picture?: HTMLImageElement, person?: number) {
    tile(t, (w, h) => {
      rect(0, 0, w, h, gradient(0, h, '#603776', '#ff4170', '#fb9a5d', ink))
      if (picture) {
        if (person !== undefined) {
          const pw = picture.naturalWidth / 3,
            ph = picture.naturalHeight / 2
          c.drawImage(picture, pw * (person % 3), ph * Math.floor(person / 3), pw, ph, 0, 0, w, h)
        } else {
          const size = picture.naturalHeight
          c.drawImage(picture, radio ? picture.naturalWidth - size : 0, 0, size, size, 0, 0, w, h)
        }
      } else {
        disc(w * 0.57, h * 0.43, w * 0.34, gold)
        for (let j = 0; j < 12; j++) rect(0, h * (0.27 + j * 0.042), w, h * 0.014, '#aa3062')
        for (let j = 0; j < 46; j++) rect((w * j) / 45, h * (0.58 + rand() * 0.28), w * 0.029, h * 0.42, ink)
      }
      if (t === print.cover) {
        rect(0, 329, w, 188, gradient(329, 188, '#150c2400', '#150c24ef'))
        type(radio ? '89.9' : 'SOL', 239, 440, 113, red, 441, 1)
        type(radio ? '89.9' : 'SOL', 234, 434, 113, cream, 441, 1)
        scan(w, h, 5)
      }
    })
  }
  tile(print.emblem, (w, h) => {
    rect(0, 0, w, h, gradient(0, 512, ink, radio ? '#2a2252' : '#921d32', ink))
    disc(256, 256, 217, gold, 6)
    disc(256, 256, 203, cream, 2)
    if (radio) {
      for (let i = 0; i < 18; i++)
        rect(
          65 + i * 22,
          237 - Math.sin(i * 0.516) ** 2 * 117,
          13,
          28 + Math.sin(i * 0.516) ** 2 * 234,
          i % 3 ? cyan : pink
        )
      disc(256, 244, 154, ink)
      disc(256, 244, 143, pink, 6)
      type('◉', 256, 240, 172, cream, 247)
      type('0 7', 256, 417, 34, cream, 91, 2)
    } else {
      // The porcelain cat on the old shop's seal.
      path(cream, 105, 117, 193, 166, 320, 166, 414, 117, 382, 343, 269, 404, 138, 344)
      disc(256, 267, 139, ivory)
      disc(256, 189, 33, gold)
      for (const x of [198, 317]) line(ink, 12, x - 26, 260, x, 244, x + 26, 260)
      path(red, 233, 281, 284, 281, 256, 302)
      line(ink, 8, 207, 306, 224, 320, 256, 303, 281, 320, 307, 306)
      for (let j = 0; j < 3; j++)
        for (const d of [-1, 1]) line(coal, 4, 256 + d * 95, 287 + j * 13, 256 + d * 155, 275 + j * 23)
    }
    scratch(w, h, 520)
  })
  tile(print.library, (w, h) => {
    rect(0, 0, w, h, ink)
    if (radio) {
      for (let j = 0; j < 2; j++) {
        const y = 8 + j * 252
        for (let x = 8; x < 501;) {
          const span = rand() * 11 + 5,
            hh = 189 + rand() * 43
          const color = [coal, grey, gold, '#854359', '#c4b598', '#307886', '#633333'][Math.floor(rand() * 7)]
          rect(x, y + 231 - hh, span, hh, color)
          rect(x + 1, y + 247 - hh, span - 3, rand() * 73 + 17, ink)
          for (let i = 0; i < 5; i++) rect(x + 2, 166 + i * 9 + y, span - 4, 2, cream)
          rect(x + 1, 216 + y, span - 2, 9, rand() > 0.5 ? red : cyan)
          x += span + 1
        }
        rect(3, y + 230, 506, 16, iron)
        rect(2, y + 230, 507, 3, grey)
      }
    } else {
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 5; i++) {
          const x = 22 + i * 101,
            y = 6 + j * 166
          const color = [red, cyan, '#cc8042', '#77d475', '#ed739d'][i]
          rect(x, y + 17, 75, 129, gradient(y + 17, 129, '#7c4456', color, '#322239'))
          rect(x + 3, y + 21, 69, 13, cream)
          rect(x + 3, y + 128, 69, 8, coal)
          disc(x + 37, y + 81, 27, cream)
          type(['★', '+', '7', '◉', '89'][i], x + 37, y + 83, 29, coal, 49, 1)
          rect(x - 12, y + 148, 100, 10, iron)
          rect(x - 12, y + 148, 100, 3, cream)
        }
    }
  })
  tile(print.notices, (w, h) => {
    rect(0, 0, w, h, '#814b38')
    for (let i = 0; i < 22; i++) {
      c.save()
      const x = rand() * 348 + 79,
        y = rand() * 330 + 83
      c.translate(x, y)
      c.rotate(rand() * 0.7 - 0.35)
      const fill = [cream, '#d7a07c', '#ee7991', '#dbbd8a', '#91b8bd'][i % 5]
      rect(-67, -79, 139, 176, '#190e286e')
      rect(-71, -86, 139, 177, fill)
      type(['89.9', '07', '✦', '+', '☾'][i % 5], 0, -35, 62, coal, 113, 1)
      for (let j = 0; j < 7; j++) rect(-52, 4 + j * 10, 44 + rand() * 67, 4, j % 3 ? coal : '#9c3332')
      disc(0, -77, 6, i % 2 ? red : ink)
      c.restore()
    }
  })
  // The studio uses the diner's receipt slot for two old prints.
  if (radio) {
    tile(print.umbrella, (w, h) => {
      rect(0, 0, w, h, gradient(0, h, '#201f52', '#db5291', '#ffc680', '#33658d', '#112b46'))
      disc(74, 108, 32, cream)
      for (let i = 0; i < 200; i++)
        rect(rand() * 256, 143 + rand() * 112, rand() * 35, rand() * 3, i % 4 ? '#2696b6' : '#ffc390')
      path(coal, 0, 221, 256, 202, 256, 256, 0, 256)
      line(cream, 6, 145, 54, 149, 201, 146, 209, 139, 209, 134, 204)
      path(
        ink,
        48,
        125,
        69,
        92,
        109,
        66,
        143,
        57,
        185,
        69,
        221,
        87,
        244,
        117,
        211,
        113,
        179,
        128,
        145,
        118,
        112,
        130,
        81,
        119
      )
      path(red, 48, 119, 70, 91, 143, 57, 113, 84, 86, 111)
      path('#fb7070', 85, 111, 113, 84, 143, 57, 161, 78, 176, 118, 144, 111, 112, 121)
      path(red, 176, 118, 161, 78, 143, 57, 186, 74, 222, 92, 243, 111, 211, 106)
      for (let i = 0; i < 65; i++) {
        const x = rand() * 256,
          y = rand() * 256
        line('#ecdfcc72', 1, x, y, x - 9, y + 22)
      }
    })
    tile(print.cups, (w, h) => {
      rect(0, 0, w, h, gradient(0, h, '#434255', '#7e7c91', '#414253'))
      path('#353343', 0, 166, 256, 124, 256, 256, 0, 256)
      for (const side of [-1, 1]) {
        const x = 127 + side * 54,
          y = 130 - side * 21
        disc(x + side * 35, y, 19, '#cdcad2', 9)
        path('#c2b9ba', x - 34, y - 23, x + 34, y - 23, x + 23, y + 39, x - 25, y + 39)
        disc(x, y - 23, 33, '#f3ded6')
        disc(x, y - 23, 26, side === 1 ? '#432737' : '#b28a80')
        line('#c5becc', 4, x, y - 46, x - 5, y - 59, x + 4, y - 67, x, y - 81)
      }
      rect(0, 0, w, h, '#9b95ad54')
    })
  }
  framed(print.cover)
  for (const t of print.photos) framed(t)
  tile([0, 32, 32, 480], () => {
    for (let i = 0; i < 3; i++) {
      c.save()
      c.translate(16, i * 160 + 80)
      c.rotate(-Math.PI * 0.5)
      rect(-80, -16, 160, 32, i === 1 ? '#ffc18a' : '#ffe6b4')
      type(['Ⅰ   11', 'Ⅱ   14', 'Ⅲ   17'][i], 0, 1, 25, ink, 143, 2)
      c.restore()
    }
  })
  if (id === 1 || id === 8) venuePrint(c, id === 8, grain)
  const map = new CanvasTexture(sheet)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  let disposed = false
  map.addEventListener('dispose', () => {
    disposed = true
  })
  async function load(name: string) {
    const image = new Image()
    image.src = '/dead-air/art/' + name + '.webp'
    try {
      await image.decode()
      return image
    } catch {
      return undefined
    }
  }
  void Promise.all([load('crew'), load(id === 8 ? 'date0' : radio ? 'cover' : 'date4')]).then(([cast, cover]) => {
    if (disposed) return
    if (cover && id !== 1) framed(print.cover, cover)
    if (cast) print.photos.forEach((t, i) => framed(t, cast, [0, 1, 2, 5][i]))
    map.needsUpdate = true
  })
  return map
}
