import { picture } from './cab-picture'
import { btn, icon, lang, t } from './ui'
import { sites } from './port'
import { exchange, signs, stops } from './cab-lines'
import { nameOf } from './street-jump-relay'

export function playable(mask: number, i: number) {
  return i >= 0 && i < 3 && Number.isInteger(i) && !!(mask & (1 << i))
}

export function callMenu(mask: number, picked: number, canPin: (row: number) => boolean, service = 0) {
  const i = playable(mask, picked) ? picked : exchange.findIndex((_, j) => playable(mask, j))
  if (i < 0) return ''
  const site = sites[stops[i]].name[lang]
  const cue = exchange[i].clues[service]
  const route = canPin(i)
  return `<section class="roof-lines">
    <div>${exchange
      .map((_, j) =>
        playable(mask, j)
          ? btn(
              'roofplay' + j,
              '▷ ' + signs[j] + ' ' + (service ? exchange[j].caller[lang] : nameOf(j + 1, lang)),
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
