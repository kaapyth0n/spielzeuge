import { halo, plain, size, type Tile } from './architecture-atlas'
import { rng } from './engine'

export const floor: Tile = [0, 0, 512, 512]
export const wall: Tile = [512, 0, 512, 512]
export const lid: Tile = [1024, 0, 512, 512]
export const turbine: Tile = [1536, 0, 512, 512]
export const train: Tile = [0, 512, 1024, 384]
export const ocean: Tile = [1024, 512, 1024, 384]
export const posters: Tile[] = [0, 1, 2, 3].map((i) => [i * 256, 896, 256, 384])
export const map: Tile = [1024, 896, 512, 384]
export const stripes: Tile = [1536, 896, 512, 256]
export const danger: Tile = [1536, 1152, 256, 128]
export const plaques: Tile[] = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i * 256, 1280, 256, 128])
export const lockers: Tile = [0, 1408, 1024, 512]
export const lift: Tile = [1024, 1408, 1024, 512]
export const drain: Tile = [0, 1920, 1024, 128]
export const strip: Tile = [1024, 1920, 1024, 128]
export const stopColors = [0xb68aff, 0x53ffb7, 0xf5a54f, 0x63d9ff, 0xfb649b, 0xffbb5c, 0x72ffff, 0xc0adff]

export function metroArt() {
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = size
  const c = sheet.getContext('2d')!
  const rand = rng(742)
  const night = '#061429',
    salt = '#e0f9f0',
    sea = '#326888'
  const grit = document.createElement('canvas')
  grit.width = grit.height = 256
  const g = grit.getContext('2d')!,
    data = g.createImageData(256, 256)
  for (let i = 0; i < data.data.length; i += 4) {
    data.data[i] = data.data[i + 1] = data.data[i + 2] = rand() > 0.42 ? 1 : 235
    data.data[i + 3] = 32 * rand() ** 3
  }
  g.putImageData(data, 0, 0)
  const noise = c.createPattern(grit, 'repeat')!
  function fill(x: number, y: number, w: number, h: number, ink: string | CanvasGradient | CanvasPattern) {
    c.fillStyle = ink
    c.fillRect(x, y, w, h)
  }
  function circle(x: number, y: number, r: number, ink: string) {
    c.fillStyle = ink
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
  }
  function polygon(ink: string, ...xy: number[]) {
    c.fillStyle = ink
    c.beginPath()
    for (let i = 0; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1])
    c.fill()
  }
  function label(value: string, x: number, y: number, height: number, width: number, ink: string) {
    c.font = '900 ' + height + 'px "Russo One", Arial, sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = ink
    c.fillText(value, x, y, width)
  }
  function sky(y: number, h: number, ...colors: string[]) {
    const gradient = c.createLinearGradient(0, y, 0, y + h)
    colors.forEach((v, i) => gradient.addColorStop(i / (colors.length - 1), v))
    return gradient
  }
  function glow(x: number, y: number, r: number, ink: string) {
    const grad = c.createRadialGradient(x, y, 0, x, y, r)
    grad.addColorStop(0, ink)
    grad.addColorStop(1, ink.slice(0, 7) + '00')
    fill(x - r, y - r, r * 2, r * 2, grad)
  }
  function paint([x, y, w, h]: Tile, fn: () => void, dirt = true) {
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    fn()
    if (dirt) fill(0, 0, w, h, noise)
    c.restore()
  }
  paint(plain, () => fill(0, 0, 128, 128, 'white'), false)
  paint(halo, () => glow(64, 64, 62, '#ffffff'), false)
  paint(floor, () => {
    fill(0, 0, 512, 512, night)
    for (let x = 0; x < 512; x += 64)
      for (let y = 0; y < 512; y += 64) {
        fill(x + 1, y + 1, 63, 63, rand() < 0.43 ? '#29455d' : '#253c56')
        fill(x + 1, y + 1, 62, 1, '#6b8090')
        fill(x + 1, y + 1, 1, 61, '#455875')
        for (let i = 0; i < 6; i++) fill(x + rand() * 53, y + rand() * 58, rand() * 8, rand() * 4, '#0e0f3244')
      }
    for (let i = 0; i < 120; i++) {
      c.beginPath()
      c.ellipse(512 * rand(), 512 * rand(), 5 + rand() * 44, 2 + rand() * 12, rand() * Math.PI, 0, 2 * Math.PI)
      c.fillStyle = i % 3 === 0 ? '#279dad1e' : '#0414272e'
      c.fill()
    }
  })
  paint(wall, () => {
    fill(0, 0, 512, 512, night)
    for (let y = 0; y < 512; y += 32)
      for (let x = -(y % 64); x < 512; x += 64) {
        const shade =
          y === 96 || y === 320
            ? '#125e70'
            : y === 128
            ? '#ae6843'
            : y > 320
            ? '#1d3d5d'
            : rand() < 0.42
            ? '#617285'
            : '#677785'
        fill(x + 1, y + 1, 63, 31, shade)
        fill(x + 2, y + 2, 61, 1, '#b4d7cf69')
        fill(x + 1, y + 2, 2, 29, '#c0dede24')
      }
    for (let i = 0; i < 1300; i++) {
      const x = rand() * 512,
        y = rand() * 510
      fill(x, y, 1 + rand() * 5, rand() ** 3 * 108, rand() < 0.4 ? '#351a233a' : '#1223342d')
    }
    fill(0, 0, 512, 512, sky(0, 512, '#000318ee', '#08163114', '#0b1c3737', '#001023ed'))
    for (let i = 0; i < 52; i++) fill(rand() * 505, 417 + rand() * 28, rand() * 34, rand() * 7, '#98a88050')
  })
  paint(lid, () => {
    fill(0, 0, 512, 512, night)
    for (let x = 0; x < 512; x += 128)
      for (let y = 0; y < 512; y += 128) {
        fill(x + 4, y + 3, 122, 118, '#203653')
        fill(x + 7, y + 6, 115, 113, '#0b1930')
        for (let i = 0; i < 9; i++) fill(x + 11, y + 10 + i * 12, 105, 4, '#18283c')
        for (const dx of [7, 117]) fill(x + dx, y + 4, 4, 4, '#79919d')
      }
  })
  paint(turbine, () => {
    fill(0, 0, 512, 512, '#234463')
    circle(256, 256, 246, '#779492')
    circle(256, 256, 239, '#293b55')
    circle(256, 256, 216, night)
    for (let i = 0; i < 14; i++) {
      c.save()
      c.translate(256, 256)
      c.rotate((Math.PI * 2 * i) / 14)
      polygon('#356884', 15, 30, 133, 4, 214, -60, 145, -70, 66, -30)
      polygon('#629494', 50, 21, 133, 4, 215, -60, 116, -6)
      circle(229, 0, 7, '#afb4a3')
      circle(227, 0, 6, '#17243f')
      c.restore()
    }
    circle(256, 256, 82, night)
    circle(256, 256, 69, '#977153')
    circle(256, 256, 57, '#3b3e50')
    circle(256, 256, 16, salt)
    for (let j = 0; j < 20; j++) fill(19 + 24 * j, 17, 4, 477, '#0a142a9c')
  })
  paint(train, () => {
    fill(0, 0, 1024, 384, sky(0, 384, '#4e7281', '#afb4a4', '#547391', '#234556'))
    fill(0, 80, 1024, 166, night)
    fill(0, 257, 1024, 27, '#ef4a55')
    fill(0, 296, 1024, 57, '#172a43')
    fill(0, 301, 1024, 6, '#e6b461')
    for (let i = 0; i < 7; i++) {
      const door = i === 1 || i === 5,
        x = 8 + i * 145
      if (door) {
        fill(x, 36, 137, 311, '#172139')
        for (const dx of [3, 70]) {
          fill(x + dx, 41, 63, 302, '#276177')
          fill(x + dx + 8, 78, 46, 137, '#183b56')
          fill(x + dx + 11, 82, 39, 125, '#429aaf')
          fill(x + dx + 8, 258, 47, 18, '#d15458')
        }
      } else {
        fill(x, 90, 137, 137, sky(90, 137, '#fff5b4', '#fb824c', '#743039'))
        fill(x, 102, 137, 9, '#12253a')
        for (let j = 0; j < 4; j++) {
          const xx = x + 13 + j * 31,
            y = 156 + rand() * 43
          circle(xx, y, 11, '#21152f')
          fill(xx - 12, y + 10, 25, 211 - y, '#21152f')
        }
        fill(x + 4, 190, 126, 37, '#272139')
        polygon('#fffee139', x + 77, 91, x + 103, 91, x + 65, 224, x + 38, 224)
        glow(x + 55, 123, 136, '#ffb55454')
      }
    }
    for (let i = 0; i < 240; i++) fill(rand() * 1024, 56 + rand() * 280, rand() * 4, rand() * 55, '#16314c5b')
    fill(455, 9, 119, 60, night)
    label('07', 514, 40, 58, 102, '#ffc882')
    fill(0, 0, 1024, 384, sky(0, 384, '#06203abd', '#15365400', '#00142ba1'))
  })
  // The submerged skyline is viewed through a pressure window. Long strands
  // of glowing jellyfish and schools of fish break the silhouettes of the roofs.
  paint(ocean, () => {
    fill(0, 0, 1024, 384, sky(0, 384, '#004e67', '#0484a0', '#063556', '#071327'))
    for (let i = 0; i < 31; i++) {
      const x = rand() * 1110
      polygon('#72fff513', x, 0, x + rand() * 42, 0, x - 183, 384, x - 280, 384)
    }
    for (let i = 0; i < 80; i++) {
      const x = rand() * 1024,
        y = 198 + rand() * 153
      const ink = i < 40 ? '#0c4162' : '#062844'
      fill(x, y, 18 + rand() * 46, 384 - y, ink)
      fill(x + 8, y - rand() * 54, 2, 61, ink)
      for (let j = 0; j < 4; j++) fill(x + 8 + j * 4, y + 7, 2, 5, '#67f6ec5b')
    }
    for (let i = 0; i < 75; i++) {
      const x = rand() * 1024,
        y = 103 + 62 * Math.sin(x / 125) + rand() * 74
      polygon('#00314e', x - 11, y, x, y + 4, x + 10, y - 4, x + 10, y + 3, x, y - 4)
    }
    for (let i = 0; i < 6; i++) {
      const x = 82 + i * 169,
        y = 90 + rand() * 145,
        r = 16 + rand() * 33
      const tint = i % 2 === 0 ? '#52fff4' : '#c999ff'
      glow(x, y, r * 2.7, tint + '7f')
      c.fillStyle = tint + 'a0'
      c.beginPath()
      c.arc(x, y, r, Math.PI, 2 * Math.PI)
      c.fill()
      for (let k = 0; k < 8; k++) {
        const start = x + r * (k / 4 - 0.87),
          len = r * (1 + rand() * 2.2)
        c.beginPath()
        c.moveTo(start, y - 6)
        c.bezierCurveTo(start + 23, y + 33, start - 31, y + len * 0.6, start - 16, y + len)
        c.strokeStyle = tint
        c.lineWidth = 1 + rand()
        c.stroke()
      }
      fill(x - r, y - 4, 2 * r, 4, salt)
      circle(x - r * 0.34, y - r * 0.63, 4, '#ffffffdc')
    }
    for (let i = 0; i < 420; i++) circle(rand() * 1024, rand() * 384, rand() * 1.8, '#a5fff79a')
    for (let k = 0; k < 6; k++) {
      const x = rand() * 1024
      polygon('#affffe13', x, 0, x + 36, 0, x - 127, 384, x - 165, 384)
    }
  })
  posters.forEach((t, i) =>
    paint(t, () => {
      const color = ['#f8ab67', '#df4280', '#55ebc7', '#70ceff'][i]
      fill(0, 0, 256, 384, night)
      fill(9, 9, 238, 366, color)
      fill(17, 17, 222, 350, night)
      circle(128, 152, 91, color)
      for (let k = 0; k < 8; k++) fill(26, 158 + k * 12, 205, 5, night)
      if (i === 0) {
        polygon(night, 44, 106, 94, 135, 156, 111, 203, 138, 159, 165, 92, 150, 44, 170)
        circle(167, 134, 6, salt)
      } else if (i === 1) {
        fill(51, 105, 154, 96, night)
        for (let k = 0; k < 2; k++) {
          circle(90 + k * 75, 144, 26, color)
          circle(90 + k * 75, 144, 11, night)
        }
        fill(87, 180, 83, 9, color)
      } else if (i === 2) {
        circle(128, 149, 74, night)
        for (let j = 0; j < 5; j++) circle(128 + Math.cos(j * 1.257) * 42, 149 + Math.sin(j * 1.257) * 42, 17, color)
        circle(128, 149, 7, salt)
      } else {
        fill(112, 86, 17, 131, night)
        fill(70, 102, 158, 12, night)
        fill(187, 103, 4, 39, night)
        fill(165, 141, 52, 31, night)
      }
      label(['42', '89.9', '24', '07'][i], 128, 284, 72, 177, salt)
      for (let j = 0; j < 33; j++) fill(45 + 5 * j, 323, 1 + rand() * 3, 19, color)
    })
  )
  paint(map, () => {
    fill(0, 0, 512, 384, night)
    for (let i = 0; i < 3; i++) {
      const col = ['#f9526d', '#faca72', '#4af6ff'][i]
      fill(76, 68 + i * 123, 360, 9, col)
      fill(72 + i * 180, 68, 9, 246, col)
    }
    for (let i = 0; i < 9; i++) {
      const x = 76 + (i % 3) * 180,
        y = 73 + Math.floor(i / 3) * 123
      circle(x, y, 30, night)
      circle(x, y, 25, '#85dbd6')
      circle(x, y, 20, night)
      label(['M', '03', 'M', '01', '07', '02', 'M', '?', 'M'][i], x, y + 1, 28, 34, salt)
    }
  })
  paint(stripes, () => {
    fill(0, 0, 512, 256, sky(0, 256, '#864e32', '#ffc457', '#a15e43'))
    for (let x = 0; x <= 735; x += 133) polygon(night, x, 0, x + 66, 0, x - 82, 256, x - 148, 256)
    for (let i = 0; i < 650; i++) fill(rand() * 512, rand() * 256, rand() * 9, rand() * 4, '#301d37a8')
  })
  paint(danger, () => {
    fill(0, 0, 256, 128, night)
    for (let i = 0; i < 4; i++) {
      const x = 16 + i * 62
      polygon(salt, x, 98, x + 23, 28, x + 46, 98, x + 23, 76)
    }
  })
  plaques.forEach((tile, i) =>
    paint(tile, () => {
      const color = '#' + stopColors[i].toString(16)
      fill(0, 0, 256, 128, night)
      fill(4, 4, 248, 5, color)
      fill(4, 119, 248, 5, color)
      glow(128, 62, 135, color + '7b')
      label(['M', '01', '02', '03', '07', '?', '≈', '↟'][i], 128, 69, 105, 197, salt)
    })
  )
  paint(lockers, () => {
    fill(0, 0, 1024, 512, night)
    for (let i = 0; i < 70; i++) {
      const x = 7 + (i % 14) * 72,
        y = 6 + Math.floor(i / 14) * 100
      fill(x, y, 69, 98, [sea, '#68404b', '#436081', '#387670'][i % 4])
      fill(x + 4, y + 4, 61, 90, rand() < 0.13 ? night : '#2b4559')
      for (let k = 0; k < 3; k++) fill(x + 15, y + 12 + 7 * k, 40, 4, night)
      fill(x + 17, y + 43, 36, 23, salt)
      label(String(i + 1).padStart(2, '0'), x + 34, y + 57, 21, 29, night)
      fill(x + 10, y + 79, 16, 5, i % 7 === 0 ? '#52ffed' : '#ee653a')
    }
    glow(510, 148, 348, '#ff883542')
  })
  paint(lift, () => {
    fill(0, 0, 1024, 512, night)
    for (let x = 18; x < 1024; x += 128) {
      fill(x, 18, 98, 472, sky(18, 472, '#24435d', '#406288', '#1b364e'))
      for (let j = 0; j < 15; j++) fill(x + 10, 39 + j * 28, 77, 5, '#0b2132')
    }
    fill(273, 40, 478, 461, night)
    for (const x of [295, 517]) {
      fill(x, 58, 211, 438, sky(58, 438, '#7c85a7', '#315785', '#183850'))
      fill(x + 28, 76, 154, 192, night)
      fill(x + 35, 85, 141, 173, sky(85, 173, '#e1b4ff', '#bb63f1', '#4339b5'))
      for (let j = 0; j < 11; j++) fill(x + 34, 108 + j * 14, 145, 3, '#200840')
      fill(x + 45, 343, 118, 15, '#9979ff')
    }
    for (const x of [251, 764]) {
      fill(x, 52, 13, 434, '#cca3ff')
      glow(x, 193, 198, '#9b37fc87')
    }
    fill(421, 0, 183, 68, night)
    label('▲', 514, 31, 74, 142, salt)
  })
  paint(drain, () => {
    fill(0, 0, 1024, 128, night)
    for (let x = 0; x < 1024; x += 20) {
      fill(x, 6, 14, 116, '#253c53')
      fill(x, 6, 4, 116, '#4a5669')
    }
    for (const y of [6, 59, 114]) fill(0, y, 1024, 6, night)
  })
  paint(strip, () => {
    fill(0, 0, 1024, 128, night)
    for (let x = 0; x < 1024; x += 24) {
      fill(x, 11, 22, 44, '#e6b358')
      fill(x, 66, 22, 44, '#c7893e')
    }
    for (let j = 0; j < 430; j++) fill(1024 * rand(), 128 * rand(), rand() * 17, rand() * 11, '#152c4477')
  })
  return sheet
}
