import { forRecording } from './recording'

export const linesFloodlights = [
  {
    id: 'sos-ready',
    speaker: 'guide',
    ru: '↑ К первой группе',
    de: '↑ Zur ersten Gruppe',
    en: '↑ Reach the first group',
    ...(forRecording && {
      spoken: {
        ru: 'Беги вперёд к первой группе.',
        de: 'Lauf vorwärts zur ersten Gruppe.',
        en: 'Go forward to reach the first group.',
      },
    }),
  },
  {
    id: 'sos-found',
    speaker: 'guide',
    ru: 'Веди их к автобусу',
    de: 'Zum Bus führen',
    en: 'Lead them to the bus',
    ...(forRecording && {
      spoken: { ru: 'Веди их к автобусу.', de: 'Zum Bus führen.', en: 'Lead them to the bus.' },
    }),
  },
  {
    id: 'sos-stop',
    speaker: 'guide',
    ru: 'Включи станции',
    de: 'Stationen starten',
    en: 'Power the stations',
    ...(forRecording && {
      spoken: { ru: 'Включи станции.', de: 'Stationen starten.', en: 'Power the stations.' },
    }),
  },
  {
    id: 'sos-down',
    speaker: 'guide',
    ru: 'Жди помощи',
    de: 'Warte auf Hilfe',
    en: 'Wait for help',
    ...(forRecording && {
      spoken: { ru: 'Жди помощи.', de: 'Warte auf Hilfe.', en: 'Wait for help.' },
    }),
  },
  {
    id: 'sos-panic',
    speaker: 'guide',
    ru: 'Группа в панике',
    de: 'Gruppe in Panik',
    en: 'Group in panic',
    ...(forRecording && {
      spoken: { ru: 'Группа в панике.', de: 'Gruppe in Panik.', en: 'Group in panic.' },
    }),
  },
  {
    id: 'sos-power',
    speaker: 'guide',
    ru: 'Станция работает',
    de: 'Station aktiv',
    en: 'Station online',
    ...(forRecording && {
      spoken: { ru: 'Станция работает.', de: 'Station aktiv.', en: 'Station online.' },
    }),
  },
  {
    id: 'sos-bus',
    speaker: 'guide',
    ru: 'Всем в автобус!',
    de: 'Alle zum Bus!',
    en: 'Everyone to the bus!',
  },
  {
    id: 'sos-storm',
    speaker: 'guide',
    ru: 'Шторм через 5 с',
    de: 'Sturm in 5 s',
    en: 'Storm in 5 s',
    ...(forRecording && {
      spoken: { ru: 'Шторм через пять секунд!', de: 'Sturm in fünf Sekunden!', en: 'Storm in five seconds!' },
    }),
  },
  {
    id: 'sos-gather',
    speaker: 'guide',
    ru: 'Сбор у автобуса',
    de: 'Treffen beim Bus',
    en: 'Rally at the bus',
    ...(forRecording && {
      spoken: { ru: 'Сбор у автобуса.', de: 'Treffen beim Bus.', en: 'Rally at the bus.' },
    }),
  },
  {
    id: 'sos-away',
    speaker: 'guide',
    ru: 'Ноль семь уходит.',
    de: 'Null sieben fährt ab.',
    en: 'Zero seven is leaving.',
  },
  {
    id: 'sos-lost',
    speaker: 'guide',
    ru: 'Эфир оборвался.',
    de: 'Funk abgerissen.',
    en: 'Signal lost.',
  },
  {
    id: 'sos-lamps',
    speaker: 'guide',
    ru: 'Карта. Фонари',
    de: 'Stadtplan. Lampen',
    en: 'Map. Lamps',
    ...(forRecording && {
      spoken: { ru: 'Карта. Фонари.', de: 'Stadtplan. Lampen.', en: 'Map. Lamps.' },
    }),
  },
  {
    id: 'sos-cost',
    speaker: 'guide',
    ru: 'Для ответа нужно 31 энергии',
    de: 'Antwort kostet 31 Energie',
    en: 'Reply costs 31 stamina',
    ...(forRecording && {
      spoken: {
        ru: 'Для ответа нужна тридцать одна единица энергии.',
        de: 'Antworten kostet einunddreißig Energie.',
        en: 'Replying costs thirty-one stamina.',
      },
    }),
  },
  {
    id: 'sos-left',
    speaker: 'guide',
    ru: 'Группа слева',
    de: 'Gruppe links',
    en: 'Group on the left',
    ...(forRecording && {
      spoken: { ru: 'Группа слева.', de: 'Gruppe links.', en: 'Group on the left.' },
    }),
  },
  {
    id: 'sos-right',
    speaker: 'guide',
    ru: 'Группа справа',
    de: 'Gruppe rechts',
    en: 'Group on the right',
    ...(forRecording && {
      spoken: { ru: 'Группа справа.', de: 'Gruppe rechts.', en: 'Group on the right.' },
    }),
  },
  {
    id: 'sos-market',
    speaker: 'guide',
    ru: 'Рынок',
    de: 'Markt',
    en: 'Market',
    ...(forRecording && {
      spoken: { ru: 'Рынок.', de: 'Markt.', en: 'Market.' },
    }),
  },
  {
    id: 'sos-bridges',
    speaker: 'guide',
    ru: 'Мосты',
    de: 'Brücken',
    en: 'Bridges',
    ...(forRecording && {
      spoken: { ru: 'Мосты.', de: 'Brücken.', en: 'Bridges.' },
    }),
  },
  {
    id: 'sos-north',
    speaker: 'guide',
    ru: 'Север',
    de: 'Norden',
    en: 'North',
    ...(forRecording && {
      spoken: { ru: 'Север.', de: 'Norden.', en: 'North.' },
    }),
  },
  {
    id: 'sos-crew',
    speaker: 'guide',
    ru: 'Команда',
    de: 'Crew',
    en: 'Crew',
    ...(forRecording && {
      spoken: { ru: 'Команда.', de: 'Die Crew.', en: 'Crew.' },
    }),
  },
  {
    id: 'sos-team',
    speaker: 'guide',
    ru: 'Команда тебя подняла',
    de: 'Crew hat dich gerettet',
    en: 'Crew revived you',
    ...(forRecording && {
      spoken: { ru: 'Команда тебя поднялА.', de: 'Dein Team hat dich gerettet.', en: 'Crew revived you.' },
    }),
  },
  {
    id: 'sos-shield',
    speaker: 'guide',
    ru: 'Щит от команды',
    de: 'Schutz der Crew',
    en: 'Crew shield',
    ...(forRecording && {
      spoken: { ru: 'Щит от команды.', de: 'Schutz der Crew.', en: 'Crew shield.' },
    }),
  },
  {
    id: 'sos-done',
    speaker: 'guide',
    ru: 'Уже помогли',
    de: 'Schon versorgt',
    en: 'Already safe',
    ...(forRecording && {
      spoken: { ru: 'Уже помогли.', de: 'Schon versorgt.', en: 'Already safe.' },
    }),
  },
  {
    id: 'sos-stamina',
    speaker: 'guide',
    ru: 'Нужно 31 энергии',
    de: '31 Energie nötig',
    en: 'Need 31 stamina',
    ...(forRecording && {
      spoken: {
        ru: 'Нужна тридцать одна единица энергии.',
        de: 'Einunddreißig Energie nötig.',
        en: 'You need thirty-one stamina.',
      },
    }),
  },
  {
    id: 'sos-lit',
    speaker: 'guide',
    ru: 'Улица под защитой',
    de: 'Straße geschützt',
    en: 'Street protected',
    ...(forRecording && {
      spoken: { ru: 'Улица под защитой.', de: 'Straße geschützt.', en: 'Street protected.' },
    }),
  },
  {
    id: 'sos-sent',
    speaker: 'guide',
    ru: 'Вызов отправлен',
    de: 'Hilfe angefragt',
    en: 'Help requested',
    ...(forRecording && {
      spoken: { ru: 'Вызов отправлен.', de: 'Hilfe angefragt.', en: 'Help requested.' },
    }),
  },
  {
    id: 'sos-ask',
    speaker: 'guide',
    ru: 'Позвать на помощь',
    de: 'Hilfe rufen',
    en: 'Call for help',
    ...(forRecording && {
      spoken: { ru: 'Позвать на помощь.', de: 'Hilfe rufen.', en: 'Call for help.' },
    }),
  },
  {
    id: 'sos-signal',
    speaker: 'guide',
    ru: 'На всех трёх улицах зажглись окна. Из 07 отвечают тремя короткими.',
    de: 'In allen drei Straßen leuchten Fenster auf. Die 07 antwortet mit drei kurzen Signalen.',
    en: 'Windows light up on all three streets. The 07 answers with three short flashes.',
    ...(forRecording && {
      spoken: {
        ru: 'На всех трёх улицах зажглИсь окна. Из автобуса ноль семь отвечают тремя короткими.',
        de: 'In allen drei Straßen leuchten Fenster auf. Die Null Sieben antwortet mit drei kurzen Signalen.',
        en: 'Windows light up on all three streets. Bus oh seven answers with three short flashes.',
      },
    }),
  },
  {
    id: 'sos-next',
    speaker: 'guide',
    ru: 'На следующий рейс фонарщики оставили три лампы. Проведи группу через янтарный круг.',
    de: 'Drei Lampen warten auf die nächste Fahrt. Führe eine Gruppe mit Licht durch den goldenen Ring.',
    en: 'Three lamps await the next run. Lead a group carrying a light through its amber ring.',
  },
  {
    id: 'sos-trail',
    speaker: 'guide',
    ru: 'Оставили свет для тех, кто пойдёт следом.',
    de: 'Das Licht bleibt für die Nächsten an.',
    en: 'The lights stay on for whoever comes next.',
  },
  {
    id: 'sos-saved-1',
    speaker: 'guide',
    ru: 'Подняли → P1',
    de: 'Geholfen → P1',
    en: 'Revived → P1',
    ...(forRecording && {
      spoken: { ru: 'На ногах игрок номер один.', de: 'Gerettet ist Spieler eins.', en: 'Revived player one.' },
    }),
  },
  {
    id: 'sos-saved-by-1',
    speaker: 'guide',
    ru: 'На ногах благодаря P1',
    de: 'Gerettet von P1',
    en: 'Revived by P1',
    ...(forRecording && {
      spoken: { ru: 'Тебя поднял игрок номер один.', de: 'Gerettet von Spieler eins.', en: 'Revived by player one.' },
    }),
  },
  {
    id: 'sos-helped-1',
    speaker: 'guide',
    ru: 'Помощь → P1',
    de: 'Hilfe → P1',
    en: 'Help → P1',
    ...(forRecording && {
      spoken: { ru: 'Помощь получил игрок номер один.', de: 'Hilfe für Spieler eins.', en: 'Sent help to player one.' },
    }),
  },
  {
    id: 'sos-sent-by-1',
    speaker: 'guide',
    ru: 'Щит от P1',
    de: 'Schutz von P1',
    en: 'Shield from P1',
    ...(forRecording && {
      spoken: { ru: 'Щит прислал игрок номер один.', de: 'Schutz von Spieler eins.', en: 'Shield from player one.' },
    }),
  },
  {
    id: 'sos-light-1',
    speaker: 'guide',
    ru: 'Свет для P1',
    de: 'Licht für P1',
    en: 'Lights for P1',
    ...(forRecording && {
      spoken: { ru: 'Свет получит игрок номер один.', de: 'Licht für Spieler eins.', en: 'Lights for player one.' },
    }),
  },
  {
    id: 'sos-lit-1',
    speaker: 'guide',
    ru: 'P1 · свет для тебя',
    de: 'P1 macht Licht',
    en: 'P1 lit your lamp',
    ...(forRecording && {
      spoken: {
        ru: 'Тебе посветил игрок номер один.',
        de: 'Licht von Spieler eins.',
        en: 'Your lamp was lit by player one.',
      },
    }),
  },
  {
    id: 'sos-rise-1',
    speaker: 'guide',
    ru: '⌖  Поднять → P1   −31',
    de: '⌖  Retten → P1   −31',
    en: '⌖  Revive → P1   −31',
    ...(forRecording && {
      spoken: {
        ru: 'Поднять игрока номер один. Цена — тридцать одна единица энергии.',
        de: 'Rette Spieler eins. Das kostet einunddreißig Energie.',
        en: 'Revive player one. Costs thirty-one stamina.',
      },
    }),
  },
  {
    id: 'sos-charge-1',
    speaker: 'guide',
    ru: '⌖  Заряд → P1   −31',
    de: '⌖  Energie → P1   −31',
    en: '⌖  Energy → P1   −31',
    ...(forRecording && {
      spoken: {
        ru: 'Подзарядить игрока номер один. Цена — тридцать одна единица энергии.',
        de: 'Lade Energie für Spieler eins. Das kostet einunddreißig Energie.',
        en: 'Charge player one. Costs thirty-one stamina.',
      },
    }),
  },
  {
    id: 'sos-block-1',
    speaker: 'guide',
    ru: '⌖  Щит → P1   −31',
    de: '⌖  Schild → P1   −31',
    en: '⌖  Shield → P1   −31',
    ...(forRecording && {
      spoken: {
        ru: 'Поставить щит для игрока номер один. Цена — тридцать одна единица энергии.',
        de: 'Schutz für Spieler eins. Das kostet einunddreißig Energie.',
        en: 'Shield player one. Costs thirty-one stamina.',
      },
    }),
  },
  {
    id: 'sos-saved-2',
    speaker: 'guide',
    ru: 'Подняли → P2',
    de: 'Geholfen → P2',
    en: 'Revived → P2',
    ...(forRecording && {
      spoken: { ru: 'На ногах игрок номер два.', de: 'Gerettet ist Spieler zwei.', en: 'Revived player two.' },
    }),
  },
  {
    id: 'sos-saved-by-2',
    speaker: 'guide',
    ru: 'На ногах благодаря P2',
    de: 'Gerettet von P2',
    en: 'Revived by P2',
    ...(forRecording && {
      spoken: { ru: 'Тебя поднял игрок номер два.', de: 'Gerettet von Spieler zwei.', en: 'Revived by player two.' },
    }),
  },
  {
    id: 'sos-helped-2',
    speaker: 'guide',
    ru: 'Помощь → P2',
    de: 'Hilfe → P2',
    en: 'Help → P2',
    ...(forRecording && {
      spoken: { ru: 'Помощь получил игрок номер два.', de: 'Hilfe für Spieler zwei.', en: 'Sent help to player two.' },
    }),
  },
  {
    id: 'sos-sent-by-2',
    speaker: 'guide',
    ru: 'Щит от P2',
    de: 'Schutz von P2',
    en: 'Shield from P2',
    ...(forRecording && {
      spoken: { ru: 'Щит прислал игрок номер два.', de: 'Schutz von Spieler zwei.', en: 'Shield from player two.' },
    }),
  },
  {
    id: 'sos-light-2',
    speaker: 'guide',
    ru: 'Свет для P2',
    de: 'Licht für P2',
    en: 'Lights for P2',
    ...(forRecording && {
      spoken: { ru: 'Свет получит игрок номер два.', de: 'Licht für Spieler zwei.', en: 'Lights for player two.' },
    }),
  },
  {
    id: 'sos-lit-2',
    speaker: 'guide',
    ru: 'P2 · свет для тебя',
    de: 'P2 macht Licht',
    en: 'P2 lit your lamp',
    ...(forRecording && {
      spoken: {
        ru: 'Тебе посветил игрок номер два.',
        de: 'Licht von Spieler zwei.',
        en: 'Your lamp was lit by player two.',
      },
    }),
  },
  {
    id: 'sos-rise-2',
    speaker: 'guide',
    ru: '⌖  Поднять → P2   −31',
    de: '⌖  Retten → P2   −31',
    en: '⌖  Revive → P2   −31',
    ...(forRecording && {
      spoken: {
        ru: 'Поднять игрока номер два. Цена — тридцать одна единица энергии.',
        de: 'Rette Spieler zwei. Das kostet einunddreißig Energie.',
        en: 'Revive player two. Costs thirty-one stamina.',
      },
    }),
  },
  {
    id: 'sos-charge-2',
    speaker: 'guide',
    ru: '⌖  Заряд → P2   −31',
    de: '⌖  Energie → P2   −31',
    en: '⌖  Energy → P2   −31',
    ...(forRecording && {
      spoken: {
        ru: 'Подзарядить игрока номер два. Цена — тридцать одна единица энергии.',
        de: 'Lade Energie für Spieler zwei. Das kostet einunddreißig Energie.',
        en: 'Charge player two. Costs thirty-one stamina.',
      },
    }),
  },
  {
    id: 'sos-block-2',
    speaker: 'guide',
    ru: '⌖  Щит → P2   −31',
    de: '⌖  Schild → P2   −31',
    en: '⌖  Shield → P2   −31',
    ...(forRecording && {
      spoken: {
        ru: 'Поставить щит для игрока номер два. Цена — тридцать одна единица энергии.',
        de: 'Schutz für Spieler zwei. Das kostet einunddreißig Energie.',
        en: 'Shield player two. Costs thirty-one stamina.',
      },
    }),
  },
  {
    id: 'sos-saved-3',
    speaker: 'guide',
    ru: 'Подняли → P3',
    de: 'Geholfen → P3',
    en: 'Revived → P3',
    ...(forRecording && {
      spoken: { ru: 'На ногах игрок номер три.', de: 'Gerettet ist Spieler drei.', en: 'Revived player three.' },
    }),
  },
  {
    id: 'sos-saved-by-3',
    speaker: 'guide',
    ru: 'На ногах благодаря P3',
    de: 'Gerettet von P3',
    en: 'Revived by P3',
    ...(forRecording && {
      spoken: { ru: 'Тебя поднял игрок номер три.', de: 'Gerettet von Spieler drei.', en: 'Revived by player three.' },
    }),
  },
  {
    id: 'sos-helped-3',
    speaker: 'guide',
    ru: 'Помощь → P3',
    de: 'Hilfe → P3',
    en: 'Help → P3',
    ...(forRecording && {
      spoken: {
        ru: 'Помощь получил игрок номер три.',
        de: 'Hilfe für Spieler drei.',
        en: 'Sent help to player three.',
      },
    }),
  },
  {
    id: 'sos-sent-by-3',
    speaker: 'guide',
    ru: 'Щит от P3',
    de: 'Schutz von P3',
    en: 'Shield from P3',
    ...(forRecording && {
      spoken: { ru: 'Щит прислал игрок номер три.', de: 'Schutz von Spieler drei.', en: 'Shield from player three.' },
    }),
  },
  {
    id: 'sos-light-3',
    speaker: 'guide',
    ru: 'Свет для P3',
    de: 'Licht für P3',
    en: 'Lights for P3',
    ...(forRecording && {
      spoken: { ru: 'Свет получит игрок номер три.', de: 'Licht für Spieler drei.', en: 'Lights for player three.' },
    }),
  },
  {
    id: 'sos-lit-3',
    speaker: 'guide',
    ru: 'P3 · свет для тебя',
    de: 'P3 macht Licht',
    en: 'P3 lit your lamp',
    ...(forRecording && {
      spoken: {
        ru: 'Тебе посветил игрок номер три.',
        de: 'Licht von Spieler drei.',
        en: 'Your lamp was lit by player three.',
      },
    }),
  },
  {
    id: 'sos-rise-3',
    speaker: 'guide',
    ru: '⌖  Поднять → P3   −31',
    de: '⌖  Retten → P3   −31',
    en: '⌖  Revive → P3   −31',
    ...(forRecording && {
      spoken: {
        ru: 'Поднять игрока номер три. Цена — тридцать одна единица энергии.',
        de: 'Rette Spieler drei. Das kostet einunddreißig Energie.',
        en: 'Revive player three. Costs thirty-one stamina.',
      },
    }),
  },
  {
    id: 'sos-charge-3',
    speaker: 'guide',
    ru: '⌖  Заряд → P3   −31',
    de: '⌖  Energie → P3   −31',
    en: '⌖  Energy → P3   −31',
    ...(forRecording && {
      spoken: {
        ru: 'Подзарядить игрока номер три. Цена — тридцать одна единица энергии.',
        de: 'Lade Energie für Spieler drei. Das kostet einunddreißig Energie.',
        en: 'Charge player three. Costs thirty-one stamina.',
      },
    }),
  },
  {
    id: 'sos-block-3',
    speaker: 'guide',
    ru: '⌖  Щит → P3   −31',
    de: '⌖  Schild → P3   −31',
    en: '⌖  Shield → P3   −31',
    ...(forRecording && {
      spoken: {
        ru: 'Поставить щит для игрока номер три. Цена — тридцать одна единица энергии.',
        de: 'Schutz für Spieler drei. Das kostet einunddreißig Energie.',
        en: 'Shield player three. Costs thirty-one stamina.',
      },
    }),
  },
  {
    id: 'sos-dawn-91',
    speaker: 'guide',
    ru: 'Красная вода · 91 с',
    de: 'Rote Flut · 91 s',
    en: 'Red tide · 91 s',
    ...(forRecording && {
      spoken: {
        ru: 'Красная вода. девяносто одна секунда.',
        de: 'Rote Flut. einundneunzig Sekunden.',
        en: 'Red tide. ninety-one seconds.',
      },
    }),
  },
  {
    id: 'sos-dawn-116',
    speaker: 'guide',
    ru: 'Красная вода · 116 с',
    de: 'Rote Flut · 116 s',
    en: 'Red tide · 116 s',
    ...(forRecording && {
      spoken: {
        ru: 'Красная вода. сто шестнадцать секунд.',
        de: 'Rote Flut. einhundertsechzehn Sekunden.',
        en: 'Red tide. one hundred and sixteen seconds.',
      },
    }),
  },
  {
    id: 'sos-dawn-158',
    speaker: 'guide',
    ru: 'Красная вода · 158 с',
    de: 'Rote Flut · 158 s',
    en: 'Red tide · 158 s',
    ...(forRecording && {
      spoken: {
        ru: 'Красная вода. сто пятьдесят восемь секунд.',
        de: 'Rote Flut. einhundertachtundfünfzig Sekunden.',
        en: 'Red tide. one hundred and fifty-eight seconds.',
      },
    }),
  },
  {
    id: 'sos-save-9-alone',
    speaker: 'guide',
    ru: 'Спаси 9 чел. и запитай станции (1).',
    de: 'Rette 9 Leute und starte Stationen (1).',
    en: 'Save 9 and power 1 station.',
    ...(forRecording && {
      spoken: {
        ru: 'Спаси девять человек и запитай одну станцию.',
        de: 'Rette neun Leute und starte eine Station.',
        en: 'Save nine people and power one station.',
      },
    }),
  },
  {
    id: 'sos-save-12',
    speaker: 'guide',
    ru: 'Спаси 12 чел. и запитай станции (2).',
    de: 'Rette 12 Leute und starte Stationen (2).',
    en: 'Save 12 and power 2 stations.',
    ...(forRecording && {
      spoken: {
        ru: 'Спаси двенадцать человек и запитай две станции.',
        de: 'Rette zwölf Leute und starte zwei Stationen.',
        en: 'Save twelve people and power two stations.',
      },
    }),
  },
  {
    id: 'sos-save-15',
    speaker: 'guide',
    ru: 'Спаси 15 чел. и запитай станции (2).',
    de: 'Rette 15 Leute und starte Stationen (2).',
    en: 'Save 15 and power 2 stations.',
    ...(forRecording && {
      spoken: {
        ru: 'Спаси пятнадцать человек и запитай две станции.',
        de: 'Rette fünfzehn Leute und starte zwei Stationen.',
        en: 'Save fifteen people and power two stations.',
      },
    }),
  },
  {
    id: 'sos-save-18',
    speaker: 'guide',
    ru: 'Спаси 18 чел. и запитай станции (3).',
    de: 'Rette 18 Leute und starte Stationen (3).',
    en: 'Save 18 and power 3 stations.',
    ...(forRecording && {
      spoken: {
        ru: 'Спаси восемнадцать человек и запитай три станции.',
        de: 'Rette achtzehn Leute und starte drei Stationen.',
        en: 'Save eighteen people and power three stations.',
      },
    }),
  },
  {
    id: 'sos-solo',
    speaker: 'guide',
    ru: '↑ беги, ← → поворот. Веди людей к 07. A рывок, удерживай для починки, помощи и посадки. B щит. ☼ Проведи лампу в кольцо.',
    de: '↑ laufen, ← → drehen. Leute zu 07 führen. A Sprint, halten für Reparatur, Hilfe oder Einstieg. B Schild. ☼ Lampe zum Ring bringen.',
    en: '↑ run, ← → turn. Lead groups to 07. A dash, hold to repair, revive or board. B shield. ☼ Lead a light to its ring.',
    ...(forRecording && {
      spoken: {
        ru: 'Беги стрелкой вверх. Для поворота жми влево или вправо. Веди людей к автобусу ноль семь. Эй для рывка. Удерживай для починки, помощи и посадки. Би для щита. Проведи лампу в кольцо.',
        de: 'Lauf mit der Pfeiltaste nach oben, drehe dich mit links und rechts. Bring die Leute zum Bus null sieben. A zum Sprinten, halten für Reparatur, Hilfe oder Einstieg. B für den Schild. Bring die Lampe zum Ring.',
        en: 'Press up to run. Turn left or right to lead groups to bus oh seven. Press A to dash, hold to repair, revive or board. B for the shield. Lead a light to its ring.',
      },
    }),
  },
  {
    id: 'sos-friends',
    speaker: 'guide',
    ru: '↑ беги, ← → поворот. Веди людей к 07. A рывок, удерживай для починки, помощи и посадки. B щит. ⌖ вызов или помощь.',
    de: '↑ laufen, ← → drehen. Leute zu 07 führen. A Sprint, halten für Reparatur, Hilfe oder Einstieg. B Schild. ⌖ Ruf oder Hilfe.',
    en: '↑ run, ← → turn. Lead groups to 07. A dash, hold to repair, revive or board. B shield. ⌖ call or help.',
    ...(forRecording && {
      spoken: {
        ru: 'Беги стрелкой вверх. Для поворота жми влево или вправо. Веди людей к автобусу ноль семь. Эй для рывка. Удерживай для починки, помощи и посадки. Би для щита. Кнопка с прицелом для вызова или помощи.',
        de: 'Lauf mit der Pfeiltaste nach oben, drehe dich mit links und rechts. Bring die Leute zum Bus null sieben. A zum Sprinten, halten für Reparatur, Hilfe oder Einstieg. B für den Schild. Rufe oder hilf mit der Fadenkreuztaste.',
        en: 'Press up to run. Turn left or right to lead groups to bus oh seven. Press A to dash, hold to repair, revive or board. B for the shield. Use the target button to call or help.',
      },
    }),
  },
] as const
