import { box, path, type Ctx } from './street-art'
import { line, oval, plate, phase, smooth, flip, glow } from './shoot-art-light'
import { mane, fringe, receiver } from './air-styles'
import { wardrobe, tune } from './air-wardrobe'

const ink = '#150d26',
  linework = '#372033',
  claret = '#64263b',
  bone = '#fff7d9'
const rouge = '#ad3e58',
  rose = '#ff7980'
const skin = [
  ['#80374b', '#b85a56', '#e9906e', '#ffbb86', '#ffdaab'],
  ['#6b3041', '#8c423e', '#bf6b49', '#eb925f', '#ffca84'],
  ['#873447', '#c65d5e', '#f59c79', '#ffbd8b', '#ffe7b0'],
]
function ear(c: Ctx, id: number, x: number, y: number, direction: number) {
  const [shadow, shade, base, light] = skin[id]
  c.save()
  c.translate(x, y)
  c.scale(direction, 1)
  path(c, ink, 3, -8, -2, -10, -6, -9, -8, -4, -7, 4, -3, 11, 1, 14, 4, 10)
  path(c, base, 2, -5, -2, -9, -6, -7, -6, 2, -1, 10, 2, 12)
  path(c, light, -2, -8, -5, -6, -6, -1, -5, 4, -7, 1, -7, -6)
  path(c, shadow, 0, -3, -3, -5, -5, -4, -4, 3, -3, 0, 0, 4)
  path(c, shade, -1, 3, -4, 5, 0, 9)
  path(c, light, 1, 7, -1, 9, 1, 11)
  c.restore()
}

function cheeks(c: Ctx, id: number) {
  const [shadow, shade, base, light, glint] = skin[id]
  ear(c, id, 36, 55, 1)
  ear(c, id, 92, 55, -1)
  path(c, ink, 33, 27, 46, 16, 79, 14, 94, 27, 94, 51, 91, 62, 81, 75, 70, 85, 65, 86, 51, 77, 39, 65, 35, 57)
  path(c, shadow, 34, 30, 46, 17, 79, 15, 93, 26, 93, 51, 90, 62, 80, 74, 69, 83, 65, 84, 53, 76, 40, 64, 36, 54)
  path(c, shade, 36, 33, 45, 19, 80, 18, 91, 29, 92, 49, 89, 61, 79, 74, 69, 82, 66, 83, 54, 76, 44, 65)
  path(c, base, 44, 27, 60, 21, 81, 20, 89, 30, 88, 45, 91, 52, 84, 65, 75, 76, 68, 81, 59, 76, 50, 67, 41, 54)
  path(
    c,
    light,
    53,
    37,
    62,
    24,
    80,
    21,
    87,
    28,
    84,
    40,
    78,
    43,
    86,
    50,
    89,
    53,
    85,
    60,
    75,
    64,
    75,
    69,
    70,
    76,
    64,
    78,
    58,
    74,
    52,
    63,
    46,
    56,
    56,
    50
  )
  path(c, base, 48, 59, 53, 57, 58, 57, 66, 61, 64, 67, 59, 71, 55, 67)
  path(c, base, 78, 57, 87, 52, 89, 55, 83, 62, 78, 62)
  path(c, shade, 45, 24, 82, 22, 87, 32, 78, 28, 72, 41, 68, 32, 62, 38, 53, 35, 47, 45, 38, 50)
  path(c, base, 52, 34, 79, 22, 81, 31, 77, 36, 73, 43, 71, 44, 69, 39, 66, 42, 61, 39)
  path(c, light, 62, 35, 77, 23, 75, 35, 71, 40, 68, 38, 62, 41)
  path(c, base, 44, 37, 51, 39, 59, 44, 64, 45, 62, 52, 52, 50, 44, 48)
  path(c, shade, 40, 41, 48, 40, 59, 43, 66, 49, 56, 49, 47, 46, 43, 46, 44, 52)
  path(c, shade, 74, 46, 82, 41, 90, 41, 89, 49, 84, 50)
  line(c, glint, 1, 87, 55, 83, 59)
  line(c, id === 2 ? '#ff8bcd' : '#9f82b2', 1, 41, 61, 51, 73)
  line(c, shadow, 1, 51, 74, 62, 82)
  path(c, base, 62, 75, 68, 73, 73, 74, 70, 76)
  path(c, glint, 49, 54, 56, 54, 51, 55)
  path(c, glint, 78, 53, 84, 52, 82, 54)
  // A single, narrow plane catches the light on the cheek and nose.
  path(c, base, 67, 39, 71, 44, 70, 55, 74, 59, 68, 64, 66, 62)
  path(c, shade, 66, 47, 69, 50, 68, 56, 73, 59, 68, 63, 64, 60, 66, 59)
  path(c, light, 69, 43, 71, 49, 70, 56, 73, 58, 69, 58)
  line(c, glint, 1, 70, 51, 70, 55)
  path(c, claret, 69, 62, 73, 59, 70, 62, 67, 63)
  box(c, shadow, 64, 60, 2, 1)
  if (id === 2) {
    // Inked Kestrel under the outer eye.
    const indigo = '#312141',
      blue = '#553251'
    path(c, indigo, 39, 55, 43, 51, 50, 53, 48, 56, 54, 58, 53, 64, 51, 60, 45, 58, 47, 55, 42, 54)
    path(c, indigo, 43, 58, 47, 56, 52, 60, 52, 64, 47, 67, 51, 62, 48, 60)
    line(c, blue, 1, 42, 56, 48, 54)
    box(c, blue, 51, 66, 1, 2)
    path(c, indigo, 45, 64, 48, 60, 50, 62, 47, 62)
  } else {
    line(c, '#d6755e', 1, 51, 57, 49, 59)
    line(c, '#d6755e', 1, 54, 57, 52, 59)
  }
}

function captain(c: Ctx) {
  const [shadow, shade, base, light, glint] = skin[1]
  ear(c, 1, 31, 54, 1)
  ear(c, 1, 97, 54, -1)
  path(c, ink, 28, 31, 32, 16, 64, 8, 96, 16, 100, 31, 96, 59, 89, 76, 75, 92, 53, 92, 38, 77, 32, 62)
  path(c, shadow, 30, 32, 33, 18, 64, 10, 95, 18, 98, 31, 94, 61, 86, 76, 74, 90, 53, 90, 39, 76, 34, 61)
  path(c, shade, 32, 31, 36, 21, 65, 13, 91, 19, 97, 32, 94, 55, 87, 71, 75, 84, 56, 85, 40, 74, 34, 55)
  path(
    c,
    base,
    34,
    29,
    36,
    22,
    61,
    15,
    90,
    20,
    95,
    30,
    92,
    44,
    95,
    52,
    83,
    71,
    77,
    74,
    71,
    80,
    57,
    79,
    45,
    73,
    39,
    57,
    34,
    55,
    36,
    40
  )
  path(c, light, 36, 31, 44, 21, 66, 16, 79, 22, 83, 36, 69, 43, 65, 41, 52, 36, 41, 39)
  path(c, glint, 35, 30, 39, 24, 42, 23, 38, 37, 36, 41)
  path(c, light, 36, 50, 47, 48, 53, 49, 59, 56, 58, 62, 49, 66, 47, 61, 39, 58)
  path(c, light, 68, 61, 72, 55, 78, 52, 90, 51, 86, 56, 76, 58, 78, 64)
  path(c, shade, 32, 38, 41, 39, 60, 43, 62, 50, 52, 53, 38, 48, 37, 55, 34, 48)
  path(c, shade, 66, 48, 75, 42, 91, 39, 93, 46, 88, 50, 73, 53, 67, 53)
  path(c, shade, 55, 38, 60, 40, 63, 45, 63, 48, 59, 43)
  path(c, shade, 65, 43, 70, 40, 73, 33, 71, 41, 66, 47)
  path(c, light, 62, 44, 65, 42, 68, 54, 71, 59, 65, 62, 61, 58)
  path(c, shade, 62, 46, 61, 55, 59, 59, 64, 64, 69, 58, 67, 54, 68, 46, 72, 51, 71, 57, 74, 61, 65, 66, 58, 64, 56, 61)
  path(c, linework, 56, 59, 60, 60, 63, 63, 67, 61, 71, 60, 69, 63, 65, 66, 62, 66)
  path(c, glint, 61, 56, 65, 53, 66, 57, 62, 58)
  path(c, shadow, 37, 55, 47, 59, 54, 67, 46, 62, 44, 70, 43, 62)
  path(c, shadow, 80, 60, 90, 55, 84, 61, 81, 69)
  line(c, shadow, 1, 47, 65, 42, 73)
  path(c, light, 53, 68, 61, 64, 68, 66, 75, 72, 72, 74, 66, 73, 57, 75)
  path(c, base, 51, 75, 73, 73, 77, 76, 70, 84, 58, 85)
  path(c, light, 54, 75, 63, 74, 72, 75, 70, 78, 58, 79)
  line(c, '#4e2935', 1, 86, 37, 88, 30)
  line(c, glint, 1, 89, 30, 88, 39)
  path(c, shadow, 91, 49, 87, 55, 87, 61, 83, 66, 85, 61, 85, 55)
  line(c, '#f8a878', 1, 87, 60, 89, 55)
  for (let row = 0; row < 8; row++) {
    const y = 66 + 3 * row
    for (let col = 0; col < 18; col++) {
      const x = 38 + col * 3 + (row % 2)
      const d = Math.abs(64 - x)
      if (d + row * 2.1 > 28 || (d < 16 && row < 5) || (row + 5 * col) % 11 === 1) continue
      box(c, row % 3 ? '#522737b3' : '#240f20ae', x, y + (col % 3) * 0.51, 1, 1)
    }
  }
  for (const s of flip) {
    for (let i = 0; i < 4; i++) line(c, '#d5835d', 1, 64 + s * (12 + i), 51 + i, 64 + s * (16 + i), 50 + i)
  }
}

type Performance = {
  lid: number
  gaze: number
  talk: number
  smile: number
  frown: number
  voice: boolean
  nod: number
  pose: number
  lean: number
  sway: number
}
function eye(c: Ctx, id: number, far: boolean, m: Performance) {
  const man = id === 1
  const x = man ? (far ? 79 : 49) : far ? 81 : 53
  const y = man ? 47 : 46
  c.save()
  c.translate(x, y)
  c.scale(far ? -1 : 1, 1)
  if (far && !man) c.scale(0.9, 0.95)
  const brow = Math.round(m.frown * 1.2 - m.smile)
  const end = man ? 3 : 2
  path(
    c,
    man ? '#241522' : id === 2 ? '#6d233f' : '#302334',
    -15,
    -10 - brow,
    -8,
    -11 - brow,
    1,
    -8,
    12,
    -4 + brow,
    11,
    (man ? -1 : -2) + brow,
    2,
    (man ? -3 : -5) + brow,
    -9,
    -8 - brow
  )
  if (!man) {
    line(c, '#e7aa81', 1, -5, -7 - brow, 5, -4 + brow)
    path(c, rouge, -12, -6, -7, -6, 2, -4, 9, -2, -2, -3)
  }
  const top = man ? -3 : -4
  const h = Math.round(m.lid * (man ? 7 : 8))
  if (h < 2) {
    path(c, ink, -14, 0, -9, 2, 2, 4, 10, 2, 4, 5, -7, 5)
    line(c, claret, 1, -9, -1, -1, 1)
    c.restore()
    return
  }
  const hi = end - h
  const x1 = man ? -9 : -10
  const x2 = man ? 9 : 10
  path(c, ink, x1 - 4, hi - 2, x1, hi - 2, 1, hi + 1, x2, end - 1, 12, end, 6, end + 2, -1, end + 3, x1, end - 1)
  path(c, bone, x1 + 1, hi + 1, -2, hi + 2, x2 - 1, end, 4, end + 1, -1, end + 2, x1 + 3, end)
  path(c, '#dda695', x1 + 2, hi + 1, 3, hi + 3, 8, end - 1, -1, end)
  if (h > 3) {
    c.save()
    c.beginPath()
    c.moveTo(x1, hi + 1)
    c.lineTo(1, hi + 2)
    c.lineTo(9, end)
    c.lineTo(1, end + 2)
    c.lineTo(-7, end)
    c.closePath()
    c.clip()
    const u = (far ? -1 : 1) * m.gaze
    const r = man ? 4 : 4.5
    oval(c, ink, u, 0, r, r + 1)
    oval(c, man ? '#a46843' : id === 2 ? '#b64970' : '#347575', u, 1, r - 1, r - 1)
    box(c, man ? '#ffd77b' : id === 2 ? '#ff96ad' : '#70fff2', u - 1, man ? 2 : 1, 3, 2)
    oval(c, ink, u, 0, man ? 1.5 : 1.75, 2)
    box(c, '#fff9e6', u + (far ? 1 : -2), -1, 2, man ? 1 : 2)
    c.restore()
  }
  path(c, ink, x1 - 4, hi - 2, -4, hi, 4, hi + 2, 11, end, 6, end - 1, -2, hi + 2, x1 + 1, hi + 2)
  if (!man) {
    path(c, ink, -15, hi - 3, -9, hi + 1, -4, hi + 2, -9, hi + 3)
    path(c, ink, -14, hi, x1 + 4, hi + 3, -8, hi + 4)
  }
  line(c, linework, 1, -8, end, 0, end + 2)
  line(c, '#e8a27a', 1, -5, end + 4, 0, end + 5)
  if (man) {
    line(c, claret, 1, -7, top + 6, -11, top + 8)
    line(c, ink, 1, 11, 1 + brow, 12, -2 + brow)
  }
  c.restore()
}

function mouth(c: Ctx, id: number, m: Performance) {
  const man = id === 1
  const open = Math.round(m.talk * 4)
  const x = man ? 64 : 68,
    y = man ? 71 : 69
  const s = Math.round(2 * m.smile)
  c.save()
  c.translate(x, y)
  const right = -s * 0.55
  if (man) {
    path(c, linework, -12, 1 - s, -6, -2, 1, -2, 8, -2, 12, 0 - s, 5, 0, 1, 1, -6, 0)
    path(c, shadow(1), -13, 1 - s, -14, 5 - s, -12, 2 - s, -9, 1)
    path(c, shadow(1), 6, 1, 13, -s, 14, 3 - s, 12, 0)
    path(c, claret, -6, 5 + open, 0, 4 + open, 7, 5 + open, 5, 6 + open, -6, 6 + open)
    if (open === 0) {
      c.restore()
      return
    }
  } else {
    path(c, '#8e2944', -11, -s, -8, -1, -3, -3, 1, -2, 4, -3, 8, -1, 11, right, 3, 3 + open, -4, 3 + open)
    path(c, '#ce4259', -10, -s, -4, -2, 3, -2, 9, right, 3, 2, -5, 1)
    path(c, rose, -7, 1, 4, 1, 7, 0, 3, 3 + open, -4, 3 + open)
  }
  path(c, linework, -11, -s, -5, -1, 5, -1, 11, right, 5, open + 1, -5, open)
  if (open > 0) {
    path(c, bone, -8, -1, 8, -1, 4, Math.min(open, 1), -4, Math.min(1, open))
    if (open > 2) path(c, rouge, -4, open - 1, 3, open - 2, 5, open, -4, open)
  }
  if (!man) {
    box(c, '#ffd3b9', -3, open + 2, 4, 1)
    line(c, shadow(id), 1, -3, open + 5, 2, open + 5)
  }
  c.restore()
}
const shadow = (id: number) => skin[id][0]

function panel(id: number) {
  const rear = plate(128, 133, (c) => {
    if (id === 1) captain(c)
    else cheeks(c, id)
  })
  const front = plate(128, 132, (c) => fringe(c, id))
  const coat = plate(128, 150, (c) => {
    c.save()
    if (id === 2) {
      c.translate(132, -1)
      c.scale(-1, 1)
    }
    mane(c, id)
    c.restore()
    wardrobe(c, id)
  })
  return { rear, front, coat }
}
const art: Array<ReturnType<typeof panel>> = []
function head(c: Ctx, id: number, m: Performance) {
  const { rear, front } = art[id]
  c.save()
  c.translate(m.lean, m.nod)
  if (id === 2) {
    c.translate(132, -1)
    c.scale(-1, 1)
  }
  c.drawImage(rear, 0, 0)
  eye(c, id, false, m)
  eye(c, id, true, m)
  mouth(c, id, m)
  c.drawImage(front, 0, m.sway)
  receiver(c, id, m.voice, m.lid, m.sway)
  c.restore()
}
export interface Direction {
  id: number
  active: boolean
  time: number
  pulse: number
  mood: 'race' | 'fight' | 'rescue' | 'flight'
  reduced: boolean
}
export function artist(c: Ctx, d: Direction) {
  const { id, time: t, active } = d
  const intense = d.mood === 'fight'
  const h = phase(t + id * 4.8, 14)
  const b = phase(t + id * 1.79, id === 1 ? 4.71 : 3.85)
  const blink = d.reduced ? 0 : smooth((0.115 - Math.abs(b - 2.37)) / 0.083)
  const grin = !intense && (id !== 1 || d.mood === 'race')
  const voice = active && !d.reduced && (d.pulse > 0.38 || (h > 7.5 && h < 8.63))
  const talk = voice ? 0.5 + 0.5 * Math.sin(t * 20 + 0.4 * Math.sin(t * 17)) : 0
  const acc = active && !d.reduced ? 1 : 0
  const glance = smooth((h - 3) * 2) * (1 - smooth((h - 5.3) * 2))
  const m: Performance = {
    lid: 1 - blink,
    gaze: Math.round((id === 1 ? 0 : 1) - 2 * glance * acc),
    talk,
    voice,
    smile: active && grin ? 0.63 + 0.37 * Math.sin(t * 0.89) : 0,
    frown: intense ? 1 : voice ? 0.25 : 0,
    lean: Math.round(acc * Math.sin(t * 1.17 + 0.54 * id)),
    nod: Math.round(acc * (Math.sin(t * 2.15 + id) * 0.86 + talk * 0.88 + d.pulse * 1.46)),
    sway: Math.round(acc * Math.sin(t * 3.1 + id) * 0.8),
    pose: acc * Math.max(d.pulse, smooth((h - 6) * 1.3) * (1 - smooth((h - 9) * 1.13))),
  }
  if (!art[id]) art[id] = panel(id)
  const { coat } = art[id]
  c.save()
  c.drawImage(coat, 0, Math.round(acc * Math.sin(t * 1.97 + 0.54 * id)))
  head(c, id, m)
  tune(c, id, m.pose, t)
  if (d.pulse > 0.05) glow(c, 64, 93, 67, 42, '#ffb367', 0.16 * d.pulse)
  c.restore()
}
