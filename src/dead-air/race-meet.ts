import { translations } from './voice-lines'
import { btn, icon, lang, t } from './ui'
import { courses, type Midnight } from './race-cup'
import { roster } from './race-sport'
import { stamp, photoStamp, photoClose } from './race-lap'
import { line, tracks } from './story'
import type { Lang } from './engine'
import type { Race } from './races'
import { nameOf, paint, finishGap } from './race-photo'
import { ahead } from './race-flag'
import './race-meet.css'

export const leagueName = () => t(...translations('champ-league'))
export const finishTrick = () => t(...translations('champ-stretch'))
const player = () => t(...translations('champ-you'))
const mods = [
  [line(...translations('champ-catapult')), line(...translations('champ-launch'))],
  [line(...translations('champ-dynamo')), line(...translations('champ-brake'))],
  [line(...translations('champ-quiet')), line(...translations('champ-conserve'))],
]
const radio = [
  [
    line(...translations('champ-kai-radio')),
    line(
      'На рассвете ставлю последний пролёт. Приезжай. Первым по мосту должен проехать твой байк.',
      'Bei Tagesanbruch montiere ich das letzte Stück. Komm vorbei. Dein Bike soll als Erstes über die Brücke.',
      'I’m fitting the last span at dawn. Come by. I want your bike to be the first across.'
    ),
    line(
      'За мостом ещё горит свет. Кто-то всё ждёт автобус. Давай ещё круг, пока я не передумал.',
      'Hinter der Brücke brennt noch Licht. Jemand wartet auf den Bus. Noch eine Runde, bevor ich’s mir anders überlege.',
      'The lights are still on across the bridge. Someone’s waiting for the bus. One more run, before I change my mind.'
    ),
  ],
  [
    line(...translations('champ-ruta-radio')),
    line(
      'Оставь мне запись заезда. Хочу показать сменщику, как ты вошёл в последний поворот.',
      'Lass mir die Aufnahme. Mein Kollege soll mal sehen, wie du die letzte Kurve genommen hast.',
      'Leave me the tape. I want the next driver to see how you took that last turn.'
    ),
    line(
      'Слишком рано давишь на газ. Слышишь шипение? Автобус так же вздыхал перед спуском.',
      'Zu früh am Gas. Hörst du das Zischen? Der Bus seufzte immer so vor der Abfahrt.',
      'You’re on the throttle too early. Hear the hiss? The bus used to sigh like that before the descent.'
    ),
  ],
  [
    line(...translations('champ-zero-radio')),
    line(
      'Всю гонку слышала в эфире два мотора. Давно так спокойно не было. Оставь себе приёмник.',
      'Zwei Motoren im Funk, das ganze Rennen lang. So ruhig war ich lange nicht mehr. Behalt den Empfänger.',
      'Two engines over the radio, the whole race. I haven’t felt that calm in years. Keep the receiver.'
    ),
    line(
      'В конце я отпустила газ. Между нашими моторами кто-то постучал. Ты тоже слышишь?',
      'Am Ende ging ich vom Gas. Zwischen unseren Motoren hat jemand geklopft. Hörst du es auch?',
      'I lifted at the line. In the gap between our engines someone knocked. Can you hear it too?'
    ),
  ],
]
export function answer(c: Midnight) {
  const p = c.last!.pick,
    won = c.challengeWon
  const say = (l: Lang) => roster[p].name[l] + ' · ' + radio[p][won ? 1 : 2][l] + (won ? '  ◆ ' + mods[p][0][l] : '')
  return line(say('ru'), say('de'), say('en'))
}
export const fitName = (k: number) => (k < 0 ? t(...translations('champ-stock')) : mods[k][0][lang])
export const fitHelp = (k: number) => (k < 0 ? '' : mods[k][1][lang])
const mainGrid = (c: Midnight) =>
  `<div class="grid-board">${c.table
    .map((row, pos) => {
      const k = row.id - 1
      const value = k === -1 ? player() : roster[k].name[lang]
      return `<span style="--metal:${k < 0 ? '#64fff4' : roster[k].color}"><i>${pos + 1}</i> ${value}<b>${
        row.points
      }</b></span>`
    })
    .join('')}</div>`
export function cupRound(c: Midnight) {
  return `<div class="cup-round">${leagueName()}　${c.round}/3　${
    c.challengeWon ? t(...translations('champ-duel')) + (c.last?.read ? ' +1' : '') : t(...translations('champ-lost'))
  }${mainGrid(c)}</div>`
}
const spaces = (n: number) => String(n).padStart(2, '0')
export function cupView(c: Midnight) {
  const finished = c.end
  const champ = c.table[0].id - 1
  const selected = finished ? (champ < 0 ? c.pick : champ) : c.pick
  const rival = roster[selected]
  const head = finished
    ? c.champion
      ? t(...translations('champ-gold'))
      : t('Кубок у ', 'Pokal für ', 'Cup goes to ') + rival.name[lang]
    : leagueName()
  const menu = finished ? t('Ещё сезон', 'Neue Saison', 'New season') : t('На старт', 'Zum Start', 'Race')
  const duel = t(...translations('slot-duel'))
  const cue = t('Кого обойдёшь?', 'Wen überholst du?', 'Who will you beat?')
  return `<section class="night-cup" style="--metal:${rival.color}">
  <div class="cup-sign"><div><small>${t('Сезон', 'Saison', 'Season')} ${spaces(c.season)}　/　${
    finished ? leagueName() : t('Заезд', 'Rennen', 'Race') + ' 0' + (c.round + 1) + ' / 03'
  }</small>
  <h1 data-voice>${head}</h1></div>
  ${mainGrid(c)}</div>
  <div class="cup-centre">
    <article>
    <div class="grid-faces" aria-label="${cue}">
    ${roster
      .map((r, k) => {
        const leg = c.rounds.find((l) => l.pick === k)
        const beat = leg && leg.time && leg.ranks[0] < leg.ranks[k + 1]
        const br = leg
          ? (beat ? '◆' : '×') + ' ' + tracks[courses[leg.course]][0][lang]
          : selected === k
          ? '◈ ' + duel
          : '0' + (k + 1)
        return btn(
          'rival' + k,
          `<em>${br}</em><b>${r.name[lang]}</b>`,
          leg ? 'used' : selected === k ? 'chosen' : '',
          `style="--metal:${r.color};--pos:${50 * k}%" aria-pressed="${selected === k}" ${leg ? 'disabled' : ''}`
        )
      })
      .join('')}
    </div>
    <div class="grid-quote">${
      finished
        ? c.rounds
            .map(
              (leg) =>
                `<div>${tracks[courses[leg.course]][0][lang]} · #${leg.ranks[0]} <b>${
                  leg.time ? stamp(leg.time) : '—'
                }</b></div>`
            )
            .join('')
        : `<b>${rival.name[lang]}　/　89.9</b><p data-reception>${radio[selected][0][lang]}</p>`
    }
    </div></article>
    <aside>${
      finished
        ? `<h2>${t('Кубки', 'Pokale', 'Cups')} × ${c.wins}</h2><p>${
            c.champion
              ? t(
                  'Байк светится золотом. Кубок ждёт рядом со шлемом Веги в гараже.',
                  'Dein Bike leuchtet golden. Der Pokal steht neben Vegas Helm in der Garage.',
                  'Your bike has a golden glow. The cup is next to Vega’s helmet in the garage.'
                )
              : t(
                  'В следующий раз попробуй другой порядок дуэлей. Твои детали остаются с тобой.',
                  'Ändere die Reihenfolge der Duelle. Die Teile bleiben bei dir.',
                  'Try pairing drivers with different tracks next time. Keep your parts.'
                )
          }</p>`
        : `
    <small>${t('Выбери трассу', 'Strecke wählen', 'Choose a course')}</small>
    <div class="cup-roads">${courses
      .map((m, i) =>
        btn(
          'asphalt' + i,
          `<i>${['↠', '↑', '◬'][i]}</i> ${tracks[m][0][lang]}`,
          c.course === i ? 'chosen' : '',
          `aria-pressed="${c.course === i}" ${c.hasRoute(i) ? 'disabled' : ''}`
        )
      )
      .join('')}</div>
    <p class="grid-stake"><b>${duel} · ${rival.name[lang]}</b>${rival.motto[lang]}</p>
    <p class="grid-reward"><b>◆ ${fitName(selected)} · ${t('Байк в порту', 'Hafenbike', 'Port bike')}</b>${fitHelp(
            selected
          )}</p>
    `
    }
    <div class="grid-start">${btn(finished ? 'newcup' : 'gridgo', icon('play') + menu, 'hot')}</div>
    ${
      !finished
        ? `<p class="cup-binding">${tracks[c.mode][2][lang].replace(
            /^[^. !]+(?: [^. !]+)*[.!] /,
            ''
          )} ${finishTrick()}　A=Z　B=X</p>`
        : ''
    }
    </aside>
  </div>
  ${
    c.learned
      ? `<div class="cup-tools"><strong>${t('Гараж', 'Garage', 'Garage')}</strong>
  ${[-1, 0, 1, 2]
    .filter((k) => k === -1 || c.learned & (1 << k))
    .map((k) => btn('equipcup' + (k + 1), fitName(k), c.tune === k ? 'chosen' : '', `aria-pressed="${c.tune === k}"`))
    .join('')}<span>${fitHelp(c.tune)}</span></div>`
      : ''
  }
  <div class="grid-rules"><b>5 / 3 / 1 / 0</b>${t(
    'Очки за место. Выбирай каждый раз новую трассу и нового соперника. Финишируй раньше него и забери деталь. Ещё +1, если до этого секунду продержишься в его следе в 4–26 м. При равенстве важнее число побед, затем результат последней гонки.',
    'Punkte je Platz. Jede Strecke und jedes Duell nur einmal. Schlage deinen Rivalen für ein Teil. +1, wenn du vorher eine Sekunde in seinem Windschatten bleibst (4–26 m). Bei Gleichstand zählen Siege, dann die jüngsten Platzierungen.',
    'Points by place. Choose each track and rival once. Beat your rival to earn a part. Get +1 if you first draft behind them for a second (4–26 m). Ties go to the most wins, then the most recent finishes.'
  )}</div>
 </section>`
}
export function flagLabel(r: Race) {
  const first = [...r.cars].sort(ahead)[0]
  if (!first.arrived) return t(...translations('champ-timeout'))
  if (r.cars.filter((p) => p.human).length === 1 && first.rival) {
    const seat = r.cars[0]
    return seat.place <= 3 && seat.arrived !== undefined
      ? t(...translations('champ-podium')) + ' · #' + seat.place
      : t(...translations('champ-miss'))
  }
  const names = r.cars.filter((p) => p.place === 1).map((p) => nameOf(p, lang))
  return (
    (names.length > 1 ? t(...translations('champ-tie')) : t(...translations('champ-winner'))) +
    ' · ' +
    names.join(' / ')
  )
}
export function finalTimes(r: Race) {
  const ordered = [...r.cars].sort(ahead)
  const first = ordered[0]
  return `<div class="cup-times">${ordered
    .map((p) => {
      const time =
        p.arrived === undefined
          ? '−' + Math.ceil(r.finish - p.s) + (lang === 'ru' ? ' м' : ' m')
          : p.place === 1
          ? photoStamp(r, p.arrived)
          : finishGap(p.arrived, first.arrived!, photoClose(r, p.arrived))
      return `<span data-driver="${p.id}" style="color:${paint(p)}">${
        p.arrived !== undefined ? '#' + p.place : '×'
      } ${nameOf(p, lang)}<b>${time}</b></span>`
    })
    .join('')}</div>`
}
