import { forRecording } from './recording'

export const linesHarbour = [
  {
    id: 'harbour-drone',
    speaker: 'guide',
    ru: 'Помехи Смотрителя заглушили местный дрон.',
    de: 'Der Wächter stört die Drohne am Kai.',
    en: 'The Warden is jamming the local drone.',
  },
  {
    id: 'harbour-fist',
    speaker: 'guide',
    ru: 'Двойной удар! Бей второй кулак. Две волны — два прыжка.',
    de: 'Doppelschlag! Triff die zweite Faust. Zweimal springen.',
    en: 'Double strike! Punish the second fist. Jump both waves.',
    ...(forRecording && {
      spoken: { de: 'Doppelschlag. Triff die zweite Faust. Zweimal springen.' },
    }),
  },
  {
    id: 'harbour-fishers',
    speaker: 'guide',
    ru: 'Рыбаки вытащили тебя на берег. Сменишь тактику?',
    de: 'Die Fischer haben dich an Land gezogen. Andere Taktik?',
    en: 'The fishers pulled you ashore. Try another approach?',
    ...(forRecording && {
      spoken: { ru: 'Тебя вытащили на берег рыбаки. Сменишь тактику?' },
    }),
  },
  {
    id: 'harbour-escape',
    speaker: 'guide',
    ru: 'Погоня сорвалась',
    de: 'Verfolger abgeschüttelt',
    en: 'You shook them off',
    ...(forRecording && {
      spoken: { de: 'Du hast die Verfolger abgeschüttelt.', ru: 'Погоня сорвалась.', en: 'You shook them off.' },
    }),
  },
  {
    id: 'harbour-broadcast',
    speaker: 'nika',
    ru: 'Ника в эфире. Передатчик на дне. Смотритель снова чистит канал.',
    de: 'Hier ist Nika. Der Sender ist versunken. Der Wächter räumt den Kanal.',
    en: 'Nika on air. The jammer sank. The Warden is clearing the canal again.',
    ...(forRecording && {
      spoken: { ru: 'В эфире Ника! Передатчик на дне. Смотритель опять чистит канал!' },
    }),
  },
  {
    id: 'harbour-canal',
    speaker: 'guide',
    ru: 'Три передатчика молчат. Смотритель ждёт у канала.',
    de: 'Drei Sender sind still. Der Wächter wartet am Kanal.',
    en: 'Three transmitters are silent. The Warden awaits by the canal.',
  },
  {
    id: 'harbour-market',
    speaker: 'guide',
    ru: 'Просят передать с рынка. «Голубой огонь видим. Открываем лавки».',
    de: 'Eine Meldung vom Markt. „Wir sehen das blaue Licht. Die Stände öffnen wieder.“',
    en: 'Word from the market. “We see the blue light. Opening the stalls.”',
  },
  {
    id: 'harbour-pier',
    speaker: 'guide',
    ru: 'Рыбаки услышали друг друга. На восточном пирсе снова ловят их волну.',
    de: 'Die Fischer hören einander. Am Ostpier ist ihre Frequenz wieder frei.',
    en: 'The fishers can hear each other. Their channel is clear at the east pier.',
  },
  {
    id: 'harbour-dam',
    speaker: 'guide',
    ru: 'Старая дамба на связи. На частоте суда теперь перекличка ночной смены.',
    de: 'Der alte Deich meldet sich. Auf der Frequenz des Gerichts ruft die Nachtschicht ihre Leute auf.',
    en: 'Old Levee calling. The night shift is taking roll on the Court’s frequency.',
    ...(forRecording && {
      spoken: { ru: 'Старая дамба на связи. На частоте суда теперь перекличка ночной смены.' },
    }),
  },
  {
    id: 'harbour-surge',
    speaker: 'guide',
    ru: 'Прилив каждые 24 секунды. На платформах сухо.',
    de: 'Alle 24 Sekunden Flut. Die Bahnsteige bleiben trocken.',
    en: 'Surges every 24 seconds. Platforms stay dry.',
    ...(forRecording && {
      spoken: {
        ru: 'Раз в двадцать четыре секунды вода поднимается. На платформах сухо.',
        de: 'Alle vierundzwanzig Sekunden Flut. Die Bahnsteige bleiben trocken.',
        en: 'Surges every twenty-four seconds. Platforms stay dry.',
      },
    }),
  },
  {
    id: 'harbour-street',
    speaker: 'guide',
    ru: 'Снова на воздухе',
    de: 'Wieder an der Luft',
    en: 'Back above ground',
    ...(forRecording && {
      spoken: { ru: 'Снова на воздухе.', de: 'Wieder an der Luft.', en: 'Back above ground.' },
    }),
  },
  {
    id: 'harbour-drained',
    speaker: 'guide',
    ru: 'Тоннели осушены. Поезд остался на дне.',
    de: 'Tunnel trocken. Der Zug bleibt am Grund.',
    en: 'Tunnels drained. The train stays on the bottom.',
    ...(forRecording && {
      spoken: { de: 'Der Tunnel ist trocken und der Zug bleibt unten.' },
    }),
  },
  {
    id: 'harbour-train',
    speaker: 'guide',
    ru: 'Успей к последнему вагону!',
    de: 'Erreiche den letzten Wagen!',
    en: 'Reach the last carriage!',
    ...(forRecording && {
      spoken: { de: 'Erreiche den letzten Wagen.' },
    }),
  },
  {
    id: 'harbour-departed',
    speaker: 'guide',
    ru: 'Поезд ушёл. Вызови его повторно из центра.',
    de: 'Zug verpasst. Erneut in der Mitte rufen.',
    en: 'Train missed. Call it again at the hub.',
    ...(forRecording && {
      spoken: { de: 'Zug verpasst. Ruf ihn in der Mitte noch einmal.' },
    }),
  },
  {
    id: 'harbour-passengers',
    speaker: 'guide',
    ru: 'Пассажиры в безопасности. Рельсы под водой.',
    de: 'Fahrgäste in Sicherheit. Die Gleise sind überflutet.',
    en: 'Passengers safe. Tracks lost to the flood.',
  },
  {
    id: 'harbour-traces',
    speaker: 'guide',
    ru: 'Волна смыла след. Возврат на платформу.',
    de: 'Welle zu stark. Zurück am Bahnsteig.',
    en: 'Lost in the surge. Back on the platform.',
  },
  {
    id: 'harbour-cover',
    speaker: 'guide',
    ru: 'Группа ждёт в укрытии.',
    de: 'Gruppe wartet in Deckung.',
    en: 'Group taking cover.',
  },
  {
    id: 'harbour-follow',
    speaker: 'guide',
    ru: 'За мной!',
    de: 'Folgt mir!',
    en: 'Follow me!',
    ...(forRecording && {
      spoken: { ru: 'Идите за мной.', de: 'Kommt mit mir.', en: 'Follow me.' },
    }),
  },
  {
    id: 'harbour-tight',
    speaker: 'guide',
    ru: 'Здесь тесно. Выйди на дорогу.',
    de: 'Zu eng. Geh auf die Straße.',
    en: 'Too tight. Step into the street.',
  },
  {
    id: 'harbour-engine',
    speaker: 'guide',
    ru: 'Мотор запущен',
    de: 'Motor an',
    en: 'Engine online',
    ...(forRecording && {
      spoken: { de: 'Der Motor läuft.', ru: 'Мотор запущен.', en: 'Engine online.' },
    }),
  },
  {
    id: 'harbour-foot',
    speaker: 'guide',
    ru: 'Пешком',
    de: 'Zu Fuß',
    en: 'On foot',
    ...(forRecording && {
      spoken: { de: 'Weiter zu Fuß.', ru: 'Пешком.', en: 'On foot.' },
    }),
  },
  {
    id: 'harbour-power',
    speaker: 'guide',
    ru: 'Питание есть',
    de: 'Strom an',
    en: 'Power connected',
    ...(forRecording && {
      spoken: { de: 'Der Strom ist eingeschaltet.', ru: 'Питание есть.', en: 'Power connected.' },
    }),
  },
  {
    id: 'harbour-cell',
    speaker: 'guide',
    ru: 'Батарея снята',
    de: 'Zelle entnommen',
    en: 'Cell recovered',
    ...(forRecording && {
      spoken: { de: 'Du hast eine Zelle ausgebaut.', ru: 'Батарея снятА.', en: 'Cell recovered.' },
    }),
  },
  {
    id: 'harbour-lights',
    speaker: 'kira',
    ru: 'Кира · Оба огня! Мама вела по ним паром домой. Поиск +10 м.',
    de: 'Kira · Beide Lichter! So fand Mama mit der Fähre heim. Suche +10 m.',
    en: 'Kira · Both lights! Mum used those to steer the ferry home. Scan +10 m.',
    ...(forRecording && {
      spoken: {
        ru: 'Оба огня! Мама по ним находила дорогу домой за штурвалом парома. Дальность поиска выросла на десять метров.',
        de: 'Beide Lichter! So fand Mama mit der Fähre heim. Zehn Meter mehr Reichweite bei der Suche.',
        en: 'Both lights! Mum used those to steer the ferry home. Ten extra metres of scanning range.',
      },
    }),
  },
  {
    id: 'harbour-lock',
    speaker: 'guide',
    ru: 'Шлюз держит воду · 4,5 с',
    de: 'Schleuse hält die Flut · 4,5 s',
    en: 'Sluice holding the water · 4.5 s',
    ...(forRecording && {
      spoken: {
        ru: 'Шлюз удержит воду четыре с половиной секунды.',
        de: 'Die Schleuse hält das Wasser viereinhalb Sekunden zurück.',
        en: 'The sluice holds the water for four and a half seconds.',
      },
    }),
  },
  {
    id: 'harbour-stun',
    speaker: 'guide',
    ru: 'Патруль оглушён',
    de: 'Patrouille betäubt',
    en: 'Patrol stunned',
    ...(forRecording && {
      spoken: { de: 'Die Patrouille ist betäubt.', ru: 'Патруль оглушён.', en: 'Patrol stunned.' },
    }),
  },
  {
    id: 'harbour-search',
    speaker: 'guide',
    ru: 'Поиск эха',
    de: 'Echosuche',
    en: 'Echo scan',
    ...(forRecording && {
      spoken: { ru: 'Поиск эха.', de: 'Echosuche.', en: 'Echo scan.' },
    }),
  },
  {
    id: 'harbour-crash',
    speaker: 'guide',
    ru: 'Удар! −1,5 с',
    de: 'Aufprall! −1,5 s',
    en: 'Impact! −1.5 s',
    ...(forRecording && {
      spoken: {
        ru: 'Удар! Минус полторы секунды.',
        de: 'Aufprall! Anderthalb Sekunden verloren.',
        en: 'Impact! A second and a half lost.',
      },
    }),
  },
  {
    id: 'harbour-slow',
    speaker: 'guide',
    ru: 'Сбавь скорость',
    de: 'Tempo runter',
    en: 'Slow down',
    ...(forRecording && {
      spoken: { de: 'Fahr bitte langsamer.', ru: 'Сбавь скорость.', en: 'Slow down.' },
    }),
  },
  {
    id: 'harbour-shelter',
    speaker: 'guide',
    ru: 'Сигнал потерян. Группа вернулась в укрытие.',
    de: 'Signal weg. Gruppe wieder im Schutzraum.',
    en: 'Signal lost. Group back at the shelter.',
  },
  {
    id: 'harbour-recovery',
    speaker: 'guide',
    ru: 'Связь потеряна. Возврат в безопасную зону.',
    de: 'Signal weg. Zurück im sicheren Gebiet.',
    en: 'Signal lost. Returned to safety.',
  },
  {
    id: 'harbour-lada',
    speaker: 'lada',
    ru: 'Лада · Все одиннадцать. Слышишь? Опять стучат.',
    de: 'Lada · Alle elf. Hörst du? Es klopft wieder.',
    en: 'Lada · All eleven. Hear that? More tapping.',
    ...(forRecording && {
      direction: 'A sigh of relief, then a surprised, hushed question.',
      spoken: {
        ru: 'Все одиннадцать. Слышишь, опять стучат?',
        de: 'Alle elf. Hörst du? Es klopft wieder.',
        en: 'All eleven. Hear that? More tapping.',
      },
    }),
  },
  {
    id: 'harbour-maya',
    speaker: 'maya',
    ru: 'Майя · Четырнадцать. Весь театр в сборе!',
    de: 'Maya · Vierzehn. Die ganze Truppe ist da!',
    en: 'Maya · Fourteen. The whole cast made it!',
    ...(forRecording && {
      direction: 'Excited and happy, everyone made it.',
      spoken: {
        ru: 'Четырнадцать человек. Весь театр в сборе!',
        de: 'Vierzehn. Die ganze Truppe ist da!',
        en: 'Fourteen. The whole cast made it!',
      },
    }),
  },
  {
    id: 'harbour-egor',
    speaker: 'egor',
    ru: 'Егор · Семнадцать. Теперь можно спать.',
    de: 'Egor · Siebzehn. Endlich schlafen.',
    en: 'Egor · Seventeen. Now we can sleep.',
    ...(forRecording && {
      direction: 'Exhausted, finally able to rest. A dry smile.',
      spoken: {
        ru: 'Все семнадцать здесь, теперь можно спать.',
        de: 'Siebzehn Leute. Endlich kann ich schlafen.',
        en: 'All seventeen of us. Now we can sleep.',
      },
    }),
  },
  {
    id: 'escort-maya',
    speaker: 'maya',
    ru: 'Майя · Мы за тобой. Ищи зелёный крест.',
    de: 'Maya · Wir folgen dir. Zum grünen Kreuz.',
    en: 'Maya · Right behind you. Look for a green cross.',
    ...(forRecording && {
      direction: 'Calling out to your rescuer. Alert, clear and firm.',
      spoken: {
        ru: 'Мы идём за тобой. Ищи зелёный крест.',
        de: 'Wir kommen hinterher, geh zum grünen Kreuz.',
        en: 'Right behind you, look for a green cross.',
      },
    }),
  },
  {
    id: 'escort-egor',
    speaker: 'egor',
    ru: 'Егор · Мы за тобой. Ищи зелёный крест.',
    de: 'Egor · Wir folgen dir. Zum grünen Kreuz.',
    en: 'Egor · Right behind you. Look for a green cross.',
    ...(forRecording && {
      direction: 'Calling out to your rescuer. Alert, clear and firm.',
      spoken: {
        ru: 'Мы идём за тобой. Ищи зелёный крест.',
        de: 'Wir folgen dir, geh zum grünen Kreuz.',
        en: 'Right behind you, look for a green cross.',
      },
    }),
  },
  {
    id: 'pontoon-fish',
    speaker: 'guide',
    ru: 'Рыбный рынок',
    de: 'Fischmarkt',
    en: 'Fish market',
    ...(forRecording && {
      spoken: { ru: 'Рыбный рынок.', de: 'Fischmarkt.', en: 'Fish market.' },
    }),
  },
  {
    id: 'pontoon-ferry',
    speaker: 'guide',
    ru: 'Старый паром',
    de: 'Alte Fähre',
    en: 'Old ferry',
    ...(forRecording && {
      spoken: { ru: 'У старого парома.', de: 'Die alte Fähre.', en: 'Old ferry.' },
    }),
  },
  {
    id: 'pontoon-ice',
    speaker: 'guide',
    ru: 'Ледокол',
    de: 'Eisbrecher',
    en: 'Icebreaker',
    ...(forRecording && {
      spoken: { ru: 'Старый ледокол.', de: 'Der Eisbrecher.', en: 'Icebreaker.' },
    }),
  },
  {
    id: 'pontoon-cable',
    speaker: 'guide',
    ru: 'Спасательный трос вернул тебя на берег.',
    de: 'Die Rettungsleine bringt dich ans Ufer.',
    en: 'The safety line pulled you back to shore.',
  },
  {
    id: 'pontoon-generators',
    speaker: 'guide',
    ru: 'Все три генератора · +1 батарея, +90 ₡',
    de: 'Alle drei Generatoren · +1 Zelle, +90 ₡',
    en: 'All three generators · +1 cell, +90 ₡',
    ...(forRecording && {
      spoken: {
        ru: 'Работают все три генератора. Получена батарея и девяносто кредитов.',
        de: 'Alle drei Generatoren! Eine Zelle und neunzig Credits dazu.',
        en: 'All three generators! You earned a battery and ninety credits.',
      },
    }),
  },
  {
    id: 'pontoon-platforms',
    speaker: 'guide',
    ru: 'Коснись всех трёх платформ за одну переправу.',
    de: 'Berühre alle drei Plattformen auf einer Überfahrt.',
    en: 'Touch all three platforms in one crossing.',
  },
  {
    id: 'pontoon-gangs',
    speaker: 'guide',
    ru: 'Три банды держат передатчики Смотрителя. Если они замолчат, с машиной можно будет встретиться у западного причала.',
    de: 'Drei Banden bewachen die Sender des Wächters. Verstummen sie, stellt sich die Maschine am Westkai.',
    en: 'Three gangs hold the Warden’s transmitters. Silence them to face the machine on the western quay.',
    ...(forRecording && {
      spoken: {
        en: 'Three gangs hold the Warden’s transmitters. Silence them to face the machine on the Western Key.',
      },
    }),
  },
  {
    id: 'harbour-rally',
    speaker: 'guide',
    ru: 'Позвать и дождаться',
    de: 'Gruppe rufen und warten',
    en: 'Call group and wait',
    ...(forRecording && {
      spoken: { ru: 'Позвать и дождаться.', de: 'Gruppe rufen und warten.', en: 'Call group and wait.' },
    }),
  },
  {
    id: 'harbour-take',
    speaker: 'guide',
    ru: 'Забрать',
    de: 'Nehmen',
    en: 'Collect',
    ...(forRecording && {
      spoken: { de: 'Jetzt mitnehmen.', ru: 'Забрать.', en: 'Collect.' },
    }),
  },
  {
    id: 'harbour-battery',
    speaker: 'guide',
    ru: 'Забрать · +1 ϟ +40 ₡',
    de: 'Nehmen · +1 ϟ +40 ₡',
    en: 'Collect · +1 ϟ +40 ₡',
    ...(forRecording && {
      spoken: {
        ru: 'Получена батарея и сорок кредитов.',
        de: 'Eine Zelle und vierzig Credits erhalten.',
        en: 'Battery and forty credits collected.',
      },
    }),
  },
  {
    id: 'harbour-song',
    speaker: 'guide',
    ru: 'Забрать · ♫ +40 ₡',
    de: 'Nehmen · ♫ +40 ₡',
    en: 'Collect · ♫ +40 ₡',
    ...(forRecording && {
      spoken: {
        ru: 'Получена запись и сорок кредитов.',
        de: 'Eine Aufnahme und vierzig Credits erhalten.',
        en: 'Recording and forty credits collected.',
      },
    }),
  },
  {
    id: 'harbour-collect',
    speaker: 'guide',
    ru: 'Забрать +1 ϟ',
    de: 'Nehmen +1 ϟ',
    en: 'Collect +1 ϟ',
    ...(forRecording && {
      spoken: { ru: 'Получена батарея.', de: 'Eine Zelle erhalten.', en: 'Battery collected.' },
    }),
  },
  {
    id: 'harbour-flash',
    speaker: 'guide',
    ru: 'На свет.',
    de: 'Bei Licht.',
    en: 'Tap on the flash.',
    ...(forRecording && {
      spoken: { de: 'Bei Licht.' },
    }),
  },
  {
    id: 'harbour-later',
    speaker: 'guide',
    ru: 'Чуть позже.',
    de: 'Etwas später.',
    en: 'A little later.',
    ...(forRecording && {
      spoken: { de: 'Ein wenig später.' },
    }),
  },
] as const
