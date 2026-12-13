import { styleName, styleHint } from './ring-style'
import { A, D, type Lang } from './engine'
import type { Fighter } from './street-fight'
import { words } from './street-art'
import { line } from './story'

const drills = [
  [
    line('Удар в ритм', 'Rhythmus', 'Link attack'),
    line(
      'Нажми A, затем снова A при вспышке под ногами.',
      'Drücke A. Wenn die Anzeige am Boden aufblitzt, erneut A.',
      'Tap A, then tap A again when the mark flashes at your feet.'
    ),
  ],
  [
    line('Подсечка', 'Feger', 'Sweep'),
    line(
      'Одновременно ↓ и A. Низкий удар достаёт дальше кулака.',
      '↓ und A zugleich. Der Fuß reicht weiter als die Faust.',
      'Press ↓ and A together. Your leg reaches farther than your fist.'
    ),
  ],
  [
    line('В воздухе', 'Luftkombo', 'Air link'),
    line(
      '↑ и A вместе. Отпусти обе кнопки. Подбросив соперника, снова нажми A.',
      '↑ und A zugleich, beide loslassen. Drücke A, sobald der Gegner abhebt.',
      'Press ↑ and A together. Release both, then tap A once your opponent is airborne.'
    ),
  ],
  [
    line('За спину', 'Schulterwurf', 'Throw'),
    line(
      'У самого блока нажми → и B. Соперник упадёт за твоей спиной.',
      'Nah am Gegner → und B drücken. Wirf ihn hinter dich.',
      'Up close press → and B to throw a blocking opponent behind you.'
    ),
  ],
  [
    line('Пробой', 'Block brechen', 'Guard break'),
    line(
      'Нажми A и B одновременно. Локоть пробивает защиту за 24 заряда.',
      'A und B gleichzeitig. Der Ellbogen bricht den Block für 24 Energie.',
      'Press A and B together. Spend 24 charge to break guard with an elbow.'
    ),
  ],
  [
    line('Уворот', 'Rolle', 'Roll'),
    line(
      '← и B вместе. Откатись за 14 заряда.',
      'Rolle mit ← und B zurück. Kostet 14 Energie.',
      'Press ← and B together. Spend 14 charge to roll back.'
    ),
  ],
  [
    line('Отражение', 'Parade', 'Parry'),
    line(
      'На жёлтой вспышке нажми ↓. Отпусти и ответь ударом A.',
      'Drücke bei Gelb ↓, lasse los und kontere mit A.',
      'Tap ↓ on yellow, release and answer with A.'
    ),
  ],
  [
    line('Нырок', 'Flugtritt', 'Diving kick'),
    line(
      'Прыгни ↑. В высшей точке нажми A.',
      'Springe mit ↑. Drücke am höchsten Punkt A.',
      'Jump with ↑. At the top of your jump, hit A.'
    ),
  ],
  [
    line('Три удара', 'Dreifachschlag', 'Triple strike'),
    line(
      'При полном заряде нажми A и B одновременно. Не дай сопернику отойти.',
      'Mit voller Energie A und B gleichzeitig drücken. Bleib nah dran.',
      'Press A and B together at full charge. Stay close for all three hits.'
    ),
  ],
  [
    line('Фирменный приём', 'Spezialtechnik', 'Signature'),
    line(
      'Попади A, отпусти. На розовом нажми B без стрелок.',
      'Mit A treffen, loslassen. Bei Rosa nur B drücken.',
      'Land A, release. On pink tap B without directions.'
    ),
  ],
]
export class Dojo {
  page = 0
  time = 0
  clock = 0
  passed = 0
  change = true
  good = false
  private a: Fighter
  private b: Fighter
  private notify: () => void
  constructor(field: Fighter[], notify: () => void) {
    this.a = { ...field[0], x: 282 }
    this.b = { ...field[1], x: 355 }
    this.notify = notify
  }
  shift(dir: number) {
    this.page = (this.page + dir + drills.length) % drills.length
    this.change = true
    this.good = false
  }
  lesson(lang: Lang) {
    const row = drills[this.page]
    return this.page + 1 + '/' + drills.length + '  ' + (this.page === 9 ? styleName(this.a.id, lang) : row[0][lang])
  }
  help(lang: Lang) {
    if (this.good)
      return this.passed === (1 << drills.length) - 1
        ? words(lang, 'Все десять приёмов освоены!', 'Alle zehn Techniken sitzen!', 'All ten techniques mastered!')
        : words(
            lang,
            'Получилось! Повтори или перейди дальше.',
            'Geschafft! Wiederhole oder geh weiter.',
            'Got it! Repeat or move on.'
          )
    return drills[this.page][1][lang] + (this.page === 9 ? ' ' + styleHint(this.a.id, lang) : '')
  }
  before(field: Fighter[]) {
    if (this.change) {
      this.change = false
      this.time = 0
      this.clock = 0
      this.good = false
      const clear = { call: undefined, swing: undefined, grabbed: undefined, skill: undefined }
      Object.assign(field[0], this.a, clear, { charge: this.page === 8 ? 100 : 24 })
      Object.assign(field[1], this.b, clear, { x: this.page === 1 ? 401 : 355 })
    }
    this.time++
  }
  bot() {
    return this.page === 3 || this.page === 4 ? D : this.page === 6 && this.time === 67 ? A : 0
  }
  after(field: Fighter[]) {
    const [p, q] = field
    if (!this.good) {
      const match = [
        p.swing?.linked && p.swing.landed,
        p.skill === 'sweep' && p.swing?.landed,
        q.airHits > 0,
        q.grabbed && q.grabbed.age >= 14,
        p.skill === 'elbow' && q.broken,
        p.skill === 'roll' && p.safe && p.x < 205,
        p.swing?.counter && p.swing.landed,
        p.skill === 'air' && p.swing?.landed,
        p.hits >= 3 && p.skill === 'super',
        p.signatures > 0,
      ][this.page]
      if (match) {
        this.passed |= 1 << this.page
        this.good = true
        this.clock = 109
        this.notify()
      }
    }
    if (this.good) {
      if (!--this.clock) this.change = true
    } else if (this.time > 254 || p.hp <= 0 || q.hp <= 0 || Math.abs(q.x - p.x) > 290) this.change = true
  }
}
