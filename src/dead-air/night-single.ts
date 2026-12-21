import { translations } from './voice-lines'
import { sideA } from './night-band'
import { Disc, masterTape } from './sleeve-audio'
import { $, btn, icon, t, say, sound } from './ui'
import { slots, writeProgress } from './progress'

function read(): number[] | undefined {
  try {
    const v = JSON.parse(localStorage.getItem(slots.song) || 'null')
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
    writeProgress(slots.song, codes)
  }
  get recorded() {
    return !!this.codes
  }
  forget() {
    this.stop()
    this.codes = undefined
  }
  get active() {
    return this.disc.playing
  }
  private label() {
    return this.active ? t(...translations('lounge-stop')) : t('Сторона А', 'Seite A', 'Side A')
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
      say(t(...translations('lounge-stop')))
      return
    }
    if (!this.codes) return
    if (!sound.musicOutput) {
      say(t(...translations('mix-unmute')))
      return
    }
    sound.music('off')
    this.disc.run(sideA(this.codes), sound.musicOutput)
    if (!this.active) sound.music('cruise')
    this.redraw()
    say(t(...translations('mix-my-tape')))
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
    say(t(...translations('mix-record')))
    try {
      const data = await masterTape(sideA(this.codes))
      if (gen !== this.serial) return
      const a = document.createElement('a'),
        url = URL.createObjectURL(data)
      a.download = 'DEAD-AIR-crew-side-A.wav'
      a.href = url
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 4000)
      say(t(...translations('mix-done')))
    } catch {
      if (gen === this.serial) say(t(...translations('mix-export')))
    } finally {
      if (gen === this.serial) {
        this.exporting = false
        this.redraw()
      }
    }
  }
}
export const single = new Single()
