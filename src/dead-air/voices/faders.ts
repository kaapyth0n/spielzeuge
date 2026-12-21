import { forRecording } from './recording'

export const linesFaders = [
  {
    id: 'fader-cup-1',
    speaker: 'guide',
    ru: 'Эмаль. Доли 1, 2.',
    de: 'Emaille. Schläge 1, 2.',
    en: 'Enamel. Beats 1, 2.',
    ...(forRecording && {
      spoken: {
        ru: 'Эмаль, доли один и два.',
        de: 'Die Tasse aus Emalje, auf Schlag eins und zwei.',
        en: 'Enamel. Beats one and two.',
      },
    }),
  },
  {
    id: 'fader-cup-2',
    speaker: 'guide',
    ru: 'Эмаль. Доли 2, 3.',
    de: 'Emaille. Schläge 2, 3.',
    en: 'Enamel. Beats 2, 3.',
    ...(forRecording && {
      spoken: {
        ru: 'Эмаль. Доли два и три.',
        de: 'Die Tasse aus Emalje, auf Schlag zwei und drei.',
        en: 'Enamel. Beats two and three.',
      },
    }),
  },
  {
    id: 'fader-cup-3',
    speaker: 'guide',
    ru: 'Эмаль. Доли 3, 4.',
    de: 'Emaille. Schläge 3, 4.',
    en: 'Enamel. Beats 3, 4.',
    ...(forRecording && {
      spoken: {
        ru: 'Эмаль. Доли три и четыре.',
        de: 'Die Tasse aus Emalje, auf Schlag drei und vier.',
        en: 'Enamel. Beats three and four.',
      },
    }),
  },
  {
    id: 'fader-cup-4',
    speaker: 'guide',
    ru: 'Эмаль. Доли 4, 5.',
    de: 'Emaille. Schläge 4, 5.',
    en: 'Enamel. Beats 4, 5.',
    ...(forRecording && {
      spoken: {
        ru: 'Эмаль. Доли четыре и пять.',
        de: 'Die Tasse aus Emalje, auf Schlag vier und fünf.',
        en: 'Enamel. Beats four and five.',
      },
    }),
  },
  {
    id: 'fader-cup-5',
    speaker: 'guide',
    ru: 'Эмаль. Доли 5, 6.',
    de: 'Emaille. Schläge 5, 6.',
    en: 'Enamel. Beats 5, 6.',
    ...(forRecording && {
      spoken: {
        ru: 'Эмаль. Доли пять и шесть.',
        de: 'Die Tasse aus Emalje, auf Schlag fünf und sechs.',
        en: 'Enamel. Beats five and six.',
      },
    }),
  },
  {
    id: 'fader-cup-6',
    speaker: 'guide',
    ru: 'Эмаль. Доли 6, 7.',
    de: 'Emaille. Schläge 6, 7.',
    en: 'Enamel. Beats 6, 7.',
    ...(forRecording && {
      spoken: {
        ru: 'Эмаль. Доли шесть и семь.',
        de: 'Die Tasse aus Emalje, auf Schlag sechs und sieben.',
        en: 'Enamel. Beats six and seven.',
      },
    }),
  },
  {
    id: 'fader-cup-7',
    speaker: 'guide',
    ru: 'Эмаль. Доли 7, 8.',
    de: 'Emaille. Schläge 7, 8.',
    en: 'Enamel. Beats 7, 8.',
    ...(forRecording && {
      spoken: {
        ru: 'Эмаль. Доли семь и восемь.',
        de: 'Die Tasse aus Emalje, auf Schlag sieben und acht.',
        en: 'Enamel. Beats seven and eight.',
      },
    }),
  },
  {
    id: 'fader-cup-8',
    speaker: 'guide',
    ru: 'Эмаль. Доли 8, 1.',
    de: 'Emaille. Schläge 8, 1.',
    en: 'Enamel. Beats 8, 1.',
    ...(forRecording && {
      spoken: {
        ru: 'Эмаль, доли восемь и один.',
        de: 'Die Tasse aus Emalje, auf Schlag acht und eins.',
        en: 'Enamel. Beats eight and one.',
      },
    }),
  },
  {
    id: 'fader-wave-1',
    speaker: 'guide',
    ru: 'Волна. Доли 1, 3.',
    de: 'Welle. Schläge 1, 3.',
    en: 'Wave. Beats 1, 3.',
    ...(forRecording && {
      spoken: {
        ru: 'Волна. Доли один и три.',
        de: 'Die Welle auf Schlag eins und drei.',
        en: 'Wave. Beats one and three.',
      },
    }),
  },
  {
    id: 'fader-wave-2',
    speaker: 'guide',
    ru: 'Волна. Доли 2, 4.',
    de: 'Welle. Schläge 2, 4.',
    en: 'Wave. Beats 2, 4.',
    ...(forRecording && {
      spoken: {
        ru: 'Волна. Доли два и четыре.',
        de: 'Die Welle auf Schlag zwei und vier.',
        en: 'Wave. Beats two and four.',
      },
    }),
  },
  {
    id: 'fader-wave-3',
    speaker: 'guide',
    ru: 'Волна. Доли 3, 5.',
    de: 'Welle. Schläge 3, 5.',
    en: 'Wave. Beats 3, 5.',
    ...(forRecording && {
      spoken: {
        ru: 'Волна. Доли три и пять.',
        de: 'Die Welle auf Schlag drei und fünf.',
        en: 'Wave. Beats three and five.',
      },
    }),
  },
  {
    id: 'fader-wave-4',
    speaker: 'guide',
    ru: 'Волна. Доли 4, 6.',
    de: 'Welle. Schläge 4, 6.',
    en: 'Wave. Beats 4, 6.',
    ...(forRecording && {
      spoken: {
        ru: 'Волна. Доли четыре и шесть.',
        de: 'Die Welle auf Schlag vier und sechs.',
        en: 'Wave. Beats four and six.',
      },
    }),
  },
  {
    id: 'fader-wave-5',
    speaker: 'guide',
    ru: 'Волна. Доли 5, 7.',
    de: 'Welle. Schläge 5, 7.',
    en: 'Wave. Beats 5, 7.',
    ...(forRecording && {
      spoken: {
        ru: 'Волна. Доли пять и семь.',
        de: 'Die Welle auf Schlag fünf und sieben.',
        en: 'Wave. Beats five and seven.',
      },
    }),
  },
  {
    id: 'fader-wave-6',
    speaker: 'guide',
    ru: 'Волна. Доли 6, 8.',
    de: 'Welle. Schläge 6, 8.',
    en: 'Wave. Beats 6, 8.',
    ...(forRecording && {
      spoken: {
        ru: 'Волна. Доли шесть и восемь.',
        de: 'Die Welle auf Schlag sechs und acht.',
        en: 'Wave. Beats six and eight.',
      },
    }),
  },
  {
    id: 'fader-wave-7',
    speaker: 'guide',
    ru: 'Волна. Доли 7, 1.',
    de: 'Welle. Schläge 7, 1.',
    en: 'Wave. Beats 7, 1.',
    ...(forRecording && {
      spoken: {
        ru: 'Волна. Доли семь и один.',
        de: 'Die Welle auf Schlag sieben und eins.',
        en: 'Wave. Beats seven and one.',
      },
    }),
  },
  {
    id: 'fader-wave-8',
    speaker: 'guide',
    ru: 'Волна. Доли 8, 2.',
    de: 'Welle. Schläge 8, 2.',
    en: 'Wave. Beats 8, 2.',
    ...(forRecording && {
      spoken: {
        ru: 'Волна. Доли восемь и два.',
        de: 'Die Welle auf Schlag acht und zwei.',
        en: 'Wave. Beats eight and two.',
      },
    }),
  },
  {
    id: 'fader-float-1',
    speaker: 'guide',
    ru: 'Поплавок. Доли 1, 4.',
    de: 'Schwimmer. Schläge 1, 4.',
    en: 'Float. Beats 1, 4.',
    ...(forRecording && {
      spoken: {
        ru: 'Поплавок. Доли один и четыре.',
        de: 'Schwimmer. Schläge eins und vier.',
        en: 'Float on beats one and four.',
      },
    }),
  },
  {
    id: 'fader-float-2',
    speaker: 'guide',
    ru: 'Поплавок. Доли 2, 5.',
    de: 'Schwimmer. Schläge 2, 5.',
    en: 'Float. Beats 2, 5.',
    ...(forRecording && {
      spoken: {
        ru: 'Поплавок. Доли два и пять.',
        de: 'Schwimmer. Schläge zwei und fünf.',
        en: 'Float on beats two and five.',
      },
    }),
  },
  {
    id: 'fader-float-3',
    speaker: 'guide',
    ru: 'Поплавок. Доли 3, 6.',
    de: 'Schwimmer. Schläge 3, 6.',
    en: 'Float. Beats 3, 6.',
    ...(forRecording && {
      spoken: {
        ru: 'Поплавок. Доли три и шесть.',
        de: 'Schwimmer. Schläge drei und sechs.',
        en: 'Float. Beats three and six.',
      },
    }),
  },
  {
    id: 'fader-float-4',
    speaker: 'guide',
    ru: 'Поплавок. Доли 4, 7.',
    de: 'Schwimmer. Schläge 4, 7.',
    en: 'Float. Beats 4, 7.',
    ...(forRecording && {
      spoken: {
        ru: 'Поплавок. Доли четыре и семь.',
        de: 'Schwimmer. Schläge vier und sieben.',
        en: 'Float. Beats four and seven.',
      },
    }),
  },
  {
    id: 'fader-float-5',
    speaker: 'guide',
    ru: 'Поплавок. Доли 5, 8.',
    de: 'Schwimmer. Schläge 5, 8.',
    en: 'Float. Beats 5, 8.',
    ...(forRecording && {
      spoken: {
        ru: 'Поплавок, доли пять и восемь.',
        de: 'Schwimmer. Schläge fünf und acht.',
        en: 'Float. Beats five and eight.',
      },
    }),
  },
  {
    id: 'fader-float-6',
    speaker: 'guide',
    ru: 'Поплавок. Доли 6, 1.',
    de: 'Schwimmer. Schläge 6, 1.',
    en: 'Float. Beats 6, 1.',
    ...(forRecording && {
      spoken: {
        ru: 'Поплавок. Доли шесть и один.',
        de: 'Schwimmer. Schläge sechs und eins.',
        en: 'Float. Beats six and one.',
      },
    }),
  },
  {
    id: 'fader-float-7',
    speaker: 'guide',
    ru: 'Поплавок. Доли 7, 2.',
    de: 'Schwimmer. Schläge 7, 2.',
    en: 'Float. Beats 7, 2.',
    ...(forRecording && {
      spoken: {
        ru: 'Поплавок, доли семь и два.',
        de: 'Schwimmer. Schläge sieben und zwei.',
        en: 'Float. Beats seven and two.',
      },
    }),
  },
  {
    id: 'fader-float-8',
    speaker: 'guide',
    ru: 'Поплавок. Доли 8, 3.',
    de: 'Schwimmer. Schläge 8, 3.',
    en: 'Float. Beats 8, 3.',
    ...(forRecording && {
      spoken: {
        ru: 'Поплавок. Доли восемь и три.',
        de: 'Schwimmer. Schläge acht und drei.',
        en: 'Float. Beats eight and three.',
      },
    }),
  },
] as const
