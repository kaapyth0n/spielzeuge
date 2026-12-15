import { script } from './voice-lines'
import { box, clamp, path, words, dark, white, gold, blue, rose, text, type Ctx } from './street-art'
import { mark } from './street-jump-relay'
import { lightCount } from './street-jump-end'
import type { Lang } from './engine'
const brass = '#e48861',
  steel = '#56426a',
  ink = '#15132d',
  dusk = '#28234c'
const ramp = (t: number, a: number, b: number) => {
  const f = clamp((t - a) / (b - a), 0, 1)
  return f * f * (3 - 2 * f)
}

export function bar(c: Ctx, a: number, b: number, x: number, y: number, color: string, w = 1) {
  c.strokeStyle = color
  c.lineWidth = w
  c.beginPath()
  c.moveTo(a, b)
  c.lineTo(x, y)
  c.stroke()
}

export function glow(c: Ctx, x: number, y: number, col: string, r: number) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, col + 'a9')
  g.addColorStop(0.33, col + '33')
  g.addColorStop(1, col + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, 2 * r, 2 * r)
}

// Every window contains a different passenger silhouette. The wave of
// responses travels along the three floors of the submerged station.
function hall(c: Ctx, x: number, t: number, age: number, reduce: boolean, mask: number) {
  const up = ramp(age, 37, 93)
  const lit = lightCount(age)
  c.save()
  c.translate(x - 306, 129)
  box(c, dark, -2, 0, 156, 194)
  box(c, steel, 0, 2, 152, 170)
  box(c, dusk, 2, 4, 148, 162)
  for (const i of [1, 148]) {
    box(c, brass, i - 1, 4, 1, 143)
    box(c, ink, i, 6, 3, 179)
    for (let j = 12; j < 181; j += 13) box(c, steel, i, j, 3, 3)
  }
  path(c, dark, -4, 4, 14, -10, 137, -10, 156, 4)
  path(c, '#487399', 1, 1, 15, -9, 136, -9, 149, 1)
  for (let j = 0; j < 14; j++) bar(c, 17 + j * 9, -9, 12 + j * 10, 3, '#2b354d', 2)
  box(c, dark, -8, 0, 168, 7)
  box(c, age > 33 ? gold : '#995b5b', -5, 1, 162, 1)
  for (const i of [7, 125]) {
    box(c, dark, i, 7, 21, 5)
    box(c, age > 33 ? white : '#ad9094', i + 3, 8, 15, 2)
  }
  box(c, ink, 39, -13, 74, 20)
  box(c, dark, 41, -11, 70, 16)
  box(c, age > 33 ? blue : '#7b5f89', 42, -10, 15, 14)
  text(c, 'M', 49, -2, white, 12)
  if (age < 33) text(c, '07', 81, -2, '#ac8ca8', 12)
  else text(c, String(lit).padStart(2, '0') + ' / 42', 83, -2, lit === 42 ? blue : gold, 11)
  for (let i = 0; i < 42; i++) {
    const j = i % 14,
      k = Math.floor(i / 14)
    const a = 6 + j * 10,
      b = 14 + k * 27
    const on = lit > i
    const h = 7 + ((i * 17) % 3)
    const u = a + 3 + ((i * 3 + j * 5) % 4 === 0 ? 1 : 0)
    box(c, '#ad7969', a, b, 9, 22)
    box(c, on ? (i % 4 ? '#ffbf6a' : '#ffe6b1') : '#2d3657', a, b + 1, 9, 20)
    if (on) {
      box(c, white, a, b + 1, 9, 2)
      box(c, '#ff9947', a, b + 16, 9, 5)
      const phase = reduce ? 0 : Math.sin(i * 3 + t * 0.15)
      const suit = [ink, '#401739', '#232343', '#2b1c47', '#57263a'][i % 5]
      const q = (i + 2 * j) % 5
      box(c, suit, u - 1, b + h, q === 1 ? 4 : 3, q === 2 ? 3 : 4)
      path(
        c,
        suit,
        u - 1,
        b + h + 3,
        u + 1,
        b + h + 3,
        u + 3,
        b + h + 6,
        u + 3,
        b + 20,
        u - 2,
        b + 20,
        u - 2,
        b + h + 5
      )
      if (q === 3) box(c, ink, u - 2, b + h, 1, 7)
      if (q === 2 || q === 0) box(c, brass, u - 1, b + h + 4, 2, 1)
      if (i % 3 !== 0) {
        bar(c, u + 1, b + h + 6, u + 3, b + h + 4, ink, 1.3)
        bar(c, u + 3, b + h + 4, u + 3 + phase * 1.3, b + h - 1, ink, 1.3)
      }
      if (j % 4 === 0) box(c, ink, u - 2, b + h + 1, 5, 1)
      else if (j % 3 === 0) box(c, ink, u - 2, b + h + 2, 1, 4)
    }
    box(c, dark, a, b + 18, 10, 1)
    box(c, ink, a, b + 22, 10, 4)
    box(c, on ? brass : steel, a, b + 23, 9, 1)
  }
  // Rolling flood shutters pull away from the top floor first, in sync
  // with the initial burst of signal arriving from the tower.
  const bottom = 14 + Math.round(up * 82)
  if (bottom < 96) {
    box(c, dusk, 5, bottom, 141, 96 - bottom)
    for (let y = bottom + 1; y < 94; y += 5) {
      box(c, steel, 5, y, 141, 1)
      box(c, ink, 5, y + 2, 141, 1)
    }
    for (let i = 0; i < 5; i++) {
      const a = 10 + i * 31
      box(c, ink, a, bottom, 6, 96 - bottom)
      box(c, '#704f67', a, bottom, 2, 96 - bottom)
    }
    box(c, age > 37 ? gold : brass, 5, bottom, 141, 2)
  }
  for (let i = 0; i < 3; i++) {
    const a = 9 + i * 46
    box(c, dark, a, 99, 42, 93)
    box(c, steel, a + 2, 101, 38, 5)
    for (let j = 0; j < 4; j++) box(c, '#2c2646', a + 4 + j * 9, 109, 6, 70)
    const on = lit > 14 * i
    const identified = !!(mask & (1 << i))
    const shade = on ? (identified ? blue : gold) : '#493d57'
    if (on) {
      glow(c, a + 21, 103, shade, 32)
      box(c, dark, a + 4, 109, 34, 17)
      text(c, identified ? mark(i + 1) : '·', a + 21, 119, identified ? blue : brass, 13)
    }
    box(c, shade, a + 8, 102, 26, 2)
    for (let j = 0; j < 5; j++) box(c, shade, a + 7 + j * 6, 110, 2, 2)
  }
  box(c, dark, 0, 128, 152, 5)
  box(c, steel, 3, 129, 146, 1)
  if (lit > 0 && !reduce) {
    for (let i = 0; i < 8; i++) {
      const a = (t + i * 17) % 90
      box(c, '#fff0ab8a', 9 + i * 18, 142 + (a % 27), 3, 1)
    }
  }
  c.restore()
}

function lattice(c: Ctx, x: number, t: number, age: number, mask: number, reduce: boolean) {
  const signal = age > 23
  const tone = signal ? blue : rose
  c.save()
  c.translate(x, 238)
  for (const i of [-1, 1]) {
    // The old AM array brackets the tower. It unfolds after the last
    // athlete arrives, leaving the full silhouette clear of the receiver.
    const k = ramp(age, 10, 39)
    const a = i * (27 + 21 * k),
      b = -120 - 17 * k
    bar(c, 0, -109, a, b, dark, 8)
    bar(c, 0, -110, a, b - 1, steel, 3)
    bar(c, a, b, a, -106, dark, 4)
    for (let j = 0; j < 5; j++) {
      const d = a + i * j * 4
      bar(c, d, b - 1, d, b - 23 + j * 4, ink, 2)
      box(c, signal ? gold : brass, d - 1, b - 23 + j * 4, 2, 4)
    }
    box(c, dark, a - 5, b - 3, 10, 9)
    box(c, tone, a - 3, b, 6, 2)
  }
  for (let i = 0; i < 6; i++) {
    const a = 29 - i * 3,
      b = -i * 23
    path(c, dark, -a, b, a, b, a - 3, b - 23, -a + 3, b - 23)
    box(c, dusk, -a + 4, b - 20, 2 * a - 8, 20)
    bar(c, -a + 3, b - 19, a - 5, b - 1, steel, 2)
    bar(c, a - 3, b - 19, -a + 5, b - 1, ink, 3)
    bar(c, -a, b, -a + 3, b - 23, brass, 2)
    box(c, signal ? blue : '#b53b63', -a, b - 2, 2 * a, 2)
    for (const dir of [-1, 1]) box(c, signal ? white : brass, a * dir - 3, b - 3, 4, 4)
  }
  box(c, dark, -6, -173, 12, 43)
  box(c, steel, -3, -168, 5, 38)
  for (let i = 0; i < 5; i++) box(c, tone, -6, -166 + i * 6, 12, 2)
  box(c, signal ? blue : rose, -1, -190, 3, 18)
  box(c, white, -3, -177, 6, 5)
  if (signal || reduce || t % 90 < 46) glow(c, 0, -175, tone, signal ? 39 : 19)
  for (let i = 0; i < 3; i++) {
    const r = signal
      ? 12 + (((reduce ? 50 : (age - 23) * 2.51) + i * 29) % 119)
      : 9 + (((reduce ? 0 : t * 0.39) + i * 14) % 42)
    c.strokeStyle = signal ? (i === 0 ? white : '#64ffffa1') : rose
    c.lineWidth = signal ? 2.4 : 1.55
    c.beginPath()
    c.arc(0, -174, r, -0.55, 0.55)
    c.moveTo(-r * Math.cos(0.55), -174 + r * Math.sin(0.55))
    c.arc(0, -174, r, Math.PI - 0.55, Math.PI + 0.55)
    c.stroke()
  }
  path(c, dark, -51, -111, -45, -117, 44, -117, 51, -111, 51, -84, 44, -77, -45, -77, -51, -84)
  box(c, tone, -48, -110, 96, 2)
  text(c, '89.9', 0, -95, signal ? white : rose, 23)
  box(c, steel, -43, -82, 86, 1)
  for (let i = 0; i < 3; i++) {
    const on = mask & (1 << i)
    const a = -20 + i * 20
    box(c, dark, a - 9, -77, 18, 14)
    box(c, on ? gold : '#564063', a - 8, -76, 16, 2)
    text(c, mark(i + 1), a, -68, on ? gold : '#998590', 10)
  }
  c.restore()
}

// Draw the destination beyond the last district, from the waterline.
// Its apparent depth contracts to zero as the actual roof scrolls into view.
const approach = 573
function distantMast(c: Ctx, x: number, t: number, mask: number, reduce: boolean) {
  if (x > 3030 || x <= approach) return
  const d = x - approach
  const scale = 1 / (1 + d / 1640)
  c.save()
  c.globalAlpha = (1 - ramp(x, 2480, 3030)) * (0.43 + 0.57 * scale)
  c.translate(approach + d / (1 + d / 14) - d / 27, 238 - 153 * (1 - scale))
  c.scale(scale, scale)
  c.translate(0, -238)
  c.save()
  c.globalAlpha *= 0.63
  // Narrow concrete pier with ribs disappearing into the flood.
  box(c, ink, -33, 236, 66, 390)
  for (const dir of [-1, 1]) {
    const side = dir * 29
    box(c, steel, side - 3, 239, 6, 390)
    for (let i = 0; i < 13; i++) {
      const y = 240 + 28 * i
      bar(c, side, y, 0, y + 26, dusk, 4)
      box(c, dusk, side - 4, y + 2, 9, 3)
    }
  }
  c.restore()
  lattice(c, 0, t, 0, mask, reduce)
  c.restore()
}

export function terminal(c: Ctx, x: number, t: number, age: number, mask: number, reduce: boolean) {
  distantMast(c, x, t, mask, reduce)
  if (x > 977) return
  if (age > 0) {
    c.fillStyle = '#061331'
    c.save()
    c.globalAlpha = 0.33 * ramp(age, 0, 37)
    c.fillRect(0, 0, 640, 360)
    c.restore()
  }
  // Pilings of the depot continue past the last playable roof.
  box(c, dark, x + 102, 251, 238, 93)
  box(c, steel, x + 104, 254, 211, 4)
  for (let j = 0; j < 8; j++) {
    const u = x + 121 + j * 28
    box(c, dusk, u, 258, 23, 71)
    box(c, age > 83 ? gold : brass, u + 4, 262, 16, 2)
    for (let i = 0; i < 5; i++) box(c, ink, u + 1, 268 + i * 7, 19, 4)
  }
  bar(c, x + 97, 256, x + 181, 187, dark, 9)
  bar(c, x + 99, 252, x + 183, 183, steel, 4)
  for (let i = 0; i < 3; i++) {
    const a = x + 118 + i * 41
    box(c, ink, a, 194, 12, 52)
    box(c, brass, a + 1, 194, 2, 52)
    box(c, dark, a - 6, 181, 24, 16)
    box(c, age > 72 ? blue : '#b75f68', a - 2, 184, 16, 2)
  }
  c.strokeStyle = dark
  c.lineWidth = 4
  c.beginPath()
  c.moveTo(x, 112)
  c.quadraticCurveTo(x - 91, 147, x - 228, 115)
  c.moveTo(x, 104)
  c.quadraticCurveTo(x + 65, 146, x + 181, 190)
  c.stroke()
  if (age > 20) {
    c.lineWidth = 1.27
    c.strokeStyle = blue
    c.stroke()
    const p = ramp(age, 21, 53)
    const u = x - 182 * (1 - p) * p - 228 * p * p
    const v = 112 * (1 - p) * (1 - p) + 294 * (1 - p) * p + 115 * p * p
    if (p < 1) glow(c, u, v, blue, 23)
  }
  hall(c, x, t, age, reduce, mask)
  if (x <= approach) lattice(c, x, t, age, mask, reduce)
  if (age > 43 && !reduce) {
    for (let j = 0; j < 49; j++) {
      const f = (age - 43 + j * 7) % 89
      const a = x + (j % 2 ? 1 : -1) * (0.5 + ((j * 97) % 20) * 0.076) * f
      const y = 95 - f * (2.25 - ((j * 71) % 18) * 0.089) + 0.044 * f * f
      if (y > 59 && y < 280) box(c, j % 3 ? blue : gold, a, y, 1, 1 + (j % 4))
    }
  }
}

export function closing(c: Ctx, t: number, n: number, count: number, lang: Lang) {
  const k = ramp(t, 1, 31)
  c.save()
  box(c, '#080724', 0, 0, 640, 22 * k)
  box(c, '#080724', 0, 360 - 22 * k, 640, 22 * k)
  c.globalAlpha = k
  if (n) box(c, '#0606118e', 129, 284, 382, 52)
  if (n) {
    const sent = t >= 44
    const voices = lightCount(t)
    const tone = voices === 42 ? gold : blue
    const reply = script['roof-check'][lang]
    text(
      c,
      sent ? reply : words(lang, '«Семёрка», приём…', 'Sieben, bitte melden …', 'Come in, Seven…'),
      320,
      299,
      white,
      17
    )
    text(c, sent ? String(voices).padStart(2, '0') + ' / 42' : '89.9', 320, 323, tone, 15)
    text(c, 'DEAD AIR   /   07', 18, 12, blue, 11, 'left')
    text(c, words(lang, 'У ВЫШКИ', 'AM TURM', 'AT THE TOWER') + '   ' + n + ' / ' + count, 622, 12, white, 11, 'right')
  } else {
    text(c, script['roof-lost'][lang], 320, 272, white, 20)
    text(
      c,
      words(
        lang,
        'Записи наверху дают по три секунды',
        'Jedes Band oben bringt drei Sekunden',
        'Each tape up high buys three seconds'
      ),
      320,
      299,
      gold,
      13
    )
  }
  c.restore()
}
