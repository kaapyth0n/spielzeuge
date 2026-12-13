import { rng } from './engine'
import { clearWidth, heading, jumping } from './viaduct-course'
import { covered, urban } from './viaduct-deck'
import {
  amber,
  art,
  cold,
  gold,
  ice,
  ink,
  iron,
  lagoon,
  lilac,
  lit,
  night,
  pink,
  ruby,
  sides,
  silver,
  snow,
  steel,
  tau,
  type Kit,
  type Vec,
} from './viaduct-kit'

type Random = () => number
const ads = [5, 19, 7, 18, 14, 6, 17, 16]
const plinths = [179, 458, 721, 1285, 1816, 2066, 2216, 3289]
const pillar = (s: number, i: number, d: number) => s + d * (i % 2 === 0 ? 37 : 16)
const lamps = [pink, ice, gold, lilac, ruby, snow, cold, lagoon]

function palm(k: Kit, x: number, h: number, rand: Random, low: boolean) {
  const reach = rand() * 1.34 + 0.12
  const side = Math.sign(x)
  const base: Vec = [x, 0, 0],
    turn: Vec = [x - 0.597 * reach * side, h * 0.56, -0.446],
    crown: Vec = [x + reach * side * 0.343, h, -0.887]
  k.beam(base, turn, 0.542, ink, 0.329)
  k.beam(turn, crown, 0.336, night, 0.242)
  k.beam([x - 0.18 * side, 0, 0.17], [turn[0] - 0.13 * side, turn[1], turn[2] + 0.16], 0.074, 0xbd4461, 0.048)
  k.beam(
    [turn[0] - 0.13 * side, turn[1], turn[2] + 0.16],
    [crown[0] - 0.094 * side, crown[1], crown[2] + 0.137],
    0.048,
    0xe44862,
    0.039
  )
  k.box(x, -21, 0, 1.116, 21.5, 1.538, iron)
  k.box(x, 0.353, 0, 1.544, 0.487, 1.686, ink)
  k.box(x, 0.737, 0, 1.566, 0.076, 1.746, pink)
  k.beam([x, 0.83, 0], [side * 6.563, -0.459, 0.296], 0.31, iron)
  k.at(...crown, rand() * tau, () => {
    const count = low ? 10 : 14
    for (let i = 0; i < count; i++) {
      const high = i < 4
      const length = (high ? 3.546 : 4.526) * (0.86 + 0.337 * rand())
      const bend = (high ? 1.716 : 2.331) + 0.27 * rand()
      const slope = high ? 1.516 + rand() : -1.355 + rand() * 1.043
      const angle = (i * 0.382 + 0.046 * rand()) * tau
      const ux = Math.sin(angle),
        uz = Math.cos(angle)
      const point = (t: number, d: number): Vec => {
        const w = (high ? 0.904 : 1.021) * (1 - 0.221 * t) * d
        return [ux * length * t + uz * w, Math.sin(t * 2.844) * bend + t * slope, -ux * w + uz * length * t]
      }
      const segments = low ? 2 : 3
      for (let j = 0; j < segments; j++) {
        const a = j / segments,
          b = (j + 1) / segments
        k.quad(point(a, -1), point(a, 1), point(b, 1), point(b, -1), art(15), high ? 1.31 : 0.936, a, b)
      }
    }
  })
}

function billboard(k: Kit, x: number, y: number, d: number, id: number, span: number, top = false) {
  const rgb = id === 6 ? gold : id === 5 ? pink : ice
  const width = span,
    h = span * (id === 7 ? 0.74 : 1.01)
  k.at(x, y, 0, -0.353 * d, () => {
    if (!top) {
      k.box(0, -y - 17, -0.341, 1.461, y + 16.939, 1.817, night)
      k.box(0, -y, -0.339, 1.59, 1.12, 2.1, iron)
      k.front(0, -y - 0.095, 0.63, 0.318, y + 0.169, lit(0xd14172))
      k.beam([-1.989, 0.349, -0.577], [0, -1.621, -0.577], 0.225, steel)
      k.beam([1.943, 0.381, -0.528], [0, -1.679, -0.566], 0.224, steel)
    }
    // Build the bezel from strips. A solid backing immediately under a
    // picture can win depth tests on low precision WebGL framebuffers.
    for (const dir of sides) {
      const bezel = dir * (width * 0.5 + 0.109)
      k.side(dir * (width * 0.5 + 0.217), -0.147, 0, 0.711, h + 0.42, iron)
      k.front(bezel, -0.147, 0.376, 0.218, h + 0.42, ink)
    }
    for (const y of [-0.141, h + 0.01]) k.front(0, y, 0.371, width, 0.153, ink)
    k.top(0, -0.141, 0, width + 0.423, 0.718, iron)
    k.top(0, h + 0.25, 0, width + 0.423, 0.718, iron)
    k.front(0, 0.01, 0.405, width, h, art(id, 0xffffff, 3))
    if (!top) k.front(0, 0.01, -0.406, -width, h, art(id, 0xffffff, 3))
    k.front(0, -0.223, 0.43, width + 0.373, 0.081, rgb)
    k.front(0, h + 0.153, 0.43, width + 0.423, 0.097, snow)
    for (const dir of sides) {
      k.front(dir * (width * 0.5 + 0.147), 0.113, 0.441, 0.104, h, rgb)
      k.box(dir * (width * 0.5 + 0.185), -0.171, -0.072, 0.174, h + 0.149, 0.823, night)
      k.front(dir * (width * 0.5 + 0.231), h * 0.516, 0.468, 0.153, h * 0.274, ice)
    }
    for (let i = -1; i <= 1; i++) {
      k.box(i * width * 0.341, h + 0.211, 0.343, 0.249, 0.159, 0.58, ink)
      k.front(i * width * 0.341, h + 0.236, 0.645, 0.187, 0.111, lilac)
    }
  })
}

function tower(k: Kit, s: number, d: number, rand: Random, far: boolean, low: boolean) {
  const city = urban(s)
  const h = (far ? 31 : 14) + rand() * (far ? 57 : 33)
  const width = far ? 16 + rand() * 27 : 10 + rand() * 8
  const depth = far ? 17 + rand() * 11 : 11.81 + rand() * 8.415
  const ad = plinths.some((pos, i) => Math.abs(pillar(pos, i, d) - s) < 17.6)
  const wall = far
    ? 48 + rand() * 39
    : Math.max(clearWidth(k.race, s, d) + 4.19, 12.12) + rand() * 3.43 + (ad ? 6.24 : 0)
  const x = d * (width * 0.5 + wall)
  const id = 1 + Math.floor(rand() * 4)
  const neon = lamps[Math.floor(rand() * lamps.length)]
  const front = depth * 0.5
  const base = 7 + rand() * 6
  const shape = Math.floor(rand() * 6)
  const sign = ads[(Math.floor(s / 17) + (d > 0 ? 4 : 0)) % ads.length]
  const metallic = [0x92adff, 0xffffee, 0xedaecf, 0xffffff][Math.floor((rand() + rand()) * 2)]
  const map = art(id, metallic, far ? 6 : 4)
  k.place(s, true)
  k.at(x, 0, 0, 0, () => {
    // Set back upper stories from the expressway. The columns descend all
    // the way through the lower sea into the old city.
    k.box(0, -26, 0, width + 0.387, base + 26, depth + 0.285, night)
    for (const dir of sides)
      k.front(0, -6, dir * (front + 0.185), dir * width * 0.912, base + 5.816, art(id === 3 ? 4 : 3, metallic, 4))
    k.side(-d * (width * 0.5 + 0.226), -8, 0, -d * depth, base + 7.86, art(id === 1 ? 2 : 1, metallic, 4), 0.79)
    k.box(0, base - 0.652, 0, width + 0.917, 0.684, depth + 0.871, iron)
    k.front(0, base - 0.22, front + 0.469, width + 0.919, 0.109, neon)
    k.box(0, base - 0.21, 0, width, h - base, depth, ink)
    const faceWidth = width - 0.704
    const levels = Math.max(1, Math.round((h - base) / 22))
    const row = (h - base) / levels
    for (let j = 0; j < levels; j++) {
      const y = base + j * row
      for (const dir of sides) k.front(0, y, dir * (front + 0.024), dir * faceWidth, row - 0.263, map)
      k.side(-d * (width * 0.5 + 0.035), y, 0, -d * (depth - 0.589), row - 0.246, map, 0.73)
      if (!far && j === 0) k.side(d * (width * 0.5 + 0.035), y, 0, d * (depth - 0.48), row - 0.391, map, 0.689)
      if (j !== 0) {
        k.front(0, y - 0.146, front + 0.038, width, 0.139, steel)
        if (!far) k.side(-d * (width * 0.5 + 0.067), y - 0.177, 0, -d * depth, 0.095, silver)
      }
    }
    k.box(0, h - 0.406, 0, width + 0.536, 0.494, depth + 0.598, iron)
    k.front(0, h - 0.168, front + 0.331, width + 0.622, 0.159, neon)
    k.side(-d * (width * 0.5 + 0.306), h - 0.18, 0, -d * (depth + 0.691), 0.155, neon)
    if (shape % 2 === 0 || far) {
      k.box(width * 0.082, h, 0, width * 0.67, 2.821, depth * 0.76, ink)
      k.front(width * 0.063, h + 0.48, depth * 0.395, width * 0.54, 0.881, art(9))
      k.box(0, h + 2.64, 0.742, width * 0.37, 2.111, depth * 0.316, iron)
      k.front(0, h + 3.951, depth * 0.158 + 0.786, width * 0.338, 0.204, neon)
    }
    if (shape === 1 || shape === 3 || far) {
      const offset = shape === 3 ? -width * 0.283 : width * 0.259
      k.box(offset, h - 1, 0, 0.416, 9.382, 0.51, ink)
      k.box(offset, h + 7.856, 0, 0.131, 3.98, 0.141, steel)
      k.box(offset, h + 11.588, 0, 0.439, 0.548, 0.426, amber)
      k.beam([offset - 1.912, h, 0], [offset, h + 5.917, 0], 0.112, iron)
      k.beam([offset + 1.91, h, 0], [offset, h + 5.917, 0], 0.113, iron)
    }
    if (far) return
    const edge = -d * width * 0.5
    k.box(edge, -5, front, 0.661, h + 5.673, 0.471, iron)
    k.front(edge, -4, front + 0.269, 0.143, h + 4.267, neon)
    k.side(-d * (width * 0.5 + 0.377), -7, front, -d * 0.154, h + 6.594, neon)
    if (shape === 0 || shape === 1) {
      // A vertical lift and rows of small warning lights.
      const rail = -width * d * 0.32
      k.box(rail, -1, front + 0.83, 1.72, h + 1.448, 1.923, ink)
      k.front(rail, -0.7, front + 1.849, 1.243, h + 1.18, art(9))
      k.box(rail, h * 0.453, front + 1.424, 2.128, 4.217, 1.51, iron)
      k.front(rail, h * 0.453 + 0.841, front + 2.231, 1.991, 2.372, art(14, 0xffffff, 3))
      for (const q of sides) k.front(rail + q * 0.846, 0, front + 1.843, 0.092, h, ice)
    }
    if (shape === 2 || shape === 4) {
      const length = Math.min(h * 0.414, 12.645)
      k.box(edge, base - 0.421, front, 2.094, length + 0.719, 3.827, night)
      k.front(edge, base - 0.211, front + 1.976, 1.723, length, art(14, 0xffffff, 3))
      k.side(edge - d * 1.082, base - 0.137, front, -d * 3.211, length, art(7, 0xffffff, 3))
      k.front(edge - d * 1.02, base - 0.046, front + 1.996, 0.088, length, neon)
    }
    if (shape >= 3 && city) {
      k.at(-d * width * 0.293, 3.343, front + 2.139, 0, () => {
        billboard(k, 0, 0, d, sign, Math.min(width * 0.669, 10.846), true)
      })
    }
    if (low) return
    const y = base + 2.784
    if (city)
      for (let i = 0; i < 4; i++) {
        const z = depth * (0.41 - i * 0.25)
        k.box(edge - d * 0.432, y, z, 0.917, 1.089, 1.886, steel)
        k.side(edge - d * 0.943, y + 0.069, z, -1.748 * d, 0.893, art(9))
        k.box(edge - d * 0.622, 1.759, z, 0.318, 0.341, 1.146, ink)
        k.side(edge - d * 0.807, 1.813, z, -0.913 * d, 0.114, neon)
      }
    k.box(0, -2.36, front + 0.814, width + 0.83, 2.344, 1.738, iron)
    k.front(0, -0.664, front + 1.781, width + 0.679, 0.177, neon)
    k.side(edge - d * 0.708, -2.207, 0, -d * depth, 1.864, art(11))
  })
}

// Leave the approach to the first bend clear under the striped sun, even
// on a seed which places the road on the opposite side of the central ray.
function coastalPalm(k: Kit, s: number, d: number, rand: Random, low: boolean) {
  k.place(s, true)
  let x = d * (clearWidth(k.race, s, d) + 2.271 + rand() * 1.74)
  if (s >= 0 && s < 168) {
    const p = k.local(x, 0, 0)
    const angle = Math.atan(heading(k.race, 25)) - 0.04
    const shade = (p[0] - k.race.course(0) * 6.3) * Math.cos(angle) + p[2] * Math.sin(angle)
    const missing = (s + 9) * 0.171 + 4.431 - d * shade
    if (missing > 0) {
      if (missing > 12) return
      x += d * missing
    }
  }
  palm(k, x, 8.38 + rand() * 4.19, rand, low)
}

export function quarter(k: Kit, low: boolean) {
  const race = k.race,
    rand = rng(30515)
  for (const d of sides) {
    for (let s = 314 + d * 16; s < race.finish + 270; s += 17 + rand() * 16) {
      if (covered(s) || !urban(s) || (jumping(s) && (d < 0 || s < 3079))) continue
      tower(k, s, d, rand, false, low)
    }
    for (let s = 191 + d * 26; s < race.finish + 187; s += 38 + rand() * 43) {
      if (covered(s) || jumping(s) || (s > 2675 && s < 2895)) continue
      tower(k, s, d, rand, true, low)
    }
    for (let s = 13 + (d === 1 ? 9 : 0); s < race.finish + 167; s += 17.7 + rand() * 17.1) {
      if (
        covered(s) ||
        jumping(s) ||
        urban(s) ||
        (s > 1168 && s < 1429) ||
        (s > 2650 && s < 2895) ||
        (s > race.finish - 122 && s < race.finish + 121)
      )
        continue
      coastalPalm(k, s, d, rand, low)
    }
    const back = rng(141 + d)
    for (let s = -44 - d * 11; s > -340; s -= 34) {
      coastalPalm(k, s, d, back, low)
      if (back() > 0.531) tower(k, s, d, back, true, low)
    }
    for (const [i, s] of plinths.entries()) {
      const pos = pillar(s, i, d)
      k.place(pos, true)
      const x = d * (clearWidth(race, pos, d) + 4.781)
      billboard(k, x, 2.14 + rand() * 4.971, d, ads[(i + (d === 1 ? 3 : 0)) % ads.length], 6.42 + rand() * 2.073)
    }
  }
}
