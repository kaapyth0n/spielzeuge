import * as T from 'three'
import { aqua, Batch, dark, edge, gold, ink, iron, pink, sides, white, type Vec } from './architecture-mesh'
import { carShell, wheel } from './port-cars'
import { walkPrint } from './port-walk-paint'
import { walkMarks } from './port-walk-spots'
import { bit, type Tide } from './tide'
import { walkCount, walkNotes } from './walk-phrase'
import { model } from './traffic'
import { contact } from './port-light'
import type { Take } from './port-stage'

type Act = (clock: number, hand: number, strength: number, beat: number) => void
type Dressing = { root: T.Group; batch: Batch; answer: number; reduced: boolean }
const enamel = 0x166877,
  pearl = 0xffdeb0,
  rose = 0x9e244f,
  brass = 0xb76648,
  mint = 0x7bffe5

function print(root: T.Group, id: number, answer: number, x: number, y: number, z: number, w: number, h: number) {
  const map = new T.CanvasTexture(walkPrint(id, answer))
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const page = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, transparent: !id, depthWrite: !!id })
  )
  page.position.set(x, y, z)
  if (!id) page.rotation.x = -Math.PI / 2
  root.add(page)
  return page
}

function falloff() {
  const texels = new Uint8Array(64 * 64 * 4)
  for (let i = 0; i < 4096; i++) {
    const d = (((i % 64) - 31.5) ** 2 + (Math.floor(i / 64) - 31.5) ** 2) / 1024
    texels.fill(255, i * 4, i * 4 + 3)
    texels[i * 4 + 3] = (255 * Math.max(0, 1 - d) ** 3) / (1 + d * 19)
  }
  const map = new T.DataTexture(texels, 64, 64)
  map.minFilter = map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}
function flare(root: T.Object3D, map: T.Texture, x: number, y: number, z: number, w: number, h: number, color: number) {
  const haze = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({
      map,
      color,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
  )
  haze.position.set(x, y, z)
  root.add(haze)
  return haze
}

// The broken waterfront is outside the navigation mesh. Both piers overlap
// the lip by a board so tides and street reflections cannot open a seam.
function pier(b: Batch, x: number, z: number, width: number, depth: number) {
  b.box(x, -0.12, z, width, 0.14, depth, ink)
  const count = Math.round(width * 3)
  for (let i = 0; i < count; i++) {
    const at = x - width * 0.5 + (width * (i + 0.5)) / count
    b.box(at, 0.009, z, width / count - 0.017, 0.042, depth, i % 3 === 0 ? 0x493048 : 0x34263c)
    for (const f of sides) b.top(at, 0.053, z + f * (depth * 0.5 - 0.12), 0.038, 0.039, brass)
  }
  for (const d of sides) {
    const end = x + d * (width * 0.5 - 0.1)
    b.box(end, 0.04, z, 0.13, 0.074, depth, iron)
    b.box(end, 0.114, z, 0.042, 0.012, depth * 0.92, d < 0 ? pink : aqua)
    for (const f of sides) {
      const at = z + f * (depth * 0.5 - 0.1)
      b.drum(end, -0.08, at, 0.123, 0.46, dark)
      b.drum(end, 0.31, at, 0.127, 0.042, gold)
      b.drum(end, 0.38, at, 0.139, 0.049, iron)
    }
  }
}

function salt({ root, batch: b, answer }: Dressing, texture: T.Texture, halo: T.Texture): Act {
  print(root, 0, answer, 0, 0.021, 0, 4.27, 3.34)
  pier(b, 2.74, -3.18, 5.85, 3.47)
  const car = new T.Mesh(carShell(0), new T.MeshBasicMaterial({ vertexColors: true, map: texture, side: T.DoubleSide }))
  car.rotation.y = -1.19
  car.position.set(2.74, 0.058, -3.18)
  const wheels = new Batch()
  for (const d of sides) for (const f of sides) wheel(wheels, d * 0.825, 0.342, f * 1.365, 0.343, 0.122, gold, 12)
  const shade = contact(3.1, 5.2)
  shade.position.y = 0.007
  car.add(model(wheels), shade)
  root.add(car)
  const lamps = sides.map((s) => flare(car, halo, 0.59 * s, 0.53, 2.157, 1.72, 0.79, 0x9ddaff))
  const trail = sides.map((s) => {
    const ray = flare(root, halo, s * 0.48, 0.036, 0.17, 1.42, 1.11, s > 0 ? pink : mint)
    ray.rotation.x = -Math.PI / 2
    return ray
  })
  return (_, hand, pulse, beat) => {
    for (let i = 0; i < 2; i++) {
      lamps[i].material.opacity = 0.61 + (i === hand ? pulse : 0)
      trail[i].position.z = 0.97 - 0.64 * Math.max(0, beat)
      trail[i].material.opacity = i === hand ? pulse * 1.19 : 0
    }
  }
}

function terminus({ root, batch: b, answer, reduced }: Dressing): Act {
  // A tram stop backplate strapped to the existing post at the crossing.
  b.box(0, 0.99, -0.112, 0.71, 1.48, 0.25, ink)
  b.box(0, 1.02, -0.023, 0.683, 1.37, 0.141, enamel)
  b.box(0, 2.365, 0.024, 0.83, 0.072, 0.32, brass)
  b.front(0, 2.365, 0.19, 0.72, 0.032, pearl)
  for (const f of sides) {
    b.box(f * 0.32, 1.04, 0.054, 0.027, 1.31, 0.05, brass)
    for (const y of [1.09, 1.69, 2.29]) b.front(f * 0.31, y, 0.084, 0.026, 0.026, pearl)
  }
  print(root, 1, answer, 0, 2.056, 0.057, 0.523, 0.541)
  const levers: ReturnType<typeof model>[] = []
  for (const f of answer === 1 ? [0] : sides) {
    const x = f * 0.152
    b.box(x, 1.167, 0.072, 0.253, 0.592, 0.124, dark)
    b.box(x, 1.213, 0.136, 0.22, 0.493, 0.051, f === -1 ? enamel : rose)
    b.front(x, 1.368, 0.167, 0.202, 0.071, ink)
    b.front(x, 1.389, 0.169, 0.162, 0.016, f < 0 ? mint : gold)
    if (answer >= 0) {
      b.front(x, 1.122, 0.192, 0.136, 0.288, pearl)
      for (let i = 0; i < 5; i++) b.front(x + (i % 2 ? 1 : -1) * 0.032, 1.154 + i * 0.046, 0.195, 0.024, 0.023, ink)
    }
    const key = new Batch()
    key.box(0, 0, 0, 0.173, 0.126, 0.071, brass)
    key.box(0, 0.061, 0.011, 0.19, 0.072, 0.082, f < 0 ? mint : gold)
    key.front(0, 0.018, 0.037, 0.111, 0.022, pearl)
    const handle = model(key)
    handle.position.set(x, 1.51, 0.179)
    root.add(handle)
    levers.push(handle)
  }
  if (answer === 1) {
    // A brass doorbell and its pull wire replace the second lever.
    b.beam([0.233, 1.17, 0.139], [0.233, 1.63, 0.139], 0.011, pearl)
    for (let i = 0; i < 5; i++) b.drum(0.233, 1.48 + i * 0.031, 0.159, 0.098 - i * 0.012, 0.03, i === 0 ? pearl : gold)
    b.drum(0.233, 1.429, 0.159, 0.031, 0.044, brass)
  }
  return (_, hand, pulse) => {
    for (const [i, lever] of levers.entries()) {
      const amount = levers.length === 1 || hand === i ? pulse : 0
      lever.position.y = 1.51 - (reduced ? 0 : 0.096 * amount)
      lever.material.color.setScalar(1 + amount)
    }
  }
}

function poster({ root, batch: b, answer, reduced }: Dressing, halo: T.Texture): Act {
  b.box(0, 0.624, -0.24, 1.69, 2.098, 0.29, ink)
  b.box(0, 0.677, -0.108, 1.588, 2, 0.132, iron)
  b.box(0, 2.566, -0.017, 1.71, 0.137, 0.279, rose)
  b.front(0, 2.594, 0.125, 1.53, 0.061, pearl)
  const page = print(root, 2, answer, 0, 1.637, 0.005, 1.28, 1.63)
  page.rotation.z = -0.037
  for (const d of sides) {
    b.box(d * 0.766, 0.749, -0.029, 0.055, 1.781, 0.059, d > 0 ? pink : mint)
    for (const f of sides) {
      b.front(d * 0.536, 1.59 + f * 0.769, 0.017, 0.154, 0.069, 0xf9c585)
      b.front(d * 0.531, 1.607 + f * 0.769, 0.018, 0.068, 0.034, 0xe18461)
    }
  }
  if (answer === 0) {
    // Faded first steps under the chalk, with one overlapping toe at the turn.
    for (let i = 0; i < 3; i++)
      for (const f of sides) {
        const x = (i - 1) * 0.59 + 0.09 * f,
          z = 1.37 + f * (0.49 - i * 0.19)
        for (const offset of [0, 0.026]) {
          const tint = offset ? iron : f > 0 ? mint : pearl
          b.top(x + offset, 0.021 - offset * 0.32, z, 0.164, 0.106, tint)
          b.top(x - 0.156 + offset, 0.021 - offset * 0.32, z, 0.068, 0.09, tint)
        }
      }
  }
  // The instruction sheet and morning bill are lit by the same two footlights.
  const beams = sides.map((d) => flare(root, halo, d * 0.44, 0.88, 0.031, 1.87, 2.45, d > 0 ? pink : aqua))
  return (_, hand, pulse) => {
    page.rotation.z = -0.037 + (reduced ? 0 : (hand ? 0.03 : -0.03) * pulse)
    for (let i = 0; i < 2; i++) beams[i].material.opacity = 0.16 + (i === hand ? 0.73 * pulse : 0)
  }
}

function lantern({ root, batch: b, answer }: Dressing, halo: T.Texture): Act {
  // Clamp it over the bench arm, clear of the pontoon launch between the two blue posts.
  b.drum(0, 0.547, 0, 0.184, 0.396, dark)
  for (const y of [0.611, 0.913, 1.241, 1.794]) b.drum(0, y, 0, 0.193, 0.061, brass)
  b.drum(0, 0.962, 0, 0.131, 0.28, enamel)
  b.drum(0, 1.2, 0, 0.266, 0.101, iron)
  for (let i = 0; i < 5; i++) b.drum(0, 1.811 + i * 0.054, 0, 0.281 - 0.047 * i, 0.054, i === 0 ? pearl : rose)
  for (const d of sides) {
    b.beam([d * 0.283, 1.367, 0], [d * 0.217, 2.139, 0], 0.023, brass, 8)
    b.beam([d * 0.217, 2.139, 0], [0, 2.218, 0], 0.021, brass)
    for (const f of sides) b.drum(d * 0.176, 1.304, f * 0.141, 0.019, 0.504, dark, 6)
  }
  for (let i = 0; i < 7; i++) b.drum(0, 1.327 + i * 0.071, 0, 0.218, 0.014, brass)
  const fresnel = new Batch()
  for (let i = 0; i < 7; i++) fresnel.drum(0, 1.305 + i * 0.071, 0, 0.204, 0.076, i % 2 ? pearl : white)
  const lens = model(fresnel)
  root.add(lens)
  const local = flare(root, halo, 0, 1.558, 0.265, 2.62, 2.62, answer === 0 ? aqua : 0xff9145)
  if (answer === 1) {
    // Flask ready for the following watch.
    b.drum(0.72, 0.547, 0, 0.102, 0.39, enamel)
    b.drum(0.72, 0.622, 0, 0.104, 0.037, gold)
    b.drum(0.72, 0.925, 0, 0.104, 0.049, edge)
    b.drum(0.72, 0.974, 0, 0.083, 0.117, rose)
    b.beam([0.812, 0.889, 0], [0.876, 0.889, 0], 0.018, pearl)
    b.beam([0.876, 0.889, 0], [0.876, 0.721, 0], 0.018, pearl)
    b.beam([0.876, 0.721, 0], [0.812, 0.721, 0], 0.018, pearl)
  }
  // Opposite the bench, beyond the far railing. Never cover a moving deck.
  b.drum(0, 0, -16.33, 0.091, 1.769, iron)
  b.drum(0, 1.679, -16.33, 0.196, 0.093, brass)
  const reply = flare(root, halo, 0, 1.96, -16.2, 3.98, 3.31, mint)
  const second = answer === 0 ? flare(root, halo, -1.23, 1.86, -16.14, 2.91, 2.42, 0xdafffb) : undefined
  return (_, hand, strength) => {
    const power = (answer === 1 ? 0.8 : 0.09) + strength * (hand ? 0.88 : 0.72)
    if (answer === 0) lens.material.color.setRGB(power * 0.19, power, power * 1.22)
    else lens.material.color.setRGB(power, power * 0.67, power * 0.29)
    local.material.opacity = power * 1.4
    reply.material.opacity = answer === 0 ? 0.3 + strength * 2.4 : 0.21
    if (second) second.material.opacity = 0.36 + strength * 1.8
  }
}

function swing({ root, batch: b, answer, reduced }: Dressing): Act {
  pier(b, 0, 0, 3.68, 2.62)
  const top = 2.91
  for (const d of sides) {
    const x = 1.12 * d
    for (const f of sides) {
      const z = f * 0.77
      b.beam([x, 0.065, z], [x, top, 0], 0.081, enamel, 8)
      b.drum(x, 0.064, z, 0.145, 0.112, brass)
      for (let i = 0; i < 4; i++) {
        const y = 0.211 + i * 0.104,
          at = (z * (top - y)) / (top - 0.065)
        b.beam([x, y, at], [x, y + 0.048, at - z * 0.016], 0.092, i === 3 ? pink : gold, 8)
      }
      b.beam([x, 2.46, z * 0.16], [x * 0.66, top, 0], 0.043, brass)
    }
    b.beam([x, 0.908, -0.543], [x, 0.908, 0.543], 0.042, rose)
    b.beam([x - 0.106, top, 0], [x + 0.106, top, 0], 0.121, gold, 8)
  }
  b.beam([-1.38, top, 0], [1.38, top, 0], 0.092, enamel, 8)
  const cart = answer === 1,
    seat = new Batch(),
    y = cart ? 0.498 - top : -2.17
  for (let i = 0; i < 4; i++) {
    seat.box(0, y, -0.197 + i * 0.13, 1.13, 0.081, 0.124, i % 2 ? 0xba4959 : 0xef725c)
  }
  for (const f of sides) {
    const x = f * 0.471
    b.beam([x - 0.061, top, 0], [x + 0.061, top, 0], 0.11, brass, 8)
    seat.box(x, y - 0.045, 0, 0.098, 0.131, 0.54, iron)
    seat.top(x, y + 0.091, 0, 0.041, 0.39, pearl)
    if (!cart) {
      seat.beam([x, y + 0.033, 0], [x, 0, 0], 0.017, edge, 6)
      for (let i = 0; i < 19; i++) {
        const h = -0.119 - i * 0.107
        seat.beam([x - 0.021, h, 0], [x + 0.021, h + 0.049, 0], 0.013, gold)
        seat.beam([x + 0.021, h + 0.049, 0], [x - 0.021, h + 0.103, 0], 0.014, edge)
      }
    }
  }
  if (cart) {
    b.box(0, 0.303, 0, 1.578, 0.15, 0.886, rose)
    b.box(0, 0.343, 0, 1.613, 0.05, 0.908, gold)
    for (const f of sides) {
      for (const d of sides) {
        const x = 0.538 * d,
          z = 0.413 * f
        b.beam([x, 0.215, z - 0.044], [x, 0.215, z + 0.044], 0.174, ink, 12)
        b.beam([x, 0.215, z - 0.056], [x, 0.215, z + 0.056], 0.091, brass, 12)
        b.front(x, 0.191, z + 0.062, 0.039, 0.052, gold)
        b.box(d * 0.33, 0.44, 0.269 * f, 0.046, 0.161, 0.022, mint)
      }
      b.beam([0.719, 0.387, 0.345 * f], [1.397, 1.034, 0.345 * f], 0.037, brass)
      b.box(f * 0.33, 0.593, 0, 0.05, 0.018, 0.565, mint)
    }
    b.beam([1.397, 1.034, -0.387], [1.397, 1.034, 0.387], 0.061, rose, 8)
    for (const f of sides) {
      // Two grooves cross the join between the timber pier and the old quay.
      b.top(f * 0.538, 0.054, 0.84, 0.074, 0.919, ink)
      for (let i = 0; i < 25; i++) {
        const z = 1.38 + i * 0.172,
          x = f * 0.538 + (i > 12 ? ((i - 12) / 10) ** 2 : 0)
        b.top(x, 0.023, z, 0.068, 0.143, i % 3 ? 0x22172c : iron)
        b.top(x - 0.043, 0.023, z, 0.011, 0.157, brass)
      }
    }
    b.top(0.927, 0.026, 4.825, 0.447, 0.047, gold)
  }
  const hanging = model(seat)
  hanging.position.y = top
  const shade = contact(2.14, 1.15, 0.85)
  shade.position.y = 0.06
  root.add(hanging, shade)
  return (t, hand, pulse) => {
    const angle =
      reduced || cart ? 0 : (0.055 + (!hand ? 0.24 * pulse : 0)) * (hand ? 1 - pulse : 1) * Math.sin(t * 2.12)
    hanging.rotation.x = angle
    shade.position.z = y * Math.sin(angle)
    hanging.material.color.setScalar(1 + pulse * 0.45)
  }
}

function radio({ root, batch: b, answer, reduced }: Dressing): Act {
  // The recorder is clamped to the handrail between the two palms.
  b.box(0, 0.844, 0, 1.78, 0.862, 0.304, ink)
  b.box(0, 0.934, 0.021, 1.744, 0.734, 0.327, 0x3e3859)
  b.box(0, 1.677, 0, 1.82, 0.058, 0.317, rose)
  b.front(0, 1.69, 0.16, 1.72, 0.022, pink)
  for (const d of sides) {
    b.box(d * 0.701, 0.742, 0, 0.118, 0.176, 0.281, brass)
    b.box(d * 0.569, 1.713, 0, 0.061, 0.185, 0.13, iron)
    b.box(d * 0.48, 1.728, 0, 0.06, 0.162, 0.071, dark)
    for (let j = 0; j < 10; j++) b.front(d * 0.694, 0.983 + 0.067 * j, 0.187, 0.197, 0.038, ink)
    b.front(d * 0.693, 1.584, 0.189, 0.157, 0.021, d < 0 ? mint : gold)
  }
  b.beam([-0.56, 1.895, 0], [0.56, 1.895, 0], 0.066, iron, 8)
  b.beam([0.67, 1.713, 0], [1.12, 2.31, 0], 0.013, edge)
  b.drum(1.12, 2.295, 0, 0.028, 0.043, pink)
  print(root, 5, answer, 0, 1.437, 0.192, 0.983, 0.428)
  const reels = sides.map((d) => {
    const spool = new Batch()
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4
      spool.beam([0, 0, 0], [Math.cos(a) * 0.088, Math.sin(a) * 0.088, 0], 0.018, j % 2 ? gold : pearl)
    }
    spool.front(0, -0.026, 0.022, 0.043, 0.05, ink)
    const wheel = model(spool)
    wheel.position.set(d * 0.25, 1.082, 0.24)
    root.add(wheel)
    return wheel
  })
  b.box(0, 0.973, 0.206, 0.858, 0.233, 0.056, ink)
  for (let i = 0; i < 13; i++) b.front((i - 6) * 0.026, 1.057, 0.24, 0.013, 0.078, i % 3 ? pink : aqua)
  const wave =
    answer === 0
      ? new T.Mesh(
          new T.RingGeometry(0.978, 1, 48).rotateX(-Math.PI / 2),
          new T.MeshBasicMaterial({ transparent: true, depthWrite: false, color: mint, blending: T.AdditiveBlending })
        )
      : undefined
  if (wave) {
    wave.position.set(-0.91, 0.021, -1.23)
    root.add(wave)
  }
  return (t, hand, pulse) => {
    if (wave) {
      const phase = reduced ? 0.5 : (t * 1.46) % 1
      wave.scale.setScalar(0.29 + 0.81 * phase)
      wave.material.opacity = (1 - phase) * (0.6 + 0.4 * pulse)
    }
    for (const reel of reels) {
      reel.rotation.z = reduced ? 0 : (answer === 1 ? 1.6 : -0.4) * t + (hand ? 1 : -1) * pulse
      reel.material.color.setScalar(1 + pulse)
    }
  }
}

// Four indicator lenses on the prop retain the order even with motion reduced.
const indicators: Vec[] = [
  [0.085, 0.094, -1.405],
  [0.114, 1.032, 0.068],
  [0.235, 0.718, -0.018],
  [0.109, 1.236, 0.263],
  [0.215, 2.913, 0.099],
  [0.126, 1.817, 0.039],
]
function fixture(id: number, answer: number, texture: T.Texture, halo: T.Texture, reduced: boolean) {
  const q = walkMarks[id],
    root = new T.Group(),
    batch = new Batch()
  root.name = 'Walk ' + id
  root.position.set(q.x, 0, q.z)
  if (q.dir < 0) root.rotation.y = Math.PI
  const set = { root, batch, answer, reduced }
  const animate = [
    () => salt(set, texture, halo),
    () => terminus(set),
    () => poster(set, halo),
    () => lantern(set, halo),
    () => swing(set),
    () => radio(set),
  ][id]()
  const [pitch, y, z] = indicators[id],
    size = Math.min(0.158, pitch * 0.74)
  batch.box(0, y - 0.051, z - 0.041, pitch * 4.17, 0.098, 0.078, ink)
  const score = new T.InstancedMesh(new T.BoxGeometry(size, 0.047, 0.016), new T.MeshBasicMaterial(), 4)
  const matrix = new T.Matrix4(),
    color = new T.Color()
  for (let i = 0; i < 4; i++) score.setMatrixAt(i, matrix.makeTranslation((i - 1.5) * pitch, y, z))
  root.add(model(batch), score)
  function update(clock: number, notes: number, count: number, beat: number, age: number) {
    const high = beat >= 0 ? (notes >> beat) & 1 : 0
    const hold = id === 3 && high ? 0.72 : 0.29
    const pulse = beat < 0 ? 0 : Math.max(0, Math.min(1, age / 0.104, (hold + 0.35 - age) / 0.35))
    for (let i = 0; i < 4; i++) {
      const on = i < count
      const hue = on ? (notes & (1 << i) ? pink : mint) : iron
      score.setColorAt(i, color.setHex(hue).multiplyScalar(i === beat ? 1.2 + pulse * 2 : 0.69))
    }
    score.instanceColor!.needsUpdate = true
    animate(clock, high, pulse, beat)
  }
  function dispose() {
    root.removeFromParent()
    root.traverse((obj) => {
      if (obj instanceof T.Mesh) {
        if (obj instanceof T.InstancedMesh) obj.dispose()
        obj.geometry.dispose()
        const map = obj.material.map
        if (map && map !== texture && map !== halo) map.dispose()
        obj.material.dispose()
      }
    })
  }
  return { root, answer, update, dispose }
}
export function walkTraces(scene: T.Scene, reduced: boolean, texture: T.Texture) {
  const halo = falloff()
  const models: ReturnType<typeof fixture>[] = []
  function update({ p }: Tide, low: boolean, walk?: Take['walk']) {
    for (let id = 0; id < walkMarks.length; id++) {
      const q = walkMarks[id],
        r2 = (q.x - p.x) ** 2 + (q.z - p.z) ** 2
      const cue = walk?.id === id ? walk : undefined
      let prop = models[id]
      if (!cue && r2 > (low ? 26 : 39) ** 2) {
        if (prop) prop.root.visible = false
        continue
      }
      const done = bit(p.memories, id),
        answer = cue?.answer ?? (done ? Number(bit(p.answers, id)) : -1)
      if (!prop || prop.answer !== answer) {
        prop?.dispose()
        models[id] = prop = fixture(id, answer, texture, halo, reduced)
        scene.add(prop.root)
      }
      prop.root.visible = true
      // Repeat the saved phrase in the world as the player comes back, then let
      // it rest for a few seconds. During a scene the simulation clock is frozen.
      const cycle = p.clock % 8
      const beat = cue?.beat ?? (done && !reduced && r2 < 17 ** 2 && cycle < 3.68 ? Math.floor(cycle / 0.92) : -1)
      const age = cue?.age ?? cycle % 0.92
      const time = reduced ? 0 : p.clock + (cue && beat >= 0 ? age : 0)
      prop.update(time, cue?.notes ?? walkNotes(p, id), done ? 4 : walkCount(p, id), beat, age)
    }
  }
  return {
    update,
    dispose() {
      for (const prop of models) prop?.dispose()
      halo.dispose()
    },
  }
}
