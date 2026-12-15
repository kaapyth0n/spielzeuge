import { contacts, line } from './story'
import { btn, lang, say, t, portrait } from './ui'
import { bit, type Tide } from './tide'
import { sites } from './port'
import { script } from './voice-lines'
import { walkLine, walkNotes, walkCount } from './walk-phrase'
import type { Take } from './port-stage'
import { WalkSound } from './port-walk-sound'
import './port-walks.css'

export const strolls = [
  [
    script['walk-vega-here'],
    line('Две дорожки следов', 'Zwei Spuren', 'Two sets of footprints'),
    script['walk-vega-a'],
    line('Нарисуем трассу для всех', 'Eine Rennstrecke für alle', 'Draw a track for everyone'),
    script['walk-vega-b'],
  ],
  [
    script['walk-ruslan-here'],
    line('Сыграем в четыре руки', 'Vierhändig spielen', 'Play a duet'),
    script['walk-ruslan-a'],
    line('Подарим один депо', 'Einen dem Depot geben', 'Give one to the depot'),
    script['walk-ruslan-b'],
  ],
  [
    script['walk-kira-here'],
    line('Запишем наш первый танец', 'Unseren ersten Tanz aufschreiben', 'Write down our first dance'),
    script['walk-kira-a'],
    line('Напишем утреннюю афишу', 'Ein Plakat für morgen', 'Make a morning poster'),
    script['walk-kira-b'],
  ],
  [
    script['walk-sol-here'],
    line('Спроси, как у них море', 'Frag nach dem Meer', 'Ask about their sea'),
    script['walk-sol-a'],
    line('Оставим гореть наш фонарь', 'Unser Licht brennen lassen', 'Leave our lamp on'),
    script['walk-sol-b'],
  ],
  [
    script['walk-grom-here'],
    line('Покачаешь меня?', 'Schubst du mich an?', 'Give me a push?'),
    script['walk-grom-a'],
    line('Вернём их во двор', 'Zurück in den Hof damit', 'Bring it back to the yard'),
    script['walk-grom-b'],
  ],
  [
    script['walk-nika-here'],
    line('Послушаем тишину', 'Der Stille zuhören', 'Listen to the silence'),
    script['walk-nika-a'],
    line('Позывные в обратную сторону', 'Die Kennung rückwärts', 'Play the jingle backwards'),
    script['walk-nika-b'],
  ],
]

const actions = [
  [line('След', 'Fußspur', 'Footprint'), line('Вираж', 'Kurve', 'Curve')],
  [line('Щелчок', 'Knipsen', 'Punch'), line('Звон', 'Klingeln', 'Chime')],
  [line('Шаг вправо', 'Rechts', 'Sidestep'), line('Поворот', 'Drehung', 'Spin')],
  [line('Мигнуть', 'Kurz', 'Blink'), line('Зажечь', 'Lang', 'Shine')],
  [line('Толкнуть', 'Schieben', 'Push'), line('Придержать', 'Halten', 'Steady')],
  [line('Вперёд', 'Vorwärts', 'Forward'), line('Назад', 'Rückwärts', 'Reverse')],
]
const marks = [
  ['◉', '∿'],
  ['▪', '◌'],
  ['⇢', '↻'],
  ['✧', '━'],
  ['⌣', 'Ⅱ'],
  ['▷', '◁'],
]
const traces = [
  [
    line(
      'На соли проступили две цепочки следов. Море ещё не добралось до них.',
      'Zwei Spuren im Salz. Das Meer hat sie noch nicht erreicht.',
      'Two trails of footprints in the salt. The tide hasn’t reached them yet.'
    ),
    line(
      'За стартовой чертой отпечатались чужие шины. Здесь уже гоняют.',
      'Hinter der Startlinie sind frische Reifenspuren. Hier fährt schon jemand.',
      'Fresh tyre tracks beyond the starting line. Someone’s been racing here.'
    ),
  ],
  [
    line(
      'На билете два ряда дырочек. Если посмотреть на свет, они ложатся в ноты.',
      'Zwei Lochreihen im Fahrschein. Gegen das Licht sehen sie aus wie Noten.',
      'Two rows of holes in the ticket. Against the light they look like notes.'
    ),
    line(
      'Звонок у входа. На ручке, как и в автобусе, блестит латунь.',
      'Eine Klingel am Eingang. Der Messinggriff glänzt wie früher im Bus.',
      'A doorbell. The brass handle shines like it used to on the bus.'
    ),
  ],
  [
    line(
      'Две дорожки шагов на письме. В конце одна туфля наступает на другую.',
      'Zwei Spuren auf dem Brief. Am Ende tritt ein Schuh auf den anderen.',
      'Two trails of steps on the letter. The last one lands on the other shoe.'
    ),
    line(
      'Под афишей пахнет мандаринами. Кто-то уже купил билет.',
      'Unter dem Plakat duftet es nach Mandarinen. Die erste Karte ist verkauft.',
      'The poster smells of tangerines. Someone’s already paid to get in.'
    ),
  ],
  [
    line(
      'Два блика против течения. На том берегу всё ещё дежурят.',
      'Zwei Lichtpunkte gegen die Strömung. Drüben hält noch jemand Wache.',
      'Two sparks against the current. Someone’s still on watch across the water.'
    ),
    line(
      'В фонаре свежий фитиль. До рассвета хватит.',
      'Ein neuer Docht in der Laterne. Er reicht bis zum Morgen.',
      'A fresh wick in the lantern. It’ll last until dawn.'
    ),
  ],
  [
    line(
      'Сиденье тёплое. Цепи поскрипывают в такт.',
      'Der Sitz ist warm. Die Ketten knarren im Takt.',
      'The seat’s warm. The chains creak in time.'
    ),
    line(
      'На камне две колеи. Прямо до двора, с одной царапиной на углу.',
      'Zwei Spuren bis in den Hof. Nur ein Kratzer an der Ecke.',
      'Two wheel tracks all the way to the yard. Just one scrape at the corner.'
    ),
  ],
  [
    line(
      'Вода дрожит в такт пульсу. Если замереть, слышен второй удар.',
      'Das Wasser pulsiert. Wer stillhält, hört einen zweiten Schlag.',
      'The water pulses. Hold still and there’s a second heartbeat.'
    ),
    line(
      'На перилах кассета. Сторона Б. Стрелка нарисована в обратную сторону.',
      'Eine Kassette am Geländer. Seite B. Der Pfeil zeigt rückwärts.',
      'A tape on the railing. Side B. The arrow points backwards.'
    ),
  ],
]

export function inviteWalk(game: Tide, id: number) {
  if (game.canFollowTrace(id))
    return btn('trail' + id, '↝　' + t('Вернуться', 'Zurück', 'Return') + ' · ' + sites[28 + id].name[lang])
  if (!game.canStroll(id)) return ''
  const icon = game.crew.sleeve?.scenes[id]?.heart === 2 ? '♥' : '◇'
  return btn('walk' + id, icon + '　' + t('Прогулка', 'Spaziergang', 'Walk') + ' · ' + sites[28 + id].name[lang])
}

const leave = () => btn('closeport', t('К городу', 'Zur Stadt', 'Back to town'), 'wk-leave')
const dots = (id: number, notes: number, count: number) =>
  Array.from(
    { length: 4 },
    (_, i) =>
      `<i aria-hidden="true" class="${i < count ? 'ink' : ''}">${i < count ? marks[id][(notes >> i) & 1] : '·'}</i>`
  ).join('')

export function rendezvous(g: Tide, id: number, revisit = false) {
  const p = g.p
  const lines = strolls[id]
  const done = bit(p.memories, id)
  const branch = Number(bit(p.answers, id))
  const name = contacts[id][0][lang]
  const place = sites[28 + id].name[lang]
  if (!done && !g.canAnswer(id))
    return `<article class="port-talk"><h2>${name} · ${Math.ceil(g.range)} m</h2><div data-voice>${walkLine(id, g.waiting ? 'wait' : 'follow')[lang]}</div>${btn('rally', t('Позвать', 'Herbeirufen', 'Call over'), 'hot')}${leave()}</article>`
  const words = revisit ? traces[id][branch][lang] : lines[done ? (branch ? 4 : 2) : 0][lang]
  const keys = actions[id]
    .map((s, i) => btn('phrase' + i, `<span aria-hidden="true">${marks[id][i]}</span> ${s[lang]}`, 'wk-note'))
    .join('')
  const answer = (i: number) =>
    btn('memory' + i, `<span>${lines[1 + i * 2][lang]}</span> <em>${i ? '+1 ϟ' : '+150 ₡'}</em>`, 'wk-choice')
  const controls = done
    ? (revisit
        ? btn('walktape', '▷　' + t('Запись', 'Aufnahme', 'Recording') + ' · ' + name, 'wk-tape')
        : `<small class="wk-receipt">+100 XP　/　${branch ? '+1 ϟ' : '+150 ₡'}</small>`) + leave()
    : answer(0) + answer(1)
  const notes = walkNotes(p, id)
  const desk = done && !revisit ? '' : `<div class="wk-controls">${keys}</div>`
  return `<article class="wk-take ${done ? 'wk-done' : ''}" data-script="${id + 28}" data-walk="${id}">
    <section>
      <header>${revisit ? '' : portrait(id)}<b>${revisit ? t('След', 'Spur', 'Trace') : name}</b><small>${place}</small></header>
      <div data-voice aria-live="polite">${words}</div>
    </section>
    <section class="wk-desk">
      <div class="wk-staff"><small>${done ? (walkCount(p, id) ? t('Эхо → Вагон 07', 'Echo → Wagen 07', 'Echo → Car 07') : t('Эхо', 'Echo', 'Echo')) : t('Вместе', 'Zu zweit', 'Together')}</small><div>${dots(id, notes, done ? 4 : walkCount(p, id))}</div></div>
      ${desk}
    </section>
    <section class="wk-answers">${controls}</section>
  </article>`
}

// Clocked by the paused scene, including the flat renderer. The partner stays
// for the last line only in the shot. No modal or actor is in the save.
export class WalkScene {
  private readonly cue: NonNullable<Take['walk']>
  private readonly sound = new WalkSound()
  private next = -1
  private delay = 0
  private reply = -1
  private spoke = false
  private counter = 0
  private readonly staff: HTMLElement
  private readonly g: Tide
  private readonly take: Take
  private readonly article: HTMLElement
  constructor(g: Tide, take: Take, article: HTMLElement, revisit: boolean) {
    this.g = g
    this.take = take
    this.article = article
    const id = take.site - 28,
      p = g.p
    const answer = bit(p.memories, id) ? (bit(p.answers, id) ? 1 : 0) : -1
    this.cue = take.walk = { id, answer, revisit, notes: walkNotes(p, id), beat: -1, age: 0 }
    this.staff = article.querySelector('.wk-staff div')!
    if (revisit) {
      this.next = 0
      this.delay = 0.36
    }
    this.fit()
  }
  fit() {
    const sheet = this.article.closest('.pr-sheet')!
    this.take.bottom = 1 - sheet.getBoundingClientRect().top / Math.max(1, innerHeight)
  }
  private hit(at: number, high: boolean) {
    const w = this.cue
    w.beat = at
    w.age = 0
    this.sound.play(w.id, high)
    this.reply = Number(high)
    for (let i = 0; i < 4; i++) this.staff.children[i].classList.toggle('playing', i === at)
  }
  private line(words: string, tape = false) {
    this.article.querySelector('[data-voice]')!.textContent = words
    this.take.text = words
    this.take.elapsed = 0
    this.take.duration = Math.max(1.7, 0.45 + words.length / (lang === 'de' ? 14 : 15))
    this.fit()
    say(words, 0, { channel: tape ? 'phone' : 'clear' })
  }
  act(raw: string) {
    const w = this.cue
    if (raw === 'walktape' && w.revisit) {
      this.next = 0
      this.delay = 0.15
      this.line(walkLine(w.id, w.answer === 1 ? 'post' : 'mail')[lang], true)
      return
    }
    if (raw !== 'phrase0' && raw !== 'phrase1') return
    const high = raw === 'phrase1'
    if (w.revisit) {
      // Play a counterpoint without overwriting the original four beats.
      const at = this.counter++ % 4
      this.next = -1
      w.notes = walkNotes(this.g.p, w.id)
      this.hit(at, high)
      this.reply = (w.notes >> at) & 1
      return
    }
    if (w.answer !== -1) return
    const at = this.g.duet(w.id, high ? 1 : 0)
    if (at < 0) return
    w.notes = walkNotes(this.g.p, w.id)
    this.staff.innerHTML = dots(w.id, w.notes, at + 1)
    this.hit(at, high)
    if (at === 3 && !this.spoke) {
      this.spoke = true
      this.line(walkLine(w.id, 'echo')[lang])
    }
  }
  step(dt: number) {
    const w = this.cue
    w.age += dt
    if (this.reply >= 0 && w.age >= 0.22) {
      this.sound.play(w.id, !!this.reply, true)
      this.reply = -1
    }
    if (this.next >= 0 && (this.delay -= dt) <= 0) {
      this.hit(this.next, bit(w.notes, this.next))
      if (++this.next > 3) this.next = -1
      this.delay = 0.63
    }
    if (w.beat >= 0 && w.age > 1.05) {
      this.staff.children[w.beat].classList.remove('playing')
      w.beat = -1
    }
  }
  dispose() {
    this.sound.stop()
  }
}
