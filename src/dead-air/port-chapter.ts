import { lang, btn, t, portrait, icon } from './ui'
import { contacts } from './story'
import type { Tide, Port } from './tide'
import { rescued } from './tide'
import { script, type TakeId } from './voice-lines'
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
  if (invite(p))
    return p.berth
      ? t(
          'Вера на берегу. Ника ждёт вас у окна семёрки.',
          'Vera ist an Land. Nika wartet am Fenster der Sieben auf euch.',
          'Vera is ashore. Nika is waiting at the window of the Seven.'
        )
      : t(
          'У всех сорока двух теперь есть место. У Веры остался билет. Можем позвать её по радио из семёрки.',
          'Alle 42 haben einen Platz. Veras Fahrkarte ist noch da. Wir können sie aus der Sieben anfunken.',
          'All 42 have a seat. Vera still has a ticket. We can radio her from the Seven.'
        )
  if (p.windowSeat === 2)
    return t(
      'Сёстры едут вместе. Впервые за три года Руслан не пересчитывает пустые места.',
      'Die Schwestern fahren zusammen. Zum ersten Mal seit drei Jahren zählt Ruslan keine leeren Plätze.',
      'The sisters are riding together. For the first time in three years, Ruslan isn’t counting empty seats.'
    )
  if (p.windowSeat === 1)
    return t(
      'На семёрке горит свет для Веры. Его видно с баржи. Осталось встретить её на берегу.',
      'Das Licht in der Sieben brennt für Vera. Vom Schiff aus sieht sie es. Jetzt muss sie noch an Land.',
      'They left a light on for Vera in the Seven. She can see it from the barge. Now to bring her ashore.'
    )
  if (p.escort >= 0)
    return t(
      'Шаги за спиной стихли? Дождись группы. Подведи всех к зелёному кресту и прими людей.',
      'Keine Schritte mehr hinter dir? Warte auf die Gruppe. Bring alle zum grünen Kreuz und nimm sie auf.',
      'No footsteps behind you? Wait for the others. Lead everyone to the green cross and check them in.'
    )
  if (p.saved === 7 && p.ending < 0)
    return t(
      'По списку все на месте. Пора дать им голоса. Ника ждёт у пульта в студии.',
      'Die Liste ist vollständig. Jetzt sollen alle zu Wort kommen. Nika wartet am Mischpult.',
      'Everyone on the list is safe. Let them speak. Nika is waiting at the studio desk.'
    )
  if (p.radio.vera)
    return p.ending >= 0
      ? t(
          'Город услышал эфир. Вера вышла на связь. Ещё одно укрытие ждёт помощи.',
          'Die Stadt hat uns gehört. Vera ist am Funk. Ein Schutzraum wartet noch auf Hilfe.',
          'The city heard us. Vera is on the line. One shelter is still waiting for help.'
        )
      : t(
          'Вера жива. Автомат повторял старый звонок, пока она стучала с баржи. Теперь надо дать слово людям из укрытий.',
          'Vera lebt. Der Automat spielte alte Anrufe ab, während sie vom Schiff klopfte. Jetzt sollen die Menschen in den Schutzräumen sprechen.',
          'Vera is alive. The machine was playing old calls while she tapped from the barge. Now let the people in the shelters speak.'
        )
  if (p.saved === 7)
    return t(
      'Спасены все сорок два человека из списка. Сестры Ники в нём нет. Откуда доносится стук?',
      'Alle 42 auf der Liste sind in Sicherheit. Nikas Schwester steht nicht darauf. Woher kommt das Klopfen?',
      'All 42 on the list are safe. Nika’s sister isn’t on it. Where is the knocking coming from?'
    )
  if (p.ending >= 0)
    return t(
      'Первая передача ушла в эфир. Осталась одна группа. А Вера так и не назвала себя.',
      'Die erste Sendung ist draußen. Eine Gruppe fehlt noch. Von Vera fehlt jede Spur.',
      'The first broadcast went out. One group is still out there. Vera hasn’t checked in.'
    )
  if (onAir(p))
    return t(
      'Две группы добрались до укрытия. Теперь хватит рук крутить генератор студии. Эфир поможет третьей.',
      'Zwei Gruppen sind in Sicherheit. Jetzt können sie den Studiogenerator antreiben und der dritten Gruppe helfen.',
      'Two groups made it. Enough hands to turn the studio generator. A broadcast could help the last group.'
    )
  if (p.radio.bus && p.radio.relay)
    return t(
      'Обе линии сошлись под пирсом. Один провод идёт к автомату, другой уходит в воду.',
      'Beide Leitungen treffen sich unter dem Pier. Eine führt zum Automaten, die andere ins Wasser.',
      'Both lines meet under the pier. One wire feeds a machine. The other disappears into the water.'
    )
  if (p.radio.bus || p.radio.clues & clue.contact)
    return t(
      'Слова Веры нарезали из старых звонков. Осталось проверить, кому принадлежит стук.',
      'Veras Worte stammen aus alten Anrufen. Aber wer klopft da?',
      'Vera’s words were spliced from old calls. Who is making that sound?'
    )
  if (p.radio.relay)
    return t(
      'Диспетчерский шкаф снова работает. Проверь вторую линию у склада.',
      'Der Schaltkasten läuft wieder. Prüfe die zweite Leitung am Lager.',
      'The dispatch cabinet is back on. Check the other line by the warehouse.'
    )
  if (p.radio.clues & clue.tape)
    return t(
      'На кассете Вера оставила частоту 89,2. У западного склада ищи телефон с красной трубкой.',
      'Vera hat 89,2 auf die Kassette geschrieben. Am Westlager steht ein Telefon mit rotem Hörer.',
      'Vera wrote 89.2 on the tape. Look for a phone with a red handset by the west warehouse.'
    )
  if (p.saved && !(p.saved & 1))
    return t(
      'Первая группа в безопасности. У Ники в студии есть запись звонка с затопленной остановки. Она узнала голос сестры.',
      'Die erste Gruppe ist sicher. Nika hat im Studio den Anruf von der versunkenen Haltestelle aufgenommen. Es ist die Stimme ihrer Schwester.',
      'The first group is safe. Nika recorded the call from the flooded stop at the studio. She recognised her sister’s voice.'
    )
  if (p.saved)
    return t(
      'Первая группа в безопасности. Когда Лада стучит в трубу, со стороны залива кто-то отвечает. У Ники есть запись.',
      'Die erste Gruppe ist sicher. Wenn Lada ans Rohr klopft, antwortet jemand aus der Bucht. Nika hat es aufgenommen.',
      'The first group is safe. When Lada taps the pipe someone in the bay answers. Nika has a recording.'
    )
  return t(
    'В ночь потопа Ника ждала сестру у автобуса №7. Вера пропала. Три года спустя с затопленной остановки пришёл звонок. Ника узнала её голос.',
    'In der Flutnacht wartete Nika am Bus der Linie 7 auf ihre Schwester. Vera verschwand. Drei Jahre später kam ein Anruf von der versunkenen Haltestelle. Nika erkannte ihre Stimme.',
    'On the night of the flood, Nika waited for her sister by bus 7. Vera vanished. Three years later, a call came from the flooded stop. Nika recognised her voice.'
  )
}

export function marker(p: Port) {
  return btn('pages', `<b>07</b><span>${ticketTitle(p)}</span> <em>›</em>`, 'ws-link')
}
export const seatLabel = () => t('Постучать в окно', 'Ans Fenster klopfen', 'Knock on the window')
export const chapterLabel = (p: Port) => ticketTitle(p) + '　›'
export function taskHint(p: Port) {
  if (p.target === 3 && invite(p)) return seatLabel()
  if (p.target < 3 && !(p.saved & (1 << p.target)))
    return [
      t('Выведи группу Лады', 'Ladas Gruppe retten', 'Lead Lada’s group out'),
      t('Выведи труппу Майи', 'Mayas Truppe retten', 'Lead Maya’s troupe out'),
      t('Найди ночную смену', 'Finde die Nachtschicht', 'Find the night shift'),
    ][p.target]
  if (p.target === 7 && onAir(p) && p.ending < 0) return t('Выйди в эфир', 'Geh auf Sendung', 'Go on air')
  if (p.target === 7 && !(p.radio.clues & clue.tape) && !p.radio.bus)
    return p.room === 7
      ? t('Кассета под лампой', 'Kassette unter der Lampe', 'Tape under the lamp')
      : t('Войди за кассетой', 'Geh rein zum Band', 'Go inside for the tape')
  if (p.target === 9 && p.radio.bus && !p.radio.relay) return t('Чек у столика', 'Bon am Tisch', 'Receipt by the table')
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
        : t('Лада', 'Lada', 'Lada')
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
      ? 'art/reunion'
      : p.radio.vera
        ? 'film/return-win'
        : p.radio.bus
          ? 'film/metro-in'
          : p.radio.clues & clue.tape
            ? 'film/studio-in'
            : p.saved
              ? 'film/return-win'
              : 'first-light/6'
    : ['film/drive-in', 'film/return-win', 'film/side-in', 'film/studio-in'][cast]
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
 <div class="ws-cover" style="--still:url('/dead-air/${artwork}.webp')">
 <small>${
   story
     ? '2089　·　' + t('Спасено', 'Gerettet', 'Safe') + ' ' + rescued(p) + '/42'
     : cast === hero
       ? t('Вы', 'Du', 'You') + ' • 2089'
       : t('Команда', 'Crew', 'Crew') + ' • 2089'
 }</small><h2>${head}</h2></div>
 <div class="ws-body"><p>${note}</p>${story ? strands(p) : ''}${personal(voice)}${goal}${show}
 ${btn(
   story ? 'pguide' : 'pages',
   story ? icon('radio') + ' ' + t('Радиодневник', 'Funktagebuch', 'Radio log') : '← ' + station(),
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
