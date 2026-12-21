import { forRecording } from './recording'

export const linesMap = [
  {
    id: 'map-dismount',
    speaker: 'guide',
    ru: 'Слезь с байка',
    de: 'Steig ab',
    en: 'Dismount',
    ...(forRecording && {
      spoken: { ru: 'Слезь с байка.', de: 'Steig ab.', en: 'Dismount.' },
    }),
  },
  {
    id: 'map-red',
    speaker: 'guide',
    ru: 'Ищи красный зонт',
    de: 'Suche den roten Schirm',
    en: 'Look for a red umbrella',
    ...(forRecording && {
      spoken: { ru: 'Ищи красный зонт.', de: 'Suche den roten Schirm.', en: 'Look for a red umbrella.' },
    }),
  },
  {
    id: 'map-three',
    speaker: 'guide',
    ru: 'Третье убежище',
    de: 'Dritte Zuflucht',
    en: 'Third refuge',
    ...(forRecording && {
      spoken: { ru: 'Третье убежище.', de: 'Dritte Zuflucht.', en: 'Third refuge.' },
    }),
  },
  {
    id: 'map-wind',
    speaker: 'guide',
    ru: 'Восходящий поток',
    de: 'Aufwind',
    en: 'Updraft',
    ...(forRecording && {
      spoken: { de: 'Aufwind.', ru: 'Восходящий поток.', en: 'Updraft.' },
    }),
  },
  {
    id: 'map-rise',
    speaker: 'guide',
    ru: 'Взлёт · C',
    de: 'Abheben · C',
    en: 'Take off · C',
    ...(forRecording && {
      spoken: { ru: 'Нажми си для взлёта.', de: 'Mit der Taste Zeh hebst du ab.', en: 'Press C to take off.' },
    }),
  },
  {
    id: 'map-tape',
    speaker: 'guide',
    ru: 'Ищи дрон с кассетой',
    de: 'Drohne mit Kassette suchen',
    en: 'Find the drone carrying a tape',
    ...(forRecording && {
      spoken: { ru: 'Ищи дрон с кассетой.', de: 'Drohne mit Kassette suchen.', en: 'Find the drone carrying a tape.' },
    }),
  },
  {
    id: 'map-foot',
    speaker: 'guide',
    ru: 'Подойди пешком',
    de: 'Zu Fuß hingehen',
    en: 'Approach on foot',
    ...(forRecording && {
      spoken: { ru: 'Подойди пешком.', de: 'Zu Fuß hingehen.', en: 'Approach on foot.' },
    }),
  },
  {
    id: 'map-punch',
    speaker: 'guide',
    ru: 'Вызов · J / K',
    de: 'Angreifen · J / K',
    en: 'Challenge · J / K',
    ...(forRecording && {
      spoken: {
        ru: 'Вызов. Нажми джей или кей.',
        de: 'Zum Angreifen drückst du Jott oder Kah.',
        en: 'Press J or K to challenge.',
      },
    }),
  },
  {
    id: 'map-jump',
    speaker: 'guide',
    ru: 'Прыжок · C',
    de: 'Sprung · C',
    en: 'Jump · C',
    ...(forRecording && {
      spoken: { ru: 'Для прыжка нажми си.', de: 'Springe mit C.', en: 'Press C to jump.' },
    }),
  },
  {
    id: 'map-market',
    speaker: 'guide',
    ru: 'Красный рынок',
    de: 'Roter Markt',
    en: 'Red Market',
    ...(forRecording && {
      spoken: { de: 'Der Rote Markt.', ru: 'Красный рынок.', en: 'Red Market.' },
    }),
  },
  {
    id: 'map-tide',
    speaker: 'guide',
    ru: 'Дети отлива',
    de: 'Kinder der Ebbe',
    en: 'Ebb Children',
    ...(forRecording && {
      spoken: { de: 'Die Kinder der Ebbe.', ru: 'Дети отлива.', en: 'Ebb Children.' },
    }),
  },
  {
    id: 'map-court',
    speaker: 'guide',
    ru: 'Лунный суд',
    de: 'Mondgericht',
    en: 'Moon Court',
    ...(forRecording && {
      spoken: { de: 'Das Mondgericht.', ru: 'Лунный суд.', en: 'Moon Court.' },
    }),
  },
  {
    id: 'map-warden',
    speaker: 'guide',
    ru: 'Смотритель',
    de: 'Der Wächter',
    en: 'The Warden',
    ...(forRecording && {
      spoken: { ru: 'Смотритель.', de: 'Der Wächter.', en: 'The Warden.' },
    }),
  },
  {
    id: 'map-knock',
    speaker: 'guide',
    ru: 'Постучать в окно',
    de: 'Ans Fenster klopfen',
    en: 'Knock on the window',
    ...(forRecording && {
      spoken: { de: 'Klopf ans Fenster.', ru: 'Постучать в окно.', en: 'Knock on the window.' },
    }),
  },
  {
    id: 'map-lada',
    speaker: 'guide',
    ru: 'Выведи группу Лады',
    de: 'Ladas Gruppe retten',
    en: 'Lead Lada’s group out',
    ...(forRecording && {
      spoken: { de: 'Bring Ladas Gruppe in Sicherheit.', ru: 'Выведи группу Лады.', en: 'Lead Lada’s group out.' },
    }),
  },
  {
    id: 'map-maya',
    speaker: 'guide',
    ru: 'Выведи труппу Майи',
    de: 'Mayas Truppe retten',
    en: 'Lead Maya’s troupe out',
    ...(forRecording && {
      spoken: {
        ru: 'Помоги Майе вывести труппу.',
        de: 'Bring Mayas Truppe in Sicherheit.',
        en: 'Lead Maya’s troupe out.',
      },
    }),
  },
  {
    id: 'map-egor',
    speaker: 'guide',
    ru: 'Найди ночную смену',
    de: 'Finde die Nachtschicht',
    en: 'Find the night shift',
    ...(forRecording && {
      spoken: { ru: 'Найди ночную смену.', de: 'Finde die Nachtschicht.', en: 'Find the night shift.' },
    }),
  },
  {
    id: 'map-live',
    speaker: 'guide',
    ru: 'Выйди в эфир',
    de: 'Geh auf Sendung',
    en: 'Go on air',
    ...(forRecording && {
      spoken: { ru: 'Выйди в эфир.', de: 'Geh auf Sendung.', en: 'Go on air.' },
    }),
  },
  {
    id: 'map-enter',
    speaker: 'guide',
    ru: 'Войди за кассетой',
    de: 'Geh rein zum Band',
    en: 'Go inside for the tape',
    ...(forRecording && {
      spoken: { de: 'Hol das Band drinnen ab.', ru: 'Войди за кассетой.', en: 'Go inside for the tape.' },
    }),
  },
  {
    id: 'map-bill',
    speaker: 'guide',
    ru: 'Чек у столика',
    de: 'Bon am Tisch',
    en: 'Receipt by the table',
    ...(forRecording && {
      spoken: { de: 'Der Beleg am Tisch.', ru: 'Чек у столика.', en: 'Receipt by the table.' },
    }),
  },
  {
    id: 'map-saved',
    speaker: 'guide',
    ru: 'Спасено',
    de: 'Gerettet',
    en: 'Safe',
    ...(forRecording && {
      spoken: { de: 'In Sicherheit.', ru: 'Спасено.', en: 'Safe.' },
    }),
  },
  {
    id: 'map-journal',
    speaker: 'guide',
    ru: 'Журнал',
    de: 'Logbuch',
    en: 'Log',
    ...(forRecording && {
      spoken: { ru: 'Журнал.', de: 'Das Logbuch.', en: 'Log.' },
    }),
  },
  {
    id: 'map-explore',
    speaker: 'guide',
    ru: 'Исследуй порт',
    de: 'Hafen erkunden',
    en: 'Explore the port',
    ...(forRecording && {
      spoken: { ru: 'Исследуй порт.', de: 'Hafen erkunden.', en: 'Explore the port.' },
    }),
  },
  {
    id: 'map-stick',
    speaker: 'guide',
    ru: 'Внизу слева стик · справа обзор',
    de: 'Unten links laufen · rechts umsehen',
    en: 'Lower left to move · right to look',
    ...(forRecording && {
      spoken: { ru: 'Внизу слева стик, справа обзор.' },
    }),
  },
  {
    id: 'map-mouse',
    speaker: 'guide',
    ru: 'WASD · G меняет режим мыши',
    de: 'WASD · G wechselt den Mausmodus',
    en: 'WASD · G toggles mouse look',
    ...(forRecording && {
      spoken: {
        ru: 'Чтобы идти, нажимай дабл ю, эй, эс или ди. Джи переключает режим мыши.',
        de: 'Zum Gehen drückst du Weh, Ah, Ess oder Deh. Mit Geh wechselst du den Mausmodus.',
        en: 'Move with W, A, S or D. Press G to switch mouse mode.',
      },
    }),
  },
  {
    id: 'map-drag',
    speaker: 'guide',
    ru: 'WASD · тяни мышью для обзора',
    de: 'WASD · ziehen für Kamera',
    en: 'WASD · drag to look',
    ...(forRecording && {
      spoken: {
        ru: 'Чтобы идти, нажимай дабл ю, эй, эс или ди. Зажми кнопку мыши и веди, чтобы осмотреться.',
        de: 'Zum Gehen drückst du Weh, Ah, Ess oder Deh. Zieh mit der Maus, um dich umzusehen.',
        en: 'Move with W, A, S or D. Drag to look around.',
      },
    }),
  },
  {
    id: 'map-wait',
    speaker: 'guide',
    ru: 'Группа ждёт',
    de: 'Gruppe wartet',
    en: 'Group waiting',
    ...(forRecording && {
      spoken: { ru: 'Группа ждёт.', de: 'Gruppe wartet.', en: 'Group waiting.' },
    }),
  },
  {
    id: 'map-group',
    speaker: 'guide',
    ru: 'Группа',
    de: 'Gruppe',
    en: 'Group',
    ...(forRecording && {
      spoken: { de: 'Deine Gruppe.', ru: 'Группа.', en: 'Group.' },
    }),
  },
  {
    id: 'map-ready',
    speaker: 'guide',
    ru: 'Эфир доступен · Студия',
    de: 'Sendebereit · Studio',
    en: 'Ready to broadcast · Studio',
    ...(forRecording && {
      spoken: { ru: 'Студия готова к эфиру.', de: 'Sendebereit · Studio.', en: 'Ready to broadcast · Studio.' },
    }),
  },
  {
    id: 'map-free',
    speaker: 'guide',
    ru: 'Порт свободен',
    de: 'Hafen frei',
    en: 'Port free',
    ...(forRecording && {
      spoken: { ru: 'Порт свободен.', de: 'Hafen frei.', en: 'Port free.' },
    }),
  },
  {
    id: 'map-trio',
    speaker: 'guide',
    ru: 'Найди три голоса',
    de: 'Finde drei Stimmen',
    en: 'Find three voices',
    ...(forRecording && {
      spoken: { ru: 'Найди три голоса.', de: 'Finde drei Stimmen.', en: 'Find three voices.' },
    }),
  },
  {
    id: 'map-chorus',
    speaker: 'guide',
    ru: 'Хор · Студия',
    de: 'Chor · Studio',
    en: 'Choir · Studio',
    ...(forRecording && {
      spoken: { ru: 'Хор. В студии.', de: 'Der Chor im Studio.', en: 'Choir · Studio.' },
    }),
  },
  {
    id: 'map-steer',
    speaker: 'guide',
    ru: 'В стороны — руль · вниз — тормоз',
    de: 'Seitwärts lenken · unten bremsen',
    en: 'Steer sideways · down to brake',
    ...(forRecording && {
      spoken: {
        ru: 'Руль влево и вправо. Для торможения нажми вниз.',
        de: 'Seitwärts lenken · unten bremsen.',
        en: 'Steer sideways · down to brake.',
      },
    }),
  },
  {
    id: 'map-keyboard',
    speaker: 'guide',
    ru: '← → руль · ↓ тормоз · Shift турбо',
    de: '← → lenken · ↓ Bremse · Shift Turbo',
    en: '← → steer · ↓ brake · Shift boost',
    ...(forRecording && {
      spoken: {
        ru: 'Стрелки влево и вправо — руль. Стрелка вниз — тормоз. Шифт — турбо.',
        de: 'Links und rechts lenken, Pfeil nach unten zum Bremsen, Umschalttaste für Turbo.',
        en: 'Left and right to steer, down to brake, shift to boost.',
      },
    }),
  },
  {
    id: 'map-boost',
    speaker: 'guide',
    ru: 'ВЕГА  /  ФОРСАЖ',
    de: 'VEGA  /  SCHUB',
    en: 'VEGA  /  BOOST',
    ...(forRecording && {
      spoken: { de: 'Vega gibt dir Schub.', ru: 'ВЕГА  /  ФОРСАЖ.', en: 'Vega, use your boost.' },
    }),
  },
  {
    id: 'map-straight',
    speaker: 'guide',
    ru: 'Выпрями руль!',
    de: 'Geradeaus lenken!',
    en: 'Straighten up!',
    ...(forRecording && {
      spoken: { de: 'Lenk geradeaus.', ru: 'Выпрями руль.' },
    }),
  },
  {
    id: 'map-turn',
    speaker: 'guide',
    ru: 'Вега · поворот с турбо',
    de: 'Vega · mit Turbo abbiegen',
    en: 'Vega · boost through a turn',
    ...(forRecording && {
      spoken: {
        de: 'Mit Vega biegst du mit Turbo ab.',
        ru: 'Вега · поворот с турбо.',
        en: 'Vega · boost through a turn.',
      },
    }),
  },
  {
    id: 'map-radar',
    speaker: 'guide',
    ru: 'План на радаре',
    de: 'Plan im Radar',
    en: 'Tap radar for plan',
    ...(forRecording && {
      spoken: { ru: 'План на радаре.', de: 'Plan im Radar.', en: 'Tap radar for plan.' },
    }),
  },
  {
    id: 'map-inspect',
    speaker: 'guide',
    ru: 'Осмотр · E',
    de: 'Untersuchen · E',
    en: 'Examine · E',
    ...(forRecording && {
      spoken: { ru: 'Чтобы осмотреться, нажми клавишу и.', de: 'Untersuchen · E.', en: 'Press E to examine.' },
    }),
  },
  {
    id: 'map-signal',
    speaker: 'guide',
    ru: 'Дай импульс у маяка',
    de: 'Puls am Turm auslösen',
    en: 'Pulse by the lighthouse',
    ...(forRecording && {
      spoken: { ru: 'Дай импульс у маяка.', de: 'Puls am Turm auslösen.', en: 'Pulse by the lighthouse.' },
    }),
  },
  {
    id: 'map-dry',
    speaker: 'guide',
    ru: 'Осушено',
    de: 'Trocken',
    en: 'Drained',
    ...(forRecording && {
      spoken: { de: 'Jetzt ist es trocken.', ru: 'Осушено.', en: 'Drained.' },
    }),
  },
  {
    id: 'map-surge',
    speaker: 'guide',
    ru: 'Прилив',
    de: 'Flut',
    en: 'Surge',
    ...(forRecording && {
      spoken: { de: 'Die Flut.', ru: 'Прилив.', en: 'Surge.' },
    }),
  },
  {
    id: 'map-until',
    speaker: 'guide',
    ru: 'До прилива',
    de: 'Flut in',
    en: 'Surge in',
    ...(forRecording && {
      spoken: { de: 'Die Flut kommt in…', ru: 'До начала прилива.', en: 'Surge in.' },
    }),
  },
  {
    id: 'map-lower',
    speaker: 'guide',
    ru: 'Нижняя линия',
    de: 'Untergrund',
    en: 'Lower line',
    ...(forRecording && {
      spoken: { de: 'Der Untergrund.', ru: 'Нижняя линия.', en: 'Lower line.' },
    }),
  },
  {
    id: 'map-sluice',
    speaker: 'guide',
    ru: 'Шлюз',
    de: 'Schleuse',
    en: 'Sluice',
    ...(forRecording && {
      spoken: { de: 'Die Schleuse.', ru: 'Впереди шлюз.', en: 'Sluice gate.' },
    }),
  },
  {
    id: 'map-pulse',
    speaker: 'guide',
    ru: 'Импульс открывает шлюз',
    de: 'Puls öffnet Schleuse',
    en: 'Pulse opens sluice',
    ...(forRecording && {
      spoken: { de: 'Der Puls öffnet die Schleuse.', ru: 'Импульс открывает шлюз.', en: 'Pulse opens sluice.' },
    }),
  },
  {
    id: 'task-device',
    speaker: 'guide',
    ru: 'Осмотри устройство',
    de: 'Gerät untersuchen',
    en: 'Inspect the device',
    ...(forRecording && {
      spoken: { ru: 'Осмотри устройство.', de: 'Gerät untersuchen.', en: 'Inspect the device.' },
    }),
  },
  {
    id: 'task-phone',
    speaker: 'guide',
    ru: 'Красная трубка · FM 89,2',
    de: 'Roter Hörer · FM 89,2',
    en: 'Red handset · FM 89.2',
    ...(forRecording && {
      spoken: {
        ru: 'Красная трубка · эф эм восемьдесят девять и два.',
        de: 'Roter Hörer · FM neunundachtzig Komma zwei.',
        en: 'Red handset · FM eighty-nine point two.',
      },
    }),
  },
  {
    id: 'task-works',
    speaker: 'guide',
    ru: 'Лада · Цех',
    de: 'Lada · Werk',
    en: 'Lada · Works',
    ...(forRecording && {
      spoken: { ru: 'Помоги Ладе в цеху.', de: 'Lada ist im Werk.', en: 'Lada is at the works.' },
    }),
  },
  {
    id: 'task-cinema',
    speaker: 'guide',
    ru: 'Майя · Кино',
    de: 'Maya · Kino',
    en: 'Maya · Cinema',
    ...(forRecording && {
      spoken: { ru: 'Майя в кинотеатре.', de: 'Maya ist im Kino.', en: 'Maya is at the cinema.' },
    }),
  },
  {
    id: 'task-dock',
    speaker: 'guide',
    ru: 'Егор · Док',
    de: 'Egor · Dock',
    en: 'Egor · Dock',
    ...(forRecording && {
      spoken: { ru: 'Егор ждёт в доке.', de: 'Jegór ist am Dock.', en: 'Yegor is at the dock.' },
    }),
  },
  {
    id: 'task-studio',
    speaker: 'guide',
    ru: 'К Нике · Студия',
    de: 'Zu Nika · Studio',
    en: 'Meet Nika · Studio',
    ...(forRecording && {
      spoken: { de: 'Zu Nika ins Studio.', ru: 'Отправляйся в студию к Нике.', en: 'Meet Nika · Studio.' },
    }),
  },
  {
    id: 'task-salt',
    speaker: 'guide',
    ru: 'Чек из «Соли»',
    de: 'Bon aus dem Salz',
    en: 'Salt Diner receipt',
    ...(forRecording && {
      spoken: { ru: 'Чэк из Соли.', de: 'Der Beleg aus dem Salz.', en: 'Salt Diner receipt.' },
    }),
  },
  {
    id: 'task-desk',
    speaker: 'guide',
    ru: 'К пульту · выйти в эфир',
    de: 'Am Pult auf Sendung',
    en: 'Go live at the desk',
    ...(forRecording && {
      spoken: { ru: 'К пульту, пора выходить в эфир.', de: 'Am Pult auf Sendung.', en: 'Go on the air at the desk.' },
    }),
  },
  {
    id: 'task-outside',
    speaker: 'guide',
    ru: 'На улицу · к своей цели',
    de: 'Hinaus zum Ziel',
    en: 'Step outside to continue',
    ...(forRecording && {
      spoken: { ru: 'На улицу · к своей цели.', de: 'Hinaus zum Ziel.', en: 'Step outside to continue.' },
    }),
  },
  {
    id: 'task-call',
    speaker: 'guide',
    ru: 'На улицу · к телефону',
    de: 'Hinaus · zum Telefon',
    en: 'Step outside · phone',
    ...(forRecording && {
      spoken: { ru: 'На улицу · к телефону.', de: 'Hinaus · zum Telefon.', en: 'Step outside · phone.' },
    }),
  },
  {
    id: 'task-warehouse',
    speaker: 'guide',
    ru: 'На улицу · западный склад',
    de: 'Hinaus · Westlager',
    en: 'Outside · west warehouse',
    ...(forRecording && {
      spoken: {
        de: 'Geh hinaus zum Westlager.',
        ru: 'Выйди на улицу. Иди к западному складу.',
        en: 'Outside · west warehouse.',
      },
    }),
  },
  {
    id: 'task-broadcast',
    speaker: 'guide',
    ru: 'Выйти в эфир',
    de: 'Auf Sendung gehen',
    en: 'Go on air',
    ...(forRecording && {
      spoken: { de: 'Geh auf Sendung.', ru: 'Выйти в эфир.', en: 'Go on air.' },
    }),
  },
  {
    id: 'task-vera',
    speaker: 'guide',
    ru: 'К Вере',
    de: 'Zu Vera',
    en: 'Meet Vera',
    ...(forRecording && {
      spoken: { de: 'Geh zu Vera.', ru: 'К Вере.', en: 'Meet Vera.' },
    }),
  },
  {
    id: 'task-save',
    speaker: 'guide',
    ru: 'Открыть Вере путь',
    de: 'Weg für Vera',
    en: 'Clear Vera’s route',
    ...(forRecording && {
      spoken: { de: 'Öffne den Weg für Vera.', ru: 'Открыть Вере путь.', en: 'Clear Vera’s route.' },
    }),
  },
  {
    id: 'task-voices',
    speaker: 'guide',
    ru: 'Хор сорока двух',
    de: 'Chor der 42',
    en: 'Choir of 42',
    ...(forRecording && {
      spoken: { ru: 'Хор сорока двух человек.', de: 'Der Chor der zweiundvierzig.', en: 'Choir of forty-two.' },
    }),
  },
  {
    id: 'map-space',
    speaker: 'guide',
    ru: 'Space',
    de: 'Space',
    en: 'Space',
    ...(forRecording && {
      spoken: { ru: 'Пробел.', de: 'Die Leertaste.', en: 'Space bar.' },
    }),
  },
] as const
