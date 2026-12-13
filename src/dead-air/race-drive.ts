import { paint as paintCar } from './race-photo'
import { carAngle, deckRise as height } from './race-tyres'
import { tapeFlight } from './relay-race-pixels'
import { centre, forks, lip, target, grade } from './race-switch'
import type { Mirage } from './race-lap'
import { bitmap, grad, halo, line, panel, poly, sunset, type Ctx, type Ink } from './race-art'
import { bendAt, type Driver, type Race } from './races'

type Point = [number, number, number]
type Model = (x: number, y: number, z?: number) => Point
type Face = (ink: Ink, ...points: Point[]) => void
const halfWidth = 6.3
const rail = 6.72
// The same rear axle and maximum mirror span as the contact hull.
function chassis(space: Model, pitch: number): Model {
  const a = Math.cos(pitch),
    b = Math.sin(pitch)
  return (x, y, z = 0) => space(0.894 * x, y * a + z * b, z * a - y * b)
}

// A low wedge, rear window louvers, box flares, full-width spoiler and afterburners.
// Model coordinates in metres, origin at the rear axle, forward is +Z.
function coupe(m: Model, face: Face, p: Driver, t: number) {
  const paint = paintCar(p)
  const ink = '#100a29'
  const metal = '#35305c'
  const rect = (color: Ink, x: number, y: number, z: number, w: number, h: number) =>
    face(color, m(x, y, z), m(x + w, y, z), m(x + w, y + h, z), m(x, y + h, z))
  face('#0a0624cb', m(-1.44, 0.02, -1.15), m(1.44, 0.02, -1.15), m(1.32, 0.02, 3.55), m(-1.32, 0.02, 3.55))
  face(paint + '95', m(-1.18, 0.04, -1.04), m(1.18, 0.04, -1.04), m(1.18, 0.04, -0.3), m(-1.18, 0.04, -0.3))
  for (const i of [-1, 1]) {
    const x = i * 0.85
    face(
      '#ff235b42',
      m(x - 0.27, 0.04, -0.75),
      m(x + 0.27, 0.04, -0.75),
      m(x + 0.12, 0.04, -2.35),
      m(x - 0.13, 0.04, -2.35)
    )
    face('#100725', m(i * 1.36, 0.1, -0.82), m(i * 1.36, 0.12, 3.25), m(i * 1.27, 0.77, 3.25), m(i * 1.33, 0.9, -0.82))
    face(paint, m(i * 1.35, 0.41, -0.85), m(i * 1.32, 0.5, 3.25), m(i * 1.32, 0.55, 3.25), m(i * 1.35, 0.54, -0.85))
    rect('#080520', i < 0 ? -1.32 : 0.81, 0.01, -0.93, 0.51, 0.49)
    rect(metal, i < 0 ? -1.51 : 1.2, 1.02, 1.53, 0.31, 0.18)
    rect(paint, i < 0 ? -1.51 : 1.2, 1.15, 1.53, 0.31, 0.05)
  }
  face(paint, m(-1.34, 0.93, -0.9), m(1.34, 0.93, -0.9), m(1.3, 0.78, 3.27), m(-1.3, 0.78, 3.27))
  // Cabin
  face(metal, m(-1.15, 0.91, 0), m(-0.88, 1.51, 0.92), m(-0.86, 1.51, 1.85), m(-1.15, 0.82, 2.5))
  face(metal, m(1.15, 0.91, 0), m(0.88, 1.51, 0.92), m(0.86, 1.51, 1.85), m(1.15, 0.82, 2.5))
  face(paint, m(-0.88, 1.51, 0.92), m(0.88, 1.51, 0.92), m(0.86, 1.51, 1.85), m(-0.86, 1.51, 1.85))
  face('#ffbdd7', m(-0.87, 1.52, 1.53), m(0.87, 1.52, 1.53), m(0.87, 1.52, 1.82), m(-0.87, 1.52, 1.82))
  face('#52275a', m(-1.15, 0.91, -0.3), m(1.15, 0.91, -0.3), m(0.88, 1.51, 0.92), m(-0.88, 1.51, 0.92))
  for (let j = 0; j < 5; j++) {
    const x = 1.07 - j * 0.056,
      y = 0.94 + j * 0.113,
      z = -0.25 + j * 0.24
    face(ink, m(-x, y, z), m(x, y, z), m(x - 0.03, y + 0.08, z + 0.17), m(-x + 0.03, y + 0.08, z + 0.17))
  }
  rect(ink, -1.35, 0.24, -0.97, 2.7, 0.7)
  rect(metal, -1.34, 0.3, -1, 2.68, 0.18)
  rect(paint, -1.35, 0.48, -1.01, 2.7, 0.046)
  rect(paint, -1.35, 0.9, -1.01, 2.7, 0.046)
  rect('#ffe4c5', -0.19, 0.31, -1.03, 0.38, 0.15)
  rect('#6e2b54', -0.14, 0.35, -1.04, 0.28, 0.055)
  for (const i of [-1, 1]) {
    const x = i < 0 ? -1.26 : 0.32
    rect('#f7215b', x, 0.6, -1, 0.94, 0.23)
    for (let j = 0; j < 4; j++) {
      rect('#fff6bf', x + j * 0.23 + 0.036, 0.67, -1.01, 0.18, 0.1)
    }
    rect('#e73160', x + 0.2, 0.07, -1.01, 0.48, 0.075)
    rect('#c7a6dd', x + 0.19, 0.17, -1.02, 0.53, 0.15)
    rect(ink, x + 0.22, 0.18, -1.03, 0.46, 0.115)
    rect('#343559', i * 0.98 - 0.07, 0.93, -0.58, 0.14, 0.28)
    if (p.boost || p.burst) {
      const z = -2.55 + 0.43 * Math.sin(t * 3 + i)
      face('#56fff7', m(x + 0.16, 0.41, -1.05), m(x + 0.73, 0.41, -1.05), m(x + 0.46, 0.25, z))
      face('#fffde4', m(x + 0.27, 0.37, -1.05), m(x + 0.64, 0.37, -1.05), m(x + 0.46, 0.24, z + 0.4))
    }
  }
  if (p.drift) {
    for (const dir of [-1, 1]) {
      const x = dir * 0.94
      const len = p.drift * 0.19
      const delta = -p.vx * len * 6
      face(
        '#f4539cc0',
        m(x - 0.18, 0.055, -1),
        m(x + 0.18, 0.055, -1),
        m(x + 0.13 + delta, 0.05, -1 - len),
        m(x - 0.13 + delta, 0.05, -1 - len)
      )
      for (let j = 0; j < 7; j++) {
        const f = ((t * 3 + j * 11) % 23) / 23,
          a = x + delta * f + dir * 0.36 * f
        face(
          '#ffe47a',
          m(a, 0.06 + f * 0.23, -1 - len * f),
          m(a + 0.072, 0.085 + f * 0.23, -1 - len * f),
          m(a + 0.15, 0.15 + f * 0.23, -1.4 - len * f)
        )
      }
    }
  }
  face('#dbe9ff', m(-1.46, 1.24, -0.8), m(1.46, 1.24, -0.8), m(1.46, 1.24, -0.44), m(-1.46, 1.24, -0.44))
  rect(ink, -1.46, 1.12, -0.8, 2.92, 0.12)
  rect(paint, -1.46, 1.19, -0.81, 2.92, 0.06)
}

let palm: HTMLCanvasElement
function palmTree() {
  palm ??= bitmap(110, 150, (c) => {
    const dark = '#190d38'
    poly(c, dark, 48, 150, 58, 150, 57, 78, 63, 35, 59, 35, 50, 78)
    line(c, '#f14e74', 1, 58, 149, 57, 78, 63, 35)
    for (let i = 0; i < 12; i++) {
      const d = i % 2 ? 1 : -1
      const length = 28 + Math.sin(i * 31) * 12
      const slope = (i - 5) * 2.8
      for (let j = 0; j < 17; j++) {
        const f = j / 17
        const x = 60 + d * length * f
        const y = 37 - Math.sin(Math.PI * f) * 14 + f * (slope * 2 + 11)
        panel(c, x, y, 4, 4, dark)
        poly(c, dark, x - 1, y + 1, x + 4, y, x + 4 * d, y + (16 - j * 0.9))
      }
    }
  })
  return palm
}

let sign: HTMLCanvasElement
function frequency() {
  sign ??= bitmap(130, 92, (c) => {
    panel(c, 58, 46, 14, 46, '#200932')
    panel(c, 69, 46, 2, 46, '#fc548b')
    panel(c, 0, 0, 130, 48, '#190d35')
    panel(c, 2, 2, 126, 43, '#ff348b')
    panel(c, 4, 4, 122, 39, '#300d47')
    panel(c, 4, 40, 122, 2, '#56faff')
    c.font = 'italic bold 31px monospace'
    c.fillStyle = '#ffdb91'
    c.fillText('89.9', 42, 33)
    for (let i = 0; i < 7; i++) {
      const h = [4, 11, 6, 27, 16, 7, 11][i]
      panel(c, 10 + 4 * i, 22 - h / 2, 3, h, '#6dfff7')
    }
  })
  return sign
}

// The eastern viaduct cuts through the half-flooded residential quarter.
// Towers beyond the road are projected from the same spline as the guard rail.
function highrise(m: Model, face: Face, dir: number, j: number) {
  const front = dir * (12 + Math.abs(Math.sin(j)) * 8)
  const back = front + dir * 6
  const h = 12 + Math.abs(Math.cos(j * 7)) * 25
  const light = j % 2 === 0 ? '#64eeff' : '#fe419d'
  const pane = (tone: Ink, x: number, x2: number, y: number, y2: number) =>
    face(tone, m(x, y), m(x2, y), m(x2, y2), m(x, y2))
  pane('#321840', front, back, -8, h)
  pane(light, front, front + dir * 0.16, -2, h)
  pane('#a0518c', front, back, h - 0.19, h)
  pane('#39204a', front + dir * 2, back - dir * 2, h, h + 2)
  face('#170e33', m(front, -8), m(front, h), m(front, h, 13), m(front, -8, 13))
  for (let i = 0; i < 8; i++) {
    const y = h - i * 3.1 - 1.6
    if (y < -4) break
    pane(i % 3 ? '#71315c' : light, front + dir * 0.6, back - dir * 0.6, y, y + 0.53)
    if (i % 2) face('#672b64', m(front, y, 1), m(front, y + 0.67, 1), m(front, y + 0.67, 11), m(front, y, 11))
  }
}

// Low-poly counterpart of the suspended train for a lost WebGL context.
// This uses the road's perspective and z-clipping, including tunnel occlusion.
function commuter(m: Model, face: Face, hot: boolean) {
  const e = 13.3
  for (const d of [-1, 1]) {
    const at = (y: number, z: number) => m(d * 1.56, y, z)
    face('#553257', at(0.08, 0), at(2.64, 0), at(2.64, e), at(0.08, e))
    face('#ff2959', at(0.3, 0), at(0.48, 0), at(0.48, e), at(0.3, e))
    for (let j = 0; j < 10; j++) {
      const z = 0.2 + j * 1.31
      face(j % 3 ? '#ffc36d' : '#812f5c', at(1.34, z), at(2.2, z), at(2.2, z + 1), at(1.34, z + 1))
    }
  }
  face('#180f27', m(-1.56, 0.08), m(1.56, 0.08), m(1.56, 0.08, e), m(-1.56, 0.08, e))
  for (const d of [-1, 1])
    face('#ff2259', m(d * 1.21, 0.06), m(d * 1.33, 0.06), m(d * 1.33, 0.06, e), m(d * 1.21, 0.06, e))
  const rect = (color: string, x: number, y: number, w: number, h: number) =>
    face(color, m(x, y), m(x + w, y), m(x + w, y + h), m(x, y + h))
  rect('#a7264d', -1.56, 0.08, 3.12, 2.56)
  rect('#1a1233', -1.44, 0.81, 2.88, 1.53)
  rect('#fff6bf', -0.72, 1.11, 0.61, 0.94)
  rect('#1a1233', -0.57, 1.26, 0.31, 0.64)
  rect('#fff6bf', 0.11, 1.9, 0.61, 0.15)
  rect('#fff6bf', 0.57, 1.11, 0.15, 0.94)
  for (const d of [-1, 1]) rect(hot ? '#ffde76' : '#ff5166', d * 1.06 - 0.39, 0.3, 0.78, 0.28)
}

export function drawDrive(c: Ctx, race: Race, p: Driver, w: number, ghost?: Mirage) {
  const { course, t, finish } = race
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const roadX = (s: number) => halfWidth * course(s)
  const angle = (s: number) => Math.atan((roadX(s + 1) - roadX(s - 1)) / 2)
  const yaw = angle(p.s + 6) + (reduced ? 0 : carAngle(p) * 0.17)
  const cos = Math.cos(yaw),
    sin = Math.sin(yaw)
  const zoom = Math.min(1, w / 530)
  const focal = (160 + 199 * zoom) * (1 - 0.055 * (p.v - 1))
  const back = 6.5 + zoom * 3.9
  // Show the actual front of the trailing car in a photo finish. Gain
  // a little height before its roof reaches our rear bumper.
  let trail = 0
  for (const q of race.cars) {
    const gap = p.s - q.s
    if (q === p || gap <= 0 || gap >= 11 || race.relay?.crew[q.id]?.docked) continue
    const under = Math.max(0, 1 - Math.abs(q.x - p.x) * 2.1)
    trail = Math.max(trail, Math.min(1, gap / 3, (11 - gap) / 5) * under)
  }
  const cx = w / 2,
    cy = 146 - 11 * trail
  const cameraX = roadX(p.s) + p.x * halfWidth * Math.cos(angle(p.s)) - back * sin
  const cameraZ = p.s - p.x * halfWidth * Math.sin(angle(p.s)) - back * cos
  const cameraY = height(p.s) + 3.9 + 0.548 * trail + p.flight * 0.8 + (reduced ? 0 : Math.sin(t * 0.24) * 0.018)
  c.imageSmoothingEnabled = false
  c.translate(cx, cy)
  if (!reduced) c.rotate(p.vx * 0.48 - (p.roll ?? 0) * 0.39)
  c.translate(-cx, -cy)
  c.drawImage(sunset(false), Math.floor(cx - 560 - yaw * 185), cy - 170)
  // Rotate each local mesh into the spline's frame, then into camera space.
  function model(s: number, offset = 0, steer = 0, rise = 0): Model {
    const turn = angle(s)
    const x = roadX(s) - cameraX + offset * Math.cos(turn)
    const y = height(s) - cameraY + rise
    const z = s - cameraZ - offset * Math.sin(turn)
    const dx = x * cos - z * sin,
      dz = x * sin + z * cos
    const a = Math.cos(turn - yaw + steer),
      b = Math.sin(turn - yaw + steer)
    return (u, v, f = 0) => [dx + u * a + f * b, y + v, dz - u * b + f * a]
  }
  // Clip against z = 1 before the perspective divide, including oblique corners.
  const face: Face = (ink, ...points) => {
    let a = points[points.length - 1],
      started = false
    c.fillStyle = ink
    c.beginPath()
    for (const b of points) {
      if (a[2] >= 1 !== b[2] >= 1) {
        const f = (1 - a[2]) / (b[2] - a[2])
        c.lineTo(cx + focal * (a[0] + f * (b[0] - a[0])), cy - focal * (a[1] + f * (b[1] - a[1])))
        started = true
      }
      if (b[2] >= 1) {
        const k = focal / b[2]
        c.lineTo(cx + b[0] * k, cy - b[1] * k)
        started = true
      }
      a = b
    }
    if (started) c.fill()
  }
  function project(v: Point): [number, number, number] {
    const k = focal / v[2]
    return [cx + v[0] * k, cy - v[1] * k, k]
  }

  const checkpoint = (m: Model, end: boolean) => {
    for (const i of [-1, 1]) {
      face('#170d34', m(i * 6.82, 0), m(i * 7.3, 0), m(i * 7.3, 7.8), m(i * 6.82, 7.8))
      face('#ff3e8b', m(i * 6.82, 0), m(i * 6.96, 0), m(i * 6.96, 7.4), m(i * 6.82, 7.4))
    }
    face('#1b103d', m(-7.3, 5.9), m(7.3, 5.9), m(7.3, 7.8), m(-7.3, 7.8))
    face('#66faff', m(-7.3, 5.9), m(7.3, 5.9), m(7.3, 6), m(-7.3, 6))
    if (end) {
      for (let i = 0; i < 18; i++) {
        const x = (i - 9) * 0.8,
          y = 6.06 + (i % 2) * 0.8
        face('#fff4da', m(x, y), m(x + 0.8, y), m(x + 0.8, y + 0.8), m(x, y + 0.8))
      }
    } else {
      for (let i = -6; i <= 6; i += 2) {
        face('#fc5d96', m(i - 0.85, 6.3), m(i, 7.35), m(i, 6.79), m(i - 0.4, 6.3))
        face('#fc5d96', m(i + 0.85, 6.3), m(i, 7.35), m(i, 6.79), m(i + 0.4, 6.3))
      }
    }
  }
  const visible = race.gates.filter((g) => g.s > p.s - 8 && g.s < p.s + 210)
  const vehicles = race.cars
    .filter((o) => o.s > p.s - back - 3.63 && o.s < p.s + 209 && !race.relay?.crew[o.id]?.docked)
    .sort((a, b) => b.s - a.s)
  const tar = grad(c, cy - 2, cy + 180, '#783566', '#2a1949', '#140e31', '#1d1541')
  const start = Math.floor(p.s / 5)
  let far = model((start + 43) * 5)
  for (let j = start + 42; j >= start - 4; j--) {
    const s = j * 5,
      near = model(s)
    const tunnel = (j >= 175 && j < 242) || (j >= 479 && j < 535)
    const strip = (ink: Ink, left: number, right: number, bottom = 0, top = bottom) =>
      face(ink, near(left, bottom), near(right, top), far(right, top), far(left, bottom))
    c.globalAlpha = j > start + 31 ? (43 + start - j) / 12 : 1
    const city = (j >= 74 && j < 175) || (j >= 287 && j < 415) || (j >= 582 && j < 662)
    if (city && s > p.s + 1) {
      if (j % 5 === 1) highrise(near, face, 1, j)
      if (j % 5 === 3) highrise(near, face, -1, j)
    }
    if (race.relay && !tunnel) {
      strip('#462241', 4.7, 5.94, 13)
      strip('#ff4263', 5.26, 5.38, 12.98)
      if (j % 14 === 0) {
        face('#3a2245', near(8.06, 0), near(8.37, 0), near(8.37, 13.55), near(8.06, 13.55))
        face('#492355', near(5.2, 13.08), near(8.37, 13.08), near(8.37, 13.55), near(5.2, 13.55))
      }
      const tail = race.relay.train - 13.55
      for (let i = 0; i < 6; i++) {
        const station = tail - i * 13.8
        if (station >= s && station < s + 5) commuter(model(station, 5.32, 0, 10.03), face, !!race.relay.jam)
      }
    }
    strip(tunnel ? '#171238' : tar, -7, 7)
    if (!tunnel) {
      strip('#f66b9c16', -1.12, -0.79)
      strip('#72ecf41a', 1.22, 1.34)
      if (j % 4 === 0) strip('#ff706c1e', -4.9, 4.9)
    }
    if (tunnel) {
      strip('#0d0a20', -7.05, 7.05, 7.65)
      if (j % 4 === 0) {
        face('#573678', near(-7, 7.65), near(7, 7.65), near(7, 7.35), near(-7, 7.35))
        face('#fc52af', near(-6.9, 7.36), near(6.9, 7.36), near(6.9, 7.31), near(-6.9, 7.31))
      }
    }
    for (const d of [-1, 1]) {
      strip(j % 2 ? '#f54a8b' : '#451849', 5.98 * d, 6.3 * d)
      strip('#83e1fd', 5.82 * d, 5.9 * d)
      strip('#673c832e', 4.63 * d, 5.78 * d)
      strip('#160c2a53', 1.69 * d, 1.4 * d)
      if (j % 3 === 0) strip('#ffcfdd', d * 2.05, d * 2.16)
      const board = (j + (d === 1 ? 29 : 0)) % 57
      if (tunnel) {
        const wall = 7 * d,
          neon = j < 300 ? '#fc369e' : '#56e5ff'
        strip(j % 2 ? '#27153e' : '#241440', wall, wall, 0, 7.66)
        strip(neon, wall, wall, 1.64, 1.78)
        strip('#a057d6', wall, wall, 6.14, 6.22)
        strip('#382568', 4.7 * d, wall, 7.64)
        strip(neon, 4.64 * d, 4.8 * d, 7.64)
        strip('#76baff', 2.9 * d, 2.98 * d, 7.64)
        strip(neon + '28', 3.9 * d, 4.5 * d)
        if (j % 4 === 0) {
          face('#533859', near(wall, 1), near(d * 6.5, 1), near(d * 6.5, 7.65), near(wall, 7.65))
          face(neon, near(wall, 1.3), near(d * 6.72, 1.3), near(d * 6.72, 7.53), near(wall, 7.53))
        }
      } else if (board === 11 && s >= p.s - 3) {
        const [x, y, k] = project(near(d * 12.5, 0))
        if (k > 0) c.drawImage(frequency(), x - k * 5, y - k * 7.1, k * 10, k * 7.1)
      } else if ((board < 6 || board > 11) && (j + (d === 1 ? 2 : 0)) % 7 === 0 && s >= p.s - 3) {
        const [x, y, k] = project(near(d * 10, -0.7))
        if (k > 0) c.drawImage(palmTree(), x - k * 5, y - k * 12, k * 10, k * 12)
      }
      if (!tunnel && (j + 4) % 12 === 0 && s > p.s - 5) {
        face('#26133e', near(7.08 * d, 0), near(7.26 * d, 0), near(7.26 * d, 8), near(7.08 * d, 8))
        face('#301852', near(7.26 * d, 8), near(4.05 * d, 7.37), near(4.05 * d, 7.01), near(7.26 * d, 7.63))
        face('#afffff', near(6.8 * d, 7.6), near(4.05 * d, 7.03), near(4.05 * d, 7.19), near(6.8 * d, 7.77))
      }
      strip(j % 2 ? '#66516c' : '#47295d', 6.3 * d, rail * d)
      strip('#150a31', rail * d, rail * d, 0, 0.72)
      strip('#432466', rail * d, 7.23 * d, 0.72)
      strip(j % 3 ? '#ff478d' : '#fdfbc1', rail * d, rail * d, 0.52, 0.65)
      const turn = bendAt(race, s)
      if (Math.abs(turn) > 0.00048 && Math.sign(turn) !== d && j % 3 === 0 && s > p.s - 2) {
        // Reflective arrows on the outside of a bend telegraph drift windows.
        const x = d * 7.42,
          step = -d * 0.68
        face('#190b34', near(x - step, 0.93), near(x + step, 0.93), near(x + step, 2.52), near(x - step, 2.52))
        face(
          '#ffcf50',
          near(x - step * 0.83, 1.06),
          near(x + step * 0.8, 1.73),
          near(x - step * 0.83, 2.41),
          near(x - step * 0.83, 2.04),
          near(x, 1.73),
          near(x - step * 0.83, 1.44)
        )
      } else if (!tunnel && j % 2 === 0) {
        face('#211138', near(6.7 * d, 0.72), near(6.99 * d, 0.72), near(6.99 * d, 1.42), near(6.7 * d, 1.42))
        face('#f9ffb6', near(6.7 * d, 1.03), near(6.99 * d, 1.03), near(6.99 * d, 1.34), near(6.7 * d, 1.34))
      }
    }
    if (j % 81 === 19 && s < finish - 35 && s > p.s - 4) checkpoint(near, false)
    if (finish >= s && finish < s + 5) {
      const m = model(finish)
      for (let row = -2; row < 2; row++)
        for (let col = -8; col < 8; col++) {
          const x = col * 0.79,
            z = row * 0.79
          face(
            (row + col) % 2 ? '#ffebc5' : '#130920',
            m(x, 0.037, z),
            m(x + 0.79, 0.037, z),
            m(x + 0.79, 0.037, z + 0.79),
            m(x, 0.037, z + 0.79)
          )
        }
      checkpoint(m, true)
    }
    for (const fork of forks) {
      const d = s - fork.entry
      const sign = fork.sign
      if (d >= 0 && d < 90) {
        strip('#21baf8', -1.6 * sign, -6 * sign, 0.048)
        strip('#c1fffb', -2 * sign, -2.36 * sign, 0.07)
        strip('#c1fffb', -5.1 * sign, -5.43 * sign, 0.07)
        if (d < lip) {
          strip('#461033', -1.6, 1.6, 0.02)
          for (const side of [-1, 1]) {
            strip('#fa3565', side * 1.52, side * 1.62, 0.043)
            const a = (x: number, z: number) => near(x * side, 0.052, z)
            face('#ff578e', a(0.04, 0.04), a(1.46, 1.68), a(1.46, 2.38), a(0.04, 0.74))
            face('#ffbe96', a(0.04, 1.13), a(1.46, 2.77), a(1.46, 3.04), a(0.04, 1.4))
          }
          const y = d * grade
          const ramp = (a: number, b: number, tone: string) => {
            const x = a * sign,
              z = b * sign
            face(tone, near(x, y), near(z, y), far(z, y + 5 * grade), far(x, y + 5 * grade))
          }
          ramp(1.7, 6, '#562e52')
          ramp(1.7, 2.1, '#ffb747')
          ramp(5.5, 6, '#ffb747')
          face('#fffce3', near(2 * sign, y + 0.02), far(3.84 * sign, y + 0.47), near(5.69 * sign, y + 0.02))
        }
      }
      if (d <= target && d + 5 > target) {
        const ring = model(fork.entry + target, -sign * centre * halfWidth)
        const [u, v, k] = project(ring(0, 4.97))
        if (k > 0) {
          c.beginPath()
          c.arc(u, v, k * 2.39, 0, Math.PI * 2)
          c.strokeStyle = '#ffcb53'
          c.lineWidth = k * 0.4
          c.stroke()
        }
      }
    }
    for (const gate of visible) {
      if (forks.some((f) => f.entry === gate.s)) continue
      const front = gate.s - (gate.type === 'pad' ? 2.8 : 0)
      if (front < s || front >= s + 5) continue
      const m = model(gate.s, gate.x * halfWidth)
      if (gate.type === 'pad') {
        face('#119ea5', m(-1.45, 0.04, -2.8), m(1.45, 0.04, -2.8), m(1.45, 0.04, 3), m(-1.45, 0.04, 3))
        for (let i = -2; i < 3; i += 2) {
          face(
            '#78fff9',
            m(-1.35, 0.08, i - 0.5),
            m(0, 0.08, i + 0.58),
            m(1.35, 0.08, i - 0.5),
            m(1.35, 0.08, i + 0.25),
            m(0, 0.08, i + 1.22),
            m(-1.35, 0.08, i + 0.25)
          )
        }
      } else {
        // Cut the scan lines at the same transponder tick as the WebGL
        // gate. A replay seek and the other local views use this clock too.
        let age = 30,
          origin = 0,
          pressure = 0
        for (const q of race.cars) {
          if (race.relay?.crew[q.id]?.docked) continue
          const hit = q.field
          if (hit && hit.s === gate.s && hit.x === gate.x && t >= hit.tick && t - hit.tick < age) {
            age = t - hit.tick
            origin = halfWidth * ((hit.impact ?? gate.x) - gate.x)
          }
          const dist = gate.s - q.s
          if (dist >= 0 && dist < 5 && Math.abs(q.x - gate.x) < 0.36) pressure = Math.max(pressure, 1 - dist / 5)
        }
        face('#ff3656', m(-1.65, 0.03, -0.21), m(1.65, 0.03, -0.21), m(1.65, 0.03, 0.21), m(-1.65, 0.03, 0.21))
        const old = c.globalAlpha
        c.globalAlpha = old * Math.max(0.06, Math.min(1, (age - 4) / 16)) * (1 - pressure * 0.71)
        face('#e61f57b9', m(-1.66, 0.018), m(1.66, 0.018), m(1.66, 1.6), m(-1.66, 1.6))
        for (let i = 0; i < 10; i++) {
          const y = i * 0.157,
            y2 = y + 0.041
          const offset = reduced ? 0 : pressure * 0.135 * Math.cos(i * 2.7 - t * 0.26)
          face('#ff7b82', m(-1.66, y), m(1.66, y + offset), m(1.66, y2 + offset), m(-1.66, y2))
        }
        for (const side of [-1, 1]) {
          const v = (x: number, y: number) => m(x * side, y)
          face('#fff3bc', v(0.72, 0.1), v(1, 0.1), v(1.39, 0.8), v(1, 1.5), v(0.72, 1.5), v(1.1, 0.8))
          face('#ffeed7', v(-0.43, 0.31), v(-0.22, 0.31), v(0.43, 1.29), v(0.22, 1.29))
        }
        c.globalAlpha = old
        if (!reduced && age < 19) {
          for (let i = 0; i < 12; i++) {
            const spark = (dt: number) =>
              m(
                origin + Math.cos(i * 4.62) * dt * 0.227,
                0.42 + (0.16 + i * 0.011) * dt - 0.011 * dt * dt,
                0.074 * dt * ((i % 3) + 1)
              )
            const a = spark(age)
            face(i % 2 ? '#ff8551' : '#fff4bf', a, [a[0] + 0.046, a[1] + 0.035, a[2]], spark(age - 1.8))
          }
        }
      }
    }
    if (ghost && ghost.s > p.s + 4 && ghost.s - 3 >= s && ghost.s - 3 < s + 5) {
      const old = c.globalAlpha
      c.globalAlpha = old * 0.27
      coupe(chassis(model(ghost.s, ghost.x * halfWidth, carAngle(ghost), ghost.flight), ghost.pitch), face, p, t)
      c.globalAlpha = old
    }
    for (const o of vehicles) {
      // Emit each model after the ground beneath its tail and exhaust.
      if (o.s - 3 < s || o.s - 3 >= s + 5) continue
      const m = chassis(model(o.s, o.x * halfWidth, carAngle(o), o.flight), o.pitch)
      coupe(m, face, o, t)
      if (o === p) {
        for (const d of [-1, 1]) {
          const [x, y, k] = project(m(d * 0.85, 0.71, -1))
          halo(c, x, y, k * 0.66, '#ff2d559e')
        }
      }
    }
    far = near
  }
  c.globalAlpha = 1

  if (race.relay) {
    const at = (s: number, across: number, h = 0) => {
      const [x, y, z] = project(model(s, across * halfWidth, 0, h)(0, 1.94))
      return { x, y, k: s > p.s - 4 && s < p.s + 108 ? Math.max(0.32, Math.min(1.1, z * 0.043)) : 0 }
    }
    tapeFlight(c, race, (o) => at(o.s, o.x, o.flight), at)
  }
}
