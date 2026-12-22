import type { Bone } from 'three'
import { Figure, tint } from './people-mesh.ts'
import { hasWings } from '../../server/kvisti/companion.ts'
export { hasWings }

export const species = [
  'wolf',
  'cat',
  'bunny',
  'fox',
  'panda',
  'dragon',
  'unicorn',
  'phoenix',
  'axolotl',
  'redPanda',
  'faun',
  'owl',
  'pegasus',
  'sunlion',
  'manta',
  'fairycat',
] as const
export const petWear = ['none', 'scarf', 'crown', 'bow', 'hat'] as const
export const canFly = (p?: { kind: number; stage: number; mix?: number }) => p?.stage === 2 && hasWings(p.kind, p.mix)
type Species = (typeof species)[number]
type Wear = (typeof petWear)[number]
const milk = '#fff6e6',
  ink = '#2c2342',
  gold = '#ffcb35',
  pink = '#ff768a'
const sides = [-1, 1]
const palettes = {
  wolf: ['#7a94c8', '#edfaff', '#425985'],
  cat: ['#ffb451', '#fff5dd', '#cb5d28'],
  bunny: ['#fff8ef', '#ffe6d4', '#fa8ba6'],
  fox: ['#f86531', '#fff2db', '#532c49'],
  panda: ['#fff8f1', '#fffdfa', '#373251'],
  dragon: ['#17bd93', '#ffec9e', '#285c7a'],
  unicorn: ['#fffbff', '#ffd4ee', '#be70ff'],
  axolotl: ['#ffacae', '#fff4e6', '#e94177'],
  redPanda: ['#e8642b', '#fff7db', '#543039'],
  faun: ['#d2895f', '#fff7df', '#754342'],
  owl: ['#6844bc', '#fde5ff', '#341e69'],
  pegasus: ['#c0f7ff', '#ffffff', '#5c85f5'],
  sunlion: ['#ffcc42', '#fff2bc', '#eb542a'],
  fairycat: ['#e8caff', '#fff7fa', '#7940b9'],
  manta: ['#4976d5', '#9ff9ff', '#4e3099'],
  phoenix: ['#5ae3ff', '#effdff', '#464dc4'],
}
const ribbon = [
  '#e72d56',
  '#2575cd',
  '#ff568e',
  '#d2ff80',
  '#15afb3',
  '#f34f33',
  '#782bcb',
  '#1d77db',
  '#aa3161',
  '#ffd14e',
  '#67ca86',
  '#f5af2a',
  '#4961de',
  '#de3826',
  '#ed91f5',
  '#ff5492',
]

function dress(m: Figure, head: Bone, wear: Wear, kind: number) {
  const wool = ribbon[kind]
  if (wear === 'scarf') {
    m.box(head, wool, 0, 0.824, 0.688, 0.845, 0.18, 0.767, 0.083, 0.089)
    m.box(head, wool, 0.132, 0.627, 1.013, 0.177, 0.46, 0.096, 0.046, 0.362)
    m.box(head, milk, 0.183, 0.499, 1.012, 0.183, 0.053, 0.101, 0, 0.362)
    m.box(head, milk, 0.195, 0.461, 1.013, 0.184, 0.018, 0.102, 0, 0.362)
  } else if (wear === 'crown') {
    m.box(head, gold, 0, 1.475, 0.926, 0.44, 0.126, 0.278, 0.024)
    for (const s of [-1, 0, 1]) {
      m.point(head, gold, s * 0.15, 1.548, 1.013, 0.153, s === 0 ? 0.233 : 0.156, 0.119)
      m.oval(head, s ? milk : wool, s * 0.15, 1.486, 1.07, 0.054, 0.061, 0.041)
    }
  } else if (wear === 'bow') {
    for (const s of sides) {
      m.box(head, wool, -0.224 + s * 0.101, 1.425 + 0.023 * s, 1.1, 0.169, 0.139, 0.102, 0.042, 0.224 + 0.169 * s)
    }
    m.oval(head, gold, -0.224, 1.425, 1.154, 0.109, 0.112, 0.076)
  } else if (wear === 'hat') {
    m.box(head, wool, 0, 1.506, 0.794, 0.652, 0.298, 0.594, 0.144, -0.092)
    m.box(head, milk, 0, 1.449, 0.801, 0.684, 0.1, 0.641, 0.046, -0.092)
    m.oval(head, milk, 0.052, 1.682, 0.788, 0.171, 0.171, 0.171)
  }
}

function ears(m: Figure, head: Bone, kind: Species) {
  const [coat, light, dark] = palettes[kind]
  return sides.map((s) => {
    const ear = m.joint(head, s * 0.279, 1.388, 0.721)
    switch (kind) {
      case 'fairycat':
        m.point(ear, dark, 0.312 * s, 1.485, 0.71, 0.362, 0.524, 0.271, -s * 0.297)
        m.point(ear, pink, 0.312 * s, 1.466, 0.851, 0.219, 0.345, 0.149, -s * 0.315)
        m.star(ear, gold, 0.428 * s, 1.479, 0.944, 0.161)
        break
      case 'axolotl':
        for (let i = -1; i <= 1; i++) {
          const a = i * 0.68
          m.box(
            ear,
            dark,
            s * (0.415 + 0.084 * Math.cos(a * 2)),
            1.222 + Math.sin(a) * 0.335,
            0.781,
            0.324,
            0.083,
            0.094,
            0.035,
            a * s,
          )
          m.oval(
            ear,
            pink,
            s * (0.565 + 0.079 * Math.cos(a * 2)),
            1.222 + Math.sin(a) * 0.438,
            0.781,
            0.195,
            0.133,
            0.119,
            a * s,
          )
          m.oval(
            ear,
            light,
            s * (0.577 + 0.079 * Math.cos(a * 2)),
            1.247 + Math.sin(a) * 0.438,
            0.83,
            0.088,
            0.035,
            0.024,
            a * s,
          )
        }
        break
      case 'redPanda':
        m.oval(ear, light, s * 0.335, 1.475, 0.773, 0.332, 0.365, 0.213, -s * 0.342)
        m.oval(ear, dark, s * 0.35, 1.469, 0.845, 0.21, 0.208, 0.153)
        break
      case 'faun':
        m.oval(ear, coat, 0.414 * s, 1.385, 0.728, 0.356, 0.169, 0.207, 0.527 * s)
        m.oval(ear, light, 0.428 * s, 1.395, 0.791, 0.263, 0.093, 0.132, 0.52 * s)
        m.box(ear, gold, 0.218 * s, 1.626, 0.672, 0.092, 0.567, 0.098, 0.039, -s * 0.276)
        m.box(ear, gold, 0.336 * s, 1.664, 0.672, 0.089, 0.261, 0.091, 0.042, -s * 0.97)
        m.oval(ear, '#8de6bd', 0.46 * s, 1.719, 0.672, 0.214, 0.114, 0.125, s * 0.499)
        break
      case 'owl':
        m.point(ear, coat, 0.292 * s, 1.474, 0.919, 0.263, 0.328, 0.307, -s * 0.295)
        m.point(ear, dark, 0.312 * s, 1.508, 1.012, 0.133, 0.22, 0.122, -s * 0.314)
        break
      case 'sunlion':
        for (let l = 0; l <= 6; l++) {
          const a = (l * Math.PI) / 6
          m.oval(
            ear,
            l % 2 ? dark : '#ff8c35',
            s * Math.sin(a) * 0.442,
            1.155 + Math.cos(a) * 0.393,
            0.728,
            0.382,
            0.398,
            0.408,
          )
        }
        m.oval(ear, coat, s * 0.335, 1.461, 0.855, 0.308, 0.342, 0.216)
        m.oval(ear, pink, s * 0.335, 1.461, 0.922, 0.197, 0.238, 0.15)
        break
      case 'manta':
        m.oval(ear, coat, 0.42 * s, 1.208, 0.698, 0.527, 0.198, 0.268, 0.55 * s)
        m.oval(ear, light, 0.495 * s, 1.216, 0.717, 0.339, 0.089, 0.192, 0.55 * s)
        m.star(ear, gold, 0.512 * s, 1.254, 0.81, 0.106)
        break
      case 'bunny':
        m.box(ear, coat, 0.306 * s, 1.669, 0.722, 0.235, 0.789, 0.183, 0.088, -0.17 * s)
        m.box(ear, dark, 0.306 * s, 1.673, 0.81, 0.128, 0.571, 0.066, 0.032, -0.17 * s)
        break
      case 'panda':
        m.oval(ear, dark, s * 0.326, 1.449, 0.729, 0.324, 0.323, 0.201)
        break
      case 'dragon':
        m.point(ear, light, s * 0.266, 1.5, 0.664, 0.186, 0.462, 0.189, -0.22 * s, -0.47)
        m.box(ear, coat, s * 0.449, 1.301, 0.778, 0.263, 0.192, 0.128, 0.058, s * 0.44)
        break
      case 'phoenix':
        m.point(ear, dark, s * 0.291, 1.456, 0.608, 0.211, 0.408, 0.221, -0.29 * s, -0.57)
        m.point(ear, light, s * 0.233, 1.529, 0.661, 0.18, 0.456, 0.167, -0.17 * s, -0.398)
        m.point(ear, coat, s * 0.137, 1.562, 0.561, 0.162, 0.543, 0.182, -0.17 * s, -0.623)
        break
      default:
        m.point(ear, kind === 'fox' ? dark : coat, s * 0.288, 1.491, 0.752, 0.353, 0.492, 0.334, -0.276 * s)
        m.point(ear, kind === 'wolf' ? light : pink, s * 0.281, 1.489, 0.866, 0.221, 0.255, 0.174, -0.276 * s)
        break
    }
    return ear
  })
}

function eyelid(m: Figure, parent: Bone, x: number, y: number, z: number, size: number, color = ink) {
  for (const i of [-1, 0, 1]) {
    m.oval(
      parent,
      color,
      x + size * i * 0.051,
      y + size * Math.abs(i) * 0.014,
      z,
      size * 0.084,
      size * 0.035,
      size * 0.028,
      i * 0.429,
    )
  }
}

function muzzle(m: Figure, head: Bone, kind: Species, asleep: boolean) {
  const [coat, light, dark] = palettes[kind]
  const eyes = m.joint(head, 0, 1.161, 1.187)
  m.box(head, coat, 0, 1.128, 0.807, 0.857, 0.703, 0.741, 0.183)
  for (const s of sides) {
    const x = 0.198 * s
    if (kind === 'redPanda') {
      m.oval(head, light, s * 0.258, 0.982, 1.136, 0.349, 0.221, 0.109, s * 0.529)
      m.oval(head, light, s * 0.186, 1.326, 1.15, 0.151, 0.078, 0.063, s * -0.237)
      m.oval(head, dark, s * 0.198, 1.126, 1.168, 0.111, 0.256, 0.063, s * 0.484)
    } else if (kind === 'owl') {
      m.oval(head, light, s * 0.189, 1.143, 1.161, 0.421, 0.479, 0.178)
      if (!asleep) m.oval(eyes, gold, s * 0.189, 1.156, 1.236, 0.237, 0.277, 0.072)
    } else if (kind === 'panda') {
      m.oval(head, dark, 0.211 * s, 1.167, 1.166, 0.235, 0.313, 0.118, 0.389 * s)
    } else {
      m.oval(head, pink, 0.248 * s, 1.042, 1.171, 0.123, 0.064, 0.028)
    }
    if (kind === 'faun' || kind === 'manta') {
      for (let j = 0; j < 3; j++)
        m.oval(head, light, s * (0.093 + j * 0.084), 1.33 + 0.038 * (j % 2), 1.168, 0.055, 0.056, 0.055)
    }
    if (kind === 'fox' || kind === 'wolf') {
      m.box(head, light, 0.211 * s, 0.955, 1.014, 0.496, 0.219, 0.386, 0.09, 0.227 * s)
      m.box(head, dark, 0.19 * s, 1.301, 1.172, 0.114, 0.031, 0.021, 0, -0.169 * s)
    }
    if (kind === 'cat' || kind === 'fairycat') {
      for (let i = 0; i < 2; i++)
        m.box(head, ink, 0.362 * s, 1.036 - 0.066 * i, 1.176, 0.208, 0.017, 0.015, 0, s * (0.11 - 0.264 * i))
    }
    if (kind === 'phoenix') {
      m.box(head, dark, x, 1.229, 1.159, 0.253, 0.226, 0.092, 0.039, 0.716 * s)
      m.point(head, light, 0.343 * s, 1.236, 1.131, 0.154, 0.417, 0.121, -1.129 * s)
    }
    const z = kind === 'owl' ? 1.271 : kind === 'panda' || kind === 'redPanda' ? 1.23 : 1.191
    if (asleep) {
      const lidZ = kind === 'owl' ? 1.25 : kind === 'phoenix' ? 1.211 : z
      eyelid(m, head, x, 1.145, lidZ, 1, kind === 'panda' || kind === 'phoenix' || kind === 'redPanda' ? milk : ink)
      continue
    }
    m.oval(eyes, ink, x, 1.161, z, 0.136, 0.164, 0.059)
    m.oval(eyes, milk, x - 0.017, 1.196, z + 0.027, 0.048, 0.052, 0.017)
    m.oval(eyes, '#9fd8ff', x + 0.012, 1.122, z + 0.026, 0.035, 0.023, 0.017)
  }
  if (kind === 'cat') {
    for (let i = -1; i < 2; i++)
      m.box(head, dark, i * 0.112, 1.377 + 0.02 * Math.abs(i), 1.064, 0.076, 0.202, 0.203, 0.033, 0, -0.449)
  }
  if (kind === 'axolotl' || kind === 'manta') {
    for (const s of sides) m.box(head, ink, s * 0.05, 1.034, 1.187, 0.11, 0.022, 0.022, 0, s * 0.304)
    m.oval(head, pink, 0, 1.012, 1.192, 0.076, 0.057, 0.024)
  } else if (kind === 'phoenix' || kind === 'owl') {
    m.point(head, gold, 0, 1.054, 1.227, 0.204, 0.288, 0.203, 0, 1.895)
  } else {
    const short = kind === 'cat' || kind === 'fairycat' || kind === 'bunny'
    const long = kind === 'dragon' || kind === 'unicorn' || kind === 'pegasus'
    const snout = short ? 1.214 : long ? 1.356 : 1.298
    if (short) {
      for (const s of sides) m.oval(head, light, s * 0.066, 1.03, 1.174, 0.169, 0.146, 0.086)
    } else {
      m.box(head, light, 0, 1.017, 1.155, long ? 0.465 : 0.317, long ? 0.253 : 0.204, (snout - 1.155) * 2, 0.093)
    }
    if (long) {
      for (const s of sides) m.oval(head, dark, s * 0.098, 1.084, snout, 0.047, 0.056, 0.031)
    } else {
      m.oval(head, short ? pink : ink, 0, 1.081, snout, short ? 0.094 : 0.128, 0.074, 0.059)
    }
    for (const s of sides) m.box(head, ink, s * 0.03, 1.016, snout + 0.002, 0.073, 0.021, 0.02, 0, s * 0.449)
  }
  return eyes
}

function mane(m: Figure, head: Bone, kind: Species) {
  if (kind === 'pegasus' || kind === 'sunlion' || kind === 'owl') m.star(head, gold, 0, 1.328, 1.198, 0.175)
  if (kind === 'unicorn' || kind === 'pegasus') {
    const shades = kind === 'pegasus' ? ['#35cbfe', '#a180fe', '#ffadd6'] : ['#ff83b7', '#ae69ff', '#60dfff']
    if (kind === 'unicorn') m.point(head, gold, 0, 1.584, 0.996, 0.174, 0.489, 0.156, 0, 0.372)
    for (let i = 0; i < 3; i++) {
      m.box(head, shades[i], (i - 1) * 0.163, 1.428, 0.826, 0.222, 0.164, 0.719, 0.078, 0.311, -0.096)
      m.box(head, shades[i], (i - 1) * 0.171, 1.219, 0.492, 0.234, 0.535, 0.19, 0.092, -0.086, 0.124)
    }
  } else if (kind === 'dragon') {
    for (let i = 0; i < 3; i++) m.point(head, '#facc3a', 0, 1.488, 0.92 - i * 0.146, 0.143, 0.226, 0.169, 0, -0.481)
  } else if (kind === 'phoenix') {
    m.star(head, gold, 0, 1.31, 1.198, 0.18)
  }
}

function tailFeathers(m: Figure, body: Bone, kind: Species) {
  const [coat, light, dark] = palettes[kind]
  const tail = m.joint(body, 0, 0.893, -0.618)
  if (kind === 'manta' || kind === 'axolotl') {
    m.point(tail, coat, 0, 0.837, -1.053, 0.445, 1.52, 0.251, 0, -1.529)
    for (const s of sides) m.oval(tail, light, s * 0.161, 0.872, -1.542, 0.21, 0.104, 0.64, 0, 0, -s * 0.724)
  } else if (kind === 'redPanda' || kind === 'sunlion') {
    for (let i = 0; i < 6; i++)
      m.oval(
        tail,
        kind === 'sunlion' ? (i === 5 ? dark : coat) : i % 2 ? dark : coat,
        0,
        0.884 + i * i * 0.018,
        -0.671 - i * 0.123,
        kind === 'sunlion' && i < 5 ? 0.155 : 0.405,
        0.338,
        0.331,
      )
  } else if (kind === 'phoenix' || kind === 'unicorn' || kind === 'pegasus') {
    const ice = kind === 'phoenix'
    const shades = ice ? [light, coat, dark] : ['#fa73ac', '#af76ff', '#6ee5fc']
    for (let i = -2; i <= 2; i++) {
      const col = shades[Math.abs(i)]
      m.box(
        tail,
        col,
        0.125 * i,
        0.953 - 0.058 * Math.abs(i),
        -1.043,
        0.172,
        0.193,
        1.058 - 0.113 * Math.abs(i),
        0.085,
        0,
        ice ? 0.15 : -0.25,
        -0.174 * i,
      )
      if (ice)
        m.point(
          tail,
          col,
          0.21 * i,
          1.025 - Math.abs(i) * 0.076,
          -1.487 + Math.abs(i) * 0.063,
          0.212,
          0.499,
          0.169,
          0,
          -1.356,
          -0.214 * i,
        )
    }
  } else if (kind === 'bunny' || kind === 'panda') {
    m.oval(tail, kind === 'panda' ? dark : milk, 0, 0.928, -0.76, 0.344, 0.329, 0.348)
  } else if (kind === 'dragon') {
    m.point(tail, coat, 0, 0.927, -1.042, 0.426, 1.161, 0.402, 0, -1.379)
    for (let i = 0; i < 4; i++) m.point(tail, gold, 0, 1.162, -0.72 - i * 0.199, 0.162, 0.221, 0.216, 0, -0.501)
  } else if (kind === 'cat') {
    for (let i = 0; i < 5; i++)
      m.box(
        tail,
        i === 4 ? light : i % 2 ? dark : coat,
        0,
        0.921 + i * 0.123,
        -0.718 - Math.sin(i * 0.596) * 0.197,
        0.167,
        0.196,
        0.226,
        0.062,
        0,
        -0.652 + i * 0.181,
      )
  } else {
    m.box(tail, coat, 0, 1.012, -0.981, 0.355, 0.389, 0.814, 0.166, 0, 0.491)
    m.box(tail, light, 0, 1.205, -1.321, 0.29, 0.317, 0.397, 0.139, 0, 0.622)
  }
  return tail
}

function wings(m: Figure, body: Bone, kind: Species) {
  const [coat, light] = palettes[kind]
  if (kind === 'fairycat') {
    return sides.map((s) => {
      const wing = m.joint(body, s * 0.334, 0.917, 0.08)
      // Two scalloped lobes, patterns on both sides of each wing.
      for (let j = 0; j < 2; j++) {
        const x = (j ? 0.818 : 1.021) * s,
          z = j ? -0.549 : 0.085,
          roll = (j ? 0.162 : 0.371) * s
        const w = j ? 1.138 : 1.689
        m.oval(wing, '#623a97', x, 1.132, z, w, 0.135, 0.921, roll)
        m.oval(wing, j ? '#8ae2ff' : '#ff89c6', x, 1.132, z, w * 0.881, 0.161, 0.748, roll)
        for (const d of sides) {
          m.oval(
            wing,
            '#fff5b4',
            x + s * 0.219,
            1.132 + s * roll * 0.211 + 0.083 * d,
            z,
            j ? 0.236 : 0.435,
            0.038,
            0.317,
            roll,
          )
          m.oval(wing, milk, x + s * 0.108, 1.132 + s * roll * 0.118 + 0.088 * d, z + 0.241, 0.114, 0.044, 0.114, roll)
        }
      }
      return wing
    })
  }
  if (kind === 'manta') {
    return sides.map((s) => {
      const fin = m.joint(body, s * 0.343, 0.897, 0.201)
      for (let j = 0; j < 5; j++) {
        m.box(
          fin,
          j === 4 ? light : coat,
          s * (0.557 + j * 0.214),
          0.827 + j * 0.028,
          0.127 - j * 0.085,
          0.475,
          0.264 - j * 0.028,
          1.246 - 0.196 * j,
          0.087,
          s * 0.159,
          0,
          s * 0.14,
        )
        m.oval(fin, light, s * (0.552 + j * 0.217), 0.969 + j * 0.017, 0.404 - j * 0.162, 0.135, 0.062, 0.17)
      }
      m.star(fin, gold, 0.807 * s, 0.998, 0.206, 0.161)
      return fin
    })
  }
  if (kind !== 'phoenix' && kind !== 'dragon' && kind !== 'pegasus' && kind !== 'owl') return []
  const ice = kind === 'phoenix'
  const feathers =
    kind === 'pegasus'
      ? ['#7c85ff', '#78cfff', '#c8ffff', '#fffafb']
      : kind === 'owl'
        ? ['#462e87', '#7950c7', '#a685f6', '#efc2ff']
        : ice
          ? ['#6b44dc', '#2f74e5', '#55d6ff', '#cdffff']
          : ['#205575', '#169091', '#2fd1af', '#9dffc6']
  return sides.map((s) => {
    const wing = m.joint(body, s * 0.332, 0.891, 0.211)
    for (let i = 0; i < 4; i++) {
      const x = 0.58 + (3 - i) * (ice ? 0.121 : 0.074)
      const z = 0.17 - i * 0.091
      const length = (x - 0.332) * 2.28
      m.box(wing, feathers[i], s * x, 0.913 + i * 0.054, z, length, 0.191, 0.294, 0.083, 0.143 * s, 0, 0.374 * s)
      m.point(
        wing,
        feathers[i],
        (x + length * 0.474) * s,
        0.978 + i * 0.048,
        z - length * 0.168,
        0.197,
        0.433,
        0.281,
        -1.36 * s,
        -0.285,
      )
    }
    if (ice) m.star(wing, milk, 0.703 * s, 1.079, 0.062, 0.157)
    return wing
  })
}

function makeEgg(kind: Species, wear: Wear, index: number, asleep: boolean, mix?: number) {
  const m = new Figure()
  const shell = m.joint(null, 0, 0.315, 0)
  const [coat, light, dark] = palettes[kind]
  m.oval(shell, coat, 0, 0.33, 0, 0.549, 0.691, 0.541)
  m.oval(shell, light, 0, 0.254, 0, 0.573, 0.551, 0.573)
  // Two little ears and a ring of diamonds hint at who is inside.
  for (const s of sides) {
    if (kind === 'bunny' || kind === 'panda') {
      m.oval(shell, dark, s * 0.119, 0.642, 0, 0.134, kind === 'bunny' ? 0.284 : 0.127, 0.099, -0.197 * s)
    } else {
      m.point(shell, dark, s * 0.119, 0.641, 0, 0.156, 0.193, 0.162, -0.341 * s)
    }
    m.star(shell, ribbon[index], 0, 0.256, s * 0.29, 0.156)
    if (asleep) eyelid(m, shell, s * 0.091, 0.403, 0.261, 0.53)
    else {
      m.oval(shell, ink, s * 0.091, 0.403, 0.244, 0.055, 0.074, 0.036)
      m.oval(shell, milk, s * 0.091, 0.419, 0.261, 0.019, 0.017, 0.011)
    }
  }
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5
    m.box(shell, dark, 0.19 * Math.sin(a), 0.541, 0.19 * Math.cos(a), 0.081, 0.081, 0.058, 0, 0.786, 0, a)
  }
  const accent = ribbon[index]
  if (wear === 'scarf') {
    m.oval(shell, accent, 0, 0.202, 0, 0.597, 0.147, 0.597)
    m.box(shell, accent, 0.155, 0.134, 0.258, 0.114, 0.22, 0.051, 0.022, 0.325)
  } else if (wear === 'hat') {
    m.box(shell, accent, 0, 0.655, 0, 0.379, 0.207, 0.333, 0.099, 0.153)
    m.box(shell, milk, 0, 0.613, 0, 0.396, 0.076, 0.356, 0.036, 0.153)
    m.oval(shell, milk, -0.031, 0.778, 0, 0.093, 0.093, 0.093)
  } else if (wear === 'crown') {
    m.box(shell, gold, 0, 0.653, 0.068, 0.29, 0.073, 0.171, 0.021)
    for (const s of [-1, 0, 1]) m.point(shell, gold, 0.092 * s, 0.726, 0.111, 0.102, s ? 0.118 : 0.174, 0.083)
  } else if (wear === 'bow') {
    for (const s of sides) m.box(shell, ribbon[index], s * 0.073, 0.67, 0.079, 0.123, 0.099, 0.079, 0.028, s * 0.269)
    m.oval(shell, gold, 0, 0.67, 0.112, 0.086, 0.086, 0.086)
  }
  // Bind the adult wing geometry at its usual height. Scale about its roots
  // after binding so both tiny wings follow the rocking shell.
  const bud = mix ? m.joint(shell, 0, 0.91, 0.12) : undefined
  const pair = bud && mix ? wings(m, bud, species[mix]) : []
  const rig = m.finish()
  if (bud) {
    bud.position.set(0, 0.06, -0.035)
    bud.scale.setScalar(mix === 15 ? 0.36 : 0.425)
    pair.forEach((wing, i) => {
      wing.rotation.x = mix === 15 ? 0.82 : 0.35
      wing.rotation.z = sides[i] * 0.22
    })
  }
  function animate(time: number, speed: number, jumping = false, waving = false) {
    if (asleep) {
      shell.scale.y = 1 + 0.024 * Math.sin(time * 2.16)
      return
    }
    pair.forEach((wing, i) => {
      wing.rotation.z = sides[i] * (0.25 + Math.sin(time * 6.7) * (jumping || waving ? 0.65 : 0.24))
    })
    const bounce = Math.abs(Math.sin(time * 6.7))
    shell.rotation.z = Math.sin(time * (waving ? 13 : 3.9)) * (waving ? 0.38 : 0.179)
    shell.position.y = 0.341 + (jumping ? 0.051 : 0.029 + speed * 0.153 + (waving ? 0.121 : 0)) * bounce
    shell.scale.y = 1 + 0.029 * Math.sin(time * 5.2)
  }
  return { ...rig, animate }
}

/** Stage two has a 1.15 m seat at z = -.08. Babies have oversized heads. */
export function createPet(index: number, stage: number, clothing: number, asleep = false, mix?: number) {
  const kind = species[index],
    wear = petWear[clothing]
  if (stage === 0) return makeEgg(kind, wear, index, asleep, mix)
  const [coat, light, dark] = palettes[kind]
  const baby = stage === 1
  const m = new Figure()
  const body = m.joint(null, 0, 0.788, 0)
  const head = m.joint(body, 0, 1.119, 0.804)
  const eyes = muzzle(m, head, kind, asleep)
  const earPair = ears(m, head, kind)
  mane(m, head, kind)
  dress(m, head, wear, index)
  const wingPair = wings(m, body, mix ? species[mix] : kind)
  const tail = tailFeathers(m, body, kind)
  m.box(body, coat, 0, 0.788, -0.042, 0.742, 0.725, 1.382, 0.267)
  m.box(body, light, 0, 0.671, 0.352, 0.593, 0.497, 0.719, 0.222)
  m.box(body, coat, 0, 0.969, 0.54, 0.631, 0.567, 0.52, 0.234)
  if (kind === 'cat' || kind === 'panda') {
    const count = kind === 'cat' ? 3 : 1
    for (let i = 0; i < count; i++)
      m.box(body, dark, 0, 0.889, 0.236 - 0.193 * i, 0.759, 0.546, count === 3 ? 0.078 : 0.334, 0.115)
  }
  const legs: { leg: Bone; direction: number; front: number }[] = []
  for (const s of sides) {
    if (kind === 'faun' || kind === 'manta' || kind === 'owl')
      for (let j = 0; j < 4; j++)
        m.oval(body, light, s * 0.369, 0.851 + 0.079 * (j % 2), 0.2 - j * 0.156, 0.059, 0.096, 0.091)
    if (kind === 'manta') continue
    for (const front of kind === 'phoenix' || kind === 'owl' ? [1] : sides) {
      const x = 0.219 * s,
        z = kind === 'phoenix' || kind === 'owl' ? 0 : 0.406 * front
      const leg = m.joint(body, x, 0.663, z)
      const boot =
        kind === 'owl'
          ? gold
          : kind === 'fox' || kind === 'panda' || kind === 'redPanda' || kind === 'faun'
            ? dark
            : light
      m.box(leg, kind === 'panda' ? dark : tint(coat, 0.91), x, 0.422, z, 0.271, 0.592, 0.288, 0.116)
      m.box(leg, boot, x, 0.139, z + 0.026, 0.283, 0.279, 0.321, 0.108)
      if (kind === 'unicorn' || kind === 'phoenix') m.box(leg, gold, x, 0.2, z, 0.298, 0.081, 0.322, 0.039)
      legs.push({ leg, direction: s * front, front })
    }
  }
  const rig = m.finish()
  if (baby) {
    body.scale.setScalar(0.519)
    head.scale.setScalar(1.233)
    head.position.y += 0.105
    head.position.z += 0.074
  }
  const height = body.position.y * body.scale.y
  body.position.y = height
  if (asleep) {
    // Fold feathers back along the body and rest the chin on the paws.
    for (const { leg, front } of legs) leg.rotation.x = -1.32 * front
    head.position.y -= 0.16
    wingPair.forEach((wing, i) => {
      wing.rotation.y = sides[i] * (kind === 'manta' ? 0.19 : 0.714)
    })
    tail.rotation.y = -0.962
    tail.rotation.x = -0.279
  }
  function animate(time: number, speed: number, jumping = false, waving = false, flying = false) {
    if (asleep) {
      const breath = Math.sin(time * 2.16)
      body.position.y = body.scale.x * (0.358 + 0.012 * breath)
      body.scale.y = body.scale.x * (1 + 0.029 * breath)
      head.rotation.set(-0.232 + 0.018 * breath, 0.321, -0.159)
      return
    }
    speed = Math.min(1, speed)
    const stride = flying ? 0 : Math.sin(time * 11.6 + index)
    const breath = Math.sin(time * 2.894 + index)
    const happy = waving ? Math.abs(Math.sin(time * 6.1)) : 0
    body.position.y = height + body.scale.y * (0.056 * Math.abs(stride) * speed + 0.173 * happy)
    if (kind === 'manta' || kind === 'owl') body.position.y += body.scale.y * (0.131 + 0.092 * breath)
    body.rotation.x = flying ? 0.024 * breath : jumping ? -0.099 : -0.131 * happy
    head.rotation.set(0.052 * breath - 0.219 * happy, 0.149 * Math.sin(time * 1.822 + index), 0.076 * breath)
    eyes.scale.y = Math.min(1, 0.069 + 16 * Math.abs(Math.sin(time * 0.92 + index)))
    tail.rotation.y = Math.sin(time * (waving ? 14 : 6)) * (waving ? 0.779 : 0.378)
    tail.rotation.x = 0.069 * breath
    for (const { leg, direction } of legs)
      leg.rotation.x = flying ? 0.82 : direction * (jumping ? 0.375 : stride * 0.487 * speed)
    for (let i = 0; i < 2; i++) {
      earPair[i].rotation.z = sides[i] * (0.049 * breath - 0.103 * happy)
      if (wingPair[i])
        wingPair[i].rotation.z = sides[i] * (0.277 + Math.sin(time * 6.48) * (flying ? 0.84 : jumping ? 0.701 : 0.215))
    }
  }
  return { ...rig, animate }
}
