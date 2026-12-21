import { forRecording } from './recording'

export const linesAftershow = [
  {
    id: 'ending-room-length',
    speaker: 'guide',
    ru: 'Код из пяти знаков',
    de: 'Fünf Zeichen eingeben',
    en: 'Enter five characters',
    ...(forRecording && {
      spoken: { ru: 'Код из пяти знаков.', de: 'Fünf Zeichen eingeben.', en: 'Enter five characters.' },
    }),
  },
  {
    id: 'ending-charge',
    speaker: 'vega',
    ru: 'Вега · Контакт есть. Довези заряд до финиша.',
    de: 'Vega · Kontakt. Bring die Ladung ins Ziel.',
    en: 'Vega · Contact. Carry that charge to the finish.',
    ...(forRecording && {
      spoken: {
        ru: 'Контакт есть. Довези заряд до финиша.',
        de: 'Kontakt. Bring die Ladung ins Ziel.',
        en: 'Contact. Carry that charge to the finish.',
      },
      direction:
        'Talking to your teammate by headset after a lost race. Fast and friendly advice, ready for another try.',
    }),
  },
  {
    id: 'ending-foam',
    speaker: 'vega',
    ru: 'Вега · Видишь белую пену? Удержись на ней до вспышки. Так мы запустим дальний маяк.',
    de: 'Vega · Bleib auf der weißen Gischt, bis es blitzt. So wecken wir das Fernlicht am Damm.',
    en: 'Vega · Ride the white foam until it flashes. That’ll start the outer light.',
    ...(forRecording && {
      spoken: {
        ru: 'Видишь белую пену? Удержись на ней до вспышки. Так мы запустим дальний маяк.',
        de: 'Bleib auf der weißen Gischt, bis es blitzt. So wecken wir das Fernlicht am Damm.',
        en: 'Ride the white foam until it flashes. That’ll start the outer light.',
      },
      direction:
        'Talking to your teammate by headset after a lost race. Fast and friendly advice, ready for another try.',
    }),
  },
  {
    id: 'ending-games',
    speaker: 'guide',
    ru: 'К выбору игр',
    de: 'Zur Spielauswahl',
    en: 'Choose a game',
    ...(forRecording && {
      spoken: { ru: 'К выбору игр.', de: 'Weiter zur Spielauswahl.', en: 'Choose a game.' },
    }),
  },
  {
    id: 'ending-complete',
    speaker: 'guide',
    ru: 'Уцелели все три записи.',
    de: 'Alle drei Bänder sind da.',
    en: 'All three tapes survived.',
  },
  {
    id: 'ending-catwalks',
    speaker: 'guide',
    ru: 'На верхних мостках остались три записи.',
    de: 'Drei Bänder liegen noch auf den Stegen.',
    en: 'Three recordings are still on the catwalks.',
  },
  {
    id: 'ending-on-air',
    speaker: 'guide',
    ru: 'В эфире записи',
    de: 'Auf Sendung',
    en: 'On air',
    ...(forRecording && {
      spoken: { ru: 'В эфире записи.', de: 'Auf Sendung.', en: 'On air.' },
    }),
  },
  {
    id: 'ending-help',
    speaker: 'guide',
    ru: 'Смотритель сжимает твою руку и вкладывает в неё кассету.',
    de: 'Der Wächter drückt dir die Kassette in die Hand.',
    en: 'The Warden takes your hand and presses the tape into it.',
  },
  {
    id: 'ending-reel',
    speaker: 'guide',
    ru: 'Из разбитого реле выкатилась кассета.',
    de: 'Aus dem kaputten Relais fällt eine Kassette.',
    en: 'A tape slips out of the broken relay.',
    ...(forRecording && {
      spoken: { ru: 'Из разбитого рэлэ выкатилась кассета.' },
    }),
  },
  {
    id: 'ending-holder-1',
    speaker: 'guide',
    ru: 'Кассету из рук Смотрителя берёт P1.',
    de: 'P1 nimmt die Kassette vom Wächter.',
    en: 'P1 takes the tape from the Warden.',
    ...(forRecording && {
      spoken: {
        ru: 'Игрок номер один берёт кассету из рук Смотрителя.',
        de: 'Spieler eins nimmt die Kassette vom Wächter.',
        en: 'Player one takes the tape from the Warden.',
      },
    }),
  },
  {
    id: 'ending-holder-2',
    speaker: 'guide',
    ru: 'Кассету из рук Смотрителя берёт P2.',
    de: 'P2 nimmt die Kassette vom Wächter.',
    en: 'P2 takes the tape from the Warden.',
    ...(forRecording && {
      spoken: {
        ru: 'Игрок номер два берёт кассету из рук Смотрителя.',
        de: 'Spieler zwei nimmt die Kassette vom Wächter.',
        en: 'Player two takes the tape from the Warden.',
      },
    }),
  },
  {
    id: 'ending-holder-3',
    speaker: 'guide',
    ru: 'Кассету из рук Смотрителя берёт P3.',
    de: 'P3 nimmt die Kassette vom Wächter.',
    en: 'P3 takes the tape from the Warden.',
    ...(forRecording && {
      spoken: {
        ru: 'Игрок номер три берёт кассету из рук Смотрителя.',
        de: 'Spieler drei nimmt die Kassette vom Wächter.',
        en: 'Player three takes the tape from the Warden.',
      },
    }),
  },
  {
    id: 'ending-false',
    speaker: 'guide',
    ru: '× P',
    de: '× P',
    en: '× P',
    ...(forRecording && {
      spoken: { ru: 'Раунд проиграл игрок номер.', de: 'Runde verloren für Spieler.', en: 'Round lost by player.' },
    }),
  },
  {
    id: 'ending-one',
    speaker: 'guide',
    ru: '01',
    de: '01',
    en: '01',
    ...(forRecording && {
      spoken: { ru: 'Ноль один.', de: 'Null eins.', en: 'Oh one.' },
    }),
  },
  {
    id: 'ending-two',
    speaker: 'guide',
    ru: '02',
    de: '02',
    en: '02',
    ...(forRecording && {
      spoken: { ru: 'Ноль два.', de: 'Null zwei.', en: 'Oh two.' },
    }),
  },
  {
    id: 'ending-three',
    speaker: 'guide',
    ru: '03',
    de: '03',
    en: '03',
    ...(forRecording && {
      spoken: { ru: 'Ноль три.', de: 'Null drei.', en: 'Oh three.' },
    }),
  },
] as const
