import { forRecording } from './recording'

export const linesLamplight = [
  {
    id: 'light-vega',
    speaker: 'vega',
    ru: 'Видишь две искры? Наведи свет на одну из них. А хочешь, посидим в темноте.',
    de: 'Siehst du die beiden Funken? Leuchte auf einen davon. Oder wir sitzen einfach im Dunkeln.',
    en: 'See those two glints? Shine the light on one. Or we can just sit in the dark.',
    ...(forRecording && {
      direction: 'Invite someone to sit close and look at an object. A quiet shared smile, natural pace.',
    }),
  },
  {
    id: 'glint-vega-a-item',
    speaker: 'guide',
    ru: 'Два следа на песке',
    de: 'Zwei Spuren im Sand',
    en: 'Two tracks in the sand',
    ...(forRecording && {
      spoken: { ru: 'Два следа на песке.', de: 'Zwei Spuren im Sand.', en: 'Two tracks in the sand.' },
    }),
  },
  {
    id: 'glint-vega-a',
    speaker: 'vega',
    ru: 'Колёса? Присмотрись. Это папа тащил меня на санках. В июле. Я тогда потребовала снег.',
    de: 'Reifenspuren? Sieh genauer hin. Papa hat mich auf dem Schlitten gezogen. Im Juli. Ich wollte unbedingt Schnee.',
    en: 'Tyre tracks? Look closer. Dad was pulling my sled. In July. I’d asked for snow.',
    ...(forRecording && {
      direction:
        'Share a memory from childhood. A little embarrassed laugh in your voice, talking to a friend, gentle.',
    }),
  },
  {
    id: 'glint-vega-a-call',
    speaker: 'vega',
    ru: 'Держись за санки. Поехали!',
    de: 'Halt dich am Schlitten fest. Los!',
    en: 'Hold on to the sled. Let’s go!',
    ...(forRecording && {
      direction: 'Speaking to an old friend over a radio. Clear diction and a reassuring smile, energetic.',
    }),
  },
  {
    id: 'glint-vega-b-item',
    speaker: 'guide',
    ru: 'Сточенный ключ',
    de: 'Der abgenutzte Schlüssel',
    en: 'A worn key',
    ...(forRecording && {
      spoken: { ru: 'Сточенный ключ.', de: 'Der abgenutzte Schlüssel.', en: 'A worn key.' },
    }),
  },
  {
    id: 'glint-vega-b',
    speaker: 'vega',
    ru: 'Заводить он меня учил на коленях. Педали жал сам. Я до двенадцати лет думала, что машина слушается голоса.',
    de: 'Ich saß bei ihm auf dem Schoß und durfte den Schlüssel drehen. Er trat aufs Gas. Bis zwölf dachte ich, der Wagen hört auf meine Stimme.',
    en: 'I turned the key on his lap. He worked the pedals. Until I was twelve I thought the car could hear me.',
    ...(forRecording && {
      direction: 'Confiding a secret. Warm, ordinary conversational tone, in a low register.',
      spoken: {
        ru: 'Заводить он меня учил на коленях. Педали жал сам. Я до двенадцати лет думала, что машина слушается твоего голоса.',
      },
    }),
  },
  {
    id: 'glint-vega-b-call',
    speaker: 'vega',
    ru: 'Скажи ей «вперёд». Она слышит.',
    de: 'Sag ihr „Los“. Sie hört dich.',
    en: 'Tell her to go. She can hear you.',
    ...(forRecording && {
      direction: 'Speaking to an old friend over a radio. Clear diction and a reassuring smile, energetic.',
    }),
  },
  {
    id: 'glint-vega-rest',
    speaker: 'vega',
    ru: 'За окном как раз тот поворот. Можно я побуду пассажиром?',
    de: 'Da draußen ist meine Kurve. Darf ich mal mitfahren?',
    en: 'There’s my bend, just outside. Can I be a passenger for a while?',
    ...(forRecording && {
      direction: 'You have been sitting quietly together. Break the silence with a soft voice.',
    }),
  },
  {
    id: 'glint-vega-rest-call',
    speaker: 'vega',
    ru: 'Твой поворот. Я рядом.',
    de: 'Deine Kurve. Ich bin bei dir.',
    en: 'Your turn. I’m right here.',
    ...(forRecording && {
      direction: 'Speaking to an old friend over a radio. Clear diction and a reassuring smile, energetic.',
    }),
  },
  {
    id: 'light-ruslan',
    speaker: 'ruslan',
    ru: 'Видишь две искры? Наведи свет на одну из них. А хочешь, посидим в темноте.',
    de: 'Siehst du die beiden Funken? Leuchte auf einen davon. Oder wir sitzen einfach im Dunkeln.',
    en: 'See those two glints? Shine the light on one. Or we can just sit in the dark.',
    ...(forRecording && {
      direction: 'Invite someone to sit close and look at an object. A quiet shared smile, natural pace.',
    }),
  },
  {
    id: 'glint-ruslan-a-item',
    speaker: 'guide',
    ru: 'Пятнышко чая',
    de: 'Ein Teefleck',
    en: 'A tea stain',
    ...(forRecording && {
      spoken: { ru: 'Пятнышко чая.', de: 'Ein Teefleck.', en: 'A tea stain.' },
    }),
  },
  {
    id: 'glint-ruslan-a',
    speaker: 'ruslan',
    ru: 'Бабушка заходила на конечной с целым чайником. Мне можно было глоток за круг. Вот почему я вечно приезжал раньше.',
    de: 'Oma stieg an der Endstation mit einer Kanne Tee ein. Ein Schluck pro Runde. Deshalb war ich immer zu früh.',
    en: 'Grandma got on at the terminus with a whole pot of tea. One sip per lap. That’s why I was always early.',
    ...(forRecording && {
      direction:
        'Share a memory from childhood. A little embarrassed laugh in your voice, talking to a friend, gentle.',
    }),
  },
  {
    id: 'glint-ruslan-a-call',
    speaker: 'ruslan',
    ru: 'Все в сборе. Успеем на чай.',
    de: 'Alle da. Zeit für Tee.',
    en: 'All here. In time for tea.',
    ...(forRecording && {
      direction: 'Speaking to an old friend over a radio. Clear diction and a reassuring smile, energetic.',
    }),
  },
  {
    id: 'glint-ruslan-b-item',
    speaker: 'guide',
    ru: 'Надорванный край',
    de: 'Eine abgerissene Ecke',
    en: 'A torn corner',
    ...(forRecording && {
      spoken: { ru: 'Надорванный край.', de: 'Eine abgerissene Ecke.', en: 'A torn corner.' },
    }),
  },
  {
    id: 'glint-ruslan-b',
    speaker: 'ruslan',
    ru: 'Это на память. С краю я печатал свой домашний телефон. Вдруг кто проспит последнюю остановку.',
    de: 'Die Ecke durfte man behalten. Da stand meine Privatnummer. Falls jemand die letzte Haltestelle verschläft.',
    en: 'You could keep that bit. I printed my home number along the edge. In case anyone slept through the last stop.',
    ...(forRecording && {
      direction: 'Confiding a secret. Warm, ordinary conversational tone, in a low register.',
    }),
  },
  {
    id: 'glint-ruslan-b-call',
    speaker: 'ruslan',
    ru: 'Всех нашёл. Номер у тебя есть.',
    de: 'Alle gefunden. Meine Nummer hast du.',
    en: 'Found everyone. You’ve got my number.',
    ...(forRecording && {
      direction: 'Speaking to an old friend over a radio. Clear diction and a reassuring smile, energetic.',
    }),
  },
  {
    id: 'glint-ruslan-rest',
    speaker: 'ruslan',
    ru: 'Так лучше. Можно целую остановку никого не считать.',
    de: 'So ist es besser. Eine Haltestelle lang muss ich niemanden zählen.',
    en: 'Better. One whole stop without counting anybody.',
    ...(forRecording && {
      direction: 'You have been sitting quietly together. Break the silence with a soft voice.',
    }),
  },
  {
    id: 'glint-ruslan-rest-call',
    speaker: 'ruslan',
    ru: 'Не считай. Вижу всех.',
    de: 'Nicht zählen. Ich sehe alle.',
    en: 'Don’t count. I see everyone.',
    ...(forRecording && {
      direction: 'Speaking to an old friend over a radio. Clear diction and a reassuring smile, energetic.',
    }),
  },
  {
    id: 'light-kira',
    speaker: 'kira',
    ru: 'Видишь две искры? Наведи свет на одну из них. А хочешь, посидим в темноте.',
    de: 'Siehst du die beiden Funken? Leuchte auf einen davon. Oder wir sitzen einfach im Dunkeln.',
    en: 'See those two glints? Shine the light on one. Or we can just sit in the dark.',
    ...(forRecording && {
      direction: 'Invite someone to sit close and look at an object. A quiet shared smile, natural pace.',
    }),
  },
  {
    id: 'glint-kira-a-item',
    speaker: 'guide',
    ru: 'След помады',
    de: 'Ein Lippenabdruck',
    en: 'A lipstick mark',
    ...(forRecording && {
      spoken: { ru: 'След помады.', de: 'Ein Lippenabdruck.', en: 'A lipstick mark.' },
    }),
  },
  {
    id: 'glint-kira-a',
    speaker: 'kira',
    ru: 'Эту помаду давно уже не выпускают. А оттенок узнаю. «Черешня». Его продавали поштучно в автомате у катка.',
    de: 'Die gibt’s seit Jahren nicht mehr. Die Farbe erkenne ich trotzdem. Süßkirsche. Gab’s einzeln am Automaten bei der Eisbahn.',
    en: 'They stopped making it years ago. Still know the shade. Sweet Cherry. They sold it in the vending machine by the rink.',
    ...(forRecording && {
      direction:
        'Share a memory from childhood. A little embarrassed laugh in your voice, talking to a friend, gentle.',
      spoken: {
        de: 'Die gibt’s seit Jahren nicht mehr. Die Farbe erkenne ich trotzdem. Süßkirsche. Gab’s einzeln am Automaten bei der Eisbahn.',
      },
    }),
  },
  {
    id: 'glint-kira-a-call',
    speaker: 'kira',
    ru: 'Посылка у меня. Встретимся у катка.',
    de: 'Paket ist da. Bis an der Eisbahn.',
    en: 'Parcel’s with me. See you at the rink.',
    ...(forRecording && {
      direction: 'Speaking to an old friend over a radio. Clear diction and a reassuring smile, energetic.',
    }),
  },
  {
    id: 'glint-kira-b-item',
    speaker: 'guide',
    ru: 'Две точки на сгибе',
    de: 'Zwei Punkte im Falz',
    en: 'Two dots in the fold',
    ...(forRecording && {
      spoken: { ru: 'Две точки на сгибе.', de: 'Zwei Punkte im Falz.', en: 'Two dots in the fold.' },
    }),
  },
  {
    id: 'glint-kira-b',
    speaker: 'kira',
    ru: 'Я рисовала себе шаги. Вот правая, вот левая. Бумага стёрлась, пока я училась вести.',
    de: 'Meine Tanzschritte. Hier rechts, hier links. Als ich endlich führen konnte, war das Papier durch.',
    en: 'My dance steps. Right here, left here. I wore through the paper learning how to lead.',
    ...(forRecording && {
      direction: 'Confiding a secret. Warm, ordinary conversational tone, in a low register.',
    }),
  },
  {
    id: 'glint-kira-b-call',
    speaker: 'kira',
    ru: 'Дальше я веду. Следующий адрес!',
    de: 'Ich führe. Nächste Adresse!',
    en: 'I’ll lead. Next address!',
    ...(forRecording && {
      direction: 'Speaking to an old friend over a radio. Clear diction and a reassuring smile, energetic.',
      spoken: { en: 'I’ll take the lead. Next address!' },
    }),
  },
  {
    id: 'glint-kira-rest',
    speaker: 'kira',
    ru: 'А я приготовила целую речь. Ну и ладно. Дай мне левую руку. Буду учить тебя танцевать сидя.',
    de: 'Ich hatte mir eine ganze Rede zurechtgelegt. Egal. Gib mir deine linke Hand. Wir lernen im Sitzen tanzen.',
    en: 'I had a whole speech ready. Ah, well. Give me your left hand. I’ll teach you to dance sitting down.',
    ...(forRecording && {
      direction: 'You have been sitting quietly together. Break the silence with a soft voice.',
    }),
  },
  {
    id: 'glint-kira-rest-call',
    speaker: 'kira',
    ru: 'Твоя левая свободна. Я везу.',
    de: 'Deine Linke ist frei. Ich übernehme.',
    en: 'Left hand free. I’ve got this one.',
    ...(forRecording && {
      direction: 'Speaking to an old friend over a radio. Clear diction and a reassuring smile, energetic.',
    }),
  },
  {
    id: 'light-sol',
    speaker: 'sol',
    ru: 'Видишь две искры? Наведи свет на одну из них. А хочешь, посидим в темноте.',
    de: 'Siehst du die beiden Funken? Leuchte auf einen davon. Oder wir sitzen einfach im Dunkeln.',
    en: 'See those two glints? Shine the light on one. Or we can just sit in the dark.',
    ...(forRecording && {
      direction: 'Invite someone to sit close and look at an object. A quiet shared smile, natural pace.',
    }),
  },
  {
    id: 'glint-sol-a-item',
    speaker: 'guide',
    ru: 'Звезда в самом низу',
    de: 'Ein Stern ganz unten',
    en: 'A star at the bottom',
    ...(forRecording && {
      spoken: { ru: 'Звезда в самом низу.', de: 'Ein Stern ganz unten.', en: 'A star at the bottom.' },
    }),
  },
  {
    id: 'glint-sol-a',
    speaker: 'sol',
    ru: 'Здесь раньше был круглосуточный киоск. В штиль его свет отражался в воде. Я так и оставила его на карте.',
    de: 'Hier war ein Nachtkiosk. Bei Windstille spiegelte sich das Licht im Wasser. Ich hab ihn auf der Karte gelassen.',
    en: 'That was an all-night kiosk. On still nights you saw its light in the water. I left it on the chart.',
    ...(forRecording && {
      direction:
        'Share a memory from childhood. A little embarrassed laugh in your voice, talking to a friend, gentle.',
    }),
  },
  {
    id: 'glint-sol-a-call',
    speaker: 'sol',
    ru: 'До киоска тринадцать секунд. Путь сухой.',
    de: 'Dreizehn Sekunden zum Kiosk. Weg trocken.',
    en: 'Thirteen seconds to the kiosk. Dry passage.',
    ...(forRecording && {
      direction: 'Speaking to an old friend over a radio. Clear diction and a reassuring smile, energetic.',
    }),
  },
  {
    id: 'glint-sol-b-item',
    speaker: 'guide',
    ru: 'Карандашная орбита',
    de: 'Eine Bleistiftbahn',
    en: 'An orbit in pencil',
    ...(forRecording && {
      spoken: { ru: 'Карандашная орбита.', de: 'Eine Bleistiftbahn.', en: 'An orbit in pencil.' },
    }),
  },
  {
    id: 'glint-sol-b',
    speaker: 'sol',
    ru: 'Пальцем обведи до конца. Получается восьмёрка. Это я потерялась ночью и дважды попрощалась с одним бакеном.',
    de: 'Fahr mit dem Finger nach. Eine Acht! Ich hatte mich nachts verirrt und mich zweimal von derselben Boje verabschiedet.',
    en: 'Trace it with your finger. A figure eight. I got lost at night and said goodbye to the same buoy twice.',
    ...(forRecording && {
      direction: 'Confiding a secret. Warm, ordinary conversational tone, in a low register.',
    }),
  },
  {
    id: 'glint-sol-b-call',
    speaker: 'sol',
    ru: 'Мимо бакена и прямо. Тринадцать секунд.',
    de: 'An der Boje geradeaus. Dreizehn Sekunden.',
    en: 'Straight past the buoy. Thirteen seconds.',
    ...(forRecording && {
      direction: 'Speaking to an old friend over a radio. Clear diction and a reassuring smile, energetic.',
    }),
  },
  {
    id: 'glint-sol-rest',
    speaker: 'sol',
    ru: 'Смотри левее. Три огонька плывут за нами с самого вокзала. Это наши окна в воде.',
    de: 'Sieh nach links. Drei Lichter begleiten uns seit dem Bahnhof. Unsere Fenster im Wasser.',
    en: 'Look left. Three lights have followed us since the station. Our windows in the water.',
    ...(forRecording && {
      direction: 'You have been sitting quietly together. Break the silence with a soft voice.',
    }),
  },
  {
    id: 'glint-sol-rest-call',
    speaker: 'sol',
    ru: 'За огнями. Тринадцать секунд по сухому.',
    de: 'Den Lichtern nach. Dreizehn Sekunden trocken.',
    en: 'Follow the lights. Thirteen dry seconds.',
    ...(forRecording && {
      direction: 'Speaking to an old friend over a radio. Clear diction and a reassuring smile, energetic.',
      spoken: { ru: 'За огнЯми. Тринадцать секунд по сухому.' },
    }),
  },
  {
    id: 'light-grom',
    speaker: 'grom',
    ru: 'Видишь две искры? Наведи свет на одну из них. А хочешь, посидим в темноте.',
    de: 'Siehst du die beiden Funken? Leuchte auf einen davon. Oder wir sitzen einfach im Dunkeln.',
    en: 'See those two glints? Shine the light on one. Or we can just sit in the dark.',
    ...(forRecording && {
      direction: 'Invite someone to sit close and look at an object. A quiet shared smile, natural pace.',
    }),
  },
  {
    id: 'glint-grom-a-item',
    speaker: 'guide',
    ru: 'Царапина на стекле',
    de: 'Der Kratzer im Glas',
    en: 'A scratch on the glass',
    ...(forRecording && {
      spoken: { ru: 'Царапина на стекле.', de: 'Der Kratzer im Glas.', en: 'A scratch on the glass.' },
    }),
  },
  {
    id: 'glint-grom-a',
    speaker: 'grom',
    ru: 'Ложкой нацарапал. В столовой за минуту до закрытия начинали отдавать всё даром. Я всё ждал, что стрелка доползёт.',
    de: 'Mit dem Löffel gemacht. Eine Minute vor Schluss gab’s in der Kantine alles umsonst. Ich wartete und wartete auf den Zeiger.',
    en: 'Did it with a spoon. A minute before closing the canteen gave the food away. I kept waiting for that hand to move.',
    ...(forRecording && {
      direction:
        'Share a memory from childhood. A little embarrassed laugh in your voice, talking to a friend, gentle.',
    }),
  },
  {
    id: 'glint-grom-a-call',
    speaker: 'grom',
    ru: 'Крепления готовы. В столовую ещё успеем.',
    de: 'Hält wieder. Die Kantine ist noch offen.',
    en: 'Mounts fixed. We can still make the canteen.',
    ...(forRecording && {
      direction: 'Speaking to an old friend over a radio. Clear diction and a reassuring smile, energetic.',
    }),
  },
  {
    id: 'glint-grom-b-item',
    speaker: 'guide',
    ru: 'Синие стежки',
    de: 'Die blauen Stiche',
    en: 'Blue stitches',
    ...(forRecording && {
      spoken: { ru: 'Синие стежки.', de: 'Die blauen Stiche.', en: 'Blue stitches.' },
    }),
  },
  {
    id: 'glint-grom-b',
    speaker: 'grom',
    ru: 'Не смейся. Сначала я зашил карман насквозь. А внутри оказались ключи от всех шлюзов.',
    de: 'Lach nicht. Erst hab ich die Tasche zugenäht. Mit den Schlüsseln für sämtliche Schleusen drin.',
    en: 'Don’t laugh. First I sewed the pocket shut. With every sluice key inside it.',
    ...(forRecording && {
      direction: 'Confiding a secret. Warm, ordinary conversational tone, in a low register.',
    }),
  },
  {
    id: 'glint-grom-b-call',
    speaker: 'grom',
    ru: 'Всё держится. Карман проверил.',
    de: 'Hält. Tasche hab ich geprüft.',
    en: 'It’ll hold. Checked the pocket.',
    ...(forRecording && {
      direction: 'Speaking to an old friend over a radio. Clear diction and a reassuring smile, energetic.',
    }),
  },
  {
    id: 'glint-grom-rest',
    speaker: 'grom',
    ru: 'Слышишь? Тикает. Я думал, часы. А это у тебя ноготь по столу. Продолжай.',
    de: 'Hörst du’s ticken? Ich dachte, die Uhr. Es ist dein Nagel auf dem Tisch. Mach weiter.',
    en: 'Hear it ticking? I thought it was the watch. It’s your nail on the table. Keep going.',
    ...(forRecording && {
      direction: 'You have been sitting quietly together. Break the silence with a soft voice.',
    }),
  },
  {
    id: 'glint-grom-rest-call',
    speaker: 'grom',
    ru: 'Готово. Тикает как часы.',
    de: 'Fertig. Tickt wie ein Uhrwerk.',
    en: 'Fixed. Ticking like clockwork.',
    ...(forRecording && {
      direction: 'Speaking to an old friend over a radio. Clear diction and a reassuring smile, energetic.',
    }),
  },
  {
    id: 'light-nika',
    speaker: 'nika',
    ru: 'Видишь две искры? Наведи свет на одну из них. А хочешь, посидим в темноте.',
    de: 'Siehst du die beiden Funken? Leuchte auf einen davon. Oder wir sitzen einfach im Dunkeln.',
    en: 'See those two glints? Shine the light on one. Or we can just sit in the dark.',
    ...(forRecording && {
      direction: 'Invite someone to sit close and look at an object. A quiet shared smile, natural pace.',
    }),
  },
  {
    id: 'glint-nika-a-item',
    speaker: 'guide',
    ru: 'Засечка на катушке',
    de: 'Eine Kerbe an der Spule',
    en: 'A notch on the reel',
    ...(forRecording && {
      spoken: { ru: 'Засечка на катушке.', de: 'Eine Kerbe an der Spule.', en: 'A notch on the reel.' },
    }),
  },
  {
    id: 'glint-nika-a',
    speaker: 'nika',
    ru: 'Когда лента доходила досюда, в студию приносили тёплый хлеб. До сих пор на этом месте есть хочется.',
    de: 'Hier kam immer frisches Brot ins Studio. Wenn das Band so weit ist, kriege ich heute noch Hunger.',
    en: 'When the tape got this far, warm bread arrived at the studio. I still get hungry at this bit.',
    ...(forRecording && {
      direction:
        'Share a memory from childhood. A little embarrassed laugh in your voice, talking to a friend, gentle.',
    }),
  },
  {
    id: 'glint-nika-a-call',
    speaker: 'nika',
    ru: 'Эфир занят. Беги за хлебом!',
    de: 'Frequenz belegt. Lauf zum Bäcker!',
    en: 'On air. Run for the bakery!',
    ...(forRecording && {
      direction: 'Speaking to an old friend over a radio. Clear diction and a reassuring smile, energetic.',
    }),
  },
  {
    id: 'glint-nika-b-item',
    speaker: 'guide',
    ru: 'Вторая дорожка',
    de: 'Die zweite Spur',
    en: 'A second track',
    ...(forRecording && {
      spoken: { ru: 'Вторая дорожка.', de: 'Die zweite Spur.', en: 'A second track.' },
    }),
  },
  {
    id: 'glint-nika-b',
    speaker: 'nika',
    ru: 'Там восемь секунд прибоя. Однажды я забыла снять наушники, уснула прямо в эфире. Кто-то подложил море.',
    de: 'Acht Sekunden Brandung. Einmal bin ich mit Kopfhörern auf Sendung eingeschlafen. Jemand hat das Meer druntergelegt.',
    en: 'Eight seconds of surf. Once I fell asleep on air with my headphones on. Somebody put the sea underneath.',
    ...(forRecording && {
      direction: 'Confiding a secret. Warm, ordinary conversational tone, in a low register.',
    }),
  },
  {
    id: 'glint-nika-b-call',
    speaker: 'nika',
    ru: 'Пускаю море на их частоте. Беги.',
    de: 'Auf ihrer Frequenz rauscht das Meer. Lauf.',
    en: 'Surf on their channel. Run.',
    ...(forRecording && {
      direction: 'Speaking to an old friend over a radio. Clear diction and a reassuring smile, energetic.',
    }),
  },
  {
    id: 'glint-nika-rest',
    speaker: 'nika',
    ru: 'Обычно на шестой я уже сдаюсь. С тобой получается. Ещё одну остановку?',
    de: 'Sonst gebe ich bei sechs auf. Mit dir geht’s. Noch eine Station?',
    en: 'I usually fold at six. With you I can do this. One more stop?',
    ...(forRecording && {
      direction: 'You have been sitting quietly together. Break the silence with a soft voice.',
    }),
  },
  {
    id: 'glint-nika-rest-call',
    speaker: 'nika',
    ru: 'Пауза в эфире. Уходи сейчас.',
    de: 'Sendepause. Lauf jetzt.',
    en: 'Radio silence. Go now.',
    ...(forRecording && {
      direction: 'Speaking to an old friend over a radio. Clear diction and a reassuring smile, energetic.',
    }),
  },
] as const
