import { forRecording } from './recording'

export const linesDialogues = [
  {
    id: 'handset-wait',
    speaker: 'vera',
    ru: 'Я жду автобус, Ника',
    de: 'Ich warte auf den Bus, Nika.',
    en: 'I’m waiting for the bus, Nika.',
    ...(forRecording && {
      direction: 'Talking on the phone to your sister. Quietly, in a small ordinary everyday voice.',
      spoken: { de: 'Ich warte hier auf den Bus, Nika.', en: 'Neeka, I’m waiting at the bus stop.' },
    }),
  },
  {
    id: 'handset-response',
    speaker: 'guide',
    ru: '. Гудок прерывается тремя тихими щелчками. Чем ответить?',
    de: 'Drei leise Klicks unterbrechen den Ton. Wie antwortest du?',
    en: 'Three soft clicks interrupt the dial tone. How do you answer?',
  },
  {
    id: 'handset-spoon',
    speaker: 'guide',
    ru: 'Ответ совпал. О борт звякает ложка.',
    de: 'Die Antwort stimmt. Ein Löffel klirrt am Rumpf.',
    en: 'A match. A spoon strikes the hull.',
    ...(forRecording && {
      spoken: {
        ru: 'Ответ совпал. У борта звякнула ложка.',
        de: 'Deine Antwort stimmt. Ein Löffel schlägt gegen die Bordwand.',
      },
    }),
  },
  {
    id: 'handset-tea',
    speaker: 'vera',
    ru: 'Кому чай?',
    de: 'Wer will Tee?',
    en: 'Who wants tea?',
    ...(forRecording && {
      direction: 'Inviting a friend to tea, tender and just a little hopeful.',
      spoken: { de: 'Wer will Tee?', en: 'Who wants tea?' },
    }),
  },
  {
    id: 'handset-breath',
    speaker: 'guide',
    ru: 'У Ники срывается голос.',
    de: 'Nikas Stimme bricht.',
    en: 'Nika’s voice breaks.',
    ...(forRecording && {
      spoken: { de: 'Nikas Stimme bricht ab.' },
    }),
  },
  {
    id: 'handset-voice',
    speaker: 'nika',
    ru: 'Вера…',
    de: 'Vera…',
    en: 'Vera…',
    ...(forRecording && {
      direction: 'You recognise your sister after three years. One word, barely believing it, on an exhale.',
    }),
  },
  {
    id: 'handset-stutter',
    speaker: 'vera',
    ru: 'Ника, оставь…',
    de: 'Nika, halt mir…',
    en: 'Nika, save me…',
    ...(forRecording && {
      direction: 'Asking your sister to hold a seat for you, intimately. The recording stops mid-sentence.',
      spoken: { de: 'Nika, hältst du mir…', en: 'Neeka, save me…' },
    }),
  },
  {
    id: 'handset-replay',
    speaker: 'guide',
    ru: 'Щелчок. Снова начало фразы. На проводе бирка «Ответ через FM». Настрой 89,2 и сними пеленг у трубки.',
    de: 'Klick. Der Satz beginnt von vorn. Am Kabel steht „Antwort über FM“. Stell 89,2 ein und peile am Hörer.',
    en: 'Click. The sentence starts again. A tag on the wire reads “Reply via FM”. Tune to 89.2 and take a bearing here.',
    ...(forRecording && {
      spoken: {
        ru: 'Щелчок. Снова начало фразы. На проводе бирка, ответ через эф эм. Настрой восемьдесят девять и два. Сделай замЕр у трубки.',
        de: 'Klick. Der Satz beginnt von vorn. Am Kabel steht „Antwort über FM“. Stell neunundachtzig Komma zwei ein und peile am Hörer.',
        en: 'Click. The sentence starts again. A tag on the wire reads “Reply via FM”. Tune to eighty-nine point two and take a bearing here.',
      },
    }),
  },
  {
    id: 'trophy-mark',
    speaker: 'guide',
    ru: 'На основании кубка выбит номер 7. Рута узнала в нём старый автобусный звонок.',
    de: 'Auf dem Sockel steht eine 7. Ruta hat ihre alte Busglocke erkannt.',
    en: 'A seven is stamped on the base. Ruta recognised her old bus bell.',
    ...(forRecording && {
      spoken: {
        ru: 'На основании кубка выбит номер семь. Рута узнала в нём старый автобусный звонок.',
        de: 'Auf dem Sockel steht eine Sieben. Ruta hat ihre alte Busglocke erkannt.',
      },
    }),
  },
  {
    id: 'trophy-ruta',
    speaker: 'ruta',
    ru: 'Сколько раз я слышала его, а пассажиров ни разу не видела. Всё смотрела в дорогу',
    de: 'So oft hab ich sie gehört. Wer geklingelt hat, hab ich nie gesehen. Ich hatte die Augen immer auf der Straße.',
    en: 'I heard it a thousand times. Never saw who rang it. I always had my eyes on the road.',
    ...(forRecording && {
      spoken: {
        ru: 'Сколько раз я слышала его, а пассажиров ни разу не видела. Всё смотрела в дорогу.',
        de: 'So oft hab ich die Glocke gehört. Wer geklingelt hat, habe ich nie gesehen, ich musste ja auf die Straße schauen.',
      },
    }),
  },
] as const
