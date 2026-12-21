import { lang, btn, t, portrait, icon } from './ui'
import { contacts } from './story'
import { filmPrint, firstLightPlate } from './film-stock'
import type { Tide, Port } from './tide'
import { rescued } from './tide'
import { translations, script, type TakeId } from './voice-lines'
import {
  airRoute,
  actIndex,
  actTitle,
  actNumber,
  canRoute,
  heroVoice,
  invite,
  lastLine,
  leads,
  onAir,
  signalBase,
} from './port-script'
import { titleOf, effect } from './port-airwaves-lines'
import { clue } from './port-probe-scan'
import { counts, sites } from './port'
import './port-chapter.css'

const chapter = () => t('Глава', 'Kapitel', 'Chapter')
const station = () => t('Маршрут 07', 'Linie 07', 'Route 07')
const era = (p: Port) => (actIndex(p) === 5 ? '89.9' : chapter() + ' ' + actNumber(p))
const ticketTitle = (p: Port) => era(p) + ' · ' + actTitle(p)[lang]

export function summary(p: Port) {
  if (invite(p)) return p.berth ? t(...translations('journal-ashore')) : t(...translations('journal-seat'))
  if (p.windowSeat === 2) return t(...translations('journal-sisters'))
  if (p.windowSeat === 1) return t(...translations('journal-light'))
  if (p.escort >= 0) return t(...translations('journal-steps'))
  if (p.saved === 7 && p.ending < 0) return t(...translations('journal-studio'))
  if (p.radio.vera) return p.ending >= 0 ? t(...translations('journal-ferry')) : t(...translations('journal-machine'))
  if (p.saved === 7) return t(...translations('journal-saved'))
  if (p.ending >= 0) return t(...translations('journal-on-air'))
  if (onAir(p)) return t(...translations('journal-two'))
  if (p.radio.bus && p.radio.relay) return t(...translations('journal-pair'))
  if (p.radio.bus || p.radio.clues & clue.contact) return t(...translations('journal-calls'))
  if (p.radio.relay) return t(...translations('journal-connected'))
  if (p.radio.clues & clue.tape) return t(...translations('journal-phone'))
  if (p.saved && !(p.saved & 1)) return t(...translations('journal-first'))
  if (p.saved) return t(...translations('journal-safe'))
  return t(...translations('journal-start'))
}

export function marker(p: Port) {
  return btn('pages', `<b>07</b><span>${ticketTitle(p)}</span> <em>›</em>`, 'ws-link')
}
export const seatLabel = () => t(...translations('map-knock'))
export const chapterLabel = (p: Port) => ticketTitle(p) + '　›'
export function taskHint(p: Port) {
  if (p.target === 3 && invite(p)) return seatLabel()
  if (p.target < 3 && !(p.saved & (1 << p.target)))
    return [t(...translations('map-lada')), t(...translations('map-maya')), t(...translations('map-egor'))][p.target]
  if (p.target === 7 && onAir(p) && p.ending < 0) return t(...translations('map-live'))
  if (p.target === 7 && !(p.radio.clues & clue.tape) && !p.radio.bus)
    return p.room === 7 ? t(...translations('prop-tape')) : t(...translations('map-enter'))
  if (p.target === 9 && p.radio.bus && !p.radio.relay) return t(...translations('map-bill'))
  return ''
}

const personal = (id: TakeId) => {
  const line = script[id]
  const face = ['vega', 'ruslan', 'kira', 'sol', 'grom', 'nika'].indexOf(line.speaker)
  const who =
    face >= 0
      ? contacts[face][0][lang]
      : line.speaker === 'vera'
        ? t('Вера', 'Vera', 'Vera')
        : t(...translations('bus-stop-lada'))
  return `<div class="ws-line">${
    face >= 0 ? portrait(face) : '<i aria-hidden="true">◉</i>'
  }<div><small>${who}　/　89.9</small><p data-voice>${line[lang]}</p></div>${btn(
    'againline',
    '↺',
    'ws-replay',
    'aria-label="' + t('Прослушать ещё раз', 'Noch mal hören', 'Listen again') + '"'
  )}</div>`
}
const knownAs = [
  () => t('Вега · гонщица', 'Vega · Rennfahrerin', 'Vega · racer'),
  () => t('Руслан · водитель', 'Ruslan · Busfahrer', 'Ruslan · driver'),
  () => t('Кира · курьер', 'Kira · Kurierin', 'Kira · courier'),
  () => t('Ника · ведущая 89,9', 'Nika · Moderatorin', 'Nika · radio host'),
]
// Two independent stories share the same street. Rebuild both from
// committed facts, including saves made before the prologue existed.
function strands(p: Port) {
  const r = p.radio
  if (p.saved === 7 && r.vera) return ''
  const groups = [1, 2, 4].filter((bit) => p.saved & bit).length
  const people =
    groups === 3
      ? t('Все в безопасности.', 'Alle sind in Sicherheit.', 'Everyone is safe.')
      : groups >= 2
        ? t('Осталась одна группа.', 'Eine Gruppe fehlt noch.', 'One group is still out there.')
        : t(
            'Веди людей к зелёному кресту. Две группы смогут запустить генератор студии.',
            'Führe die Leute zum grünen Kreuz. Zwei Gruppen können den Studiogenerator starten.',
            'Lead people to the green cross. Two groups can run the studio generator.'
          )
  const search = r.vera
    ? t('Вера ответила с баржи.', 'Vera hat vom Schiff geantwortet.', 'Vera answered from the barge.')
    : r.bus && r.relay
      ? t('Проверь стук у буя.', 'Prüfe das Klopfen an der Boje.', 'Trace the knocks at the buoy.')
      : r.bus
        ? t(
            'Проследи вторую линию через «Соль».',
            'Die zweite Leitung führt zum Salz.',
            'Follow the second line through Salt Diner.'
          )
        : r.relay || r.clues & clue.tape
          ? t('Найди телефон на 89,2 FM.', 'Finde das Telefon auf 89,2 FM.', 'Find the phone on 89.2 FM.')
          : t(
              'У Ники в студии кассета. Её можно послушать сразу.',
              'Du kannst das Band bei Nika im Studio sofort anhören.',
              'You can listen to Nika’s tape at the studio right away.'
            )
  const names = [t('Цех', 'Werk', 'Works'), t('Кино', 'Kino', 'Cinema'), t('Док', 'Dock', 'Dock')]
  const list = names.map((name, i) => (p.saved & (1 << i) ? '✓ ' : '') + name + ' ' + counts[i]).join(' · ')
  return `<div class="ws-strands">
    <section><strong>${t('Эвакуация', 'Rettung', 'Evacuation')} · ${rescued(p)}/42</strong><small>${list}</small>${people}</section>
    <section><strong>${t('Поиск Веры', 'Veras Spur', 'Finding Vera')}</strong>${search}</section>
  </div>`
}

export function pages(g: Tide, cast: number) {
  const p = g.p
  const story = cast < 0
  const hero = g.crew.hero
  const head = story ? ticketTitle(p) : knownAs[cast]()
  const voice = story ? lastLine(p) : cast === 3 ? 'cue-glass' : heroVoice[cast]
  const note = story
    ? summary(p)
    : [
        t(
          'В ночь потопа уехала одна. В этот раз взяла ключи от гаража отца. На байке быстрее всех.',
          'In der Flutnacht fuhr sie allein davon. Diesmal hat sie die Schlüssel zur Garage ihres Vaters. Auf dem Bike ist sie die Schnellste.',
          'She drove away alone on flood night. This time she brought the keys to her dad’s garage. The fastest on a bike.'
        ),
        t(
          'Вёл последнюю семёрку. Вера осталась на остановке. С тех пор считает каждого пассажира. Выдерживает больше ударов.',
          'Er fuhr die letzte Sieben. Vera blieb zurück. Seitdem zählt er jeden Fahrgast. Er hält mehr aus.',
          'He drove the last Seven. Vera was left behind. He’s counted every passenger since. Can take more hits.'
        ),
        t(
          'Ходила с Верой в школу. Развозит еду из «Соли» по укрытиям. Её импульс достаёт дальше.',
          'Sie ging mit Vera zur Schule. Sie liefert Essen aus dem Salz an die Schutzräume. Ihr Puls reicht weiter.',
          'She went to school with Vera. She takes food from Salt to the shelters. Her pulse reaches further.'
        ),
        p.radio.vera
          ? t(
              'Нашла сестру по стуку за старой записью. Теперь делит с ней эфир.',
              'Sie erkannte ihre Schwester am Klopfen hinter der Aufnahme. Jetzt teilen sie den Funk.',
              'She found her sister in the knock behind a recording. Now they share the airwaves.'
            )
          : t(
              'Три года ищет младшую сестру Веру. Оставляет в эфире тишину между песнями, чтобы услышать ответ.',
              'Sie sucht seit drei Jahren ihre kleine Schwester Vera. Zwischen Liedern lässt sie Stille für eine Antwort.',
              'She’s spent three years looking for her little sister, Vera. She leaves silence between songs to hear a reply.'
            ),
      ][cast]
  const artwork = story
    ? p.berth
      ? '/dead-air/art/reunion.webp'
      : p.radio.vera
        ? filmPrint('return', 'win')
        : p.radio.bus
          ? filmPrint('metro', 'in')
          : p.radio.clues & clue.tape
            ? filmPrint('studio', 'in')
            : p.saved
              ? filmPrint('return', 'win')
              : firstLightPlate(6)
    : '/dead-air/art/meet' + (cast === 3 ? 5 : cast) + '.webp'
  const tabs = [-1, hero, ...[0, 1, 2].filter((i) => i !== hero), 3]
    .map((i) =>
      btn(
        i < 0 ? 'pages' : 'dossier' + i,
        i < 0 ? station() : portrait(i === 3 ? 5 : i),
        'ws-tab',
        `aria-pressed="${cast === i}" aria-label="${i < 0 ? station() : knownAs[i]()}${
          i === hero ? ' · ' + t('Вы', 'Du', 'You') : ''
        }"`
      )
    )
    .join('')
  const lead = leads(g)
  const pin = canRoute(g)
  const lock = p.room
    ? t('Сначала выйди на улицу', 'Geh zuerst hinaus', 'Step outside first')
    : p.below
      ? t('Вернись на поверхность', 'Geh an die Oberfläche', 'Return to the surface')
      : t('Сначала заверши текущий маршрут', 'Beende zuerst die aktuelle Tour', 'Finish the current route first')
  const buttons = lead
    .map((entry, i) =>
      btn(
        'pin' + i,
        `<b>${pin ? '↗' : '·'}　${entry.label[lang]}</b><span>${entry.next[lang]}</span>`,
        'ws-pin',
        pin ? '' : 'disabled'
      )
    )
    .join('')
  const show =
    story && p.ending >= 0
      ? `<section class="ws-outcome"><b>${titleOf(p.ending)}</b><p>${effect(p.ending)}</p></section>`
      : ''
  const goal =
    story && buttons
      ? `<h3>${pin ? t('Отметить на карте', 'Auf Karte markieren', 'Mark a route') : lock}</h3>${buttons}`
      : ''
  return `<article class="ws" data-act="${actIndex(p)}">
 <nav>${tabs}</nav>
 <div class="ws-cover" style="--still:url('${artwork}')">
 <small>${
   story
     ? '2089　·　' + t(...translations('map-saved')) + ' ' + rescued(p) + '/42'
     : cast === hero
       ? t('Вы', 'Du', 'You') + ' • 2089'
       : t(...translations('sos-crew')) + ' • 2089'
 }</small><h2>${head}</h2></div>
 <div class="ws-body"><p>${note}</p>${story ? strands(p) : ''}${personal(voice)}${goal}${show}
 ${btn(
   story ? 'pguide' : 'pages',
   story ? icon('radio') + ' ' + t(...translations('visit-log')) : '← ' + station(),
   'ws-back'
 )}</div></article>`
}

// This title is on the live street, never a separate loading screen.
export function slate(g: Tide) {
  const p = g.p
  if (!canRoute(g) || p.ride || (p.course && p.course < signalBase) || p.radio.on || g.visiting >= 0 || g.patrol.lead)
    return ''
  const who = contacts[g.crew.hero][0][lang]
  const air = airRoute(p)
  const task = air?.skill[lang] ?? taskHint(p)
  if (!task && p.target > 2) return ''
  return `<div><small>${era(p)}　/　${who}</small><strong>${actTitle(p)[lang]}</strong><span>${
    (air?.name ?? sites[p.target].name)[lang]
  }${task ? '　·　' + task : ''}</span></div>`
}
