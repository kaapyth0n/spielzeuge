import { script } from './voice-lines'
import type { Lang, Mode } from './engine'
export const line = (ru: string, de: string, en: string) => ({ ru, de, en })
export type Text = Record<Lang, string>
export const modes: Mode[] = ['drive', 'brawl', 'side', 'fly', 'duel', 'top', 'jump', 'run', 'surge']
export const tracks: Record<Mode, [Text, Text, Text]> = {
  surge: [
    line('Последний рейс', 'Letzte Fahrt', 'Last service'),
    line('Город · спасение', 'Stadt · Rettung', 'City · Rescue'),
    line(
      '↑ беги, ← → поворот. Веди людей к автобусу 07. A рывок, удерживай у станции, друга или автобуса. B щит. Уезжайте вместе.',
      '↑ laufen, ← → drehen. Menschen zum Bus 07 führen. A Sprint, an Station, bei Freunden und am Bus halten. B Schild. Gemeinsam abfahren.',
      '↑ run, ← → turn. Lead people to bus 07. A dash, hold by a station, friend or bus. B shield. Leave together.'
    ),
  ],
  drive: [
    line('Шоссе на закат', 'Abendrot', 'Sunset freeway'),
    line('Гонка 3D', '3D-Rennen', '3D race'),
    line(
      'Войди в тройку. ← → рули · ↓ сбрось газ · B занос. Выйди из следа и жми A для обгона. Охлади мотор (60+) в воде или прыгни к кольцу.',
      'Unter die ersten drei! ← → lenken · ↓ vom Gas · B Drift. Ausscheren und mit A überholen. Motor (60+) im Wasser kühlen oder zum Ring springen.',
      'Finish top three. ← → steer · ↓ lift off · B drift. Pull out and hit A to pass. Cool a hot engine (60+) in water or jump for the ring.'
    ),
  ],
  brawl: [
    line('Зона отчуждения', 'Sperrzone', 'Exclusion zone'),
    line('Уличная драка', 'Straßenkampf', 'Beat ’em up'),
    line(
      'Выдержи три волны. A серия · B контрудар на жёлтой вспышке. Удерживай B рядом с павшим другом. После попадания отпусти A и нажми B.',
      'Drei Wellen. A Kombo · bei Gelb B zum Kontern. Halte B neben einem gefallenen Partner. Nach Treffer A loslassen, B drücken.',
      'Survive three waves. A combo · B counter on yellow. Hold B by a downed partner to revive. After a hit, release A and tap B.'
    ),
  ],
  side: [
    line('Красный причал', 'Roter Kai', 'Red docks'),
    line('Мотогонка сбоку', 'Motorrad · Seitenansicht', 'Side view · bikes'),
    line(
      'Войди в тройку. B на светлой полосе, ↓ под дроном, A нитро. Для рельса прыгни с жёлтой полосы, в воздухе держи →. На каждой метке держи ↑ или ↓ по стрелке. Все стрелки дают разгон.',
      'In die Top 3. B am hellen Streifen, ↓ unter Drohnen, A Nitro. Für die Schiene am gelben Streifen springen, in der Luft → halten. Halte an jedem Pfeil ↑ oder ↓. Alle Pfeile geben Schub.',
      'Finish top three. B on bright strips, ↓ under drones, A for nitro. To ride a rail, jump on the yellow strip and hold → in the air. Hold ↑ or ↓ at each arrow. Match them all for a boost.'
    ),
  ],
  fly: [
    line('Коридор ноль', 'Korridor Null', 'Corridor zero'),
    line('Вертикальный шутер', 'Vertikal-Shooter', 'Vertical shooter'),
    line(
      '↕ ↔ полёт · A огонь · B импульс. Отпусти A в рамке и прикрой баржу. Рядом с упавшим отпусти A для спасения. Голубые маяки снимают щит.',
      '↕ ↔ fliegen · A Feuer · B Impuls. A im Feld loslassen und Kahn schützen. A bei Gestürzten loslassen, um zu helfen. Blaue Baken knacken den Schild.',
      '↕ ↔ fly · A fire · B pulse. Release A in a box and guard the barge. Release A near a downed pilot to revive. Cyan beacons break the shield.'
    ),
  ],
  duel: [
    line('Стальной круг', 'Stahlring', 'Steel ring'),
    line('Файтинг', 'Duell', 'Fighting'),
    line(
      'Два раунда до победы. A серия · B рывок · ↓ на жёлтый, ↑ на красный. Полный заряд и A+B дают три удара. После попадания A → B.',
      'Gewinne zwei Runden. A Kombo · B Sprint · ↓ bei Gelb, ↑ bei Rot. Volle Energie und A+B für drei Treffer. Nach Treffer A → B.',
      'Win two rounds. A combo · B rush · ↓ on yellow, ↑ on red. A+B at full charge for three hits. On hit, A → B.'
    ),
  ],
  top: [
    line('Мёртвая вода', 'Totes Wasser', 'Dead water'),
    line('Гонка сверху', 'Rennen · Draufsicht', 'Top-down race'),
    line(
      'Войди в тройку. Катер сам даёт газ. Рули ← → в обход красных барьеров. Голубые стрелки заряжают нитро (A). На повороте притормози (B). Три золотых буя подряд дают рывок.',
      'Fahr unter die ersten drei. Das Boot gibt selbst Gas. Umfahre mit ← → die roten Sperren. Blaue Pfeile laden Nitro (A) nach. Bremse in Kurven mit B. Drei goldene Bojen in Folge geben Schub.',
      'Finish in the top three. The boat accelerates on its own. Steer ← → around red barriers. Blue arrows refill nitro (A). Brake with B in turns. Three gold buoys in a row give a burst.'
    ),
  ],
  jump: [
    line('Выше прилива', 'Über der Flut', 'High tide'),
    line('Платформер', 'Plattformer', 'Platformer'),
    line(
      '← → бег · A дважды прыжок · B рывок · ↓ спрыгнуть. В воздухе держи ↑ для троса. Отпусти на золотой дуге и подбрось друзей потоком.',
      '← → Laufen · zweimal A Doppelsprung · B Sprint · ↓ fallen. In der Luft ↑ zum Einhaken halten. Bei Gold loslassen für Aufwind im Team.',
      '← → run · double tap A to double jump · B dash · ↓ drop through. Hold ↑ in the air to latch. Release on gold to give allies an updraft.'
    ),
  ],
  run: [
    line('Линия огня', 'Feuerlinie', 'Line of fire'),
    line('Беги и стреляй', 'Run and Gun', 'Run and gun'),
    line(
      '← → бег · A огонь, пауза заряжает ×4 · B прыжок · ↓ пригнись. Держи ↑ на крышу за дроном. Отпусти A у шлюза или раненого. Маяки снимают щит.',
      '← → laufen · A Feuer, Pause lädt ×4 · B Sprung · ↓ ducken. ↑ halten, Drohne vom Dach holen. An der Luke oder bei Verletzten A loslassen. Baken brechen den Schild.',
      '← → run · A fire, pause to charge ×4 · B jump · ↓ duck. Hold ↑ to reach the drone. Release A at the hatch or near a downed ally. Beacons break the shield.'
    ),
  ],
}
// The recording contains tomorrow's departure date, not tomorrow's voice.
// Begin each chapter on something carried out of the previous one. These
// are timestamps on the archive tapes, independent of the live port clock.
export const chapters = [
  {
    mode: 'brawl',
    title: line('Голос на плёнке', 'Stimme auf Band', 'A voice on tape'),
    story: script['archive-1'],
    time: '21:06',
    place: line('Вера у телефона', 'Vera am Telefon', 'Vera at the phone'),
    clue: line(
      'Порт Аврора. Три года со дня потопа. На затопленной остановке снова звонит телефон.',
      'Hafen Aurora. Drei Jahre nach der Flut klingelt das Telefon an der versunkenen Haltestelle.',
      'Port Aurora. Three years after the flood, the phone at the sunken bus stop rings again.'
    ),
    action: line('Забрать кассету', 'Kassette holen', 'Get the tape'),
  },
  {
    mode: 'side',
    title: line('Завтрашний рейс', 'Die Frühfahrt', 'Tomorrow’s bus'),
    story: script['archive-2'],
    time: '21:42',
    place: line('Ворота депо', 'Depottor', 'Depot gates'),
    clue: line(
      'Сквозь наклейку виден штамп депо. Рейс 07, отправление в 06:00.',
      'Unter dem Etikett kommt der Depotstempel durch. Linie 07, Abfahrt um 06:00 Uhr.',
      'A depot stamp shows through the cassette label. Route 07, departure at 06:00.'
    ),
    action: line('Выиграть пропуск', 'Pass gewinnen', 'Win a pass'),
  },
  {
    mode: 'jump',
    title: line('Перекличка', 'Der Appell', 'Roll call'),
    story: script['archive-3'],
    time: '22:15',
    place: line('Автобусное депо', 'Busdepot', 'Bus depot'),
    clue: line(
      'По пропуску вы попали в диспетчерскую. Рации внизу молчат.',
      'Der Pass öffnet den Weg zur Leitstelle. Unten bleibt der Funk stumm.',
      'The pass gets you to dispatch. The radios down here are silent.'
    ),
    action: line('Добраться до антенны', 'Zur Antenne klettern', 'Reach the antenna'),
  },
  {
    mode: 'top',
    title: line('Сорок два ответа', '42 Antworten', 'Forty-two answers'),
    story: script['archive-4'],
    time: '23:03',
    place: line('Крыша депо', 'Depotdach', 'Depot roof'),
    clue: line(
      'Штурман Соль отметила на карте три укрытия. Из каждого люди вышли к метро.',
      'Navigatorin Sol hat drei Bunker markiert. Alle Gruppen sind zur U-Bahn aufgebrochen.',
      'Sol, the navigator, marked three shelters on her chart. All three groups have headed for the subway.'
    ),
    action: line('Пройти к шлюзу', 'Zur Schleuse fahren', 'Race to the lock'),
  },
  {
    mode: 'duel',
    title: line('Старый шов', 'Die alte Naht', 'The old weld'),
    story: script['archive-5'],
    time: '00:26',
    place: line('Верхний шлюз', 'Obere Schleuse', 'Upper lock'),
    clue: line(
      'Сварщик Гром ждёт у ворот. Ключ висит на шее у чемпиона смены.',
      'Schweißer Grom steht am Tor. Der Champion trägt den Schlüssel um den Hals.',
      'Grom, the welder, is at the gate. The shift champion wears the key around his neck.'
    ),
    action: line('Выиграть ключ', 'Schlüssel erkämpfen', 'Win the key'),
  },
  {
    mode: 'run',
    title: line('Запах кофе', 'Kaffeeduft', 'The smell of coffee'),
    story: script['archive-6'],
    time: '01:38',
    place: line('Тоннель под шлюзом', 'Schleusentunnel', 'Lock tunnel'),
    clue: line(
      'Ключ повернулся. За дверью гул насосной. Патруль глушит рации.',
      'Der Schlüssel dreht sich. Hinter der Tür brummt die Pumpstation. Die Patrouille stört den Funk.',
      'The key turns. The pump room hums beyond the door. A patrol is jamming the radios.'
    ),
    action: line('Прикрыть Киру', 'Kira Deckung geben', 'Cover Kira'),
  },
  {
    mode: 'drive',
    title: line('Места у окна', 'Fensterplätze', 'Window seats'),
    story: script['archive-7'],
    time: '03:42',
    place: line('Насосная', 'Pumpstation', 'Pump room'),
    clue: line(
      'Два билета на семёрку лежали под чашкой. На обороте Вериным почерком выведено «Нике».',
      'Zwei Fahrkarten für die Sieben lagen unter der Tasse. Auf der Rückseite steht „Für Nika“ in Veras Schrift.',
      'Two tickets for the seven were tucked under the cup. On the back, in Vera’s handwriting, “For Nika”.'
    ),
    action: line('Доставить батарею', 'Batterie liefern', 'Deliver the battery'),
  },
  {
    mode: 'fly',
    title: line('Третий стук', 'Das dritte Klopfen', 'The third knock'),
    story: script['archive-8'],
    time: '05:18',
    place: line('Виадук', 'Viadukt', 'Viaduct'),
    clue: line(
      'Насосы ожили. В небе над шлюзом остался один Глушитель. По трубе идёт детский сигнал сестёр.',
      'Die Pumpen laufen. Über der Schleuse schwebt noch ein Störsender. Im Rohr klingt das alte Zeichen der Schwestern.',
      'The pumps start. One Jammer still hovers over the lock. The pipes carry the sisters’ childhood signal.'
    ),
    action: line('Вернуть связь', 'Funk wiederherstellen', 'Restore the signal'),
  },
] as const

export const lastCall = {
  story: script['archive-9'],
  time: '05:56',
  place: line('Небо над шлюзом', 'Über der Schleuse', 'Above the lock'),
  clue: line(
    'Один удар в ответ. Вера жива. Батареи хватит до рассвета, если оставить только одну линию.',
    'Ein Klopfen zurück. Vera lebt. Bis zum Morgen reicht der Strom nur für eine Leitung.',
    'One tap in reply. Vera is alive. The battery can only power one circuit until dawn.'
  ),
}

export const contacts = [
  [
    line('Вега', 'Vega', 'Vega'),
    line('Гонщица', 'Rennfahrerin', 'Racer'),
    28,
    script['meet-vega-place'],
    script['meet-vega-ask'],
    line('Шума волн?', 'Wellenrauschen?', 'The sound of waves?'),
    line('Камер скорости?', 'Blitzer?', 'Speed traps?'),
    script['meet-vega-close'],
  ],
  [
    line('Руслан', 'Ruslan', 'Ruslan'),
    line('Водитель', 'Busfahrer', 'Bus driver'),
    36,
    script['meet-ruslan-place'],
    script['meet-ruslan-ask'],
    line('Пойдём считать вместе.', 'Zählen wir zusammen.', 'Let’s count together.'),
    line('Пора забыть.', 'Vergiss es endlich.', 'Time to forget.'),
    script['meet-ruslan-close'],
  ],
  [
    line('Кира', 'Kira', 'Kira'),
    line('Курьер', 'Kurierin', 'Courier'),
    26,
    script['meet-kira-place'],
    script['meet-kira-ask'],
    line('Напишем ответ?', 'Schreiben wir zurück?', 'Shall we write back?'),
    line('Сожги их.', 'Verbrenn sie.', 'Burn them.'),
    script['meet-kira-close'],
  ],
  [
    line('Соль', 'Sol', 'Sol'),
    line('Штурман', 'Navigatorin', 'Navigator'),
    32,
    script['meet-sol-place'],
    script['meet-sol-ask'],
    line('Веди по звезде.', 'Folge dem Stern.', 'Follow the star.'),
    line('Вернёмся в порт.', 'Zurück in den Hafen.', 'Back to port.'),
    script['meet-sol-close'],
  ],
  [
    line('Гром', 'Grom', 'Grom'),
    line('Сварщик', 'Schweißer', 'Welder'),
    47,
    script['meet-grom-place'],
    script['meet-grom-ask'],
    line('Дай руку. Я рядом.', 'Gib mir die Hand. Ich bin hier.', 'Give me your hand. I’m here.'),
    line('Спрячь их.', 'Versteck sie.', 'Hide them.'),
    script['meet-grom-close'],
  ],
  [
    line('Ника', 'Nika', 'Nika'),
    line('Диджей', 'DJ', 'DJ'),
    30,
    script['meet-nika-place'],
    script['meet-nika-ask'],
    line('Трижды постучу.', 'Ich klopfe dreimal.', 'I’ll knock three times.'),
    line('Включу запись.', 'Ich spiele das Band ab.', 'I’ll play a tape.'),
    script['meet-nika-close'],
  ],
] as const
export const places = [
  line('Крыша', 'Dach', 'Rooftop'),
  line('Ночное кафе', 'Nachtcafé', 'Night café'),
  line('Дискотека', 'Disco', 'Dance floor'),
]
export const endings = [script['archive-live'], script['archive-drain'], script['archive-home']]
