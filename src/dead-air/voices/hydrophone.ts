import { forRecording } from './recording'

export const linesHydrophone = [
  {
    id: 'lamps-0',
    speaker: 'guide',
    ru: '○ ○ ○',
    de: '○ ○ ○',
    en: '○ ○ ○',
    ...(forRecording && {
      direction: 'Read three lights in sequence. Three even beats.',
      spoken: { ru: 'Все лампы погасли.', de: 'Keine Lampe leuchtet.', en: 'All lamps off.' },
    }),
  },
  {
    id: 'lamps-1',
    speaker: 'guide',
    ru: '● ○ ○',
    de: '● ○ ○',
    en: '● ○ ○',
    ...(forRecording && {
      direction: 'Read three lights in sequence. Three even beats.',
      spoken: { ru: 'Горит только первая.', de: 'Nur Lampe eins leuchtet.', en: 'Only the first is lit.' },
    }),
  },
  {
    id: 'lamps-2',
    speaker: 'guide',
    ru: '○ ● ○',
    de: '○ ● ○',
    en: '○ ● ○',
    ...(forRecording && {
      direction: 'Read three lights in sequence. Three even beats.',
      spoken: { ru: 'Горит только вторая.', de: 'Nur die zweite leuchtet.', en: 'Only the second is lit.' },
    }),
  },
  {
    id: 'lamps-3',
    speaker: 'guide',
    ru: '● ● ○',
    de: '● ● ○',
    en: '● ● ○',
    ...(forRecording && {
      direction: 'Read three lights in sequence. Three even beats.',
      spoken: {
        ru: 'Горят первая и вторая.',
        de: 'Die Lampen eins und zwei sind an.',
        en: 'The first and second are lit.',
      },
    }),
  },
  {
    id: 'lamps-4',
    speaker: 'guide',
    ru: '○ ○ ●',
    de: '○ ○ ●',
    en: '○ ○ ●',
    ...(forRecording && {
      direction: 'Read three lights in sequence. Three even beats.',
      spoken: { ru: 'Горит только третья.', de: 'Nur Lampe drei leuchtet.', en: 'Only the third is lit.' },
    }),
  },
  {
    id: 'lamps-5',
    speaker: 'guide',
    ru: '● ○ ●',
    de: '● ○ ●',
    en: '● ○ ●',
    ...(forRecording && {
      direction: 'Read three lights in sequence. Three even beats.',
      spoken: {
        ru: 'Горят первая и третья.',
        de: 'Die erste und die dritte leuchten.',
        en: 'The first and third are lit.',
      },
    }),
  },
  {
    id: 'lamps-6',
    speaker: 'guide',
    ru: '○ ● ●',
    de: '○ ● ●',
    en: '○ ● ●',
    ...(forRecording && {
      direction: 'Read three lights in sequence. Three even beats.',
      spoken: {
        ru: 'Горят вторая и третья.',
        de: 'Die zweite und die dritte leuchten.',
        en: 'The second and third are lit.',
      },
    }),
  },
  {
    id: 'lamps-7',
    speaker: 'guide',
    ru: '● ● ●',
    de: '● ● ●',
    en: '● ● ●',
    ...(forRecording && {
      direction: 'Read three lights in sequence. Three even beats.',
      spoken: { ru: 'Горят все три лампы.', de: 'Alle drei Lampen leuchten.', en: 'All three lamps are lit.' },
    }),
  },
  {
    id: 'lamps-known',
    speaker: 'guide',
    ru: 'Оставь только «Кино». На клавишах показан результат.',
    de: 'Nur Kino soll leuchten. Tasten zeigen den nächsten Stand.',
    en: 'Leave only Cinema lit. Each key shows the next lights.',
    ...(forRecording && {
      spoken: { ru: 'Оставь только «Кино». На клавишах увидишь результат.' },
    }),
  },
  {
    id: 'lamps-clue',
    speaker: 'guide',
    ru: 'Оставь одну лампу. Стекло над II в копоти. Подсказка на чеке в «Соли». На клавишах показан результат.',
    de: 'Eine Lampe soll leuchten. Ruß über II. Hinweis auf dem Bon im Salz. Tasten zeigen den nächsten Stand.',
    en: 'Leave one light on. Soot above II. Check the Salt receipt for a clue. Each key shows the next lights.',
    ...(forRecording && {
      spoken: {
        ru: 'Оставь одну лампу. Над второй стекло в копоти. Подсказку даёт чек из «Соли». На клавишах показан результат.',
        de: 'Eine Lampe soll leuchten. Ruß über der zweiten gibt dir einen Hinweis, genau wie die Quittung im Salz. Die Tasten zeigen den nächsten Stand.',
        en: 'Leave one light on. There’s soot above number two. Check the Salt receipt for a clue. Each key shows the next lights.',
      },
    }),
  },
  {
    id: 'lamps-alarm',
    speaker: 'guide',
    ru: 'Погаснут все — тревога.',
    de: 'Alle aus löst Alarm aus.',
    en: 'All dark triggers an alarm.',
    ...(forRecording && {
      spoken: { de: 'Wenn alle ausgehen, gibt es Alarm.', ru: 'Если погаснут все лампы, включится тревога.' },
    }),
  },
  {
    id: 'lamps-fuse',
    speaker: 'guide',
    ru: 'Первый сбой примет предохранитель.',
    de: 'Einmal schützt die Sicherung.',
    en: 'A fuse covers the first blackout.',
  },
  {
    id: 'echo-round-1',
    speaker: 'guide',
    ru: '1 / 2',
    de: '1 / 2',
    en: '1 / 2',
    ...(forRecording && {
      spoken: { ru: 'Первый раунд.', de: 'Erste Runde.', en: 'Round one.' },
    }),
  },
  {
    id: 'echo-round-2',
    speaker: 'guide',
    ru: '2 / 2',
    de: '2 / 2',
    en: '2 / 2',
    ...(forRecording && {
      spoken: { ru: 'Второй раунд.', de: 'Zweite Runde.', en: 'Round two.' },
    }),
  },
  {
    id: 'echo-step-1-3',
    speaker: 'guide',
    ru: 'Шаг 1 / 3',
    de: 'Schritt 1 / 3',
    en: 'Step 1 / 3',
    ...(forRecording && {
      spoken: { ru: 'Шаг один из трёх.', de: 'Schritt eins von drei.', en: 'Step one of three.' },
    }),
  },
  {
    id: 'echo-step-2-3',
    speaker: 'guide',
    ru: 'Шаг 2 / 3',
    de: 'Schritt 2 / 3',
    en: 'Step 2 / 3',
    ...(forRecording && {
      spoken: { ru: 'Шаг два из трёх.', de: 'Schritt zwei von drei.', en: 'Step two of three.' },
    }),
  },
  {
    id: 'echo-next-2-3',
    speaker: 'guide',
    ru: 'Следующий звук 2 / 3',
    de: 'Nächster Ton 2 / 3',
    en: 'Next sound 2 / 3',
    ...(forRecording && {
      spoken: { ru: 'Следующий звук два из трёх.', de: 'Nächster Ton zwei von drei.', en: 'Next sound two of three.' },
    }),
  },
  {
    id: 'echo-step-3-3',
    speaker: 'guide',
    ru: 'Шаг 3 / 3',
    de: 'Schritt 3 / 3',
    en: 'Step 3 / 3',
    ...(forRecording && {
      spoken: { ru: 'Шаг три из трёх.', de: 'Schritt drei von drei.', en: 'Step three of three.' },
    }),
  },
  {
    id: 'echo-next-3-3',
    speaker: 'guide',
    ru: 'Следующий звук 3 / 3',
    de: 'Nächster Ton 3 / 3',
    en: 'Next sound 3 / 3',
    ...(forRecording && {
      spoken: {
        ru: 'Следующий звук три из трёх.',
        de: 'Nächster Ton drei von drei.',
        en: 'Next sound three of three.',
      },
    }),
  },
  {
    id: 'echo-step-1-5',
    speaker: 'guide',
    ru: 'Шаг 1 / 5',
    de: 'Schritt 1 / 5',
    en: 'Step 1 / 5',
    ...(forRecording && {
      spoken: { ru: 'Шаг один из пяти.', de: 'Schritt eins von fünf.', en: 'Step one of five.' },
    }),
  },
  {
    id: 'echo-step-2-5',
    speaker: 'guide',
    ru: 'Шаг 2 / 5',
    de: 'Schritt 2 / 5',
    en: 'Step 2 / 5',
    ...(forRecording && {
      spoken: { ru: 'Шаг два из пяти.', de: 'Schritt zwei von fünf.', en: 'Step two of five.' },
    }),
  },
  {
    id: 'echo-next-2-5',
    speaker: 'guide',
    ru: 'Следующий звук 2 / 5',
    de: 'Nächster Ton 2 / 5',
    en: 'Next sound 2 / 5',
    ...(forRecording && {
      spoken: { ru: 'Следующий звук два из пяти.', de: 'Nächster Ton zwei von fünf.', en: 'Next sound two of five.' },
    }),
  },
  {
    id: 'echo-step-3-5',
    speaker: 'guide',
    ru: 'Шаг 3 / 5',
    de: 'Schritt 3 / 5',
    en: 'Step 3 / 5',
    ...(forRecording && {
      spoken: { ru: 'Шаг три из пяти.', de: 'Schritt drei von fünf.', en: 'Step three of five.' },
    }),
  },
  {
    id: 'echo-next-3-5',
    speaker: 'guide',
    ru: 'Следующий звук 3 / 5',
    de: 'Nächster Ton 3 / 5',
    en: 'Next sound 3 / 5',
    ...(forRecording && {
      spoken: { ru: 'Следующий звук три из пяти.', de: 'Nächster Ton drei von fünf.', en: 'Next sound three of five.' },
    }),
  },
  {
    id: 'echo-step-4-5',
    speaker: 'guide',
    ru: 'Шаг 4 / 5',
    de: 'Schritt 4 / 5',
    en: 'Step 4 / 5',
    ...(forRecording && {
      spoken: { ru: 'Шаг четыре из пяти.', de: 'Schritt vier von fünf.', en: 'Step four of five.' },
    }),
  },
  {
    id: 'echo-next-4-5',
    speaker: 'guide',
    ru: 'Следующий звук 4 / 5',
    de: 'Nächster Ton 4 / 5',
    en: 'Next sound 4 / 5',
    ...(forRecording && {
      spoken: {
        ru: 'Следующий звук четыре из пяти.',
        de: 'Nächster Ton vier von fünf.',
        en: 'Next sound four of five.',
      },
    }),
  },
  {
    id: 'echo-step-5-5',
    speaker: 'guide',
    ru: 'Шаг 5 / 5',
    de: 'Schritt 5 / 5',
    en: 'Step 5 / 5',
    ...(forRecording && {
      spoken: { ru: 'Шаг пять из пяти.', de: 'Schritt fünf von fünf.', en: 'Step five of five.' },
    }),
  },
  {
    id: 'echo-next-5-5',
    speaker: 'guide',
    ru: 'Следующий звук 5 / 5',
    de: 'Nächster Ton 5 / 5',
    en: 'Next sound 5 / 5',
    ...(forRecording && {
      spoken: { ru: 'Следующий звук пять из пяти.', de: 'Nächster Ton fünf von fünf.', en: 'Next sound five of five.' },
    }),
  },
  {
    id: 'echo-miss',
    speaker: 'guide',
    ru: 'Ритм не совпал.',
    de: 'Rhythmus verfehlt.',
    en: 'Rhythm missed.',
    ...(forRecording && {
      spoken: { en: 'You missed the rhythm.' },
    }),
  },
  {
    id: 'echo-help',
    speaker: 'guide',
    ru: 'Подсказка включена. Верные звуки остаются. Играй с конца по одному.',
    de: 'Hilfe aktiv. Richtige Töne bleiben. Rückwärts, Ton für Ton.',
    en: 'Help is on. Correct notes kept. Reverse, one sound at a time.',
  },
  {
    id: 'echo-one',
    speaker: 'guide',
    ru: 'С конца, по одному звуку.',
    de: 'Rückwärts, Ton für Ton.',
    en: 'Reverse, one sound at a time.',
    ...(forRecording && {
      spoken: { de: 'Spiele jeden Ton einzeln in umgekehrter Reihenfolge.' },
    }),
  },
  {
    id: 'echo-reverse',
    speaker: 'guide',
    ru: 'С конца, весь ответ целиком.',
    de: 'Ganz rückwärts spielen.',
    en: 'Play the entire answer in reverse.',
  },
  {
    id: 'echo-right',
    speaker: 'guide',
    ru: 'Верно.',
    de: 'Richtig.',
    en: 'Correct.',
    ...(forRecording && {
      spoken: { de: 'Das ist richtig.' },
    }),
  },
  {
    id: 'echo-reply',
    speaker: 'guide',
    ru: 'Ответ с конца ·',
    de: 'Rückwärts ·',
    en: 'Reverse reply ·',
    ...(forRecording && {
      spoken: { de: 'Jetzt in umgekehrter Reihenfolge.', ru: 'Ответ с конца ·.', en: 'Reverse reply ·.' },
    }),
  },
  {
    id: 'echo-tap',
    speaker: 'guide',
    ru: '● стук',
    de: '● Klopf',
    en: '● tap',
    ...(forRecording && {
      spoken: { ru: 'Стук.', de: 'Klopf!', en: 'Tap.' },
    }),
  },
  {
    id: 'echo-ring',
    speaker: 'guide',
    ru: '━ звон',
    de: '━ Kling',
    en: '━ ring',
    ...(forRecording && {
      spoken: { ru: 'Звон.', de: 'Kling.', en: 'Ring.' },
    }),
  },
] as const
