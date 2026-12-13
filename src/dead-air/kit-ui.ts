import './kit.css'
import { tape, save } from './profile'
import { btn, fx, lang, say, t } from './ui'
import { pack, unpack, type Socket } from './kit'
import { capacity, driftMin } from './kit-control'
import { cards, presets, sockets, charging } from './kit-copy'
import type { Tide } from './tide'

let open = false,
  draft = 0
const paths: Record<string, string> = {
  stock: 'M5 8h14v8H5z M3 12h2 M19 12h2',
  gyro: 'M4 13a8 8 0 1 1 6 7.7 M4 17l-2 4 5-1 M12 12l5-4 M12 10a2 2 0 1 0 0 4 2 2 0 1 0 0-4',
  winch: 'M4 5h16v6H4z M8 5v6 M12 5v6 M16 5v6 M12 11v4l3 2a3 3 0 1 1-6 1',
  mirror: 'M12 2l8 3v6c0 5-3 8-8 11-5-3-8-6-8-11V5z M12 5v13 M9 8l-2 2 2 2 M15 8l2 2-2 2',
  decoy:
    'M12 14a2 2 0 1 1 0-4 2 2 0 1 1 0 4 M7 7a7 7 0 0 0 0 10 M17 7a7 7 0 0 1 0 10 M4 4a11 11 0 0 0 0 16 M20 4a11 11 0 0 1 0 16',
  repeat: 'M20 4v5h-5 M4 20v-5h5 M4 10a8 8 0 0 1 15-2 M20 14a8 8 0 0 1-15 2',
  phase: 'M11 3a9 9 0 0 0 0 18 M9 6l7 6-7 6 M15 6l7 6-7 6',
}
function glyph(symbol: string) {
  return (
    '<svg class="kit-glyph" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    paths[symbol] +
    '"/></svg>'
  )
}
const title = () => t('Сборка для города', 'Stadtausrüstung', 'City loadout')
const name = (code: number) =>
  presets.find((p) => p.code === code)?.name[lang] ?? t('Своя схема', 'Eigene Wahl', 'Custom')
const only = () =>
  t('Только в городе · смена бесплатна', 'Nur in der Stadt · kostenloser Umbau', 'City only · free to switch')
function lead(code: number) {
  return (
    presets.find((p) => p.code === code)?.plan[lang] ||
    t(
      'Совмести три модуля под свой маршрут.',
      'Wähle die Module passend zu deiner Route.',
      'Mix modules to suit your route.'
    )
  )
}
function voice(code: number) {
  return [
    name(code),
    ...unpack(code).map((slot, i) => sockets[i][lang] + ' ' + cards[i][slot].name[lang]),
    lead(code),
  ].join('. ')
}
const pressed = (on: boolean) => 'aria-pressed="' + on + '"'
function fullPanel() {
  const layout = unpack(draft)
  const changed = draft !== tape.kit
  const preset = presets.map((p, i) => btn('kit' + (3 + i), p.name[lang], '', pressed(p.code === draft))).join('')
  const body = layout
    .map((slot, i) => {
      const m = cards[i][slot]
      const options = cards[i]
        .map((pick, j) =>
          btn('kit' + (10 + i * 3 + j), glyph(pick.symbol) + '<b>' + pick.name[lang] + '</b>', '', pressed(slot === j))
        )
        .join('')
      return `<section class="kit-slot kit-slot-${i}">
     <h3>0${i + 1}　${sockets[i][lang]}</h3>
     <div class="kit-options" role="group" aria-label="${sockets[i][lang]}">${options}</div>
     <p>${m.action[lang]}</p>
     ${m.price ? `<p class="kit-cost"><b aria-hidden="true">−</b> ${m.price[lang]}</p>` : ''}
   </section>`
    })
    .join('')
  return `<div id="kit-board">
     <div class="kit-types" role="group" aria-label="${t(
       'Готовые сборки',
       'Voreinstellungen',
       'Presets'
     )}">${preset}</div>
     <div class="kit-lead">${lead(draft)}</div>
     ${body}
     ${layout[2] ? `<div class="kit-charge"><b aria-hidden="true">▰▰▰</b> ${charging[lang]}</div>` : ''}
     <div class="kit-actions">
       ${btn('kit2', t('Отмена', 'Abbrechen', 'Cancel'))}
       ${btn(
         'kit1',
         changed ? t('Установить', 'Einbauen', 'Install') : t('Установлено', 'Eingebaut', 'Installed'),
         'kit-apply',
         changed ? '' : 'disabled'
       )}
     </div>
   </div>`
}
export function kitPanel() {
  // Closing the parent screen discards the preview. Rendering a language
  // change, on the other hand, keeps the unsaved choices visible.
  if (open && !document.getElementById('kit-rig')) open = false
  const installed = tape.kit
  const shown = open ? draft : installed
  const caption =
    open && draft !== installed ? t('Установлено · ', 'Eingebaut · ', 'Installed · ') + name(installed) : only()
  const marks = unpack(shown)
    .map((n, i) => '<i class="kit-slot-' + i + (n ? '' : ' blank') + '">' + glyph(cards[i][n].symbol) + '</i>')
    .join('')
  const summary = `<span><b>${title()} · ${name(
    shown
  )}</b><small>${caption}</small></span><i class="kit-pins">${marks}</i><strong aria-hidden="true">${
    open ? '−' : '+'
  }</strong>`
  return `<div id="kit-rig">${btn(
    'kit0',
    summary,
    'kit-expand',
    'aria-expanded="' + open + '"' + (open ? ' aria-controls="kit-board"' : '')
  )}
 ${open ? fullPanel() : ''}</div>`
}
export function kitAction(i: number, render: () => void) {
  if (!document.getElementById('kit-rig')) return
  let note = ''
  let focus = i
  if (i === 0 || i === 2) {
    open = i === 0 && !open
    draft = tape.kit
    focus = 0
    note = open ? [title(), only(), voice(draft)].join('. ') : voice(draft)
  } else if (!open) return
  else if (i === 1) {
    if (draft === tape.kit) return
    tape.kit = draft
    save()
    open = false
    focus = 0
    note = t('Установлено. ', 'Eingebaut. ', 'Installed. ') + voice(draft)
    fx('coin')
  } else if (i >= 3 && i < 3 + presets.length) {
    draft = presets[i - 3].code
    note = voice(draft)
  } else if (i >= 10 && i < 19) {
    const axis = Math.floor((i - 10) / 3)
    const which = ((i - 10) % 3) as Socket
    const layout = unpack(draft)
    layout[axis] = which
    draft = pack(layout)
    const m = cards[axis][which]
    note = [sockets[axis][lang], m.name[lang], m.action[lang]].join('. ') + (m.price ? ' ' + m.price[lang] : '')
  } else return
  render()
  const next = document.querySelector<HTMLElement>('#kit-rig [data-action="kit' + focus + '"]')
  next?.focus({ preventScroll: true })
  next?.scrollIntoView({ block: 'nearest' })
  say(note)
}

// Reuse the two controls. The rider can see the exit cue while a decoy
// counts down and the replay meter fills, even on a narrow phone.
export const kitHud = () => `
  <small id="kit-thrust" hidden></small>
  <small id="kit-hud" hidden>
    <b><svg viewBox="0 0 16 16" aria-hidden="true">
      <circle cx="8" cy="8" r="6" stroke="currentColor" opacity=".25"/>
      <circle cx="8" cy="8" r="6" stroke="currentColor" pathLength="100" stroke-dasharray="var(--kit-time,0) 100"/>
    </svg><strong></strong></b>
    <i aria-hidden="true"><em></em><em></em><em></em></i>
  </small>`
function updateThrust(g: Tide, active: boolean) {
  const el = document.getElementById('kit-thrust')
  const button = document.querySelector<HTMLButtonElement>('#port .pr-keys [data-port="sprint"]')
  if (!el || !button) return
  const k = g.kit,
    exit = k.drift >= driftMin
  const mode = !active
    ? ''
    : k.tow
    ? cards[0][2].name[lang]
    : exit
    ? t('Газ!', 'Gas!', 'Go!')
    : k.drift
    ? t('Занос', 'Drift', 'Drift')
    : k.launch > 0
    ? t('Тяга', 'Schub', 'Boost')
    : ''
  if (!mode) {
    if (!el.hidden) {
      el.hidden = true
      button.classList.remove('kit-riding')
      button.removeAttribute('aria-label')
    }
    return
  }
  if (el.parentElement !== button) button.append(el)
  if (el.hidden) {
    el.hidden = false
    button.classList.add('kit-riding')
  }
  if (el.textContent !== mode) el.textContent = mode
  const label = t('Рывок', 'Sprint', 'Sprint') + ' · ' + mode
  if (button.getAttribute('aria-label') !== label) button.setAttribute('aria-label', label)
  const tone = exit || k.launch ? 'go' : 'load'
  if (el.dataset.tone !== tone) el.dataset.tone = tone
  el.style.setProperty('--kit-time', Math.round(k.slideFraction * 100) + '%')
}
export function kitUpdate(g: Tide) {
  const el = document.getElementById('kit-hud')
  if (!el) return
  const button = document.querySelector<HTMLButtonElement>('#port [data-port="pulse"]')
  if (!button) return
  const k = g.kit
  const active = !!k.code && !g.p.room && !g.p.radio.on
  if (active || !el.hidden) updateThrust(g, active)
  if (!active) {
    if (!el.hidden) {
      el.hidden = true
      button.classList.remove('kit-second')
      button.removeAttribute('title')
      button.removeAttribute('aria-label')
    }
    return
  }
  if (el.parentElement !== button) button.append(el)
  if (el.hidden) el.hidden = false
  const ready = k.ready(g)
  const mode = ready
    ? cards[2][k.buffer].name[lang]
    : k.phase > 0
    ? cards[2][2].name[lang]
    : k.mirror > 0
    ? cards[1][1].name[lang]
    : k.lure
    ? cards[1][2].name[lang]
    : k.pulse !== 0 && (k.pulse === 1 || !g.p.below) && g.cooldown <= 0
    ? cards[1][k.pulse].name[lang]
    : ''
  button.classList.toggle('kit-second', !!mode)
  const title = ready ? t('Нажми ещё раз', 'Erneut drücken', 'Press again') + ' · ' + mode : name(k.code)
  if (button.title !== title) button.title = title
  const label = el.querySelector('strong')!
  if (label.textContent !== mode) label.textContent = mode
  const clock = el.querySelector('svg')!
  const fraction = Math.round(k.fieldFraction * 100)
  if (clock.style.getPropertyValue('--kit-time') !== String(fraction)) {
    clock.style.setProperty('--kit-time', String(fraction))
    clock.style.display = fraction ? '' : 'none'
  }
  const meter = el.lastElementChild as HTMLElement
  if (meter.hidden !== !k.buffer) meter.hidden = !k.buffer
  if (k.buffer) {
    const c = Math.min(capacity, k.charge)
    for (let i = 0; i < capacity; i++) {
      const n = (100 * Math.max(0, Math.min(1, c - i))).toFixed(0) + '%'
      const slot = meter.children[i] as HTMLElement
      if (slot.style.getPropertyValue('--kit-fill') !== n) slot.style.setProperty('--kit-fill', n)
    }
  }
  const tone = ready ? 'ready' : k.phase || k.mirror || k.lure ? 'field' : 'idle'
  if (el.dataset.tone !== tone) el.dataset.tone = tone
  const accessible = [
    sockets[1][lang],
    ready ? title : mode,
    g.cooldown > 0 && !ready ? Math.ceil(g.cooldown) + ' s' : '',
    k.buffer ? Math.floor(k.charge) + ' / ' + capacity : '',
  ]
    .filter(Boolean)
    .join(' · ')
  if (button.getAttribute('aria-label') !== accessible) button.setAttribute('aria-label', accessible)
}
