import { picture } from './cab-picture'
import { btn, icon, lang, t } from './ui'
import { sites } from './port'
import { exchange, signs, stops } from './cab-lines'
import { nameOf } from './street-jump-relay'
import { script } from './voice-lines'
import { roofTapes } from './street-jump-radio'

export function playable(mask: number, i: number) {
  return i >= 0 && i < 3 && Number.isInteger(i) && !!(mask & (1 << i))
}

export function callMenu(mask: number, picked: number, canPin: (row: number) => boolean) {
  const i = playable(mask, picked) ? picked : roofTapes.findIndex((_, j) => playable(mask, j))
  if (i < 0) return ''
  const site = sites[stops[i]].name[lang]
  const cue = script[roofTapes[i]]
  const route = canPin(i)
  return `<section class="roof-lines">
    <div>${roofTapes
      .map((_, j) =>
        playable(mask, j)
          ? btn(
              'roofplay' + j,
              '▷ ' + signs[j] + ' ' + nameOf(j + 1, lang),
              j === i ? 'on' : '',
              'aria-pressed="' + (j === i) + '"'
            )
          : ''
      )
      .join('')}</div>
    <div class="roof-window">${picture(i)}<p class="roof-answer" aria-live="polite">${cue[lang]}</p></div>
    ${
      route
        ? btn(
            'roofway' + i,
            icon('radio') +
              exchange[i].caller[lang] +
              ' · ' +
              t('К таксофону', 'Zum Telefon', 'Find phone') +
              ' → ' +
              site
          )
        : `<span>☎　${site} · ${t('Журнал порта', 'Hafenlog', 'Port log')}</span>`
    }
   </section>`
}
