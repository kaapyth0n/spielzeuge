import { waybills } from './courier-ui'
import { marker, seatLabel, summary } from './port-chapter'
import { canRoute, invite, readyForSeat } from './port-script'
import { translations, script } from './voice-lines'
import { callIn, echoReturn } from './cab-meeting'
import { departures, phone } from './cab-ui'
import { diary, localPassengers, passengerButton, passengerName } from './port-signals'
import { fieldLabel } from './port-strike'
import { controls } from './port-machine'
import { admission, furniture } from './port-indoors'
import { broadcasts, mixerEntry } from './port-airwaves-ui'
import { studioVoice } from './port-airwaves-lines'
export { studioVoice }
export { finalMix } from './port-airwaves-ui'
import type { Cue } from './port-relics'
import { rendezvous } from './port-walks'
import { stationInfo, undergroundPanel } from './port-underground'
import { t, lang, btn, portrait, icon } from './ui'
import { sites, counts, tone, dist } from './port'
import { contacts, tracks } from './story'
import { bit, cells, countBits, rescued, type Tide } from './tide'

export const voices = () => [
  t(...translations('visit-spoons')),
  t(...translations('visit-credits')),
  t(...translations('visit-doors')),
  script.bus[lang],
  t(...translations('visit-mat')),
  t(...translations('visit-lever')),
  t(...translations('visit-voices')),
  script['studio-door'][lang],
  t(...translations('visit-dents')),
  script['run-orders'][lang],
  t(...translations('visit-antenna')),
  t(...translations('visit-generator')),
  '',
  t(...translations('visit-bell')),
  script['fare-echo-lock'][lang],
  script['fare-echo-dock'][lang],
  script['fare-echo-chorus'][lang],
  t(...translations('visit-envelope')),
  t(...translations('visit-ferry')),
]
export const closeLabel = () => t(...translations('visit-outside'))
export const echoCount = (g: Tide) => countBits((g.p.found >> 14) & 7)
export function info(g: Tide, id: number) {
  if (id >= 28) return contacts[id - 28][0][lang]
  if (id >= 19) return stationInfo(g, id)
  if (id < 3) return counts[id] + ' ' + t('чел.', 'Pers.', 'people') + (bit(g.p.saved, id) ? ' ✓' : '')
  if ([4, 5, 6, 12].includes(id))
    return g.active(id) ? t('Под током', 'Aktiv', 'Online') : t('Нужен ток', 'Ohne Strom', 'Offline')
  if (id === 7) return t('Эфир', 'Sendung', 'Broadcast')
  if (id === 8) return t(...translations('control-mods'))
  if (id === 9) return t('Доставка', 'Lieferung', 'Courier') + ' ' + countBits(g.p.packages) + '/3'
  if (id === 13) return echoCount(g) + '/3'
  if (id > 13) return bit(g.p.found, id) ? '✓' : '?'
  return sites[id].mode ? tracks[sites[id].mode!][1][lang] : ''
}
export const cellLabel = () => t('Батареи', 'Zellen', 'Cells')
export const savedLabel = () => t(...translations('map-saved'))
export const mapLabel = () => t('Карта', 'Karte', 'Map')
export const walkLabel = () => t(...translations('harbour-foot'))
export const bikeLabel = () => t('Байк', 'Bike', 'Bike')
export const heroLabel = () => t('Герой', 'Figur', 'Character')
export function stats(g: Tide) {
  return `<div class="port-stats"><span>✚ ${savedLabel()} ${rescued(g.p)}/42</span><span>ϟ ${cellLabel()} × ${cells(
    g.p
  )}</span><span>${g.crew.cash} ₡</span></div>`
}
const desc = (s: string) => `<p>${s}</p>`
export function atSite(g: Tide, id: number) {
  if (id >= 28) return rendezvous(g, id - 28)
  const p = g.p,
    s = sites[id],
    busy = p.out >= 0 || p.escort >= 0 || p.job >= 0
  const here = id === 12 ? 5 : id
  let intro = ''
  let choices = ''
  const option = (act: string, label: string, hot = false, ok = true) => {
    choices += btn(act, label, hot ? 'hot' : '', ok ? '' : 'disabled')
  }
  if (admission(g, id))
    option(
      'inside',
      id === 7
        ? t('Войти в студию', 'Ins Studio gehen', 'Enter the studio')
        : id === 1
        ? t('Войти в кинозал', 'In den Kinosaal gehen', 'Enter the auditorium')
        : id === 8
        ? t('Войти в бокс', 'In die Garage gehen', 'Enter the garage')
        : t('Зайти в «Соль»', 'In den Imbiss gehen', 'Enter Salt'),
      true
    )
  const rescuedAlready = id < 3 && bit(p.saved, id)
  let words = voices()[here]
  if (id < 3) {
    if (rescuedAlready) {
      const empty = ['empty-mug', 'empty-scene', 'empty-bed'] as const
      words = t(...translations(empty[id]))
    } else if (p.escort === id) {
      const ready = ['visit-together', 'visit-together-maya', 'visit-together-egor'] as const
      words = t(...translations(ready[id]))
    } else if (!busy) {
      words = [script['lada-gate'][lang], t(...translations('visit-play')), t(...translations('visit-hinges'))][id]
      if (id === 0 && p.sluice)
        words = p.sluice === 7 ? t(...translations('visit-again')) : t(...translations('visit-above'))
      option(
        'lead',
        t('Вывести группу', 'Gruppe führen', 'Lead group') + ' · ' + counts[id] + ' / 1 ϟ',
        true,
        cells(p) > 0
      )
      choices += passengerButton(id, bit(p.knocks, id))
      choices += desc(
        t(
          'Когда дойдёте, батарея вернётся. От дрона скройся за углом.',
          'Am Ziel bekommst du die Zelle zurück. Versteck dich vor der Drohne hinter einer Ecke.',
          'You get the cell back at the finish. Turn a corner to lose a drone.'
        )
      )
    }
  }
  if (id === 3 && !busy && readyForSeat(p)) {
    words = invite(p) ? script['cue-last'][lang] : summary(p)
    option('windowride', seatLabel(), true)
  }
  if (id === 3 && g.crew.dockLights === 7 && canRoute(g)) {
    const cut = g.crew.dockCut
    if (!readyForSeat(p) || (cut && !invite(p)))
      words = script[cut === 1 ? 'dock-room' : cut === 2 ? 'dock-bell' : 'dock-complete'][lang]
    option('intercom0', icon('cassette') + t('Голос семёрки', 'Die Stimme der Sieben', 'Voice of the seven'), !cut)
  }
  if (id === 3 || (id === 4 && g.active(4))) {
    if (p.escort >= 0) {
      const close = g.range <= 12 && dist(s, g.tail) < 10
      option('drop', t('Принять группу', 'Gruppe aufnehmen', 'Check in group') + ' +' + counts[p.escort], true, close)
      if (!close) option('rally', t(...translations('harbour-rally')) + ' · ' + Math.ceil(g.range) + ' m', true)
    }
  }
  if ([4, 5, 6].includes(here)) {
    const free = here === 4 && g.crew.relations[3] === 3
    if (free) choices += desc(t(...translations('visit-power')))
    else if (here === 6 && p.ending === 1) choices += desc(t(...translations('visit-static')))
    else if (here === 5 && g.bridge && g.crossingBridge) choices += desc(t(...translations('visit-bridge')))
    else
      option(
        'supply',
        g.active(id)
          ? t('Забрать батарею', 'Zelle entnehmen', 'Take cell') + ' +1 ϟ'
          : t('Подключить', 'Anschließen', 'Connect') + ' −1 ϟ',
        true,
        g.active(id) || cells(p) > 0
      )
  }
  if (cells(p) === 0)
    choices += desc(
      t(
        'Сними батарею с другого узла или найди запас импульсом.',
        'Hol eine Zelle von einem anderen Knoten oder finde Reserven mit einem Puls.',
        'Recover a cell from another relay or pulse to find a cache.'
      )
    )
  if (id === 7) {
    words = studioVoice(g)
    choices += broadcasts(g)
    option('people', icon('heart') + t('Встретиться с командой', 'Crew treffen', 'Meet the crew'))
    option('archive', icon('cassette') + t('Архив • Восемь глав', 'Archiv • Acht Kapitel', 'Archive • Eight chapters'))
  }
  if (id === 8 && !busy)
    option('pitlane', '◈ ' + t('Боксы · Волнорез', 'Boxengasse · Wellenbrecher', 'Pit lane · Breakwater'))
  if (id === 8 && !busy) option('midnight', '◆ ' + t(...translations('champ-league')))
  if (id === 8) option('mods', heroLabel() + ' / ' + t(...translations('control-mods')), true)
  if (id === 9 && !busy) {
    const { guide, slips } = waybills(g)
    const fitting = btn('mods', '⚙ ' + t('Настроить байк', 'Bike einstellen', 'Tune bike'))
    if (s.actor !== g.crew.hero) {
      intro = '<div class="pr-lines bill-intro">' + stats(g) + choices + guide + fitting + '</div>'
      choices = slips
    } else choices += guide + slips + fitting
  }
  if (id === 13) {
    for (let i = 14; i < 17; i++) if (bit(p.found, i)) choices += desc('0' + (i - 13) + '　' + voices()[i])
    option('rest', t(...translations('visit-dusk')), false, !busy)
  }
  if (id >= 19) {
    const sub = undergroundPanel(g, id)
    words = sub.text
    choices = sub.choices
  } else if (id >= 14 && !bit(p.found, id))
    option('keep', t(...translations('harbour-take')) + ' · ' + (id >= 17 ? '+1 ϟ' : '♫') + ' +40 ₡', true)
  choices = callIn(g, id) + choices
  choices += echoReturn(g, id)
  choices += localPassengers(p, id)
  choices += phone(g, id)
  if (s.actor !== undefined && s.actor !== g.crew.hero && p.out !== s.actor)
    option('date' + s.actor, icon('heart') + contacts[s.actor][0][lang])
  if (s.mode) {
    const reward = bit(p.cleared, id)
      ? '✓'
      : id < 3
      ? t('Убрать патруль', 'Patrouille abziehen', 'Clear patrol')
      : '+1 ϟ'
    option('contest', icon('pad') + tracks[s.mode][1][lang] + ' · ' + reward)
    if (id >= 3 || rescuedAlready) choices += desc(tracks[s.mode][2][lang])
    if (id === 8)
      choices += desc(
        bit(p.cleared, 8)
          ? t(
              'Приём Веги · На байке держи турбо в повороте. Выпрями руль на выходе, не сбрасывая газ.',
              'Vegas Trick · Auf dem Bike im Bogen Turbo halten. Am Ausgang geradeaus lenken und weiter Gas geben.',
              'Vega’s trick · Hold boost on the bike through a turn, then straighten up without lifting.'
            )
          : t(
              'Подиум на шоссе откроет приём Веги для городского байка.',
              'Ein Podestplatz schaltet Vegas Trick für das Motorrad frei.',
              'Reach the podium to learn Vega’s corner exit on your street bike.'
            )
      )
  }
  // The host introduces the shelter. On a return visit during a job or
  // escort the passengers speak for themselves, even if the host is away.
  if (id < 3 && !rescuedAlready && (id === 0 || busy))
    return `<article class="port-talk" data-script="-3"><div class="pr-script">
      <header><div><small>${s.name[lang]}</small><h2>${passengerName(id)}</h2></div></header>
      <div data-voice>${words}</div></div><div class="pr-lines">${stats(g) + choices}${btn(
      'closeport',
      closeLabel()
    )}</div></article>`
  if (!rescuedAlready && s.actor !== undefined && s.actor !== g.crew.hero && s.actor !== p.out) {
    return spoken(g, s.actor, s.name[lang], words, (intro ? '' : stats(g)) + choices, false, intro)
  }
  return `<article class="port-talk"><div class="pr-speaker">${
    !rescuedAlready && s.actor !== undefined ? portrait(s.actor) : `<i>${s.glyph}</i>`
  }<div><small>${info(g, id)}</small><h2>${s.name[lang]}</h2></div></div>${stats(
    g
  )}<div data-voice>${words}</div>${choices}${btn('closeport', closeLabel())}</article>`
}
function spoken(g: Tide, id: number, title: string, words: string, choices: string, line07 = false, intro = '') {
  const named = id >= 0 && id < contacts.length
  const who = named ? contacts[id][0][lang] : title
  const where =
    named && title !== who
      ? title
      : g.p.room
      ? sites[g.p.room].name[lang]
      : line07
      ? t('Линия 07', 'Leitung 07', 'Line 07')
      : '89.9 FM'
  return `<article class="port-talk" data-script="${id}">
  <div class="pr-script">
   <header>${named ? portrait(id) : ''}<div><small>${where}</small><h2>${who}</h2></div></header>
   <div data-voice>${words}</div>
   ${intro}
  </div>
  <div class="pr-lines">${choices}${btn('closeport', g.p.room ? t(...translations('visit-step')) : closeLabel())}</div>
 </article>`
}
export function lineCard(g: Tide, cue: Cue) {
  const extra = g.p.room === 7 && furniture(g)?.id === 'mixer' ? mixerEntry(g) : ''
  const inset = cue.aside ? '<p class="ws-clue">' + cue.aside[lang] + '</p>' : ''
  return spoken(
    g,
    cue.person,
    cue.title[lang],
    cue.line[lang],
    inset + controls(g, cue) + extra,
    cue.person < 0 && !g.p.room
  )
}
export function briefing(g: Tide) {
  const { p } = g
  const situation = readyForSeat(p)
    ? summary(p)
    : p.escort >= 0 && g.waiting
      ? passengerName(p.escort) + ' · ' + t(...translations('visit-signal'))
      : p.escort >= 0
        ? passengerName(p.escort) + ' · ' + t(...translations('visit-cross'))
        : p.saved &&
            !(p.entered & 1) &&
            !p.radio.bus &&
            !p.radio.relay &&
            p.ending < 0 &&
            p.saved !== 7 &&
            !(p.saved & (p.saved - 1))
          ? p.landing
            ? t(...translations('visit-roll'))
            : t(...translations('visit-plaque'))
          : p.saved || p.entered & 1 || p.radio.bus || p.radio.relay
            ? studioVoice(g)
            : t(...translations('visit-turns'))
  return `<article class="port-talk pr-diary"><h2>${t(...translations('visit-log'))}</h2>${stats(g)}
 ${marker(p)}<p data-voice>${situation}</p>${diary(g)}${departures(g)}
 ${btn('howto', t(...translations('visit-help')))}
 ${btn('field', fieldLabel())}
 ${btn('manual', t('FM · Записи Веры', 'FM · Veras Aufnahmen', 'FM · Vera’s recordings'))}
 ${btn('closeport', closeLabel(), 'hot')}</article>`
}
export function guideBook(g: Tide) {
  const touch = matchMedia('(pointer:coarse)').matches
  const p = g.p,
    a = g.crew.relations
  const perks = [
    t('разгон', 'Beschleunigung', 'acceleration'),
    t('группа быстрее', 'schnellere Gruppe', 'faster group'),
    t('время доставки', 'Lieferzeit', 'delivery time'),
    t('ток в клинике', 'Klinikstrom', 'clinic power'),
    t('западный мост', 'Westbrücke', 'west bridge'),
    t('частый импульс', 'schnellerer Puls', 'faster pulse'),
  ]
  return `<article class="port-talk"><h2 data-voice>${t(...translations('visit-help'))}</h2>
  ${btn('pguide', t('В журнал', 'Zum Logbuch', 'Back to log'))}
 ${desc(
   t(
     'Загляни в студию или в «Соль» без спутников. Встань у предмета и выбери его название. На улице включи FM.',
     'Besuche das Studio oder den Imbiss Salz alleine. Geh zu einem Gegenstand und wähle seinen Namen. Draußen kannst du FM einschalten.',
     'Visit the studio or Salt on your own. Stand by an object and select its name. Outdoors, switch on FM.'
   )
 )}
 ${desc(
   t(
     'Иди к I, II или III. Приведи людей к автобусу или запитай клинику. Порядок выбираешь ты. За победы в аркадах дают батарею или снимают патруль.',
     'Geh zu I, II oder III. Führe die Menschen zum Bus oder versorge die Klinik mit Strom. Du bestimmst die Reihenfolge. Arcade-Siege bringen Zellen oder entfernen Patrouillen.',
     'Visit I, II or III in any order. Escort people to the bus or power the clinic. Arcade wins grant cells or remove patrols.'
   )
 )}
 ${desc(
   touch
     ? t(
         'Коснись экрана внизу слева. Под пальцем появится стик. Выйди за круг, чтобы бежать. Справа веди пальцем, чтобы оглядеться. Разведи два пальца для приближения. Двойное касание вернёт камеру за спину. На радаре откроется карта.',
         'Tippe unten links, um den Stick zu platzieren. Zieh ihn zum Sprinten über den Rand. Wische rechts, um dich umzusehen. Spreize dort zwei Finger zum Zoomen. Doppeltippen setzt die Kamera hinter dich. Das Radar öffnet die Karte.',
         'Touch anywhere at the lower left to place the stick. Pull past the ring to sprint. Swipe on the right to look around. Spread two fingers there to zoom in. Double-tap to bring the camera back behind you. Tap the radar for the map.'
       )
     : t(
         'Иди на WASD или стрелках. Двигай мышью, чтобы оглядеться. Для переключения между обзором и курсором нажми G или коротко нажми Shift, стоя на месте. Esc возвращает курсор. Если браузер не даёт захватить мышь, двигай её с зажатой левой кнопкой или жми Q/R. E — действие. Держи Shift для бега. M — карта.',
         'Gehe mit WASD oder den Pfeiltasten. Bewege die Maus zum Umsehen. G oder ein kurzer Druck auf Shift im Stand wechselt zwischen Mausblick und Zeiger. Esc gibt den Zeiger frei. Falls der Browser das sperrt, ziehe mit der Maus oder drücke Q/R. E für Aktionen. Halte Shift zum Sprinten. M öffnet die Karte.',
         'Walk with WASD or the arrows. Move the mouse to look around. Press G or tap Shift while standing still to switch between mouse look and the cursor. Esc frees the cursor. If your browser blocks mouse look, drag or press Q/R. E to interact. Hold Shift to sprint. M for map.'
       )
 )}
 ${desc(
   t(
     'На прогулке патруль пропустит тебя. Дроны ищут группы, посылки и громкие сигналы FM. У дверей безопасно. Если тебя заметили, заверни за угол. Дрон проверит место, где потерял след.',
     'Beim Spaziergang lässt dich die Patrouille in Ruhe. Drohnen suchen Gruppen, Pakete und laute Funksignale. An den Eingängen bist du sicher. Geh um die Ecke. Die Drohne sucht dort, wo sie dich zuletzt gesehen hat.',
     'Patrols let pedestrians pass. Drones look for groups, packages and loud FM pings. Doorways are safe. Slip around a corner and the drone will search the last place it saw you.'
   )
 )}
 ${desc(
   t(
     `Импульс находит тайники в радиусе ${g.cacheRadius} м. Когда дрон близко, кнопка загорается. Оглуши его или выбеги из красного круга. На эскорте иди пешком. Если люди отстанут, они позовут тебя.`,
     `Ein Puls findet Verstecke im Umkreis von ${g.cacheRadius} m. Die Taste leuchtet auf, wenn eine Drohne nah ist. Betäube sie oder lauf aus dem roten Kreis. Geht zu Fuß. Die Gruppe ruft, wenn sie zurückbleibt.`,
     `A pulse reveals caches within ${g.cacheRadius} m. The button lights up when a drone is close. Stun it or sprint out of the red ring. Escort on foot. People call out if they fall behind.`
   ) +
     ' ' +
     (touch
       ? t('Кнопка «Ждать» останавливает группу.', '„Warten“ hält die Gruppe an.', 'Tap Wait to stop the group.')
       : t(
           'Пробел — импульс, B — ждать, T — радио.',
           'Leertaste für Puls, B zum Warten, T für Radio.',
           'Space to pulse, B to wait, T for radio.'
         ))
 )}
 ${desc(
   t(
     'Ищи M у перекрёстков. Под землёй на платформах сухо. Две помпы открывают развилку в центре. Решить судьбу поезда можно один раз.',
     'Suche M an Kreuzungen. Unter der Erde bleiben Bahnsteige trocken. Zwei Pumpen aktivieren die Zentrale. Entscheide einmal über das Schicksal des Zuges.',
     'Look for M at crossroads. Platforms stay dry underground. Two pumps activate the hub. Decide the fate of the train once.'
   )
 )}
 ${desc(
   t(
     'В команде выбери спутника и нажми «Прогулка». Дойди вместе до сердца на карте. На байке прогулка недоступна, оставь его до возвращения.',
     'Wähle in der Crew eine Begleitung und dann „Spaziergang“. Geht zusammen zum Herz auf der Karte. Das Motorrad bleibt stehen.',
     'Pick a companion in Crew and choose Walk. Reach the heart together on foot. The bike stays behind.'
   )
 )}
 <small>♥ ♥ ♥　 ·　${countBits(p.memories)}/6</small>${perks
    .map((v, i) => `<div>${a[i] === 3 ? '✓' : ''} ${contacts[i][0][lang]} · ${v}</div>`)
    .join('')}
 ${desc(
   t(
     'Вега быстрее на байке. Руслан держит удар. У Киры шире импульс.',
     'Vega fährt schneller. Ruslan ist zäher. Kiras Puls reicht weiter.',
     'Vega rides faster. Ruslan resists damage. Kira has a wider pulse.'
   )
 )}
 ${desc(
   t(
     'Голоса героев и диктора созданы нейросетью. Если запись не загрузится, реплику может прочитать устройство.',
     'Die Stimmen der Figuren und des Erzählers wurden mit KI erzeugt. Wenn eine Aufnahme nicht lädt, kann dein Gerät den Text vorlesen.',
     'The character and narrator voices were generated with AI. If a recording fails to load, your device can read the line aloud.'
   )
 )}
 <small>♫　${echoCount(g)}/3　 ·　ϟ　${countBits(p.cleared)}/8</small>
 ${[14, 15, 16].map((i) => (bit(p.found, i) ? desc(voices()[i]) : '')).join('')}
 ${btn('closeport', closeLabel(), 'hot')}</article>`
}
export function directory(g: Tide) {
  const fork = rescued(g.p) >= 25 && g.p.saved !== 7 && g.p.ending < 0 && !g.p.below && g.p.escort < 0 && g.p.job < 0
  const choice = fork
    ? btn('way7', t('Эфир сейчас', 'Jetzt senden', 'Go live now'), 'hot') +
      btn('way' + g.goal(), t('За последней группой', 'Letzte Gruppe holen', 'Get the last group'))
    : ''
  return (
    choice +
    sites
      .map((s, i) =>
        g.visible(i)
          ? btn(
              'way' + i,
              `<i style="color:${tone(i)}">${s.glyph}</i><span>${s.name[lang]}<b>${info(
                g,
                i
              )}</b></span><b>${Math.round(dist(s, g.p))} m</b>`,
              g.destination === i ? 'chosen' : '',
              g.p.out >= 0 || g.p.job >= 0 || g.p.train >= 0 ? 'disabled' : ''
            )
          : ''
      )
      .join('')
  )
}
