import { atlas, trim, type Pose } from './street-sprites'
import type { Lang } from './engine'

export type Ctx = CanvasRenderingContext2D
export const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n))
export const words = (lang: Lang, ru: string, de: string, en: string) => (lang === 'ru' ? ru : lang === 'de' ? de : en)
export const white = '#fff6e3',
  blue = '#5cfff7',
  rose = '#ff2961',
  gold = '#ffc05a',
  dark = '#0a081d'

export function box(c: Ctx, col: string, x: number, y: number, w: number, h: number) {
  c.fillStyle = col
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h))
}

export function path(c: Ctx, col: string, ...pts: number[]) {
  c.fillStyle = col
  c.beginPath()
  c.moveTo(Math.round(pts[0]), Math.round(pts[1]))
  for (let i = 2; i < pts.length; i += 2) c.lineTo(Math.round(pts[i]), Math.round(pts[i + 1]))
  c.closePath()
  c.fill()
}

export function text(
  c: Ctx,
  value: string,
  x: number,
  y: number,
  col = white,
  size = 12,
  align: CanvasTextAlign = 'center'
) {
  c.font = 'bold ' + size + 'px "IBM Plex Mono", monospace'
  c.textAlign = align
  c.textBaseline = 'middle'
  c.lineWidth = 3
  c.strokeStyle = dark
  c.lineJoin = 'round'
  c.strokeText(value, Math.round(x), Math.round(y))
  c.fillStyle = col
  c.fillText(value, Math.round(x), Math.round(y))
}

function fade(c: Ctx, top: number, bottom: number, a: string, b: string) {
  const g = c.createLinearGradient(0, top, 0, bottom)
  g.addColorStop(0, a)
  g.addColorStop(1, b)
  c.fillStyle = g
  c.fillRect(0, top, 640, bottom - top)
}

function fallback(c: Ctx) {
  fade(c, 0, 240, '#170c38', '#db2b77')
  c.fillStyle = gold
  c.beginPath()
  c.arc(340, 142, 58, 0, Math.PI * 2)
  c.fill()
  for (let i = 0; i < 36; i++) {
    const y = 122 + ((i * 71) % 80)
    box(c, '#301947', i * 18, y, 19, 220)
    box(c, '#783976', i * 18, y, 3, 200)
    for (let n = 0; n < 6; n++) box(c, n % 3 ? '#a8488d' : gold, i * 18 + 6, y + n * 8 + 5, 9, 2)
  }
  fade(c, 202, 360, '#161337', '#541451')
}

function crane(c: Ctx, x: number, y: number, col: string, t: number) {
  // Upper crane, dangling service cables and ribbed girders.
  for (let i = 0; i < 2; i++) {
    c.strokeStyle = i === 0 ? '#191334' : '#321644'
    c.lineWidth = i === 0 ? 2 : 1
    c.beginPath()
    c.moveTo(x, 4 + i * 12)
    c.quadraticCurveTo(x + 116, 103 + i * 25, x + 340, -31)
    c.stroke()
  }
  box(c, dark, x - 17, 0, 34, y)
  box(c, '#301838', x - 11, 0, 23, y)
  for (let k = 0; k < y; k += 42) {
    path(c, dark, x - 12, k, x + 10, k + 30, x + 10, k + 40, x - 12, k + 10)
    box(c, '#542549', x - 18, k, 39, 4)
    box(c, col, x + 15, k + 9, 2, 24)
  }
  box(c, dark, x - 22, y - 45, 44, 45)
  box(c, '#3b1a39', x - 18, y - 38, 35, 16)
  box(c, col, x - 15, y - 35, 28, 2)
  if (t % 120 < 92) {
    box(c, '#ff496529', x - 17, y - 102, 38, 53)
    box(c, col, x - 16, y - 94, 6, 40)
    box(c, white, x - 15, y - 92, 2, 36)
  }
}

// Industrial platforms have a sharp light edge and a darker, recessed lower lip.
export function girder(c: Ctx, x: number, y: number, w: number, col: string, depth = 25) {
  box(c, dark, x, y, w, depth)
  box(c, '#6e3969', x + 2, y + 2, w - 4, 5)
  box(c, col, x, y, w, 3)
  box(c, white, x + 1, y, w - 2, 1)
  box(c, '#2c2146', x + 1, y + 9, w - 2, depth - 12)
  box(c, '#542750', x + 1, y + 10, w - 2, 2)
  for (let i = 3; i < w - 10; i += 16) {
    if (i < 42 || i > w - 50)
      path(c, '#ac5160', x + i, y + 9, x + i + 8, y + 9, x + i + 3, y + depth - 4, x + i - 3, y + depth - 4)
    else {
      box(c, dark, x + i, y + 12, 11, depth - 16)
      box(c, '#53294a', x + i, y + 15, 10, 1)
    }
  }
  box(c, col, x + 2, y + 6, 3, depth - 9)
  box(c, col, x + w - 5, y + 6, 3, depth - 9)
}

function rail(c: Ctx, y: number, offset: number, col: string) {
  for (let i = -1; i < 12; i++) {
    const x = i * 64 - (offset % 64)
    box(c, dark, x, y - 36, 6, 36)
    box(c, '#7c3b75', x, y - 32, 2, 30)
    box(c, col, x, y - 35, 6, 3)
    path(c, '#180f2d', x + 4, y - 8, x + 4, y - 12, x + 64, y - 28, x + 64, y - 24)
    box(c, dark, x, y - 30, 65, 4)
    box(c, '#73387a', x, y - 30, 65, 1)
  }
}

function deck(c: Ctx, y: number, offset: number, col: string, time: number) {
  rail(c, y, offset, col)
  fade(c, y, 360, '#51315e', '#150c2a')
  box(c, col, 0, y, 640, 2)
  box(c, dark, 0, y + 3, 640, 5)
  for (let i = 0; i < 10; i++) {
    const x = i * 79 - (offset % 79)
    path(c, '#251935', x - 79, y + 6, x - 66, y + 6, x - 82, y + 6 + (360 - y) * 0.8, x - 90, y + 6 + (360 - y) * 0.8)
    box(c, '#794a79', x - 73, y + 7, 49, 1)
    box(c, col, x - 70, y + 8, 26, 1)
  }
  for (let i = 0; i < 5; i++) {
    const row = y + 6 + Math.round(i * 14 + i * i * 5)
    box(c, dark, 0, row, 640, 2)
    box(c, '#7a3d68', 0, row + 2, 640, 1)
    for (let j = 0; j < 7; j++) {
      const x = j * 129 - 50 - (offset % 129)
      path(c, '#140c2e', x, row + 2, x + 2, row + 2, x - 2, row + i * 10 + 21, x - 4, row + i * 10 + 21)
      box(c, '#834970', x + 5, row + 4, 3, 1)
      box(c, '#834970', x - 6, row + 4, 3, 1)
    }
  }
  for (let i = 0; i < 175; i++) {
    const row = y + 6 + ((i * 37) % (355 - y)),
      wobble = Math.floor((time + i * 9) / 7) % 6
    const x = (i * 349 - offset + wobble) % 744
    box(c, i % 3 ? col + '55' : '#f75c924d', ((x + 744) % 744) - 62, row, 4 + ((i * 23) % 36), 1)
  }
  girder(c, -10, 339, 660, col)
  for (let i = -1; i < 8; i++) {
    const x = i * 100 - (offset % 100)
    box(c, dark, x, 339, 43, 20)
    box(c, '#542b50', x + 2, 342, 39, 14)
    box(c, col, x + 6, 346, 32, 4)
    box(c, white, x + 7, 347, 30, 1)
  }
}

export function water(c: Ctx, t: number, offset: number) {
  const tint = offset < 2000 ? rose : offset < 4810 ? '#ab88ed' : blue
  fade(c, 315, 360, offset < 2000 ? '#d32782' : '#414181', '#070921')
  // Reverse a shallow slice of the scene into the flood, wavy scanlines
  // spaced further apart at the near edge. The HUD is drawn afterwards.
  c.save()
  const source = c.canvas
  if (source?.width) {
    c.globalAlpha = 0.72
    for (let i = 0; i < 15; i++) {
      const d = Math.round((2 + i * 0.45) * Math.sin(t * 0.13 + i))
      c.drawImage(source, 0, 308 - i * 6, 640, 5, d, 315 + i, 640, 1)
    }
  }
  c.restore()
  for (let i = 0; i < 122; i++) {
    const u = (i * 177 - Math.floor(t / ((i % 3) + 1)) * 2 - offset) % 700
    box(c, i % 3 ? tint + '6b' : '#f7baff77', ((u + 700) % 700) - 55, 316 + ((i * 13) % 14), 2 + ((i * 13) % 27), 1)
  }
  for (let i = 0; i < 80; i++) {
    const y = Math.round(314 + Math.sin((t + i * 6) * 0.08) * 2)
    box(c, tint + 'ae', i * 8, y, 8, 2)
    box(c, i % 3 ? white : tint, i * 8, y, 8, 1)
  }
}

function stadium(c: Ctx, t: number, crew: HTMLImageElement | null, hero: number, count: number, cheer: number) {
  // The waterfront arena carries a pirate feed on its suspended videowall.
  for (const x of [165, 470]) {
    box(c, dark, x, 0, 6, 104)
    box(c, '#72345a', x + 1, 0, 2, 91)
  }
  path(c, dark, 112, 72, 528, 72, 507, 185, 133, 185)
  path(c, '#803867', 119, 78, 521, 78, 501, 179, 139, 179)
  path(c, dark, 122, 80, 518, 80, 499, 177, 141, 177)
  box(c, rose, 134, 74, 372, 2)
  box(c, rose, 151, 180, 338, 2)
  if (crew?.naturalWidth) {
    const sw = crew.naturalWidth / 3,
      sh = crew.naturalHeight / 2
    for (let i = 0; i < count; i++) {
      const left = i === 0 || (count === 3 && i === 2)
      const x = count === 3 ? 149 + i * 115 : i === 0 ? 153 : 365
      const w = count === 3 ? 112 : 122
      const id = (hero + i) % 3
      c.save()
      c.translate(x + (left ? 0 : w), 86)
      if (!left) c.scale(-1, 1)
      c.imageSmoothingEnabled = true
      c.drawImage(crew, sw * id, sh * 0.053, sw * 0.99, sh * 0.81, 0, 0, w, 85)
      box(c, trim[id % 3] + '1d', 0, 0, w, 85)
      box(c, trim[id % 3], 0, 81, w, 4)
      c.restore()
    }
  }
  if (count === 2) {
    for (let j = 0; j < 21; j++) {
      const h = 7 + Math.round(20 * Math.abs(Math.sin(j * 0.2 + t * 0.081) * Math.cos(j * 0.8 - t * 0.03)))
      box(c, j % 4 ? rose : '#9b3959', 279 + j * 4, 128 - h, 3, 2 * h)
    }
    text(c, 'VS', 320, 127, white, 30)
  }
  for (let y = 85; y < 173; y += 3) box(c, '#07061b65', 143, y, 354, 1)
  for (let i = 0; i < 42; i++) {
    const x = i * 17 - 25
    const y =
      228 + ((i * 29) % 25) + Math.round(3 * Math.sin(t * 0.14 + i) - cheer * (8 + 5 * Math.sin(i * 0.68 + t * 0.27)))
    if (i % 3 === 0) {
      const h = y - 14 - 10 * cheer + Math.round(7 * Math.sin(t * 0.21 + i))
      path(c, dark, x + 3, y + 21, x + 13, h, x + 20, h, x + 9, y + 33)
      box(c, dark, x + 12, h - 5, 8, 7)
      box(c, i % 2 ? rose : blue, x + 11, h + 2, 8, 2)
    }
    box(c, dark, x - 6, y, 14, 17)
    box(c, '#482252', x - 6, y, 13, 2)
    path(c, dark, x - 15, 276, x - 11, y + 17, x, y + 12, x + 11, y + 17, x + 15, 276)
    box(c, i % 3 ? '#8f2857' : '#4b659b', x - 6, y + 14, 11, 2)
  }
}

export function painter(mode: 'duel' | 'brawl' | 'jump', hero: number, count: number) {
  const actors = Array.from({ length: count }, (_, i) => (hero + i) % 3)
  if (mode === 'brawl') actors.push(3, 4, 5)
  const get = atlas(actors)
  const docks = typeof Image !== 'undefined' ? new Image() : null
  if (docks) docks.src = mode === 'jump' ? '/dead-air/art/rail.webp' : '/dead-air/art/docks.webp'
  const crew = mode === 'duel' && typeof Image !== 'undefined' ? new Image() : null
  if (crew) crew.src = '/dead-air/art/crew.webp'
  function skyline(c: Ctx, t: number, offset: number, wave = 0, cheer = 0) {
    c.imageSmoothingEnabled = false
    const jump = mode === 'jump',
      duel = mode === 'duel'
    const limit = jump ? 7000 : 1450
    if (docks?.naturalWidth) {
      const pan = Math.round((66 * offset) / limit)
      c.drawImage(docks, -pan, jump ? -6 : -25, 714, 406)
    } else fallback(c)
    const col = duel ? rose : jump ? blue : [blue, gold, rose][wave]
    if (duel) box(c, '#6e062731', 0, 0, 640, 360)
    if (jump) box(c, '#160d4c38', 0, 0, 640, 360)
    const spacing = duel ? 565 : 510
    if (!jump)
      for (let i = -1; i < 3; i++) {
        const px = i * spacing + (duel ? 37 : 30) - (Math.floor(offset * 0.56) % spacing)
        if (px > -360 && px < 669) crane(c, px, jump ? 334 : duel ? 273 : 221, col, t)
      }
    if (duel) stadium(c, t, crew, hero, count, cheer)
    fade(c, 0, 83, '#0c061edb', '#12072c00')
    if (!jump) deck(c, duel ? 276 : 219, offset, col, t)
  }

  function rain(c: Ctx, t: number, offset: number) {
    for (let i = 0; i < 82; i++) {
      const y = ((i * 53 + t * ((i % 4) + 3)) % 369) - 9
      const x = (i * 297 - Math.floor((i * 53 + t * ((i % 4) + 3)) * 0.22) - offset) % 640
      box(c, i % 4 ? '#dca8fe4c' : '#baffff68', (x + 640) % 640, y, 1, 3 + (i % 6))
    }
  }

  function sprite(
    c: Ctx,
    id: number,
    pose: Pose,
    t: number,
    x: number,
    y: number,
    scale: number,
    dir: number,
    reflect = false
  ) {
    const img = get(id, pose, t)
    c.save()
    c.translate(Math.round(x), Math.round(y))
    c.scale(dir * scale, scale)
    c.drawImage(img, -76, -104, 168, 112)
    if (reflect) {
      c.scale(1, -0.28)
      c.globalAlpha = 0.19
      c.drawImage(img, -76, -104, 168, 112)
    }
    c.restore()
  }

  function portrait(c: Ctx, id: number, x: number, y: number) {
    const img = get(id, 'portrait', 0)
    box(c, trim[id], x - 1, y - 1, 31, 31)
    box(c, dark, x, y, 29, 29)
    if (img.width === 168) {
      c.drawImage(img, 68, 16 - (id === 1 || id === 5 ? 4 : 0), 26, 26, x, y, 29, 29)
    } else {
      c.save()
      c.imageSmoothingEnabled = true
      c.imageSmoothingQuality = 'high'
      c.drawImage(img, 72, 0, 192, 192, x, y, 29, 29)
      c.restore()
    }
  }
  return { skyline, rain, sprite, portrait, loading: () => docks?.complete === false || get.loading() }
}

export type Painter = ReturnType<typeof painter>

export function cassette(c: Ctx, x: number, y: number) {
  box(c, dark, x - 11, y - 7, 23, 16)
  box(c, gold, x - 10, y - 6, 21, 13)
  box(c, white, x - 9, y - 5, 19, 2)
  box(c, '#bc4759', x - 8, y - 2, 17, 5)
  box(c, dark, x - 6, y - 1, 4, 3)
  box(c, dark, x + 3, y - 1, 4, 3)
  box(c, '#ffec93', x - 5, y + 4, 11, 3)
}

export function meter(c: Ctx, x: number, y: number, width: number, ratio: number, col: string, h = 7) {
  box(c, dark, x - 1, y - 1, width + 2, h + 2)
  box(c, '#462142', x, y, width, h)
  box(c, col, x, y, Math.ceil(width * clamp(ratio, 0, 1)), h)
  box(c, '#ffffff6b', x, y, Math.ceil(width * clamp(ratio, 0, 1)), 1)
  for (let k = 1; k < 5; k++) box(c, '#20122d80', x + (width * k) / 5, y, 1, h)
}

export function banner(c: Ctx, label: string, y: number, col: string) {
  const w = Math.min(298, 24 + label.length * 8.4)
  path(c, dark, 320 - w + 12, y - 16, 320 + w + 12, y - 16, 320 + w - 12, y + 16, 320 - w - 12, y + 16)
  box(c, col, 320 - w + 12, y - 16, w * 2, 2)
  box(c, col, 320 - w - 12, y + 15, w * 2, 2)
  text(c, label, 320, y + 1, col, 20)
}
