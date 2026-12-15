import * as T from 'three'
import {
  Forge,
  gold,
  edge,
  brass,
  black,
  wood,
  steel,
  luminous,
  lampX,
  lampZ,
  print,
  label,
  tau,
  type V,
} from './night-forge'
import { windowScene } from './night-window'

function lightShade(g: Forge) {
  const pos: V = [lampX, 0, lampZ]
  g.lathe(
    0x261725,
    pos,
    [
      [0, 0.03],
      [8.6, 0.03],
      [9, 0.4],
      [9, 1],
      [7, 1.14],
      [6.3, 1.73],
      [4, 2.1],
      [2, 2.5],
      [1.5, 4.2],
      [1, 6],
      [1, 32],
      [3, 34],
      [4, 36],
    ],
    brass
  )
  g.ring(edge, [lampX, 1.14, lampZ], 8.3, 0.26, brass)
  for (const [h, r] of [
    [2.24, 4.1],
    [3.73, 2.1],
    [6, 1.18],
    [29, 1.3],
    [32.6, 2.5],
    [35, 4.7],
  ]) {
    g.disc(gold, [lampX, h, lampZ], r, 0.73, brass)
  }
  g.disc(gold, [lampX, 19, lampZ], 0.84, 25, brass)
  g.bead(0xffe6aa, [lampX, 36, lampZ], 4.63, 2.8)
  const shells = [
    [32, 13.3, 0xffdb8b],
    [34.5, 13.4, 0xffba57],
    [38.3, 12.6, 0xff9842],
    [42, 11.31, 0xec6b27],
    [45, 9.34, 0xe7411a],
    [47, 6.53, 0xab2330],
    [47.86, 3.8, 0x761f2e],
  ]
  for (let j = 1; j < shells.length; j++) {
    const [a, r, tint] = shells[j - 1],
      [b, s] = shells[j]
    g.lathe(
      tint,
      pos,
      [
        [r, a],
        [s, b],
      ],
      luminous,
      72
    )
  }
  g.ring(gold, [lampX, 32, lampZ], 13.41, 0.4, brass)
  g.ring(gold, [lampX, 45, lampZ], 9.4, 0.29, brass)
  g.ring(edge, [lampX, 34.38, lampZ], 13.42, 0.16, brass)
  g.disc(gold, [lampX, 47.73, lampZ], 4.5, 0.87, brass)
  g.bead(gold, [lampX, 48.84, lampZ], 1.7, brass)
  for (let i = 0; i < 36; i++) {
    const a = (i * tau) / 36
    const points = shells.map(([y, r]) => [lampX + (r + 0.07) * Math.cos(a), y, lampZ + (r + 0.07) * Math.sin(a)] as V)
    g.tube(i % 6 ? 0xffbe61 : gold, points, i % 6 ? 0.082 : 0.23, i % 6 ? luminous : brass, 12)
  }
  g.rod(edge, [lampX + 5, 32, lampZ + 3], [lampX + 5, 21, lampZ + 3], 0.074, brass)
  for (let i = 0; i < 14; i++) g.bead(gold, [lampX + 5, 32 - i * 0.84, lampZ + 3], 0.21, brass)
  g.bead(gold, [lampX + 5, 20.44, lampZ + 3], 0.79, brass)
}

function velvet(wall: Forge, group: T.Group) {
  wall.box(0x5f1123, [0, -6, -27], [293, 47, 19], 0, 6)
  // individually piped velvet ribs and a padded headrest
  for (let i = -13; i <= 13; i++) {
    const x = i * 10.88
    wall.box(i % 2 ? 0x791b32 : 0x71162d, [x, -5, -19.5], [10.97, 41, 12], 0, 3.86)
    wall.bead(gold, [x, 11.8, -13.6], 0.68, brass)
  }
  wall.box(0x92223a, [0, 16, -24], [291, 5, 21], 0, 2.43)
  wall.rod(gold, [-145, 16.58, -13.41], [145, 16.58, -13.41], 0.54, brass)
  wall.rod(gold, [-145, 14.54, -13.59], [145, 14.54, -13.59], 0.19, brass)
  for (const s of [-1, 1]) {
    const x = 92 * s
    wall.box(0x471321, [x, 9.1, -13.34], [17, 9.86, 1.3], 0, 1.2)
    wall.box(gold, [x, 9.1, -12.61], [15.27, 8.35, 0.76], brass, 0.28)
    const map = insignia()
    label(group, map, [x, 9.1, -12.18], 14.7, 7.88)
  }
  wall.box(wood, [0, -31, -4], [305, 11, 63])
  for (const s of [-1, 1]) {
    wall.box(wood, [s * 173, 25, -25], [43, 140, 121])
    wall.box(0x341224, [s * 134, 57, -19], [31, 142, 24], 0, 3)
    const x = s * 132
    for (let i = 0; i < 6; i++)
      wall.box(i % 2 ? gold : 0x310f16, [x + (i - 3) * 2.8, 59, -6], [2, 130, 2.1], i % 2 ? brass : 0)
  }
}
function insignia() {
  return print(256, 144, (g) => {
    g.fillStyle = '#351225'
    g.fillRect(0, 0, 256, 144)
    g.fillStyle = g.strokeStyle = '#e7ae6a'
    g.lineWidth = 3
    g.strokeRect(4, 4, 248, 136)
    g.strokeRect(9, 9, 238, 126)
    g.font = 'italic 900 106px Georgia, serif'
    g.textAlign = 'center'
    g.fillText('07', 128, 103)
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.fillRect(128 + s * (80 + i * 3), 86 - i * 9, 13 * s, 4)
  })
}

function tea(group: T.Group, collection: Forge, x: number, z: number, turn: number, bowl: number) {
  const china = 0xffdec0,
    handle = turn > 0 ? 1 : -1
  const p: V = [x, 0, z]
  const g = collection
  g.disc(0x2d0b1c, [x, 0.13, z], 8.61, 0.3)
  g.lathe(china, p, [
    [0, 0.24],
    [4, 0.3],
    [7.3, 0.69],
    [8.64, 1.61],
    [8.64, 1.85],
    [8, 1.85],
    [5, 0.97],
    [0, 0.91],
  ])
  g.ring(gold, [x, 1.77, z], 8.47, 0.245, brass)
  g.lathe(
    bowl,
    p,
    [
      [0.12, 0.93],
      [3.6, 0.93],
      [3.7, 1.41],
      [4.4, 1.57],
      [5.3, 3.4],
      [5.74, 5.56],
      [5.81, 8.67],
      [5.52, 8.7],
      [5.19, 6.44],
      [4, 3.1],
      [2, 2.7],
    ],
    0,
    64
  )
  for (const [y, r, d] of [
    [1.52, 4.25, 0.25],
    [7.71, 5.79, 0.11],
    [8.64, 5.71, 0.23],
  ])
    g.ring(edge, [x, y, z], r, d, brass)
  const coffee = 0x491120
  g.disc(coffee, [x, 7.59, z], 5.49, 0.14)
  g.ring(0xbe6242, [x, 7.67, z], 5.29, 0.17)
  g.ring(0x8c4231, [x, 7.62, z], 4.98, 0.11)
  for (let j = 0; j < 20; j++) {
    const a = j * 7.113
    g.bead(0xffae6a, [x + Math.cos(a) * 4.91, 7.66, z + Math.sin(a) * 4.91], 0.061 + (j % 4) * 0.03, brass)
  }
  const route = [
    [5.46, 7.12],
    [7.33, 7.57],
    [8.8, 6.8],
    [8.2, 4.84],
    [6.6, 3.37],
    [4.9, 3.41],
  ].map(([v, y]) => [x + Math.cos(turn) * v * handle, y, z + Math.sin(turn) * v] as V)
  g.tube(bowl, route, 0.73)
  g.tube(
    gold,
    route.map(([a, b, c]) => [a, b, c + 0.57]),
    0.294,
    brass
  )
  const decal = insignia()
  label(group, decal, [x, 4.97, z + 5.73], 4.07, 2.28, [-0.11, 0, 0], 0.89)
}
export function steam(group: T.Object3D, time: { value: number }, x = -30, z = 57) {
  const material = new T.ShaderMaterial({
    uniforms: { time },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
    varying vec2 p;
    void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
    uniform float time;
    varying vec2 p;
    void main(){
      float y=p.y;
      float f=0.;
      for(int i=0;i<3;i++){
        float u=float(i)*2.07;
        float phase=(y-time*.26)*9.+u;
        float x=p.x-.46-sin(phase*.66+u)*(.03+y*.11)-sin(phase*1.98)*.042-.076*cos(u+phase*.14);
        f+=exp(-abs(x)/(.058+.046*y))*(sin(phase)*.34+.67);
      }
      gl_FragColor=vec4(1.,.51,.27,.112*f*smoothstep(0.,.09,y)*(1.-y)*(1.-y));
      #include <colorspace_fragment>
    }`,
  })
  const veil = new T.Mesh(new T.PlaneGeometry(19, 33), material)
  veil.position.set(x, 24, z)
  group.add(veil)
}

function stereo(group: T.Group, material: T.Material) {
  const deck = new T.Group()
  deck.position.set(58, 0, 43)
  deck.rotation.y = -0.31
  group.add(deck)
  const parts = new Forge()
  const front: V = [Math.PI / 2, 0, 0]
  parts.box(0x5d3630, [0, 9, 0], [39, 17.1, 13], 0, 1)
  parts.box(0x312c41, [0, 9, 4], [37.6, 16.9, 6.7], brass, 0.6)
  parts.box(black, [0, 9, 7.38], [36.2, 15, 0.34])
  for (const s of [-1, 1]) {
    parts.box(black, [16.2 * s, 0.54, 0], [3, 1, 7])
    parts.box(0x836153, [18.1 * s, 9, 7.68], [0.31, 14.6, 0.42], brass)
    for (const h of [2.41, 15.57]) parts.disc(steel, [s * 17.28, h, 7.57], 0.31, 0.26, brass, front)
  }
  parts.box(steel, [-6.93, 10.06, 7.69], [18.2, 11.1, 0.5], brass, 0.21)
  parts.box(0x251323, [-6.93, 10.06, 8], [17.74, 10.72, 0.39])
  parts.box(0x742132, [-6.93, 10.63, 8.25], [15.4, 7.7, 0.16])
  for (let i = 0; i < 4; i++)
    parts.box([0xfe343a, 0xff974a, 0xffde80, 0x991846][i], [-6.93, 7.16 + i * 0.43, 8.36], [15.31, 0.44, 0.2])
  parts.box(0x0d0e25, [-6.93, 10.64, 8.42], [13.2, 3.62, 0.24], 0, 0.36)
  parts.box(0x645458, [-6.93, 10.64, 8.69], [4.26, 1.35, 0.05])
  const spools: T.Group[] = []
  for (const s of [-1, 1]) {
    const x = -6.93 + s * 4
    parts.disc(0xa18573, [x, 10.6, 8.65], 1.48, 0.46, brass, front)
    parts.disc(black, [x, 10.6, 8.91], 1.13, 0.23, 0, front)
    const hub = new Forge(),
      axis = new T.Group()
    axis.position.set(x, 10.6, 9)
    for (let i = 0; i < 6; i++)
      hub.bead(0xffdab1, [0.88 * Math.sin((tau * i) / 6), 0.88 * Math.cos((tau * i) / 6), 0], 0.196)
    hub.mount(axis, material)
    deck.add(axis)
    spools.push(axis)
  }
  for (let i = 0; i < 6; i++) {
    parts.box(i === 2 ? 0xd91c39 : steel, [-14.28 + i * 2.83, 3.26, 8.54], [2.51, 1.34, 2], brass, 0.22)
    parts.box(black, [-14.28 + i * 2.83, 3.3, 9.58], [1, 0.26, 0.06])
  }
  parts.box(gold, [9.2, 12.79, 7.76], [13.06, 4.82, 0.4], brass, 0.14)
  parts.box(0x100c27, [9.2, 12.79, 8.06], [12.68, 4.33, 0.25])
  const display = print(512, 168, (g) => {
    g.fillStyle = '#190e1c'
    g.fillRect(0, 0, 512, 168)
    g.fillStyle = '#ffb865'
    g.font = 'italic bold 109px monospace'
    g.fillText('89.9', 16, 105)
    g.fillStyle = '#ff555a'
    for (let i = 0; i < 45; i++) g.fillRect(12 + i * 11, 132, 4, i % 5 ? 7 : 19)
    for (let i = 0; i < 6; i++) g.fillRect(365 + i * 17, 99 - i * 13, 12, i * 13 + 2)
    g.fillStyle = '#bfebfc'
    g.fillRect(274, 16, 6, 138)
  })
  label(deck, display, [9.2, 12.8, 8.24], 12.44, 4.11)
  for (const [x, r] of [
    [5, 1.4],
    [9, 1.4],
    [14, 2.38],
  ]) {
    parts.disc(steel, [x, 5.82, 8.4], r, 2.19, brass, front)
    parts.disc(black, [x, 5.82, 9.58], r - 0.31, 0.37, 0, front)
    parts.rod(gold, [x, 5.82, 9.83], [x + r * 0.5, 5.82 + r * 0.64, 9.86], 0.14, brass)
  }
  parts.bead(0xff4933, [3.2, 8.8, 7.63], 0.32, 2.9)
  parts.mount(deck, material)
  // Record partially pulled from a sleeve with a two-colour screen print.
  const jacket = new T.Group()
  jacket.position.set(64, 18, 31)
  jacket.rotation.set(-0.27, -0.32, -0.13, 'YXZ')
  group.add(jacket)
  const lp = new Forge()
  lp.box(black, [0, 0, 0], [30, 30, 0.9])
  const art = print(512, 512, (g) => {
    g.fillStyle = '#11132b'
    g.fillRect(0, 0, 512, 512)
    const grd = g.createLinearGradient(0, 54, 0, 411)
    grd.addColorStop(0, '#ffb251')
    grd.addColorStop(1, '#d11244')
    g.fillStyle = grd
    g.beginPath()
    g.arc(265, 286, 180, 0, tau)
    g.fill()
    g.fillStyle = '#140d29'
    for (let i = 0; i < 12; i++) g.fillRect(0, 227 + i * 17, 510, 4 + i * 0.86)
    for (let i = 1; i <= 27; i++) {
      const t = i * 0.412,
        r = i * 3.1
      g.strokeStyle = i % 3 ? '#1b1234' : '#3be5ee'
      g.lineWidth = 5
      g.beginPath()
      g.ellipse(255 + 82 * Math.sin(t), 235 + i * 6, r * 1.4, r * 1.1, t, 0, tau)
      g.stroke()
    }
    g.strokeStyle = '#ffb65f'
    g.lineWidth = 3
    g.strokeRect(12, 12, 488, 488)
    g.fillStyle = '#ffe9be'
    g.font = 'italic 900 65px Georgia, serif'
    g.fillText('AURORA', 23, 72)
    g.font = 'bold 22px monospace'
    g.fillText('07 / 33⅓', 376, 54)
  })
  label(jacket, art, [0, 0, 0.49], 30, 30)
  lp.disc(0x110e21, [12, 3, -0.89], 14.96, 0.28, brass, front, 76)
  for (let i = 0; i < 12; i++)
    lp.ring(i % 3 ? 0x241d37 : 0x564266, [12, 3, -0.7], 14.59 - i * 0.74, 0.08, brass, [0, 0, 0], 64)
  lp.disc(0xa42044, [12, 3, -0.67], 5, 0.24, 0, front)
  lp.mount(jacket, material)
  return (t: number) => {
    for (const spool of spools) spool.rotation.z = -t * 1.37
  }
}

export function carriage(scene: T.Scene, material: T.Material, time: { value: number }) {
  const room = new T.Group()
  scene.add(room)
  const wall = new Forge()
  const cleanup = windowScene(room, wall, time)
  velvet(wall, room)
  lightShade(wall)
  tea(room, wall, -30, 57, -0.41, 0x202642)
  tea(room, wall, 29, 100, 0.42, 0xe9c5b4)
  steam(room, time)
  const run = stereo(room, material)
  wall.mount(room, material)
  return { run, cleanup }
}
