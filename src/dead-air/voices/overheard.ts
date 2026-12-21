import { forRecording } from './recording'

export const linesOverheard = [
  {
    id: 'passing-1-a',
    speaker: 'pedestrian',
    ru: 'Смотритель с утра у трапа. Всех по одному за руку выводит.',
    de: 'Der Wächter steht seit heute früh am Steg. Hilft jedem einzeln von Bord.',
    en: 'The Warden’s been on the gangway since dawn, helping folks off one by one.',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
      spoken: { de: 'Der Wächter steht schon seit heute früh am Steg. Er hilft jedem einzeln von Bord.' },
    }),
  },
  {
    id: 'passing-1-b',
    speaker: 'angler',
    ru: 'Кто-то и ему вчера руку протянул.',
    de: 'Gestern hat auch ihm jemand die Hand gereicht.',
    en: 'Someone gave him a hand last night, too.',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-2-a',
    speaker: 'pedestrian',
    ru: 'Платформа подо мной даже не вздрогнула.',
    de: 'Der Steg unter mir hat nicht mal gezuckt.',
    en: 'That pontoon didn’t even flinch.',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-2-b',
    speaker: 'angler',
    ru: 'Марек за неё всю ночь дрожал.',
    de: 'Dafür hat Marek die ganze Nacht gezittert.',
    en: 'Marek did enough shaking for the both of you.',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
      spoken: { ru: 'Марэк за неё всю ночь дрожал.' },
    }),
  },
  {
    id: 'passing-3-a',
    speaker: 'pedestrian',
    ru: 'Бас вчера ты играл?',
    de: 'Warst du das gestern am Bass?',
    en: 'Was that you on bass last night?',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-3-b',
    speaker: 'angler',
    ru: 'Марек. У него теперь усилитель размером с целый порт!',
    de: 'Marek. Sein Verstärker ist so groß wie der ganze Hafen.',
    en: 'Marek. His amp’s the size of the harbour now.',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
      spoken: { ru: 'Марэк. У него теперь усилитель размером с целый порт!' },
    }),
  },
  {
    id: 'passing-4-a',
    speaker: 'pedestrian',
    ru: 'Опять ботинки мокрые?',
    de: 'Schon wieder nasse Schuhe?',
    en: 'Wet boots again?',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-4-b',
    speaker: 'angler',
    ru: 'На востоке средний понтон уходит под воду.',
    de: 'Im Osten taucht der mittlere Ponton ab.',
    en: 'The middle pontoon dips under on the east side.',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-5-a',
    speaker: 'fan',
    ru: 'Две лампы в окне. Можно идти.',
    de: 'Beide Lampen an. Wir können los.',
    en: 'Two lamps in the window. We can go.',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-5-b',
    speaker: 'teacher',
    ru: 'Сейчас. Пусть он хоть кофе допьёт.',
    de: 'Gleich. Lass ihn den Kaffee austrinken.',
    en: 'In a minute. Let the doc finish his coffee.',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-6-a',
    speaker: 'fan',
    ru: 'А кресла из кино куда?',
    de: 'Wohin mit den Kinosesseln?',
    en: 'Where do the cinema seats go?',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
      spoken: { ru: 'А кресла из кино куда?' },
    }),
  },
  {
    id: 'passing-6-b',
    speaker: 'teacher',
    ru: 'В клинику. У них там только табуретки.',
    de: 'In die Klinik. Da gibt es nur Hocker.',
    en: 'The clinic. All they’ve got are stools.',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-7-a',
    speaker: 'fan',
    ru: 'А как нам ночью попасть к врачу?',
    de: 'Wie kommen wir nachts zum Arzt?',
    en: 'How do we get a doctor at night?',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-7-b',
    speaker: 'teacher',
    ru: 'Свистни. Как Лев у окна.',
    de: 'Pfeif. So wie Lew vorm Fenster.',
    en: 'Whistle like Lev does under the window.',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
      spoken: { de: 'Pfeif, genau wie Lew vor dem Fenster.' },
    }),
  },
  {
    id: 'passing-8-a',
    speaker: 'angler',
    ru: 'Отсюда лампы видно, до Цеха.',
    de: 'Ich sehe die Lichter bis zum Werk.',
    en: 'I can see the lights all the way to the Works.',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-8-b',
    speaker: 'kite',
    ru: 'Осторожно, кабель ещё тёплый.',
    de: 'Vorsicht, das Kabel ist noch warm.',
    en: 'Easy. The wire’s still warm.',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-9-a',
    speaker: 'angler',
    ru: 'Смотри, у автобуса девочка танцует!',
    de: 'Schau, das Mädchen am Bus tanzt!',
    en: 'Look, the girl by the bus is dancing!',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
      spoken: { ru: 'Смотри, у автобуса девочка танцует.' },
    }),
  },
  {
    id: 'passing-9-b',
    speaker: 'kite',
    ru: 'Она рукой показывает, куда идти.',
    de: 'Sie zeigt nur den Weg.',
    en: 'She’s showing them which way to go.',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-10-a',
    speaker: 'angler',
    ru: 'Какая дверь автобуса скрипит?',
    de: 'Welche Bustür quietscht?',
    en: 'Which bus door squeaks?',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-10-b',
    speaker: 'kite',
    ru: 'Передняя. По ней и нашли остановку.',
    de: 'Die vordere. So fanden wir die Haltestelle.',
    en: 'The front one. That’s how we found the stop.',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-11-a',
    speaker: 'fan',
    ru: 'Тая опять соль в чай положила?',
    de: 'Wieder Salz in Tajas Tee?',
    en: 'Did Taya put salt in the tea again?',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-11-b',
    speaker: 'pedestrian',
    ru: 'А ты опять за минуту до моста добежал?',
    de: 'Und du warst wieder in einer Minute an der Brücke?',
    en: 'Made it to the bridge in a minute again, did you?',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-12-a',
    speaker: 'fan',
    ru: 'Есть пить?',
    de: 'Was zu trinken?',
    en: 'Got anything to drink?',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
      spoken: { ru: 'Есть что попить?' },
    }),
  },
  {
    id: 'passing-12-b',
    speaker: 'pedestrian',
    ru: 'Поищи красный платок Таи. У неё термос.',
    de: 'Halt nach Tajas rotem Tuch Ausschau. Sie hat Tee dabei.',
    en: 'Look for Taya’s red scarf. She has a flask of tea.',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
      spoken: {
        ru: 'Поищи красный платок Таи, у неё термос.',
        en: 'Look for Tye-ah’s red scarf. She has a flask of tea.',
      },
    }),
  },
  {
    id: 'passing-13-a',
    speaker: 'kite',
    ru: 'Слышал, как в эфире кто-то вздохнул?',
    de: 'Hast du im Radio den Seufzer gehört?',
    en: 'Hear that sigh on the radio?',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-13-b',
    speaker: 'pianist',
    ru: 'Я у микрофона стоял. Мама меня по нему узнала.',
    de: 'Das war ich am Mikro. Meine Mutter hat mich erkannt.',
    en: 'That was me at the mic. Mum recognised it.',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-14-a',
    speaker: 'kite',
    ru: 'Тише. Опять стучит.',
    de: 'Still. Es klopft wieder.',
    en: 'Quiet. There’s the knocking again.',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
      spoken: { de: 'Sei still, es klopft wieder.' },
    }),
  },
  {
    id: 'passing-14-b',
    speaker: 'pianist',
    ru: 'Три раза, а потом чайник закипает.',
    de: 'Dreimal. Dann pfeift der Kessel.',
    en: 'Three taps, then the kettle whistles.',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-15-a',
    speaker: 'teacher',
    ru: 'Ты на кружке луну видел?',
    de: 'Hast du den Mond an der Tasse gesehen?',
    en: 'See the moon on that cup?',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-15-b',
    speaker: 'angler',
    ru: 'С таким знаком у нас всё находят.',
    de: 'Mit dem Zeichen kommt alles wieder.',
    en: 'Every lost thing with that mark finds its way home.',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-16-a',
    speaker: 'teacher',
    ru: 'Один билет остался. Чей?',
    de: 'Eine Fahrkarte ist übrig. Wem gehört die?',
    en: 'One ticket left. Whose is it?',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
  {
    id: 'passing-16-b',
    speaker: 'angler',
    ru: 'А след от лапы ты не видишь?',
    de: 'Siehst du den Pfotenabdruck nicht?',
    en: 'Can’t you see the paw print?',
    ...(forRecording && {
      direction: 'A short, casual, quietly spoken remark to the person beside you. Brisk conversational pace.',
    }),
  },
] as const
