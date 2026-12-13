import type { Block } from './architecture'
import {
  consoleWall,
  entrances,
  logo,
  metal,
  sanctuary,
  signs,
  sticker,
  stripes,
  tag,
  tunnel,
  vending,
  vent,
  type Tile,
} from './architecture-atlas'
import {
  aqua,
  dark,
  gold,
  ink,
  iron,
  pink,
  sides,
  white,
  type Batch,
  type Street,
  type Tint,
  type Vec,
} from './architecture-mesh'
import {
  blades,
  broadcast,
  condenser,
  dance,
  hatch,
  impeller,
  lantern,
  noren,
  panel,
  posters,
  postersWall,
  salt,
  supper,
  workshop,
} from './architecture-prints'

// Front coordinates use X along the wall and positive Z towards the pavement.
// The deepest glass sits inside the footprint. Solid parts below head height
// stop inside the 38 cm collision allowance around each building.
type Face = Street & { art: Batch; width: number; seed: number; accent: Tint; b: Block }
const charcoal = 0x100d21,
  lead = 0x39314b,
  plum = 0x724457,
  rust = 0xa55d55,
  steel = 0x8c8395,
  ivory = 0xffe6af

function awning({ solid: s, lights: l }: Face, x: number, z: number, w: number, y: number, d: number, lit: Tint) {
  s.box(x, y, z + d * 0.42, w, 0.23, d * 1.17, lead)
  s.front(x, y + 0.04, z + d + 0.012, w, 0.087, lit)
  s.front(x, y + 0.19, z + d + 0.016, w, 0.045, steel)
  s.top(x, y - 0.01, z + d * 0.65, w * 0.92, 0.082, ivory)
  for (const f of sides)
    s.beam([x + f * w * 0.4, y + 0.19, z + d * 0.87], [x + f * w * 0.4, y + 0.93, z - 0.08], 0.043, iron)
  l.glow(x, y + 0.08, z + d + 0.041, w * 1.42, 0.97, lit, 0.48)
}
function ac({ solid: s, art: a }: Face, x: number, y: number, z: number, scale: number) {
  const w = scale * 1.42
  s.box(x, y, z, w, scale, scale * 0.54, steel)
  const front = z + scale * 0.29
  a.front(x - w * 0.305, y + 0.047, front, w * 0.34, scale - 0.081, white, condenser)
  s.front(x + w * 0.165, y + 0.035, front, w * 0.63, scale - 0.064, 0xffeee0, vent)
  for (const d of sides) s.front(x + d * w * 0.31, y - 0.066, front, w * 0.135, 0.074, ink)
}
function wires(s: Batch, x: number, y: number, z: number, w: number, sag: number, color: Tint, thickness = 0.031) {
  const pt = (t: number, v: number): Vec => [
    x + w * t,
    y + v - sag * 4 * t * (1 - t),
    z + 0.076 * Math.sin(t * Math.PI),
  ]
  for (let i = 0; i < 7; i++) {
    const t = i / 7,
      b = (i + 1) / 7
    s.quad(pt(t, 0), pt(b, 0), pt(b, thickness), pt(t, thickness), color)
  }
}
function pipe(s: Batch, x: number, z: number, y: number, top: number, r: number, color: Tint) {
  s.beam([x, y, z], [x, top, z], r, color, 6)
  for (const ty of [y + 0.12, top - 0.24]) s.box(x, ty, z - 0.03, r * 2.39, 0.075, r * 2.7, dark)
}
function breaker({ solid: s, art: a }: Face, x: number, y: number, z: number) {
  s.box(x, y, z, 0.73, 0.85, 0.19, lead)
  a.front(x, y, z + 0.104, 0.71, 0.83, white, panel)
  for (const dir of sides) s.front(x + dir * 0.2, y - 0.46, z + 0.047, 0.054, 0.48, dir === 1 ? rust : ink)
}
function scaleMark(s: Batch, x: number, z: number, flood: number) {
  s.front(x, 0.21, z, 0.167, 1.76, 0xb7a6a4)
  for (let i = 0; i < 11; i++)
    s.front(x - 0.017, 0.24 + i * 0.16, z + 0.006, i % 2 ? 0.089 : 0.131, 0.055, i > 5 ? 0xc33846 : dark)
  s.front(x, flood, z + 0.016, 0.27, 0.11, 0xf44737)
}
function lightbox(face: Face, x: number, y: number, z: number, w: number, h: number, img: Tile, lit: Tint) {
  const { solid: s, lights: l, art: a } = face
  s.box(x, y - 0.064, z, w + 0.14, h + 0.14, 0.12, charcoal)
  a.front(x, y, z + 0.074, w, h, white, img)
  l.glow(x, y + h * 0.54, z + 0.097, w * 1.6, h * 1.52, lit, 0.19)
}
function leaks({ solid: s, art: a, width: w, seed }: Face, x: number, span: number, level: number) {
  a.front(x, -0.06, 0.018, span, level * 1.32, 0xdddfef, salt)
  s.front(x, 0.021, 0.029, span, 0.13, ink)
  if (span > w * 0.35 || seed % 2 === 0) scaleMark(s, x + span * 0.39, 0.043, level)
}
function ribs(s: Batch, x: number, y: number, w: number, h: number, z: number, n: number) {
  for (let j = 0; j < n; j++) {
    const xx = x + w * ((j + 0.5) / n - 0.5)
    s.front(xx, y, z, (w / n) * 0.62, h, ink)
    s.front(xx + (w / n) * 0.26, y, z + 0.008, 0.017, h, iron)
  }
}

// A different service elevation on each side. Corrugated repair bays, utility
// cabinets, shop windows and rear entrances share only the mounting grid.
function passage(face: Face, back: boolean) {
  const { solid: s, lights: l, art: a, width: w, seed, accent, b } = face
  const p = w * 0.5,
    dir = seed % 2 === 0 ? 1 : -1
  const high = b.h > 13,
    radio = b.kind === 'radio'
  const indoor = radio
    ? broadcast
    : b.kind === 'club'
      ? dance
      : b.kind === 'garage'
        ? workshop
        : b.kind === 'cafe' || b.kind === 'market'
          ? supper
          : undefined
  const bay = radio || (!back && indoor) || seed % 5 === 1
  const color = radio ? pink : seed % 3 === 0 ? gold : accent
  const flood = b.z > 0 ? 0.83 : 1.28
  const bayW = w * 0.49,
    x = -w * 0.083 * dir
  leaks(face, 0, w - 0.16, flood)
  // Recesses have their own lintels, reveals and shadowed kick plates.
  if (bay) {
    const t = indoor || [supper, workshop, dance][seed % 3]
    a.front(x, 0.31, 0.042, bayW, 2.7, white, t)
    s.box(x, 0.13, 0.115, bayW, 0.33, 0.23, lead)
    s.front(x, 0.46, 0.239, bayW, 0.042, color)
    for (const sign of sides) s.box(x + sign * bayW * 0.5, 0.13, 0.098, 0.19, 3.16, 0.22, dark)
    for (let i = 1; i < 4; i++) s.front(x + bayW * (i / 4 - 0.5), 0.44, 0.095, 0.073, 2.58, charcoal)
    awning(face, x, 0, bayW + 0.25, 2.99, 0.79, color)
    l.spill(x, 1, bayW, 5, color, 0.27)
  } else {
    const img = seed % 3 === 1 ? tunnel : entrances[2 + (seed % 2)]
    s.front(x, 0.18, 0.047, bayW, 3.18, seed % 2 === 0 ? 0xc5c5ce : white, img)
    for (const d of sides) {
      const xx = x + d * bayW * 0.5
      s.box(xx, 0.08, 0.096, 0.18, 3.31, 0.24, iron)
      s.front(xx, 0.4, 0.228, 0.18, 0.66, white, stripes)
    }
    s.box(x, 3.26, 0.105, bayW + 0.3, 0.23, 0.3, ink)
    s.front(x, 3.28, 0.27, bayW * 0.76, 0.062, seed % 3 === 0 ? gold : steel)
    a.front(x, -0.12, 0.069, bayW - 0.16, flood * 0.96, 0xbeafaf, salt)
    if (seed % 4 < 2) a.front(x - bayW * 0.29, 0.82, 0.078, 2.19, 1.15, 0xdbc69e, postersWall)
    if (seed % 4 === 0) s.front(x + bayW * 0.21, 1.07, 0.086, 1.82, 0.91, white, tag)
  }
  const access = p * 0.55 * dir
  a.front(access, 0.14, 0.053, w * 0.233, 3, white, hatch)
  s.front(access, 2.95, 0.069, w * 0.15, 0.076, ivory)
  l.glow(access, 2.91, 0.094, 3.62, 1.44, gold, 0.42)
  l.spill(access, 0.86, 3.7, 4.7, gold, 0.15)
  const services = dir * (p - 1)
  if (seed % 4 === 3) {
    s.box(services, 0.08, 0.156, 1.09, 2.18, 0.32, plum)
    s.front(services, 0.095, 0.327, 1.08, 2.09, white, vending)
    l.glow(services, 1.4, 0.34, 1.91, 2.89, aqua, 0.44)
  } else {
    breaker(face, services, 1.14, 0.12)
    pipe(s, services - dir * 0.55, 0.116, 0.06, 3.68, 0.082, rust)
    s.front(services, 0.58, 0.066, 0.77, 0.37, white, sticker)
  }
  const duct = -(p - 0.94) * dir
  ac(face, duct, 2.2, 0.09, 0.86)
  pipe(s, duct + dir * 0.65, 0.135, 0.12, 3, 0.087, lead)
  const placard = seed % 3
  if (placard === 0) lightbox(face, duct, 0.52, 0.06, 1.02, 1.42, posters[seed % 4], color)
  else {
    a.front(duct, 0.76, 0.069, 1.24, 0.85, white, postersWall)
    s.front(duct, 0.34, 0.047, 1.3, 0.32, white, stripes)
  }
  // Wiring underneath the eaves; avoid long sags across the centre of signs.
  if (!bay) {
    wires(s, -p + 0.12, 3.6, 0.27, w - 0.28, 0.48, ink, 0.049)
    wires(s, -p + 0.14, 3.5, 0.32, w - 0.32, 0.18, 0x622143)
  }
  const top = Math.min(b.h - 0.48, high ? 13.8 : 9.1)
  const ad =
    (!back && radio) ||
    (!back && (b.kind === 'club' || b.kind === 'garage' || b.kind === 'arcade')) ||
    (high && seed % 3 === 1)
  if (ad && top > 7.23) {
    const size = Math.min(top - 4.06, 8, w * 0.67)
    const id = radio ? 0 : b.kind === 'garage' ? 2 : b.kind === 'club' ? 1 : 3
    const px = dir * w * 0.086
    lightbox(face, px, 4.05, 0.26, size, size, posters[id], color)
    for (const d of sides) {
      const xx = px + d * (size / 2 + 0.18)
      s.box(xx, 3.78, 0.17, 0.13, size + 0.47, 0.52, ink)
      s.front(xx, 4.11, 0.439, 0.081, size - 0.08, d === 1 ? color : aqua)
    }
    s.box(px, 3.71, 0.32, size + 0.52, 0.16, 0.76, dark)
  }
  if (b.h > 5.87) {
    const xx = -dir * (p - 1.42)
    if (!ad || top < 8) ac(face, xx, 4.22, 0.19, 1.11)
    const right = dir * (p - 0.31)
    s.box(right, 3.51, 0.17, 0.32, b.h - 3, 0.35, lead)
    if (seed % 2 === 0) s.front(right, 3.72, 0.358, 0.051, b.h - 3.59, color)
    if (high || b.kind === 'clinic') {
      const width = high ? 1.19 : 0.99,
        height = width * 4
      const x = dir * (p - 1.52)
      const y = high ? 5 + (seed % 4) : 4.29
      lightbox(face, x, y, 0.34, width, height, blades[b.kind === 'clinic' ? 1 : seed % 4], color)
      s.box(x, y - 0.12, 0.33, width + 0.18, 0.092, 0.89, ink)
    }
    if (!ad && top > 7.7) {
      const px = dir * w * 0.084,
        span = w * 0.38
      s.front(px, 4.26, 0.027, span, 2.02, 0xc0adbc, metal)
      ribs(s, px, 4.42, span * 0.89, 1.67, 0.04, 14)
      s.box(px, 6.21, 0.066, span + 0.07, 0.11, 0.44, iron)
    }
  }
}

function door(face: Face, x: number, w: number, lit: Tint) {
  const { solid: s, lights: l, art: a } = face
  s.box(x, 0.05, 0.012, w + 0.06, 2.97, 0.27, ink)
  a.front(x, 0.074, 0.16, w, 2.92, white, hatch)
  s.front(x, 2.84, 0.182, w * 0.7, 0.056, lit)
  l.glow(x, 2.82, 0.208, w * 1.46, 1.1, lit, 0.41)
  l.spill(x, 0.67, w * 1.63, 3.88, lit, 0.24)
}
function windowBay(face: Face, x: number, w: number, img: Tile, lit: Tint, bars: number) {
  const { solid: s, lights: l, art: a } = face
  a.front(x, 0.19, -0.37, w, 2.93, white, img)
  s.top(x, 0.19, -0.114, w, 0.58, iron)
  s.top(x, 3.07, -0.09, w, 0.64, ink)
  for (let i = 0; i <= bars; i++) {
    const xx = x + w * (i / bars - 0.5)
    s.box(xx, 0.11, -0.115, i === 0 || i === bars ? 0.173 : 0.073, 3, 0.58, charcoal)
    s.front(xx, 0.23, 0.188, 0.021, 2.73, steel)
  }
  s.box(x, 0.03, 0.063, w, 0.19, 0.3, dark)
  s.front(x, 0.21, 0.23, w, 0.035, lit)
  s.front(x, 2.72, 0.19, w, 0.064, ink)
  s.front(x, 3, 0.19, w, 0.067, lit)
  for (const d of sides) l.spill(x + d * w * 0.25, 0.85, w * 0.55, 6.1, lit, 0.3)
  l.glow(x, 2.9, 0.26, w * 1.35, 1.63, lit, 0.29)
}
function ribsAbove(face: Face, w: number, x: number) {
  const { solid: s, art: a } = face
  a.front(x, 3.19, 0.07, w, 0.4, white, condenser)
  for (const dir of sides) s.front(x + dir * w * 0.4, 3.21, 0.089, w * 0.14, 0.33, white, stripes)
}

function turbine(face: Face, x: number, y: number, r: number) {
  const { solid: s, art: a, lights: l } = face
  s.box(x, y, 0.021, 2 * r, 2 * r, 0.25, lead)
  a.front(x, y, 0.164, 2 * r, 2 * r, white, impeller)
  for (const d of sides) {
    s.front(x + d * r * 0.942, y + 0.12, 0.178, 0.038, 0.44, gold)
    s.front(x + d * r * 0.942, y + 2 * r - 0.56, 0.178, 0.038, 0.44, gold)
  }
  l.glow(x, y + r, 0.21, 2.75 * r, 2.75 * r, 0xff7534, 0.13)
}
function pumps(face: Face) {
  const { solid: s, width: w, b, art: a, lights: l } = face
  const port = b.x > 0
  const x = port ? 1.27 : -1.1
  turbine(face, x, 0.25, 1.55)
  for (const dir of sides) {
    const xx = x + dir * 2.32
    s.box(xx, 0.08, 0.078, 1.43, 3.46, 0.21, 0x673a46, metal)
    for (let j = 0; j < 3; j++) {
      const tx = xx + (j - 1) * 0.434
      pipe(s, tx, 0.213, 0.04, 3.6, 0.141, j === 1 ? 0x9c4844 : steel)
      s.front(tx, 0.68, 0.364, 0.26, 0.38, white, stripes)
    }
    s.box(xx, 2.77, 0.16, 1.42, 0.086, 0.37, dark)
  }
  const dir = port ? -1 : 1
  door(face, dir * 3.48, 2.87, port ? gold : pink)
  const edge = dir * (w * 0.5 - 0.99)
  breaker(face, edge, 1.3, 0.12)
  a.front(edge, 0.57, 0.07, 1.04, 0.46, white, postersWall)
  const far = -edge + 0.62 * dir
  turbine(face, far, 0.29, 0.88)
  a.front(far, 2.16, 0.047, 1.76, 0.97, white, condenser)
  s.box(0, 3.39, 0.29, w - 0.23, 0.39, 1.11, dark)
  for (const d of sides) {
    s.front(d * w * 0.327, 3.41, 0.862, w * 0.253, 0.118, port ? aqua : gold)
    l.glow(d * w * 0.327, 3.51, 0.9, w * 0.44, 1.2, gold, 0.41)
  }
  const h = b.h - 4
  ribs(s, 0, 3.91, w * 0.94, h, 0.05, 30)
  for (const i of [0, 1, 2, 3]) {
    const x = (i - 1.5) * w * 0.29
    s.beam([x - w * 0.129, 3.72, 0.26], [x + w * 0.129, b.h, 0.26], 0.168, iron)
    s.beam([x - w * 0.129, b.h, 0.22], [x + w * 0.129, 3.72, 0.22], 0.14, lead)
  }
  s.box(0, 3.81, 0.39, w * 0.92, 0.098, 1, iron)
  s.box(0, 4.72, 0.84, w * 0.92, 0.049, 0.043, rust)
  for (let i = -5; i <= 5; i++) s.front(i * w * 0.091, 3.92, 0.88, 0.039, 0.82, iron)
  if (port) {
    s.box(0, 5.02, 0.52, 8.4, 2.22, 0.62, ink)
    s.front(0, 5.06, 0.856, 8.22, 2.09, white, logo('warehouse'))
  } else {
    s.front(-w * 0.26, 4.88, 0.43, w * 0.34, 1.26, white, logo('pump'))
  }
}
function workshopBay(face: Face) {
  const { solid: s, lights: l, width: w, b, art: a, seed } = face
  const depot = b.kind === 'depot'
  const direction = seed % 2 ? 1 : -1
  const xx = direction * w * 0.309
  door(face, xx, w * 0.21, gold)
  const x = -direction * w * 0.086,
    span = w * 0.53
  s.box(x, 0.18, -0.15, span, 3.33, 0.24, ink)
  if (!depot && b.x < 0 && b.z > 0) {
    // The Works shelter: tools and service bay behind a half-raised shutter.
    a.front(x, 0.22, 0.031, span, 2.32, 0xbeb1c5, workshop)
    a.front(x, 2.53, 0.034, span, 1.12, 0xd19380, condenser)
    s.box(x, 2.52, 0.066, span, 0.1, 0.17, iron)
  } else s.front(x, 0.19, 0.014, span, 3.28, white, entrances[2 + (seed % 2)])
  for (const d of sides) {
    const xx = x + span * 0.5 * d
    s.box(xx, 0.046, 0.09, 0.41, 3.59, 0.41, lead)
    s.front(xx, 0.13, 0.31, 0.36, 1.12, white, stripes)
    s.front(xx, 1.59, 0.308, 0.112, 1.71, depot ? gold : pink)
    s.front(xx, 2.79, 0.325, 0.174, 0.26, ivory)
    l.glow(xx, 2.59, 0.33, 1.45, 3.2, gold, 0.6)
  }
  const side = -direction * w * 0.426
  breaker(face, side, 1.13, 0.124)
  a.front(side, 0.48, 0.06, 1.12, 0.55, white, postersWall)
  awning(face, x, 0.061, span + 0.9, 3.28, 1.14, gold)
  const y = b.h - 0.48
  for (const t of [4.1, y - 0.33]) {
    s.beam([-w * 0.49, t, 0.21], [w * 0.49, t, 0.21], 0.179, 0x9a4f55, 6)
    for (let k = -3; k <= 3; k++) s.front(k * w * 0.146, t - 0.19, 0.384, 0.132, 0.38, steel)
  }
  s.box(xx, 4.16, 0.41, 2.91, 1.74, 0.65, dark)
  a.front(xx, 4.24, 0.763, 2.77, 1.59, white, postersWall)
  s.front(x, 3.88, 0.626, span * 0.8, span * 0.201, white, logo(b.kind))
}
function eaves(face: Face, x: number, w: number) {
  const { solid: s, lights: l, art: a, b } = face
  const shrine = b.kind === 'shrine',
    eat = b.kind === 'cafe'
  const color = shrine ? 0x492340 : eat ? 0x8c253e : 0x154969
  const number = shrine ? 7 : 5
  for (let i = 0; i < 16; i++) {
    const t = x + w * (i / 16 - 0.5),
      r = t + w / 16
    const tint = shrine ? (i % 2 === 0 ? lead : dark) : i % 4 < 2 ? color : 0xe69757
    s.quad([t, 2.88, 1.31], [r, 2.88, 1.31], [r, 3.83, -0.06], [t, 3.83, -0.06], tint)
    s.front((t + r) * 0.5, 2.73, 1.31, w / 16, 0.15, tint, undefined, 0.69)
  }
  s.box(x, 2.7, 1.21, w + 0.11, 0.12, 0.17, color)
  for (let i = 0; i < number; i++) {
    const xx = x + w * ((i + 0.5) / number - 0.5)
    s.front(xx, 2.5, 1.22, 0.024, 0.33, ink)
    a.front(xx, 2.05, 1.24, 0.39, 0.69, white, lantern)
    a.quad([xx, 2.05, 1.42], [xx, 2.05, 1.06], [xx, 2.74, 1.06], [xx, 2.74, 1.42], white, lantern)
    l.glow(xx, 2.39, 1.46, 1.66, 1.72, gold, 0.52)
    if (i % 2 === 0) l.spill(xx, 1.11, 2.7, 4.87, gold, 0.25)
  }
  if (eat) {
    a.front(x + w * 0.26, 1.97, 0.264, 1.92, 0.93, white, noren)
    s.beam([x + w * 0.26 - 1.11, 2.92, 0.264], [x + w * 0.26 + 1.11, 2.92, 0.264], 0.04, rust)
  }
}
function clinic(face: Face) {
  const { solid: s, lights: l, art: a, width: w } = face
  const green = 0x5ef7b6
  for (const d of sides) {
    const x = d * w * 0.329
    s.box(x, 0.13, 0.06, w * 0.287, 3.22, 0.18, 0xafaec9)
    s.front(x, 0.23, 0.166, w * 0.258, 2.63, 0xa0fddd, tunnel)
    s.box(x, 0.87, 0.19, w * 0.266, 0.28, 0.16, 0x227963)
    s.front(x, 2.75, 0.19, w * 0.244, 0.21, green)
    s.front(x, 2.24, 0.19, 0.63, 0.184, white)
    s.front(x, 2.02, 0.191, 0.184, 0.63, white)
    a.front(x, 0.18, 0.21, w * 0.259, 0.71, 0xccd0dd, salt)
    l.glow(x, 2.51, 0.255, w * 0.4, 2.22, green, 0.31)
  }
  door(face, 0, w * 0.352, green)
  awning(face, 0, 0.03, w * 0.45, 3.03, 1.76, green)
  for (const d of sides) {
    const x = d * w * 0.306
    s.box(x, 3.17, 0.145, w * 0.347, 1.21, 0.66, 0xe1e7df)
    s.front(x, 3.41, 0.49, w * 0.347, 0.3, 0x239877)
    s.front(x, 3.91, 0.49, w * 0.32, 0.19, lead)
    l.spill(x, 0.91, 4.1, 4.66, green, 0.39)
    ac(face, x, 4.67, 0.33, 1.44)
  }
}
function boutique(face: Face) {
  const { solid: s, art: a, width: w, b, accent, lights: l } = face
  const radio = b.kind === 'radio',
    garage = b.kind === 'garage',
    club = b.kind === 'club' || b.kind === 'arcade'
  const eat = b.kind === 'cafe',
    market = b.kind === 'market'
  const dir = radio || eat ? 1 : -1
  const span = w * 0.57,
    x = -dir * w * 0.105
  const img = radio ? broadcast : garage ? workshop : club ? dance : supper
  windowBay(face, x, span, img, accent, garage ? 1 : club ? 5 : 3)
  const entry = dir * w * 0.303
  door(face, entry, w * 0.212, garage ? gold : accent)
  if (garage || market) ribsAbove(face, span, x)
  const corner = dir * w * 0.448
  pipe(s, corner, 0.119, 0.06, 3.41, 0.087, plum)
  pipe(s, corner + 0.184, 0.119, 0.06, 3.41, 0.074, steel)
  const left = -dir * w * 0.436
  if (eat || market || garage) {
    a.front(left, 1.05, 0.041, w * 0.089, 1.73, white, postersWall)
    s.front(left, 0.44, 0.048, w * 0.087, 0.47, white, stripes)
  } else lightbox(face, left, 0.48, 0.139, 1.18, 2.49, posters[radio ? 0 : 1], accent)
  if (eat || market) {
    eaves(face, 0, w * 0.89)
    if (eat) {
      // Timber arcade posts, service ledge and a line of stacked bowls.
      for (const d of sides) s.box(d * w * 0.393, 0.09, 0.148, 0.23, 3.51, 0.31, 0x833134)
      s.box(x, 0.99, 0.15, span, 0.094, 0.405, 0x9e5746)
      for (const j of [1, 3, 7, 9]) {
        const xx = x + span * (j * 0.09 - 0.5)
        for (let i = 0; i < 3; i++)
          s.front(xx, 1.09 + 0.054 * i, 0.312, 0.21 + i * 0.027, 0.049, i % 2 ? rust : ivory)
      }
    }
  } else {
    awning(face, 0, 0, w * 0.89, 3.11, radio ? 1.32 : 0.93, accent)
    if (radio) {
      s.front(x, 0.26, 0.218, span, 0.64, white, logo('radio'))
      s.front(x, 2.46, 0.209, span, 0.49, 0xaffcff, consoleWall)
      for (let j = 0; j < 5; j++)
        s.front(entry - w * 0.092 + j * 0.62, 3.01, 0.196, 0.48, 0.051, j === 3 ? pink : aqua)
    }
    if (club) {
      for (let i = 0; i < 15; i++) {
        const xx = x + span * ((i + 0.5) / 15 - 0.5),
          height = 0.12 + Math.sin(i * 0.65) ** 2 * 0.54
        s.front(xx, 0.23, 0.216, span * 0.048, height, i % 4 ? pink : aqua)
      }
      l.glow(x, 0.49, 0.262, span, 1.96, pink, 0.41)
    }
  }
  for (const d of sides) {
    const xx = d * w * 0.389
    s.box(xx, 0.03, 0.159, 0.178, 3.59, 0.316, dark)
    s.front(xx, 0.5, 0.326, 0.065, 2.41, accent)
    l.glow(xx, 1.7, 0.35, 0.92, 3.64, accent, 0.41)
  }
}
function housing(face: Face) {
  const { solid: s, width: w, lights: l, art: a, b, accent } = face
  const hotel = b.kind === 'hotel' || b.kind === 'tower'
  if (hotel) {
    windowBay(face, 0, w * 0.45, b.kind === 'hotel' ? supper : broadcast, accent, 4)
  } else door(face, 0, 3.78, accent)
  awning(face, 0, 0.18, w * 0.53, 3.03, 1.22, accent)
  for (const d of sides) {
    const x = w * 0.357 * d
    if (hotel) {
      a.front(x, 0.16, 0.041, 2.83, 2.91, white, hatch)
      s.box(x, 0.18, 0.12, 3.07, 0.23, 0.23, lead)
    } else if (d === 1) {
      s.front(x, 0.24, 0.036, 4.28, 2.9, white, tunnel)
      s.box(x, 2.96, 0.14, 4.38, 0.19, 0.4, dark)
      l.glow(x, 2.94, 0.37, 4.23, 1.04, gold, 0.52)
      s.front(x, 2.96, 0.36, 3.78, 0.06, ivory)
    } else {
      ribs(s, x, 1.79, 3.85, 1.43, 0.04, 24)
      a.front(x, 0.55, 0.084, 3.12, 1.36, 0xd4c0ac, postersWall)
      breaker(face, x + 1.36, 1.16, 0.125)
    }
    pipe(s, (w * 0.5 - 0.33) * d, 0.135, 0.05, b.h - 1.39, 0.138, b.kind === 'apartments' ? rust : iron)
  }
  if (b.kind === 'apartments') for (const d of sides) ac(face, d * 2.88, 3.46, 0.21, 0.97)
}
function shrineFront(face: Face) {
  const { solid: s, width: w } = face
  s.front(0, 0.15, 0.024, w * 0.82, 3.55, white, sanctuary)
  for (let i = -5; i <= 5; i++) s.box(w * 0.081 * i, 0.14, 0.12, 0.105, 3.64, 0.24, 0x702637)
  s.box(0, 0.14, 0.11, w * 0.88, 0.24, 0.29, lead)
  eaves(face, 0, w * 0.9)
  wires(s, -w * 0.28, 4.76, 0.36, w * 0.56, 0.6, 0xc28348, 0.14)
  for (let i = 0; i < 11; i++) {
    const t = (i + 1) / 12,
      x = (t - 0.5) * w * 0.56,
      y = 4.82 - 0.6 * 4 * t * (1 - t)
    for (let j = 0; j < 2; j++) {
      const px = x - 0.024 * j,
        py = y - j * 0.2
      s.quad(
        [px - 0.04, py, 0.385],
        [px + 0.08, py, 0.385],
        [px + 0.03, py - 0.235, 0.385],
        [px - 0.1, py - 0.235, 0.385],
        ivory
      )
    }
  }
}
function wreck(face: Face) {
  const { solid: s, width: w, seed, lights: l, art: a, b } = face
  const theater = b.x < 0
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * w * 0.236
    if (theater && (i === 0 || i === 3)) {
      lightbox(face, x, 0.52, 0.163, 2.39, 2.31, posters[i === 0 ? 3 : 2], gold)
    } else {
      a.front(x, 0.22, 0.036, w * 0.226, 2.98, 0xa3a0c9, hatch)
      for (let j = 0; j < 3; j++) {
        const d = (i + j + seed) % 2 ? 0.52 : -0.91,
          y = 0.71 + j * 0.82
        s.beam([x - 1.42, y - d * 0.5, 0.135], [x + 1.41, y + d * 0.5, 0.145], 0.164, j === 0 ? iron : 0x735055)
      }
      a.front(x, 0.38, 0.27, 2.37, 1.04, 0xc9a87f, postersWall)
    }
    s.box(x - w * 0.118, 0.05, 0.106, 0.23, 3.46, 0.22, lead)
  }
  if (theater) {
    s.box(0, 3.06, 0.53, w * 0.78, 0.98, 1.42, 0x871f48)
    s.front(0, 3.22, 1.252, w * 0.74, 0.56, white, logo('ruin'))
    for (let i = 0; i < 21; i++) {
      const x = w * 0.035 * (i - 10)
      s.front(x, 3.057, 1.267, 0.1, 0.103, i % 8 === 0 ? ink : gold)
      s.front(x, 3.856, 1.267, 0.1, 0.103, i % 5 === 0 ? ink : ivory)
    }
    l.glow(0, 3.33, 1.29, w, 2.6, redTint, 0.33)
    const x = -w * 0.366
    for (const d of sides) {
      s.beam([x + d * 0.61, 3.07, 0.91], [x + d * 0.61 - 0.43, 8.2, 0.91], 0.084, plum)
      s.beam([x + d * 0.69, 3.07, 0.91], [x + d * 0.69 - 0.43, 8.2, 0.91], 0.049, pink)
    }
    a.quad(
      [x - 0.59, 3.4, 0.95],
      [x + 0.56, 3.4, 0.95],
      [x + 0.14, 8.22, 0.95],
      [x - 1, 8.22, 0.95],
      white,
      blades[3]
    )
    l.glow(x, 5.31, 1, 3.87, 8.28, pink, 0.27)
  }
}
const redTint = 0xff4a49

function arch(face: Face) {
  const { solid: s, width: w, lights: l, b, art: a, accent: color } = face
  const { kind, h } = b
  if (kind === 'pump' || kind === 'warehouse' || kind === 'depot' || kind === 'ruin') return
  const store = kind === 'cafe' || kind === 'market' || kind === 'shrine'
  const grand = kind === 'radio' || kind === 'club' || kind === 'arcade' || kind === 'tower'
  const width = kind === 'apartments' ? 3.26 : kind === 'shrine' ? 2.9 : store ? 5.7 : grand ? w * 0.65 : w * 0.56
  const x = store ? w * 0.104 : kind === 'garage' ? -w * 0.124 : 0
  const y = kind === 'apartments' ? 3.59 : 3.72
  const z = grand ? 0.82 : 0.61
  if (grand) {
    for (let i = 0; i < 3; i++) {
      s.box(0, y + 0.34 + i * 0.52, 0.24, w * 0.92, 0.28, 0.71, dark)
      s.front(0, y + 0.41 + i * 0.52, 0.609, w * 0.92, 0.068, i === 1 ? aqua : color)
    }
  }
  s.box(x, y - 0.07, z - 0.18, width + 0.2, width * 0.25 + 0.16, 0.39, ink)
  s.front(x, y, z + 0.031, width, width * 0.25, white, logo(kind))
  l.glow(x, y + width * 0.126, z + 0.061, width * 1.35, width * 0.53, color, 0.27)
  if (kind === 'cafe' || kind === 'market') {
    const px = -w * 0.335
    s.box(px, 3.97, 0.13, 2.56, 2.13, 0.37, plum)
    a.front(px, 4.06, 0.337, 2.4, 1.91, white, postersWall)
    for (const d of sides) ac(face, w * 0.355, 4.12 + (d + 1) * 0.52, 0.184, 0.91)
  }
  if (kind === 'garage') {
    s.box(0, 6.12, 0.16, w * 0.91, 0.38, 0.32, plum)
    for (let j = 0; j < 19; j++) s.front((j - 9) * w * 0.047, 6.18, 0.34, w * 0.043, 0.22, j % 2 ? ivory : ink)
    ac(face, w * 0.307, 3.95, 0.244, 1.28)
  }
  if (kind === 'radio' || kind === 'club' || kind === 'arcade') {
    const size = Math.min(h - 6.28, 6.24)
    if (size > 2.24) {
      const zz = kind === 'radio' ? 0.43 : 0.37
      const w2 = size > 4 ? size * 1.41 : size
      lightbox(face, -w * 0.034, 5.98, zz, w2, size, posters[kind === 'radio' ? 0 : 1], pink)
      for (let i = 0; i < 12; i++) {
        const dx = w2 * 0.5 + 0.35 + (i % 6) * 0.268
        const height = (0.19 + 0.57 * Math.sin(i * 1.98) ** 2) * size
        const tx = (i < 6 ? -1 : 1) * dx - w * 0.034
        s.front(tx, 5.98 + (size - height) / 2, 0.39, 0.165, height, i % 2 ? pink : aqua)
      }
    }
  }
}
function primary(face: Face) {
  const { b } = face
  switch (b.kind) {
    case 'radio':
    case 'club':
    case 'cafe':
    case 'arcade':
    case 'market':
    case 'garage':
      boutique(face)
      break
    case 'clinic':
      clinic(face)
      break
    case 'hotel':
    case 'tower':
    case 'apartments':
      housing(face)
      break
    case 'ruin':
      wreck(face)
      break
    case 'pump':
      pumps(face)
      break
    case 'warehouse':
    case 'depot':
      workshopBay(face)
      break
    case 'shrine':
      shrineFront(face)
      break
  }
  arch(face)
}

export function groundFloor(city: Street, art: Batch, b: Block) {
  for (let side = 0; side < 4; side++) {
    const yaw = b.yaw + (side * Math.PI) / 2,
      width = side % 2 ? b.d : b.w
    const depth = (side % 2 ? b.w : b.d) / 2
    const origin = { x: b.x + Math.sin(yaw) * depth, z: b.z + Math.cos(yaw) * depth, yaw }
    for (const batch of [city.solid, city.shade, city.lights, art]) batch.origin(origin)
    const face: Face = { ...city, b, art, width, accent: signs[b.kind][1], seed: b.seed * 3 + side * 7 }
    const { solid: s } = city
    if (side === 0 && ['tower', 'hotel', 'garage', 'radio', 'arcade', 'club', 'market', 'cafe'].includes(b.kind)) {
      const flat = b.kind === 'tower' || b.kind === 'hotel'
      const x = b.w * 0.105 * (b.kind === 'radio' || b.kind === 'cafe' ? -1 : 1)
      const cut = flat ? 0 : x,
        w = flat ? b.w * 0.45 : b.w * 0.57
      for (const dir of sides) {
        const span = (width - w) * 0.5 - cut * dir
        s.front((dir * (width - span)) / 2, 0, 0, span, 3.8, 0xc7b7c8, metal)
      }
      s.front(cut, 3.05, 0, w, 0.75, 0xcbc3ca, metal)
    } else s.front(0, 0, 0, width, 3.8, 0xc0b4ca, metal)
    if (side > 0) passage(face, side === 2)
    else primary(face)
    for (const dir of sides) {
      const xx = dir * (width * 0.5 - 0.101)
      s.box(xx, 0.016, 0.046, 0.18, 3.73, 0.27, lead)
      s.front(xx, 0.42, 0.19, 0.169, 0.58, white, stripes)
      s.front(xx, 1.36, 0.19, 0.08, 0.23, steel)
    }
    if (side === 0 && b.kind !== 'ruin')
      for (const dir of sides) scaleMark(s, dir * (width * 0.5 - 0.113), 0.208, b.z > 0 ? 0.83 : 1.28)
  }
  for (const batch of [city.solid, city.shade, city.lights, art]) batch.origin(b)
}
