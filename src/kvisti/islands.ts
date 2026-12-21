import { CanvasTexture, Group, MathUtils, Sprite, SpriteMaterial, SRGBColorSpace, Vector3 } from 'three'
import { viewDistance, type Obstacle } from './camera.ts'
import { Kit, cream, snow, gold, pink, plum, pi, sides, cherry, petrol, pine, discardScenery } from './village-kit.ts'

const peach = 0xff9776,
  sea = 0x22bbc9,
  lemon = 0xffec6a,
  rose = 0xffb7e5,
  iris = 0x9463de
const cos = Math.cos,
  sin = Math.sin
const places = [
  [0, 6],
  [9, 2],
  [5, -9],
  [-6, -8],
  [-11, 1],
] as const
const groves = [
  [-5, 8],
  [6, 9],
  [11, -4],
  [-10, -6],
  [2, -14],
  [-13, 6],
  [13, 3],
  [-1, -3],
]
const palms = [
  [-9, 9],
  [7, 10],
  [11, -9],
  [-10, -3],
  [-11, -8],
  [-1, -12],
  [4, -4],
  [-3, 1],
  [12, 5],
]
const parasols = [
  [-6, 4],
  [5, 4],
  [-4, -11],
  [13, 0.1],
]

// All of the static scenery is batched. Only water glints and the five prizes move.
function palm(k: Kit, h: number) {
  const cocoa = 0x986135
  k.shape('drum', 0xf3b174, 0, 0.014, 0, 2.4, 0.022, 2.037)
  for (let i = 0; i < 10; i++) {
    const a = sin(i * 0.33) * 0.556
    k.shape(
      'drum',
      i % 2 ? cocoa : 0xc78748,
      a,
      (h * (i + 0.524)) / 10,
      0,
      0.461 - 0.012 * i,
      0.13 * h,
      0.465 - 0.012 * i,
      -cos(i * 0.33) * 0.332,
    )
  }
  for (let i = 0; i < 9; i++) {
    k.place(0.09, h, 0, (i * pi * 2) / 9, () => {
      const f = i % 3,
        shade = [0x21c483, 0x04ac68, 0x7ad641][f]
      k.shape('ball', shade, 1, 0.347 + f * 0.23, 0, 2.671, 0.404, 1.116, 0.44 + f * 0.12)
      k.shape('ball', shade, 2 - f * 0.272, 0.213 + f * 0.29, 0, 1.922, 0.252, 0.736, -0.85)
      k.shape('ball', i % 2 ? 0xa86642 : cocoa, 0.423, -0.087 - (i % 3) * 0.116, 0, 0.591, 0.734, 0.583)
    })
  }
}
function umbrella(k: Kit, colour: number) {
  k.shape('drum', 0xf7b579, 0, 0.022, 0, 4, 0.02, 3.8)
  k.shape('drum', cream, 0, 1.682, 0, 0.155, 3.3, 0.155)
  for (let i = 0; i < 10; i++)
    k.place(0, 0, 0, (i * pi) / 5, () => {
      k.shape('ball', i % 2 ? snow : colour, 1.023, 2.738, 0, 2.31, 0.474, 1.35, -0.466)
      k.shape('ball', i % 2 ? snow : colour, 1.842, 2.271, 0, 0.511, 0.532, 1.19)
    })
  k.shape('ball', colour, 0, 3.272, 0, 0.452)
  for (const s of sides) {
    k.box(s === 1 ? colour : lemon, s * 1.196, 0.072, 0.571, 1.191, 0.094, 2.706)
    for (const z of [-0.516, 1.653]) k.box(cream, s * 1.196, 0.13, z, 1.19, 0.024, 0.191)
    k.shape('ball', cream, s * 1.196, 0.238, -0.349, 1.052, 0.283, 0.716)
  }
}
function lighthouse(k: Kit) {
  for (const [color, y, h, w] of [
    [petrol, 0.326, 0.819, 3.481],
    [snow, 1.72, 2.372, 2.972],
    [cherry, 3.574, 1.613, 2.769],
    [snow, 5.026, 1.394, 2.594],
    [cherry, 6.212, 1.153, 2.367],
    [petrol, 6.81, 0.351, 3.19],
    [gold, 7.004, 0.112, 3.221],
    [0xffec7c, 7.87, 1.799, 1.84],
  ]) {
    k.shape('drum', color, 0, y, 0, w, h, w)
  }
  k.shape('cone', cherry, 0, 9.201, 0, 3.151, 1.264, 3.151)
  k.shape('light', lemon, 0, 9.816, 0, 0.44)
  for (let i = 0; i < 8; i++) {
    const a = (i * pi) / 4
    k.box(petrol, sin(a) * 0.874, 7.804, cos(a) * 0.874, 0.146, 1.808, 0.146)
    k.shape('light', lemon, sin(a) * 0.738, 7.767, cos(a) * 0.738, 0.77, 1.479, 0.836)
  }
  k.box(petrol, 0, 1.33, 1.446, 1.257, 2.405, 0.491)
  k.box(0x5dcef5, 0, 1.31, 1.641, 0.927, 2.138, 0.231)
  k.shape('ball', gold, 0.29, 1.043, 1.792, 0.221)
  for (const y of [3.71, 5.2]) {
    k.shape('ring', gold, 0, y, 1.31, 0.921)
    k.shape('ball', petrol, 0, y, 1.301, 0.812, 0.818, 0.374)
  }
}
function blossom(k: Kit, h: number) {
  const trunk = 0x653f66
  k.shape('drum', 0x345285, 0, 0.048, 0, 2.511, 0.062, 2.235)
  k.beam([0, 0, 0], [-0.328, h * 0.722, 0], 0.568, trunk)
  for (let i = 0; i < 6; i++)
    k.place(-0.22, h * 0.44, 0, (i * pi) / 3, () => {
      const dy = (i % 2 ? 1.941 : 1.291) * h * 0.19
      k.beam([0, 0, 0], [1.511, dy, 0], 0.31, trunk)
      const color = [0xb362bb, 0xe579bf, 0xff85c4, 0xfd96d4][i % 4]
      k.shape('ball', color, 1.68, dy + 0.662, 0, 3.482, 2.17, 2.397)
      k.shape('ball', i % 3 ? rose : pink, 0.987, dy + 1.123, 0.387, 3.014, 1.815, 2.816)
      k.shape('ball', i % 2 ? 0xff9bdb : rose, 0.294, dy + 1.711, 0.091, 2.206, 1.811, 2.367)
      if (i % 2 === 1) {
        k.box(plum, 2.124, dy - 0.22, 0, 0.04, 1.336, 0.04)
        lantern(k, 2.124, dy - 1, 0, i)
      }
    })
}
function lantern(k: Kit, x: number, y: number, z: number, n: number) {
  const c = [0xffbb54, 0xffff94, 0x78fffb, 0xff86d7][n % 4]
  k.shape('light', c, x, y, z, 0.537, 0.717, 0.536)
  for (const s of sides) k.shape('drum', 0x773255, x, y + s * 0.311, z, 0.345, 0.098, 0.345)
  k.shape('light', cream, x - 0.121, y + 0.092, z + 0.17, 0.115, 0.26, 0.159)
  k.shape('drum', gold, x, y - 0.518, z, 0.087, 0.313, 0.087)
}
function moonGate(k: Kit) {
  for (const s of sides) {
    k.box(0x9d336f, s * 2.7, 2.667, 0, 0.504, 5.468, 0.483)
    for (const y of [0.23, 0.7, 4.4, 5.391]) k.box(y < 1 ? plum : gold, s * 2.7, y, 0, 0.641, 0.36, 0.723)
    k.box(gold, s * 3.335, 4.58, 0, 0.121, 1.811, 0.121)
    lantern(k, s * 3.335, 3.688, 0, 1)
  }
  k.box(cherry, 0, 4.579, 0, 7.704, 0.427, 0.384)
  k.box(plum, 0, 5.62, 0, 8.782, 0.498, 0.847)
  k.box(gold, 0, 5.375, 0, 8.549, 0.136, 0.83)
  k.shape('star', lemon, 0, 4.897, 0.475, 1.091, 1.071, 0.41)
  k.lights([-2.638, 4.385, 0], [2.638, 4.385, 0], 0.77, 12)
}
// A soft light on a transparent quad avoids a full-screen glow pass on tablets.
function glow(moon = false) {
  if (typeof document === 'undefined') return
  const sheet = document.createElement('canvas')
  sheet.width = sheet.height = moon ? 384 : 96
  const p = sheet.getContext('2d')!
  p.scale(sheet.width / 256, sheet.width / 256)
  p.translate(128, 128)
  const haze = p.createRadialGradient(0, 0, 0, 0, 0, 128)
  haze.addColorStop(0, '#fff78b')
  haze.addColorStop(0.45, moon ? '#ffd99099' : '#ffd41966')
  haze.addColorStop(1, '#ffcee000')
  p.fillStyle = haze
  p.fillRect(-128, -128, 256, 256)
  if (moon) {
    const fill = p.createLinearGradient(0, -62, 0, 62)
    fill.addColorStop(0, '#ffffe4')
    fill.addColorStop(1, '#ffd688')
    const dot = (x: number, y: number, r: number, paint: string | CanvasGradient) => {
      p.beginPath()
      p.arc(x, y, r, 0, 2 * pi)
      p.fillStyle = paint
      p.fill()
    }
    dot(0, 0, 62, fill)
    for (const [x, y, r] of [
      [-25, -35, 12],
      [-7, -43, 5],
      [33, 36, 6],
      [24, 43, 3],
    ])
      dot(x, y, r, '#efa65c47')
    p.lineWidth = 3.7
    p.lineCap = 'round'
    p.strokeStyle = '#915365'
    for (const s of sides) {
      p.beginPath()
      p.arc(s * 22, 0, 9, 0.12 * pi, 0.88 * pi)
      p.stroke()
      dot(s * 33, 16, 6.6, '#ffab95')
    }
    p.beginPath()
    p.arc(0, 11, 7, 0.2 * pi, 0.8 * pi)
    p.stroke()
  }
  const map = new CanvasTexture(sheet)
  map.colorSpace = SRGBColorSpace
  const material = new SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false })
  return {
    add(root: Group, x: number, y: number, z: number, r: number) {
      const sprite = new Sprite(material)
      sprite.position.set(x, y, z)
      sprite.scale.set(r, r, 1)
      root.add(sprite)
    },
    dispose() {
      map.dispose()
      material.dispose()
    },
  }
}
function prize(night: boolean) {
  const k = new Kit()
  if (night) {
    k.shape('light', 0xffff61, 0, 0, 0, 0.821, 0.894, 0.791)
    k.shape('ring', gold, 0, 0, 0, 1.17)
    for (const s of sides) {
      k.shape('light', 0x79faff, s * 0.502, 0.336, -0.197, 0.427, 0.738, 0.162, -s * 0.726)
      k.shape('ball', plum, 0.147 * s, 0.096, 0.361, 0.094, 0.155, 0.137)
      k.shape('ball', 0xff985b, 0.224 * s, -0.056, 0.317, 0.103, 0.08, 0.137)
    }
  } else {
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.341
      k.shape(
        'ball',
        i % 2 ? 0xff8e78 : 0xffdea6,
        0.416 * sin(a),
        0.475 * cos(a) - 0.429,
        -Math.abs(i) * 0.055,
        0.287,
        1.151,
        0.357,
        -a,
      )
    }
    for (const s of sides) k.shape('ball', pink, s * 0.27, -0.409, 0, 0.588, 0.301, 0.234)
    k.shape('light', cream, 0, -0.331, 0.14, 0.407)
    k.shape('ring', gold, 0, 0, -0.167, 1.684)
  }
  for (const s of sides) {
    k.shape('star', lemon, s * 0.729, s * 0.4, 0.195, 0.346, 0.357, 0.132)
    k.shape('light', cream, 0.469 * s, -s * 0.782, 0.257, 0.131)
  }
  return k.finish()
}

export function island(area: 5 | 6) {
  const night = area === 6
  const root = new Group()
  const halo = night ? glow() : undefined,
    moon = night ? glow(true) : undefined
  const kit = new Kit(),
    glints = new Kit()
  const obstacles: number[][] = []
  const props: { bounds: Obstacle[]; show: (visible: boolean) => void }[] = []
  function group(
    x: number,
    z: number,
    r: number,
    h: number,
    yaw: number,
    build: () => void,
    canopy?: [number, number],
  ) {
    const bounds: Obstacle[] = []
    if (r) {
      obstacles.push([x, z, r, h])
      // A little extra space keeps the whole face clear of narrow poles.
      bounds.push({ x, z, w: 2 * r + 1.28, d: 2 * r + 1.28, h, round: true })
    }
    if (canopy) {
      const [width, base] = canopy
      bounds.push({ x, z, w: width, d: width, h, base, round: true })
    }
    const show = kit.cutaway(() => kit.place(x, 0, z, yaw, build))
    props.push({ show, bounds })
    return bounds
  }
  // Bank, shallow ring and distant water.
  for (const [diameter, y, shade] of [
    [240, -1.272, night ? 0x353975 : sea],
    [48, -1.045, night ? 0x3f4188 : 0x35dcca],
    [40, -0.791, night ? 0x6257bd : 0x82f1e0],
    [36.3, -0.473, night ? iris : 0xfff1cc],
    [34, 0, night ? 0x4c8799 : 0xffda92],
  ]) {
    kit.shape('drum', shade, 0, y - 1.024, 0, diameter, 2.048, diameter)
  }
  for (let i = 0; i < 90; i++) {
    const a = i * 2.373,
      r = 17.882 + (i % 21) * 1.357
    const rho = a + pi * 0.37
    glints.shape(
      'pane',
      night ? (i % 2 ? 0x9583f1 : 0xf2a4d6) : 0xddfff9,
      r * cos(a),
      r < 20 ? -0.628 : r < 23 ? -0.929 : -1.204,
      r * sin(a),
      1.116 + (i % 4),
      0.028,
      0.194,
      0,
      rho,
    )
    if (i % 5 === 1) {
      const x = cos(a) * 15.9,
        z = sin(a) * 15.9
      kit.shape('ball', night ? 0x57608a : peach, x, 0.235, z, 1.414, 1.146, 1.833)
      if (night) lantern(kit, x, 1.292, z, i)
    }
  }
  for (let j = 0; j < 20; j++) {
    const a = (2 * pi * j) / 20,
      x = cos(a) * (41 + (j % 4) * 4),
      z = sin(a) * (41 + (j % 4) * 4)
    kit.shape('ball', night ? 0x593e84 : 0x55ca92, x, -1.88, z, 19, 7 + (j % 5) * 2, 15)
    kit.shape('cone', night ? 0x534380 : 0x269da2, x + 4, 2.51, z, 9, 10 + (j % 4) * 3, 11)
    kit.shape('ball', night ? iris : snow, x + 1, 12 + (j % 4), z, 8.47, 1.79, 4.278)
    kit.shape('ball', night ? iris : snow, x + 3, 12.743 + (j % 4), z, 4.271, 2.58, 4.112)
  }
  if (night) {
    moonGateAt(0, -11)
    function moonGateAt(x: number, z: number) {
      const gate = group(x, z, 0, 0, 0, () => moonGate(kit))
      for (const s of sides) {
        obstacles.push([x + s * 2.7, z, 0.374, 6])
        gate.push({ x: x + s * 2.7, z, w: 1.42, d: 1.42, h: 6, round: true })
      }
      gate.push({ x, z, w: 6.2, d: 0.96, base: 4.12, h: 6, round: false })
    }
    moon?.add(root, 5.6, 13, -37, 17.4)
    for (let i = 0; i < 140; i++) {
      const a = i * 2.148
      kit.shape('light', i % 3 ? snow : lemon, 38 * sin(a), 6 + ((i * 4.123) % 26), 38 * cos(a), 0.083 + (i % 4) * 0.06)
    }
    groves.forEach(([x, z], i) => {
      const h = 4.47 + (i % 3) * 0.57
      group(x, z, 0.56, h + 1.337, i * 0.717, () => blossom(kit, h), [7, h - 1.74])
    })
    for (let i = 0; i < 27; i++)
      kit.shape('drum', i % 2 ? 0xaba9ca : 0x847bae, sin(i * 0.431) * 0.741, 0.016, 12 - i * 0.994, 1.876, 0.033, 1.35)
    for (const s of sides)
      for (let i = 0; i < 7; i++) {
        const x = s * 2.74,
          z = 10 - i * 3.77
        kit.box(plum, x, 0.594, z, 0.154, 1.21, 0.154)
        lantern(kit, x, 1.331, z, i)
      }
  } else {
    group(-6, -6, 1.521, 9.8, 0.14, () => lighthouse(kit))
    palms.forEach(([x, z], i) => {
      const h = 3.429 + (i % 4) * 0.51
      group(x, z, 0.513, h + 1.219, i * 0.93, () => palm(kit, h), [5.8, h - 0.53])
    })
    parasols.forEach(([x, z], i) => {
      group(x, z, 0.246, 3.5, i * 0.28, () => umbrella(kit, [cherry, sea, pink, iris][i]), [4.6, 2.19])
    })
    for (const s of sides)
      kit.place(21 * s, -0.83, -20, 1.983 * s, () => {
        kit.shape('ball', cherry, 0, 0, 0, 7, 1.631, 3.38)
        kit.box(plum, 0, 2.352, 0, 0.146, 4.87, 0.146)
        kit.shape('gable', cream, -1, 2.683, 0, 3.364, 4.526, 0.15, 0.233)
        kit.shape('gable', lemon, 1.58, 2.06, 0, 2.527, 3.222, 0.15, -0.364)
      })
  }
  for (let i = 0; i < 174; i++) {
    const a = i * 2.192,
      r = 3 + ((i * 3.37) % 12.964)
    const x = r * cos(a),
      z = r * sin(a)
    kit.shape(
      'drum',
      night ? (i % 2 ? 0x537490 : 0x53a798) : i % 2 ? 0xffe399 : 0xf8c584,
      x,
      0.007,
      z,
      0.211 + (i % 7) * 0.16,
      0.011,
      0.293 + (i % 4) * 0.16,
    )
    if (i % 5) continue
    for (const s of sides) {
      kit.shape('ball', night ? 0x359d87 : pine, x + s * 0.16, 0.12, z, 0.194, 0.537, 0.252, -s * 0.69)
      kit.shape('bead', night ? rose : peach, x + s * 0.205, 0.4, z, 0.324)
    }
    kit.shape('bead', night ? lemon : cherry, x, 0.29, z + 0.047, 0.357)
  }
  const torso = new Vector3()
  function clearView(target: Vector3, eye: Vector3) {
    // Check both the head and the body so the view stays open when walking
    // under an umbrella, even if the top edge of the frame clears the pole.
    torso.copy(target)
    torso.y -= 0.84
    const high = target.distanceTo(eye),
      low = torso.distanceTo(eye)
    for (const prop of props) {
      prop.show(
        viewDistance(prop.bounds, target, eye) >= high - 0.01 && viewDistance(prop.bounds, torso, eye) >= low - 0.01,
      )
    }
  }
  const seaSparkle = glints.finish()
  root.add(kit.finish(), seaSparkle)
  const items = places.map(([x, z]) => {
    const mesh = prize(night)
    halo?.add(mesh, 0, 0, -0.46, 3.7)
    mesh.position.set(x, 1, z)
    root.add(mesh)
    return mesh
  })
  const total = items.length
  let count = 0,
    time = 0,
    finished = false,
    t = 0
  function blocked(x: number, z: number, r = 0.41) {
    return Math.hypot(x, z) + r > 15.461 || obstacles.some(([a, b, w]) => Math.hypot(x - a, z - b) < r + w)
  }
  function heightAt(x: number, z: number) {
    return obstacles.reduce(
      (h, [a, b, r, y]) =>
        Math.max(h, MathUtils.clamp((r + (y > 4 ? 3.8 : 2.4) - Math.hypot(x - a, z - b)) * 1.081, 0, 1) * y),
      0,
    )
  }
  // Aim along the near side of a blocking prop until the prize has a clear
  // approach. Allow enough space for both a walking child and a mounted pet.
  function bearing(x: number, z: number, angle: number, distance: number) {
    const dx = sin(angle),
      dz = -cos(angle)
    let nearest = distance - 1.32
    let turn = 0
    for (const [px, pz, radius] of obstacles) {
      const along = (px - x) * dx + (pz - z) * dz
      if (along <= 0 || along >= nearest) continue
      const side = (pz - z) * dx - (px - x) * dz
      const room = radius + 0.9
      if (Math.abs(side) >= room) continue
      nearest = along
      const tangent = Math.asin(Math.min(1, room / Math.hypot(along, side)))
      turn = (side < 0 ? 1 : -1) * (tangent - Math.atan2(Math.abs(side), along) + 0.04)
    }
    return angle + turn
  }
  function update(dt: number, x: number, y: number, z: number, yaw: number, moving: boolean) {
    // Freeze the moving targets as well as the deadline while a menu is open.
    t += dt
    seaSparkle.position.y = sin(t * 1.192) * 0.067
    seaSparkle.rotation.y = t * 0.013
    let best = Infinity,
      direction = 0
    if (!finished && (time || moving)) time += dt
    items.forEach((v, i) => {
      if (!v.visible) return
      const a = t * (0.84 + 0.078 * i) + i * 0.473
      const [px, pz] = places[i]
      const dx = night ? 1.827 * cos(a) : 0,
        dz = night ? 1.428 * sin(a) : 0
      v.position.set(px + dx, (night ? 1.373 : 0.815) + 0.272 * sin(a * 2.689), pz + dz)
      v.rotation.y = yaw + sin(t * 2 + i) * 0.311
      const d = Math.hypot(x - v.position.x, z - v.position.z)
      if (finished) return
      if (d < 1.53 && y < 2.1) {
        count++
        v.visible = false
        return
      }
      if (d < best) {
        best = d
        direction = Math.atan2(v.position.x - x, z - v.position.z)
      }
    })
    if (count === total || (night && time >= 43)) finished = true
    if (!finished) direction = bearing(x, z, direction, best) + yaw
    return { count, total, time, finished, direction }
  }
  return {
    root,
    night,
    blocked,
    heightAt,
    clearView,
    update,
    dispose() {
      halo?.dispose()
      moon?.dispose()
      discardScenery(root)
    },
  }
}
