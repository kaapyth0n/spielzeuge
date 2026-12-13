import { AdditiveBlending, DoubleSide, Group, Mesh, MeshBasicMaterial, type Scene } from 'three'
import { aqua, Batch, dark, edge, gold, ink, iron, pink, sides, white, type Vec } from './architecture-mesh'
import { model } from './traffic'
import { rng } from './engine'

// Slender guideway above the north bank. Piers fall between the three
// footbridges, leaving a clear line of sight from each bridge entrance.
function guideway() {
  const b = new Batch()
  b.box(0, 7.77, 0, 410, 0.41, 1.43, dark)
  b.box(0, 8.15, 0, 410, 0.14, 1.68, iron)
  b.box(0, 8.25, 0, 410, 0.055, 1.72, edge)
  for (let x = -187; x <= 187; x += 22) {
    b.box(x, 0, 0, 0.68, 7.22, 0.93, dark)
    b.box(x, 0, 0, 1.29, 0.83, 1.48, iron)
    b.box(x, 0.83, 0, 0.99, 0.14, 1.3, ink)
    b.box(x, 7.61, 0, 4, 0.21, 1.61, dark)
    for (const f of sides) {
      b.beam([x, 6.17, 0], [x + f * 1.83, 7.74, 0], 0.28, iron)
      b.front(x, 0.48, 0.75 * f, 0.97, 0.11, gold)
      b.front(x, 1.2, 0.473 * f, 0.11, 4.87, 0x535277)
      b.front(x, 7.64, 0.82 * f, 1.42, 0.09, aqua)
      b.front(x + f * 5.7, 7.98, 0.73, 9.7, 0.066, 0xee5983)
      b.front(x + f * 5.7, 7.98, -0.73, -9.7, 0.066, 0xee5983)
    }
  }
  return model(b)
}

function express() {
  const b = new Batch()
  const paint = 0xe6b8bf,
    blue = 0x143771,
    red = 0xe92761
  const rand = rng(731)
  for (const x of [-18, -6, 6, 18]) {
    b.box(x, 0.36, 0, 11.8, 2.46, 2.42, paint)
    b.box(x, 2.84, 0, 10.8, 0.12, 2.18, 0x88798f)
    b.box(x, 2.95, 0, 6.71, 0.19, 1.34, dark)
    b.box(x, 0.05, 0, 11.93, 0.36, 1.93, ink)
    b.box(x, 0.16, 0, 11.94, 0.087, 1.99, aqua)
    if (x < 18) b.box(x + 6, 0.45, 0, 0.19, 2.15, 2.16, ink)
    for (const f of sides) {
      const zz = f * 1.22
      b.front(x, 0.34, zz, 11.8, 0.47, blue)
      b.front(x, 0.81, zz, 11.8, 0.22, red)
      b.front(x, 1.1, zz, 11.8, 1.38, ink)
      b.front(x, 2.51, zz, 11.8, 0.076, pink)
      b.front(x, 2.71, zz, 11.8, 0.039, white)
      for (let j = 0; j < 8; j++) {
        const xx = x + (j - 3.5) * 1.41
        const door = j === 0 || j === 7
        const tint = door ? 0x61d6f1 : rand() < 0.4 ? 0xfcab71 : 0xffe6a1
        const w = door ? 0.85 : 1.26
        if (door) {
          b.front(xx, 0.49, f * 1.24, 1.15, 2.15, blue)
          b.front(xx, 0.53, f * 1.25, 1.05, 0.073, white)
        }
        b.front(xx, 1.24, f * 1.26, w, 1.06, tint)
        b.front(xx, 2.18, f * 1.27, w, 0.064, white)
        b.front(xx, 1.24, f * 1.27, w, 0.21, 0x804d6c)
        if (door) b.front(xx, 0.56, f * 1.28, 0.065, 2.07, ink)
        else if (rand() < 0.74) {
          // Backlit passengers beyond the handrail.
          const h = rand() * 0.29 + 0.28,
            pos = xx + rand() * 0.53 - 0.25
          const z = f * 1.28,
            y = 1.25 + h
          b.quad(
            [pos - 0.27, 1.25, z],
            [pos + 0.28, 1.25, z],
            [pos + 0.21, y - 0.11, z],
            [pos - 0.21, y - 0.11, z],
            0x34203e
          )
          b.quad([pos - 0.21, y - 0.11, z], [pos + 0.21, y - 0.11, z], [pos + 0.08, y, z], [pos - 0.08, y, z], 0x34203e)
          b.drum(pos, y - 0.02, z, 0.121, 0.17, 0x36203e, 6)
          b.quad(
            [pos - 0.12, y + 0.15, z],
            [pos + 0.12, y + 0.15, z],
            [pos + 0.063, y + 0.21, z],
            [pos - 0.065, y + 0.21, z],
            0x34203e
          )
          if (j % 2 === 0) b.front(pos + 0.31, 1.89, z, 0.026, 0.29, 0x64313d)
        }
      }
      for (const dx of [-3.6, 3.6]) {
        b.box(x + dx, 0.14, f * 1.02, 2.1, 0.24, 0.26, dark)
        b.front(x + dx, 0.19, f * 1.17, 1.8, 0.063, aqua)
      }
    }
  }
  // Faceted wraparound windscreens, recessed headlights and stepped snouts.
  for (const end of sides) {
    const cabin = (dx: number, y: number, dz: number): Vec => [end * (23.89 + dx), y, dz]
    for (const side of sides) {
      const z = 1.21 * side
      b.quad(cabin(0, 0.35, z), cabin(3.21, 0.57, z * 0.61), cabin(3.21, 1.22, z * 0.61), cabin(0, 2.8, z), paint)
      b.quad(
        cabin(0, 1.15, z * 1.01),
        cabin(2.87, 1.17, z * 0.66),
        cabin(2.87, 1.33, z * 0.66),
        cabin(0, 2.61, z * 1.01),
        blue
      )
      b.quad(
        cabin(0, 0.81, z * 1.01),
        cabin(3.21, 0.77, z * 0.62),
        cabin(3.21, 0.91, z * 0.62),
        cabin(0, 1.03, z * 1.01),
        red
      )
    }
    b.quad(cabin(0, 2.81, -1.21), cabin(0, 2.81, 1.21), cabin(3.21, 1.22, 0.74), cabin(3.21, 1.22, -0.74), 0x212946)
    b.quad(cabin(3.21, 0.56, -0.74), cabin(3.21, 0.56, 0.74), cabin(3.21, 1.23, 0.74), cabin(3.21, 1.23, -0.74), ink)
    b.box(end * 27.13, 0.91, 0, 0.09, 0.171, 1.41, end === 1 ? white : pink)
  }
  const train = new Group()
  const body = model(b)
  train.add(body)
  const streaks = new Batch(true)
  for (const f of sides)
    for (let i = 0; i < 5; i++) {
      const y = 0.31 + i * 0.113
      streaks.front(-27.1, y, 1.28 * f, 2.21, 0.073, pink)
      const length = [12, 18, 8, 14, 9][i]
      for (let n = 0; n < 6; n++) {
        const left = -26.4 - (length * n) / 6,
          right = left - length / 6
        streaks.quad(
          [left, y, 1.24 * f],
          [right, y, 1.24 * f],
          [right, y + 0.087, 1.24 * f],
          [left, y + 0.087, 1.24 * f],
          i % 2 ? pink : aqua,
          undefined,
          1,
          (6 - n) * 0.115
        )
      }
    }
  const material = new MeshBasicMaterial({
    side: DoubleSide,
    vertexColors: true,
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
  })
  material.forceSinglePass = true
  train.add(new Mesh(streaks.finish(), material))
  return { train, material }
}

// Cargo aerostats drift higher than the towers. The octagonal gas envelopes
// taper at both ends and carry underslung navigation lights and a box keel.
function aerostat(id: number) {
  const b = new Batch()
  const rings = [
    [-9, 0.33],
    [-6, 1.67],
    [-2, 2.55],
    [4, 2.48],
    [7, 1.76],
    [8.6, 0.08],
  ]
  const point = (ring: number, k: number): Vec => {
    const [x, r] = rings[ring]
    return [x, r * Math.sin((k * Math.PI) / 4), r * Math.cos((k * Math.PI) / 4)]
  }
  const trim = id % 2 === 0 ? pink : aqua
  for (let i = 1; i < rings.length; i++)
    for (let k = 0; k < 8; k++) {
      const tint = k === 7 || k === 4 ? 0x812d57 : k < 4 ? 0x694162 : 0x30243e
      b.quad(point(i - 1, k), point(i, k), point(i, k + 1), point(i - 1, k + 1), tint, undefined, 1.12 - 0.07 * k)
    }
  b.box(0, -3.17, 0, 7.2, 1.12, 2.2, ink)
  b.box(0, -2.83, 0, 6.51, 0.19, 2.28, gold)
  b.box(-7.17, 0.71, 0, 1.53, 2.67, 0.24, dark)
  b.box(-7.17, 3.28, 0, 1.57, 0.14, 0.29, trim)
  b.beam([-4.4, -1.13, 0], [0, -3, 0], 0.23, iron)
  for (const f of sides) {
    b.box(0.74, 0, f * 2.52, 5.75, 0.215, 0.12, trim)
    b.box(-6.19, -0.11, f * 1.88, 2.81, 0.22, 2.72, dark)
    b.box(-7.47, -0.15, f * 3.1, 0.32, 0.32, 0.28, pink)
  }
  return model(b)
}

export function skyline(scene: Scene) {
  const rail = guideway()
  rail.position.z = -5
  const { train, material } = express()
  const ships = [aerostat(0), aerostat(1), aerostat(2)]
  scene.add(rail, train, ...ships)
  return {
    update(time: number, night: number) {
      const t = time + 4.4
      const dir = Math.floor(t / 24) % 2 === 0 ? 1 : -1
      train.position.set(dir * (-207 + (t % 24) * 22), 8.36, -5)
      train.rotation.y = dir === 1 ? 0 : Math.PI
      train.visible = Math.abs(train.position.x) < 206
      material.opacity = 0.56 + 0.41 * night
      for (const [i, ship] of ships.entries()) {
        const sign = i === 1 ? -1 : 1
        const x = sign * (((time * (2 + 0.55 * i) + i * 143 + 118) % 380) - 190)
        const z = [-103, 14, 104][i]
        ship.position.set(x, 28 + i * 7 + Math.sin(time * 0.49 + i) * 0.76, z)
        ship.rotation.y = sign === 1 ? 0 : Math.PI
        ship.rotation.z = Math.sin(time * 0.33 + i) * 0.036
      }
    },
  }
}
