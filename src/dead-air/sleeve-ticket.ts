import { translations } from './voice-lines'
import { tape, save } from './profile'
import { btn, fx, icon, lang, sound, t } from './ui'
import { Disc } from './sleeve-audio'
import { calls, ticketTitle, takes, ticketSong, lostPiano } from './ticket-audio'
import { bus, tone } from './synth'
import './ticket.css'

export function ticketButton() {
  if (!tape.purr) return ''
  return btn(
    'ticket',
    icon('cassette') +
      ' ' +
      ticketTitle[lang] +
      ' · ' +
      (tape.ticket43 ? takes[tape.ticket43 - 1][lang] : tape.ticketStamps + ' / 3'),
    'nt-stub'
  )
}
function paper() {
  const n = tape.ticketStamps
  const punches = Array.from({ length: 3 }, (_, i) => `<i class="${i < n ? 'punched' : ''}">${i + 1}</i>`).join('')
  return `<div class="tk-paper">
 <b>07</b>
 <div><small>${t('До рассвета', 'Bis zum Morgen', 'Until dawn')}</small>
 <strong>${
   n === 3 ? t('Водителю', 'Für den Fahrer', 'For the driver') : t('Место у окна', 'Fensterplatz', 'Window seat')
 }</strong>
 <div aria-hidden="true">${punches}</div></div>
 <span>№ 43</span>
 <svg aria-hidden="true" viewBox="0 0 52 42" fill="currentColor">
  <path d="M7 39c-7-7-2-26 0-35 5 0 10 5 12 9 4-1 10-1 14 0 3-5 7-8 12-10 3 12 8 24 0 36H7Z"/>
  <g fill="#ffc388"><path d="m9 21 12 4c-6 7-13 3-12-4Zm34 0-12 4c6 7 13 3 12-4ZM23 30h6l-3 3Z"/>
  <circle cx="3" cy="33" r="2"/><circle cx="49" cy="33" r="2"/></g>
 </svg>
 </div>`
}
const narration = (s: string) => `<p data-voice>${s}</p>`
const hint = (s: string) => `<p class="nt-small">${s}</p>`
const release = () => btn('unticket', t('К столику', 'Zurück zum Tisch', 'Back to the table'), 'nt-ghost')

export class Ticket {
  private disc = new Disc()
  private audio?: GainNode
  private wrong = false
  private chosen = 0
  private flash = false
  private justSaved = false
  get saved() {
    return this.justSaved
  }
  open() {
    this.wrong = this.justSaved = false
    this.chosen = tape.ticket43
    this.flash = false
  }
  stop() {
    this.disc.stop()
    if (this.audio) {
      try {
        this.audio.disconnect()
      } catch {}
      this.audio = undefined
    }
  }
  private play(i: number) {
    const out = sound.output
    if (!out || document.hidden) return
    try {
      if (i < 3) {
        this.audio = bus(out, 0.42)
        const at = out.context.currentTime
        if (i === 2) {
          // A double click, first the spring, then the jaws of the punch.
          tone(this.audio, at, 1180, 0.042, 0.25, { wave: 'triangle', to: 280, glide: 0.03, attack: 0.001 })
          tone(this.audio, at + 0.096, 820, 0.062, 0.28, { wave: 'triangle', to: 180, glide: 0.035, attack: 0.001 })
        }
        lostPiano(this.audio, at + (i === 2 ? 0.2 : 0), i)
      } else if (this.chosen) {
        this.disc.run(ticketSong(this.chosen), out)
      }
    } catch {
      this.stop()
    }
  }
  private memory() {
    const n = tape.ticketStamps
    if (this.wrong) return n === 0 ? t(...translations('punch-wrong')) : t(...translations('punch-last'))
    if (n === 0) return t(...translations('punch-mice'))
    if (n === 1) return t(...translations('punch-six'))
    return t(...translations('punch-mic'))
  }
  draw() {
    const done = tape.ticketStamps === 3
    if (!done) {
      const cards = [1, 2, 0].map((i, k) => {
        const punched = i < tape.ticketStamps
        return btn(
          'splice' + i,
          `<b>${punched ? '✓ ' + (i + 1) : k + 1}</b><span>${calls[i][lang]}</span>`,
          'nt-choice tk-card' + (punched ? ' nt-heard' : ''),
          punched ? 'disabled' : ''
        )
      })
      return paper() + narration(this.memory()) + cards.join('') + `<footer>${release()}</footer>`
    }
    if (this.justSaved) {
      const text =
        tape.sleeve.scenes[1].trust === 1
          ? t(...translations('punch-thanks'))
          : tape.ticket43 === 1
            ? t(...translations('punch-drummer'))
            : t(...translations('punch-lap'))
      return (
        paper() +
        narration(text) +
        hint(
          t('Кассета на карте города', 'Tape auf dem Stadtplan', 'Tape on the city map') +
            ' · ' +
            takes[tape.ticket43 - 1][lang]
        ) +
        btn('world', t('В порт', 'Zum Hafen', 'Go to the port'), 'hot') +
        `<footer>${btn('repress', t('Другая сторона', 'Andere Seite', 'Other side'))}${release()}</footer>`
      )
    }
    const words = tape.ticket43 ? t(...translations('punch-side')) : t(...translations('punch-for-me'))
    const sides = takes
      .map((title, i) =>
        btn(
          'sidecut' + (i + 1),
          `<b>${'AB'[i]}</b><span>${title[lang]}<em>${
            i === 0 ? t('Пианино и бас', 'Klavier und Bass', 'Piano and bass') : t('Ноктюрн', 'Nachtstück', 'Nocturne')
          } · ${i === 0 ? 124 : 102} BPM</em></span>`,
          'nt-choice' + (this.chosen === i + 1 ? ' nt-heard' : ''),
          'aria-pressed="' + (this.chosen === i + 1) + '"'
        )
      )
      .join('')
    return (
      paper() +
      narration(words) +
      sides +
      btn(
        'pressfare',
        t('Записать для города', 'Für die Stadt aufnehmen', 'Record for the city'),
        'hot',
        this.chosen ? '' : 'disabled'
      ) +
      `<footer>${release()}</footer>`
    )
  }
  get spoken() {
    if (this.flash) return takes[this.chosen - 1][lang]
    return ''
  }
  act(action: string, i: number) {
    this.flash = false
    if (action === 'splice' && tape.ticketStamps < 3 && calls[i] && i >= tape.ticketStamps) {
      this.stop()
      this.wrong = tape.ticketStamps !== i
      if (!this.wrong) {
        tape.ticketStamps++
        save()
        fx('snap')
        this.play(i)
      }
    } else if (action === 'sidecut' && tape.ticketStamps === 3 && takes[i - 1]) {
      this.stop()
      this.chosen = i
      this.flash = true
      this.play(3)
    } else if (action === 'pressfare' && tape.ticketStamps === 3 && this.chosen && !this.justSaved) {
      if (!tape.ticket43 && tape.sleeve.scenes[1].trust !== 1) tape.relations[1] = Math.min(3, tape.relations[1] + 1)
      tape.ticket43 = this.chosen
      this.justSaved = true
      save()
      fx('coin')
    } else if (action === 'repress' && this.justSaved) {
      this.justSaved = false
    } else return false
    return true
  }
}
