import { disk, grad, halo, line, poly, type Ctx } from './race-art'
import { paint } from './race-photo'
import type { Driver } from './races'
import { pilot } from './race-dock-bike-suit'
import { raster, enamel, type Plate } from './race-dock-bike-ink'
import { axle, radius } from './race-dock-bike-pose'

const ink = '#0b0924',
  chrome = '#fff7dc'

function wheel(id: number, color: string, plate: Plate) {
  const tyre = plate(-14, -14, 28, 28, (c) => {
    disk(c, 0, 0, radius, ink)
    disk(c, 0, 0, radius - 1, grad(c, -12, 12, '#c4d2e9', '#3b4164', '#131125', '#34223c', '#110d26'))
    disk(c, 0, 0, radius - 2, ink)
    disk(c, 0, 0, radius - 3, grad(c, -10, 10, color, '#553770', color))
    disk(c, 0, 0, radius - 4.5, ink)
    c.strokeStyle = chrome
    c.lineWidth = 0.7
    c.beginPath()
    c.arc(0, 0, 9.1, -1.45, -0.11)
    c.stroke()
  })
  const disc = plate(-10, -10, 20, 20, (c) => {
    const spoke = enamel(c)
    if (id === 1) {
      disk(c, 0, 0, 7.55, '#875568')
      disk(c, 0, 0, 6.1, '#26182e')
      for (let k = 0; k < 6; k++) {
        c.rotate(Math.PI / 3)
        spoke('M1 -7 L4 -6 L2 -2 L-.5 -3Z', '#ffa352')
        disk(c, 0, -8.8, 0.72, chrome)
      }
    } else {
      const n = id === 0 ? 3 : 5
      for (let k = 0; k < n; k++) {
        c.rotate((2 * Math.PI) / n)
        spoke(id === 0 ? 'M-4 -7 H1 L2 -1 L-.6 0Z' : 'M-1 -8 H2 L0 -1 L-2 0Z', '#71639c')
        line(c, '#d5d9ff', 0.7, -1, 0, id === 0 ? -3 : -1, -7)
        line(c, chrome, 0.66, 3, -8.5, 4, -8)
      }
    }
    disk(c, 0, 0, 4.7, '#1a1532')
    disk(c, 0, 0, 3.9, '#8e98bd')
    disk(c, 0, 0, 3.1, ink)
    disk(c, 0, 0, 1.85, color)
  })
  return (c: Ctx, x: number, t: number) => {
    c.save()
    c.translate(x, -radius)
    tyre(c)
    c.rotate(t)
    disc(c)
    c.restore()
  }
}

// The seat, bearings and grip have common hard points. Vega rides
// a long streamlined machine, Ruslan a touring bike with a battery
// rack, and Kira a little messenger bike with a split tail.
function body(id: number, color: string, plate: Plate) {
  return plate(-52, -42, 102, 40, (c) => {
    const coat = enamel(c)
    const pearl = grad(c, -37, -12, '#fffbd8', '#fff6f2', '#d4cafa', '#6a5d91', '#28203f')
    const shell = grad(c, -35, -9, '#fffabd', color, color, '#624485', '#261e4e')
    const casing = grad(c, -32, -8, '#9887bd', '#464369', '#2b2650', '#171330')
    const brass = grad(c, -30, -14, '#fff0b4', '#fea14d', '#923838')
    // Seat, top tube and battery housing.
    coat('M-31 -31 L-11 -28 Q-7 -28 1 -32 Q9 -36 17 -30 L21 -22 L13 -8 H-14 L-16 -18Z', casing, 3)
    coat('M-18 -24 L-11 -28 Q-7 -28 1 -32 Q9 -36 17 -30 L4 -28 L-7 -19Z', shell)
    coat('M-25 -30 L-7 -28 L-11 -25 L-22 -26Z', ink)
    coat('M-17 -19 H8 L13 -9 L-13 -8Z', ink)
    line(c, '#cb8dc0', 1.2, -16, -10, -5, -10, 8, -15)
    line(c, color, 1.5, -13, -7.6, 13, -7.6, 17, -12)
    // Short clip-on handlebar behind the rider's knuckles.
    line(c, ink, 3.8, 16, -29.5, 24, -28)
    line(c, chrome, 1.22, 19, -30, 24, -28.8, 26, -26.7)
    line(c, '#ff7b43', 1.05, 22.7, -29.3, 22, -25.8)
    // Windshield in front of the bars.
    coat('M21 -27 L25 -37 Q34 -34 39 -25Z', grad(c, -36, -25, '#7ecff2', '#51295d', '#141829'), 2.5)
    coat('M25 -37 Q33 -34 38 -27 L30 -33Z', chrome)
    line(c, '#d49ddb', 1.05, 23, -32, 26, -35, 33, -29)
    if (id === 0) {
      coat('M-48 -35 Q-35 -36 -14 -29 L-16 -23 L-28 -25Z', pearl, 2.7)
      coat('M-46 -33 L-30 -31 L-16 -25 L-31 -27Z', color)
      coat('M-25 -29 L-13 -26 L-17 -24 L-30 -27Z', '#513d84')
      coat('M-9 -14 C10 -13 13 -32 24 -32 C37 -31 43 -22 47 -20 Q33 -21 25 -22 Q19 -21 14 -9 L-6 -8Z', shell, 2.7)
      coat('M2 -15 Q10 -17 17 -27 L23 -31 Q15 -17 9 -15Z', chrome)
      coat('M12 -11 L23 -25 L35 -23 L25 -23 Q18 -16 14 -10Z', '#194362')
      coat('M21 -29 Q33 -33 42 -23 L35 -25 L27 -25Z', pearl)
      coat('M28 -27 L31 -29 L43 -22 L30 -24Z', '#e51a50')
      for (let i = 0; i < 3; i++) line(c, ink, 1.22, 7 + i * 3, -14, 10 + i * 3, -17)
    } else if (id === 1) {
      // Vented twin-cell pack with the last bus livery.
      coat('M-48 -36 H-25 L-18 -28 L-22 -24 H-48Z', casing, 3)
      coat('M-48 -36 H-25 L-22 -32 H-47Z', shell)
      coat('M-47 -31 H-25 L-22 -27 H-47Z', ink)
      for (let i = 0; i < 5; i++) line(c, brass, 1.8, -44 + i * 3, -30, -43 + i * 3, -27)
      line(c, chrome, 1, -43, -36, -28, -36)
      coat('M-5 -16 H13 L23 -31 H35 L44 -26 L45 -20 L41 -20 L33 -24 H24 L16 -8 H-6Z', brass, 3)
      coat('M4 -20 L20 -32 L37 -31 L29 -26 H23 L15 -13 H4Z', shell, 1.6)
      coat('M3 -18 L21 -29 L16 -19 L14 -15Z', ink)
      for (let i = 0; i < 3; i++) line(c, '#987490', 1.2, 6 + i * 3, -17, 9 + i * 3, -21)
      line(c, chrome, 1.3, 26, -27, 35, -27, 39, -25)
      line(c, ink, 2.1, -4, -9, 12, -9, 16, -11)
      line(c, chrome, 1.1, -5, -8.6, 12, -8.6)
    } else {
      coat('M-46 -33 Q-31 -28 -22 -31 L-11 -28 L-18 -22 L-36 -25Z', shell, 3)
      coat('M-49 -38 L-21 -32 L-17 -28 L-34 -30Z', pearl, 2)
      coat('M-42 -35 L-27 -32 L-23 -30 L-35 -32Z', '#ff1468')
      coat('M-9 -13 L10 -18 L19 -32 Q35 -35 43 -22 Q33 -23 26 -22 L14 -8 H-6Z', pearl, 2.8)
      coat('M0 -13 L16 -21 L19 -29 L25 -30 L16 -13 L10 -9 H-3Z', shell)
      coat('M14 -9 L27 -28 L38 -25 L30 -24Z', '#ff2967')
      coat('M15 -29 L28 -33 L22 -28 L9 -24Z', color, 1.4)
      coat('M12 -19 L20 -24 L16 -17 L7 -13Z', ink)
      line(c, chrome, 1.4, 16, -9, 20, -14)
    }
    const rear = id === 1 ? -48 : -43
    line(c, '#ff275c', 3, rear, -29, rear + 6, -29)
    line(c, '#ffdcc0', 1, rear, -29.6, rear + 5, -29.6)
    line(c, ink, 1.8, 29, -26, 41, -23)
    line(c, '#fff9c1', 2.2, 35, -25, 41, -23)
    line(c, color, 0.9, 40, -22, 43, -21)
  })
}

function assembly(id: number, color: string, plate: Plate) {
  const spin = wheel(id, color, plate)
  const shell = body(id, color, plate)
  const rider = pilot(id, color, plate)
  const fenders = plate(-47, -31, 93, 28, (c) => {
    const trim = enamel(c)
    trim('M18 -19 Q29 -35 43 -17 Q30 -27 18 -16Z', color, 1.65)
    trim('M24 -24 Q29 -28 38 -22 L30 -24Z', chrome)
    line(c, ink, 4.5, -29, -12, -11, -16)
    line(c, '#8472a0', 2.5, -29, -12, -11, -16)
    line(c, '#dacfe7', 0.72, -29, -13, -12, -17)
    disk(c, -30, -12, 2.5, ink)
    disk(c, -30, -12, 1.4, color)
    trim(
      'M-36 -25 L-28 -26 L-10 -18 L-12 -15 L-29 -18 L-36 -22Z',
      grad(c, -26, -16, '#ffefe0', '#80628b', '#362643', '#614870'),
      2.25
    )
    trim('M-33 -23 L-27 -25 L-14 -18 L-28 -20Z', color)
    line(c, '#ffd3b6', 0.8, -33, -23, -29, -25, -18, -21)
  })
  return { spin, shell, fenders, rider }
}

const sheets = new Map<number, ReturnType<typeof assembly>>()

export function motorbike(c: Ctx, p: Driver, t: number, speed: number, rim: number) {
  const id = p.chassis % 3
  const color = paint(p)
  // Rasterise each part once close to its displayed size. Bilinear
  // sampling then keeps small joints clean without a costly filter on
  // every limb, every frame, in each of the split-screen cameras.
  const { a, b } = c.getTransform()
  const density = Math.min(4, Math.max(1, Math.round(Math.hypot(a, b) * 1.5)))
  const key = (3 * p.id + id) * 4 + density
  let plates = sheets.get(key)
  if (!plates) {
    plates = assembly(id, color, raster(density))
    sheets.set(key, plates)
  }
  const { spin, shell, fenders, rider } = plates
  const elapsed = t - (p.landedAt ?? -100)
  const settling =
    elapsed >= 0 && elapsed < 15 && !p.jump ? Math.sin((Math.PI * (elapsed + 1)) / 7) * Math.exp(-elapsed * 0.18) : 0
  const jolt = p.hit > 23 ? Math.sin((43 - p.hit) * 0.42) * Math.exp((p.hit - 42) * 0.12) : 0
  const shock = settling * 4.6 + jolt * 2.3
  const pitch = settling * 0.028 + jolt * 0.044
  const vibration = Math.sin(p.s * 0.31 + t * 0.035) * 0.24
  const rise = shock + vibration + (p.duck ? 1.2 : 0)
  c.save()
  c.imageSmoothingEnabled = true
  c.imageSmoothingQuality = 'low'
  c.lineJoin = c.lineCap = 'round'
  if (rim > 0) {
    c.save()
    c.globalAlpha *= rim * 0.86
    c.strokeStyle = color
    c.lineWidth = 1.25
    for (const x of [-axle, axle]) {
      c.beginPath()
      c.arc(x, -radius, radius + 0.52, 1.95, Math.PI * 2 + 1.19)
      c.stroke()
    }
    c.restore()
  }
  // The tyres and mudguards follow the road, only the sprung mass bobs.
  for (const x of [-axle, axle]) spin(c, x, (p.s * speed) / radius)
  fenders(c)
  for (const x of [-axle, axle]) {
    const front = x > 0
    const target = front ? 20 : -16
    const y = rise + pitch * target - (front ? 30 : 24)
    line(c, ink, 5, x, -12.5, target, y)
    line(c, front ? '#ffb05b' : '#8c6c94', 2.4, x, -12.5, target, y)
    line(c, chrome, 0.76, x + 1, -12.5, target + 1, y)
    disk(c, x, -12.5, 2.4, ink)
    disk(c, x, -12.5, 1.3, color)
  }
  c.translate(0, rise)
  c.rotate(pitch)
  if (!p.jump && !p.flip) {
    const beam = c.createLinearGradient(36, -23, 112, -21)
    beam.addColorStop(0, '#fffcaca8')
    beam.addColorStop(0.42, '#fff1b02e')
    beam.addColorStop(1, '#fff1b000')
    poly(c, beam, 37, -25, 112, -28, 111, -4, 40, -22)
  }
  if (rim > 0) {
    c.save()
    c.globalAlpha *= rim
    line(c, color, 1.4, -49, id === 2 ? -39 : -36, -34, id === 0 ? -35 : -37, -20, -30)
    line(c, color, 1.4, 24, -38, 32, -35, 44, -25)
    c.restore()
  }
  shell(c)
  rider(c, p, t, settling, jolt, rim)
  halo(c, 39, -24, 10, '#fff4b3a0')
  halo(c, id === 1 ? -48 : -43, -29, 9, '#ff2765a7')
  c.restore()
}
