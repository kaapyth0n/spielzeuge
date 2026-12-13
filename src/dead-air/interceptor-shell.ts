import { Color } from 'three'
import {
  Panels,
  type V,
  type Paint,
  sides,
  mix,
  curve,
  ink,
  metal,
  steel,
  chrome,
  carbon,
  glass,
  porcelain,
  glow,
} from './interceptor-mesh'

// Coordinates are metres, measured from the contact patch of the rear axle.
// The six cars have different greenhouses, axle spacings, overhangs,
// coachlines, headlight and exhaust mountings.
const drawings = [
  // front axle, nose, tail, front and rear glazing, roof start/end, height, roof half-width, shoulder
  [-2.64, 0.658, 0.894, -2.61, 0.26, -1.62, -0.69, 1.311, 0.738, 0.86],
  [-2.53, 0.75, 0.928, -2.36, 0.41, -1.48, -0.67, 1.419, 0.714, 0.884],
  [-2.71, 0.834, 0.873, -2.28, 0.085, -1.68, -0.46, 1.376, 0.797, 0.838],
  [-2.66, 0.609, 0.867, -2.895, 0.19, -1.624, -0.84, 1.278, 0.573, 0.891],
  [-2.68, 0.846, 0.969, -2.298, 0.48, -1.67, -0.165, 1.514, 0.82, 0.955],
  [-2.57, 0.626, 0.897, -2.763, 0.389, -1.492, -0.615, 1.236, 0.723, 0.846],
]
const accent = [0xff376e, 0x68f9fa, 0xff5727, 0xe3ccff, 0xffdb66, 0xb9ff55]
export const front = -3.494,
  rear = 0.896,
  axle = 0.367,
  arch = 0.439
type Station = { z: number; bottom: number }

export function blueprint(id: number, color: string, low: boolean) {
  const [wheel, nose, tail, wind, hatch, rake, back, height, top, belt] = drawings[id]
  const hue = new Color(color)
  const paint: Paint = [id === 5 ? 0x29233f : id === 3 ? 0x8c52fe : id === 4 ? 0xf45524 : hue.getHex(), 2]
  const dark: Paint = [id === 5 ? 0x111225 : hue.clone().multiplyScalar(0.36).getHex(), 2]
  const edge: Paint = [id === 5 ? 0x9bea42 : hue.clone().lerp(new Color(0xfff9f0), 0.34).getHex(), 2]
  const lamp = glow(hue.getHex())
  const flash = glow(accent[id])
  const round = id === 1 || id === 5,
    square = id === 2 || id === 4
  const stations: Station[] = []
  const add = (z: number, bottom = 0.152) => stations.push({ z, bottom })
  const n = low ? 12 : 20
  add(front)
  add(-3.42)
  add(-3.31)
  for (const a of [wheel, 0]) {
    add(a - 0.515)
    add(a - arch - 0.008)
    for (let j = 0; j <= n; j++) {
      const phase = (1 - j / n) * Math.PI
      add(a + Math.cos(phase) * arch, axle + Math.sin(phase) * arch)
    }
    add(a + arch + 0.008)
    add(a + 0.51)
    if (a < 0) for (let k = 1; k < 11; k++) add(mix(a + 0.51, -0.51, k / 11))
  }
  add(0.677)
  add(0.795)
  add(rear)
  const w1 = square ? 1.12 : round ? 1.07 : 1.04
  // Muscular hips with a drawn-in waist, and a narrow nose. A cubic ramp
  // keeps the transverse highlights continuous over each fender.
  function track(z: number) {
    const f = Math.min(Math.abs(z) / 0.99, Math.abs(z - wheel) / 0.93)
    return w1 + (1.166 - w1) * (1 - curve(f)) - 0.083 * curve((-z - 3.04) / 0.48) - 0.056 * curve((z - 0.57) / 0.336)
  }
  function topY(z: number) {
    const start = square ? -3.31 : -3.51
    const rearRise = curve((z + 0.96) / 1.78)
    return mix(mix(nose, belt, curve((z - start) / (-2.18 - start))), tail, rearRise)
  }
  function shoulder(z: number) {
    const dist = Math.min(Math.abs(z) / 0.908, Math.abs(z - wheel) / 0.766)
    const extra = (1 - curve(dist)) * (square ? 0.039 : round ? 0.105 : 0.084)
    const h = Math.max(mix(0.862, 0.965, 1 - curve(dist)) - 0.56 * curve(dist), topY(z) + extra - 0.026)
    return h
  }
  function crest(z: number, u: number) {
    return mix(topY(z), shoulder(z), u ** (round ? 2.45 : 4.7)) - 0.014 * Math.sin(Math.PI * u)
  }
  // u is measured from the centreline to the inner edge of the shoulder roll.
  function deck(z: number, u: number, h = 0): V {
    return [u * track(z) * 0.884, crest(z, Math.abs(u)) + h, z]
  }
  function bodyX(z: number, y: number) {
    const drop = curve((0.36 - y) / 0.31)
    const recess = curve((0.76 - y) / 0.29) * curve((y - 0.21) / 0.25)
    return track(z) - drop * 0.046 - recess * (round ? 0.04 : 0.018)
  }
  function door(s: number, z: number, y: number, offset = 0.003): V {
    return [s * (bodyX(z, y) + offset), y, z]
  }
  return {
    id,
    wheel,
    nose,
    tail,
    wind,
    hatch,
    rake,
    back,
    height,
    top,
    belt,
    paint,
    dark,
    edge,
    flash,
    lamp,
    square,
    round,
    low,
    track,
    topY,
    shoulder,
    deck,
    bodyX,
    door,
    stations,
  }
}
export type Plan = ReturnType<typeof blueprint>

export function shell(g: Panels, p: Plan) {
  const { wheel, paint, edge, low, stations, track, deck, shoulder, nose, tail } = p
  const steps = stations.length - 1
  const drop = p.square ? 0.049 : p.round ? 0.087 : 0.062
  // Dark, recessed floor pan behind the receding wheel cutouts.
  g.box(ink, 0, 0.327, -1.272, 1.64, 0.423, 4.27)
  g.box(carbon, 0, 0.133, -1.32, 1.79, 0.059, 4.44)
  for (const s of sides) {
    g.grid(paint, low ? 5 : 10, steps, (u, _v, _i, j) => deck(stations[j].z, u * s))
    g.grid(paint, low ? 2 : 4, steps, (u, _v, _i, j) => {
      const { z } = stations[j]
      const a = u * Math.PI * 0.5
      return [s * track(z) * (0.884 + 0.116 * Math.sin(a)), shoulder(z) - drop * (1 - Math.cos(a)), z]
    })
    g.grid(paint, low ? 2 : 5, steps, (_u, _v, i, j) => {
      const { z, bottom } = stations[j]
      const y = mix(shoulder(z) - drop, bottom, i / (low ? 2 : 5))
      return p.door(s, z, y, 0)
    })
    g.grid(ink, 1, steps, (u, _v, _i, j) => {
      const { z, bottom } = stations[j]
      return [s * mix(p.bodyX(z, bottom), 0.77, u), bottom, z]
    })
    for (const a of [0, wheel]) flare(g, p, s, a)
    // Double-wall threshold and the small vertical fence at its trailing end.
    const a = wheel + 0.456,
      b = -0.468
    const trim: V[] = [
      [s * 1.052, 0.246, a],
      [s * 1.146, 0.193, a],
      [s * 1.187, 0.103, a],
      [s * 1.046, 0.101, a],
    ]
    const end: V[] = [
      [s * 1.079, 0.327, b],
      [s * 1.168, 0.282, b],
      [s * 1.215, 0.103, b],
      [s * 1.05, 0.101, b],
    ]
    g.join(paint, trim, end)
    g.join(
      carbon,
      [
        [s * 1.197, 0.153, a],
        [s * 1.226, 0.104, a],
        [s * 1.185, 0.071, a],
        [s * 0.824, 0.072, a],
      ],
      [
        [s * 1.211, 0.212, b],
        [s * 1.232, 0.105, b],
        [s * 1.193, 0.071, b],
        [s * 0.82, 0.072, b],
      ]
    )
    g.face(p.lamp, [s * 1.233, 0.115, b], [s * 1.227, 0.133, b], [s * 1.217, 0.127, a], [s * 1.22, 0.113, a])
    g.face(edge, [s * 1.184, 0.161, a], [s * 1.205, 0.203, b], [s * 1.204, 0.222, b], [s * 1.18, 0.178, a])
  }
  // Close the sheet metal just behind the inset front and rear grilles.
  for (const z of [front, rear]) {
    const y = z === front ? nose : tail
    const span = track(z)
    g.face(paint, [-span, 0.157, z], [span, 0.157, z], [span, y - drop - 0.03, z], [-span, y - drop - 0.03, z])
    for (const s of sides) {
      g.grid(paint, 10, 1, (u, v) => {
        const w = 0.884 * u
        return [s * span * w, mix(y - drop - 0.03, deck(z, u)[1], v), z]
      })
      g.face(
        paint,
        [s * span * 0.884, y - drop - 0.03, z],
        [s * span, y - drop - 0.03, z],
        [s * span, shoulder(z) - drop, z],
        [s * span * 0.974, shoulder(z) - drop * 0.3, z],
        [s * span * 0.884, shoulder(z), z]
      )
    }
  }
}

function flare(g: Panels, p: Plan, s: number, a: number) {
  const { low, track, paint, edge } = p
  const count = low ? 12 : 20
  // The lip wraps into the dark wheel well at either end of the opening.
  function wheel(i: number, r: number, d: number): V {
    const theta = (1 - Math.max(0, Math.min(count, i - 1)) / count) * Math.PI
    const z = a + r * Math.cos(theta)
    const y = i === 0 || i > count + 1 ? 0.146 : axle + r * Math.sin(theta)
    return [s * (track(z) + d), y, z]
  }
  const profile = [
    [arch - 0.007, -0.048],
    [arch - 0.007, 0.053],
    [arch + 0.015, 0.059],
    [arch + 0.052, 0.042],
    [arch + 0.075, -0.014],
  ]
  for (let j = 0; j < profile.length - 1; j++) {
    const [r, d] = profile[j],
      [r1, d1] = profile[j + 1]
    g.grid(j === 0 ? ink : j === 1 ? (p.round ? edge : carbon) : paint, 1, count + 2, (u, _v, _i, i) =>
      wheel(i, u ? r1 : r, u ? d1 : d)
    )
  }
  if (!low && !p.round)
    for (let j = 1; j <= count + 1; j += 4) {
      g.rod(ink, wheel(j, arch + 0.031, 0.044), wheel(j, arch + 0.031, 0.054), 0.013, 6, true)
      g.rod(chrome, wheel(j, arch + 0.031, 0.055), wheel(j, arch + 0.031, 0.057), 0.006, 5, true)
    }
}

// A curved wraparound windscreen, side glass, broad rear quarters and
// independent hatch geometry. Crown and curvature affect the glass as well
// as its surround, so reflections do not jump at the edges of the roof.
export function greenhouse(g: Panels, p: Plan, glazing: Panels) {
  const { id, hatch, wind, rake, back, height, top, deck, round, square, paint, edge, low } = p
  const yaw = id === 3 ? 0.167 : round ? 0.147 : square ? 0.059 : 0.106
  const crown = id === 3 ? 0.082 : round ? 0.061 : square ? 0.024 : 0.036
  const lowerW = id === 3 ? 0.802 : square ? 0.87 : 0.899
  function canopy(front: boolean, u: number, v: number, h = 0): V {
    const z = mix(front ? wind : hatch, front ? rake : back, v)
    const q = front ? 1 : -1
    const frame = front ? wind : hatch
    const x = mix(p.track(frame) * 0.884 * lowerW, top, v)
    const waist = deck(frame, u * lowerW, -0.026)
    const y = mix(waist[1], height - u * u * crown, v)
    const bow = (1 - u * u) * Math.sin(v * Math.PI) * (round ? 0.056 : 0.032)
    return [u * (x + Math.sin(v * Math.PI) * 0.035), y + h + bow, z + q * (yaw * u * u * (1 - v) + v * u * u * 0.061)]
  }
  function roof(x: number, t: number, h = 0): V {
    const a = canopy(true, x, 1),
      b = canopy(false, x, 1)
    return [x * top, height - crown * x * x + 0.016 * Math.sin(Math.PI * t) + h, mix(a[2], b[2], t)]
  }
  // Roof cut, rain channels and T-bar, or wide centre stripe.
  g.grid(id === 1 || id === 3 ? carbon : paint, 12, 4, (u, v) => roof(u * 2 - 1, v))
  for (const s of sides) {
    for (const [x, w, c] of [
      [0.961, 0.018, metal],
      [0.926, 0.019, edge],
    ] as [number, number, Paint][]) {
      g.grid(c, 1, 4, (u, v) => roof(s * (x + w * u), v, 0.004))
    }
    if (id === 1 || id === 2 || id === 5) {
      const inner = id === 5 ? 0.49 : id === 2 ? 0.07 : 0
      const width = id === 5 ? 0.182 : id === 2 ? 0.247 : 0.101
      const style = id === 1 ? paint : carbon
      g.grid(style, 3, 4, (u, v) => roof(s * (inner + width * u), v, 0.006))
      g.grid(id === 5 ? p.flash : porcelain, 1, 4, (u, v) => roof(s * (inner + width + 0.038 + u * 0.026), v, 0.007))
    }
  }
  for (const nose of [true, false]) {
    const at = (u: number, v: number, h = 0) => canopy(nose, u, v, h)
    const columns = low ? 10 : 18
    const pane = nose ? glazing : g
    pane.grid(glass, columns, low ? 4 : 8, (u, v) => at(u * 2 - 1, v))
    for (const s of sides) {
      g.grid(ink, 1, 6, (u, v) => at(s * (0.911 + u * 0.089), v, 0.008))
      g.grid(paint, 2, 6, (u, v) => at(s * (0.934 + u * 0.066), v, 0.014))
      g.grid(edge, 1, 6, (u, v) => at(s * (0.965 + u * 0.014), v, 0.018))
    }
    for (const interval of [0, 0.946]) {
      g.grid(ink, columns, 1, (u, v) => at(u * 2 - 1, interval + v * 0.054, 0.008))
      g.grid(interval === 0 ? metal : paint, columns, 1, (u, v) => at(u * 2 - 1, interval + v * 0.021 + 0.02, 0.011))
    }
    if (nose) {
      g.grid(0x231b44, columns, 2, (u, v) => at(1.82 * u - 0.91, 0.846 + v * 0.099, 0.007))
      g.grid(p.lamp, columns, 1, (u, v) => at(1.82 * u - 0.91, 0.839 + v * 0.011, 0.009))
      // Offset band and a four-point star in the shade strip.
      for (const s of sides)
        for (let k = 0; k < 4; k++) {
          g.face(
            k === 0 ? p.flash : paint,
            ...[
              [0, 0],
              [0.041, 0],
              [0.101, 0.108],
              [0.06, 0.108],
            ].map(([w, q]) => at(s * (0.851 - k * 0.091 - w), 0.858 + q * 0.713, 0.016))
          )
        }
      if (!low)
        for (const x of [-0.64, 0.18]) {
          const c = at(x, 0.066, 0.015),
            d = at(x + 0.326, 0.17, 0.011)
          g.rod(ink, c, d, 0.012, 5)
          g.rod(metal, at(x + 0.132, 0.143, 0.016), at(x + 0.615, 0.164, 0.013), 0.011, 5)
        }
    } else if (id === 0 || id === 3 || id === 4) {
      const n = id === 4 ? 4 : id === 3 ? 8 : 6
      for (let j = 0; j < n; j++) {
        const t = 0.112 + (j * 0.844) / n
        const wing = (u: number, v: number, h = 0) => {
          const a = at(u * 1.78 - 0.89, t, 0.011 + v * 0.045 + h)
          a[2] += (1 - v) * 0.037 - v * 0.097
          return a
        }
        g.grid(carbon, 10, 1, (u, v) => wing(u, v))
        g.grid(j === 0 ? p.lamp : steel, 10, 1, (u, v) => wing(u, v * 0.094, 0.005))
        if (!low) g.grid(ink, 10, 1, (u, v) => wing(u, 0, -v * 0.014))
      }
      for (const s of sides) g.grid(paint, 1, 5, (u, v) => at(s * (0.89 + u * 0.075), v, 0.035))
    } else {
      for (let j = 0; j < (low ? 3 : 8); j++) {
        g.grid(0x5c3c4e, 12, 1, (u, v) => at(u * 1.77 - 0.885, 0.22 + j * 0.077 + v * 0.005, 0.005))
      }
      g.grid(ink, 10, 1, (u, v) => at(0.52 * u - 0.26, 0.806 + v * 0.081, 0.009))
      g.grid([0xff1438, 8], 10, 1, (u, v) => at(0.44 * u - 0.22, 0.82 + v * 0.047, 0.017))
    }
  }
  // The glazing and all its pillars share this surface, including the
  // triangular sail adjoining the rear quarter-light.
  for (const s of sides) {
    const side = (u: number, v: number, h = 0): V => {
      const a = canopy(true, s, v),
        b = canopy(false, s, v)
      const teardrop = round ? 0.029 : 0.019
      return [
        mix(a[0], b[0], u) + s * (h + teardrop * Math.sin(u * Math.PI) * (1 - v)),
        mix(a[1], b[1], u) + 0.016 * Math.sin(u * Math.PI) * v,
        mix(a[2], b[2], u),
      ]
    }
    const patch = (tone: Paint, bottom: [number, number], head: [number, number], lo = 0, hi = 1, d = 0.006, n = 2) => {
      const pane = tone === glass ? glazing : g
      pane.grid(tone, n, 6, (x, y) => {
        const v = mix(lo, hi, y)
        return side(mix(mix(bottom[0], bottom[1], x), mix(head[0], head[1], x), v), v, d)
      })
    }
    patch(glass, [0, 1], [0, 1], 0.005, 0.997, 0, 9)
    patch(ink, [0, 1], [0, 1], 0, 0.132, 0.007, 10)
    patch(paint, [0, 1], [0, 1], 0, 0.088, 0.012, 10)
    patch(ink, [0, 1], [0, 1], 0.916, 1, 0.007, 10)
    patch(paint, [0, 1], [0, 1], 0.969, 1, 0.012, 10)
    patch(ink, [0, 0.089], [0, 0.099], 0, 1, 0.009)
    patch(paint, [0, 0.051], [0, 0.073], 0, 1, 0.016)
    const pillar = square ? 0.493 : 0.53,
      divider = square ? 0.57 : 0.642
    patch(ink, [pillar, pillar + 0.047], [divider, divider + 0.071], 0.105, 0.962, 0.013)
    const sail = id === 3 ? 0.685 : round ? 0.799 : 0.733,
      tip = round ? 0.933 : 0.872
    patch(ink, [sail, 1], [tip, 1], 0, 1, 0.012, 4)
    patch(paint, [sail + 0.013, 1], [tip + 0.04, 1], 0, 1, 0.021, 4)
    patch(edge, [0.951, 1], [0.934, 0.959], 0, 1, 0.024)
    if (id === 0 || id === 4 || id === 5) {
      patch(steel, [0.065, sail], [0.085, tip], 0.35, 0.372, 0.012, 7)
    }
    if (id === 0 || id === 3) {
      for (let j = 0; j < 4; j++)
        patch(carbon, [0.77, 0.91], [0.91, 0.956], 0.211 + j * 0.133, 0.292 + j * 0.133, 0.026)
    }
    g.grid(metal, 11, 1, (u, v) => side(u, 0.088 + 0.018 * v, 0.014))
    // A narrow flange seals the body roll to the window belt line.
    g.grid(paint, 13, 1, (u, v) => {
      const q = side(u, 0.067, 0.002)
      return v ? q : [s * (p.track(q[2]) * 0.925), p.shoulder(q[2]) - 0.012, q[2]]
    })
    const joint = side(0.168, 0.214, 0.004)
    const shell: V = [s * 1.169, joint[1] + 0.053, joint[2] - 0.034]
    g.rod(carbon, joint, shell, 0.037, 6)
    const x = s * 1.194,
      y = shell[1],
      z = shell[2]
    g.lens(id === 3 ? carbon : paint, x, y, z + 0.065, 0.26, 0.125, -0.152, 0.046, 0.03)
    g.lens(ink, x, y, z + 0.063, 0.238, 0.107, 0.019, 0.035)
    g.lens(chrome, x, y + 0.002, z + 0.082, 0.193, 0.072, 0.005, 0.021)
    g.lens(p.lamp, x, y - 0.02, z - 0.09, 0.174, 0.017, -0.005, 0.006, 0.001)
  }
}

// A seated driver, head restraints, steering rim and roll hoop behind the
// smoked glass. These are solid surfaces, so the profile and hands shift
// correctly as the chase camera passes along either side.
export function cockpit(g: Panels, p: Plan) {
  const { wind, hatch, rake, back, height, deck } = p
  const x = -0.348,
    y = height - 0.269,
    z = (rake + back) / 2 - 0.051
  const floor = Math.min(p.belt, p.topY(wind + 0.12)) + 0.006
  const count = p.low ? 10 : 16
  g.grid(ink, 10, 7, (u, v) => deck(mix(wind + 0.117, hatch - 0.131, v), u * 1.58 - 0.79, 0.017))
  g.box(carbon, 0, floor + 0.015, wind + 0.304, 1.386, 0.068, 0.207)
  g.box(ink, 0, height - 0.086, rake - 0.071, 0.262, 0.074, 0.054)
  g.rod(metal, [0, height - 0.024, rake - 0.012], [0, height - 0.087, rake - 0.071], 0.013)
  for (const s of sides) {
    const seat = s * 0.358
    g.lens(carbon, seat, height - 0.29, z + 0.313, 0.411, 0.283, -0.105, 0.075)
    g.lens(ink, seat, height - 0.162, z + 0.273, 0.253, 0.196, -0.139, 0.058)
    g.lens(metal, seat, height - 0.142, z + 0.138, 0.151, 0.059, -0.012, 0.018)
    g.lens(carbon, seat, height - 0.143, z + 0.125, 0.118, 0.043, -0.004, 0.012)
    g.rod(metal, [s * 0.649, height - 0.091, z + 0.389], [-s * 0.56, floor, z + 0.354], 0.022)
    g.rod(ink, [s * 0.716, floor, z + 0.312], [s * 0.593, height - 0.073, z + 0.296], 0.031)
    g.rod(p.dark, [s * 0.634, floor, wind + 0.272], [s * 0.701, floor + 0.024, z + 0.208], 0.038)
  }
  // Scalloped helmet shell and the curved visor. The ambient reflection
  // on the windscreen stays independent of the pilot's mirrored faceplate.
  g.pivot = 16
  const profile = [
    [0.066, -0.153],
    [0.124, -0.109],
    [0.138, -0.036],
    [0.142, 0.052],
    [0.127, 0.106],
    [0.091, 0.139],
    [0.011, 0.168],
  ]
  g.grid(p.paint, count, profile.length - 1, (u, _v, _i, j) => {
    const [r, h] = profile[j]
    return [x + r * Math.cos(u * 2 * Math.PI), y + h, z + r * Math.sin(u * 2 * Math.PI) * 1.12]
  })
  const visor = (u: number, v: number, r: number): V => {
    const a = (u - 0.5) * 2.87
    return [x + Math.sin(a) * r, y + v * 0.097 - 0.028, z - Math.cos(a) * r * 1.14]
  }
  g.grid(ink, count, 3, (u, v) => visor(u, v, 0.148))
  g.grid(glass, count, 2, (u, v) => visor(u, v * 0.7 + 0.093, 0.151))
  g.grid(p.flash, count, 1, (u, v) => visor(u, v * 0.171 + 0.603, 0.154))
  for (const s of sides) {
    g.ring(
      carbon,
      [x + s * 0.131, y + 0.018, z],
      [
        [0.048, 0.001],
        [0.039, s * 0.02],
        [0.003, s * 0.021],
      ],
      9,
      true
    )
    g.ring(
      p.edge,
      [x + s * 0.131, y + 0.018, z],
      [
        [0.028, s * 0.023],
        [0.016, s * 0.024],
      ],
      9,
      true
    )
  }
  // Crown stripe, jaw grille and pivot locks follow the pilot's gaze.
  if (!p.low) {
    for (const s of sides) {
      const visorArc = (u: number, v: number, h = 0): V => {
        const angle = (u - 0.5) * Math.PI
        const v0 = s * (0.038 + v * 0.025)
        return [x + v0, y + Math.cos(angle) * (0.161 + h), z + Math.sin(angle) * (0.153 + h)]
      }
      g.grid(ink, 14, 1, (u, v) => visorArc(u, v, 0.001))
      g.grid(p.edge, 14, 1, (u, v) => visorArc(u, v * 0.56, 0.002))
      g.rod(chrome, [x + s * 0.149, y + 0.018, z], [x + s * 0.16, y + 0.018, z], 0.013, 8, true)
      g.rod(carbon, [x + s * 0.137, y - 0.037, z], [x + s * 0.156, y - 0.037, z], 0.015, 7, true)
      g.rod(metal, [x + s * 0.088, y - 0.044, z - 0.129], [x + s * 0.106, y - 0.071, z - 0.092], 0.012, 6)
    }
    g.lens(ink, x, y - 0.077, z - 0.125, 0.106, 0.039, -0.041, 0.009)
    for (let i = -1; i < 2; i++) g.box(steel, x + i * 0.018, y - 0.077, z - 0.167, 0.005, 0.021, 0.005)
  }
  g.pivot = 32
  const hub: V = [x, Math.max(floor + 0.024, y - 0.117), z - 0.405]
  g.ring(
    carbon,
    hub,
    [
      [0.168, 0],
      [0.159, -0.015],
      [0.145, -0.013],
      [0.14, 0.001],
    ],
    count
  )
  for (const s of sides) {
    const wrist: V = [x + s * 0.14, hub[1] + 0.045, hub[2] + 0.024]
    const elbow: V = [x + s * 0.196, floor, z - 0.169]
    const shoulder: V = [x + s * 0.151, y - 0.156, z + 0.047]
    g.rod(ink, shoulder, elbow, 0.073, 7, true)
    g.rod(p.dark, elbow, wrist, 0.054, 8, true)
    g.rod(carbon, wrist, [x + s * 0.135, hub[1] + 0.075, hub[2] - 0.033], 0.05, 7, true)
    g.rod(
      p.edge,
      [x + s * 0.145, hub[1] + 0.049, hub[2] - 0.063],
      [x + s * 0.14, hub[1] + 0.073, hub[2] - 0.068],
      0.021,
      5,
      true
    )
  }
  g.pivot = 0
}
