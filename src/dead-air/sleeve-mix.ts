import { type Pressing, initialPattern, playable, answerAfter, fitsPhrase, speed, collection } from './sleeve'
import { type Song, Disc, masterTape } from './sleeve-audio'
import { listens } from './sleeve-locations'
import { tape } from './profile'
import { walkLine } from './walk-phrase'
import { fitsRequest, requests, requestedNotes } from './sleeve-bonds'
import { $, t, lang, btn, icon, fx, say, sound } from './ui'

const remembered = tape.sleeve
const trackName = (i: number, id: number) =>
  [
    t('Ритм', 'Beat', 'Beat'),
    t('Бас', 'Bass', 'Bass'),
    t('Синт', 'Synth', 'Synth'),
    listens[id * 2].name[lang],
    listens[id * 2 + 1].name[lang],
  ][i]
const clue = (id: number, pattern: number[]) => {
  const n = answerAfter[id]
  if (fitsPhrase(pattern, id))
    return (
      '✦　' +
      t(
        'Совпало. Запиши кассету для третьего финала.',
        'Im Takt. Nimm das Band für den dritten Schluss auf.',
        'In sync. Record the tape for the third ending.'
      )
    )
  const reason = [
    t('Два слога подряд', 'Zwei Silben direkt nacheinander', 'Two consecutive syllables'),
    t('Полтакта до звонка', 'Ein halber Takt bis zum Klingeln', 'Half a bar to the bell'),
    t('Три шага до двери', 'Drei Schritte zur Tür', 'Three steps to the door'),
    t('Пять вспышек маяка', 'Fünf Lichtblitze', 'Five lighthouse flashes'),
    t('Каждый второй удар', 'Jeder zweite Schlag', 'Every other strike'),
    t('Пауза в шесть шагов', 'Sechs Schritte Pause', 'A six-step pause'),
  ][id]
  return (
    reason +
    '. ' +
    t('Повтори A на дорожке B со сдвигом на +', 'Kopiere A auf B, verschoben um +', 'Echo A on B, shifted by +') +
    n +
    t(' по кругу. Оставь паузы.', ' im Kreis. Lass Pausen.', ' around the loop. Leave rests.')
  )
}
const beat = (i: number) => t('Шаг', 'Schritt', 'Step') + ' ' + (i + 1)
export class TapeDesk {
  readonly disc = new Disc()
  song: Song = { id: 0, bpm: 0, pattern: [] }
  private remember: number[][] = []
  private hold = 0
  private exportId = 0
  private working = false
  private cursor = -1
  private request = false
  private score = false
  private demo = false
  private walk = 0
  private recall = false
  open(id: number, request = false, walk = 0) {
    this.walk = request || remembered.scenes[id].trust === 1 ? 0 : walk
    this.recall = false
    this.score = false
    this.request = request
    this.stop()
    const { mix, pattern, bpm } = remembered.scenes[id],
      found = collection(remembered, id)
    this.song = { id, pattern: (mix ? pattern : initialPattern[id]).slice(), bpm: mix ? bpm : [1, 0, 3, 1, 2, 2][id] }
    if (!(found & 1)) this.song.pattern[3] = 0
    if (!(found & 2)) this.song.pattern[4] = 0
    this.remember = []
  }
  private label() {
    return this.active && !this.demo ? t('Стоп', 'Stopp', 'Stop') : t('Слушать', 'Anhören', 'Play')
  }
  get active() {
    return this.disc.playing
  }
  stop() {
    this.exportId++
    this.working = false
    this.cursor = -1
    this.hold = 0
    this.demo = false
    this.disc.stop()
  }
  private allowed(i: number) {
    return i < 3 || !!(collection(remembered, this.song.id) & (1 << (i - 3)))
  }
  get ready() {
    return playable(this.song.pattern) && (!this.request || fitsRequest(this.song.id, this.song.pattern))
  }
  guidance() {
    const { pattern, id } = this.song
    if (!playable(pattern))
      return t('Нужны хотя бы две дорожки.', 'Mindestens zwei Spuren.', 'Use at least two tracks.')
    if (this.request) {
      const part = requests[id]
      if (this.ready)
        return t('Точно! Запишем на плёнку?', 'Genau! Nehmen wir das auf?', 'That’s it! Shall we put it on tape?')
      if (this.demo && !this.score)
        return t(
          'Слушай синт. Следи за золотыми точками.',
          'Hör auf den Synth. Achte auf die goldenen Punkte.',
          'Listen for the synth. Watch for the gold dots.'
        )
      if (!this.score)
        return (
          part.cue[lang] +
          ' ' +
          t('Повтори пример на синте.', 'Spiel das Beispiel auf dem Synth nach.', 'Copy the demo on the synth.')
        )
      return (
        t('Синт. Оставь только шаги ', 'Synth. Nur diese Schritte anlassen ', 'Synth. Only play steps ') +
        part.hits.join(',\u00a0') +
        '.'
      )
    }
    const scene = remembered.scenes[id]
    if (scene.trust === 1 && collection(remembered, id) === 3) {
      return pattern[3] && pattern[4]
        ? t(
            'Слышны обе ленты. Запиши их и поделись наушниками.',
            'Beide Bänder sind zu hören. Nimm sie auf und teile die Kopfhörer.',
            'Both tapes are audible. Record them and share the earphones.'
          )
        : t(
            'Для примирения включи хотя бы по одной ноте на A и B.',
            'Zum Versöhnen mindestens je eine Note auf A und B einschalten.',
            'To make up, play at least one note each on A and B.'
          )
    }
    if (collection(remembered, id) === 3 && !scene.cut) return clue(id, pattern)
    return t(
      'Светящиеся кнопки звучат. Выбери темп и нажми запись.',
      'Leuchtende Tasten erklingen. Tempo wählen und aufnehmen.',
      'Lit pads play. Pick a tempo and press record.'
    )
  }
  draw() {
    const { pattern, id, bpm } = this.song
    const saved = remembered.scenes[id].mix
    return `<div class="mx-board">
     <div class="mx-tools">
       ${btn(
         'spin',
         icon(this.active && !this.demo ? 'pause' : 'play') + this.label(),
         'mx-listen',
         'aria-pressed="' + (this.active && !this.demo) + '"'
       )}
       ${
         this.request
           ? btn(
               'guidebeat',
               this.demo ? t('Стоп', 'Stopp', 'Stop') : t('Пример', 'Beispiel', 'Demo'),
               'mx-guide',
               'aria-pressed="' + this.demo + '"'
             )
           : btn(
               'tempo',
               speed[bpm] + ' BPM',
               '',
               'aria-label="' + t('Сменить темп', 'Tempo wechseln', 'Change tempo') + ' · ' + speed[bpm] + '"'
             )
       }
       ${btn(
         'undo',
         '↶',
         '',
         'aria-label="' + t('Отменить шаг', 'Rückgängig', 'Undo step') + '" ' + (this.remember.length ? '' : 'disabled')
       )}
       ${
         this.request
           ? btn('shownotes', t('Ноты', 'Noten', 'Notes'), 'mx-guide', 'aria-pressed="' + this.score + '"')
           : btn('pattern', t('Рифф', 'Riff', 'Riff'))
       }
     </div>
     <div class="mx-matrix">
       <div class="mx-row mx-count"><span>07　/　${bpm + 1}</span>${Array.from(
      { length: 8 },
      (_, j) => `<b>${j + 1}</b>`
    ).join('')}</div>
       ${(this.request ? pattern.slice(0, 3) : pattern)
         .map((v, row) => {
           const enabled = this.allowed(row),
             name = trackName(row, id)
           return `<div class="mx-row ${
             enabled ? (this.request && row === 2 ? 'mx-target' : '') : 'locked'
           }" style="--channel:${['#f6578c', '#9e96ff', '#44ece0', '#ffbe55', '#ffe895'][row]}">
         ${
           row === 2 && this.walk
             ? btn(
                 'walkriff',
                 name + '<br>↝ ' + t('Эхо', 'Echo', 'Echo'),
                 'mx-walk',
                 'aria-label="' +
                   t(
                     'Перенести ритм прогулки на синт',
                     'Rhythmus vom Spaziergang auf den Synth legen',
                     'Use the walk rhythm on the synth'
                   ) +
                   '"'
               )
             : '<strong>' + (row === 3 ? 'A · ' : row === 4 ? 'B · ' : '') + name + '</strong>'
         }
         ${
           !enabled
             ? btn(
                 'locate' + (id * 2 + row - 3),
                 '＋　' + t('Взять в городе', 'In der Stadt holen', 'Get in town'),
                 'mx-pick'
               )
             : Array.from({ length: 8 }, (_, j) =>
                 btn(
                   'note' + (row * 8 + j),
                   '',
                   'mx-cell' +
                     (row === 2 && (this.score || this.demo) && requests[id].hits.includes(j + 1)
                       ? this.score
                         ? ' written'
                         : ' echo'
                       : ''),
                   'aria-pressed="' + !!(v & (1 << j)) + '" aria-label="' + name + ' · ' + beat(j) + '"'
                 )
               ).join('')
         }
        </div>`
         })
         .join('')}
     </div>
     <div class="mx-status" role="status" data-voice>${this.recall ? walkLine(id, 'echo')[lang] : this.guidance()}</div>
     <div class="mx-bottom">
      ${btn(
        'press',
        icon('cassette') +
          (saved ? t('Перезаписать', 'Neu aufnehmen', 'Re-record') : t('Записать', 'Aufnehmen', 'Record')),
        'hot',
        this.ready ? '' : 'disabled'
      )}
      ${
        this.request || typeof OfflineAudioContext === 'undefined'
          ? ''
          : btn(
              'copywav',
              this.working ? '…' : '↓ WAV',
              '',
              'aria-label="' +
                t('Сохранить WAV', 'WAV speichern', 'Save WAV') +
                '" ' +
                (!this.working && playable(pattern) ? '' : 'disabled')
            )
      }
      ${btn('retire', this.request ? t('Назад', 'Zurück', 'Back') : t('Готово', 'Fertig', 'Done'))}
     </div></div>`
  }
  private preview() {
    const preview = this.demo ? { ...this.song, pattern: [0x11, 0, requestedNotes(this.song.id), 0, 0] } : this.song
    this.disc.run(preview, sound.output)
    this.hold = sound.output ? 0 : 24
    this.cursor = -1
  }
  private restore() {
    const board = $('.mx-board')
    if (!board) return
    const focus = document.activeElement instanceof HTMLElement ? document.activeElement.dataset.action : undefined
    board.outerHTML = this.draw()
    if (focus) $<HTMLButtonElement>('.mx-board [data-action="' + focus + '"]')?.focus({ preventScroll: true })
    if (this.cursor >= 0) this.mark(this.cursor)
  }
  private store() {
    this.remember.push(this.song.pattern.slice())
    if (this.remember.length > 64) this.remember.shift()
  }
  private mark(index: number) {
    if (index < 0) return
    this.cursor = index
    for (const row of document.querySelectorAll('.mx-row')) {
      row.querySelector('.sounding')?.classList.remove('sounding')
      if (index < 8 && !row.classList.contains('locked')) row.children[index + 1]?.classList.add('sounding')
    }
  }
  pulse() {
    if (!this.active) return
    if (this.hold > 0 && sound.output) this.preview()
    else if (this.hold > 0) this.hold--
    this.mark(this.disc.pulse())
  }
  action(act: string, i: number) {
    const { id, pattern } = this.song
    this.recall = false
    switch (act) {
      case 'walkriff':
        if (!this.walk) return false
        if (pattern[2] !== this.walk) this.store()
        pattern[2] = this.walk
        this.recall = true
        say(walkLine(id, 'echo')[lang], 0, { channel: 'phone' })
        break
      case 'shownotes':
        if (!this.request) return false
        this.score = !this.score
        say(this.guidance())
        break
      case 'guidebeat':
        if (!this.request) return false
        if (this.active && this.demo) this.stop()
        else {
          this.demo = true
          this.preview()
        }
        say(this.active ? t('Пример', 'Beispiel', 'Demo') : t('Стоп', 'Stopp', 'Stop'))
        break
      case 'spin':
        if (this.active && !this.demo) this.stop()
        else {
          this.demo = false
          this.preview()
        }
        say(this.active ? t('Слушаем', 'Wiedergabe', 'Playing') : t('Стоп', 'Stopp', 'Stop'))
        break
      case 'tempo':
        this.song.bpm = (this.song.bpm + 1) % speed.length
        if (this.active) this.preview()
        say(speed[this.song.bpm] + ' BPM')
        break
      case 'note': {
        const row = Math.floor(i / 8),
          col = i % 8
        if (!this.allowed(row) || row > 4) return false
        if (this.demo) this.stop()
        this.store()
        pattern[row] ^= 1 << col
        const on = !!(pattern[row] & (1 << col))
        if (this.request && this.ready) say(this.guidance())
        else if (!this.active) {
          fx(on ? 'snap' : 'select')
          say(trackName(row, id) + ' · ' + beat(col) + ' · ' + (on ? t('Да', 'An', 'On') : t('Нет', 'Aus', 'Off')))
        }
        break
      }
      case 'undo': {
        const old = this.remember.pop()
        if (!old) return true
        pattern.splice(0, 5, ...old)
        say(t('Шаг отменён', 'Schritt zurück', 'Undone'))
        break
      }
      case 'pattern':
        this.store()
        pattern.splice(0, 5, ...initialPattern[id].map((v, n) => (this.allowed(n) ? v : 0)))
        say(t('Снова исходный рифф', 'Ursprüngliches Riff', 'Restored the original riff'))
        break
      case 'copywav':
        if (!this.working && playable(pattern)) void this.export()
        return true
      default:
        return false
    }
    this.restore()
    return true
  }
  private async export() {
    const token = ++this.exportId
    this.working = true
    this.restore()
    say(t('Пишу кассету', 'Aufnahme läuft', 'Recording tape'))
    let label = ''
    try {
      const data = await masterTape({ ...this.song, pattern: this.song.pattern.slice() })
      if (token !== this.exportId) return
      const link = document.createElement('a'),
        url = URL.createObjectURL(data)
      link.href = url
      link.download = 'Dead-Air-07-' + (this.song.id + 1) + '.wav'
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 4000)
      label = t('WAV готов', 'WAV fertig', 'WAV ready')
    } catch {
      label = t('Экспорт недоступен', 'Export nicht verfügbar', 'Export unavailable')
    } finally {
      if (token === this.exportId) {
        this.working = false
        this.restore()
        const el = $('.mx-status')
        if (el) el.textContent = label
        say(label)
      }
    }
  }
  save(q: Pressing) {
    if (!this.ready) return false
    q.pattern = this.song.pattern.slice()
    q.mix = 1
    q.bpm = this.song.bpm
    this.stop()
    return true
  }
}
