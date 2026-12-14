import { marker, seatLabel, summary } from './port-chapter'
import { invite, readyForSeat } from './port-script'
import { script } from './voice-lines'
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
import { bit, cells, countBits, jobs, rescued, type Tide } from './tide'

export const voices = () => [
  t(
    'Три года мы отбивали ложкой по трубам. Одиннадцать человек. А сегодня кто-то постучал в ответ. Ты?',
    'Drei Jahre haben wir mit Löffeln an die Rohre geklopft. Elf Menschen. Heute hat jemand geantwortet. Du?',
    'Three years tapping spoons against the pipes. Eleven of us. Today someone tapped back. Was that you?'
  ),
  t(
    'Шли титры. Свет погас. По ступеням пошла вода. С тех пор дважды в день мы играем тот фильм сами. Я там море.',
    'Beim Abspann fiel das Licht aus. Wasser kam die Treppe hoch. Seitdem spielen wir den Film zweimal täglich selbst. Ich bin das Meer.',
    'Credits rolled. Lights went out. Water came up the stairs. We act out the film twice a day now. I play the sea.'
  ),
  t(
    'Наши койки из дверей. На каждой ручка со стороны подушки. Так легче заснуть. Словно есть куда выйти.',
    'Wir schlafen auf Türen. Die Klinke neben dem Kissen. So schläft man besser. Als gäbe es einen Weg hinaus.',
    'We sleep on doors. Handles next to our pillows. Makes it easier to sleep, like there’s a way out.'
  ),
  script.bus[lang],
  t(
    'Соль оставила ключ под ковриком. Если запитать второй приёмный пункт, северянам не придётся идти через канал.',
    'Sol hat den Schlüssel unter die Matte gelegt. Mit Strom hier kann der Norden den Kanal meiden.',
    'Sol left a key under the mat. Power this second refuge and the north won’t have to cross the canal.'
  ),
  t(
    'Ручной привод с обеих сторон. Опусти пролёт, и путь к автобусу станет короче. На боковых мостах патрули.',
    'Handbetrieb auf beiden Seiten. Senke die Brücke für eine Abkürzung zum Bus. Die äußeren Brücken werden bewacht.',
    'Manual override on both banks. Lower the bridge for a shortcut to the bus. Patrols watch the outer crossings.'
  ),
  t(
    'Эта штука три года скрывала их голоса. Переключи фазу, и она замедлит патрули во всём порту.',
    'Drei Jahre verschluckte das Ding ihre Stimmen. Ein Phasenwechsel bremst die Patrouillen im ganzen Hafen.',
    'This thing buried their voices for three years. Reverse the phase to slow patrols across the port.'
  ),
  script['studio-door'][lang],
  t(
    'Видишь эти вмятины? Так я узнала, сколько здесь переулков. Бери байк. На нём тебя услышат издалека.',
    'Siehst du die Dellen? So habe ich die Gassen gezählt. Nimm das Motorrad. Man hört es von Weitem.',
    'See those dents? That’s how I counted the alleys. Take the bike. They’ll hear you coming.'
  ),
  t(
    'Бульон ещё горячий. Три адреса, и батарея твоя. Срезай через переулки, в пути не тормози.',
    'Die Suppe ist noch heiß. Drei Adressen für eine Zelle. Nimm die Gassen, halte unterwegs nicht an.',
    'Soup’s still hot. Three drops for a cell. Cut through the alleys. Don’t stop at the doors.'
  ),
  t(
    'На крыше остался передатчик Руслана. На плёнке тридцать секунд до потопа.',
    'Ruslans Sender liegt noch auf dem Dach. Dreißig Sekunden vor der Flut, auf Band.',
    'Ruslan’s transmitter is still up on the roof. Thirty seconds before the flood, on tape.'
  ),
  t(
    'Внутри гудит генератор. Снаружи написано «Списано за три дня до аварии».',
    'Drinnen brummt ein Generator. Draußen steht „Drei Tage vor dem Unfall ausgemustert“.',
    'A generator hums inside. The stencil reads “Decommissioned three days before the accident.”'
  ),
  '',
  t(
    'Звонница собирает эхо. Ищи три голоса там, где лужи не высыхают. Дай импульс в переулке за закусочной, у восточного берега и на северо-западном краю.',
    'Der Turm sammelt Echos. Suche drei Stimmen. Sende einen Puls hinter dem Imbiss, am Ostufer und ganz im Nordwesten.',
    'The bells collect echoes. Seek three voices. Pulse behind the diner, at the east shore and in the far northwest.'
  ),
  t(
    '«Ника, это я. Если слышишь стук, не открывай шлюз. Мы сами его закрыли».',
    '„Nika, ich bin’s. Wenn du das Klopfen hörst, öffne die Schleuse nicht. Wir haben sie geschlossen.“',
    '“Nika, it’s me. If you hear the tapping, don’t open the lock. We closed it ourselves.”'
  ),
  t(
    '«Они предложили нам места в лодках в обмен на молчание. В лодке шесть мест».',
    '„Sie boten uns Plätze im Boot an, wenn wir schweigen. Im Boot sind sechs Plätze.“',
    '“They offered us seats in the boat if we kept quiet. The boat seats six.”'
  ),
  t(
    '«Нас спросили, кто главный. Все сорок два подняли руки. Запиши нас на одну дорожку».',
    '„Sie fragten, wer das Sagen hat. Alle 42 hoben die Hand. Nimm uns auf einer Spur auf.“',
    '“They asked who was in charge. All forty-two raised a hand. Record us on a single track.”'
  ),
  t(
    'Аккумулятор сухой. Внутри конверт с твоим адресом.',
    'Die Zelle ist trocken. Im Fach liegt ein Umschlag mit deiner Adresse.',
    'A dry cell. Inside the case, an envelope with your address.'
  ),
  t(
    'Билет на паром. Обратная сторона ещё тёплая от батареи.',
    'Ein Fährticket. Die Rückseite ist noch warm von der Zelle.',
    'A ferry ticket. The back is still warm from the cell.'
  ),
]
export const closeLabel = () => t('На улицу', 'Zur Straße', 'Back outside')
export const echoCount = (g: Tide) => countBits((g.p.found >> 14) & 7)
export function info(g: Tide, id: number) {
  if (id >= 28) return contacts[id - 28][0][lang]
  if (id >= 19) return stationInfo(g, id)
  if (id < 3) return counts[id] + ' ' + t('чел.', 'Pers.', 'people') + (bit(g.p.saved, id) ? ' ✓' : '')
  if ([4, 5, 6, 12].includes(id))
    return g.active(id) ? t('Под током', 'Aktiv', 'Online') : t('Нужен ток', 'Ohne Strom', 'Offline')
  if (id === 7) return t('Эфир', 'Sendung', 'Broadcast')
  if (id === 8) return t('Прокачка', 'Upgrades', 'Upgrades')
  if (id === 9) return t('Доставка', 'Lieferung', 'Courier') + ' ' + countBits(g.p.packages) + '/3'
  if (id === 13) return echoCount(g) + '/3'
  if (id > 13) return bit(g.p.found, id) ? '✓' : '?'
  return sites[id].mode ? tracks[sites[id].mode!][1][lang] : ''
}
export const cellLabel = () => t('Батареи', 'Zellen', 'Cells')
export const savedLabel = () => t('Спасено', 'Gerettet', 'Safe')
export const mapLabel = () => t('Карта', 'Karte', 'Map')
export const walkLabel = () => t('Пешком', 'Zu Fuß', 'On foot')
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
    if (rescuedAlready)
      words = t(
        [
          'На полу светлый круг. Здесь всегда стояла кружка Лады.',
          'На сцене сохнет море, за кулисами ждёт ещё один закат.',
          'У стены двери с подушками. Последнюю забрали с собой.',
        ][id],
        [
          'Ein heller Kreis am Boden. Da stand immer Ladas Tasse.',
          'Das Meer trocknet auf der Bühne. Hinter den Kulissen wartet der nächste Sonnenuntergang.',
          'An der Wand stehen Türen mit Kissen. Die letzte haben sie mitgenommen.',
        ][id],
        [
          'A pale ring on the floor. Lada always put her cup here.',
          'The sea is drying on stage. Another sunset waits in the wings.',
          'Doors with pillows stand against the wall. They took the last one along.',
        ][id]
      )
    else if (p.escort === id)
      words = t(
        'Все в сборе. Веди нас к зелёному кресту.',
        'Alle da. Bring uns zum grünen Kreuz.',
        'All here. Lead us to the green cross.'
      )
    else if (!busy) {
      words = [
        script['lada-gate'][lang],
        t(
          'Майя просит подождать до конца сцены. Играют эвакуацию. Слушай, по-моему, они и правда идут к выходу.',
          'Maya will noch die Szene zu Ende spielen. Sie proben die Evakuierung. Hör mal, ich glaub, sie gehen wirklich zum Ausgang.',
          'Maya wants to finish the scene. They’re acting out an evacuation. Listen. I think they’re really heading for the exit.'
        ),
        t(
          'Егор снял с петель все двери в доке. Идём тихо, ночная смена спит на них.',
          'Egor hat alle Türen am Dock ausgehängt. Leise, die Nachtschicht schläft darauf.',
          'Egor took every door off its hinges at the dock. Quiet now, the night shift is sleeping on them.'
        ),
      ][id]
      if (id === 0 && p.sluice)
        words =
          p.sluice === 7
            ? t(
                'Лада узнала стук. «Они опять открыли шлюз? Тогда скажи им, нас тут одиннадцать. Мы идём».',
                'Lada kennt das Klopfen. „Die Schleuse ist wieder offen? Sag ihnen, wir sind elf. Wir kommen.“',
                'Lada knows that knock. “They opened the sluice again? Tell them there are eleven of us. We’re coming.”'
              )
            : t(
                '«Это ты сверху? — слышно за дверью. — Я Лада. Нас одиннадцать. Пока ты стучишь, вода стоит».',
                '„Bist du da oben?“, ruft es durch die Tür. „Ich bin Lada. Wir sind elf. Solange du klopfst, steigt das Wasser nicht.“',
                '“Is that you up there?” A voice behind the door. “I’m Lada. Eleven of us here. While you knock, the water stays still.”'
              )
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
  if (id === 3 || (id === 4 && g.active(4))) {
    if (p.escort >= 0) {
      const close = g.range <= 12 && dist(s, g.tail) < 10
      option('drop', t('Принять группу', 'Gruppe aufnehmen', 'Check in group') + ' +' + counts[p.escort], true, close)
      if (!close)
        option(
          'rally',
          t('Позвать и дождаться', 'Gruppe rufen und warten', 'Call group and wait') +
            ' · ' +
            Math.ceil(g.range) +
            ' m',
          true
        )
    }
  }
  if ([4, 5, 6].includes(here)) {
    const free = here === 4 && g.crew.relations[3] === 3
    if (free) choices += desc(t('Соль запитала клинику.', 'Sol versorgt die Klinik.', 'Sol powers the clinic.'))
    else if (here === 6 && p.ending === 1)
      choices += desc(t('В эфире белый шум.', 'Weißes Rauschen auf Sendung.', 'Broadcasting static.'))
    else if (here === 5 && g.bridge && g.crossingBridge)
      choices += desc(t('На мосту ещё люди.', 'Noch Menschen auf der Brücke.', 'People are still on the bridge.'))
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
  if (id === 8 && !busy) option('midnight', '◆ ' + t('Ночная лига', 'Nachtliga', 'Midnight league'))
  if (id === 8) option('mods', heroLabel() + ' / ' + t('Прокачка', 'Upgrades', 'Upgrades'), true)
  if (id === 9 && !busy) {
    if (p.ending !== 2)
      choices += desc(
        t(
          'Дроны ищут посылки. Если тебя заметили, сверни в переулок или дай импульс.',
          'Drohnen suchen Pakete. Wenn sie dich entdecken, bieg in eine Gasse ab oder löse einen Puls aus.',
          'Drones look for parcels. If spotted, turn into an alley or use a pulse.'
        )
      )
    if (p.best)
      choices += desc(t('Лучший запас времени', 'Bester Zeitpuffer', 'Best time left') + ' · ' + p.best + ' s')
    for (let j = 0; j < 3; j++)
      option(
        'job' + j,
        (bit(p.packages, j) ? '✓ ' : '') +
          jobs[j].map((k) => sites[k].glyph).join(' → ') +
          ' · ' +
          g.deliveryTime(j) +
          ' s' +
          (bit(p.packages, j) ? '' : ' · +1 ϟ')
      )
  }
  if (id === 13) {
    for (let i = 14; i < 17; i++) if (bit(p.found, i)) choices += desc('0' + (i - 13) + '　' + voices()[i])
    option('rest', t('Дождаться заката', 'Auf den Sonnenuntergang warten', 'Wait for sunset'), false, !busy)
  }
  if (id >= 19) {
    const sub = undergroundPanel(g, id)
    words = sub.text
    choices = sub.choices
  } else if (id >= 14 && !bit(p.found, id))
    option('keep', t('Забрать', 'Nehmen', 'Collect') + ' · ' + (id >= 17 ? '+1 ϟ' : '♫') + ' +40 ₡', true)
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
  if (id === 0 && !rescuedAlready && !busy)
    return `<article class="port-talk" data-script="-3"><div class="pr-script">
      <header><div><small>${s.name[lang]}</small><h2>${passengerName(0)}</h2></div></header>
      <div data-voice>${words}</div></div><div class="pr-lines">${stats(g) + choices}${btn(
      'closeport',
      closeLabel()
    )}</div></article>`
  if (s.actor !== undefined && s.actor !== g.crew.hero && s.actor !== p.out) {
    return spoken(g, s.actor, s.name[lang], words, stats(g) + choices)
  }
  return `<article class="port-talk"><div class="pr-speaker">${
    s.actor !== undefined ? portrait(s.actor) : `<i>${s.glyph}</i>`
  }<div><small>${info(g, id)}</small><h2>${s.name[lang]}</h2></div></div>${stats(
    g
  )}<div data-voice>${words}</div>${choices}${btn('closeport', closeLabel())}</article>`
}
function spoken(g: Tide, id: number, title: string, words: string, choices: string, line07 = false) {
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
  </div>
  <div class="pr-lines">${choices}${btn(
    'closeport',
    g.p.room ? t('Отойти', 'Zurücktreten', 'Step back') : closeLabel()
  )}</div>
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
    ? passengerName(p.escort) +
      ' · ' +
      t('Мы ждём твоего сигнала.', 'Wir warten auf dein Zeichen.', 'Waiting for your signal.')
    : p.escort >= 0
    ? passengerName(p.escort) +
      ' · ' +
      t(
        'Все идут за тобой. Ищи зелёный крест.',
        'Alle folgen dir. Suche das grüne Kreuz.',
        'Everyone’s following you. Look for a green cross.'
      )
    : p.saved &&
      !(p.entered & 1) &&
      !p.radio.bus &&
      !p.radio.relay &&
      p.ending < 0 &&
      p.saved !== 7 &&
      !(p.saved & (p.saved - 1))
    ? p.landing
      ? t(
          'В перекличке одно имя звучит дважды. Во второй раз его произносит женщина. В студии Ника сохранила её голос.',
          'Ein Name fällt beim Appell zweimal. Beim zweiten Mal spricht eine Frau. Nika hat ihre Stimme im Studio aufgenommen.',
          'One name comes up twice at roll call. A woman says it the second time. Nika kept her voice on tape at the studio.'
        )
      : t(
          'На месте у окна в автобусе табличка «Занято». Под ней мокрый билет. Ника просит послушать звонок в студии.',
          'Am Fensterplatz im Bus steht „Besetzt“. Darunter liegt ein nasser Fahrschein. Nika will dir im Studio einen Anruf vorspielen.',
          'A sign on the window seat says RESERVED. There’s a wet ticket underneath. Nika has a call for you to hear at the studio.'
        )
    : p.saved || p.entered & 1 || p.radio.bus || p.radio.relay
    ? studioVoice(g)
    : t(
        'Укрытия выходят на связь по очереди. Из цеха отвечает Лада. Кого поведёшь к автобусу первым?',
        'Die Schutzräume melden sich nacheinander. Lada funkt aus dem Werk. Wen bringst du zuerst zum Bus?',
        'The shelters are checking in. Lada is calling from the works. Who will you take to the bus first?'
      )
  return `<article class="port-talk pr-diary"><h2>${t('Радиодневник', 'Funktagebuch', 'Radio log')}</h2>${stats(g)}
 ${marker(p)}<p data-voice>${situation}</p>${diary(g)}${departures(g)}
 ${btn('howto', t('Памятка по городу', 'Stadthilfe', 'City guide'))}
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
  return `<article class="port-talk"><h2 data-voice>${t('Памятка по городу', 'Stadthilfe', 'City guide')}</h2>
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
         'WASD или стрелки — ход. Тяни за вид или жми Q/R, чтобы повернуть камеру. E — действие. Shift — бег. M — карта.',
         'WASD oder Pfeile zum Laufen. Ziehen oder Q/R dreht die Kamera. E für Aktionen. Shift rennt. M öffnet die Karte.',
         'WASD or arrows to move. Drag or press Q/R to orbit. E to interact. Shift to sprint. M for map.'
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
     'В прологе и первых разговорах звучат голоса, созданные нейросетью. Остальные реплики читает устройство.',
     'Im Prolog und in den ersten Gesprächen hörst du KI-Stimmen. Die übrigen Texte liest dein Gerät vor.',
     'The prologue and early conversations use AI-generated voices. Your device reads the remaining lines.'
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
