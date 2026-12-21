import { forRecording } from './recording'

export const linesAmounts = [
  {
    id: 'unit-millisecond',
    speaker: 'guide',
    ru: 'миллисекунда',
    de: 'Millisekunde',
    en: 'millisecond',
    ...(forRecording && {
      spoken: { ru: 'Миллисекунда.', de: 'Millisekunde.', en: 'Millisecond.' },
    }),
  },
  {
    id: 'unit-milliseconds',
    speaker: 'guide',
    ru: 'миллисекунды',
    de: 'Millisekunden',
    en: 'milliseconds',
    ...(forRecording && {
      spoken: { ru: 'Миллисекунды.', de: 'Millisekunden.', en: 'Milli-seconds.' },
    }),
  },
  {
    id: 'unit-ms',
    speaker: 'guide',
    ru: 'миллисекунд',
    de: 'Millisekunden',
    en: 'milliseconds',
    ...(forRecording && {
      spoken: { ru: 'Миллисекунд.', de: 'Millisekunden.', en: 'Milli-seconds.' },
    }),
  },
  {
    id: 'unit-credits',
    speaker: 'guide',
    ru: 'кредитов',
    de: 'Credits',
    en: 'credits',
    ...(forRecording && {
      spoken: { ru: 'Кредитов.', de: 'Credits.', en: 'Credits.' },
    }),
  },
  {
    id: 'unit-two-credits',
    speaker: 'guide',
    ru: 'кредита',
    de: 'Credits',
    en: 'credits',
    ...(forRecording && {
      spoken: { ru: 'Кредита.', de: 'Credits.', en: 'Credits.' },
    }),
  },
  {
    id: 'unit-credit',
    speaker: 'guide',
    ru: 'кредит',
    de: 'Credit',
    en: 'credit',
    ...(forRecording && {
      spoken: { ru: 'Кредит.', de: 'Credit.', en: 'Credit.' },
    }),
  },
  {
    id: 'unit-experience',
    speaker: 'guide',
    ru: 'опыта',
    de: 'Erfahrungspunkte',
    en: 'experience points',
    ...(forRecording && {
      spoken: { ru: 'Очков опыта.', de: 'Erfahrungspunkte.', en: 'Experience points.' },
    }),
  },
  {
    id: 'room-1',
    speaker: 'guide',
    ru: '1 в комнате',
    de: '1 im Raum',
    en: '1 in room',
    ...(forRecording && {
      spoken: { ru: 'В комнате один игрок.', de: 'Ein Spieler im Raum.', en: 'One player in the room.' },
    }),
  },
  {
    id: 'room-2',
    speaker: 'guide',
    ru: '2 в комнате',
    de: '2 im Raum',
    en: '2 in room',
    ...(forRecording && {
      spoken: { ru: 'В комнате два игрока.', de: 'Zwei Spieler im Raum.', en: 'Two players in the room.' },
    }),
  },
  {
    id: 'room-3',
    speaker: 'guide',
    ru: '3 в комнате',
    de: '3 im Raum',
    en: '3 in room',
    ...(forRecording && {
      spoken: { ru: 'В комнате три игрока.', de: 'Drei Spieler im Raum.', en: 'Three players in the room.' },
    }),
  },
  {
    id: 'lap-0',
    speaker: 'guide',
    ru: '0/3',
    de: '0/3',
    en: '0/3',
    ...(forRecording && {
      spoken: { ru: 'Пока ноль из трёх.', de: 'Null von drei.', en: 'Zero of three.' },
    }),
  },
  {
    id: 'lap-1',
    speaker: 'guide',
    ru: '1/3',
    de: '1/3',
    en: '1/3',
    ...(forRecording && {
      spoken: { ru: 'Один из трёх.', de: 'Eins von drei.', en: 'One of three.' },
    }),
  },
  {
    id: 'lap-2',
    speaker: 'guide',
    ru: '2/3',
    de: '2/3',
    en: '2/3',
    ...(forRecording && {
      spoken: { ru: 'Два из трёх.', de: 'Zwei von drei.', en: 'Two of three.' },
    }),
  },
  {
    id: 'lap-3',
    speaker: 'guide',
    ru: '3/3',
    de: '3/3',
    en: '3/3',
    ...(forRecording && {
      spoken: { ru: 'Три из трёх.', de: 'Drei von drei.', en: 'Three of three.' },
    }),
  },
  {
    id: 'amount-more',
    speaker: 'guide',
    ru: '+',
    de: '+',
    en: '+',
    ...(forRecording && {
      spoken: { ru: 'Плюс.', de: 'Plus.', en: 'Plus.' },
    }),
  },
  {
    id: 'amount-less',
    speaker: 'guide',
    ru: '−',
    de: '−',
    en: '−',
    ...(forRecording && {
      spoken: { ru: 'Минус.', de: 'Minus.', en: 'Minus.' },
    }),
  },
  {
    id: 'unit-one',
    speaker: 'guide',
    ru: 'одно',
    de: 'ein',
    en: 'one',
    ...(forRecording && {
      spoken: { ru: 'ОдНО!', de: 'Ein.', en: 'One.' },
    }),
  },
  {
    id: 'unit-xp',
    speaker: 'guide',
    ru: 'очко опыта',
    de: 'Erfahrungspunkt',
    en: 'experience point',
    ...(forRecording && {
      spoken: { ru: 'Очко опыта.', de: 'Erfahrungspunkt.', en: 'Experience point.' },
    }),
  },
  {
    id: 'unit-few-xp',
    speaker: 'guide',
    ru: 'очка опыта',
    de: 'Erfahrungspunkte',
    en: 'experience points',
    ...(forRecording && {
      spoken: { ru: 'Очка опыта.', de: 'Erfahrungspunkte.', en: 'Experience points.' },
    }),
  },
] as const
