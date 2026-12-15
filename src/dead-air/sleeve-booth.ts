import { script } from './voice-lines'
import type { NightStage, NightMood } from './night-stage'
import { Lamplight, invitation } from './sleeve-light'
import { tape, save } from './profile'
import { contacts } from './story'
import { strolls } from './port-walks'
import { nights } from './sleeve-stories'
import { duet, grievance, repaired, peace } from './sleeve-bonds'
import { Ticket, ticketButton } from './sleeve-ticket'
import { ticketTitle } from './ticket-audio'
import { canCall, collection, both, signature, choose, reconcile } from './sleeve'
import { sample } from './sleeve-field'
import { Tracks } from './sleeve-audio'
import { TapeDesk } from './sleeve-mix'
import { listens } from './sleeve-locations'
import { hush, $, btn, icon, portrait, t, lang, fx, say, sound } from './ui'
import './sleeve.css'

const s = tape.sleeve
const who = (i: number) => contacts[i][0][lang]
const car = () => t('Вагон 07', 'Wagen 07', 'Car 07')
const mixTitle = () => t('Микшер', 'Mixer', 'Mixer')
const dial = () => t('На связи', 'Auf Empfang', 'On call')
const label = (i: number) => ['A', 'B', 'A + B'][i - 1]
const fee = (i: number) => [50, 200, 125][i - 1]
const time = (i: number) => [73, 104, 54][i - 1]
const timeText = (i: number) => time(i) + t(' с', ' s', ' s')
const kind = (i: number) => [t('Дружба', 'Freundschaft', 'Friendship'), t('Влечение', 'Verliebt', 'Romance')][i - 1]
const num = (i: number) => listens.slice(2 * i, 2 * i + 2).filter((_, j) => s.found & (1 << (2 * i + j))).length
const heart = (i: number) => (s.scenes[i].heart === 2 ? '♥' : '◆')
interface Status {
  walk: number
  answers: number
  riffs: number[]
  vera: number
  available: boolean
}
type Page = 'first' | 'dock' | 'hear' | 'decision' | 'confirm' | 'mix' | 'final'
const phrase = (str: string) => `<p data-voice>${str}</p>`
const aside = (str: string) => `<p class="nt-small">${str}</p>`
const list = () => btn('crate', icon('back') + car(), 'nt-ghost')
const mix = () => btn('arranger', icon('cassette') + mixTitle(), 'nt-cassette')
const dock = () => btn('dock', icon('back') + t('К записям', 'Aufnahmen', 'Recordings'))
const footer = (str: string) => `<footer>${str}</footer>`

export function album() {
  return `<section class="night-select">
  <small>89.9 / 00:07　✦　${listens.filter((_, i) => s.found & (1 << i)).length} / 12</small>
  <h1>${car()}</h1>
  ${phrase(
    t(
      'Последний экспресс. Собери звуки Авроры и сделай кассету вдвоём. Кого позовём за столик?',
      'Letzter Express. Sammelt die Klänge von Aurora und nehmt zusammen ein Tape auf. Wen lädst du ein?',
      'Last express. Collect the sounds of Aurora and make a tape together. Who gets the window seat?'
    )
  )}
  <section class="nt-cast">${nights
    .map((n, id) => {
      const q = s.scenes[id],
        active = id === s.selected
      return btn(
        'carriage' + id,
        `${portrait(id)}<div>
      <small>0${id + 1}　/　${who(id)} · ${contacts[id][2]}</small>
      <strong>${n.name[lang]}</strong>
      <b>${
        id === 1 && tape.purr && !tape.ticket43 && q.trust !== 1
          ? ticketTitle[lang]
          : active
          ? icon('radio') + ' ' + dial()
          : q.heart
          ? heart(id) + ' ' + kind(q.heart)
          : q.trust === 1
          ? t('Помириться', 'Versöhnen', 'Make up')
          : q.cut
          ? '✦ ' + label(q.cut)
          : q.pledge
          ? t('Обещание', 'Versprochen', 'Promised') + ' ' + label(q.pledge)
          : ''
      }<em>♫ ${num(id)}/2</em></b>
     </div>`,
        active ? 'nt-selected' : ''
      )
    })
    .join('')}</section>
  <div class="nt-tips">${
    s.selected >= 0
      ? 'Y　/　' + who(s.selected) + '　·　' + nights[s.selected].help[lang]
      : t(
          'Завоюй доверие, чтобы вызвать помощь на улицах.',
          'Gewinne Vertrauen, um Hilfe in der Stadt zu rufen.',
          'Earn trust to call for help in the city.'
        )
  }</div>
  </section>`
}

export class NightBooth {
  private lamp?: Lamplight
  private stage?: NightStage
  private ticket?: Ticket
  private request = false
  private arrival = true
  private id = 0
  private data!: Status
  private page: Page = 'first'
  private before: Page = 'first'
  private record = 0
  private selected = 1
  private shot = 0
  private mood: NightMood = 'warm'
  private words = ''
  private readonly desk = new TapeDesk()
  private readonly rails = new Tracks()
  private canvas?: HTMLCanvasElement
  private info = ''
  private get n() {
    return nights[this.id]
  }
  private get q() {
    return s.scenes[this.id]
  }
  get quiet() {
    return this.mixing || !!this.ticket
  }
  get requesting() {
    return this.mixing && this.request
  }
  get mixing() {
    return this.page === 'mix'
  }
  open(id: number, status: Status, edit = false) {
    this.id = id
    this.data = status
    this.info = ''
    this.request = false
    this.arrival = true
    this.lamp = undefined
    this.ticket?.stop()
    this.ticket = undefined
    this.page = this.q.cut ? 'final' : this.q.pledge ? 'dock' : 'first'
    if (edit) this.enterMix(true)
  }
  markup() {
    return `<section class="night-seat">
      <figure style="background-image:url(/dead-air/art/date${this.id}.webp)">
        <canvas id="overnight" aria-hidden="true"></canvas>
        <figcaption><span>◉　${car()}</span><strong>${who(this.id)}</strong><i>${contacts[this.id][1][lang]} · ${
      contacts[this.id][2]
    }</i></figcaption>
      </figure>
      <article id="car-story">${this.story()}</article></section>`
  }
  private intro() {
    const { q, n, data, id } = this
    const walk = data.walk & (1 << id) ? strolls[id][data.answers & (1 << id) ? 4 : 2][lang] : ''
    const memory = q.slight & 2 ? n.listen[lang] : ''
    const opening = id === 1 && tape.ticketStamps === 3 ? script['meet-ruslan-ticket'][lang] : n.open[lang]
    this.pose(0, 'sad')
    return (
      phrase(
        [memory, walk, opening]
          .filter(Boolean)
          .map((part) => `<span data-piece>${part}</span>`)
          .join(' ')
      ) +
      aside(t('Что пообещаешь?', 'Was versprichst du?', 'What will you promise?')) +
      n.vow.map((v, i) => btn('pledge' + (i + 1), `<b>${label(i + 1)}</b>${v[lang]}`, 'nt-choice')).join('') +
      footer(mix() + list())
    )
  }
  private pair() {
    return this.n.voice
      .map((_, j) => {
        const i = this.id * 2 + j,
          place = listens[i],
          got = s.found & (1 << i)
        return btn(
          (got ? 'hear' : 'locate') + i,
          `<b>${label(j + 1)}</b><span>${place.name[lang]}<em>${
            got ? t('Слушать', 'Anhören', 'Play') : place.where[lang]
          }</em></span>${got ? icon('play') : icon('radio')}`,
          'nt-choice ' + (got ? 'nt-heard' : ''),
          !got && !this.data.available ? 'disabled' : ''
        )
      })
      .join('')
  }
  private station() {
    const { q, n, id } = this
    const found = collection(s, id)
    this.pose(1, q.trust === 1 ? 'guarded' : 'calm')
    return (
      phrase(
        q.trust === 1
          ? t(
              'Хочу послушать обе записи вместе. Дашь мне второй наушник?',
              'Ich will beide Aufnahmen zusammen hören. Gibst du mir den zweiten Kopfhörer?',
              'I want to hear both sounds together. Can I have the other earbud?'
            )
          : t('Обещание', 'Versprochen', 'Promise') + ' ' + label(q.pledge) + '　/　' + n.vow[q.pledge - 1][lang]
      ) +
      aside(
        found === 3 && q.trust === 1
          ? both(q)
            ? t(
                'Обе ленты слышны. Дай мне наушник.',
                'Beide Spuren sind drin. Gib mir den Hörer.',
                'Both tapes are in the mix. Pass me an earbud.'
              )
            : t(
                'В микшере включи по ноте на A и B. Запиши кассету.',
                'Im Mixer je eine Note auf A und B einschalten. Dann aufnehmen.',
                'Play one note on A and one on B in the mixer. Record the tape.'
              )
          : found === 3
          ? t(
              'Обе ленты здесь. Для третьего финала найди общий ритм в микшере.',
              'Beide Bänder sind da. Mische sie für die dritte Option.',
              'Both tapes are here. Mix them to unlock the third cut.'
            )
          : this.data.available
          ? t(
              'Выбери звук для маршрута. Найди кассету над улицей и нажми E.',
              'Ton wählen, zur schwebenden Kassette gehen und E drücken.',
              'Pick a sound to plot a route. Find the floating tape and press E.'
            )
          : t(
              'Заверши вылазку и выйди на улицу, чтобы проложить маршрут.',
              'Beende den Einsatz und geh für die Route auf die Straße.',
              'Finish the outing and head outside to plot a route.'
            )
      ) +
      this.pair() +
      (q.trust === 1
        ? btn(
            'reconcile',
            t('Поделиться наушниками', 'Kopfhörer teilen', 'Share earphones'),
            'hot',
            both(q) && found === 3 ? '' : 'disabled'
          )
        : !q.cut
        ? btn('decision', t('Выбрать финал', 'Schluss wählen', 'Choose a cut'), 'hot', found ? '' : 'disabled')
        : btn('final', t('Обратно', 'Zurück', 'Return'), 'hot')) +
      footer(mix() + list())
    )
  }
  private decision() {
    const { q, n, id } = this
    this.pose(1, 'urgent')
    const found = collection(s, id)
    return (
      phrase(t('Что будем делать с плёнкой?', 'Was machen wir mit dem Band?', 'What are we doing with the tape?')) +
      n.action
        .map((a, i) => {
          const k = i + 1
          const ready = (found & k) === k && (k !== 3 || signature(q, id))
          return btn(
            'cut' + k,
            `<b>${label(k)}</b><span>${a[lang]}<em>${
              ready
                ? '+' + fee(k) + ' ₡　/　' + timeText(k)
                : k === 3
                ? t('Совмести партии в микшере', 'Spuren im Mixer abstimmen', 'Match the tracks in the mixer')
                : t('Нужна запись', 'Aufnahme fehlt', 'Missing recording') + ' ' + label(k)
            }</em></span>`,
            'nt-choice',
            ready ? '' : 'disabled'
          )
        })
        .join('') +
      footer(dock() + mix())
    )
  }
  private confirm() {
    const { q, n, selected: k } = this
    const keep = q.pledge === k || k === 3
    this.pose(2, keep ? 'warm' : 'guarded')
    return (
      phrase(k === 3 ? duet[this.id][lang] : n.action[k - 1][lang] + '?') +
      aside(
        (keep
          ? t('Ты сдержишь обещание.', 'Du hältst dein Wort.', 'You’ll keep your promise.')
          : t(
              'Обещание будет нарушено. До примирения без вызова по рации и помощи в финале.',
              'Du brichst dein Wort. Bis zur Versöhnung keine Hilfe per Funk oder im Finale.',
              'You’ll break your promise. No radio backup or help in the finale until you make up.'
            )) +
          '　+' +
          fee(k) +
          ' ₡ · ' +
          (keep
            ? t('Помощь раз в ', 'Hilfe alle ', 'Support every ')
            : t('После примирения раз в ', 'Danach alle ', 'Afterwards every ')) +
          timeText(k)
      ) +
      aside(
        t('Финал останется в сохранении.', 'Dieser Schluss bleibt im Spielstand.', 'This ending stays in your save.')
      ) +
      btn('commit', t('Да, так и сделаем', 'Ja, so machen wir es', 'Yes, go ahead'), 'hot') +
      btn('decision', t('Передумать', 'Noch mal überlegen', 'Reconsider'))
    )
  }
  private end() {
    const { q, n, id } = this
    this.pose(q.heart ? 4 : 2, q.trust === 1 ? 'sad' : 'warm')
    const line = n.ending[q.cut - 1][lang]
    if (q.trust === 1)
      return (
        phrase(grievance(id, q)[lang]) +
        aside(
          t(
            'Сведём обе записи? Я хочу услышать их рядом.',
            'Mischen wir beide Aufnahmen? Ich will sie zusammen hören.',
            'Can we mix both recordings? I want to hear them together.'
          )
        ) +
        btn('dock', t('Попробовать помириться', 'Versöhnung versuchen', 'Try to make up'), 'hot') +
        footer(list())
      )
    if (!q.heart)
      return (
        phrase(repaired(q) ? peace(id)[lang] : line) +
        aside(
          t(
            'Уже рассвет. Встретимся снова?',
            'Es wird hell. Sehen wir uns wieder?',
            'Nearly dawn. Shall we meet again?'
          )
        ) +
        btn('heart1', '◆　' + t('Как друзья', 'Als Freunde', 'As friends')) +
        btn('heart2', '♥　' + t('Да, на свидании', 'Ja, zum Date', 'Yes, on a date')) +
        footer(btn('crate', t('Решить позже', 'Später entscheiden', 'Decide later'), 'nt-ghost'))
      )
    return (
      phrase((q.heart === 1 ? n.pal : n.tender)[lang]) +
      aside(repaired(q) ? peace(id)[lang] : line) +
      `<div class="nt-bond">${heart(id)}　${kind(q.heart)}　·　Y　/　${timeText(q.cut)}<strong>${
        n.help[lang]
      }</strong></div>` +
      (s.selected === id
        ? btn('world', icon('radio') + dial() + '　/　' + t('В город', 'Zur Stadt', 'To town'), 'hot')
        : btn('support', t('Взять на связь', 'Auf Empfang schalten', 'Put on call'), 'hot')) +
      footer(mix() + btn('dock', '♫ ' + num(id) + '/2') + list())
    )
  }
  private story() {
    const { page, n, id } = this
    let content: string
    if (this.lamp) {
      this.pose(this.lamp.cut, this.lamp.waiting ? 'calm' : this.lamp.answer === 1 ? 'guarded' : 'warm')
      return this.lamp.draw()
    }
    if (this.ticket) {
      this.pose(this.ticket.saved ? 4 : 3, this.ticket.saved ? 'warm' : 'calm')
      return `<div class="nt-sheet nt-ticket"><small>07　/　${ticketTitle[lang]}</small>${this.ticket.draw()}</div>`
    }
    if (page === 'mix') {
      this.pose(3, 'calm')
      content = this.desk.draw()
    } else if (page === 'hear') {
      this.pose(3, 'sad')
      content =
        phrase(n.voice[this.record % 2][lang]) +
        btn('hear' + this.record, icon('play') + listens[this.record].name[lang]) +
        footer(dock() + mix())
    } else
      content =
        page === 'first'
          ? this.intro()
          : page === 'dock'
          ? this.station()
          : page === 'decision'
          ? this.decision()
          : page === 'confirm'
          ? this.confirm()
          : this.end()
    const context = page === 'first' || page === 'dock' || page === 'final'
    const witness =
      id === 5 && this.data.vera
        ? script['meet-nika-window'][lang]
        : id === 1 && tape.clue === 5 && !tape.purr
        ? script['meet-ruslan-ginger'][lang]
        : ''
    if (this.arrival && context && witness && this.q.trust !== 1)
      content = content.replace(
        '<p data-voice>',
        '<p data-voice><span class="nt-memory" ' + (page === 'first' ? 'data-piece' : '') + '>' + witness + '</span> '
      )
    if (context && id === 1 && tape.purr) content += ticketButton()
    if (context && this.q.trust !== 1) content += invitation(this.id, this.q.memory)
    return `<div class="nt-sheet">
     ${
       page === 'first'
         ? btn(
             'seeChoices',
             '↓ ' + t('К обещанию', 'Zum Versprechen', 'To the promise'),
             'nt-scroll',
             'aria-controls="car-story"'
           )
         : ''
     }
     <small>89.9　/　0${id + 1}　·　${
      this.info ? `<span role="status">${this.info}</span>` : this.mixing ? mixTitle() : who(id)
    }</small>
     <h1>${n.name[lang]}</h1>
     ${content}</div>`
  }
  private enterMix(request = false) {
    this.request = request
    this.before = this.page
    this.page = 'mix'
    this.desk.open(this.id, request, this.data.riffs[this.id])
  }
  private bond(n: number) {
    const was = tape.relations[this.id]
    if (was < n) {
      tape.xp += (n - was) * 25
      tape.relations[this.id] = n
    }
  }
  private pose(shot: number, mood: NightMood) {
    this.shot = shot
    this.mood = mood
  }
  private voice() {
    this.words = $('#car-story [data-voice]')?.innerText || ''
    return this.words || mixTitle()
  }
  // Run each recollection on its own sample clock. The conversation is
  // already readable in full even if playback is off or never finishes.
  introduction() {
    const parts = Array.from(document.querySelectorAll<HTMLElement>('#car-story [data-piece]'))
    if (!parts.length) return false
    const read = (i: number) => {
      const part = parts[i]
      if (!part?.isConnected) return
      this.words = part.textContent || ''
      say(this.words, 0, {
        onStart: () => part.classList.add('nt-current'),
        onEnd: () => {
          part.classList.remove('nt-current')
          read(i + 1)
        },
      })
    }
    read(0)
    return true
  }
  key(e: KeyboardEvent) {
    if (this.lamp) return this.lamp.key(e)
    if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return
    if (this.ticket && ['1', '2', '3'].includes(e.key)) {
      const button = document.querySelectorAll<HTMLButtonElement>('.tk-card')[Number(e.key) - 1]
      if (button) {
        e.preventDefault()
        button.click()
      }
      return
    }
    if (this.requesting && /^[1-8]$/.test(e.key)) {
      e.preventDefault()
      const pad = $<HTMLButtonElement>('[data-action="note' + (15 + Number(e.key)) + '"]')
      pad?.focus()
      pad?.click()
      return
    }
    if (!this.mixing || !e.code.startsWith('Arrow')) return
    const here = (e.target as HTMLElement)?.dataset?.action
    if (!here?.startsWith('note')) return
    const i = Number(here.slice(4))
    const row = Math.floor(i / 8),
      col = i % 8
    const delta = e.code === 'ArrowRight' ? 1 : e.code === 'ArrowLeft' ? -1 : e.code === 'ArrowDown' ? 8 : -8
    const next = Math.abs(delta) === 1 ? row * 8 + ((col + delta + 8) % 8) : i + delta
    let dest = document.querySelector<HTMLButtonElement>('[data-action="note' + next + '"]')
    if (!dest && delta === 8) dest = document.querySelector<HTMLButtonElement>('.mx-bottom button:not([disabled])')
    if (!dest && delta === -8) dest = document.querySelector<HTMLButtonElement>('.mx-tools button')
    e.preventDefault()
    dest?.focus()
  }
  backToTable() {
    if (this.lamp) {
      this.lamp = undefined
      this.refresh()
      return true
    }
    if (!this.ticket && ['confirm', 'decision', 'hear'].includes(this.page)) {
      this.page = this.page === 'confirm' ? 'decision' : 'dock'
      this.refresh()
      return true
    }
    if (!this.ticket) return false
    this.ticket.stop()
    this.ticket = undefined
    this.refresh()
    return true
  }
  private lightControls() {
    const table = $<HTMLElement>('.night-seat figure')
    if (!table) return
    const inspect = this.lamp?.answer === -1
    table.classList.toggle('nt-table', inspect)
    table.classList.toggle('nt-rest', !!this.lamp?.waiting)
    if (inspect) this.lamp?.bind(table)
    else table.onpointermove = table.onpointerdown = null
    this.lamp?.mount()
  }
  refresh() {
    const article = $('#car-story')
    if (!article) return
    const keyFocused = article.contains(document.activeElement) && document.activeElement?.matches(':focus-visible')
    article.innerHTML = this.story()
    this.lightControls()
    article.scrollTop = 0
    if (keyFocused)
      article
        .querySelector<HTMLElement>('[aria-pressed=true]:enabled, button:not([disabled])')
        ?.focus({ preventScroll: true })
    const words = this.voice()
    if (this.lamp?.waiting) hush()
    else if (this.info === script['meet-nika-saved'][lang]) {
      // Nika confirms the recording from the studio before our guest resumes.
      const status = article.querySelector('[role=status]')
      this.words = ''
      say(this.info, 0, {
        channel: 'phone',
        onEnd: () => {
          if (!status?.isConnected || this.introduction()) return
          this.words = words
          say(words)
        },
      })
    } else if (!this.requesting && !this.introduction())
      say(this.ticket?.spoken || (this.info ? this.info + '. ' : '') + words)
  }
  action(act: string, i: number) {
    if (act === 'seeChoices') {
      const first = $<HTMLButtonElement>('#car-story [data-action=pledge1]')
      if (first) {
        first.scrollIntoView({ block: 'center' })
        first.focus({ preventScroll: true })
      }
      return true
    }
    if (act === 'lamplight' && this.q.trust !== 1 && !this.ticket && ['dock', 'first', 'final'].includes(this.page)) {
      this.lamp = new Lamplight(this.id)
      this.info = ''
      this.arrival = false
      this.refresh()
      return true
    }
    if (this.lamp) {
      if (act === 'unlight') return this.backToTable()
      if (act === 'replynow') this.lamp.finish()
      else if (act === 'lampshade' || act === 'asklight') this.lamp.select(Number(act === 'lampshade'))
      else return false
      if (this.lamp.answer >= 0 && !this.lamp.waiting) {
        this.q.memory = this.lamp.answer + 1
        save()
      }
      this.refresh()
      return true
    }
    if (this.ticket) {
      if (act === 'unticket') return this.backToTable()
      if (this.ticket.act(act, i)) {
        this.refresh()
        return true
      }
      return false
    }
    if (this.mixing) {
      if (this.desk.action(act, i)) return true
    }
    const { q, id } = this
    this.info = ''
    switch (act) {
      case 'ticket':
        if (id !== 1 || !tape.purr) return false
        this.ticket = new Ticket()
        this.ticket.open()
        break
      case 'pledge':
        if (!q.pledge && [1, 2].includes(i)) {
          q.pledge = i
          this.bond(1)
        }
        this.page = 'dock'
        break
      case 'hear':
        if (s.found & (1 << i) && Math.floor(i / 2) === id) {
          sample(i)
          this.record = i
          this.page = 'hear'
        }
        break
      case 'arranger':
        this.enterMix()
        break
      case 'retire':
        this.desk.stop()
        this.page = this.before
        break
      case 'press':
        if (!this.mixing || !this.desk.save(q)) return true
        if (this.request && tape.relations[id] === 2 && !q.cut) {
          this.bond(3)
          this.request = false
          this.page = this.before
          save()
          fx('coin')
          return true
        } else if (q.pledge) this.bond(2)
        this.info = script['meet-nika-saved'][lang]
        this.page =
          this.before === 'decision' || (q.pledge && !q.cut && signature(q, id))
            ? 'decision'
            : q.cut
            ? 'final'
            : q.pledge
            ? 'dock'
            : 'first'
        if (q.trust === 1) this.page = 'dock'
        fx('coin')
        break
      case 'dock':
      case 'decision':
      case 'final':
        this.page = act
        break
      case 'cut':
        this.selected = i
        this.page = 'confirm'
        break
      case 'commit':
        if (choose(s, id, this.selected)) {
          this.bond(q.trust === 1 ? 2 : 3)
          tape.cash += fee(this.selected)
          this.info = '+' + fee(this.selected) + ' ₡'
          this.page = 'final'
          fx('coin')
        }
        break
      case 'reconcile':
        if (reconcile(s, id)) {
          this.bond(3)
          this.page = 'final'
          fx('coin')
        }
        break
      case 'heart':
        if (!q.heart && canCall(q) && (i === 1 || i === 2)) {
          q.heart = i
          s.selected = id
          fx('coin')
        }
        break
      case 'support':
        if (canCall(q)) s.selected = id
        break
      default:
        return false
    }
    this.arrival = false
    save()
    this.refresh()
    return true
  }
  suspend() {
    $('#car-story .nt-current')?.classList.remove('nt-current')
    this.ticket?.stop()
    this.rails.stop()
    if (this.mixing && this.desk.active) {
      this.desk.stop()
      const element = $('.mx-board')
      if (element) element.outerHTML = this.desk.draw()
    }
  }
  mount() {
    this.unmount()
    const canvas = $<HTMLCanvasElement>('#overnight')
    this.canvas = canvas
    this.lightControls()
    this.voice()
    if (this.requesting && matchMedia('(pointer:fine)').matches)
      $<HTMLButtonElement>('.mx-target button')?.focus({ preventScroll: true })
    void import('./night-stage')
      .then(({ night }) => {
        if (!canvas.isConnected || this.canvas !== canvas) return
        this.stage = night(canvas, this.id, matchMedia('(prefers-reduced-motion: reduce)').matches)
        this.frame(0)
      })
      .catch((e) => {
        console.warn('Car 07', e)
        this.unmountStage()
      })
  }
  frame(dt: number) {
    if (this.lamp?.advance(dt)) {
      this.q.memory = this.lamp.answer + 1
      save()
      this.refresh()
    }
    this.desk.pulse()
    this.rails.roll(this.quiet || document.hidden ? undefined : sound.output)
    if (this.stage && this.canvas) {
      try {
        if (!this.stage.step(dt, this.words, this.mood, this.shot, this.lamp?.beam)) this.unmountStage()
        else if (this.canvas.style.opacity !== '1') this.canvas.style.opacity = '1'
      } catch (e) {
        console.warn('Car 07', e)
        this.unmountStage()
      }
    }
  }
  private unmountStage() {
    if (this.canvas) this.canvas.style.opacity = '0'
    this.stage?.dispose()
    this.stage = undefined
  }
  private unmount() {
    this.unmountStage()
    this.canvas = undefined
  }
  dispose() {
    this.lamp = undefined
    this.ticket?.stop()
    this.ticket = undefined
    this.rails.stop()
    this.unmount()
    this.desk.stop()
  }
}
