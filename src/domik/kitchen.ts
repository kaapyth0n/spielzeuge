import type { Food } from './home.ts'
import { D, at, bare, berry, box, cream, daisy, dot, flat, g, heart, ink, o, p, paw, shine, stroke, times } from './draw.ts'
import { picture, type Picture } from './scenery.ts'

export function fridge(open: boolean) {
  const handles = stroke('M114 51V99M111 202V257', ink, 17) + stroke('M114 51V99M111 202V257', '#ffe8c8', 10)
  const inside =
    box(93, 164, 196, 209, 19, '#41868a') +
    box(100, 169, 180, 193, 13, '#dff7e8') +
    box(96, 252, 189, 14, 4, '#a7dfe3') +
    box(96, 349, 188, 12, 4, '#a7dfe3') +
    g(
      'translate(81 145)',
      p('M2 5Q-4-3-15 3L-64 25Q-75 29-74 41V262Q-74 277-59 270L2 238Z', 'url(#mint)') +
        p('M-8 16L-61 40V253L-9 223Z', '#d2f3e4') +
        times(2, (i) =>
          at(
            -56,
            114 + 86 * i,
            1,
            box(10, -59, 24, 50, 7, i ? '#ff9389' : '#ffc75c') + box(8, -66, 28, 12, 3, cream) + p('M0-12L44-33V-4L0 18Z', '#91ced3')
          )
        ) +
        stroke('M-66 51V96', '#fff3d4', 6)
    )
  return picture(
    316,
    428,
    box(100, 380, 30, 28, 8, '#b9765e') +
      box(253, 380, 30, 28, 8, '#b9765e') +
      box(76, 11, 229, 382, 34, '#37ab9e') +
      box(79, 10, 222, 130, 29, 'url(#mint)') +
      box(79, 144, 222, 244, 22, open ? '#aef1dd' : 'url(#mint)') +
      shine('M93 50Q95 24 118 24H233M244 24H253', 6) +
      g(
        'translate(212 79) rotate(9)',
        box(-42, -39, 84, 89, 3, '#fffaea', 'stroke-width="2.5"') + heart(2, 4, 45, '#ffc3c1') + paw(2, 3, 21, ink) + dot(0, -37, 10, 'url(#gold)')
      ) +
      (open
        ? inside + stroke('M114 51V99', ink, 17) + stroke('M114 51V99', '#ffe8c8', 10)
        : handles + daisy(226, 290, 28, '#fff5c9', true) + daisy(191, 320, 16, '#ffaba8', true) + shine('M90 190V305', 5))
  )
}

export function breakfastTable() {
  const cloth =
    'M15 67Q128 26 415 65L432 158Q413 178 384 167Q358 184 331 168Q300 191 265 172Q234 186 203 174Q168 187 134 172Q104 189 74 168Q42 178 9 161Z'
  return picture(
    444,
    269,
    times(2, (i) =>
      g(`translate(${58 + 305 * i} 0)`, box(-14, 121, 34, 138, 12, 'url(#wood)') + box(-20, 214, 45, 28, 14, '#dc8d51') + shine('M-6 166V206', 4))
    ) +
      box(29, 86, 382, 115, 10, 'url(#walnut)') +
      p(cloth, '#f27173') +
      flat(cloth, 'url(#checks)') +
      stroke('M14 151Q44 168 75 158Q106 177 132 162Q170 179 202 165Q238 177 264 162Q302 181 332 156Q356 173 381 156Q409 170 424 151', '#fff1c8', 4) +
      o(220, 72, 215, 54, 'url(#wood)') +
      o(220, 65, 212, 49, '#ffd79c', 'stroke="#e9a363" stroke-width="2"') +
      o(220, 68, 173, 38, '#fff1cf', bare) +
      o(219, 65, 159, 32, 'none', 'stroke="#f1b58a" stroke-dasharray="7 7"') +
      times(3, (i) => daisy(126 + 93 * i, 144, 14, '#fffbdd'))
  )
}

export function dish() {
  return picture(
    138,
    84,
    p('M16 20Q67 7 125 23L134 64Q127 81 70 80Q0 80 4 63Z', 'url(#rose)') +
      o(70, 24, 54, 18, '#ffe4bd') +
      o(70, 24, 42, 12, '#a9dbdd') +
      shine('M45 25Q49 21 66 21', 3) +
      paw(70, 60, 32, cream)
  )
}

export function meal(id: Food, topped = false): Picture {
  switch (id) {
    case 'water':
      return picture(
        100,
        106,
        p('M30 19L25 33Q14 39 15 52V91Q20 104 50 103Q84 102 85 91V51Q85 38 73 32L69 19Z', 'url(#glass)') +
          p('M16 56Q30 49 47 56T84 56V89Q81 101 50 101Q21 101 16 89Z', 'url(#sky)', bare) +
          box(25, 4, 49, 18, 5, '#a3d8ff') +
          stroke('M39 10H61', '#fdf9dd', 3) +
          p('M52 54Q31 75 38 84C44 94 61 91 63 84Q68 77 52 54', '#eeffff', 'stroke="#367891" stroke-width="2.5"') +
          shine('M25 67V43L31 38', 5)
      )
    case 'fish':
      return picture(
        146,
        104,
        g('', o(73, 73, 69, 25, '#ffeed9') + o(73, 68, 69, 24, '#fffefa') + o(73, 68, 57, 15, '#f3e0bb', bare), 'class="plate"') +
          p('M42 25Q61-7 81 23M51 71Q70 97 82 66Z', '#fa8884') +
          p('M95 38Q123 9 133 20L126 47Q145 87 101 62C70 88 17 75 10 47C18 27 58 2 95 38Z', 'url(#sky)') +
          p('M40 23Q63 43 40 73', 'none') +
          D(29, 42, 6, ink) +
          D(27, 40, 2, '#fff') +
          p('M61 45Q84 34 78 57Q59 55 61 45Z', '#ffb493') +
          shine('M54 26Q71 22 86 33', 4)
      )
    case 'apple':
      return picture(
        106,
        112,
        p('M53 32C15 9-7 61 19 92Q31 111 53 102Q77 113 92 84C117 26 70 12 53 32Z', 'url(#berry)') +
          stroke('M54 36Q52 19 46 8', ink, 7) +
          p('M51 22Q53 1 77 6Q75 25 51 22Z', 'url(#foliage)') +
          shine('M24 50Q28 40 36 39', 7) +
          o(33, 75, 4, 6, '#80333b', bare) +
          o(72, 75, 4, 6, '#80333b', bare) +
          stroke('M46 81Q53 87 61 81', '#80333b', 3)
      )
    case 'berry':
      return picture(110, 108, berry(56, 56, 81, 11))
    case 'waffle':
      return picture(
        166,
        132,
        g('', o(83, 95, 78, 32, '#ffc69a') + o(83, 90, 78, 32, '#fff8dd') + o(83, 89, 64, 23, '#f4e3ba', bare), 'class="plate"') +
          g(
            'translate(82 65) rotate(-8)',
            box(-51, -29, 102, 69, 12, 'url(#bread)') +
              box(-51, -39, 102, 69, 12, '#ffcd71') +
              times(12, (i) => box(-42 + (i % 4) * 22, -31 + Math.floor(i / 4) * 19, 17, 14, 3, '#ed9444', 'stroke="#c77936" stroke-width="2"'))
          ) +
          (topped
            ? p('M28 52Q34 34 50 36Q77 15 93 38Q128 31 132 57Q117 87 88 74Q71 92 51 70Q31 73 28 52', '#fff9e6') +
              berry(58, 46, 42, -25) +
              berry(99, 32, 54, 16)
            : '')
      )
  }
}
