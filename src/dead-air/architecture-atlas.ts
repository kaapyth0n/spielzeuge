import { rng } from './engine'

// A single, mipmapped sheet. UVs are inset inside the tiles to avoid leaking
// lights from a neighbouring street into the distant office windows.
export type Tile = readonly [x: number, y: number, w: number, h: number]
export const size = 2048
export const facades: Tile[] = [0, 1, 2, 3].map((i) => [i * 512, 0, 512, 512])
export const entrances: Tile[] = [0, 1, 2, 3].map((i) => [(i % 2) * 768, 512 + Math.floor(i / 2) * 384, 768, 384])
export const metal: Tile = [1536, 512, 512, 512]
export const vent: Tile = [1536, 1024, 256, 256]
export const stripes: Tile = [1792, 1024, 256, 128]
export const plain: Tile = [1792, 1152, 128, 128]
export const halo: Tile = [1920, 1152, 128, 128]
export const consoleWall: Tile = [0, 1920, 512, 128]
export const tunnel: Tile = [512, 1920, 512, 128]
export const sanctuary: Tile = [1024, 1920, 512, 128]
export const tag: Tile = [1792, 1920, 256, 128]
export const portrait: Tile = [1536, 1280, 512, 512]

export function cityAtlas() {
  const rand = rng(19890826)
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = size
  const c = sheet.getContext('2d')!
  const grain = document.createElement('canvas')
  grain.width = grain.height = 256
  const g = grain.getContext('2d')!
  const pixels = g.createImageData(256, 256)
  for (let i = 0; i < pixels.data.length; i += 4) {
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = rand() > 0.5 ? 245 : 2
    pixels.data[i + 3] = rand() ** 3 * 29
  }
  g.putImageData(pixels, 0, 0)
  const noise = c.createPattern(grain, 'repeat')!

  function rect(x: number, y: number, w: number, h: number, fill: string | CanvasGradient | CanvasPattern) {
    c.fillStyle = fill
    c.fillRect(x, y, w, h)
  }
  function grad(y: number, h: number, ...colors: string[]) {
    const p = c.createLinearGradient(0, y, 0, y + h)
    colors.forEach((v, i) => p.addColorStop(i / (colors.length - 1), v))
    return p
  }
  function path(color: string, ...points: number[]) {
    c.fillStyle = color
    c.beginPath()
    for (let i = 0; i < points.length; i += 2) c.lineTo(points[i], points[i + 1])
    c.fill()
  }
  function circle(x: number, y: number, r: number, color: string) {
    c.fillStyle = color
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
  }
  function glow(x: number, y: number, r: number, color: string) {
    const light = c.createRadialGradient(x, y, 0, x, y, r)
    light.addColorStop(0, color)
    light.addColorStop(1, color.slice(0, 7) + '00')
    rect(x - r, y - r, r * 2, r * 2, light)
  }
  function text(s: string, x: number, y: number, px: number, color: string, width: number, italic = false) {
    c.font = (italic ? 'italic ' : '') + '900 ' + px + 'px "Russo One", Arial, sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillStyle = color
    c.fillText(s, x, y, width)
  }
  function tile([x, y, w, h]: Tile, draw: (w: number, h: number) => void, dirt = true) {
    c.save()
    c.translate(x, y)
    c.beginPath()
    c.rect(0, 0, w, h)
    c.clip()
    draw(w, h)
    if (dirt) rect(0, 0, w, h, noise)
    c.restore()
  }

  // Rust drips, bolt holes, streaks of salt left by the old water line.
  function weather(w: number, h: number, count: number) {
    for (let i = 0; i < count; i++) {
      const x = Math.floor(rand() * w),
        y = Math.floor(rand() * h)
      const long = rand() < 0.4
      rect(
        x,
        y,
        long ? 1 + rand() * 2 : rand() * 10,
        long ? rand() * 80 : rand() * 5,
        ['#0a0a2242', '#e0735221', '#08031643', '#a58ad61a'][i % 4]
      )
    }
  }
  function plates(w: number, h: number, base: string) {
    rect(0, 0, w, h, base)
    for (let x = 0; x < w; x += 128)
      for (let y = 0; y < h; y += 128) {
        rect(x, y, 128, 128, grad(y, 128, '#09051d90', '#8f9eff19', '#0305194d'))
        rect(x, y, 128, 3, '#0c0b21')
        rect(x, y + 3, 128, 2, '#947bb44d')
        rect(x, y, 2, 128, '#130d2f')
        for (const dx of [7, 121])
          for (const dy of [9, 122]) {
            rect(x + dx, y + dy, 3, 4, '#aea5d668')
            rect(x + dx, y + dy, 3, 3, '#190e26')
          }
      }
    weather(w, h, (w * h) / 180)
  }

  tile(plain, (w, h) => rect(0, 0, w, h, 'white'), false)
  tile(halo, () => glow(64, 64, 62, '#ffffff'), false)
  tile(metal, (w, h) => plates(w, h, '#645074'))
  tile(vent, (w, h) => {
    plates(w, h, '#55486a')
    circle(128, 128, 114, '#a07e9c')
    circle(128, 126, 113, '#19152e')
    for (let i = 0; i < 8; i++) {
      c.save()
      c.translate(128, 128)
      c.rotate((i * Math.PI) / 4)
      path('#50445e', 0, 0, 76, 20, 110, -12, 74, -29)
      c.restore()
      circle(128, 128, i * 11 + 23, '#0e102100')
      c.strokeStyle = '#09081e'
      c.lineWidth = 5
      c.stroke()
    }
    circle(128, 128, 22, '#1c1732')
    circle(128, 128, 18, '#72648d')
    for (const x of [18, 220]) {
      rect(x, 18, 16, 220, '#2d2745')
      rect(x, 18, 3, 220, '#706485')
    }
  })
  tile(stripes, (w, h) => {
    rect(0, 0, w, h, grad(0, h, '#af4853', '#ffbd60', '#a64a39'))
    for (let x = 0; x < 420; x += 92) path('#120d22', x, 0, x + 48, 0, x - 45, h, x - 93, h)
    rect(0, 0, w, 8, '#c8afae')
    rect(0, h - 8, w, 8, '#1a1424')
    weather(w, h, 350)
  })

  facades.forEach((t, i) =>
    tile(t, (w, h) => {
      plates(w, h, ['#343658', '#432842', '#21465d', '#4d395b'][i])
      for (let row = 0; row < 4; row++) {
        const y = row * 128
        for (let col = 0; col < 4; col++) {
          const x = col * 128
          if ((i === 1 && col === 1) || (i === 2 && row === 1)) {
            for (let j = 0; j < 10; j++)
              rect(x + 13, y + 20 + j * 8, 102, 7, grad(y + 20 + j * 8, 8, '#604061', '#0d0e23'))
            continue
          }
          const offset = i === 0 ? 18 : i === 1 ? 8 : 4
          const rise = i === 1 ? 53 : 20
          const height = 108 - rise
          rect(x + offset - 3, y + rise - 4, 134 - offset * 2, height + 14, '#110e23')
          const color =
            rand() < 0.58 ? ['#f5a061', '#fb477f', '#35d9ed', '#ffa05b'][Math.floor(rand() * 4)] : '#363252'
          const glass = grad(y + rise, height, '#16132b', color, '#241532')
          rect(x + offset, y + rise, 128 - offset * 2, height, glass)
          // Silhouettes against half-lowered blinds and lit service passages.
          for (let n = 0; n < 6; n++) {
            const left = x + offset + rand() * (113 - offset * 2)
            const line = y + 108 - rand() ** 2 * 46
            rect(left, line, 8 + rand() * 9, y + 108 - line, '#100d2e99')
          }
          for (let k = 0; k < rand() * 10; k++) rect(x + offset, y + rise + k * 5, 128 - offset * 2, 3, '#06071983')
          for (let k = 1; k < (i === 3 ? 4 : 2); k++)
            rect(x + offset + (k * (128 - offset * 2)) / (i === 3 ? 4 : 2) - 2, y + rise, 5, height, '#17122b')
          rect(x + offset, y + rise + 10, 128 - offset * 2, 4, '#0e1127')
          rect(x + offset - 4, y + 111, 136 - offset * 2, 3, '#9979a056')
          if (color !== '#363252') glow(x + 64, y + 110, 75, color + '47')
        }
        rect(0, y + 119, w, 9, '#0e0e22')
        rect(0, y + 119, w, 2, '#a6a7ef62')
      }
      if (i === 2) for (let k = 0; k < 8; k++) rect(22 + 64 * k, 222, 39, 4, k % 3 === 0 ? '#ab5681' : '#dfedab')
    })
  )
  entrances.forEach((t, index) =>
    tile(t, (w, h) => {
      plates(w, h, ['#492543', '#204866', '#424062', '#523642'][index])
      const neon = ['#ff713b', '#00e4fa', '#f9479f', '#ffaa44'][index]
      rect(0, 0, w, h, grad(0, h, '#03031ef8', '#100d2311', '#06051bba'))
      if (index >= 2) {
        // Corrugated blast door. Stencilled guide lines continue into the apron.
        rect(82, 41, 606, 338, '#0c0820')
        for (let y = 53; y < 357; y += 13) rect(102, y, 566, 12, grad(y, 13, '#6a5072', '#302442', '#211f3c'))
        rect(102, 103, 566, 19, '#d335547f')
        if (index === 2) {
          // Insignia of the old sea wall, stencilled over the rust.
          path('#f8c492aa', 305, 220, 376, 126, 425, 126, 352, 220)
          path('#f8c492aa', 373, 220, 428, 147, 456, 187, 426, 220)
        } else {
          for (let x = 162; x <= 612; x += 112) path('#f9ad5f90', x - 24, 202, x, 166, x + 24, 202, x, 188)
        }
        for (let k = 0; k < 12; k++) {
          const x = 111 + 46 * k
          rect(x, 263, 38, 34, '#0f0c23')
          rect(x + 4, 267, 30, 18, k % 4 === 0 ? '#372b4a' : grad(267, 18, neon, '#582544'))
          rect(x + 4, 288, 30, 5, '#615479')
        }
        for (const x of [88, 667]) {
          rect(x, 42, 12, 310, '#765568')
          rect(x + 3, 75, 5, 45, neon)
          rect(x + 3, 295, 5, 45, neon)
        }
        for (let i = 0; i < 30; i++) {
          const x = 102 + i * 19
          rect(x, 339, 19, 18, '#0d0a23')
          if (i % 2 === 0) path('#e2955a', x + 11, 339, x + 32, 339, x + 21, 357, x, 357)
        }
        weather(w, h, 950)
      } else {
        // Night diner / pawnshop. Layer glass, suspended lamps, bottle silhouettes and ducts.
        rect(26, 42, 710, 310, '#080721')
        rect(38, 59, 687, 278, grad(59, 278, '#241334', neon, '#532243', '#110f25'))
        for (let n = 0; n < 3; n++) {
          const bulb = 147 + 222 * n
          rect(bulb - 2, 59, 4, 50, '#22142a')
          path('#26182e', bulb - 14, 84, bulb + 14, 84, bulb + 40, 114, bulb - 40, 114)
          glow(bulb, 117, 86, '#fff093c9')
          rect(bulb - 28, 114, 56, 4, '#fff2c2')
        }
        for (let i = 0; i < 38; i++) {
          const x = 50 + i * 17
          const base = i < 13 ? 225 : 176
          const height = 10 + rand() * 36
          const ink = ['#251638', '#311530', '#682b40'][i % 3]
          rect(x, base - height, 10, height, ink)
          rect(x + 3, base - height - 8, 4, 8, ink)
          rect(x + 1, base - height + 6, 8, 5, '#cd927294')
        }
        rect(41, 176, 687, 10, '#311739')
        rect(41, 230, 687, 123, '#1c1028')
        rect(41, 224, 687, 6, '#ef999a')
        for (let i = 0; i < 77; i++)
          rect(41 + i * 9, 233, 6, 104, grad(233, 104, index ? '#166091' : '#833446', '#141026'))
        for (const x of [420, 530, 640]) {
          rect(x, 251, 8, 85, '#0a0a22')
          rect(x - 24, 243, 57, 16, '#0a0a22')
          rect(x - 24, 243, 57, 4, '#502343')
        }
        for (let x = 87; x < 730; x += 158) path('#c7ecff23', x, 59, x + 26, 59, x - 40, 223, x - 66, 223)
        for (const x of [162, 332, 459, 595]) rect(x, 42, 12, 307, '#141128')
        rect(157, 309, 189, 63, '#0c0b27')
        rect(172, 243, 157, 63, grad(243, 63, '#443451', '#191831'))
        rect(301, 174, 8, 71, '#b48495')
        for (let k = 0; k < 9; k++) rect(38, 60 + k * 5, 685, 3, '#14082280')
        for (const x of [38, 347]) rect(x, 60, 8, 277, neon)
      }
      rect(0, 0, w, 25, '#0d0b22')
      rect(0, 22, w, 5, neon)
      rect(40, 52, 674, 6, neon)
      for (const x of [112, 384, 655]) {
        glow(x, 47, 178, neon + '77')
        rect(x - 73, 42, 147, 7, '#fff0d4')
      }
      rect(0, 363, w, 21, '#141028')
      rect(0, 364, w, 4, '#725678')
    })
  )

  tile(consoleWall, (w, h) => {
    rect(0, 0, w, h, grad(0, h, '#442056', '#180d31', '#3c2343'))
    for (let i = 0; i < 80; i++) {
      const height = 4 + rand() ** 3 * 37
      rect(95 + i * 4, 45 - height / 2, 3, height, '#41f7ec')
      rect(95 + i * 4, 43, 3, 3, '#ecfbff')
    }
    for (let i = 0; i < 56; i++) {
      const x = 88 + i * 6
      rect(x, 77, 5, 39, '#130f29')
      rect(x, 103 - rand() * 23, 5, 4, '#ff4979')
      rect(x, 108, 5, 4, '#ffa850')
    }
    for (const x of [6, 422]) {
      rect(x, 0, 81, 128, '#231834')
      for (let i = 0; i < 37; i++) {
        rect(x + 7 + (i % 5) * 14, 9 + Math.floor(i / 5) * 14, 12, 10, rand() < 0.4 ? '#a34667' : '#100f27')
        rect(x + 7 + (i % 5) * 14, 13 + Math.floor(i / 5) * 14, 4, 3, rand() < 0.4 ? '#42f7f6' : '#f69553')
      }
    }
    for (const x of [145, 365]) {
      rect(x - 32, 72, 65, 41, '#38294c')
      rect(x - 30, 75, 60, 35, '#38d3ff')
      glow(x, 92, 53, '#36faff99')
      for (let i = 0; i < 10; i++) rect(x - 25, 78 + i * 3, rand() * 49, 2, '#262346')
    }
    for (const x of [86, 409]) rect(x, 0, 4, h, '#fc5c87')
    for (let x = 120; x < w; x += 120) path('#fffffe1f', x, 0, x + 10, 0, x - 45, h, x - 55, h)
    rect(0, 114, w, 14, '#110e23')
    glow(254, 50, 123, '#1ad8ef42')
    rect(0, 6, w, 2, '#61fdf6')
  })
  tile(tunnel, (w, h) => {
    plates(w, h, '#382444')
    for (let x = 8; x < w; x += 62) {
      rect(x, 12, 59, 107, '#15102a')
      for (let i = 0; i < 4; i++) {
        rect(x + 4, 16 + i * 25, 50, 21, grad(16 + i * 25, 21, '#453751', '#211639'))
        rect(x + 4, 17 + i * 25, 50, 2, '#976585')
        rect(x + 7, 20 + i * 25, 18, 3, rand() < 0.23 ? '#da6846' : '#62485a')
      }
    }
    for (const x of [142, 282]) {
      rect(x, 0, 100, 128, '#1c102c')
      rect(x + 7, 15, 85, 98, grad(15, 98, '#a1315a', '#300f38'))
      for (let j = 0; j < 7; j++) rect(x + 15, 26 + j * 11, 71, 7, '#210f33')
      rect(x + 7, 7, 73, 4, '#ff832d')
      glow(x + 39, 19, 83, '#ff3e4955')
    }
    weather(w, h, 280)
  })
  tile(sanctuary, (w, h) => {
    rect(0, 0, w, h, '#2d1029')
    for (let i = 0; i < 6; i++) {
      const x = i * 84 + 9
      rect(x, 11, 75, 97, grad(11, 97, '#ae2537', '#ffbd62', '#bd3146'))
      for (let j = 1; j < 5; j++) rect(x + j * 15, 11, 2, 97, '#6b2830')
      for (let j = 1; j <= 6; j++) rect(x, 11 + j * 14, 75, 2, '#772a3b')
      glow(x + 18, 59, 61, '#ffe25455')
    }
    circle(256, 58, 50, '#2d1231')
    circle(256, 58, 43, '#ffcc6d')
    circle(246, 51, 39, '#2d1130')
    rect(0, 114, w, 7, '#b64448')
  })
  tile(tag, (w, h) => {
    plates(w, h, '#41314d')
    for (let i = 0; i < 28; i++) {
      const x = 30 + 203 * rand()
      rect(x, 44, 2, 79 * rand(), i % 2 === 0 ? '#db3262a2' : '#5ac5c99f')
    }
    text('89.9', 119, 65, 105, '#20f2fb', 190, true)
    text('89.9', 125, 61, 105, '#fe326a', 190, true)
    text('89.9', 124, 59, 97, '#fbebc4', 176, true)
    path('#f64b78', 13, 102, 121, 98, 237, 83, 151, 108)
    weather(w, h, 200)
  })

  // In-universe poster for the last pirate DJ, printed on a damaged LED wall.
  tile(portrait, (w, h) => {
    rect(0, 0, w, h, grad(0, h, '#18103f', '#982974', '#fd5060'))
    for (let i = 0; i < 18; i++) rect(0, i * 26, w, 15, '#15133777')
    circle(250, 229, 199, '#f8b566')
    for (let y = 120; y < 510; y += 23) rect(0, y, w, (y - 90) / 23, '#dd345a')
    const ink = '#160e3a',
      hair = '#2d1f6b',
      rim = '#23f8fe'
    circle(305, 245, 206, ink)
    path(ink, 121, 150, 178, 324, 72, 448, 456, 525, 512, 450, 460, 151)
    path(
      '#f65b87',
      180,
      109,
      365,
      160,
      397,
      297,
      330,
      341,
      328,
      427,
      242,
      429,
      228,
      360,
      182,
      354,
      160,
      328,
      157,
      284,
      138,
      272,
      153,
      243
    )
    path(
      '#ffc39c',
      171,
      182,
      307,
      164,
      293,
      245,
      282,
      296,
      220,
      350,
      181,
      354,
      160,
      328,
      157,
      284,
      138,
      272,
      153,
      243
    )
    path(ink, 170, 215, 221, 225, 249, 210, 226, 228, 175, 221)
    path(ink, 171, 244, 191, 229, 249, 225, 222, 239, 196, 236)
    path('#ffe5a7', 175, 246, 198, 236, 215, 239, 199, 254)
    circle(191, 244, 10, ink)
    circle(193, 245, 6, rim)
    circle(196, 241, 3, 'white')
    path(ink, 161, 308, 179, 303, 207, 306, 175, 311)
    rect(168, 313, 22, 3, '#ff4979')
    path(
      hair,
      116,
      194,
      163,
      86,
      269,
      51,
      360,
      65,
      461,
      121,
      340,
      104,
      387,
      169,
      279,
      147,
      301,
      214,
      220,
      173,
      237,
      214,
      186,
      170,
      199,
      205,
      172,
      184,
      97,
      262
    )
    path('#8636a3', 114, 186, 190, 84, 301, 56, 255, 90, 327, 76, 254, 112, 207, 148, 220, 113)
    path(ink, 317, 147, 369, 174, 398, 261, 380, 405, 327, 353, 314, 418, 290, 287, 278, 315, 280, 235)
    for (const r of [69, 53, 42, 20]) circle(343, 248, r, r === 69 || r === 42 ? ink : rim)
    path(rim, 129, 161, 188, 77, 265, 54, 199, 83, 147, 150, 165, 148, 90, 232)
    path('#ef3388', 413, 94, 474, 165, 512, 310, 447, 206)
    path(ink, 0, 490, 123, 441, 247, 408, 246, 357, 359, 337, 512, 418, 512, 512, 0, 512)
    path(rim, 67, 464, 268, 387, 268, 369, 365, 346, 512, 418, 365, 363, 289, 381, 298, 397)
    text('89.9', 246, 464, 102, '#fae2ad', 400, true)
    for (let y = 0; y < 512; y += 5) rect(0, y, w, 2, '#170c3335')
    for (let i = 0; i < 20; i++) rect(rand() * 470, rand() * 512, 30 + rand() * 92, 3, i % 2 ? rim : '#e52d69')
  })
  // Custom lettering and marquees. An optical glyph, a speed stripe and a
  // pharmacy pulse are easier to distinguish at street level than a row of IDs.
  Object.keys(signs).forEach((key) => {
    const kind = key as keyof typeof signs
    const [label, neon] = signs[kind]
    tile(logo(kind), (w, h) => {
      const black = '#110d22',
        cream = '#fff0c4'
      function wire(color: string, width: number, ...pts: number[]) {
        c.strokeStyle = color
        c.lineWidth = width
        c.lineCap = 'round'
        c.lineJoin = 'round'
        c.beginPath()
        for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
        c.stroke()
      }
      function luminous(x: number, y: number, px: number, span: number, tilt = true) {
        c.shadowBlur = 14
        c.shadowColor = neon
        text(label, x + 3, y + 3, px, neon, span, tilt)
        c.shadowBlur = 0
        text(label, x, y, px, cream, span, tilt)
      }
      rect(0, 0, w, h, grad(0, h, black, '#391737', black))
      switch (kind) {
        case 'depot':
        case 'warehouse':
        case 'pump': {
          const fill = kind === 'warehouse' ? '#ff8141' : kind === 'pump' ? '#d84654' : '#f8b952'
          rect(0, 0, w, h, '#332335')
          rect(8, 9, 496, 110, fill)
          for (const d of [-1, 1])
            for (let i = 0; i < 5; i++) {
              const x = 256 + d * (133 + i * 27)
              path(black, x, 9, x + d * 16, 9, x - d * 9, 119, x - d * 25, 119)
            }
          rect(122, 8, 268, 112, black)
          text(label, 254, 64, 108, cream, 226)
          for (const x of [138, 375]) for (const y of [20, 108]) circle(x, y, 5, fill)
          for (let x = 149; x < 374; x += 12) rect(x, 105, 6, 6, '#a86657')
          weather(w, h, 890)
          break
        }
        case 'radio': {
          rect(0, 0, w, h, grad(0, 128, '#181029', '#601332', '#21102b'))
          for (let i = 0; i < 58; i++) {
            const height = Math.sin(i * 0.72) ** 2 * 47 + rand() * 35
            rect(9 + i * 8.6, 64 - height / 2, 4.6, height, i % 4 ? '#ca357a' : '#28c5ed')
          }
          path('#130e27', 81, 119, 107, 9, 425, 9, 393, 119)
          luminous(256, 65, 112, 278)
          for (let i = 0; i < 2; i++) {
            const y = i ? 117 : 8
            wire(i ? '#ff4572' : '#4ddddd', 4, 8, y, 78, y, 96, y + (i ? -17 : 17))
            wire(i ? '#ff4572' : '#4ddddd', 4, 504, y, 434, y, 416, y + (i ? -17 : 17))
          }
          break
        }
        case 'cafe': {
          rect(0, 0, w, h, grad(0, 128, '#65242b', '#a5312d', '#552333'))
          for (let i = 0; i < 9; i++) rect(0, 10 + i * 13, 512, 1, '#fec15074')
          circle(87, 64, 55, '#1c1125')
          circle(87, 64, 48, '#ec8048')
          circle(87, 64, 45, '#34172d')
          for (let i = 0; i < 3; i++)
            wire(cream, 3, 69 + i * 16, 52, 75 + i * 16, 43, 69 + i * 16, 34, 72 + i * 16, 27)
          path(cream, 49, 59, 126, 59, 109, 91, 67, 91)
          rect(68, 95, 40, 5, cream)
          rect(53, 67, 69, 4, '#bc3a23')
          c.save()
          c.translate(284, 63)
          c.rotate(-0.07)
          text(label, 4, 5, 104, '#341128', 233, true)
          text(label, 0, 0, 104, '#ffdc8a', 233, true)
          path('#ffb655', -96, 42, 128, 34, 82, 45)
          c.restore()
          for (let i = 0; i < 3; i++)
            path('#ffad62', 419, 45 + i * 22, 486 - i * 12, 39 + i * 22, 486 - i * 12, 48 + i * 22, 419, 51 + i * 22)
          break
        }
        case 'garage': {
          rect(0, 0, w, h, grad(0, 128, '#1d2241', '#28456a', '#120a26'))
          for (let i = 0; i < 3; i++) {
            path(
              ['#ff4139', '#ff6d33', '#ffc971'][i],
              0,
              18 + i * 24,
              184,
              18 + i * 24,
              135,
              39 + i * 24,
              0,
              39 + i * 24
            )
            path(
              ['#ff4139', '#ff6d33', '#ffc971'][i],
              512,
              18 + i * 24,
              328,
              18 + i * 24,
              377,
              39 + i * 24,
              512,
              39 + i * 24
            )
          }
          path('#111830', 30, 8, 483, 8, 443, 119, 106, 119)
          luminous(246, 62, 103, 339)
          path(neon, 109, 109, 443, 96, 427, 112)
          break
        }
        case 'clinic': {
          rect(0, 0, w, h, '#0e544f')
          rect(0, 8, w, 112, '#102733')
          wire(neon, 6, 7, 67, 48, 67, 60, 54, 76, 87, 91, 23, 113, 102, 128, 65, 154, 65)
          rect(174, 49, 94, 27, neon)
          rect(208, 15, 27, 94, neon)
          text('24', 342, 61, 97, '#c9ffea', 142)
          for (let i = 0; i < 4; i++) rect(429 + i * 17, 23, 10, 81, i === 3 ? '#1e775d' : neon)
          break
        }
        case 'club':
        case 'arcade': {
          rect(0, 0, w, h, grad(0, 128, '#191135', '#321449', '#0c1130'))
          const extra = kind === 'club' ? '#ee2ea4' : '#8465ff'
          for (let j = 0; j < 2; j++) {
            const x = j * 388 + 62
            glow(x, 64, 111, extra + '92')
            for (let i = 0; i < 4; i++) {
              c.save()
              c.translate(x, 64)
              c.rotate((i * Math.PI) / 2)
              path('#f5caee', 0, -51, 9, -8, 32, -28, 9, -2, 0, 1, -9, -8)
              c.restore()
            }
          }
          c.save()
          c.translate(250, 61)
          c.rotate(-0.041)
          c.font = 'italic 900 ' + (kind === 'club' ? 102 : 90) + 'px Arial, sans-serif'
          c.textAlign = 'center'
          c.textBaseline = 'middle'
          c.shadowBlur = 13
          c.shadowColor = extra
          c.lineWidth = 8
          c.strokeStyle = extra
          c.strokeText(label, 2, 5, 307)
          c.shadowBlur = 0
          c.lineWidth = 4
          c.strokeStyle = '#ffcbf0'
          c.strokeText(label, 0, 0, 307)
          path('#31f6fe', -90, 44, 174, 41, 108, 49)
          c.restore()
          break
        }
        case 'ruin': {
          rect(0, 0, w, h, grad(0, 128, '#c15e4e', '#ffda7c', '#db7f43'))
          for (let i = 0; i < 5; i++) rect(0, i * 27, 512, 3, '#9b453f')
          text('✦    8  9    ✦', 255, 68, 82, '#4d1730', 426)
          weather(512, 128, 450)
          break
        }
        case 'market':
        case 'shrine': {
          rect(0, 0, w, h, kind === 'market' ? '#1f2845' : '#692332')
          for (let j = 0; j < 2; j++) {
            const x = j * 352 + 80
            for (let i = 0; i < 3; i++)
              wire('#e6ac69', 7, x - 58, 48 + i * 17, x - 8, 43 + i * 17, x + 52, 47 + i * 17)
          }
          if (kind === 'market') luminous(248, 66, 100, 178)
          else {
            circle(256, 64, 53, cream)
            circle(272, 50, 45, '#692332')
            for (let i = 0; i < 4; i++) circle(262 + rand() * 26, 40 + rand() * 42, 3, cream)
          }
          for (const y of [9, 114]) rect(6, y, 500, 4, '#e88654')
          break
        }
        case 'apartments': {
          rect(0, 0, 512, 128, '#1b2b4a')
          for (let i = 0; i < 3; i++) {
            rect(26 + i * 32, 76 - i * 29, 23, 32 + i * 29, '#7cbbe4')
            rect(415 + i * 27, 18, 19, 88, '#a6b0bd')
          }
          text(label, 254, 65, 115, '#d7e3ed', 191)
          weather(512, 128, 138)
          break
        }
        default: {
          rect(0, 0, w, h, grad(0, 128, '#1c2854', '#06152e', '#283567'))
          for (const y of [12, 104]) {
            rect(17, y, 478, 3, neon)
            rect(39, y + 6, 434, 2, neon)
          }
          glow(240, 60, 187, '#3370c877')
          c.fillStyle = '#beffff'
          c.font = 'bold 83px Georgia, serif'
          c.textAlign = 'center'
          c.textBaseline = 'middle'
          c.fillText(label.split('').join(' '), 256, 66, 414)
        }
      }
      if (kind !== 'shrine') for (let y = 0; y < 128; y += 5) rect(0, y, 512, 1, '#0e0b2132')
    })
  })
  tile(vending, (w, h) => {
    plates(w, h, '#aa304b')
    rect(10, 11, 108, 148, '#09122a')
    rect(16, 14, 96, 142, grad(14, 142, '#75ffe8', '#27b8ff'))
    for (let i = 0; i < 15; i++) {
      const x = 22 + (i % 5) * 18,
        y = 19 + Math.floor(i / 5) * 46
      rect(x, y, 11, 26, ['#c02b64', '#293776', '#8940a1', '#ea7448'][i % 4])
      rect(x + 1, y + 7, 9, 13, '#fff6b8')
      rect(x - 5, y + 29, 20, 7, '#131232')
      rect(x, y + 31, 10, 3, '#fdc969')
    }
    text('SOL', 44, 186, 31, '#ffecdb', 69, true)
    rect(84, 166, 35, 23, '#0c0d26')
    rect(88, 171, 15, 12, '#28efda')
    rect(20, 203, 87, 32, '#160d27')
    rect(20, 204, 87, 4, '#e08c80')
    glow(64, 75, 92, '#54eefc70')
  })
  tile(cargo, (w, h) => {
    plates(w, h, '#884051')
    for (let x = 14; x < w - 10; x += 19) rect(x, 22, 10, h - 44, '#391e34')
    for (let k = 0; k < 4; k++) {
      const y = k < 2 ? 8 : h - 70
      rect(k % 2 === 0 ? 11 : w - 18, y, 9, 63, '#302440')
      rect(k % 2 === 0 ? 11 : w - 18, y, 3, 63, '#a97191')
    }
    text('07', 67, 119, 72, '#e89b73', 76)
    weather(w, h, 220)
  })
  tile(sticker, (w, h) => {
    rect(0, 0, w, h, '#241423')
    for (let i = 0; i < 16; i++) {
      c.save()
      c.translate((i % 4) * 63 + 33, Math.floor(i / 4) * 34 + 17)
      c.rotate((rand() - 0.5) * 0.4)
      rect(-29, -16, 58, 32, ['#d38c57', '#ce3e70', '#218287', '#674a89'][i % 4])
      text(['+', '42', '//', '89.9', '×', '▲', '≡'][i % 7], 0, -3, 26, '#1b1636', 42)
      rect(-21, 9, 37, 2, '#461937')
      c.restore()
    }
    weather(w, h, 170)
  })
  return sheet
}

export const signs = {
  radio: ['89.9', '#ff3276'],
  garage: ['VEGA', '#ff603e'],
  club: ['KIRA', '#fe32cb'],
  cafe: ['SOL', '#ff9745'],
  clinic: ['+  24', '#36ffb2'],
  depot: ['07', '#ffc256'],
  tower: ['AURORA', '#51e4ff'],
  warehouse: ['07-B', '#ff773e'],
  apartments: ['42', '#64aefa'],
  arcade: ['PULSE', '#b65dff'],
  pump: ['± 0', '#ff4577'],
  shrine: ['☾', '#ff598b'],
  market: ['88', '#ffbb3c'],
  hotel: ['NOVA', '#35e2fd'],
  ruin: ['× × ×', '#ec3c4c'],
}
export function logo(key: keyof typeof signs): Tile {
  const i = Object.keys(signs).indexOf(key)
  return [(i % 3) * 512, 1280 + Math.floor(i / 3) * 128, 512, 128]
}
export const vending: Tile = [1536, 1792, 128, 256]
export const cargo: Tile = [1664, 1792, 128, 256]
export const sticker: Tile = [1792, 1792, 256, 128]
