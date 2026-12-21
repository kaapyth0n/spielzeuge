import type { dateStage } from './date-stage'
import type { NightMood } from './night-stage'
import { tape } from './profile'
import { greeting } from './sleeve-bonds'
import { nights } from './sleeve-stories'
import { contacts, places, line, type Text } from './story'
import { $, btn, icon, lang, t, sound } from './ui'
import { tone } from './synth'
import { translations, script } from './voice-lines'
import { dateQuestion, strollLabel } from './world'
import './date.css'

let makeStage: typeof dateStage | undefined

const offers = [
  script['meet-vega-tape'],
  script['meet-ruslan-tape'],
  script['meet-kira-tape'],
  script['meet-sol-tape'],
  script['meet-grom-tape'],
  script['meet-nika-tape'],
]

// A clumsy reply can open a different conversation. Only the speaker's
// immediate reaction can lead here. The earlier slight stays on the sleeve.
const gestures = [
  {
    prompt: line('Попросить показать снимок', 'Nach einem Foto fragen', 'Ask to see one'),
    reply: script['meet-vega-stay'],
  },
  {
    prompt: line('Разлить чай на двоих', 'Tee für zwei einschenken', 'Pour tea for two'),
    reply: script['meet-ruslan-stay'],
  },
  {
    prompt: line('Посветить сквозь конверт', 'Den Umschlag durchleuchten', 'Hold the envelope to the light'),
    reply: script['meet-kira-stay'],
  },
  {
    prompt: line('Отдать Соль компас', 'Sol den Kompass geben', 'Hand Sol the compass'),
    reply: script['meet-sol-stay'],
  },
  {
    prompt: line(
      'Прости. Я уберу свои перчатки.',
      'Tut mir leid. Ich ziehe meine aus.',
      'I’m sorry. I’ll take mine off.'
    ),
    reply: script['meet-grom-stay'],
  },
  {
    prompt: line('Выключить запись и подождать', 'Das Band anhalten und warten', 'Stop the tape and wait'),
    reply: script['meet-nika-stay'],
  },
]

export function stay(id: number, reply?: Text) {
  const q = tape.sleeve.scenes[id]
  if (reply !== nights[id].stumble || q.cut || q.trust === 1 || !(q.slight & 2) || tape.relations[id] !== 1) return
  tape.relations[id]++
  tape.xp += 25
  return gestures[id].reply
}

export function dateBadge(id: number) {
  const opportunity = dateQuestion(id)
  if (!opportunity) return ''
  const label =
    opportunity.source === 'call'
      ? t('Ответить на звонок', 'Auf den Anruf antworten', 'Answer a call')
      : t('Вспомнить прогулку', 'An den Spaziergang erinnern', 'Recall the walk')
  return `<span class="meet-badge" title="${label}" role="img" aria-label="${label}">${icon('radio')}</span>`
}

// A different quiet fifth for each partner. Use the effects
// bus, so turning down speech alone never makes the confirmation louder.
export function answerChime(id: number) {
  const out = sound.output
  if (!out || !sound.hasEffects) return
  try {
    const root = [329.63, 196, 440, 392, 164.81, 293.66][id]
    const at = out.context.currentTime
    tone(out, at, root, 0.34, 0.054, { attack: 0.015, pan: -0.19 })
    tone(out, at + 0.066, root * 1.5, 0.43, 0.038, { attack: 0.021, pan: 0.19 })
  } catch {
    // A closed audio context has no effect on the reply or the save.
  }
}

export class Meeting {
  private camera: ReturnType<typeof dateStage>
  private canvas?: HTMLCanvasElement
  private view?: HTMLElement
  private actor = -1
  private reduced = false
  private clock = 0
  private shot = 0
  private mood: NightMood = 'calm'
  private text = ''

  html(id: number, field: boolean, reply: Text | undefined, level: string) {
    const person = contacts[id],
      night = nights[id],
      v = tape.relations[id]
    const q = tape.sleeve.scenes[id]
    const resolved = q.cut || v === 3
    const hurt = q.trust === 1
    const awkward = (v === 0 && q.slight & 1) || (v === 1 && q.slight & 2)
    const declined = reply === night.place || reply === night.stumble
    const topic = field && !reply ? dateQuestion(id) : undefined
    const invitation = field && !hurt && !declined ? strollLabel(id) : ''
    this.text = (reply ?? (resolved ? greeting(id, q) : v === 0 ? person[3] : v === 1 ? person[4] : offers[id]))[lang]
    this.shot = hurt || declined ? 4 : reply === gestures[id].reply ? 6 : reply ? 5 : resolved ? 3 : v
    this.mood = hurt
      ? 'sad'
      : declined
      ? 'guarded'
      : reply || resolved || v === 2
      ? 'warm'
      : awkward
      ? 'guarded'
      : 'calm'
    const carriage = btn(
      'carriage' + id,
      icon('play') +
        (hurt
          ? t('Попробовать помириться', 'Versöhnung versuchen', 'Try to make up')
          : t(...translations('menu-car')) + ' · ' + night.name[lang]),
      'hot'
    )
    const options = reply
      ? (reply === night.stumble ? btn('stay', gestures[id].prompt[lang], 'meet-ask') : '') +
        btn(
          'talk',
          declined
            ? t('Попробовать иначе', 'Anders versuchen', 'Try another way')
            : t('Я слушаю', 'Ich höre zu', 'I’m listening')
        )
      : resolved
      ? carriage + btn('people', t('К команде', 'Zur Crew', 'Back to crew'))
      : v === 0
      ? places.map((p, i) => btn('place' + i, p[lang])).join('')
      : v === 1
      ? (id % 2 ? [1, 0] : [0, 1]).map((i) => btn('answer' + i, person[i === 0 ? 5 : 6][lang])).join('')
      : btn(
          'arrange' + id,
          icon('cassette') + t('Сыграть вместе · бесплатно', 'Zusammen spielen · gratis', 'Play together · free'),
          'hot'
        ) +
        btn(
          'gift',
          t('Подарить кассету', 'Kassette schenken', 'Give a mixtape') + ' · 50 ₡',
          '',
          tape.cash < 50 ? 'disabled' : ''
        ) +
        (q.pledge ? carriage : '')
    const special = topic ? btn('ask' + id, icon('radio') + topic.prompt[lang], 'meet-ask') : ''
    const replay = t('Повторить реплику', 'Satz wiederholen', 'Replay line')
    const mic =
      id === tape.hero
        ? t('Вы у пульта 89.9', 'Du am Pult von 89.9', 'You at the 89.9 console')
        : t('У микрофона', 'Am Mikrofon', 'On mic') + ' · ' + contacts[tape.hero][0][lang]
    const place = v || q.cut ? places[id % 3][lang] : t('На связи', 'Am Funk', 'On the line')
    return `<section class="encounter" data-shot="${this.shot}" data-link="${!v && !resolved}">
      <div class="meet-stage">
        <div class="portrait" aria-hidden="true" style="background-image:url(/dead-air/art/${
          this.shot === 6 ? 'stay' : 'meet'
        }${id}.webp)"></div>
        ${!v && !resolved ? '<span class="meet-link" aria-hidden="true">' + icon('radio') + ' 89.9</span>' : ''}
        <header><small>${person[1][lang]} / ${person[2]}</small><h1>${person[0][lang]}</h1></header>
      </div>
      <article>
        <div class="meet-status"><span>${place}</span>${level}<b>${tape.cash} ₡</b></div>
        <div class="meet-line">
          <p data-voice>${this.text}</p>
          ${btn('replayDate', icon('sound'), 'meet-replay', `aria-label="${replay}" title="${replay}"`)}
        </div>
        <div class="choices"><span class="meet-person">${mic}</span>${special}${options}${invitation}</div>
      </article>
    </section>`
  }

  mount(id: number) {
    document.querySelectorAll<HTMLButtonElement>('.encounter .choices button').forEach((button, i) => {
      button.dataset.key = String(i + 1)
      button.setAttribute('aria-keyshortcuts', String(i + 1))
    })
    if (this.actor !== id) {
      this.dispose()
      this.actor = id
      this.reduced = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      this.canvas ??= document.createElement('canvas')
      this.canvas.setAttribute('aria-hidden', 'true')
      if (!makeStage)
        void import('./date-stage')
          .then((module) => {
            makeStage = module.dateStage
          })
          .catch(() => {
            // The still in this shot also works on a disconnected train.
          })
    }
    this.view = $('.meet-stage')
    if (this.canvas) this.view.prepend(this.canvas)
    if (this.camera && !this.camera.warming) this.view.classList.add('live')
    this.clock = 1
  }

  replay() {
    this.camera?.replay()
  }

  frame(dt: number) {
    if (!this.view || !this.canvas || !makeStage || document.hidden) return
    this.clock += dt
    if (this.clock < (this.reduced ? 1 / 15 : 1 / 60) - 0.001) return
    try {
      this.camera ??= makeStage(this.canvas, this.actor, this.reduced)
      if (this.camera?.warming) return
      if (this.camera?.step(Math.min(this.clock, 0.1), this.text, this.mood, this.shot)) {
        this.clock = 0
        this.view.classList.add('live')
        this.view.classList.toggle('detail', this.camera.detail)
        return
      }
    } catch {
      // A GPU reset should never leave the player facing an empty chair.
    }
    this.dispose()
  }

  dispose() {
    this.view?.classList.remove('live')
    this.view = undefined
    this.actor = -1
    this.camera?.dispose()
    this.camera = undefined
  }
}
