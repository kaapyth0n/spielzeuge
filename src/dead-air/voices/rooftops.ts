import { forRecording } from './recording'

export const linesRooftops = [
  {
    id: 'letter-mail',
    speaker: 'guide',
    ru: 'Высотная почта',
    de: 'Dachpost',
    en: 'Sky mail',
    ...(forRecording && {
      spoken: { de: 'Die Dachpost.', ru: 'Высотная почта.', en: 'Sky mail.' },
    }),
  },
  {
    id: 'letter-ivo',
    speaker: 'guide',
    ru: 'К Иво. Через западное кольцо, потом вправо к кафе.',
    de: 'Zu Ivo. Durch den Westring, dann rechts zum Café.',
    en: 'To Ivo. Take the west ring, then turn right to the diner.',
    ...(forRecording && {
      spoken: {
        ru: 'Для Иво. Через западное кольцо, потом вправо к кафе.',
        de: 'Zu Ivo. Durch den Westring, dann rechts zum Café.',
      },
    }),
  },
  {
    id: 'letter-nora',
    speaker: 'guide',
    ru: 'К Норе. Два кольца над каналом, затем влево к третьему потоку.',
    de: 'Zu Nora. Zwei Ringe am Kanal, dann links zum dritten Aufwind.',
    en: 'To Nora. Cross two rings above the canal, then turn left for updraft three.',
    ...(forRecording && {
      spoken: { ru: 'Письмо для Норы. Два кольца над каналом, затем влево к третьему потоку.' },
    }),
  },
  {
    id: 'letter-vadim',
    speaker: 'guide',
    ru: 'К Вадиму. На восток над проспектом до четвёртого потока.',
    de: 'Zu Wadim. Der Allee nach Osten bis zum vierten Aufwind folgen.',
    en: 'To Vadim. Follow the avenue east to updraft four.',
  },
  {
    id: 'letter-lina',
    speaker: 'guide',
    ru: 'К Лине. Над центральным мостом к первому потоку.',
    de: 'Zu Lina. Über die mittlere Brücke zum ersten Aufwind.',
    en: 'To Lina. Over the middle bridge to updraft one.',
    ...(forRecording && {
      spoken: { ru: 'Письмо для Лины. Над центральным мостом к первому потоку.' },
    }),
  },
  {
    id: 'letter-ink',
    speaker: 'lina',
    ru: 'Для Иво. Смотри, на чертеже даже клякса осталась. Так мама отмечала, где у кинолампы земля. Иво всю жизнь думал, что это остров.',
    de: 'Für Ivo. Auf der Skizze ist sogar der Klecks. So markierte Mama die Erdung der Kinolampe. Ivo hielt ihn sein Leben lang für eine Insel.',
    en: 'For Ivo. See that blot on the diagram? Mum marked the ground on the projector lamp that way. Ivo always thought it was an island.',
    ...(forRecording && {
      spoken: {
        ru: 'Письмо для Иво. Смотри, на чертеже даже клякса осталась. Так мама отмечала, где у кинолампы земля. Иво всю жизнь думал, что это остров.',
      },
    }),
  },
  {
    id: 'letter-power',
    speaker: 'ivo',
    ru: 'Лина нашла схему! Полночи паял этот остров вверх ногами. Слышишь гул? В «Орионе» опять будет свет.',
    de: 'Lina hat den Plan gefunden! Die halbe Nacht habe ich an der Insel verkehrt herum gelötet. Hörst du das Summen? Im Orion gibt es wieder Licht.',
    en: 'Lina found the plans! Spent half the night soldering that island upside down. Hear the hum? There’ll be light at the Orion again.',
    ...(forRecording && {
      spoken: {
        ru: 'Лина нашла схему! Полночи паял этот остров вверх ногами. Слышишь гул? В Орионе опять будет свет.',
      },
    }),
  },
  {
    id: 'letter-hand',
    speaker: 'lina',
    ru: 'Синий почерк лучше любого чертежа.',
    de: 'Blaue Tinte schlägt jeden Schaltplan.',
    en: 'That blue ink beat any circuit diagram.',
    ...(forRecording && {
      spoken: { de: 'Blaue Tinte schlägt jeden Schaltplan.' },
    }),
  },
  {
    id: 'letter-ticket',
    speaker: 'ivo',
    ru: 'Нора просила билет на последний сеанс до потопа. На обороте расписка. Я должен ей один танец и ведёрко попкорна. Боюсь, с попкорном не выйдет.',
    de: 'Nora wollte meine Karte für die letzte Vorstellung vor der Flut. Hinten steht, dass ich ihr einen Tanz und Popcorn schulde. Mit dem Popcorn wird das wohl nichts.',
    en: 'Nora asked for my ticket from the last show before the flood. On the back I promised her one dance and a bucket of popcorn. I’m afraid I can’t do the popcorn.',
  },
  {
    id: 'letter-seat',
    speaker: 'nora',
    ru: 'Номер ряда — это номер коробки с плёнкой! А Иво передай, у меня есть кукуруза. Пусть берёт хорошие ботинки.',
    de: 'Die Reihennummer ist die Nummer der Filmrolle! Sag Ivo, Mais habe ich. Er soll die guten Schuhe mitbringen.',
    en: 'The row number matches the film can! Tell Ivo I’ve got the corn. He’d better bring his dancing shoes.',
    ...(forRecording && {
      spoken: {
        ru: 'Номер ряда, это номер коробки с плёнкой. А Иво передай. у меня есть кукуруза, пусть берёт хорошие ботинки.',
      },
    }),
  },
  {
    id: 'letter-boots',
    speaker: 'ivo',
    ru: 'Билет забрали. Ботинки уже начищены.',
    de: 'Karte zugestellt. Schuhe geputzt.',
    en: 'Ticket delivered. Shoes polished.',
    ...(forRecording && {
      spoken: { ru: 'Билет забрали, ботинки уже начищены.' },
    }),
  },
  {
    id: 'letter-rope',
    speaker: 'nora',
    ru: 'Вадим держит последний кран. Тут выкройка экрана из гостиничных простыней. Я рассчитала ветер, а он пусть решит, каким узлом вязать.',
    de: 'Wadim bedient den letzten Kran. Hier ist der Schnitt für eine Leinwand aus Hotellaken. Den Wind habe ich berechnet, den Knoten soll er wählen.',
    en: 'Vadim runs the last crane. I sketched a screen made of hotel sheets. I did the wind calculations. Let him choose the knot.',
  },
  {
    id: 'letter-sheets',
    speaker: 'vadim',
    ru: 'Тридцать две простыни. Вот куда они исчезли! Могу натянуть к закату. Пусть Нора оставит в углу вышитую звезду.',
    de: 'Zweiunddreißig Laken. Da sind sie also! Bis Sonnenuntergang hängt die Leinwand. Nora soll den gestickten Stern in der Ecke lassen.',
    en: 'Thirty-two sheets. So that’s where they went! I can have it up by sunset. Tell Nora to keep the embroidered star in the corner.',
    ...(forRecording && {
      spoken: {
        ru: 'Тридцать две простыни, вот куда они исчезли! Могу натянуть к закату. Пусть Нора оставит в углу вышитую звезду.',
      },
    }),
  },
  {
    id: 'letter-knot',
    speaker: 'nora',
    ru: 'Узел держит даже в шторм.',
    de: 'Der Knoten hält auch bei Sturm.',
    en: 'The knot even holds in a storm.',
    ...(forRecording && {
      spoken: { de: 'Der Knoten hält auch bei Sturm.', ru: 'Узел держит даже в шторм.' },
    }),
  },
  {
    id: 'letter-keys',
    speaker: 'vadim',
    ru: 'На плёнке звука нет. Я на слух записал, что играл отец в оркестровой яме. Сможет Лина пустить это по радио, когда зажжётся экран?',
    de: 'Die Filmrolle ist stumm. Ich habe aufgeschrieben, was Vater im Orchestergraben spielte. Kann Lina das im Radio spielen, wenn die Leinwand hell wird?',
    en: 'The reel is silent. I wrote down what Dad used to play in the orchestra pit. Can Lina play this on the radio when the screen lights up?',
    ...(forRecording && {
      spoken: {
        ru: 'На плёнке звука нет. Я на слух записал, что играл отец в оркестровой яме. Сможет Лина пустить это по радио, когда зажжётся экран?',
      },
    }),
  },
  {
    id: 'letter-note',
    speaker: 'lina',
    ru: 'Каждая третья нота чуть раньше. Узнаю его вальс. Поставим микрофон у пианино, на весь порт хватит одного приёмника на крышу.',
    de: 'Jede dritte Note etwas zu früh. Sein Walzer! Ein Mikro ans Klavier und ein Radio auf jedem Dach, dann hört es der ganze Hafen.',
    en: 'Every third note a little early. I know his waltz. Put a mic by the piano and one radio on each roof. The whole port can listen.',
  },
  {
    id: 'letter-waltz',
    speaker: 'vadim',
    ru: 'Вальс уже на пюпитре.',
    de: 'Der Walzer liegt schon auf dem Notenständer.',
    en: 'The waltz is on the music stand.',
    ...(forRecording && {
      spoken: { ru: 'Вальс уже на пюпитре.', de: 'Der Walzer? Liegt schon auf dem Notenständer.' },
    }),
  },
  {
    id: 'letter-final',
    speaker: 'guide',
    ru: 'На крыше «Ориона» идёт немое кино. Когда на экране начинается танец, по всему городу в окнах кружатся пары.',
    de: 'Auf dem Orion läuft ein Stummfilm. Als der Tanz beginnt, drehen sich in den Fenstern der Stadt die Paare.',
    en: 'A silent film plays on the Orion roof. When the dancing starts on screen, couples spin past windows all over town.',
  },
  {
    id: 'high-cinema',
    speaker: 'guide',
    ru: 'Кинотеатр',
    de: 'Kino',
    en: 'Cinema',
    ...(forRecording && {
      spoken: { de: 'Das Kino.', ru: 'Кинотеатр.', en: 'Cinema.' },
    }),
  },
  {
    id: 'high-depot',
    speaker: 'guide',
    ru: 'Депо',
    de: 'Depot',
    en: 'Depot',
    ...(forRecording && {
      spoken: { ru: 'Впереди депо.', de: 'Das Depot.' },
    }),
  },
  {
    id: 'high-crane',
    speaker: 'guide',
    ru: 'Дом крановщиков',
    de: 'Kranführerhaus',
    en: 'Crane House',
    ...(forRecording && {
      spoken: { de: 'Das Haus der Kranführer.', ru: 'Дом крановщиков.', en: 'Crane House.' },
    }),
  },
  {
    id: 'high-orion',
    speaker: 'guide',
    ru: 'Отель «Орион»',
    de: 'Hotel Orion',
    en: 'Orion Hotel',
    ...(forRecording && {
      spoken: { ru: 'Отель Орион.', de: 'Das Hotel Ori-on.', en: 'Orion Hotel.' },
    }),
  },
  {
    id: 'high-arcade',
    speaker: 'guide',
    ru: 'Автоматы',
    de: 'Spielhalle',
    en: 'Arcade',
    ...(forRecording && {
      spoken: { ru: 'Игровые автоматы.', de: 'Die Spielhalle.', en: 'Arcade.' },
    }),
  },
  {
    id: 'high-salt',
    speaker: 'guide',
    ru: 'Крыша «Соли»',
    de: 'Salzdach',
    en: 'Salt roof',
    ...(forRecording && {
      spoken: { de: 'Das Dach vom Salz.', en: 'Salt roof.' },
    }),
  },
  {
    id: 'high-bus',
    speaker: 'guide',
    ru: 'Автопарк',
    de: 'Busdepot',
    en: 'Bus garage',
    ...(forRecording && {
      spoken: { de: 'Das Busdepot.', ru: 'Автопарк.', en: 'Bus garage.' },
    }),
  },
  {
    id: 'high-works',
    speaker: 'guide',
    ru: 'Цех',
    de: 'Werk',
    en: 'The Works',
    ...(forRecording && {
      spoken: { ru: 'Цэх.', de: 'Das Werk.', en: 'The Works.' },
    }),
  },
  {
    id: 'high-market',
    speaker: 'guide',
    ru: 'Рынок',
    de: 'Markt',
    en: 'Market',
    ...(forRecording && {
      spoken: { de: 'Der Markt.', ru: 'Рынок.', en: 'Market.' },
    }),
  },
  {
    id: 'high-lina',
    speaker: 'guide',
    ru: 'Лина',
    de: 'Lina',
    en: 'Lina',
    ...(forRecording && {
      spoken: { de: 'Das ist Lina.', ru: 'Лина.', en: 'Lina.' },
    }),
  },
  {
    id: 'high-ivo',
    speaker: 'guide',
    ru: 'Иво',
    de: 'Ivo',
    en: 'Ivo',
    ...(forRecording && {
      spoken: { ru: 'Иво.', de: 'Das ist Ivo.', en: 'Eye-vo.' },
    }),
  },
  {
    id: 'high-nora',
    speaker: 'guide',
    ru: 'Нора',
    de: 'Nora',
    en: 'Nora',
    ...(forRecording && {
      spoken: { de: 'Das ist Nora.', ru: 'Здесь Нора.', en: 'Nora.' },
    }),
  },
  {
    id: 'high-vadim',
    speaker: 'guide',
    ru: 'Вадим',
    de: 'Wadim',
    en: 'Vadim',
    ...(forRecording && {
      spoken: { de: 'Das ist Wadim.', ru: 'Вадим.', en: 'Vadim.' },
    }),
  },
  {
    id: 'airmail-select',
    speaker: 'guide',
    ru: 'Выбери крышу',
    de: 'Wähle ein Dach',
    en: 'Pick a roof',
    ...(forRecording && {
      spoken: { ru: 'Выбери крышу.', de: 'Wähle ein Dach.', en: 'Pick a roof.' },
    }),
  },
  {
    id: 'airmail-first',
    speaker: 'guide',
    ru: 'Встань пешком в струю воздуха и нажми C. Полети вперёд через первое кольцо. Над крышей отпусти движение и мягко опустись.',
    de: 'Stell dich zu Fuß in den Aufwind und drücke C. Flieg vorwärts durch den ersten Ring. Lass über dem Dach los, um weich zu landen.',
    en: 'Step into an updraft on foot and press C. Fly forward through the first ring. Release movement above the roof to settle gently.',
    ...(forRecording && {
      spoken: {
        ru: 'Встань пешком в струю воздуха и нажми си. Полети вперёд через первое кольцо. Над крышей отпусти движение и мягко опустись.',
        de: 'Geh zu Fuß in den Aufwind und drücke die Taste Zeh. Flieg vorwärts durch den ersten Ring. Lass über dem Dach los, um weich zu landen.',
        en: 'Step into an updraft on foot and press the C key. Fly forward through the first ring. Release movement above the roof to settle gently.',
      },
    }),
  },
  {
    id: 'airmail-pocket',
    speaker: 'guide',
    ru: 'Сначала доставь письмо. У тебя только один сухой карман.',
    de: 'Erst den Brief zustellen. Du hast nur eine trockene Tasche.',
    en: 'Deliver your letter first. You only have one dry pocket.',
  },
  {
    id: 'airmail-sail',
    speaker: 'guide',
    ru: 'Почтовый парус поймал ветер.',
    de: 'Postsegel fängt Wind.',
    en: 'The mail sail caught a gust.',
    ...(forRecording && {
      spoken: { de: 'Das Postsegel fängt Wind.' },
    }),
  },
  {
    id: 'airmail-cable',
    speaker: 'guide',
    ru: 'Трос вернул тебя к потоку.',
    de: 'Das Seil bringt dich zum Aufwind zurück.',
    en: 'The line pulled you back to the updraft.',
  },
  {
    id: 'airmail-land',
    speaker: 'guide',
    ru: 'Жёсткая посадка. Открой крыло пораньше.',
    de: 'Harte Landung. Öffne den Schirm früher.',
    en: 'Hard landing. Open the wing earlier.',
  },
  {
    id: 'airmail-safe',
    speaker: 'guide',
    ru: 'Письмо цело. Премия за полёт потеряна.',
    de: 'Brief sicher. Flugbonus verloren.',
    en: 'Letter safe. Air bonus lost.',
    ...(forRecording && {
      spoken: { de: 'Der Brief ist sicher. Flugbonus verloren.' },
    }),
  },
  {
    id: 'airmail-network',
    speaker: 'guide',
    ru: 'Сеть ветра замкнута! +1 батарея',
    de: 'Windnetz komplett! +1 Zelle',
    en: 'All wind rings linked! +1 cell',
    ...(forRecording && {
      spoken: {
        ru: 'Сеть ветра замкнута! Получена батарея.',
        de: 'Windnetz komplett! Eine Zelle erhalten.',
        en: 'All wind rings linked! One extra cell.',
      },
    }),
  },
  {
    id: 'airmail-credit',
    speaker: 'guide',
    ru: 'Кольцо · +28 ₡',
    de: 'Ring · +28 ₡',
    en: 'Ring · +28 ₡',
    ...(forRecording && {
      spoken: {
        ru: 'Кольцо. Плюс двадцать восемь кредитов.',
        de: 'Durch den Ring. Plus achtundzwanzig Credits.',
        en: 'Ring. Plus twenty-eight credits.',
      },
    }),
  },
  {
    id: 'letter-from-lina',
    speaker: 'ivo',
    ru: 'Письмо от Лины! Как с тобой рассчитаться?',
    de: 'Post von Lina! Was bekommst du dafür?',
    en: 'Mail from Lina! How can I repay you?',
    ...(forRecording && {
      direction: 'A very welcome surprise. An excited question.',
    }),
  },
  {
    id: 'letter-from-ivo',
    speaker: 'nora',
    ru: 'Письмо от Иво! Как с тобой рассчитаться?',
    de: 'Post von Ivo! Was bekommst du dafür?',
    en: 'Mail from Ivo! How can I repay you?',
    ...(forRecording && {
      direction: 'A very welcome surprise. An excited question.',
    }),
  },
  {
    id: 'letter-from-nora',
    speaker: 'vadim',
    ru: 'Письмо от Норы! Как с тобой рассчитаться?',
    de: 'Post von Nora! Was bekommst du dafür?',
    en: 'Mail from Nora! How can I repay you?',
    ...(forRecording && {
      direction: 'A very welcome surprise. An excited question.',
      spoken: { ru: 'Письмо от Норы. Как с тобой рассчитаться?' },
    }),
  },
  {
    id: 'letter-from-vadim',
    speaker: 'lina',
    ru: 'Письмо от Вадима! Как с тобой рассчитаться?',
    de: 'Post von Wadim! Was bekommst du dafür?',
    en: 'Mail from Vadim! How can I repay you?',
    ...(forRecording && {
      direction: 'A very welcome surprise. An excited question.',
    }),
  },
] as const
