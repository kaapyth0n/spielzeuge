import { forRecording } from './recording'

export const linesPortTools = [
  {
    id: 'map-explore-key',
    speaker: 'guide',
    ru: 'Исследуй порт · M',
    de: 'Hafen erkunden · M',
    en: 'Explore the port · M',
    ...(forRecording && {
      spoken: {
        ru: 'Исследуй порт. Для карты нажми эм.',
        de: 'Erkunde den Hafen. Mit M öffnest du die Karte.',
        en: 'Explore the port. Press M for the map.',
      },
    }),
  },
  {
    id: 'map-saved-0',
    speaker: 'guide',
    ru: '0/42',
    de: '0/42',
    en: '0/42',
    ...(forRecording && {
      spoken: { ru: 'Ноль из сорока двух.', de: 'Null von zweiundvierzig.', en: 'Zero out of forty-two.' },
    }),
  },
  {
    id: 'map-saved-11',
    speaker: 'guide',
    ru: '11/42',
    de: '11/42',
    en: '11/42',
    ...(forRecording && {
      spoken: { ru: 'Одиннадцать из сорока двух.', de: 'Elf von zweiundvierzig.', en: 'Eleven out of forty-two.' },
    }),
  },
  {
    id: 'map-saved-14',
    speaker: 'guide',
    ru: '14/42',
    de: '14/42',
    en: '14/42',
    ...(forRecording && {
      spoken: {
        ru: 'Четырнадцать из сорока двух.',
        de: 'Vierzehn von zweiundvierzig.',
        en: 'Fourteen out of forty-two.',
      },
    }),
  },
  {
    id: 'map-saved-17',
    speaker: 'guide',
    ru: '17/42',
    de: '17/42',
    en: '17/42',
    ...(forRecording && {
      spoken: {
        ru: 'Семнадцать из сорока двух.',
        de: 'Siebzehn von zweiundvierzig.',
        en: 'Seventeen out of forty-two.',
      },
    }),
  },
  {
    id: 'map-saved-25',
    speaker: 'guide',
    ru: '25/42',
    de: '25/42',
    en: '25/42',
    ...(forRecording && {
      spoken: {
        ru: 'Двадцать пять из сорока двух.',
        de: 'Fünfundzwanzig von zweiundvierzig.',
        en: 'Twenty-five out of forty-two.',
      },
    }),
  },
  {
    id: 'map-saved-28',
    speaker: 'guide',
    ru: '28/42',
    de: '28/42',
    en: '28/42',
    ...(forRecording && {
      spoken: {
        ru: 'Двадцать восемь из сорока двух.',
        de: 'Achtundzwanzig von zweiundvierzig.',
        en: 'Twenty-eight out of forty-two.',
      },
    }),
  },
  {
    id: 'map-saved-31',
    speaker: 'guide',
    ru: '31/42',
    de: '31/42',
    en: '31/42',
    ...(forRecording && {
      spoken: {
        ru: 'Тридцать один из сорока двух.',
        de: 'Einunddreißig von zweiundvierzig.',
        en: 'Thirty-one out of forty-two.',
      },
    }),
  },
  {
    id: 'map-saved-42',
    speaker: 'guide',
    ru: '42/42',
    de: '42/42',
    en: '42/42',
    ...(forRecording && {
      spoken: {
        ru: 'Сорок два из сорока двух.',
        de: 'Zweiundvierzig von zweiundvierzig.',
        en: 'Forty-two out of forty-two.',
      },
    }),
  },
  {
    id: 'map-log-key',
    speaker: 'guide',
    ru: 'Журнал H',
    de: 'Logbuch H',
    en: 'Log H',
    ...(forRecording && {
      spoken: {
        ru: 'Для журнала нажми эйч.',
        de: 'Mit der Taste Ha öffnest du das Logbuch.',
        en: 'Press H for the log.',
      },
    }),
  },
  {
    id: 'map-seven',
    speaker: 'guide',
    ru: '⑦',
    de: '⑦',
    en: '⑦',
    ...(forRecording && {
      spoken: { ru: 'Поезд номер семь.', de: 'Der Zug Nummer sieben.', en: 'Train number seven.' },
    }),
  },
  {
    id: 'map-fm-0',
    speaker: 'guide',
    ru: '89,2',
    de: '89,2',
    en: '89.2',
    ...(forRecording && {
      spoken: { ru: 'Восемьдесят девять и два.', de: 'Neunundachtzig komma zwei.', en: 'Eighty-nine point two.' },
    }),
  },
  {
    id: 'map-fm-1',
    speaker: 'guide',
    ru: '91,3',
    de: '91,3',
    en: '91.3',
    ...(forRecording && {
      spoken: { ru: 'Девяносто один и три.', de: 'Einundneunzig komma drei.', en: 'Ninety-one point three.' },
    }),
  },
  {
    id: 'map-fm-2',
    speaker: 'guide',
    ru: '88,8 + 91,0',
    de: '88,8 + 91,0',
    en: '88.8 + 91.0',
    ...(forRecording && {
      spoken: {
        ru: 'Восемьдесят восемь и восемь и девяносто один и ноль.',
        de: 'Achtundachtzig komma acht und einundneunzig komma null.',
        en: 'Eighty-eight point eight and ninety-one point zero.',
      },
    }),
  },
  {
    id: 'map-tune',
    speaker: 'guide',
    ru: 'Включи FM',
    de: 'FM einschalten',
    en: 'Turn on FM',
    ...(forRecording && {
      spoken: { ru: 'Включи приёмник.', de: 'Schalte das Radio ein.', en: 'Switch on FM.' },
    }),
  },
] as const
