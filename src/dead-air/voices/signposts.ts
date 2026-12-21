import { forRecording } from './recording'

export const linesSignposts = [
  {
    id: 'near-surgeon',
    speaker: 'guide',
    ru: 'Хирург',
    de: 'Chirurgin',
    en: 'Surgeon',
    ...(forRecording && {
      spoken: { ru: 'Хирург.', de: 'Die Chirurgin.', en: 'Surgeon.' },
    }),
  },
  {
    id: 'near-rita',
    speaker: 'guide',
    ru: 'Рита',
    de: 'Rita',
    en: 'Rita',
    ...(forRecording && {
      spoken: { ru: 'Рита.', de: 'Rita.', en: 'Rita.' },
    }),
  },
  {
    id: 'near-worker',
    speaker: 'guide',
    ru: 'Докер',
    de: 'Hafenarbeiter',
    en: 'Dockworker',
    ...(forRecording && {
      spoken: { ru: 'Докер.', de: 'Hafenarbeiter.', en: 'Dockworker.' },
    }),
  },
  {
    id: 'near-surgeon-touch',
    speaker: 'guide',
    ru: 'Поговорить · Хирург',
    de: 'Gespräch · Chirurgin',
    en: 'Talk · Surgeon',
    ...(forRecording && {
      spoken: { ru: 'Поговори с хирургом.', de: 'Sprich mit der Chirurgin.', en: 'Talk to the surgeon.' },
    }),
  },
  {
    id: 'near-surgeon-key',
    speaker: 'guide',
    ru: 'Поговорить · Хирург · E',
    de: 'Gespräch · Chirurgin · E',
    en: 'Talk · Surgeon · E',
    ...(forRecording && {
      spoken: {
        ru: 'Поговори с хирургом. Нажми клавишу и.',
        de: 'Sprich mit der Chirurgin. Drücke dafür E.',
        en: 'Talk to the surgeon. Press E.',
      },
    }),
  },
  {
    id: 'near-rita-touch',
    speaker: 'guide',
    ru: 'Поговорить · Рита',
    de: 'Gespräch · Rita',
    en: 'Talk · Rita',
    ...(forRecording && {
      spoken: { ru: 'Поговори с Ритой.', de: 'Sprich mit Rita.', en: 'Talk to Rita.' },
    }),
  },
  {
    id: 'near-rita-key',
    speaker: 'guide',
    ru: 'Поговорить · Рита · E',
    de: 'Gespräch · Rita · E',
    en: 'Talk · Rita · E',
    ...(forRecording && {
      spoken: {
        ru: 'Поговори с Ритой. Нажми клавишу и.',
        de: 'Sprich mit Rita. Drücke dafür E.',
        en: 'Talk to Rita. Press E.',
      },
    }),
  },
  {
    id: 'near-worker-touch',
    speaker: 'guide',
    ru: 'Поговорить · Докер',
    de: 'Gespräch · Hafenarbeiter',
    en: 'Talk · Dockworker',
    ...(forRecording && {
      spoken: { ru: 'Поговори с докером.', de: 'Sprich mit dem Hafenarbeiter.', en: 'Talk to the dockworker.' },
    }),
  },
  {
    id: 'near-worker-key',
    speaker: 'guide',
    ru: 'Поговорить · Докер · E',
    de: 'Gespräch · Hafenarbeiter · E',
    en: 'Talk · Dockworker · E',
    ...(forRecording && {
      spoken: {
        ru: 'Поговори с докером. Нажми клавишу и.',
        de: 'Sprich mit dem Hafenarbeiter. Drücke dafür E.',
        en: 'Talk to the dockworker. Press E.',
      },
    }),
  },
  {
    id: 'near-fight',
    speaker: 'guide',
    ru: 'Отступи или дерись',
    de: 'Zurück oder kämpfen',
    en: 'Withdraw or fight',
    ...(forRecording && {
      spoken: { ru: 'Отступи или дерись.', de: 'Zurück oder kämpfen.', en: 'Withdraw or fight.' },
    }),
  },
  {
    id: 'near-challenge',
    speaker: 'guide',
    ru: 'Вызов · удар или силовой',
    de: 'Herausfordern · Schlag',
    en: 'Strike to challenge',
    ...(forRecording && {
      spoken: {
        ru: 'Для вызова нанеси удар, обычный или силовой.',
        de: 'Ein Schlag fordert zum Kampf heraus.',
        en: 'Strike to challenge.',
      },
    }),
  },
  {
    id: 'near-pontoons',
    speaker: 'guide',
    ru: 'Прыгай по понтонам',
    de: 'Über Pontons springen',
    en: 'Jump across the pontoons',
    ...(forRecording && {
      spoken: {
        ru: 'Перепрыгивай с понтона на понтон.',
        de: 'Über Pontons springen.',
        en: 'Jump across the pontoons.',
      },
    }),
  },
  {
    id: 'near-updraft',
    speaker: 'guide',
    ru: 'Поток',
    de: 'Aufwind',
    en: 'Updraft',
    ...(forRecording && {
      spoken: { ru: 'Поток.' },
    }),
  },
  {
    id: 'near-launch',
    speaker: 'guide',
    ru: 'C · вверх к кольцу',
    de: 'C · hoch zum Ring',
    en: 'C · up to the ring',
    ...(forRecording && {
      spoken: {
        ru: 'Нажми си и лети вверх к кольцу.',
        de: 'Mit C hoch zum Ring.',
        en: 'Press C to fly up to the ring.',
      },
    }),
  },
  {
    id: 'near-mail',
    speaker: 'guide',
    ru: 'Письма',
    de: 'Briefe',
    en: 'Letters',
  },
  {
    id: 'near-through',
    speaker: 'guide',
    ru: 'Вперёд к кольцу',
    de: 'Vorwärts zum Ring',
    en: 'Fly through the ring',
    ...(forRecording && {
      spoken: { ru: 'Вперёд к кольцу.', de: 'Vorwärts zum Ring.', en: 'Fly through the ring.' },
    }),
  },
  {
    id: 'near-edge',
    speaker: 'guide',
    ru: 'С края или C',
    de: 'Vom Rand oder C',
    en: 'Step off or C',
    ...(forRecording && {
      spoken: {
        ru: 'Шагни с края или нажми си.',
        de: 'Geh über den Rand oder drücke C.',
        en: 'Step off the edge or press C.',
      },
    }),
  },
  {
    id: 'near-open',
    speaker: 'guide',
    ru: 'C · раскрой крыло',
    de: 'C · Schirm öffnen',
    en: 'C · open wing',
    ...(forRecording && {
      spoken: { ru: 'Нажми си. Раскрой крыло.', de: 'Öffne den Schirm mit C.', en: 'Press C to open your wing.' },
    }),
  },
  {
    id: 'near-gust',
    speaker: 'guide',
    ru: 'Порыв',
    de: 'Auftrieb',
    en: 'Gust',
    ...(forRecording && {
      spoken: { ru: 'Порыв.', de: 'Auftrieb.', en: 'A gust of wind.' },
    }),
  },
  {
    id: 'near-score-0-4',
    speaker: 'guide',
    ru: '0/4',
    de: '0/4',
    en: '0/4',
    ...(forRecording && {
      spoken: { ru: 'Ноль из четырёх.', de: 'Null von vier.', en: 'Zero out of four.' },
    }),
  },
  {
    id: 'near-score-1-4',
    speaker: 'guide',
    ru: '1/4',
    de: '1/4',
    en: '1/4',
    ...(forRecording && {
      spoken: { ru: 'Один из четырёх.', de: 'Eins von vier.', en: 'One out of four.' },
    }),
  },
  {
    id: 'near-score-2-4',
    speaker: 'guide',
    ru: '2/4',
    de: '2/4',
    en: '2/4',
    ...(forRecording && {
      spoken: { ru: 'Два из четырёх.', de: 'Zwei von vier.', en: 'Two out of four.' },
    }),
  },
  {
    id: 'near-score-3-4',
    speaker: 'guide',
    ru: '3/4',
    de: '3/4',
    en: '3/4',
    ...(forRecording && {
      spoken: { ru: 'Три из четырёх.', de: 'Drei von vier.', en: 'Three out of four.' },
    }),
  },
  {
    id: 'near-score-4-4',
    speaker: 'guide',
    ru: '4/4',
    de: '4/4',
    en: '4/4',
    ...(forRecording && {
      spoken: { ru: 'Четыре из четырёх.', de: 'Vier von vier.', en: 'Four out of four.' },
    }),
  },
  {
    id: 'near-score-0-12',
    speaker: 'guide',
    ru: '0/12',
    de: '0/12',
    en: '0/12',
    ...(forRecording && {
      spoken: { ru: 'Ноль из двенадцати.', de: 'Null von zwölf.', en: 'Zero out of twelve.' },
    }),
  },
  {
    id: 'near-score-1-12',
    speaker: 'guide',
    ru: '1/12',
    de: '1/12',
    en: '1/12',
    ...(forRecording && {
      spoken: { ru: 'Один из двенадцати.', de: 'Eins von zwölf.', en: 'One out of twelve.' },
    }),
  },
  {
    id: 'near-score-2-12',
    speaker: 'guide',
    ru: '2/12',
    de: '2/12',
    en: '2/12',
    ...(forRecording && {
      spoken: { ru: 'Два из двенадцати.', de: 'Zwei von zwölf.', en: 'Two out of twelve.' },
    }),
  },
  {
    id: 'near-score-3-12',
    speaker: 'guide',
    ru: '3/12',
    de: '3/12',
    en: '3/12',
    ...(forRecording && {
      spoken: { ru: 'Три из двенадцати.', de: 'Drei von zwölf.', en: 'Three out of twelve.' },
    }),
  },
  {
    id: 'near-score-4-12',
    speaker: 'guide',
    ru: '4/12',
    de: '4/12',
    en: '4/12',
    ...(forRecording && {
      spoken: { ru: 'Четыре из двенадцати.', de: 'Vier von zwölf.', en: 'Four out of twelve.' },
    }),
  },
  {
    id: 'near-score-5-12',
    speaker: 'guide',
    ru: '5/12',
    de: '5/12',
    en: '5/12',
    ...(forRecording && {
      spoken: { ru: 'Пять из двенадцати.', de: 'Fünf von zwölf.', en: 'Five out of twelve.' },
    }),
  },
  {
    id: 'near-score-6-12',
    speaker: 'guide',
    ru: '6/12',
    de: '6/12',
    en: '6/12',
    ...(forRecording && {
      spoken: { ru: 'Шесть из двенадцати.', de: 'Sechs von zwölf.', en: 'Six out of twelve.' },
    }),
  },
  {
    id: 'near-score-7-12',
    speaker: 'guide',
    ru: '7/12',
    de: '7/12',
    en: '7/12',
    ...(forRecording && {
      spoken: { ru: 'Семь из двенадцати.', de: 'Sieben von zwölf.', en: 'Seven out of twelve.' },
    }),
  },
  {
    id: 'near-score-8-12',
    speaker: 'guide',
    ru: '8/12',
    de: '8/12',
    en: '8/12',
    ...(forRecording && {
      spoken: { ru: 'Восемь из двенадцати.', de: 'Acht von zwölf.', en: 'Eight out of twelve.' },
    }),
  },
  {
    id: 'near-score-9-12',
    speaker: 'guide',
    ru: '9/12',
    de: '9/12',
    en: '9/12',
    ...(forRecording && {
      spoken: { ru: 'Девять из двенадцати.', de: 'Neun von zwölf.', en: 'Nine out of twelve.' },
    }),
  },
  {
    id: 'near-score-10-12',
    speaker: 'guide',
    ru: '10/12',
    de: '10/12',
    en: '10/12',
    ...(forRecording && {
      spoken: { ru: 'Десять из двенадцати.', de: 'Zehn von zwölf.', en: 'Ten out of twelve.' },
    }),
  },
  {
    id: 'near-score-11-12',
    speaker: 'guide',
    ru: '11/12',
    de: '11/12',
    en: '11/12',
    ...(forRecording && {
      spoken: { ru: 'Одиннадцать из двенадцати.', de: 'Elf von zwölf.', en: 'Eleven out of twelve.' },
    }),
  },
  {
    id: 'near-score-12-12',
    speaker: 'guide',
    ru: '12/12',
    de: '12/12',
    en: '12/12',
    ...(forRecording && {
      spoken: { ru: 'Двенадцать из двенадцати.', de: 'Zwölf von zwölf.', en: 'Twelve out of twelve.' },
    }),
  },
  {
    id: 'near-bonus',
    speaker: 'guide',
    ru: '+90',
    de: '+90',
    en: '+90',
    ...(forRecording && {
      spoken: { ru: 'Плюс девяносто.', de: 'Plus neunzig.', en: 'Plus ninety.' },
    }),
  },
  {
    id: 'near-lift',
    speaker: 'guide',
    ru: 'Взлёт',
    de: 'Start',
    en: 'Launch',
    ...(forRecording && {
      spoken: { ru: 'Взлёт.', de: 'Start.', en: 'Launch.' },
    }),
  },
  {
    id: 'near-fold',
    speaker: 'guide',
    ru: 'Сложить',
    de: 'Falten',
    en: 'Fold',
    ...(forRecording && {
      spoken: { ru: 'Сложить.', de: 'Falten.', en: 'Fold.' },
    }),
  },
  {
    id: 'near-wing',
    speaker: 'guide',
    ru: 'Крыло',
    de: 'Schirm',
    en: 'Wing',
    ...(forRecording && {
      spoken: { ru: 'Крыло.', de: 'Schirm.', en: 'Wing.' },
    }),
  },
  {
    id: 'near-lift-key',
    speaker: 'guide',
    ru: 'C Взлёт',
    de: 'C Start',
    en: 'C Launch',
    ...(forRecording && {
      spoken: { ru: 'Взлёт. Клавиша си.', de: 'Start. Taste C.', en: 'Launch. Press C.' },
    }),
  },
  {
    id: 'near-fold-key',
    speaker: 'guide',
    ru: 'C Сложить',
    de: 'C Falten',
    en: 'C Fold',
    ...(forRecording && {
      spoken: { ru: 'Сложить. Клавиша си.', de: 'Falten. Taste C.', en: 'Fold. Press C.' },
    }),
  },
  {
    id: 'near-wing-key',
    speaker: 'guide',
    ru: 'C Крыло',
    de: 'C Schirm',
    en: 'C Wing',
    ...(forRecording && {
      spoken: { ru: 'Крыло. Клавиша си.', de: 'Schirm. Taste C.', en: 'Wing. Press C.' },
    }),
  },
] as const
