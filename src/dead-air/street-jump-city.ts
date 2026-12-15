import { bar, glow } from './street-jump-terminal'
import { blue, box, clamp, dark, gold, path, rose, text, white, type Ctx } from './street-art'
import type { Ledge } from './street-jump'

// Service floors seen through the flood. Reuse the symbols from the three
// recordings. Only the strip above these rooms is a playable surface.
const bus = '#f29163',
  film = '#e093ed',
  bay = '#57dfec',
  ink = '#18132b',
  steel = '#433458'

function disc(c: Ctx, x: number, y: number, radius: number, color: string) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, radius, 0, Math.PI * 2)
  c.fill()
}

function passenger(c: Ctx, x: number, y: number, wave: number, coat = ink) {
  disc(c, x, y - 15, 4, ink)
  path(c, coat, x - 6, y, x - 4, y - 10, x - 1, y - 13, x + 4, y - 11, x + 6, y)
  if (wave) {
    bar(c, x + 2, y - 10, x + 8, y - 12, ink, 3)
    bar(c, x + 8, y - 12, x + 8 + Math.sin(wave) * 3, y - 19, ink, 2.5)
  }
}

// The woman runs for the bus as the camera passes the first shelter.
function busStop(c: Ctx, w: number, t: number) {
  box(c, '#502746', 2, 3, w - 4, 58)
  box(c, '#d58471', 8, 9, w - 16, 38)
  for (let j = 0; j < 8; j++) {
    const x = j * 12 + 5
    const h = 11 + ((j * 83) % 17)
    box(c, '#9a4563', x, 46 - h, 12, h)
    box(c, '#f3b77d', x + 3, 48 - h, 5, 1)
  }
  box(c, ink, 0, 46, w, 4)
  box(c, bus, 2, 46, w - 4, 1)
  box(c, dark, 4, 6, w - 8, 4)
  for (let i = 6; i < w - 5; i += 10) box(c, '#f6b784', i, 8, 8, 1)
  for (const x of [11, 36]) {
    box(c, ink, x, 35, 3, 11)
    box(c, '#625476', x, 36, 2, 1)
  }
  box(c, dark, 9, 34, 32, 4)
  box(c, ink, 6, 29, 32, 4)
  box(c, dark, w - 25, 4, 3, 42)
  box(c, dark, w - 40, 7, 31, 22)
  box(c, bus, w - 39, 8, 29, 1)
  text(c, '07', w - 24, 18, '#ffd489', 15)
  // A single run, then she waits with a raised hand.
  const f = clamp((t - 32) / 92, 0, 1)
  const x = 18 + f * 53
  const step = f > 0 && f < 1 ? Math.sin(t * 0.35) : 0.25
  const y = 35 + Math.round(Math.abs(step) * 1.4)
  for (const side of [-1, 1]) {
    bar(c, x, y, x + side * step * 7, y + 6, ink, 3)
    bar(c, x + side * step * 7, y + 6, x + side * step * 10 - 3, 46, ink, 3)
  }
  passenger(c, x, y, 1 + t * 0.06, ink)
  box(c, ink, x - 8, y - 8, 5, 7)
  box(c, '#f1b394', x - 7, y - 5, 3, 1)
  for (const post of [5, 45, 83, w - 9]) {
    box(c, ink, post, 6, 3, 44)
    box(c, '#ab5a65', post, 6, 1, 42)
  }
}

// Seven is holding at the depot. The doors part after the first pickup.
function seven(c: Ctx, w: number, on: boolean, t: number) {
  const lit = on ? '#ffc380' : '#976079'
  const door = 32
  box(c, '#904157', 3, 6, w - 7, 50)
  box(c, ink, 4, 8, w - 8, 31)
  box(c, '#c25a50', 3, 4, w - 6, 4)
  box(c, lit, 9, 4, w - 20, 1)
  for (let i = 4; i < w - 9; i += 9) box(c, bus, i, 39, 6, 1)
  for (let i = door + 23; i < w - 25; i += 20) {
    box(c, lit, i, 10, 18, 23)
    box(c, ink, i, 14, 18, 1)
    if ((i + 5) % 60) passenger(c, i + 8, 33, on && i === door + 63 ? t * 0.21 + 1 : 0)
    path(c, '#fff6cd35', i + 3, 10, i + 10, 10, i, 31, i, 18)
  }
  box(c, ink, door - 20, 8, 41, 41)
  box(c, lit, door - 16, 9, 32, 37)
  passenger(c, door - 1, 43, on ? 1 + t * 0.16 : 0, on ? '#f6e4c2' : ink)
  for (const s of [-1, 1]) {
    const x = door + s * (on ? 16 : 8) - 8
    box(c, ink, x, 8, 16, 39)
    box(c, steel, x + 2, 9, 13, 37)
    box(c, '#b16b6b', x + 4, 11, 9, 22)
    box(c, '#462841', x + 4, 14, 9, 18)
    box(c, lit, x + 4, 15, 1, 14)
  }
  box(c, '#34192f', w - 34, 5, 34, 33)
  text(c, '07', w - 17, 20, lit, 20)
  if (on) {
    glow(c, door, 19, '#ffbe56', 23)
    for (let i = 0; i < 3; i++) box(c, lit, 15 - i, 45 + i * 3, 33 + i * 2, 1)
  }
  for (let i = 63; i < w - 17; i += 11) {
    box(c, '#a65969', i, 44, 9, 4)
    box(c, '#27142f', i, 47, 9, 1)
  }
  box(c, ink, w - 12, 40, 13, 7)
  box(c, lit, w - 8, 41, 8, 4)
  box(c, '#351b39', 0, 51, w, 9)
  for (const x of [24, w - 25]) {
    disc(c, x, 53, 12, dark)
    disc(c, x, 53, 8, steel)
    disc(c, x, 53, 5, dark)
  }
}

function reel(c: Ctx, x: number, y: number, tone: string, t: number) {
  disc(c, x, y, 17, ink)
  disc(c, x, y, 14, tone)
  for (let j = 0; j < 5; j++) {
    const a = j * Math.PI * 0.4 + t * 0.055
    disc(c, x + Math.cos(a) * 8, y + Math.sin(a) * 8, 3.5, ink)
  }
  disc(c, x, y, 2, dark)
}

function projection(c: Ctx, w: number, on: boolean, t: number) {
  const tone = on ? '#d8abed' : '#795d90'
  box(c, '#331f4f', 4, 2, w - 8, 96)
  box(c, '#191332', 6, 5, w - 12, 75)
  for (let k = 0; k < 2; k++) reel(c, 22 + 33 * k, 22, tone, on ? t : 0)
  for (let i = 0; i < 10; i++) {
    const u = 72 + i * 8
    box(c, steel, u, 5, 6, 67)
    box(c, ink, u, 24 + (i % 3) * 4, 8, 33)
  }
  box(c, steel, 17, 35, 44, 23)
  box(c, tone, 19, 36, 40, 1)
  box(c, steel, 61, 40, 9, 13)
  for (let i = 0; i < 4; i++) box(c, ink, 23, 39 + i * 4, 20, 2)
  if (on) {
    path(c, '#d690ee40', 69, 41, w - 5, 3, w - 5, 73, 69, 51)
    glow(c, 70, 46, film, 19)
    box(c, white, 69, 40, 2, 12)
  }
  const flag = w - 34
  box(c, dark, flag - 21, 4, 40, 32)
  text(c, 'M', flag, 20, tone, 22)
  for (let j = 0; j < 7; j++) box(c, tone, flag - 20 + j * 5, 38 + j * 4, 12, 2)
}

function quay(c: Ctx, w: number, on: boolean, t: number) {
  const a = on ? bay : '#6d588c'
  const x = Math.floor(w * 0.49)
  for (let i = 4; i < w - 18; i += 19) {
    box(c, '#182744', i, 5, 16, 67)
    box(c, '#50416b', i, 6, 2, 65)
    box(c, '#6e537b', i + 6, 7, 1, 25)
  }
  // A paper boat on the sill of the night shift.
  box(c, dark, x - 47, 3, 94, 51)
  box(c, on ? '#246586' : '#302854', x - 44, 6, 88, 45)
  if (on) {
    glow(c, x, 31, '#5cfff7', 40)
    passenger(c, x - 32, 41, t * 0.07 + 1)
  }
  const u = x + Math.round(on ? 3 * Math.sin(t * 0.06) : 0)
  const y = 37 + Math.round(on ? 1.5 * Math.sin(t * 0.07) : 0)
  path(c, a, u - 23, y - 20, u, y - 8, u + 23, y - 20, u + 12, y, u - 12, y)
  path(c, on ? '#edf6da' : '#a291aa', u - 12, y - 8, u, y - 26, u + 12, y - 8)
  path(c, on ? '#f6aca0' : '#695070', u - 23, y - 20, u + 11, y, u - 13, y)
  for (let j = 0; j < 3; j++) {
    box(c, a, u - 19 + j * 8, y + 3 + 3 * j, 46 - j * 14, 1)
  }
  box(c, dark, 0, 52, w, 8)
  box(c, a, x - 43, 52, 86, 2)
  for (const side of [-1, 1]) {
    const f = x + side * 54
    box(c, dark, f - 4, 4, 8, 55)
    for (let i = 0; i < 6; i++) box(c, steel, f - 2, 8 + 7 * i, 4, 4)
  }
}

// A call for help, the last film can and the last shift in the docks.
// Keep each lower sill above the water in its own window.
function shelter(c: Ctx, w: number, id: number, on: boolean, t: number) {
  const tone = id === 0 ? bus : id === 1 ? film : bay
  const lit = on ? tone : '#62486b'
  const x = Math.round(w / 2)
  const h = id === 1 ? 76 : 40
  box(c, steel, 0, 0, w, 3)
  box(c, ink, 0, 3, w, h + 8)
  for (let i = 5; i < w - 15; i += 16) {
    box(c, lit, i, 6, 14, h - 5)
    box(c, ink, i, 10, 14, 1)
    box(c, dark, i, h - 4, 14, 1)
    if (Math.abs(i + 7 - x) > 27 && i % 3 !== 2) {
      passenger(c, i + 7, h - 4, on && (i + 2) % 3 ? t * 0.18 + i : 0)
    }
  }
  if (on) {
    box(c, tone, 3, 2, w - 6, 1)
    glow(c, x, 20, lit, 39)
  }
  for (let i = 4; i < w - 16; i += 20) {
    box(c, dark, i, h + 6, 17, 26)
    box(c, lit, i + 2, h + 9, 13, 1)
    box(c, steel, i + 2, h + 15, 13, 2)
  }
  box(c, dark, x - 23, 1, 46, h + 4)
  box(c, steel, x - 19, 4, 38, h - 2)
  box(c, ink, x - 18, 5, 36, h - 4)
  if (id === 1) {
    box(c, lit, x - 18, 5, 36, h - 4)
    const y = on ? 27 : 31
    reel(c, x, y, on ? white : film, 0)
    passenger(c, x, y + 39, 0)
    for (const side of [-1, 1]) bar(c, x + side * 4, y + 30, x + side * 13, y + 7, ink, 3)
    box(c, steel, x - 18, h - 10, 36, 1)
    box(c, dark, x - 18, h - 7, 36, 2)
    box(c, '#6960bb', 4, h - 5, w - 8, 3)
  } else if (id === 0) {
    box(c, lit, x - 12, 19, 24, 7)
    box(c, lit, x - 4, 10, 8, 25)
  } else {
    text(c, '✦', x, 21, lit, 23)
  }
}

// Rooms are bound to the same route indices as the associated relays.
// Each pair listens to its own bit in the crew's shared tape collection.
type Room = (c: Ctx, width: number, t: number, bands: number) => void
const rooms: Partial<Record<number, Room>> = {
  1: busStop,
  5: (c, w, t, b) => seven(c, w, !!(b & 1), t),
  6: (c, w, t, b) => shelter(c, w, 0, !!(b & 1), t),
  11: (c, w, t, b) => projection(c, w, !!(b & 2), t),
  12: (c, w, t, b) => shelter(c, w, 1, !!(b & 2), t),
  22: (c, w, t, b) => quay(c, w, !!(b & 4), t),
  24: (c, w, t, b) => shelter(c, w, 2, !!(b & 4), t),
}

export function below(c: Ctx, ledge: Ledge, x: number, t: number, bands: number) {
  const draw = rooms[ledge.index]
  if (!draw) return false
  const w = ledge.w - 28
  c.save()
  c.translate(x + 14, ledge.y + 19)
  c.beginPath()
  c.rect(0, 0, w, 322 - ledge.y - 19)
  c.clip()
  draw(c, w, t, bands)
  // A row of blinds, catches and shaded glass keeps these vignettes
  // visually recessed. Saturated lights are reserved for pickups.
  const h = 314 - ledge.y - 19
  const glass = c.createLinearGradient(0, 0, 0, h)
  glass.addColorStop(0, '#100922bf')
  glass.addColorStop(0.32, '#20123742')
  glass.addColorStop(1, '#160c35c0')
  c.fillStyle = glass
  c.fillRect(0, 0, w, h)
  for (let v = 6; v < h; v += 4) box(c, '#160f353d', 0, v, w, 1)
  for (const side of [0, w - 5]) {
    box(c, dark, side, 0, 6, h)
    box(c, steel, side + 1, 0, 2, h)
    for (let v = 4; v < h; v += 12) {
      box(c, ink, side, v, 6, 5)
      box(c, '#986489', side + 1, v, 3, 1)
    }
  }
  for (let u = 6; u < w - 14; u += 19) {
    box(c, steel, u, 2, 8, 1)
    box(c, '#ab758f', u, 2, 2, 1)
    box(c, '#7c788f55', u + 6, 6, 1, 4 + ((u * 13) % 20))
  }
  c.restore()
  return true
}

// An uninterrupted lip defines the collider. A ticking edge below it
// distinguishes a moving platform from a cable, a sign or a building.
export function trimDeck(c: Ctx, ledge: Ledge, x: number, t: number, phase: number, dock?: number) {
  const y = ledge.y
  const end = x + ledge.w
  const lift = ledge.deck === 'lift'
  const skiff = ledge.deck === 'skiff'
  const moving = lift || skiff
  const terminal = dock !== undefined
  const tone = terminal ? rose : lift ? gold : blue
  const light = moving ? gold : tone
  box(c, dark, x - 1, y - 2, ledge.w + 2, 2)
  for (const dir of [-1, 1]) {
    const at = dir === -1 ? end - 1 : x
    box(c, dark, at + (dir < 0 ? -16 : -2), y + 4, 19, 15)
    box(c, tone, at - 1, y, 3, 19)
    box(c, white, at - 1, y + 1, 3, 5)
    bar(c, at, y + 18, at + dir * 8, y + 8, light, 3)
    box(c, tone, at + (dir < 0 ? -13 : 3), y + 4, 11, 2)
    box(c, white, at + 5 * dir, y + 10, 2, 2)
  }
  if (moving) {
    // y and x both decrease in the first half of the simulation's wave.
    const dir = phase < 90 ? -1 : 1
    c.save()
    c.translate(x + ledge.w / 2, y + 11)
    if (lift) c.rotate(Math.PI / 2)
    c.scale(dir, 1)
    if (lift) box(c, dark, -7, -17, 15, 34)
    else box(c, dark, -18, -7, 36, 15)
    for (const off of [-10, 0, 10]) {
      const a = lift ? 0 : off
      const b = lift ? off : 0
      path(c, off ? light : white, a - 6, b - 4, a, b - 4, a + 6, b, a, b + 4, a - 6, b + 4, a, b)
    }
    c.restore()
  }
  if (terminal || ledge.waterway) {
    const at = dock ?? end - 38
    box(c, dark, at - 20, y + 4, 40, 14)
    const p = Math.floor(t / 8) % 3
    for (let n = 0; n < 3; n++) {
      const a = at - 14 + 11 * n
      const tint = terminal ? rose : gold
      bar(c, a, y + 15, a + 9, y + 6, p === n ? white : tint, 4)
    }
  }
}

// The upper decks conduct the light of a live recording. Unlike scenery,
// a pickup has an unbroken highlight and a fixed pool of light on the rail.
export function beacon(c: Ctx, x: number, y: number, shelf: number, t: number) {
  const active = shelf > 0
  const pulse = Math.sin(t * 0.062)
  glow(c, x, y, active ? '#fff192' : gold, active ? 49 + pulse * 4 : 26)
  if (active) {
    path(c, '#ffc86659', x - 17, y, x + 17, y, x + 9, shelf, x - 9, shelf)
    for (let j = 0; j < 2; j++) {
      const w = 26 - j * 11
      box(c, j ? white : gold, x - w, shelf - 1, w * 2, 3)
      box(c, '#ffda7170', x - w - 5, shelf - 2, w * 2 + 10, 1)
    }
  }
  for (const side of [-1, 1]) {
    const u = x + side * (active ? 28 : 14)
    const v = y - side * (active ? 4 : 5)
    const k = active ? 4 + pulse * side * 2 : 2
    box(c, white, u - k, v, 2 * k + 1, 1)
    box(c, white, u, v - k, 1, k * 2 + 1)
  }
}

// The same three windows reappear on the dispatcher's short tape loop.
// A fare reaching its destination changes the last image on the tape.
export function tapeFrame(c: Ctx, i: number, t: number, home: boolean) {
  box(c, dark, 0, 0, 144, 66)
  if (!home) {
    if (i === 0) seven(c, 144, true, t)
    if (i === 1) projection(c, 144, true, t)
    if (i === 2) quay(c, 144, true, t)
  } else if (i === 0) {
    // The bedroom at the clinic. Someone else has the blanket now.
    box(c, '#9c324e', 2, 1, 140, 58)
    box(c, '#35192e', 5, 3, 134, 56)
    for (let j = 0; j < 5; j++) box(c, '#814062', 9 + j * 26, 7, 22, 34)
    glow(c, 95, 20, '#ffb060', 62)
    box(c, '#ffcc92', 112, 9, 6, 20)
    box(c, '#ffcc92', 105, 16, 20, 6)
    passenger(c, 97, 45, 0, '#fee4bf')
    for (const x of [19, 80]) box(c, ink, x, 37, 4, 23)
    box(c, '#fab487', 22, 45, 59, 6)
    disc(c, 30, 41, 6, ink)
    path(c, '#fe8753', 37, 42, 42, 36, 65, 36, 73, 39, 80, 45, 78, 52, 40, 53)
    for (let j = 0; j < 3; j++) box(c, bus, 38, 42 + j * 4, 38, 1)
    box(c, ink, 8, 8, 50, 22)
    for (let j = 0; j < 44; j++) {
      const k = (j + Math.floor(t * 0.8)) % 44
      box(c, blue, 11 + j, k === 9 ? 13 : k === 11 ? 24 : 20, 1, k === 9 ? 8 : k === 10 ? 5 : 1)
    }
  } else if (i === 1) {
    // A child flying a kite on the last surviving print, seen from row nine.
    box(c, '#663260', 4, 3, 136, 51)
    box(c, '#ffcea0', 8, 5, 128, 43)
    disc(c, 54, 26, 18, '#ff986d')
    path(c, '#ce5262', 8, 38, 50, 30, 108, 40, 136, 35, 136, 48, 8, 48)
    const u = 47 + Math.round(Math.sin(t * 0.05) * 8),
      v = 16 + Math.round(Math.sin(t * 0.13) * 4)
    bar(c, 87, 31, u, v, ink, 1)
    path(c, ink, u - 9, v, u, v - 9, u + 9, v, u, v + 11)
    path(c, rose, u, v - 9, u + 9, v, u, v + 11)
    passenger(c, 91, 44, t * 0.1)
    for (let x = 0; x < 160; x += 16) disc(c, x, 59 + Math.sin(x) * 2, 8, ink)
    for (let x = 7; x < 160; x += 19) disc(c, x, 66, 11, dark)
    if (Math.floor(t / 4) % 3 === 0) box(c, '#fffaea80', 31, 5, 1, 43)
  } else {
    // A tug sees the last shift out. The paper boat has a new owner.
    box(c, '#143256', 0, 0, 144, 50)
    disc(c, 87, 26, 23, '#ffa572')
    box(c, '#0782a0', 0, 44, 144, 22)
    for (let j = 0; j < 16; j++) box(c, '#ffe597', 71 + Math.sin(j * 21 + t * 0.06) * 14, 44 + j, 14, 1)
    for (const x of [4, 112]) {
      box(c, ink, x + 8, 12, 4, 33)
      bar(c, x + 1, 19, x + 28, 5, ink, 3)
      box(c, ink, x + 27, 5, 1, 18)
    }
    for (let j = 0; j < 4; j++) passenger(c, 12 + j * 11, 49, t * 0.12 + j)
    box(c, ink, 0, 48, 58, 6)
    const x = 80 + Math.sin(t * 0.05) * 11,
      y = 55 + Math.cos(t * 0.07) * 2
    path(c, white, x - 10, y - 6, x, y - 1, x + 10, y - 6, x + 5, y + 2, x - 6, y + 2)
    path(c, '#f5b19a', x - 6, y - 2, x, y - 10, x + 3, y - 2)
    box(c, blue, x - 9, y + 4, 17, 1)
  }
  for (let j = 0; j < 66; j += 3) box(c, '#19072d39', 0, j, 144, 1)
}
