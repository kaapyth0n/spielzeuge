import { blue, box, dark, gold, path, white, type Ctx } from './street-art'
import { flip, glow, line, oval, plate } from './shoot-art-light'
import type { ReturnSignal } from './shoot-return'

type Body = { x: number; y: number; age: number; hit: number }
type Display = { core: boolean; wing(c: Ctx, side: number): void }

const plum = '#341d43',
  iron = '#241732',
  rust = '#892b4b',
  red = '#ff375c',
  copper = '#da625e',
  peach = '#ffae79',
  pale = '#ffe6ae',
  navy = '#141434',
  dusk = '#342b64',
  steel = '#655799',
  chrome = '#b7b3ea',
  mint = '#e8eeff',
  neon = '#ff4caa'

// Cache the hull sections separately. Their hinges are also the pieces
// that leave the machine during the two timed detonations.
function part(w: number, h: number, paint: (c: Ctx) => void) {
  let tile: HTMLCanvasElement | undefined
  return (c: Ctx, x = 0, y = 0) => {
    tile ??= plate(w, h, (ctx) => {
      ctx.translate(w / 2, h / 2)
      paint(ctx)
    })
    c.drawImage(tile, x - w / 2, y - h / 2)
  }
}

// The express faces left. Its front carriage, induction shoes and power
// pack hang from the same spine while the roof slides underneath.
const cab = part(96, 72, (c) => {
  // Origin at the middle of the extension, mirrored in the breakaway rig.
  path(c, dark, -47, 10, -39, -1, -18, -10, -2, -28, 41, -28, 45, 21, -30, 21)
  path(c, rust, -44, 9, -37, 0, -16, -9, -1, -25, 35, -25, 40, 12, -38, 12)
  path(c, copper, -43, 8, -36, 0, -13, -10, 39, -10, 39, -2, -8, -2, -24, 6)
  path(c, pale, -39, 4, -36, 0, -15, -9, -1, -26, 26, -26, 25, -23, 1, -23, -13, -7)
  path(c, dark, -14, -7, -1, -23, 23, -23, 15, -8)
  path(c, '#545a86', -10, -9, 0, -21, 16, -21, 10, -11)
  path(c, '#362750', -7, -12, 7, -15, 14, -21, 19, -21, 12, -10, -9, -10)
  path(c, '#ffc6a1', -7, -13, 0, -21, 4, -21, 1, -17)
  line(c, dark, 2, -1, -8, 9, -22)
  // The double headlamp and split cowcatcher continue the passenger livery.
  path(c, dark, -43, 9, -36, 3, -15, -5, 35, -5, 35, 2, -12, 2, -29, 10)
  path(c, peach, -40, 9, -34, 4, -16, -3, -9, -3, -17, 1, -34, 9)
  path(c, white, -36, 7, -32, 4, -18, -2, -15, -2, -24, 3)
  box(c, gold, -8, -3, 24, 2)
  box(c, peach, -41, 11, 58, 1)
  box(c, red, -31, 13, 43, 2)
  for (let i = 0; i < 5; i++) {
    const x = i * 5 - 13
    path(c, dark, x, 9, x + 4, 3, x + 7, 3, x + 3, 9)
  }
  path(c, dark, -32, 17, 32, 12, 27, 24, -46, 25)
  path(c, copper, -40, 23, -30, 17, 24, 17, 22, 20)
  box(c, white, -31, 17, 14, 1)
  box(c, peach, -45, 24, 25, 1)
  path(c, dark, -23, -11, 0, -34, 37, -34, 32, -26, -2, -26)
  path(c, copper, -16, -16, 1, -32, 35, -32, 25, -28, 0, -28)
  line(c, peach, 1, -11, -21, 1, -32)
  box(c, pale, 0, -33, 33, 2)
  for (let x = 10; x <= 19; x += 4) box(c, dark, x, -31, 2, 3)
})
const traction = part(84, 80, (c) => {
  path(c, dark, -40, -25, -11, -25, -5, -33, 17, -33, 39, -39, 29, -17, 35, -12, 35, 13, 21, 22, -40, 22)
  path(c, copper, -36, -23, -10, -23, -3, -31, 15, -31, 35, -36, 27, -18, -36, -18)
  path(c, peach, -12, -23, -4, -31, 17, -31, 35, -36, 32, -33, 16, -29, -2, -29)
  path(c, rust, -1, -20, 8, -27, 23, -27, 30, -31, 26, -21)
  for (let j = 0; j < 3; j++) line(c, iron, 3, j * 5, -20, 6 + j * 5, -27)
  box(c, iron, -36, -16, 66, 33)
  box(c, plum, -26, -14, 53, 24)
  for (let y = -12; y <= 8; y += 5) {
    box(c, dark, -19, y - 1, 47, 5)
    box(c, copper, -18, y, 37, 1)
    box(c, red, -8, y + 1, 25, 1)
  }
  path(c, copper, -30, -21, 0, -21, 8, -13, -3, 16, -28, 16)
  path(c, peach, -27, -21, 0, -21, 8, -14, -27, -14)
  path(c, rust, -25, -11, 6, -11, -5, 12, -28, 12)
  for (let j = 0; j < 4; j++) line(c, dark, 3, -21 + j * 6, 8, -13 + j * 6, -8)
  box(c, peach, -36, 13, 53, 2)
  box(c, red, -32, 17, 56, 2)
  box(c, dark, 21, -16, 12, 30)
  box(c, rust, 23, -15, 5, 27)
  box(c, copper, 23, -15, 5, 5)
  box(c, pale, 23, -15, 5, 1)
  box(c, red, 30, -12, 3, 23)
  box(c, white, 31, -10, 2, 19)
  path(c, dark, -25, 16, 12, 16, 31, 27, 6, 27, -8, 23, -25, 23)
  path(c, copper, -22, 18, 10, 18, 24, 25, 11, 25, -3, 21, -24, 21)
  box(c, gold, -20, 18, 24, 1)
})
const shoe = part(56, 24, (c) => {
  path(c, dark, -28, 0, -20, -11, 18, -11, 27, -1, 19, 10, -19, 10)
  path(c, rust, -25, 0, -19, -9, 17, -9, 24, -2, 18, 7, -18, 7)
  path(c, plum, -25, 0, -18, -3, 22, -3, 17, 7, -17, 7)
  box(c, peach, -19, -9, 37, 2)
  box(c, copper, -21, -6, 41, 1)
  box(c, dark, -17, -2, 35, 8)
  for (let i = -14; i < 15; i += 5) box(c, '#523254', i, -1, 3, 6)
  box(c, red, -17, 7, 33, 2)
  box(c, pale, -11, 7, 20, 1)
})
const chimney = part(96, 100, (c) => {
  // A folding pantograph and rooftop receiver.
  line(c, dark, 6, -13, -29, 9, -44)
  line(c, dark, 6, 9, -44, 28, -29)
  line(c, copper, 2, -13, -30, 9, -45)
  line(c, peach, 2, 9, -45, 28, -30)
  box(c, dark, -6, -49, 34, 6)
  box(c, peach, -4, -48, 30, 2)
  box(c, white, -1, -48, 14, 1)
  box(c, dark, -23, -36, 56, 8)
  box(c, copper, -18, -35, 47, 5)
  for (let x = -16; x < 28; x += 4) box(c, dark, x, -34, 2, 6)
  path(c, dark, -44, -13, -24, -32, 25, -32, 44, -15, 44, 17, 24, 28, -24, 28, -44, 15)
  path(c, copper, -42, -12, -23, -30, 24, -30, 42, -14, 42, 15, 23, 25, -23, 25, -42, 14)
  path(c, peach, -42, -12, -23, -30, 24, -30, 35, -19, -25, -19)
  path(c, rust, -43, -10, -12, -16, 39, -14, 41, 16, 21, 26, -21, 26, -42, 14)
  path(c, iron, -44, -3, -25, -13, 26, -13, 43, -6, 43, 13, 21, 24, -24, 24, -43, 13)
  box(c, pale, -23, -30, 47, 2)
  for (const side of flip) {
    c.save()
    c.scale(side, 1)
    path(c, plum, 14, -20, 23, -26, 39, -12, 35, -3, 21, -3)
    line(c, dark, 3, 22, -23, 35, -13)
    box(c, gold, 30, -9, 6, 2)
    for (let y = -2; y < 12; y += 4) {
      box(c, dark, 22, y, 21, 4)
      box(c, copper, 26, y, 16, 1)
    }
    path(c, copper, 12, 20, 44, 11, 40, 16, 22, 24, 11, 24)
    line(c, peach, 1, 25, 16, 41, 12)
    c.restore()
  }
})

function express(c: Ctx, d: Body, stage: number, t: number, cut: boolean, display?: Display) {
  const bottom = Math.min(34, 272 - Math.round(d.y))
  if (!display) {
    // Twin exhaust and reflected induction lights meet the moving deck.
    const clearance = 282 - d.y
    glow(c, 0, clearance, 98, 7, '#ed295f', 38 / clearance)
    glow(c, 89, 0, 37, 23, red, 0.9)
    for (let j = 0; j < 5; j++) {
      const tail = Math.round(13 + 7 * Math.sin(t * 0.38 + j * 2))
      box(c, red + 'a8', 88, -10 + j * 4, tail, 4)
      box(c, peach, 88, -10 + j * 4, tail * 0.6, 2)
      box(c, white, 88, -10 + j * 4, 4, 2)
    }
  }
  for (const s of flip) {
    c.save()
    c.scale(s, 1)
    display?.wing(c, s)
    const h = Math.min(bottom, 27 + Math.round(3 * Math.sin(t * 0.1 + s)))
    line(c, dark, 10, 29, 11, 50, h)
    line(c, copper, 4, 29, 11, 50, h)
    line(c, dark, 10, 68, 5, 59, h)
    line(c, peach, 4, 68, 5, 59, h)
    shoe(c, 49, h)
    if (!cut) {
      const x = 33 + (Math.floor(t * 0.9) % 30)
      box(c, red, x, h, 5, 4)
      box(c, white, x, h, 2, 4)
    }
    c.scale(s, 1)
    if (s < 0) cab(c, -59 - 2 * stage, -3 * stage)
    else traction(c, 55, -2 * stage)
    if (stage >= (s > 0 ? 1 : 2)) fracture(c, s * 57, -13, t)
    c.restore()
  }
  if (display && !display.core) return
  chimney(c)
  const lamp = t % 68 < 27 && !cut
  box(c, dark, 14, -55, 10, 8)
  box(c, lamp ? pale : red, 16, -54, 6, 5)
  if (lamp) glow(c, 19, -52, 21, 11, red)
}

// The canal interceptor is seen from above. Its rose-coloured leading
// edges point down the canal, with two counter-rotating fans at ±58.
const wing = part(128, 104, (c) => {
  c.translate(-64, 0)
  path(c, dark, 8, -17, 35, -28, 83, -25, 120, -48, 112, -15, 89, 10, 46, 27, 26, 38, 12, 22)
  path(c, steel, 11, -13, 35, -26, 83, -22, 117, -44, 109, -16, 89, 7, 47, 24, 29, 36, 16, 20)
  path(c, navy, 12, -14, 36, -22, 85, -19, 116, -42, 100, -7, 80, 9, 41, 22, 25, 33)
  path(c, chrome, 84, -20, 117, -44, 109, -30, 85, -15)
  path(c, neon, 86, -3, 101, -12, 112, -30, 107, -16, 88, 5, 58, 18, 31, 33, 44, 18)
  path(c, mint, 100, -8, 109, -21, 103, -8, 89, 6, 67, 15, 87, 4)
  path(c, dusk, 27, -13, 52, -17, 78, -10, 103, -28, 93, -9, 81, 1, 48, 15, 32, 23)
  path(c, steel, 70, -5, 101, -26, 90, -10, 81, -3, 71, 0)
  for (let j = 0; j < 4; j++) {
    const x = 78 + j * 5,
      y = j * -4
    line(c, dark, 4, x, y - 10, x + 2, y - 4)
    line(c, chrome, 1, x, y - 10, x + 1, y - 6)
  }
  // Twin stabilisers rise behind the rotors.
  path(c, dark, 9, 0, 23, -35, 35, -46, 36, -26, 49, -30, 45, -15, 32, 22, 17, 32)
  path(c, chrome, 15, -8, 25, -34, 34, -42, 32, -18, 30, 5, 19, 17)
  path(c, steel, 17, -10, 31, -36, 31, -16, 25, 12)
  path(c, dusk, 14, -2, 28, -23, 29, -18, 22, 11, 19, 17)
  path(c, neon, 24, -30, 33, -40, 33, -34, 23, -24)
  path(c, dusk, 29, -16, 44, -26, 40, -15, 31, 20, 21, 29)
  for (let j = 0; j < 4; j++) line(c, steel, 2, 24 + j * 2, 12 - j * 5, 34 + j * 2, 7 - j * 5)
  path(c, dark, 34, 15, 60, 9, 45, 21, 23, 43)
  path(c, chrome, 33, 18, 56, 12, 46, 18, 27, 37)
  path(c, steel, 35, 20, 44, 17, 31, 30)
})
const keel = part(84, 100, (c) => {
  for (const s of flip) {
    c.save()
    c.scale(s, 1)
    path(c, dark, -1, -49, 16, -26, 31, -13, 39, 10, 23, 32, 19, 25, 0, 49)
    path(c, chrome, 0, -45, 13, -26, 30, -9, 36, 9, 23, 28, 19, 21, 0, 45)
    path(c, steel, 0, -43, 9, -23, 23, -13, 33, 10, 24, 25, 17, 18, 0, 44)
    path(c, dusk, 0, -37, 14, -18, 19, -7, 26, 6, 23, 23, 13, 19, 0, 44)
    path(c, dark, 0, -33, 10, -18, 15, 17, 0, 43)
    path(c, '#702666', 0, 19, 13, 20, 0, 40)
    path(c, neon, 0, 25, 8, 25, 0, 36)
    path(c, mint, 0, 25, 5, 25, 0, 30)
    path(c, navy, 27, -9, 34, 7, 26, 19, 25, 7)
    line(c, neon, 2, 31, 2, 32, 9)
    line(c, mint, 1, 31, 4, 32, 7)
    line(c, mint, 1, 1, -42, 6, -32)
    line(c, mint, 2, 15, 24, 2, 43)
    c.restore()
  }
  for (let i = 0; i < 3; i++) box(c, neon, -(i + 1) * 2, -37 + i * 4, (i + 1) * 4, 2)
  box(c, white, -1, -43, 2, 16)
})
const shroud = part(50, 50, (c) => {
  oval(c, dark, 0, 0, 24, 24)
  oval(c, chrome, 0, 0, 22, 22)
  oval(c, steel, 0, 1, 21, 21)
  oval(c, dark, 0, 0, 19, 19)
  oval(c, dusk, 0, 0, 17, 17)
  for (let j = 0; j < 8; j++) {
    c.rotate(Math.PI / 4)
    box(c, dark, -3, -23, 6, 4)
    box(c, neon, -2, -22, 4, 2)
  }
})
const rotor = part(36, 36, (c) => {
  for (let j = 0; j < 8; j++) {
    c.rotate(Math.PI / 4)
    path(c, navy, 2, -6, 0, -17, 9, -14, 6, -4)
    path(c, steel, 2, -5, 0, -16, 6, -15, 5, -5)
    path(c, chrome, 0, -16, 5, -16, 1, -12)
  }
})

function manta(c: Ctx, stage: number, t: number, cut: boolean, sight: Sight, display?: Display) {
  for (const s of flip) {
    c.save()
    c.scale(s, 1)
    display?.wing(c, s)
    const hot = !!sight && sight.side === s * 58
    const opening = hot ? sight.age / 29 : 0
    const angle = 0.07 * Math.sin(t * 0.066 + s) - stage * 0.09 + opening * 0.24
    c.save()
    c.translate(58, 0)
    c.rotate(angle)
    wing(c, 6)
    if (stage >= (s > 0 ? 1 : 2)) fracture(c, 28, -10, t)
    c.restore()
    c.translate(58, 0)
    shroud(c)
    c.save()
    c.rotate(t * (0.091 + stage * 0.021))
    rotor(c)
    c.restore()
    oval(c, dark, 0, 0, 9, 9)
    oval(c, hot ? red : cut ? dusk : neon, 0, 0, 6 + 6 * opening, 6 + 6 * opening)
    oval(c, navy, 0, 0, 5, 5)
    if (!cut) {
      box(c, hot ? white : neon, -3, -1, 6, 2)
      if (hot) {
        glow(c, 0, 0, 32, 32, opening > 0.69 ? red : gold)
        oval(c, white, 0, 0, 3 + 4 * opening, 3 + 4 * opening)
      }
    }
    c.restore()
  }
  if (display && !display.core) return
  keel(c)
}

const housing = (water: boolean) =>
  part(50, 50, (c) => {
    oval(c, dark, 0, 0, 25, 25)
    oval(c, water ? steel : rust, 0, 0, 22, 22)
    for (let i = 0; i < 12; i++) {
      c.save()
      c.rotate((i * Math.PI) / 6)
      const tone = i < 4 || i > 9 ? (water ? mint : pale) : water ? steel : copper
      path(c, dark, -5, -22, -4, -15, 4, -15, 5, -22)
      box(c, tone, -4, -22, 8, 3)
      box(c, water ? dusk : plum, -2, -21, 4, 1)
      c.restore()
    }
    oval(c, dark, 0, 0, 17, 17)
  })
const sockets = [housing(false), housing(true)]

type Sight = ReturnSignal['sight']

function receiver(
  c: Ctx,
  water: boolean,
  t: number,
  stage: number,
  closed: boolean,
  hit: boolean,
  cut: boolean,
  sight: Sight
) {
  sockets[+water](c)
  const active = !!sight && !sight.side
  const tone = closed ? blue : cut ? '#867ca6' : active && sight.age < 20 ? gold : red
  if (closed) {
    oval(c, tone, 0, 0, 15, 15)
    oval(c, dark, 0, 0, 13, 13)
    for (const s of flip) {
      box(c, blue, -10, s * 6 - 1, 20, 2)
      box(c, blue, -7, s * 9 - 1, 14, 2)
    }
    box(c, hit ? white : blue, -13, -2, 26, 4)
    return
  }
  const charge = active ? sight.age / 29 : 0
  glow(c, 0, 0, 34 + 18 * charge, 30 + 14 * charge, tone, 0.75)
  const r = cut ? 6 : 10 + stage + Math.round(charge * 3)
  oval(c, hit ? white : tone, 0, 0, r + 1, r + 1)
  oval(c, cut ? dark : '#721238', 0, 0, r - 2, r - 2)
  const angle = active ? sight.angle : t * 0.042
  const x = Math.round(3 * Math.cos(angle)),
    y = Math.round(3 * Math.sin(angle))
  oval(c, tone, x, y, r - 4, r - 4)
  if (!cut) {
    oval(c, white, x, y, r - 6, r - 6)
    box(c, white, -r + 1, y, 2 * r - 2, 2)
    if (active) {
      c.save()
      c.rotate(angle)
      path(c, white, 14, -5, 23, 0, 14, 5)
      c.restore()
    }
  }
}

// A charge originates from the receiver or one of the two outer fans.
// Keep the signal in front of the moving plating instead of hiding it
// under the hull. The dashed trajectories still belong to ReturnSignal.
function warning(c: Ctx, s: NonNullable<Sight>, height: number) {
  // The interceptor can start locking before it has cleared the HUD.
  const dy = Math.sin(s.angle)
  const radius = dy > 0 ? Math.max(35, (61 - height) / dy) : 35
  const x = s.side + Math.round(radius * Math.cos(s.angle)),
    y = Math.round(radius * dy)
  const ink = s.age > 20 ? white : gold
  path(c, dark, x - 10, y - 5, x, y - 13, x + 10, y - 5, x + 10, y + 6, x, y + 13, x - 10, y + 6)
  box(c, ink, x - 2, y - 8, 4, 10)
  box(c, ink, x - 2, y + 5, 4, 4)
  c.beginPath()
  c.arc(x, y, 12, -Math.PI / 2, Math.PI * ((s.age * 2) / 29 - 0.5))
  c.strokeStyle = s.age > 20 ? red : gold
  c.lineWidth = 2
  c.stroke()
}

function fracture(c: Ctx, x: number, y: number, t: number) {
  path(
    c,
    dark,
    x - 12,
    y - 9,
    x - 3,
    y - 4,
    x + 3,
    y - 6,
    x + 5,
    y - 1,
    x + 13,
    y - 3,
    x + 4,
    y + 4,
    x + 7,
    y + 10,
    x - 5,
    y + 4,
    x - 7,
    y - 1
  )
  line(c, rust, 3, x - 6, y - 4, x + 4, y + 4)
  line(c, red, 2, x - 5, y - 2, x + 2, y - 1)
  line(c, peach, 1, x - 5, y - 2, x + 1, y)
  const a = (t + Math.abs(x)) % 29
  if (a < 9) {
    box(c, gold, x + 3 + a, y - 3 - a, 2, 2)
    box(c, peach, x + 2 + a, y - 4 - a * 1.5, 1, 3)
  }
}

export function jammerWreck(c: Ctx, water: boolean, burning: boolean) {
  sockets[+water](c)
  oval(c, burning ? gold : '#491c41', 0, 0, 13, 13)
  oval(c, plum, 0, 0, 9, 9)
  if (burning) oval(c, white, 0, 0, 6, 6)
  path(c, dark, 15, -26, 1, -7, 8, -9, -6, 14, 4, -4, -1, -3, 10, -22)
  line(c, dark, 3, 2, -6, -14, -14)
  line(c, burning ? red : rust, 2, 14, -15, 10, -21)
}

export function bossRig(
  c: Ctx,
  d: Body,
  vertical: boolean,
  stage: number,
  shield: boolean,
  sight: Sight,
  jammed: boolean,
  reduced: boolean,
  display?: Display
) {
  c.save()
  c.translate(Math.round(d.x), Math.round(d.y))
  const cut = !!display || jammed
  const t = reduced ? 0 : d.age
  if (vertical) manta(c, stage, t, cut, cut ? undefined : sight, display)
  else express(c, d, stage, t, cut, display)
  if (display?.core !== false) {
    receiver(c, vertical, t, stage, shield, d.hit > 0, cut, cut ? undefined : sight)
    if (shield) {
      c.beginPath()
      c.ellipse(0, 0, 51, 39, 0, 0, Math.PI * 2)
      c.fillStyle = '#23dfec20'
      c.fill()
      c.strokeStyle = d.hit > 0 ? white : blue
      c.lineWidth = 2
      c.setLineDash([12, 5])
      c.lineDashOffset = -t
      c.stroke()
      c.setLineDash([])
    }
    if (sight && !cut) warning(c, sight, d.y)
  }
  c.restore()
}
