import { forRecording } from './recording'

export const linesIntercepts = [
  {
    id: 'intercept-roof',
    speaker: 'kite',
    ru: '«Если видишь моё бельё на антенне, ты уже почти дома. Письмо сухое?»',
    de: '„Siehst du meine Wäsche an der Antenne? Dann bist du fast da. Ist der Brief trocken?“',
    en: '“See my laundry on the antenna? You’re almost home. Is the letter dry?”',
    ...(forRecording && {
      direction: 'Laugh gently, calling across two rooftops. End with a concerned question.',
    }),
  },
  {
    id: 'intercept-fly',
    speaker: 'guide',
    ru: 'Прыгни в восходящем потоке. Ищи почтальона на крыше.',
    de: 'Spring im Aufwind. Such die Post auf dem Dach.',
    en: 'Jump in an updraft. Find a courier on the roof.',
  },
  {
    id: 'intercept-glide',
    speaker: 'guide',
    ru: 'Нажми C в потоке для взлёта, Shift для пикирования. На крыше начни разговор с E.',
    de: 'C im Aufwind zum Abflug, Shift zum Sturzflug. Sprich auf dem Dach mit den Leuten (E).',
    en: 'Press C in an updraft. Dive with Shift. Press E to talk on the roof.',
    ...(forRecording && {
      spoken: {
        ru: 'Нажми си в потоке для взлёта, шифт для пикирования. На крыше начни разговор клавишей и.',
        de: 'Mit der Taste C im Aufwind abheben, mit der Umschalttaste in den Sturzflug. Mit E sprichst du auf dem Dach die Leute an.',
        en: 'Press C in an updraft. Dive with Shift. Press E to talk on the roof.',
      },
    }),
  },
  {
    id: 'intercept-vera',
    speaker: 'vera',
    ru: '«Ника, сколько меня не было? Ты всё ещё оставляешь свет на кухне?»',
    de: '„Nika, wie lange war ich weg? Lässt du noch immer das Küchenlicht an?“',
    en: '“Nika, how long have I been gone? Do you still leave the kitchen light on?”',
    ...(forRecording && {
      direction: 'Tentative, with a little disbelief, phoning your sister after three years.',
    }),
  },
  {
    id: 'intercept-market',
    speaker: 'grom',
    ru: '«На рынке снова торгуют цветами. Забегай в зал, покажу пару бросков».',
    de: '„Am Markt gibt es wieder Blumen. Komm ins Dojo, ich zeig dir ein paar Würfe.“',
    en: '“The market sells flowers again. Come to the dojo, I’ll teach you a few throws.”',
    ...(forRecording && {
      direction: 'Proud, inviting a friend, a smile in the voice.',
    }),
  },
  {
    id: 'intercept-bet',
    speaker: 'vega',
    ru: '«Мы ставим на тебя весь ужин. Если спросят, денежек у нас нет».',
    de: '„Wir wetten unser Abendessen auf dich. Falls jemand fragt, Geld haben wir keins.“',
    en: '“We’re betting our whole dinner on you. If anybody asks, we’re flat broke.”',
    ...(forRecording && {
      direction: 'A mischievous confidential joke, suppress a chuckle.',
      spoken: { ru: 'Мы ставим на тебя весь ужин! Если спросят, денежек у нас нет.' },
    }),
  },
  {
    id: 'intercept-gym',
    speaker: 'guide',
    ru: 'Пройди десять уроков в зале.',
    de: 'Zehn Lektionen im Dojo.',
    en: 'Try ten lessons in the dojo.',
    ...(forRecording && {
      spoken: {
        ru: 'Пройди все десять уроков в зале.',
        de: 'Im Dojo kannst du zehn Techniken lernen.',
        en: 'Try all ten lessons in the dojo.',
      },
    }),
  },
  {
    id: 'intercept-dodge',
    speaker: 'guide',
    ru: 'Подойди пешком. Уходи в сторону, пока враг замахивается.',
    de: 'Geh zu Fuß hin. Weich beim Ausholen aus.',
    en: 'Approach on foot. Sidestep as they wind up.',
  },
  {
    id: 'intercept-fight',
    speaker: 'guide',
    ru: 'Подойди пешком. Бей с J или K. На замахе противника уходи в сторону с L.',
    de: 'Geh zu Fuß hin. J oder K zum Angriff, beim Ausholen mit L ausweichen.',
    en: 'Approach on foot. Attack with J or K. Dodge with L as they wind up.',
    ...(forRecording && {
      spoken: {
        ru: 'Подойди пешком. Бей клавишей джей или кей. На замахе противника уходи в сторону клавишей эл.',
        de: 'Geh zu Fuß hin. Greif mit Jott oder Ka an und weiche beim Ausholen mit der Taste L aus.',
        en: 'Approach on foot. Use J or K to attack. As they wind up, dodge with L.',
      },
    }),
  },
  {
    id: 'intercept-gull',
    speaker: 'sol',
    ru: '«Три понтона. На первом живёт чайка. Она точно знает, когда надо прыгать».',
    de: '„Drei Pontons. Auf dem ersten wohnt eine Möwe. Sie weiß genau, wann man abspringt.“',
    en: '“Three pontoons. A gull lives on the first one. She knows exactly when to jump.”',
    ...(forRecording && {
      direction: 'Sharing a funny secret with a friend.',
    }),
  },
  {
    id: 'intercept-float',
    speaker: 'guide',
    ru: 'Коснись всех трёх платформ по пути на другой берег. Красная палуба скоро уйдёт под воду.',
    de: 'Lande auf allen drei Plattformen. Ein rotes Deck geht gleich unter.',
    en: 'Land on all three platforms on your way across. A red deck is about to sink.',
  },
  {
    id: 'intercept-last',
    speaker: 'ruslan',
    ru: '«Я обещал дождаться последнего. Подайте ток на подстанции, и я сдержу слово».',
    de: '„Ich warte auf den Letzten. Gebt mir nur Strom an den Stationen.“',
    en: '“I promised to wait for the last one. Power the stations and I’ll keep my word.”',
    ...(forRecording && {
      direction: 'Promise help. Calm urgency, without shouting.',
    }),
  },
  {
    id: 'intercept-boarding',
    speaker: 'guide',
    ru: 'Спаси семьи и успей на автобус 07. Можно одному, вдвоём или втроём.',
    de: 'Rettet die Familien und erreicht Bus 07. Lokal für 1–3.',
    en: 'Get families aboard bus 07 and make it back in time. Play solo or with up to two friends locally.',
    ...(forRecording && {
      spoken: {
        ru: 'Спаси семьи и успей на автобус ноль семь. Можно одному, вдвоём или втроём.',
        de: 'Rettet die Familien und erreicht Bus null sieben. Allein, zu zweit oder zu dritt.',
        en: 'Get families aboard bus oh seven and make it back in time. Play solo or with up to two friends locally.',
      },
    }),
  },
  {
    id: 'intercept-return',
    speaker: 'guide',
    ru: 'Сначала вернись на улицу и заверши текущее дело.',
    de: 'Geh auf die Straße und beende zuerst deinen Auftrag.',
    en: 'Head outside and finish your current activity first.',
  },
  {
    id: 'intercept-radio',
    speaker: 'guide',
    ru: 'FM',
    de: 'FM',
    en: 'FM',
    ...(forRecording && {
      spoken: { ru: 'Радио.', de: 'Geh zum Radio.', en: 'Radio.' },
    }),
  },
  {
    id: 'intercept-key',
    speaker: 'guide',
    ru: 'T · FM',
    de: 'T · FM',
    en: 'T · FM',
    ...(forRecording && {
      spoken: { ru: 'Тэ. Приёмник.', de: 'Mit der Taste T zum Radio.', en: 'Press T for radio.' },
    }),
  },
  {
    id: 'intercept-jump',
    speaker: 'guide',
    ru: 'C',
    de: 'C',
    en: 'C',
    ...(forRecording && {
      spoken: { ru: 'Для прыжка нажми си.', de: 'Mit der Taste Zeh springst du.', en: 'Press C to jump.' },
    }),
  },
] as const
