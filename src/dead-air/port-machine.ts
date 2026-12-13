import type { Cue } from './port-relics'
import type { Tide } from './tide'
import { btn, lang, t } from './ui'

function reels() {
  return `<span class="pr-cassette" aria-hidden="true"><i></i><b></b><i></i></span>`
}
const marks: Record<string, string> = {
  again: '↺',
  play: '▶',
  flip: '↺',
  sync: '≋',
  how: '?',
  dial: '◉',
  ring: '━',
  knock: '●',
}
export function controls(g: Tide, cue: Cue) {
  const r = g.p.radio,
    keys = cue.choices.map((q) => q.key)
  const relay = keys.includes('left'),
    taps = keys.includes('knock')
  const tape = keys.includes('play'),
    mixer = keys.includes('sync')
  const special = relay || taps || tape || mixer
  const options = cue.choices
    .map(({ key, label }, i) => {
      const icon = marks[key] || ''
      const lit = !!(r.patch & (1 << i))
      const slot = '<kbd aria-hidden="true">' + (i + 1) + '</kbd>'
      let content = slot + '<span>' + label[lang] + '</span>'
      if (relay) content = `<i aria-hidden="true"></i>` + content
      else if (special) content = `<b aria-hidden="true">${icon}</b>` + content
      return btn(
        'pick' + i,
        content,
        special ? 'pr-pad' : i === 0 ? 'hot' : '',
        `aria-keyshortcuts="${i + 1}" data-choice="${key}"` + (relay ? ' aria-pressed="' + lit + '"' : '')
      )
    })
    .join('')
  if (!special) return options
  const row = `<div class="pr-deck ${keys.includes('again') ? 'pr-replay' : ''} ${
    relay ? 'pr-grid' : taps ? 'pr-bell' : 'pr-play'
  }">${options}</div>`
  if (relay) return row
  if (taps) {
    const count = r.bus ? r.pattern.length : 3
    return (
      `<div class="pr-led" role="img" aria-label="${t('Ответ', 'Antwort', 'Response')} ${
        r.taps.length
      }/${count}">${Array.from(
        { length: count },
        (_, i) => `<i class="${r.taps[i] === '.' ? 'short' : r.taps[i] ? 'long' : ''}"></i>`
      ).join('')}</div>` + row
    )
  }
  return (keys.includes('flip') ? reels() : '') + row
}
export function memoryPhoto() {
  const photo = document.createElement('img')
  photo.className = 'pr-souvenir'
  photo.alt = t(
    'Три снимка с набережной до потопа. Красный зонт уносит ветром.',
    'Drei Fotos am Kai vor der Flut. Der Wind trägt einen roten Schirm davon.',
    'Three pictures on the quay before the flood. The wind catches a red umbrella.'
  )
  photo.src = '/dead-air/art/summer.webp'
  return photo
}
