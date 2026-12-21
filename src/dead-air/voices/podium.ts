import { forRecording } from './recording'

export const linesPodium = [
  {
    id: 'pit-seawall',
    speaker: 'guide',
    ru: 'Волнорез',
    de: 'Wellenbrecher',
    en: 'Breakwater',
    ...(forRecording && {
      spoken: { ru: 'Волнорез.', de: 'Wellenbrecher.', en: 'Breakwater.' },
    }),
  },
  {
    id: 'pit-beam',
    speaker: 'vega',
    ru: 'Вега · На дамбе сдох кабель. Удержишь машину на белой пене, колёса запустят реле. Хоть бы на один оборот линзы.',
    de: 'Vega · Das Kabel am Damm ist hin. Bleib auf der weißen Gischt, dann schalten die Räder das Relais. Eine Umdrehung der Linse würde mir reichen.',
    en: 'Vega · The cable on the seawall blew. Stay on the white foam and your wheels can trip the relay. Give me one turn of that lens.',
    ...(forRecording && {
      spoken: {
        ru: 'На дамбе сдох кабель. Удержишь машину на белой пене, колёса запустят рэлэ. Хоть бы на один оборот линзы.',
        de: 'Das Kabel am Damm ist hin. Bleib auf der weißen Gischt, dann schalten die Räder das Relais. Eine Umdrehung der Linse würde mir reichen.',
        en: 'The cable on the seawall blew. Stay on the white foam and your wheels can trip the relay. Give me one turn of that lens.',
      },
    }),
  },
  {
    id: 'pit-spot',
    speaker: 'kira',
    ru: 'Кира · Вижу огонь с рынка! Старый маяк за доком до сих пор молчит. Подойди и дай импульс.',
    de: 'Kira · Vom Markt sehe ich das Licht! Der alte Turm hinter dem Dock schweigt noch. Sende dort einen Puls.',
    en: 'Kira · I can see the light from the market! The old tower past the dock is still dark. Get close and send a pulse.',
    ...(forRecording && {
      spoken: {
        ru: 'Вижу огонь с рынка! Старый маяк за доком до сих пор молчит. Подойди и дай импульс.',
        de: 'Vom Markt sehe ich das Licht! Der alte Turm hinter dem Dock schweigt noch. Sende dort einen Puls.',
        en: 'I can see the light from the market! The old tower past the dock is still dark. Get close and send a pulse.',
      },
    }),
  },
  {
    id: 'pit-light',
    speaker: 'kira',
    ru: 'Кира · Теперь два луча. Мама водила паром в туман по этим огням. Сегодня домой я пойду пешком.',
    de: 'Kira · Jetzt sind es zwei. Mama steuerte die Fähre im Nebel nach diesen Lichtern. Heute laufe ich nach Hause.',
    en: 'Kira · Both lights. Mum used to steer the ferry through fog by those beams. Tonight I’m walking home.',
    ...(forRecording && {
      spoken: {
        ru: 'Теперь два луча. В туман мама шла по этим огням за штурвалом парома. Сегодня домой я пойду пешком.',
        de: 'Jetzt sind es zwei. Mama steuerte die Fähre im Nebel nach diesen Lichtern. Heute laufe ich nach Hause.',
        en: 'Both lights. Mum used to steer the ferry through fog by those beams. Tonight I’m walking home.',
      },
    }),
  },
  {
    id: 'pit-choir',
    speaker: 'vega',
    ru: 'Последняя передача поёт как хор. Хочу услышать её в тоннеле.',
    de: 'Im letzten Gang singt er wie ein Chor. Den will ich im Tunnel hören.',
    en: 'Top gear sounds like a choir. I want to hear it in the tunnel.',
  },
  {
    id: 'pit-son',
    speaker: 'ruslan',
    ru: 'На торпеде след от кружки сына. Чуть не стёр, пока машину собирал.',
    de: 'Der Tassenrand auf dem Armaturenbrett ist von meinem Sohn. Beim Aufbau hätte ich ihn fast wegpoliert.',
    en: 'That mug ring on the dash is my boy’s. Nearly buffed it out when I rebuilt her.',
  },
  {
    id: 'pit-seat',
    speaker: 'kira',
    ru: 'В зеркале огни рынка. Там до сих пор держат для меня место.',
    de: 'Im Spiegel sehe ich die Lichter vom Markt. Dort halten sie mir immer noch einen Platz frei.',
    en: 'Market lights in the mirror. They still keep my seat for me.',
  },
  {
    id: 'pit-left',
    speaker: 'guide',
    ru: 'Повернуть влево',
    de: 'Nach links drehen',
    en: 'Rotate left',
    ...(forRecording && {
      spoken: { ru: 'Повернуть влево.', de: 'Nach links drehen.', en: 'Rotate left.' },
    }),
  },
  {
    id: 'pit-right',
    speaker: 'guide',
    ru: 'Повернуть вправо',
    de: 'Nach rechts drehen',
    en: 'Rotate right',
    ...(forRecording && {
      spoken: { ru: 'Повернуть вправо.', de: 'Nach rechts drehen.', en: 'Rotate right.' },
    }),
  },
  {
    id: 'pit-close',
    speaker: 'guide',
    ru: 'Крупный план',
    de: 'Nahaufnahme',
    en: 'Close-up',
    ...(forRecording && {
      spoken: { ru: 'Крупный план.', de: 'Nahaufnahme.', en: 'Close-up.' },
    }),
  },
  {
    id: 'pit-wide',
    speaker: 'guide',
    ru: 'Общий план',
    de: 'Totale',
    en: 'Wide shot',
    ...(forRecording && {
      spoken: { ru: 'Общий план.', de: 'Totale.', en: 'Wide shot.' },
    }),
  },
  {
    id: 'replay-chase',
    speaker: 'guide',
    ru: 'Погоня',
    de: 'Verfolgung',
    en: 'Chase',
    ...(forRecording && {
      spoken: { ru: 'Погоня.', de: 'Verfolgung.', en: 'Chase.' },
    }),
  },
  {
    id: 'replay-side',
    speaker: 'guide',
    ru: 'С борта',
    de: 'Seite',
    en: 'Quarter',
    ...(forRecording && {
      spoken: { ru: 'С борта.', de: 'Seite.', en: 'Quarter.' },
    }),
  },
  {
    id: 'replay-top',
    speaker: 'guide',
    ru: 'Сверху',
    de: 'Von oben',
    en: 'Overhead',
    ...(forRecording && {
      spoken: { ru: 'Сверху.', de: 'Von oben.', en: 'Overhead.' },
    }),
  },
  {
    id: 'replay-front',
    speaker: 'guide',
    ru: 'Передняя',
    de: 'Front',
    en: 'Front',
    ...(forRecording && {
      spoken: { ru: 'Передняя.', de: 'Front.', en: 'Front.' },
    }),
  },
  {
    id: 'replay-cockpit',
    speaker: 'guide',
    ru: 'Из салона',
    de: 'Cockpit',
    en: 'Cockpit',
    ...(forRecording && {
      spoken: { ru: 'Из салона.', de: 'Cockpit.', en: 'Cockpit.' },
    }),
  },
  {
    id: 'replay-hit',
    speaker: 'guide',
    ru: 'Авария',
    de: 'Unfall',
    en: 'Collision',
    ...(forRecording && {
      spoken: { ru: 'Авария.', de: 'Hier ist der Unfall.', en: 'Collision.' },
    }),
  },
  {
    id: 'replay-pass',
    speaker: 'guide',
    ru: 'Прорыв',
    de: 'Durchbruch',
    en: 'Breakaway',
    ...(forRecording && {
      spoken: { ru: 'Прорыв.', de: 'Durchbruch.', en: 'Breakaway.' },
    }),
  },
  {
    id: 'replay-flight',
    speaker: 'guide',
    ru: 'Трамплин',
    de: 'Rampe',
    en: 'Jump',
    ...(forRecording && {
      spoken: { ru: 'Трамплин.', de: 'Rampe.', en: 'Jump.' },
    }),
  },
  {
    id: 'replay-ring',
    speaker: 'guide',
    ru: 'Кольцо',
    de: 'Ring',
    en: 'Ring',
    ...(forRecording && {
      spoken: { ru: 'Кольцо.', de: 'Durch den Ring.', en: 'Ring.' },
    }),
  },
  {
    id: 'replay-lead',
    speaker: 'guide',
    ru: 'Выход вперёд',
    de: 'In Führung',
    en: 'Took the lead',
    ...(forRecording && {
      spoken: { ru: 'Выход вперёд.', de: 'In Führung.', en: 'Took the lead.' },
    }),
  },
  {
    id: 'replay-exit',
    speaker: 'guide',
    ru: 'Финиш',
    de: 'Ziel',
    en: 'Finish',
    ...(forRecording && {
      spoken: { de: 'Das Ziel.', ru: 'Финиш.' },
    }),
  },
  {
    id: 'replay-start',
    speaker: 'guide',
    ru: 'Старт',
    de: 'Start',
    en: 'Grid',
    ...(forRecording && {
      spoken: { ru: 'Старт.', de: 'Der Start.', en: 'Grid.' },
    }),
  },
  {
    id: 'replay-review',
    speaker: 'guide',
    ru: 'Разбор',
    de: 'Analyse',
    en: 'Review',
    ...(forRecording && {
      spoken: { ru: 'Разбор.', de: 'Die Analyse.', en: 'Review.' },
    }),
  },
  {
    id: 'replay-race',
    speaker: 'guide',
    ru: 'Повтор заезда',
    de: 'Rennwiederholung',
    en: 'Race replay',
    ...(forRecording && {
      spoken: { ru: 'Повтор заезда.', de: 'Rennwiederholung.', en: 'Race replay.' },
    }),
  },
  {
    id: 'replay-snapshot',
    speaker: 'guide',
    ru: 'Снимок',
    de: 'Foto',
    en: 'Photo',
    ...(forRecording && {
      spoken: { ru: 'Снимок.', de: 'Foto.', en: 'Photo.' },
    }),
  },
  {
    id: 'replay-driver',
    speaker: 'guide',
    ru: 'Гонщик',
    de: 'Fahrer',
    en: 'Driver',
    ...(forRecording && {
      spoken: { ru: 'Гонщик.', de: 'Fahrer.', en: 'Driver.' },
    }),
  },
  {
    id: 'replay-play',
    speaker: 'guide',
    ru: 'Пуск',
    de: 'Wiedergabe',
    en: 'Play',
    ...(forRecording && {
      spoken: { ru: 'Запустить.', de: 'Wiedergabe.', en: 'Play.' },
    }),
  },
  {
    id: 'replay-sensor',
    speaker: 'guide',
    ru: 'Датчик на задней оси',
    de: 'Sensor an der Hinterachse',
    en: 'Rear axle sensor',
    ...(forRecording && {
      spoken: { ru: 'Датчик на задней оси.', de: 'Sensor an der Hinterachse.', en: 'Rear axle sensor.' },
    }),
  },
  {
    id: 'replay-proof',
    speaker: 'guide',
    ru: 'Камера',
    de: 'Kamera',
    en: 'Camera',
    ...(forRecording && {
      spoken: { ru: 'Камера.', de: 'Kamera.', en: 'Camera.' },
    }),
  },
  {
    id: 'replay-photo',
    speaker: 'guide',
    ru: 'Снимок',
    de: 'Momentaufnahme',
    en: 'Snapshot',
    ...(forRecording && {
      spoken: { ru: 'Снимок.', de: 'Eine Momentaufnahme.', en: 'Snapshot.' },
    }),
  },
  {
    id: 'replay-rate-25',
    speaker: 'guide',
    ru: 'Скорость 0.25',
    de: 'Tempo 0.25',
    en: 'Speed 0.25',
    ...(forRecording && {
      spoken: { ru: 'Четверть скорости.', de: 'Ein Viertel der Geschwindigkeit.', en: 'Quarter speed.' },
    }),
  },
  {
    id: 'replay-rate-50',
    speaker: 'guide',
    ru: 'Скорость 0.5',
    de: 'Tempo 0.5',
    en: 'Speed 0.5',
    ...(forRecording && {
      spoken: { ru: 'Вдвое медленнее.', de: 'Halbe Geschwindigkeit.', en: 'Half speed.' },
    }),
  },
  {
    id: 'replay-rate-100',
    speaker: 'guide',
    ru: 'Скорость 1',
    de: 'Tempo 1',
    en: 'Speed 1',
    ...(forRecording && {
      spoken: { ru: 'Обычная скорость.', de: 'Normale Geschwindigkeit.', en: 'Normal speed.' },
    }),
  },
  {
    id: 'replay-rate-200',
    speaker: 'guide',
    ru: 'Скорость 2',
    de: 'Tempo 2',
    en: 'Speed 2',
    ...(forRecording && {
      spoken: { ru: 'Вдвое быстрее.', de: 'Doppeltes Tempo.', en: 'Double speed.' },
    }),
  },
  {
    id: 'replay-podium-1',
    speaker: 'guide',
    ru: 'На подиуме · #1',
    de: 'Podium · #1',
    en: 'On the podium · #1',
    ...(forRecording && {
      spoken: {
        ru: 'Первое место на пьедестале!',
        de: 'Auf dem Podium. Erster Platz.',
        en: 'On the podium! First place.',
      },
    }),
  },
  {
    id: 'replay-podium-2',
    speaker: 'guide',
    ru: 'На подиуме · #2',
    de: 'Podium · #2',
    en: 'On the podium · #2',
    ...(forRecording && {
      spoken: {
        ru: 'Второе место на пьедестале!',
        de: 'Auf dem Podium. Zweiter Platz.',
        en: 'On the podium! Second place.',
      },
    }),
  },
  {
    id: 'replay-podium-3',
    speaker: 'guide',
    ru: 'На подиуме · #3',
    de: 'Podium · #3',
    en: 'On the podium · #3',
    ...(forRecording && {
      spoken: {
        ru: 'Третье место на пьедестале!',
        de: 'Auf dem Podium. Dritter Platz.',
        en: 'On the podium! Third place.',
      },
    }),
  },
  {
    id: 'party-next',
    speaker: 'guide',
    ru: 'выбор игры',
    de: 'Spiel wählen',
    en: 'picks next',
    ...(forRecording && {
      spoken: { ru: 'выбор игры.', de: 'Spiel wählen.', en: 'picks next.' },
    }),
  },
  {
    id: 'party-goal',
    speaker: 'guide',
    ru: 'Для эфира победи в двух разных играх.',
    de: 'Gewinnt zwei verschiedene Spiele für die Sendung.',
    en: 'Win two different games to get on air.',
  },
  {
    id: 'party-on',
    speaker: 'guide',
    ru: 'Три игры · выбираем по очереди',
    de: 'Drei Spiele · abwechselnd wählen',
    en: 'Three games · take turns picking',
    ...(forRecording && {
      spoken: {
        ru: 'Три игры · выбираем по очереди.',
        de: 'Drei Spiele · abwechselnd wählen.',
        en: 'Three games · take turns picking.',
      },
    }),
  },
  {
    id: 'party-off',
    speaker: 'guide',
    ru: 'Завершить эфир',
    de: 'Sendung beenden',
    en: 'End the set',
    ...(forRecording && {
      spoken: { ru: 'Завершить эфир.', de: 'Sendung beenden.', en: 'End the set.' },
    }),
  },
  {
    id: 'party-offer',
    speaker: 'guide',
    ru: 'Предложить игру',
    de: 'Spiel vorschlagen',
    en: 'Suggest a game',
    ...(forRecording && {
      spoken: { ru: 'Предложить игру.', de: 'Spiel vorschlagen.', en: 'Suggest a game.' },
    }),
  },
  {
    id: 'party-pick',
    speaker: 'guide',
    ru: 'Заявка',
    de: 'Wunsch',
    en: 'Request',
    ...(forRecording && {
      spoken: { ru: 'Заявка.', de: 'Wunsch.', en: 'Request.' },
    }),
  },
  {
    id: 'party-select',
    speaker: 'guide',
    ru: 'Выбрать',
    de: 'Wählen',
    en: 'Choose',
    ...(forRecording && {
      spoken: { ru: 'Выбрать.' },
    }),
  },
  {
    id: 'party-undo',
    speaker: 'guide',
    ru: 'Убрать',
    de: 'Zurückziehen',
    en: 'Withdraw',
    ...(forRecording && {
      spoken: { ru: 'Убрать.', de: 'Zurückziehen.', en: 'Withdraw.' },
    }),
  },
  {
    id: 'party-cancel',
    speaker: 'guide',
    ru: 'Заявка снята',
    de: 'Wunsch zurückgezogen',
    en: 'Request withdrawn',
    ...(forRecording && {
      spoken: { ru: 'Заявка снятА.', de: 'Wunsch zurückgezogen.', en: 'Request withdrawn.' },
    }),
  },
  {
    id: 'party-keys-1',
    speaker: 'guide',
    ru: '← → / Z',
    de: '← → / Z',
    en: '← → / Z',
    ...(forRecording && {
      spoken: {
        ru: 'Листай стрелками влево и вправо. Для выбора нажми зэд.',
        de: 'Mit links und rechts blättern und mit Z bestätigen.',
        en: 'Use left and right, then press Z to select.',
      },
    }),
  },
  {
    id: 'party-keys-2',
    speaker: 'guide',
    ru: 'A D / F',
    de: 'A D / F',
    en: 'A D / F',
    ...(forRecording && {
      spoken: {
        ru: 'Листай кнопками эй и ди. Для выбора нажми эф.',
        de: 'Mit A und D blättern und mit F bestätigen.',
        en: 'Use A and D, then press F to select.',
      },
    }),
  },
  {
    id: 'party-keys-3',
    speaker: 'guide',
    ru: 'J L / O',
    de: 'J L / O',
    en: 'J L / O',
    ...(forRecording && {
      spoken: {
        ru: 'Листай кнопками джей и эл. Для выбора нажми о.',
        de: 'Mit den Tasten Jott und Ell blättern. Mit O bestätigen.',
        en: 'Use J and L, then press O to select.',
      },
    }),
  },
  {
    id: 'yard-c',
    speaker: 'guide',
    ru: 'Прыжок',
    de: 'Sprung',
    en: 'Jump',
    ...(forRecording && {
      spoken: { ru: 'Прыжок.', de: 'Sprung.', en: 'Jump.' },
    }),
  },
  {
    id: 'yard-key-c',
    speaker: 'guide',
    ru: 'C Прыжок',
    de: 'C Sprung',
    en: 'C Jump',
    ...(forRecording && {
      spoken: { ru: 'Прыжок. Клавиша си.', de: 'Sprung. Taste C.', en: 'Jump. Press C.' },
    }),
  },
  {
    id: 'yard-j',
    speaker: 'guide',
    ru: 'Удар',
    de: 'Schlag',
    en: 'Strike',
    ...(forRecording && {
      spoken: { ru: 'Удар.', de: 'Schlag.', en: 'Strike.' },
    }),
  },
  {
    id: 'yard-key-j',
    speaker: 'guide',
    ru: 'J Удар',
    de: 'J Schlag',
    en: 'J Strike',
    ...(forRecording && {
      spoken: { ru: 'Удар. Клавиша джей.', de: 'Schlag. Taste J.', en: 'Strike. Press J.' },
    }),
  },
  {
    id: 'yard-l',
    speaker: 'guide',
    ru: 'Защита',
    de: 'Deckung',
    en: 'Guard',
    ...(forRecording && {
      spoken: { ru: 'Защита.', de: 'Deckung.', en: 'Guard.' },
    }),
  },
  {
    id: 'yard-key-l',
    speaker: 'guide',
    ru: 'L Защита',
    de: 'L Deckung',
    en: 'L Guard',
    ...(forRecording && {
      spoken: { ru: 'Защита. Клавиша эл.', de: 'Deckung. Taste L.', en: 'Guard. Press L.' },
    }),
  },
  {
    id: 'yard-k',
    speaker: 'guide',
    ru: 'Силовой',
    de: 'Stark',
    en: 'Heavy',
    ...(forRecording && {
      spoken: { ru: 'Силовой.', de: 'Stark.', en: 'Heavy.' },
    }),
  },
  {
    id: 'yard-key-k',
    speaker: 'guide',
    ru: 'K Силовой',
    de: 'K Stark',
    en: 'K Heavy',
    ...(forRecording && {
      spoken: { ru: 'Силовой. Клавиша кей.', de: 'Stark. Taste K.', en: 'Heavy. Press K.' },
    }),
  },
  {
    id: 'replay-camera',
    speaker: 'guide',
    ru: 'Повтор и фотосъёмка',
    de: 'Wiederholung & Fotos',
    en: 'Replay and photo mode',
    ...(forRecording && {
      spoken: { ru: 'Повтор и фотосъёмка.', de: 'Wiederholung und Fotos.', en: 'Replay and photo mode.' },
    }),
  },
] as const
