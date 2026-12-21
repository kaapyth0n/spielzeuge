import { clearKeys, releaseMenu } from './controls'
import { single } from './night-single'
import { eraseProgress, sessionOnly } from './progress'
import { tape } from './profile'
import { contacts } from './story'
import { activate, cancelLine, fx, icon, lang, newGameLabel, say, t } from './ui'
import { translations } from './voice-lines'
import './navigation.css'

export function confirmation(kind: 'restart' | 'leave', dismiss: () => void, proceed: () => void) {
  const restart = kind === 'restart'
  const temporary = restart && sessionOnly()
  const question = t(...translations(!restart ? 'menu-leave' : temporary ? 'menu-session' : 'menu-reset'))
  const title = restart ? newGameLabel() : t(...translations('menu-home'))
  const confirm = !restart
    ? t('Покинуть комнату', 'Raum verlassen', 'Leave room')
    : temporary
      ? t('Начать заново', 'Neu beginnen', 'Start over')
      : t('Удалить и начать', 'Löschen und starten', 'Delete and start')
  const detail = t(
    'Сбросятся задания в порту, архив, отношения, прокачка и рекорды. Язык и настройки останутся.',
    'Hafenaufträge, Archiv, Beziehungen, Upgrades und Rekorde werden zurückgesetzt. Sprache und Einstellungen bleiben erhalten.',
    'Port missions, archive, relationships, upgrades and records will reset. Your language and settings will stay the same.'
  )
  const dialog = document.createElement('dialog')
  dialog.className = 'nav-confirm'
  dialog.dataset.confirm = kind
  dialog.setAttribute('aria-labelledby', 'nav-title')
  dialog.setAttribute('aria-describedby', 'nav-question')
  dialog.innerHTML = `<div class="nav-copy">
    <div class="nav-tape">${icon(restart ? 'cassette' : 'net')} 89.9 FM
      ${restart ? `<b>${contacts[tape.hero][0][lang]} · ${tape.xp} XP</b>` : ''}
    </div>
    <h2 id="nav-title">${title}</h2>
    <p id="nav-question">${question}</p>
    ${restart ? `<p class="nav-detail">${detail}</p>` : ''}
    ${
      restart && single.recorded
        ? `<label><input type="checkbox" name="eraseSong">${t(...translations('menu-erase-song'))}</label>`
        : ''
    }
    <div class="nav-error" role="alert"></div>
  </div>
  <div class="nav-buttons">
    <button type="button" data-choice="cancel" autofocus>${t(...translations('menu-cancel'))}</button>
    <button type="button" data-choice="confirm">${confirm}</button>
  </div>`

  const song = dialog.querySelector('input')
  const cancel = dialog.querySelector<HTMLButtonElement>('[data-choice=cancel]')!
  const accept = dialog.querySelector<HTMLButtonElement>('[data-choice=confirm]')!
  const close = () => {
    dialog.close()
    dialog.remove()
    clearKeys()
    releaseMenu()
    cancelLine()
    dismiss()
  }
  if (song) song.onchange = () => say(t(...translations(song.checked ? 'menu-erase-song' : 'menu-keep-song')))
  cancel.onclick = () => {
    close()
    say(t(...translations('menu-cancel')))
  }
  dialog.oncancel = (e) => {
    e.preventDefault()
    cancel.click()
  }
  dialog.onkeydown = (e) => {
    e.stopPropagation()
    if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault()
  }
  accept.onclick = () => {
    activate()
    const eraseSong = !!song?.checked
    if (restart && !eraseProgress(eraseSong, temporary)) {
      const error = t(...translations('menu-failed'))
      dialog.querySelector('.nav-error')!.textContent = error
      say(error)
      return
    }
    if (eraseSong) single.forget()
    close()
    fx('select')
    proceed()
  }
  document.body.append(dialog)
  clearKeys()
  dialog.showModal()
  cancel.focus({ preventScroll: true })
  say(question)
  const choices = song ? [song, cancel, accept] : [cancel, accept]
  return {
    close,
    pad(press: number) {
      if (press & 2) return cancel.click()
      const index = choices.findIndex((b) => b === document.activeElement)
      if (press & 61440) {
        const step = press & (8192 | 32768) ? 1 : -1
        choices[(Math.max(0, index) + choices.length + step) % choices.length].focus()
      } else if (press & 1) (choices[index] ?? cancel).click()
    },
  }
}
