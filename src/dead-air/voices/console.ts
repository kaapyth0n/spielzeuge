import { forRecording } from './recording'

export const linesConsole = [
  {
    id: 'title',
    speaker: 'guide',
    ru: 'Dead Air',
    de: 'Dead Air',
    en: 'Dead Air',
    ...(forRecording && {
      direction: 'English title of a late-night radio show. Warm, two words.',
      spoken: { ru: 'Дэд Эйр.', de: 'Dead Air.', en: 'Dead Air.' },
    }),
  },
  {
    id: 'language',
    speaker: 'guide',
    ru: 'русский',
    de: 'Deutsch',
    en: 'English',
    ...(forRecording && {
      direction: 'Welcome a listener to this language setting.',
      spoken: { de: 'Deutsch.', ru: 'Русский язык.', en: 'English.' },
    }),
  },
  {
    id: 'menu-home',
    speaker: 'guide',
    ru: 'Главное меню',
    de: 'Hauptmenü',
    en: 'Main menu',
    ...(forRecording && {
      spoken: { ru: 'Главное меню.', de: 'Hauptmenü.', en: 'Main menu.' },
    }),
  },
  {
    id: 'menu-reset',
    speaker: 'guide',
    ru: 'Удалить сохранение на этом устройстве? Восстановить его будет нельзя.',
    de: 'Spielstand auf diesem Gerät löschen? Das lässt sich nicht rückgängig machen.',
    en: 'Delete your save on this device? This cannot be undone.',
  },
  {
    id: 'menu-session',
    speaker: 'guide',
    ru: 'Нет доступа к хранилищу. Начать заново только в этой вкладке?',
    de: 'Speicher nicht verfügbar. Nur in diesem Tab neu anfangen?',
    en: 'Storage is unavailable. Start over in this tab only?',
  },
  {
    id: 'menu-failed',
    speaker: 'guide',
    ru: 'Не удалось удалить сохранение. Попробуй ещё раз.',
    de: 'Der Spielstand konnte nicht gelöscht werden. Versuch es noch einmal.',
    en: 'Could not delete your save. Please try again.',
  },
  {
    id: 'menu-cancel',
    speaker: 'guide',
    ru: 'Отмена',
    de: 'Abbrechen',
    en: 'Cancel',
    ...(forRecording && {
      spoken: { ru: 'Отмена.', de: 'Abgebrochen.', en: 'Cancelled.' },
    }),
  },
  {
    id: 'menu-leave',
    speaker: 'guide',
    ru: 'Покинуть комнату и вернуться в главное меню?',
    de: 'Raum verlassen und zum Hauptmenü zurückkehren?',
    en: 'Leave the room and return to the main menu?',
  },
  {
    id: 'menu-erase-song',
    speaker: 'guide',
    ru: 'Удалить и мою запись «Сторона А»',
    de: 'Auch meine Aufnahme „Seite A“ löschen',
    en: 'Also delete my Side A recording',
    ...(forRecording && {
      spoken: {
        ru: 'Удалить и мою запись. Сторона А.',
        de: 'Auch meine Aufnahme auf Seite A löschen.',
        en: 'Also delete my recording on side A.',
      },
    }),
  },
  {
    id: 'menu-keep-song',
    speaker: 'guide',
    ru: 'Запись останется.',
    de: 'Die Aufnahme bleibt erhalten.',
    en: 'Your recording will be kept.',
  },
  {
    id: 'menu-intercepts',
    speaker: 'guide',
    ru: 'Перехваты',
    de: 'Funksprüche',
    en: 'Intercepts',
    ...(forRecording && {
      spoken: { de: 'Die Funksprüche.' },
    }),
  },
  {
    id: 'menu-port',
    speaker: 'guide',
    ru: 'Порт Аврора',
    de: 'Hafen Aurora',
    en: 'Port Aurora',
    ...(forRecording && {
      spoken: { de: 'Der Hafen von Aurora.', ru: 'Порт Аврора.' },
    }),
  },
  {
    id: 'menu-bike',
    speaker: 'guide',
    ru: 'Быстрее на байке',
    de: 'Mehr Tempo auf dem Bike',
    en: 'Faster on the bike',
    ...(forRecording && {
      spoken: { de: 'Mehr Tempo auf dem Motorrad.' },
    }),
  },
  {
    id: 'menu-patrol',
    speaker: 'guide',
    ru: 'Защита от патруля',
    de: 'Schutz vor Patrouillen',
    en: 'Armour against patrols',
    ...(forRecording && {
      spoken: { en: 'Armor against patrols.', de: 'Schutz vor Patrouillen.' },
    }),
  },
  {
    id: 'menu-pulse',
    speaker: 'guide',
    ru: 'Шире радиус импульса',
    de: 'Größerer Pulsradius',
    en: 'Wider pulse radius',
    ...(forRecording && {
      spoken: { de: 'Der Puls reicht weiter.' },
    }),
  },
  {
    id: 'menu-cover',
    speaker: 'guide',
    ru: 'Обложка',
    de: 'Cover',
    en: 'Cover art',
    ...(forRecording && {
      spoken: { de: 'Zum Titelbild.', ru: 'Обложка.' },
    }),
  },
  {
    id: 'menu-stage',
    speaker: 'guide',
    ru: 'Сцена 3D',
    de: '3D-Szene',
    en: '3D scene',
    ...(forRecording && {
      spoken: { ru: 'Сцена три дэ.', de: 'Szene in drei Dimensionen.', en: 'Three D scene.' },
    }),
  },
  {
    id: 'menu-arcade',
    speaker: 'guide',
    ru: 'Аркада',
    de: 'Arcade',
    en: 'Arcade',
    ...(forRecording && {
      spoken: { de: 'Arcade-Modus.' },
    }),
  },
  {
    id: 'menu-online',
    speaker: 'guide',
    ru: 'По сети',
    de: 'Online',
    en: 'Online',
    ...(forRecording && {
      spoken: { ru: 'По сети.' },
    }),
  },
  {
    id: 'menu-car',
    speaker: 'guide',
    ru: 'Вагон 07',
    de: 'Wagen 07',
    en: 'Car 07',
    ...(forRecording && {
      spoken: { ru: 'Вагон ноль семь.', de: 'Wagen null sieben.', en: 'Car oh seven.' },
    }),
  },
  {
    id: 'menu-archive',
    speaker: 'guide',
    ru: 'Архив',
    de: 'Archiv',
    en: 'Archive',
    ...(forRecording && {
      spoken: { de: 'Das Archiv.', ru: 'Архив.' },
    }),
  },
  {
    id: 'name-vega',
    speaker: 'guide',
    ru: 'Вега',
    de: 'Vega',
    en: 'Vega',
    ...(forRecording && {
      spoken: { ru: 'Вега.', de: 'Vega.' },
    }),
  },
  {
    id: 'name-ruslan',
    speaker: 'guide',
    ru: 'Руслан',
    de: 'Ruslan',
    en: 'Ruslan',
    ...(forRecording && {
      spoken: { de: 'Das ist Rußlaan.', en: 'Roos-lahn.' },
    }),
  },
  {
    id: 'name-kira',
    speaker: 'guide',
    ru: 'Кира',
    de: 'Kira',
    en: 'Kira',
    ...(forRecording && {
      spoken: { ru: 'Кира.' },
    }),
  },
  {
    id: 'name-sol',
    speaker: 'guide',
    ru: 'Соль',
    de: 'Sol',
    en: 'Sol',
    ...(forRecording && {
      spoken: { ru: 'Соль.', de: 'Das ist Sol.', en: 'Sol.' },
    }),
  },
  {
    id: 'name-grom',
    speaker: 'guide',
    ru: 'Гром',
    de: 'Grom',
    en: 'Grom',
    ...(forRecording && {
      spoken: { de: 'Das ist Grom.', ru: 'Гром.', en: 'Grom.' },
    }),
  },
  {
    id: 'name-nika',
    speaker: 'guide',
    ru: 'Ника',
    de: 'Nika',
    en: 'Nika',
    ...(forRecording && {
      spoken: { ru: 'Ника.', de: 'Das ist Nika.' },
    }),
  },
  {
    id: 'track-surge',
    speaker: 'guide',
    ru: 'Последний рейс',
    de: 'Letzte Fahrt',
    en: 'Last service',
    ...(forRecording && {
      spoken: { en: 'The last service.' },
    }),
  },
  {
    id: 'track-drive',
    speaker: 'guide',
    ru: 'Шоссе на закат',
    de: 'Abendrot',
    en: 'Sunset freeway',
  },
  {
    id: 'track-brawl',
    speaker: 'guide',
    ru: 'Зона отчуждения',
    de: 'Sperrzone',
    en: 'Exclusion zone',
    ...(forRecording && {
      spoken: { de: 'Die Sperrzone.' },
    }),
  },
  {
    id: 'track-side',
    speaker: 'guide',
    ru: 'Красный причал',
    de: 'Roter Kai',
    en: 'Red docks',
    ...(forRecording && {
      spoken: { de: 'Der rote Kai.' },
    }),
  },
  {
    id: 'track-fly',
    speaker: 'guide',
    ru: 'Коридор ноль',
    de: 'Korridor Null',
    en: 'Corridor zero',
    ...(forRecording && {
      spoken: { de: 'Korridor null.' },
    }),
  },
  {
    id: 'track-duel',
    speaker: 'guide',
    ru: 'Стальной круг',
    de: 'Stahlring',
    en: 'Steel ring',
    ...(forRecording && {
      spoken: { de: 'Der Stahlring.' },
    }),
  },
  {
    id: 'track-top',
    speaker: 'guide',
    ru: 'Мёртвая вода',
    de: 'Totes Wasser',
    en: 'Dead water',
  },
  {
    id: 'track-jump',
    speaker: 'guide',
    ru: 'Выше прилива',
    de: 'Über der Flut',
    en: 'High tide',
    ...(forRecording && {
      spoken: { ru: 'Выше прилИва.', en: 'High Tide.' },
    }),
  },
  {
    id: 'track-run',
    speaker: 'guide',
    ru: 'Линия огня',
    de: 'Feuerlinie',
    en: 'Line of fire',
    ...(forRecording && {
      spoken: { de: 'Die Feuerlinie.' },
    }),
  },
  {
    id: 'control-chase',
    speaker: 'guide',
    ru: 'Погоня',
    de: 'Verfolgung',
    en: 'Chase',
    ...(forRecording && {
      spoken: { ru: 'Погоня.', de: 'Verfolgung.', en: 'Chase.' },
    }),
  },
  {
    id: 'control-low',
    speaker: 'guide',
    ru: 'Низкая камера',
    de: 'Tiefe Kamera',
    en: 'Low chase',
    ...(forRecording && {
      spoken: { de: 'Kamera tief einstellen.', ru: 'Низкая камера.', en: 'Low chase.' },
    }),
  },
  {
    id: 'control-cockpit',
    speaker: 'guide',
    ru: 'Из салона',
    de: 'Cockpit',
    en: 'Cockpit',
    ...(forRecording && {
      spoken: { ru: 'Из салона.', de: 'Cockpit.', en: 'Cockpit.' },
    }),
  },
  {
    id: 'control-hood',
    speaker: 'guide',
    ru: 'С капота',
    de: 'Motorhaube',
    en: 'Hood',
    ...(forRecording && {
      spoken: { en: 'Hood camera.', ru: 'С капота.', de: 'Motorhaube.' },
    }),
  },
  {
    id: 'control-coordinates',
    speaker: 'guide',
    ru: 'Сигнал чистый. Координаты получены.',
    de: 'Klarer Empfang. Koordinaten erhalten.',
    en: 'Signal clear. Coordinates received.',
  },
  {
    id: 'control-dates',
    speaker: 'guide',
    ru: 'Свидания',
    de: 'Dates',
    en: 'Dates',
    ...(forRecording && {
      spoken: { ru: 'Свидания.', de: 'Dates.', en: 'Dates.' },
    }),
  },
  {
    id: 'control-mods',
    speaker: 'guide',
    ru: 'Прокачка',
    de: 'Upgrades',
    en: 'Upgrades',
    ...(forRecording && {
      spoken: { ru: 'Прокачка.', de: 'Die Upgrades.', en: 'Upgrades.' },
    }),
  },
  {
    id: 'control-won',
    speaker: 'guide',
    ru: 'Победа',
    de: 'Gewonnen',
    en: 'Victory',
    ...(forRecording && {
      spoken: { ru: 'Победа.', de: 'Gewonnen.', en: 'Victory.' },
    }),
  },
  {
    id: 'control-lost',
    speaker: 'guide',
    ru: 'Сбой сигнала',
    de: 'Signalverlust',
    en: 'Signal lost',
    ...(forRecording && {
      spoken: { ru: 'Сбой сигнала.', de: 'Signalverlust.', en: 'Signal lost.' },
    }),
  },
  {
    id: 'control-pause',
    speaker: 'guide',
    ru: 'Пауза',
    de: 'Pause',
    en: 'Pause',
    ...(forRecording && {
      spoken: { de: 'Spiel pausiert.', en: 'Game paused.' },
    }),
  },
  {
    id: 'control-results',
    speaker: 'guide',
    ru: 'Результат',
    de: 'Ergebnis',
    en: 'Results',
    ...(forRecording && {
      spoken: { de: 'Dein Ergebnis.', ru: 'Результат.', en: 'Results.' },
    }),
  },
  {
    id: 'control-rewind',
    speaker: 'guide',
    ru: 'Перемотка',
    de: 'Rücklauf',
    en: 'Rewind',
    ...(forRecording && {
      spoken: { ru: 'Перемотка.', de: 'Rücklauf.', en: 'Rewind.' },
    }),
  },
  {
    id: 'control-sound',
    speaker: 'guide',
    ru: 'Звук включён',
    de: 'Ton an',
    en: 'Sound on',
    ...(forRecording && {
      spoken: { de: 'Ton eingeschaltet.' },
    }),
  },
  {
    id: 'control-mixer',
    speaker: 'guide',
    ru: 'Студия. Музыка, эффекты и голос.',
    de: 'Studio. Musik, Effekte und Stimme.',
    en: 'Studio. Music, effects and voice.',
  },
  {
    id: 'control-outing',
    speaker: 'guide',
    ru: 'Заверши вылазку и выйди на улицу.',
    de: 'Beende den Einsatz und geh nach draußen.',
    en: 'Finish the outing and head outside.',
  },
  {
    id: 'control-players',
    speaker: 'guide',
    ru: 'Игроки',
    de: 'Spieler',
    en: 'Players',
    ...(forRecording && {
      spoken: { de: 'Die Anzahl der Spieler.', ru: 'Игроки.', en: 'Players.' },
    }),
  },
  {
    id: 'control-signal',
    speaker: 'guide',
    ru: 'Сигнал принят',
    de: 'Signal empfangen',
    en: 'Signal received',
    ...(forRecording && {
      spoken: { ru: 'Сигнал принят.', de: 'Signal empfangen.', en: 'Signal received.' },
    }),
  },
  {
    id: 'control-fullscreen',
    speaker: 'guide',
    ru: 'Во весь экран',
    de: 'Vollbild',
    en: 'Fullscreen',
    ...(forRecording && {
      spoken: { en: 'Full screen mode.', ru: 'Режим на весь экран.', de: 'Vollbild.' },
    }),
  },
  {
    id: 'studio-auto',
    speaker: 'guide',
    ru: 'Автоматический выбор музыки по сцене',
    de: 'Automatische Musikauswahl je nach Szene',
    en: 'Choose music automatically for each scene',
    ...(forRecording && {
      spoken: {
        ru: 'Автоматический выбор музыки по сцене.',
        de: 'Automatische Musikauswahl je nach Szene.',
        en: 'Choose music automatically for each scene.',
      },
    }),
  },
  {
    id: 'studio-tape',
    speaker: 'guide',
    ru: 'Кассета из порта',
    de: 'Kassette vom Hafen',
    en: 'Tape from the port',
    ...(forRecording && {
      spoken: { de: 'Kassette vom Hafen.', ru: 'Портовая кассета.', en: 'Tape from the port.' },
    }),
  },
  {
    id: 'studio-synth',
    speaker: 'guide',
    ru: 'Синтезатор',
    de: 'Synthesizer',
    en: 'Synthesizer',
    ...(forRecording && {
      spoken: { de: 'Musik vom Synthesizer.', ru: 'Синтезатор.', en: 'Synthesizer.' },
    }),
  },
  {
    id: 'studio-music',
    speaker: 'guide',
    ru: 'Музыка',
    de: 'Musik',
    en: 'Music',
    ...(forRecording && {
      spoken: { de: 'Lautstärke der Musik.', ru: 'Музыка.', en: 'Music.' },
    }),
  },
  {
    id: 'studio-effects',
    speaker: 'guide',
    ru: 'Эффекты',
    de: 'Effekte',
    en: 'Effects',
    ...(forRecording && {
      spoken: { ru: 'Эффекты.', de: 'Lautstärke der Effekte.', en: 'Effects.' },
    }),
  },
  {
    id: 'studio-speech',
    speaker: 'guide',
    ru: 'Речь',
    de: 'Stimmen',
    en: 'Speech',
    ...(forRecording && {
      spoken: { de: 'Lautstärke der Stimmen.', ru: 'Речь.', en: 'Speech.' },
    }),
  },
  {
    id: 'studio-off',
    speaker: 'guide',
    ru: 'Музыка выключена',
    de: 'Musik ausgeschaltet',
    en: 'Music off',
    ...(forRecording && {
      spoken: { de: 'Die Musik ist aus.', ru: 'Музыка выключена.', en: 'Music off.' },
    }),
  },
  {
    id: 'scenes-new',
    speaker: 'guide',
    ru: 'Сцены · новые',
    de: 'Szenen · neu',
    en: 'Scenes · new',
    ...(forRecording && {
      spoken: { de: 'Nur neue Szenen werden gezeigt.', ru: 'Сцены · новые.', en: 'Scenes · new.' },
    }),
  },
  {
    id: 'scenes-always',
    speaker: 'guide',
    ru: 'Сцены · все',
    de: 'Szenen · alle',
    en: 'Scenes · all',
    ...(forRecording && {
      spoken: { de: 'Alle Szenen werden gezeigt.', ru: 'Включены все сцены.', en: 'Scenes · all.' },
    }),
  },
  {
    id: 'scenes-off',
    speaker: 'guide',
    ru: 'Сцены · выкл.',
    de: 'Szenen · aus',
    en: 'Scenes · off',
    ...(forRecording && {
      spoken: { ru: 'Сцены выключены.', de: 'Die Szenen sind ausgeschaltet.', en: 'Scenes off.' },
    }),
  },
  {
    id: 'song-night',
    speaker: 'guide',
    ru: 'After Hours',
    de: 'After Hours',
    en: 'After Hours',
    ...(forRecording && {
      direction: 'Read the English song title clearly.',
    }),
  },
  {
    id: 'song-battle',
    speaker: 'guide',
    ru: 'Hot Circuit',
    de: 'Hot Circuit',
    en: 'Hot Circuit',
    ...(forRecording && {
      direction: 'Read the English song title clearly.',
    }),
  },
  {
    id: 'song-cruise',
    speaker: 'guide',
    ru: 'Coastal Drive',
    de: 'Coastal Drive',
    en: 'Coastal Drive',
    ...(forRecording && {
      direction: 'Read the English song title clearly.',
    }),
  },
  {
    id: 'song-salt',
    speaker: 'guide',
    ru: 'Salt on the Windshield',
    de: 'Salt on the Windshield',
    en: 'Salt on the Windshield',
    ...(forRecording && {
      direction: 'Read the English song title clearly.',
    }),
  },
  {
    id: 'song-platform',
    speaker: 'guide',
    ru: 'Platform Underwater',
    de: 'Platform Underwater',
    en: 'Platform Underwater',
    ...(forRecording && {
      direction: 'Read the English song title clearly.',
    }),
  },
  {
    id: 'song-redline',
    speaker: 'guide',
    ru: 'Redline Ferry',
    de: 'Redline Ferry',
    en: 'Redline Ferry',
    ...(forRecording && {
      direction: 'Read the English song title clearly.',
    }),
  },
] as const
