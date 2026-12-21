import type { Bone } from 'three'
import { Figure, tint } from './people-mesh.ts'

export const skinColors = ['#ffd4ae', '#ffe4d5', '#efa777', '#bd7354', '#91543d', '#68392e'] as const
export const hairColors = [
  '#60324a',
  '#f4c557',
  '#322a47',
  '#d86435',
  '#995339',
  '#ee71a6',
  '#8151cd',
  '#49c5cb',
  '#c4e6ff',
  '#fcf2d6',
] as const
export const outfitColors = [
  '#f4436d',
  '#2384f3',
  '#9957ee',
  '#0fb499',
  '#ff8847',
  '#ff88bf',
  '#283f81',
  '#ffcf36',
  '#95d53b',
  '#64d8fa',
  '#f2eee0',
  '#9c335e',
  '#8dd8ff',
  '#ff9ecd',
  '#372676',
  '#eafaff',
  '#cc9aff',
  '#fff7a8',
  '#164f70',
  '#c6345d',
  '#65d7c6',
  '#fe895d',
] as const
export const bottomColors = [
  '#394374',
  '#6698dc',
  '#582a58',
  '#297488',
  '#d94762',
  '#b076dc',
  '#71444d',
  '#f9faf7',
  '#87c9fa',
  '#fb7faf',
  '#9172ec',
  '#fff6f5',
] as const
export const cuts = ['buns', 'crop', 'pony', 'waves', 'bob', 'curls', 'spikes', 'braids'] as const
export const accessories = [
  'none',
  'glasses',
  'cap',
  'crown',
  'cat',
  'bow',
  'phones',
  'beats',
  'daisies',
  'planets',
] as const
export const faces = [
  'smile',
  'joy',
  'wink',
  'star',
  'cool',
  'blush',
  'dream',
  'sparkle',
  'heart',
  'different',
  'freckles',
  'flower',
  'sleepy',
  'wow',
  'fairy',
  'fierce',
] as const
export const irisColors = [
  '#854642',
  '#268ddd',
  '#358c69',
  '#9b55e3',
  '#e65291',
  '#d48625',
  '#32c6c7',
  '#334577',
] as const
export type Style = {
  iris: number
  skin: number
  hair: number
  cut: number
  outfit: number
  bottom: number
  accessory: number
  face: number
}

const trim = [
  '#ffcf49',
  '#cbf5ff',
  '#fd97c2',
  '#ffdf6a',
  '#285497',
  '#fff1be',
  '#54f1f0',
  '#ff6138',
  '#245760',
  '#fff8fa',
  '#de4c63',
  '#efbe69',
  '#499df6',
  '#c41d6a',
  '#f261a6',
  '#2950b8',
  '#9566db',
  '#ff8854',
  '#29d9cc',
  '#fff6ad',
  '#298dcb',
  '#a73865',
]
const milk = '#fff9ee',
  gold = '#ffcb36',
  ink = '#301e3b',
  rose = '#fc6785'
const sides = [-1, 1]

export function styleFor(seed: number): Style {
  const i = Math.abs(Math.floor(seed))
  const cycle = Math.floor(i / 8)
  return {
    iris: (i * 5 + 1) % irisColors.length,
    skin: [0, 3, 1, 5, 2, 4, 1, 2, 4, 0, 2, 1][i % 12],
    hair: (i * 3 + cycle) % hairColors.length,
    cut: i % cuts.length,
    outfit: i === 0 ? 12 : (i * 5 + cycle) % outfitColors.length,
    bottom: i === 0 ? 11 : (i * 3 + cycle) % bottomColors.length,
    accessory: i === 0 ? 6 : (i * 3 + cycle) % accessories.length,
    face: i === 0 ? 6 : (i * 3 + cycle) % faces.length,
  }
}

function features(model: Figure, head: Bone, style: Style) {
  const face = faces[style.face]
  const skin = skinColors[style.skin]
  const cheek = ['#fb8b83', '#ff9c9b', '#e27762', '#cd5556', '#bc565d', '#a04750'][style.skin]
  const eyes = model.joint(head, 0, 1.425, 0.295)
  model.box(head, skin, 0, 1.45, 0, 0.662, 0.59, 0.58, 0.122)
  for (const s of sides) {
    model.oval(head, skin, s * 0.326, 1.38, 0.009, 0.116, 0.14, 0.12)
    model.oval(head, cheek, s * 0.187, 1.355, 0.291, face === 'blush' ? 0.123 : 0.087, 0.041, 0.011)
    if (face === 'blush') {
      for (let i = -1; i < 2; i++)
        model.box(head, '#ffe4df', s * 0.18 + 0.025 * i, 1.357, 0.299, 0.009, 0.023, 0.004, 0, -0.38)
    }
    const x = s * 0.129
    const blink = face === 'joy' || face === 'sleepy' || ((face === 'wink' || face === 'sparkle') && s === 1)
    if (blink) {
      for (const d of sides)
        model.box(
          head,
          ink,
          x + d * 0.021,
          1.431,
          0.298,
          0.06,
          0.021,
          0.013,
          0,
          (face === 'sleepy' ? 1 : -1) * d * 0.55,
        )
      if (face === 'sparkle') model.star(head, gold, x + 0.066, 1.456, 0.307, 0.045)
    } else {
      // Layer ink, jewel-tone irises, reflected light and the two catchlights
      // on the blinking bone. A second colour is reserved for the odd-eyed face.
      const iris = irisColors[((style.iris ?? 0) + (face === 'different' && s > 0 ? 3 : 0)) % irisColors.length]
      const tall =
        face === 'cool' ? 0.094 : face === 'dream' || face === 'sparkle' || face === 'different' ? 0.155 : 0.13
      const irisWidth = face === 'cool' ? 0.102 : tall * 0.83
      const lid = face === 'fierce' ? 0.36 : face === 'dream' ? -0.22 : 0
      model.oval(eyes, ink, x, 1.426, 0.298, irisWidth + 0.018, tall + 0.015, 0.026, s * lid)
      model.oval(eyes, iris, x, 1.418, 0.311, irisWidth - 0.004, tall - 0.022, 0.015, s * lid)
      model.oval(eyes, tint(iris, 1.85), x, 1.425 - tall * 0.265, 0.319, irisWidth * 0.65, tall * 0.264, 0.008)
      model.oval(eyes, ink, x, 1.436, 0.321, irisWidth * 0.71, tall * 0.67, 0.01)
      if (face === 'star' || face === 'sparkle') model.star(eyes, gold, x, 1.439, 0.332, 0.083)
      else if (face === 'heart') {
        for (const d of sides) model.oval(eyes, rose, x + d * 0.014, 1.436, 0.33, 0.041, 0.067, 0.009, -d * 0.61)
      } else {
        model.oval(eyes, milk, x - 0.021, 1.45, 0.331, 0.033, 0.035, 0.008)
        model.oval(eyes, '#fff9ff', x + 0.019, 1.405, 0.331, 0.016, 0.017, 0.007)
        if (face !== 'cool') model.oval(eyes, '#b3faff', x + 0.022, 1.465, 0.332, 0.013, 0.013, 0.006)
      }
      if (!['cool', 'fierce', 'smile', 'wow'].includes(face)) {
        for (let l = 0; l < 2; l++)
          model.box(
            eyes,
            ink,
            x + s * (irisWidth * 0.48 + 0.012),
            1.451 + l * 0.021,
            0.312,
            0.045,
            0.013,
            0.009,
            0,
            s * (0.42 + 0.42 * l),
          )
      }
    }
    if (face === 'freckles' || face === 'dream') {
      for (let f = 0; f < 3; f++)
        model.oval(
          head,
          face === 'dream' ? milk : '#b35b58',
          s * (0.148 + f * 0.032),
          1.355 + (f % 2) * 0.016,
          0.301,
          0.014,
          0.014,
          0.008,
        )
    }
    if (face === 'flower' || face === 'fairy') {
      for (let i = 0; i < 5; i++)
        model.oval(
          head,
          face === 'fairy' ? '#86f9ff' : milk,
          s * 0.211 + Math.cos(i * 1.257) * 0.028,
          1.36 + Math.sin(i * 1.257) * 0.028,
          0.304,
          0.03,
          0.03,
          0.006,
        )
      model.oval(head, gold, s * 0.211, 1.36, 0.311, 0.033, 0.033, 0.006)
    }
    const brow = face === 'cool' || face === 'fierce' ? s * 0.31 : -s * 0.13
    model.box(head, tint(hairColors[style.hair], 0.52), x, 1.529, 0.294, 0.081, 0.016, 0.012, 0, brow)
    if (accessories[style.accessory] === 'glasses') {
      const navy = '#40375c'
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6
        model.box(head, navy, x + 0.101 * Math.cos(a), 1.423 + 0.101 * Math.sin(a), 0.344, 0.02, 0.059, 0.019, 0, a)
      }
      model.box(head, navy, s * 0.282, 1.438, 0.302, 0.129, 0.023, 0.036, 0, 0, s * 0.43)
      model.box(head, navy, s * 0.326, 1.438, 0.178, 0.023, 0.024, 0.226)
    }
  }
  if (accessories[style.accessory] === 'glasses') model.box(head, ink, 0, 1.435, 0.326, 0.052, 0.017, 0.017)
  if (face === 'wow' || face === 'sleepy') {
    model.oval(head, ink, 0, 1.315, 0.296, 0.057, 0.068, 0.015)
    model.oval(head, rose, 0, 1.302, 0.305, 0.038, 0.024, 0.008)
  } else if (face === 'heart' || face === 'freckles') {
    for (const s of sides) {
      model.box(head, ink, s * 0.015, 1.323, 0.294, 0.046, 0.014, 0.014, 0, -s * 0.55)
      model.box(head, ink, s * 0.046, 1.325, 0.294, 0.041, 0.014, 0.014, 0, s * 0.71)
    }
  } else if (face === 'joy' || face === 'star' || face === 'different' || face === 'sparkle') {
    model.oval(head, ink, 0, 1.328, 0.295, 0.116, 0.088, 0.017)
    model.oval(head, rose, 0, 1.311, 0.305, 0.074, 0.036, 0.007)
  } else {
    model.box(head, ink, 0, 1.323, 0.295, 0.061, 0.017, 0.012, 0, face === 'cool' ? 0.15 : 0)
    for (const s of sides) model.box(head, ink, s * 0.042, 1.335, 0.295, 0.044, 0.017, 0.012, 0, s * 0.65)
  }
  return eyes
}

function hairstyle(model: Figure, head: Bone, style: Style) {
  const hair = hairColors[style.hair],
    dark = tint(hair, 0.71),
    light = tint(hair, 1.24)
  const cut = cuts[style.cut],
    accessory = accessories[style.accessory]
  const band = trim[style.outfit],
    fabric = outfitColors[style.outfit]
  const tail = model.joint(head, 0, 1.61, -0.28)
  const long = cut === 'bob' || cut === 'waves'
  const hat = accessory === 'cap'
  model.box(head, hair, 0, 1.674, -0.003, 0.738, 0.277, 0.689, 0.115)
  model.box(head, dark, 0, long ? 1.437 : 1.493, -0.217, 0.728, long ? 0.578 : 0.449, 0.291, 0.124)
  for (const s of sides) {
    model.box(head, hair, s * 0.312, 1.518, 0.039, 0.133, 0.223, 0.418, 0.055)
    if (cut === 'buns' || cut === 'braids' || cut === 'crop') {
      model.box(head, hair, 0.141 * s, 1.566, -0.306, 0.326, 0.123, 0.16, 0.055, 0.38 * s)
    }
    if (cut === 'buns' || cut === 'braids') {
      model.oval(head, band, s * 0.319, 1.695, -0.108, 0.217, 0.243, 0.256)
      model.box(head, hair, s * 0.391, 1.781, -0.135, 0.297, 0.295, 0.307, 0.126, -0.33 * s)
      model.oval(head, light, s * 0.404, 1.852, -0.027, 0.143, 0.052, 0.044, -0.32 * s)
      if (cut === 'braids') {
        for (let i = 0; i < 5; i++) {
          const x = s * (0.409 + 0.02 * (i % 2))
          model.box(
            tail,
            i === 4 ? band : i % 2 ? dark : hair,
            x,
            1.61 - 0.118 * i,
            -0.148,
            0.187 - 0.017 * i,
            0.18,
            0.159,
            0.05,
            i % 2 ? -0.41 : 0.41,
          )
        }
        model.oval(tail, hair, s * 0.416, 1.023, -0.148, 0.155, 0.171, 0.136)
      }
    } else if (long) {
      model.box(head, hair, s * 0.33, 1.428, -0.04, 0.135, 0.473, 0.505, 0.062, 0.067 * s)
    }
  }
  if (cut === 'pony') {
    model.oval(head, band, 0, 1.725, -0.331, 0.259, 0.239, 0.189)
    model.box(tail, hair, 0, 1.484, -0.446, 0.299, 0.614, 0.238, 0.117, 0.123, 0.26)
    model.box(tail, light, 0.077, 1.315, -0.566, 0.047, 0.239, 0.068, 0.02, 0.12, 0.26)
  }
  if (cut === 'waves') {
    for (let i = -2; i <= 2; i++) {
      const y = 1.372 + Math.abs(i) * 0.046
      model.box(tail, i % 2 ? light : hair, 0.144 * i, y, -0.313, 0.19, 0.613, 0.248, 0.09, 0.09 * i, 0.16)
      model.oval(tail, hair, 0.156 * i, y - 0.291, -0.351, 0.213, 0.19, 0.226)
    }
  } else if (cut === 'curls') {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      model.oval(
        head,
        i % 2 ? light : hair,
        0.304 * Math.cos(a),
        1.683 + Math.sin(i * 5.3) * 0.045,
        0.307 * Math.sin(a),
        0.261,
        0.24,
        0.258,
      )
      if (i > 6) model.oval(head, hair, 0.32 * Math.cos(a), 1.428, 0.273 * Math.sin(a), 0.293, 0.282, 0.276)
    }
  } else if (cut === 'spikes' && !hat) {
    for (let i = -2; i <= 2; i++) {
      model.box(
        head,
        i % 2 ? light : hair,
        0.132 * i,
        1.779 - Math.abs(i) * 0.029,
        0.061,
        0.134,
        0.252,
        0.456,
        0.037,
        -0.49,
        -0.21,
      )
    }
  }
  if (cut === 'bob') {
    for (let i = -2; i <= 2; i++)
      model.box(head, i % 2 ? light : hair, 0.117 * i, 1.639, 0.298, 0.12, 0.186, 0.112, 0.039)
  } else if (cut !== 'curls') {
    model.box(head, hair, -0.109, 1.643, 0.282, 0.437, 0.171, 0.189, 0.077, 0.277)
    model.box(head, light, 0.212, 1.639, 0.26, 0.245, 0.156, 0.173, 0.072, -0.384)
  }
  if (hat) {
    model.box(head, fabric, 0, 1.826, 0.018, 0.789, 0.318, 0.739, 0.152)
    model.box(head, band, 0, 1.723, 0.02, 0.827, 0.122, 0.785, 0.056)
    model.oval(head, milk, 0, 2.013, 0.013, 0.213, 0.213, 0.213)
    model.star(head, milk, 0, 1.734, 0.431, 0.147)
  } else if (accessory === 'crown') {
    model.box(head, gold, 0, 1.826, 0.081, 0.51, 0.133, 0.438, 0.028)
    for (const s of [-1, 0, 1]) {
      model.point(head, gold, s * 0.175, 1.931, 0.245, 0.181, s ? 0.151 : 0.257, 0.122)
      model.oval(head, s ? milk : rose, s * 0.175, 1.855, 0.303, 0.057, 0.065, 0.035)
    }
  } else if (accessory === 'cat') {
    for (const s of sides) {
      model.point(head, ink, 0.275 * s, 1.862, 0.077, 0.24, 0.31, 0.213, -0.3 * s)
      model.point(head, rose, 0.27 * s, 1.854, 0.141, 0.137, 0.172, 0.11, -0.3 * s)
    }
  } else if (accessory === 'bow') {
    for (const s of sides)
      model.box(
        head,
        fabric,
        0.197 + 0.109 * s,
        1.779 - 0.027 * s,
        0.308,
        0.194,
        0.173,
        0.097,
        0.044,
        -0.27 + 0.291 * s,
      )
    model.oval(head, band, 0.197, 1.779, 0.369, 0.128, 0.125, 0.099)
  }
  if (accessory === 'phones' || accessory === 'beats') {
    const pad = accessory === 'phones' ? '#75ccff' : '#8151de'
    const inset = accessory === 'phones' ? milk : '#ff92cd'
    for (let i = -6; i <= 6; i++) {
      const a = i * 0.243
      model.box(head, pad, Math.sin(a) * 0.432, 1.476 + Math.cos(a) * 0.381, 0.045, 0.138, 0.068, 0.117, 0.026, -a)
    }
    for (const s of sides) {
      model.box(head, ink, s * 0.409, 1.45, 0.043, 0.096, 0.295, 0.316, 0.044)
      model.box(head, pad, s * 0.452, 1.458, 0.044, 0.124, 0.297, 0.326, 0.059)
      model.oval(head, inset, s * 0.52, 1.467, 0.047, 0.049, 0.209, 0.204)
      model.oval(head, pad, s * 0.544, 1.47, 0.05, 0.024, 0.146, 0.146)
      model.box(head, gold, s * 0.552, 1.47, 0.05, 0.028, 0.081, 0.081, 0, 0, 0.785)
      model.oval(head, inset, s * 0.452, 1.45, 0.195, 0.095, 0.135, 0.029)
    }
  } else if (accessory === 'daisies') {
    for (let j = -2; j <= 2; j++) {
      const x = j * 0.145,
        y = 1.806 - Math.abs(j) * 0.048
      for (let i = 0; i < 5; i++)
        model.oval(
          head,
          j % 2 ? rose : milk,
          x + 0.053 * Math.cos(i * 1.2566),
          y + 0.053 * Math.sin(i * 1.2566),
          0.312,
          0.069,
          0.069,
          0.064,
        )
      model.oval(head, gold, x, y, 0.349, 0.067, 0.067, 0.044)
    }
  } else if (accessory === 'planets') {
    for (const s of sides) {
      model.box(head, '#895dff', s * 0.243, 1.906, 0.013, 0.027, 0.29, 0.03, 0, -s * 0.2)
      model.star(head, s < 0 ? gold : '#75ecff', s * 0.27, 2.025, 0.028, 0.246)
      model.star(head, milk, s * 0.27, 2.025, 0.062, 0.105)
    }
  }
  return tail
}

function dress(model: Figure, spine: Bone, style: Style) {
  const coat = outfitColors[style.outfit],
    lining = trim[style.outfit]
  const cut = style.outfit % 4
  const pack = tint(lining, 0.82)
  model.box(spine, coat, 0, 0.86, 0, 0.484, 0.551, 0.348, 0.083)
  model.box(spine, tint(coat, 0.7), 0, 0.634, 0, 0.49, 0.086, 0.358, 0.039)
  if (style.outfit >= 12) {
    // Mix-and-match skirts, blouses, a sailor collar and a cloud messenger bag.
    const n = style.outfit - 12
    if (n === 0 || n === 4 || n === 8) {
      for (const side of [-1, 0, 1]) {
        model.oval(spine, lining, side * 0.084, 0.875 + (side ? 0 : 0.044), 0.184, 0.149, 0.143, 0.044)
        model.oval(spine, milk, side * 0.084, 0.883 + (side ? 0 : 0.044), 0.202, 0.136, 0.132, 0.029)
      }
      for (const s of sides) {
        model.oval(spine, ink, s * 0.044, 0.89, 0.222, 0.019, 0.027, 0.012)
        model.oval(spine, rose, s * 0.076, 0.872, 0.222, 0.035, 0.016, 0.01)
      }
      model.box(spine, ink, 0, 0.873, 0.226, 0.03, 0.012, 0.008)
      for (let j = -1; j < 2; j++)
        model.star(spine, j === 0 ? gold : lining, j * 0.084, 0.748 - 0.022 * Number(j === 0), 0.191, 0.062)
      model.box(spine, lining, 0, 1.084, 0, 0.526, 0.128, 0.455, 0.057)
    } else if (n === 1 || n === 3 || n === 7) {
      for (const s of sides) {
        model.box(spine, milk, s * 0.096, 1.018, 0.179, 0.257, 0.152, 0.042, 0.016, s * 0.51)
        model.box(spine, lining, s * 0.089, 0.969, 0.209, 0.159, 0.119, 0.078, 0.026, s * 0.24)
        model.box(spine, lining, s * 0.047, 0.87, 0.196, 0.068, 0.19, 0.035, 0.011, s * 0.24)
      }
      model.oval(spine, gold, 0, 0.969, 0.248, 0.082, 0.084, 0.045)
      for (let j = 0; j < 3; j++) model.oval(spine, gold, 0, 0.681 + 0.06 * j, 0.181, 0.036, 0.036, 0.023)
    } else if (n === 2 || n === 6) {
      for (let j = 0; j < 3; j++)
        model.box(spine, [lining, milk, gold][j], 0, 0.815 + j * 0.06, 0.175, 0.479, 0.051, 0.035, 0.009, -0.32)
      model.star(spine, milk, 0.127, 1.006, 0.189, 0.123)
      model.box(spine, lining, 0, 1.089, 0, 0.524, 0.091, 0.384, 0.031)
    } else {
      for (const s of sides) {
        model.box(spine, lining, s * 0.157, 0.914, 0.165, 0.062, 0.385, 0.042, 0.021)
        model.oval(spine, gold, s * 0.156, 0.974, 0.204, 0.044, 0.044, 0.023)
      }
      model.box(spine, lining, 0, 0.792, 0.174, 0.385, 0.24, 0.051, 0.024)
      model.star(spine, milk, 0, 0.809, 0.211, 0.157)
    }
    model.box(spine, lining, 0, 0.855, -0.215, 0.458, 0.439, 0.222, 0.098)
    for (const s of [-1, 0, 1]) model.oval(spine, milk, s * 0.099, 0.916 + (s ? 0 : 0.058), -0.333, 0.179, 0.162, 0.065)
    model.star(spine, gold, 0, 0.763, -0.338, 0.109)
    return
  }
  if (cut === 0) {
    for (const s of sides) model.box(spine, lining, s * 0.108, 0.916, 0.177, 0.267, 0.088, 0.019, 0, s * 0.37)
    model.box(spine, milk, 0, 0.841, 0.183, 0.022, 0.416, 0.021)
  } else if (cut === 1) {
    for (const s of sides) {
      model.box(spine, milk, s * 0.112, 0.943, 0.179, 0.058, 0.296, 0.024, 0, -s * 0.139)
      model.oval(spine, gold, s * 0.105, 0.844, 0.206, 0.046, 0.046, 0.018)
    }
    model.box(spine, lining, 0, 0.759, 0.175, 0.318, 0.166, 0.049, 0.021)
  } else if (cut === 2) {
    for (let i = 0; i < 3; i++)
      model.box(spine, i === 1 ? lining : milk, 0, 0.738 + i * 0.112, 0, 0.492, 0.056, 0.367, 0.019)
  } else {
    model.box(spine, lining, 0, 0.859, 0.173, 0.311, 0.312, 0.039, 0.017)
    model.star(spine, milk, 0, 0.868, 0.209, 0.237)
  }
  // Folded scarf and one free end.
  model.box(spine, lining, -0.107, 0.955, 0.206, 0.123, 0.309, 0.071, 0.024, -0.321)
  model.box(spine, milk, -0.141, 0.84, 0.209, 0.131, 0.043, 0.081, 0, -0.321)
  model.box(spine, lining, 0, 1.122, 0.007, 0.538, 0.147, 0.432, 0.063, -0.039)
  for (const s of sides) model.box(spine, pack, s * 0.159, 0.897, -0.159, 0.057, 0.371, 0.153, 0.022)
  model.box(spine, pack, 0, 0.851, -0.224, 0.393, 0.416, 0.213, 0.089)
  model.box(spine, lining, 0, 0.915, -0.274, 0.379, 0.218, 0.156, 0.069)
  model.box(spine, tint(coat, 0.79), 0, 0.757, -0.32, 0.317, 0.133, 0.092, 0.041)
  model.box(spine, milk, 0, 0.806, -0.365, 0.171, 0.018, 0.018)
  if (cut % 2) {
    for (const s of sides) {
      model.oval(spine, lining, s * 0.129, 1.028, -0.274, 0.116, 0.121, 0.095)
      model.oval(spine, ink, s * 0.065, 0.937, -0.35, 0.033, 0.045, 0.023)
    }
    model.oval(spine, milk, 0, 0.898, -0.35, 0.103, 0.064, 0.028)
    model.oval(spine, ink, 0, 0.913, -0.369, 0.033, 0.022, 0.011)
  } else {
    model.star(spine, milk, 0, 0.922, -0.373, 0.181)
  }
}

export function createPerson(style: Style) {
  const model = new Figure()
  const hips = model.joint(null, 0, 0.575, 0)
  const spine = model.joint(hips, 0, 0.65, 0)
  const head = model.joint(spine, 0, 1.151, 0)
  const eyes = features(model, head, style)
  const hair = hairstyle(model, head, style)
  const pants = bottomColors[style.bottom],
    coat = outfitColors[style.outfit],
    lining = trim[style.outfit]
  dress(model, spine, style)
  model.box(hips, pants, 0, 0.579, 0, 0.442, 0.139, 0.306, 0.063)
  if (style.bottom >= 8) {
    for (let i = 0; i < 3; i++) {
      model.box(
        hips,
        i === 1 ? milk : pants,
        0,
        0.618 - 0.073 * i,
        0,
        0.51 + i * 0.063,
        0.116,
        0.395 + i * 0.054,
        0.048,
      )
    }
    for (let i = -2; i <= 2; i++)
      model.box(hips, tint(pants, 1.16), i * 0.105, 0.51, 0.236, 0.079, 0.13, 0.046, 0.022, i * 0.116)
    model.box(hips, lining, 0, 0.64, 0, 0.514, 0.052, 0.408, 0.022)
    model.star(hips, gold, 0.159, 0.637, 0.213, 0.096)
  }
  const limbs = sides.map((s) => {
    const x = 0.344 * s,
      legX = 0.119 * s
    const arm = model.joint(spine, s * 0.291, 1.029, 0)
    const elbow = model.joint(arm, x, 0.826, 0)
    const thigh = model.joint(hips, legX, 0.562, 0)
    const knee = model.joint(thigh, legX, 0.332, 0)
    const foot = model.joint(knee, legX, 0.135, 0)
    model.box(arm, coat, x, 0.943, 0, 0.218, 0.326, 0.268, 0.076)
    model.box(arm, lining, x, 0.914, 0, 0.228, 0.065, 0.278, 0.024)
    model.box(elbow, coat, x, 0.738, 0, 0.194, 0.25, 0.237, 0.068)
    model.box(elbow, milk, x, 0.651, 0, 0.206, 0.071, 0.246, 0.027)
    model.box(elbow, style.outfit % 2 ? skinColors[style.skin] : lining, x, 0.553, 0.014, 0.164, 0.188, 0.194, 0.062)
    model.box(thigh, pants, legX, 0.464, 0, 0.22, 0.294, 0.294, 0.057)
    model.box(knee, pants, legX, 0.273, 0, 0.214, 0.244, 0.259, 0.053)
    model.box(knee, tint(pants, 1.25), legX, 0.214, 0, 0.225, 0.063, 0.276, 0.026)
    model.box(foot, coat, legX, 0.121, 0.041, 0.22, 0.159, 0.355, 0.066)
    model.box(foot, milk, legX, 0.04, 0.041, 0.23, 0.08, 0.374, 0.035)
    model.box(foot, lining, legX, 0.135, 0.111, 0.224, 0.043, 0.099, 0.015)
    return { s, arm, elbow, thigh, knee, foot }
  })
  const rig = model.finish()
  const phase = style.hair * 1.41 + style.cut * 0.8
  let last = 0,
    gait = phase,
    wave = 0,
    run = 0
  function animate(time: number, speed: number, jumping: boolean, waving: boolean, seated = false, dancing = false) {
    const dt = last ? Math.min(0.09, Math.max(time - last, 0)) : 0.09
    last = time
    const blend = 1 - Math.exp(-dt * 16)
    wave += (+waving - wave) * blend
    run += ((seated || dancing ? 0 : Math.min(1, speed)) - run) * blend
    gait += dt * (5.5 + 7 * run)
    const swing = Math.sin(gait) * run
    const breath = Math.sin(time * 2.4 + phase)
    const beat = dancing ? Math.sin(time * 7) : 0
    const air = jumping && !seated
    hips.position.y = 0.575 + (seated ? 0 : air ? 0.027 : 0.049 * Math.abs(swing) + 0.038 * beat)
    hips.rotation.y = 0.128 * swing + 0.351 * beat
    spine.position.y = 0.075 + 0.009 * breath
    spine.rotation.set(seated ? 0.079 : 0.17 * run, -0.28 * swing, -0.066 * swing + 0.125 * beat)
    head.rotation.set(
      -0.119 * run + 0.043 * breath,
      0.148 * swing + 0.112 * Math.sin(time * 1.1 + phase),
      0.04 * breath + 0.128 * wave - 0.214 * beat,
    )
    hair.rotation.x = 0.18 * run * (1 + Math.cos(gait * 2)) + 0.051 * breath
    eyes.scale.y = Math.min(1, 0.075 + Math.abs(Math.sin(0.886 * time + phase)) * 14)
    for (const { s, arm, elbow, thigh, knee, foot } of limbs) {
      const hello = s > 0 ? wave : 0
      const lift = seated ? 0.691 : air ? 1.344 : dancing ? 1.739 + 0.744 * beat * s : 0.086 + run * 0.21
      arm.rotation.set(
        (seated ? -0.828 : 0.624 * s * swing) - 0.18 * hello,
        0,
        s * (lift + (2.1 - lift) * hello + 0.035 * breath),
      )
      elbow.rotation.set(-0.111 - 0.67 * run - 0.12 * wave, 0, hello * (0.586 + 0.431 * Math.sin(time * 11)))
      if (seated) {
        thigh.rotation.set(-1.28, 0.5 * s, 0.57 * s, 'YXZ')
        knee.rotation.x = 1.153
        foot.rotation.x = 0.12
      } else {
        const bend = 0.868 * Math.max(0, -s * Math.cos(gait)) * run
        thigh.rotation.set(air ? -0.197 + 0.554 * s : -0.669 * s * swing - 0.18 * run, 0, 0.16 * s * Math.abs(beat))
        knee.rotation.x = air ? 0.698 : bend
        foot.rotation.x = air ? 0.178 : -0.249 * bend + 0.154 * s * swing
      }
    }
  }
  return { ...rig, animate }
}
