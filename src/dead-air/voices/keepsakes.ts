import { forRecording } from './recording'

export const linesKeepsakes = [
  {
    id: 'token-power',
    speaker: 'guide',
    ru: 'Сначала подай ток на месте, например у моста или клиники. После этого сможешь включать и выключать их из студии.',
    de: 'Schalte zuerst den Strom an der Brücke oder der Klinik ein. Danach kannst du ihn vom Studio aus ein- und ausschalten.',
    en: 'Switch on the power in person first, for example at the bridge or clinic. Then you can switch it on and off from the studio.',
  },
  {
    id: 'token-blue',
    speaker: 'guide',
    ru: 'Голубая веточка хрустит в кармане. Под ней карандашом выведены две звезды.',
    de: 'Der blaue Zweig raschelt in deiner Tasche. Darunter sind zwei Sterne mit Bleistift gezeichnet.',
    en: 'The blue sprig crackles in your pocket. Under it, two stars in pencil.',
    ...(forRecording && {
      spoken: { ru: 'Голубая веточка хрустит в кармане. Под ней карандашом выведены две звёздочки.' },
    }),
  },
  {
    id: 'token-fourth',
    speaker: 'guide',
    ru: 'Четвёртый снимок ещё не проявился. На сером прямоугольнике проступают две чашки.',
    de: 'Das vierte Foto entwickelt sich noch. Auf dem grauen Papier erscheinen zwei Tassen.',
    en: 'A fourth print is developing. Two cups emerge from the grey.',
  },
  {
    id: 'token-table',
    speaker: 'guide',
    ru: 'На столе остались две звезды. Такие же есть в «Соли», на стекле и у стойки для зонтов.',
    de: 'Zwei Sterne sind übrig. Dieselben habe ich im Salz gesehen, an der Scheibe und am Schirmständer.',
    en: 'Two stars remain on the table. I saw the same pair at Salt, on the window and by the umbrella stand.',
    ...(forRecording && {
      spoken: { ru: 'На столе остались две звёздочки. Такие же есть в Соли, на стекле и у стойки для зонтов.' },
    }),
  },
  {
    id: 'token-shots',
    speaker: 'guide',
    ru: 'На первом снимке Кира держит над заливом зонт. На втором зонт один. На третьем — Вера с мокрой головой, смеётся. У края стола голубая веточка тамариска.',
    de: 'Auf dem ersten Bild hält Kira einen Schirm über die Bucht. Auf dem zweiten ist nur der Schirm. Auf dem dritten lacht Vera mit nassem Haar. Am Rand liegt ein blauer Tamariskenzweig.',
    en: 'In the first photo Kira holds an umbrella over the bay. In the second it’s just the umbrella. In the third Vera is laughing, hair soaking wet. A blue sprig of tamarisk lies at the edge.',
  },
  {
    id: 'token-dry',
    speaker: 'guide',
    ru: 'Зонтик высох. В кармане чехла две мандариновые корки.',
    de: 'Der Schirm ist trocken. In der Hülle liegen zwei Mandarinenschalen.',
    en: 'The umbrella’s dry. In its sleeve are two tangerine peels.',
  },
  {
    id: 'token-mandarin',
    speaker: 'guide',
    ru: 'Конверт пахнет мандаринами.',
    de: 'Der Umschlag riecht nach Mandarinen.',
    en: 'The envelope smells of tangerines.',
  },
  {
    id: 'token-route',
    speaker: 'kira',
    ru: 'Я три года вожу пустой конверт. А теперь в нём хоть что-то растёт. У тебя всегда будет лишних пять секунд на моих маршрутах.',
    de: 'Drei Jahre fahre ich einen leeren Umschlag herum. Jetzt wächst etwas darin. Auf meinen Routen hast du ab jetzt fünf Sekunden mehr.',
    en: 'I’ve carried an empty envelope for three years. Now there’s something growing in it. You get five extra seconds on my routes from here on.',
    ...(forRecording && {
      spoken: {
        de: 'Drei Jahre fahre ich einen leeren Umschlag herum. Jetzt wächst etwas darin. Auf meinen Routen hast du ab jetzt fünf Sekunden mehr.',
      },
    }),
  },
  {
    id: 'token-whale',
    speaker: 'guide',
    ru: 'Кораблик снова держится прямо. Соль дорисовала на парусе спящего кита.',
    de: 'Das Schiff steht wieder aufrecht. Sol hat einen schlafenden Wal auf das Segel gezeichnet.',
    en: 'The boat sits upright. Sol drew a sleeping whale on the sail.',
    ...(forRecording && {
      spoken: { ru: 'Кораблик снова держится прямо. Соль нарисовала на парусе спящего кита.' },
    }),
  },
  {
    id: 'token-mast',
    speaker: 'sol',
    ru: 'Мачта держится! Кораблик я оставлю себе. А ты возьми мою рацию. Теперь прилив отнимет у тебя вдвое меньше сил.',
    de: 'Der Mast hält! Das Schiff behalte ich. Nimm du mein Funkgerät. Die Flut kostet dich jetzt nur noch halb so viel Kraft.',
    en: 'The mast holds! I’ll keep the boat. Here, take my radio. Surges will do half as much damage now.',
    ...(forRecording && {
      direction:
        'Her model boat has a mast again. A light, surprised laugh in the first two words. Offer the radio to a friend.',
    }),
  },
  {
    id: 'token-coffee',
    speaker: 'guide',
    ru: 'Один кофе холодный, второй ещё дымится. На стекле две звезды. Кораблик из билета №07 лёг на бок. Соль ищет ему мачту.',
    de: 'Ein Kaffee ist kalt, der andere dampft noch. Zwei Sterne am Fenster. Das Papierschiff aus Fahrkarte 07 liegt auf der Seite. Sol sucht einen Mast.',
    en: 'One coffee’s cold. The other still steams. Two stars on the window. A boat folded from ticket 07 lies on its side. Sol’s looking for a mast.',
    ...(forRecording && {
      spoken: {
        ru: 'Один кофе холодный, второй ещё дымится. На стекле две звезды. Кораблик из билета номер ноль семь лёг на бок. Соль ищет ему мачту.',
        de: 'Ein Kaffee ist kalt, der andere dampft noch. Zwei Sterne am Fenster. Das Papierschiff aus Fahrkarte null sieben liegt auf der Seite. Sol sucht einen Mast.',
        en: 'One coffee’s cold. The other still steams. Two stars on the window. A boat folded from ticket oh seven lies on its side. Sol’s looking for a mast.',
      },
    }),
  },
  {
    id: 'token-stars',
    speaker: 'guide',
    ru: 'На сухой стороне зонта две звезды, на мокрой конверт.',
    de: 'Auf der trockenen Seite des Schirms stehen zwei Sterne. An der nassen hängt ein Brief.',
    en: 'Two stars on the dry side of the umbrella. An envelope on the wet side.',
    ...(forRecording && {
      spoken: { ru: 'На сухой стороне зонта две звёздочки, на мокрой конверт.' },
    }),
  },
  {
    id: 'token-letter',
    speaker: 'vera',
    ru: 'Кира, если найдёшь снимки, пришли кусочек того лета. В.',
    de: 'Kira, falls du die Fotos findest, schick mir ein Stück von diesem Sommer. V.',
    en: 'Kira, if you find the photos, send a piece of that summer. V.',
    ...(forRecording && {
      direction: 'Remember writing a postcard to a friend. Playful, gentle, then sign with an initial.',
      spoken: {
        ru: 'Кира, если найдёшь снимки, пришли кусочек того лета. Вэ.',
        de: 'Kira, falls du die Fotos findest, schick mir ein Stück von diesem Sommer. Deine Vera.',
        en: 'Kira, if you find the photos, send a piece of this summer. V.',
      },
    }),
  },
  {
    id: 'switch-power',
    speaker: 'guide',
    ru: 'Выключи питание в одном месте, чтобы отдать батарею другому. Свободных батарей —',
    de: 'Schalte einen Ort aus und gib die Zelle einem anderen. Freie Zellen —',
    en: 'Switch off one site to free a battery for another. Spare batteries —',
    ...(forRecording && {
      spoken: {
        ru: 'Выключи питание в одном месте, чтобы отдать батарею другому. Свободных батарей…',
        de: 'Schalte einen Ort aus und gib die Zelle einem anderen. Freie Zellen…',
        en: 'Switch off one site to free a battery for another. Spare batteries…',
      },
    }),
  },
  {
    id: 'prop-projector',
    speaker: 'guide',
    ru: 'Кинопроектор',
    de: 'Filmprojektor',
    en: 'Film projector',
    ...(forRecording && {
      spoken: { ru: 'Кинопроектор.', de: 'Filmprojektor.', en: 'Film projector.' },
    }),
  },
  {
    id: 'prop-film',
    speaker: 'guide',
    ru: 'Коробка с плёнкой',
    de: 'Filmdose',
    en: 'Film can',
    ...(forRecording && {
      spoken: { de: 'Die Filmdose.', ru: 'Коробка с плёнкой.', en: 'Film can.' },
    }),
  },
  {
    id: 'prop-seat',
    speaker: 'guide',
    ru: 'Кресло B14',
    de: 'Sitz B14',
    en: 'Seat B14',
    ...(forRecording && {
      spoken: {
        ru: 'Кресло би четырнадцать.',
        de: 'Ein Sitzplatz, Reihe Be, Nummer vierzehn.',
        en: 'Seat B fourteen.',
      },
    }),
  },
  {
    id: 'prop-booth',
    speaker: 'guide',
    ru: 'Телефон киномеханика',
    de: 'Vorführtelefon',
    en: 'Projectionist’s phone',
    ...(forRecording && {
      spoken: { ru: 'Вот телефон киномеханика.', de: 'Das Telefon beim Filmvorführer.', en: 'Projectionist’s phone.' },
    }),
  },
  {
    id: 'prop-starter',
    speaker: 'guide',
    ru: 'Пусковой блок',
    de: 'Starterbatterie',
    en: 'Starter pack',
    ...(forRecording && {
      spoken: { de: 'Die Batterie für den Anlasser.', ru: 'Пусковой блок.', en: 'Starter pack.' },
    }),
  },
  {
    id: 'prop-helmet',
    speaker: 'guide',
    ru: 'Шлем Веги',
    de: 'Vegas Helm',
    en: 'Vega’s helmet',
    ...(forRecording && {
      spoken: { de: 'Der Helm von Vega.', en: 'Vayga’s helmet.', ru: 'Шлем Веги.' },
    }),
  },
  {
    id: 'prop-waybill',
    speaker: 'guide',
    ru: 'Путевой лист',
    de: 'Fahrtenbuch',
    en: 'Driver’s log',
    ...(forRecording && {
      spoken: { de: 'Das Fahrtenbuch.', ru: 'Путевой лист.', en: 'Driver’s log.' },
    }),
  },
  {
    id: 'prop-dispatch',
    speaker: 'guide',
    ru: 'Телефон диспетчера',
    de: 'Leitstellentelefon',
    en: 'Dispatch phone',
    ...(forRecording && {
      spoken: { ru: 'Телефон диспетчера.', de: 'Leitstellentelefon.', en: 'Dispatch phone.' },
    }),
  },
  {
    id: 'prop-tape',
    speaker: 'guide',
    ru: 'Кассета под лампой',
    de: 'Kassette unter der Lampe',
    en: 'Tape under the lamp',
    ...(forRecording && {
      spoken: { ru: 'Кассета под лампой.', de: 'Kassette unter der Lampe.', en: 'Tape under the lamp.' },
    }),
  },
  {
    id: 'prop-receipt',
    speaker: 'guide',
    ru: 'Чек со штампом',
    de: 'Bon mit Stempel',
    en: 'Stamped receipt',
    ...(forRecording && {
      spoken: { ru: 'На чэке штамп.', de: 'Der Kassenbeleg mit Stempel.', en: 'Stamped receipt.' },
    }),
  },
  {
    id: 'prop-power',
    speaker: 'guide',
    ru: 'План электросети',
    de: 'Stromnetz',
    en: 'Power grid',
    ...(forRecording && {
      spoken: { ru: 'Схема электросети.', de: 'Das Stromnetz.', en: 'Power grid.' },
    }),
  },
  {
    id: 'prop-pictures',
    speaker: 'guide',
    ru: 'Три снимка',
    de: 'Drei Fotos',
    en: 'Three photos',
    ...(forRecording && {
      spoken: { ru: 'Три снимка.', de: 'Drei Fotos.', en: 'Three photos.' },
    }),
  },
  {
    id: 'prop-boat',
    speaker: 'guide',
    ru: 'Бумажный кораблик',
    de: 'Papierschiff',
    en: 'Paper boat',
    ...(forRecording && {
      spoken: { de: 'Das kleine Papierschiff.', ru: 'Бумажный кораблик.', en: 'Paper boat.' },
    }),
  },
  {
    id: 'prop-letter',
    speaker: 'guide',
    ru: 'Незапечатанный конверт',
    de: 'Offener Umschlag',
    en: 'Unsealed envelope',
    ...(forRecording && {
      spoken: { de: 'Ein offener Umschlag.', ru: 'Незапечатанный конверт.', en: 'Unsealed envelope.' },
    }),
  },
  {
    id: 'traces-salt',
    speaker: 'guide',
    ru: 'На соли проступили две цепочки следов. Море ещё не добралось до них.',
    de: 'Zwei Spuren im Salz. Das Meer hat sie noch nicht erreicht.',
    en: 'Two trails of footprints in the salt. The tide hasn’t reached them yet.',
  },
  {
    id: 'traces-tyres',
    speaker: 'guide',
    ru: 'За стартовой чертой отпечатались чужие шины. Здесь уже гоняют.',
    de: 'Hinter der Startlinie sind frische Reifenspuren. Hier fährt schon jemand.',
    en: 'Fresh tyre tracks beyond the starting line. Someone’s been racing here.',
  },
  {
    id: 'traces-ticket',
    speaker: 'guide',
    ru: 'На билете два ряда дырочек. Если посмотреть на свет, они ложатся в ноты.',
    de: 'Zwei Lochreihen im Fahrschein. Gegen das Licht sehen sie aus wie Noten.',
    en: 'Two rows of holes in the ticket. Against the light they look like notes.',
  },
  {
    id: 'traces-bell',
    speaker: 'guide',
    ru: 'Звонок у входа. На ручке, как и в автобусе, блестит латунь.',
    de: 'Eine Klingel am Eingang. Der Messinggriff glänzt wie früher im Bus.',
    en: 'A doorbell. The brass handle shines like it used to on the bus.',
  },
  {
    id: 'traces-steps',
    speaker: 'guide',
    ru: 'Две дорожки шагов на письме. В конце одна туфля наступает на другую.',
    de: 'Zwei Spuren auf dem Brief. Am Ende tritt ein Schuh auf den anderen.',
    en: 'Two trails of steps on the letter. The last one lands on the other shoe.',
    ...(forRecording && {
      spoken: { ru: 'Две дорожки шагов на письме. В конце одна туфля наступает на другую.' },
    }),
  },
  {
    id: 'traces-poster',
    speaker: 'guide',
    ru: 'Под афишей пахнет мандаринами. Кто-то уже купил билет.',
    de: 'Unter dem Plakat duftet es nach Mandarinen. Die erste Karte ist verkauft.',
    en: 'The poster smells of tangerines. Someone’s already paid to get in.',
  },
  {
    id: 'traces-lamp',
    speaker: 'guide',
    ru: 'Два блика против течения. На том берегу всё ещё дежурят.',
    de: 'Zwei Lichtpunkte gegen die Strömung. Drüben hält noch jemand Wache.',
    en: 'Two sparks against the current. Someone’s still on watch across the water.',
  },
  {
    id: 'traces-beacon',
    speaker: 'guide',
    ru: 'В фонаре свежий фитиль. До рассвета хватит.',
    de: 'Ein neuer Docht in der Laterne. Er reicht bis zum Morgen.',
    en: 'A fresh wick in the lantern. It’ll last until dawn.',
    ...(forRecording && {
      spoken: { ru: 'Фитиль в этом фонаре совсем новый. До рассвета хватит.' },
    }),
  },
  {
    id: 'traces-seat',
    speaker: 'guide',
    ru: 'Сиденье тёплое. Цепи поскрипывают в такт.',
    de: 'Der Sitz ist warm. Die Ketten knarren im Takt.',
    en: 'The seat’s warm. The chains creak in time.',
  },
  {
    id: 'traces-rock',
    speaker: 'guide',
    ru: 'На камне две колеи. Прямо до двора, с одной царапиной на углу.',
    de: 'Zwei Spuren bis in den Hof. Nur ein Kratzer an der Ecke.',
    en: 'Two wheel tracks all the way to the yard. Just one scrape at the corner.',
  },
  {
    id: 'traces-pulse',
    speaker: 'guide',
    ru: 'Вода дрожит в такт пульсу. Если замереть, слышен второй удар.',
    de: 'Das Wasser pulsiert. Wer stillhält, hört einen zweiten Schlag.',
    en: 'The water pulses. Hold still and there’s a second heartbeat.',
    ...(forRecording && {
      spoken: { ru: 'В такт пульсу дрожит вода. Если замереть, слышен второй удар.' },
    }),
  },
  {
    id: 'traces-tape',
    speaker: 'guide',
    ru: 'На перилах кассета. Сторона Б. Стрелка нарисована в обратную сторону.',
    de: 'Eine Kassette am Geländer. Seite B. Der Pfeil zeigt rückwärts.',
    en: 'A tape on the railing. Side B. The arrow points backwards.',
  },
  {
    id: 'traces-call',
    speaker: 'guide',
    ru: 'Позвать',
    de: 'Herbeirufen',
    en: 'Call over',
    ...(forRecording && {
      spoken: { de: 'Ruf sie herbei.', ru: 'Позвать.', en: 'Call over.' },
    }),
  },
] as const
