import type { Flower } from './home.ts'
import { D, at, bare, box, cream, daisy, dot, g, heart, ink, o, p, shine, stroke, times } from './draw.ts'
import { picture } from './scenery.ts'

function blossom(f: Flower) {
  switch (f) {
    case 'tulip':
      return p('M-34-26Q-13-24-9-5Q-4-29 3-32Q20-18 17-6Q26-18 36-19C42 58-43 50-34-26Z', 'url(#rose)') + stroke('M-23-8Q-21 17-6 20', '#ffaab4', 6)
    case 'rose':
      return daisy(0, 0, 39, '#ff778d', true) + dot(0, 0, 24, '#ffb2b1') + stroke('M-10 10Q-21-9-2-12Q13-13 12 1Q12 11 2 9Q-3 9-3 2', '#b74955', 4)
    case 'daisy':
      return daisy(0, 0, 44, '#fffce6', true)
  }
}

export function flower(f: Flower, stage: 'bud' | 'open' | 'cut') {
  const bud = stage !== 'open',
    cut = stage === 'cut'
  const top = bud
    ? p('M65 70Q32 61 46 36Q59 41 61 43L68 29L76 45L93 36Q99 70 65 70', '#a8d583') +
      D(68, 51, 8, f === 'rose' ? '#fa688a' : f === 'daisy' ? '#fffae7' : '#f68684')
    : at(68, 53, 1, blossom(f))
  const sprig =
    stroke('M68 137Q58 76 70 56', '#468451', 11) +
    stroke('M68 136Q58 76 70 56', '#80c869', 5) +
    at(
      66,
      122,
      1,
      p('M-2-4Q-4-44-52-39Q-46-1-2-4M2-10Q4-47 52-52Q49-13 2-10', 'url(#foliage)', 'stroke="#44734a"') +
        stroke('M-31-26L-4-6M6-14L33-35', '#538c52', 3)
    ) +
    g('', top, 'class="blossom"')
  return picture(
    135,
    209,
    o(65, 191, 61, 13, '#8a57303d', bare) +
      p('M14 136L29 189Q67 206 103 189L122 136Z', ['tulip', 'daisy'].includes(f) ? 'url(#bread)' : 'url(#mint)') +
      o(67, 133, 52, 16, '#9e5337') +
      stroke('M68 137V115', '#468451', 11) +
      at(68, 130, 0.62, p('M0 0Q-39 1-51-27Q-20-32 0 0Q23-28 48-23Q42-1 0 0', 'url(#foliage)', 'stroke="#44734a"')) +
      (cut ? '' : g('', sprig, 'class="sprig"')) +
      box(11, 132, 112, 22, 8, f === 'rose' ? '#a0ebd2' : '#ffc386') +
      shine('M21 139H43') +
      heart(67, 174, 28, cream, bare)
  )
}

export function basket(picked: Flower[]) {
  return picture(
    194,
    169,
    stroke('M23 95Q25-72 166 57L170 101', ink, 19) +
      stroke('M23 95Q25-72 166 57L170 101', '#de8954', 11) +
      o(97, 101, 82, 24, '#a86440') +
      picked.map((f, i) => at(54 + i * 42, 75 - (i % 2) * 22, 0.82, blossom(f), i * 19 - 17)).join('') +
      p('M12 92Q92 116 182 92L163 148Q118 175 32 148Z', 'url(#gold)') +
      stroke('M34 128Q93 145 158 128M52 119L62 151M90 123L93 155M132 118L122 152', '#d08042', 5) +
      p('M15 87Q97 107 181 87Q191 94 184 108Q95 131 10 109Q3 99 15 87Z', 'url(#bread)') +
      daisy(97, 119, 24, '#fffbe8', true)
  )
}

export function wateringCan() {
  return picture(
    192,
    154,
    stroke('M122 65Q146-4 172 49Q201 110 139 113M84 67Q63-8 122 22', ink, 24) +
      stroke('M122 65Q146-4 172 49Q201 110 139 113M84 67Q63-8 122 22', '#ffbc57', 15) +
      p('M77 88L18 48L8 59L72 133Z', 'url(#mint)') +
      at(20, 52, 1, box(-10, -27, 21, 54, 7, '#6dd5bd'), 40) +
      box(49, 51, 103, 95, 22, 'url(#mint)') +
      box(52, 46, 96, 14, 6, '#89dfbd') +
      daisy(99, 102, 27, '#fffae4', true) +
      shine('M60 74V116', 5)
  )
}

export function swing() {
  return picture(
    283,
    455,
    times(2, (i) => {
      const x = 28 + i * 222
      return stroke(`M${x} -20V405`, '#835534', 12) + stroke(`M${x} -20V405`, '#ffdd91', 7) + stroke(`M${x - 4} 383l8-8m-8 17l8-8`, '#8c4a31', 3)
    }) +
      box(7, 379, 265, 50, 16, 'url(#wood)') +
      box(13, 374, 252, 29, 13, '#ffde8a') +
      box(51, 348, 177, 42, 18, 'url(#rose)') +
      box(51, 348, 177, 42, 18, 'url(#dots)', bare) +
      daisy(27, 357, 23, cream, true) +
      daisy(249, 357, 23, cream, true)
  )
}

export function butterfly() {
  return picture(
    120,
    110,
    times(2, (i) =>
      g(
        `translate(60 50) scale(${i ? -1 : 1} 1)`,
        p('M3 9C-2-49 57-55 54-23Q54 0 35 6C68 28 24 61 4 22Z', 'url(#lilac)') +
          D(36, -21, 10, '#ffc3c2') +
          D(23, 24, 7, '#ffeb9a') +
          stroke('M1 2Q2-16 13-21', ink, 3) +
          D(12, -21, 4, ink),
        'class="wing"'
      )
    ) + o(60, 59, 7, 20, ink)
  )
}
