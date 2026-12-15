// The port's flat renderer has no camera or WebGL. Keep the journey and
// the three residents visible here, even on a cold start with no images.
import { box, path, blue, gold, white, dark, type Ctx } from './street-art'
import { bar, glow } from './street-jump-terminal'
import { delivery } from './delivery'
import type { Take } from './port-stage'

const ink = '#160d28',
  violet = '#38204e',
  pink = '#f45583',
  brass = '#dd8146',
  mint = '#7cffe8'

function disc(c: Ctx, x: number, y: number, r: number, fill: string) {
  c.fillStyle = fill
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
}

function horizon(c: Ctx, w: number, h: number, t: number) {
  const sky = c.createLinearGradient(0, -h, 0, 38)
  sky.addColorStop(0, '#130e35')
  sky.addColorStop(0.68, '#862668')
  sky.addColorStop(1, '#ffa360')
  c.fillStyle = sky
  c.fillRect(-w, -h, 2 * w, 2 * h)
  for (let i = 1; i <= h / 3; i++) box(c, '#ffebc8', ((i * 137) % (2 * w)) - w, -((i * i * 17 + 29) % h) - 35, 1, 1)
  disc(c, -90, -17, 40, '#ffbc66')
  for (let i = 0; i < 6; i++) box(c, '#eb4976', -134, -24 + 7 * i, 88, 1 + i / 2)
  glow(c, -90, -21, '#ffe198', 55)
  for (const n of [0, 1]) {
    const width = n ? 29 : 18
    const shift = t * (n ? 42 : 15)
    for (let i = -Math.ceil(w / width) - 2; i <= Math.ceil(w / width) + 2; i++) {
      const k = 73 + i + Math.floor(shift / width),
        x = i * width - (shift % width),
        y = 14 - ((k * 29) % 51) + n * 15
      const wall = n ? '#221938' : '#703763'
      box(c, wall, x, y, width - 1, 56 - y)
      box(c, wall, x + 5, y - 8, 8, 12)
      box(c, pink, x + 5, y - 9, 2, 1)
      for (let j = 0; j < 11; j++)
        if ((k * j) % 7 > 1) box(c, j % 3 ? brass : blue, x + 3 + (j % 3) * 5, y + 5 + 5 * Math.floor(j / 3), 3, 1)
    }
  }
  box(c, ink, -w, 38, 2 * w, h)
  for (let j = 0; j < 8; j++) {
    const x = -w + (((j + 1) * 89 + t * 76) % (2 * w))
    box(c, j % 2 ? '#744267' : '#313357', x, 41 + j * 4, 37, 1)
  }
  for (let i = 70; i < h; i += 3) {
    const x = ((i * 47) % (2 * w)) - w
    const shade = i % 5 ? '#582950' : '#37416a'
    box(c, shade, x, i, 6 + ((i * 37) % 31), 1)
    if (i % 4) box(c, shade, -90 + Math.sin(i * 0.73 + t * 1.6) * 13, i, 5 + ((i * 17) % 26), 1)
  }
}
function road(c: Ctx, w: number, t: number) {
  box(c, dark, -w, 25, w * 2, 4)
  box(c, pink, -w, 25, w * 2, 1)
  for (let i = -12; i <= 12; i++) box(c, dark, i * 44 - ((t * 138) % 44), 29, 7, 11)
  for (let n = -4; n <= 4; n++) {
    const x = 154 * n - ((t * 115) % 154)
    box(c, ink, x, -57, 4, 94)
    box(c, ink, x, -57, 30, 3)
    box(c, white, x + 12, -55, 18, 2)
    glow(c, x + 21, -51, '#ff94b3', 28)
  }
  c.save()
  c.translate(-53 + 39 * Math.min(t, 3.7), Math.round(Math.sin(t * 19)))
  box(c, '#09071a', -95, 43, 202, 8)
  path(c, dark, -94, 38, -94, 17, -67, 11, -45, -13, -36, -16, 11, -16, 45, 7, 84, 14, 97, 26, 97, 42, -84, 42)
  path(c, brass, -90, 34, -90, 17, -57, 10, -40, -12, 11, -12, 45, 9, 83, 16, 94, 26, 93, 37)
  path(c, gold, -92, 21, -91, 17, -54, 9, -39, -13, 11, -13, 46, 8, 80, 14, 87, 19)
  path(c, '#2f2452', -53, 8, -37, -10, -16, -10, -14, 8)
  path(c, ink, -9, 8, -12, -10, 11, -10, 38, 8)
  path(c, '#635284', -4, 5, 0, -9, 10, -9, 34, 5)
  disc(c, 6, 1, 6, dark)
  box(c, blue, -56, 7, 13, 1)
  box(c, gold, -27, -20, 26, 5)
  box(c, white, -25, -20, 22, 3)
  glow(c, -14, -17, gold, 23)
  box(c, ink, -91, 22, 180, 4)
  for (let i = -40; i < 45; i += 9) box(c, white, i, 22, 4, 4)
  box(c, pink, -94, 17, 16, 5)
  glow(c, -90, 20, pink, 22)
  box(c, white, 78, 19, 15, 5)
  glow(c, 88, 21, white, 25)
  path(c, '#fff6da55', 90, 19, 192, 5, 192, 39, 90, 24)
  for (const x of [-60, 63]) {
    disc(c, x, 36, 16, dark)
    disc(c, x, 36, 10, '#856990')
    disc(c, x, 36, 7, ink)
    disc(c, x, 36, 3, white)
    for (let j = 0; j < 5; j++) {
      const a = t * 18 + j * Math.PI * 0.4
      bar(c, x, 36, x + Math.cos(a) * 8, 36 + Math.sin(a) * 8, '#94829e', 2)
    }
  }
  c.restore()
}

function resident(c: Ctx, row: number, t: number, talking: boolean, look: boolean) {
  const clinic = row === 0,
    cinema = row === 1
  const face = clinic ? '#f3a06c' : cinema ? '#b16049' : '#f9ac77'
  const shadow = clinic ? '#b45048' : cinema ? '#683245' : '#bc5b56'
  const coat = clinic ? '#fff0d0' : cinema ? '#e28439' : '#ed662c'
  const trim = clinic ? '#2a9299' : cinema ? '#bf3b51' : '#a23439'
  c.save()
  c.translate(-69, 32 + Math.round(Math.sin(t * 2)))
  path(c, ink, -59, 60, -55, 5, -40, -6, -17, -15, -12, -39, 14, -34, 15, -15, 38, -3, 46, 8, 51, 60)
  path(c, trim, -55, 60, -51, 6, -23, -9, -15, -6, 10, -10, 36, 0, 45, 11, 49, 60)
  path(c, coat, -43, 52, -49, 8, -21, -8, -4, 0, 14, -10, 37, 2, 31, 34, 38, 53)
  path(c, trim, 5, 48, -21, -12, -11, -16, 10, -3, 14, -15, 25, -6, 19, 50)
  path(c, dark, 5, 42, -12, -8, 11, -2, 16, -10)
  path(c, shadow, -13, -31, 9, -23, 13, -10, 8, 0, -14, -10)
  path(c, '#fff2b9', -54, 4, -28, -8, -39, 0, -47, 7, -55, 29)
  if (clinic) {
    bar(c, 0, 7, -3, 21, ink, 3)
    for (const x of [-20, 24]) bar(c, x, -7, x * 0.5, 14, ink, 3)
    bar(c, -10, 14, 12, 14, ink, 3)
    disc(c, -4, 25, 6, ink)
    disc(c, -4, 25, 4, blue)
    box(c, white, -36, 11, 14, 13)
    box(c, pink, -30, 12, 3, 11)
    box(c, pink, -34, 16, 11, 3)
  } else if (cinema) {
    box(c, brass, -35, 10, 14, 7)
    box(c, gold, -33, 11, 10, 2)
    for (let i = 0; i < 4; i++) disc(c, 11, 9 + i * 9, 2, gold)
  } else {
    for (const x of [-27, 27]) bar(c, x, -4, x - 4, 48, gold, 7)
    bar(c, -44, 21, 35, 21, '#fff5c0', 4)
  }
  // The head turns a moment before the shoulders. Keep the mouth tied to
  // the current line clock, including a tape cancelled on a language swap.
  c.translate(look ? 3 : 0, -42)
  path(c, dark, -21, 5, -25, -22, -15, -36, 6, -38, 22, -23, 22, 5, 15, 23, 2, 25, -16, 15)
  path(c, shadow, -18, 6, -20, -19, -11, -30, 12, -32, 20, -19, 19, 8, 13, 20, 2, 22)
  path(c, face, -9, 5, -10, -24, 8, -29, 20, -18, 21, -4, 23, 3, 20, 5, 18, 16, 12, 21, 2, 17)
  path(c, shadow, 13, -3, 14, 4, 17, 4, 15, 6, 11, 4)
  disc(c, -16, 3, 6, face)
  disc(c, -17, 4, 3, shadow)
  if (clinic) {
    path(
      c,
      '#872440',
      -20,
      20,
      -33,
      26,
      -30,
      12,
      -41,
      14,
      -32,
      -1,
      -32,
      -16,
      -25,
      -28,
      -6,
      -40,
      8,
      -36,
      17,
      -37,
      27,
      -20,
      25,
      -10,
      12,
      -20,
      6,
      -12,
      5,
      -23,
      -8,
      -10,
      -13,
      -8,
      -14,
      3,
      -18,
      -3,
      -22,
      9
    )
    path(c, '#f25a3d', -31, -4, -28, -21, -17, -31, 1, -37, 16, -32, 7, -31, 0, -22, -16, -14, -8, -25)
    path(c, '#ffb85c', -30, -18, -19, -31, -6, -34, -17, -28, -23, -20)
    box(c, white, -24, -15, 12, 3)
    box(c, white, -20, -19, 4, 11)
    disc(c, -16, 9, 2, mint)
  } else if (cinema) {
    path(
      c,
      '#a9bdda',
      -19,
      2,
      -29,
      -8,
      -28,
      -29,
      -36,
      -33,
      -14,
      -34,
      -19,
      -42,
      -8,
      -38,
      14,
      -46,
      28,
      -33,
      25,
      -19,
      15,
      -13,
      12,
      -23,
      -10,
      -15,
      -11,
      1
    )
    path(c, '#fff1cb', -25, -29, -10, -33, 14, -41, 23, -33, 13, -34, -16, -23)
    disc(c, -27, -20, 11, '#a787ac')
    disc(c, -28, -22, 8, '#dfccdb')
    bar(c, -14, -3, 21, -3, brass, 2)
    disc(c, -17, 10, 2, gold)
    bar(c, -5, 2, -9, 4, shadow)
    bar(c, -4, 6, -9, 9, shadow)
  } else {
    path(c, '#ac9bb5', -18, 5, -9, 3, -1, 12, 14, 8, 20, 6, 18, 21, 9, 29, -1, 26, -14, 15)
    path(c, white, -6, 10, 6, 9, 16, 6, 21, 8, 21, 11, 13, 12, 16, 20, 7, 23, -1, 18)
    path(c, ink, -25, -5, -28, -24, -13, -41, 9, -44, 20, -36, 25, -19, 17, -19, 2, -17, -9, -10)
    path(c, '#425179', -27, -9, -27, -18, 20, -27, 25, -17, -9, -8)
    bar(c, -25, -9, 23, -18, brass, 2)
    bar(c, 0, 4, 6, 5, shadow)
  }
  for (const x of [2, 18]) {
    const r = x === 2 ? 5 : 3
    const blink = (t + 0.8 * row) % 3.6 < 0.135
    bar(c, x - r - 1, -9, x + r, -9 + (clinic ? 1 : -2), ink, 2)
    if (!blink) {
      path(c, white, x - r, -5, x + r, -4, x + r - 1, 0, x - r + 2, 0)
      box(c, ink, x + (look ? 1 : -2), -4, 3, 4)
      box(c, mint, x + (look ? 2 : -1), -4, 1, 1)
    }
    bar(c, x - r - 1, -6, x + r, -5, ink, 2)
    if (cinema) {
      c.beginPath()
      c.arc(x, -2, r + 3, 0, Math.PI * 2)
      c.strokeStyle = gold
      c.lineWidth = 1.4
      c.stroke()
      bar(c, x - 5, 1, x, 3, '#ffe793', 1)
    }
  }
  const lip = talking ? Math.round(1 + Math.cos(t * 22)) : 0
  bar(c, 6, 10, 10, 11, ink, 1.1)
  bar(c, 9, 11, 16, 11, ink, 1.1)
  if (lip) path(c, ink, 8, 11, 16, 11, 14, 11 + lip, 10, 11 + lip)
  if (lip > 1) box(c, white, 10, 11, 5, 1)
  bar(c, 10, 14, 14, 14, shadow, 1)
  c.restore()
}

function seat(c: Ctx, row: number, choice: number, t: number) {
  c.save()
  c.translate(51, 0)
  if (!row) {
    box(c, ink, -49, -55, 107, 94)
    box(c, '#34465d', -46, -52, 101, 88)
    for (let j = 0; j < 23; j++) box(c, '#17223a', -45, -48 + j * 3, 100, 2)
    box(c, white, -27, -47, 28, 10)
    box(c, white, -18, -56, 10, 28)
    glow(c, -13, -42, mint, 31)
    if (choice === 2) {
      bar(c, -48, -33, 58, -33, white, 2)
      for (let i = 0; i < 9; i++) {
        const x = -40 + i * 10
        const h = 69 + Math.sin(t * 3 + 0.6 * i) * 2
        box(c, brass, x, -30, 11, h)
        box(c, '#a24846', x, -30, 4, h)
        box(c, gold, x + 4, -30, 4, h)
        box(c, ink, x + 3, -34, 2, 5)
        box(c, white, x, -36 + h, 10, 2)
      }
    } else {
      box(c, dark, -45, -24, 58, 43)
      box(c, '#153544', -42, -20, 52, 29)
      const pulse = [0, -1, -2, 1, -3, -10, 7, 1, -2, 0, 0, -1, -2, -1]
      for (let i = 0; i < 48; i++) {
        const k = (i + Math.floor(t * 24)) % 25
        bar(c, i - 40, -5 + (pulse[k] || 0), i - 39, -5 + (pulse[k + 1] || 0), mint, 1.3)
      }
      for (let j = 0; j < 4; j++) disc(c, -38 + 13 * j, 14, 1, j ? blue : pink)
      box(c, '#d86b55', -45, 20, 64, 16)
      for (let j = 0; j < 4; j++) box(c, '#ffcb70', -42 + 5 * j, 20, 2, 16)
    }
    const on = choice === 1
    box(c, dark, 34, -29, 3, 65)
    box(c, dark, 23, 32, 24, 4)
    path(c, on ? gold : '#713450', 20, -8, 27, -29, 44, -29, 51, -8)
    if (on) {
      disc(c, 35, -9, 6, white)
      path(c, '#ffcf5e64', 22, -8, 50, -8, 70, 30, -2, 30)
      glow(c, 35, -12, gold, 70)
    }
  } else if (row === 1) {
    box(c, ink, -63, -47, 126, 81)
    box(c, '#ffc281', -59, -43, 118, 71)
    box(c, '#d66568', -58, -42, 116, 68)
    disc(c, 28, -12, 26, '#ffba6f')
    for (let j = 0; j < 8; j++) box(c, '#cd4465', -58, 0 + j * 3, 116, 2)
    if (choice === 1) {
      for (let j = 0; j < 42; j++) {
        const row = Math.floor(j / 7)
        const shade = ['#743462', '#602853', '#502249', violet, '#251638', ink][row]
        c.save()
        c.translate(-48 + 16 * (j % 7) + (row % 2 ? 3 : -3), -28 + 10 * row + Math.sin(t * 2 + j) * 2)
        c.scale(0.68, 0.62)
        c.rotate(Math.sin(t + j) * 0.2)
        box(c, shade, -4, 0, 8, 13)
        box(c, shade, -5, -6, 10, 10)
        for (let k = 0; k < 4; k++) box(c, shade, k * 3 - 5, -11 - (k % 3), 2, 8)
        bar(c, -3, 0, -9, -7, shade, 3)
        c.restore()
      }
      box(c, ink, -59, 27, 118, 9)
    } else {
      const x = (choice ? 16 : 4) + Math.sin(t * 2) * 12,
        y = choice ? -38 + Math.cos(t * 1.65) * 26 : -23 + Math.sin(t) * 7,
        r = choice ? 18 : 9
      c.save()
      c.beginPath()
      c.rect(-58, -42, 116, 68)
      c.clip()
      const step = Math.sin(t * 12)
      const run = -18 + 8 * Math.sin(t * 0.83)
      const lift = 13 - Math.abs(step) * 2
      bar(c, run + 6, lift - 7, x, y, white)
      for (const s of [-1, 1]) {
        bar(c, run, lift + 3, run + step * 7 * s, 24, ink, 2)
        bar(c, run, lift - 4, run + 6 * s, lift - 4 - s * 3, ink, 2)
      }
      disc(c, run + 1, lift - 9, 3.6, ink)
      path(c, ink, run - 2, lift - 6, run + 2, lift - 6, run + 4, lift + 4, run - 6, lift + 4)
      bar(c, run - 2, lift - 5, run - 11, lift - 6 + step, pink, 2)
      path(c, blue, x - r, y, x, y - r, x + r, y, x, y + r + 5)
      path(c, white, x - r, y, x, y - r, x, y)
      path(c, pink, x, y, x + r, y, x, y + r + 5)
      glow(c, x, y, mint, r * 1.8)
      c.restore()
    }
    box(c, ink, -59, 40, 30, 30)
    path(c, '#ffe79b52', -26, 33, 45, -38, 54, 22, -26, 38)
    for (const x of [-55, -35]) {
      disc(c, x, 22, 10, ink)
      disc(c, x, 22, 8, brass)
      for (let k = 0; k < 4; k++)
        disc(c, x + Math.cos(t * 4 + k * 1.57) * 5, 22 + Math.sin(t * 4 + k * 1.57) * 5, 3, ink)
    }
    box(c, dark, -65, 30, 40, 20)
    glow(c, -25, 35, gold, 16)
  } else {
    box(c, '#262351', -58, -4, 116, 59)
    for (let j = 0; j < 54; j++)
      box(c, j % 3 ? '#543865' : blue, ((j * 73 + t * 6) % 105) - 54, ((j * 59) % 55) - 3, 9, 1)
    for (const x of [-52, 52]) {
      box(c, dark, x, -43, 5, 93)
      box(c, brass, x, -43, 4, 8)
    }
    for (let j = 0; j < 105; j++) {
      const y = -36 + Math.round(10 * Math.sin((j * Math.PI) / 105))
      box(c, ink, j - 51, y, 2, 2)
      if (j % 17 === 10 && choice === 1) {
        bar(c, j - 51, y, j - 51, y + 6, dark)
        box(c, brass, j - 55, y + 6, 9, 12)
        box(c, white, j - 53, y + 7, 5, 10)
        glow(c, j - 51, y + 12, gold, 24)
      }
    }
    for (let j = 0; j < (choice === 2 ? 7 : 1); j++) {
      c.save()
      c.translate(j ? ((j * 37) % 94) - 45 : 0, ((j * 7) % 39) + 5 + Math.sin(t * 2 + j) * 2)
      if (j) c.scale(0.48, 0.48)
      path(c, white, -18, -3, -9, 8, 10, 8, 18, -3, 7, 2, 0, -12, -7, 2)
      path(c, '#ed9ab4', 0, -12, 0, 5, 9, 1)
      path(c, '#95ddff', -18, -3, -9, 8, 10, 8)
      glow(c, 0, 4, blue, 14)
      c.restore()
    }
    if (choice === 1) {
      box(c, brass, 39, 33, 12, 17)
      box(c, white, 41, 35, 8, 13)
      glow(c, 45, 42, gold, 27)
    }
  }
  c.restore()
}

let cel: HTMLCanvasElement | undefined
export function printFare(c: Ctx, row: number, choice: number, travel: number, take?: Take) {
  const w = c.canvas.width,
    h = c.canvas.height
  const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches
  const clock = take ? take.elapsed : travel
  const t = quiet ? 1.6 : clock
  const bottom = take?.bottom ?? 0.19
  const span = Math.max(0.4, 1 - bottom) * h
  const scale = Math.max(0.7, Math.min(w / 270, span / 138))
  const x = Math.ceil(w / scale / 2),
    y = Math.ceil(span / scale / 2)
  cel ??= document.createElement('canvas')
  if (cel.width !== x * 2 || cel.height !== 2 * y) {
    cel.width = 2 * x
    cel.height = 2 * y
  }
  const d = cel.getContext('2d')
  if (!d) return
  d.save()
  d.translate(x, y)
  const stacked = y >= 135
  const zoom = Math.min(1.82, y / 134)
  if (take && row === 2) {
    // Carry the waterline out to the edges of the portrait.
    const shore = stacked ? -y * 0.48 - 4 * zoom : -4 - Math.max(0, y - 85) * 0.45
    d.save()
    d.translate(0, shore - 38)
    horizon(d, x, y + 38 - shore, 0)
    d.restore()
    box(d, '#262351', -x, shore, 2 * x, y - shore)
    for (let j = 0; j < 2 * (y - shore); j++) {
      box(
        d,
        j % 4 ? '#543865' : blue,
        ((j * 91 + t * 6) % (2 * x)) - x,
        shore + ((j * 43.3) % (y - shore)),
        6 + (j % 8),
        1
      )
    }
  } else horizon(d, x, y, take ? 0 : t)
  if (!take) {
    road(d, x, t)
    // A second crash barrier sweeps across the bottom of a tall frame.
    if (y > 90) {
      const top = Math.floor(y * 0.59)
      for (let j = -2; j <= 2; j++) {
        const post = j * 111 - ((t * 207) % 111)
        box(d, dark, post, top, 12, y)
        box(d, violet, post, top, 2, y)
        box(d, brass, post, top + 21, 12, 5)
      }
      box(d, dark, -x, top - 6, 2 * x, 19)
      box(d, pink, -x, top - 6, 2 * x, 2)
      box(d, violet, -x, top + 8, 2 * x, 2)
    }
  } else {
    // On a phone put the story above the speaker. Anchor the figure
    // to the bottom edge even at tablet aspect ratios.
    d.save()
    if (stacked) {
      d.translate(5 - 51 * zoom, -y * 0.48)
      d.scale(zoom, zoom)
    } else if (y > 85) d.translate(0, -(y - 85) * 0.45)
    if (row === 1) {
      for (const i of [-6, 108]) box(d, ink, i, 28, 6, y)
      box(d, ink, -15, 43, 131, 9)
      box(d, brass, -14, 43, 130, 1)
    } else if (row === 0) {
      box(d, ink, -1, 35, 115, 7)
      for (const i of [4, 102]) box(d, ink, i, 42, 7, y)
    }
    seat(d, row, choice, t)
    d.restore()
    d.save()
    const portrait = stacked ? Math.min(2.03, zoom * 1.15) : Math.min(1.23, y / 74)
    d.translate(stacked ? 69 * portrait - 26 : 69 * (portrait - 1), y - 78 * portrait)
    d.scale(portrait, portrait)
    const deliveryTime = delivery.take(take.text, take.elapsed, take.duration)
    resident(
      d,
      row,
      t,
      !quiet && !take.listen && deliveryTime.voice > 0 && deliveryTime.speech < take.duration,
      !quiet && Math.sin(t * 1.77) > 0.35
    )
    d.restore()
  }
  for (let i = 0; i < y * 2; i += 2) box(d, '#0a062222', -x, i - y, x * 2, 1)
  d.restore()
  c.save()
  c.imageSmoothingEnabled = false
  box(c, dark, 0, 0, w, h)
  c.drawImage(cel, 0, 0, w, span)
  c.restore()
}
