import { frameIndex, tile } from './actors-atlas'

export type Pose =
  | 'idle' | 'walk' | 'ride' | 'ready' | 'run' | 'guard' | 'rise' | 'fall'
  | 'jab' | 'cross' | 'kick' | 'dash' | 'wind' | 'hurt'
  | 'aim' | 'aimRise' | 'aimFall' | 'duck'
export type Point = [number, number]
type Paint = [string, string, string]
export const trim = ['#52fff4', '#ffbc49', '#ff6bdf', '#ff395c', '#ce86ff', '#ff8342']
const coat: Paint[] = [
  ['#65173b', '#cb2043', '#ff684d'],
  ['#263343', '#52583e', '#afb654'],
  ['#a34329', '#ffae24', '#ffed82'],
  ['#231733', '#622644', '#bf4265'],
  ['#25184a', '#503479', '#995cf2'],
  ['#491830', '#ae3428', '#ff8233'],
]
const hair: Paint[] = [
  ['#123454', '#038398', '#46ffe0'],
  ['#161327', '#282544', '#585070'],
  ['#972858', '#f54d92', '#ffabc4'],
]
const shell: Paint = ['#21203b', '#373b5b', '#777d9f']
const suit: Paint = ['#15132a', '#262040', '#504770']
const hide: Paint = ['#1b1126', '#301c38', '#684468']
const ink = '#0a0719'
const paper = '#fff5cb'

// A small procedural stand-in keeps input and animation live during a cold
// network load or if an arcade sheet cannot be decoded.
function frame(id: number, pose: Pose, step: number) {
  const img = document.createElement('canvas')
  img.width = 168
  img.height = 112
  const c = img.getContext('2d')!
  c.translate(76, 104)
  function box(color: string, x: number, y: number, w: number, h: number) {
    c.fillStyle = color
    c.fillRect(Math.round(x), Math.round(y), w, h)
  }
  // Polygon scan conversion keeps a one-pixel silhouette even on diagonal limbs.
  function poly(color: string, ...points: number[]) {
    let lo = Infinity,
      hi = -Infinity
    for (let i = 1; i < points.length; i += 2) {
      lo = Math.min(points[i], lo)
      hi = Math.max(points[i], hi)
    }
    const xs: number[] = []
    c.fillStyle = color
    for (let y = Math.ceil(lo); y < hi; y++) {
      xs.length = 0
      for (let i = 0, j = points.length - 2; i < points.length; j = i, i += 2) {
        const a = points[i + 1],
          b = points[j + 1]
        if ((a <= y && b > y) || (b <= y && a > y))
          xs.push(Math.round(points[i] + ((points[j] - points[i]) * (y - a)) / (b - a)))
      }
      xs.sort((a, b) => a - b)
      for (let i = 1; i < xs.length; i += 2) c.fillRect(xs[i - 1], y, xs[i] - xs[i - 1], 1)
    }
  }
  function tube(x: number, y: number, u: number, v: number, r: number, s: number, p: Paint) {
    const length = Math.hypot(u - x, v - y) || 1
    const a = (v - y) / length,
      b = (x - u) / length
    function band(fill: string, l: number, h: number, pad = 0) {
      poly(
        fill,
        x + a * (r * l - pad) + b * pad,
        y + b * (r * l - pad) - a * pad,
        u + a * (s * l - pad) - b * pad,
        v + b * (s * l - pad) + a * pad,
        u + a * (s * h + pad) - b * pad,
        v + b * (s * h + pad) + a * pad,
        x + a * (r * h + pad) + b * pad,
        y + b * (r * h + pad) - a * pad
      )
    }
    band(ink, -1, 1, 1.3)
    band(p[0], -1, 1)
    band(p[1], -0.36, 1)
    band(p[2], 0.54, 0.9)
  }
  const big = id === 1 || id === 5,
    mask = id >= 3
  const jacket = coat[id],
    accent = trim[id],
    mane = hair[id]
  const skin: Paint = big ? ['#7f3543', '#be704e', '#eead73'] : ['#a33d4b', '#ec916c', '#ffd79c']
  const phase = (step * Math.PI) / 4
  const stride = pose === 'run' ? Math.round(Math.sin(phase) * 17) : 0
  const bob = pose === 'run' ? 2 * Math.sin(phase * 2) : pose === 'idle' ? Math.round(Math.sin(phase)) : 0
  const hip: Point = [0, -37]
  let chest: Point = [2, -57 + bob]
  let nearKnee: Point = [-8, -21],
    farKnee: Point = [15, -20]
  let nearFoot: Point = [-18, -5],
    farFoot: Point = [12, -5]
  let nearElbow: Point = [-10, -43 + bob],
    farElbow: Point = [16, -44 + bob]
  let nearHand: Point = [6, -52 + bob],
    farHand: Point = [21, -57 + bob]
  if (pose === 'run') {
    nearKnee = [3 + stride * 0.7, -23 - Math.max(0, stride * 0.55)]
    farKnee = [4 - stride * 0.7, -23 + Math.min(0, stride * 0.55)]
    nearFoot = [stride - 3, -5 - 16 * Math.max(Math.cos(phase), 0)]
    farFoot = [-stride - 3, -5 - 16 * Math.max(-Math.cos(phase), 0)]
    chest = [9, -55 + bob]
    nearElbow = [-1 - stride * 0.8, -43 + bob]
    farElbow = [5 + stride * 0.8, -43 + bob]
    nearHand = [7 - stride * 1.1, -48 - stride * 0.5]
    farHand = [12 + stride * 1.1, -48 + stride * 0.5]
  }
  if (pose === 'guard') {
    hip[1] += 7
    chest = [4, -47]
    nearKnee = [-12, -18]
    farKnee = [20, -18]
    nearElbow = [11, -39]
    farElbow = [22, -43]
    nearHand = [14, -57]
    farHand = [23, -59]
  }
  if (pose === 'rise' || pose === 'fall') {
    const up = pose === 'rise'
    chest = [up ? 5 : -3, -58]
    nearKnee = [-2, -20]
    farKnee = [19, up ? -38 : -26]
    nearFoot = [-16, -11]
    farFoot = [up ? 9 : 20, up ? -22 : -11]
    nearElbow = [-18, -47]
    farElbow = [18, up ? -68 : -46]
    nearHand = [-27, up ? -35 : -59]
    farHand = [27, up ? -83 : -54]
  }
  if (pose === 'jab' || pose === 'cross') {
    chest = [11, -57]
    farKnee = [21, -20]
    nearKnee = [-9, -22]
    if (pose === 'jab') {
      farElbow = [31, -55]
      farHand = [48, -55]
    } else {
      nearElbow = [25, -54]
      nearHand = [46, -59]
      farHand = [22, -50]
    }
  }
  if (pose === 'kick') {
    chest = [-14, -54]
    nearKnee = [20, -45]
    nearFoot = [41, -56]
    farKnee = [-6, -20]
    farFoot = [-13, -5]
    nearElbow = [-32, -47]
    nearHand = [-45, -39]
    farElbow = [3, -55]
    farHand = [12, -64]
  }
  if (pose === 'dash') {
    hip[1] = -25
    chest = [15, -39]
    nearKnee = [-17, -14]
    farKnee = [18, -24]
    nearFoot = [-34, -6]
    farFoot = [15, -6]
    nearElbow = [32, -39]
    nearHand = [49, -46]
    farHand = [18, -55]
  }
  if (pose === 'wind') {
    chest = [-6, -54]
    nearKnee = [-12, -18]
    nearElbow = [-25, -47]
    nearHand = [-19, -59]
  }
  if (pose === 'hurt') {
    chest = [-13, -56]
    farKnee = [10, -22]
    nearKnee = [-12, -20]
    nearElbow = [-24, -44]
    farElbow = [6, -45]
    nearHand = [-26, -31]
    farHand = [21, -38]
  }
  if (big) chest[1] -= 4
  const [x, y] = chest,
    [px, py] = hip
  const k = big ? 3 : 0
  function leg(knee: Point, foot: Point, near: boolean) {
    const [u, v] = knee,
      [a, b] = foot
    tube(px + (near ? -3 : 3), py, u, v, 6 + k * 0.55, 4 + k * 0.45, near ? suit : hide)
    tube(u, v, a, b, 4 + k * 0.5, 3 + k * 0.5, near ? shell : suit)
    box(ink, u - 4, v - 4, 9, 8)
    box(shell[1], u - 3, v - 3, 7, 5)
    box(near ? accent : shell[2], u - 2, v - 3, 6, 2)
    if (near) {
      box(ink, (u + px) * 0.5 - 6, (v + py) * 0.5 - 3, 11, 5)
      box(shell[2], (u + px) * 0.5 - 5, (v + py) * 0.5 - 2, 6, 1)
      box(jacket[1], (u + px) * 0.5 - 5, (v + py) * 0.5, 9, 1)
    }
    poly(ink, a - 5, b - 4, a + 4, b - 4, a + 6, b - 1, a + 12, b + 1, a + 12, b + 5, a - 5, b + 5)
    poly(hide[1], a - 4, b - 4, a + 2, b - 4, a + 6, b, a + 10, b + 2, a - 4, b + 2)
    box(near ? accent : jacket[1], a - 4, b + 2, 15, 2)
    box(shell[2], a, b - 3, 4, 1)
    box(accent, a - 4, b - 2, 2, 2)
  }
  function arm(elbow: Point, hand: Point, near: boolean) {
    const ax = x + (near ? -6 - k : 7 + k)
    const [a, b] = hand
    const [u, v] = elbow
    tube(ax, y, u, v, 6 + k * 0.6, 4 + k * 0.45, near ? jacket : hide)
    box(ink, ax - 6 - k, y - 5, 13 + 2 * k, 9)
    box(jacket[1], ax - 5 - k, y - 4, 10 + 2 * k, 7)
    box(near ? jacket[2] : jacket[0], ax - 4 - k, y - 5, 9 + 2 * k, 2)
    box(near ? accent : jacket[0], ax - 6 - k, y - 2, 3, 5)
    tube(u, v, a, b, 5 + k * 0.6, 3 + k * 0.4, near ? shell : suit)
    box(accent, (u + a) / 2 - 2, (v + b) / 2 - 2, 5, 3)
    box(ink, a - 4 - k, b - 5, 11 + k, 10 + k)
    box(hide[1], a - 3 - k, b - 4, 9 + k, 7 + k)
    box(shell[2], a - 2 - k, b - 4, 7 + k, 2)
    box(near ? accent : jacket[1], a + 3, b - 3, 2, 4)
    if (big) box(shell[0], a - 2, b + 1, 4, 2)
  }
  leg(farKnee, farFoot, false)
  leg(nearKnee, nearFoot, true)
  arm(farElbow, farHand, false)
  tube(px, py, x, y, 7 + k, 10 + k, suit)
  poly(
    jacket[0],
    x - 11 - k,
    y - 4,
    x + 10 + k,
    y - 4,
    x + 11 + k,
    y + 3,
    x + 7 + k,
    y + 10,
    px + 9 + k,
    py - 5,
    px - 9 - k,
    py - 1
  )
  poly(jacket[1], x - 9 - k, y - 6, x + 6 + k, y - 6, x + 2, y + 5, px + 3, py - 6, px - 8 - k, py - 4)
  poly(jacket[2], x - 8 - k, y - 5, x + 6 + k, y - 5, x + 3, y, x - 9 - k, y - 1)
  poly(ink, x + 4, y - 4, x + 9 + k, y - 4, x + 9 + k, y + 6, px + 6 + k, py - 5, px + 2, py - 5)
  box(jacket[2], x + 4, y + 1, 2, 7)
  box(accent, x - 6 - k, y + 1, 6, 2)
  box(ink, px - 10 - k, py - 4, 20 + 2 * k, 6)
  box(shell[1], px - 9 - k, py - 3, 18 + 2 * k, 3)
  box(paper, px + 3, py - 3, 5, 3)
  box(accent, px - 3, py - 2, 4, 1)
  // Windblown radio ribbon on Vega and the dock foreman.
  const wind = pose === 'dash' || pose === 'run' ? 11 : 0
  if (id === 0 || id === 5) {
    poly(
      jacket[0],
      x - 4,
      y - 9,
      x - 26,
      y - 11 + bob,
      x - 42 - wind,
      y - 3 + bob,
      x - 31,
      y - 3,
      x - 26,
      y - 5,
      x - 8,
      y - 2
    )
    poly(jacket[2], x - 2, y - 8, x - 25, y - 11 + bob, x - 40 - wind, y - 3 + bob, x - 24, y - 8 + bob)
  }
  const hX = x + (pose === 'hurt' ? -1 : 4),
    hY = y - 14
  c.save()
  c.translate(hX, hY)
  if (mask) {
    poly(ink, -11, -4, -6, -10, 5, -10, 10, -6, 11, 4, 6, 10, -5, 9, -11, 4)
    box(shell[0], -9, -5, 17, 10)
    box(shell[1], -6, -8, 12, 4)
    box(shell[2], -5, -8, 10, 1)
    box(ink, -3, -4, 14, 7)
    box(accent, -2, -2, 13, 3)
    box(paper, 4, -2, 5, 1)
    box(accent, -8, -2, 3, 5)
    box(shell[1], 1, 3, 7, 5)
    box(ink, 2, 4, 6, 1)
    box(ink, 3, 6, 5, 1)
    if (id === 5) {
      poly(jacket[1], -9, -5, -12, -15, 2, -11, 7, -6)
      box(jacket[2], -11, -14, 5, 2)
    }
  } else {
    if (id === 0) {
      poly(
        mane[0],
        -4,
        -10,
        -20,
        -12,
        -33 - wind,
        -6,
        -42 - wind,
        3,
        -32 - wind,
        -1,
        -37 - wind,
        6 + bob,
        -17,
        1,
        -7,
        4
      )
      poly(mane[1], -7, -9, -18, -12, -34 - wind, -5, -23, -7, -37 - wind, 1, -21, -3, -12, -1)
      poly(mane[2], -8, -8, -18, -12, -33 - wind, -5, -18, -10)
      box(jacket[1], -13, -8, 4, 7)
    }
    poly(ink, -9, -7, -3, -11, 5, -11, 10, -5, 9, 2, 10, 4, 7, 9, 2, 10, -8, 5)
    poly(skin[1], -6, -6, 7, -6, 8, 2, 10, 4, 7, 4, 6, 8, 2, 8, -6, 3)
    poly(skin[2], 0, -6, 7, -6, 7, 3, 5, 7, 1, 5)
    if (big) {
      box(hair[1][1], -8, -9, 15, 6)
      box(hair[1][2], -6, -10, 12, 2)
      box(hair[1][0], -7, -4, 6, 7)
      box(hair[1][1], -4, 4, 5, 3)
      box(skin[0], 1, 6, 6, 3)
      box(ink, 3, 5, 4, 1)
      box(ink, -1, -3, 8, 4)
      box(paper, 2, -1, 5, 1)
      box(accent, 4, -1, 2, 2)
      box(skin[2], 6, 1, 2, 3)
    } else {
      poly(mane[0], -11, -5, -5, -11, 4, -11, 10, -7, 12, -2, 4, -5, 1, -2, -3, 6, -6, 12, -10, 6)
      poly(mane[1], -10, -7, -4, -11, 5, -10, 11, -4, 5, -6, 1, -3, 2, -7, -5, 3, -8, 7)
      poly(mane[2], -10, -5, -6, -10, 4, -11, 9, -8, -1, -9, -6, -5)
      if (id === 2) {
        box(mane[0], -11, -2, 8, 11)
        box(mane[1], -10, -4, 6, 11)
        box(mane[2], -10, -5, 3, 6)
        box(accent, -4, -5, 3, 2)
      }
      box(ink, 1, -2, 5, 2)
      box(paper, 1, 0, 4, 2)
      box(mane[0], 4, 0, 2, 2)
      box(skin[0], 4, 5, 3, 1)
    }
    box(ink, -7, -2, 5, 7)
    box(accent, -6, -1, 3, 4)
    box(paper, -5, -1, 1, 2)
  }
  box(jacket[0], -11, 6, 10, 5)
  box(jacket[2], -12, 6, 9, 1)
  c.restore()
  if (pose === 'kick') leg(nearKnee, nearFoot, true)
  arm(nearElbow, nearHand, true)
  return img
}

// Each game owns only the sheets actually requested. One scratch frame per
// character is enough for synchronous drawImage(), even for dash afterimages.
// No WebGL or Three.js is required on a client that only plays arcade modes.
export function atlas(initial: number[] = []) {
  const sheets = new Map<number, HTMLImageElement>()
  const fallback = new Map<string, HTMLCanvasElement>()
  const cache = new Map<number, { canvas: HTMLCanvasElement; current: number }>()
  const { width, height, columns, scale, offset } = tile
  function sheet(id: number) {
    let source = sheets.get(id)
    if (!source) {
      source = new Image()
      source.decoding = 'async'
      source.src = '/dead-air/actors/rig-' + id + '.webp?cast=12'
      sheets.set(id, source)
    }
    return source
  }
  if (typeof Image !== 'undefined') initial.forEach(sheet)
  const poseFrame = (id: number, pose: Pose | 'portrait', t: number) => {
    const source = sheet(id)
    if (source.complete && source.naturalWidth === columns * width) {
      const current = frameIndex(pose, t)
      let saved = cache.get(id)
      if (!saved) {
        const canvas = document.createElement('canvas')
        canvas.width = 168 * scale
        canvas.height = 112 * scale
        saved = { canvas, current: -1 }
        cache.set(id, saved)
      }
      if (saved.current !== current) {
        const c = saved.canvas.getContext('2d')!
        c.clearRect(0, 0, saved.canvas.width, saved.canvas.height)
        c.drawImage(source, (current % columns) * width, Math.floor(current / columns) * height, width, height,
          offset, 0, width, height)
        saved.current = current
      }
      return saved.canvas
    }
    const standIn = pose === 'aim' ? 'run' : pose === 'aimRise' ? 'rise' : pose === 'aimFall' ? 'fall'
      : pose === 'duck' ? 'guard' : pose === 'portrait' ? 'idle' : pose
    const step = standIn === 'run' ? Math.floor(t / 4) % 8 : standIn === 'idle' ? Math.floor(t / 9) % 8 : 0
    const key = id + standIn + step
    if (!fallback.has(key)) fallback.set(key, frame(id, standIn, step))
    return fallback.get(key)!
  }
  poseFrame.loading = () => Array.from(sheets.values()).some((sheet) => !sheet.complete)
  return poseFrame
}
