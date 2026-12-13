import { A, type Lang } from './engine'
import { type Ctx, disk, gateStrip, line, panel, playerColors, poly } from './race-art'
import { acceptRange, catchRange, jamDuration, quietDuration, towers } from './relay-race'
import type { Driver, Race } from './races'

const cream = '#fff8e4',
  teal = '#59ffea',
  amber = '#ffcf70',
  red = '#ff6289',
  ink = '#0b0922ee',
  mid = '#34234d'
const tr = (a: string, b: string, c: string) => ({ ru: a, de: b, en: c })
const labels = {
  draft: tr('ПАРНЫЙ ОБГОН +7', 'TEAMMANÖVER +7', 'TEAM PASS +7'),
  sign: tr('ПИЛОТ В ЭФИРЕ', 'FAHRER VERBUNDEN', 'RIDER ON AIR'),
  transfer: tr('ЛЕНТА У', 'BAND BEI', 'TAPE WITH'),
  shunt: tr('ПАС · ТУРБО', 'PASS · TURBO', 'PASS · BOOST'),
  save: tr('ЩИТ СПАС', 'SCHILD HÄLT', 'SHIELD SAVE'),
  guard: tr('ПОСТАВИЛ ЩИТ', 'GIBT SCHUTZ', 'SHIELD UP'),
  scratch: tr('ЕЩЁ УДАР И ПОТЕРЯ', 'NOCH EIN TREFFER!', 'ONE HIT LEFT'),
  loaded: tr('ДОВЕЗИ ЛЕНТУ', 'BAND INS ZIEL', 'DELIVER TAPE'),
  patch: tr('ЛЕНТА ЦЕЛА', 'BAND INTAKT', 'TAPE REPAIRED'),
  caught: tr('ПОДХВАТИЛ', 'GEFANGEN', 'RECOVERED'),
  debt: tr('07 УСКОРЯЕТСЯ', '07 BESCHLEUNIGT', '07 SPEEDS UP'),
  quiet: tr('ПОМЕХИ ПРОШЛИ', 'STÖRUNG VORBEI', 'SIGNAL CLEAR'),
  remote: tr('БУСТ С ВЫШКИ', 'TURM-TURBO', 'TOWER BOOST'),
  standby: tr('↑ ЗАБРАТЬ У', '↑ ÜBERNEHMEN VON', '↑ TAKE FROM'),
  drop: tr('ПОТЕРЯ', 'VERLOREN', 'TAPE LOST'),
  strike: tr('ПОМЕХИ', 'STÖRUNG', 'JAMMED'),
  send: tr('↑ ПЕРЕДАЙ', '↑ ABGEBEN', '↑ PASS'),
  take: tr('↑ ПРИМИ', '↑ ANNEHMEN', '↑ ACCEPT'),
  kit: tr('↑ ВЗЯТЬ', '↑ FANGEN', '↑ CATCH'),
  waiting: tr('ЖДЁМ', 'WARTE AUF', 'WAIT FOR'),
  linked: tr('ВМЕСТЕ', 'PAAR', 'PAIRED'),
  clear: tr('НЕ ЖМИ A', 'A LOSLASSEN', 'RELEASE A'),
  no: tr('ПЕРЕГРЕВ', 'ÜBERHITZT', 'OVERHEAT'),
  jam: tr('↑ ПАС ИЛИ БЕЗ A', '↑ PASS ODER A LOS', '↑ PASS OR LIFT A'),
  hide: tr('ЩИТ ДЕРЖИТ', 'GESCHÜTZT', 'SHIELD READY'),
  light: tr('БЕРИ ЗАРЯД', 'LADUNG HOLEN', 'GET CHARGE'),
  jump: tr('НА ЗЕМЛЕ', 'AM BODEN', 'ON GROUND'),
  closer: tr('БЛИЖЕ', 'NÄHER', 'CLOSER'),
  recover: tr('ДОГОНИ', 'AUFHOLEN', 'CATCH UP'),
  hold: tr('НЕ ЖМИ A', 'A LOSLASSEN', 'LIFT A'),
  lead: tr('РЯДОМ С', 'NAH AN', 'STAY BY'),
  defend: tr('ЗАЩИТА', 'BLOCK', 'GUARD'),
  side: tr('РЕЛЬС → ЩИТ', 'SCHIENE → SCHILD', 'RAIL → SHIELD'),
  top: tr('БУИ → ЩИТ', 'BOJEN → SCHILD', 'BUOYS → SHIELD'),
  drive: tr('КОЛЬЦО → ЩИТ', 'RING → SCHILD', 'RING → SHIELD'),
  sendBoost: tr('↑ БУСТ ДЛЯ', '↑ TURBO FÜR', '↑ BOOST'),
  watching: tr('ВЫШКА', 'TURM', 'TOWER'),
  blocked: tr('ПОТЕРЯ ЛЕНТЫ', 'BAND IN GEFAHR', 'TAPE IN DANGER'),
  finish: tr('ФИНИШ', 'ZIEL', 'FINISH'),
  catch: tr('ПОДБОР', 'ABFANGEN', 'CATCH'),
  heat: tr('ОТПУСТИ A', 'A LOSLASSEN', 'RELEASE A'),

  crash: tr('УДАР', 'UNFALL', 'CRASH'),
}
const pct = (v: number) => Math.max(0, Math.min(1, v))
function text(
  c: Ctx,
  s: string,
  x: number,
  y: number,
  n: number,
  color: string,
  max = 300,
  align: CanvasTextAlign = 'left'
) {
  c.font = n + 'px "Russo One",sans-serif'
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillStyle = color
  c.fillText(s, x, y, max)
}
export function tapeIcon(c: Ctx, x: number, y: number, t: number, scale: number, color = amber) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  panel(c, -12, -8, 24, 16, '#090819')
  panel(c, -11, -7, 22, 14, color)
  panel(c, -10, -6, 20, 10, '#311739')
  panel(c, -8, -1, 16, 2, color)
  for (const d of [-1, 1]) {
    disk(c, d * 5, -1, 3.8, cream)
    disk(c, d * 5, -1, 1.9, '#171932')
    line(c, mid, 0.9, d * 5, -1, d * 5 + Math.cos(t * 0.17) * 3, -1 + Math.sin(t * 0.17) * 3)
  }
  poly(c, mid, -8, 7, -6, 4, 6, 4, 8, 7)
  panel(c, -3, 5, 6, 1, color)
  c.restore()
}
function badge(c: Ctx, x: number, y: number, col: string, tone: string) {
  poly(c, col, x - 6, y - 5, x, y - 7, x + 6, y - 5, x + 5, y + 2, x, y + 7, x - 5, y + 2)
  line(c, tone, 1.5, x - 3, y - 1, x, y + 2, x + 3, y - 3)
}

type Cue = { msg: string; color: string; timer?: number; meter?: number }
function advice(r: Race, p: Driver, lang: Lang): Cue {
  const q = r.relay!,
    a = r.cars[q.owner],
    owner = p === a,
    s = q.crew[p.id],
    s0 = q.crew[q.owner]
  const pilot = (i: number) => 'P' + (i + 1)
  const m = (n: number) => Math.round(n) + (lang === 'ru' ? ' м' : ' m')
  const txt = (key: keyof typeof labels) => labels[key][lang]
  const say = (msg: string, color = cream, timer?: number, meter?: number) => ({ msg, color, timer, meter })
  if (s.docked) return say((s.used ? txt('watching') : txt('sendBoost')) + ' ' + pilot(q.owner), s.used ? cream : teal)
  const f = q.free
  if (f) {
    const gap = f.s - p.s
    const unsafe = Math.abs(gap) > catchRange
    const forced = f.from === p.id && f.life > 148
    const motion = gap > 0 ? txt('recover') : txt('hold')
    const action = unsafe
      ? motion
      : forced
      ? txt('waiting')
      : !q.up(r, p)
      ? txt('jump')
      : s.request
      ? txt('catch')
      : txt('kit')
    return say(action + ' ' + (gap >= 0 ? '+' : '') + m(gap), unsafe || forced ? red : amber, f.life, f.life / 228)
  }
  const jam = q.jam
  const other = q.link === p.id ? q.owner : owner ? q.link : -1
  if (jam && q.guard < 0 && owner && jam.left < 92)
    return say('07  ' + txt('clear'), jam.quiet >= quietDuration ? teal : red, jam.left, jam.left / jamDuration)
  if (other >= 0) {
    const partner = r.cars[other]
    const dy = partner.s - p.s
    const ground = p.jump || p.jumpLine || (r.mode === 'side' && p.branch!.lane >= 0)
    const lane = r.mode !== 'side' && Math.abs(partner.x - p.x) > 1.05
    const cue = ground
      ? txt('jump')
      : lane
      ? txt('closer') + (partner.x > p.x ? ' →' : ' ←')
      : Math.abs(dy) > acceptRange
      ? dy > 0
        ? txt('recover')
        : txt('hold')
      : txt('linked')
    return say(
      cue + ' ' + pilot(other) + ' ' + m(Math.abs(dy)),
      jam ? amber : teal,
      jam?.left ?? q.window,
      jam ? jam.left / jamDuration : q.window / 250
    )
  }
  if (q.link >= 0)
    return say(
      pilot(q.owner) +
        ' → ' +
        pilot(q.link) +
        '   ·   ' +
        txt(r.mode === 'side' ? 'side' : r.mode === 'top' ? 'top' : 'drive'),
      teal
    )
  if (jam) {
    const armed = q.guard >= 0
    const msg = armed
      ? txt('hide')
      : owner
      ? jam.left > 86
        ? txt('jam')
        : txt('clear')
      : txt('take') + ' ' + pilot(q.owner)
    const color = armed || jam.quiet >= quietDuration ? teal : jam.left > 94 ? amber : red
    return say('07  ' + msg, color, jam.left, jam.left / jamDuration)
  }
  if (p.lock) return say(p.key & A ? txt('heat') : txt('no'), red)
  if (p.heat > 76 && p.boost) return say(txt('heat'), red)
  const id = q.crew.findIndex((v, i) => i !== q.owner && v.request > 0)
  if (s.request) return say(txt('waiting') + ' ' + (owner ? '↑' : pilot(q.owner)), teal, s.request, s.request / 173)
  if (owner && id >= 0) return say(txt('send') + ' ' + pilot(id), amber, q.crew[id].request)
  if (!owner && s0.request) return say(txt('take') + ' ' + pilot(q.owner), amber, s0.request)
  if (!owner && q.crew.length === 3 && s0.idle >= 300) return say(txt('standby') + ' ' + pilot(q.owner), amber)
  if (q.call && q.call.tag !== 'standby') {
    const k = q.call.tag
    const named = k === 'transfer' || k === 'guard' || k === 'caught' || k === 'sign' || k === 'save'
    const tint = k === 'scratch' || k === 'debt' ? red : k === 'transfer' || k === 'sign' ? amber : teal
    const mark = named ? ' ' + pilot(q.call.id) : ''
    return say(txt(k) + mark, tint)
  }
  if (p.hit > 22) return say(txt('crash'), red)
  if (owner && s.stamps < 2) return say(txt('light') + '  ' + s.stamps + '/2', teal)
  if (s0.stamps === 2 && !q.valid) {
    if (q.secure) return say(txt('linked') + ' ' + pilot(q.owner), teal, q.secure)
    if (!q.up(r, p)) return say(txt('jump'), amber)
    const next = q.crew.findIndex((v, i) => i !== q.owner && v.stamps < 2 && !v.docked)
    return say((owner ? txt('send') : txt('take')) + ' ' + (owner && next >= 0 ? pilot(next) : pilot(q.owner)), amber)
  }
  if (q.crack && owner) return say(txt('blocked'), red)
  if (owner) return say(txt('finish') + ' ' + m(r.finish - a.s), amber)
  if (!q.valid) return say(txt('lead') + ' ' + pilot(q.owner) + ' · ' + m(Math.abs(p.s - a.s)), teal)
  if (q.guard < 0) return say(txt(r.mode === 'side' ? 'side' : r.mode === 'top' ? 'top' : 'drive'), teal)
  return say(txt('hide') + ' · ' + pilot(q.owner), teal)
}
function crew(c: Ctx, r: Race, p: Driver, x: number, y: number) {
  const q = r.relay!
  for (let i = 0; i < q.crew.length; i++) {
    const s = q.crew[i],
      col = playerColors[i]
    const u = x + 34 * i
    panel(c, u, y, 31, 20, ink)
    if (i === p.id) panel(c, u, y, 31, 2, col)
    text(c, 'P' + (i + 1), u + 1.5, y + 11, 12, col, 16)
    for (let n = 0; n < 2; n++) {
      const b = s.stamps > n
      const x = u + 19 + n * 6
      panel(c, x, y + 6, 4, 9, b ? teal : '#735c90')
      if (b) panel(c, x, y + 6, 4, 2, cream)
    }
    if (s.request || q.link === i || (q.link >= 0 && q.owner === i)) panel(c, u, y + 18, 31, 2, amber)
  }
}
function message(c: Ctx, r: Race, p: Driver, lang: Lang, x: number, y: number, w: number, h: number) {
  const a = advice(r, p, lang)
  panel(c, x, y, w, h, ink)
  const timer = a.timer ? 30 : 0
  const font = h >= 23 ? 15 : 13.5
  text(c, a.msg, x + (w - timer) / 2, y + h * 0.51, font, a.color, w - timer - 12, 'center')
  if (a.timer) text(c, (a.timer / 60).toFixed(1), x + w - 5, y + h * 0.51, font, a.color, 28, 'right')
  if (a.meter != null) panel(c, x, y + h - 2, w * pct(a.meter), 2, a.color)
  else panel(c, x, y, 2, h, a.color)
}
function route(c: Ctx, r: Race, p: Driver, lang: Lang, x: number, y: number, w: number) {
  const q = r.relay!
  const owner = r.cars[q.owner]
  const tape = q.free?.s ?? owner.s
  const gap = Math.round(tape - q.train)
  const color = gap < 0 ? red : cream
  const span = w - 104
  panel(c, x, y, w, 16, ink)
  const cursor = (s: number) => x + 5 + span * pct(s / r.finish)
  const yy = y + 9
  panel(c, x + 5, y + 8, span, 2, '#674a82')
  panel(c, x + 5, y + 8, span * pct(tape / r.finish), 2, q.free ? red : amber)
  for (const [i, s] of towers.entries()) {
    const u = cursor(r.finish * s)
    const tone = i >= q.tower ? red : mid
    poly(c, tone, u - 3, yy, u, yy - 5, u + 3, yy, u, yy + 5)
  }
  for (let i = 0; i < q.crew.length; i++) {
    const u = cursor(r.cars[i].s)
    panel(c, u - 1.5, y + 1, 3, i === p.id ? 10 : 6, playerColors[i])
  }
  const a = cursor(tape),
    b = cursor(q.train)
  poly(c, amber, a - 4, y + 2, a + 4, y + 2, a, yy)
  poly(c, red, b - 4, y + 15, b + 4, y + 15, b, yy)
  // The train and tape have different silhouettes even with no colour.
  const rail = x + w - 89
  panel(c, rail, y + 1, 36, 14, red)
  panel(c, rail + 3, y + 3, 11, 8, ink)
  panel(c, rail + 4, y + 4, 9, 3, red)
  panel(c, rail + 5, y + 8, 2, 2, cream)
  panel(c, rail + 10, y + 8, 2, 2, cream)
  line(c, ink, 1.3, rail + 3, y + 14, rail + 6, y + 11, rail + 11, y + 11, rail + 14, y + 14)
  text(c, '07', rail + 25, yy, 12, ink, 18, 'center')
  text(c, (gap >= 0 ? '+' : '') + gap + (lang === 'ru' ? ' м' : ' m'), x + w - 3, yy, 12, color, 48, 'right')
}
export function relayBoard(c: Ctx, r: Race, p: Driver, lang: Lang, w: number, h: number) {
  const q = r.relay!,
    wide = w >= 490,
    stack = w < 306,
    side = r.mode === 'side'
  const narrowNav = w < 460
  const x = 5,
    y = 5
  c.save()
  panel(c, x, y, 100, 23, ink)
  panel(c, x, y, 28, 23, playerColors[p.id])
  text(c, 'P' + (p.id + 1), x + 14, y + 12, 14, ink, 25, 'center')
  tapeIcon(c, x + 44, y + 12, r.t, 0.94, q.free || q.crack ? red : amber)
  text(c, q.free ? '!' : 'P' + (q.owner + 1), x + 60, y + 12, 13, q.free ? red : amber)
  if (q.guard >= 0) badge(c, x + 90, y + 12, teal, ink)
  else if (q.crack) text(c, '!', x + 90, y + 12, 16, red, 9, 'center')
  const pilots = q.crew.length * 34
  crew(c, r, p, stack ? x : x + 103, stack ? y + 24 : y + 1)
  if (wide) {
    const start = x + 104 + pilots
    const span = w - start - 140
    message(c, r, p, lang, start, y, span, 23)
    if (side && h < 190) route(c, r, p, lang, 307, h - 19, w - 312)
    else route(c, r, p, lang, x, y + 26, w - 146)
  } else {
    route(c, r, p, lang, x, stack ? y + 46 : y + 25, stack ? w - 10 : w - (narrowNav ? 109 : 154))
    message(c, r, p, lang, x, stack ? y + 64 : y + 50, w - 10, 21)
  }
  c.restore()
}
export function relayRaster(c: Ctx, r: Race, p: Driver, lang: Lang, w: number, h: number, speed: number) {
  const q = r.relay!
  const view = q.camera(r, p)
  const compact = w < 490 || h < 190
  const mini = h < 190
  const tone = playerColors[p.id]
  c.save()
  if (view.hit > 22 || view.lock > 82) {
    panel(c, 0, h - 4, w, 4, red)
    panel(c, 0, 0, w, 3, red)
  }
  const tip = gateStrip(c, lang, r, view, w, h, 5, compact, (s, x, y, n, col) => text(c, s, x, y, n, String(col)))
  relayBoard(c, r, p, lang, w, h)
  const y = h - (mini ? 21 : 34)
  const bar = mini ? 79 : w < 260 ? 87 : 113
  panel(c, 3, y, bar + 50, mini ? 19 : 28, ink)
  text(c, String(Math.round(view.v * speed)), 9, y + (mini ? 10 : 15), mini ? 12 : 17, cream, 34)
  const x = 47
  for (let j = 0; j < 12; j++)
    panel(
      c,
      x + (j * bar) / 12,
      y + (mini ? 4 : 6),
      bar / 12 - 2,
      mini ? 6 : 9,
      view.charge > (j * 100) / 12 ? tone : mid
    )
  panel(c, x, y + (mini ? 12 : 18), bar - 2, 3, mid)
  panel(c, x, y + (mini ? 12 : 18), ((bar - 2) * view.heat) / 100, 3, view.lock || view.heat > 75 ? red : amber)
  const b = view.branch
  const cue =
    tip ||
    (b?.warning
      ? (r.mode === 'side' ? '↓' : 'B') + ' ' + labels.defend[lang]
      : view.draft
      ? '◀◀'
      : view.chain > 1
      ? '× ' + view.chain
      : '')
  if (cue) {
    const left = bar + 56
    const span = Math.min(mini ? 300 - left : w - left - 4, 149)
    panel(c, left, y, span, mini ? 19 : 28, ink)
    text(c, cue, left + span / 2, y + (mini ? 10 : 15), mini ? 12 : 13, amber, span - 6, 'center')
  }
  c.restore()
}
