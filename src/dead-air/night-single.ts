import { sideA } from './night-band'
import { Disc, masterTape } from './sleeve-audio'
import { $, btn, icon, t, say, sound } from './ui'

const name = 'dead-air.89.9.side.1'
function read(): number[] | undefined {
  try {
    const v = JSON.parse(localStorage.getItem(name) || 'null')
    if (Array.isArray(v) && v.length === 3 && v.every((x) => Number.isInteger(x) && x >= 0 && x < 16384)) return v
  } catch {
    /* no disk needed */
  }
}
class Single {
  private codes = read()
  private disc = new Disc()
  private exporting = false
  private serial = 0
  save(codes: number[]) {
    this.codes = codes.slice()
    try {
      localStorage.setItem(name, JSON.stringify(codes))
    } catch {
      /* Available until the tab closes. */
    }
  }
  get active() {
    return this.disc.playing
  }
  private label() {
    return this.active ? t('Стоп', 'Stopp', 'Stop') : t('Сторона А', 'Seite A', 'Side A')
  }
  buttons() {
    if (!this.codes) return ''
    const title = t('Ваша последняя запись', 'Eure letzte Aufnahme', 'Your latest recording')
    const download = t('Скачать трек', 'Stück speichern', 'Download track')
    return `<div class="night-song">${btn(
      'band',
      icon(this.active ? 'pause' : 'play') + this.label(),
      '',
      'aria-pressed="' + this.active + '" title="' + title + '"'
    )}${btn(
      'wav',
      this.exporting ? '…' : 'WAV ↧',
      '',
      'title="' + download + '" aria-label="' + download + ' WAV" ' + (this.exporting ? 'disabled' : '')
    )}</div>`
  }
  private redraw() {
    const current = $('.night-song')
    if (current) current.outerHTML = this.buttons()
  }
  play() {
    if (this.active) {
      this.stop()
      say(t('Стоп', 'Stopp', 'Stop'))
      return
    }
    if (!this.codes) return
    if (!sound.musicOutput) {
      say(t('Включи звук', 'Ton einschalten', 'Turn on sound'))
      return
    }
    sound.music('off')
    this.disc.run(sideA(this.codes), sound.musicOutput)
    if (!this.active) sound.music('cruise')
    this.redraw()
    say(t('Играет ваша кассета', 'Euer Band läuft', 'Playing your tape'))
  }
  stop() {
    this.serial++
    this.exporting = false
    if (this.active) {
      this.disc.stop()
      sound.music('cruise')
    }
    this.redraw()
  }
  async export() {
    if (!this.codes || this.exporting) return
    const gen = ++this.serial
    this.exporting = true
    this.redraw()
    say(t('Пишу кассету', 'Aufnahme läuft', 'Recording tape'))
    try {
      const data = await masterTape(sideA(this.codes))
      if (gen !== this.serial) return
      const a = document.createElement('a'),
        url = URL.createObjectURL(data)
      a.download = 'DEAD-AIR-crew-side-A.wav'
      a.href = url
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 4000)
      say(t('Запись готова', 'Aufnahme fertig', 'Recording ready'))
    } catch {
      if (gen === this.serial) say(t('Экспорт недоступен', 'Export nicht verfügbar', 'Export unavailable'))
    } finally {
      if (gen === this.serial) {
        this.exporting = false
        this.redraw()
      }
    }
  }
}
export const single = new Single()
