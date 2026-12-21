import * as T from 'three'
import { interceptor } from './interceptor'
import { races } from './races'
import { Batch } from './architecture-mesh'
import { fairing, wheel } from './port-cars'
import { costumes } from './race-dock-bike-suit'
import { Panels, type V, sides, ink, metal, porcelain, amber, glow, glass, chrome, tau } from './interceptor-mesh'
import { lights, type Workshop } from './cut-motor-light'

export function highway(scene: T.Scene, hero: number) {
  const sunset = new T.DirectionalLight(0xffc188, 1.92)
  sunset.position.set(1, 1, -1)
  const rim = new T.DirectionalLight(0x55ebff, 2.1)
  rim.position.set(-1.3, 1, 0.6)
  const bounce = new T.DirectionalLight(0xff3872, 1.64)
  bounce.position.set(1.43, 0.28, 0.8)
  scene.add(sunset, rim, bounce, new T.HemisphereLight(0xffcccc, 0x7722ff, 1.4))
  const pilot = races('drive', { count: 1, hero, level: 0, power: 0, seed: 89, fx: () => {} }).race.cars[0]
  const car = interceptor(0, false, pilot.chassis)
  car.group.position.z = 1.28
  scene.add(car.group)
  return (motion: number, t: number, v: number, slip: number, brake: boolean) => {
    pilot.s = 1302 + motion
    pilot.v = v
    pilot.heading = slip
    pilot.vx = slip * 0.18
    pilot.boost = v > 0.641
    pilot.heat = v * 79
    pilot.key = brake ? 8 : 0
    car.group.rotation.y = slip
    car.update(pilot, t * 60)
  }
}

// Reuse the port bike, but light each panel like the racing shells and add
// a curved face shield, a collar, helmet vents and animated wheel assemblies.
export function bike(shop: Workshop, scene: T.Scene, hero: number) {
  const rig = new T.Group()
  rig.rotation.y = Math.PI
  scene.add(rig)
  const coat = new Panels()
  const jacket = new T.Color(costumes[hero].coat).getHex(),
    cyan = glow(0x66fffc)
  // Carry the helmet silhouettes and rear hardware across the cut from
  // Red Docks: Vega's fins, Ruslan's vented cells, Kira's split tail.
  for (const d of sides) {
    if (hero === 0) {
      coat.rod(cyan, [0.11 * d, 1.65, 0.13], [0.17 * d, 1.74, -0.13], 0.028)
      coat.rod(jacket, [0.11 * d, 1.587, 0.12], [0.17 * d, 1.59, -0.101], 0.033)
    } else if (hero === 1) {
      const x = 0.188 * d
      coat.box(ink, x, 1.04, -0.915, 0.35, 0.225, 0.63)
      coat.box(metal, x, 1.155, -0.915, 0.35, 0.037, 0.63)
      coat.box(cyan, x, 1.18, -0.915, 0.34, 0.017, 0.07)
      for (let i = 0; i < 5; i++) {
        coat.box(amber, x + 0.052 * (i - 2), 1.04, -1.233, 0.026, 0.115, 0.015)
        coat.box(amber, 0.363 * d, 1.04, -0.73 - 0.09 * i, 0.026, 0.11, 0.028)
      }
    } else {
      const top: V = [0.19 * d, 1.85, 0.155]
      const ear: V[] = [
        [0.052 * d, 1.661, 0.21],
        [0.207 * d, 1.563, 0.225],
        [0.146 * d, 1.578, 0.07],
      ]
      for (let j = 0; j < 3; j++) coat.face(j === 0 ? 0xff3262 : jacket, ear[j], ear[(j + 1) % 3], top)
      for (const point of ear) coat.rod(jacket, point, top, 0.019)
      coat.rod(porcelain, [0.205 * d, 0.953, -0.62], [0.355 * d, 1.092, -1.241], 0.057)
      coat.rod(glow(0xff1468), [0.261 * d, 0.954, -0.714], [0.36 * d, 1.041, -1.201], 0.026)
    }
  }
  // Form the crown and wrap the double visor around it.
  function visor(from: number, to: number, r: number, begin = 0, arc = tau) {
    return (u: number, v: number): V => {
      const a = begin + arc * u,
        b = from + (to - from) * v
      return [r * Math.cos(b) * Math.sin(a), 1.506 + r * Math.sin(b), 0.219 + 1.1 * r * Math.cos(b) * Math.cos(a)]
    }
  }
  coat.grid(ink, 36, 13, visor(-1.32, 1.57, 0.218))
  coat.grid(jacket, 36, 11, visor(0.35, 1.57, 0.231))
  coat.grid(metal, 30, 4, visor(-1.05, -0.36, 0.231))
  coat.grid(glass, 26, 6, visor(-0.24, 0.39, 0.244, -1.62, 3.24))
  coat.grid(cyan, 26, 2, visor(0.04, 0.137, 0.247, -1.62, 3.24))
  coat.grid(porcelain, 18, 3, visor(0.416, 1.57, 0.235, -0.084, 0.168))
  coat.grid(jacket, 18, 5, visor(-1.144, -0.334, 0.24, -1.23, 2.46))
  coat.grid(ink, 18, 4, visor(-0.74, -0.45, 0.249, -0.49, 0.98))
  for (let i = 0; i < 5; i++) coat.grid(metal, 3, 4, visor(-0.72, -0.44, 0.252, -0.34 + i * 0.15, 0.051))
  for (const d of sides) {
    coat.rod(metal, [0.201 * d, 1.513, 0.121], [0.241 * d, 1.513, 0.121], 0.071, 16, true)
    coat.rod(amber, [0.241 * d, 1.513, 0.121], [0.244 * d, 1.513, 0.121], 0.041, 12, true)
    coat.rod(jacket, [0.093 * d, 1.456, 0.061], [0.211 * d, 1.355, 0.071], 0.043)
    coat.rod(chrome, [0.172 * d, 1.434, 0.046], [0.312 * d, 1.233, 0.166], 0.013)
    coat.rod(porcelain, [0.278 * d, 1.261, 0.116], [0.305 * d, 1.214, 0.159], 0.095)
    coat.rod(ink, [0.268 * d, 0.704, 0.238], [0.353 * d, 0.704, 0.238], 0.118, 12, true)
    coat.rod(jacket, [0.348 * d, 0.702, 0.238], [0.357 * d, 0.702, 0.238], 0.092, 12, true)
    coat.rod(ink, [0.305 * d, 0.401, -0.151], [0.319 * d, 0.396, 0.061], 0.109, 10, true)
    coat.rod(amber, [0.326 * d, 0.343, -0.208], [0.338 * d, 0.334, 0.115], 0.031, 8, true)
    coat.rod(cyan, [0.323 * d, 1.205, 0.571], [0.335 * d, 1.214, 0.633], 0.017, 8, true)
    for (let i = 0; i < 4; i++)
      coat.rod(ink, [0.337 * d, 1.213, 0.54 + i * 0.044], [0.328 * d, 1.12, 0.54 + i * 0.044], 0.019)
    coat.rod(cyan, [0.171 * d, 0.877, 0.871], [0.192 * d, 0.926, 0.936], 0.014)
    // Rubber knee patches, calf protectors and stitched cuffs.
    coat.rod(metal, [0.346 * d, 0.701, 0.224], [0.385 * d, 0.701, 0.224], 0.068, 10, true)
    coat.rod(amber, [0.381 * d, 0.679, 0.224], [0.381 * d, 0.739, 0.224], 0.012, 8)
    coat.rod(ink, [0.343 * d, 0.654, 0.19], [0.343 * d, 0.548, 0.056], 0.072, 9, true)
    coat.rod(metal, [0.357 * d, 0.573, 0.068], [0.359 * d, 0.455, -0.108], 0.069, 8, true)
    coat.rod(jacket, [0.405 * d, 0.613, 0.141], [0.41 * d, 0.511, -0.021], 0.019)
    coat.rod(porcelain, [0.327 * d, 0.858, 0.124], [0.389 * d, 0.739, 0.211], 0.016)
    coat.rod(chrome, [0.371 * d, 1.198, 0.221], [0.368 * d, 1.213, 0.424], 0.011)
    coat.rod(jacket, [0.275 * d, 1.159, 0.399], [0.288 * d, 1.165, 0.464], 0.109, 10, true)
    coat.rod(ink, [0.251 * d, 1.245, 0.124], [0.323 * d, 1.301, 0.124], 0.119, 12, true)
    coat.rod(jacket, [0.316 * d, 1.302, 0.128], [0.349 * d, 1.326, 0.133], 0.089, 12, true)
    coat.rod(amber, [0.351 * d, 1.317, 0.137], [0.356 * d, 1.32, 0.132], 0.042, 12, true)
    coat.rod(ink, [0.214 * d, 0.569, 0.558], [0.271 * d, 0.767, 0.563], 0.086, 8, true)
    for (let i = 0; i < 6; i++)
      coat.rod(
        i < 3 ? porcelain : cyan,
        [0.344 * d, 0.575 + i * 0.038, 0.419],
        [0.346 * d, 0.624 + i * 0.038, 0.517],
        0.011,
        6
      )
    // Twin pipes with heat shields and the foot pegs set just behind.
    coat.rod(ink, [0.33 * d, 0.301, -0.196], [0.36 * d, 0.539, -0.856], 0.057, 10, true)
    coat.rod(chrome, [0.36 * d, 0.539, -0.856], [0.349 * d, 0.591, -0.957], 0.065, 10, true)
    coat.rod(cyan, [0.349 * d, 0.591, -0.957], [0.348 * d, 0.602, -0.985], 0.052, 10, true)
    coat.rod(jacket, [0.251 * d, 0.552, -0.531], [0.297 * d, 0.72, -0.88], 0.066, 10, true)
    coat.rod(ink, [0.167 * d, 0.379, -0.84], [0.238 * d, 0.379, -0.84], 0.13, 12, true)
    coat.rod(metal, [0.235 * d, 0.379, -0.84], [0.272 * d, 0.379, -0.84], 0.103, 12, true)
    coat.rod(amber, [0.272 * d, 0.379, -0.84], [0.28 * d, 0.379, -0.84], 0.047, 12, true)
    coat.rod(metal, [0.348 * d, 0.578, -0.875], [0.283 * d, 0.741, -0.874], 0.024, 6)
    coat.rod(chrome, [0.339 * d, 0.531, -0.782], [0.27 * d, 0.758, -0.704], 0.024, 6)
  }
  for (const z of [-0.84, 0.92]) {
    for (const d of sides)
      coat.ring(
        cyan,
        [0, z < 0 ? 0.38 : 0.34, z],
        [
          [0.201, 0.155 * d],
          [0.221, 0.155 * d],
        ],
        48,
        true
      )
  }
  // Adapt baked RGBs to the enamel shader. All vertices in the source are
  // face-local, including the tyre tread and all the engraved trim.
  const material = shop.part(coat, rig).material
  function body(batch: Batch) {
    const geometry = batch.finish()
    const colors = geometry.getAttribute('color')
    const enamel = new T.BufferAttribute(new Float32Array(colors.count * 4), 4)
    for (let i = 0; i < colors.count; i++) {
      const r = colors.getX(i),
        g = colors.getY(i),
        b = colors.getZ(i)
      const lit = g > 0.51 && b > 0.44
      enamel.setXYZW(i, r, g, b, lit ? 5 : r > 0.52 ? 2 : 0.32)
    }
    geometry.setAttribute('enamel', enamel)
    geometry.computeVertexNormals()
    const m = new T.Mesh(geometry, material)
    rig.add(m)
    return m
  }
  const paint = new Batch()
  fairing(paint, true, true, { paint: hero === 2 ? 0xd4cafa : 0x10cbd3, trim: [0xe51a50, 0xfea14d, 0xff1468][hero] })
  body(paint)
  const wheels = [-0.84, 0.92].map((z) => {
    const f = z > 0,
      r = f ? 0.34 : 0.38,
      b = new Batch()
    wheel(b, 0, 0, 0, r, f ? 0.121 : 0.169, 0x26fafa, 40, true)
    const disk = body(b)
    disk.position.set(0, r, z)
    return disk
  })
  const head = lights(
    rig,
    [
      [-0.161, 0.961, 0.99],
      [0.161, 0.961, 0.99],
    ],
    0x55eaff,
    1.641,
    0.74
  )
  lights(rig, [[0, 0.911, -1.17]], 0xff1849, 1.31, 0.86)
  const flap = scarf(shop, rig)
  const ports = lights(
    rig,
    [
      [-0.25, 0.693, -1.104],
      [0.25, 0.693, -1.104],
    ],
    0x46ffff,
    1.24,
    0.5
  )
  return (motion: number, t: number, v: number, slip: number, braking: boolean) => {
    const lean = -slip * 1.65
    rig.rotation.set(
      (braking ? 0.022 : -0.039 * Math.max(0, v - 0.33)) + 0.002 * Math.sin(t * 23),
      Math.PI + slip,
      lean,
      'YXZ'
    )
    rig.position.y = 0.019 * Math.abs(lean) + Math.abs(Math.sin(rig.rotation.x)) * 0.87
    flap(t, v, lean)
    ports.value = 0.29 + v * (0.65 + 0.14 * Math.sin(t * 27))
    head.value = 0.75 - 0.32 * Number(braking)
    for (const m of wheels) m.rotation.x = motion / m.position.y
  }
}

// Advect the knot's wake down the two unequal tails. Only the free ends
// take the slipstream and the crosswind on a turn.
function scarf(shop: Workshop, rig: T.Group) {
  const tails = sides.map((d) => {
    const f = new Panels()
    f.grid(d < 0 ? 0xff1043 : 0xff3345, 21, 3, (u, v) => [u, v, 0])
    const g = shop.part(f, rig).geometry
    const xyz = g.getAttribute('position')
    g.boundingSphere = new T.Sphere(new T.Vector3(0, 1.38, -0.53), 1.38)
    return (t: number, speed: number, lean: number) => {
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 22; i++) {
          const u = i / 21,
            v = (j / 3 - 0.5) * (0.116 - 0.071 * u)
          const a = t * (7.5 + speed * 3.1) - u * 10.2 + d
          const reach = u * (1.15 + d * 0.19 + speed * 0.32)
          xyz.setXYZ(
            j * 22 + i,
            0.117 * d + reach * (lean * 0.57 + d * 0.13) + Math.sin(a * 0.41) * 0.081 * u + v * 0.54,
            1.39 + v + (0.093 * Math.sin(a) - 0.109 + speed * 0.239) * u,
            0.036 - reach
          )
        }
      xyz.needsUpdate = true
      g.computeVertexNormals()
    }
  })
  return (t: number, v: number, lean: number) => {
    for (const update of tails) update(t, v, lean)
  }
}
