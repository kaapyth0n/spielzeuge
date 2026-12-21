import { forRecording } from './recording'

export const linesReadouts = [
  {
    id: 'street-lock',
    speaker: 'guide',
    ru: 'стой у корпуса до сигнала и нажми «Пеленг».',
    de: 'bleib am Gehäuse stehen und drück beim Signal „Peilen“.',
    en: 'Stand by the casing until the signal locks and press Bearing.',
    ...(forRecording && {
      spoken: {
        ru: 'У корпуса дождись сигнала. Затем нажми на кнопку «ПЕленг».',
        de: 'Bleib am Gehäuse stehen und drück beim Signal „Peilen“.',
        en: 'Stand by the casing until the signal locks and press Bearing.',
      },
    }),
  },
  {
    id: 'job-abort',
    speaker: 'guide',
    ru: 'Прервать задание',
    de: 'Auftrag abbrechen',
    en: 'Abort job',
    ...(forRecording && {
      spoken: { ru: 'Прервать задание.', de: 'Den Auftrag abbrechen.', en: 'Abort job.' },
    }),
  },
  {
    id: 'job-letter',
    speaker: 'guide',
    ru: 'Письмо возвращено',
    de: 'Brief zurückgegeben',
    en: 'Letter returned',
    ...(forRecording && {
      spoken: { ru: 'Письмо возвращено.', de: 'Brief zurückgegeben.', en: 'Letter returned.' },
    }),
  },
  {
    id: 'job-callsign',
    speaker: 'guide',
    ru: 'Позывной',
    de: 'Rufzeichen',
    en: 'Call sign',
    ...(forRecording && {
      spoken: { ru: 'Твой позывной.', de: 'Das Rufzeichen.', en: 'Call sign.' },
    }),
  },
] as const
