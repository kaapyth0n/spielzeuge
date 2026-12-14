import type { Pilot } from './shoot-escort'
import { trim } from './street-sprites'
import { box, path, white, gold, type Ctx } from './street-art'
import { glow, line, oval, plate, shade, smooth } from './shoot-art-light'

const ink = '#160f2a'
const colors = [
  ['#19243c', '#235273', '#388d9c', '#7bdacf', '#c6f4d0'],
  ['#18152a', '#211e34', '#32304c', '#48475e', '#a17063'],
  ['#451637', '#882452', '#d73970', '#ff7390', '#ffafb0'],
]
function collar(c: Ctx, id: number) {
  const shadow = ['#721735', '#34323a', '#975337'][id]
  const coat = ['#c12a41', '#57503f', '#eb982b'][id]
  const rim = ['#ff745c', '#afb17e', '#ffe170'][id]
  path(c, ink, 8, 107, 14, 86, 46, 74, 78, 78, 96, 98, 96, 114, 10, 114)
  path(c, '#301636', 16, 101, 28, 69, 46, 62, 70, 78, 76, 108)
  path(c, id === 1 ? '#9c503a' : '#d47961', 29, 86, 38, 61, 72, 64, 61, 83, 60, 101, 45, 103)
  path(c, id === 1 ? '#512c32' : '#69293e', 37, 66, 50, 87, 56, 95, 67, 81, 69, 68)
  line(c, '#ef9766', 1, 32, 76, 45, 98)
  path(c, ink, 0, 85, 11, 77, 5, 63, 38, 76, 48, 107, 0, 114)
  path(c, shadow, 0, 93, 15, 78, 9, 67, 34, 77, 45, 105)
  path(c, coat, 0, 87, 18, 77, 10, 66, 31, 77, 42, 99, 26, 85, 7, 92, 0, 108)
  path(c, rim, 1, 86, 16, 77, 10, 66, 31, 76, 14, 70, 20, 78)
  path(c, ink, 57, 108, 67, 83, 82, 74, 94, 77, 87, 85, 98, 92, 98, 110)
  path(c, shadow, 60, 105, 66, 87, 80, 78, 91, 78, 82, 86, 97, 96, 97, 108)
  path(c, coat, 65, 99, 68, 87, 88, 78, 79, 86, 90, 90, 82, 98)
  line(c, rim, 1, 68, 86, 86, 78)
  for (let j = 0; j < 4; j++) line(c, '#edc39c', 1, 29 + 3 * j, 78 + 5 * j, 31 + 3 * j, 77 + 5 * j)
  box(c, ink, 17, 88, 5, 4)
  box(c, '#ffb698', 18, 88, 3, 2)
}
function eye(c: Ctx, id: number, x: number, y: number, far: boolean, blink: boolean, look: number) {
  c.save()
  c.translate(x, y)
  if (far) c.scale(-0.62, 1)
  const male = id === 1
  const top = male ? -1 : -2
  path(c, ink, -12, top - 5, -8, top - 7, -3, top - 6, 9, top - 1, 3, top - 1, -7, top - 4)
  path(c, '#8f3841', -12, -2, -6, -5, 2, -3, 8, 0, 8, 4, 0, 6, -5, 4)
  if (!blink) {
    path(c, '#ffe9cc', -9, -1, -5, top, 3, -1, 7, 1, 3, 3, -4, 3)
    const k = far ? -2.8 - look : 1.75 + look
    oval(c, ink, k, 0.7, 3.8, 3.1)
    box(c, id === 0 ? '#62f9ed' : male ? gold : '#a9c8ff', k - 2, 1, 5, 2)
    box(c, ink, k - 1, -1, 2, 4)
    box(c, '#fffdde', k + 1, -1, 1.5, 1.5)
    path(c, ink, -13, -5, -9, -3, -5, top - 1, 3, -2, 7, 1, -1, -1, -6, -1, -9, 0)
    line(c, ink, 1, -4, 3, 1, 3)
    if (!male) path(c, ink, -12, -2, -7, -1, -5, 2)
  } else path(c, ink, -12, 1, -6, 2, 1, 3, 7, 1, 1, 4, -7, 4)
  line(c, '#ffb678', 1, -5, 5, -2, 5)
  c.restore()
}
function face(c: Ctx, id: number, blink: boolean, open: boolean, look: number) {
  const man = id === 1
  const skin = man ? '#bd684c' : '#f09a74',
    shine = man ? '#df895e' : '#ffb587',
    shadow = man ? '#70373a' : '#b05355'
  const outline = man
    ? [18, 24, 51, 7, 81, 22, 82, 44, 77, 62, 76, 70, 67, 83, 53, 84, 29, 71, 22, 56]
    : [22, 33, 45, 13, 74, 17, 83, 32, 81, 46, 78, 61, 66, 78, 59, 84, 53, 82, 33, 68, 26, 59]
  path(c, ink, ...outline)
  path(c, shadow, 21, 29, 52, 10, 76, 21, 80, 35, 76, 64, man ? 74 : 61, man ? 72 : 81, 51, 77, 29, 66)
  path(c, skin, 27, 34, 50, 17, 74, 21, 80, 34, 79, 46, 76, 61, 65, 76, 59, 81, 54, 79, 37, 64, 32, 49)
  if (man) path(c, skin, 35, 58, 50, 66, 77, 56, 74, 69, 66, 81, 54, 81, 42, 72)
  path(c, shine, 54, 20, 74, 24, 79, 34, 78, 42, 73, 39, 65, 41, 38, 32)
  path(c, shadow, 32, 31, 46, 35, 57, 39, 43, 48, 37, 46, 36, 55, 26, 48)
  path(c, shine, 37, 46, 48, 54, 57, 52, 48, 61, 36, 57)
  path(c, shine, 72, 50, 78, 47, 75, 56, 71, 61)
  path(c, shadow, 62, 40, 67, 42, 67, 48, 71, 55, 65, 60, 59, 56, 63, 55)
  path(c, ink, 61, 55, 65, 57, 69, 56, 66, 59)
  box(c, '#ffd7af', 67, 52, 1, 3)
  eye(c, id, 48, 43, false, blink, look)
  eye(c, id, 73, 43, true, blink, look)
  if (man) {
    line(c, ink, 2, 36, 36, 57, 41)
    line(c, ink, 2, 68, 41, 79, 36)
    line(c, '#742b35', 1, 39, 38, 47, 30)
    line(c, '#ffe198', 1, 40, 38, 46, 32)
    path(c, '#793e3c', 39, 60, 53, 73, 58, 74, 67, 73, 73, 64, 68, 80, 54, 81, 40, 69)
    for (let j = 0; j < 67; j++) {
      const x = 38 + ((j * 13) % 36),
        y = 62 + ((j * 29) % 17)
      if ((y > 69 && x < 50) || (x > 68 && y > 74) || (x < 51 && y > 65 + x - 38) || (x > 53 && x < 69 && y < 70))
        continue
      box(c, '#51243b9e', x, y, 1, 1 + (j % 3 === 0 ? 1 : 0))
    }
    line(c, shadow, 1, 47, 53, 53, 52)
    line(c, ink, 1, 57, 72, 65, 73)
  } else if (id === 2) {
    for (let j = 0; j < 3; j++) {
      const x = 35 + j * 2,
        y = 52 + j * 4
      path(c, '#4d3156', x, y, x + 6, y - 2, x + 10, y + 3, x + 4, y, x + 1, y + 4)
    }
  }
  path(c, man ? '#6c2c32' : '#ce2e4c', 53, 65, 60, 63, 62, 64, 64, 63, 71, 65, 65, 69, 60, 70)
  path(c, ink, 52, 65, 62, 64, 70, 65, 64, open ? 69 : 66)
  if (open) box(c, '#ffe6c3', 57, 65, 10, 1)
  if (!man) box(c, '#ffc091', 59, 68, 4, 1)
  box(c, shine, 58, 75, 5, 1)
}
function hair(c: Ctx, id: number) {
  const [black, night, base, light, sun] = colors[id]
  if (id === 1) {
    path(
      c,
      black,
      17,
      54,
      11,
      22,
      15,
      19,
      12,
      16,
      17,
      13,
      17,
      10,
      24,
      9,
      25,
      5,
      30,
      7,
      37,
      2,
      41,
      4,
      46,
      0,
      51,
      3,
      59,
      0,
      60,
      3,
      69,
      3,
      73,
      8,
      76,
      6,
      78,
      10,
      81,
      10,
      85,
      18,
      83,
      37,
      77,
      24,
      75,
      29,
      70,
      20,
      68,
      25,
      64,
      23,
      59,
      32,
      56,
      28,
      53,
      30,
      51,
      25,
      43,
      26,
      40,
      22,
      31,
      23,
      31,
      27,
      27,
      26,
      24,
      47
    )
    path(c, base, 13, 22, 26, 9, 45, 4, 70, 5, 78, 12, 67, 9, 65, 13, 54, 10, 40, 17, 39, 12, 26, 20, 27, 16)
    for (let j = 0; j < 13; j++) line(c, light, 1, 25 + j * 4, 9 + (j % 3), 28 + j * 4, 7 + (j % 3))
    path(c, sun, 75, 9, 82, 15, 83, 25, 80, 19)
    return
  }
  const long = id === 0
  // Long bangs in separate ink, base, half-tone and sunset planes.
  const locks = [
    [28, 17, 15, 34, 27, 60],
    [31, 8, 11, 15, 6, 45],
    [29, 6, 10, 5, 2, 30],
    [33, 10, 31, 31, 43, 49],
    [42, 9, 33, 19, 34, 42],
    [48, 8, 40, 18, 48, 39],
    [56, 6, 51, 24, long ? 55 : 57, long ? 47 : 38],
    [63, 10, 70, 24, long ? 60 : 63, long ? 46 : 32],
    [70, 10, 82, 18, 79, 34],
    [73, 6, 92, 16, 86, 38],
    [69, 4, 88, 2, 95, 25],
    [49, 3, 34, 0, 21, 12],
  ]
  path(c, black, 8, 49, 6, 16, 28, 2, 62, -4, 84, 8, 75, 20, 65, 16, 55, 27, 29, 35, 24, 60)
  for (let j = 0; j < locks.length; j++) {
    const [x, y, a, b, u, v] = locks[j],
      sign = j >= 7 ? 1 : -1
    const spread = j === 6 ? 8 : j === 0 ? 11 : 9
    path(c, black, x - spread, y - 4, a + sign * spread, b, u, v, a - sign * 4, b + 1, x + spread, y - 2)
    path(c, night, x - spread + 2, y - 2, a + sign * (spread - 2), b, u, v - 3, a - sign * 3, b, x + spread - 2, y - 2)
    path(c, base, x - 4, y, a + sign * 3, b, u, v - 4, a - sign * 3, b - 3, x + 3, y)
    const k = 0.48 + (j % 3) * 0.07
    const dx = x + (a - x) * k,
      dy = y + (b - y) * k
    path(c, light, dx - 4, dy - 1, dx, dy - 3, dx + 2, dy + 2, dx + 6, dy + 4, dx, dy + 2, dx - 2, dy)
    if (j % 2 === 0) line(c, j === 8 ? sun : light, 1, dx, dy, dx + 2, dy + 2)
  }
  line(c, sun, 1, 84, 11, 89, 20)
  line(c, light, 1, 86, 23, 85, 30)
}
function headset(c: Ctx, id: number, col: string) {
  const y = id === 1 ? 52 : 51
  path(c, ink, 12, 52, 6, 44, 6, 27, 14, 12, 25, 7, 14, 25, 13, 42, 19, 49)
  path(c, '#8082a0', 9, 39, 8, 24, 18, 13, 13, 23)
  oval(c, ink, 20, y, 13, 18)
  path(c, '#49476b', 8, y - 7, 13, y - 14, 22, y - 16, 30, y - 9, 28, y + 9, 21, y + 15, 14, y + 13, 9, y + 8)
  line(c, '#bdcad9', 1, 10, y - 7, 16, y - 14)
  box(c, ink, 15, y - 11, 9, 22)
  box(c, col, 18, y - 9, 3, 15)
  box(c, white, 18, y - 7, 1, 9)
  line(c, ink, 3, 20, 62, 34, 72)
  line(c, ink, 3, 33, 72, 50, 72)
  line(c, '#bbb1c7', 1, 20, 61, 34, 71)
  box(c, ink, 46, 69, 7, 6)
  box(c, col, 48, 70, 4, 2)
  if (id !== 1) {
    c.beginPath()
    c.ellipse(29, 68, 3, 7, 0, 0, Math.PI * 2)
    c.strokeStyle = gold
    c.lineWidth = 1
    c.stroke()
  }
}
// Fast hand-painted cut-ins. A portrait occupies the machinery panel only,
// never a navigable pixel. Three pilots, two eye and two voice positions.
const cache = new Map<number, HTMLCanvasElement>()
function cast(id: number, seat: number, blink: boolean, open: boolean, look: number) {
  const key = seat * 64 + id * 16 + Number(blink) + 2 * Number(open) + 4 * look
  if (!cache.has(key))
    cache.set(
      key,
      plate(98, 108, (c) => {
        const [shadow, , base] = colors[id]
        shade(c, 0, 0, 98, 108, '#160d31', '#472258', '#ff613b')
        for (let k = 0; k < 8; k++) box(c, '#fdc58164', 0, 35 + k * 6, 97, 2)
        if (id !== 1) {
          path(c, ink, 3, 87, 0, 37, 36, 10, 55, 16, 77, 60, 86, 82, 72, 74, 62, 96)
          path(c, shadow, 4, 69, 5, 32, 62, 7, 69, 65, 77, 77)
          path(c, base, 24, 61, 32, 71, 25, 75, 22, 89, 21, 77, 6, 83)
        }
        collar(c, id)
        face(c, id, blink, open, look)
        hair(c, id)
        headset(c, id, trim[seat])
        for (let y = 1; y < 108; y += 3) box(c, '#11072821', 0, y, 98, 1)
      })
    )
  return cache.get(key)!
}
export function uplink(c: Ctx, crew: Pilot[], hero: number, t: number, reduced: boolean) {
  if (t > 1710) return
  let seat = -1,
    phase = 0
  if (t <= 116) {
    seat = 0
    phase = t
  } else
    for (let j = 0; j < crew.length; j++) {
      const p = crew[j]
      if (p.burst > 0) {
        seat = j
        phase = 40 - p.burst
        break
      }
    }
  if (seat < 0) return
  const id = (hero + seat) % 3,
    tint = trim[seat]
  const cut = t <= 116 ? 116 : 40
  const entrance = (reduced ? 1 : 0.6 + 0.4 * smooth(phase / 10)) * smooth((cut - phase) / 12)
  if (entrance < 0.05) return
  const key = phase < 46 ? 0 : 1
  const face = cast(id, seat, !reduced && phase > 32 && phase < 37, !reduced && phase < 56 && phase % 17 < 5, key)
  c.save()
  c.translate(0, 89)
  c.globalAlpha = entrance
  path(c, ink, 0, -6, 81, -6, 103, 10, 103, 91, 83, 110, 0, 110)
  c.beginPath()
  c.moveTo(0, -2)
  c.lineTo(83, -2)
  c.lineTo(98, 10)
  c.lineTo(98, 89)
  c.lineTo(79, 106)
  c.lineTo(0, 106)
  c.closePath()
  c.clip()
  c.drawImage(face, 0, 0)
  if (!reduced) {
    const u = phase * 5 - 80
    path(c, '#91fdf527', u, 0, u + 18, 0, u - 39, 108, u - 58, 108)
  }
  line(c, tint, 2, 0, 0, 83, 0)
  line(c, tint, 2, 81, 105, 98, 87)
  glow(c, 8, 97, 21, 9, tint, 0.39)
  for (let k = 0; k < 7; k++)
    box(c, tint, 4 + k * 3, 98, 2, -(3 + Math.abs(Math.sin(k * 7 + (reduced ? 0 : t * 0.18))) * 7))
  c.restore()
}
