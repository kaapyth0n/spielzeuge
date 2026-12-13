import { rng } from './engine'
import type { Tile } from './room-kit'

// Reuse the slots occupied by the studio map, cookery labels and vinyl.
// Nothing here is loaded at runtime from outside the game.
export const placard = {
  idle: [1536, 1024, 512, 512],
  name: [0, 512, 1024, 256],
  wide: [1024, 512, 1024, 512],
  portrait: [0, 1024, 768, 512],
  number: [768, 1024, 512, 256],
  ticket: [1280, 1024, 256, 512],
  flare: [0, 1536, 512, 512],
  taxi: [512, 1536, 512, 256],
  radio: [512, 1792, 512, 256],
} as const satisfies Record<string, Tile>
export function venuePrint(c: CanvasRenderingContext2D, garage: boolean, grain: CanvasPattern) {
  const r = rng(1417)
  type Color = string | CanvasGradient
  const ink = '#110f2b',
    navy = '#1b1b47',
    plum = '#4b255e',
    warm = '#ffbe71',
    pink = '#ff386b',
    cyan = '#59fff3',
    cream = '#fff0c2'
  function fill(x: number, y: number, w: number, h: number, col: Color) {
    c.fillStyle = col
    c.fillRect(x, y, w, h)
  }
  function outline(col: Color, size: number, ...p: number[]) {
    c.strokeStyle = col
    c.lineWidth = size
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.beginPath()
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
    c.stroke()
  }
  function polygon(col: Color, ...p: number[]) {
    c.fillStyle = col
    c.beginPath()
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1])
    c.fill()
  }
  function shape(col: Color, path: string) {
    c.fillStyle = col
    c.fill(new Path2D(path))
  }
  function disc(x: number, y: number, r: number, col: Color, size = 0) {
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    if (size) {
      c.strokeStyle = col
      c.lineWidth = size
      c.stroke()
    } else {
      c.fillStyle = col
      c.fill()
    }
  }
  function gradient(h: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, 0, 0, h)
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    return g
  }
  function type(
    str: string,
    x: number,
    y: number,
    px: number,
    col: Color,
    maxW: number,
    italic = false,
    mono = false
  ) {
    c.font =
      (italic ? 'italic ' : '') + '900 ' + px + 'px ' + (mono ? 'monospace' : '"Russo One", Arial, sans-serif')
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = col
    c.fillText(str, x, y, maxW)
  }
  function clip([x, y, w, h]: Tile, fn: (w: number, h: number) => void) {
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    fn(w, h)
    c.fillStyle = grain
    c.fillRect(0, 0, w, h)
    c.restore()
  }
  function halo(x: number, y: number, d: number, col: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, d)
    g.addColorStop(0, col)
    g.addColorStop(1, col.slice(0, 7) + '00')
    fill(x - d, y - d, d * 2, d * 2, g)
  }
  const gleam = (x: number, y: number, a: number) => {
    polygon(
      cream,
      x - a,
      y,
      x - a * 0.13,
      y - 1,
      x,
      y - a * 0.74,
      x + 2,
      y - 2,
      x + a,
      y,
      x + 1,
      y + 1,
      x,
      y + a * 0.76,
      x - 1,
      y + 1
    )
  }
  function skyline(y: number, height: number, color: string, w = 1024, bright = cyan) {
    for (let i = 0; i < w;) {
      const b = 7 + Math.floor(r() * 42),
        h = 19 + Math.floor(r() ** 2 * height)
      fill(i, y - h, b, h, color)
      if (r() < 0.64) {
        fill(i + b * 0.28, y - h - 8, b * 0.64, 10, color)
        fill(i + b * 0.6, y - h - 26, 1.7, 30, color)
        disc(i + b * 0.6, y - h - 26, 2, pink)
      }
      for (let p = 0; p < 4; p++) fill(i + b * 0.2, y - r() * h, b * r() * 0.7, 2.1, r() < 0.54 ? warm : bright)
      if (r() < 0.24) fill(i, y - h, 2, h * 0.85, bright)
      i += b
    }
  }
  function title(w: number, h: number, garage: boolean) {
    fill(0, 0, w, h, gradient(h, ink, garage ? '#293569' : plum, ink))
    for (let i = 0; i < 5; i++) {
      const x = i * 52 + 12
      for (const a of [x, w - x - 46]) polygon(i % 2 ? pink : cyan, a, 66, a + 29, 66, a - 31, 192, a - 60, 192)
    }
    for (const y of [26, h - 31]) fill(24, y, w - 48, 5, garage ? cyan : warm)
    const name = garage ? 'VEGA' : 'AURORA'
    c.shadowBlur = 23
    c.shadowColor = garage ? '#ff3656' : '#ff922c'
    type(name, 527, 137, 174, pink, 574, true)
    c.shadowBlur = 0
    type(name, 514, 121, 174, gradient(225, cyan, cream, '#fefaff', '#be71fd'), 574, true)
    for (const x of [241, 782]) gleam(x, 53, 34)
  }
  clip(placard.name, (w, h) => title(w, h, garage))
  clip(placard.number, (w, h) => {
    fill(0, 0, w, h, gradient(h, '#e1ae6c', '#fff0bc', '#d19769'))
    fill(26, 0, 16, h, ink)
    fill(44, 0, 3, h, pink)
    fill(w - 47, 0, 3, h, pink)
    fill(w - 42, 0, 16, h, ink)
    type('B14', 256, 135, 187, ink, 329, true)
    for (let i = 0; i < 15; i++) for (const x of [12, w - 12]) disc(x, i * 19 + 5, 4, ink)
  })
  clip(placard.ticket, (w, h) => {
    fill(0, 0, w, h, gradient(h, '#f1cb85', '#f8e3bf', '#e49172'))
    type('B14', 124, 53, 74, ink, 202, true)
    for (let j = 0; j < 13; j++) {
      fill(12, 104 + j * 16, w - 24, 1.5, navy)
      fill(12, 108 + j * 16, r() * 55 + 30, 5, '#35253b99')
      if (j % 3) fill(112, 108 + j * 16, r() * 92 + 22, 5, '#35253bc4')
    }
    for (let k = 0; k < 4; k++) fill(12 + k * 78, 104, 1, 190, navy)
    disc(189, 276, 53, '#bf3249ab', 6)
    disc(189, 276, 47, '#bf3249ab', 2)
    c.save()
    c.translate(189, 276)
    c.rotate(-0.53)
    type('89', 0, 2, 54, '#bf3249ab', 82)
    c.restore()
    for (let x = 0; x < w; x += 8) fill(x, 342, 4, 2, plum)
    type(garage ? '4_7' : '_1_', 128, 408, 106, ink, 224, false, true)
    for (let i = 16; i < w - 17; i += 7) fill(i, 470, 2 + r() * 4, 21, navy)
  })
  clip(placard.taxi, (w, h) => {
    fill(0, 0, w, h, '#ffb932')
    for (let i = 0; i < 15; i++)
      for (let j = 0; j < 2; j++)
        for (const y of [0, h - 50]) if ((i + j) % 2) fill(i * 34.2, y + j * 25, 34.4, 25.1, ink)
    type('TAXI', w / 2, 126, 150, ink, w - 68)
  })
  clip(placard.radio, (w, h) => {
    fill(0, 0, w, h, navy)
    for (let i = 0; i < 3; i++) {
      const x = 42 + i * 157
      fill(x, 19, 116, h - 38, ink)
      type('147'[i], x + 58, 128, 154, cream, 93, false, true)
      fill(x + 17, 205, 83, 4, cyan)
    }
  })
  clip(placard.flare, (w, h) => {
    fill(0, 0, w, h, gradient(h, '#12162f', '#4e164e', ink))
    const col = garage ? cyan : warm
    disc(256, 256, 224, col, 3)
    disc(256, 256, 213, col, 7)
    for (let i = 0; i < 120; i++) {
      c.save()
      c.translate(w / 2, h / 2)
      c.rotate((i * Math.PI) / 60)
      fill(-1.6, -212, 3.2, i % 5 ? 7 : 24, i % 5 ? cream : pink)
      c.restore()
    }
    disc(256, 256, 172, pink, 5)
    type(garage ? 'V8' : '35', 256, 253, 177, cream, 263, true)
    type(garage ? '1 9 8 9' : 'M M', 252, 360, 35, col, 155)
  })
  clip(placard.wide, (w, h) => {
    fill(0, 0, w, h, gradient(h, '#250e54', '#74214f', '#ff6b52', '#ffaf68', '#674167'))
    halo(599, 226, 344, '#ff954ba2')
    disc(599, 226, 173, gradient(372, cream, '#ffe999', '#ff5e3a', '#ff132d'))
    for (let i = 0; i < 11; i++) fill(416, 200 + i * 16, 356, i * 0.79, '#e24b50')
    for (let i = 0; i < 140; i++)
      fill(r() * w, r() * 263, 1 + Math.pow(r(), 4) * 105, 1 + r() * 3, r() < 0.6 ? '#150d3b33' : '#ffe6b966')
    skyline(317, 149, '#903058', w, '#ff9165')
    skyline(349, 106, '#431948', w)
    fill(0, 343, w, 169, '#321a4e')
    for (let i = 0; i < 2870; i++) {
      const x = r() * w,
        y = r() ** 1.8 * 164 + 344
      fill(
        x,
        y,
        1 + r() ** 3 * 56,
        r() * 2.2 + 0.65,
        Math.abs(x - 571) < r() * 275 ? (r() < 0.57 ? '#ff765a' : '#ffe097') : r() < 0.5 ? '#5c3279' : '#c54672'
      )
    }
    if (!garage) {
      // The white ferry, captured from the breakwater before the surge.
      for (const x of [36, 863]) {
        fill(x, 179, 9, 175, ink)
        fill(x + 60, 179, 8, 175, ink)
        outline(ink, 10, x - 14, 189, x + 83, 189)
        outline(ink, 4, x, 206, x + 64, 261, x, 318)
        outline(ink, 5, x + 31, 189, x + 57, 60, x + 65, 187)
        disc(x + 58, 60, 4, pink)
      }
      polygon(ink, 198, 308, 778, 308, 876, 276, 852, 337, 780, 384, 252, 384)
      polygon(cream, 198, 308, 776, 308, 876, 276, 854, 316, 775, 355, 231, 355)
      for (let i = 0; i < 4; i++) {
        const left = 240 + i * 61,
          span = 503 - i * 81
        fill(left, 275 - i * 32, span, 33, cream)
        fill(left + 2, 277 - i * 32, span - 4, 5, '#d53e50')
        for (let j = 7; j < span - 16; j += 22)
          fill(left + j, 286 - i * 32, 16, 14, i === 3 ? ink : j % 3 ? '#1f355a' : '#ff8b38')
      }
      fill(517, 91, 5, 94, ink)
      fill(488, 107, 55, 4, ink)
      polygon(pink, 521, 93, 562, 104, 521, 112)
      fill(369, 149, 44, 57, ink)
      fill(369, 163, 44, 13, pink)
      outline(ink, 3, 382, 209, 518, 103, 781, 308)
      for (let i = 0; i < 16; i++) disc(332 + 24 * i, 335, 5, ink)
      type('07', 772, 329, 25, ink, 52)
      for (const x of [376, 517, 777]) gleam(x, x === 376 ? 146 : x === 517 ? 91 : 306, 23)
      for (let i = 0; i < 25; i++) {
        const x = r() * w,
          y = 38 + r() * 121
        outline(navy, 1.9, x - 8, y, x, y + 5, x + 6, y - 2)
      }
      for (let i = 0; i < 100; i++)
        fill(188 + r() * 650, 376 + r() * 51, r() * 54, r() * 4.6, r() < 0.3 ? cream : '#ff9254')
    } else {
      polygon(ink, 0, 364, w, 334, w, h, 0, h)
      for (let i = 0; i < 4; i++)
        polygon(i % 2 ? cyan : pink, 0, 406 + i * 22, w, 345 + i * 37, w, 353 + i * 37, 0, 409 + i * 22)
      type('0 8', 245, 195, 299, cream, 374, true)
      type('V E G A', 704, 382, 100, cream, 406, true)
    }
  })
  if (!garage)
    clip(placard.idle, (w, h) => {
      c.scale(0.5, 1)
      fill(0, 0, w * 2, h, gradient(h, '#10123b', '#463989', '#d85374', '#652755', ink))
      for (let j = 0; j < 351; j++) disc(r() * 1024, r() * 273, r() * 1.7 + 0.3, j % 3 ? cream : cyan)
      halo(517, 235, 329, '#ffb4579b')
      disc(517, 235, 165, gradient(396, '#fffada', '#ffbd5b', '#ff554b'))
      for (let i = 0; i < 10; i++) fill(341, 211 + i * 16, 358, 0.9 * i + 1.6, '#a34565')
      for (let i = 0; i < 27; i++) fill(r() * 960, 137 + r() * 202, r() * 143 + 27, r() * 4 + 1, '#fff8dd44')
      skyline(376, 135, '#492353')
      skyline(394, 97, '#221838')
      fill(0, 394, 1024, 119, ink)
      for (let i = 0; i < 1360; i++) {
        const x = r() * 1024
        fill(x, 393 + r() * 119, r() * 41 + 1, r() * 2.9, Math.abs(x - 539) < r() * 212 ? warm : i % 2 ? pink : cyan)
      }
      for (const x of [156, 812]) {
        fill(x, 123, 14, 280, ink)
        fill(x + 34, 137, 13, 263, ink)
        fill(x - 7, 161, 63, 12, ink)
        fill(x - 7, 184, 63, 12, ink)
        disc(x + 7, 123, 5, pink)
      }
      for (let j = 0; j < 3; j++) {
        const a = j * 7
        c.lineWidth = j ? 2 : 6
        c.beginPath()
        c.moveTo(-14, a + 224)
        c.quadraticCurveTo(49, 245 + a, 156, 139 + a)
        c.quadraticCurveTo(481, 420 + a, 811, 139 + a)
        c.quadraticCurveTo(1001, 266 + a, 1061, 232 + a)
        c.strokeStyle = ink
        c.stroke()
      }
      fill(0, 313, 1024, 17, ink)
      fill(0, 314, 1024, 2, pink)
      for (let j = 0; j < 44; j++) {
        const a = j * 24
        fill(a, 304, 1.7, 11, ink)
        if (j % 2) disc(a, 303, 2.7, warm)
      }
      for (const x of [243, 323, 679, 762]) gleam(x, 306, 13)
      type('A U R O R A', 514, 163, 61, '#44143f', 294)
    })
  clip(placard.portrait, (w, h) => {
    fill(0, 0, w, h, gradient(h, navy, '#633564', '#ca5255', warm))
    for (let i = 0; i < 140; i++) fill(r() * w, r() * h, r() * 96 + 2, r() * 3, '#e9dfb53b')
    disc(277, 240, 226, '#ffcf84')
    disc(277, 240, 238, cream, 4)
    skyline(465, 142, '#381e4c', w)
    if (garage) {
      type('V', w / 2, 274, 410, cream, 500, true)
    } else {
      // Marta. An old hand-coloured still from the ferry terminal.
      shape(
        ink,
        'M-40 530 Q6 389 148 353 L192 265 Q134 260 111 289 Q123 235 167 207 Q135 203 103 237 Q98 183 142 154 Q105 166 75 188 Q96 104 167 101 Q153 74 119 74 Q182 42 204 60 Q234 -4 362 37 Q450 58 464 158 Q500 180 476 227 L449 211 L448 292 L368 348 L333 530 Z'
      )
      shape('#feab73', 'M201 419 L236 240 L338 271 L368 418Z')
      shape('#d35656', 'M239 269 L343 309 L342 389 L221 366Z')
      shape(
        '#ffe2b2',
        'M244 257 Q216 276 206 244 Q205 204 244 222 L273 136 L397 117 L420 191 L408 233 L434 262 L409 272 L402 312 L380 351 Q313 350 245 269Z'
      )
      shape(
        '#dc6759',
        'M391 152 L370 190 L332 229 L351 210 L267 242 L300 176 M400 228 L434 261 L405 262 M218 250 Q212 216 242 239 L232 256 Z'
      )
      shape('#611f3e', 'M348 215 Q377 201 416 209 L405 219 L396 240 L388 227 L364 223Z')
      shape('#fffbd1', 'M359 217 Q388 210 403 217 L398 235 L385 235Z')
      disc(390, 225, 10, navy)
      disc(394, 221, 3.5, cream)
      outline(ink, 4, 356, 193, 385, 189, 405, 194)
      outline('#a23f4b', 4, 373, 290, 402, 289)
      shape(
        '#af3850',
        'M159 322 Q134 270 204 192 L150 220 L170 172 L98 199 Q131 139 232 109 L173 119 Q208 25 338 51 Q437 66 459 161 L417 130 L411 153 L389 113 Q387 167 279 209 L305 170 L238 226 Q173 173 159 322Z'
      )
      shape(
        '#ff6757',
        'M142 166 L234 110 L194 127 L283 78 L279 102 L368 93 L322 117 L375 122 L307 166 L326 135 L221 185 L236 152Z'
      )
      shape('#ffc282', 'M222 147 L278 107 L257 131 L321 99 L290 132 L244 149Z')
      for (let i = 0; i < 13; i++)
        outline(i % 2 ? warm : pink, 1 + r() * 2, 146 + i * 12, 154 - r() * 40, 198 + i * 15, 69 + r() * 18)
      outline('#11d4d7', 5, 320, 36, 401, 67, 449, 127)
      disc(224, 267, 9, cyan)
      disc(224, 267, 18, cream, 3)
      outline(cream, 4, 224, 276, 221, 321)
      shape(ink, 'M90 521 L218 312 L348 387 L463 434 L503 521Z')
      polygon(pink, 78, 516, 134, 354, 192, 323, 295, 382, 392, 395, 428, 451, 359, 517)
      shape('#bc1553', 'M168 339 Q276 427 426 411 L320 446 Q212 436 168 339Z')
      outline(warm, 7, 92, 471, 141, 365, 182, 335, 273, 383)
      type('B14', 610, 183, 120, cream, 221, true)
      type('0 4  ·  1 7', 613, 267, 29, cyan, 193, false, true)
      fill(520, 232, 187, 4, cream)
    }
    for (let x = 0; x < w; x += 48) for (const y of [7, h - 25]) fill(x + 4, y, 31, 16, ink)
  })
}
