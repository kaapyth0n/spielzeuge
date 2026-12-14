import { tide } from './shoot-art-tide'
import { box, path, blue, white, type Ctx } from './street-art'
import { flip, glow, line, oval, phase, plate, shade, smooth } from './shoot-art-light'

const steel = '#544e78',
  slate = '#232347',
  ink = '#0b0c28',
  pink = '#da416d',
  bronze = '#995169',
  ice = '#a4bbdb'
const amber = '#fbc769',
  violet = '#e77efc',
  red = '#f77962'
let pumpHouse: HTMLCanvasElement | undefined
let basin: HTMLCanvasElement | undefined
let lifeboat: HTMLCanvasElement | undefined

// Submerged maintenance tunnels. Copper rails and rings are seen through
// the water in strips, while surface highlights move with the ripples.
function canals(c: Ctx) {
  for (const s of flip) {
    c.save()
    c.translate(181, 0)
    c.scale(s, 1)
    box(c, '#060c21', 75, 0, 14, 544)
    box(c, '#1278a7', 86, 0, 2, 544)
    box(c, '#155780', 119, 0, 22, 544)
    box(c, '#2592bb', 128, 0, 4, 544)
    for (let i = 0; i < 16; i++) {
      const y = 34 * i
      box(c, '#15254b', 121, y, 19, 25)
      line(c, '#3088ae', 4, 90, y, 119, y + 21)
      box(c, '#19638f', 78, y, 7, 9)
      box(c, '#1b835d', 140, y, 14, 6)
    }
    for (const y of [41, 229, 374]) {
      path(c, '#135a71', 0, y, 64, y, 82, y - 19, 135, y - 19, 135, y + 19, 79, y + 19, 64, y + 7, 0, y + 7)
      box(c, '#29b3af', 0, y + 3, 143, 1)
      box(c, '#050829', 93, y - 15, 44, 28)
      for (let j = 0; j < 7; j++) box(c, '#1b5767', 91 + j * 6, y - 9, 3, 20)
    }
    c.restore()
  }
  for (const y of [70, 374]) {
    oval(c, '#0e6476', 181, y, 59, 61)
    oval(c, '#04072b', 181, y, 55, 57)
    oval(c, '#1e5578', 181, y, 51, 53)
    oval(c, '#07112a', 181, y, 50, 51)
    for (let n = 0; n < 12; n++) {
      const a = n * 0.5236
      const x = 181 + Math.sin(a) * 48,
        v = y + Math.cos(a) * 49
      box(c, '#619489', x - 1, v - 1, 2, 2)
      line(c, '#0e4568', 7, 181, y, x, v)
    }
    oval(c, '#050f2c', 181, y, 23, 23)
    oval(c, '#1685a2', 181, y, 15, 16)
    oval(c, '#051837', 181, y, 13, 14)
  }
}
function depth(c: Ctx, t: number, reduced: boolean, hue: string) {
  if (!basin) basin = plate(362, 544, canals)
  c.save()
  box(c, '#05102d4d', 139, 0, 362, 360)
  c.globalAlpha = 0.135
  const flow = Math.floor(t * 1.07)
  for (let y = 0; y < 360; y += 6) {
    const sample = phase(y - flow, 544)
    const x = 139 + Math.round(2.4 * Math.sin(y * 0.19 + t * 0.12))
    const h = Math.min(6, 544 - sample)
    c.drawImage(basin, 0, sample, 362, h, x, y, 362, h)
    if (h !== 6) c.drawImage(basin, 0, 0, 362, 6 - h, x, y + h, 362, 6 - h)
  }
  c.restore()
  tide(c, t, reduced)
  shade(c, 140, 0, 360, 360, '#140428b0', '#07072200', '#24113e00', '#08274242')
  for (let i = 0; i < 68; i++) {
    const y = phase(29 * i + t * (1.9 + (i % 4) * 0.23), 359)
    const x = 146 + ((i * 137) % 333) + Math.sin((i + t) * 0.067) * 4
    box(c, i % 4 ? hue + '2d' : '#ffffff53', x, y, 2 + (i % 8), 1)
    if (i % 3 === 0) box(c, '#63c9f828', x + 2, y + 2, 3, 1)
  }
  if (reduced) return
  for (let i = 0; i < 4; i++) {
    const u = phase(t * 0.019 + i * 0.28, 1)
    const y = phase(i * 139 + t * 1.59, 360),
      x = 164 + ((i * 137 + Math.floor(t * 0.019 + i * 0.28) * 91) % 315)
    c.save()
    c.globalAlpha = 1 - u
    c.strokeStyle = '#49bef065'
    c.lineWidth = 1
    c.beginPath()
    c.ellipse(x, y, 1 + u * 12, 1 + u * 9, 0, 0, Math.PI * 2)
    c.stroke()
    c.restore()
  }
}

function ribs(c: Ctx) {
  path(c, ink, 1, 18, 16, 2, 114, 0, 135, 9, 147, 32, 144, 153, 129, 169, 32, 180, 4, 155)
  path(c, steel, 4, 19, 20, 5, 111, 3, 137, 19, 137, 148, 124, 165, 33, 173, 9, 151)
  path(c, slate, 6, 24, 16, 9, 105, 6, 132, 22, 133, 145, 121, 161, 33, 170, 11, 150)
  path(c, '#372c50', 7, 25, 16, 13, 104, 10, 102, 19, 26, 29, 25, 141, 7, 147)
  box(c, '#68678f', 13, 24, 6, 112)
  box(c, '#a398c2', 15, 24, 1, 111)
  box(c, ink, 22, 22, 97, 128)
  for (const y of [31, 128]) {
    box(c, ink, 24, y - 6, 104, 27)
    for (let j = 0; j < 3; j++) {
      box(c, steel, 26, y + j * 6, 101, 4)
      box(c, '#7e7fa7', 31, y + j * 6, 54, 1)
      box(c, '#141333', 44, y + j * 6, 4, 5)
      box(c, '#cec3ea', 48, y + j * 6, 1, 4)
    }
    for (let k = 0; k < 8; k++) box(c, k % 3 ? slate : bronze, 37 + k * 7, y + 1, 4, 12)
  }
  for (const u of [2, 104]) {
    for (const y of [23, 72, 115]) {
      box(c, ink, u, y, 29, 32)
      path(c, steel, u + 2, y + 4, u + 23, y + 4, u + 27, y + 13, u + 25, y + 27, u + 2, y + 27)
      box(c, '#342b4c', u + 4, y + 7, 19, 17)
      box(c, '#a185ab', u + 4, y + 6, 21, 1)
      for (let i = 0; i < 4; i++) {
        box(c, ink, u + 6 + i * 4, y + 8, 2, 13)
        box(c, '#7f6a90', u + 6 + i * 4, y + 10, 1, 9)
      }
      for (const x of [3, 23]) box(c, ice, u + x, y + 22, 2, 2)
      box(c, bronze, u + 8, y + 28, 7, 1)
    }
  }
  for (const y of [13, 155]) {
    path(c, ink, 17, y + 2, 68, y - 4, 115, y - 4, 115, y + 7, 17, y + 9)
    box(c, steel, 31, y + 2, 70, 3)
    for (let j = 0; j < 9; j++)
      path(c, j % 2 ? pink : bronze, 44 + 5 * j, y, 47 + 5 * j, y, 43 + 5 * j, y + 7, 40 + 5 * j, y + 7)
    box(c, ice, 19, y + 5, 9, 1)
  }
  oval(c, ink, 67, 86, 57, 57)
  oval(c, '#78688f', 67, 86, 54, 54)
  oval(c, slate, 67, 86, 52, 52)
  oval(c, '#150c30', 67, 86, 47, 47)
  oval(c, '#080720', 67, 86, 41, 41)
  for (let n = 0; n < 16; n++) {
    c.save()
    c.translate(67, 86)
    c.rotate((n * Math.PI) / 8)
    box(c, ink, -4, -54, 8, 7)
    box(c, n % 3 ? steel : bronze, -3, -53, 6, 6)
    box(c, ice, -2, -52, 3, 1)
    box(c, '#150e2c', -1, -50, 3, 2)
    c.restore()
  }
}

function turbine(c: Ctx, t: number, hue: string, cracked: boolean) {
  if (!pumpHouse) pumpHouse = plate(148, 182, ribs)
  c.drawImage(pumpHouse, -67, -86)
  glow(c, -13, -5, 69, 55, hue, 0.45)
  c.save()
  c.rotate(t * (cracked ? 0.009 : 0.029))
  for (let n = 0; n < 8; n++) {
    c.rotate(Math.PI / 4)
    if (n === 4 && cracked) continue
    path(c, ink, -9, -9, -19, -35, -16, -41, 8, -45, 10, -32, 1, -9)
    path(c, steel, -6, -6, -17, -36, -13, -40, 5, -42, 6, -34, 1, -9)
    path(c, slate, -6, -6, -10, -33, -2, -41, 6, -42, 6, -34, 1, -9)
    path(c, hue, -6, -13, -17, -36, -13, -40, -13, -35)
    line(c, ice, 1, -15, -38, 3, -42)
    line(c, '#77648e', 1, -5, -20, 0, -36)
    line(c, ink, 1, -4, -19, 2, -33)
  }
  c.restore()
  for (let j = 1; j < 5; j++) {
    c.strokeStyle = '#09091c6c'
    c.lineWidth = 1
    c.beginPath()
    c.arc(0, 0, 11 + j * 7, 0, 6.284)
    c.stroke()
  }
  for (let i = 0; i < 4; i++) {
    c.save()
    c.rotate(i * 1.571 + 0.39)
    box(c, ink, -2, -48, 5, 42)
    box(c, steel, -1, -50, 1, 38)
    c.restore()
  }
  oval(c, ink, 0, 0, 17, 17)
  oval(c, steel, 0, 0, 14, 14)
  oval(c, ink, 0, 0, 12, 12)
  oval(c, bronze, -1, -1, 9, 9)
  oval(c, slate, 0, 0, 7, 7)
  line(c, hue, 2, -4, -2, 2, -5)
  for (const y of [-69, 63]) {
    glow(c, 0, y, 38, 19, hue, 0.48)
    for (let i = -1; i <= 1; i++) {
      box(c, ink, i * 9 - 4, y - 4, 8, 9)
      box(c, hue, i * 9 - 3, y - 3, 6, 7)
      box(c, white, i * 9 - 2, y - 2, 4, 2)
    }
  }
  if (cracked) {
    for (let k = -1; k <= 1; k++) {
      const d = k * 7
      line(c, ink, 3, -51, 12 + d, -29, 5 + d)
      line(c, ink, 3, -29, 5 + d, 1, -24 + d)
      line(c, red, 1, -28, 6 + d, 1, -23 + d)
    }
    glow(c, -23, 0, 47, 39, '#ff553b')
    for (let j = 0; j < 17; j++) {
      const f = phase(j * 0.61 + t * 0.024, 1)
      const u = -25 + f * (-44 + 71 * Math.sin(j)),
        v = 7 - 21 * f + 68 * f * f
      box(c, j % 3 ? amber : bronze, u, v, 1, 1 + 4 * f)
    }
  }
}

function boat(c: Ctx) {
  path(c, ink, 0, 25, 15, 0, 42, 0, 58, 25, 58, 163, 50, 178, 11, 178, 0, 163)
  path(c, '#423863', 4, 25, 16, 3, 41, 3, 55, 25, 55, 163, 49, 173, 12, 173, 4, 163)
  box(c, steel, 7, 28, 44, 139)
  box(c, ink, 10, 33, 39, 131)
  for (let j = 0; j < 5; j++) {
    const x = 12,
      y = 36 + 24 * j
    box(c, j % 2 ? bronze : slate, x, y, 35, 22)
    box(c, j % 2 ? '#bc735e' : '#727293', x + 1, y + 2, 33, 16)
    for (let i = 0; i < 3; i++) {
      box(c, slate, x + 6, 5 * i + y + 3, 22, 3)
      box(c, ice, x + 6, y + 3 + 5 * i, 22, 1)
    }
  }
  for (const s of flip) {
    const x = 29 + s * 22
    box(c, ink, x - 4, 28, 7, 133)
    for (let j = 0; j < 7; j++) {
      box(c, steel, x - 3, 28 + j * 19, 5, 17)
      box(c, '#937f98', x - 3, 28 + j * 19, 2, 17)
      box(c, amber, x - 3, 30 + j * 19, 4, 4)
    }
  }
  path(c, ink, 9, 16, 20, 6, 39, 6, 49, 17, 49, 33, 9, 33)
  path(c, '#705a78', 11, 17, 21, 9, 38, 9, 47, 19, 47, 31, 11, 31)
  box(c, ink, 11, 19, 35, 9)
  box(c, amber, 13, 20, 31, 4)
  for (let i = 0; i < 3; i++) box(c, ink, 17 + 10 * i, 19, 2, 8)
  box(c, steel, 19, 13, 16, 3)
  box(c, ice, 24, 11, 5, 2)
}

// Side loading galleries sit outside the active 138..502 channel. The
// yellow work lights share the reflection but never masquerade as pickups.
function dock(c: Ctx, t: number, kind: number, hue: string, reduced: boolean) {
  c.save()
  c.translate(16, 0)
  box(c, ink, 0, -115, 130, 227)
  box(c, slate, 2, -114, 117, 221)
  for (let i = -6; i <= 5; i++) {
    const y = i * 18
    box(c, ink, 0, y, 128, 16)
    path(c, steel, 3, y + 3, 10, y + 2, 117, y + 2, 120, y + 13, 11, y + 13)
    box(c, '#3b3557', 12, y + 5, 110, 7)
    for (let k = 0; k < 6; k++) box(c, slate, k * 18 + 15, y + 4, 2, 9)
  }
  box(c, ink, 10, -101, 75, 202)
  box(c, '#10194a', 12, -99, 71, 198)
  for (let i = 0; i < 19; i++) box(c, '#396492', 18 + (i % 4) * 11, -85 + i * 9, 8, 1)
  if (!lifeboat) lifeboat = plate(59, 180, boat)
  const u = 17 + Math.round(Math.sin(0.044 * t) * 2)
  const v = -90 + Math.round(Math.sin(t * 0.02) * 4)
  c.drawImage(lifeboat, u, v)
  for (const s of flip) {
    glow(c, 3, 90 * s, 18, 32, hue, 0.73)
    line(c, ink, 3, 1, 87 * s, 86, 73 * s)
    line(c, '#77648b', 1, 1, 86 * s, 86, 72 * s)
  }
  for (let j = 0; j < 2; j++) {
    const y = 26 + j * 28
    box(c, ink, 79, y, 45, 19)
    box(c, steel, 81, y + 2, 39, 14)
    box(c, '#9b93bb', 81, y + 3, 37, 2)
    box(c, slate, 87, y + 6, 30, 8)
    for (let n = 0; n < 5; n++) box(c, '#87859e', 89 + n * 5, y + 7, 2, 5)
  }
  if (kind === 3) {
    c.save()
    c.translate(49, 2)
    glow(c, 7, 5, 66, 79, '#ee6347', 0.97)
    for (let i = 0; i < 19; i++) {
      const p = phase(t * 0.012 + i * 0.45, 1)
      const x = -23 + Math.cos(i + 0.3 * p) * 21 + 17 * p,
        y = 22 - 82 * p
      const radius = 7 + Math.sin(p * Math.PI) * 9
      oval(c, p > 0.62 ? '#402242d0' : i % 3 ? '#ae3549d2' : '#fb7442', x, y, radius * 0.64, radius)
      if (p < 0.44) oval(c, '#ffb554', x, y + 3, 3, 6)
      if (!reduced) box(c, amber, x + 12 + 22 * p, y - 24, 1, 2)
    }
    c.restore()
  } else {
    // Stevedores on the catwalk. Their work lights trace a handoff.
    for (let i = 0; i < 3; i++) {
      const x = 86 + (i % 2) * 13,
        y = -64 + i * 16 + Math.round(4 * Math.sin(0.049 * t + i * 3))
      oval(c, ink, x, y, 6, 7)
      box(c, '#b55a72', x - 4, y - 3, 9, 8)
      box(c, amber, x - 2, y - 4, 6, 6)
      box(c, '#fbd699', x - 2, y - 3, 4, 1)
      box(c, ink, x + 5, y - 3, 4, 3)
    }
  }
  c.restore()
}

function rail(c: Ctx, t: number, hue: string, reduced: boolean) {
  box(c, '#040829c3', -3, 0, 16, 360)
  box(c, steel, 0, 0, 6, 360)
  box(c, ink, 1, 0, 4, 360)
  box(c, steel, 12, 0, 1, 360)
  for (let y = Math.floor(phase(t * 1.7, 184)) - 184; y < 357; y += 184) {
    for (let i = 0; i < 5; i++) {
      box(c, hue, 1, y + i * 36, 2, 27)
      box(c, '#251935', 7, y + i * 36, 4, 24)
    }
    path(c, ink, -5, y + 49, 4, y + 37, 27, y + 37, 31, y + 83, 20, y + 95, 4, y + 95, -5, y + 86)
    box(c, steel, 0, y + 43, 23, 46)
    box(c, ice, 0, y + 47, 14, 2)
    for (let i = 0; i < 4; i++) {
      box(c, slate, 4, y + 52 + i * 8, 22, 6)
      box(c, '#9991ab', 5, y + 53 + i * 8, 17, 1)
      box(c, ink, 5, y + 55 + i * 8, 11, 2)
    }
    box(c, ink, -4, y + 51, 6, 30)
    box(c, hue, -3, y + 53, 4, 26)
    box(c, white, -3, y + 56, 1, 20)
    glow(c, -2, y + 67, 38, 65, hue, 0.45)
    path(c, hue + '1a', -3, y + 54, -71, y + 41, -52, y + 86, -3, y + 77)
    for (let k = 0; k < 7; k++) {
      const x = -12 - Math.sin(t * 0.16 + k) * 5
      box(c, hue + '5b', x - k, y + 40 + k * 9, 2 + ((k * 31) % 12), 1)
      if (!reduced) box(c, '#b7e7ff67', x - 2, y + 61 + k * 6, k % 4, 1)
    }
  }
}

// Aim for alternating heavy/calm walls, keeping the centre low contrast.
export function canalScene(c: Ctx, t: number, reduced = false) {
  const k = Math.min(3, Math.floor(t / 570))
  const hue = [blue, amber, violet, red][k]
  shade(c, 0, 0, 640, 360, '#1d10384a', '#1a114447', '#090b324a')
  depth(c, t, reduced, hue)
  const clock = reduced ? 0 : t
  for (const s of flip) {
    c.save()
    c.translate(320 + 181 * s, 0)
    c.scale(s, 1)
    const travel = t * 1.7 + (s > 0 ? 101 : 337)
    const index = Math.floor(travel / 376)
    for (let j = -1; j <= 1; j++) {
      const y = Math.floor(phase(travel, 376) - j * 376)
      if (y < -135 || y > 499) continue
      const variant = phase(index + j + (s < 0 ? 1 : 0), 6)
      if (variant === 0 || variant === 2 || variant === 5) {
        c.save()
        c.translate(79, y)
        turbine(c, clock, hue, variant === 5)
        c.restore()
      } else if (variant !== 1 && variant !== 4) {
        c.save()
        c.translate(0, y)
        dock(c, clock, k, hue, reduced)
        c.restore()
      }
    }
    rail(c, t, hue, reduced)
    box(c, '#0409242a', 6, 0, 139, 360)
    const x = 100 + Math.cos(clock * 0.015) * 22
    const y = Math.floor(phase(t * 2.35 + s * 288, 670)) - 151
    if (k === 1 || k === 3) {
      c.save()
      c.translate(x, y)
      c.rotate(0.31 * s)
      for (const v of [-1, 1]) {
        box(c, ink, -41, v * 11, 169, 4)
        box(c, steel, -41, v * 11, 169, 1)
        for (let n = 0; n < 6; n++) line(c, slate, 3, -41 + n * 27, v * 11 + 3, -14 + n * 27, -v * 11)
      }
      path(c, ink, -71, -14, -13, -18, 28, -8, 26, 12, -61, 18)
      box(c, steel, -56, -10, 49, 19)
      box(c, ink, -47, -3, 26, 10)
      box(c, '#eea145', -51, -5, 19, 7)
      box(c, amber, -52, -5, 22, 2)
      box(c, '#b54a39', -50, 3, 40, 4)
      glow(c, -58, 1, 27, 17, amber, 0.8)
      box(c, white, -60, -5, 2, 6)
      c.restore()
    }
    c.restore()
  }
  if (k >= 2 && !reduced) {
    c.save()
    c.globalAlpha = smooth((t - 1130) / 160)
    for (let j = 0; j < 37; j++) {
      const y = phase(j * 41 + t * 3, 367)
      line(c, k === 2 ? '#a8c8ed50' : '#ffd9a248', 1, 5 + j * 18, y, 9 + j * 18, y + 9)
    }
    c.restore()
  }
}
