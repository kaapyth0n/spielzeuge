import { forRecording } from './recording'

export const linesExpress = [
  {
    id: 'lounge-mixer',
    speaker: 'guide',
    ru: 'Микшер',
    de: 'Mixer',
    en: 'Mixer',
    ...(forRecording && {
      spoken: { ru: 'Микшер.', de: 'Mixer.', en: 'Mixer.' },
    }),
  },
  {
    id: 'lounge-album',
    speaker: 'guide',
    ru: 'Последний экспресс. Собери звуки Авроры и сделай кассету вдвоём. Кого позовём за столик?',
    de: 'Letzter Express. Sammelt die Klänge von Aurora und nehmt zusammen ein Tape auf. Wen lädst du ein?',
    en: 'Last express. Collect the sounds of Aurora and make a tape together. Who gets the window seat?',
  },
  {
    id: 'lounge-wait',
    speaker: 'guide',
    ru: 'Подожди',
    de: 'Warte',
    en: 'Wait',
    ...(forRecording && {
      spoken: { ru: 'Подожди.', de: 'Warte.', en: 'Wait.' },
    }),
  },
  {
    id: 'lounge-tape',
    speaker: 'guide',
    ru: 'Кассета',
    de: 'Kassette',
    en: 'Tape',
    ...(forRecording && {
      spoken: { ru: 'Кассета.', de: 'Kassette.', en: 'Tape.' },
    }),
  },
  {
    id: 'lounge-stop',
    speaker: 'guide',
    ru: 'Стоп',
    de: 'Stopp',
    en: 'Stop',
    ...(forRecording && {
      spoken: { ru: 'Стоп.', de: 'Stopp.', en: 'Stop.' },
    }),
  },
  {
    id: 'sample-click',
    speaker: 'guide',
    ru: 'Щелчок реле',
    de: 'Relaisklick',
    en: 'Relay click',
    ...(forRecording && {
      spoken: { de: 'Das Klicken des Relais.', ru: 'Щелчок рэлЭ.', en: 'Relay click.' },
    }),
  },
  {
    id: 'sample-crowd',
    speaker: 'guide',
    ru: 'Рёв трибун',
    de: 'Fangesang',
    en: 'Crowd roar',
    ...(forRecording && {
      spoken: { ru: 'Рёв трибун.', de: 'Der Gesang der Fans.', en: 'Crowd roar.' },
    }),
  },
  {
    id: 'sample-spoon',
    speaker: 'guide',
    ru: 'Ложка в стакане',
    de: 'Teelöffel',
    en: 'Tea spoon',
    ...(forRecording && {
      spoken: { ru: 'Ложка в стакане.', de: 'Teelöffel.', en: 'Tea spoon.' },
    }),
  },
  {
    id: 'sample-bell',
    speaker: 'guide',
    ru: 'Звонок кондуктора',
    de: 'Schaffnerglocke',
    en: 'Conductor’s bell',
    ...(forRecording && {
      spoken: { ru: 'Звонок кондуктора.', de: 'Schaffnerglocke.', en: 'Conductor’s bell.' },
    }),
  },
  {
    id: 'sample-step',
    speaker: 'guide',
    ru: 'Шаг на паркете',
    de: 'Schritt auf Parkett',
    en: 'Parquet step',
    ...(forRecording && {
      spoken: { ru: 'Шаг на паркете.', de: 'Schritt auf Parkett.', en: 'Parquet step.' },
    }),
  },
  {
    id: 'sample-envelope',
    speaker: 'guide',
    ru: 'Шорох конвертов',
    de: 'Papierrascheln',
    en: 'Paper shuffle',
    ...(forRecording && {
      spoken: { ru: 'Шорох конвертов.', de: 'Papierrascheln.', en: 'Paper shuffle.' },
    }),
  },
  {
    id: 'sample-wall',
    speaker: 'guide',
    ru: 'Стена каюты',
    de: 'Kabinenwand',
    en: 'Cabin wall',
    ...(forRecording && {
      spoken: { ru: 'Стена каюты.', de: 'Die Wand der Kabine.', en: 'Cabin wall.' },
    }),
  },
  {
    id: 'sample-tug',
    speaker: 'guide',
    ru: 'Гудок буксира',
    de: 'Schleppersignal',
    en: 'Tug horn',
    ...(forRecording && {
      spoken: { ru: 'Гудок буксира.', de: 'Schleppersignal.', en: 'Tug horn.' },
    }),
  },
  {
    id: 'sample-spring',
    speaker: 'guide',
    ru: 'Пружина',
    de: 'Uhrfeder',
    en: 'Watch spring',
    ...(forRecording && {
      spoken: { ru: 'Пружина.', de: 'Die Uhrfeder.', en: 'Watch spring.' },
    }),
  },
  {
    id: 'sample-metal',
    speaker: 'guide',
    ru: 'Отбой по металлу',
    de: 'Metallklopfen',
    en: 'Metal knocks',
    ...(forRecording && {
      spoken: { ru: 'Отбой по металлу.', de: 'Klopfen auf Metall.', en: 'Metal knocks.' },
    }),
  },
  {
    id: 'sample-record',
    speaker: 'guide',
    ru: 'Стоп винила',
    de: 'Plattenstopp',
    en: 'Vinyl stop',
    ...(forRecording && {
      spoken: { ru: 'Стоп винила.', de: 'Plattenstopp.', en: 'A vinyl record stops.' },
    }),
  },
  {
    id: 'sample-choir',
    speaker: 'guide',
    ru: 'Балконный хор',
    de: 'Balkonchor',
    en: 'Balcony choir',
    ...(forRecording && {
      spoken: { ru: 'Балконный хор.', de: 'Balkonchor.', en: 'Balcony choir.' },
    }),
  },
  {
    id: 'punch-title',
    speaker: 'guide',
    ru: 'Билет 43',
    de: 'Fahrschein 43',
    en: 'Ticket 43',
    ...(forRecording && {
      spoken: { ru: 'Билет сорок три.', de: 'Fahrschein dreiundvierzig.', en: 'Ticket forty-three.' },
    }),
  },
  {
    id: 'punch-loop',
    speaker: 'guide',
    ru: 'Ночное кольцо',
    de: 'Nachtlinie',
    en: 'Night loop',
    ...(forRecording && {
      spoken: { ru: 'Ночное кольцо.', de: 'Nachtlinie.', en: 'Night loop.' },
    }),
  },
  {
    id: 'punch-ginger',
    speaker: 'guide',
    ru: 'Тише, Рыжий спит',
    de: 'Leise, der Kater schläft',
    en: 'Shh, Ginger’s asleep',
    ...(forRecording && {
      spoken: { ru: 'Тише, Рыжий спит.', de: 'Leise, der Kater schläft.', en: 'Shh, Ginger’s asleep.' },
    }),
  },
  {
    id: 'punch-wrong',
    speaker: 'ruslan',
    ru: 'Погоди. Откуда в салоне пианино?',
    de: 'Moment. Wie ist das Klavier in den Bus gekommen?',
    en: 'Wait. How did the piano get on the bus?',
    ...(forRecording && {
      direction:
        'A tired driver telling a fond story on the last train home. A low voice close to the microphone, speaking naturally.',
    }),
  },
  {
    id: 'punch-last',
    speaker: 'ruslan',
    ru: 'До конечной ещё успеют сыграть одну песню.',
    de: 'Bis zur Endstation ist noch Zeit für ein Lied.',
    en: 'There’s still time for a song before the last stop.',
    ...(forRecording && {
      direction:
        'A tired driver telling a fond story on the last train home. A low voice close to the microphone, speaking naturally.',
    }),
  },
  {
    id: 'punch-mice',
    speaker: 'ruslan',
    ru: 'Три мыши, три обрывка плёнки. Вот что Рыжий таскал из депо. С чего начался рейс?',
    de: 'Drei Mäuse, drei Tonbandschnipsel. Die bringt der Kater aus dem Depot mit. Wie fing die Fahrt an?',
    en: 'Three mice, three scraps of tape. So that’s what Ginger found at the depot. How did the run start?',
    ...(forRecording && {
      direction:
        'A tired driver telling a fond story on the last train home. A low voice close to the microphone, speaking naturally.',
      spoken: { ru: 'Три мыши, три обрывка плёнки. Вот что Рыжий таскал из дэпо. С чего начался рейс?' },
    }),
  },
  {
    id: 'punch-six',
    speaker: 'ruslan',
    ru: 'Втащили вшестером. Она села играть прямо на ящик с инструментами. Дальше?',
    de: 'Sechs Leute brauchten wir dafür. Sie saß beim Spielen auf dem Werkzeugkasten. Und dann?',
    en: 'Took six of us to lift it. She sat on the toolbox to play. What came next?',
    ...(forRecording && {
      direction:
        'A tired driver telling a fond story on the last train home. A low voice close to the microphone, speaking naturally.',
      spoken: { ru: 'Втащили мы вшестером. Она села играть прямо на ящик с инструментами. Дальше?' },
    }),
  },
  {
    id: 'punch-mic',
    speaker: 'ruslan',
    ru: 'Я выключил микрофон. Слушал, как люди за спиной подпевают. А потом?',
    de: 'Ich schaltete das Mikro aus. Hinter mir sangen sie mit. Und dann?',
    en: 'I switched off the mic. Behind me everyone was singing along. And then?',
    ...(forRecording && {
      direction:
        'A tired driver telling a fond story on the last train home. A low voice close to the microphone, speaking naturally.',
    }),
  },
  {
    id: 'punch-thanks',
    speaker: 'ruslan',
    ru: 'За билет спасибо. А про то, что мы обещали друг другу, я помню. Давай договорим за столом.',
    de: 'Danke für den Fahrschein. Unser Versprechen hab ich nicht vergessen. Reden wir am Tisch weiter?',
    en: 'Thanks for the ticket. I haven’t forgotten our promise. Can we finish that conversation at the table?',
    ...(forRecording && {
      direction:
        'A tired driver telling a fond story on the last train home. A low voice close to the microphone, speaking naturally.',
    }),
  },
  {
    id: 'punch-drummer',
    speaker: 'ruslan',
    ru: 'На развороте Рыжий нажал лапой на сигнал. Теперь у нас и ударник свой.',
    de: 'In der Kurve drückte der Kater auf die Hupe. Jetzt haben wir sogar einen Schlagzeuger.',
    en: 'Ginger leaned on the horn as we turned. Guess we’ve got a drummer now.',
    ...(forRecording && {
      direction:
        'A tired driver telling a fond story on the last train home. A low voice close to the microphone, speaking naturally.',
    }),
  },
  {
    id: 'punch-lap',
    speaker: 'ruslan',
    ru: 'Рыжий спит на моих коленях. Уже второй круг. Не буди, мне всё равно по пути.',
    de: 'Der Kater schläft auf meinem Schoß. Schon die zweite Runde. Lass ihn, ich muss eh da lang.',
    en: 'Ginger’s asleep on my lap. Second lap round. Let him sleep, I’m going that way anyway.',
    ...(forRecording && {
      direction:
        'A tired driver telling a fond story on the last train home. A low voice close to the microphone, speaking naturally.',
    }),
  },
  {
    id: 'punch-side',
    speaker: 'ruslan',
    ru: 'Какую сторону поставим на рейсе сегодня?',
    de: 'Welche Seite spielen wir heute auf der Fahrt?',
    en: 'Which side shall we play on the run today?',
    ...(forRecording && {
      direction:
        'A tired driver telling a fond story on the last train home. A low voice close to the microphone, speaking naturally.',
    }),
  },
  {
    id: 'punch-for-me',
    speaker: 'ruslan',
    ru: 'Слышишь щелчок? Я держал руль обеими руками. Кто-то пробил сорок третий. Мне. Поставим им нашу запись?',
    de: 'Hörst du den Klick? Ich hatte beide Hände am Lenkrad. Jemand hat die Nummer 43 gelocht. Für mich. Was spielen wir ihnen vor?',
    en: 'Hear that click? Both my hands were on the wheel. Somebody punched number 43. For me. What should we play them?',
    ...(forRecording && {
      direction:
        'A tired driver telling a fond story on the last train home. A low voice close to the microphone, speaking naturally.',
      spoken: {
        de: 'Hörst du den Klick? Ich hatte beide Hände am Lenkrad. Jemand hat die Nummer dreiundvierzig gelocht. Für mich. Was spielen wir ihnen vor?',
        en: 'Hear that click? Both my hands were on the wheel. Somebody punched number forty-three. For me. What should we play them?',
      },
    }),
  },
  {
    id: 'lounge-pledge-a',
    speaker: 'guide',
    ru: 'Обещание A',
    de: 'Versprochen A',
    en: 'Promise A',
    ...(forRecording && {
      spoken: { ru: 'Обещание эй.', de: 'Versprechen A.', en: 'Promise A.' },
    }),
  },
  {
    id: 'lounge-pledge-b',
    speaker: 'guide',
    ru: 'Обещание B',
    de: 'Versprochen B',
    en: 'Promise B',
    ...(forRecording && {
      spoken: { ru: 'Обещание би.', de: 'Versprechen B.', en: 'Promise B.' },
    }),
  },
  {
    id: 'earbud-vega',
    speaker: 'vega',
    ru: 'Хочу послушать обе записи вместе. Дашь мне второй наушник?',
    de: 'Ich will beide Aufnahmen zusammen hören. Gibst du mir den zweiten Kopfhörer?',
    en: 'I want to hear both sounds together. Can I have the other earbud?',
    ...(forRecording && {
      direction: 'Having a little trouble facing a loved one after a broken promise. Ask quietly.',
    }),
  },
  {
    id: 'cut-vega',
    speaker: 'vega',
    ru: 'Что будем делать с плёнкой?',
    de: 'Was machen wir mit dem Band?',
    en: 'What are we doing with the tape?',
    ...(forRecording && {
      direction: 'A question for a friend. Natural and unforced, softly.',
      spoken: { en: 'What are we doing with the tape?' },
    }),
  },
  {
    id: 'duet-vega',
    speaker: 'vega',
    ru: 'Если сама нажму «Пуск», готова услышать своё имя даже на стадионе.',
    de: 'Wenn ich selbst auf Start drücke, darf das ganze Stadion meinen Namen hören.',
    en: 'If I get to press play, even the stadium can hear my name.',
    ...(forRecording && {
      direction: 'Trusting a close friend with a personal recording. Intimate, sincere, slightly mischievous.',
    }),
  },
  {
    id: 'help-vega',
    speaker: 'vega',
    ru: 'Вега на линии. Газ до пола!',
    de: 'Vega hier. Vollgas!',
    en: 'Vega here. Floor it!',
    ...(forRecording && {
      direction: 'Picking up a radio call with good news. Confident, practical.',
      spoken: { ru: 'Вега на линии. Газ в пол!' },
    }),
  },
  {
    id: 'earbud-ruslan',
    speaker: 'ruslan',
    ru: 'Хочу послушать обе записи вместе. Дашь мне второй наушник?',
    de: 'Ich will beide Aufnahmen zusammen hören. Gibst du mir den zweiten Kopfhörer?',
    en: 'I want to hear both sounds together. Can I have the other earbud?',
    ...(forRecording && {
      direction: 'Having a little trouble facing a loved one after a broken promise. Ask quietly.',
    }),
  },
  {
    id: 'cut-ruslan',
    speaker: 'ruslan',
    ru: 'Что будем делать с плёнкой?',
    de: 'Was machen wir mit dem Band?',
    en: 'What are we doing with the tape?',
    ...(forRecording && {
      direction: 'A question for a friend. Natural and unforced, softly.',
    }),
  },
  {
    id: 'duet-ruslan',
    speaker: 'ruslan',
    ru: 'А давай я сегодня пассажиром. Разрешишь позвонить на своей остановке?',
    de: 'Heute fahre ich als Fahrgast mit. Darf ich an meiner Haltestelle klingeln?',
    en: 'I’ll ride as a passenger today. Can I ring the bell at my stop?',
    ...(forRecording && {
      direction: 'Trusting a close friend with a personal recording. Intimate, sincere, slightly mischievous.',
    }),
  },
  {
    id: 'help-ruslan',
    speaker: 'ruslan',
    ru: 'Это Руслан. Все снова вместе.',
    de: 'Ruslan hier. Alle sind wieder da.',
    en: 'Ruslan here. We’re all together.',
    ...(forRecording && {
      direction: 'Picking up a radio call with good news. Confident, practical.',
      spoken: { en: 'Roos-lahn here. We’re all together.', de: 'Rußlaan hier. Alle sind wieder da.' },
    }),
  },
  {
    id: 'earbud-kira',
    speaker: 'kira',
    ru: 'Хочу послушать обе записи вместе. Дашь мне второй наушник?',
    de: 'Ich will beide Aufnahmen zusammen hören. Gibst du mir den zweiten Kopfhörer?',
    en: 'I want to hear both sounds together. Can I have the other earbud?',
    ...(forRecording && {
      direction: 'Having a little trouble facing a loved one after a broken promise. Ask quietly.',
    }),
  },
  {
    id: 'cut-kira',
    speaker: 'kira',
    ru: 'Что будем делать с плёнкой?',
    de: 'Was machen wir mit dem Band?',
    en: 'What are we doing with the tape?',
    ...(forRecording && {
      direction: 'A question for a friend. Natural and unforced, softly.',
      spoken: { en: 'What are we doing with the tape?' },
    }),
  },
  {
    id: 'duet-kira',
    speaker: 'kira',
    ru: 'Первую песню станцуем вдвоём. А потом зови остальных.',
    de: 'Beim ersten Lied tanzen wir zu zweit. Dann hol die anderen.',
    en: 'First song’s just for us. Then invite everyone.',
    ...(forRecording && {
      direction: 'Trusting a close friend with a personal recording. Intimate, sincere, slightly mischievous.',
    }),
  },
  {
    id: 'help-kira',
    speaker: 'kira',
    ru: 'Посылка у меня. Езжай на следующую точку.',
    de: 'Ich habe das Paket. Fahr zur nächsten Adresse.',
    en: 'Got the package. Go to the next stop.',
    ...(forRecording && {
      direction: 'Picking up a radio call with good news. Confident, practical.',
    }),
  },
  {
    id: 'earbud-sol',
    speaker: 'sol',
    ru: 'Хочу послушать обе записи вместе. Дашь мне второй наушник?',
    de: 'Ich will beide Aufnahmen zusammen hören. Gibst du mir den zweiten Kopfhörer?',
    en: 'I want to hear both sounds together. Can I have the other earbud?',
    ...(forRecording && {
      direction: 'Having a little trouble facing a loved one after a broken promise. Ask quietly.',
    }),
  },
  {
    id: 'cut-sol',
    speaker: 'sol',
    ru: 'Что будем делать с плёнкой?',
    de: 'Was machen wir mit dem Band?',
    en: 'What are we doing with the tape?',
    ...(forRecording && {
      direction: 'A question for a friend. Natural and unforced, softly.',
    }),
  },
  {
    id: 'duet-sol',
    speaker: 'sol',
    ru: 'Наноси звезду на карту. Имя я ей дам сама.',
    de: 'Trag den Stern ein. Ich gebe ihm den Namen.',
    en: 'Put that star on the chart. I’ll name it myself.',
    ...(forRecording && {
      direction: 'Trusting a close friend with a personal recording. Intimate, sincere, slightly mischievous.',
    }),
  },
  {
    id: 'help-sol',
    speaker: 'sol',
    ru: 'Соль на связи. Тринадцать секунд сухого хода.',
    de: 'Sol hier. Dreizehn Sekunden trockener Weg.',
    en: 'Sol here. Thirteen seconds of dry passage.',
    ...(forRecording && {
      direction: 'Picking up a radio call with good news. Confident, practical.',
    }),
  },
  {
    id: 'earbud-grom',
    speaker: 'grom',
    ru: 'Хочу послушать обе записи вместе. Дашь мне второй наушник?',
    de: 'Ich will beide Aufnahmen zusammen hören. Gibst du mir den zweiten Kopfhörer?',
    en: 'I want to hear both sounds together. Can I have the other earbud?',
    ...(forRecording && {
      direction: 'Having a little trouble facing a loved one after a broken promise. Ask quietly.',
    }),
  },
  {
    id: 'cut-grom',
    speaker: 'grom',
    ru: 'Что будем делать с плёнкой?',
    de: 'Was machen wir mit dem Band?',
    en: 'What are we doing with the tape?',
    ...(forRecording && {
      direction: 'A question for a friend. Natural and unforced, softly.',
    }),
  },
  {
    id: 'duet-grom',
    speaker: 'grom',
    ru: 'Только дай мне самому завести часы, пока ты пишешь.',
    de: 'Lass mich die Uhr selbst aufziehen, während du schreibst.',
    en: 'Let me wind the watch myself while you write.',
    ...(forRecording && {
      direction: 'Trusting a close friend with a personal recording. Intimate, sincere, slightly mischievous.',
    }),
  },
  {
    id: 'help-grom',
    speaker: 'grom',
    ru: 'Подварил крепления. Ещё послужат.',
    de: 'Halterungen geschweißt. Die halten noch.',
    en: 'Welded the brackets. Plenty of life left.',
    ...(forRecording && {
      direction: 'Picking up a radio call with good news. Confident, practical.',
    }),
  },
  {
    id: 'earbud-nika',
    speaker: 'nika',
    ru: 'Хочу послушать обе записи вместе. Дашь мне второй наушник?',
    de: 'Ich will beide Aufnahmen zusammen hören. Gibst du mir den zweiten Kopfhörer?',
    en: 'I want to hear both sounds together. Can I have the other earbud?',
    ...(forRecording && {
      direction: 'Having a little trouble facing a loved one after a broken promise. Ask quietly.',
    }),
  },
  {
    id: 'cut-nika',
    speaker: 'nika',
    ru: 'Что будем делать с плёнкой?',
    de: 'Was machen wir mit dem Band?',
    en: 'What are we doing with the tape?',
    ...(forRecording && {
      direction: 'A question for a friend. Natural and unforced, softly.',
      spoken: { ru: 'Что будем делать с плёнкой?' },
    }),
  },
  {
    id: 'duet-nika',
    speaker: 'nika',
    ru: 'Открой окно. Я сама подниму руку с микрофона, когда буду готова.',
    de: 'Mach das Fenster auf. Ich gebe das Mikro frei, wenn ich bereit bin.',
    en: 'Open the window. I’ll take my hand off the mic when I’m ready.',
    ...(forRecording && {
      direction: 'Trusting a close friend with a personal recording. Intimate, sincere, slightly mischievous.',
    }),
  },
  {
    id: 'help-nika',
    speaker: 'nika',
    ru: 'Дала им послушать мою первую запись. Беги.',
    de: 'Sie hören gerade mein erstes Band. Lauf!',
    en: 'They’re listening to my first tape. Run.',
    ...(forRecording && {
      direction: 'Picking up a radio call with good news. Confident, practical.',
    }),
  },
  {
    id: 'lounge-fee-50',
    speaker: 'guide',
    ru: '+50 ₡',
    de: '+50 ₡',
    en: '+50 ₡',
    ...(forRecording && {
      spoken: { ru: 'Плюс пятьдесят кредитов.', de: 'Plus fünfzig Credits.', en: 'Plus fifty credits.' },
    }),
  },
  {
    id: 'lounge-fee-125',
    speaker: 'guide',
    ru: '+125 ₡',
    de: '+125 ₡',
    en: '+125 ₡',
    ...(forRecording && {
      spoken: {
        ru: 'Плюс сто двадцать пять кредитов.',
        de: 'Plus einhundertfünfundzwanzig Credits.',
        en: 'Plus one hundred and twenty-five credits.',
      },
    }),
  },
  {
    id: 'lounge-fee-200',
    speaker: 'guide',
    ru: '+200 ₡',
    de: '+200 ₡',
    en: '+200 ₡',
    ...(forRecording && {
      spoken: { ru: 'Плюс двести кредитов.', de: 'Plus zweihundert Credits.', en: 'Plus two hundred credits.' },
    }),
  },
  {
    id: 'sample-route-1',
    speaker: 'guide',
    ru: 'Щелчок реле · К юго-востоку от студии',
    de: 'Relaisklick · Südöstlich vom Studio',
    en: 'Relay click · Southeast of the studio',
    ...(forRecording && {
      spoken: {
        ru: 'Щелчок рэлэ. К юговостоку от студии.',
        de: 'Das Klicken des Relais. Südöstlich vom Studio.',
        en: 'Relay click. Southeast of the studio.',
      },
    }),
  },
  {
    id: 'sample-route-2',
    speaker: 'guide',
    ru: 'Рёв трибун · Северная насыпь',
    de: 'Fangesang · Norddamm',
    en: 'Crowd roar · North embankment',
    ...(forRecording && {
      spoken: {
        ru: 'Рёв трибун. Северная насыпь.',
        de: 'Der Gesang der Fans. Am Norddamm.',
        en: 'Crowd roar. North embankment.',
      },
    }),
  },
  {
    id: 'sample-route-3',
    speaker: 'guide',
    ru: 'Ложка в стакане · У старого буфета',
    de: 'Teelöffel · Am alten Kiosk',
    en: 'Tea spoon · By the old buffet',
    ...(forRecording && {
      spoken: {
        ru: 'Ложка в стакане. У старого буфета.',
        de: 'Teelöffel. Am alten Kiosk.',
        en: 'A teaspoon by the old buffet.',
      },
    }),
  },
  {
    id: 'sample-route-4',
    speaker: 'guide',
    ru: 'Звонок кондуктора · Конечная на юге',
    de: 'Schaffnerglocke · Südliche Endstation',
    en: 'Conductor’s bell · South terminus',
    ...(forRecording && {
      spoken: {
        ru: 'Звонок кондуктора. Конечная на юге.',
        de: 'Schaffnerglocke. Südliche Endstation.',
        en: 'Conductor’s bell. South terminus.',
      },
    }),
  },
  {
    id: 'sample-route-5',
    speaker: 'guide',
    ru: 'Шаг на паркете · Служебный вход в клуб',
    de: 'Schritt auf Parkett · Hintereingang des Clubs',
    en: 'Parquet step · Club service entrance',
    ...(forRecording && {
      spoken: {
        ru: 'Шаг на паркете. Служебный вход в клуб.',
        de: 'Schritt auf Parkett. Hintereingang des Clubs.',
        en: 'Parquet step. Club service entrance.',
      },
    }),
  },
  {
    id: 'sample-route-6',
    speaker: 'guide',
    ru: 'Шорох конвертов · Восточная почта',
    de: 'Papierrascheln · Postamt Ost',
    en: 'Paper shuffle · East post office',
    ...(forRecording && {
      spoken: {
        ru: 'Шорох конвертов. Восточная почта.',
        de: 'Papierrascheln. Postamt Ost.',
        en: 'Paper shuffle. East post office.',
      },
    }),
  },
  {
    id: 'sample-route-7',
    speaker: 'guide',
    ru: 'Стена каюты · Между мостом и рынком',
    de: 'Kabinenwand · Zwischen Brücke und Markt',
    en: 'Cabin wall · Between the bridge and the market',
    ...(forRecording && {
      spoken: {
        ru: 'Стена каюты. Между мостом и рынком.',
        de: 'Kabinenwand. Zwischen Brücke und Markt.',
        en: 'Cabin wall. Between the bridge and the market.',
      },
    }),
  },
  {
    id: 'sample-route-8',
    speaker: 'guide',
    ru: 'Гудок буксира · На северном берегу',
    de: 'Schleppersignal · Am Nordufer',
    en: 'Tug horn · North canal bank',
    ...(forRecording && {
      spoken: {
        ru: 'Гудок буксира. На северном берегу.',
        de: 'Schleppersignal. Am Nordufer.',
        en: 'Tug horn. North canal bank.',
      },
    }),
  },
  {
    id: 'sample-route-9',
    speaker: 'guide',
    ru: 'Пружина · За кинотеатром',
    de: 'Uhrfeder · Hinter dem Kino',
    en: 'Watch spring · Behind the cinema',
    ...(forRecording && {
      spoken: {
        ru: 'Пружина. За кинотеатром.',
        de: 'Eine Uhrfeder. Hinter dem Kino.',
        en: 'Watch spring. Behind the cinema.',
      },
    }),
  },
  {
    id: 'sample-route-10',
    speaker: 'guide',
    ru: 'Отбой по металлу · К западу от моста',
    de: 'Metallklopfen · Westlich der Brücke',
    en: 'Metal knocks · West of the bridge',
    ...(forRecording && {
      spoken: {
        ru: 'Отбой по металлу. К западу от моста.',
        de: 'Metallklopfen. Westlich der Brücke.',
        en: 'Metal knocks. West of the bridge.',
      },
    }),
  },
  {
    id: 'sample-route-11',
    speaker: 'guide',
    ru: 'Стоп винила · В переулке студии',
    de: 'Plattenstopp · Studiogasse',
    en: 'Vinyl stop · Studio alley',
    ...(forRecording && {
      spoken: {
        ru: 'Стоп винила. В переулке студии.',
        de: 'Plattenstopp. Studiogasse.',
        en: 'A vinyl record stops. Studio alley.',
      },
    }),
  },
  {
    id: 'sample-route-12',
    speaker: 'guide',
    ru: 'Балконный хор · Над южной дорогой',
    de: 'Balkonchor · Über der Südstraße',
    en: 'Balcony choir · Over the south road',
    ...(forRecording && {
      spoken: {
        ru: 'Балконный хор. Над южной дорогой.',
        de: 'Balkonchor. Über der Südstraße.',
        en: 'Balcony choir. Over the south road.',
      },
    }),
  },
] as const
