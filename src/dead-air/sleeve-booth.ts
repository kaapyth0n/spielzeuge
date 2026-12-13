import type { NightStage, NightMood } from './night-stage'
import { tape, save } from './profile'
import { contacts } from './story'
import { strolls } from './port-walks'
import { nights } from './sleeve-stories'
import { canCall, collection, both, signature, choose, reconcile } from './sleeve'
import { sample } from './sleeve-field'
import { Tracks } from './sleeve-audio'
import { TapeDesk } from './sleeve-mix'
import { listens } from './sleeve-locations'
import { $, btn, icon, portrait, t, lang, fx, say, radio, sound, externalRadio } from './ui'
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
        active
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
  private stage?: NightStage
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
  get mixing() {
    return this.page === 'mix'
  }
  open(id: number, status: Status, edit = false) {
    this.id = id
    this.data = status
    this.info = ''
    this.page = this.q.cut ? 'final' : this.q.pledge ? 'dock' : 'first'
    if (edit) this.enterMix()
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
    const old =
      q.slight & 2
        ? n.listen[lang]
        : data.walk & (1 << id)
        ? strolls[id][data.answers & (1 << id) ? 4 : 2][lang]
        : id === 5 && data.vera
        ? t(
            'Вера заняла нам столик у окна.',
            'Vera hat uns die Plätze am Fenster freigehalten.',
            'Vera saved us the window seats.'
          )
        : ''
    this.pose(0, 'sad')
    return (
      phrase((old ? old + ' ' : '') + n.open[lang]) +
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
        found === 3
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
      phrase(n.action[k - 1][lang] + '?') +
      aside(
        (keep
          ? t('Обещание сдержано.', 'Versprechen gehalten.', 'You kept your word.')
          : t(
              'Ты меняешь обещание. Помощь будет недоступна, пока не помиритесь.',
              'Du brichst dein Versprechen. Keine Hilfe bis zur Versöhnung.',
              'This breaks your promise. No support until you make up.'
            )) +
          '　+' +
          fee(k) +
          ' ₡ · ' +
          t('Помощь раз в ', 'Hilfe alle ', 'Support every ') +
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
        phrase(line) +
        aside(
          t(
            'Мне казалось, мы договаривались о другом. Хочу услышать обе ленты вместе.',
            'Wir hatten doch etwas anderes abgemacht. Ich will beide Bänder zusammen hören.',
            'I thought we had a deal. I want to hear both tapes together.'
          )
        ) +
        btn('dock', t('Попробовать помириться', 'Versöhnung versuchen', 'Try to make up'), 'hot') +
        footer(list())
      )
    if (!q.heart)
      return (
        phrase(line) +
        aside(t('Уже рассвет. Остаться?', 'Es dämmert. Noch bleiben?', 'It’s nearly dawn. Stay?')) +
        btn('heart2', '♥　' + t('Да. Поближе', 'Ja. Ganz nah', 'Yes. A little closer'), 'hot') +
        btn('heart1', t('Как друзья', 'Als Freunde', 'As friends')) +
        footer(list())
      )
    return (
      phrase((q.heart === 1 ? n.pal : n.tender)[lang]) +
      aside(line) +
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
    return `<div class="nt-sheet">
     <small>89.9　/　0${id + 1}　·　${this.info || (this.mixing ? mixTitle() : who(id))}</small>
     <h1>${n.name[lang]}</h1>
     ${content}</div>`
  }
  private enterMix() {
    this.before = this.page
    this.page = 'mix'
    this.desk.open(this.id)
    radio(false)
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
  refresh() {
    const article = $('#car-story')
    if (!article) return
    article.innerHTML = this.story()
    article.scrollTop = 0
    say((this.info ? this.info + '. ' : '') + this.voice())
  }
  action(act: string, i: number) {
    if (this.mixing) {
      if (act === 'spin') radio(false)
      if (this.desk.action(act, i)) return true
    }
    const { q, id } = this
    this.info = ''
    switch (act) {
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
        if (!q.pledge && tape.relations[id] === 2) this.bond(3)
        else if (q.pledge) this.bond(2)
        this.info = t('Записано', 'Aufgenommen', 'Recorded')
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
          this.bond(3)
          tape.cash += fee(this.selected)
          this.info = '+' + fee(this.selected) + ' ₡'
          this.page = 'final'
          fx('coin')
        }
        break
      case 'reconcile':
        if (reconcile(s, id)) {
          this.page = 'final'
          fx('coin')
        }
        break
      case 'heart':
        if (!q.heart && canCall(q)) {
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
    save()
    this.refresh()
    return true
  }
  suspend() {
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
    this.voice()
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
    this.desk.pulse()
    this.rails.roll(this.mixing || externalRadio() || document.hidden ? undefined : sound.output)
    if (this.stage && this.canvas) {
      try {
        if (!this.stage.step(dt, this.words, this.mood, this.shot)) this.unmountStage()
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
    this.rails.stop()
    this.unmount()
    this.desk.stop()
  }
}
