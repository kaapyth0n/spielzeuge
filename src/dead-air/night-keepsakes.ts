import * as T from 'three'
import { Forge, gold, edge, brass, black, steel, print, label, tau, seed, type V } from './night-forge'

const top = -Math.PI * 0.5
const half = Math.PI
type Paint = CanvasRenderingContext2D
const ink = '#20152e',
  mint = '#68eacc',
  paper = '#f7d8a6',
  red = '#c82c3d'
function card(
  group: T.Group,
  kit: Forge,
  pos: V,
  w: number,
  h: number,
  twist: number,
  paint: (g: Paint) => void,
  body = 0xc6a785
) {
  kit.box(body, pos, [w, 0.153, h], 0, 0.053, [0, twist, 0])
  const draw = print(768, Math.round((768 * h) / w), (g) => {
    g.scale(768 / w, 768 / w)
    g.fillStyle = paper
    g.fillRect(0, 0, w, h)
    paint(g)
    const random = seed(1708)
    for (let i = 0; i < 9600; i++) {
      g.fillStyle = i % 2 ? '#ffffff31' : '#360f1519'
      g.fillRect(random() * w, random() * h, 0.045, 0.045)
    }
  })
  label(group, draw, [pos[0], pos[1] + 0.085, pos[2]], w, h, [top, twist, 0])
}
function sun(g: Paint) {
  const c = g.createLinearGradient(0, 0.84, 0, 14.4)
  c.addColorStop(0, '#2d2073')
  c.addColorStop(0.21, '#ab2582')
  c.addColorStop(0.48, '#ff8356')
  c.addColorStop(0.61, '#ffca78')
  c.addColorStop(0.62, '#444594')
  c.addColorStop(1, '#110e2a')
  g.fillStyle = c
  g.fillRect(0.75, 0.78, 15.46, 13.71)
  g.fillStyle = '#ffe2a0'
  g.beginPath()
  g.arc(9, 7.27, 2.77, 0, tau)
  g.fill()
  const rnd = seed(91)
  for (let i = 0; i < 120; i++) {
    const t = rnd()
    g.fillStyle = ['#7b588c', '#e75652', '#ffaf80', '#fda3a2', '#ffd58a'][i % 5]
    g.fillRect(8.7 + (rnd() - 0.5) * (1.8 + t * 4), 9.2 + t * 4.9, rnd() * 1.34, 0.04 + t * 0.052)
  }
  g.fillStyle = '#36204b'
  for (let s = 0; s < 2; s++) {
    g.beginPath()
    g.moveTo(s ? 16.2 : 0.78, 9.37)
    for (let i = 0; i <= 17; i++) {
      const d = ((s ? 5.4 : 7.85) * i) / 17
      g.lineTo(s ? 16.2 - d : 0.79 + d, 8.56 + d * 0.12 - rnd() * 0.47)
    }
    g.closePath()
    g.fill()
  }
  for (let i = 0; i < 7; i++) {
    g.strokeStyle = ink
    g.lineWidth = 0.055
    const x = 6 + rnd() * 6,
      y = 3 + rnd() * 2.2
    g.beginPath()
    g.moveTo(x - 0.36, y - 0.08)
    g.lineTo(x, y + 0.13)
    g.lineTo(x + 0.34, y - 0.09)
    g.stroke()
  }
  // A low spit of sand in the foreground bears the two runners' tracks.
  const shore = g.createLinearGradient(4, 10, 3, 14.4)
  shore.addColorStop(0, '#e39166')
  shore.addColorStop(1, '#763347')
  g.beginPath()
  g.moveTo(0.76, 9.71)
  g.bezierCurveTo(9.56, 10.05, 7.36, 11.02, 6.65, 11.66)
  g.bezierCurveTo(6.39, 12.41, 7.85, 13.43, 9.39, 14.45)
  g.lineTo(0.76, 14.45)
  g.closePath()
  g.fillStyle = shore
  g.fill()
  g.save()
  g.clip()
  for (let i = 0; i < 230; i++) {
    g.fillStyle = i % 3 ? '#3c234233' : '#ffd48955'
    g.fillRect(0.76 + 9 * rnd(), 9.96 + 4.4 * rnd(), 0.06 + rnd() * 0.1, 0.057)
  }
  g.restore()
  g.fillStyle = '#472133'
  g.font = 'italic 1.1px Georgia'
  g.fillText('07 • 08   19:45', 1.04, 16.75)
}
function vega(group: T.Group, g: Forge) {
  card(group, g, [-3, 0.09, 0], 17, 18, 0.184, sun)
  g.ring(edge, [8, 0.39, -3.18], 2.42, 0.25, brass)
  g.ring(gold, [8.04, 0.42, -3.19], 2.14, 0.15, brass)
  for (const s of [-1, 1]) {
    const sub = new T.Group()
    sub.position.set(8, 0, -3.21)
    sub.rotation.y = s > 0 ? 0.37 : -0.62
    group.add(sub)
    const key = new Forge()
    if (s === 1) {
      key.box(steel, [0, 0.331, 9.1], [1.33, 0.42, 7.43], brass, 0.12)
      key.box(black, [0, 0.58, 9.13], [0.23, 0.031, 5.83])
      for (let j = 0; j < 5; j++)
        key.box(steel, [0.7, 0.34, 9 + j * 0.75], [0.56 + (j % 3) * 0.214, 0.38, 0.49], brass, 0.089)
      key.box(black, [0, 0.83, 4.14], [4.54, 1.26, 4.58], 0, 0.61)
      key.box(0xd81021, [0, 1.45, 4.26], [3.6, 0.38, 3.52], brass, 0.173)
      for (let k = 0; k < 3; k++)
        key.box(edge, [0.15 - k * 0.51, 1.65, 3.47 + k * 0.62], [1.67 - k * 0.27, 0.12, 0.19], brass, 0, [0, 0.17, 0])
    } else {
      key.ring(gold, [0, 0.87, 2.34], 0.81, 0.16, brass, [0, 0, 0.92])
      key.box(0x086975, [0, 0.55, 6.32], [4.14, 0.88, 7.4], 0, 0.36)
      key.box(gold, [0, 1, 6.32], [3.78, 0.11, 6.77], brass, 0.05)
      const mark = print(268, 512, (g) => {
        g.fillStyle = '#16313f'
        g.fillRect(0, 0, 268, 512)
        g.fillStyle = '#ffd994'
        g.font = 'bold italic 162px Georgia'
        g.fillText('07', 35, 290)
        g.fillRect(32, 321, 199, 7)
      })
      label(sub, mark, [0, 1.1, 6.32], 3.54, 6.46, [top, 0, 0])
    }
    key.mount(sub, group.userData.material as T.Material)
  }
}

function ruslan(group: T.Group, g: Forge) {
  for (const j of [0, 1]) {
    card(group, g, [j * 2 - 1, 0.09 + j * 0.18, j * 6.37 - 3.54], 22, 8, 0.27 - j * 0.4, (c) => {
      c.fillStyle = j ? '#cb7c35' : '#113e45'
      c.fillRect(0.34, 0.36, 21.32, 7.28)
      c.fillStyle = j ? '#ffdeae' : '#bae0cb'
      c.fillRect(0.41, 0.44, 21.18, 7.13)
      c.fillStyle = ink
      c.fillRect(0.5, 0.53, 15.5, 1.77)
      c.font = '900 italic 1.32px Georgia'
      c.fillStyle = paper
      c.fillText('AURORA   /   07', 1, 1.87)
      c.fillStyle = ink
      for (let i = 0; i < 26; i++) c.fillRect(16.82, 0.14 + i * 0.3, 0.097, 0.192)
      c.font = '900 3.26px Georgia'
      c.fillText('06:00', 0.94, 5.61, 8.34)
      c.fillText('4' + (j + 2), 17.57, 5.16, 3.54)
      c.font = '.61px monospace'
      c.fillText('0138  00  0 7  1' + j, 0.93, 6.96)
      for (let i = 0; i < 41; i++) c.fillRect(10 + i * 0.142, 5.27, 0.033 + 0.038 * (i % 3), 1.79)
      c.strokeStyle = ink
      c.lineWidth = 0.084
      c.strokeRect(10, 2.89, 5.82, 1.63)
      c.fillRect(10.43, 3.34, 4.25, 0.78)
      c.beginPath()
      c.moveTo(15, 3.7)
      c.lineTo(14.24, 2.93)
      c.lineTo(14.24, 4.44)
      c.fill()
      c.font = '.72px monospace'
      c.fillText('07 • 0' + (j + 1), 17.81, 6.83)
      c.fillStyle = '#421127'
      c.strokeStyle = red
      c.lineWidth = 0.11
      c.beginPath()
      c.moveTo(19.43, 2.77)
      c.bezierCurveTo(16.13, 0.91, 18.79, 0.31, 19.43, 1.29)
      c.bezierCurveTo(20.07, 0.31, 22.73, 0.91, 19.43, 2.77)
      c.fill()
      c.stroke()
    })
  }
  for (let i = 0; i < 2; i++) {
    const x = 9.4 + i * 3.3,
      z = 7.49 - i * 2.1
    g.disc(gold, [x, 0.61, z], 1.61, 0.39, brass)
    g.ring(edge, [x, 0.83, z], 1.29, 0.093, brass)
    for (let j = 0; j < 3; j++) g.box(edge, [x, 0.83, z + (j - 1) * 0.39], [1.38 - 0.12 * j, 0.14, 0.2], brass)
  }
}

function kira(group: T.Group, g: Forge) {
  card(
    group,
    g,
    [2, 0.129, 0.19],
    21,
    14,
    -0.158,
    (c) => {
      c.fillStyle = '#693048'
      c.fillRect(0, 0, 21, 14)
      c.fillStyle = '#ae365e'
      c.beginPath()
      c.moveTo(0, 14)
      c.lineTo(10.5, 5)
      c.lineTo(21, 14)
      c.fill()
      c.fillStyle = '#db5171'
      c.beginPath()
      c.moveTo(0, 0)
      c.lineTo(10.5, 9.1)
      c.lineTo(21, 0)
      c.fill()
      c.strokeStyle = paper
      c.lineWidth = 0.036
      for (const s of [0, 1]) {
        c.beginPath()
        c.moveTo(0.4, 0.25 + s * 0.19)
        c.lineTo(10.5, 8.67 - s * 0.29)
        c.lineTo(20.6, 0.25 + s * 0.19)
        c.stroke()
      }
      c.strokeRect(0.46, 0.29, 20.06, 13.34)
    },
    0x892934
  )
  card(group, g, [-6, 0.335, -1], 9.2, 15, 0.36, (c) => {
    c.fillStyle = ink
    c.fillRect(0, 0, 9.2, 15)
    c.strokeStyle = '#ffae87'
    c.lineWidth = 0.074
    c.strokeRect(0.37, 0.37, 8.46, 14.26)
    c.fillStyle = '#f66a85'
    c.font = '900 italic 1.65px Georgia'
    c.fillText('02 / 02', 1.46, 2.41)
    c.font = '1.02px Georgia'
    c.fillStyle = paper
    c.fillText('23:47', 3.3, 13.62)
    for (let i = 0; i < 23; i++) {
      c.strokeStyle = i % 2 ? '#ff6d8d' : mint
      c.beginPath()
      c.ellipse(4.6 + 1.26 * Math.sin(i * 0.17), 4 + i * 0.33, 2.47, 0.72, i * 0.29, 0, tau)
      c.stroke()
    }
  })
  const pos: V = [2.5, 0.55, 1.7]
  for (let i = 0; i < 17; i++)
    g.bead(
      0xb40728,
      [pos[0] + 1.54 * Math.sin((i * tau) / 17), pos[1] - 0.17, pos[2] + 1.54 * Math.cos((i * tau) / 17)],
      0.44 + (i % 3) * 0.073
    )
  g.disc(0xc10c2d, pos, 1.72, 0.66)
  g.ring(0xff7956, [2.5, 0.91, 1.7], 1.42, 0.14, brass)
  for (const s of [-1, 1])
    g.tube(
      edge,
      [
        [2.5, 0.96, 2.56],
        [2.5 + s * 0.83, 0.96, 1.68],
        [2.5 + s * 0.59, 0.96, 1.04],
        [2.5, 0.96, 1.32],
      ],
      0.124,
      brass
    )
}

// Most shots use the single static batch. For a close interaction
// detach just the moving part around its local spindle.
function spindle(
  group: T.Group,
  g: Forge,
  x: number,
  z: number,
  motion: T.Group[] | undefined,
  build: (piece: Forge) => void
) {
  if (!motion) return build(g)
  const piece = new Forge()
  const pivot = new T.Group()
  pivot.position.set(x, 0, z)
  group.add(pivot)
  motion.push(pivot)
  build(piece)
  piece.mount(pivot, group.userData.material).position.set(-x, 0, -z)
}
function sol(group: T.Group, g: Forge, motion?: T.Group[]) {
  card(group, g, [-2, 0.11, 0.44], 22, 16, 0.21, (c) => {
    c.fillStyle = '#141735'
    c.fillRect(0, 0, 22, 16)
    const rnd = seed(22)
    for (let i = 0; i < 210; i++) {
      c.fillStyle = i % 3 ? '#7cccee' : paper
      const w = rnd() * 0.086 + 0.014
      c.fillRect(22 * rnd(), 16 * rnd(), w, w)
    }
    c.strokeStyle = '#4586b7'
    for (let i = 0; i < 8; i++) {
      c.lineWidth = 0.021
      c.beginPath()
      c.arc(10, 8, 2 + i * 0.75, 0, tau)
      c.stroke()
      for (const s of [-1, 1]) {
        c.beginPath()
        c.moveTo(10, 8)
        c.lineTo(10 + s * 7.26 * Math.cos((i * tau) / 15), 8 + s * 7.26 * Math.sin((i * tau) / 15))
        c.stroke()
      }
    }
    c.strokeStyle = paper
    c.lineWidth = 0.049
    c.strokeRect(0.47, 0.33, 21.06, 15.34)
    c.font = 'italic .816px Georgia'
    c.fillStyle = paper
    c.fillText('07 • 14º 33′', 0.91, 1.48)
    c.beginPath()
    for (const [x, y] of [
      [3, 5],
      [5, 7],
      [7, 6],
      [9, 9],
      [7, 12],
      [4, 11],
      [5, 7],
    ]) {
      c.lineTo(x, y)
      c.fillRect(x - 0.1, y - 0.28, 0.2, 0.56)
      c.fillRect(x - 0.28, y - 0.1, 0.56, 0.2)
    }
    c.stroke()
  })
  const x = 4,
    z = -0.41
  g.disc(gold, [x, 1.29, z], 5.65, 2.05, brass, undefined, 72)
  g.ring(edge, [x, 2.3, z], 5.31, 0.45, brass)
  g.disc(0x142434, [x, 2.35, z], 4.92, 0.17)
  g.ring(edge, [x, 1.91, z - 6.46], 1.32, 0.34, brass)
  for (let i = 0; i < 64; i++) {
    const t = (tau * i) / 64
    const r = i % 8 ? 0.39 : 1.04
    g.box(
      i % 8 ? edge : 0x9fe5df,
      [x + Math.sin(t) * (4.66 - 0.5 * r), 2.51, z + Math.cos(t) * (4.66 - 0.5 * r)],
      [0.094, 0.12, r],
      brass,
      0,
      [0, t, 0]
    )
  }
  spindle(group, g, x, z, motion, (piece) => {
    for (const s of [-1, 1]) {
      piece.tube(
        s === 1 ? edge : 0xff3120,
        [
          [x, 2.77, z],
          [x + 0.8 * s, 2.77, z + 1.64 * s],
          [x + 1.66 * s, 2.77, z + 3.46 * s],
        ],
        0.344,
        brass
      )
    }
  })
  g.bead(gold, [x, 2.98, z], 0.61, brass)
}

function grom(group: T.Group, g: Forge) {
  card(group, g, [-2, 0.18, 0.91], 18, 12, -0.16, (c) => {
    c.fillStyle = '#244055'
    c.fillRect(0, 0, 18, 12)
    c.lineWidth = 0.081
    c.strokeStyle = '#bb9972'
    c.setLineDash([0.34, 0.18])
    c.strokeRect(0.36, 0.36, 17.26, 11.25)
    c.beginPath()
    c.moveTo(0.64, 5.72)
    c.lineTo(14.87, 2)
    c.stroke()
    c.strokeStyle = '#65818e'
    c.lineWidth = 0.03
    c.setLineDash([])
    for (let i = -12; i < 18; i += 0.138) {
      c.beginPath()
      c.moveTo(i, 0)
      c.lineTo(i + 12, 12)
      c.stroke()
    }
    c.fillStyle = '#bc6335'
    c.fillRect(1, 8.84, 4.62, 2.08)
    c.font = 'italic 1.42px Georgia'
    c.fillStyle = ink
    c.fillText('07', 2.24, 10.32)
  })
  // His stopped watch points precisely to four. The leather strap hides
  // a patch of the stitching he is repairing for the passenger.
  const watch = new T.Group()
  watch.position.set(-5.4, 0.51, 1.18)
  watch.rotation.y = -0.41
  group.add(watch)
  const casework = new Forge()
  casework.box(0x743c26, [0, 0.21, 0.11], [3.32, 0.42, 15.46], 0, 0.21)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 15; i++) {
      const z = i * 0.96 - 7.18
      casework.box(edge, [s * 1.36, 0.44, z], [0.064, 0.05, 0.49])
    }
    casework.rod(gold, [-1.88, 0.5, s * 3.94], [1.88, 0.5, s * 3.94], 0.16, brass)
  }
  for (let i = 0; i < 3; i++) casework.disc(black, [0, 0.47, 5.13 + i * 1.06], 0.24, 0.078)
  casework.disc(gold, [0, 0.76, 0], 3.84, 1.36, brass)
  casework.ring(edge, [0, 1.49, 0], 3.54, 0.18, brass)
  casework.rod(gold, [3.72, 0.69, 0], [4.32, 0.69, 0], 0.49, brass)
  const dial = print(520, 520, (c) => {
    c.translate(260, 260)
    c.beginPath()
    c.arc(0, 0, 259, 0, tau)
    c.fillStyle = ink
    c.fill()
    c.font = '900 48px Georgia'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    for (let i = 0; i < 60; i++) {
      const t = (i * tau) / 60
      c.fillStyle = i % 5 ? '#b98c67' : paper
      if (i % 5 === 0) c.fillText(String(i ? i / 5 : 12), 180 * Math.sin(t), -180 * Math.cos(t))
      c.save()
      c.rotate(t)
      c.fillRect(-3, -243, 6, i % 5 ? 12 : 26)
      c.restore()
    }
    c.fillStyle = paper
    c.fillRect(-7, -164, 14, 192)
    c.save()
    c.rotate(tau / 3)
    c.fillStyle = '#ff9f45'
    c.fillRect(-10, -142, 20, 167)
    c.restore()
    c.fillStyle = red
    c.beginPath()
    c.arc(0, 0, 17, 0, tau)
    c.fill()
    c.strokeStyle = '#c1eaff'
    c.lineWidth = 3
    c.beginPath()
    c.moveTo(-44, 251)
    c.lineTo(-117, 142)
    c.lineTo(-76, 101)
    c.lineTo(-88, 64)
    c.lineTo(-64, 17)
    c.moveTo(-76, 101)
    c.lineTo(15, 76)
    c.stroke()
  })
  label(watch, dial, [0, 1.53, 0], 6.9, 6.9, [top, 0, 0])
  casework.mount(watch, group.userData.material as T.Material)
  for (const y of [0.44, 7.16]) g.disc(gold, [6.4, y, -0.4], 3, 0.68, brass)
  g.disc(0x922334, [6.4, 3.7, -0.4], 2.45, 6.2)
  for (let j = 0; j < 31; j++)
    g.ring(j % 3 ? 0xdb3345 : 0xb52938, [6.4, 0.93 + j * 0.19, -0.4], 2.4, 0.16, 0, [
      half * 0.5,
      0,
      0.06 * Math.sin(j * 1.562),
    ])
  g.disc(black, [6.4, 7.56, -0.4], 1.02, 0.16)
  g.tube(
    0xff4958,
    [
      [4, 2.6, 0.15],
      [1.44, 0.55, 1.78],
      [-3.63, 0.43, -2.61],
      [-7.88, 0.45, -2.62],
      [-8.23, 0.45, 1.71],
      [-3.64, 0.45, 3.49],
      [0.14, 0.45, 5.69],
    ],
    0.098
  )
  g.rod(steel, [-0.11, 0.53, 5.12], [-6.74, 0.53, -1.7], 0.102, brass)
  g.ring(edge, [0.17, 0.54, 5.37], 0.31, 0.089, brass)
}
function nika(group: T.Group, g: Forge, motion?: T.Group[]) {
  g.box(0x1d152c, [0, 1, 0], [20.6, 1.96, 12.58], 0, 0.49, [0, 0.07, 0])
  card(group, g, [0, 2.04, -0.2], 19.6, 10.72, 0.07, (c) => {
    c.fillStyle = ink
    c.fillRect(0, 0, 19.6, 10.72)
    c.fillStyle = '#ffdcb6'
    c.fillRect(0.56, 0.64, 18.48, 2.81)
    c.fillStyle = ink
    c.font = 'italic 900 2.45px Georgia'
    c.fillText('89.9', 1.08, 2.9)
    c.fillStyle = red
    c.fillRect(16.55, 0.98, 1.78, 1.99)
    c.fillStyle = '#fff5cf'
    c.font = '900 1.36px Georgia'
    c.fillText('A', 16.86, 2.44)
    for (let i = 0; i < 4; i++) {
      c.fillStyle = ['#481146', '#a41445', '#f03c4c', '#fca653'][i]
      c.fillRect(0.56, 7.4 + i * 0.53, 18.48, 0.5)
    }
    c.fillStyle = paper
    c.fillRect(7.46, 4.41, 4.74, 2.16)
    c.fillStyle = '#2d1f39'
    c.fillRect(7.61, 4.54, 4.44, 1.89)
    c.fillStyle = red
    for (let i = 0; i < 27; i++) {
      const t = 1.6 * Math.abs(Math.sin(0.41 * i) * Math.cos(0.73 * i))
      c.fillRect(7.18 + i * 0.314, 2.33 - t * 0.5, 0.204, 0.186 + t)
    }
  })
  for (const s of [-1, 1]) {
    const x = s * 4.63,
      z = -s * 0.32
    g.disc(0xcd967e, [x, 2.24, z], 1.76, 0.17)
    g.disc(black, [x, 2.35, z], 1.41, 0.138)
    spindle(group, g, x, z, motion, (piece) => {
      for (let i = 0; i < 6; i++)
        piece.box(
          0xffdabd,
          [x + 1.28 * Math.sin((i * tau) / 6), 2.45, z + 1.28 * Math.cos((i * tau) / 6)],
          [0.46, 0.21, 0.56],
          0,
          0.082,
          [0, (i * tau) / 6, 0]
        )
    })
    for (const y of [-1, 1]) g.disc(steel, [s * 9.41 + y * 0.343, 2.26, y * 4.77 - s * 0.665], 0.262, 0.19, brass)
  }
}
export function keepsake(scene: T.Scene, material: T.Material, id: number, motion?: T.Group[]) {
  const parcel = new T.Group()
  parcel.position.set(1, 0, 66)
  parcel.rotation.y = -0.086
  scene.add(parcel)
  const g = new Forge()
  parcel.userData.material = material
  ;[vega, ruslan, kira, sol, grom, nika][id](parcel, g, motion)
  g.mount(parcel, material)
  return parcel
}
