import { motor } from './traffic'
import { badges, socketRack, type RackState } from './kit-rig'
import * as T from 'three'
import { rng } from './engine'
import { Panels, carbon, ink as rubber } from './interceptor-mesh'
import { coachwork } from './interceptor-paint'
import { axle, blueprint, greenhouse, shell } from './interceptor-shell'
import { bonnet, prow, tail } from './interceptor-lamps'
import { insignia, aero, engineDeck } from './interceptor-kit'
import { wheel as alloy } from './interceptor-wheel'
import { halation } from './interceptor-effects'
import { art, Kit, rgb, glow, shine, sides, type Paint, type Vec } from './room-kit'
import { bronze, bottle, chrome, cup, door, frame, grain, panel, switchBox, clockFace } from './room-fixtures'
import { print } from './room-prints'
import { placard } from './room-venue-print'
import { goldCup, prop } from './room-stories'
import { exchange } from './room-exchange'

const { ink, cold, gold, brass, steel, red, black, lead, milk, pink, green, metal, orange, white } = rgb
const danger = shine(0xff9c18, 0.44),
  cherry = shine(0xa32a3f, 0.54),
  marine = shine(0x235365, 0.54)
const tire = 0x171628,
  sky = glow(cold, 1.66, 4),
  half = Math.PI * 0.5
const heading = half + 0.506,
  deck = 0.248,
  center = -2.14
const carX = Math.sin(heading) * 1.25,
  carZ = center + Math.cos(heading) * 1.25

// A parked version of the same hand-built car that runs the viaduct.
// Empty bucket seats instead of the racing pilot, no wake or distant LOD.
export function coupe(root: T.Group) {
  const coupe = new T.Group(),
    drive = new T.Vector4(0, 0, 0, 0),
    engine = new T.Vector2()
  const plan = blueprint(0, '#ff553b', false)
  const panels = new Panels(),
    glass = new Panels()
  shell(panels, plan)
  greenhouse(panels, plan, glass)
  for (const build of [bonnet, prow, tail, insignia, aero, engineDeck]) build(panels, plan)
  panels.box(carbon, 0, 0.853, -1.12, 1.719, 0.137, 2.579)
  panels.box(rubber, 0, 0.92, -2.16, 1.559, 0.131, 0.298)
  for (const d of sides) {
    panels.lens(carbon, d * 0.395, 1.012, -0.87, 0.471, 0.266, 0.12, 0.064)
    panels.lens(rubber, d * 0.395, 1.163, -0.869, 0.289, 0.188, 0.09, 0.046)
    panels.rod(rubber, [d * 0.582, 0.869, -0.637], [-d * 0.614, 1.2, -0.684], 0.021)
  }
  const enamel = coachwork(drive, engine, false)
  const tires = new T.InstancedMesh(alloy(plan), enamel, 4),
    axis = new T.Matrix4()
  let k = 0
  for (const z of [0, plan.wheel])
    for (const d of sides) {
      axis.makeRotationY(d > 0 ? 0 : Math.PI).setPosition(1.036 * d, axle, z)
      tires.setMatrixAt(k++, axis)
    }
  const headlights = halation(plan, drive)
  coupe.add(
    new T.Mesh(panels.finish(), enamel),
    new T.Mesh(glass.finish(), coachwork(drive, engine, false, true)),
    headlights,
    tires
  )
  coupe.rotation.y = heading
  coupe.position.set(carX, deck, carZ)
  const key = new T.DirectionalLight(0xffc7a6, 2.18),
    rim = new T.DirectionalLight(0x4feaff, 2.65)
  const dome = new T.HemisphereLight(0xfaf5ff, 0xa957ec, 1.56)
  key.position.set(-2.6, 5.6, 4)
  rim.position.set(1.7, 2.6, -4.71)
  const bike = motor(),
    socket = socketRack(bike),
    stars = badges(bike)
  bike.position.set(-4.42, 1.246, -5.325)
  bike.rotation.y = Math.PI / 2 + 0.067
  root.add(coupe, key, rim, dome, bike)
  let last = 0
  return {
    update(t: number, night: number, bits: number, gear?: RackState, badges = 0) {
      if (gear) socket.update(gear, Math.max(0, Math.min(0.1, t - last)), !t)
      stars.update(badges)
      last = t
      headlights.visible = !!(bits & prop.car)
      drive.z = bits & prop.car ? 0.43 + 0.13 * Math.sin(t * 5) : 0
      coupe.position.y = deck + (bits & prop.car ? 0.003 * Math.sin(t * 56) : 0)
      dome.intensity = 2.06 - 0.77 * night
      rim.intensity = 2.53 + 0.19 * Math.sin(t * 3.48)
      key.intensity = 2.56 - 0.55 * night
    },
    dispose() {
      socket.dispose()
      stars.dispose()
      tires.dispose()
    },
  }
}

function ramp(s: Kit) {
  s.at(0, 0, center, heading, () => {
    s.box(0, 0.034, 0, 2.47, 0.085, 4.27, black, 0.093)
    for (const d of sides) {
      s.box(d * 0.954, 0.117, 0, 0.643, 0.131, 4.764, lead, 0.036)
      s.box(d * 0.948, 0.164, 0, 0.679, 0.035, 4.74, orange)
      s.top(d * 0.951, 0.25, 0, 0.553, 4.66, art(print.grate))
      s.box(d * 1.277, 0.202, 0, 0.018, 0.019, 4.55, glow(gold, 0.84))
      for (const z of [-2.27, -1.7, -0.85, 0, 0.85, 1.7, 2.27]) {
        s.box(d * 0.991, 0.12, z, 0.611, 0.123, 0.114, bronze)
        s.drum(d * 1.175, 0.248, z, 0.032, 0.008, steel, 7)
      }
      for (const k of sides) {
        s.quad(
          [0.64 * d, 0.228, k * 2.39],
          [1.244 * d, 0.228, k * 2.39],
          [1.244 * d, 0.022, k * 2.65],
          [0.64 * d, 0.022, k * 2.65],
          marine
        )
      }
    }
    for (const z of [-1.6, 1.6]) s.box(0, 0.105, z, 1.68, 0.098, 0.137, metal)
  })
  s.when(
    (n) => !!(n & prop.car),
    (v) => {
      v.at(0.073, deck + 1.315, center - 0.032, -0.28, () => {
        v.box(0, -0.013, 0, 0.761, 0.057, 0.329, ink, 0.033)
        v.box(0, 0.039, 0, 0.685, 0.247, 0.245, glow(gold, 1.73), 0.026)
        v.front(0, 0.045, 0.134, 0.616, 0.237, art(placard.taxi, white, 1.27))
        v.front(0, 0.045, -0.134, -0.616, 0.237, art(placard.taxi, white, 1.27))
      })
      for (const k of sides) v.box(0.311 * k, deck + 1.29, center, 0.107, 0.041, 0.199, chrome)
    }
  )
}
function slab(s: Kit, x: number, y: number, z: number, width: number, rows: number, tint: Paint) {
  const h = rows * 0.143 + 0.136
  s.box(x, y, z, width, h, 0.806, tint, 0.033)
  s.box(x, y + h - 0.056, z, width + 0.039, 0.072, 0.84, ink, 0.033)
  s.top(x, y + h + 0.02, z, width - 0.062, 0.779, panel)
  for (let j = 0; j < rows; j++) {
    const yy = y + 0.056 + j * 0.143
    s.box(x, yy, z + 0.405, width - 0.12, 0.129, 0.054, j === rows - 1 ? lead : tint)
    s.box(x, yy + 0.063, z + 0.443, width - 0.346, 0.035, 0.038, chrome)
    s.front(x - width * 0.5 + 0.132, yy + 0.037, z + 0.436, 0.065, 0.037, j % 2 ? milk : gold)
  }
}
function rack(s: Kit, w: number, y: number, slots: number) {
  for (const d of sides) {
    s.box((w - 0.076) * 0.5 * d, 0, -0.33, 0.059, y, 0.063, steel)
    s.box((w - 0.076) * 0.5 * d, 0, 0.331, 0.059, y, 0.063, steel)
    s.tube([(w - 0.076) * 0.5 * d, 0.1, -0.28], [(w - 0.076) * 0.5 * d, y - 0.046, 0.284], 0.029, chrome, 5)
  }
  for (let j = 0; j <= slots; j++) {
    const h = 0.085 + ((y - 0.124) * j) / slots
    s.box(0, h, 0, w, 0.054, 0.711, marine)
    s.front(0, h + 0.016, 0.361, w, 0.016, j % 2 ? bronze : steel)
  }
}
function wheel(s: Kit, x: number, y: number, z: number, r = 0.346) {
  s.drum(x, y, z, r, 0.19, tire, 23)
  s.disc(x, y + 0.194, z, r * 0.875, 0x211c2c, 22, false, r * 0.708)
  s.disc(x, y + 0.197, z, r * 0.659, lead, 21, false, r * 0.501)
  s.disc(x, y + 0.201, z, r * 0.578, chrome, 21, false, r * 0.537)
  for (let i = 0; i < 13; i++) {
    s.at(x, y, z, (i * 2 * Math.PI) / 13, () => {
      s.box(0, 0.055, r, 0.044, 0.086, 0.009, 0x262338)
      s.box(0, 0.146, r, 0.02, 0.031, 0.011, i % 4 ? lead : brass)
    })
  }
}
function drum(s: Kit, x: number, z: number, tint: Paint, h = 0.99) {
  s.drum(x, 0.012, z, 0.33, h, tint, 16)
  for (let i = 0; i < 4; i++) s.drum(x, 0.037 + (i * (h - 0.059)) / 3, z, 0.343, 0.034, i === 3 ? ink : lead, 16)
  s.drum(x, 0.047 + h, z, 0.31, 0.013, tint, 16)
  s.drum(x + 0.101, 0.069 + h, z + 0.144, 0.051, 0.035, bronze)
  s.front(x, 0.29, z + 0.336, 0.184, 0.284, art(placard.ticket))
}
function shopWindow(s: Kit) {
  s.front(0, 0, -6, 14, 0.792, art(print.wall))
  s.front(0, 4.008, -6, 14, 0.891, panel)
  for (const d of sides) s.front(d * 6.37, 0, -6, 1.292, 4.68, lead)
  s.box(0, 0.715, -5.868, 11.86, 0.218, 0.268, lead)
  s.front(0, 0.783, -5.714, 11.84, 0.045, glow(pink, 0.983))
  for (let j = 0; j < 7; j++) {
    const x = (j - 3) * 1.904
    s.box(x, 0.716, -5.81, 0.119, 3.396, 0.174, ink)
    s.front(x - 0.036, 0.835, -5.713, 0.018, 3.144, brass)
    s.box(x, 1.072, -5.808, 0.168, 0.104, 0.219, chrome)
  }
  for (let j = 0; j < 5; j++) {
    const y = 3.48 + j * 0.138
    s.box(0, y, -5.662, 11.75, 0.134, 0.134, art(print.steel, 0x665b75))
    s.front(0, y + 0.031, -5.583, 11.71, 0.011, lead)
  }
  s.box(0, 1.586, -5.826, 11.78, 0.061, 0.118, metal)
  for (const d of sides) {
    s.box(d * 2.394, 0.839, -5.507, 0.168, 3.761, 0.237, 0x2a253d)
    s.box(d * 2.394, 1.079, -5.362, 0.194, 1.932, 0.067, lead)
    s.front(d * 2.386, 1.211, -5.321, 0.079, 1.709, sky)
    s.halo(d * 2.386, 2.069, -5.206, 0.829, 3.47, cold, 0.241)
    s.tube([d * 1.55, 3.41, -5.469], [d * 1.55, 4.665, -5.471], 0.028, brass)
  }
  frame(s, 0, 2.796, -5.321, 4.351, 1.034, placard.name, 1.36, marine)
  s.halo(0, 3.286, -5.147, 5.398, 1.985, pink, 0.207)
  for (const d of sides) {
    s.tube([d * 1.969, 0.107, -5.791], [d * 1.969, 1.573, -5.791], 0.047, steel)
    s.box(d * 1.969, 0.233, -5.639, 0.187, 0.295, 0.141, black)
  }
  s.at(-4.42, 0, -5.33, 0, () => {
    slab(s, -0.898, 0.108, 0, 1.34, 6, cherry)
    slab(s, 0.539, 0.108, 0, 1.384, 6, cherry)
    s.box(0, 1.122, 0, 2.94, 0.085, 1.01, grain)
    // Rubber mat and chocks under the city runner. Nothing projects
    // beyond the existing bench footprint into the walkable aisle.
    s.box(0, 1.207, 0, 2.858, 0.039, 0.986, black)
    for (const end of sides) {
      s.box(1.151 * end, 1.244, 0, 0.125, 0.101, 0.609, steel)
      s.box(1.15 * end, 1.344, 0, 0.123, 0.018, 0.611, danger)
      s.tube([end * 1.447, 1.199, -0.421], [end * 1.447, 2.921, -0.421], 0.042, steel)
    }
    s.box(0, 2.881, -0.417, 3.02, 0.108, 0.19, black)
    s.box(0, 2.852, -0.361, 2.84, 0.061, 0.122, sky)
    s.halo(0, 2.85, -0.28, 3.08, 0.63, cold, 0.17)
    s.front(0, 1.139, 0.509, 2.913, 0.037, sky)
  })
  s.at(4.53, 0, -5.436, 0, () => {
    rack(s, 3.42, 2.593, 3)
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 4; i++) {
        const x = -1.195 + i * 0.791,
          y = 0.152 + j * 0.822
        if ((i + j) % 3 === 1) for (let k = 0; k < 3; k++) wheel(s, x, y + k * 0.202, 0, 0.34)
        else {
          s.box(x, y, 0, 0.716, 0.53, 0.569, j % 2 ? 0x60455a : marine, 0.024)
          s.front(x, y + 0.086, 0.292, 0.637, 0.324, art(print.grate))
          s.front(x, y + 0.388, 0.302, 0.599, 0.046, i % 2 ? gold : red)
          s.box(x, y + 0.489, 0.282, 0.37, 0.043, 0.039, steel)
        }
      }
  })
}
function steelwork(s: Kit) {
  for (let j = 0; j < 6; j++) {
    const z = -5 + j * 2
    for (let i = 0; i < 7; i++) s.top(-6 + i * 2, 4.78, z, 2.009, 2.013, art(print.steel, 0x453850))
    s.box(0, 4.527, z, 14, 0.254, 0.123, lead)
    s.box(0, 4.481, z, 14, 0.048, 0.253, 0x646079)
    if (j % 2)
      for (const d of sides) {
        const x = d * 3.55
        s.box(x, 4.421, z, 3.42, 0.061, 0.443, ink)
        for (const k of sides) s.box(x, 4.379, z + k * 0.108, 3.294, 0.047, 0.063, sky)
        s.halo(x, 4.321, z, 3.733, 0.845, cold, 0.22)
      }
  }
  for (const d of sides) {
    for (let i = 0; i < 5; i++) {
      const x = d * (4.68 + i * 0.287)
      s.tube([x, 4.183, -5.976], [x, 4.183, 5.97], i ? 0.099 : 0.158, i === 2 ? cherry : i % 2 ? chrome : marine, 8)
      for (const z of [-4.3, 0.15, 4.54]) s.tube([x, 4.183, z], [x, 4.183, z + 0.081], i ? 0.127 : 0.184, bronze, 8)
    }
    for (const z of [-4.24, 0.19, 4.58]) {
      s.box(d * 5.195, 3.957, z, 1.77, 0.056, 0.091, lead)
      for (const x of [4.42, 6.03]) s.tube([x * d, 3.94, z], [x * d, 4.78, z], 0.024, metal)
    }
  }
  // Travelling overhead winch, compact enough to clear the follow camera.
  s.at(0.11, 4.292, -1.169, 0, () => {
    s.box(0, 0, 0, 8.231, 0.152, 0.252, ink)
    s.box(0, -0.096, 0, 7.88, 0.127, 0.319, danger)
    s.box(0.902, -0.328, 0, 1.046, 0.317, 0.572, marine)
    for (let i = 0; i < 5; i++)
      s.tube([0.45 + i * 0.197, -0.32, 0.292], [0.639 + i * 0.197, -0.026, 0.292], 0.044, gold, 4)
    for (const k of sides) s.tube([0.911 + k * 0.137, -0.224, 0], [0.911 + k * 0.053, -0.769, 0], 0.024, ink)
    s.dial(0.916, -0.72, -0.09, 0.147, 0.203, lead)
    s.dial(0.916, -0.72, 0.121, 0.1, 0.047, danger)
    s.wire(
      [
        [0.911, -0.876, 0],
        [0.911, -1.038, 0],
        [1.052, -1.137, 0],
        [1.162, -1.042, 0],
        [1.151, -0.957, 0],
      ],
      0.032,
      chrome
    )
  })
}
function walls(s: Kit) {
  shopWindow(s)
  steelwork(s)
  for (let face = 1; face < 4; face++) {
    const w = face === 2 ? 14 : 12
    s.at(face === 1 ? -7 : face === 3 ? 7 : 0, 0, face === 2 ? 6 : 0, face * half, () => {
      for (let j = 0; j < w / 2; j++) {
        const x = 1 - w * 0.5 + j * 2
        s.front(x, 0, 0, 2.009, 4.78, art(print.wall, 0xbbbcce))
        s.front(x, 0, 0.022, 2.004, 1.14, art(print.steel, 0x446982))
        s.front(x, 1.09, 0.027, 2.009, 0.095, orange)
        s.front(x, 1.218, 0.026, 2.007, 0.029, brass)
        s.box(x - 1, 0.013, 0.047, 0.089, 4.73, 0.086, lead)
      }
      for (const y of [2.78, 2.92, 3.058])
        s.tube([-w * 0.5, y, 0.096], [w * 0.5, y, 0.096], 0.048, y === 2.92 ? orange : steel)
      for (let j = 0; j < 5; j++) s.box(-w * 0.5 + 0.65 + (j * (w - 1.3)) / 4, 2.65, 0.133, 0.067, 0.526, 0.086, black)
      for (const d of sides) {
        s.box(d * 3.177, 3.473, 0.11, 4.25, 0.211, 0.174, ink)
        s.front(d * 3.177, 3.51, 0.213, 4.04, 0.113, d === 1 ? glow(pink) : sky)
        s.halo(d * 3.177, 3.553, 0.269, 4.43, 0.867, d === 1 ? pink : cold, 0.31)
      }
      if (face === 2) door(s, true)
    })
  }
  s.at(-6.3, 0, 2.17, half, () => {
    rack(s, 5.38, 2.556, 3)
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 6; i++) {
        if (j === 1 && i === 2) continue
        const x = -2.18 + i * 0.873,
          y = 0.154 + j * 0.811
        if ((i + j) % 4 === 0) {
          s.box(x, y, 0, 0.71, 0.462, 0.585, cherry)
          s.front(x, y + 0.071, 0.303, 0.621, 0.293, art(print.grate))
          s.front(x, y + 0.257, 0.312, 0.35, 0.052, milk)
        } else if (j === 2 || i === 0) for (let k = 0; k < 3; k++) wheel(s, x, y + k * 0.203, 0)
        else
          for (let q = 0; q < 4; q++) {
            const tint = [bronze, marine, lead, chrome][q]
            s.drum(x + q * 0.17 - 0.251, y, 0, 0.073, 0.442, tint)
            s.drum(x + q * 0.17 - 0.251, y + 0.443, 0, 0.041, 0.042, red)
            s.front(x + q * 0.17 - 0.251, y + 0.182, 0.078, 0.115, 0.115, gold)
          }
      }
    frame(s, -1.51, 1.202, 0.417, 2.214, 1.353, placard.wide, 0.59)
  })
  s.at(6.408, 0, 2.12, -half, () => {
    slab(s, -1.308, 0.115, 0, 1.274, 5, cherry)
    slab(s, 0.826, 0.115, 0, 2.878, 6, cherry)
    s.box(0.264, 1.125, 0, 4.488, 0.091, 0.964, grain)
    // Pegboard with a fan of spanners, V belts and sockets.
    s.box(0.19, 1.219, -0.29, 4.41, 1.415, 0.103, ink)
    s.front(0.19, 1.29, -0.228, 4.28, 1.238, art(print.grate, 0x92878e))
    for (let i = 0; i < 11; i++) {
      const x = -1.726 + i * 0.203,
        l = 0.751 - i * 0.032
      s.box(x, 2.224 - l, -0.16, 0.038, l, 0.064, chrome)
      for (const y of [2.219, 2.23 - l]) s.disc(x, y, -0.132, 0.067, steel, 10, true, 0.038)
    }
    for (let i = 0; i < 4; i++) {
      const x = 0.864 + i * 0.369
      s.disc(x, 2.03, -0.138 + i * 0.012, 0.35 - i * 0.055, i % 2 ? orange : tire, 22, true, 0.311 - i * 0.055)
    }
    for (let i = 0; i < 6; i++)
      bottle(s, 0.758 + i * 0.234, 1.222, 0.154, 0.356 + (i % 2) * 0.131, i % 2 ? green : brass)
  })
  s.at(4.68, 0, 5.391, Math.PI, () => {
    for (let j = 0; j < 4; j++) {
      const x = -1.168 + j * 0.782
      s.box(x, 0.04, 0, 0.769, 2.623, 1.02, marine)
      s.front(x, 0.113, 0.52, 0.686, 2.437, panel)
      s.front(x, 0.197, 0.54, 0.538, 0.337, art(print.grate))
      s.front(x, 2.039, 0.542, 0.53, 0.312, art(print.grate))
      s.box(x + 0.241, 1.186, 0.568, 0.064, 0.375, 0.104, ink)
      s.front(x, 1.879, 0.547, 0.326, 0.098, j % 2 ? cold : red)
    }
  })
  s.at(-4.314, 0, 5.81, Math.PI, () => {
    frame(s, 0.22, 1.419, 0.045, 2.937, 1.532, print.cover, 0.54)
    s.box(0.18, 1.207, 0.034, 3.168, 0.086, 0.322, black)
    s.box(0.18, 1.236, 0.195, 2.912, 0.028, 0.132, sky)
    clockFace(s, 2.348, 2.038, 0.145, 0.331)
  })
}
function powerBank(s: Kit) {
  s.at(6.29, 0, -2.712, -half, () => {
    s.box(0, 0.068, -0.168, 4.13, 2.452, 0.713, marine)
    s.box(0, 2.47, -0.044, 4.237, 0.18, 0.874, ink)
    for (const d of sides) {
      const x = d * 1.084
      s.front(x, 0.104, 0.198, 1.712, 0.473, art(print.grate))
      for (const k of sides) s.box(x + k * 0.899, 0.083, 0.237, 0.046, 2.405, 0.193, chrome)
      for (let j = 0; j < 3; j++)
        for (let i = 0; i < 4; i++) {
          const a = x - 0.609 + 0.403 * i,
            y = 0.59 + j * 0.547
          s.box(a, y, 0.221, 0.374, 0.513, 0.129, ink, 0.024)
          s.box(a, y + 0.037, 0.318, 0.266, 0.38, 0.14, lead, 0.027)
          s.box(a, y + 0.417, 0.298, 0.191, 0.063, 0.151, bronze)
          s.front(a, y + 0.059, 0.395, 0.185, 0.347, black)
          s.front(a, y + 0.083, 0.397, 0.111, 0.275, 0x453738)
          s.front(a, y + 0.401, 0.399, 0.146, 0.039, gold)
        }
    }
    s.box(0, 0.091, 0.311, 0.418, 2.371, 0.341, lead, 0.043)
    frame(s, 0, 1.523, 0.503, 0.529, 0.545, placard.flare, 0.62)
    s.front(0, 0.703, 0.503, 0.339, 0.718, art(print.grate))
    s.when(
      (n) => !!(n & prop.grid),
      (v) => {
        for (const d of sides) {
          const x = d * 1.084
          for (let j = 0; j < 3; j++)
            for (let i = 0; i < 4; i++) {
              const a = x - 0.609 + 0.403 * i,
                y = 0.59 + j * 0.547
              for (let k = 0; k < 4; k++)
                v.front(
                  a,
                  y + 0.091 + k * 0.07,
                  0.404,
                  0.112,
                  0.053,
                  glow(k === 3 ? cold : green, 1.88, k === 3 ? 3 : 4)
                )
            }
        }
        v.front(0, 2.507, 0.417, 3.68, 0.081, glow(green, 2, 4))
      }
    )
    s.when(
      (n) => !(n & prop.grid),
      (v) => v.front(0, 2.507, 0.417, 3.68, 0.081, glow(red, 0.89))
    )
    s.box(0, 2.676, -0.091, 1.592, 0.508, 0.439, lead)
    s.front(0, 2.736, 0.137, 1.421, 0.404, glow(cold, 0.64, 2))
    s.halo(0, 2.966, 0.241, 2.345, 0.752, cold, 0.26)
  })
}
function starter(s: Kit) {
  s.at(-2.59, 0, 0.69, 0.309, () => {
    s.box(0, 0.133, 0, 1.007, 0.658, 0.757, danger, 0.057)
    for (const d of sides)
      for (const k of sides) {
        const x = 0.423 * d,
          z = 0.317 * k
        s.drum(x, 0.028, z, 0.083, 0.113, black)
        s.tube([x, 0.142, z], [x, 0.941, z], 0.048, lead)
        s.tube([x, 0.876, z], [x, 0.927, z], 0.055, chrome)
      }
    s.box(0, 0.181, 0, 1.048, 0.043, 0.828, ink, 0.044)
    s.box(0, 0.74, 0, 1.048, 0.051, 0.821, ink, 0.036)
    s.front(0, 0.28, 0.388, 0.842, 0.396, art(print.grate))
    for (const d of sides) s.box(0.293 * d, 0.268, 0.421, 0.028, 0.391, 0.042, chrome)
    s.at(
      0,
      0.795,
      -0.016,
      0,
      () => {
        s.box(0, 0, 0, 0.847, 0.326, 0.573, danger, 0.042)
        s.front(0, 0.036, 0.298, 0.764, 0.257, ink)
        s.front(-0.12, 0.071, 0.307, 0.419, 0.197, art(print.meter, white, 0.86))
        s.dial(0.233, 0.163, 0.312, 0.096, 0.043, bronze, 16)
        s.dial(0.233, 0.163, 0.357, 0.076, 0.008, black, 16)
        s.front(0.233, 0.109, 0.369, 0.019, 0.106, gold)
        s.when(
          (n) => !!(n & (prop.car | prop.grid)),
          (v) => {
            v.dial(0.233, 0.163, 0.368, 0.034, 0.146, chrome)
            v.box(0.231, 0.094, 0.544, 0.146, 0.133, 0.093, red, 0.02)
            v.front(0.129, 0.099, 0.321, 0.031, 0.112, glow(green, 2))
          }
        )
        for (const d of sides) {
          s.drum(0.227 * d, 0.324, -0.022, 0.071, 0.102, d > 0 ? red : black)
          s.drum(0.227 * d, 0.424, -0.022, 0.053, 0.017, chrome)
        }
      },
      -0.26
    )
    for (const d of sides) {
      const x = 0.464 * d
      s.wire(
        [
          [x, 0.558, 0.316],
          [x, 0.671, 0.355],
          [x, 1.09, 0.365],
          [x, 1.225, 0.266],
          [x, 1.225, -0.248],
          [x, 1.124, -0.327],
          [x, 0.618, -0.328],
        ],
        0.032,
        chrome
      )
    }
  })
  for (const d of sides) {
    const c = d < 0 ? 0xc22843 : 0x282133
    s.wire(
      [
        [-2.63 + d * 0.207, 1.209, 0.391],
        [-2.65 + d * 0.231, 1.275, 0.216],
        [-2.798 + d * 0.135, 1.142, 0.092],
        [-2.928 + d * 0.152, 0.154, -0.245],
        [-3.087 + d * 0.149, 0.028, -0.749],
        [-2.823 + d * 0.13, 0.066, -1.47],
        [-1.81 + d * 0.143, 0.244, -1.39],
      ],
      0.025,
      c
    )
  }
  s.halo(-2.654, 1.038, 1.046, 0.89, 0.451, gold, 0.17)
}
function helmet(s: Kit) {
  // Concentric fibreglass shells, iridescent visor and two pivot plates.
  const teal = shine(0x169997, 0.64),
    visor = shine(0x221836, 0.93)
  const rows = [
    [0, 0.205, 0.211, 0.003],
    [0.027, 0.221, 0.235, 0.005],
    [0.095, 0.237, 0.275, 0.023],
    [0.133, 0.239, 0.278, 0.027],
    [0.15, 0.243, 0.277, 0.021],
    [0.277, 0.237, 0.264, 0.017],
    [0.315, 0.225, 0.232, 0.003],
    [0.337, 0.218, 0.221, 0.005],
    [0.374, 0.198, 0.186, 0.004],
    [0.425, 0.146, 0.149, 0.003],
    [0.446, 0.073, 0.097, 0.003],
    [0.452, 0, 0, 0],
  ]
  function point(index: number, row: number): Vec {
    const [y, a, b, q] = rows[row],
      k = (index * Math.PI) / 14
    return [Math.sin(k) * a, y, Math.cos(k) * b + q]
  }
  for (let i = -14; i < 14; i++) {
    for (let j = 0; j < rows.length - 1; j++) {
      const window = Math.abs(i + 0.5) < 6 && j >= 4 && j <= 5
      const tint = window
        ? visor
        : j === 0 || j === 3 || j === 6
        ? ink
        : j === 1 || j === 7
        ? gold
        : i === -1 || i === 0
        ? red
        : i === -2 || i === 1
        ? milk
        : teal
      s.quad(point(i, j), point(i + 1, j), point(i + 1, j + 1), point(i, j + 1), tint)
    }
  }
  for (const d of sides) {
    s.tube([0.188 * d, 0.242, 0.077], [0.238 * d, 0.242, 0.077], 0.069, ink, 12)
    s.tube([0.239 * d, 0.242, 0.077], [0.246 * d, 0.242, 0.077], 0.052, steel, 12, 0.003)
    s.front(0.053 * d, 0.165, 0.298, 0.058, 0.022, 0x275782)
  }
  for (let i = 0; i < 5; i++) s.front(-0.064 + i * 0.032, 0.054, 0.299, 0.019, 0.048, black)
  s.tube([-0.144, 0.26, 0.239], [-0.045, 0.279, 0.282], 0.007, glow(0xbacdff, 1.31), 6)
}
function trophy(s: Kit) {
  // A retired route bell in a pair of sunrise uprights on a lacquered plinth.
  const metal = shine(0xffac29, 0.95),
    edge = glow(0xffdf8f, 1.05),
    w = 0.19
  s.drum(0, 0, 0, 0.139, 0.041, ink, 8, 0.112)
  s.drum(0, 0.041, 0, 0.112, 0.009, metal, 8)
  s.drum(0, 0.05, 0, 0.11, 0.053, black, 8, 0.091)
  s.box(0, 0.051, 0.098, 0.13, 0.046, 0.006, brass, 0.003)
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 2; j++) {
      if (i === 3 || i === 4) continue
      s.front((i - 3.5) * 0.014, 0.06 + 0.014 * j, 0.103, 0.0142, 0.0142, (i + j) % 2 ? ink : milk)
    }
  s.front(0, 0.078, 0.106, 0.019, 0.004, black)
  s.tube([0.008, 0.078, 0.106], [-0.004, 0.052, 0.106], 0.0023, black, 5)
  for (const d of sides) {
    s.wire(
      [
        [0, 0.095, 0],
        [d * 0.081, 0.153, 0],
        [d * w, 0.325, 0],
        [d * 0.14, 0.25, 0],
        [d * 0.068, 0.233, 0],
      ],
      0.011,
      metal,
      8
    )
    s.tube([d * 0.06, 0.162, 0], [d * 0.125, 0.288, 0], 0.004, edge, 5)
  }
  s.drum(0, 0.083, 0, 0.049, 0.05, metal, 24, 0.02)
  s.drum(0, 0.115, 0, 0.021, 0.132, chrome, 15)
  s.drum(0, 0.184, 0, 0.066, 0.028, metal, 18, 0.079)
  s.drum(0, 0.212, 0, 0.079, 0.055, metal, 18, 0.097)
  s.drum(0, 0.267, 0, 0.097, 0.022, brass, 18, 0.123)
  s.drum(0, 0.289, 0, 0.123, 0.012, edge, 18)
  s.drum(0, 0.301, 0, 0.121, 0.005, bronze, 18)
  s.disc(0, 0.382, -0.03, 0.102, metal, 24, true, 0.095)
  for (let i = -4; i <= 4; i++) {
    const a = 1 - (i * i) / 25
    s.box(
      0,
      0.379 + i * 0.018,
      -0.028,
      0.137 * Math.sqrt(a),
      0.011 + 0.001 * i,
      0.013,
      glow(i < -1 ? 0xff3361 : i > 1 ? 0xffef87 : 0xff7c28, 1.32),
      0.002
    )
  }
  s.halo(0, 0.375, -0.052, 0.417, 0.401, orange, 0.15)
}
function benches(s: Kit) {
  s.at(4.29, 0, 1.97, 0, () => {
    slab(s, -0.866, 0.07, 0, 0.938, 5, cherry)
    slab(s, 1.074, 0.07, 0, 0.778, 5, cherry)
    s.box(0.046, 0.935, -0.019, 2.911, 0.109, 1.109, grain, 0.036)
    s.box(0.048, 0.929, 0.521, 2.898, 0.061, 0.043, steel)
    s.top(0.05, 1.048, 0.008, 0.844, 0.808, art(print.grate))
    s.when(
      (n) => !!(n & goldCup),
      (w) => w.at(-0.444, 0.992, 0.136, -0.37, () => trophy(w))
    )
    s.at(0.064, 1.054, -0.082, -0.407, () => helmet(s))
    s.when(
      (n) => !(n & prop.key),
      (v) => {
        v.at(-0.232, 1.07, 0.229, -0.37, () => {
          v.box(0, 0, 0, 0.141, 0.032, 0.092, red, 0.018)
          v.box(0.146, 0.004, 0, 0.158, 0.018, 0.036, brass)
          for (let i = 0; i < 3; i++) v.box(0.136 + i * 0.038, 0.004, 0.021, 0.022, 0.018, 0.03, brass)
          v.disc(-0.11, 0.012, 0, 0.068, chrome, 12, false, 0.058)
        })
      }
    )
    for (let i = 0; i < 3; i++) bottle(s, 0.679 + i * 0.193, 1.048, -0.273, 0.274 + i * 0.073, i % 2 ? orange : steel)
    for (let i = 0; i < 4; i++) s.drum(0.71 + i * 0.146, 1.048, 0.176, 0.052, 0.118 - i * 0.016, chrome, 8)
    s.box(-0.933, 1.045, -0.226, 0.66, 0.423, 0.361, ink, 0.028)
    s.front(-0.933, 1.088, -0.03, 0.59, 0.274, glow(cold, 1.24, 1))
    s.halo(-0.933, 1.212, -0.01, 0.687, 0.387, cold, 0.237)
    cup(s, -1.092, 1.053, 0.22, milk, true)
  })
  s.at(-4.22, 0, 3.64, 0, () => {
    for (const d of sides) for (const k of sides) s.box(d * 1.126 - 0.161, 0.03, 0.441 * k, 0.071, 0.96, 0.071, bronze)
    s.box(-0.179, 0.939, 0, 2.734, 0.097, 1.097, grain, 0.022)
    s.at(0, 1.04, 0, 0.184, () => {
      s.box(0, 0, 0, 0.563, 0.027, 0.689, ink, 0.016)
      for (let j = 0; j < 4; j++)
        s.at(0, 0.028 + j * 0.002, 0, (3 - j) * 0.069, () =>
          s.top(0, 0, 0, 0.426, 0.615, art(placard.ticket, milk, 0.43))
        )
      s.box(0, 0.044, -0.326, 0.238, 0.022, 0.052, chrome)
    })
    s.box(-0.54, 1.039, 0.044, 0.327, 0.058, 0.509, marine, 0.012)
    s.top(-0.54, 1.099, 0.044, 0.311, 0.471, art(print.photos[0], milk, 0.38))
    s.tube([0.476, 1.059, -0.23], [0.322, 1.059, 0.063], 0.017, red)
    cup(s, 0.824, 1.044, 0.214, 0x499bae)
    // Gooseneck desk lamp.
    s.drum(-0.969, 1.041, -0.112, 0.172, 0.051, ink)
    s.wire(
      [
        [-0.969, 1.082, -0.112],
        [-1.077, 1.466, -0.089],
        [-0.748, 1.644, -0.012],
        [-0.62, 1.531, 0.081],
      ],
      0.027,
      chrome
    )
    s.tube([-0.617, 1.533, 0.083], [-0.553, 1.409, 0.141], 0.075, marine, 12, 0.184)
    s.disc(-0.55, 1.393, 0.145, 0.131, glow(cold, 1.66), 12)
    s.halo(-0.51, 1.367, 0.184, 0.441, 0.261, cold, 0.21)
    s.box(-0.71, 0.031, 0, 0.916, 0.603, 0.889, ink, 0.04)
    s.front(-0.71, 0.126, 0.45, 0.777, 0.396, art(print.notices))
  })
}
function fan(s: Kit) {
  s.at(-6.48, 2.014, -4.133, half, () => {
    s.box(0, -0.791, -0.261, 1.514, 1.526, 0.549, lead)
    s.front(0, -0.696, 0.021, 1.323, 1.346, art(print.grate))
    s.dial(0, 0, 0.026, 0.594, 0.051, ink, 27)
    s.spin(
      0,
      0,
      0.087,
      'z',
      (t) => t * 2.83,
      (v) => {
        for (let j = 0; j < 5; j++)
          v.at(
            0,
            0,
            0,
            0,
            () => {
              v.quad([0.05, 0.072, 0], [0.197, 0.432, -0.027], [0.083, 0.552, 0.018], [-0.097, 0.362, 0.057], chrome)
            },
            0,
            j * Math.PI * 0.4
          )
      }
    )
    for (const rad of [0.14, 0.27, 0.39, 0.51, 0.603]) s.disc(0, 0, 0.186, rad, lead, 23, true, rad - 0.014)
    s.dial(0, 0, 0.16, 0.123, 0.076, cherry)
  })
}
export function garage(s: Kit) {
  ramp(s)
  walls(s)
  powerBank(s)
  benches(s)
  starter(s)
  fan(s)
  s.at(-5.87, 0, -2.77, half, () => exchange(s))
  s.at(-6.766, 0, -2.627, half, () => {
    s.box(0, 0, 0, 2.062, 2.693, 0.472, marine)
    s.front(0, 0.111, 0.249, 1.758, 2.473, art(print.steel))
    switchBox(s, -0.383, 1.328, 0.302, glow(red))
    frame(s, 1.482, 1.686, 0.323, 0.973, 0.983, placard.flare, 0.77)
  })
  drum(s, -6.038, -1.638, cherry)
  drum(s, -6.121, -4.231, marine)
  for (const [x, z] of [
    [3.48, 5.024],
    [-5.791, 4.814],
    [-6.218, -0.148],
  ])
    for (let j = 0; j < 3; j++) wheel(s, x, 0.015 + j * 0.203, z)
  const random = rng(50701)
  for (let i = 0; i < 58; i++) {
    const x = (i % 2 ? 1 : -1) * (2.652 + random() * 3.316),
      z = random() * 10.91 - 5.31
    s.drum(x, 0.01, z, 0.018 + random() * 0.025, 0.026, i % 3 ? steel : lead, 6)
  }
  // Two coiled air lines frame the doorway.
  for (const d of sides) {
    const hose: Vec[] = []
    for (let i = 0; i < 91; i++) {
      const a = i * 0.411
      hose.push([d * (2.521 + 0.413 * Math.sin(a)), 1.64 + 0.489 * Math.cos(a) - i * 0.003, 5.74 - i * 0.0021])
    }
    s.wire(hose, 0.023, d > 0 ? orange : marine, 5)
    s.box(d * 2.52, 1.68, 5.842, 0.124, 0.462, 0.421, lead)
    s.tube([d * 2.231, 1.44, 5.558], [d * 2.551, 0.579, 5.598], 0.029, bronze)
  }
}
