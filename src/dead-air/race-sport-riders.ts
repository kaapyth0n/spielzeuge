import { disk, grad, halo, line, mod, panel, poly, type Ctx } from './race-art'
import type { Driver } from './races'

const ink = '#08081f',
  foam = '#f5fbff',
  alloy = '#a8acd0',
  steel = '#494460',
  red = '#ff3e59',
  cyan = '#38edff'

// A moving nose light commits to an attack. A brake vane deploys across the
// tail instead. Both are readable without text and point with the vehicle.
export function raceLight(c: Ctx, p: Driver, t: number, x: number, y: number, vertical = false) {
  const rival = p.rival!
  if (p.hit || p.flip || p.arrived !== undefined) return
  const attacking = rival.action === 'attack' || rival.action === 'sprint'
  const covering = rival.action === 'guard'
  if (!attacking && !covering) return
  const signal = covering ? '#62fff3' : rival.action === 'sprint' ? '#ffeb60' : '#ff684f'
  // Keep the tell close to 15 canvas pixels across even in a three-way
  // split. A full-size local or network view keeps the original size.
  const transform = c.getTransform?.()
  const magnify = transform ? 1 / Math.hypot(transform.a, transform.b) : 1
  const space = vertical ? Math.max(0.74, Math.min(1.17, magnify * 0.92)) : Math.max(1, Math.min(1.68, magnify))
  c.save()
  if (rival.target >= 0 && rival.target < p.id - rival.index) c.globalAlpha = 1
  c.translate(x, y - (vertical ? 0 : (space - 1) * 12))
  c.scale(space, space)
  if (vertical) c.rotate(-Math.PI / 2)
  if (covering) {
    for (const i of [1, -1]) {
      if (vertical) {
        line(c, ink, 5.1, 5, i * 24, -2, i * 20, -4, i * 12, -4, 0)
        line(c, signal, 2.7, 4, i * 23, -2, i * 20, -4, i * 13, -4, 0)
        line(c, foam, 1, 3, i * 22, -2, i * 20)
      } else {
        line(c, ink, 5, -1, i * 15, -4, i * 8, -4, 0)
        line(c, signal, 2.65, -1, i * 14, -4, i * 8, -4, 0)
        line(c, foam, 1, -1, i * 13, -4, i * 8)
      }
    }
  } else {
    for (let i = 0; i < 2; i++) {
      const dx = i * 7 + Math.sin((t - rival.since) * 0.14) * 1.4
      line(c, ink, 5, dx, -8, dx + 5, 0, dx, 8)
      line(c, signal, 3.25, dx, -8, dx + 5, 0, dx, 8)
      line(c, foam, 0.9, dx + 2, -4, dx + 5, 0, dx + 2, 4)
    }
  }
  c.restore()
}

function wheel(c: Ctx, x: number, r: number, style: number, tone: string, station: number) {
  const hollow = style === 2
  c.save()
  c.translate(x, -r)
  disk(c, 0, 0, r + 0.75, ink)
  if (hollow) {
    disk(c, 0, 0, r - 0.7, tone)
    disk(c, 0, 0, r - 2.4, ink)
  } else {
    disk(c, 0, 0, r - 2.4, steel)
    disk(c, 0, 0, r - 3, tone)
    disk(c, 0, 0, r - 4.1, ink)
  }
  c.rotate((station * 2.7) / r)
  const n = style === 0 ? 3 : style === 1 ? 6 : 5
  for (let i = 0; i < n; i++) {
    c.rotate((Math.PI * 2) / n)
    if (hollow) {
      line(c, foam, 1.2, r - 2.5, -1, r - 3.1, -4, r - 4.1, -5.7)
      line(c, tone, 1.4, r - 4.8, 0, r - 5.3, 1, r - 6.2, 2.6)
    } else {
      poly(c, style === 0 ? tone : alloy, 0, 0, r - 4.5, -3, r - 4.6, 0.6, 3, 2)
      line(c, alloy, 0.8, r - 1.6, -1, r - 1.8, 1)
    }
  }
  if (!hollow) {
    disk(c, 0, 0, 4.2, ink)
    disk(c, 0, 0, 3.2, alloy)
    disk(c, 0, 0, 1.9, steel)
  }
  c.restore()
}

function rider(c: Ctx, p: Driver, t: number, tone: string, style: number) {
  const kai = style === 0,
    ruta = style === 1,
    zero = style === 2
  const s = p.rival!.action
  const tuck = p.duck ? 1 : p.jump ? 0.6 : s === 'attack' || s === 'sprint' ? 0.57 : 0.13
  const bump = Math.sin(t * 0.17 + p.id) * 0.69 + p.branch!.lean * 2
  const hx = (kai ? 9 : ruta ? -1 : 6) + (ruta ? 14 : 7) * tuck
  const hy = (kai ? -44 : ruta ? -50 : -46) + (ruta ? 15 : 10) * tuck + bump
  const upperX = hx - 8,
    upperY = hy + 4,
    elbowY = -29 + tuck * 2
  const coat = kai ? '#52408d' : ruta ? '#a44238' : '#1a4954'
  if (zero) {
    // Woven light guides, physically attached behind the helmet.
    for (const sign of [-1, 1]) {
      const tail = Math.sin(t * 0.25 + sign) * 3
      line(
        c,
        ink,
        3,
        hx - 6,
        hy,
        hx - 18,
        hy - 2 + sign * 3,
        hx - 29,
        hy - 5 + sign * 4 + tail,
        hx - 56,
        hy - 7 + sign * 6 - tail * 0.62
      )
      line(
        c,
        tone,
        1.4,
        hx - 6,
        hy,
        hx - 18,
        hy - 2 + sign * 3,
        hx - 29,
        hy - 5 + sign * 4 + tail,
        hx - 56,
        hy - 7 + sign * 6 - tail * 0.62
      )
    }
  }
  // Articulated, bent posture. The wrist stays on the bar during a tuck.
  line(c, ink, 12, -13, -26, upperX, upperY, hx - 2, hy + 1)
  line(c, coat, 8, -14, -27, upperX, upperY, hx - 2, hy + 1)
  line(c, foam, 1.5, -17, -28, upperX - 3, upperY - 3)
  if (ruta) {
    const y = hy + 6
    poly(c, ink, -22, -29, upperX - 14, y, upperX - 4, y - 6, upperX + 1, y + 2, -15, -24)
    line(c, tone, 4, -21, -32, upperX - 12, y, upperX - 5, y - 3)
    line(c, foam, 1.2, -22, -33, upperX - 13, y - 1, upperX - 7, y - 4)
    line(c, '#723d45', 3, hx - 6, hy - 1, hx - 18, hy - 4, hx - 30, hy - 1 + Math.sin(t * 0.33) * 2)
    disk(c, hx - 16, hy - 4, 2, tone)
  }
  line(c, ink, 5, upperX, upperY, 5, elbowY, 19, -31)
  line(c, alloy, 2.1, upperX, upperY, 5, elbowY, 19, -31)
  line(c, foam, 0.9, upperX, upperY - 1, 6, elbowY - 1)
  disk(c, upperX, upperY, 3.7, ink)
  disk(c, upperX, upperY, 2.3, tone)
  disk(c, 19, -31, 2, ink)
  c.save()
  c.translate(hx, hy)
  if (kai) {
    poly(c, ink, -19, -10, -1, -10, 7, -6, 10, 1, 7, 7, -3, 6, -8, -2)
    poly(c, tone, -17, -9, -1, -8, 7, -4, 7, -2, -7, -3)
    line(c, foam, 1.35, -15, -9, 0, -8, 6, -5)
    poly(c, '#ddc6fc', -5, 0, 8, -2, 7, 2, 2, 3)
    panel(c, 4, 0, 4, 1, foam)
  } else if (ruta) {
    poly(c, ink, -10, -6, -5, -10, 4, -10, 9, -4, 9, 5, 4, 8, -5, 6, -10, 2)
    poly(c, '#ffecbe', -9, -5, -4, -9, 4, -8, 8, -4, 6, -2, -9, -2)
    panel(c, -7, -8, 3, 7, tone)
    panel(c, -3, -9, 2, 6, tone)
    line(c, tone, 2, 1, -1, 8, -1, 7, 3)
    panel(c, 1, -1, 6, 1, foam)
    line(c, foam, 1.5, 0, 5, 4, 6, 7, 5)
  } else {
    disk(c, 0, 0, 9.3, ink)
    disk(c, -1, -1, 7.6, '#396275')
    disk(c, 1, 0.1, 7.8, ink)
    line(c, tone, 2.3, -4, -2, 7, -3, 8, 1, 2, 3)
    line(c, foam, 1.35, -1, -2, 7, -3)
    poly(c, tone, -7, -3, -17, -12, -6, -8, -3, -5)
  }
  disk(c, -5, 0, 3.1, ink)
  disk(c, -5, 0, 2.3, tone)
  disk(c, -5, 0, 1, foam)
  c.restore()
  const knee = ruta ? 1 : 4
  line(c, ink, 8, -14, -25, knee, -20, -7, -10)
  line(c, coat, 5, -14, -25, knee, -20, -7, -10)
  line(c, foam, 1.2, -13, -27, knee, -22)
  disk(c, knee, -20, 3.2, tone)
  panel(c, -11, -13, 10, 3.8, ink)
  panel(c, -11, -11, 9, 1, alloy)
}

export function raceBike(c: Ctx, p: Driver, t: number, tone: string) {
  const id = p.rival!.index
  const kai = id === 0,
    ruta = id === 1,
    zero = id === 2
  const boosting = p.boost || p.burst
  const lift = p.rival!.action === 'guard' || p.branch!.guard > 0
  const tail = zero ? -38 : ruta ? -44 : -45
  if (boosting || p.draft) {
    const flame = c.createLinearGradient(-108, 0, -28, 0)
    flame.addColorStop(0, tone + '00')
    flame.addColorStop(0.83, tone + (boosting ? 'ce' : '66'))
    flame.addColorStop(1, foam)
    for (let i = 0; i < (boosting ? 3 : 1); i++) {
      const y = -25 + i * 3
      poly(c, flame, tail - 22 - mod(i * 31 + t * 2, 53), y - 1, tail + 6, y - 2, tail + 6, y + 1)
    }
  }
  if (p.hit || p.lock) {
    for (let i = 0; i < 7; i++) {
      const drift = mod(t * 1.76 + i * 11, 66)
      disk(c, tail - drift, -20 - drift * 0.51, 2 + drift * 0.12, '#d7cde155')
    }
  }
  wheel(c, ruta ? -25 : -30, kai ? 15 : ruta ? 13 : 14, id, tone, p.s)
  wheel(c, zero ? 29 : 31, kai ? 10 : ruta ? 13 : 14, id, tone, p.s)
  if (!zero) {
    line(c, ink, 6, ruta ? -25 : -30, -13, -6, -18, 18, -32, 31, -12)
    line(c, alloy, 2, ruta ? -25 : -30, -13, -6, -18, 18, -32, 31, -12)
    line(c, foam, 0.75, 17, -32, 30, -12)
  }
  if (kai) {
    poly(c, ink, -53, -41, -21, -31, -10, -27, 17, -34, 53, -16, 27, -18, 17, -5, -14, -6, -29, -26, -49, -31)
    poly(c, tone, -50, -38, -24, -30, -15, -26, -33, -29, -48, -32)
    poly(c, tone, 4, -25, 19, -32, 47, -18, 29, -20, 15, -9, -11, -9)
    poly(c, '#613c92', 8, -22, 27, -25, 14, -13, -8, -10)
    line(c, foam, 1.4, -49, -38, -24, -30, -16, -29)
    line(c, foam, 1.2, 6, -26, 19, -32, 38, -23)
    line(c, cyan, 1.2, 3, -8, 14, -8, 24, -19)
    for (let k = 0; k < 4; k++) line(c, ink, 1.4, 11 + k * 3, -23, 8 + k * 3, -18)
    poly(c, '#6e94d0', 18, -33, 29, -36, 43, -22, 33, -26)
    line(c, foam, 1, 22, -34, 29, -36, 41, -24)
    panel(c, 34, -23, 9, 2, foam)
  } else if (ruta) {
    poly(c, ink, -45, -38, -22, -38, -14, -28, 16, -32, 21, -24, 14, -6, -13, -6, -20, -19, -45, -20)
    poly(c, tone, -43, -36, -24, -36, -18, -27, -21, -23, -43, -23)
    panel(c, -41, -33, 18, 8, '#863d46')
    for (let k = 0; k < 4; k++) panel(c, -40 + k * 4, -32, 2.5, 6, foam)
    poly(c, tone, -18, -24, 18, -32, 24, -25, 12, -9, -12, -9)
    poly(c, '#ffd9a8', 3, -26, 15, -30, 20, -28, 12, -23)
    panel(c, 8, -21, 6, 8, ink)
    for (let j = 0; j < 3; j++) panel(c, 8, -20 + j * 2, 6, 1, alloy)
    poly(c, ink, 16, -33, 18, -41, 29, -39, 40, -23, 27, -26, 23, -23)
    poly(c, '#67749e', 17, -33, 19, -39, 27, -38, 30, -31)
    line(c, foam, 1, 20, -40, 29, -39, 36, -26)
    line(c, tone, 3, 22, -26, 33, -29, 42, -23)
    panel(c, 30, -29, 7, 3, foam)
    line(c, ink, 5, -41, -19, -19, -16, -11, -11)
    line(c, alloy, 2, -41, -20, -19, -17, -11, -12)
    if (lift) poly(c, tone, -35, -37, -41, -46, -46, -43, -43, -32)
  } else {
    poly(c, ink, -46, -21, -38, -32, -25, -33, -19, -30, 14, -30, 35, -34, 45, -23, 22, -19, 14, -6, -13, -6, -21, -21)
    poly(c, tone, -43, -24, -37, -31, -24, -31, -18, -28, -35, -27)
    poly(c, tone, -18, -25, 5, -28, 33, -32, 40, -25, 19, -22, 12, -11, -12, -11)
    poly(c, '#356767', 7, -25, 23, -27, 11, -14, -6, -11)
    line(c, foam, 1.5, -38, -30, -24, -32, -18, -29)
    line(c, foam, 1.4, 3, -27, 31, -33, 40, -25)
    line(c, tone, 1.5, -12, -8, 14, -8, 18, -14)
    line(c, cyan, 1.3, 10, -16, 15, -21, 21, -24)
    panel(c, 32, -27, 8, 2, foam)
  }
  panel(c, tail, -28, 4, lift ? 6 : 3, red)
  halo(c, tail, -27, lift ? 15 : 7, red + 'bc')
  halo(c, 39, -24, 9, '#ffecad8b')
  rider(c, p, t, tone, id)
  raceLight(c, p, t, p.rival!.action === 'guard' ? tail - 7 : 52, -24)
}

// A foreshortened road behind the foreground lane. Riders stay on these
// wheel tracks during a pass instead of floating above the dock wall.
export function serviceRoad(c: Ctx, road: number, scale: number, moving: number) {
  const height = Math.round(53 * scale)
  const back = road - height
  panel(c, -2, back + 1, 644, height, grad(c, back, road, '#2b1539', '#231735', '#140f33', '#321331'))
  panel(c, -2, back - 2, 644, 4, '#100d26')
  panel(c, -2, back, 644, 1, '#be5d88')
  for (let i = 0; i < 3; i++) {
    const y = back + height * (0.13 + i * 0.31)
    panel(c, -2, y, 644, 1, i === 2 ? '#63335e' : '#553059')
    for (let x = -mod(moving, 108); x < 660; x += 108) {
      panel(c, x, y, 30, 1, i === 2 ? '#cf6987' : '#9e628d')
      panel(c, x + 40, y + 2, 46, 2, '#170c29')
      panel(c, x + 48, y + 4, 33, 1, '#422449')
      if (i === 0) panel(c, x + 92, back, 9, 1, '#ffd999')
    }
  }
  for (let x = -mod(moving, 216); x < 726; x += 216) {
    line(c, '#190d29', 2, x, back + 2, x - 42, road)
    line(c, '#553154', 0.85, x + 2, back + 2, x - 40, road)
    for (let k = 0; k < 4; k++) {
      const left = x + k * 5 + 12
      line(c, '#653153', 1.8, left, back + 4, left - 4, back + 9)
    }
  }
}
