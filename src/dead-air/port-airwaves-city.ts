import { t } from './ui'
import { stepMs } from './port-airwaves-audio'
import { hits, roll, type Recording } from './port-airwaves'
import { soundOf } from './port-airwaves-lines'
import { counts } from './port'

// The shore is a score. A lit pane for each person who made it back.
// The three sets of windows blink on the actual beats of their signals.
const box = (x: number, y: number, w: number, h: number, c: string) =>
  '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>'
const shape = (d: string, c: string) => '<path d="' + d + '" fill="' + c + '"/>'
const stroke = (d: string, c: string) => '<path d="' + d + '" stroke="' + c + '" fill="none" stroke-width="1"/>'
const deep = '#120e28',
  light = '#ffbd85',
  peach = '#ff765e',
  fire = '#ff528c',
  opal = '#76efe8'
const colors = [opal, '#ffa6d2', light]

function skyline() {
  let out = ''
  for (let n = 0; n < 53; n++) {
    const x = (n * 43) % 490,
      y = 19 + ((n * 113) % 35),
      w = 8 + ((n * 7) % 21)
    out += box(x, y, w, 62 - y, n < 28 ? '#72345e' : '#542558')
    if (n % 4 === 0) out += box(x + 1, y - 6, 1, 7, '#72345e') + box(x + 1, y - 7, 1, 1, light)
    for (let k = 0; k < 6; k++) {
      const left = x + ((n + k * 23) % w),
        top = y + ((k * 7) % (63 - y))
      out += box(left, top, 2, 1, k % 3 === 0 ? peach : '#995278')
    }
  }
  out += shape('M0 62V46H54V52H98V45H114V56H180V52H195V33H210V61Z', '#262047')
  out += stroke('M140 47V21L173 12L186 18H139L126 22H189M137 49L139 21L143 53M174 21V36M179 22V31', deep)
  out += shape('M136 22V19H148V22ZM171 34H177V38H171ZM134 48H146V50H134Z', deep)
  for (let k = 0; k < 8; k++) out += box(113 - k * 2, 9 + k * 4, 68 + k * 4, 1, '#b64472')
  return out
}
const background = skyline()
function platform(place: number) {
  let car = shape('M0 80V52H19V49H29V78L47 77V68H142V77H169V80Z', deep)
  if (place === 2) {
    car += shape('M14 58H154L141 71H28L20 66Z', deep) + box(28, 60, 117, 3, fire) + box(41, 63, 82, 2, '#963249')
    car +=
      box(50, 45, 65, 13, '#523451') +
      box(78, 36, 32, 9, deep) +
      box(98, 18, 2, 23, deep) +
      box(92, 23, 14, 2, deep) +
      box(98, 17, 2, 2, light)
    car += stroke('M35 55L99 19L143 57M46 45H122', deep)
    car += box(86, 39, 20, 3, opal) + box(91, 38, 2, 5, deep)
    for (let k = 0; k < 4; k++) car += box(57 + k * 14, 49, 9, 5, light)
    return car
  }
  if (place === 1) {
    car += box(15, 29, 116, 43, deep) + box(21, 25, 100, 6, '#62345e') + box(10, 30, 125, 2, opal)
    car +=
      box(77, 8, 2, 19, deep) +
      box(79, 12, 16, 6, '#b83870') +
      box(59, 55, 26, 17, '#5ea7b8') +
      box(70, 54, 2, 18, deep)
    for (let k = 0; k < 9; k++) car += box(23 + k * 11, 36, 8, 10, k % 3 ? light : '#7ec7dc')
    car += box(68, 16, 16, 5, opal) + box(73, 11, 6, 15, opal) + box(48, 50, 45, 3, fire) + box(0, 69, 178, 11, deep)
    return car
  }
  if (place === 3) {
    car += box(0, 34, 170, 32, '#182042') + box(0, 35, 168, 2, opal) + box(0, 58, 170, 3, fire)
    car += stroke('M35 34L56 25L33 17H78M79 34L55 25M0 16H137L174 24H203', deep)
    for (let k = 0; k < 10; k++) car += box(k * 17 + 2, 40, 13, 11, k % 4 === 0 ? light : '#507c9d')
    for (let k = 0; k < 2; k++)
      car += box(15 + k * 85, 39, 18, 26, deep) + box(16 + k * 85, 40, 7, 9, light) + box(25 + k * 85, 40, 7, 9, light)
    return car
  }
  car += shape('M9 65V35L13 32H126L139 46V66Z', peach) + shape('M11 55V37H123L136 46V55Z', deep)
  for (let k = 0; k < 8; k++) car += box(16 + k * 13, 39, 10, 12, k % 3 === 0 ? '#377884' : '#fdb572')
  car +=
    box(13, 57, 122, 3, '#932e50') +
    box(76, 38, 19, 28, deep) +
    box(77, 40, 7, 18, '#325775') +
    box(86, 40, 7, 18, '#325775')
  car += shape('M130 57L191 42V64L130 61Z', '#fbd59773') + box(131, 57, 8, 4, '#fff5b4') + box(48, 30, 49, 2, deep)
  for (const x of [30, 110]) car += box(x - 8, 61, 17, 9, deep) + box(x - 3, 63, 7, 5, '#654566')
  return car
}

function tower(r: Recording, i: number, reply: boolean) {
  const x = 216 + i * 83,
    y = 26 - i * 5,
    w = 55
  const on = !!(r.groups & (1 << i))
  const timed = hits(r, i)
    .map((n) => (reply ? 7 - n : n) * stepMs)
    .sort((a, b) => a - b)
  let out = box(x, y, w, 67 - y, deep) + box(x + 6, y - 4, w - 16, 5, deep) + box(x + 40, y - 12, 1, 13, deep)
  out += box(x + 40, y - 13, 1, 1, on ? fire : '#7a415b') + box(x + 1, y, w - 2, 2, on ? colors[i] : '#302644')
  out += box(x + 4, y + 3, w - 9, 53 - y, '#241738')
  let panes = ''
  for (let n = 0; n < counts[i]; n++) {
    const left = x + 6 + (n % 5) * 9,
      top = y + 6 + Math.floor(n / 5) * 7
    panes += box(left, top, 6, 4, on ? colors[i] : '#493456')
    panes += box(left + 2, top, 1, 4, deep)
  }
  for (let k = 0; k < 4; k++)
    panes += box(
      x + 9 + ((i * 17 + k * 37) % 29),
      69 + k * 3,
      8 + ((i * 7 + k * 11) % 16),
      1,
      on ? colors[i] : '#48345a'
    )
  if (on) out += '<g class="af-city-notes" style="--one:' + timed[0] + 'ms;--two:' + timed[1] + 'ms">' + panes + '</g>'
  else out += panes
  return out
}
export function coastline(r: Recording, reply: boolean) {
  const count = roll(r.groups)
  const kind = (r.landing >> (r.lead * 2)) & 3
  const alt = t('Один огонёк за каждого спасённого', 'Ein Licht pro geretteter Person', 'One light per person rescued')
  const description = [0, 1, 2]
    .filter((i) => r.groups & (1 << i))
    .map((i) => soundOf(i) + ' · ' + counts[i])
    .join(', ')
  let sky = box(0, 0, 480, 80, deep)
  for (let k = 0; k < 15; k++)
    sky += box(
      0,
      k * 4,
      480,
      4,
      [
        '#211444',
        '#331e5d',
        '#552471',
        '#79307a',
        '#ac3276',
        '#d93971',
        '#f84669',
        '#ff6f62',
        '#ff8465',
        '#ffa46f',
        '#ffbf79',
        '#ffc998',
        '#d98391',
        '#c98094',
        '#a57290',
      ][k]
    )
  sky += '<circle cx="144" cy="40" r="32" fill="#ffdb8d"/>'
  for (let n = 0; n < 43; n++) sky += box((n * 137) % 478, (n * 71) % 23, 1, 1, light)
  sky += background
  for (let k = 0; k < 49; k++)
    sky += box((k * 137) % 480, 63 + ((k * 47) % 17), 6 + ((k * 17) % 35), 1, k % 4 ? '#352052' : '#693770')
  sky += platform(kind)
  for (let i = 0; i < 3; i++) sky += tower(r, i, reply)
  sky += stroke('M199 61H475M199 57H475M0 72H165', deep)
  sky += box(199, 61, 281, 5, deep)
  for (let x = 208; x < 480; x += 26) sky += box(x, 56, 2, 14, deep)
  return (
    '<figure class="af-coast"><svg aria-hidden="true" viewBox="0 0 480 80" shape-rendering="crispEdges">' +
    sky +
    '</svg><figcaption title="' +
    description +
    '">' +
    alt +
    ' <b>' +
    count +
    '/42</b></figcaption></figure>'
  )
}
