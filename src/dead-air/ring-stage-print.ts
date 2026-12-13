import * as T from 'three'
import { rng } from './engine'

// All light boxes, painted metal, windows and faded film posters occupy
// one atlas. Graphics carry venue names, call signs and pictograms only.
export function press(duel: boolean, low: boolean) {
  const c = document.createElement('canvas'),
    rand = rng(3119)
  c.width = c.height = low ? 1024 : 2048
  const g = c.getContext('2d')!
  if (low) g.scale(0.5, 0.5)
  const ink = '#110b23',
    purple = '#2c1941',
    blue = '#5fbbfc',
    pink = '#ff2482',
    rust = '#a44546',
    amber = '#ff8b38',
    gold = '#ffcf70',
    milk = '#fff2ca',
    ice = '#5af1ef',
    shadow = '#090822',
    steel = '#663f65'
  const stamp = (id: number, draw: () => void) => {
    g.save()
    g.translate((id % 4) * 512, Math.floor(id / 4) * 512)
    g.beginPath()
    g.rect(0, 0, 512, 512)
    g.clip()
    draw()
    g.restore()
  }
  type Color = string | CanvasGradient
  const box = (x: number, y: number, w: number, h: number, p: Color) => {
    g.fillStyle = p
    g.fillRect(x, y, w, h)
  }
  const curve = (x: number, y: number, r: number, p: Color) => {
    g.fillStyle = p
    g.beginPath()
    g.arc(x, y, r, 0, Math.PI * 2)
    g.fill()
  }
  const draw = (pts: number[]) => {
    g.beginPath()
    for (let i = 0; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1])
  }
  const shape = (p: Color, ...pts: number[]) => {
    draw(pts)
    g.fillStyle = p
    g.fill()
  }
  const line = (w: number, p: Color, ...pts: number[]) => {
    draw(pts)
    g.lineWidth = w
    g.strokeStyle = p
    g.lineJoin = g.lineCap = 'round'
    g.stroke()
  }
  const fade = (a: number, b: number, ...inks: string[]) => {
    const f = g.createLinearGradient(0, a, 0, b)
    inks.forEach((v, i) => f.addColorStop(i / (inks.length - 1), v))
    return f
  }
  const label = (title: string, x: number, y: number, h: number, w: number, p: Color, italic = false) => {
    g.font = (italic ? 'italic ' : '') + '900 ' + h + 'px "Russo One", "Arial Black", sans-serif'
    g.textBaseline = 'middle'
    g.textAlign = 'center'
    g.fillStyle = p
    g.fillText(title, x, y, w)
  }
  function scar(n: number) {
    for (let i = 0; i < n; i++) {
      const x = rand() * 512,
        y = rand() * 512,
        r = rand() ** 3 * 37 + 1
      shape(
        i % 3 ? '#1f102654' : '#ffa46735',
        x,
        y,
        x - r * 0.28,
        y + 1,
        x + r,
        y + rand() * 2.2,
        x + r * 0.23,
        y - 1.6
      )
    }
  }
  stamp(0, () => box(0, 0, 512, 512, 'white'))
  for (let id = 1; id <= 2; id++)
    stamp(id, () => {
      const palette =
        id === 1 ? [pink, amber, '#ff7383', gold, blue, '#2ea0cb'] : [ice, blue, '#7977fc', ice, gold, '#e34baa']
      const hot = id === 1 ? pink : ice
      box(0, 0, 512, 512, fade(0, 512, id === 1 ? '#402245' : '#25214c', ink, shadow))
      const rows = id === 1 ? 28 : 20,
        cols = id === 1 ? 12 : 10
      for (let j = 0; j < rows; j++) {
        const h = 512 / rows,
          y = j * h
        box(0, y + h - 4, 512, 4, id === 1 ? '#5c3157' : '#333069')
        for (let i = 0; i < cols; i++) {
          const w = 512 / cols,
            x = i * w
          box(x + 3, y + 1, w - 5, h - 7, rand() < 0.52 ? '#1b1333' : '#090822')
          if (rand() < 0.271) {
            const tint = palette[Math.floor(rand() * palette.length)]
            box(x + 3, y + 2, w - 5, h * 0.404, tint)
            box(x + 3, y + 2, w - 5, h * 0.411, rand() > 0.372 ? '#1c124075' : '#21103319')
            box(x + 4, y + h * 0.606, w - 9, 1, tint)
            if (rand() > 0.641) box(x + 14, y + 3, 5, h * 0.427, ink)
          }
        }
      }
      for (let j = 0; j < 3; j++) {
        const x = rand() * 512
        box(x, 0, 12, 512, shadow)
        box(x, 0, 2, 512, '#653571')
      }
      box(id === 1 ? 4 : 479, 0, 7, 512, hot)
      if (id === 1) {
        box(22, 108, 89, 172, purple)
        label('89', 67, 182, 117, 73, milk)
        box(22, 113, 89, 7, hot)
        box(22, 263, 89, 11, hot)
      }
    })
  stamp(3, () => {
    const fog = g.createRadialGradient(256, 256, 0, 256, 256, 254)
    fog.addColorStop(0, '#ffffff')
    fog.addColorStop(0.21, '#b3b3b3')
    fog.addColorStop(0.551, '#505050')
    fog.addColorStop(1, '#000')
    box(0, 0, 512, 512, fog)
  })
  stamp(4, () => {
    box(0, 0, 512, 512, fade(0, 512, '#581646', ink, '#301238'))
    for (let i = 0; i < 12; i++) {
      const x = 19 + i * 44
      shape('#dd286342', x, 0, x + 14, 0, x - 45, 512, x - 61, 512)
    }
    for (const d of [-1, 1])
      for (let i = 0; i < 13; i++) {
        const h = 22 + Math.sin(i * 0.48) ** 2 * 57
        box(243 + d * (104 + i * 9), 103 - h * 0.5, 5, h, i % 2 ? pink : milk)
        box(247 + d * (111 + i * 9), 383 - h * 0.5, 5, h, i % 2 ? ice : blue)
      }
    label('A U R O R A', 253, 79, 61, 191, gold)
    label('89.9', 246, 249, 258, 429, pink, true)
    label('89.9', 238, 235, 258, 429, milk, true)
    label('M H z', 249, 384, 87, 174, ice, true)
    for (let i = 0; i < 25; i++) box(13 + i * 19.4, 465, 13, 13, i % 4 ? pink : milk)
    for (const y of [16, 423]) box(17, y, 478, 6, y === 16 ? pink : ice)
    scar(205)
  })
  stamp(5, () => {
    box(0, 0, 512, 512, fade(0, 512, '#5d2043', ink, '#601637'))
    for (let i = 0; i < 6; i++) box(0, 49 + i * 78, 512, 4, '#300d28')
    for (let i = 0; i < 19; i++) for (const y of [58, 454]) curve(20 + i * 26.25, y, 6, i % 2 ? gold : milk)
    for (const y of [22, 92, 419, 487]) box(11, y, 490, 7, pink)
    label('AURORA', 248, 279, 362, 469, pink, true)
    label('AURORA', 246, 247, 362, 469, amber, true)
    label('AURORA', 243, 234, 362, 469, milk, true)
    scar(159)
  })
  function film(i: number, cast?: HTMLImageElement) {
    stamp(i, () => {
      const dark = i === 7
      box(0, 0, 512, 512, fade(0, 512, ink, dark ? '#3ca2cb' : pink, amber))
      curve(248, 216, 197, fade(49, 391, milk, amber, pink))
      for (let j = 0; j < 8; j++) box(14, 167 + j * 23, 472, 5 + j, ink)
      if (cast) {
        const w = cast.naturalWidth / 3,
          h = cast.naturalHeight / 2
        g.drawImage(cast, w * (dark ? 1 : 2), dark ? h : 0, w, h, -111, 0, 669, 512)
        box(0, 0, 512, 512, dark ? '#122a7066' : '#bb0b3d42')
      }
      for (let j = 0; j < 18; j++) {
        const h = rand() * 146
        box(j * 32, 512 - h, 34, h, ink)
        for (let l = 0; l < h * 0.056; l++) box(j * 32 + rand() * 24, 512 - rand() * h, 7, 3, j % 2 ? pink : ice)
      }
      box(0, 221, 512, 291, fade(221, 499, '#100c2700', '#1b0c1bcc', ink))
      shape(dark ? ice : gold, 21, 21, 212, 21, 177, 71, 21, 71)
      label('89.9', 92, 46, 54, 121, ink)
      for (let j = 0; j < 5; j++) box(237 + j * 44, 46, 33, 6, milk)
      label(dark ? '03' : '02', 421, 92, 146, 91, milk, true)
      shape(pink, 18, 356, 476, 322, 403, 432, 8, 449)
      label(dark ? 'GROM' : 'KIRA', 245, 375, 148, 410, ink, true)
      label(dark ? 'GROM' : 'KIRA', 238, 367, 148, 410, milk, true)
      label('A U R O R A', 255, 469, 37, 194, dark ? ice : gold)
      for (let y = 0; y < 512; y += 6) box(0, y, 512, 1, '#10072b47')
      scar(394)
    })
  }
  film(6)
  film(7)
  stamp(8, () => {
    box(0, 0, 512, 512, fade(0, 512, steel, purple, ink))
    for (const y of [0, 398]) {
      box(0, y, 512, 114, ink)
      for (let j = -1; j < 10; j++) {
        const x = j * 65
        shape(j % 3 ? amber : gold, x, y, x + 29, y, x + 1, y + 115, x - 31, y + 115)
      }
    }
    box(83, 139, 337, 221, ink)
    box(95, 150, 315, 199, purple)
    label('03', 246, 239, 237, 301, milk, true)
    for (const x of [51, 453])
      for (const y of [179, 319]) {
        curve(x, y, 15, ink)
        curve(x, y - 4, 9, steel)
      }
    scar(1251)
  })
  stamp(9, () => {
    box(0, 0, 512, 512, fade(0, 512, '#694569', purple, steel))
    for (let i = 0; i < 13; i++) {
      const y = 22 + i * 36
      box(17, y, 478, 32, ink)
      box(15, y, 483, 7, '#99627b')
      box(16, y + 7, 480, 12, '#41203e')
      if (i % 4 === 0) box(23, y + 23, 464, 3, rust)
    }
    for (const x of [136, 369]) box(x, 0, 9, 512, '#291436')
    scar(793)
  })
  stamp(10, () => {
    box(0, 0, 512, 512, ink)
    curve(256, 256, 239, steel)
    curve(256, 256, 225, shadow)
    for (let i = 0; i < 32; i++) {
      g.save()
      g.translate(256, 256)
      g.rotate(i * 0.19635)
      line(i % 4 ? 3 : 8, purple, 0, 0, 0, 224)
      if (i % 4 === 0) line(3, '#83516d', 0, 122, 0, 213)
      g.restore()
    }
    for (let i = 0; i < 7; i++) {
      g.lineWidth = 7
      g.strokeStyle = i > 4 ? steel : purple
      g.beginPath()
      g.arc(256, 256, 40 + i * 28, 0, Math.PI * 2)
      g.stroke()
    }
    curve(256, 256, 34, steel)
    curve(256, 256, 24, ink)
  })
  stamp(11, () => {
    // Hand-painted ramen sign. Separate porcelain and steam outlines
    // survive the bloom in the low-resolution arcade frame.
    box(0, 0, 512, 512, fade(0, 512, '#120d29', '#371243', '#1c112a'))
    curve(249, 231, 189, pink)
    curve(249, 231, 180, ink)
    curve(249, 223, 136, fade(77, 358, gold, amber, pink))
    for (let j = 0; j < 6; j++) box(90, 158 + j * 16, 321, 7 + j, ink)
    line(13, ice, 263, 233, 419, 63)
    line(13, ice, 283, 242, 476, 122)
    shape(milk, 64, 243, 442, 243, 393, 326, 329, 369, 320, 403, 180, 403, 167, 369, 111, 326)
    shape(pink, 92, 264, 418, 264, 386, 315, 312, 359, 176, 359, 114, 304)
    line(14, gold, 81, 238, 431, 238)
    for (let j = 0; j < 3; j++) {
      const x = 169 + 52 * j
      line(12, milk, x, 218, x - 11, 194, x + 6, 161, x - 4, 134)
    }
    label('S  O  L', 248, 452, 66, 201, milk)
    box(17, 451, 101, 6, ice)
    box(391, 451, 101, 6, ice)
    scar(311)
  })
  stamp(12, () => {
    box(0, 0, 512, 512, fade(0, 512, ink, '#40274b', '#573650', '#301b37', ink))
    for (let j = 0; j < 25; j++) {
      box(0, j * 20, 512, 6, ink)
      box(0, j * 20 + 7, 512, 2, steel)
    }
    for (let i = 0; i < 16; i++) {
      const x = rand() * 501,
        y = rand() * 316
      box(x, y, 1 + rand() * 5, rand() * 124, '#1c113446')
    }
    line(
      24,
      '#171131',
      72,
      328,
      113,
      143,
      161,
      311,
      130,
      248,
      81,
      241,
      266,
      207,
      167,
      292,
      247,
      276,
      269,
      138,
      292,
      304,
      339,
      124,
      449,
      161,
      308,
      216,
      435,
      307
    )
    line(
      14,
      '#905076',
      67,
      322,
      108,
      137,
      156,
      305,
      125,
      242,
      76,
      235,
      261,
      201,
      162,
      286,
      242,
      270,
      264,
      132,
      287,
      298,
      334,
      118,
      444,
      155,
      303,
      210,
      430,
      301
    )
    line(6, '#cf7687', 113, 140, 151, 284, 114, 240, 94, 237, 189, 213)
    line(10, '#724367', 41, 367, 366, 282, 179, 379, 446, 334)
    scar(1582)
  })
  stamp(13, () => {
    box(0, 0, 512, 512, fade(0, 512, '#49132a', '#b62942', '#87213f'))
    for (let i = 0; i < 12; i++) box(i * 43, 0, 17, 512, '#3c0d2917')
    curve(261, 226, 151, milk)
    curve(263, 213, 128, '#9b2539')
    for (let i = 0; i < 4; i++) {
      const y = 136 + i * 41
      line(18, milk, 137, y + 21, 216, y - 4, 282, y + 23, 371, y - 1)
    }
    for (let i = 0; i < 2; i++) box(17, 418 + i * 27, 478, 8, gold)
    scar(377)
  })
  stamp(14, () => {
    g.clearRect(0, 0, 512, 512)
    for (let i = -9; i < 18; i++) {
      const x = i * 64
      line(4, ink, x, 0, x + 386, 512)
      line(4, ink, x, 0, x - 386, 512)
      line(1.7, '#827389', x + 2, 0, x + 388, 512)
    }
  })
  stamp(15, () => {
    box(0, 0, 512, 512, 'black')
    for (let i = 0; i < 256; i++) {
      const a = 1 - (i / 256) ** 1.37
      const shade = Math.round(a ** 0.62 * 255)
      const glow = fade(0, 512, '#000', '#' + shade.toString(16).padStart(2, '0').repeat(3))
      for (const x of [256 + i, 255 - i]) box(x, 0, 1.1, 512, glow)
    }
  })
  const map = new T.CanvasTexture(c)
  let live = true
  map.addEventListener('dispose', () => {
    live = false
  })
  if (!duel) {
    const cast = new Image()
    cast.src = '/dead-air/art/crew.webp'
    void cast
      .decode()
      .then(() => {
        if (!live) return
        film(6, cast)
        film(7, cast)
        map.needsUpdate = true
      })
      .catch(() => {})
  }
  return map
}
