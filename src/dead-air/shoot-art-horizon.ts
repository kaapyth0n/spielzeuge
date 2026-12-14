import { box, path, type Ctx } from './street-art'
import { glow, line, oval, phase, plate, shade, smooth } from './shoot-art-light'

const rust = '#833253',
  ink = '#2b1235',
  beam = '#ffbe78',
  neon = '#f18394'
let carrier: HTMLCanvasElement | undefined
let harbor: HTMLCanvasElement | undefined
let shells: HTMLCanvasElement[] | undefined

// A long-range relay. The second time the train catches up with it, the
// transmitter is on its side and the port thrusters have gone dark.
function broadcast(c: Ctx) {
  path(
    c,
    ink,
    1,
    38,
    12,
    30,
    51,
    17,
    121,
    15,
    144,
    3,
    155,
    3,
    151,
    16,
    167,
    18,
    176,
    12,
    198,
    12,
    190,
    20,
    190,
    39,
    160,
    40,
    152,
    45,
    95,
    52,
    48,
    53,
    18,
    48
  )
  path(c, rust, 2, 38, 16, 29, 53, 18, 120, 16, 141, 12, 146, 19, 182, 21, 169, 26, 81, 27, 42, 38)
  path(c, neon, 3, 38, 19, 27, 54, 17, 122, 15, 105, 17, 49, 20)
  path(c, ink, 22, 32, 28, 26, 96, 19, 120, 21, 91, 24, 71, 29)
  path(c, '#5e2144', 12, 42, 49, 37, 108, 33, 158, 37, 124, 39, 64, 44)
  for (const u of [57, 88, 157]) {
    box(c, ink, u, 14, 1, 35)
    box(c, ink, u + 2, 8, 2, 18)
    line(c, ink, 1, u + 2, 11, u + 14, 21)
    box(c, neon, u + 2, 8, 2, 2)
  }
  path(c, ink, 66, 21, 76, 15, 81, 15, 83, 1, 84, 1, 85, 11, 101, 15, 105, 21)
  box(c, neon, 75, 15, 8, 1)
  for (let i = 0; i < 18; i++) {
    box(c, i % 4 ? rust : beam, 12 + i * 4, 35 - Math.floor(i * 0.38), 2, 1)
    box(c, i % 5 ? rust : neon, 55 + i * 5, 45 - (i >> 2), 3, 1)
  }
  for (const u of [49, 111]) {
    path(c, ink, u, 48, u + 38, 45, u + 27, 62, u + 21, 59, u + 19, 54, u + 7, 56)
    box(c, rust, u + 9, 50, 12, 1)
    box(c, ink, u + 13, 51, 1, 16)
    box(c, ink, u + 15, 51, 1, 13)
    box(c, neon, u + 13, 66, 1, 1)
  }
  for (let j = 0; j < 3; j++) {
    const x = 150 + j * 13
    path(c, ink, x - 9, 43, x, 23, x + 19, 23, x + 8, 43)
    path(c, rust, x - 5, 41, x + 2, 24, x + 9, 24, x + 3, 41)
    box(c, neon, x + 4, 24, 8, 1)
    box(c, '#d24862', x + 8, 34, 4, 6)
    box(c, beam, x + 10, 35, 3, 3)
  }
  // Articulated belly, offset broadcast drum and inset cabin windows.
  for (let i = 0; i < 8; i++) {
    const h = Math.round(Math.sin(i * 0.48) * 3),
      x = i * 13 + 34
    path(c, '#401633', x, 43 - h, x + 10, 41 - h, x + 6, 47 - h, x - 2, 49 - h)
    line(c, rust, 1, x, 43 - h, x + 8, 42 - h)
    box(c, i % 2 ? neon : beam, x + 3, 45 - h, 2, 1)
  }
  path(c, ink, 88, 36, 102, 24, 125, 23, 138, 29, 130, 38, 97, 40)
  oval(c, '#90425a', 110, 31, 16, 11)
  oval(c, ink, 108, 32, 14, 10)
  oval(c, '#63203d', 108, 32, 12, 8)
  for (let k = 0; k < 8; k++) {
    const a = k * 0.7854
    line(c, ink, 1, 108, 32, 108 + 11 * Math.cos(a), 32 + 7 * Math.sin(a))
  }
  oval(c, ink, 108, 32, 6, 5)
  oval(c, neon, 108, 32, 4, 3)
  box(c, beam, 105, 31, 5, 1)
  path(c, '#ac5166', 119, 18, 142, 8, 138, 18)
  path(c, ink, 118, 20, 137, 17, 128, 21)
  path(c, ink, 42, 37, 77, 29, 97, 10, 109, 9, 87, 31, 54, 38)
  line(c, neon, 1, 76, 30, 95, 11)
  path(c, rust, 74, 34, 89, 29, 108, 10, 96, 31)
  box(c, '#b74560', 27, 38, 1, 5)
  box(c, beam, 9, 38, 7, 1)
}
function flagship(c: Ctx, t: number, reduced: boolean) {
  const broken = t > 900
  const q = t - (broken ? 1090 : 0)
  const x = Math.round((broken ? 782 : 532) - q * (broken ? 0.84 : 0.74))
  if (x < -260 || x > 730) return
  const y = Math.round(44 + (broken ? 13 + Math.pow(Math.max(0, q) / 58, 2) : 0) + Math.sin(q * 0.016) * 3)
  c.save()
  c.translate(x, y)
  if (broken) c.rotate(-Math.min(0.62, Math.max(0, q / 1000)))
  if (!broken) {
    const u = 15 + Math.sin(q * 0.02) * 21
    path(c, '#ffdea21e', 62, 52, 75, 52, 111 + u, 175, 36 + u, 175)
    path(c, '#ffd3ac28', 121, 52, 124, 52, 107 - u, 167, 59 - u, 167)
  }
  if (!carrier) carrier = plate(205, 69, broadcast)
  c.drawImage(carrier, 0, 0)
  const v = 1 - (reduced ? 0.8 : Math.abs(Math.sin(t * 0.045)))
  glow(c, 108, 32, 17, 14, '#ff3159', 0.44 + 0.56 * v)
  box(c, '#ffc78bb0', 92, 32, 16 + 18 * v, 1)
  if (broken) plume(c, 146, 23, t, 1.36, reduced)
  else {
    glow(c, 189, 37, 25, 11, '#ff9461', 0.78)
    box(c, beam, 184, 35, reduced ? 11 : 12 + Math.sin(q * 0.32) * 3, 1)
    box(c, '#ffae7e87', 189, 38, 21, 1)
  }
  for (let i = 0; i < 3; i++) {
    const x = -24 - i * 27,
      y = 47 + Math.round(Math.sin(i + t * 0.019) * 2) + i * 4
    path(
      c,
      ink,
      x,
      y,
      x + 9,
      y - 4,
      x + 14,
      y - 4,
      x + 17,
      y - 8,
      x + 18,
      y - 8,
      x + 18,
      y - 5,
      x + 23,
      y - 5,
      x + 18,
      y,
      x + 8,
      y + 1
    )
    box(c, beam, x + 18, y - 2, 4, 1)
    box(c, '#5f214671', x + 21, y - 2, 27, 1)
  }
  c.restore()
}

// Successive cloud lobes retain their own paths while the tower crumbles.
function plume(c: Ctx, x: number, y: number, t: number, size: number, reduced: boolean) {
  c.save()
  c.translate(Math.round(x), Math.round(y))
  c.scale(size, size)
  const a = reduced ? 0 : t
  for (let k = 0; k < 2; k++) {
    for (let i = 8; i >= 0; i--) {
      const f = phase(a * 0.008 + i / 9 + k * 0.5, 1)
      const u = 4 + k * 5 + Math.round(-f * f * 54 + Math.sin(f * 11 + k) * 5),
        v = Math.round(-f * 65)
      const r = 4 + Math.floor(f * 13)
      c.globalAlpha = (1 - smooth((f - 0.52) * 2)) * 0.93
      oval(c, f < 0.16 ? '#ce4058' : f < 0.33 ? '#892448' : k ? '#561d42' : '#381537', u, v, r, r * 0.79)
      if (!k) box(c, '#df5f6b6a', u - r, v - 1, r - 1, 2)
    }
  }
  c.globalAlpha = 1
  glow(c, 1, -2, 31, 20, '#fb5834')
  for (let j = 0; j < 10; j++) {
    const px = ((j * 7) % 21) - 6
    const l = 4 + Math.abs(Math.floor(Math.sin(j * 2.7 + a * 0.13) * 10))
    path(c, j % 2 ? '#ff733f' : '#fcaa48', px, 0, px - 2, -l, px + 5, -3, px + 6, 1)
    if (j % 2) box(c, '#ffc365', px, -3, 4, 2)
    if (!reduced) {
      const d = phase(j * 0.1 + a * 0.014, 1)
      box(c, '#ffc68c', px - 23 * d, -4 - 36 * d, 2, 1)
    }
  }
  c.restore()
}

function apartments(c: Ctx, side: number) {
  path(c, ink, 9, 170, 9, 48, 15, 45, 15, 37, 34, 38, 34, 22, 54, 22, 58, 18, 66, 18, 66, 170)
  box(c, '#572445', 12, 53, 27, 116)
  box(c, '#88314e', 15, 38, 20, 11)
  for (let row = 0; row < 15; row++) {
    const y = 25 + row * 10
    for (let col = 0; col < 9; col++) {
      const x = 12 + col * 6
      if ((row < 3 && col < 4) || (row + col + side * 7) % 19 === 0) continue
      const warm = (row * 3 + col * 7 + side) % 23
      box(c, warm <= 2 ? (warm ? neon : beam) : col < 5 ? '#381338' : '#5b2046', x, y, 4, 6)
      if (col > 5 || !warm) box(c, '#201535', x, y + 3, 4, 1)
      if (warm === 12) box(c, rust, x, y, 6, 6)
    }
    if (row % 3 === 0) box(c, rust, 13, y + 7, 47, 1)
  }
  for (const x of [6, 14, 29, 38, 58, 64]) {
    const h = (x * 31) % 12
    box(c, ink, x, h + 3, 1, 33)
    box(c, neon, x, h + 2, 1, 1)
  }
  box(c, neon, 9, 48, 1, 115)
  box(c, rust, 34, 22, 1, 101)
  for (const x of [19, 26, 54, 63]) {
    const y = 4 + ((x * 7) % 25)
    box(c, ink, x, y, 2, 153 - y)
    box(c, rust, x, y, 1, 124 - y)
    box(c, neon, x, y, 1, 1)
  }
  for (let j = 0; j < 17; j++) {
    const x = 35 + ((j * 6) % 30),
      y = 39 + ((j * 13) % 82)
    box(c, '#260e2f', x, y, 4, 8)
    box(c, '#662345', x + 2, y, 1, 6)
  }
  path(c, ink, 15, 37, 20, 28, 21, 28, 25, 38)
  path(c, '#57193f', 39, 22, 53, 24, 45, 38)
  for (let j = 0; j < 5; j++) line(c, ink, 1, 66, 29 + j * 17, 59, 45 + j * 17)
  for (let j = 0; j < 5; j++) {
    const y = 52 + j * 22
    box(c, ink, 0, y, 76, 4)
    box(c, rust, 0, y, 52, 1)
    box(c, ink, 3, y - 3, 1, 5)
    box(c, ink, 3, y - 4, 9, 1)
    line(c, ink, 1, 0, y + 1, 9, y + 8)
  }
  for (let j = 0; j < 8; j++) {
    const x = 3 + j * 9
    path(c, ink, x, 144, x + 11, 147, x + 6, 165 + (j % 4))
  }
}

function collapse(c: Ctx, x: number, t: number, start: number, reduced: boolean, k: number) {
  if (x < -260 || x > 855) return
  const age = Math.max(0, t - start)
  const f = smooth(age / 205)
  const angle = (k % 2 ? 1 : -1) * f * 1.14
  c.save()
  c.translate(Math.floor(x), 260)
  if (!shells) shells = [0, 1].map((n) => plate(77, 170, (ctx) => apartments(ctx, n)))
  box(c, '#31153c', -28, -59, 62, 68)
  for (let j = 0; j < 6; j++) {
    box(c, rust, -25, -57 + 10 * j, 56, 1)
    box(c, ink, -23 + j * 9, -59, 4, 67)
  }
  if (age < 260) {
    c.save()
    c.translate(0, -52 + Math.round(smooth(age / 300) * 132))
    c.rotate(angle)
    c.drawImage(shells[k % 2], -38, -154)
    c.restore()
  }
  if (age > 0) {
    const v = Math.floor(-57 + f * 62)
    if (age < 144) glow(c, 0, v, 70, 43, '#ff714f', 1 - smooth(age / 120))
    if (!reduced)
      for (let j = 0; j < 18; j++) {
        const u = phase(age * 0.014 + j * 0.134, 1)
        const vx = ((j * 23) % 123) - 60
        const px = u * vx,
          py = v - 17 + 92 * u * u - 38 * u
        box(c, j % 3 ? ink : neon, px, py, 1 + (j % 6), 2 + (j % 3))
      }
    plume(c, 13, v - 9, t, 1.23, reduced)
    if (age > 80) plume(c, -22, v + 6, t + 124, 1.51, reduced)
    const surge = smooth((age - 127) / 82)
    for (let j = 0; j < 10 && surge > 0; j++) {
      const u = (j - 5) * 22 * surge
      const h = (8 + ((j * 31) % 29)) * Math.sin(surge * 3.14)
      oval(c, '#e484832f', u, 0, 23, h + 2)
      box(c, '#ffbd8980', u - 11, -h, 21, 2)
    }
  } else plume(c, -17, -57, t, 0.67, reduced)
  c.restore()
}

function pier(c: Ctx) {
  for (let j = 0; j < 37; j++) {
    const x = j * 29
    const h = 10 + ((j * 67) % 37)
    const y = 81 - h
    box(c, '#221439', x, y, 30, h)
    box(c, '#623365', x, y, 30, 2)
    box(c, '#e97788', x, y, 8, 1)
    box(c, '#281738', x + 14, y - 8, 16, 9)
    box(c, '#18112d', x + 19, y - 22, 1, 17)
    if (j % 4 === 0) {
      box(c, '#2b1539', x + 17, y - 17, 8, 10)
      box(c, '#e61c6d', x + 18, y - 18, 6, 1)
    }
    for (let i = 0; i < 6; i++) {
      box(c, i % 2 ? '#481b3d' : (i + j) % 3 ? '#ac4765' : neon, x + 2 + i * 4, y + 3, 3, 3)
      if (j % 2) box(c, '#4e2248', x + 2 + i * 4, y + 9, 2, 5)
    }
    if (j % 5 === 0) {
      box(c, ink, x - 1, y - 12, 5, 21)
      box(c, rust, x, y - 10, 1, 16)
    }
    line(c, '#341d48', 1, x, y - 2, x + 29, y + 2)
  }
}

function eclipse(c: Ctx, t: number, storm: number, alarm: number) {
  const x = 261 - Math.min(96, Math.floor(t * 0.019))
  // Occultation by the dead relay. This layer only touches the exposed sky.
  c.save()
  c.globalAlpha = storm * (1 - alarm * 0.52)
  shade(c, 0, 0, 640, 280, '#0c0935ec', '#143974c0', '#6531ad81', '#70248924')
  if (storm > 0.01) {
    glow(c, x, 84, 148, 106, '#fb8167', 0.38)
    const dx = Math.round(206 * (1 - storm))
    c.beginPath()
    c.arc(x, 83, 80, 0, Math.PI * 2)
    c.clip()
    oval(c, '#ff9b3c', x + dx + 2, 80, 78, 78)
    oval(c, '#ffdf95', x + dx + 3, 78, 76, 77)
    oval(c, '#180f42', x + dx + 5, 76, 75, 78)
    c.beginPath()
    c.arc(x + dx + 5, 76, 76, 0, Math.PI * 2)
    c.clip()
    shade(c, x + dx - 76, 0, 156, 156, '#0e0e37', '#2a1c57', '#772a79')
    for (let k = 0; k < 14; k++) {
      const px = x + dx + ((k * 37) % 140) - 70
      box(c, '#30174069', px, 68 + ((k * 47) % 74), 86, (k % 3) + 1)
    }
    glow(c, x + dx + 41, 152, 84, 20, '#f99367', 0.85)
  }
  c.restore()
  if (storm > 0) glow(c, x + 37, 149, 74, 12, '#ffc066', storm * 0.51)
  if (alarm) {
    c.save()
    c.globalAlpha = alarm
    shade(c, 0, 0, 640, 283, '#5003238c', '#ad173d77', '#c327301c')
    glow(c, x, 150, 155, 61, '#ff8930', 0.41)
    c.restore()
  }
}

export function skyline(c: Ctx, t: number, reduced: boolean) {
  const storm = smooth((t - 595) / 514)
  const alarm = smooth((t - 1545) / 331)
  c.save()
  c.beginPath()
  c.rect(0, 0, 640, 283)
  c.clip()
  eclipse(c, t, storm, alarm)
  flagship(c, t, reduced)
  // Refineries further from the rail move one fifth as fast as the masts.
  const r = Math.floor(t * 0.35)
  if (!harbor) harbor = plate(1073, 81, pier)
  c.globalAlpha = 0.82
  for (let i = 0; i < 2; i++) {
    const x = -phase(r, 1073) + i * 1073
    c.drawImage(harbor, x, 178)
    for (const j of [133, 451, 983]) {
      const u = x + j
      if (u < -45 || u > 690) continue
      plume(c, u, 214 + (j % 27), t + j, 0.6 + alarm * 0.4, reduced)
      for (let n = 0; n < 7; n++) box(c, '#f6687870', u - 13 + Math.sin(t * 0.05 + n) * 3, 260 + n * 3, 23 - n * 2, 1)
    }
  }
  c.globalAlpha = 1
  collapse(c, 436 - Math.round(t * 0.48), t, 135, reduced, 0)
  collapse(c, 940 - Math.round(t * 0.52), t, 968, reduced, 1)
  collapse(c, 1553 - Math.round(t * 0.65), t, 1705, reduced, 2)
  // Push the backcloth down a value band before staging the bright actors.
  shade(c, 0, 101, 640, 184, '#130d3800', '#210c4d42', '#070d3184', '#13093480')
  c.save()
  c.globalAlpha = storm * (1 - 0.78 * alarm)
  shade(c, 0, 68, 640, 216, '#19227700', '#05194460', '#16224e81')
  c.restore()
  // The long specular seam under the sun is cut by the rings in the
  // water. It widens in the second act and fades under the eclipse.
  const sun = 261 - Math.min(96, Math.floor(t * 0.019))
  glow(c, sun, 265, 87, 27, '#fe6d4f', 0.49 - 0.31 * storm)
  for (let i = 0; i < 33; i++) {
    const u = phase(t * 0.48 + i * 27, 23),
      dx = Math.sin(t * 0.015 + i * 17) * (17 + u)
    const w = 4 + ((i * 19) % 28)
    box(c, storm > 0.85 ? '#ff8b6680' : i % 4 ? '#ff86737f' : '#ffce87bf', sun + dx - w / 2, 259 + u, w, 1)
  }
  for (let n = 0; n < 25; n++) {
    const x = phase(80 + n * 231 - t * (0.79 + (n % 3) * 0.05), 681) - 23
    const y = 260 + ((n * 13) % 20)
    box(c, n % 5 ? '#f8868d77' : '#f3d9bfb7', x, y, 3 + (n % 13), 1)
  }
  if (!reduced && storm > 0.02) {
    c.globalAlpha = storm * (1 - alarm)
    for (let j = 0; j < 63; j++) {
      const x = phase(801 + j * 59 - t * (3 + (j % 3)), 801) - 31
      const y = 41 + phase(j * 37 + t * (2 + (j % 2)), 238)
      line(c, '#a4e8ff40', 1, x, y, x - 9, y + 6)
    }
  }
  c.restore()
}
