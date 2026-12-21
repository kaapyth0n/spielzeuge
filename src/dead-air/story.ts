import { translations, script } from './voice-lines'
import type { Lang, Mode } from './engine'
export const line = (ru: string, de: string, en: string) => ({ ru, de, en })
export type Text = Record<Lang, string>
export const modes: Mode[] = ['drive', 'brawl', 'side', 'fly', 'duel', 'top', 'jump', 'run', 'surge']
export const tracks: Record<Mode, [Text, Text, Text]> = {
  surge: [
    line(...translations('track-surge')),
    line('Город · спасение', 'Stadt · Rettung', 'City · Rescue'),
    line(
      '↑ беги, ← → поворот. Веди людей к автобусу 07. A рывок, удерживай у станции, друга или автобуса. B щит. Уезжайте вместе.',
      '↑ laufen, ← → drehen. Menschen zum Bus 07 führen. A Sprint, an Station, bei Freunden und am Bus halten. B Schild. Gemeinsam abfahren.',
      '↑ run, ← → turn. Lead people to bus 07. A dash, hold by a station, friend or bus. B shield. Leave together.'
    ),
  ],
  drive: [
    line(...translations('track-drive')),
    line('Гонка 3D', '3D-Rennen', '3D race'),
    line(...translations('brief-drive')),
  ],
  brawl: [
    line(...translations('track-brawl')),
    line('Уличная драка', 'Straßenkampf', 'Beat ’em up'),
    line(...translations('brief-brawl')),
  ],
  side: [
    line(...translations('track-side')),
    line('Мотогонка сбоку', 'Motorrad · Seitenansicht', 'Side view · bikes'),
    line(...translations('brief-side')),
  ],
  fly: [
    line(...translations('track-fly')),
    line('Вертикальный шутер', 'Vertikal-Shooter', 'Vertical shooter'),
    line(...translations('brief-fly')),
  ],
  duel: [
    line(...translations('track-duel')),
    line('Файтинг', 'Duell', 'Fighting'),
    line(...translations('brief-duel')),
  ],
  top: [
    line(...translations('track-top')),
    line('Гонка сверху', 'Rennen · Draufsicht', 'Top-down race'),
    line(...translations('brief-top')),
  ],
  jump: [
    line(...translations('track-jump')),
    line('Платформер', 'Plattformer', 'Platformer'),
    line(...translations('brief-jump')),
  ],
  run: [
    line(...translations('track-run')),
    line('Беги и стреляй', 'Run and Gun', 'Run and gun'),
    line(...translations('brief-run')),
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
    place: line(...translations('place-rooftop')),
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
    line(...translations('name-vega')),
    line('Гонщица', 'Rennfahrerin', 'Racer'),
    28,
    script['meet-vega-place'],
    script['meet-vega-ask'],
    line('Шума волн?', 'Wellenrauschen?', 'The sound of waves?'),
    line('Камер скорости?', 'Blitzer?', 'Speed traps?'),
    script['meet-vega-close'],
  ],
  [
    line(...translations('name-ruslan')),
    line('Водитель', 'Busfahrer', 'Bus driver'),
    36,
    script['meet-ruslan-place'],
    script['meet-ruslan-ask'],
    line('Пойдём считать вместе.', 'Zählen wir zusammen.', 'Let’s count together.'),
    line('Пора забыть.', 'Vergiss es endlich.', 'Time to forget.'),
    script['meet-ruslan-close'],
  ],
  [
    line(...translations('name-kira')),
    line('Курьер', 'Kurierin', 'Courier'),
    26,
    script['meet-kira-place'],
    script['meet-kira-ask'],
    line('Напишем ответ?', 'Schreiben wir zurück?', 'Shall we write back?'),
    line('Сожги их.', 'Verbrenn sie.', 'Burn them.'),
    script['meet-kira-close'],
  ],
  [
    line(...translations('name-sol')),
    line('Штурман', 'Navigatorin', 'Navigator'),
    32,
    script['meet-sol-place'],
    script['meet-sol-ask'],
    line('Веди по звезде.', 'Folge dem Stern.', 'Follow the star.'),
    line('Вернёмся в порт.', 'Zurück in den Hafen.', 'Back to port.'),
    script['meet-sol-close'],
  ],
  [
    line(...translations('name-grom')),
    line('Сварщик', 'Schweißer', 'Welder'),
    47,
    script['meet-grom-place'],
    script['meet-grom-ask'],
    line('Дай руку. Я рядом.', 'Gib mir die Hand. Ich bin hier.', 'Give me your hand. I’m here.'),
    line('Спрячь их.', 'Versteck sie.', 'Hide them.'),
    script['meet-grom-close'],
  ],
  [
    line(...translations('name-nika')),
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
