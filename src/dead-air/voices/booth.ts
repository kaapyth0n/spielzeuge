import { forRecording } from './recording'

export const linesBooth = [
  {
    id: 'booth-online',
    speaker: 'guide',
    ru: 'Комната',
    de: 'Raum',
    en: 'Room',
    ...(forRecording && {
      spoken: { de: 'Der Spielraum.', ru: 'Комната.', en: 'Room.' },
    }),
  },
  {
    id: 'booth-connect',
    speaker: 'guide',
    ru: 'Подключение',
    de: 'Verbinden',
    en: 'Connecting',
    ...(forRecording && {
      spoken: { ru: 'Идёт подключение.', de: 'Verbinden.', en: 'Connecting.' },
    }),
  },
  {
    id: 'booth-host',
    speaker: 'guide',
    ru: 'Ты ведёшь.',
    de: 'Du bist Host.',
    en: 'You’re hosting.',
  },
  {
    id: 'booth-room',
    speaker: 'guide',
    ru: 'в комнате',
    de: 'im Raum',
    en: 'in room',
    ...(forRecording && {
      spoken: { de: 'Im Spielraum.', ru: 'в комнате.', en: 'in room.' },
    }),
  },
  {
    id: 'booth-progress',
    speaker: 'guide',
    ru: 'Матч уже идёт. Попробуй ещё раз после финиша.',
    de: 'Eine Runde läuft. Versuch es nach dem Spiel noch einmal.',
    en: 'A match is in progress. Try again after this round.',
  },
  {
    id: 'booth-lost',
    speaker: 'guide',
    ru: 'Комната недоступна или заполнена.',
    de: 'Raum voll oder nicht verfügbar.',
    en: 'Room full or unavailable.',
  },
  {
    id: 'booth-exit',
    speaker: 'guide',
    ru: 'Ведущий вышел.',
    de: 'Host hat den Raum verlassen.',
    en: 'The host left.',
    ...(forRecording && {
      spoken: { de: 'Der Gastgeber hat den Raum verlassen.' },
    }),
  },
  {
    id: 'booth-offline',
    speaker: 'guide',
    ru: 'Нет связи. Проверь интернет.',
    de: 'Verbindung fehlgeschlagen. Prüfe das Netz.',
    en: 'Connection lost. Check your network.',
  },
  {
    id: 'booth-left',
    speaker: 'guide',
    ru: 'Выход',
    de: 'Verlassen',
    en: 'Left room',
    ...(forRecording && {
      spoken: { de: 'Spielraum verlassen.', ru: 'Выход.', en: 'Left room.' },
    }),
  },
  {
    id: 'booth-copied',
    speaker: 'guide',
    ru: 'Скопировано',
    de: 'Kopiert',
    en: 'Copied',
    ...(forRecording && {
      spoken: { ru: 'Скопировано.', de: 'Der Code wurde kopiert.', en: 'Copied.' },
    }),
  },
  {
    id: 'booth-pulse',
    speaker: 'guide',
    ru: 'Импульс',
    de: 'Puls',
    en: 'Pulse',
    ...(forRecording && {
      spoken: { de: 'Der Impuls.', ru: 'Импульс.', en: 'Pulse.' },
    }),
  },
  {
    id: 'booth-where',
    speaker: 'guide',
    ru: 'Куда направить ток?',
    de: 'Wohin mit dem Strom?',
    en: 'Where should the power go?',
    ...(forRecording && {
      spoken: { de: 'Wohin soll der Strom gehen?' },
    }),
  },
  {
    id: 'booth-outside',
    speaker: 'guide',
    ru: 'На улицу',
    de: 'Nach draußen',
    en: 'Back outside',
    ...(forRecording && {
      spoken: { de: 'Zurück nach draußen.', ru: 'Выйти на улицу.', en: 'Back outside.' },
    }),
  },
  {
    id: 'party-1',
    speaker: 'guide',
    ru: 'Игроки 1',
    de: 'Spieler 1',
    en: 'Players 1',
    ...(forRecording && {
      spoken: { ru: 'Один игрок.', de: 'Ein Spieler.', en: 'One player.' },
    }),
  },
  {
    id: 'party-won-1',
    speaker: 'guide',
    ru: 'Победа P1',
    de: 'P1 gewinnt',
    en: 'P1 wins',
    ...(forRecording && {
      spoken: { ru: 'Победил игрок номер один.', de: 'Spieler eins gewinnt.', en: 'Player one wins.' },
    }),
  },
  {
    id: 'party-2',
    speaker: 'guide',
    ru: 'Игроки 2',
    de: 'Spieler 2',
    en: 'Players 2',
    ...(forRecording && {
      spoken: { ru: 'Два игрока.', de: 'Zwei Spieler.', en: 'Two players.' },
    }),
  },
  {
    id: 'party-won-2',
    speaker: 'guide',
    ru: 'Победа P2',
    de: 'P2 gewinnt',
    en: 'P2 wins',
    ...(forRecording && {
      spoken: { ru: 'Победил игрок номер два.', de: 'Spieler zwei gewinnt.', en: 'Player two wins.' },
    }),
  },
  {
    id: 'party-3',
    speaker: 'guide',
    ru: 'Игроки 3',
    de: 'Spieler 3',
    en: 'Players 3',
    ...(forRecording && {
      spoken: { ru: 'Три игрока.', de: 'Drei Spieler.', en: 'Three players.' },
    }),
  },
  {
    id: 'party-won-3',
    speaker: 'guide',
    ru: 'Победа P3',
    de: 'P3 gewinnt',
    en: 'P3 wins',
    ...(forRecording && {
      spoken: { ru: 'Победил игрок номер три.', de: 'Spieler drei gewinnt.', en: 'Player three wins.' },
    }),
  },
  {
    id: 'player-1',
    speaker: 'guide',
    ru: 'P1',
    de: 'P1',
    en: 'P1',
    ...(forRecording && {
      spoken: { ru: 'Игрок номер один.', de: 'Spieler eins.', en: 'Player one.' },
    }),
  },
  {
    id: 'player-2',
    speaker: 'guide',
    ru: 'P2',
    de: 'P2',
    en: 'P2',
    ...(forRecording && {
      spoken: { ru: 'Игрок номер два.', de: 'Spieler zwei.', en: 'Player two.' },
    }),
  },
  {
    id: 'player-3',
    speaker: 'guide',
    ru: 'P3',
    de: 'P3',
    en: 'P3',
    ...(forRecording && {
      spoken: { ru: 'Игрок номер три.', de: 'Spieler drei.', en: 'Player three.' },
    }),
  },
  {
    id: 'player-4',
    speaker: 'guide',
    ru: 'P4',
    de: 'P4',
    en: 'P4',
    ...(forRecording && {
      spoken: { ru: 'Игрок номер четыре.', de: 'Spieler vier.', en: 'Player four.' },
    }),
  },
  {
    id: 'player-5',
    speaker: 'guide',
    ru: 'P5',
    de: 'P5',
    en: 'P5',
    ...(forRecording && {
      spoken: { ru: 'Игрок номер пять.', de: 'Spieler fünf.', en: 'Player five.' },
    }),
  },
  {
    id: 'player-6',
    speaker: 'guide',
    ru: 'P6',
    de: 'P6',
    en: 'P6',
    ...(forRecording && {
      spoken: { ru: 'Игрок номер шесть.', de: 'Spieler sechs.', en: 'Player six.' },
    }),
  },
  {
    id: 'player-7',
    speaker: 'guide',
    ru: 'P7',
    de: 'P7',
    en: 'P7',
    ...(forRecording && {
      spoken: { ru: 'Игрок номер семь.', de: 'Spieler sieben.', en: 'Player seven.' },
    }),
  },
  {
    id: 'player-8',
    speaker: 'guide',
    ru: 'P8',
    de: 'P8',
    en: 'P8',
    ...(forRecording && {
      spoken: { ru: 'Игрок номер восемь.', de: 'Spieler acht.', en: 'Player eight.' },
    }),
  },
] as const
