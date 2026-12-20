import { banked, releaseAt, settleTicks, turnCue } from './race-corner'
import { surfAt, swells } from './race-breakwater'
import { paint, sprintCue, scoreboard, racingCall } from './race-photo'
import { approachNeedle, pointer } from './race-sport-guide'
import { relayBoard } from './relay-race-hud'
import type { Lang } from './engine'
import { A, B } from './engine'
import { line, poly, type Ctx } from './race-art'
import { clamp, nextGate, bendAt, type Race, type Driver } from './races'
import { centre, forkNear, forks, target } from './race-switch'
import { gear } from './race-motor'
import { stamp, type Mirage } from './race-lap'

const paper = '#fffcee',
  ice = '#56fff2',
  purple = '#b692ff',
  pink = '#ff4478',
  gold = '#ffd47a',
  ink = '#0e081d'
const say = (ru: string, de: string, en: string) => ({ ru, de, en })
const notices = {
  contact: say('КОНТАКТ', 'KONTAKT', 'CONTACT'),
  duel: say('ПРОРЫВ', 'DURCHBRUCH', 'BREAKAWAY'),
  jump: say('ЛЕТИ В КОЛЬЦО', 'DURCH DEN RING', 'AIM FOR RING'),
  ice: say('ОХЛАЖДЕНИЕ', 'KÜHLSPUR', 'COOLANT'),
  miss: say('МИМО КОЛЬЦА', 'RING VERFEHLT', 'RING MISSED'),
  tow: say('В ПОТОКЕ', 'WINDSCHATTEN', 'SLIPSTREAM'),
  ring: say('КОЛЬЦО', 'RING', 'RING'),
  crash: say('УДАР', 'UNFALL', 'CRASH'),
  charge: say('ЗАРЯД', 'LADUNG', 'CHARGE'),
  close: say('ВПРИТИРКУ', 'HAARSCHARF', 'NEAR MISS'),
  letgo: say('ОТПУСТИ A', 'A LOSLASSEN', 'RELEASE A'),
  burn: say('ПЕРЕГРЕВ', 'ÜBERHITZT', 'OVERHEAT'),
  brake: say('ТОРМОЗ', 'BREMSE', 'BRAKE'),
}
function write(
  c: Ctx,
  text: string,
  x: number,
  y: number,
  size: number,
  color = paper,
  align: CanvasTextAlign = 'left',
  max = 300,
  mono = false
) {
  c.font = mono ? '600 ' + size + 'px "IBM Plex Mono",monospace' : size + 'px "Russo One",sans-serif'
  c.textBaseline = 'middle'
  c.textAlign = align
  c.fillStyle = color
  c.fillText(text, x, y, max)
}
function plate(c: Ctx, x: number, y: number, w: number, h: number, tone = ink + 'de', cut = 4) {
  poly(c, tone, x + cut, y, x + w, y, x + w - cut, y + h, x, y + h)
}
function tach(c: Ctx, w: number, p: Driver, lang: Lang) {
  const narrow = w < 335
  const stop = w - 11
  const { rpm, i } = gear(p.v)
  const digits = String(Math.round(p.v * 216)).padStart(3, '0')
  const x = stop - (narrow ? 75 : 108)
  const z = narrow ? 70 : 98
  const hot = p.heat > 81
  for (let j = 0; j < 20; j++) {
    const u = x + (j * z) / 20
    const h = 2 + j * 0.24
    plate(c, u, 314 - h, z / 20 + 0.64, h, j / 20 < rpm ? (j < 15 ? ice : j < 18 ? gold : pink) : '#a5a1ca73', 1.33)
  }
  write(c, digits, stop - (narrow ? 0 : 34), 332, narrow ? 22 : 30, paper, 'right')
  if (!narrow) {
    write(c, lang === 'ru' ? 'км/ч' : 'km/h', stop, 336, 11, paper, 'right', 42, true)
    write(c, String(i), stop - 6, 322, 13, ice, 'right')
  } else write(c, String(i), x + 2, 333, 13, ice)
  const a = 12,
    length = narrow ? 81 : 111
  const heat = p.lock ? pink : hot ? gold : paper
  for (let i = 0; i < 16; i++) {
    const u = a + (i * length) / 16
    plate(
      c,
      u,
      326,
      length / 16 + 0.84,
      9,
      i / 16 < p.charge * 0.01 ? (p.lock ? purple : p.boost ? paper : ice) : '#595373b4',
      2.45
    )
  }
  plate(c, a, 338, length, 2.4, '#c7c1ed5e', 1)
  plate(c, a, 338, length * p.heat * 0.01, 2.4, hot ? pink : gold, 1)
  write(c, lang === 'ru' ? 'A  НИТРО' : 'A  NITRO', a + 1, 317, narrow ? 8.7 : 10.4, heat)
  write(c, Math.round(p.charge) + '%', a + length, 317, narrow ? 10 : 12, ice, 'right', 33, true)
}
function seaCall(p: Driver, race: Race, lang: Lang) {
  if (!race.breakwater || p.lock || p.hit > 18 || p.s > race.finish - 180) return ''
  const well = swells.find((s) => p.s >= s.start - 115 && p.s <= s.end - 20)
  if ((p.surfUntil ?? 0) > race.t) return say('НАКАТ', 'WELLENSCHUB', 'SURF BOOST')[lang] + ' ' + p.surfs + '/3'
  if (well) {
    const leave = well.side === 1 ? '◀' : '▶'
    const enter = well.side === 1 ? '▶' : '◀'
    if ((p.water ?? 0) > 0.65) return leave + ' ' + say('ГЛУБОКО', 'TIEF', 'TOO DEEP')[lang]
    if ((p.towing ?? 0) > 0 && (p.towing ?? 0) < 1) return say('ДЕРЖИ ПЕНУ', 'GISCHT HALTEN', 'RIDE FOAM')[lang]
    if (p.s < well.start + 12) return say('ПЕНА', 'GISCHT', 'FOAM')[lang] + ' ' + enter
  }
  const ramp = forkNear(p.s)
  if (ramp) {
    const toward = ramp.sign > 0 ? '◀' : '▶'
    if (p.flight > 0 && p.s < ramp.entry + 19 && p.jumpLine)
      return toward + ' ' + say('К КОЛЬЦУ', 'ZUM RING', 'TO RING')[lang]
    if (p.s >= ramp.entry + 20 && p.jumpLine) return say('В ПОЛЁТЕ', 'IN DER LUFT', 'AIRBORNE')[lang]
    if (p.s < ramp.entry - 18) return say('РУЛИ ДО ОТРЫВА', 'VORHER LENKEN', 'STEER BEFORE LIFT')[lang]
  }
  return ''
}
function call(c: Ctx, lang: Lang, p: Driver, race: Race, w: number) {
  const active = p.call && p.call.until >= race.t ? p.call.type : undefined
  const n: keyof typeof notices | undefined = p.lock
    ? p.key & A
      ? 'letgo'
      : 'burn'
    : p.hit > 18
    ? 'crash'
    : p.heat >= 82 && p.boost
    ? 'letgo'
    : active ??
      (p.flash && (p.event === 'charge' || p.event === 'close')
        ? p.event
        : p.draft
        ? 'tow'
        : p.key & B
        ? 'brake'
        : undefined)
  const coast = seaCall(p, race, lang)
  // Brief brushes need no warning. Show the direction to steer while
  // the driver is still holding the wheel against the guardrail.
  const rail =
    p.rail && (p.pressure ?? 0) >= 10 && !p.lock && !p.hit
      ? '↓ + ' + (p.x > 0 ? '←' : '→') + '  ' + say('К ЦЕНТРУ', 'ZUR MITTE', 'TO CENTRE')[lang]
      : ''
  const special = rail || sprintCue(race, p, lang) || coast
  const turn =
    !special && !p.lock && !p.hit && n !== 'letgo' && active !== 'ring' && active !== 'jump' ? turnCue(p, lang) : ''
  const note =
    special ||
    turn ||
    (p.ventUntil > race.t && !p.hit && !p.lock
      ? { ru: 'ПАРОВОЙ РЫВОК', de: 'DAMPFSCHUB', en: 'STEAM BOOST' }[lang]
      : n
      ? notices[n][lang]
      : '')
  if (!note && !p.chain) return
  const shade =
    p.hit || p.lock || (p.water ?? 0) > 0.65
      ? pink
      : rail || (p.drift && p.drift < releaseAt) || n === 'ring'
      ? gold
      : ice
  const label =
    note +
    (special || turn
      ? ''
      : n === 'ring'
      ? ' ×' + p.rings
      : p.chain > 1 && n === 'charge'
      ? ' ×' + p.chain
      : !note && p.chain > 1
      ? '×' + p.chain
      : '')
  if (!label || label === '×1') return
  const narrow = w < 335
  const width = clamp(label.length * 7 + 21, 42, narrow ? 125 : 164)
  const u = w / 2 - width / 2,
    v = w < 425 ? 105 : 324
  plate(c, u, v, width, 16, ink + 'ce')
  line(c, shade, 1.3, u + 1, v + 16, u + width - 4, v + 16)
  write(c, label, w / 2, v + 8.8, narrow ? 9 : 10.5, shade, 'center', width - 9)
  if (coast && p.towing && !p.hit) line(c, gold, 2.4, u + 1, v + 16, u + 1 + (width - 5) * p.towing, v + 16)
  else if (turn && (p.drift || p.settle)) {
    const filled = p.settle ? p.settle / settleTicks : Math.min(p.drift / releaseAt, 1)
    line(c, shade, 2.7, u + 1, v + 16, u + 1 + (width - 5) * filled, v + 16)
  }
}
const carLabel = say('АВТО', 'AUTO', 'CAR')
const pathLabel = say('ИНЕРЦИЯ', 'TRÄGHEIT', 'INERTIA')

function needleLegend(c: Ctx, lang: Lang, w: number, compact: boolean) {
  const y = compact ? 55 : 45
  const x = w - 135
  plate(c, x, y, 127, 18, ink + 'dc')
  pointer(c, x + 10, y + 5, false)
  write(c, carLabel[lang], x + 18, y + 9.5, 10, paper, 'left', 31)
  pointer(c, x + 55, y + 9, true)
  write(c, pathLabel[lang], x + 62, y + 9.5, 10, gold, 'left', 61)
}
function nav(c: Ctx, lang: Lang, p: Driver, race: Race, w: number) {
  const fork = forkNear(p.s)
  const approach = fork ? fork.entry - p.s : Infinity
  const next = nextGate(race, p.s)
  const gap = next ? next.s - p.s : Infinity
  const almost = (approach < gap && approach > 0) || (approach === gap && gap < Infinity)
  const airborne = fork && p.jumpLine && -approach < target
  const compact = w < 460
  const width = compact && (w < 306 || race.relay) ? 75 : 115
  const left = w - width - 14
  const center = left + width / 2
  const px = (a: number) => center + a * width * 0.47
  const lane = width * 0.136
  const surge = race.breakwater && swells.find((s) => s.start <= p.s + 134 && s.end >= p.s)
  const edge = surge ? surfAt(Math.max(surge.start, p.s)) : undefined
  const toFoam = surge ? Math.max(0, surge.start - p.s) : Infinity
  const ahead = almost ? approach : airborne ? approach + target : Math.min(gap, toFoam)
  if (ahead > 138 || ahead < 0) return
  const y = compact ? 13 : 14
  plate(c, left - 6, y - 5, width + 12, 32)
  for (let j = -1; j < 2; j++) {
    const mid = px(0.64 * j)
    plate(c, mid - lane, y, 2 * lane, 12, '#45405c', 1)
  }
  if (edge && surge && !airborne && !almost && toFoam <= gap) {
    const x = px(edge.side * edge.line)
    const r = width * 0.47 * 0.19
    plate(c, x - r, y, r * 2, 12, '#0eb9ca', 1)
    for (let i = 0; i < 5; i++) {
      const a = x - r * 0.8 + r * 0.4 * i
      line(c, paper, 1.3, a - r * 0.2, y + 5 + (i % 2) * 2, a, y + 7 + (i % 2) * 2, a + r * 0.2, y + 5 + (i % 2) * 2)
    }
    const wash = px(edge.side * edge.foam),
      end = px(edge.side)
    plate(c, Math.min(wash, end), y, Math.abs(wash - end), 12, '#281b60', 0)
  }
  const cue = (x: number, tint: string) => {
    const u = px(x)
    line(c, tint, 2.1, u - lane * 0.71, y + 9, u, y + 3, u + lane * 0.71, y + 9)
  }
  if (airborne) {
    const u = px(-fork.sign * centre)
    c.beginPath()
    c.arc(u, y + 6, 5.3, 0, Math.PI * 2)
    c.strokeStyle = gold
    c.lineWidth = 2
    c.stroke()
    const arrow = p.x + fork.sign * centre
    if (Math.abs(arrow) > 0.285 && (!race.breakwater || approach > -20))
      write(c, arrow > 0 ? '◀' : '▶', px(Math.sign(arrow) * 0.64), y + 5.9, 10, gold, 'center')
  } else {
    for (const g of race.gates)
      if (g.s === next?.s && gap <= 138) {
        const x = px(g.x)
        if (g.type === 'block') {
          poly(c, pink, x - lane, y + 3, x + lane, y + 3, x + lane, y + 9, x - lane, y + 9)
          for (let j = -1; j <= 1; j++)
            line(c, paper, 1.2, x + lane * j * 0.55 - 1, y + 8, x + lane * j * 0.55 + 1, y + 4)
        } else cue(g.x, almost ? gold : ice)
      }
    if (fork && almost) {
      const x = px(-fork.sign * 0.64)
      for (let j = 0; j < 2; j++) line(c, ice, 1.6, x - lane * 0.8, y + 5 + j * 3, x + lane * 0.8, y + 5 + j * 3)
      const leftText = lang === 'ru' ? 'ВОДА' : lang === 'de' ? 'KÜHL' : 'COOL'
      const rightText = lang === 'ru' ? 'ПРЫЖОК' : lang === 'de' ? 'RAMPE' : 'RAMP'
      const direction = Math.sign(fork.sign) * width * 0.295
      const row = race.relay && w < 306 ? 92 : compact && !race.relay ? 55 : y + 28
      plate(c, left - 6, row, width + 12, 13)
      write(c, leftText, center - direction, row + 7, 9, ice, 'center', width * 0.42)
      write(c, rightText, center + direction, row + 7, 9, gold, 'center', width * 0.45)
    }
  }
  approachNeedle(c, p, px, y + 12)
  // Explain the markers at the first gantry only. Leave room for the
  // radio card and keep the three-way split and relay clear of labels.
  const legend = !race.relay && w >= 306 && next === race.gates[0]
  if (legend) needleLegend(c, lang, w, compact)
  line(c, '#635b7b', 1.4, left, y + 23, left + width, y + 23)
  line(c, ahead < 38 ? gold : ice, 1.85, left, y + 23, left + width * (1 - ahead / 138), y + 23)
  if (!race.relay && (!compact || w >= 315) && ahead > 12) {
    write(c, Math.round(ahead) + (lang === 'ru' ? ' м' : ' m'), left - 12, y + 6, 10, paper, 'right', 50, true)
  }
  if (!almost && !airborne && !surge && w >= 306 && (!race.relay || w >= 490)) {
    const turn = bendAt(race, p.s + 33)
    if (Math.abs(turn) > 0.0005 && !p.drift && !p.settle && !p.jumpLine && !p.lock && !p.hit && !banked(p, turn)) {
      const right = turn > 0
      const end = !compact && legend ? w - 142 : w
      const row = compact ? (legend ? 77 : 55) : 46
      plate(c, end - 68, row, 57, 15, ink + 'ca')
      write(c, right ? 'B  ▶▶' : '◀◀  B', end - 40, row + 8, 10, gold, 'center')
    }
  }
}
function order(c: Ctx, lang: Lang, p: Driver, race: Race, w: number, trace?: Mirage) {
  const compact = w < 460
  const color = paint(p)
  write(c, String(p.place), 12, 24, compact ? 24 : 29)
  write(c, '/ ' + String(race.cars.length), compact ? 33 : 39, 29, compact ? 10 : 13, '#cfc6de')
  write(c, 'P' + (p.id + 1), compact ? 43 : 53, 14, 10, color, 'center')
  const x = compact ? 13 : 81,
    y = compact ? 48 : 27
  const full = compact ? w - 26 : w - 286
  const limit = x + full
  const px = (s: number) => x + full * clamp(s / race.finish, 0, 1)
  line(c, '#e6e2fc7a', 1.4, x, y, limit, y)
  line(c, color, 1.8, x, y, px(p.s), y)
  for (const f of forks) {
    const b = px(f.entry)
    poly(c, gold, b - 3, y, b, y - 3, b + 3, y, b, y + 3)
  }
  if (trace) {
    const pos = px(trace.s)
    line(c, ice, 2, pos, y - 5, pos, y + 4)
  }
  for (const o of race.cars) {
    if (o === p) continue
    const u = px(o.s)
    line(c, paint(o), 2.65, u, y - 3, u, y + 3)
  }
  const cursor = px(p.s)
  poly(c, paper, cursor - 3.5, y - 5.3, cursor + 5, y, cursor - 3.5, y + 5.3)
  const time = stamp(race.t)
  if (compact) write(c, time, 57, 26, 10, paper, 'left', 54, true)
  else {
    write(c, time, x, 13, 11.4, paper, 'left', 74, true)
    const remain = Math.max(0, Math.ceil(race.finish - p.s))
    write(c, remain + (lang === 'ru' ? ' м' : ' m'), limit, 13, 11, paper, 'right', 56, true)
    if (trace && race.t > 21)
      write(
        c,
        (trace.delta > 0 ? '+' : '') + trace.delta.toFixed(2),
        x + full * 0.5,
        14,
        12,
        trace.delta < 0 ? ice : gold,
        'center',
        65,
        true
      )
  }
  // The closest rear quarter on each side gets a mirror. Leave the
  // centreline clear even on a phone. The white tip means alongside.
  if (race.t < 35) return
  for (const dir of [-1, 1]) {
    let closest: Driver | undefined,
      gap = 16
    for (const o of race.cars) {
      const d = p.s - o.s
      if (
        o.arrived !== undefined ||
        d < -1 ||
        d >= gap ||
        (o.x - p.x) * dir < 0.12 ||
        Math.abs(o.flight - p.flight) > 2
      )
        continue
      closest = o
      gap = d
    }
    if (!closest) continue
    const u = dir < 0 ? 5 : w - 5,
      v = 212 + gap * 2.4
    const shade = paint(closest)
    line(c, ink + 'e6', 7, u - dir * 6, v - 10, u, v, u - dir * 6, v + 10)
    line(c, shade, 3.2, u - dir * 6, v - 10, u, v, u - dir * 6, v + 10)
    if (gap < 5) line(c, paper, 2, u - dir * 3, v - 5, u, v, u - dir * 3, v + 5)
  }
}
export function dashboard(c: Ctx, race: Race, views: Driver[], lang: Lang, countdown: number, trace?: Mirage) {
  c.save()
  const tint = c.createLinearGradient(0, 0, 0, 360)
  tint.addColorStop(0, ink + 'be')
  tint.addColorStop(0.21, ink + '00')
  tint.addColorStop(0.77, ink + '00')
  tint.addColorStop(1, ink + 'e3')
  c.fillStyle = tint
  const tot = (c.canvas.width * 360) / c.canvas.height
  c.fillRect(0, 0, tot, 360)
  for (const [j, p] of views.entries()) {
    const x = Math.floor((j * tot) / views.length),
      w = Math.floor(((j + 1) * tot) / views.length) - x
    c.save()
    c.translate(x, 0)
    if (j) line(c, ink, 2, 0, 0, 0, 360)
    c.shadowColor = '#08041f'
    c.shadowBlur = 0
    c.shadowOffsetY = 0
    if (countdown > 0) {
      const n = Math.ceil(countdown / 40)
      const w0 = Math.min(w - 25, 202)
      plate(c, w / 2 - w0 / 2, 24, w0, 29)
      for (let i = 0; i < 3; i++) {
        const u = w / 2 + (i - 1) * 25
        c.beginPath()
        c.arc(u, 38, 7.8, 0, Math.PI * 2)
        c.fillStyle = 3 - n >= i ? pink : '#493247'
        c.shadowColor = pink
        c.shadowBlur = 3 - n >= i ? 14 : 0
        c.fill()
      }
      c.shadowBlur = 2
      c.shadowColor = ink
      write(c, 'P' + (p.id + 1) + '   /   ' + String(n), w / 2, 71, 16, paint(p), 'center')
      if (w > 360)
        write(
          c,
          lang === 'ru' ? 'ШОССЕ НА ЗАКАТ' : lang === 'de' ? 'ABENDROT' : 'SUNSET FREEWAY',
          w / 2,
          325,
          21,
          paper,
          'center'
        )
    } else {
      if (race.relay) {
        const vehicle = race.relay.camera(race, p)
        relayBoard(c, race, p, lang, w, 360)
        if (!race.relay.end?.closing) {
          nav(c, lang, vehicle, race, w)
          if (w >= 335) call(c, lang, vehicle, race, w)
          tach(c, w, vehicle, lang)
        }
      } else if (!scoreboard(c, race, p, lang, w, 360)) {
        order(c, lang, p, race, w, trace)
        nav(c, lang, p, race, w)
        call(c, lang, p, race, w)
        tach(c, w, p, lang)
        racingCall(c, race, p, lang, w, 360)
      }
    }
    c.restore()
  }
  c.restore()
}
