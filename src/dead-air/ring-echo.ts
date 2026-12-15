import type { Lang } from './engine'
import { ease } from './ring-impact'
import { pierLabel } from './pier-label'
import { voice } from './ring-offer'
import { blue, box, dark, gold, path, rose, text, white, words, type Ctx } from './street-art'

// 40 ms RMS envelopes of Vera's original 'window' takes, quantised to
// 16 heights. The same trace works with speech off and on a rewound tape.
const trace = {
  ru: '0AEEEE91689720000000009A621029A9621AEEFEDDC82103A99BCC8153798852000',
  de: '07EFE803997532100001221100026AB8119B5AAB3259A311670257211213577642100',
  en: '09CFE8308EDB9510000000001111BDEEA2BEDCAAEB6ADDDDABA86111576654021100',
}
let sticker: HTMLCanvasElement | undefined
function print(c: Ctx) {
  if (!sticker) {
    sticker = document.createElement('canvas')
    sticker.width = 768
    sticker.height = 432
    pierLabel(sticker.getContext('2d')!)
  }
  c.save()
  c.imageSmoothingEnabled = true
  c.imageSmoothingQuality = 'high'
  c.drawImage(sticker, -78, -44, 156, 83)
  c.restore()
}

function spool(c: Ctx, x: number, turn: number) {
  c.save()
  c.translate(x, -3)
  c.rotate(turn)
  for (const [r, shade] of [
    [17, '#342338'],
    [16, '#ae6576'],
    [15, '#2a2244'],
    [10, '#68fff5'],
    [7, '#14142f'],
  ] as const) {
    c.fillStyle = shade
    c.beginPath()
    c.arc(0, 0, r, 0, 2 * Math.PI)
    c.fill()
  }
  for (let i = 0; i < 6; i++) {
    box(c, white, -1, 5, 2, 4)
    c.rotate(Math.PI / 3)
  }
  c.restore()
}

function shell(c: Ctx, t: number, reduced: boolean) {
  c.save()
  c.rotate(reduced ? 0 : -0.045 + 0.034 * ease(35, 190, t))
  path(c, '#08051c', -90, -49, -86, -55, 86, -55, 90, -49, 90, 49, 86, 55, -86, 55, -90, 49)
  const rim = c.createLinearGradient(-82, -42, 78, 38)
  rim.addColorStop(0, '#ffd574')
  rim.addColorStop(0.26, '#ff902f')
  rim.addColorStop(0.73, '#f67024')
  rim.addColorStop(1, '#b24829')
  c.fillStyle = rim
  c.fillRect(-88, -52, 176, 104)
  for (const x of [-82, 82]) for (let i = 0; i < 20; i++) box(c, '#b841255e', x - 2, i * 4 - 39, 5, 1)
  path(c, '#6d2941', -60, 52, -55, 35, 55, 35, 60, 52)
  for (let i = -9; i <= 9; i++) box(c, dark, i * 6 - 1, 44, 3, 6)
  print(c)
  const spin = reduced ? 0 : Math.max(0, t - 14) * 0.033
  spool(c, -48, spin)
  spool(c, 48, spin * 1.27)
  for (const x of [-81, 81])
    for (const y of [-45, 45]) {
      box(c, '#aea3b1', x - 2, y - 2, 5, 5)
      box(c, dark, x - 1, y, 3, 1)
    }
  const glint = reduced ? 48 : 235 * ease(3, 69, t) - 135
  c.beginPath()
  c.rect(-85, -50, 170, 100)
  c.clip()
  path(c, '#fffed720', glint - 35, 50, glint + 25, -50, glint + 46, -50, glint - 14, 50)
  c.restore()
}

export function tapeHead(c: Ctx, lang: Lang, t: number, reduced: boolean) {
  const sample = trace[lang]
  const head = (t - 31) / 2.4
  const gain = ease(0, 14, t)
  c.save()
  c.globalAlpha = gain
  const bar = c.createLinearGradient(0, 0, 0, 144)
  bar.addColorStop(0, '#080722fa')
  bar.addColorStop(0.74, '#080722de')
  bar.addColorStop(1, '#08072200')
  c.fillStyle = bar
  c.fillRect(0, 0, 640, 144)
  const x = 237
  text(c, words(lang, 'ПЛЁНКА ВЕРЫ', 'VERAS KASSETTE', 'VERA’S TAPE'), x, 31, gold, 15, 'left')
  text(c, '07·09·89   21:06', 600, 31, '#d8c8e0', 13, 'right')
  const span = 358 / sample.length
  for (let i = 0; i < sample.length; i++) {
    const amp = 1 + parseInt(sample[i], 16)
    box(c, i <= head ? blue : '#705582', x + i * span, 62 - amp, 3, amp * 2)
  }
  if (head >= 0 && head < sample.length) box(c, white, x + head * span, 42, 1, 40)
  if (t >= 19) {
    c.globalAlpha = ease(19, 31, t)
    c.textAlign = 'left'
    c.textBaseline = 'middle'
    c.font = '600 18px "IBM Plex Mono",monospace'
    c.fillStyle = white
    c.fillText(voice(lang), x, 99, 365)
  }
  c.restore()
  c.save()
  c.globalAlpha = gain
  c.translate(122, 68)
  shell(c, t, reduced)
  c.restore()
}

export function district(c: Ctx, lang: Lang, plant: boolean, alpha: number) {
  if (!alpha) return
  c.save()
  c.globalAlpha = alpha
  const color = plant ? rose : blue
  const location = plant
    ? words(lang, 'Насосная', 'Pumpwerk', 'Pump house')
    : words(lang, 'Рынок у «Соли»', 'Markt bei Sol', 'Sol’s market')
  path(c, '#080821ed', 25, 25, 311, 25, 281, 89, 25, 89)
  path(c, color, 20, 25, 25, 25, 25, 89, 20, 89)
  for (let i = 0; i < 3; i++) box(c, i < (plant ? 3 : 2) ? color : '#483654', 34 + 12 * i, 39, 9, 4)
  text(c, '07·09·89  /  21:06', 76, 42, color, 13, 'left')
  c.font = '25px "Russo One", sans-serif'
  c.textBaseline = 'middle'
  c.textAlign = 'left'
  c.fillStyle = white
  c.fillText(location, 34, 68, 236)
  c.restore()
}
