import type { Fx, Lang, Result } from './engine'
import type { Escort, Pos } from './shoot-escort'
import { barge } from './shoot-support-art'
import { skiff } from './shoot-detail'
import { corona, halo, shock, smooth, spray } from './shoot-blast'
import { atlas, trim } from './street-sprites'
import { line } from './story'
import { blue, box, dark, gold, path, text, white, words, type Ctx } from './street-art'

// The damaging simulation is sealed on contact. The detonation, debris and
// released convoy then advance on the same integer clock on all clients.
export const collapse = 144,
  loss = 54
const breach = 35,
  impact = 63,
  knock = 91

// Log only the hit which actually drained the last pip. A shield brushing
// the gate in the same tick must not overwrite the explanation.
export type Cut = 'ray' | 'low' | 'high' | 'sweep' | 'wall' | 'lane' | 'hull'
export function retry(cause: Cut, vertical: boolean, timedOut: boolean, shield: boolean) {
  if (timedOut)
    return shield
      ? line(
          'Время вышло. Коснись всех голубых маяков, чтобы снять щит.',
          'Zeit um. Berühre alle blauen Baken, um den Schild zu knacken.',
          'Out of time. Touch all the cyan beacons to break the shield.'
        )
      : line(
          'Время вышло. Когда гаснет щит, держи A и целься в центр.',
          'Zeit um. Wenn der Schild fällt, halte A und ziele auf die Mitte.',
          'Out of time. When the shield drops, hold A and aim for the centre.'
        )
  switch (cause) {
    case 'lane':
      return line(
        'Луч запоминает твою полосу. Уйди вбок, пока он тонкий.',
        'Der Strahl merkt sich deine Spur. Weiche aus, solange er schmal ist.',
        'The beam locks onto your lane. Move sideways while it’s thin.'
      )
    case 'low':
      return line(
        'Удар снизу. Прыгни на B, когда красная полоса дойдёт до ног.',
        'Treffer von unten. Springe mit B, wenn Rot deine Füße erreicht.',
        'Hit from below. Jump with B as the red stripe reaches your feet.'
      )
    case 'high':
      return line(
        'Слишком высоко. Пригнись и держи ↓, пока красное поле не пройдёт.',
        'Zu hoch. Halte ↓ gedrückt, bis das rote Feld vorbei ist.',
        'Too high. Hold ↓ until the red zone has passed.'
      )
    case 'wall':
      return line(
        'Створки движутся. Целься в просвет между голубыми стрелками.',
        'Die Tore bewegen sich. Ziele zwischen die blauen Pfeile.',
        'The gates move. Aim between the cyan arrows.'
      )
    case 'sweep':
      return vertical
        ? line(
            'Поперечная волна. Уходи вперёд или назад до вспышки.',
            'Querwelle. Fliege vor dem Aufblitzen vor oder zurück.',
            'Cross wave. Move up or down before the flash.'
          )
        : line(
            'Удар по крыше. Смещайся за край красной полосы или прыгай на B.',
            'Treffer auf dem Dach. Raus aus dem roten Feld oder mit B springen.',
            'Rooftop strike. Step clear of the red strip or jump with B.'
          )
    case 'hull':
      return line(
        'Столкновение. Уступи машине дорогу, она пройдёт мимо.',
        'Zusammenstoß. Weiche der Maschine aus und lass sie vorbei.',
        'Collision. Give the machine room to pass.'
      )
    case 'ray':
      return vertical
        ? line(
            'Зажали огнём. При полном заряде B расчищает коридор.',
            'Im Kreuzfeuer. Bei voller Ladung räumt B die Bahn frei.',
            'Caught in crossfire. A fully charged B clears the lane.'
          )
        : line(
            'Прямое попадание. Отпусти A на полсекунды и отбей выстрел.',
            'Volltreffer. Lass A kurz los und wehre den Schuss ab.',
            'Direct hit. Release A for half a second, then shoot to parry.'
          )
  }
}

export function transmission(e: Escort) {
  if (!e.vertical) {
    if (e.saved.length === 3)
      return line(
        'В третьем вагоне включили свет. Кто-то машет из окна.',
        'Im dritten Wagen geht das Licht an. Jemand winkt aus dem Fenster.',
        'Lights come on in the third car. Someone waves from the window.'
      )
    if (e.saved.length)
      return line(
        'Слышу вас. Передайте машинисту, что дверь открылась.',
        'Ich höre euch. Sagt dem Lokführer, die Tür ist auf.',
        'I hear you. Tell the driver the door is open.'
      )
    return line(
      'Слышите стук? Мы по ту сторону стены.',
      'Hört ihr das Klopfen? Wir sind hinter der Wand.',
      'Hear that knocking? We’re behind the wall.'
    )
  }
  if (e.saved.includes('med') && e.saved.includes('jet'))
    return line(
      'Обе рации работают. С палубы машут белым халатом.',
      'Beide Funkgeräte laufen. Auf Deck winkt jemand mit einem Arztkittel.',
      'Both radios work. Someone on deck is waving a white coat.'
    )
  if (e.saved.includes('med'))
    return line(
      'Включили громкую связь. Вас слышит вся палата.',
      'Auf dem Lazarettschiff ist der Lautsprecher an. Alle hören euch.',
      'They put you on the loudspeaker. The whole infirmary can hear you.'
    )
  if (e.saved.includes('jet'))
    return line(
      'С грузовой баржи ответили гудком. Шлюз свободен.',
      'Der Frachter antwortet mit dem Horn. Die Schleuse ist frei.',
      'A cargo barge sounds its horn in reply. The lock is clear.'
    )
  return line(
    'Три коротких. Есть кто на том берегу?',
    'Drei kurze Schläge. Ist jemand am anderen Ufer?',
    'Three short taps. Anyone on the far bank?'
  )
}

type Display = { core: boolean; wing: (c: Ctx, side: number) => void }
type Rig = (pos: Pos, display: Display) => void

function motion(t: number, vertical: boolean) {
  const d = Math.min(30, Math.max(0, t - 5))
  return vertical ? { x: 0, y: d * 0.49 } : { x: -1.84 * d, y: -Math.sin(d * 0.104) * 13 }
}

function position(origin: Pos, t: number, vertical: boolean) {
  const d = motion(t, vertical)
  const pullIn = vertical ? (320 - origin.x) * smooth(t / 35) * 0.27 : 0
  return { x: origin.x + d.x + pullIn, y: origin.y + d.y }
}

// Both layers of a broken wing use the same local pivot. Mirroring is
// inherited from the live airframe. The nearer array lets go first.
function display(c: Ctx, t: number, vertical: boolean, y: number): Display {
  return {
    core: t < breach + 3,
    wing: (_, side) => {
      const n = Math.max(0, t - (side < 0 ? 9 : 20))
      if (!n) return
      const spin = (side < 0 ? -1 : 1) * n * (vertical ? 0.045 : 0.069)
      const dy = -n * 3.1 + n * n * 0.135
      const limit = vertical ? 66 : Math.max(-2, 282 - y - 29)
      const drift = vertical ? n * 0.62 : (1.41 - side * 1.32) * n
      if (dy > limit) {
        const sink = (dy - limit) / (vertical ? 35 : 141)
        c.globalAlpha *= 1 - smooth(sink)
        if (sink >= 1) return
      }
      c.translate(56 + drift, Math.min(dy, limit) + Math.max(0, dy - limit) * (vertical ? 0.74 : 0.03))
      c.rotate(spin)
      c.translate(-56, 0)
    },
  }
}

function wreck(c: Ctx, center: Pos, t: number, water: boolean) {
  // The transmitter loses its cabling, flips and either skips along the
  // roof or slips under the canal. The collision time also places the sound.
  if (t < breach + 2) return
  const dt = t - impact,
    p = Math.min(1, (t - breach) / (impact - breach))
  const x = center.x + (water ? -15 : 25) * p
  const surface = water ? center.y + 61 : 262
  const y = center.y + (surface - center.y) * p - 130 * p * (1 - p)
  const bounce = dt < 0 ? 0 : Math.max(0, Math.sin(dt * 0.21)) * 18 * Math.exp(-dt * 0.064)
  const u = x - (water ? 0 : 0.83) * Math.max(0, dt)
  const v = y + (water ? Math.max(0, dt) * 1.57 : -bounce)
  if (!water) {
    box(c, '#190b24aa', u - 27, 279, 53, 4)
    if (dt >= 0) halo(c, u, 278, 51, (1 - smooth(dt / 63)) * 0.59)
  }
  if (!water || dt < 19) {
    c.save()
    c.translate(Math.round(u), Math.round(v))
    if (water) c.globalAlpha = 1 - smooth(dt / 19)
    c.rotate(-(t - breach) * 0.135 + Math.max(0, dt) * 0.099)
    path(c, dark, -24, -9, -11, -23, 14, -23, 24, -8, 24, 16, 10, 22, -16, 22, -24, 13)
    path(c, '#654356', -20, -8, -10, -20, 11, -20, 21, -8, 21, 14, 9, 19, -13, 19, -20, 12)
    box(c, '#2a192f', -18, -9, 36, 19)
    box(c, t < impact ? gold : '#541d38', -15, -6, 30, 12)
    box(c, dark, -11, -3, 21, 6)
    for (let j = 0; j < 5; j++) box(c, '#251733', j * 5 - 13, 11, 3, 7)
    path(c, dark, 15, -26, 1, -7, 8, -9, -6, 14, 4, -4, -1, -3, 10, -22)
    box(c, dt > 8 ? '#332239' : white, -2, -2, 5, 4)
    c.restore()
  }
  if (water) {
    c.save()
    c.beginPath()
    c.rect(145, 0, 350, 360)
    c.clip()
    spray(c, x, surface, dt, 1.31)
    spray(c, Math.max(177, center.x - 94), center.y + 53, dt + 11, 0.72)
    spray(c, Math.min(463, center.x + 94), center.y + 48, dt + 4, 0.81)
    c.restore()
  } else if (dt >= 0 && dt < 62) {
    for (let j = 0; j < 31; j++) {
      const n = (dt + j * 9) % 21
      const ax = u + 19 + n * (1.2 + (j % 8) * 0.49)
      const ay = 279 - n * (0.85 + (j % 6) * 0.72) + n * n * 0.13
      if (ay < 282) box(c, j % 4 ? gold : white, ax, ay, 1 + (j % 6), 1)
    }
  }
}

function battery(c: Ctx, anchor: Pos, t: number, vertical: boolean, reduced: boolean, draw: Rig) {
  const p = position(anchor, t, vertical),
    center = position(anchor, breach, vertical)
  const fade = (0.38 + 0.38 * smooth((t - 14) / 20)) * (1 - smooth((t - 36) / 67))
  c.save()
  c.globalAlpha *= fade
  box(c, '#0d092d', 0, 0, 640, 360)
  c.restore()
  if (t < 74) {
    c.save()
    c.beginPath()
    c.rect(0, 0, 640, vertical ? 360 : 282)
    c.clip()
    draw(p, display(c, t, vertical, p.y))
    c.restore()
  }
  const a = position(anchor, 10, vertical)
  const b = position(anchor, 21, vertical)
  shock(c, { x: a.x - 46, y: a.y - 9 }, t - 10, 0.5, vertical, reduced)
  shock(c, { x: b.x + 47, y: b.y + 4 }, t - 21, 0.57, vertical, reduced)
  if (t < breach) {
    if (t < 9) corona(c, p, t, 0.58 * (1 - t / 9))
    const heat = smooth((t - 13) / (breach - 13))
    halo(c, p.x, p.y, 31 + heat * 63, 0.3 + heat * 0.57, true)
    if (heat > 0) {
      for (let j = 0; j < 8; j++) {
        const angle = j * 0.785 + t * 0.039,
          r = 92 * (1 - heat)
        const h = Math.round(p.x + r * Math.cos(angle)),
          v = Math.round(p.y + r * Math.sin(angle))
        path(c, '#71ffff', h - 1, v - 1, h + 1, v + 2, p.x + (h - p.x) * 0.58, p.y + (v - p.y) * 0.58)
      }
      box(c, white, p.x - 7 - 13 * heat, p.y - 4, 14 + 26 * heat, 8)
    }
  }
  shock(c, center, t - breach, 1.17, vertical, reduced)
  wreck(c, center, t, vertical)
}

function traffic(
  c: Ctx,
  e: Escort,
  hero: number,
  pose: ReturnType<typeof atlas>,
  tick: number,
  t: number,
  won: boolean
) {
  const live = e.crew.filter((p) => p.hp > 0)
  const regroup = smooth((t - 8) / 56),
    passage = smooth((t - 77) / 77)
  if (e.vertical && won && t > 70) {
    e.saved.forEach((kind, i) => {
      const lane = i - (e.saved.length - 1) / 2
      barge(c, { x: 320 + lane * 63, y: 406 - (t - 70) * 2.65 + Math.abs(lane) * 20, kind }, tick)
    })
  }
  for (const [i, p] of e.crew.entries()) {
    if (won ? !p.hp : p.hp > 0) continue
    const side = live.indexOf(p) - (live.length - 1) * 0.5
    const id = (i + hero) % 3,
      color = trim[i]
    c.save()
    if (e.vertical) {
      const x = won ? p.x + (320 + side * 87 - p.x) * regroup : p.x
      const y = won ? p.y + (228 + Math.abs(side) * 23 - p.y) * regroup - 166 * passage : p.y + 0.38 * t
      if (!won && p.hp <= 0) {
        c.translate(x, y)
        c.rotate(0.013 * t)
        c.translate(-x, -y)
        c.globalAlpha = 1 - smooth((t - 11) / 41)
      }
      skiff(c, { ...p, x, y, prev: 0, burst: 0, cd: 0 }, id, color, tick)
      if (won && t > 69) {
        path(c, color + '77', x - 3, y + 17, x + 3, y + 17, x, y + 34 + 37 * passage)
        box(c, white, x - 1, y + 17, 2, 11 + 14 * passage)
      }
      if (!won && p.hp <= 0) spray(c, x, y + 7, t, 0.58)
    } else {
      const n = Math.max(0, t - 6)
      const x = won ? Math.round(p.x + (207 + side * 53 - p.x) * regroup + passage * 83) : p.x
      const y = Math.min(258, p.y + Math.max(-4, p.dy) * n * 0.6 + n * n * 0.23)
      const frame =
        !won && !p.hp ? 'hurt' : y < 257 ? 'aimFall' : t < 16 ? (p.duck ? 'duck' : 'aim') : t < 44 ? 'duck' : 'run'
      box(c, '#160d31b8', x - 19, 280, 38, 3)
      c.drawImage(pose(id, frame, tick + 4 * i), x - 53, y - 47, 118, 78)
    }
    c.restore()
  }
}

function receiver(c: Ctx, lang: Lang, t: number, stage: Result) {
  if (!stage.won) {
    c.save()
    c.globalAlpha = smooth(t / 43) * 0.67
    box(c, dark, 0, 0, 640, 360)
    c.restore()
    if (t > 14) {
      const w = 148 * smooth((t - 14) / 9)
      box(c, dark, 320 - w * 0.5, 168, w, 31)
      box(c, '#f64070', 320 - w * 0.5, 168, w, 2)
      if (t > 20) text(c, words(lang, 'НЕТ СВЯЗИ', 'KEIN EMPFANG', 'SIGNAL LOST'), 320, 183, white, 16)
    }
    return
  }
  const inset = 12 * smooth(t / 26)
  box(c, dark, 0, 0, 640, inset)
  box(c, dark, 0, 360 - inset, 640, inset)
  if (t < knock - 9) return
  const opacity = smooth((t - knock + 9) / 8)
  c.save()
  c.globalAlpha = opacity
  if (t > 120) c.globalAlpha *= 1 - smooth((t - 120) / 21)
  box(c, '#0b0925ec', 249, 302, 142, 36)
  box(c, blue, 249, 302, 3, 36)
  text(c, '89.9', 282, 321, white, 16)
  for (let j = 0; j < 3; j++) {
    const age = t - knock - [0, 10, 22][j]
    const x = 311 + j * 25,
      amp = age < 0 ? 0 : Math.exp(-age * 0.085)
    box(c, age < 0 ? '#715276' : blue, x, 319, 20, 2)
    for (let k = 0; k < 5; k++) {
      const h = amp * [3, 8, 13, 6, 3][k]
      box(c, white, x + 3 * k + 3, 319 - h, 2, h * 2)
    }
  }
  c.restore()
}

export class Aftermath {
  age = 0
  sealed: Result
  origin: Pos
  private reduced: boolean
  constructor(origin: Pos, sealed: Result, reduced: boolean) {
    this.origin = { x: origin.x, y: origin.y }
    this.sealed = sealed
    this.reduced = reduced
  }
  next(fx: (s: Fx) => void, vertical: boolean) {
    const t = ++this.age
    if (this.sealed.won) {
      if (t === 10 || t === 21) fx('rupture')
      if (t === breach) fx('reactor')
      if (t === impact) fx(vertical ? 'splash' : 'slag')
      if (t === knock) fx('taps')
    }
    if (t >= (this.sealed.won ? collapse : loss)) return this.sealed
  }
  camera(c: Ctx, vertical: boolean) {
    if (this.reduced || !this.sealed.won) return
    const t = this.age,
      n = t - breach
    const push = 1 + 0.12 * smooth(t / 34) * (1 - smooth(n / 61))
    const shake = n < 0 ? 0 : 4 * Math.exp(-n * 0.14)
    const x = vertical ? this.origin.x : 586,
      y = vertical ? 132 : 229
    c.translate(x * (1 - push) + Math.sin(n * 2) * shake, y * (1 - push) + Math.cos(n * 1.4) * shake)
    c.scale(push, push)
  }
  down(c: Ctx, e: Escort, hero: number, pose: ReturnType<typeof atlas>, tick: number) {
    traffic(c, e, hero, pose, tick, this.age, false)
  }
  draw(c: Ctx, e: Escort, hero: number, pose: ReturnType<typeof atlas>, tick: number, rig: Rig) {
    const { age, origin, reduced, sealed } = this
    if (sealed.won) battery(c, origin, age, e.vertical, reduced, rig)
    traffic(c, e, hero, pose, tick, age, sealed.won)
  }
  radio(c: Ctx, lang: Lang) {
    receiver(c, lang, this.age, this.sealed)
  }
}
