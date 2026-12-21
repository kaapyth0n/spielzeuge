import { Kit, plum, gold, cherry, petrol, cream, pink, snow, pine, pi, sides } from './village-kit.ts'
import type { furniture } from './adventures.ts'

const peach = 0xff9673,
  aqua = 0x5cdada,
  oak = 0xc47a58,
  coral = 0xf7547b
const sweets = [0xff86bf, 0xffd743, 0x68e4d3, 0x9756c3, 0xf6f1c0, 0x783c4c]
export const stations = [
  [-5.48, -0.57, pi / 2],
  [-5.48, 2.52, pi / 2],
  [-1.53, -4.58, 0],
  [1.53, -4.58, 0],
  [5.48, -0.57, -pi / 2],
  [5.48, 2.52, -pi / 2],
] as const

function plant(b: Kit, x: number, y: number, z: number, r: number) {
  b.shape('drum', peach, x, y + r * 0.24, z, r * 0.73, r * 0.48, r * 0.73)
  b.shape('drum', cream, x, y + r * 0.45, z, r * 0.824, r * 0.126, r * 0.824)
  for (let i = 0; i < 6; i++) {
    const a = (pi * i) / 3
    b.shape(
      'ball',
      i % 2 ? pine : 0x84cd56,
      x + Math.cos(a) * r * 0.239,
      y + r * (0.713 + i * 0.035),
      z + Math.sin(a) * r * 0.221,
      r * 0.302,
      r * 0.726,
      r * 0.318,
      -Math.cos(a) * 0.69,
      a,
    )
  }
  b.shape('ball', coral, x, y + 1.184 * r, z, r * 0.39)
}
function starLamp(b: Kit, x: number, z: number) {
  b.shape('drum', plum, x, 0.081, z, 0.657, 0.151, 0.657)
  b.shape('drum', gold, x, 1.151, z, 0.091, 2.3, 0.091)
  b.shape('cone', pink, x, 2.44, z, 0.962, 0.749, 0.962)
  b.shape('light', 0xffffbb, x, 2.12, z, 0.312)
  b.shape('star', gold, x, 2.817, z, 0.372, 0.38, 0.102)
}
export function shell(b: Kit) {
  b.box(oak, 0, -0.205, 0, 13.43, 0.324, 11.44)
  for (let i = 0; i < 19; i++) {
    const z = (i - 9) * 0.597
    for (let j = 0; j < 4; j++) {
      const long = j === 0 || j === 3
      const w = long ? (i % 2 === 0 ? 2.062 : 3.675) : i % 2 === 0 ? 4.537 : 2.924
      const x = long ? 6.6 - w / 2 : w / 2
      b.box(
        [0xffdfb1, 0xffcc9a, 0xffdbac, 0xffd3a6][(i + j * 3) % 4],
        x * (j < 2 ? -1 : 1),
        -0.045,
        z,
        w - 0.014,
        0.086,
        0.588,
      )
    }
  }
  for (const [w, h, color] of [
    [6.51, 0.017, plum],
    [6.36, 0.026, coral],
    [6.13, 0.032, cream],
    [5.96, 0.038, 0xff9ec9],
    [4.92, 0.044, 0xf879ad],
  ]) {
    b.shape('drum', color, 0, h * 0.5, 0.34, w, h, w * 0.804)
  }
  for (let j = 0; j < 18; j++) {
    const a = (pi * 2 * j) / 18
    b.shape('drum', cream, Math.cos(a) * 2.726, 0.041, 0.34 + Math.sin(a) * 2.155, 0.109, 0.016, 0.105)
  }
  // An inlaid cloud in the middle of the rug.
  for (let i = -1; i <= 1; i++)
    b.shape('drum', cream, i * 0.809, 0.046, 0.314 + Math.abs(i) * 0.304, 1.635, 0.014, i ? 1.121 : 1.757)
  for (const s of sides) {
    b.shape('drum', plum, s * 0.458, 0.06, 0.383, 0.169, 0.015, 0.25)
    b.shape('drum', peach, s * 0.709, 0.062, 0.589, 0.246, 0.016, 0.124)
  }
  starLamp(b, 6.03, 4.797)
  plant(b, -5.819, 0, 4.763, 1.097)
}
export function wall(length: number, color: number, door: boolean) {
  const k = new Kit()
  k.box(color, 0, 2.276, -0.1, length, 4.801, 0.2)
  k.box(cream, 0, 0.419, 0.016, length, 0.84, 0.198)
  for (let i = -Math.floor(length); i <= Math.floor(length); i++) k.box(snow, i * 0.48, 0.426, 0.119, 0.052, 0.75, 0.05)
  for (const y of [0.133, 0.836, 4.523]) k.box(cream, 0, y, 0.118, length, 0.151, 0.183)
  for (const s of sides) {
    k.place(length * 0.259 * s, 0, 0.128, 0, () => {
      k.box(plum, 0, 2.535, 0, 2.57, 2.507, 0.163)
      k.box(0x87dcfe, 0, 2.535, 0.06, 2.425, 2.384, 0.104)
      for (const j of sides) k.shape('cone', 0x69caac, j * 0.621, 1.914, 0.114, 0.831, 1.067, 0.073)
      k.shape('light', 0xfff39a, 0.672, 3.124, 0.126, 0.462, 0.442, 0.097)
      for (let i = -1; i <= 1; i++)
        k.shape('ball', snow, -0.452 + i * 0.267, 2.921, 0.134, 0.526, i ? 0.287 : 0.47, 0.042)
      k.box(cream, 0, 2.547, 0.201, 2.535, 0.077, 0.092)
      k.box(cream, 0, 2.547, 0.201, 0.081, 2.39, 0.092)
      for (const d of sides) {
        k.box(cream, d * 1.257, 2.547, 0.194, 0.112, 2.515, 0.133)
        k.box(cream, 0, 2.547 + d * 1.218, 0.198, 2.761, 0.132, 0.231)
        for (let i = 0; i < 3; i++) {
          k.box(i % 2 ? coral : pink, d * (1.042 + 0.154 * i), 3.071, 0.289, 0.187, 1.532, 0.196, d * 0.144)
          k.box(i % 2 ? coral : pink, d * (1.095 + 0.149 * i), 1.729, 0.29, 0.19, 1.351, 0.195, -d * 0.13)
        }
        k.box(gold, d * 1.147, 2.37, 0.327, 0.556, 0.142, 0.258)
      }
      k.box(plum, 0, 3.875, 0.288, 3.259, 0.098, 0.098)
      for (const d of sides) k.shape('ball', gold, d * 1.671, 3.875, 0.288, 0.205)
    })
  }
  if (door) {
    k.box(plum, 0, 1.663, 0.117, 2.187, 3.326, 0.203)
    k.box(petrol, 0, 1.59, 0.197, 1.947, 3.18, 0.187)
    k.box(aqua, 0, 1.93, 0.268, 1.592, 1.731, 0.06)
    k.shape('heart', cream, 0, 1.937, 0.34, 0.824, 0.759, 0.104)
    k.shape('ball', gold, 0.747, 1.356, 0.38, 0.214)
  } else {
    k.box(cream, 0, 2.935, 0.216, 1.622, 1.618, 0.182)
    k.box(plum, 0, 2.935, 0.31, 1.438, 1.451, 0.03)
    k.shape('star', gold, 0, 2.923, 0.365, 1.137, 1.14, 0.11)
    k.shape('heart', pink, 0, 2.89, 0.422, 0.419, 0.385, 0.11)
  }
  k.lights([-length / 2, 4.454, 0.42], [0, 4.341, 0.42], 0.42, 10)
  k.lights([0, 4.341, 0.42], [length / 2, 4.454, 0.42], 0.42, 10)
  return k.finish()
}

export function bed(b: Kit) {
  for (const s of sides) {
    for (const d of sides) b.box(oak, s * 1.079, 0.311, d * 1.073, 0.228, 0.62, 0.249)
    b.box(s > 0 ? 0xc35878 : 0xff7f9a, 0, s > 0 ? 0.482 : 0.957, s * 1.175, 2.537, s > 0 ? 0.547 : 1.573, 0.212)
    b.shape('ball', gold, s * 1.174, 1.791, -1.187, 0.216)
    b.box(cream, s * 0.536, 0.805, -0.731, 0.98, 0.256, 0.658, -s * 0.05)
  }
  b.box(snow, 0, 0.491, 0, 2.45, 0.411, 2.448)
  b.box(coral, 0, 0.703, 0.512, 2.48, 0.154, 1.38)
  b.box(pink, 0, 0.757, 0.841, 2.524, 0.139, 0.325)
  // A row of little paw prints on the folded edge of the blanket.
  for (let i = -4; i <= 4; i++) {
    b.place(i * 0.272, 0.829, 0.841, i % 2 ? -0.32 : 0.32, () => {
      b.shape('drum', cream, 0, 0, 0.034, 0.117, 0.008, 0.088)
      for (const j of [-1, 0, 1]) b.shape('drum', cream, j * 0.059, 0, j ? -0.031 : -0.061, 0.044, 0.008, 0.051)
    })
  }
  for (const s of sides) {
    b.shape('star', 0xffdc74, s * 0.65, 1.247, -1.057, 0.222, 0.222, 0.061, s * 0.263)
    b.shape('star', cream, s * 0.937, 1.491, -1.057, 0.121, 0.121, 0.061)
  }
  b.shape('heart', cream, 0, 1.39, -1.043, 0.614, 0.549, 0.134)
}
export function tub(b: Kit) {
  for (const s of sides) for (const d of sides) b.shape('ball', gold, s * 0.837, 0.131, d * 0.635, 0.287)
  b.shape('drum', 0x5495c7, 0, 0.472, 0, 2.705, 0.622, 2.144)
  b.shape('drum', cream, 0, 0.768, 0, 2.843, 0.222, 2.261)
  b.shape('drum', 0x57e6fc, 0, 0.889, 0, 2.596, 0.043, 2.044)
  b.shape('heart', coral, 0, 0.467, 1.063, 0.461, 0.421, 0.084)
  b.shape('drum', gold, 0.731, 1.692, -0.81, 0.116, 2.284, 0.116)
  b.box(gold, 0.731, 2.769, -0.411, 0.109, 0.109, 0.881)
  b.shape('drum', gold, 0.731, 2.715, 0.028, 0.571, 0.091, 0.571)
  b.shape('ball', gold, -0.81, 1.019, 0.431, 0.429, 0.299, 0.293)
  b.shape('ball', gold, -0.736, 1.196, 0.519, 0.264)
  b.shape('ball', plum, -0.66, 1.228, 0.607, 0.053)
  b.box(peach, -0.736, 1.166, 0.661, 0.154, 0.064, 0.125)
}

export function furnishing(b: Kit, item: (typeof furniture)[number] | 'machine' | 'scoop' | 'pairs') {
  switch (item) {
    case 'empty':
      return
    case 'theatre':
      b.box(plum, 0, 1.278, -0.32, 2.482, 2.438, 0.183)
      b.box(0x483a93, 0, 1.526, -0.221, 2.203, 1.792, 0.1)
      for (let j = 0; j < 12; j++)
        b.shape(
          'star',
          cream,
          Math.sin(j * 78.23) * 0.862,
          1.813 + Math.cos(j * 2.7) * 0.365,
          -0.157,
          0.102,
          0.107,
          0.041,
        )
      b.box(cherry, 0, 0.423, 0, 2.639, 0.832, 1.109)
      b.box(gold, 0, 0.879, 0, 2.745, 0.122, 1.174)
      b.box(gold, 0, 0.121, 0, 2.683, 0.08, 1.123)
      for (const s of sides) {
        for (let i = 0; i < 3; i++) {
          b.box(i % 2 ? 0xa33062 : cherry, s * (0.971 + 0.116 * i), 1.986, 0.262, 0.158, 1.045, 0.154, 0.181 * s)
          b.box(i % 2 ? 0xa33062 : cherry, s * (1.008 + 0.105 * i), 1.24, 0.311, 0.152, 0.703, 0.156, -s * 0.176)
        }
        b.box(gold, s * 1.122, 1.469, 0.265, 0.483, 0.121, 0.386)
        b.shape('ball', gold, s * 1.237, 2.589, 0.242, 0.212)
      }
      b.box(coral, 0, 2.461, 0.132, 2.641, 0.246, 0.706)
      for (let i = -3; i <= 3; i++)
        b.shape('ball', i % 2 ? cherry : 0xff5982, i * 0.356, 2.336, 0.456, 0.443, 0.307, 0.199)
      for (let j = -1; j <= 1; j++) b.shape('star', gold, j * 0.509, 0.491, 0.582, 0.432, 0.433, 0.122)
      b.shape('star', gold, 0, 2.585, 0.467, 0.721, 0.757, 0.192)
      break
    case 'piano':
      b.box(plum, 0, 0.975, -0.277, 2.285, 1.951, 0.523)
      b.box(0x3e295d, 0, 0.941, 0.104, 2.39, 0.264, 0.956)
      for (let i = 0; i < 14; i++) {
        b.box(cream, (i - 6.5) * 0.156, 1.072, 0.317, 0.147, 0.089, 0.616)
        if (i % 7 !== 2 && i % 7 !== 6) b.box(plum, (i - 6) * 0.156, 1.139, 0.201, 0.078, 0.099, 0.411)
      }
      for (const s of sides) b.box(plum, s * 1.073, 0.419, 0.418, 0.131, 0.838, 0.146)
      b.box(gold, 0, 1.976, -0.293, 2.431, 0.098, 0.657)
      b.box(cream, 0, 1.547, 0.016, 0.905, 0.57, 0.047)
      for (let i = 0; i < 7; i++)
        b.shape('ball', plum, (i - 3) * 0.102, 1.54 + Math.sin(i) * 0.138, 0.061, 0.092, 0.063, 0.042)
      break
    case 'aquarium':
      b.box(petrol, 0, 0.411, 0, 2.419, 0.822, 1.1)
      b.box(aqua, 0, 1.349, 0, 2.268, 1.194, 1)
      for (const y of [0.799, 1.976]) b.box(plum, 0, y, 0, 2.415, 0.142, 1.114)
      for (let i = 0; i < 14; i++)
        b.shape('ball', sweets[i % 6], (i - 6.5) * 0.156, 0.942, 0.495, 0.209, 0.135 + (i % 3) * 0.062, 0.116)
      for (const i of [-1, 0, 1]) {
        const x = i * 0.665,
          y = 1.479 + Math.sin(i * 9.5 + 1) * 0.177
        b.shape('ball', i === 0 ? gold : coral, x, y, 0.522, 0.456, 0.301, 0.116)
        b.shape('cone', cream, x - 0.243, y, 0.518, 0.24, 0.209, 0.123, -pi / 2)
        b.shape('ball', plum, x + 0.12, y + 0.028, 0.568, 0.069)
        b.shape('ball', snow, x + 0.278, y + 0.095, 0.531, 0.063)
      }
      break
    case 'sofa':
      b.box(0x904188, 0, 0.336, 0, 2.518, 0.562, 1.215)
      b.box(0xca66b4, 0, 0.902, -0.488, 2.518, 1.215, 0.361)
      for (const s of sides) {
        b.box(pink, 0.55 * s, 0.631, 0.148, 1.075, 0.194, 1.026)
        b.box(coral, 1.168 * s, 0.681, 0, 0.301, 0.673, 1.331)
        b.box(cream, 0.59 * s, 1.024, -0.105, 0.651, 0.68, 0.338, 0.2 * s)
        b.shape('heart', coral, 0.59 * s, 1.024, 0.094, 0.36, 0.33, 0.06, 0.2 * s)
      }
      break
    case 'bookcase':
      b.box(0xb4674a, 0, 1.089, -0.424, 2.281, 2.16, 0.124)
      for (const s of sides) b.box(oak, s * 1.089, 1.089, -0.014, 0.146, 2.172, 0.947)
      for (let y = 0; y < 4; y++) {
        b.box(0xffcd93, 0, 0.131 + y * 0.691, 0, 2.451, 0.142, 0.994)
        if (y < 3)
          for (let i = 0; i < 9; i++) {
            const h = 0.294 + Math.abs(Math.cos(i * 13.11 + y * 2.11)) * 0.223
            b.box(sweets[(i + y) % 6], (i - 4) * 0.214, 0.196 + y * 0.691 + h / 2, 0.132, 0.179, h, 0.479)
            b.box(cream, (i - 4) * 0.214, 0.196 + y * 0.691 + h * 0.724, 0.378, 0.181, 0.045, 0.02)
          }
      }
      plant(b, 0.666, 2.241, 0, 0.53)
      break
    case 'flowers':
      plant(b, 0, 0.01, 0, 1.49)
      plant(b, -0.81, 0, 0.223, 0.812)
      plant(b, 0.798, 0, 0.267, 0.592)
      break
    case 'cake':
    case 'scoop':
    case 'pairs':
      b.shape('drum', oak, 0, 0.571, 0, 0.58, 1.101, 0.58)
      b.shape('drum', plum, 0, 0.065, 0, 1.776, 0.124, 1.776)
      b.shape('drum', peach, 0, 1.109, 0, 2.311, 0.121, 1.757)
      if (item === 'scoop') {
        for (let i = -1; i <= 1; i++) {
          b.shape('cone', gold, 0.617 * i, 1.556, 0, 0.581, 0.936, 0.581, pi)
          for (let j = 0; j < 2 + (i === 0 ? 1 : 0); j++)
            b.shape('ball', sweets[i + j + 1], 0.617 * i, 1.956 + j * 0.301, 0, 0.624, 0.56, 0.624)
        }
      } else if (item === 'pairs') {
        for (const i of [-1, 0, 1]) {
          b.box(cream, i * 0.595, 1.619, 0, 0.547, 0.762, 0.145, -i * 0.113)
          b.shape(i ? 'heart' : 'star', i ? coral : gold, i * 0.595, 1.619, 0.091, 0.422, 0.422, 0.091)
        }
      } else {
        for (let i = 0; i < 3; i++) {
          const r = 1.46 - i * 0.363
          b.shape('drum', i % 2 ? milkChoc : pink, 0, 1.368 + i * 0.376, 0, r, 0.393, r)
          b.shape('drum', cream, 0, 1.547 + i * 0.376, 0, r + 0.069, 0.101, r + 0.069)
        }
        b.shape('ball', cherry, 0, 2.427, 0, 0.281)
      }
      break
    case 'telescope':
      for (let j = 0; j < 3; j++) {
        const a = (pi * j) / 1.5
        b.beam([0.612 * Math.sin(a), 0, 0.562 * Math.cos(a)], [0, 1.246, 0], 0.097, plum)
      }
      b.beam([-0.741, 0.905, 0], [0.818, 1.829, 0], 0.377, petrol)
      b.beam([0.07, 1.412, 0], [0.884, 1.889, 0], 0.549, gold)
      b.shape('ball', aqua, 0.905, 1.928, 0, 0.58)
      b.shape('star', gold, -0.644, 2.173, 0, 0.479, 0.493, 0.144)
      break
    case 'disco':
      for (const s of sides) {
        b.box(plum, s * 0.692, 0.869, 0, 1.021, 1.717, 0.827)
        for (let j = 0; j < 2; j++) {
          b.shape('ball', s === 1 ? aqua : pink, s * 0.692, 0.522 + j * 0.77, 0.402, 0.73, 0.711, 0.157)
          b.shape('ball', plum, s * 0.692, 0.522 + j * 0.77, 0.473, 0.487, 0.48, 0.106)
        }
      }
      b.shape('ball', 0x82e0ff, 0, 2.021, 0, 0.914)
      b.shape('ring', cream, 0, 2.021, 0, 1.267)
      break
    case 'machine':
      for (const [color, y, r] of [
        [plum, 0.24, 2.912],
        [gold, 0.502, 2.836],
        [0x6a58d7, 0.791, 2.598],
        [aqua, 1.034, 2.646],
        [plum, 1.111, 2.733],
      ]) {
        b.shape('drum', color, 0, y, 0, r, 0.473, r)
      }
      for (let i = 0; i < 3; i++) {
        b.shape('ball', sweets[i], (i - 1) * 0.633, 1.236, 0.987, 0.368, 0.369, 0.693)
        b.shape('star', cream, (i - 1) * 0.633, 1.247, 1.366, 0.249, 0.246, 0.081)
      }
      for (const s of sides) {
        b.shape('drum', gold, s * 1.268, 1.781, -0.324, 0.152, 2.715, 0.152)
        b.shape('light', aqua, s * 1.268, 3.126, -0.324, 0.371)
      }
      b.shape('ring', gold, 0, 2.338, -0.321, 2.193)
      b.shape('ring', pink, 0, 2.338, -0.317, 1.946)
      b.shape('star', gold, 0, 3.398, -0.297, 0.913, 0.897, 0.176)
      break
  }
}
const milkChoc = 0x9d573e
