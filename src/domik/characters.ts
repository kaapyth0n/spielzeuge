import type { Home, Outfit } from './home.ts'
import { at, bare, berry, bow, box, D, daisy, dark, dot, flat, g, glint, heart, ink, o, p, shine, star, stroke } from './draw.ts'

const skin = 'url(#skin)',
  hair = 'url(#hair)'
const suit = {
  strawberry: ['url(#berry)', '#fff4da', '#da4656'],
  fairy: ['url(#lilac)', '#ffcada', '#9d73c7'],
  bee: ['url(#gold)', '#ffdb69', '#5a3b42'],
  sailor: ['#4478ae', '#fffcf1', '#405886'],
  dino: ['url(#mint)', '#64ceb1', '#2f9f92'],
  pajamas: ['#798ada', '#a6b3f4', '#5c6eb2'],
}
export function wings(id: Outfit) {
  if (id !== 'fairy' && id !== 'bee') return ''
  return sides((side) =>
    g(
      side,
      p('M26 25C95-51 123 26 74 53C104 58 90 108 31 76Z', id === 'fairy' ? '#b9f1fb' : '#f1faff') +
        stroke('M80 17L45 54L74 70M68 29V17', '#7ec9d0', 3) +
        glint(71, 16, 8, '#fff')
    )
  )
}

function sides(draw: (transform: string) => string) {
  return draw('scale(1 1)') + draw('scale(-1 1)')
}

function starMoon(x: number, y: number, r: number) {
  return at(x, y, r / 20, p('M9-17A19 19 0 1 0 18 9Q-10 14 9-17Z', '#ffdc72') + star(14, -8, 8, '#fff4bf', bare))
}

// Local origin at the neckline. The same cut is used on the hanger and on Mila.
export function garment(id: Outfit) {
  const [base, sleeve, edge] = suit[id]
  const shorts = id === 'pajamas' || id === 'dino'
  const outline = shorts
    ? 'M-19 0Q-42 5-40 41L-47 91Q-28 97-6 93L0 72L7 93Q29 98 47 91L41 40Q44 8 19 0Z'
    : 'M-20 1Q-43 7-35 42Q-49 57-61 85C-51 99 57 99 61 85Q53 62 35 42Q40 7 20 1Z'
  const lace = 'M-58 81Q-70 98-50 97Q-40 109-24 100Q-11 110 0 102Q16 110 26 100Q42 107 52 96Q67 96 58 81'
  let decor: string
  switch (id) {
    case 'strawberry':
      decor =
        flat(outline, 'url(#dots)') +
        p('M-34 2L-32 31L-43 72Q0 91 43 72L32 31L34 2L24 0L22 23H-21L-24 0Z', '#fff3ce') +
        D(-24, 27, 3.8, '#d64b57') +
        D(24, 27, 3.8, '#d64b57') +
        stroke('M-38 70Q0 86 38 70', '#eb9b74', 2, 'stroke-dasharray="4 4"') +
        berry(0, 51, 38, 7)
      break
    case 'fairy':
      decor =
        p('M-34 40Q-52 57-55 66Q-29 72-20 57Q-19 74 0 81Q19 70 20 57Q34 73 55 66Q50 56 34 40Z', '#ffc2e4') +
        box(-37, 34, 74, 11, 5, '#a2e8cc') +
        daisy(0, 40, 16, '#fff9e7', true) +
        glint(24, 72, 10) +
        glint(-33, 75, 6)
      break
    case 'bee':
      decor = flat('M-36 26Q0 34 36 26V43Q0 50-36 43ZM-47 60Q0 69 47 60L56 76Q0 87-56 76Z', edge) + daisy(17, 35, 12, '#fffef3', true)
      break
    case 'sailor':
      decor =
        p('M-33 5L-40 26L0 49L40 26L33 5Z', '#fdfbf4') +
        stroke('M-30 20L0 38L30 20M-53 77Q0 91 53 77', '#82bfeb', 5) +
        p('M0 26L13 52L-1 67L-12 52Z', '#ff5a63') +
        bow(0, 29, 47)
      break
    case 'dino':
      decor = o(0, 43, 26, 31, '#e8ffa9') + stroke('M-19 38Q0 43 19 38M-17 53Q0 58 17 53', '#a6d77d', 4) + D(34, 74, 5, '#2da990')
      break
    case 'pajamas':
      decor =
        stroke('M-37 60Q0 65 37 60M-42 84L-10 87M10 87L42 84', '#ffc6d1', 5) +
        starMoon(10, 35, 14) +
        star(-22, 43, 7, '#fffaca', bare) +
        star(28, 72, 6, '#fffaca', bare)
      break
  }
  return (
    sides((side) => g(side, p('M22 5Q48-4 60 28C65 44 47 55 32 41L23 24Z', sleeve) + shine('M44 11Q51 15 53 22', 4))) +
    (!shorts ? p(lace, '#fff6e2') : '') +
    p(outline, base) +
    (!shorts ? stroke('M-42 62L-49 81M42 62L49 81', edge, 3) : '') +
    decor +
    p('M-23 0Q-25 16-9 19L0 11L9 19Q25 16 23 0Z', '#fffdfa')
  )
}

function bun() {
  return (
    p('M-28 26C-49 12-36-28-14-28C14-40 42-16 36 7Q41 35 6 36Q-16 40-28 26', hair) +
    stroke('M-29 13Q-26-16 4-23M-11 28Q0 4 25 3', '#5e3533', 3) +
    stroke('M-24-9Q-17-20-6-21M3-23L7-23', '#c7825d', 5)
  )
}

function girlHair(s: Home, front: boolean) {
  const style = s.hair
  if (!front) {
    const ties = sides((t) =>
      g(
        t,
        style === 0
          ? at(79, 45, 1, bun(), 19) + bow(70, 71, 52, '#ff6b7b', 34)
          : style === 1
          ? p('M69 94C110 75 123 118 105 145Q135 171 99 197Q111 213 87 222C68 207 59 158 69 94', hair) +
            stroke('M102 126Q99 151 85 156M107 166Q109 183 97 186', '#bb764e', 4) +
            bow(88, 121, 57, 'url(#rose)', 15)
          : ''
      )
    )
    return ties + p('M-96 128C-106-14 102-11 96 128L96 176Q98 211 60 205L-65 205Q-105 208-96 128', hair)
  }
  return (
    p(
      'M-93 142C-106 82-69 27 1 28C65 28 104 73 91 144Q75 134 72 102Q60 102 46 86Q46 95 54 100Q28 104 18 83Q11 106-19 105Q-9 98-9 86Q-28 110-62 103L-56 92Q-69 104-74 104Q-79 133-93 142Z',
      hair
    ) +
    stroke('M-67 70Q-52 47-24 43M-13 42L-7 41M27 44Q46 48 53 56', '#c9805c', 6) +
    stroke('M-49 95Q-35 91-25 73M22 57Q32 86 49 88M-8 71L-3 61M-70 117L-80 126', '#613737', 2.8) +
    o(-47, 60, 9, 3.6, '#f7be87', `${bare} transform="rotate(-31 -47 60)"`) +
    o(24, 56, 5, 3, '#d5926a', bare)
  )
}

function hat(id: Outfit) {
  switch (id) {
    case 'strawberry':
      return (
        at(60, 81, 1, daisy(0, 0, 16, '#fff8e0', true) + daisy(17, 10, 9, '#ffc9c2', true), -8) +
        at(-70, 86, 1, box(-12, -4, 24, 8, 4, '#ffd453'), -34)
      )
    case 'bee':
      return (
        sides((t) => g(t, stroke('M24 50Q28 20 43 13', dark, 6) + dot(44, 13, 10, 'url(#gold)'))) + p('M-72 66Q-6 2 72 66C46 6-46 6-72 66', '#ffcc51')
      )
    case 'sailor':
      return at(
        0,
        43,
        1,
        p('M-51-6Q-75-18-54-29C-28-44 37-45 58-26Q73-14 51-6L46 13Q0 0-46 13Z', '#fffdf1') +
          stroke('M-46 4Q0-8 46 4', '#427db6', 7) +
          star(0, -17, 13),
        -9
      )
    case 'dino':
      return (
        p('M-95 119Q-104 41-41 35L-30 13L-9 28L7 4L23 28L50 14L52 39Q108 63 94 119Q66 66 0 88Q-57 68-95 119Z', 'url(#mint)') +
        sides((t) => g(t, dot(41, 61, 13, '#fffeef') + D(40, 62, 7, dark) + p('M26 83L32 99L46 82', '#fffef5') + D(12, 72, 3.8, '#258e87')))
      )
    case 'pajamas':
      return at(
        0,
        48,
        1,
        box(-56, -22, 112, 38, 17, '#938ee1') + starMoon(0, -3, 14) + sides((t) => g(t, stroke('M24-1Q34 8 45-1M31 4L29 8M38 4L40 8', dark, 3))),
        6
      )
    case 'fairy':
      return (
        p('M-57 63L-62 27L-30 39L-8 5L18 37L43 17L48 56Q-4 43-57 63', 'url(#gold)') +
        heart(-8, 33, 22, '#fa78a5') +
        daisy(-54, 57, 14, '#fffede', true) +
        daisy(38, 52, 16, '#ffebfa', true)
      )
  }
}

function eye(x: number, y: number, r: number, kitty = false) {
  return at(
    x,
    y,
    r / 14,
    o(0, 0, 13.5, 17.5, 'url(#eye)', `stroke="${dark}" stroke-width="2.7"`) +
      stroke('M-7 9Q0 16 7 9', '#b77243', 3) +
      D(-5, -8, 5.7, '#fff') +
      D(6, 4, 2.7, '#fff4e9') +
      (!kitty ? stroke(x > 0 ? 'M9-12Q15-10 17-17' : 'M-9-12Q-15-10-17-17', dark, 4) : '')
  )
}

function face(sleep: boolean) {
  return (
    p('M-84 123C-115 117-106 160-83 155C-78 192-42 203 0 203C42 203 78 191 83 155C106 160 115 117 84 123C86 28-86 28-84 123', skin) +
    sides((t) =>
      g(
        t,
        stroke('M90 140Q94 133 97 139', '#ca785f', 3) +
          o(57, 159, 27, 16, 'url(#blush)', bare) +
          D(55, 158, 2.4, '#f06e65') +
          D(64, 154, 1.8, '#ef6b65') +
          D(65, 162, 2, '#f06e65') +
          stroke('M30 114Q39 108 49 113', '#894837', 4)
      )
    ) +
    (sleep
      ? stroke('M-54 138Q-40 151-27 138M27 138Q40 151 54 138', dark, 5) + o(0, 173, 5, 6, '#ad5e54')
      : g('', eye(-41, 139, 14) + eye(41, 139, 14), 'class="blink"') +
        g('', p('M-13 165Q1 169 13 165C11 186-10 186-13 165Z', '#8e3841') + flat('M-9 174Q0 168 9 174Q1 184-9 174', '#ff9490'), 'class="mouth"')) +
    stroke('M-3 155Q0 158 3 155', '#dc896d', 3)
  )
}

export function mila(s: Home, mode: 'stand' | 'sleep' | 'hug' | 'sit' = 'stand') {
  const id = s.outfit,
    asleep = mode === 'sleep'
  const leg = sides((t) =>
    g(
      t,
      p('M8 263L9 318Q18 329 40 315L37 255Z', skin) +
        box(8, 297, 32, 24, 6, '#fffbef') +
        stroke('M12 305H37', '#ffb2b8', 3) +
        p('M9 315Q19 308 29 316Q34 309 47 316Q58 322 53 333Q35 341 7 335Q3 327 9 315Z', suit[id][0]) +
        stroke('M11 331Q32 334 48 330', '#fff4d7', 4) +
        D(23, 320, 3.5, '#ffe678')
    )
  )
  const arms = sides((t) =>
    g(t, g('', p('M34 224Q51 211 60 226L73 247C90 268 53 276 52 255Z', skin) + stroke('M68 251Q64 252 63 257', '#dc8c75', 2.5), 'class="arm"'))
  )
  return g(
    'translate(120 0)',
    g('translate(0 194)', wings(id)) +
      (mode === 'sit' ? '' : leg) +
      (mode === 'hug' ? '' : arms) +
      g('translate(0 192)', garment(id)) +
      (mode === 'sit'
        ? sides((t) =>
            g(
              t,
              p('M14 284Q25 267 46 278L52 305L16 317Z', skin) +
                o(33, 302, 22, 30, '#fff4db') +
                stroke('M14 295L52 288', '#ffc3c1', 5) +
                o(35, 311, 24, 27, suit[id][0]) +
                o(35, 316, 17, 18, '#ffecbe') +
                stroke('M28 312L40 309M30 322L42 319', '#f6af7c', 3)
            )
          )
        : '') +
      g('', girlHair(s, false) + face(asleep) + girlHair(s, true) + hat(id) + (s.ribbon ? bow(-72, 61, 72, 'url(#rose)', -32) : ''), 'class="head"') +
      (mode === 'hug' ? sides((t) => g(t, p('M58 226Q49 220 35 231L17 247Q12 268 38 261L59 248Q68 235 58 226', skin))) : '')
  )
}

export function kitten(s: Pick<Home, 'stage' | 'bow'>, sleeping = false, happy = false) {
  const stripe = '#d76c30'
  const tail = g(
    '',
    stroke('M137 142C190 147 204 98 179 101Q171 103 171 114', ink, 26) +
      stroke('M137 142C190 147 204 98 179 101Q171 103 171 114', '#ffac50', 18) +
      stroke('M164 131L168 145M180 120L193 126', stripe, 7) +
      stroke('M179 101Q171 103 171 114', '#fff2d6', 18),
    'class="tail"'
  )
  const body =
    p('M58 105C17 172 64 169 96 166C141 170 170 166 130 106Z', 'url(#fur)') +
    o(94, 139, 32, 24, '#fff2d9', bare) +
    sides((t) =>
      g(
        `translate(94 0) ${t}`,
        o(39, 158, 20, 12, '#fff2db') +
          p('M10 135Q9 148 6 158C1 179 42 177 37 158L32 138', '#ffb661') +
          flat('M8 157Q19 151 35 157Q42 171 21 171Q4 169 8 157', '#fff7dd') +
          stroke('M16 166L16 171M24 166V171', '#bc836c', 2)
      )
    )
  const ears = sides((t) =>
    g(`translate(94 0) ${t}`, p('M21 32Q53 0 62 6Q74 9 71 64Z', 'url(#fur)') + flat('M34 34Q54 15 59 16Q63 16 64 48Z', '#f08379'))
  )
  const face =
    p(
      'M24 51Q41 24 72 24Q68 18 65 17Q76 14 87 21Q84 16 86 12Q96 17 101 23Q145 21 163 50Q173 65 166 74L174 81L167 86Q172 104 149 113C127 131 61 130 37 113Q15 105 20 87L13 82L21 76Q14 67 24 51Z',
      'url(#fur)'
    ) +
    flat('M22 88Q56 99 77 68Q93 41 110 68Q129 99 165 88Q171 122 95 125Q18 123 22 88', '#fff6df') +
    flat('M84 26Q89 55 95 55Q103 52 104 26ZM60 31Q68 50 74 50Q79 47 73 27ZM117 28Q108 52 115 50Q123 48 129 32Z', stripe) +
    sides((t) =>
      g(
        `translate(94 0) ${t}`,
        flat('M65 52Q43 60 50 64Q54 66 71 62M72 69Q51 70 51 74Q56 79 70 77', stripe) +
          o(46, 93, 18, 9, '#ffaba0', bare) +
          stroke('M60 91L87 85M62 98L84 103', ink, 2.8)
      )
    ) +
    (sleeping
      ? stroke('M44 77Q60 91 74 77M114 77Q128 91 143 77', dark, 4.8)
      : happy
      ? stroke('M44 82Q59 63 74 82M114 82Q128 63 143 82', dark, 5)
      : g('', eye(59, 77, 14, true) + eye(129, 77, 14, true), 'class="blink cat-eyes"')) +
    p('M87 89Q94 86 101 89Q100 94 94 96Q88 94 87 89', '#e48277') +
    stroke('M94 96Q88 105 80 98M94 96Q100 105 107 98', ink, 3)
  const collar =
    p('M53 119Q90 135 137 117L131 132Q92 148 56 131Z', 'url(#mint)') +
    (s.bow ? bow(94, 137, 64, 'url(#rose)') : dot(94, 137, 10, 'url(#gold)') + stroke('M90 141H98M94 142V146', '#99533c', 2))
  return tail + body + g('', ears + face, 'class="kitty-head"') + collar + (s.stage === 3 ? star(133, 34, 12, '#fff291', 'stroke-width="2"') : '')
}
