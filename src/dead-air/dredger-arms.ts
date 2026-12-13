import * as T from 'three'
import {
  alarm,
  anchor,
  chrome,
  cold,
  color,
  core,
  gate,
  iron,
  lacquer,
  lamp,
  light,
  plate,
  porcelain,
  pulse,
  rivet,
  serial,
  sides,
  stair,
  stencil,
  stencilWide,
  strip,
  stripes,
  TAU,
  vent,
  warm,
  type Forge,
} from './dredger-forge'

const { tar, ink, midnight, ash, steel, cream, red, oil, orange } = color
export type Bank = (typeof sides)[number]
export type PodState = {
  x: number
  z: number
  side: Bank
  hp: number
  maxHp: number
  active: boolean
  open: boolean
  flash: number
}

function socket(f: Forge, shoulder: T.Object3D, d: Bank) {
  f.use(shoulder)
  f.at(0, 0, 0, 0, 0.136 * d, 0.079 * d, () => {
    f.loft(
      [
        [-1.331, 2.184, 2.28, 0.444],
        [-0.655, 2.76, 3.019, 0.499],
        [0.998, 2.877, 3.027, 0.511],
        [1.41, 2.064, 2.71, 0.379],
      ],
      [midnight, lacquer, porcelain]
    )
    f.at(0, 0, 0, 0, 0.5 * d * Math.PI, 0, () => {
      f.dial(0, 0, 0.971, 1.273, 0.451, plate, 12, 1.124)
      f.dial(0, 0, 1.413, 1.019, 0.171, ink, 14)
      f.ring(0, 0, 1.595, 0.94, 0.096, pulse, 16)
      f.dial(0, 0, 1.601, 0.719, 0.161, porcelain, 12)
      f.dial(0, 0, 1.776, 0.451, 0.023, tar, 10)
      f.ring(0, 0, 1.814, 0.313, 0.129, chrome, 12)
    })
    f.box(0, -0.669, 1.414, 1.99, 1.779, 0.413, ink, 0.12)
    if (d === -1) f.front(0, -0.537, 1.633, 1.727, 1.545, serial)
    else {
      f.dial(0, 0.189, 1.629, 0.769, 0.148, midnight, 12)
      f.ring(0, 0.189, 1.781, 0.731, 0.057, chrome, 16)
      f.dial(0, 0.189, 1.792, 0.554, 0.136, ink, 12)
      f.front(0, -0.218, 1.931, 0.824, 0.837, anchor)
      for (let j = 0; j < 6; j++) {
        const a = (j * TAU) / 6
        f.dial(0.62 * Math.cos(a), 0.189 + 0.62 * Math.sin(a), 1.799, 0.052, 0.049, steel, 6)
      }
    }
    f.front(0, -0.978, 1.485, 1.517, 0.268, stripes)
    f.front(0, 1.121, 1.503, 1.48, 0.107, lamp)
    f.front(0, -0.421, -1.55, -1.626, 1.293, d === -1 ? stencil : anchor)
    f.front(0, -0.739, -1.558, -1.55, 0.241, alarm)
    // Sloping outer shoulder plates and their rolled-off steel lips.
    const a = 1.13 * d,
      b = 1.963 * d
    f.quad([a, -0.832, 1.053], [b, -1.119, 0.714], [d * 1.517, 1.148, 0.83], [d * 0.991, 1.563, 1.027], lacquer)
    f.quad([b, -1.119, 0.714], [b, -1.119, -0.828], [d * 1.517, 1.148, -0.892], [d * 1.517, 1.148, 0.83], plate)
    f.quad(
      [d * 0.991, 1.563, 1.027],
      [d * 1.517, 1.148, 0.83],
      [d * 1.517, 1.148, -0.892],
      [d * 0.991, 1.563, -1.003],
      porcelain
    )
    f.tube([b, -1.119, 0.714], [d * 1.517, 1.148, 0.83], 0.089, ink, 5)
    f.tube([d * 1.661, -0.374, 0.891], [d * 1.441, 0.667, 0.954], 0.061, warm, 5)
    f.trim(() => {
      for (const s of sides) {
        f.box(s * 1.009, -0.854, 1.438, 0.133, 1.934, 0.414, iron)
        f.dial(s * 1.01, -0.559, 1.665, 0.063, 0.078, chrome, 6)
        f.dial(s * 1.01, 0.934, 1.665, 0.063, 0.078, chrome, 6)
        f.wire(
          [
            [s * 0.967, 0.947, -1.452],
            [s * 0.916, 1.561, -1.468],
            [s * 0.934, 1.578, 0.971],
            [s * 0.946, 0.937, 1.427],
          ],
          0.053,
          steel
        )
      }
    })
  })
}

// The piston is the only stretched mesh. Its sliding chrome rods emerge from
// the rigid outer sleeve. A second rod remains visible at full compression.
function cylinder(f: Forge, d: Bank, lower: boolean) {
  const outer = f.joint()
  const b = lower ? 1 : 0.808
  f.loft(
    [
      [0.03, 1.689 * b, 1.389 * b, 0.266],
      [0.47, 1.786 * b, 1.574 * b, 0.277],
      [2.841, 1.382 * b, 1.282 * b, 0.264],
      [3.073, 1.15 * b, 1.193 * b, 0.258],
    ],
    [ink, lower ? lacquer : plate, ink]
  )
  f.box(0, 2.664, 0, 1.521 * b, 0.241, 1.388 * b, lower ? midnight : orange, 0.091)
  f.box(0, 0.468, 0, 1.823 * b, 0.11, 1.644 * b, lower ? porcelain : plate, 0.126)
  f.front(0, 0.556, 0.806 * b, 1.011 * b, 1.891, lower ? vent : strip)
  if (lower) {
    for (const s of sides) f.box(0.556 * b * s, 0.657, 0.819 * b, 0.078, 1.697, 0.057, orange)
    f.front(0, 0.789, 0.823 * b, 0.612, 0.112, pulse)
  }
  f.front(0, 2.684, 0.711 * b, 1.198 * b, 0.121, lower ? core : cold)
  f.side(0.911 * b * d, 0.712, 0, d * 0.892 * b, 1.719, lower ? stair : stripes)
  for (const s of sides) {
    const x = s * 0.834 * b
    f.drum(x, 0.073, -0.03, 0.203 * b, 2.108, iron, 8)
    f.drum(x, 1.997, -0.03, 0.234 * b, 0.213, chrome, 8)
    f.drum(x, 0.278, -0.03, 0.224 * b, 0.196, orange, 8)
    f.trim(() => {
      f.wire(
        [
          [s * 0.49 * b, 0.231, -0.521 * b],
          [s * 0.676 * b, 0.496, -0.929 * b],
          [s * 0.603 * b, 2.239, -0.909 * b],
          [s * 0.462 * b, 2.73, -0.642 * b],
        ],
        0.07,
        s === 1 ? oil : tar
      )
      for (let j = 0; j < 4; j++) f.box(s * 0.639 * b, 0.677 + j * 0.443, 0.739 * b, 0.129, 0.21, 0.091, ink)
    })
  }
  const plunger = f.joint()
  f.tube([0, 0.034, 0], [0, 1.007, 0], 0.363 * b, chrome, 9)
  f.tube([0, 0.58, 0], [0, 1.022, 0], 0.481 * b, iron, 9)
  f.tube([0, 0.733, 0], [0, 0.801, 0], 0.497 * b, lower ? lacquer : cream, 9)
  f.tube([0, 0.928, 0], [0, 0.978, 0], 0.49 * b, tar, 9)
  for (const s of sides) {
    const x = s * 0.834 * b
    f.tube([x, 0.07, -0.03], [x, 0.99, -0.03], 0.109 * b, chrome, 6)
    f.tube([x, 0.819, -0.03], [x, 1.003, -0.03], 0.175 * b, lower ? plate : iron, 7)
    f.trim(() => {
      f.tube([x, 0.871, -0.03], [x, 0.899, -0.03], 0.191 * b, orange, 6)
      f.wire(
        [
          [x, 0.213, -0.113],
          [s * 1.037, 0.424, -0.202],
          [s * 1.073, 0.74, -0.248],
          [s * 0.639, 0.963, -0.221],
        ],
        0.064,
        s === d ? tar : red
      )
    })
  }
  f.box(0, 0.936, 0, 1.974 * b, 0.041, 0.901 * b, midnight)
  f.front(0, 0.943, 0.469 * b, 1.421 * b, 0.023, lower ? pulse : stripes)

  const X = new T.Vector3(),
    Y = new T.Vector3(),
    Z = new T.Vector3(),
    m = new T.Matrix4()
  return (a: T.Vector3, b: T.Vector3) => {
    Y.subVectors(b, a)
    const length = Math.max(0.001, Y.length())
    Y.multiplyScalar(1 / length)
    // Fix the hinge axis in the transverse plane so a steep downswing
    // can't cross a look-at threshold and flip the sleeve through 180°.
    X.set(1, 0, 0)
    Z.crossVectors(X, Y).normalize()
    X.crossVectors(Y, Z).normalize()
    m.makeBasis(X, Y, Z)
    outer.position.copy(a)
    outer.quaternion.setFromRotationMatrix(m)
    plunger.position.copy(a)
    plunger.quaternion.copy(outer.quaternion)
    outer.scale.y = Math.min(1, length * 0.291)
    plunger.scale.y = length
  }
}

function elbowHub(f: Forge, d: Bank) {
  const elbow = f.joint()
  f.at(0, 0, 0, 0, 0.481 * Math.PI * d, 0, () => {
    f.dial(0, 0, -1.044, 1.156, 2.031, tar, 10)
    for (const k of sides) {
      f.dial(0, 0, k * 0.73, 1.142, k * 0.332, plate, 10, 1.087)
      f.dial(0, 0, k * 1.062, 0.971, k * 0.126, lacquer, 12)
      f.dial(0, 0, k * 1.191, 0.659, k * 0.114, ink, 10)
      f.ring(0, 0, k * 1.312, 0.521, 0.092, core, 16)
      f.dial(0, 0, k * 1.317, 0.323, k * 0.119, chrome, 8)
    }
    f.trim(() => {
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8
        f.dial(0.807 * Math.cos(a), 0.807 * Math.sin(a), 1.187, 0.069, 0.077, ink, 6)
      }
    })
  })
  f.front(0, -0.318, 1.18, 1.347, 0.498, stripes)
  return elbow
}

function grab(f: Forge, d: Bank) {
  const hand = f.joint(),
    glow = light(0xffffff, d < 0 ? 7 : 8)
  f.drum(0, 2.273, 0, 0.687, 0.878, chrome, 10)
  f.drum(0, 2.719, 0, 0.803, 0.287, midnight, 10)
  f.drum(0, 2.958, 0, 0.84, 0.098, glow, 10)
  f.loft(
    [
      [1.087, 2.304, 2.16, 0.413],
      [1.369, 2.636, 2.418, 0.508],
      [2.32, 2.479, 2.358, 0.454],
      [2.748, 1.741, 1.691, 0.398],
    ],
    [iron, lacquer, porcelain]
  )
  f.front(0, 1.212, -1.226, -1.441, 0.927, stencilWide)
  f.box(0, 1.182, 0, 2.727, 0.141, 2.511, tar, 0.413)
  f.box(0, 2.227, 0, 2.562, 0.137, 2.408, midnight, 0.451)
  // Limit switch recessed into the front face. The split shutters uncover
  // a turquoise, pulsing fitting when the crane jams.
  f.dial(0, 1.794, 1.113, 0.725, 0.161, ink, 10)
  f.dial(0, 1.794, 1.283, 0.604, 0.124, plate, 12, 0.576)
  f.dial(0, 1.794, 1.409, 0.501, 0.041, tar, 16)
  f.ring(0, 1.794, 1.459, 0.461, 0.113, glow, 16)
  f.dial(0, 1.794, 1.465, 0.249, 0.076, glow, 12)
  f.dial(0, 1.794, 1.547, 0.123, 0.048, lamp, 8)
  for (const s of sides) {
    f.at(s * 1.091, 1.492, 0, 0, s * 0.5 * Math.PI, 0, () => {
      f.dial(0, 0, 0.023, 0.553, 0.258, iron, 10)
      f.dial(0, 0, 0.282, 0.383, 0.082, chrome, 10)
      f.dial(0, 0, 0.376, 0.271, 0.027, midnight, 10)
      f.ring(0, 0, 0.409, 0.213, 0.071, glow, 12)
    })
    f.wire(
      [
        [s * 0.813, 1.484, -0.836],
        [s * 0.962, 1.921, -1.136],
        [s * 0.684, 2.673, -1.094],
        [s * 0.469, 3.227, -0.41],
      ],
      0.095,
      tar
    )
    f.trim(() => {
      for (let j = 0; j < 5; j++) f.dial(s * 0.846, 1.347 + j * 0.184, 1.149, 0.058, 0.081, ink, 6)
    })
  }
  const jaws = [],
    flaps = []
  for (const s of sides) {
    const jaw = f.joint(hand, s * 0.761, 1.323, 0)
    jaws.push(jaw)
    f.loft(
      [
        [-1.201, 0.654, 1.898, 0.087, -s * 0.321],
        [-0.893, 1.061, 2.302, 0.159, -s * 0.144],
        [-0.218, 1.118, 2.197, 0.168, s * 0.041],
        [0.168, 0.876, 1.433, 0.118, s * 0.077],
      ],
      [ash, iron, plate]
    )
    f.front(-s * 0.076, -0.902, 1.164, 0.757, 0.516, stripes)
    f.side(s * 0.624, -0.781, 0.011, s * 1.696, 0.429, rivet)
    f.front(0, -0.351, 1.137, 0.725, 0.093, glow)
    for (let i = 0; i < 3; i++) {
      const z = (i - 1) * 0.745
      f.box(-s * 0.246, -1.296, z, 0.823, 0.317, 0.405, chrome)
      f.top(-s * 0.267, -1.309, z, 0.596, 0.276, tar)
      f.trim(() => f.box(-s * 0.631, -1.291, z, 0.184, 0.146, 0.299, tar))
    }
    const flap = f.joint(hand, s * 0.341, 1.797, 1.603)
    flaps.push(flap)
    f.box(0, -0.576, 0, 0.669, 1.152, 0.127, plate, 0.042)
    f.front(0, -0.521, 0.079, 0.52, 0.926, vent)
    f.front(-s * 0.292, -0.562, 0.083, 0.061, 1.092, glow)
    f.front(0, 0.416, 0.086, 0.402, 0.125, orange)
  }
  return { hand, jaws, flaps }
}

export function arm(f: Forge, hull: T.Object3D, side: Bank) {
  const joint = f.joint(hull, 4.163 * side, 1.014, 0.791)
  socket(f, joint, side)
  const upper = cylinder(f, side, false),
    lower = cylinder(f, side, true)
  const elbow = elbowHub(f, side)
  const { hand, jaws, flaps } = grab(f, side)
  const origin = new T.Vector3(),
    wrist = new T.Vector3(),
    target = new T.Vector3()
  function pose(x: number, y: number, z: number, roll: number, yaw: number, openness: number, vulnerable: number) {
    hand.position.set(x, y, z)
    hand.rotation.set(roll * 0.57, yaw, roll, 'YXZ')
    hand.updateMatrix()
    wrist.set(0, 2.754, 0).applyMatrix4(hand.matrix)
    origin.setFromMatrixPosition(joint.matrixWorld)
    const extension = T.MathUtils.clamp((wrist.z - 3.1) / 7.81, 0, 1)
    target.lerpVectors(origin, wrist, 0.421)
    target.x += side * (0.841 + extension * 1.516)
    target.z += -1.771 + extension * 1.109
    target.y += 0.171 + extension * 2.821
    if (wrist.y > 10) target.y += Math.min(1.621, (wrist.y - 10) * 0.45)
    elbow.position.copy(target)
    elbow.rotation.set(extension * 0.63, side * 0.18 * (1 - extension), side * 0.16 * extension)
    joint.rotation.x = -(0.081 + extension * 0.28)
    upper(target, origin)
    lower(wrist, target)
    for (const i of [0, 1]) {
      const d = sides[i]
      jaws[i].rotation.z = d * openness * 0.746
      flaps[i].position.x = d * (0.341 + 0.53 * vulnerable)
      flaps[i].rotation.y = d * 0.87 * vulnerable
      flaps[i].position.z = 1.603 - 0.168 * vulnerable
    }
  }
  return { pose, side, hand }
}

// These are electrical interlocks on the quay, not part of the mech's
// skeleton. They use the same material and are pushed into the same batch.
export function station(f: Forge, d: Bank) {
  const base = f.joint()
  const signal = light(0xffffff, d < 0 ? 9 : 10)
  f.loft(
    [
      [0.025, 1.219, 1.219, 0.28],
      [0.136, 1.269, 1.269, 0.269],
      [0.231, 1.084, 1.084, 0.228],
    ],
    [ink, plate]
  )
  f.drum(0, 0.21, 0, 0.531, 0.063, signal, 12)
  f.drum(0, 0.254, 0, 0.49, 0.617, iron, 12)
  f.drum(0, 0.844, 0, 0.47, 0.093, signal, 12)
  f.drum(0, 0.949, 0, 0.39, 0.115, ink, 12)
  f.drum(0, 1.014, 0, 0.239, 0.131, signal, 10)
  for (const s of sides) {
    f.dial(0, 0.577, 0.451 * s, 0.356, 0.049 * s, ink, 10)
    f.ring(0, 0.577, 0.511 * s, 0.286, 0.063, signal, 10)
    f.dial(0, 0.577, 0.514 * s, 0.162, 0.065 * s, signal, 10)
  }
  const doors: T.Object3D[] = []
  for (const s of sides) {
    const door = f.joint(base, 0.285 * s, 0, 0)
    doors.push(door)
    for (const q of sides) {
      f.box(0, 0.246, 0.529 * q, 0.538, 0.714, 0.147, midnight, 0.043)
      f.front(0, 0.309, 0.618 * q, 0.428 * q, 0.407, gate)
      f.front(0, 0.764, 0.622 * q, 0.427 * q, 0.087, stripes)
      f.front(-s * 0.227, 0.277, 0.623 * q, 0.037, 0.65, signal)
      f.top(0, 0.972, 0.509 * q, 0.443, 0.164, ash)
    }
    f.box(0.226 * s, 0.21, 0, 0.147, 0.878, 0.819, iron, 0.033)
    f.side(0.306 * s, 0.356, 0, s * 0.636, 0.48, stencilWide)
    f.side(0.308 * s, 0.936, 0, s * 0.63, 0.067, signal)
    f.drum(0.22 * s, 1.061, 0, 0.081, 0.071, signal, 8)
  }
  return (p: PodState | undefined, sink = 0) => {
    if (!p) {
      base.position.set(0, -5, 0)
      base.scale.setScalar(0.0001)
      return
    }
    const crushed = p.hp <= 0 ? Math.max(sink, 1 - (p.flash ?? 0)) : sink
    base.position.set(p.x + 22, 0, p.z)
    base.scale.set(1, 1 - 0.91 * crushed, 1)
    const open = Number(p.open && p.active)
    for (const i of [0, 1]) {
      doors[i].position.x = sides[i] * (0.285 + 0.416 * open + 0.26 * crushed)
      doors[i].position.y = -0.166 * open
      doors[i].rotation.z = -sides[i] * (0.109 * open + 0.36 * crushed)
    }
  }
}
