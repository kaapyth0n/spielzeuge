import { Batch, ink, dark, iron, edge, gold, pink, white, sides, type Vec } from './architecture-mesh'
import type { Roof } from './loft-plan'

const scarlet = 0xff4b40,
  brass = 0xf6b05e,
  timber = 0x9e575e,
  wax = 0xffdfa1,
  reed = 0x479c84,
  peacock = 0x1e5773
const tau = Math.PI * 2

function rack(b: Batch, z: number, w: number, h: number, tone: number) {
  b.box(0, -0.139, z, w + 0.14, 0.129, 0.711, dark)
  b.box(0, -0.02, z, w, 0.071, 0.656, edge)
  for (const s of sides) {
    const x = (w * 0.5 - 0.05) * s
    b.beam([x, -1.01, z - 0.235], [x, -0.134, z + 0.32], 0.088, iron)
    b.box(x, -0.057, z + 0.207, 0.072, h, 0.079, iron)
    b.box(x, h - 0.202, z + 0.208, 0.083, 0.086, 0.093, tone)
    b.box(x, h - 0.092, z + 0.209, 0.11, 0.08, 0.102, ink)
  }
  b.box(0, h - 0.149, z + 0.203, w, 0.054, 0.072, edge)
}

function compressor(b: Batch, z: number, tone: number, hot: boolean) {
  rack(b, z, 2.411, 1.19, tone)
  b.box(0, 0.044, z, 2.221, 1.055, 0.563, hot ? timber : iron)
  b.box(0, 1.074, z, 2.306, 0.068, 0.59, dark)
  b.front(-0.544, 0.186, z + 0.285, 0.804, 0.831, ink)
  for (let i = 0; i < 10; i++)
    b.front(-0.546, 0.241 + 0.074 * i, z + 0.296, 0.714, 0.039, i === 3 || i === 4 ? tone : iron)
  const fan = (j: number, d: number): Vec => [
    0.519 + d * Math.cos((j * tau) / 16),
    0.579 + d * Math.sin((j * tau) / 16),
    z + 0.313,
  ]
  for (let i = 0; i < 16; i++) {
    b.quad(fan(i, 0.031), fan(i + 1, 0.031), fan(i + 1, 0.473), fan(i, 0.473), ink)
    b.beam(fan(i, 0.469), fan(i + 1, 0.469), 0.033, edge)
    if (i % 2) {
      const blade = (j: number, d: number): Vec => {
        const [x, y, t] = fan(j, d)
        return [x, y, t + 0.006]
      }
      b.quad(
        blade(i - 0.3, 0.108),
        blade(i + 0.371, 0.108),
        blade(i + 0.966, 0.39),
        blade(i + 0.106, 0.39),
        hot ? brass : peacock
      )
    }
  }
  b.front(0.519, 0.497, z + 0.325, 0.148, 0.154, iron)
  b.front(0.519, 0.543, z + 0.327, 0.075, 0.069, tone)
  for (const s of sides) {
    b.beam([s * 0.958, 1.06, z], [s * 0.958, 1.274, z], 0.086, ink)
    b.beam([s * 0.96, 1.272, z], [s * 1.234, 1.272, z], 0.076, iron)
  }
}

function bed(b: Batch, z: number, tone: number) {
  rack(b, z, 2.47, 0.78, tone)
  b.box(0, 0.061, z, 2.34, 0.437, 0.605, timber)
  b.box(0, 0.451, z, 2.41, 0.079, 0.623, brass)
  b.top(0, 0.534, z, 2.22, 0.526, ink)
  for (let i = 0; i < 7; i++) {
    const x = i * 0.31 - 0.96
    for (let j = 0; j < 6; j++) {
      const a = j * 2.444 + i * 1.452,
        s = Math.sin(a),
        c = Math.cos(a),
        r = 0.246 + 0.159 * Math.sin(j + 2 * i)
      const h = 0.554 + 0.52 * (j % 3) * 0.338 + r
      b.quad(
        [x, 0.531, z],
        [x + 0.07 * c, 0.53, z - 0.07 * s],
        [x + s * r + 0.071 * c, h, z + c * r - 0.071 * s],
        [x + s * r, h + 0.13, z + c * r],
        j % 2 ? reed : peacock
      )
    }
    if (i % 2) b.box(x, 0.993, z, 0.163, 0.17, 0.176, i === 3 ? gold : tone)
  }
}

function pennant(b: Batch, z: number, tone: number, festival: boolean) {
  rack(b, z, 3.051, 0.91, tone)
  for (const s of sides) {
    b.box(s * 1.412, 0, z, 0.067, 2.731, 0.066, ink)
    b.drum(s * 1.412, 2.65, z, 0.083, 0.135, tone, 8)
  }
  const knot = (i: number): Vec => [(i - 4) * 0.353, 2.132 + 0.0233 * (i - 4) ** 2, z]
  for (let j = 0; j < 8; j++) {
    const c = j % 3 ? (j % 2 ? tone : wax) : scarlet
    const a = knot(j),
      d = knot(j + 1),
      x = a[0] + 0.176
    b.beam(a, d, 0.024, ink)
    if (festival) {
      b.drum(x, a[1] - 0.497, z, 0.116, 0.324, c, 8)
      for (let k = 0; k < 4; k++) b.drum(x, a[1] - 0.464 + k * 0.089, z, 0.119, 0.021, k % 2 ? wax : timber, 8)
      b.box(x, a[1] - 0.159, z, 0.054, 0.162, 0.061, ink)
    } else {
      b.quad(a, d, [x + 0.031, a[1] - 0.379, z + 0.083], [x - 0.048, a[1] - 0.379, z + 0.083], c)
    }
  }
  for (const s of sides) {
    b.box(s * 0.68, 0.051, z, 1.22, 0.524, 0.614, timber)
    b.box(s * 0.68, 0.553, z, 1.28, 0.071, 0.653, ink)
    for (let j = 0; j < 3; j++) b.front(s * 0.68, 0.129 + 0.139 * j, z + 0.309, 1.22, 0.048, brass)
    b.front(s * 0.68, 0.183, z + 0.319, 0.551, 0.242, wax)
    b.front(s * 0.68, 0.29, z + 0.326, 0.368, 0.05, scarlet)
    if (festival) {
      b.drum(s * 0.85, 0.603, z, 0.189, 0.16, iron)
      b.drum(s * 0.85, 0.76, z, 0.226, 0.083, china)
      b.beam([s * 0.843, 0.764, z], [s * 1.068, 1.197, z], 0.019, brass)
    }
  }
}

const china = 0xeed9d1
function radio(b: Batch, z: number, tone: number) {
  rack(b, z, 2.388, 1.11, tone)
  b.box(0.347, 0.051, z, 1.486, 0.913, 0.59, dark)
  b.front(0.339, 0.179, z + 0.301, 1.362, 0.628, ink)
  for (let i = 0; i < 16; i++) {
    const h = 0.083 + 0.45 * Math.abs(Math.sin(i * 0.799 + 1.81))
    b.front(-0.247 + i * 0.08, 0.216, z + 0.324, 0.059, h, h > 0.452 ? pink : tone)
  }
  b.box(-0.812, 0.032, z, 0.588, 1.348, 0.504, iron)
  for (const s of sides) {
    const x = -0.831 + s * 0.127,
      h = 2.835 + s * 0.391
    b.box(x, 1.36, z, 0.052, h - 1.36, 0.05, ink)
    for (let i = 0; i < 4; i++) b.box(x, 1.44 + 0.211 * i, z, 0.114, 0.092, 0.116, timber)
    b.box(x, h, z, 0.089, 0.129, 0.087, s > 0 ? pink : tone)
  }
  for (let j = 0; j < 8; j++) {
    const at = (i: number): Vec => [-0.961 + 0.224 * i, 1.163 + 0.0204 * (i - 6) ** 2, z - 0.14]
    b.beam(at(j), at(j + 1), 0.027, ink)
  }
}

function letters(b: Batch, floor: Batch, z: number, id: number, tone: number) {
  rack(b, z, 3.298, 1.23, tone)
  b.box(0, 0.62, z, 3.211, 1.154, 0.194, ink)
  for (const s of sides) {
    b.box(s * 1.261, -0.079, z, 0.22, 0.719, 0.349, iron)
    b.box(s * 1.261, 0.219, z, 0.222, 0.102, 0.352, tone)
    floor.front(0, 0.718, z + s * 0.11, s * 3.054, 0.967, white, [
      (id % 4) * 512,
      1536 + Math.floor(id / 4) * 160,
      512,
      160,
    ])
    for (let i = 0; i < 4; i++) b.box(s * 1.601, 0.708 + i * 0.322, z, 0.053, 0.233, 0.251, i % 2 ? tone : wax)
  }
  b.box(0, 1.787, z, 3.338, 0.093, 0.267, dark)
  b.box(0, 1.86, z, 3.318, 0.04, 0.251, tone)
}

function baskets(b: Batch, z: number, tone: number, id: number) {
  rack(b, z, 2.41, 1.023, tone)
  for (let i = 0; i < 4; i++) {
    const x = 0.524 * i - 0.783
    b.drum(x, 0.044, z, 0.24, 0.805, i % 2 ? iron : timber, 8)
    b.drum(x, 0.68, z, 0.253, 0.083, tone, 8)
    b.drum(x, 0.838, z, 0.177, 0.084, ink, 8)
    b.front(x, 0.311, z + 0.241, 0.143, 0.179, i % 2 ? wax : pink)
    if (id === 8 || id === 2) {
      b.box(x, 0.893, z, 0.289, 0.422, 0.279, ink)
      b.box(x, 1.255, z, 0.306, 0.147, 0.31, gold)
    }
  }
  if (id === 1 || id === 2 || id === 7) {
    const x = -0.957
    b.box(x, 0.024, z, 0.15, 3.012, 0.11, iron)
    b.box(x + 0.344, 2.87, z, 0.979, 0.15, 0.307, ink)
    b.box(x + 0.344, 2.752, z, 0.683, 0.112, 0.29, white)
    b.beam([x, 2.343, z], [x + 0.548, 2.864, z], 0.069, brass)
  }
}

export function eaves(b: Batch, floor: Batch, r: Roof, tone: number) {
  // Leave the flight lanes and the surface itself completely clear. Each
  // utility rack is cantilevered beyond the concrete and braced underneath.
  const id = r.id
  for (let side = 0; side < 4; side++) {
    const half = side % 2 ? r.b : r.a
    const far = side % 2 ? r.a : r.b
    const yaw = (side * Math.PI) / 2
    const sign = side === 1 || side === 2 ? -1 : 1
    const flank = side % 2 ? -1 : side === 2 && id === 10 ? -1 : 1
    const u = (half - 1.751) * flank
    const move = { x: side % 2 ? 0 : sign * u, z: side % 2 ? sign * u : 0, yaw }
    b.origin(move)
    floor.origin(move)
    const z = -far - 0.409
    if (side === 0) {
      if (id === 10) radio(b, z, tone)
      else if (id === 6 || id === 3 || id === 11) pennant(b, z, tone, id === 6)
      else if (id === 4) bed(b, z, tone)
      else if (id === 0 || id === 5) letters(b, floor, z, id, tone)
      else baskets(b, z, tone, id)
    } else if (side === 1) {
      if (id === 10) continue
      if (id === 6 || id === 11) bed(b, z, tone)
      else compressor(b, z, tone, Boolean(id % 2))
    } else if (side === 2) {
      if (id === 10 || id === 6 || id === 2 || id === 3 || id === 8 || id === 4) letters(b, floor, z, id, tone)
      else if (id % 2) compressor(b, z, tone, true)
      else baskets(b, z, tone, id)
    } else {
      if (id === 10 || id === 0 || id === 2 || id === 3) compressor(b, z, tone, false)
      else if (id % 2) bed(b, z, tone)
      else if (id === 6) pennant(b, z, tone, true)
    }
  }
  const zero = { x: 0, z: 0, yaw: 0 }
  b.origin(zero)
  floor.origin(zero)
}

export function constellation(b: Batch, r: Roof, tone: number) {
  const z = r.b + 0.451
  const w = r.a * 2 - 0.971
  // South-facing poles carry analogue broadcast cables, festival lamps
  // or cables hung with photographs from the last courier run.
  const start = r.id === 10 ? 3.43 : 2.79
  const point = (i: number): Vec => [w * (i / 24 - 0.5), start - 0.92 * Math.sin((i * Math.PI) / 24), z]
  for (const s of sides) {
    b.box(w * 0.5 * s, -1.27, z, 0.096, start + 1.71, 0.083, iron)
    b.box(w * 0.5 * s, start + 0.388, z, 0.122, 0.103, 0.124, tone)
    for (const y of [-1.12, -0.101]) b.box(w * 0.5 * s, y, z - 0.19, 0.147, 0.18, 0.429, ink)
  }
  for (let i = 0; i < 24; i++) {
    const a = point(i),
      d = point(i + 1)
    b.beam(a, d, 0.023, ink)
    if (i % 3 === 0) {
      if (r.id === 10) {
        b.box(a[0], a[1] - 0.061, z, 0.036, 0.101, 0.031, dark)
        b.box(a[0], a[1] - 0.138, z, 0.083, 0.098, 0.087, i % 2 ? pink : tone)
      } else if (r.id === 3 || r.id === 0) {
        const x = a[0],
          y = a[1]
        b.quad(
          [x - 0.104, y, z],
          [x + 0.107, y, z],
          [x + 0.171, y - 0.269, z + 0.047],
          [x - 0.048, y - 0.268, z + 0.039],
          wax
        )
        b.front(x + 0.027, y - 0.216, z - 0.028, 0.132, 0.179, i % 2 ? timber : peacock)
      } else {
        b.drum(a[0], a[1] - 0.297, z, 0.103, 0.239, i % 2 ? scarlet : wax, 8)
        b.box(a[0], a[1] - 0.084, z, 0.064, 0.148, 0.068, dark)
      }
    }
  }
}
