import { Group } from 'three'
import { Kit, bulbs, gold, sides, snow, pi } from './village-kit.ts'

export const routes = [
  { name: 'rainbow', cue: 'park', x: [0, 0, 0, 1.3, 2, 1, 0] },
  { name: 'bends', cue: 'zigzag', x: [0, 1.6, 3.8, 1.2, -1.2, -3.6, -1.1, 1.7, 3.7, 1.3] },
  { name: 'breeze', cue: 'moving', x: [0, -1.8, -3.1, -0.8, 1.4, 2.4, 0.4, -1.8, -2.8, -0.4, 1.9, 3.3, 1] },
  {
    name: 'sorbet',
    cue: 'expert',
    x: [0, 2.1, 3.6, 1.2, -1.5, -3.5, -1.2, 1.4, 3.6, 1.7, -0.9, -3, -1.5, 0.9, 3.6, 2.4, 0],
  },
] as const
const easy = [
  [0, 0, 5],
  [0.48, -4.4, 3.3],
  [0.95, -8, 3.1],
  [1.34, -11.7, 3.4],
  [1.64, -15.5, 3.5],
  [2.1, -19.2, 3.3],
  [2.35, -23, 4.8],
]
export function platforms(level: number) {
  const path = routes[level].x
  return path.map((dx, i) => {
    const end = i === 0 || i === path.length - 1
    const safe = end || level < 2 || i % 3 === 0
    const [y, z, w] =
      level === 0
        ? easy[i]
        : [
            i * 0.29 + Math.sin(i * 1.73) * 0.23,
            -i * (level === 1 ? 3.73 : 3.85),
            end ? 5 : safe && level > 1 ? 3.36 : 3.48 - 0.39 * level,
          ]
    const drift = level >= 2 && !safe && (i % 3 === 1 || level === 2)
    const melts = level === 3 && !safe && !drift
    return { start: 90 + dx, x: 90 + dx, y, z, w, drift, melts, safe, life: 1, end }
  })
}
type Cloud = ReturnType<typeof platforms>[number]
function platform(b: Kit, c: Cloud, next: Cloud | undefined, i: number, level: number) {
  const size = c.w
  const side = c.melts ? 0xff3888 : c.drift ? 0x5942eb : [0x27ceac, 0xff85be, 0x81b3ff, 0xffc645][i % 4]
  b.box(side, 0, -0.35, 0, size, 0.55, size)
  b.box(c.melts ? 0xff9ec8 : c.drift ? 0xcebcff : snow, 0, -0.08, 0, size + 0.08, 0.16, size + 0.08)
  for (let n = 0; n < 10; n++) {
    const a = (pi * n) / 5
    b.shape(
      'ball',
      c.melts ? 0xffc6e7 : snow,
      Math.cos(a) * size * 0.475,
      -0.735,
      Math.sin(a) * size * 0.475,
      size * 0.58,
      1.38,
      size * 0.55,
    )
  }
  if (next) {
    const yaw = Math.atan2(c.start - next.start, c.z - next.z)
    b.place(0, 0.018, 0, yaw, () => {
      for (const s of sides)
        b.shape('box', c.melts ? 0xb41d68 : 0x7160dd, s * 0.19, 0, -size * 0.24, 0.565, 0.028, 0.147, 0, -s * 0.627)
      if (level > 1 && c.safe) b.shape('star', gold, 0, 0.009, 0.18, 0.82, 0.82, 0.19)
    })
  }
  if (c.end || (c.safe && level >= 2)) {
    const radius = size * 0.411
    for (const s of sides) {
      const h = c.end ? 2.83 : 1.04
      b.beam([s * radius, 0, 0], [s * radius, h, 0], 0.073, gold)
      b.shape(c.end ? 'heart' : 'star', c.end ? 0xff619b : gold, s * radius, h + 0.13, 0, 0.712, 0.68, 0.211)
    }
    if (!next) b.lights([-radius, 2.8, 0], [radius, 2.8, 0], 0.3, 9)
  }
}
function horizon(k: Kit, finish: Cloud, level: number) {
  for (let i = 0; i < 80; i++) {
    const x = 90 + (i % 2 ? 1 : -1) * (14 + Math.abs(Math.cos(i * 7.1)) * 35),
      z = finish.z / 2 + Math.sin(i * 7.1) * (36 + i * 0.51)
    for (let n = 0; n < 3; n++)
      k.shape('ball', i % 5 ? snow : 0xffe6fa, x + n * 2.7, (i % 18) - 9 - (n % 2 ? 0 : 1.4), z, 7, 5, 7)
    if (i % 3 === 0) k.shape('star', bulbs[i % 5], x, (i % 18) - 3, z, 3.4, 3.4, 0.8, i)
  }
  const colors = [
    [0xff5990, 0xffb949, 0xffea65, 0x4eedbd, 0x699dfa],
    [0x6738af, 0xe04493, 0xff8174, 0xffc847, 0xffedb5],
    [0x2d5be9, 0x4ad8ff, 0xabfeee, 0xfffffb, 0xffa4ef],
    [0x843bd3, 0xfd3694, 0xffbcd5, 0xffe8dd, 0x76e0e5],
  ][level]
  for (let n = 0; n < 5; n++)
    for (let i = 0; i <= 36; i++) {
      const a = (i / 36) * pi,
        r = 14 - n
      k.box(colors[n], finish.x + Math.cos(a) * r, finish.y - 4 + Math.sin(a) * r, finish.z - 8, 1.12, 1.45, 0.84, a)
    }
}
export function cloudPark(level: number) {
  const tiles = platforms(level)
  const root = new Group()
  const finish = tiles.at(-1)!
  const scenery = new Kit()
  horizon(scenery, finish, level)
  const moving = new Map<number, Group>()
  for (const [i, c] of tiles.entries()) {
    if (!c.drift && !c.melts) {
      scenery.place(c.x, c.y, c.z, 0, () => platform(scenery, c, tiles[i + 1], i, level))
      continue
    }
    const kit = new Kit()
    platform(kit, c, tiles[i + 1], i, level)
    const mesh = kit.finish()
    mesh.position.set(c.x, c.y, c.z)
    moving.set(i, mesh)
    root.add(mesh)
  }
  const k = new Kit()
  k.shape('star', gold, 0, 0, 0, 1.82, 1.82, 0.5)
  const prize = k.finish()
  root.add(scenery.finish(), prize)
  let time = 0
  function reset() {
    time = 0
    for (const [i, mesh] of moving) {
      const c = tiles[i]
      c.life = 1
      c.x = c.start
      mesh.scale.setScalar(1)
      mesh.position.x = c.x
    }
    prize.position.set(finish.x, finish.y + 1.6, finish.z)
  }
  function update(dt: number, standing: number) {
    time += dt
    prize.rotation.y = time * 1.8
    prize.position.y = finish.y + 1.6 + 0.128 * Math.sin(time * 3)
    let carry = 0
    for (const [i, mesh] of moving) {
      const c = tiles[i]
      if (c.drift) {
        const x = c.start + Math.sin(time * (level === 2 ? 1.31 : 1.69) + i * 2.2) * 0.91
        if (standing === i) carry = x - c.x
        c.x = mesh.position.x = x
      }
      if (c.melts) {
        if (standing === i || c.life < 1) c.life = Math.max(0, c.life - dt / 1.82)
        mesh.scale.setScalar(c.life > 0.42 ? 0.7 + c.life * 0.3 : c.life * 1.96)
        mesh.position.y = c.y - 0.067 * Math.sin(time * 32) * (1 - c.life)
      }
    }
    return carry
  }
  reset()
  return { root, tiles, update, reset }
}
