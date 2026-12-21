import { Group, InstancedMesh, Mesh, Vector3 } from 'three'
import { Kit, cherry, cream, gold, petrol, pi, pine, pink, plum, sides, snow } from './village-kit.ts'
import { arcade, calendar, house, wedding } from './village-shops.ts'
import { airship, lamp, portal, snowman, tree, treeSparks } from './village-festival.ts'
import { bridges, makeGround, type Solid } from './village-ground.ts'

export const spots = {
  spawn: [0, 12],
  tree: [0, 4],
  home: [-9, 6],
  hospital: [-9, -6],
  mall: [9, -6],
  wedding: [9, 7],
  park: [0, -11],
  fish: [26, 0],
  race: [18, 12],
  games: [-5, 11],
  advent: [5, 11],
} as const
export const pins = {
  spawn: [0, 2.8, 12],
  tree: [0, 2.7, 2.85],
  home: [-9.4, 3.2, 6],
  hospital: [-9.4, 3.2, -6],
  mall: [9.4, 3.2, -6],
  wedding: [10.4, 3.1, 7],
  park: [0, 3.05, -12.5],
  fish: [26.4, 2.45, 1.64],
  race: [18, 3.4, 12],
  games: [-6.25, 3.51, 11],
  advent: [6.25, 3.83, 11],
} as const
export const track = [
  [18, 12],
  [18, -18],
  [-18, -18],
  [-18, 18],
  [18, 18],
] as const
export const limit = 44

function navigation(solids: Solid[]) {
  function touches(s: Solid, x: number, z: number, r: number) {
    const dx = Math.abs(x - s.x),
      dz = Math.abs(z - s.z)
    return s.round ? dx * dx + dz * dz < (s.w / 2 + r) ** 2 : dx < s.w / 2 + r && dz < s.d / 2 + r
  }

  function blocked(x: number, z: number, radius = 0.42) {
    if (Math.abs(x) > limit || Math.abs(z) > limit) return true
    if (x + radius > 27 && x - radius < 34 && !bridges.some((b) => Math.abs(z - b) < 2 - radius)) return true
    return solids.some((s) => touches(s, x, z, radius))
  }

  function heightAt(x: number, z: number) {
    let h = 0
    for (const s of solids) if (s.h > h && touches(s, x, z, 2.6)) h = s.h
    return h
  }

  // Clip the camera boom to the nearest solid along the target-to-eye ray.
  function cameraDistance(target: Vector3, desired: Vector3) {
    const dx = desired.x - target.x,
      dy = desired.y - target.y,
      dz = desired.z - target.z
    const length = Math.hypot(dx, dy, dz)
    let t = 1
    for (const s of solids) {
      if (Math.min(target.y, desired.y) > s.h || s.h < 0.8) continue
      const x = target.x - s.x,
        z = target.z - s.z
      if (Math.abs(x) > s.w / 2 + Math.abs(dx) || Math.abs(z) > s.d / 2 + Math.abs(dz)) continue
      const a = dx * dx + dz * dz
      let hit = 0,
        end = 1
      if (s.round && a > 1e-8) {
        const b = x * dx + z * dz
        const disc = b * b - a * (x * x + z * z - (s.w * s.w) / 4)
        if (disc < 0) continue
        hit = (-b - Math.sqrt(disc)) / a
        end = (-b + Math.sqrt(disc)) / a
      } else {
        const ax = (-s.w / 2 - x) / (dx || 1e-8),
          bx = (s.w / 2 - x) / (dx || 1e-8)
        const az = (-s.d / 2 - z) / (dz || 1e-8),
          bz = (s.d / 2 - z) / (dz || 1e-8)
        hit = Math.max(Math.min(ax, bx), Math.min(az, bz))
        end = Math.min(Math.max(ax, bx), Math.max(az, bz))
      }
      if (dy < 0) hit = Math.max(hit, (s.h - target.y) / dy)
      if (dy > 0) end = Math.min(end, (s.h - target.y) / dy)
      if (hit >= 0 && hit <= end && hit < t) t = hit
    }
    return t === 1 ? length : Math.max(0, length * t - 0.23)
  }
  return { blocked, cameraDistance, heightAt }
}

export function createVillage(season: number) {
  const root = new Group()
  const k = new Kit()
  const foregroundKit = new Kit()
  const solids: Solid[] = []
  const winter = season === 0
  let seed = 7501
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function block(x: number, z: number, w: number, d: number, h: number, round = false) {
    solids.push({ x, z, w, d, h, round })
  }
  function lot(x: number, z: number, turns: number, style: number, landmark = false) {
    k.place(x, 0, z, (turns * pi) / 2, () => house(k, style, winter, landmark))
    const across = turns % 2 !== 0
    block(x, z, across ? 4.9 : 7, across ? 7 : 4.9, landmark ? 8.3 : 7)
  }
  function lantern(x: number, z: number) {
    lamp(k, x, z)
    block(x, z, 0.47, 0.47, 4.84, true)
  }
  function fir(x: number, z: number, h: number, prop = true) {
    const r = 0.235 * h
    k.shape('drum', 0x965857, x, 0.15 * h, z, r * 0.38, 0.3 * h, r * 0.38)
    const shades = [pine, 0x40b797, 0x32ad82, 0xf48443]
    for (let i = 0; i < 3; i++) {
      const w = r * (2 - 0.35 * i),
        top = h * (0.55 + 0.225 * i)
      k.shape(
        'cone',
        i === 1 ? [petrol, pine, 0x108683, 0xc65345][season] : shades[season],
        x,
        top - h * 0.21,
        z,
        w,
        h * 0.42,
        w,
      )
      if (winter) k.shape('cone', snow, x, top - h * 0.139, z, w * 0.78, h * 0.32, w * 0.78)
    }
    if (prop) block(x, z, r * 1.75, r * 1.75, h, true)
  }

  tree(k, season)
  block(0, 0, 5.52, 5.52, 7.94, true)
  lot(-12.55, 6, 1, 0, true)
  lot(-12.55, -6, 1, 1, true)
  lot(12.55, -6, -1, 2, true)
  k.place(11, 0, 7, -pi / 2, () => wedding(k))
  k.place(-6.83, 0, 11, pi / 2, () => arcade(k))
  foregroundKit.place(6.6, 0, 11, -pi / 2, () => calendar(foregroundKit))
  k.place(0, 0, -13.1, 0, () => portal(k))
  block(-6.66, 11, 1.71, 1.99, 2.99)
  block(6.55, 11, 1.1, 3.54, 3.42)
  for (const s of sides) {
    block(11.82, 7 + s * 1.75, 0.53, 0.53, 4.25, true)
    block(2.04 * s, -13.1, 1.12, 1.2, 3.99)
    lantern(s * 3.08, 3.08)
    lantern(s * 3.08, -3.08)
    lantern(s * 3.08, 9.91)
    foregroundKit.lights([3.08 * s, 4.72, 3.08], [3.08 * s, 4.72, 9.91], 0.76, 11)
    k.lights([3.08 * s, 4.72, -3.08], [3.08 * s, 4.72, 3.08], 0.54, 11)
    k.lights([3.08 * s, 4.72, -3.08], [10 * s, 5.42, -8.93], 0.45, 14)
    fir(s * 6.56, -10.59, 5.1)
    fir(s * 8.72, -12.53, 3.7)
    fir(s * 7.7, 2.9, 3.46)
    if (winter) {
      foregroundKit.place(s * 2.13, 0, 7.8, -0.61 * s, () => snowman(foregroundKit, s < 0 ? pink : petrol))
      block(s * 2.13, 7.8, 1.2, 1.2, 2.2, true)
    }
    for (const z of [-14.14, 14.14]) {
      fir(13.28 * s, z, 3.23)
      lantern(8.27 * s, z)
    }
  }

  // The river passes beneath three boardwalk bridges and the fishing pier.
  const glints = new Kit()
  for (const z of bridges) {
    for (let i = 0; i < 16; i++) k.box(i % 2 ? 0xea9c69 : 0xe9a873, 26.75 + 0.5 * i, 0.01, z, 0.48, 0.07, 4.4)
    for (const s of sides) {
      for (let i = 0; i < 5; i++) {
        const x = 26.73 + i * 1.89
        k.shape('drum', petrol, x, 0.48, z + s * 2.1, 0.24, 0.98, 0.24)
        k.shape('drum', gold, x, 0.96, z + s * 2.1, 0.31, 0.12, 0.31)
      }
      k.box(z === 0 ? cherry : petrol, 30.5, 0.76, z + s * 2.1, 7.56, 0.15, 0.16)
      k.box(cream, 30.5, 0.82, z + s * 2.1, 7.59, 0.08, 0.17)
    }
  }
  k.beam([26.51, 0.1, 1.85], [26.91, 2.66, 2.72], 0.078, plum)
  k.beam([26.91, 2.66, 2.72], [28.58, 2.72, 3.82], 0.064, plum)
  k.beam([28.58, 2.72, 3.82], [28.58, 0.08, 3.82], 0.018, petrol)
  k.shape('ball', cherry, 28.58, 0.061, 3.82, 0.25, 0.31, 0.25)
  k.shape('drum', cream, 28.58, 0.18, 3.82, 0.18, 0.092, 0.18)
  for (let i = 0; i < 115; i++) {
    const x = i % 2 ? 27 : 34,
      z = i * 0.91 - 52
    if (bridges.some((b) => Math.abs(z - b) < 2.3)) continue
    k.shape('ball', winter ? snow : 0xb7b9b8, x, 0, z, 1.35, random() * 0.52 + 0.23, 1 + random() * 1.44)
    glints.box(0xc0fbff, 27.56 + random() * 5.56, 0.001, z, 0.24 + random(), 0.009, 0.09)
  }

  for (const s of sides) {
    k.place(18 + s * 3.53, 0, 12, 0, () => {
      k.shape('drum', plum, 0, 1.84, 0, 0.13, 3.68, 0.13)
      k.shape('ball', gold, 0, 3.71, 0, 0.28)
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++) {
          k.box((i + j) % 2 ? plum : snow, (i + 0.5) * 0.28 * s, 3.36 - j * 0.28, 0, 0.28, 0.28, 0.08)
        }
    })
    block(18 + 3.53 * s, 12, 0.2, 0.2, 3.82, true)
  }

  // Outer streets and the forest on the far bank.
  for (let i = 0; i < 5; i++) {
    const x = -22 + i * 10
    for (const s of sides) {
      lot(x, s * 26, s > 0 ? 2 : 0, i + (s > 0 ? 2 : 5))
      fir(x + 5.14, s * 24, 4 + random() * 2.3)
      if (i % 2) lantern(x, s * 21.85)
    }
  }
  for (let i = 0; i < 4; i++) {
    const z = i * 10 - 15
    lot(-26, z, 1, 6 + i)
    lot(40, z, -1, i + 2)
  }

  for (let i = -4; i <= 4; i++) {
    for (const s of sides) {
      const x = i * 10
      if (x !== 30) {
        fir(x, (33 + random() * 3) * s, 5 + random() * 4)
        fir(x + 2.78, (39 + random() * 3) * s, 4 + random() * 3)
      }
      fir(-36, x + s * 2.74, 3.38 + random() * 4.3)
      for (const a of [-1, 0, 1]) {
        fir(x + a * 3, 48 * s + random(), 5 + random() * 8, false)
        fir(48 * s + random(), x + a * 3, 5 + random() * 8, false)
      }
    }
  }
  // Thin rails mark the edge of town without blocking the view into the hills.
  for (const s of sides) {
    const edge = s * (limit + 0.6)
    for (const y of [0.36, 0.88]) {
      k.box(0x986965, edge, y, 0, 0.14, 0.22, 89)
      k.box(0x986965, -8.8, y, edge, 71.34, 0.22, 0.14)
      k.box(0x986965, 39.3, y, edge, 10.6, 0.22, 0.14)
    }
    for (let i = -44; i <= 44; i += 4) {
      k.box(petrol, edge, 0.62, i, 0.32, 1.25, 0.32)
      if (i < 27 || i > 34) k.box(petrol, i, 0.62, edge, 0.32, 1.25, 0.32)
    }
  }

  for (let i = 0; i < 39; i++) {
    const a = (pi * 2 * i) / 39
    const x = Math.sin(a) * 69,
      z = Math.cos(a) * 69
    const h = random() * 19 + 10,
      w = 17 + random() * 25
    k.shape('cone', i % 2 ? 0x839dd0 : 0x909cce, x, h * 0.5 - 2, z, w, h, w)
    k.shape('cone', snow, x, h * 0.803 - 2, z, w * 0.42, h * 0.404, w * 0.42)
    if (i % 3 === 0) {
      for (const s of [-1, 0, 1]) k.shape('ball', snow, x + s * 4, h + 5 - Math.abs(s) * 1.76, z, 9, 7, 7)
    }
  }

  const land = makeGround(season, solids, random)
  const balloon = airship(),
    water = glints.finish(),
    sparks = treeSparks(season)
  const scenery = new Group()
  const foreground = foregroundKit.finish()
  scenery.add(land, foreground, k.finish(), balloon, water, sparks)
  root.add(scenery)
  sparks.visible = false
  let time = 0,
    litAt = 0
  function update(seconds: number) {
    time = seconds
    water.position.z = 0.64 * Math.sin(time)
    balloon.position.set(-14 + 5.7 * Math.sin(time * 0.066), 15.18 + 0.78 * Math.cos(time * 0.36), -50)
    balloon.rotation.y = time * 0.24
    if (sparks.visible) {
      const elapsed = time - litAt
      sparks.rotation.y = elapsed * 0.61
      sparks.position.y = 0.18 * Math.sin(elapsed * 2.2)
      sparks.scale.setScalar(1 + 0.35 * Math.exp(-elapsed * 1.35) * Math.sin(elapsed * 5.6))
    }
  }
  function light() {
    litAt = time
    sparks.visible = true
  }
  function dispose() {
    land.material.map?.dispose()
    const materials = new Set<Mesh['material']>()
    scenery.traverse((node) => {
      if (!(node instanceof Mesh)) return
      node.geometry.dispose()
      materials.add(node.material)
      if (node instanceof InstancedMesh) node.dispose()
    })
    for (const mat of materials) if (!Array.isArray(mat)) mat.dispose()
    root.removeFromParent()
  }
  update(0)
  return { root, foreground, ...navigation(solids), light, update, dispose }
}
