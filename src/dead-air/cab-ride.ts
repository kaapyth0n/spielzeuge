import * as T from 'three'
import { rng } from './engine'
import { saloon } from './cab-saloon'
import { Fixtures as Batch } from './cab-fixtures'
import { sides, ink, dark, pink, gold, aqua, edge, white } from './architecture-mesh'

// A tracking shot on the lower deck of the viaduct. The camera moves
// from rear wheel to headlight. The causeway moves in the car's frame.
export function cabRide() {
  const shot = new T.Scene()
  const camera = new T.PerspectiveCamera(42, 1, 0.05, 159)
  const random = rng(7316)

  const plain = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide })
  const update = saloon(shot)
  shot.background = new T.Color(0x743766)
  shot.fog = new T.FogExp2(0x913562, 0.008)
  function layer(b: Batch) {
    const v = new T.Mesh(b.finish(), plain)
    shot.add(v)
    return v
  }
  const sky = new Batch(),
    road = new Batch(),
    city = new Batch(),
    close = new Batch()
  // Camera looks left across the body. Clouds and city are painted in
  // depth, so the two ends of the window reveal different skylines.
  for (let n = 0; n < 45; n++) {
    const f = n / 44
    const light = new T.Color(0xf46465).lerp(new T.Color(0x190f43), Math.min(1, f * 1.55))
    sky.box(-83, -12 + 1.6 * n, 0, 0.15, 1.62, 227, light.getHex())
  }
  for (let k = 0; k < 110; k++) {
    const h = k / 110
    const c = new T.Color(0xff5178).lerp(new T.Color(0xffec9c), h)
    if (k < 46 && k % 8 < 3) continue
    sky.box(-79, 10 + h * 26, -11, 0.2, 0.26, 52 * Math.sqrt(h * (1 - h)), c.getHex())
  }
  for (let i = 0; i < 220; i++) {
    const h = random() * 39 + 7
    sky.box(-69 - random() * 9, h, random() * 184 - 92, 0.15, 0.035 + random() * 0.06, 0.035 + random() * 0.1, white)
  }
  layer(sky)
  for (let i = -38; i <= 42; i++) {
    const z = i * 3.54
    const x = -20 - random() * 43
    const top = (Math.abs(z) < 17 ? random() ** 2 * 6 : random() ** 2 * 16) - 1.4
    const w = 2 + random() * 3.8,
      h = top + 17
    city.box(x, top - h / 2, z, 4, h, w, i % 3 ? 0x211432 : 0x301f56)
    city.box(x, top + 0.4, z, 1.65, 0.83, w * 0.67, 0x231e40)
    if (i % 4 === 0) {
      city.box(x, top + 2.6, z, 0.065, 4, 0.065, dark)
      city.box(x, top + 4.57, z, 0.19, 0.3, 0.19, pink)
    }
    const col = [0xff654b, aqua, 0x9141b3, 0xffaf68][(i + 52) % 4]
    for (let k = 0; k < w - 0.5; k += 0.64)
      for (let y = 0; y < top + 8; y += 0.66) {
        if (random() > 0.56)
          city.box(x + 2, top - y - 0.58, z - w * 0.5 + k + 0.49, 0.02, 0.19, 0.32, random() > 0.5 ? col : 0x533678)
      }
    if (i % 2 === 0) city.box(x + 2, top - 0.25, z, 0.033, 0.074, w, col)
    if (i % 5 === 0) city.box(x + 2, top * 0.5 - 1, z - w * 0.5 + 0.11, 0.12, top + 8, 0.12, col)
  }
  const blocks = layer(city)
  road.box(0, -0.116, 0, 9, 0.21, 162, 0x221b36)
  road.box(0, -6, 0, 8.7, 11.75, 162, 0x15122a)
  road.box(4.366, -0.39, 0, 0.03, 0.063, 160, 0xef747c)
  road.box(4.366, -0.57, 0, 0.03, 0.031, 160, 0xbe4f71)
  const surface = [0x674875, 0x544060, 0x181329, 0x292039, 0x473052]
  for (let i = 0; i < 960; i++) {
    const x = (random() - 0.5) * 8,
      z = random() * 140 - 70
    road.box(x, 0.001, z, 0.004 + random() * 0.037, 0.002, random() * 3.83, surface[i % 5])
  }
  for (let i = -18; i < 19; i++) {
    const z = i * 4
    for (const s of sides) road.box(2.03 * s, 0.006, z, 0.12, 0.02, 2.38, s === 1 ? 0xdd9b53 : edge)
    road.box(-3.3, 0.11, z, 0.34, 0.29, 4, 0x463859)
    road.box(-3.31, 0.45, z, 0.17, 0.81, 0.19, dark)
    road.box(-3.31, 0.77, z, 0.166, 0.11, 4, 0x554669)
    road.box(-3.215, 0.76, z, 0.033, 0.058, 3.8, i % 4 ? pink : white)
    road.box(-2.87, 0.008, z, 0.023, 0.012, 3.82, 0xaf4057)
    if (i % 4 === 0) {
      road.box(-3.7, 3.8, z, 0.173, 7.6, 0.182, ink)
      road.box(-3.7, 2, z, 0.06, 3.1, 0.207, aqua)
      road.box(-3.7, 4.35, z, 0.215, 0.96, 0.26, 0x3e4172)
      road.box(-3.7, 4.49, z, 0.219, 0.31, 0.265, gold)
      road.beam([-3.7, 6.45, z], [-1.49, 7.18, z], 0.05, dark)
      road.box(-1.6, 7.18, z, 4.25, 0.166, 0.33, ink)
      road.box(-1.57, 7.057, z, 3.92, 0.1, 0.24, white)
      road.box(-0.27, 0.005, z, 6.41, 0.006, 0.115, 0x695782)
    }
  }
  const highway = layer(road)
  for (const s of sides) {
    close.box(0, 0.026, s * 0.3, 1.78, 0.008, 3.24, 0x0d091a)
    close.box(0, 0.02, s * 0.67, 1.61, 0.008, 2.76, 0x100b1f)
    for (let i = 0; i < 25; i++) {
      const z = 2.24 + i * 0.133
      const x = s * (0.592 + random() * 0.4)
      close.box(x, 0.024, z, 0.059 + random() * 0.29, 0.003, 0.035 + random() * 0.16, i < 13 ? 0xc9977b : 0x5d4164)
      close.box(x, 0.024, -z, 0.074 + random() * 0.244, 0.004, 0.046 + random() * 0.15, i < 12 ? 0x9e244b : 0x522041)
    }
  }
  layer(close)
  // Two cones of rain scatter with a softer outer edge.
  const beams = new T.BufferGeometry(),
    pts: number[] = []
  for (const s of sides)
    for (let j = 0; j < 3; j++) {
      const x = s * 0.631,
        w = 0.32 + j * 0.123,
        z = 5.59 - j * 0.31
      pts.push(x, 0.524, 2.142, x - w, 0.028, z, x + w, 0.028, z)
    }
  beams.setAttribute('position', new T.Float32BufferAttribute(pts, 3))
  shot.add(
    new T.Mesh(
      beams,
      new T.MeshBasicMaterial({
        color: 0xffe6aa,
        transparent: true,
        opacity: 0.08,
        side: T.DoubleSide,
        depthWrite: false,
        blending: T.AdditiveBlending,
      })
    )
  )
  const rain = new T.BufferGeometry(),
    drops: number[] = []
  for (let i = 0; i < 660; i++) {
    const x = random() * 10 - 5,
      y = random() * 8,
      z = random() * 15 - 7.5
    drops.push(x, y, z, x, y - 0.055, z - 0.175)
  }
  rain.setAttribute('position', new T.Float32BufferAttribute(drops, 3))
  const mist = new T.LineSegments(
    rain,
    new T.LineBasicMaterial({ color: 0xf9dcff, opacity: 0.21, transparent: true, depthWrite: false })
  )
  shot.add(mist)
  return {
    frame(time: number, aspect: number, north: boolean, still: boolean) {
      const t = still ? 2.88 : Math.min(3.74, time)
      const u = t / 3.74
      const length = 19.5 * t
      const r = aspect > 1.36 ? 6.14 : 7.08 / aspect + 0.56
      const angle = (north ? 1 : -1) * (-0.93 + 1.96 * (0.5 - 0.5 * Math.cos(Math.PI * u)))
      camera.aspect = aspect
      camera.fov = aspect < 1 ? 44 : 38
      camera.position.set(Math.cos(angle) * r, 0.54 + 0.31 * Math.sin(u * Math.PI) ** 2, Math.sin(angle) * r)
      camera.lookAt(0, 1.047 + 0.52 * Math.max(0, 1 - aspect), 0.093)
      camera.updateProjectionMatrix()
      update(length)
      highway.position.z = -(length % 16)
      blocks.position.z = -length + 29
      mist.position.set(0, -((t * 7) % 3), -(length % 1))
      mist.visible = !still
      return { shot, camera }
    },
    dispose() {
      shot.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.LineSegments) {
          if (o instanceof T.InstancedMesh) o.dispose()
          o.geometry.dispose()
          o.material.dispose()
        }
      })
    },
  }
}
