import * as T from 'three'
import { Pattern } from './actors-mesh'
import { steam } from './night-carriage'
import { Forge, brass, gold, black as dark, label, print, seed, tau } from './night-forge'

type Clock = { value: number }
type Action = (elapsed: number, reduced: boolean) => void
const smooth = T.MathUtils.smoothstep,
  flat = -Math.PI / 2

// This drawing lives in the actual instant print, following its tilt
// and grain. The smiling driver is only legible in the tabletop close-up.
function mirror(item: T.Group) {
  const map = print(640, 260, (g) => {
    function stroke(d: string, c: string, w: number) {
      g.lineWidth = w
      g.strokeStyle = c
      g.stroke(new Path2D(d))
    }
    function paint(d: string, c: string) {
      g.fillStyle = c
      g.fill(new Path2D(d))
    }
    const ink = '#231436'
    g.lineCap = g.lineJoin = 'round'
    g.beginPath()
    g.roundRect(5, 6, 630, 245, 60)
    g.fillStyle = ink
    g.fill()
    g.strokeStyle = '#ffc184'
    g.lineWidth = 5
    g.stroke()
    g.beginPath()
    g.roundRect(21, 19, 598, 209, 49)
    g.clip()
    const sky = g.createLinearGradient(0, 0, 0, 245)
    sky.addColorStop(0, '#6e4773')
    sky.addColorStop(0.57, '#ffac74')
    sky.addColorStop(1, '#bf5950')
    g.fillStyle = sky
    g.fillRect(0, 0, 640, 245)
    paint('M0 135 L50 131 L121 92 L209 142 L234 136 L330 190 L55 223Z', '#643556')
    paint('M274 234 Q300 194 341 187 L367 155 L486 191 L565 247Z', '#ab3249')
    paint(
      'M261 242 Q240 195 285 155 Q246 83 345 22 Q382 -28 468 14 Q570 42 509 159 L554 255 L434 221 L426 124 L353 189 L279 244Z',
      ink
    )
    paint('M321 70 Q343 15 433 34 Q496 51 455 151 Q432 196 388 208 Q345 209 319 144Z', '#ffc691')
    paint('M320 75 Q335 28 402 11 L457 40 L391 86 L407 63 Q380 87 344 90 L365 65Z', '#de715e')
    paint(
      'M291 146 Q274 1 414 4 Q526 9 464 148 Q458 74 436 58 Q411 94 380 90 L403 55 Q374 88 332 96 L360 59 L318 116Z',
      '#331841'
    )
    stroke('M291 81 Q339 12 389 20 M319 68 L353 42 M466 37 Q492 72 485 107', '#715277', 7)
    stroke('M333 110 Q348 95 364 107 M390 102 Q413 88 438 102', ink, 5)
    stroke('M335 129 Q349 116 363 126 M397 121 Q415 108 431 117', ink, 8)
    stroke('M377 126 L372 143 L379 145', '#b45553', 4)
    paint('M357 159 Q391 169 419 150 Q398 205 357 159', '#aa334b')
    paint('M362 161 Q389 168 414 154 Q394 180 362 161', '#fff0c9')
    for (const x of [331, 411]) for (let j = 0; j < 3; j++) stroke('M' + (x + j * 8) + ' 146l5 -9', '#ef8670', 4)
    stroke('M592 2 L557 240 M229 2 L186 233', ink, 16)
    stroke('M81 250 Q221 137 331 245', ink, 23)
    paint('M112 0 L185 0 L60 250 L2 250Z M205 0 L227 0 L111 250 L89 250Z M493 0 L503 0 L374 250 L357 250Z', '#fff9c438')
    const rnd = seed(26)
    for (let i = 0; i < 2700; i++) {
      g.fillStyle = i % 2 ? '#46214039' : '#ffd97e43'
      g.fillRect(rnd() * 640, rnd() * 260, 2, 2)
    }
  })
  label(item, map, [-3.78, 0.207, -4.15], 12.97, 5.27, [flat, 0.184, 0]).renderOrder = 2
}

function tea(scene: T.Scene, surface: T.Material, time: Clock): Action {
  const group = new T.Group()
  const g = new Forge()
  const x = -15.2,
    z = 68
  g.disc(dark, [x, 0.32, z], 8.3, 0.49)
  g.lathe(
    0xffe4b2,
    [x, 0.55, z],
    [
      [3, 0],
      [3.7, 0.5],
      [5.52, 4.9],
      [5.7, 8.5],
      [5.18, 8.52],
      [4.96, 6.9],
      [4.71, 3.1],
    ]
  )
  g.ring(gold, [x, 8.91, z], 5.56, 0.23, brass)
  g.tube(
    0xffe4b2,
    [
      [x + 5, 7.2, z],
      [x + 7.6, 7.56, z],
      [x + 8.8, 5.71, z],
      [x + 7.47, 3.73, z],
      [x + 5, 2.84, z],
    ],
    0.62
  )
  g.mount(group, surface)
  const fill = new Forge()
  fill.disc(0x632128, [0, 0, 0], 5.07, 0.45)
  fill.ring(0xf0a25b, [0, 0.25, 0], 4.83, 0.145)
  const cup = fill.mount(group, surface)
  const flow = new Forge()
  flow.tube(
    0xd77329,
    [
      [0, 0, 0],
      [-0.46, 6, 2.1],
      [-2.77, 13, 6.9],
      [-7.35, 21, 13],
      [-15, 27, 19],
    ],
    0.36,
    brass
  )
  const stream = flow.mount(group, surface)
  const circle = new Forge()
  circle.ring(0xffd899, [0, 0.27, 0], 1, 0.057)
  const ripple = circle.mount(group, surface)
  steam(group, time, x, z)
  scene.add(group)
  return (t, reduced) => {
    group.visible = t >= 0
    const amount = reduced ? 1 : smooth(t, 0.36, 1.67)
    cup.position.set(x, 4.13 + 4.1 * amount, z)
    stream.position.copy(cup.position)
    stream.visible = amount > 0 && amount < 1
    stream.scale.setScalar(1 - smooth(t, 1.45, 1.67))
    ripple.position.copy(cup.position)
    ripple.visible = !reduced && t < 1.95
    ripple.scale.setScalar(0.56 + 3.68 * ((Math.max(0, t) * 2.56) % 1))
  }
}

function inkblot(item: T.Group): Action {
  const warm = print(512, 512, (g) => {
    const glow = g.createRadialGradient(256, 256, 5, 256, 256, 251)
    glow.addColorStop(0, '#ffebac')
    glow.addColorStop(0.62, '#ff9967cc')
    glow.addColorStop(1, '#ff7e4200')
    g.fillStyle = glow
    g.fillRect(0, 0, 512, 512)
  })
  const stain = print(512, 512, (g) => {
    g.translate(256, 272)
    for (const s of [-1, 1]) {
      g.save()
      g.scale(s, 1)
      g.fillStyle = '#320f42'
      g.fill(new Path2D('M4 -3 Q32 -112 137 -154 C211 -180 148 -10 94 5 C165 50 86 132 58 138 Q19 128 4 0'))
      g.fillStyle = '#9b2151'
      g.fill(new Path2D('M22 -12 Q63 -110 141 -132 Q120 -45 22 -12 M27 14 Q113 10 63 113Z'))
      g.lineWidth = 6
      g.strokeStyle = '#381447'
      g.stroke(new Path2D('M1 12 Q1 -103 47 -84'))
      const rnd = seed(73)
      for (let j = 0; j < 35; j++) {
        g.beginPath()
        const x = 65 + rnd() * 133
        g.arc(x, -1.15 * x + rnd() * 73, rnd() * 5, 0, tau)
        g.fill()
      }
      g.fillStyle = '#ffd789'
      for (const [x, y, r] of [
        [51, 44, 12],
        [93, -84, 16],
        [113, -97, 7],
        [76, -66, 5],
      ]) {
        g.beginPath()
        g.arc(x, y, r, 0, tau)
        g.fill()
      }
      g.restore()
    }
  })
  const back = label(item, warm, [7, 0.32, -0.62], 10.93, 10.93, [flat, -0.158, 0])
  back.renderOrder = 2
  const wings = label(item, stain, [7, 0.34, -0.62], 9.85, 9.85, [flat, -0.158, 0])
  wings.renderOrder = 3
  const ink = new Forge()
  for (const side of [-1, 1]) ink.disc(0x451143, [7 + side * 0.45, 0.36, -0.62 - side * 0.075], 0.42, 0.05)
  ink.mount(item, item.userData.material)
  return (t, reduced) => {
    const value = reduced ? 1 : smooth(t, 0.54, 1.46)
    back.visible = wings.visible = t >= 0
    back.material.opacity = 0.88 * value
    wings.material.opacity = value
  }
}

function playerHand(scene: T.Scene, surface: T.Material): Action {
  // A scar crosses the back of the player's right hand. The fingers
  // flatten in order from the middle knuckle to the little fingertip.
  const p = new Pattern([])
  p.rim = 0
  const skin = 0xc47857
  p.loft(
    skin,
    [
      [-5.6, 2.8, 0.96, 0.19],
      [-4.1, 4.37, 1.26, 0.01],
      [-1, 4.61, 1.56],
      [2.5, 4.21, 1.72, 0.12],
      [5.8, 3.03, 1.54],
      [13, 3.22, 1.51],
    ],
    22,
    0.84
  )
  for (let j = 0; j < 4; j++) {
    const x = j * 2.11 - 3.03
    const l = [10.74, 11.43, 10.86, 9.31][j]
    const r = j === 3 ? 0.84 : 1
    p.lock(
      skin,
      [
        [x, -3.6, -0.1],
        [x * 1.06, -6.6, -0.26],
        [x * 1.28, -l + 1.63, 0.18],
        [x * 1.31, -l, 0.48],
        [x * 1.31, -l - 0.47, 0.47],
      ],
      [1.17, r, 0.93 * r, 0.76 * r, 0.28]
    )
    p.gem(0xffb88b, [x * 1.28, -l + 0.52, -0.39], 0.56 * r, 0.79, 0.19)
    p.line(
      0xae6345,
      [
        [x - 0.41, -6.72, -1.16 * r],
        [x + 0.23, -6.82, -1.19 * r],
      ],
      [0.044, 0.072]
    )
  }
  p.lock(
    skin,
    [
      [-2.36, 1.2, 0],
      [-4.17, -1, 0.16],
      [-6.14, -3.41, 0.29],
      [-7.15, -5.61, 0.61],
      [-7.09, -6.24, 0.73],
    ],
    [2.13, 1.63, 1.12, 1, 0.59]
  )
  p.gem(0xfeb289, [-7.34, -5.63, -0.24], 0.54, 0.67, 0.16)
  p.rim = 0.31
  p.line(
    0xfdbd91,
    [
      [-2.87, -2.72, -1.05],
      [-1.04, -0.91, -1.58],
      [0.37, -0.84, -1.61],
      [0.97, 0.36, -1.57],
      [1.96, 1.22, -1.48],
      [2.29, 3.52, -1.3],
    ],
    [0.07, 0.12, 0.12, 0.087, 0.15, 0.04]
  )
  p.line(
    0xffd1aa,
    [
      [-1.04, -0.91, -1.59],
      [-0.84, 0.01, -1.62],
      [-1.42, 0.78, -1.48],
    ],
    [0.02, 0.11, 0.025]
  )
  p.loft(
    0x1d203a,
    [
      [5.71, 3.09, 1.91],
      [6.14, 3.84, 2.46],
      [8.48, 3.95, 2.47],
      [9.21, 4.72, 3.44],
      [31, 5.6, 4.1],
    ],
    18
  )
  p.loft(
    0xd8254b,
    [
      [6.58, 3.96, 2.55],
      [7.73, 3.96, 2.55],
    ],
    18
  )
  const mesh = new T.Mesh(p.finish(), surface)
  mesh.rotation.set(Math.PI / 2, 0.29, 0, 'YXZ')
  mesh.layers.enable(4)
  scene.add(mesh)
  return (t, reduced) => {
    mesh.visible = t >= 0
    const lift = reduced ? 1 : smooth(t, 0.2, 1.21)
    mesh.position.set(11.51, 2.06, 72.4 + 13 * (1 - lift))
    mesh.rotation.y = 0.37 - lift * 0.13
  }
}

export function gesture(
  scene: T.Scene,
  item: T.Group,
  surface: T.ShaderMaterial,
  id: number,
  time: Clock,
  motion: T.Group[]
) {
  const center = new T.Vector3().fromArray(
    [
      [-2, 0.15, 56],
      [-16, 6, 61],
      [3, 0.35, 57],
      [2.3, 2, 57],
      [8, 2.5, 68.2],
      [0, 2.2, 57],
    ][id]
  )
  const width = [25, 44, 23, 21, 30, 23][id]
  let act: Action | undefined
  if (id === 0) mirror(item)
  if (id === 1) act = tea(scene, surface, time)
  if (id === 2) act = inkblot(item)
  if (id === 3)
    act = (t, reduced) => {
      const u = reduced ? 1 : smooth(t, 0.52, 1.35)
      const wobble = t > 1.29 && !reduced ? Math.sin((t - 1.29) * 15) * Math.exp(-(t - 1.29) * 4) * 0.26 : 0
      motion[0].rotation.y = t < 0 ? 0 : 0.93 * (1 - u) - 0.362 * u + wobble
    }
  if (id === 4) act = playerHand(scene, surface)
  if (id === 5) {
    const meter = new Forge()
    for (let i = 0; i < 11; i++) {
      const a = 0.32 + Math.abs(Math.sin(i * 1.38) * 0.81)
      meter.box(i < 7 ? 0x40f5ca : 0xff4c49, [(i - 5) * 0.36, 0, 0], [0.24, 0.042, a], 2.31)
    }
    const level = meter.mount(item, surface)
    level.position.set(0, 2.24, 0)
    level.rotation.y = 0.07
    act = (t, reduced) => {
      const spin = t < 0 || reduced ? 0 : Math.min(1.64, t)
      for (const part of motion) part.rotation.y = 4.93 * spin * (1 - spin / 3.28)
      level.visible = t >= 0
      level.scale.z = reduced ? 0.08 : Math.max(0.09, (0.74 + 0.25 * Math.cos(t * 21)) * (1 - smooth(spin, 0.87, 1.64)))
    }
  }
  function play(t: number, reduced: boolean) {
    act?.(t, reduced)
    const beam = t < 0 ? 0 : reduced ? 1 : smooth(t, 0.36, 1.18)
    const pos = surface.uniforms.raking.value as T.Vector3
    pos.set(center.x, center.z, beam * 0.38)
  }
  return { center, width, play }
}
