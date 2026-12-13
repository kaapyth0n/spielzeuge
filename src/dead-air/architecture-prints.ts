import { CanvasTexture, SRGBColorSpace } from 'three'
import { rng } from './engine'
import { size, type Tile } from './architecture-atlas'

// The shop interiors, perforated foliage, grime and posters share a single cutout
// sheet. All billboards have a locally drawn fallback if a story illustration
// hasn't loaded. They reuse the original art already served by the game.
export const posters: Tile[] = [0, 1, 2, 3].map((i) => [i * 512, 0, 512, 512])
export const broadcast: Tile = [0, 512, 1024, 384]
export const dance: Tile = [1024, 512, 1024, 384]
export const supper: Tile = [0, 896, 1024, 384]
export const workshop: Tile = [1024, 896, 1024, 384]
export const hatch: Tile = [0, 1280, 512, 512]
export const impeller: Tile = [512, 1280, 512, 512]
export const postersWall: Tile = [1024, 1280, 512, 256]
export const condenser: Tile = [1024, 1536, 256, 256]
export const panel: Tile = [1280, 1536, 256, 256]
export const blades: Tile[] = [0, 1, 2, 3].map((i) => [1536 + i * 128, 1280, 128, 512])
export const feather: Tile = [0, 1792, 512, 256]
export const salt: Tile = [512, 1792, 1024, 256]
export const lantern: Tile = [1536, 1792, 128, 256]
export const noren: Tile = [1664, 1792, 384, 256]
type Paint = string | CanvasGradient | CanvasPattern

export function prints() {
  const rand = rng(206007)
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = size
  const c = sheet.getContext('2d')!
  const night = '#100d22',
    dark = '#211932',
    cream = '#ffefc7',
    sky = '#3af5ff',
    red = '#ff395d'
  function rect(x: number, y: number, w: number, h: number, ink: Paint) {
    c.fillStyle = ink
    c.fillRect(x, y, w, h)
  }
  function grad(y: number, h: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, y, 0, y + h)
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v))
    return g
  }
  function round(x: number, y: number, r: number, ink: Paint, width = 0) {
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    if (width) {
      c.strokeStyle = ink
      c.lineWidth = width
      c.stroke()
    } else {
      c.fillStyle = ink
      c.fill()
    }
  }
  function label(
    s: string,
    x: number,
    y: number,
    px: number,
    ink: Paint,
    w: number,
    font = '900 "Russo One", Arial, sans-serif'
  ) {
    c.fillStyle = ink
    c.font = font.replace(' ', ' ' + px + 'px ')
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(s, x, y, w)
  }
  function path(ink: Paint, ...pts: number[]) {
    c.beginPath()
    c.fillStyle = ink
    for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
    c.fill()
  }
  function glow(x: number, y: number, r: number, ink: string) {
    const glow = c.createRadialGradient(x, y, 0, x, y, r)
    glow.addColorStop(0, ink)
    glow.addColorStop(1, ink.slice(0, 7) + '00')
    rect(x - r, y - r, 2 * r, 2 * r, glow)
  }
  function tile([x, y, w, h]: Tile, fn: () => void) {
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    fn()
    c.restore()
  }
  function dirt(w: number, h: number, n: number) {
    for (let i = 0; i < n; i++) {
      const x = rand() * w,
        y = rand() * h
      rect(
        x,
        y,
        rand() ** 3 * 10 + 0.4,
        rand() < 0.04 ? rand() * 60 : rand() * 3,
        i % 3 === 0 ? '#ffe9b349' : '#1008215d'
      )
    }
  }
  function bolts(x: number, y: number, w: number, h: number) {
    for (const xx of [x + 6, x + w - 6])
      for (const yy of [y + 6, y + h - 6]) {
        round(xx, yy + 1, 3, '#ecbac07f')
        round(xx, yy, 3, night)
      }
  }
  function stickers() {
    for (let i = 0; i < 46; i++) {
      c.save()
      c.translate(i < 20 ? 28 + (i % 10) * 51 : rand() * 512, i < 20 ? 64 + Math.floor(i / 10) * 131 : rand() * 256)
      c.rotate((rand() - 0.5) * 0.49)
      const w = 33 + rand() * 55,
        h = w * (rand() + 0.57)
      const ink = ['#d15a70', '#e6bb73', '#76b9bf', '#b291be', '#ce594c', '#e4c7a6'][i % 6]
      rect(-w / 2, -h / 2, w, h, '#0000008c')
      rect(-w / 2 + 2, -h / 2, w - 4, h - 3, ink)
      rect(-w * 0.4, -h * 0.46, w * 0.8, 6, night)
      if (i % 3 === 1) {
        round(0, -h * 0.07, w * 0.285, dark)
        label('✦', 0, -h * 0.06, w * 0.49, ink, w * 0.56)
      } else if (i % 3 === 0) {
        for (let j = 0; j < 4; j++)
          path(
            night,
            -w * 0.46 + j * w * 0.19,
            h * 0.13,
            -w * 0.18 + j * w * 0.19,
            -h * 0.23,
            -w * 0.06 + j * w * 0.19,
            -h * 0.23,
            -w * 0.32 + j * w * 0.19,
            h * 0.13
          )
      } else label(['89.9', '24', '×', '+', '07', '≡', '42'][i % 7], 0, -h * 0.05, h * 0.54, night, w * 0.82)
      for (let j = 0; j < 4; j++) rect(-w * 0.4, h * 0.25 + j * h * 0.042, w * (0.43 + 0.4 * rand()), 1.5, night)
      rect(-w * 0.23, -h * 0.56, w * 0.51, h * 0.13, '#c7ab8e91')
      c.restore()
    }
    dirt(512, 256, 810)
  }
  tile(postersWall, stickers)
  tile(hatch, () => {
    rect(0, 0, 512, 512, grad(0, 512, '#14172c', '#725671', '#463750', '#19152c'))
    for (let j = 0; j < 4; j++) {
      rect(j * 128, 0, 2, 512, night)
      rect(j * 128 + 2, 0, 2, 512, '#c7ccd347')
      for (let i = 0; i < 4; i++) bolts(j * 128, i * 128, 128, 128)
    }
    for (const x of [16, 36, 49, 460, 469]) {
      rect(x, 0, 9, 512, '#140c1d')
      rect(x + 1, 0, 3, 512, '#9991ab')
      for (const y of [65, 170, 402]) rect(x - 2, y, 13, 9, dark)
    }
    rect(91, 44, 327, 435, night)
    rect(101, 58, 306, 410, grad(58, 410, '#29223e', '#734056', '#43344d', '#231932'))
    for (let k = 0; k < 2; k++) {
      const x = 106 + k * 151
      path('#35243b', x, 73, x + 126, 73, x + 144, 89, x + 144, 444, x, 444)
      rect(x, 83, 137, 19, '#9b4e56')
      rect(x, 202, 137, 60, '#98404e')
      rect(x + 20, 115, 105, 73, night)
      rect(x + 25, 119, 95, 63, grad(119, 63, '#321439', '#e9744a', '#5a334d'))
      for (let j = 0; j < 4; j++) rect(x + 36 + j * 23, 119, 5, 63, night)
      rect(x + 18, 319, 105, 96, night)
      for (let j = 0; j < 11; j++) rect(x + 19, 320 + j * 8, 103, 7, grad(320 + j * 8, 7, '#8f6875', '#20162e'))
      rect(x + k * 110 + 7, 258, 23, 41, night)
      rect(x + k * 110 + 9, 263, 19, 15, cream)
      rect(x + 12, 273, 61, 24, night)
      label('0017', x + 43, 285, 18, '#dca481', 54)
      rect(x + 142, 77, 2, 385, '#d3b3cb75')
    }
    for (const x of [180, 330])
      for (let i = 0; i < 3; i++)
        path('#f5cd96ba', x + i * 23, 236, x + i * 23 + 14, 215, x + i * 23 + 29, 215, x + i * 23 + 15, 236)
    rect(80, 39, 344, 17, night)
    rect(95, 42, 310, 8, cream)
    glow(250, 46, 185, '#ffb06a60')
    rect(55, 210, 29, 59, night)
    rect(59, 214, 21, 18, sky)
    for (let j = 0; j < 16; j++) rect(60 + (j % 4) * 5, 238 + Math.floor(j / 4) * 6, 3, 4, j === 4 ? red : '#9b7a99')
    for (let x = 112; x < 405; x += 19) path('#ecc06f', x, 463, x + 10, 463, x + 19, 452, x + 9, 452)
    dirt(512, 512, 2630)
  })
  // Sealed floodgate drive with a copper rim and indexed pressure ring.
  tile(impeller, () => {
    rect(0, 0, 512, 512, grad(0, 512, '#232338', '#775063', '#222237'))
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) bolts(i * 128, j * 128, 128, 128)
    for (let i = 0; i < 4; i++) {
      c.save()
      c.translate(256, 256)
      c.rotate((i * Math.PI) / 2)
      for (let x = 115; x < 230; x += 14) rect(x, 116, 8, 118, '#140c22')
      round(208, 208, 19, night)
      round(208, 208, 13, '#998081')
      rect(202, 204, 13, 6, dark)
      c.restore()
    }
    round(256, 256, 243, night)
    round(256, 256, 232, '#8e4a4b', 11)
    round(256, 256, 209, '#745777', 18)
    round(256, 256, 194, '#cd774c', 4)
    for (let i = 0; i < 72; i++) {
      c.save()
      c.translate(256, 256)
      c.rotate((Math.PI * 2 * i) / 72)
      rect(-4, -226, 8, i % 6 ? 6 : 14, i % 6 ? '#fcab5a' : cream)
      if (i % 6 === 0) {
        path(
          grad(-188, 178, '#3f2a4d', '#74536a', '#141127'),
          -8,
          0,
          -12,
          -81,
          -67,
          -166,
          -12,
          -187,
          22,
          -115,
          18,
          0
        )
        path('#ca8581', -66, -166, -10, -78, -25, -116)
      }
      c.restore()
    }
    for (const [r, color] of [
      [74, night],
      [62, '#9a6168'],
      [57, dark],
      [31, '#cd4956'],
      [24, night],
    ] as const)
      round(256, 256, r, color)
    label('7', 256, 256, 35, cream, 40)
    dirt(512, 512, 2300)
  })
  tile(condenser, () => {
    rect(0, 0, 256, 256, grad(0, 256, '#b4a1a1', '#b9acaa', '#78727e', '#383148'))
    rect(8, 8, 236, 236, dark)
    for (let i = 0; i < 29; i++) rect(10, 11 + i * 8, 232, 7, grad(11 + i * 8, 7, '#9e9290', '#30293f'))
    rect(16, 14, 55, 12, '#d55241')
    rect(16, 27, 42, 5, cream)
    rect(182, 185, 52, 45, '#ecb96a')
    label('ϟ', 206, 205, 38, night, 29)
    bolts(0, 0, 256, 256)
    dirt(256, 256, 450)
  })
  tile(panel, () => {
    rect(0, 0, 256, 256, grad(0, 256, '#473040', '#875d69', '#30223a'))
    for (let i = 0; i < 36; i++) {
      const x = 12 + rand() * 232,
        px = 15 + rand() * 228
      c.beginPath()
      c.moveTo(x, 0)
      c.bezierCurveTo(x, 176, px, -83 + rand() * 325, px, 256)
      c.strokeStyle = [night, '#914142', '#306283', '#100d20', '#a9775e'][i % 5]
      c.lineWidth = 3 + rand() * 4
      c.stroke()
    }
    rect(19, 22, 146, 153, night)
    rect(19, 22, 140, 145, '#877584')
    rect(23, 26, 132, 137, grad(26, 137, '#36283c', '#544059', '#29283d'))
    for (let i = 0; i < 3; i++) {
      round(52 + i * 40, 52, 19, night)
      round(52 + i * 40, 52, 15, '#c7ad9c')
      path(red, 52 + i * 40, 58, 47 + i * 40, 41, 56 + i * 40, 53)
    }
    for (let i = 0; i < 10; i++) {
      const x = 32 + i * 12
      rect(x, 84, 10, 46, night)
      rect(x + 1, i % 4 ? 90 : 108, 8, 14, i === 3 ? red : '#956378')
      rect(x + 1, 140, 7, 4, i % 3 ? sky : red)
    }
    rect(176, 82, 62, 136, '#ad684b')
    rect(182, 94, 50, 53, night)
    round(207, 118, 16, '#f0345b')
    glow(207, 118, 32, '#f3455978')
    rect(187, 157, 42, 26, cream)
    label('89', 208, 169, 22, dark, 36)
    dirt(256, 256, 500)
  })
  for (const [i, t] of blades.entries())
    tile(t, () => {
      const lit = [red, sky, '#ffb94e', '#fa45be'][i]
      rect(0, 0, 128, 512, grad(0, 512, '#221935', '#100d22', '#2d1331'))
      c.strokeStyle = lit
      c.lineWidth = 4
      c.shadowColor = lit
      c.shadowBlur = 7
      c.strokeRect(8, 8, 112, 496)
      for (let j = 0; j < 3; j++) {
        const glyph = ['8 9 9', '+ 2 4', 'S O L', '★ 8 8'][i].split(' ')[j]
        const y = 141 + j * 108
        label(glyph, 64, y, 94, lit, 86)
        label(glyph, 64, y - 3, 89, cream, 86)
        if (i === 0 && j === 1) round(98, y + 44, 7, cream)
      }
      c.shadowBlur = 0
      for (let j = 0; j < 4; j++) for (const y of [30, 431]) rect(24, y + j * 13, 80, 7, lit)
      for (let y = 0; y < 512; y += 5) rect(0, y, 128, 1, '#130d2537')
    })
  // Each blade is broken into wind-swept leaflets. The texture is bent along
  // a radial spine on the tree rather than standing on a billboard.
  tile(feather, () => {
    path('#396f81', 0, 126, 512, 128, 0, 133)
    for (const dir of [-1, 1])
      for (let i = 0; i < 41; i++) {
        const t = i / 41,
          x = 7 + t * 482
        const w = (0.38 + 0.62 * Math.sin(Math.PI * t)) * (0.67 + 0.34 * rand()) * 122 * (1 - t ** 4) * dir
        const dx = 16 + 64 * Math.sin(t * 2.8)
        const y = 128 + (dir > 0 ? -2 : 2)
        const ink = dir === 1 ? ['#1b4360', '#215b65', '#163153'] : ['#245175', '#326a79', '#3d5c87']
        path(
          ink[i % 3],
          x,
          y,
          x + 12,
          y,
          x + dx * 0.7 + 11,
          y + w * 0.54,
          x + dx,
          y + w,
          x + dx * 0.56,
          y + w * 0.48
        )
        path(
          dir === 1 ? '#132845' : '#649f99',
          x + 2,
          y,
          x + dx * 0.7,
          y + w * 0.54,
          x + dx,
          y + w,
          x + dx * 0.61,
          y + w * 0.58
        )
      }
  })
  tile(salt, () => {
    for (let x = 0; x < 1024; x += 2) {
      const y = 55 + Math.sin(x * 0.04) * 2 + Math.sin(x * 0.113) * 1.3 + rand() * 5
      const rise = rand() ** 5
      rect(x, y, 2, 181 + rand() * 16, '#201e31c4')
      rect(x, y - 2, 2, rand() * 6 + 2, '#ac8584d2')
      if (rand() < 0.4) rect(x, y + 7, 2, rand() * 9, '#694446cc')
      rect(x, y + 25 + rand() * 7, 2, 2 + rand() * 6, '#39616bc9')
      if (rise > 0.16) rect(x, y + 8, 2, rise * 83, '#372e44ea')
      for (let i = 0; i < 4; i++)
        rect(x + rand() * 6, y - 28 + rand() * 205, rand() * 4, rand() * 8, i % 2 ? '#725650be' : '#0e1028d5')
    }
  })
  tile(lantern, () => {
    c.beginPath()
    c.ellipse(64, 128, 60, 106, 0, 0, 2 * Math.PI)
    c.fillStyle = grad(22, 212, '#a82443', '#ff6640', '#ffba67', '#ff6547', '#8d2231')
    c.fill()
    c.save()
    c.clip()
    for (let i = 0; i < 22; i++) rect(0, 26 + i * 10, 128, 2, '#82142c9f')
    round(64, 128, 36, night)
    round(64, 128, 32, cream, 4)
    path(cream, 43, 143, 54, 104, 75, 104, 86, 143, 76, 143, 71, 131, 57, 131, 54, 143)
    c.restore()
    for (const y of [10, 219]) rect(32, y, 64, 27, dark)
  })
  tile(noren, () => {
    for (let i = 0; i < 3; i++) {
      const x = i * 128
      rect(x + 3, 0, 122, 230, grad(0, 230, '#672946', '#cf3d49', '#8b243c'))
      rect(x + 3, 212, 122, 4, '#ffbaa1')
      rect(x + 7, 6, 5, 224, '#451332')
      label('SOL'[i], x + 64, 111, 113, cream, 95)
      path('#e95854', x + 39, 183, x + 90, 183, x + 64, 192)
    }
    dirt(384, 235, 290)
  })
  function ad(i: number, cast?: HTMLImageElement) {
    tile(posters[i], () => {
      const neon = ['#ff366e', '#f544ff', sky, '#ab83ff'][i]
      const title = ['89.9', 'KIRA', 'VEGA', 'NOVA'][i]
      rect(0, 0, 512, 512, grad(0, 512, night, neon, night))
      if (cast) {
        const id = [5, 2, 0, 3][i],
          w = cast.naturalWidth / 3,
          h = cast.naturalHeight / 2
        c.drawImage(cast, (id % 3) * w, Math.floor(id / 3) * h, w, h, 0, 0, 512, 512)
      } else {
        round(256, 209, 139, cream)
        for (let j = 0; j < 20; j++) rect(0, 147 + j * 13, 512, j * 0.5, night)
        round(256, 212, 190, neon, 7)
      }
      rect(0, 241, 512, 271, grad(241, 271, '#09092700', '#130d2d88', night))
      path(neon, 0, 0, 217, 0, 161, 39, 0, 53)
      label('A   ★   89', 84, 24, 29, night, 131)
      for (let j = 0; j < 7; j++) rect(481, 28 + j * 21, 9, 13, j < 5 ? cream : neon)
      for (let j = 0; j < 6; j++) path(neon, 12 + j * 23, 477, 26 + j * 23, 477, 44 + j * 23, 454, 30 + j * 23, 454)
      c.save()
      c.translate(256, 377)
      c.rotate(-0.083)
      c.shadowColor = neon
      c.shadowBlur = 15
      label(title, 3, 7, 128, neon, 454, 'italic 900 "Russo One", Arial, sans-serif')
      c.shadowBlur = 0
      label(title, 0, 1, 128, cream, 454, 'italic 900 "Russo One", Arial, sans-serif')
      path(neon, -73, 72, 225, 57, 51, 81)
      c.restore()
      label('2  0  8  9   •   1  1  /  0  8', 370, 468, 16, cream, 230)
      for (let y = 0; y < 512; y += 5) rect(0, y, 512, 1.35, '#0c0c2e6a')
      for (let k = 0; k < 14; k++) rect(501 * rand(), 510 * rand(), rand() * 73 + 8, 2, rand() < 0.5 ? sky : neon)
      rect(4, 4, 504, 4, neon)
      rect(4, 501, 504, 5, neon)
    })
  }
  function stock(x: number, y: number, n: number) {
    for (let i = 0; i < n; i++) {
      const left = x + i * 15,
        h = rand() * 21 + 18
      rect(left, y - h, 11, h, [dark, '#773751', '#214c59', '#c95f42', '#bc694c'][i % 5])
      rect(left + 3, y - h - 7, 5, 8, night)
      rect(left + 1, y - h + 5, 9, 9, i % 2 ? cream : '#e59949')
      rect(left + 8, y - h * 0.6, 2, h * 0.46, '#ffb4bc52')
    }
    rect(x - 7, y, 15 * n + 10, 10, dark)
    rect(x - 7, y - 1, 15 * n + 10, 2, cream)
  }
  function cafe() {
    rect(0, 0, 1024, 384, grad(0, 384, '#271324', '#a54132', '#ffc868', '#4a1a31', night))
    for (let x = 0; x < 1024; x += 13) rect(x, 0, 3, 384, '#4914255e')
    for (let i = 0; i < 4; i++) {
      rect(i * 250 + 21, 13, 9, 275, '#381723')
      for (let j = 0; j < 2; j++) stock(i * 250 + 38, 154 + j * 71, 15)
    }
    for (let i = 0; i < 7; i++) {
      c.save()
      c.translate(104 + i * 135, 64)
      c.rotate(rand() * 0.12 - 0.06)
      rect(-63, -48, 126, 98, night)
      rect(-61, -46, 122, 93, '#c18656')
      rect(-57, -41, 114, 83, i % 2 ? '#663648' : '#953638')
      for (let j = 0; j < 9; j++) round(-20, 11, rand() * 8 + 10, '#ffa653')
      for (let j = 0; j < 14; j++)
        round(-39 + rand() * 43, rand() * 14 - 8, rand() * 4 + 2, j % 2 ? '#6c963e' : cream)
      path(cream, -47, 0, 8, 0, 0, 22, -39, 22)
      path('#f15d3a', -45, 4, 6, 4, 5, 8, -43, 8)
      for (let j = 0; j < 2; j++) path(night, -22, 4, -18, 4, 5 + j * 11, -27, 1 + j * 11, -27)
      label(String(((i * 3) % 8) + 4) + '₡', 31, 13, 23, cream, 38)
      for (let j = 0; j < 3; j++) rect(12, -29 + j * 8, 31 * rand() + 12, 4, '#ffa95d')
      c.restore()
    }
    for (let i = 0; i < 4; i++) {
      const x = 42 + i * 312
      rect(x - 2, 0, 5, 84, night)
      round(x, 104, 33, '#f97542')
      round(x, 114, 26, '#ffbb6c')
      for (let j = 0; j < 8; j++) rect(x - 30, 85 + j * 6, 60, 2, '#733231')
      rect(x - 14, 70, 28, 8, dark)
      rect(x - 14, 132, 28, 8, dark)
      glow(x, 110, 111, '#ffad4890')
    }
    rect(0, 244, 1024, 140, grad(244, 140, '#a25237', '#6a3540', '#201023'))
    for (let i = 0; i < 64; i++) rect(i * 16, 244, 4, 141, '#281328')
    rect(0, 237, 1024, 19, '#55253b')
    rect(0, 237, 1024, 5, '#ffb980')
    for (let j = 0; j < 5; j++) {
      const x = 126 + j * 195
      rect(x - 5, 199, 21, 38, night)
      for (let i = 0; i < 9; i++) rect(x + i * 2 - 4, 188 - rand() * 12, 1, 25, cream)
      rect(x + 20, 221, 14, 16, '#7c293e')
      rect(x + 19, 217, 16, 5, red)
      rect(x + 37, 222, 16, 15, cream)
    }
    for (let i = 0; i < 6; i++) {
      const x = 79 + i * 174
      rect(x - 8, 279, 16, 95, night)
      rect(x - 41, 267, 82, 21, night)
      rect(x - 40, 265, 80, 10, '#983245')
      rect(x - 37, 264, 75, 4, '#ed774c')
      rect(x - 32, 368, 64, 7, night)
    }
    dirt(1024, 384, 1540)
  }
  function shop() {
    rect(0, 0, 1024, 384, grad(0, 384, night, '#625675', '#3d2942', night))
    for (let i = 0; i < 11; i++) {
      rect(i * 96, 0, 4, 306, '#281731')
      for (let j = 0; j < 19; j++) rect(i * 96 + 3, 7 + j * 15, 75, 1, '#c0d0ff36')
    }
    rect(0, 285, 1024, 99, grad(285, 99, '#a8455d', '#493247', '#110c24'))
    for (let i = -6; i < 7; i++)
      path(dark, 512 + i * 112, 285, 519 + i * 112, 285, 516 + i * 147, 384, 509 + i * 147, 384)
    for (let i = 0; i < 3; i++) {
      const x = i * 315 + 87
      path(night, x - 60, 4, x + 247, 4, x + 200, 31, x, 31)
      rect(x, 25, 210, 8, cream)
      glow(x + 104, 49, 121, '#ffeebf49')
      rect(x, 80, 237, 99, '#25192f')
      for (let j = 0; j < 20; j++) {
        const xx = x + 10 + j * 11
        rect(xx, 96, 5, rand() * 53 + 14, j % 4 === 0 ? '#f5694f' : '#9e94a6')
        round(xx + 3, 96, 5, j % 3 === 0 ? red : cream)
      }
      rect(x - 15, 182, 251, 93, i % 2 ? '#314560' : '#8c3049')
      for (let j = 0; j < 6; j++) rect(x, 187 + j * 12, 221, 3, night)
      stock(x, 182, 5)
    }
    for (let i = 0; i < 2; i++) {
      const x = i * 664 + 86
      rect(x, 43, 47, 268, '#b64442')
      rect(x + 5, 43, 8, 268, '#d97852')
      for (let j = 0; j < 5; j++)
        path(dark, x, 210 + j * 19, x + 47, 193 + j * 19, x + 47, 202 + j * 19, x, 219 + j * 19)
    }
    // A stripped rally coupe on the old alignment rack.
    for (const x of [324, 644]) {
      round(x, 289, 58, night)
      round(x, 289, 42, '#51465c')
      round(x, 289, 38, dark)
      for (let j = 0; j < 6; j++) {
        c.save()
        c.translate(x, 289)
        c.rotate((j * Math.PI) / 3)
        path('#d08a76', 0, 0, 9, -35, 17, -32, 7, 0)
        c.restore()
      }
      round(x, 289, 11, night)
    }
    path(
      dark,
      167,
      289,
      181,
      218,
      328,
      197,
      404,
      138,
      566,
      135,
      684,
      198,
      763,
      209,
      787,
      284,
      709,
      288,
      678,
      239,
      633,
      222,
      592,
      244,
      574,
      289,
      394,
      290,
      362,
      239,
      327,
      225,
      285,
      240,
      258,
      289
    )
    path(
      '#f54843',
      172,
      277,
      187,
      224,
      334,
      202,
      409,
      145,
      566,
      142,
      680,
      200,
      763,
      213,
      776,
      268,
      702,
      267,
      677,
      231,
      639,
      216,
      597,
      228,
      577,
      277,
      387,
      279,
      363,
      230,
      324,
      214,
      278,
      228,
      260,
      276
    )
    path('#551c36', 180, 277, 181, 248, 255, 248, 235, 277)
    path('#a73245', 385, 247, 586, 247, 568, 277, 390, 277)
    path('#19283b', 351, 203, 418, 149, 552, 149, 641, 200)
    path('#5c7393', 359, 200, 425, 151, 461, 151, 426, 200)
    path(cream, 352, 206, 722, 207, 521, 212)
    path(cream, 411, 266, 451, 222, 476, 222, 435, 266)
    path(cream, 449, 266, 494, 222, 502, 222, 463, 266)
    rect(181, 226, 60, 18, '#ffdb98')
    glow(201, 235, 77, '#ffcf737b')
    rect(725, 214, 44, 19, red)
    for (const x of [867, 940])
      for (let i = 0; i < 5; i++) {
        rect(x, 307 - i * 28, 66, 23, night)
        rect(x, 308 - i * 28, 63, 4, '#50465e')
      }
    dirt(1024, 384, 760)
  }
  function interior(t: Tile, img?: HTMLImageElement) {
    tile(t, () => {
      if (img) {
        const h = (img.naturalWidth * 384) / 1024
        const x = t === dance ? img.naturalWidth * 0.51 : 0
        if (t === dance) c.drawImage(img, x, 0, img.naturalWidth - x, img.naturalHeight, 0, 0, 1024, 384)
        else c.drawImage(img, 0, (img.naturalHeight - h) * 0.58, img.naturalWidth, h, 0, 0, 1024, 384)
      } else if (t === workshop || t === broadcast) shop()
      else cafe()
      rect(0, 0, 1024, 384, grad(0, 384, '#100920ce', '#19194212', '#04052b2e', '#0f0b22c7'))
      for (let i = 0; i < 6; i++) {
        const x = rand() * 1280
        path('#bad2f512', x, 0, x + 62, 0, x - 110, 384, x - 172, 384)
        path('#e0fbff17', x + 74, 0, x + 85, 0, x - 87, 384, x - 98, 384)
      }
      for (let i = 0; i < 7; i++) rect(0, i * 7, 1024, 4, '#110f267c')
      for (let i = 0; i < 4; i++) {
        const x = 85 + 251 * i
        rect(x, 15, 204, 6, t === supper ? cream : sky)
        glow(x + 100, 23, 102, t === supper ? '#ffa55164' : '#55e9ff48')
      }
    })
  }
  for (const t of [broadcast, dance, workshop, supper]) interior(t)
  for (let i = 0; i < 4; i++) ad(i)

  const texture = new CanvasTexture(sheet)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 2
  let closed = false
  texture.addEventListener('dispose', () => {
    closed = true
  })
  async function load(name: string) {
    const img = new Image()
    img.src = '/dead-air/art/' + name + '.webp'
    try {
      await img.decode()
      return img
    } catch {
      return undefined
    }
  }
  void Promise.all([load('crew'), load('studio'), load('date2')]).then(([cast, mic, disco]) => {
    if (closed) return
    if (cast) for (let i = 0; i < 4; i++) ad(i, cast)
    if (mic) interior(broadcast, mic)
    if (disco) interior(dance, disco)
    texture.needsUpdate = true
  })
  return texture
}
