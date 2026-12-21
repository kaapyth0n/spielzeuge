import { forRecording } from './recording'

export const linesAlphabet = [
  {
    id: 'letter-a',
    speaker: 'guide',
    ru: 'A',
    de: 'A',
    en: 'A',
    ...(forRecording && {
      spoken: { ru: 'Эй.', de: 'A wie Anton.', en: 'A as in Aurora.' },
    }),
  },
  {
    id: 'letter-b',
    speaker: 'guide',
    ru: 'B',
    de: 'B',
    en: 'B',
    ...(forRecording && {
      spoken: { ru: 'Би.', de: 'Beh wie Berlin.', en: 'B as in Beacon.' },
    }),
  },
  {
    id: 'letter-c',
    speaker: 'guide',
    ru: 'C',
    de: 'C',
    en: 'C',
    ...(forRecording && {
      spoken: { ru: 'Си.', de: 'Zeh wie Cäsar.', en: 'See, as in cinema.' },
    }),
  },
  {
    id: 'letter-d',
    speaker: 'guide',
    ru: 'D',
    de: 'D',
    en: 'D',
    ...(forRecording && {
      spoken: { ru: 'Ди.', de: 'D wie Dorf.', en: 'D as in Delta.' },
    }),
  },
  {
    id: 'letter-e',
    speaker: 'guide',
    ru: 'E',
    de: 'E',
    en: 'E',
    ...(forRecording && {
      spoken: { ru: 'И.', de: 'E wie Emil.', en: 'Ee, as in echo.' },
    }),
  },
  {
    id: 'letter-f',
    speaker: 'guide',
    ru: 'F',
    de: 'F',
    en: 'F',
    ...(forRecording && {
      spoken: { ru: 'Эф.', de: 'F wie Funk.', en: 'F as in Ferry.' },
    }),
  },
  {
    id: 'letter-g',
    speaker: 'guide',
    ru: 'G',
    de: 'G',
    en: 'G',
    ...(forRecording && {
      spoken: { ru: 'Джи.', de: 'Geh, wie Garten.', en: 'Gee, as in garage.' },
    }),
  },
  {
    id: 'letter-h',
    speaker: 'guide',
    ru: 'H',
    de: 'H',
    en: 'H',
    ...(forRecording && {
      spoken: { ru: 'Эйч.', de: 'Ha, wie Hafen.', en: 'Aitch, as in harbor.' },
    }),
  },
  {
    id: 'letter-j',
    speaker: 'guide',
    ru: 'J',
    de: 'J',
    en: 'J',
    ...(forRecording && {
      spoken: { ru: 'Джей.', de: 'Jott wie Jonas.', en: 'J as in Jet.' },
    }),
  },
  {
    id: 'letter-k',
    speaker: 'guide',
    ru: 'K',
    de: 'K',
    en: 'K',
    ...(forRecording && {
      spoken: { ru: 'Кей.', de: 'Kah, wie Kran.', en: 'Kay, as in kettle.' },
    }),
  },
  {
    id: 'letter-l',
    speaker: 'guide',
    ru: 'L',
    de: 'L',
    en: 'L',
    ...(forRecording && {
      spoken: { ru: 'Эл.', de: 'L wie Leuchtturm.', en: 'L, as in light.' },
    }),
  },
  {
    id: 'letter-m',
    speaker: 'guide',
    ru: 'M',
    de: 'M',
    en: 'M',
    ...(forRecording && {
      spoken: { ru: 'Эм.', de: 'M wie Meer.', en: 'M as in Motor.' },
    }),
  },
  {
    id: 'letter-n',
    speaker: 'guide',
    ru: 'N',
    de: 'N',
    en: 'N',
    ...(forRecording && {
      spoken: { ru: 'Эн.', de: 'N wie Norden.', en: 'N as in North.' },
    }),
  },
  {
    id: 'letter-p',
    speaker: 'guide',
    ru: 'P',
    de: 'P',
    en: 'P',
    ...(forRecording && {
      spoken: { ru: 'Пи.', de: 'Peh wie Post.', en: 'Pee, as in port.' },
    }),
  },
  {
    id: 'letter-q',
    speaker: 'guide',
    ru: 'Q',
    de: 'Q',
    en: 'Q',
    ...(forRecording && {
      spoken: { ru: 'Кью.', de: 'Kuh wie Quelle.', en: 'Q, as in queen.' },
    }),
  },
  {
    id: 'letter-r',
    speaker: 'guide',
    ru: 'R',
    de: 'R',
    en: 'R',
    ...(forRecording && {
      spoken: { ru: 'Ар.', de: 'R wie Radio.', en: 'R, as in radio.' },
    }),
  },
  {
    id: 'letter-s',
    speaker: 'guide',
    ru: 'S',
    de: 'S',
    en: 'S',
    ...(forRecording && {
      spoken: { ru: 'Эс.', de: 'Ess, wie Sonne.', en: 'Ess, as in star.' },
    }),
  },
  {
    id: 'letter-t',
    speaker: 'guide',
    ru: 'T',
    de: 'T',
    en: 'T',
    ...(forRecording && {
      spoken: { ru: 'Ти.', de: 'Tee wie Tor.', en: 'Tee, as in taxi.' },
    }),
  },
  {
    id: 'letter-u',
    speaker: 'guide',
    ru: 'U',
    de: 'U',
    en: 'U',
    ...(forRecording && {
      spoken: { ru: 'Ю.', de: 'U wie Ufer.', en: 'You, as in uniform.' },
    }),
  },
  {
    id: 'letter-v',
    speaker: 'guide',
    ru: 'V',
    de: 'V',
    en: 'V',
    ...(forRecording && {
      spoken: { ru: 'Ви.', de: 'Fau, wie Vogel.', en: 'V as in Vega.' },
    }),
  },
  {
    id: 'letter-w',
    speaker: 'guide',
    ru: 'W',
    de: 'W',
    en: 'W',
    ...(forRecording && {
      spoken: { ru: 'Дабл-ю.', de: 'Weh wie Winter.', en: 'Double you, as in west.' },
    }),
  },
  {
    id: 'letter-x',
    speaker: 'guide',
    ru: 'X',
    de: 'X',
    en: 'X',
    ...(forRecording && {
      spoken: { ru: 'Икс.', de: 'X wie Xaver.', en: 'X as in X-ray.' },
    }),
  },
  {
    id: 'letter-y',
    speaker: 'guide',
    ru: 'Y',
    de: 'Y',
    en: 'Y',
    ...(forRecording && {
      spoken: { ru: 'Уай.', de: 'Ypsilon, wie in Yeti.', en: 'Why, as in yellow.' },
    }),
  },
  {
    id: 'letter-z',
    speaker: 'guide',
    ru: 'Z',
    de: 'Z',
    en: 'Z',
    ...(forRecording && {
      spoken: { ru: 'Зэд.', de: 'Zett, wie Zug.', en: 'Zee, as in zero.' },
    }),
  },
] as const
