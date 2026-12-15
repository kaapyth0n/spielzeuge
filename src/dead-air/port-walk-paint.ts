import { rng } from './engine'
import { bit, type Tide } from './tide'
import type { Take } from './port-stage'
import { walkMarks } from './port-walk-spots'

type C = CanvasRenderingContext2D
const plum = '#241534',
  cream = '#fff1bd',
  mint = '#66ffe5',
  blue = '#326299',
  pink = '#ff3566',
  apricot = '#ff9346'
const angles = Math.PI * 2
function oval(c: C, color: string, x: number, y: number, w: number, h = w) {
  c.fillStyle = color
  c.beginPath()
  c.ellipse(x, y, w, h, 0, 0, angles)
  c.fill()
}
function path(c: C, color: string, svg: string, width = 0) {
  const p = new Path2D(svg)
  if (width) {
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke(p)
  } else {
    c.fillStyle = color
    c.fill(p)
  }
}
function sole(c: C, x: number, y: number, angle: number, side: number, color: string) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(side, 1)
  path(c, color, 'M-10 5 Q-25 -40 0 -39 Q18 -38 10 4 L-8 5 M-9 11 L8 10 Q19 39 -2 36 Q-14 36 -9 11')
  for (let j = 0; j < 3; j++) path(c, cream, `M-9 ${-22 + j * 8} l8 3 10 -5`, 2)
  c.restore()
}
function flats(c: C, answer: number) {
  const random = rng(7312)
  // Successive high water marks break into streaks along the tidal edge.
  const wash = c.createLinearGradient(0, 0, 512, 0)
  for (const [x, color] of [
    [0, '#bcdef500'],
    [0.19, '#97cadbbc'],
    [0.62, '#d0cec8cf'],
    [1, '#c7ebff00'],
  ] as const)
    wash.addColorStop(x, color)
  for (let k = 0; k < 13; k++) {
    c.beginPath()
    c.moveTo(0, 0)
    for (let x = 0; x <= 512; x += 2) {
      const phase = x * 0.046 + Math.sin(x * 0.074) + k * 0.51
      const bank = 453 - 156 * ((x - 242) / 268) ** 2
      const y = bank - 28 * k + 26 * Math.sin(phase) + 8 * Math.sin(phase * 3) + random() * 21
      c.lineTo(x, y)
      c.fillStyle = random() > 0.5 ? '#e4e7fd64' : '#81cdf564'
      c.fillRect(x, y + random() ** 2 * 43, random() * 13, random() * 4)
    }
    c.lineTo(512, 0)
    c.globalAlpha = 0.14
    c.fillStyle = wash
    c.fill()
    c.globalAlpha = 0.46
    c.strokeStyle = wash
    c.lineWidth = random() * 5
    c.stroke()
    c.globalAlpha = 1
  }
  if (answer === 0) {
    for (const dir of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const foot = i % 2 ? 1 : -1
        const x = 255 + dir * (57 - i * 3) + foot * 14 + Math.sin(i * 0.63) * 23
        const y = 429 - i * 70 + dir * 16
        sole(c, x - 1, y + 4, 0.21 * foot - 0.12, foot, cream)
        sole(c, x, y, 0.21 * foot - 0.12, foot, dir < 0 ? '#294370' : '#772444')
      }
  } else if (answer === 1) {
    const course =
      'M254 77 C142 32 49 108 77 238 C99 341 167 418 264 423 S474 364 414 282 C349 204 214 345 198 239 C183 140 347 261 404 183 S361 50 254 77 Z'
    path(c, cream, course, 53)
    path(c, plum, course, 46)
    c.setLineDash([13, 15])
    path(c, mint, course, 4)
    c.setLineDash([])
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) {
        c.fillStyle = (i + j) % 2 ? plum : cream
        c.fillRect(226 + i * 12, 54 + j * 13, 12, 13)
      }
    path(c, pink, 'M243 394 L282 421 L245 448 L259 421Z')
    path(c, cream, 'M285 316H348L340 376H295Z M343 325 Q379 319 352 355H339')
    path(c, pink, 'M283 319H352 M300 348H335', 8)
    c.setLineDash([5, 3])
    path(c, '#291632bf', 'M317 4Q253 11 214 85T89 166M340 9Q264 33 231 96T116 181', 10)
    c.setLineDash([])
  }
}
function dance(c: C, answer: number) {
  c.fillStyle = answer === 1 ? pink : '#ffe5af'
  c.fillRect(0, 0, 512, 512)
  if (answer === 1) {
    oval(c, cream, 256, 216, 181)
    for (let i = 0; i < 6; i++) {
      c.fillStyle = apricot
      c.fillRect(0, 238 + i * 25, 512, 5 + i * 2)
    }
    path(c, plum, 'M0 315L85 255 176 326 257 268 315 299 397 241 512 322V512H0Z')
    path(
      c,
      plum,
      'M117 336 Q151 319 166 259 Q170 224 206 202 L196 169 Q176 125 207 132 L170 117 135 64 94 31 Q151 29 176 89 L226 113 Q267 85 267 130 L315 142 409 83 427 91 325 179 249 162 244 196 Q260 211 335 225 L283 278 Q309 292 321 347 L279 349 Q272 302 231 283 L221 247 146 343Z'
    )
    oval(c, plum, 236, 86, 29, 33)
    path(c, plum, 'M222 64 Q165 85 159 151 Q150 218 65 189 Q119 178 122 129 Q126 44 222 64')
    path(c, pink, 'M206 206L249 194 M191 216Q255 237 309 217', 7)
    path(c, apricot, 'M338 419 Q476 382 448 334 C419 297 320 341 355 363 Q418 411 347 423 Q264 440 206 409', 18)
    oval(c, apricot, 112, 403, 47, 42)
    path(c, mint, 'M114 360Q64 360 58 309Q108 313 114 360 M118 357Q145 318 178 340Q159 370 118 357')
  } else {
    c.fillStyle = '#b99a7d'
    for (let y = 50; y < 500; y += 32) c.fillRect(19, y, 474, 1.7)
    c.fillStyle = '#d95055'
    c.fillRect(60, 0, 2, 512)
    oval(c, apricot, 405, 76, 38, 32)
    path(c, '#43755a', 'M404 52 Q364 41 364 10 Q402 15 404 52 M404 52 Q435 21 461 44 Q440 68 404 52')
    if (answer === 0) {
      for (let i = 0; i < 3; i++) {
        const x = 111 + i * 137
        sole(c, x, 258 - i * 25, 1.2, 1, blue)
        sole(c, x + 23, 136 + i * 25, 1.84, -1, '#ba2b59')
      }
      path(c, blue, 'M115 310 C152 383 290 412 393 290 M354 302L401 282 396 327', 9)
      path(c, pink, 'M253 461 Q179 397 225 392 Q244 388 258 410 Q277 379 296 404 Q310 427 253 461Z')
    }
  }
}
function ticket(c: C, answer: number) {
  c.fillStyle = answer === 0 ? mint : cream
  c.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 14; i++) for (const x of [0, 512]) oval(c, plum, x, 20 + 36 * i, 10)
  c.fillStyle = plum
  c.fillRect(30, 30, 452, 90)
  c.fillStyle = cream
  c.font = 'bold 86px monospace'
  c.fillText('07', 54, 104)
  for (let i = 0; i < 12; i++) c.fillRect(190 + 22 * i, 57, 3 + ((i * i) % 11), 48)
  if (answer === 1) {
    oval(c, plum, 256, 183, 29)
    oval(c, plum, 256, 405, 43)
    path(c, plum, 'M102 392 Q157 357 157 282 C157 140 355 140 355 282 Q355 357 410 392Z')
    path(c, apricot, 'M138 375H375M193 312Q188 238 243 214', 20)
    path(c, plum, 'M99 315Q60 252 126 180M413 315Q452 252 386 180', 19)
    return
  }
  if (answer === 0) {
    for (let i = 0; i < 4; i++) {
      const x = 92 + 108 * i
      oval(c, plum, x, 256 - (i % 2) * 37, 32, 26)
      oval(c, plum, x, 381 + (i % 2) * 37, 32, 26)
      path(c, plum, `M${x + 25} ${253 - (i % 2) * 37}v-76 M${x + 25} ${378 + (i % 2) * 37}v-76`, 12)
    }
    return
  }
  path(c, plum, 'M87 187H423V362H87Z M142 182L191 139H318L368 182Z M124 391H388L421 453H378L365 429H148L134 453H86Z')
  for (const x of [117, 272]) {
    c.fillStyle = cream
    c.fillRect(x, 204, 122, 87)
    oval(c, apricot, x + 62, 328, 17)
  }
}
function frequency(c: C, answer: number) {
  c.fillStyle = '#0e102b'
  c.fillRect(0, 0, 512, 512)
  c.fillStyle = mint
  c.font = 'bold 198px monospace'
  c.fillText('6.68', 16, 219)
  c.fillStyle = '#483460'
  for (let i = 0; i < 23; i++) c.fillRect(18 + i * 21, 252, 2, 232)
  if (answer === 0) path(c, pink, 'M0 383 H101 L130 328 156 450 194 271 221 403 256 380 H512', 14)
  if (answer === 1) {
    path(c, pink, 'M233 293 L150 368 233 443 Z M138 293 L55 368 138 443 Z')
    c.font = '900 210px monospace'
    c.fillStyle = cream
    c.fillText('B', 317, 447)
  }
}

// The same prints appear in the street, in the close-up and on the 2D fallback.
export function walkPrint(id: number, answer: number, size = 512) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const c = canvas.getContext('2d')!
  c.scale(size / 512, size / 512)
  c.lineCap = 'round'
  c.lineJoin = 'round'
  if (id === 0) flats(c, answer)
  else if (id === 1) ticket(c, answer)
  else if (id === 2) dance(c, answer)
  else if (id === 3) {
    if (answer === 1) {
      oval(c, apricot, 256, 230, 174)
      path(c, cream, 'M141 119H371V379H141Z')
      path(c, plum, 'M106 119H406M106 379H406M171 119V379M341 119V379M166 98Q256 -5 346 98', 32)
    } else
      for (const x of [132, 380]) {
        c.save()
        c.translate(x, 238)
        path(c, mint, 'M0 -144 L29 -31 L114 0 L30 30 L0 152 L-27 31 L-116 0 L-30 -31Z')
        c.restore()
      }
  } else if (id === 4) {
    if (answer === 1) {
      path(c, pink, 'M98 216H352V284H98Z')
      path(c, cream, 'M151 213V283M293 213V283', 20)
      path(c, apricot, 'M89 303 L369 303 394 84 462 84', 35)
      for (const x of [141, 320]) oval(c, mint, x, 386, 46)
    } else {
      path(c, mint, 'M39 430L90 80H419L469 431M55 80H459', 27)
      path(c, cream, 'M189 80L147 328 M348 80L306 328', 16)
      path(c, pink, 'M120 328H338', 48)
    }
  } else frequency(c, answer)
  if (id === 1 || id === 2 || id === 5) {
    const random = rng(146)
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = i % 2 ? '#12032121' : '#fff5df33'
      c.fillRect(random() * 512, random() * 512, random() * 5, random() * 4)
    }
    c.fillStyle = '#15062c22'
    for (let y = 0; y < 512; y += 6) c.fillRect(0, y, 512, 1.5)
  }
  return canvas
}

const prints = new Map<number, HTMLCanvasElement>()
let photo: HTMLImageElement | undefined
let close: HTMLCanvasElement | undefined
let subject = -1,
  stamp = -1
// Only the 2D fallback loads the illustrated stills. Frame the same keepsake
// at a readable size above the live sheet, including on a portrait phone.
export function paintWalkClose(c: C, walk: NonNullable<Take['walk']>, bottom: number) {
  const { id, answer, revisit, beat, age, notes } = walk
  if (!photo || subject !== id) {
    subject = id
    photo = new Image()
    photo.src = '/dead-air/art/date' + id + '.webp'
  }
  const w = c.canvas.width,
    h = c.canvas.height,
    head = h * Math.max(0.3, 1 - bottom)
  c.save()
  c.fillStyle = '#170e2d'
  c.fillRect(0, 0, w, h)
  if (photo.complete && photo.naturalWidth) {
    const scale = Math.max(w / photo.naturalWidth, head / photo.naturalHeight)
    const iw = photo.naturalWidth * scale,
      ih = photo.naturalHeight * scale
    // The face is in the left third in every print.
    c.drawImage(photo, (w - iw) * 0.22, (head - ih) * 0.134, iw, ih)
  }
  const fade = c.createLinearGradient(0, 0, 0, head)
  fade.addColorStop(0, '#10072899')
  fade.addColorStop(0.27, '#17083108')
  fade.addColorStop(0.77, '#12062625')
  fade.addColorStop(1, '#140b29')
  c.fillStyle = fade
  c.fillRect(0, 0, w, h)
  if (beat >= 0) {
    c.globalAlpha = Math.max(0, 0.52 - age * 1.4)
    const tint = bit(notes, beat) ? pink : mint
    const pulse = c.createLinearGradient(0, head * 0.64, 0, head)
    pulse.addColorStop(0, tint + '00')
    pulse.addColorStop(1, tint)
    c.fillStyle = pulse
    c.fillRect(0, head * 0.64, w, head * 0.36)
    c.globalAlpha = 1
  }
  if (answer >= 0) {
    const key = id * 2 + answer
    if (!close || stamp !== key) {
      close = walkPrint(id, answer)
      stamp = key
    }
    const size = Math.min(w * (revisit ? 0.49 : 0.36), head * (revisit ? 0.64 : 0.51))
    c.translate(w - size * 0.65 - w * 0.066, head * (w < head ? 0.595 : 0.516))
    c.rotate(0.078)
    c.scale(size, size)
    c.shadowColor = '#0d071ecc'
    c.shadowBlur = size * 0.068
    c.fillStyle = cream
    c.fillRect(-0.53, -0.53, 1.06, 1.14)
    c.shadowBlur = 0
    c.fillStyle = plum
    c.fillRect(-0.5, -0.5, 1, 1)
    c.drawImage(close, -0.5, -0.5, 1, 1)
    for (let i = 0; i < 4; i++) {
      c.fillStyle = i === beat ? pink : bit(notes, i) ? '#b4305d' : blue
      c.fillRect(-0.2 + 0.11 * i, 0.532, 0.071, 0.038)
    }
    c.rotate(-0.139)
    c.fillStyle = '#ffbc78d2'
    c.fillRect(-0.092, -0.583, 0.319, 0.107)
  }
  c.restore()
}

export function paintWalkTraces(c: C, game: Tide, angle: number) {
  const { p } = game
  for (const [id, q] of walkMarks.entries()) {
    if (!bit(p.memories, id) || (q.x - p.x) ** 2 + (q.z - p.z) ** 2 > 82 ** 2) continue
    const answer = bit(p.answers, id) ? 1 : 0,
      key = id * 2 + answer
    if (!prints.has(key)) prints.set(key, walkPrint(id, answer, 128))
    c.save()
    c.translate(q.x, q.z)
    c.rotate(angle)
    const w = id === 0 ? 4.8 : 2.8
    if (id === 1 && answer === 0) {
      c.rotate(-0.21)
      c.drawImage(prints.get(key)!, -1.92, -1.69, 2.5, 2.94)
      c.rotate(0.44)
      c.drawImage(prints.get(key)!, -0.47, -1.53, 2.5, 2.94)
    } else c.drawImage(prints.get(key)!, -w / 2, -1.58, w, 3.16)
    c.restore()
  }
}
