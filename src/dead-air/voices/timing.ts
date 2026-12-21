import { forRecording } from './recording'

export const linesTiming = [
  {
    id: 'gap-tied',
    speaker: 'guide',
    ru: '±0 мс',
    de: '±0 ms',
    en: '±0 ms',
    ...(forRecording && {
      spoken: { ru: 'Отрыв ноль миллисекунд.', de: 'Kein Abstand.', en: 'Zero milliseconds apart.' },
    }),
  },
  {
    id: 'gap-under',
    speaker: 'guide',
    ru: '<0.001 мс',
    de: '<0.001 ms',
    en: '<0.001 ms',
    ...(forRecording && {
      spoken: {
        ru: 'Меньше одной тысячной миллисекунды.',
        de: 'Weniger als ein Tausendstel einer Millisekunde.',
        en: 'Less than a thousandth of a millisecond.',
      },
    }),
  },
  {
    id: 'gap-tenth-1',
    speaker: 'guide',
    ru: '0.1 с',
    de: '0.1 s',
    en: '0.1 s',
    ...(forRecording && {
      spoken: { ru: 'Одна десятая секунды.', de: 'Null Komma eins Sekunden.', en: 'Zero point one seconds.' },
    }),
  },
  {
    id: 'gap-plus-1',
    speaker: 'guide',
    ru: 'и одна десятая секунды',
    de: 'Komma eins Sekunden',
    en: 'point one seconds',
    ...(forRecording && {
      spoken: { ru: 'И одна десятая секунды.', de: 'Komma eins Sekunden.', en: 'Point one seconds.' },
    }),
  },
  {
    id: 'gap-tenth-2',
    speaker: 'guide',
    ru: '0.2 с',
    de: '0.2 s',
    en: '0.2 s',
    ...(forRecording && {
      spoken: { ru: 'Две десятых секунды.', de: 'Null Komma zwei Sekunden.', en: 'Zero point two seconds.' },
    }),
  },
  {
    id: 'gap-plus-2',
    speaker: 'guide',
    ru: 'и две десятых секунды',
    de: 'Komma zwei Sekunden',
    en: 'point two seconds',
    ...(forRecording && {
      spoken: { ru: 'И две десятых секунды.', de: 'Komma zwei Sekunden.', en: 'Point two seconds.' },
    }),
  },
  {
    id: 'gap-tenth-3',
    speaker: 'guide',
    ru: '0.3 с',
    de: '0.3 s',
    en: '0.3 s',
    ...(forRecording && {
      spoken: { ru: 'Три десятых секунды.', de: 'Null Komma drei Sekunden.', en: 'Zero point three seconds.' },
    }),
  },
  {
    id: 'gap-plus-3',
    speaker: 'guide',
    ru: 'и три десятых секунды',
    de: 'Komma drei Sekunden',
    en: 'point three seconds',
    ...(forRecording && {
      spoken: { ru: 'И три десятых секунды.', de: 'Komma drei Sekunden.', en: 'Point three seconds.' },
    }),
  },
  {
    id: 'gap-tenth-4',
    speaker: 'guide',
    ru: '0.4 с',
    de: '0.4 s',
    en: '0.4 s',
    ...(forRecording && {
      spoken: { ru: 'Четыре десятых секунды.', de: 'Null Komma vier Sekunden.', en: 'Zero point four seconds.' },
    }),
  },
  {
    id: 'gap-plus-4',
    speaker: 'guide',
    ru: 'и четыре десятых секунды',
    de: 'Komma vier Sekunden',
    en: 'point four seconds',
    ...(forRecording && {
      spoken: { ru: 'И четыре десятых секунды.', de: 'Komma vier Sekunden.', en: 'Point four seconds.' },
    }),
  },
  {
    id: 'gap-tenth-5',
    speaker: 'guide',
    ru: '0.5 с',
    de: '0.5 s',
    en: '0.5 s',
    ...(forRecording && {
      spoken: { ru: 'Пять десятых секунды.', de: 'Null Komma fünf Sekunden.', en: 'Zero point five seconds.' },
    }),
  },
  {
    id: 'gap-plus-5',
    speaker: 'guide',
    ru: 'и пять десятых секунды',
    de: 'Komma fünf Sekunden',
    en: 'point five seconds',
    ...(forRecording && {
      spoken: { ru: 'И пять десятых секунды.', de: 'Komma fünf Sekunden.', en: 'Point five seconds.' },
    }),
  },
  {
    id: 'gap-tenth-6',
    speaker: 'guide',
    ru: '0.6 с',
    de: '0.6 s',
    en: '0.6 s',
    ...(forRecording && {
      spoken: { ru: 'Шесть десятых секунды.', de: 'Null Komma sechs Sekunden.', en: 'Zero point six seconds.' },
    }),
  },
  {
    id: 'gap-plus-6',
    speaker: 'guide',
    ru: 'и шесть десятых секунды',
    de: 'Komma sechs Sekunden',
    en: 'point six seconds',
    ...(forRecording && {
      spoken: { ru: 'И шесть десятых секунды.', de: 'Komma sechs Sekunden.', en: 'Point six seconds.' },
    }),
  },
  {
    id: 'gap-tenth-7',
    speaker: 'guide',
    ru: '0.7 с',
    de: '0.7 s',
    en: '0.7 s',
    ...(forRecording && {
      spoken: { ru: 'Семь десятых секунды.', de: 'Null Komma sieben Sekunden.', en: 'Zero point seven seconds.' },
    }),
  },
  {
    id: 'gap-plus-7',
    speaker: 'guide',
    ru: 'и семь десятых секунды',
    de: 'Komma sieben Sekunden',
    en: 'point seven seconds',
    ...(forRecording && {
      spoken: { ru: 'И семь десятых секунды.', de: 'Komma sieben Sekunden.', en: 'Point seven seconds.' },
    }),
  },
  {
    id: 'gap-tenth-8',
    speaker: 'guide',
    ru: '0.8 с',
    de: '0.8 s',
    en: '0.8 s',
    ...(forRecording && {
      spoken: { ru: 'Восемь десятых секунды.', de: 'Null Komma acht Sekunden.', en: 'Zero point eight seconds.' },
    }),
  },
  {
    id: 'gap-plus-8',
    speaker: 'guide',
    ru: 'и восемь десятых секунды',
    de: 'Komma acht Sekunden',
    en: 'point eight seconds',
    ...(forRecording && {
      spoken: { ru: 'И восемь десятых секунды.', de: 'Komma acht Sekunden.', en: 'Point eight seconds.' },
    }),
  },
  {
    id: 'gap-tenth-9',
    speaker: 'guide',
    ru: '0.9 с',
    de: '0.9 s',
    en: '0.9 s',
    ...(forRecording && {
      spoken: { ru: 'Девять десятых секунды.', de: 'Null Komma neun Sekunden.', en: 'Zero point nine seconds.' },
    }),
  },
  {
    id: 'gap-plus-9',
    speaker: 'guide',
    ru: 'и девять десятых секунды',
    de: 'Komma neun Sekunden',
    en: 'point nine seconds',
    ...(forRecording && {
      spoken: { ru: 'И девять десятых секунды.', de: 'Komma neun Sekunden.', en: 'Point nine seconds.' },
    }),
  },
  {
    id: 'gap-focus',
    speaker: 'guide',
    ru: 'ƒ 1.8',
    de: 'ƒ 1.8',
    en: 'ƒ 1.8',
    ...(forRecording && {
      spoken: { ru: 'Диафрагма один и восемь.', de: 'Blende eins Komma acht.', en: 'Aperture, one point eight.' },
    }),
  },
  {
    id: 'gap-far',
    speaker: 'guide',
    ru: 'ƒ 16',
    de: 'ƒ 16',
    en: 'ƒ 16',
    ...(forRecording && {
      spoken: { ru: 'Диафрагма шестнадцать.', de: 'Blende sechzehn.', en: 'Aperture, sixteen.' },
    }),
  },
  {
    id: 'gap-tie',
    speaker: 'guide',
    ru: '±',
    de: '±',
    en: '±',
    ...(forRecording && {
      spoken: { ru: 'Плюс-минус.', de: 'Plus oder minus.', en: 'Plus or minus.' },
    }),
  },
  {
    id: 'gap-before',
    speaker: 'guide',
    ru: '<',
    de: '<',
    en: '<',
    ...(forRecording && {
      spoken: { ru: 'Меньше чем.', de: 'Weniger als.', en: 'Less than.' },
    }),
  },
] as const
