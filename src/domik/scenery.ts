import type { Home, Room } from './home.ts'
import { D, at, bare, box, daisy, dot, flat, g, glint, heart, ink, o, p, shine, star, stroke, times } from './draw.ts'

export type Page = { w: number; h: number; portrait: boolean }
export type Picture = [width: number, height: number, drawing: string]
export const picture = (w: number, h: number, art: string): Picture => [w, h, art]

export function plant(size = 1, colour = '#ff9482') {
  const leaf = (x: number, y: number, rot: number, colour: string) =>
    at(x, y, 1, p('M0 0C-34-5-26-41-22-47Q9-35 0 0Z', colour) + stroke('M-16-31L1 3', '#408f72', 2.4), rot)
  return g(
    `scale(${size})`,
    leaf(4, -23, 38, '#96cd6b') +
      leaf(2, -15, 87, '#70bf79') +
      leaf(1, -22, -9, '#53b897') +
      leaf(-2, -15, -45, '#87d177') +
      leaf(0, -13, 57, '#8ad891') +
      p('M-26-22H26L20 6Q0 15-20 6Z', colour) +
      box(-29, -29, 58, 12, 5, colour) +
      stroke('M-21-24H-6', '#ffd5b5', 3) +
      daisy(0, -4, 10)
  )
}

export function leafyVine(x: number, y: number, dir: number, length = 6) {
  return g(
    `translate(${x} ${y}) scale(${dir} 1)`,
    stroke(`M0 0q28 25 9 ${length * 9}t3 ${length * 10}`, '#6d9460', 4) +
      times(length, (i) =>
        at(
          12 + Math.sin(i) * 5,
          6 + i * 18,
          0.92 - i * 0.05,
          p('M0 0Q-26-8-25 23Q-6 28 0 0Z', i % 2 ? '#67ba87' : '#9aca71', 'stroke="#477d58" stroke-width="2.6"') +
            stroke('M-16 15L1-1', '#43845f', 2),
          i % 2 ? -84 : 5
        )
      )
  )
}

export function hills(w: number, h: number, night: boolean) {
  const sunX = w * 0.68
  const sunY = h * 0.31
  const r = Math.min(w, h) * 0.14
  const cloud = p('M-50 10C-59-5-46-11-34-12Q-27-30-13-25C-7-48 24-34 26-18Q44-19 46-4C63-3 66 13 48 13H-38Q-48 13-50 10', '#fffef3', bare)
  return (
    box(0, 0, w, h, 5, night ? 'url(#nightglass)' : 'url(#glass)', bare) +
    (night
      ? times(13, (i) => g('', glint((43 + i * 83) % w, (i * 34 + 14) % (h * 0.72), (i % 4) + 3), `class="twinkle t${i % 3}"`)) +
        at(sunX, sunY, r / 22, flat('M0-24Q-27-21-21 6C-13 36 23 25 24 6Q-7 12 0-24', '#ffe995'))
      : g(
          '',
          D(sunX, sunY, r * 1.55, '#fffac47a') +
            D(sunX, sunY, r, '#ffdc65') +
            times(10, (i) => g(`translate(${sunX} ${sunY}) rotate(${i * 36})`, stroke(`M0 ${-r - 5}v-5`, '#ffdc65', 3.5))) +
            D(sunX - r * 0.34, sunY, r * 0.08, '#b56635') +
            D(sunX + r * 0.34, sunY, r * 0.08, '#b56635') +
            stroke(`M${sunX - r * 0.15} ${sunY + 4}q${r * 0.15} 4 ${r * 0.3} 0`, '#b56635', 2)
        ) +
        at(0.24 * w, 0.4 * h, Math.min(1, w / 280), cloud) +
        at(0.8 * w, 0.59 * h, Math.min(0.9, w / 350), cloud)) +
    flat(
      `M0 ${h * 0.8}Q${w * 0.25} ${h * 0.51} ${w * 0.57} ${h * 0.79}Q${w * 0.8} ${h * 0.5} ${w} ${h * 0.75}V${h}H0Z`,
      night ? '#746388' : '#97d596'
    ) +
    times(Math.floor(w / 75), (i) =>
      at(
        45 + i * 72,
        h - 17 - (i % 2) * 15,
        0.95,
        box(-16, -16, 34, 30, 2, night ? '#766991' : '#fff1be', bare) +
          flat('M-21-14L1-33L23-14Z', night ? '#4a4377' : ['#f18873', '#64adad', '#efad54'][i % 3]) +
          box(-8, -8, 7, 9, 1, night ? '#ffe49a' : '#82cad9', bare) +
          box(4, -8, 6, 8, 1, '#fffce0', bare)
      )
    ) +
    flat(`M0 ${h * 0.77}Q${w * 0.25} ${h * 0.68} ${w * 0.45} ${h * 0.86}T${w} ${h * 0.8}V${h}H0Z`, night ? '#595280' : '#6bc59e')
  )
}

export function windowArt(night: boolean): Picture {
  const curtain =
    p('M40 23H125Q125 76 77 142Q87 168 106 207Q80 229 32 213Q51 181 49 143Q30 100 40 23Z', 'url(#rose)') +
    flat('M40 23H125Q125 76 77 142Q87 168 106 207Q80 229 32 213Q51 181 49 143Q30 100 40 23Z', 'url(#dots)') +
    stroke('M57 35Q56 92 64 122M98 40Q96 84 78 114M65 163L60 204M76 175L86 202', '#c94f67', 3) +
    p('M44 134Q55 128 82 135L80 150Q61 146 44 153Z', 'url(#gold)') +
    daisy(80, 143, 13, '#fffcde', true)
  return picture(
    340,
    251,
    box(44, 27, 252, 206, 12, 'url(#wood)') +
      box(51, 36, 238, 190, 8, '#fff5d8') +
      g('translate(58 43)', hills(224, 172, night)) +
      box(165, 36, 10, 184, 3, '#fff1c8', 'stroke="#ac7750" stroke-width="2.4"') +
      box(54, 124, 234, 9, 3, '#fff1c8', 'stroke="#ac7750" stroke-width="2.4"') +
      shine('M130 58L104 88M146 58L127 80M244 145L218 174', 5) +
      box(21, 17, 298, 10, 5, '#a35f48') +
      dot(20, 22, 10, '#ffd476') +
      dot(320, 22, 10, '#ffd476') +
      curtain +
      g('translate(340 0) scale(-1 1)', curtain) +
      times(6, (i) => box([44, 74, 103, 226, 255, 285][i], 12, 11, 23, 5, '#fff1cb', 'stroke-width="2.8"')) +
      box(28, 222, 284, 17, 7, 'url(#wood)') +
      shine('M40 227H250M259 227H278', 3) +
      at(126, 212, 0.57, plant(1, '#ffb357'))
  )
}

export function wallClock(x: number, y: number, r: number) {
  return at(
    x,
    y,
    r / 50,
    D(1, 6, 51, '#a3625036') +
      dot(0, 0, 49, 'url(#rose)') +
      dot(0, 0, 41, '#fffbdd') +
      times(12, (i) => g(`rotate(${i * 30})`, stroke('M0-32v3', '#8e5446', 3.5))) +
      stroke('M-17-10L0 0L9-22', ink, 5) +
      dot(0, 0, 5, '#ffbc3d') +
      shine('M-34-28Q-25-40-9-43', 3)
  )
}

function shelf(x: number, y: number, k: number, withRadio = false) {
  return at(
    x,
    y,
    k,
    box(21, 0, 18, 30, 4, '#c58658') +
      box(161, 0, 18, 30, 4, '#c58658') +
      times(withRadio ? 2 : 4, (i) =>
        at(
          23 + 20 * i + (i === 3 ? 5 : 0),
          0,
          1,
          box(-10, -[74, 66, 78, 60][i], 19, 80 - [6, 14, 2, 20][i], 4, ['#80c5c6', '#f28177', '#ffcc61', '#af94d4'][i]) +
            stroke('M-4-46H4M-4-40H4M-4-13H4', '#fff0bd', 3),
          i === 3 ? -9 : 0
        )
      ) +
      at(158, -25, 1, heart(0, 0, 46, '#ff736f') + shine('M-17-9Q-14-15-10-13')) +
      at(173, -10, 1.1, plant(1, '#96dacf')) +
      box(-3, 0, 210, 14, 6, 'url(#wood)') +
      shine('M5 4H146') +
      leafyVine(193, -4, 1, 4)
  )
}

function garland(w: number, h: number, night: boolean) {
  const one = (start: number, end: number, y1: number, y2: number, y3: number, n: number) =>
    stroke(`M${start} ${y1}Q${(start + end) / 2} ${y2} ${end} ${y3}`, '#986352', 2.8) +
    times(n, (i) => {
      const t = (i + 0.5) / n
      const x = start + (end - start) * t
      const y = (1 - t) ** 2 * y1 + 2 * t * (1 - t) * y2 + t * t * y3
      const colour = ['#ffc848', '#ff8b89', '#f7fff0', '#7bd2c2'][i % 4]
      return at(
        x,
        y,
        1,
        stroke('M0 0V10', '#945943', 3) +
          (night ? D(0, 18, 42, 'url(#glow)') : '') +
          (i % 2 ? dot(0, 16, 8, colour, 'stroke-width="2.5"') : star(0, 21, 13, colour, 'stroke-width="2.4"')) +
          D(-2, 14, 2.4, '#fffaee'),
        ((i % 3) - 1) * 12
      )
    })
  return one(-4, w * 0.48, -1, h, -8, w > 700 ? 9 : 6) + one(w * 0.48, w + 5, -8, h * 1.2, -12, w > 700 ? 10 : 6)
}

function artPrint(x: number, y: number, k: number, a: number) {
  const print =
    p('M-31 16Q-35-23 0-23Q35-23 31 16Z', '#fff2d6', bare) +
    times(3, (i) => stroke(`M${-32 + i * 9} 14A${32 - i * 9} ${32 - i * 9} 0 0 1 ${32 - i * 9} 14`, ['#f37e74', '#ffbc4c', '#5bbbb0'][i], 8)) +
    D(-32, 18, 9, 'white') +
    D(32, 18, 9, 'white') +
    heart(0, -33, 14, '#ee736a', bare)
  return at(x, y, k, box(-55, -65, 110, 130, 9, '#ffda91') + box(-46, -56, 92, 112, 6, '#fff8df') + print + stroke('M-12 37H13', '#eda798', 3), a)
}

const walls: Record<Room, string[]> = {
  room: ['#ffecdb', '#ffd8ce', '#a8dcd1', '#76b4aa', '#fac389', '#edaa6c'],
  kitchen: ['#fff0c1', '#ffe4ae', '#9cddd9', '#72a9a8', '#ffdaa0', '#f2b779'],
  closet: ['#ffe6e1', '#ffd6da', '#cab6ef', '#a490ce', '#f7bf90', '#d99975'],
  garden: ['#addfff', '#9ae0f8', '#92d277', '#5ca857', '#afdd7c', '#89c563'],
}
function floor(w: number, h: number, y: number, light: string, dark: string) {
  const step = (h - y) / 4
  return (
    box(0, y, w, h - y, 0, light, bare) +
    times(5, (i) =>
      g(
        `translate(0 ${y + step * i})`,
        stroke(`M0 0H${w}`, dark, 3) +
          stroke(`M0 3H${w}`, '#ffe2b995', 3) +
          times(5, (j) =>
            at(
              (i % 2 ? -116 : -260) + j * 313,
              0,
              1,
              stroke(`M0 0v${step}m0 ${-step / 2}q56-8 157-3m43 2q34 4 103 1`, dark, 2, 'opacity=".73"') +
                o(87 + ((j + i) % 3) * 61, step * 0.69, 14, 3, dark, 'opacity=".6" stroke="none"') +
                stroke('M160 12q27-4 49-2', '#ffecce81', 3)
            )
          )
      )
    )
  )
}

function rug(x: number, y: number, rx: number, ry: number, lilac: boolean) {
  const color = lilac ? '#87d9cd' : '#f78685'
  const inner = lilac ? '#bdeee2' : '#ffb2a1'
  return g(
    `translate(${x} ${y}) scale(${rx / 300} ${ry / 108})`,
    o(0, 10, 307, 110, '#99423738', bare) +
      times(32, (i) => {
        const a = (i * Math.PI) / 16
        return o(289 * Math.cos(a), 93 * Math.sin(a), 35, 18, color, 'stroke="#af6753" stroke-width="2.8"')
      }) +
      o(0, 0, 300, 103, color, bare) +
      o(0, 0, 285, 96, inner, 'stroke="#fff2d6" stroke-width="6"') +
      o(0, 0, 262, 84, 'none', 'stroke="#fffbdf" stroke-width="3" stroke-dasharray="9 10"') +
      o(0, 0, 238, 75, '#fff5df66', bare) +
      times(12, (i) => daisy(238 * Math.cos((i * Math.PI) / 6), 69 * Math.sin((i * Math.PI) / 6), 9, '#fff6db'))
  )
}

export function scene(s: Home, { w, h, portrait: tall }: Page) {
  const id = s.room
  const [a, b, c, d, e, f] = walls[id]
  const y = h * (tall ? 0.605 : 0.66)
  const base = y - Math.min(132, h * 0.17)
  const wall =
    box(0, 0, w, h, 0, a, bare) +
    times(Math.ceil(w / 62), (i) => box(i * 62, 0, 28, base, 0, b, 'opacity=".68" stroke="none"')) +
    times(5, (row) =>
      times(Math.ceil(w / 124), (i) => {
        const x = i * 124 + (row % 2 ? 76 : 14),
          v = row * 111 + 42
        if (v > base - 11) return ''
        return g('', (i + row) % 3 ? daisy(x, v, 9, '#fffaf3') : heart(x, v, 14, '#ffa69d', bare), 'opacity=".7"')
      })
    ) +
    box(0, base, w, y - base, 0, c, bare) +
    times(
      Math.ceil(w / 71),
      (i) => stroke(`M${i * 71} ${base}V${y}`, d, 3, 'opacity=".67"') + stroke(`M${i * 71 + 4} ${base}V${y}`, '#f4fff8', 3, 'opacity=".5"')
    ) +
    box(-6, base - 8, w + 12, 16, 4, '#fff4d8', `stroke="${d}" stroke-width="3"`) +
    box(-6, y - 18, w + 12, 20, 4, '#ffedca', `stroke="${d}" stroke-width="3"`)
  if (id === 'garden') return outdoor(w, h, y, s.night)
  const k = Math.min(1, h / (tall ? 934 : 640))
  const room = id === 'room'
  const decor = room
    ? tall
      ? shelf(29, h * (h < 960 ? 0.26 : 0.29), 0.95 * k, true) +
        wallClock(87, h * (h < 960 ? 0.34 : 0.392), k * 39) +
        artPrint(198, h * (h < 960 ? 0.35 : 0.402), k * 0.7, 5)
      : shelf(56, h * 0.32, k) + artPrint(375, h * 0.245, k * 0.91, 4) + wallClock(921, h * 0.227, 49 * k) + g('translate(1113 0)', hangingPot())
    : id === 'kitchen'
    ? tall
      ? wallClock(103, h * 0.17, k * 52)
      : shelf(887, h * 0.343, k) + wallClock(409, h * 0.21, k * 46)
    : tall
    ? h > 900
      ? shelf(109, (h * 0.593 - 389) * 0.72, 0.87 * k)
      : ''
    : artPrint(692, h * 0.212, k * 0.82, -5) + g('translate(1100 0)', hangingPot())
  return (
    wall +
    floor(w, h, y, e, f) +
    decor +
    (id !== 'kitchen'
      ? rug(w * 0.53, h * (tall ? 0.823 : 0.82), w * (tall ? 0.436 : 0.29), h * (tall ? 0.134 : 0.15), !room)
      : rug(w * 0.53, h * 0.838, w * 0.331, h * 0.123, true)) +
    garland(w, Math.min(86, h * 0.12), s.night)
  )
}

function hangingPot() {
  return (
    stroke('M-41 102L0-10L41 102M0-10V84', '#ac6d4e', 3) + at(0, 127, 1.35, plant(1, '#ffba6b')) + leafyVine(-34, 85, -1, 6) + leafyVine(29, 88, 1, 4)
  )
}

function outdoor(w: number, h: number, y: number, night: boolean) {
  const cloud = p('M-70 8Q-89-22-46-23C-41-68 25-64 31-31Q56-42 63-14C92-12 93 9 63 13Z', '#fffdf1', bare)
  const fence = times(Math.ceil(w / 65), (i) =>
    at(
      32 + i * 65,
      y - 146,
      1,
      p('M-24 154V24L0 0L24 24V156Z', '#fff5cf', 'stroke="#c58e6a" stroke-width="3"') + D(0, 54, 4, '#dfa769') + D(0, 122, 4, '#dfa769')
    )
  )
  return (
    box(0, 0, w, h, 0, night ? 'url(#nightglass)' : 'url(#glass)', bare) +
    D(0.67 * w, 0.19 * h, 59, night ? '#fff1bb' : '#ffda6d') +
    g('', at(w * 0.25, h * 0.26, 0.92, cloud) + at(w * 0.64, h * 0.31, 0.75, cloud) + at(w * 0.93, h * 0.19, 1.1, cloud), 'opacity=".72"') +
    flat(`M0 ${y * 0.6}Q${w * 0.21} ${y * 0.34} ${w * 0.55} ${y * 0.78}Q${w * 0.8} ${y * 0.29} ${w} ${y * 0.56}V${h}H0Z`, '#97d791') +
    times(13, (i) => D((i * w) / 12, y - 55, 96 + (i % 3) * 16, ['#75c58a', '#69bb7f', '#82cf89'][i % 3])) +
    box(-30, y - 95, w + 60, 28, 4, '#eab782', bare) +
    fence +
    flat(`M0 ${y - 8}Q${w * 0.36} ${y - 34} ${w} ${y - 16}V${h}H0Z`, '#addd7a') +
    times(74, (i) => {
      const x = (72 + i * 377) % w,
        v = y + ((i * 111) % (h - y))
      return i % 4 === 1 ? daisy(x, v, 7 + (i % 6), i % 3 ? '#fff9cf' : '#ffb1ab') : stroke(`M${x} ${v}l-6-5m6 5l2-8m3 8l5-4`, '#85bf66', 3)
    }) +
    flat('M0 0H560Q560 70 477 62Q389 154 318 96Q199 161 141 104Q65 150 0 120Z', '#5bb978') +
    times(8, (i) => D(i * 60 + 17, 2 + (i % 4) * 11, 62, i % 2 ? '#80cd76' : '#8ed46b')) +
    leafyVine(w - 18, 0, -1, 11) +
    leafyVine(60, 58, 1, 5) +
    garland(w, 108, night)
  )
}
