import { suspension, ferry, harrier, hook } from './shoot-art-rescue'
import { entrance, collapse } from './shoot-art-raid'
import { reducedMotion } from './shoot-art-light'
import { type Lang } from './engine'
import { box, path, text, blue, gold, white, rose, dark, clamp, words, type Ctx } from './street-art'
import { trim } from './street-sprites'
import { docks, fares, hunterCount, inZone, type Escort, type Pos } from './shoot-escort'

const mint = '#7fffb0'
function ring(c: Ctx, p: Pos, r: number, k: number, hue: string, w = 2) {
  if (k <= 0) return
  c.beginPath()
  c.arc(Math.round(p.x), Math.round(p.y), r, -Math.PI / 2, Math.PI * (2 * Math.min(1, k) - 0.5))
  c.strokeStyle = hue
  c.lineWidth = w
  c.stroke()
}
function zone(c: Ctx, p: Pos, x: number, y: number, tint: string, lit: boolean) {
  const u = Math.round(p.x) - x,
    v = Math.round(p.y) - y
  box(c, tint + (lit ? '23' : '0f'), u, v, 2 * x, 2 * y)
  c.save()
  c.setLineDash([5, 6])
  c.lineWidth = 1
  c.strokeStyle = tint + (lit ? 'bd' : '70')
  c.strokeRect(u + 0.5, v + 0.5, 2 * x - 1, 2 * y - 1)
  c.restore()
  for (const a of [-1, 1])
    for (const b of [-1, 1]) {
      box(c, tint, u + x + a * (x - 5) - 5, v + y + b * (y - 1) - 1, 10, 2)
      box(c, tint, u + x + a * (x - 1) - 1, v + y + b * (y - 5) - 5, 2, 10)
    }
}
function hose(c: Ctx, from: Pos, to: Pos, hue: string, t: number) {
  c.save()
  c.setLineDash([3, 5])
  c.lineDashOffset = -t * 0.8
  c.beginPath()
  c.moveTo(from.x, from.y)
  c.lineTo(to.x, to.y)
  c.strokeStyle = hue
  c.lineWidth = 2
  c.stroke()
  c.restore()
}
function cross(c: Ctx, x: number, y: number, hue: string) {
  box(c, hue, x - 2, y - 7, 4, 14)
  box(c, hue, x - 7, y - 2, 14, 4)
}

function deck(c: Ctx, e: Escort) {
  const car = e.car
  if (!car) return
  const x = Math.floor(car.x),
    y = car.y + 25
  c.save()
  c.translate(x, y)
  suspension(
    c,
    car.id,
    e.time,
    e.team.some((t) => t.deck >= 0)
  )
  c.restore()
}

// Dock signs sit on the two banks, below the radio portrait. The same
// board stays lit with the actual fee as the chosen barge takes damage.
function contract(c: Ctx, e: Escort, lang: Lang, kind: keyof typeof fares) {
  const freight = kind === 'jet'
  const x = freight ? 572 : 68
  const dir = freight ? -1 : 1
  const tint = freight ? gold : mint
  const hp = e.barge?.hp ?? 2
  const label = freight ? words(lang, 'ЗАЛП ×3', 'SALVE ×3', 'SPREAD ×3') : words(lang, 'РЕМОНТ', 'REPARATUR', 'REPAIR')
  const threat = hunterCount(kind, e.section)
  const caption = e.barge
    ? words(lang, 'КОРПУС', 'RUMPF', 'HULL')
    : words(lang, threat + (threat < 5 ? ' ВРАГА' : ' ВРАГОВ'), threat + ' JÄGER', threat + ' HUNTERS')
  c.save()
  c.translate(x, 246)
  c.scale(dir, 1)
  path(c, dark, -61, -40, 51, -40, 61, -30, 61, 30, 51, 40, -61, 40)
  path(c, tint, -58, -37, 49, -37, 56, -30, -58, -30)
  if (!e.barge) path(c, tint, 65, -10, 78, 0, 65, 10, 68, 0)
  c.restore()
  text(c, label, x, 226, tint, 16)
  text(c, '+' + (fares[kind] * hp) / 2, x, 248, hp === 2 ? white : rose, 25)
  if (e.barge) {
    text(c, caption, x - 21, 272, white, 14)
    for (let i = 0; i < 2; i++) box(c, i < hp ? tint : '#652542', x + 11 + i * 21, 266, 17, 10)
  } else text(c, caption, x, 272, freight ? '#ff826d' : white, 16)
}
function choice(c: Ctx, e: Escort, lang: Lang) {
  if (e.enhanced && e.barge) contract(c, e, lang, e.barge.kind)
  if (!e.voting) return
  docks.forEach((q, i) => {
    const tint = i ? gold : mint
    const here = e.team.filter((s) => s.voteFor === i)
    const v = Math.max(0, ...here.map((s) => s.vote))
    zone(c, q, 32, 31, tint, v > 0)
    ring(c, q, 24, 1, dark, 6)
    ring(c, q, 24, 1 - (e.age - 22) / 147, tint)
    ring(c, q, 21, v / 10, white, 4)
    path(c, dark, q.x - 19, q.y, q.x, q.y - 19, q.x + 19, q.y, q.x, q.y + 19)
    if (i) text(c, '×3', q.x, q.y + 1, gold, 15)
    else cross(c, q.x, q.y, mint)
    if (e.enhanced) {
      contract(c, e, lang, i ? 'jet' : 'med')
      return
    }
    text(
      c,
      i ? words(lang, 'ЗАЛП', 'SALVE', 'SPREAD') : words(lang, 'РЕМОНТ', 'REPARATUR', 'REPAIR'),
      q.x,
      q.y - 42,
      tint,
      12
    )
  })
}
function convoy(c: Ctx, e: Escort) {
  const q = e.barge
  if (!q) return
  const tint = q.kind === 'med' ? mint : gold
  const nearby = e.crew.filter((p) => p.hp > 0 && (p.charge >= 24 || p.burst > 0) && inZone(p, q, 66, 79))
  zone(c, q, 66, 79, nearby.length ? blue : tint, !!nearby.length)
  for (const p of nearby) hose(c, p, q, blue, e.time)
  for (const h of e.hunters) hose(c, h, q, '#ff5779cd', e.time)
  barge(c, q, e.time)
  if (q.shield > 0) ring(c, q, 42 + (33 - q.shield) * 0.5, 1, blue, 2)
}

export function barge(c: Ctx, q: Pos & { kind: string; flash?: number; hp?: number; cell?: number }, time: number) {
  const x = Math.round(q.x),
    y = Math.round(q.y),
    tint = q.kind === 'med' ? mint : gold
  c.save()
  c.translate(x, y)
  ferry(c, q, time, tint)
  if (q.kind === 'med') cross(c, 0, -2, mint)
  else text(c, '×3', 0, -1, gold, 13)
  if (q.hp !== undefined) {
    box(c, dark, -13, -42, 26, 8)
    for (let i = 0; i < 2; i++) box(c, i < q.hp ? tint : '#7a3048', -11 + i * 12, -40, 10, 4)
  }
  c.restore()
}
function hunters(c: Ctx, e: Escort) {
  for (const p of e.hunters) {
    const x = Math.round(p.x),
      y = Math.round(p.y)
    c.save()
    c.translate(x, y)
    harrier(c, e.time, p.flash, p.hp, p.age)
    text(c, '!', 0, 0, white, 15)
    c.restore()
    ring(c, p, 21, (91 - p.age) / 91, p.age < 60 ? gold : rose)
  }
}
function cargo(c: Ctx, e: Escort, lang: Lang) {
  const q = e.supply
  if (!q) return
  const t = e.time
  if (e.rear) {
    const { x, y } = e.rear
    zone(c, e.rear, 37, 42, mint, false)
    for (const s of [-1, 1]) {
      box(c, dark, x + s * 29 - 4, y - 15, 9, 49)
      box(c, mint, x + s * 29 - 2, y - 12, 5, 42)
      box(c, white, x + s * 29 - 1, y - 6, 2, 12)
      path(c, mint, x + 24 * s, y - 1, x + 13 * s, y + 6, x + 24 * s, y + 13)
    }
    box(c, dark, x - 28, y + 28, 56, 8)
    box(c, mint, x - 23, y + 30, 46, 3)
    if (q.handoff) ring(c, e.rear, 25, q.handoff / 8, mint, 4)
    text(c, words(lang, 'ШЛЮЗ', 'LUKE', 'HATCH'), x, y - 27, mint)
  }
  if (q.carrier >= 0) hose(c, e.crew[q.carrier], q, mint, t)
  const free = q.carrier === -1
  const y = Math.round(q.y),
    x = Math.round(q.x)
  if (free) {
    if (q.taken) ring(c, q, 25, (551 - e.age) / 350, gold, 3)
    else ring(c, q, 23 + Math.floor(2 * Math.sin(t * 0.14)), 1, mint)
    text(c, words(lang, 'ДРОН', 'DROHNE', 'DRONE'), x, y - 33, mint, 11)
  }
  c.save()
  c.translate(x, y)
  if (!free) c.scale(0.77, 0.77)
  hook(c, t, free, q.taken)
  c.restore()
}
function rescue(c: Ctx, e: Escort) {
  for (const [i, s] of e.team.entries()) {
    if (!s.down) continue
    const p = e.crew[i]
    zone(c, p, 34, 36, mint, s.revive > 0)
    ring(c, p, 27, 1, dark, 5)
    ring(c, p, 27, s.down / 384, s.down < 116 ? rose : trim[i], 3)
    ring(c, p, 23, s.revive / 32, mint, 4)
    box(c, dark, p.x - 14, p.y - 17, 28, 34)
    cross(c, p.x, p.y - 6, mint)
    text(c, 'P' + (i + 1), p.x, p.y + 9, trim[i], 12)
  }
}

function sweep(c: Ctx, e: Escort) {
  const w = e.warning
  if (!w) return
  const hue = w.cancelled ? mint : rose
  const fire = w.delay <= 0
  const k = clamp(1 - w.delay / 61, 0, 1)
  const x = e.vertical ? 138 : w.x - 35,
    y = e.vertical ? w.y - 18 : 224
  const width = e.vertical ? 364 : 70,
    height = e.vertical ? 36 : 59
  box(c, hue + (fire ? 'bb' : w.delay <= 16 ? '66' : '34'), x, y, width, height)
  for (const s of [0, 1]) {
    if (e.vertical) box(c, hue, x, y + (height - 2) * s, width, 2)
    else box(c, hue, x + (width - 2) * s, y, 2, height)
  }
  const ic = w.cancelled ? '×' : e.vertical ? '↕' : '↑'
  if (e.vertical) {
    for (const u of [163, 318, 477]) text(c, ic, u, w.y, white, 19)
    box(c, fire ? white : hue, x + (1 - k) * width * 0.5, w.y - 2, k * width, 4)
  } else {
    for (let i = 0; i < 5; i++) {
      const py = ((i * 17 + e.time * 3) % 79) + 145
      box(c, hue, w.x - 33 + i * 16, py, 2, 10)
    }
    box(c, fire ? white : hue, x + width * 0.5 * (1 - k), y + height - 5, k * width, 4)
    text(c, ic, w.x, 205, white, 19)
    if (fire) box(c, white, w.x - 5, y, 10, height)
  }
}
export function escortBehind(
  c: Ctx,
  e: Escort & { arrivals?: Parameters<typeof entrance>[1]; falls?: Parameters<typeof collapse>[1] },
  lang: Lang,
  reduced = reducedMotion(),
  filming = false
) {
  collapse(c, e.falls, e.time, e.vertical, reduced)
  entrance(c, e.arrivals, e.time, e.vertical)
  if (e.vertical) {
    if (!filming) choice(c, e, lang)
    convoy(c, e)
  } else deck(c, e)
}
export function escortFront(c: Ctx, e: Escort, lang: Lang) {
  sweep(c, e)
  if (e.vertical) hunters(c, e)
  else cargo(c, e, lang)
  rescue(c, e)
}

export function radioHud(c: Ctx, e: Escort, lang: Lang, boss: boolean) {
  if (!boss || e.saved.length) {
    const x = boss ? 390 : 340
    for (let i = 0; i < 3; i++) {
      const token = e.saved[i]
      const tint = token === 'jet' ? gold : token === 'spark' ? blue : mint
      const u = x + i * (boss ? 15 : 23),
        v = boss ? 16 : 23
      box(c, '#46345e', u - 7, v - 5, 14, 10)
      if (token) text(c, token === 'jet' ? '×3' : token === 'med' ? '+' : '◆', u, v, tint, 11)
    }
  }
  const n = e.note
  if (!n) return
  const messages = {
    handoff: words(lang, 'ПОДХВАТ +150', 'ÜBERNAHME +150', 'RELAY +150'),
    picked: words(lang, 'ДРОН НА СВЯЗИ', 'DROHNE GEKOPPELT', 'DRONE LINKED'),
    dropped: words(lang, 'ЛОВИ ДРОНА', 'DROHNE AUFFANGEN', 'CATCH THE DRONE'),
    saved: words(lang, 'ПОМЕХА ГОТОВА', 'STÖRPULS BEREIT', 'COUNTERPULSE READY'),
    escaped: words(lang, 'ШЛЮЗ ПРОЙДЕН', 'SCHLEUSE PASSIERT', 'THROUGH THE LOCK'),
    revived: words(lang, 'СНОВА В СТРОЮ', 'WIEDER DABEI', 'BACK IN ACTION'),
    covered: words(lang, 'ПРИКРЫЛИ', 'ABGEFANGEN', 'INTERCEPTED'),
    lost: words(lang, 'СВЯЗЬ ПОТЕРЯНА', 'FUNK ABGEBROCHEN', 'SIGNAL LOST'),
    clear:
      e.aid === 'jet'
        ? words(lang, 'ЗАЛП ×3', 'SALVE ×3', 'SPREAD ×3')
        : words(lang, 'ДРОН ГЛУШИТ СИГНАЛ', 'DROHNE STÖRT SIGNAL', 'DRONE JAMMING'),
    healed: words(lang, 'РЕМОНТ +1', 'REPARATUR +1', 'REPAIR +1'),
    launch: words(lang, 'БАРЖА ИДЁТ', 'KAHN LEGT AB', 'BARGE AWAY'),
  }
  const col = n.id >= 0 ? trim[n.id] : n.kind === 'lost' ? rose : mint
  const message = n.fare
    ? words(lang, 'ГРУЗ', 'FRACHT', 'CARGO') + ' +' + n.fare
    : (n.id >= 0 ? 'P' + (n.id + 1) + ' · ' : '') + messages[n.kind]
  const size = n.fare ? 16 : 12
  c.font = 'bold ' + size + 'px "IBM Plex Mono", monospace'
  const len = Math.ceil(c.measureText(message).width) + 12
  const x = Math.max(e.vertical ? 76 : 106, Math.ceil(len / 2) + 6),
    y = 54
  box(c, '#0e0828db', x - len / 2, y - 10, len, 19)
  text(c, message, x, y, col, size)
}
export function emergency(e: Escort, lang: Lang) {
  if (e.warning && !e.warning.cancelled) {
    return e.vertical
      ? words(lang, '↕ УЙДИ С КРАСНОЙ ЛИНИИ', '↕ RAUS AUS DER ROTEN ZONE', '↕ LEAVE THE RED STRIPE')
      : words(lang, 'B ПРЫГНИ ИЛИ УЙДИ В СТОРОНУ', 'B SPRINGEN ODER ZUR SEITE', 'B JUMP OR STEP ASIDE')
  }
  const down = e.team.findIndex((s) => s.down)
  if (down >= 0)
    return (
      'P' +
      (down + 1) +
      ' · ' +
      words(lang, 'ОТПУСТИ A РЯДОМ, ЧТОБЫ ПОМОЧЬ', 'DANEBEN A LOSLASSEN ZUM RETTEN', 'RELEASE A NEARBY TO REVIVE')
    )
  return ''
}
export function escortOrder(e: Escort, lang: Lang) {
  if (e.voting)
    return words(
      lang,
      'ОТПУСТИ A В РАМКЕ · ВЫБЕРИ БАРЖУ',
      'IM FELD A LOSLASSEN · KAHN WÄHLEN',
      'RELEASE A IN EITHER BOX TO LAUNCH A BARGE'
    )
  if (e.barge) {
    if (e.enhanced && e.hunters.length) {
      if (e.barge.cell)
        return words(
          lang,
          'ЩИТ ОТРАЗИТ ОДИН УДАР · ПРИКРОЙ БАРЖУ',
          'SCHILD FÄNGT EINEN TREFFER AB · KAHN DECKEN',
          'SHIELD BLOCKS ONE HIT · COVER THE BARGE'
        )
      if (e.hunters.some((h, i) => h.age === e.hunters[i - 1]?.age))
        return words(
          lang,
          'ДВОЕ · СБЕЙ ИЛИ ПРИКРОЙ ЗА 2 × 24% B',
          'ZWEI JÄGER · STOPPEN ODER DECKEN FÜR 2 × 24% B',
          'TWO HUNTERS · STOP THEM OR COVER FOR 2 × 24% B'
        )
    }
    if (e.hunters.length)
      return words(
        lang,
        'СБЕЙ ПЕРЕХВАТЧИК ИЛИ ПРИКРОЙ БАРЖУ · 24% B',
        'JÄGER STOPPEN ODER GELEITSCHUTZ · 24% B',
        'STOP THE HUNTER OR SHIELD THE BARGE · 24% B'
      )
    if (e.enhanced)
      return words(
        lang,
        'ДЕРЖИСЬ РЯДОМ · УРОН ДЕЛИТ НАГРАДУ ПОПОЛАМ',
        'KAHN DECKEN · BEI SCHADEN HALBER LOHN',
        'STAY CLOSE · DAMAGE HALVES THE PAYOUT'
      )
    return words(
      lang,
      'ДЕРЖИСЬ В РАМКЕ · ПРИКРОЙ БАРЖУ',
      'IM FELD BLEIBEN · KAHN SCHÜTZEN',
      'STAY IN THE BOX TO SHIELD THE BARGE'
    )
  }
  const q = e.supply
  if (q?.taken) {
    if (q.carrier < 0) return words(lang, 'ПОДХВАТИ ДРОНА', 'DROHNE AUFFANGEN', 'CATCH THE DRONE')
    return words(
      lang,
      '↓ СПУСТИСЬ · В ЗЕЛЁНОЙ РАМКЕ ОТПУСТИ A',
      '↓ RUNTER · IM GRÜNEN FELD A LOSLASSEN',
      '↓ DROP DOWN · RELEASE A IN THE GREEN BOX'
    )
  }
  if (e.car && e.car.x < 640 && q && q.x > 0)
    return words(
      lang,
      'ДЕРЖИ ↑ НА КРЫШУ · ДОСТАВЬ ДРОН К ЛЮКУ',
      '↑ HALTEN · AUFS DACH · DROHNE ZUR LUKE',
      'HOLD ↑ FOR THE ROOF · BRING DRONE TO HATCH'
    )
  return ''
}

// Keep one line of legible callsigns when co-op ships cross the same pixel.
// Only the tags move apart. The underlying cockpit and cursor stay exact.
export function squadTags(c: Ctx, e: Escort, lang: Lang) {
  const active = e.crew
    .map((p, id) => ({ p, id, x: p.x, y: Math.max(58, p.y - (e.vertical ? 36 : 47)) }))
    .filter((s) => s.p.hp > 0)
  active.sort((a, b) => a.x - b.x || a.id - b.id)
  for (let pass = 0; pass < 4; pass++) {
    for (let i = 0; i < active.length; i++)
      for (let j = i + 1; j < active.length; j++) {
        const a = active[i],
          b = active[j]
        if (Math.abs(a.y - b.y) > 25) continue
        const gap = b.x - a.x
        if (gap < 24) {
          a.x = clamp(a.x - (24 - gap) / 2, 14, 626)
          b.x = clamp(b.x + (24 - gap) / 2, 14, 626)
        }
      }
  }
  for (const s of active) {
    const { x, y, id, p } = s
    if (e.crew.length > 1) {
      if (Math.abs(x - p.x) > 3) {
        c.beginPath()
        c.moveTo(x, y + 5)
        c.lineTo(p.x, y + 15)
        c.strokeStyle = trim[id]
        c.lineWidth = 1
        c.stroke()
      }
      box(c, '#100d29da', x - 11, y - 7, 22, 14)
      text(c, 'P' + (id + 1), x, y + 1, trim[id], 11)
    }
    const busy = active.some((v) => v !== s && Math.abs(v.x - x) < 74 && Math.abs(v.y - y) < 34)
    if (p.link || p.graze) {
      const line = p.link
        ? busy
          ? '◆'
          : words(lang, 'СВЯЗЬ', 'VERBUNDEN', 'LINKED')
        : e.vertical
        ? busy
          ? '+'
          : '+16%'
        : '×3'
      text(
        c,
        line,
        clamp(x, busy ? 12 : 37, busy ? 628 : 603),
        y - (e.crew.length > 1 ? 14 : 0),
        p.link ? blue : gold,
        12
      )
    }
  }
}
