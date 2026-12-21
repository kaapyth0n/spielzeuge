import { forRecording } from './recording'

export const linesFirstAid = [
  {
    id: 'work-light',
    speaker: 'asya',
    ru: 'Ася · «Горит! На этот раз держится».',
    de: 'Asja · „Es leuchtet! Diesmal hält es.“',
    en: 'Asya · “There! It’s staying lit this time.”',
    ...(forRecording && {
      spoken: {
        ru: 'Горит! На этот раз держится.',
        de: 'Es leuchtet! Diesmal hält es.',
        en: 'There! It’s staying lit this time.',
      },
      direction: 'A practical radio message to a friend, short and clear, warm but not loud.',
    }),
  },
  {
    id: 'work-ring',
    speaker: 'lev',
    ru: 'Лев · «Синее кольцо видишь? Тебе туда».',
    de: 'Lew · „Siehst du den blauen Ring? Da musst du hin.“',
    en: 'Lev · “See that blue ring? That’s the spot.”',
    ...(forRecording && {
      spoken: {
        ru: 'Синее кольцо видишь? Тебе туда.',
        de: 'Siehst du den blauen Ring? Da musst du hin.',
        en: 'See that blue ring? That’s the spot.',
      },
      direction: 'A practical radio message to a friend, short and clear, warm but not loud.',
    }),
  },
  {
    id: 'work-tea',
    speaker: 'taya',
    ru: 'Тая · «Поставь кружку вверх дном, когда допьёшь».',
    de: 'Taja · „Den leeren Becher bitte umdrehen.“',
    en: 'Taya · “Leave the cup upside down when you’re done.”',
    ...(forRecording && {
      spoken: {
        ru: 'Поставь кружку вверх дном, когда допьёшь.',
        de: 'Den leeren Becher bitte umdrehen.',
        en: 'Leave the cup upside down when you’re done.',
      },
      direction: 'A practical radio message to a friend, short and clear, warm but not loud.',
    }),
  },
  {
    id: 'work-rope',
    speaker: 'marek',
    ru: 'Марек · «Подтянул. Пробуй».',
    de: 'Marek · „Fest. Versuch’s.“',
    en: 'Marek · “That’ll hold. Give it a try.”',
    ...(forRecording && {
      spoken: { ru: 'Подтянул. Пробуй.', de: 'Fest. Versuch’s.', en: 'That’ll hold. Give it a try.' },
      direction: 'A practical radio message to a friend, short and clear, warm but not loud.',
    }),
  },
  {
    id: 'work-clinic',
    speaker: 'medic',
    ru: 'Врач · «Подойди к свету. Сейчас поправим».',
    de: 'Arzt · „Komm ans Licht. Das kriegen wir hin.“',
    en: 'Doctor · “Let me see you in the light. I can fix that.”',
    ...(forRecording && {
      spoken: {
        ru: 'Подойди к свету. Сейчас поправим.',
        de: 'Komm ans Licht. Das kriegen wir hin.',
        en: 'Let me see you in the light. I can fix that.',
      },
      direction: 'A practical radio message to a friend, short and clear, warm but not loud.',
    }),
  },
  {
    id: 'work-dressing',
    speaker: 'lev',
    ru: 'Лев · Перевязочная. Задержись на три секунды.',
    de: 'Lew · Verbandplatz. Bleib drei Sekunden hier.',
    en: 'Lev · First aid. Stay for three seconds.',
    ...(forRecording && {
      spoken: {
        ru: 'ПеревЯзочная. Задержись на три секунды.',
        de: 'Verbandplatz. Bleib drei Sekunden hier.',
        en: 'First aid. Stay for three seconds.',
      },
      direction: 'A practical radio message to a friend, short and clear, warm but not loud.',
    }),
  },
  {
    id: 'work-sprint',
    speaker: 'guide',
    ru: 'Чай Таи · Полминуты можно бежать без устали.',
    de: 'Tajas Tee · Eine halbe Minute sprinten, ohne müde zu werden.',
    en: 'Taya’s tea · Sprint for half a minute without tiring.',
    ...(forRecording && {
      spoken: { en: "Tye-uh's tea. Sprint for half a minute without tiring." },
    }),
  },
  {
    id: 'city-call',
    speaker: 'guide',
    ru: '. Новый звонок',
    de: '. Neuer Anruf',
    en: '. New call',
    ...(forRecording && {
      spoken: { ru: '. Новый звонок.', de: '. Neuer Anruf.', en: '. New call.' },
    }),
  },
  {
    id: 'city-go',
    speaker: 'guide',
    ru: 'Идти',
    de: 'Gehen',
    en: 'Move',
    ...(forRecording && {
      spoken: { ru: 'Идти.', de: 'Gehen.', en: 'Move.' },
    }),
  },
  {
    id: 'city-dash',
    speaker: 'guide',
    ru: 'Рывок',
    de: 'Sprint',
    en: 'Sprint',
    ...(forRecording && {
      spoken: { ru: 'Рывок.', de: 'Sprint.', en: 'Sprint.' },
    }),
  },
  {
    id: 'city-come',
    speaker: 'guide',
    ru: 'Пойдём',
    de: 'Weiter',
    en: 'Come along',
    ...(forRecording && {
      spoken: { ru: 'Пойдём.', de: 'Weiter.', en: 'Come along.' },
    }),
  },
  {
    id: 'city-follow',
    speaker: 'guide',
    ru: 'За мной',
    de: 'Folgen',
    en: 'Follow',
    ...(forRecording && {
      spoken: { ru: 'За мной.', de: 'Folgen.', en: 'Follow.' },
    }),
  },
  {
    id: 'city-wait',
    speaker: 'guide',
    ru: 'Стойте',
    de: 'Anhalten',
    en: 'Halt group',
    ...(forRecording && {
      spoken: { ru: 'Стойте.', de: 'Hier anhalten.', en: 'Halt group.' },
    }),
  },
  {
    id: 'city-pass',
    speaker: 'guide',
    ru: 'Проездной · у выходов метро',
    de: 'Fahrkarte · Metroausgänge',
    en: 'Bus pass · metro exits',
    ...(forRecording && {
      spoken: {
        ru: 'Используй проездной у выходов из метро.',
        de: 'Fahrkarte · Metroausgänge.',
        en: 'Bus pass · metro exits.',
      },
    }),
  },
  {
    id: 'city-hug',
    speaker: 'guide',
    ru: 'Ника и Вера обнимаются под красным зонтом.',
    de: 'Nika und Vera umarmen sich unter dem roten Schirm.',
    en: 'Nika and Vera embrace beneath the red umbrella.',
  },
  {
    id: 'city-mail',
    speaker: 'guide',
    ru: 'Небесная почта',
    de: 'Luftpost',
    en: 'Sky mail',
    ...(forRecording && {
      spoken: { ru: 'Небесная почта.', de: 'Luftpost.', en: 'Sky mail.' },
    }),
  },
  {
    id: 'city-ginger',
    speaker: 'guide',
    ru: 'Рыжий',
    de: 'Kater',
    en: 'Ginger',
    ...(forRecording && {
      spoken: { ru: 'Рыжий.', de: 'Kater.', en: 'Ginger.' },
    }),
  },
  {
    id: 'city-echo',
    speaker: 'guide',
    ru: 'Эхо',
    de: 'Echo',
    en: 'Echo',
    ...(forRecording && {
      spoken: { ru: 'Эхо.', de: 'Das Echo.', en: 'Echo.' },
    }),
  },
  {
    id: 'city-air',
    speaker: 'guide',
    ru: 'Эфир',
    de: 'Funk',
    en: 'Radio',
    ...(forRecording && {
      spoken: { ru: 'Эфир.', de: 'Der Funk.', en: 'Radio.' },
    }),
  },
  {
    id: 'city-platform',
    speaker: 'guide',
    ru: 'К платформе!',
    de: 'Zum Bahnsteig!',
    en: 'Reach a platform!',
    ...(forRecording && {
      spoken: { de: 'Geh zum Bahnsteig.' },
    }),
  },
  {
    id: 'city-slow',
    speaker: 'guide',
    ru: 'Сбавь ход, дай группе догнать',
    de: 'Lass die Gruppe aufholen',
    en: 'Slow down so the group can catch up',
    ...(forRecording && {
      spoken: {
        ru: 'Сбавь ход, дай группе догнать.',
        de: 'Lass die Gruppe aufholen.',
        en: 'Slow down so the group can catch up.',
      },
    }),
  },
  {
    id: 'city-hold',
    speaker: 'guide',
    ru: 'Подожди немного',
    de: 'Warte kurz',
    en: 'Wait a moment',
    ...(forRecording && {
      spoken: { ru: 'Подожди немного.', de: 'Warte kurz.', en: 'Wait a moment.' },
    }),
  },
  {
    id: 'city-crew',
    speaker: 'guide',
    ru: 'Подожди группу',
    de: 'Warte auf die Gruppe',
    en: 'Wait for the group',
    ...(forRecording && {
      spoken: { ru: 'Подожди группу.', de: 'Warte auf die Gruppe.', en: 'Wait for the group.' },
    }),
  },
  {
    id: 'basement-up',
    speaker: 'guide',
    ru: 'Наверх',
    de: 'Nach oben',
    en: 'Surface',
    ...(forRecording && {
      spoken: { ru: 'Наверх.', de: 'Nach oben.', en: 'Surface.' },
    }),
  },
  {
    id: 'basement-down',
    speaker: 'guide',
    ru: 'Спуститься',
    de: 'Hinabsteigen',
    en: 'Descend',
    ...(forRecording && {
      spoken: { ru: 'Спуститься.', de: 'Hinabsteigen.', en: 'Descend.' },
    }),
  },
  {
    id: 'basement-dry',
    speaker: 'guide',
    ru: 'Сухой путь',
    de: 'Trockener Weg',
    en: 'Dry route',
    ...(forRecording && {
      spoken: { ru: 'Сухой путь.', de: 'Trockener Weg.', en: 'Dry route.' },
    }),
  },
  {
    id: 'basement-missing',
    speaker: 'guide',
    ru: 'Нет питания',
    de: 'Kein Strom',
    en: 'Offline',
    ...(forRecording && {
      spoken: { ru: 'Нет питания.', de: 'Kein Strom.', en: 'Offline.' },
    }),
  },
  {
    id: 'basement-wait',
    speaker: 'guide',
    ru: 'Дождись группы.',
    de: 'Warte auf die Gruppe.',
    en: 'Wait for the group.',
  },
  {
    id: 'basement-finish',
    speaker: 'guide',
    ru: 'Закончи рейс.',
    de: 'Beende die Fahrt.',
    en: 'Finish the run.',
  },
  {
    id: 'city-receiver',
    speaker: 'guide',
    ru: 'Настройка приёмника',
    de: 'Empfänger einstellen',
    en: 'Tuning the receiver',
    ...(forRecording && {
      spoken: { ru: 'Настройка приёмника.', de: 'Empfänger einstellen.', en: 'Tuning the receiver.' },
    }),
  },
  {
    id: 'photo-save',
    speaker: 'guide',
    ru: 'Сохранить кадр',
    de: 'Bild speichern',
    en: 'Save frame',
    ...(forRecording && {
      spoken: { ru: 'Сохранить кадр.', de: 'Bild speichern.', en: 'Save frame.' },
    }),
  },
  {
    id: 'photo-turn',
    speaker: 'guide',
    ru: 'Поворот камеры',
    de: 'Kamera drehen',
    en: 'Orbit camera',
    ...(forRecording && {
      spoken: { ru: 'Поворот камеры.', de: 'Kamera drehen.', en: 'Orbit camera.' },
    }),
  },
  {
    id: 'photo-change',
    speaker: 'guide',
    ru: 'Сменить плёнку',
    de: 'Film wechseln',
    en: 'Change film',
    ...(forRecording && {
      spoken: { ru: 'Сменить плёнку.', de: 'Film wechseln.', en: 'Change film.' },
    }),
  },
  {
    id: 'photo-leave',
    speaker: 'guide',
    ru: 'Выйти из камеры',
    de: 'Kamera schließen',
    en: 'Close camera',
    ...(forRecording && {
      spoken: { ru: 'Выйти из камеры.', de: 'Kamera schließen.', en: 'Close the camera.' },
    }),
  },
  {
    id: 'photo-stock',
    speaker: 'guide',
    ru: 'Плёнка',
    de: 'Film',
    en: 'Film',
    ...(forRecording && {
      spoken: { ru: 'Плёнка.', de: 'Film.', en: 'Film.' },
    }),
  },
  {
    id: 'chapter-knock',
    speaker: 'guide',
    ru: 'Два стука',
    de: 'Zweimal klopfen',
    en: 'Two knocks',
    ...(forRecording && {
      spoken: { ru: 'Два стука.', de: 'Zweimal klopfen.', en: 'Two knocks.' },
    }),
  },
  {
    id: 'chapter-beat',
    speaker: 'guide',
    ru: 'Лишний удар',
    de: 'Ein Schlag zu viel',
    en: 'One knock too many',
    ...(forRecording && {
      spoken: { ru: 'Лишний удар.', de: 'Ein Schlag zu viel.', en: 'One knock too many.' },
    }),
  },
  {
    id: 'chapter-return',
    speaker: 'guide',
    ru: 'Обратная линия',
    de: 'Die Rückleitung',
    en: 'Return channel',
    ...(forRecording && {
      spoken: { ru: 'Обратная линия.', de: 'Die Rückleitung.', en: 'Return channel.' },
    }),
  },
  {
    id: 'chapter-other',
    speaker: 'guide',
    ru: 'Сорок третий голос',
    de: 'Stimme Nummer 43',
    en: 'Voice number 43',
    ...(forRecording && {
      spoken: { ru: 'Сорок третий голос.', de: 'Stimme Nummer dreiundvierzig.', en: 'Voice number forty-three.' },
    }),
  },
  {
    id: 'chapter-seat',
    speaker: 'guide',
    ru: 'Место у окна',
    de: 'Am Fenster',
    en: 'Window seat',
    ...(forRecording && {
      spoken: { ru: 'Место у окна.', de: 'Am Fenster.', en: 'Window seat.' },
    }),
  },
  {
    id: 'chapter-credits',
    speaker: 'guide',
    ru: 'После титров',
    de: 'Nach dem Abspann',
    en: 'After the credits',
    ...(forRecording && {
      spoken: { ru: 'После титров.', de: 'Nach dem Abspann.', en: 'After the credits.' },
    }),
  },
  {
    id: 'city-taxi',
    speaker: 'guide',
    ru: 'Ночное такси',
    de: 'Nachttaxi',
    en: 'Night cab',
    ...(forRecording && {
      spoken: { ru: 'Ночное такси.', de: 'Nachttaxi.', en: 'Night cab.' },
    }),
  },
  {
    id: 'city-tamara',
    speaker: 'guide',
    ru: 'Тамара',
    de: 'Tamara',
    en: 'Tamara',
    ...(forRecording && {
      spoken: { ru: 'Тамара.', de: 'Tamara.', en: 'Tamara.' },
    }),
  },
  {
    id: 'city-raf',
    speaker: 'guide',
    ru: 'Раф',
    de: 'Raf',
    en: 'Raf',
    ...(forRecording && {
      spoken: { ru: 'Раф.', de: 'Raf.', en: 'Rahf.' },
    }),
  },
  {
    id: 'city-yun',
    speaker: 'guide',
    ru: 'Юн',
    de: 'Yun',
    en: 'Yun',
    ...(forRecording && {
      spoken: { ru: 'Юн.', de: 'Yun.', en: 'Yun.' },
    }),
  },
] as const
