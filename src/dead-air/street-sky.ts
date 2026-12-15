import { box, path, text, clamp, dark, gold, blue, white, rose, words, type Ctx } from './street-art'
import type { Lang } from './engine'

// The express is a moving reference on a parallel track. Each recovered
// conductor's tape holds its brakes for a second and a half, once per tape.
export class Express {
  x = 104
  clock = 0
  stop = 0
  finish = 0
  overtake = 0
  ahead = false
  tick(t: number, goal: number, front: number) {
    if (this.overtake > 0) this.overtake--
    if (this.stop) this.stop--
    else {
      this.clock++
      const n = this.clock % 630
      const speed = n < 121 ? 3.29 : n < 425 ? 4.18 : n < 551 ? 3.62 : 3.98
      this.x += speed * 0.956
      if (!this.finish && this.x >= goal) this.finish = t
    }
    const lead = front > this.x
    if (lead !== this.ahead && t > 85) this.overtake = 46
    this.ahead = lead
  }
  brake() {
    if (!this.finish) this.stop += 96
  }
}
function beam(c: Ctx, col: string, x: number, y: number, u: number, v: number, w: number) {
  c.strokeStyle = col
  c.lineWidth = w
  c.beginPath()
  c.moveTo(Math.round(x), Math.round(y))
  c.lineTo(Math.round(u), Math.round(v))
  c.stroke()
}
function glint(c: Ctx, x: number, y: number, color: string, size: number) {
  x = Math.round(x)
  y = Math.round(y)
  box(c, color + '23', x - size * 2, y - 2, 4 * size, 5)
  box(c, color + '80', x - size, y, 2 * size, 1)
  box(c, color, x - 1, y - 1, 3, 3)
  box(c, white, x, y, 1, 1)
}
function pylons(c: Ctx, t: number, scroll: number) {
  for (let i = 0; i < 6; i++) {
    const v = Math.max(0, Math.floor((scroll * 0.34) / 174) + i - 1)
    const x = v * 174 - Math.round(scroll * 0.34)
    const y = 233 + ((v * 43) % 37)
    box(c, dark, x - 6, y, 14, 349 - y)
    box(c, '#804560', x - 6, y, 2, 340 - y)
    for (let n = 0; n < 6; n++) {
      const d = y + n * 19
      box(c, '#31224b', x - 3, d + 5, 9, 10)
      if (n % 2) box(c, '#eca4ba', x - 3, d + 4, 3, 1)
      if (n < 3) beam(c, dark, x + 5, d + 4, x + 28, d + 26, 5)
    }
    box(c, dark, x - 16, y - 29, 3, 44)
    box(c, dark, x + 31, y - 32, 3, 49)
    for (let n = 0; n < 4; n++) {
      const d = y - 18 + n * 4
      box(c, '#1c1730', x - 19, d, 55, 2)
      const ny = 233 + (((v + 1) * 43) % 37) - 18 + n * 4
      c.strokeStyle = '#15132f'
      c.lineWidth = 1
      c.beginPath()
      c.moveTo(x + 31, d)
      c.quadraticCurveTo(x + 99, (d + ny) * 0.5 + 17, x + 158, ny)
      c.stroke()
    }
    if ((t + v * 80) % 144 < 48) glint(c, x + 32, y - 34, rose, 9)
  }
}
function train(c: Ctx, x: number, t: number, halt: boolean, opacity = 1) {
  if (x < -190 || x > 1190) return
  const y = 135
  c.save()
  c.translate(Math.round(x), y)
  c.globalAlpha = 0.57 * opacity
  for (let i = 2; i >= 0; i--) {
    const u = -i * 149 - 142
    if (x + u > 641 || x + u < -274) continue
    for (let k = 0; k < 2; k++) {
      const a = u + 30 + k * 83
      box(c, dark, a - 15, 28, 30, 7)
      box(c, '#805979', a - 14, 32, 28, 2)
      box(c, halt ? rose : blue, a - 13, 35, 26, 1)
      for (let j = 0; j < 3; j++) box(c, halt ? '#ff47732e' : '#64fff526', a - 32 - ((j * 3 + t) % 31), 34 + j, 51, 2)
    }
    box(c, dark, u - 8, 6, 9, 22)
    for (let n = 0; n < 3; n++) box(c, '#694268', u - 7 + n * 2, 8, 1, 18)
    box(c, '#211635', u + 22, -4, 52, 5)
    for (let j = 0; j < 6; j++) box(c, '#ae6580', u + 29 + j * 7, -4, 4, 1)
    if (i === 1) {
      beam(c, dark, u + 90, 1, u + 112, -11, 2)
      beam(c, dark, u + 112, -11, u + 99, -15, 2)
      box(c, dark, u + 86, -16, 28, 2)
      if (t % 43 < 4) glint(c, u + 93, -16, blue, 10)
    }
    const nose = i ? u + 139 : u + 113
    path(c, dark, u, 4, u + 3, -1, nose, 0, u + 144, i ? 4 : 20, u + 140, 31, u, 31)
    path(c, '#d38192', u + 1, 4, u + 3, 1, nose, 1, u + 143, i ? 4 : 21, u + 141, 24, nose, 6, u + 1, 6)
    box(c, '#ffd7af', u + 5, 1, nose - u - 6, 1)
    box(c, '#7f4463', u + 2, 21, i ? 139 : 132, 6)
    box(c, '#dcb991', u + 1, 23, i ? 139 : 132, 1)
    for (let j = 0; j < (i ? 10 : 8); j++) {
      const k = u + 5 + j * 13
      const door = j === 1 || j === 7
      if (door) {
        box(c, '#613957', k, 5, 12, 24)
        box(c, dark, k + 2, 7, 9, 14)
      }
      box(c, '#bc5b71', k + 1, 7, 10, 10)
      box(c, door ? '#ffe9c2' : '#ffa181', k + 1, 8, 10, 8)
      box(c, '#fff2c0', k + 2, 8, 8, 1)
      if ((j + 2 * i) % 5 !== 0) {
        const person = k + 4 + ((j * 13) % 3)
        box(c, '#2b1d44', person, 11, 3, 3)
        box(c, '#341d48', person - 1, 14, 5, 3)
        if ((j + i) % 2) box(c, dark, person - 2, 12, 2, 4)
      }
      if (door) box(c, dark, k + 6, 6, 1, 24)
      else if (j % 2) box(c, '#ae7490', k, 25, 11, 2)
    }
    if (i === 0) {
      text(c, '07', u + 114, 14, halt ? rose : gold, 10)
      path(c, '#5f86a4', u + 120, 7, u + 138, 20, u + 127, 20)
      path(c, '#fcedcf', u + 123, 11, u + 135, 19, u + 133, 19)
      glint(c, u + 141, 24, halt ? rose : gold, 10)
      path(c, halt ? '#ff4a7940' : '#ffce7540', u + 145, 21, u + 251, 12, u + 256, 47, u + 145, 26)
    }
    for (let k = 0; k < 8; k++) box(c, '#f96f8c', u + 5 + k * 16, 29, 6, 1)
  }
  c.restore()
}
function birds(c: Ctx, t: number, off: number) {
  for (let i = 0; i < 14; i++) {
    const x = Math.floor(984 - ((i * 71 + t * 0.47 + off * 0.14) % 1024)),
      y = 46 + (i % 5) * 11 + Math.round(Math.sin(0.018 * t + i) * 7)
    const wing = Math.round(3 * Math.sin(t * 0.14 + i))
    const col = i % 3 ? '#27133f' : '#532044'
    path(c, col, x - 6, y + wing, x, y, x + 7, y + wing, x, y + 2)
  }
}
function sign(c: Ctx, x: number, y: number, t: number, index: number) {
  const tone = index % 2 ? rose : blue
  box(c, dark, x - 14, y - 50, 28, 60)
  box(c, '#823851', x - 13, y - 48, 24, 56)
  box(c, dark, x - 11, y - 47, 21, 55)
  box(c, tone, x - 14, y - 45, 2, 52)
  box(c, '#ffb572', x + 11, y - 41, 1, 34)
  for (let i = 0; i < 4; i++) box(c, '#71689a', x - 7, y + 1 + i * 2, 14, 1)
  for (let i = 0; i < 6; i++) box(c, tone + '77', x - 8 + i * 3, y - 41, 1, 4)
  text(c, String(index).padStart(2, '0'), x, y - 26, t % 125 < 6 ? '#ad4476' : white, 14)
  for (let i = 0; i < 3; i++) box(c, i === Math.floor(t / 15) % 3 ? tone : '#693359', x - 8 + i * 6, y - 12, 4, 5)
}
function tower(c: Ctx, x: number, y: number, n: number, t: number) {
  const tint = n % 2 ? '#3e2755' : '#20234c'
  path(c, dark, x - 27, 333, x - 27, y, x - 13, y - 16, x + 42, y - 16, x + 42, 333)
  box(c, tint, x - 22, y + 3, 57, 130)
  box(c, '#7b4771', x - 24, y - 1, 63, 3)
  box(c, '#db5179', x - 25, y - 1, 60, 1)
  for (let i = 0; i < 5; i++) {
    const b = y + 10 + i * 20
    for (let j = 0; j < 6; j++) {
      const m = x - 21 + j * 9
      box(c, dark, m, b, 7, 12)
      if ((n * 9 + i * 31 + j * 19) % 7 > 2) box(c, (j + i) % 3 ? '#fc9e83' : '#55e4f6', m, b + 1, 6, 6)
      box(c, tint, m, b + 3, 7, 1)
    }
    box(c, '#8e4a6d', x - 23, b - 3, 58, 1)
  }
  sign(c, x - 27, y + 30, t, n)
  box(c, dark, x + 28, y - 39, 2, 28)
  box(c, dark, x + 19, y - 32, 22, 2)
  glint(c, x + 29, y - 41, rose, 7)
}
function wires(c: Ctx, t: number, scroll: number) {
  const x = Math.floor(scroll * 0.67)
  for (let i = 0; i < 4; i++) {
    const n = Math.floor(x / 317) + i - 1
    const a = 317 * n - x,
      v = 194 + ((n * 241) % 74)
    tower(c, a, v, n + 2, t)
    for (let k = 0; k < 3; k++) {
      const z = 161 + ((n * 43) % 87) + k * 4
      const end = 161 + (((n + 1) * 43) % 87) + k * 4
      box(c, dark, a - 5, z, 3, v + 16 - z)
      c.strokeStyle = dark
      c.lineWidth = 2
      c.beginPath()
      c.moveTo(a - 4, z)
      c.quadraticCurveTo(a + 153, (z + end) * 0.5 + 44, a + 313, end)
      c.stroke()
    }
  }
}
export function shoreline() {
  const load = (name: string) => {
    const img = typeof Image === 'undefined' ? undefined : new Image()
    if (img) img.src = '/dead-air/art/' + name + '.webp'
    return img
  }
  const pier = load('docks')
  const last = load('elevator')
  function rear(c: Ctx, t: number, scroll: number, express: Express, age = 0, reduce = false) {
    // Three camera depths, from the sunlit freight yards to the flooded wheel.
    // Panorama sources share the waterline at 2/3 frame height.
    const blend = (image: HTMLImageElement | undefined, ratio: number, pan: number) => {
      if (!image?.naturalWidth || ratio <= 0) return
      const width = Math.max(724, Math.round((image.naturalWidth * 373) / image.naturalHeight))
      c.save()
      c.globalAlpha = clamp(ratio, 0, 1)
      c.drawImage(image, -Math.round((width - 640) * clamp(pan, 0, 1)), -4, width, 373)
      c.restore()
    }
    blend(pier, (scroll - 1960) / 299, (scroll - 1960) / 2650)
    blend(last, (scroll - 4776) / 275, (scroll - 4776) / 2660)
    if (scroll > 1940) {
      c.save()
      c.globalAlpha = clamp((scroll - 1940) / 310, 0, 1)
      box(c, '#130d3763', 0, 0, 640, 360)
      c.restore()
      if (!reduce && scroll < 5210 && (t % 291 < 3 || t % 291 === 11)) box(c, '#dcfff62a', 0, 0, 640, 360)
    } else birds(c, t, scroll)
    // The aurora responds to the return signal. The colour climbs out
    // of the bay into the sky as the radio comes back online.
    if (scroll > 4790) {
      const wind = reduce ? 0 : t * 0.021
      const scale = clamp((scroll - 4790) / 520, 0, 1)
      const power = clamp((age - 20) / 67, 0, 1)
      c.save()
      c.globalCompositeOperation = 'screen'
      c.globalAlpha = (0.28 + 0.57 * power) * scale
      const g = c.createLinearGradient(0, 0, 0, 148)
      g.addColorStop(0, '#1cfdb200')
      g.addColorStop(0.59, '#49ffc661')
      g.addColorStop(1, '#18a8d000')
      c.fillStyle = g
      c.beginPath()
      c.moveTo(0, 0)
      for (let x = 0; x <= 648; x += 6) {
        const wave = 70 + Math.sin(x * 0.019 + wind) * 16 + Math.sin(x * 0.034 - wind * 0.57) * 5 + power * 31
        c.lineTo(x, wave)
      }
      c.lineTo(646, 0)
      c.fill()
      for (let i = 0; i < 38; i++) {
        const x = (((i * 197 - scroll * 0.16) % 670) + 670) % 670
        const y = 70 + Math.sin(x * 0.019 + wind) * 16 + Math.sin(x * 0.034 - wind * 0.57) * 5 + power * 30
        const h = 21 + ((i * 37) % 43)
        box(c, i % 3 ? '#37e9d72b' : '#8c75fa42', x, y - h, 1 + (i % 3), h)
      }
      c.restore()
    }
    c.save()
    c.globalAlpha = 0.43
    pylons(c, t, scroll)
    c.restore()
    c.save()
    c.globalAlpha = 0.44
    wires(c, t, scroll)
    c.restore()
    if (express.x > scroll - 150 && express.x < scroll + 1190) {
      c.save()
      c.globalAlpha = 0.43 * (1 - clamp(age / 43, 0, 1))
      box(c, '#251636', 0, 116, 640, 2)
      for (let n = 0; n < 5; n++) {
        const x = 171 * n - (Math.floor(scroll * 0.76) % 171)
        box(c, '#32193d', x, 112, 4, 213)
        path(c, '#311334', x, 120, x - 30, 111, x + 2, 115, x + 24, 111)
      }
      c.restore()
      const coast = age ? Math.round(229 * (1 - Math.exp(-age / 52))) : 0
      if (age < 53) train(c, express.x - scroll + coast, t, express.stop > 0 || !!age, clamp(1 - age / 53, 0, 1))
    }
    const shade = c.createLinearGradient(0, 0, 0, 315)
    shade.addColorStop(0, '#070723a8')
    shade.addColorStop(0.28, '#17073900')
    shade.addColorStop(0.72, '#19093814')
    shade.addColorStop(1, '#1309296d')
    c.fillStyle = shade
    c.fillRect(0, 0, 640, 315)
  }
  return { rear }
}

export function railTime(c: Ctx, express: Express, t: number, playerX: number, goal: number, portraitInk?: string) {
  // The train arrow is a split time reference even when it races offscreen.
  const color = express.stop ? (t % 24 < 14 ? rose : white) : express.ahead ? blue : gold
  const d = playerX - express.x
  const delta = express.finish
    ? '◆'
    : Math.abs(d) < 226
    ? '≈'
    : (d >= 0 ? '+' : '−') + Math.min(99, Math.floor(Math.abs(d) / 226))
  if (portraitInk) {
    // The phone puts the longer control hint below the buttons. Use the
    // full width here so the tiny train and runner can pass on two rails.
    const pin = (x: number) => 69 + Math.round(502 * clamp(x / goal, 0, 1))
    const train = pin(express.x)
    const user = pin(playerX)
    box(c, '#07061af5', 0, 328, 640, 32)
    box(c, '#47355d', 54, 342, 532, 3)
    for (let x = 69; x < 572; x += 25) box(c, '#a093b7', x, 342, 2, 3)
    box(c, portraitInk, 69, 340, user - 69, 2)
    path(c, white, user - 10, 329, user + 10, 329, user, 342)
    path(c, portraitInk, user - 6, 331, user + 6, 331, user, 339)
    const paint = express.stop ? rose : gold
    path(c, paint, train - 14, 347, train + 8, 347, train + 14, 353, train + 14, 357, train - 14, 357)
    for (let dx = -12; dx < 9; dx += 6) box(c, dark, train + dx, 349, 4, 4)
    box(c, white, train + 10, 353, 5, 3)
    text(c, '07', 26, 344, paint, 21)
    text(c, delta, 613, 344, color, 20)
    return
  }
  c.save()
  c.translate(0, 255)
  box(c, '#07061ad9', 206, 57, 228, 17)
  const w = 168
  const u = (x: number) => clamp((x * (w - 2)) / goal, 2, w - 2)
  box(c, '#0e061bcc', 236, 64, w, 5)
  box(c, '#61457e', 237, 66, w - 2, 1)
  const dot = 236 + u(express.x),
    user = 236 + u(playerX)
  path(c, gold, dot - 3, 65, dot + 3, 65, dot, 71)
  path(c, blue, user - 3, 67, user + 3, 67, user, 62)
  text(c, '07', 224, 66, color, 11)
  text(c, delta, 420, 66, color, 11)
  c.restore()
}
export function expressGuide(e: Express, t: number, lang: Lang) {
  if (e.stop) return words(lang, 'ЭКСПРЕСС ТОРМОЗИТ', 'EXPRESS BREMST', 'EXPRESS BRAKING') + ' · 07'
  if (e.overtake)
    return e.ahead
      ? words(
          lang,
          'ЭКСПРЕСС ПОЗАДИ · НЕ СБАВЛЯЙ',
          'VOR DEM EXPRESS · TEMPO HALTEN',
          'AHEAD OF THE EXPRESS · KEEP IT UP'
        )
      : words(lang, '07 УХОДИТ · ЛОВИ ТРОС', '07 ZIEHT VORBEI · SEIL GREIFEN', '07 IS PULLING AHEAD · CATCH A CABLE')
  if (t < 208)
    return words(
      lang,
      'ОБГОНИ 07 ДО ВЫШКИ · ЗА БОНУС +1900',
      'SCHLAG DEN 07 BIS ZUM TURM · BONUS +1900',
      'BEAT 07 TO THE TOWER FOR A +1900 BONUS'
    )
  return words(
    lang,
    'ЗАПИСИ НА МОСТКАХ ЗАМЕДЛЯЮТ ЭКСПРЕСС',
    'BÄNDER OBEN BREMSEN DEN EXPRESS',
    'TAPES ON CATWALKS SLOW THE EXPRESS'
  )
}
