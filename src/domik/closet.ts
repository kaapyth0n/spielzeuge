import type { Home, Outfit } from './home.ts'
import { D, at, bare, bow, box, cream, daisy, dot, flat, g, glint, heart, ink, p, shine, star, stroke, times } from './draw.ts'
import { garment, mila, wings } from './characters.ts'
import { picture } from './scenery.ts'

export function wardrobe(open: boolean) {
  const door = (reverse: boolean) =>
    g(
      reverse ? 'translate(540 0) scale(-1 1)' : '',
      box(62, 71, 203, 353, 12, 'url(#mint)') +
        box(76, 82, 176, 326, 16, 'none', 'stroke="#399c90" stroke-width="4"') +
        p(
          'M172 348Q140 271 170 201M157 280Q141 256 117 258Q124 284 157 280M159 303Q173 261 209 268Q205 299 159 303',
          '#aede7d',
          'stroke="#398771" stroke-width="5"'
        ) +
        daisy(164, 191, 55, '#fff0bd', true) +
        dot(237, 237, 13, 'url(#gold)') +
        shine('M86 147V107Q86 93 98 93H129', 5)
    )
  const inside =
    box(55, 66, 430, 359, 12, 'url(#walnut)') +
    box(67, 87, 407, 329, 14, '#ffeac5') +
    times(2, (n) => g(`translate(0 ${n * 164})`, stroke('M62 102H478', ink, 15) + stroke('M62 101H478', '#ed965f', 8) + shine('M79 99H452', 2))) +
    times(2, (i) =>
      g(
        i ? 'translate(540 0) scale(-1 1)' : '',
        p('M62 72L13 43Q4 42 5 54V435Q4 448 16 444L62 419Z', 'url(#mint)') +
          p('M47 89L17 71V423L47 403Z', 'none', 'stroke="#399c90" stroke-width="3"') +
          dot(26, 242, 11, 'url(#gold)')
      )
    )
  return picture(
    540,
    500,
    box(60, 445, 42, 48, 14, 'url(#wood)') +
      box(436, 445, 42, 48, 14, 'url(#wood)') +
      box(42, 56, 455, 407, 24, 'url(#wood)') +
      p('M40 69C24 46 49 34 85 39Q161 41 203 27C255 0 292 0 337 27Q386 42 456 39Q511 34 500 69Z', 'url(#mint)') +
      box(48, 66, 440, 16, 5, '#d7875c', bare) +
      (open ? inside : door(false) + door(true)) +
      box(46, 424, 448, 37, 10, 'url(#wood)') +
      heart(270, 40, 43, 'url(#rose)', 'stroke-width="2.2"') +
      daisy(228, 44, 14) +
      daisy(312, 44, 14) +
      shine('M60 440H134M144 440H162', 4)
  )
}

export function hanger(id: Outfit, on: boolean) {
  return picture(
    168,
    164,
    stroke('M70 18C70-6 107 3 95 21Q84 29 84 42L24 72H144L84 42', '#794139', 6) +
      stroke('M70 18C70-6 107 3 95 21Q84 29 84 42L24 72H144L84 42', '#ffbc68', 2) +
      at(84, 55, 0.91, g('translate(0 10) scale(.8)', wings(id)) + garment(id)) +
      (on ? dot(139, 46, 17, '#6dd5ac') + stroke('M130 46L137 53L149 39', '#fffce6', 5) : '')
  )
}

export function mirror(s: Home) {
  const glass = 'M36 308V143C36 33 225 33 225 143V310Q225 359 132 359Q36 359 36 308'
  return picture(
    261,
    433,
    box(16, 382, 46, 43, 13, 'url(#wood)') +
      box(201, 382, 46, 43, 13, 'url(#wood)') +
      box(9, 142, 235, 260, 21, 'url(#wood)') +
      box(16, 24, 228, 352, 102, 'url(#gold)') +
      p(glass, 'url(#glass)') +
      flat('M39 201L170 76Q193 84 202 98L38 247ZM42 270L215 114L220 134L40 297', '#ffffff5e') +
      g('translate(220 93) scale(-.74 .74)', mila(s), 'stroke-width="4"') +
      glint(66, 150, 18, 'white') +
      glint(194, 242, 13, 'white') +
      glint(206, 259, 8, 'white') +
      box(5, 357, 249, 44, 12, 'url(#rose)') +
      dot(130, 381, 12, 'url(#gold)') +
      daisy(132, 31, 25, '#fff1cf', true) +
      star(85, 40, 13, '#ff94ad') +
      star(178, 40, 13, '#ff94ad') +
      shine('M29 378H87', 4)
  )
}
export function ribbon() {
  return picture(
    130,
    110,
    p('M49 38L13 87L29 90L38 102L65 47L95 99L99 80L116 75L70 30Z', 'url(#rose)') +
      bow(65, 39, 116) +
      heart(65, 38, 22, cream, bare) +
      D(19, 26, 5, cream) +
      D(107, 47, 5, cream)
  )
}
