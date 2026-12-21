import { forRecording } from './recording'

export const linesBearing = [
  {
    id: 'field-call',
    speaker: 'guide',
    ru: 'Обратный звонок',
    de: 'Der Rückruf',
    en: 'Return call',
    ...(forRecording && {
      spoken: { ru: 'Обратный звонок.', de: 'Der Rückruf.', en: 'Return call.' },
    }),
  },
  {
    id: 'field-ticket',
    speaker: 'guide',
    ru: 'Нулевой билет',
    de: 'Fahrkarte Null',
    en: 'Ticket zero',
    ...(forRecording && {
      spoken: { ru: 'Нулевой билет.', de: 'Fahrkarte Null.', en: 'Ticket zero.' },
    }),
  },
  {
    id: 'field-across',
    speaker: 'guide',
    ru: 'По ту сторону воды',
    de: 'Jenseits des Wassers',
    en: 'Across the water',
    ...(forRecording && {
      spoken: { ru: 'По ту сторону воды.', de: 'Jenseits des Wassers.', en: 'Across the water.' },
    }),
  },
  {
    id: 'field-tea',
    speaker: 'guide',
    ru: 'Две чашки',
    de: 'Zwei Tassen',
    en: 'Two cups',
    ...(forRecording && {
      spoken: { ru: 'Две чашки.', de: 'Zwei Tassen auf dem Tisch.', en: 'Two cups.' },
    }),
  },
  {
    id: 'field-box',
    speaker: 'guide',
    ru: 'Аварийный телефон',
    de: 'Notrufsäule',
    en: 'Emergency phone',
    ...(forRecording && {
      spoken: { de: 'Die Notrufsäule.', ru: 'Аварийный телефон.', en: 'Emergency phone.' },
    }),
  },
  {
    id: 'field-relay',
    speaker: 'guide',
    ru: 'Шкаф диспетчера',
    de: 'Schaltkasten',
    en: 'Dispatch cabinet',
    ...(forRecording && {
      spoken: { ru: 'Шкаф диспетчера.', de: 'Schaltkasten.', en: 'Dispatch cabinet.' },
    }),
  },
  {
    id: 'field-buoy',
    speaker: 'guide',
    ru: 'Портовый гидрофон',
    de: 'Hafenhydrofon',
    en: 'Harbour hydrophone',
    ...(forRecording && {
      spoken: { de: 'Das Hydrofon im Hafen.', ru: 'Портовый гидрофон.', en: 'Harbour hydrophone.' },
    }),
  },
  {
    id: 'field-horn',
    speaker: 'guide',
    ru: 'Уличный репродуктор',
    de: 'Straßenlautsprecher',
    en: 'Street loudspeaker',
    ...(forRecording && {
      spoken: { ru: 'Уличный репродуктор.', de: 'Straßenlautsprecher.', en: 'Street loudspeaker.' },
    }),
  },
  {
    id: 'bearing-phone',
    speaker: 'guide',
    ru: 'Телефон · 89,2. Повернись на голос.',
    de: 'Telefon · 89,2. Such die Stimme.',
    en: 'Phone · 89.2. Turn towards the voice.',
    ...(forRecording && {
      spoken: {
        ru: 'Телефон на частоте восемьдесят девять и два. Повернись на голос.',
        de: 'Stell das Radio auf neunundachtzig Komma zwei und suche die Stimme am Telefon.',
        en: 'Phone · eighty-nine point two. Turn towards the voice.',
      },
    }),
  },
  {
    id: 'bearing-box',
    speaker: 'guide',
    ru: 'Шкаф · 91,3. Ищи пик без эха.',
    de: 'Kasten · 91,3. Such die Spitze ohne Echo.',
    en: 'Cabinet · 91.3. Find the peak without the echo.',
    ...(forRecording && {
      spoken: {
        ru: 'Шкаф · девяносто один и три. Ищи пик без эха.',
        de: 'Am Schaltkasten auf einundneunzig Komma drei suchst du das stärkste Signal ohne Echo.',
        en: 'Cabinet · ninety-one point three. Find the peak without the echo.',
      },
    }),
  },
  {
    id: 'bearing-tape',
    speaker: 'guide',
    ru: 'Кассета в студии · настрой FM на 89,2.',
    de: 'Band im Studio · stell FM auf 89,2.',
    en: 'Studio tape · tune FM to 89.2.',
    ...(forRecording && {
      spoken: {
        ru: 'Найди кассету в студии. Настрой радио на восемьдесят девять и два.',
        de: 'Die Kassette liegt im Studio. Stell das Radio auf neunundachtzig Komma zwei ein.',
        en: 'Studio tape · tune FM to eighty-nine point two.',
      },
    }),
  },
  {
    id: 'bearing-receipt',
    speaker: 'guide',
    ru: 'Чек в «Соли» · настрой FM на 91,3.',
    de: 'Bon im Salz · stell FM auf 91,3.',
    en: 'Salt receipt · tune FM to 91.3.',
    ...(forRecording && {
      spoken: {
        ru: 'Чек в «Соли» · настрой эф эм на девяносто один и три.',
        de: 'Der Kassenbeleg ist im Salz. Stell das Radio auf einundneunzig Komma drei ein.',
        en: 'Salt receipt · tune FM to ninety-one point three.',
      },
    }),
  },
  {
    id: 'bearing-vera',
    speaker: 'guide',
    ru: 'Вера прикрывает группы и берег.',
    de: 'Vera schützt Gruppen und Ufer.',
    en: 'Vera covers escorts and the waterfront.',
  },
  {
    id: 'bearing-ours',
    speaker: 'guide',
    ru: 'Личная волна 89,9. Пешком импульс заряжается быстрее.',
    de: 'Privat auf 89,9. Zu Fuß lädt der Puls schneller.',
    en: 'Private line 89.9. Faster pulse recharge on foot.',
    ...(forRecording && {
      spoken: {
        ru: 'Личная волна восемьдесят девять и девять. Пешком импульс заряжается быстрее.',
        de: 'Privat auf neunundachtzig Komma neun. Zu Fuß lädt der Puls schneller.',
        en: 'Private line eighty-nine point nine. Faster pulse recharge on foot.',
      },
    }),
  },
  {
    id: 'bearing-split',
    speaker: 'guide',
    ru: 'Две полосы. Сними по лучу на 88,8 и 91,0.',
    de: 'Zwei Bänder. Peile auf 88,8 und 91,0.',
    en: 'Get a bearing on both 88.8 and 91.0.',
    ...(forRecording && {
      spoken: {
        ru: 'Две полосы. Сделай замЕр на частоте восемьдесят восемь и восемь. Второй — на девяносто один и ноль.',
        de: 'Zwei Bänder. Peile auf achtundachtzig Komma acht und einundneunzig Komma null.',
        en: 'Get a bearing on both eighty-eight point eight and ninety-one point zero.',
      },
    }),
  },
  {
    id: 'bearing-other-high',
    speaker: 'guide',
    ru: 'Второй голос на 91,0.',
    de: 'Zweite Stimme auf 91,0.',
    en: 'Second voice on 91.0.',
    ...(forRecording && {
      spoken: {
        ru: 'Второй голос на девяносто один и ноль.',
        de: 'Zweite Stimme auf einundneunzig Komma null.',
        en: 'Second voice on ninety-one point zero.',
      },
    }),
  },
  {
    id: 'bearing-other-low',
    speaker: 'guide',
    ru: 'Второй голос на 88,8.',
    de: 'Zweite Stimme auf 88,8.',
    en: 'Second voice on 88.8.',
    ...(forRecording && {
      spoken: {
        ru: 'Второй голос на восемьдесят восемь и восемь.',
        de: 'Zweite Stimme auf achtundachtzig Komma acht.',
        en: 'Second voice on eighty-eight point eight.',
      },
    }),
  },
  {
    id: 'bearing-both',
    speaker: 'guide',
    ru: 'Слышны обе полосы.',
    de: 'Beide Bänder hörbar.',
    en: 'Both bands received.',
  },
  {
    id: 'bearing-receiver',
    speaker: 'guide',
    ru: 'Ищи красную трубку за западным складом.',
    de: 'Such den roten Hörer hinter dem Westlager.',
    en: 'Find the red handset behind the western warehouse.',
  },
  {
    id: 'bearing-yellow',
    speaker: 'guide',
    ru: 'Шкаф с жёлтыми полосами на северном берегу.',
    de: 'Gelb gestreifter Schaltkasten am Nordufer.',
    en: 'Yellow-striped cabinet on the north bank.',
  },
  {
    id: 'bearing-orange',
    speaker: 'guide',
    ru: 'Оранжевый буй у южных перил.',
    de: 'Orange Boje am südlichen Geländer.',
    en: 'Orange buoy by the south railing.',
    ...(forRecording && {
      spoken: { de: 'Am Geländer im Süden findest du eine orangefarbene Boje.' },
    }),
  },
  {
    id: 'bearing-two-left',
    speaker: 'guide',
    ru: 'Буй записан. Телефон 89,2 или шкаф 91,3.',
    de: 'Boje notiert. Telefon 89,2 oder Kasten 91,3.',
    en: 'Buoy logged. Phone 89.2 or cabinet 91.3.',
    ...(forRecording && {
      spoken: {
        ru: 'Буй записан. Остались телефон на частоте восемьдесят девять и два и шкаф на девяносто один и три.',
        de: 'Die Boje ist vermerkt. Weiter geht es am Telefon auf neunundachtzig Komma zwei oder am Schaltkasten auf einundneunzig Komma drei.',
        en: 'Booey recorded. Try the phone on eighty-nine point two or the cabinet on ninety-one point three.',
      },
    }),
  },
  {
    id: 'bearing-one-left',
    speaker: 'guide',
    ru: 'Буй записан. Нужен телефон на 89,2.',
    de: 'Boje notiert. Jetzt Telefon auf 89,2.',
    en: 'Buoy logged. Find the phone on 89.2.',
    ...(forRecording && {
      spoken: {
        ru: 'Буй записан. Нужен телефон на восемьдесят девять и два.',
        de: 'Die Boje ist vermerkt, jetzt zum Telefon auf neunundachtzig Komma zwei.',
        en: 'Booey recorded. Find the phone on eighty-nine point two.',
      },
    }),
  },
  {
    id: 'bearing-cabinet',
    speaker: 'guide',
    ru: 'Буй записан. Нужен шкаф на 91,3.',
    de: 'Boje notiert. Jetzt Kasten auf 91,3.',
    en: 'Buoy logged. Find the cabinet on 91.3.',
    ...(forRecording && {
      spoken: {
        ru: 'Буй записан. Нужен шкаф на девяносто один и три.',
        de: 'Die Boje ist vermerkt, jetzt zum Schaltkasten auf einundneunzig Komma drei.',
        en: 'Booey recorded. Find the cabinet on ninety-one point three.',
      },
    }),
  },
  {
    id: 'bearing-parallel',
    speaker: 'guide',
    ru: 'Почти параллельно. Иди поперёк сигнала.',
    de: 'Fast parallel. Geh quer zum Signal.',
    en: 'Nearly parallel. Walk across the signal.',
    ...(forRecording && {
      spoken: { de: 'Die Linien sind fast parallel. Geh quer zum Signal.' },
    }),
  },
  {
    id: 'bearing-baseline',
    speaker: 'guide',
    ru: 'Отойди на 12 м вбок. Снова нажми «Пеленг».',
    de: 'Geh 12 m zur Seite. Peile noch einmal.',
    en: 'Move 12 m sideways. Take another bearing.',
    ...(forRecording && {
      spoken: {
        ru: 'Отойди на двенадцать метров вбок и повтори замЕр.',
        de: 'Geh zwölf Meter zur Seite. Peile noch einmal.',
        en: 'Move twelve metres sideways. Take another bearing.',
      },
    }),
  },
  {
    id: 'bearing-motor',
    speaker: 'guide',
    ru: 'Сойди с байка. Мотор забивает эфир.',
    de: 'Steig ab. Der Motor stört den Empfang.',
    en: 'Dismount. Engine noise drowns the signal.',
  },
  {
    id: 'bearing-captured',
    speaker: 'guide',
    ru: 'Замер есть. Осмотри корпус.',
    de: 'Messung gespeichert. Prüf das Gehäuse.',
    en: 'Bearing saved. Inspect the casing.',
    ...(forRecording && {
      spoken: { de: 'Die Messung ist gespeichert, prüfe jetzt das Gehäuse.' },
    }),
  },
  {
    id: 'bearing-more',
    speaker: 'guide',
    ru: 'Иди поперёк сигнала ещё немного.',
    de: 'Noch etwas quer zum Signal gehen.',
    en: 'Keep moving across the signal.',
  },
  {
    id: 'bearing-side',
    speaker: 'guide',
    ru: 'До замера · ещё вбок',
    de: 'Bis zur Peilung · seitlich',
    en: 'Next bearing · move sideways',
    ...(forRecording && {
      spoken: { ru: 'До замЕра · ещё вбок.', de: 'Bis zur Peilung · seitlich.', en: 'Next bearing · move sideways.' },
    }),
  },
  {
    id: 'bearing-echo',
    speaker: 'guide',
    ru: 'Эхо. Отойди, отключи рупор у «Соли» или рискни с V.',
    de: 'Echo. Geh weiter, schalte den Lautsprecher beim Salz aus oder riskiere V.',
    en: 'Echo. Move, silence the horn near Salt or risk a ping with V.',
    ...(forRecording && {
      spoken: { ru: 'Это эхо. Отойди, отключи рупор у «Соли» или рискни с клавишей ви.' },
    }),
  },
  {
    id: 'bearing-turn',
    speaker: 'guide',
    ru: 'Волна за спиной. Развернись.',
    de: 'Signal von hinten. Dreh dich um.',
    en: 'Signal behind you. Turn around.',
  },
  {
    id: 'bearing-left',
    speaker: 'guide',
    ru: 'Левее. Ищи пик.',
    de: 'Weiter links. Such das Maximum.',
    en: 'Turn left. Find the peak.',
    ...(forRecording && {
      spoken: { de: 'Geh weiter nach links und suche das stärkste Signal.' },
    }),
  },
  {
    id: 'bearing-right',
    speaker: 'guide',
    ru: 'Правее. Ищи пик.',
    de: 'Weiter rechts. Such das Maximum.',
    en: 'Turn right. Find the peak.',
    ...(forRecording && {
      spoken: { de: 'Geh weiter nach rechts und suche das stärkste Signal.' },
    }),
  },
  {
    id: 'bearing-stop',
    speaker: 'guide',
    ru: 'Остановись для замера.',
    de: 'Bleib zum Peilen stehen.',
    en: 'Stand still to take a bearing.',
    ...(forRecording && {
      spoken: { ru: 'Остановись для замЕра.' },
    }),
  },
  {
    id: 'bearing-hold',
    speaker: 'guide',
    ru: 'Держи направление.',
    de: 'Richtung halten.',
    en: 'Hold this heading.',
  },
  {
    id: 'bearing-lock',
    speaker: 'guide',
    ru: 'Сигнал чистый. Нажми «Пеленг».',
    de: 'Klares Signal. Drück „Peilen“.',
    en: 'Clear signal. Press Bearing.',
    ...(forRecording && {
      spoken: { ru: 'Сигнал чистый. Нажми на кнопку «ПЕленг».', de: 'Das Signal ist klar, drücke auf Peilen.' },
    }),
  },
  {
    id: 'bearing-off',
    speaker: 'guide',
    ru: 'Приёмник выключен',
    de: 'Empfänger aus',
    en: 'Receiver off',
    ...(forRecording && {
      spoken: { ru: 'Приёмник выключен.', de: 'Der Empfänger ist aus.', en: 'Receiver off.' },
    }),
  },
  {
    id: 'bearing-cover',
    speaker: 'vera',
    ru: '«Вера на связи. Вижу оба моста. Дам ложный вызов для группы или у воды».',
    de: '„Hier Vera. Beide Brücken in Sicht. Ich lenke die Patrouille bei Gruppen oder am Wasser ab.“',
    en: '“Vera here. Both bridges in sight. I’ll cover your escort or draw the patrol off at the water.”',
    ...(forRecording && {
      direction: 'Checking in over the radio with good news, relaxed.',
      spoken: { ru: 'Вера на связи. Вижу оба моста. Дам ложный вызов для группы или у воды.' },
    }),
  },
  {
    id: 'bearing-song',
    speaker: 'vera',
    ru: '«Ника, сыграй ту, где в конце шипит иголка. Я под неё снова засыпаю».',
    de: '„Nika, spiel die Platte, bei der am Ende die Nadel rauscht. Dazu kann ich wieder einschlafen.“',
    en: '“Nika, play the one where the needle hisses at the end. I can fall asleep to that again.”',
    ...(forRecording && {
      direction: 'A personal request for a song, affectionate, with a warm smile.',
    }),
  },
  {
    id: 'bearing-carrier',
    speaker: 'guide',
    ru: 'Сначала поймай несущую.',
    de: 'Stell zuerst die Trägerfrequenz ein.',
    en: 'Tune to the carrier first.',
  },
  {
    id: 'bearing-battery',
    speaker: 'guide',
    ru: 'Нет свободной батареи. Сними два луча пешком.',
    de: 'Keine Zelle frei. Peile zweimal zu Fuß.',
    en: 'No spare cell. Take two bearings on foot.',
  },
  {
    id: 'bearing-distance',
    speaker: 'guide',
    ru: 'Дальность получена. Передача скрыта.',
    de: 'Entfernung gemessen. Sendung getarnt.',
    en: 'Range measured. Transmission masked.',
    ...(forRecording && {
      spoken: { de: 'Die Entfernung ist gemessen und die Sendung getarnt.' },
    }),
  },
  {
    id: 'bearing-noticed',
    speaker: 'guide',
    ru: 'Дальность получена. Патруль слышит передачу.',
    de: 'Entfernung gemessen. Die Patrouille hört mit.',
    en: 'Range measured. Patrols can hear you.',
  },
  {
    id: 'bearing-water',
    speaker: 'guide',
    ru: 'Вера уводит патруль к воде.',
    de: 'Vera lockt die Patrouille ans Wasser.',
    en: 'Vera draws the patrol to the water.',
  },
  {
    id: 'bearing-bus',
    speaker: 'guide',
    ru: 'Автобус подаёт ложный вызов.',
    de: 'Der Bus sendet einen Fehlalarm.',
    en: 'The bus sends a decoy call.',
  },
  {
    id: 'move-1',
    speaker: 'guide',
    ru: 'Пройди вбок ещё 1 м.',
    de: 'Noch 1 m zur Seite.',
    en: 'Move another 1 m sideways.',
    ...(forRecording && {
      spoken: {
        ru: 'Отойди в сторону ещё на один метр.',
        de: 'Noch einen Meter zur Seite.',
        en: 'Move one more metre sideways.',
      },
    }),
  },
  {
    id: 'move-2',
    speaker: 'guide',
    ru: 'Пройди вбок ещё 2 м.',
    de: 'Noch 2 m zur Seite.',
    en: 'Move another 2 m sideways.',
    ...(forRecording && {
      spoken: {
        ru: 'Отойди в сторону ещё на два метра.',
        de: 'Noch zwei Meter zur Seite.',
        en: 'Move another two metres sideways.',
      },
    }),
  },
  {
    id: 'move-3',
    speaker: 'guide',
    ru: 'Пройди вбок ещё 3 м.',
    de: 'Noch 3 m zur Seite.',
    en: 'Move another 3 m sideways.',
    ...(forRecording && {
      spoken: {
        ru: 'Отойди в сторону ещё на три метра.',
        de: 'Noch drei Meter zur Seite.',
        en: 'Move another three metres sideways.',
      },
    }),
  },
  {
    id: 'move-4',
    speaker: 'guide',
    ru: 'Пройди вбок ещё 4 м.',
    de: 'Noch 4 m zur Seite.',
    en: 'Move another 4 m sideways.',
    ...(forRecording && {
      spoken: {
        ru: 'Отойди в сторону ещё на четыре метра.',
        de: 'Noch vier Meter zur Seite.',
        en: 'Move another four metres sideways.',
      },
    }),
  },
  {
    id: 'move-5',
    speaker: 'guide',
    ru: 'Пройди вбок ещё 5 м.',
    de: 'Noch 5 m zur Seite.',
    en: 'Move another 5 m sideways.',
    ...(forRecording && {
      spoken: {
        ru: 'Отойди в сторону ещё на пять метров.',
        de: 'Noch fünf Meter zur Seite.',
        en: 'Move another five metres sideways.',
      },
    }),
  },
  {
    id: 'move-6',
    speaker: 'guide',
    ru: 'Пройди вбок ещё 6 м.',
    de: 'Noch 6 m zur Seite.',
    en: 'Move another 6 m sideways.',
    ...(forRecording && {
      spoken: {
        ru: 'Отойди в сторону ещё на шесть метров.',
        de: 'Noch sechs Meter zur Seite.',
        en: 'Move another six metres sideways.',
      },
    }),
  },
  {
    id: 'move-7',
    speaker: 'guide',
    ru: 'Пройди вбок ещё 7 м.',
    de: 'Noch 7 m zur Seite.',
    en: 'Move another 7 m sideways.',
    ...(forRecording && {
      spoken: {
        ru: 'Отойди в сторону ещё на семь метров.',
        de: 'Noch sieben Meter zur Seite.',
        en: 'Move another seven metres sideways.',
      },
    }),
  },
  {
    id: 'move-8',
    speaker: 'guide',
    ru: 'Пройди вбок ещё 8 м.',
    de: 'Noch 8 m zur Seite.',
    en: 'Move another 8 m sideways.',
    ...(forRecording && {
      spoken: {
        ru: 'Отойди в сторону ещё на восемь метров.',
        de: 'Noch acht Meter zur Seite.',
        en: 'Move another eight metres sideways.',
      },
    }),
  },
  {
    id: 'move-9',
    speaker: 'guide',
    ru: 'Пройди вбок ещё 9 м.',
    de: 'Noch 9 m zur Seite.',
    en: 'Move another 9 m sideways.',
    ...(forRecording && {
      spoken: {
        ru: 'Отойди в сторону ещё на девять метров.',
        de: 'Noch neun Meter zur Seite.',
        en: 'Move another nine metres sideways.',
      },
    }),
  },
  {
    id: 'move-10',
    speaker: 'guide',
    ru: 'Пройди вбок ещё 10 м.',
    de: 'Noch 10 m zur Seite.',
    en: 'Move another 10 m sideways.',
    ...(forRecording && {
      spoken: {
        ru: 'Отойди в сторону ещё на десять метров.',
        de: 'Noch zehn Meter zur Seite.',
        en: 'Move another ten metres sideways.',
      },
    }),
  },
  {
    id: 'move-11',
    speaker: 'guide',
    ru: 'Пройди вбок ещё 11 м.',
    de: 'Noch 11 m zur Seite.',
    en: 'Move another 11 m sideways.',
    ...(forRecording && {
      spoken: {
        ru: 'Отойди в сторону ещё на одиннадцать метров.',
        de: 'Noch elf Meter zur Seite.',
        en: 'Move another eleven metres sideways.',
      },
    }),
  },
  {
    id: 'move-12',
    speaker: 'guide',
    ru: 'Пройди вбок ещё 12 м.',
    de: 'Noch 12 m zur Seite.',
    en: 'Move another 12 m sideways.',
    ...(forRecording && {
      spoken: {
        ru: 'Отойди в сторону ещё на двенадцать метров.',
        de: 'Noch zwölf Meter zur Seite.',
        en: 'Move another twelve metres sideways.',
      },
    }),
  },
  {
    id: 'street-892',
    speaker: 'guide',
    ru: 'Вернись на улицу. Настрой 89,2.',
    de: 'Zurück auf die Straße. Stell 89,2 ein.',
    en: 'Back on the street, tune to 89.2.',
    ...(forRecording && {
      spoken: {
        ru: 'Вернись на улицу. Настрой восемьдесят девять и два.',
        de: 'Zurück auf die Straße. Stell neunundachtzig Komma zwei ein.',
        en: 'Back on the street, tune to eighty-nine point two.',
      },
    }),
  },
  {
    id: 'street-913',
    speaker: 'guide',
    ru: 'Вернись на улицу. Настрой 91,3.',
    de: 'Zurück auf die Straße. Stell 91,3 ein.',
    en: 'Back on the street, tune to 91.3.',
    ...(forRecording && {
      spoken: {
        ru: 'Вернись на улицу. Настрой девяносто один и три.',
        de: 'Zurück auf die Straße. Stell einundneunzig Komma drei ein.',
        en: 'Back on the street, tune to ninety-one point three.',
      },
    }),
  },
  {
    id: 'street-888',
    speaker: 'guide',
    ru: 'Вернись на улицу. Настрой 88,8.',
    de: 'Zurück auf die Straße. Stell 88,8 ein.',
    en: 'Back on the street, tune to 88.8.',
    ...(forRecording && {
      spoken: {
        ru: 'Вернись на улицу. Настрой восемьдесят восемь и восемь.',
        de: 'Zurück auf die Straße. Stell achtundachtzig Komma acht ein.',
        en: 'Back on the street, tune to eighty-eight point eight.',
      },
    }),
  },
  {
    id: 'street-910',
    speaker: 'guide',
    ru: 'Вернись на улицу. Настрой 91,0.',
    de: 'Zurück auf die Straße. Stell 91,0 ein.',
    en: 'Back on the street, tune to 91.0.',
    ...(forRecording && {
      spoken: {
        ru: 'Вернись на улицу. Настрой девяносто один и ноль.',
        de: 'Zurück auf die Straße. Stell einundneunzig Komma null ein.',
        en: 'Back on the street, tune to ninety-one point zero.',
      },
    }),
  },
] as const
