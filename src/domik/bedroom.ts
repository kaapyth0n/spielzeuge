import { D, at, bare, berry, bow, box, cream, daisy, dot, flat, g, heart, ink, o, p, paw, shine, star, stroke, times } from './draw.ts'
import { picture, type Picture } from './scenery.ts'

const wood = 'url(#wood)'
const quilt = 'M142 102Q234 89 383 103Q436 111 440 160L447 212Q394 242 334 231Q301 243 249 230Q197 243 147 232Q112 239 122 210L127 130Z'

export function blanket() {
  return (
    p(quilt, 'url(#rose)') +
    flat(quilt, 'url(#checks)') +
    p(
      'M119 210Q137 215 150 211Q202 224 254 212Q306 225 343 212Q398 222 444 193L446 209Q429 228 412 225Q402 240 381 233Q368 245 344 233Q310 245 253 231Q231 243 205 236Q185 246 154 233Q106 245 119 210Z',
      '#fff1c4'
    ) +
    stroke('M212 141Q209 182 203 207M388 143L389 204M238 142Q287 138 342 140', '#db5a69', 3, 'stroke-dasharray="8 8"') +
    daisy(245, 180, 17) +
    daisy(370, 175, 16) +
    at(297, 172, 1, p('M-16-3Q-41-5-45-24Q-18-28-14-10M15 5Q42 2 45-17Q25-20 15-3', '#6bbb80') + berry(0, 0, 57, 14)) +
    p('M142 95Q176 93 187 101L171 158L171 228Q163 242 145 238L114 233L120 128Z', 'url(#butter)') +
    stroke('M129 219L137 147L151 108', '#f0a797', 3.4, 'stroke-dasharray="5 6"') +
    heart(150, 178, 21, '#fc8292', bare)
  )
}

function post(x: number, y: number, h: number, k = 1) {
  return at(
    x,
    y,
    k,
    box(-12, 0, 24, h, 9, wood) +
      box(-15, 6, 30, 11, 5, '#d99456') +
      dot(0, -6, 17, 'url(#gold)') +
      shine('M-9-9Q-8-14-3-14', 4) +
      shine('M-5 25V55', 3)
  )
}

export function bed(): Picture {
  return picture(
    488,
    290,
    p('M20 88L41 40Q70-1 116 35L141 90L142 204H27Z', wood) +
      p('M50 58Q80 13 117 62V138H48Z', '#ffd69e') +
      heart(83, 61, 29, '#ff8177', 'stroke-width="2.5"') +
      post(26, 79, 200) +
      post(455, 134, 136) +
      box(31, 175, 429, 73, 14, wood) +
      box(42, 226, 406, 13, 5, '#f19861', bare) +
      box(28, 137, 436, 76, 31, 'url(#white)') +
      p('M41 158Q22 139 40 127L72 86Q86 68 111 76Q121 69 143 80L187 128Q196 146 179 158Z', '#fff9e7') +
      stroke('M50 139Q58 132 81 96Q90 84 100 87M109 87L115 89', '#f9c9b8', 4) +
      p('M38 163Q61 169 93 161Q122 154 153 162Q169 169 183 161V200H38Z', '#ffe4d5', bare) +
      blanket() +
      post(458, 159, 119) +
      post(38, 178, 108, 0.98)
  )
}

export function lamp(on: boolean) {
  return picture(
    130,
    170,
    (on ? D(65, 81, 103, 'url(#glow)') : '') +
      box(60, 74, 10, 70, 5, wood) +
      o(65, 148, 42, 13, 'url(#mint)') +
      p('M45 138Q66 104 85 138Q88 151 65 153Q39 151 45 138', 'url(#mint)') +
      shine('M49 138l4-5', 3) +
      stroke('M97 72v47', ink, 3) +
      star(97, 122, 11) +
      p('M36 21Q65 13 95 21L117 93Q69 112 13 93Z', on ? 'url(#gold)' : 'url(#rose)') +
      p('M13 90Q62 103 117 90Q119 106 103 103Q95 115 79 109Q66 118 52 109Q33 115 26 104Q11 108 13 90', '#fff2ca') +
      shine('M41 28L27 80', 5) +
      daisy(65, 62, 23, on ? '#fffdf1' : '#fff1d2')
  )
}
export function sideTable() {
  return (
    box(13, 119, 24, 42, 8, wood) +
    box(141, 119, 24, 42, 8, wood) +
    box(13, 22, 151, 117, 12, 'url(#mint)') +
    box(22, 36, 132, 43, 7, '#c6f1db') +
    box(22, 85, 132, 44, 7, '#a7e4cf') +
    box(3, 10, 171, 23, 8, wood) +
    shine('M12 16H158') +
    dot(88, 55, 9, 'url(#gold)') +
    dot(88, 105, 9, 'url(#gold)')
  )
}

export function radio(on: boolean) {
  return picture(
    128,
    104,
    stroke('M94 41L57 7', ink, 7) +
      stroke('M94 41L57 7', '#ffe8c9', 3) +
      dot(57, 7, 5, '#f78974') +
      box(18, 83, 22, 16, 5, '#ae5a4b') +
      box(86, 83, 22, 16, 5, '#ae5a4b') +
      box(6, 28, 115, 64, 15, 'url(#gold)') +
      shine('M16 40Q17 35 25 35H70') +
      dot(40, 61, 24, '#ffeec5') +
      dot(40, 61, 18, '#7b4e49') +
      times(4, (i) => stroke(`M${31 + i * 6} 50v22`, '#fcd28e', 2.8)) +
      box(73, 41, 38, 14, 4, '#fff3d3') +
      stroke('M84 44V52', '#ef7864', 3) +
      dot(82, 72, 9, on ? '#67ceac' : '#f88087') +
      dot(104, 72, 8, '#fff1ba')
  )
}

export function bunny() {
  return picture(
    134,
    168,
    p('M30 64C-4-25 41-13 57 45Q72 50 81 45C91-20 139-13 102 62Z', 'url(#white)') +
      stroke('M30 17Q30 28 40 48M104 17Q105 28 94 48', '#ffaaa0', 10) +
      o(67, 123, 37, 36, 'url(#white)') +
      o(32, 117, 16, 21, '#fff3dc') +
      o(101, 117, 16, 21, '#fff3dc') +
      o(39, 146, 23, 19, 'url(#white)') +
      o(96, 146, 23, 19, 'url(#white)') +
      o(67, 76, 54, 41, 'url(#white)') +
      o(31, 85, 10, 6, '#ffb9ad', bare) +
      o(102, 85, 10, 6, '#ffb9ad', bare) +
      D(44, 73, 6, ink) +
      D(90, 73, 6, ink) +
      heart(67, 81, 12, '#a75d49', bare) +
      p('M58 90Q63 94 67 86Q69 94 76 90') +
      bow(68, 115, 55, 'url(#mint)')
  )
}

export function yarn() {
  return picture(
    126,
    104,
    stroke('M55 84C79 109 83 65 111 89Q118 95 122 89', ink, 8) +
      stroke('M55 84C79 109 83 65 111 89Q118 95 122 89', '#cf9cd8', 3.7) +
      dot(51, 52, 45, 'url(#lilac)') +
      stroke(
        'M7 43Q40 18 76 16M8 57Q42 23 84 26M11 70Q39 36 67 35M17 81Q42 46 58 47M20 24Q33 29 41 22M30 14L51 19M89 33Q40 40 33 92M95 47Q60 45 46 96M93 60Q71 57 60 95M87 72Q76 73 74 87',
        '#835796',
        3.8
      ) +
      shine('M16 37L21 30M29 24Q35 19 41 18', 4)
  )
}

export function cleaner(mop: boolean): Picture {
  const grip = mop ? '#6fd4cb' : '#fc8581'
  return picture(
    115,
    286,
    box(51, 16, 14, 210, 7, wood) +
      shine('M55 60V185', 3) +
      box(46, 5, 24, 59, 11, grip) +
      dot(58, 20, 6, '#fff3da') +
      (mop
        ? p('M39 184C12 197 8 222 5 261Q7 276 21 268Q30 283 43 271Q55 288 66 273Q82 285 92 268Q108 273 109 259Q105 194 74 185Z', '#f4ffe9') +
          stroke('M20 264Q20 229 35 214M41 270Q38 239 49 220M66 270Q68 228 61 218M92 264Q92 231 78 213', '#8ccfc6', 5) +
          box(31, 175, 53, 32, 10, 'url(#mint)') +
          shine('M42 183h24')
        : p('M37 180Q25 238 5 263Q54 285 108 264Q86 222 79 180Z', 'url(#gold)') +
          stroke('M22 260L35 231M41 268L48 234M58 270V242M76 267L69 232M94 260L82 236', '#c88232', 4) +
          p('M35 180Q58 172 80 180L89 211Q59 224 26 212Z', 'url(#rose)') +
          stroke('M32 200Q54 207 83 200', '#ffdfa7', 5))
  )
}
export function mess(wet: boolean) {
  if (wet)
    return picture(
      157,
      90,
      g(
        '',
        paw(31, 56, 42, '#8c4a35', -19) +
          paw(78, 28, 46, '#964a3b', 22) +
          paw(127, 57, 40, '#8c4a35', 4) +
          D(20, 81, 4, '#a96236') +
          D(84, 61, 4, '#ae633c') +
          D(103, 55, 3, '#ae633c'),
        'opacity=".95"'
      )
    )
  const leaf = (x: number, y: number, a: number, color: string) =>
    at(x, y, 0.94, p('M-29 1Q-9-32 25-2Q4 22-29 1Z', color) + stroke('M-9 0L34-2M3 0L14-6', '#985d3e', 2.7), a)
  return picture(
    160,
    92,
    o(77, 68, 66, 13, '#99533634', bare) +
      leaf(44, 60, 14, '#f18844') +
      leaf(72, 34, 55, '#f2ba2b') +
      leaf(112, 52, -26, '#90bd5c') +
      D(22, 28, 4, '#ac7959') +
      D(110, 75, 5, '#cc874a') +
      D(132, 72, 3, '#a97449') +
      D(12, 46, 2, '#c58448')
  )
}

export function petGift(id: 'ball' | 'cushion' | 'brush' | 'tower' | 'bubbles'): Picture {
  switch (id) {
    case 'ball':
      return picture(
        104,
        104,
        dot(52, 52, 47, 'url(#gold)') +
          p('M5 51Q36 85 85 17Q50 84 99 53Q83 99 52 99Q20 98 5 51Z', '#fa736f') +
          p('M8 33Q58 58 80 17Q44 19 34 8Q18 14 8 33Z', '#65cfc0') +
          dot(77, 26, 11, '#fff0bd') +
          shine('M22 28L29 21M38 17L45 16', 6)
      )
    case 'cushion':
      return picture(
        222,
        125,
        p('M13 37C10-4 209-4 208 38L217 84C217 133 5 133 5 84Z', 'url(#lilac)') +
          o(111, 53, 92, 33, '#ffe2e7') +
          o(111, 53, 80, 27, '#ffb2b9', bare) +
          paw(111, 101, 30, '#fff4bd') +
          shine('M23 33Q33 25 48 24')
      )
    case 'brush':
      return picture(
        141,
        100,
        g(
          'translate(67 52) rotate(-33)',
          box(-60, -8, 118, 20, 9, 'url(#gold)') +
            box(-62, -30, 73, 46, 16, 'url(#rose)') +
            box(-57, -25, 63, 36, 14, '#fff3cb') +
            times(10, (i) => D(-44 + (i % 5) * 9, -12 + Math.floor(i / 5) * 11, 2.4, ink)) +
            dot(47, 2, 4, '#ffe7c0')
        )
      )
    case 'tower':
      return picture(
        206,
        300,
        box(7, 262, 194, 28, 12, 'url(#mint)') +
          box(72, 53, 47, 211, 15, 'url(#bread)') +
          times(13, (i) => stroke(`M76 ${73 + i * 12}l39-9`, '#ffe4a6', 5)) +
          box(10, 45, 170, 29, 13, 'url(#rose)') +
          stroke('M155 75v62', '#986451', 3) +
          dot(155, 141, 17, 'url(#gold)') +
          box(32, 167, 146, 100, 25, 'url(#gold)') +
          p('M67 264V229A37 37 0 0 1 141 229V264Z', '#9c5343') +
          paw(105, 226, 40, '#fff4ba')
      )
    case 'bubbles':
      return picture(
        115,
        147,
        box(18, 53, 79, 85, 22, 'url(#mint)') +
          box(34, 39, 47, 22, 7, '#ffeea6') +
          stroke('M57 47V32', ink, 8) +
          dot(57, 20, 15, '#b7f4ff77') +
          paw(57, 98, 54, cream) +
          shine('M28 86Q27 72 35 69') +
          dot(89, 36, 13, '#ebb3f4bb') +
          shine('M85 33L88 30') +
          dot(28, 16, 9, '#a4e8f4')
      )
  }
}
