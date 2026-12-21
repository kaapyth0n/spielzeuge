import { airOptions, approach, canMount, districtAt, flip, rail, under, type DockProgress } from './dock-run'
import type { Race } from './races'
import { $, btn, icon, lang, sound, say, t } from './ui'
import { translations, script, type TakeId } from './voice-lines'
import { speakerNames } from './speaker-names'
import { tone } from './synth'
import { B, D, L, R, U } from './engine'

export function lightPad(r: Race, pad: HTMLElement, slot = 0) {
  const p = r.cars[slot]
  if (!p || !pad) return
  const branch = p.branch!
  let lights = 0
  let gold = false
  if (p.arrived === undefined) {
    if (branch.lane >= 0) {
      lights = r.branches![branch.lane].marks.find((m) => m.s > p.s)?.key || 0
      gold = true
    } else if (p.jump) {
      lights = airOptions(r, p)
      const q = r.branches!.find((q) => q.s > p.s && q.s - p.s < 51)
      if (q && !p.flip && canMount(r, p, q)) {
        lights |= R
        gold = true
      }
    } else {
      const g = r.gates.find((g) => g.type !== 'pad' && g.s > p.s)
      if (g && g.s - p.s < 110) lights = g.type === 'drone' ? (g.s - p.s < 30 ? D : 0) : approach(r, p, g).press ? B : 0
    }
  }
  const tag = String(gold ? -lights : lights)
  if (pad.dataset.beat === tag) return
  pad.dataset.beat = tag
  for (const key of [L, U, R, D, B]) {
    const button = pad.querySelector<HTMLElement>('[data-bit="' + key + '"]')
    if (button) button.dataset.cue = lights & key ? (gold && (branch.lane >= 0 || key === R) ? 'rail' : 'lit') : ''
  }
}

const antenna = () => t('Антенны', 'Antennen', 'Antennas')
const districts = () => [
  t('Затон', 'Bucht', 'Inlet'),
  t('Насосная', 'Pumpwerk', 'Pumps'),
  t(...translations('high-depot')),
]
function lamps(saved: number, lit = 0, active = -1) {
  return `<span class="dock-lamps" role="group" aria-label="${antenna()}">${districts()
    .map((name, i) => {
      const now = lit & (1 << i),
        done = saved & (1 << i)
      const state = now || done ? t('есть', 'an', 'on') : t('нет', 'aus', 'off')
      return `<i role="img" aria-label="${name} · ${state}" class="${i === active ? 'focus ' : ''}${
        now ? 'on' : done ? 'stored' : ''
      }">${now || done ? '✓' : i + 1}</i>`
    })
    .join('')}</span>`
}
export function dockCard(pilot: string, tape: DockProgress) {
  return `<div class="dock-card">${btn('bikePilot', 'P1 · ' + pilot + ' ↻', 'club-switch')}
  <div>${icon('radio')} 07 ${lamps(tape.dockLights)} ${tape.dockGold ? '★' : ''}</div></div>`
}
function goal() {
  return t(
    'Поймай по сигналу в каждом районе. Сделай сальто над барьером, пройди рельс или пригнись и включи нитро под дроном.',
    'Pro Viertel ein Signal. Lande einen Salto über eine Hürde, schaff eine Schiene oder duck dich mit Nitro unter einer Drohne.',
    'One signal per district. Land a flip over a barrier, finish a rail or duck and boost under a drone.'
  )
}
function gold() {
  return t(
    '★ Первое место, три района и все три приёма за один заезд.',
    '★ Erster Platz, drei Viertel und alle drei Tricks in einem Lauf.',
    '★ Win, light all three districts and use all three moves in one race.'
  )
}
export function dockHelp(tape: DockProgress) {
  return `<div class="hint dock-help">07 · ${goal()} ${tape.dockLights ? gold() : ''}</div>`
}
export function dockResult(r: Race, tape: DockProgress, pin: boolean) {
  const d = r.dock!
  const hero = r.cars[0]
  const arrived = hero.arrived !== undefined
  const medal = d.gold(hero)
  const tags = [
    [flip, t('Сальто', 'Salto', 'Flip')],
    [rail, t('Рельс', 'Schiene', 'Rail')],
    [under, t('Под дроном', 'Unterflug', 'Underpass')],
  ] as const
  return `<div class="dock-log">
  <div><strong>07 · ${antenna()}</strong>${lamps(tape.dockLights, arrived ? d.lights : 0)}
  ${
    medal ? '<strong>★ ' + t('Золотая кассета', 'Goldenes Tape', 'Golden tape') + '</strong>' : tape.dockGold ? '★' : ''
  }</div>
  <div>${tags
    .map(([bit, name]) => `<span class="${bit & d.moves ? 'bright' : ''}">${bit & d.moves ? '✓' : '○'} ${name}</span>`)
    .join('')}</div>
  <small>${!arrived ? script['dock-finish'][lang] : tape.dockLights !== 7 ? goal() : !medal ? gold() : ''}</small>
  ${
    tape.dockLights === 7
      ? pin
        ? btn(
            'pinBus',
            icon('cassette') + t('К семёрке у студии', 'Zur Sieben am Studio', 'Find the seven at the studio'),
            'hot'
          )
        : script['dock-way'][lang]
      : ''
  }
  </div>`
}
const snippets = ['dock-first', 'dock-second', 'dock-third'] as const
// A three-note station ident. Leave the low octave to the engines.
function callSign(i: number) {
  const out = sound.output
  if (!out || !sound.hasEffects) return
  try {
    const f = [440, 554.365, 659.255][i]
    const start = out.context.currentTime
    for (const n of [0, 1])
      tone(out, start + n * 0.086, n ? f : f / 2, n ? 0.42 : 0.13, n ? 0.062 : 0.048, {
        wave: 'triangle',
        pan: (i - 1) * 0.22,
        attack: 0.009,
        cut: 1900,
        endCut: 730,
      })
  } catch {
    /* Captions and lights also work with a suspended audio context. */
  }
}
export class DockRadio {
  private line?: TakeId
  private until = 0
  private clock = 0
  private coached = false
  private missed = false
  private pending: TakeId[] = []
  private label = ''
  private read(id: TakeId, tick: number, duration: number) {
    this.line = id
    this.until = tick + duration
    this.repeat()
  }
  repeat() {
    if (this.line)
      say(script[this.line][lang], 0, {
        channel: 'phone',
        onStart: (seconds) => {
          this.until = Math.max(this.until, this.clock + Math.ceil(seconds * 60) + 10)
        },
      })
  }
  tick(r: Race, countdown: number) {
    const d = r.dock!
    const p = r.cars[0]
    const t = r.t - countdown
    this.clock = t
    if (countdown === 106 && d.saved !== 7) this.read('dock-start', t, 358)
    if (countdown || p.arrived !== undefined) return
    if (d.pulse === t) {
      callSign(d.last)
      this.pending.push(snippets[d.last])
    }
    if (p.hit && p.landedAt === t) this.missed = true
    if (t >= this.until) {
      this.line = undefined
      const next = this.pending.shift()
      if (next) this.read(next, t, 128)
      else if (
        t > 276 &&
        !this.coached &&
        !p.branch!.entered &&
        r.finish - p.s > 760 &&
        r.branches?.some((q) => q.s > p.s + 120)
      ) {
        this.coached = true
        this.read('dock-rail', t, 350)
      } else if (t > 276 && !this.coached && d.saved !== 7 && !d.lights) {
        this.coached = true
        this.read(this.missed ? 'dock-safe' : p.jump || p.duck ? 'dock-tuck' : 'dock-launch', t, 320)
      } else if (t > 435 && !this.coached && this.missed) {
        this.coached = true
        this.read('dock-safe', t, 265)
      }
    }
  }
  paint(r: Race) {
    const box = $('.dock-air'),
      d = r.dock!
    if (!box) return
    const sector = districtAt(r, r.cars[0].s)
    const id = this.line
    const key = [lang, sector, id, d.lights, d.saved].join('/')
    if (key === this.label && box.childElementCount) return
    this.label = key
    const part = id ? script[id] : undefined
    const where = districts()[sector]
    const voice = part ? speakerNames()[part.speaker] : where
    const caption = part
      ? part[lang]
      : d.lights & (1 << sector)
      ? d.lights === 7
        ? script['dock-finish'][lang]
        : t(
            'Сигнал пойман. Дальше по причалу.',
            'Signal da. Weiter am Kai entlang.',
            'Signal locked. Keep riding along the docks.'
          )
      : t(
          'Сальто ↑ над барьером  /  рельс →  /  под дроном ↓ + A',
          'Salto ↑ über Hürde  /  Schiene →  /  unter Drohne ↓ + A',
          'Flip ↑ over a barrier  /  rail →  /  under a drone ↓ + A'
        )
    box.innerHTML = `<div class="dock-id">${icon('radio')}<b>07</b>${lamps(
      d.saved,
      d.lights,
      sector
    )}</div><div class="dock-line"><b>${voice}</b> ${caption}</div>`
  }
}
