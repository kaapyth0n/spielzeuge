import { forRecording } from './recording'

export const linesCinema = [
  {
    id: 'seat-open',
    speaker: 'guide',
    ru: 'B14 · линия открыта',
    de: 'B14 · Leitung steht',
    en: 'B14 · line open',
    ...(forRecording && {
      spoken: {
        ru: 'би четырнадцать · линия открыта.',
        de: 'Die Leitung zu Platz Be vierzehn steht.',
        en: 'B fourteen · line open.',
      },
    }),
  },
  {
    id: 'seat-garage',
    speaker: 'guide',
    ru: 'Бокс Веги · путевой лист',
    de: 'Vegas Garage · Fahrtenbuch',
    en: 'Vega’s garage · driver’s log',
    ...(forRecording && {
      spoken: {
        de: 'Das Fahrtenbuch in der Garage von Vega.',
        ru: 'Бокс Веги · путевой лист.',
        en: 'Vega’s garage · driver’s log.',
      },
    }),
  },
  {
    id: 'seat-cinema',
    speaker: 'guide',
    ru: 'Кино · кресло B14',
    de: 'Kino · Sitz B14',
    en: 'Cinema · seat B14',
    ...(forRecording && {
      spoken: {
        ru: 'Кино · кресло би четырнадцать.',
        de: 'Im Kino auf Platz Be vierzehn.',
        en: 'Cinema · seat B fourteen.',
      },
    }),
  },
  {
    id: 'seat-taxi',
    speaker: 'marta',
    ru: '«Говорит Марта. Узнала себя на экране. За мной пришлют красное такси. Скажите брату, я еду».',
    de: '„Hier ist Marta. Ich habe mich auf der Leinwand erkannt. Ein rotes Taxi soll mich abholen. Sagt meinem Bruder, ich komme.“',
    en: '“Marta here. I saw my face on the screen. They’re sending a red cab for me. Tell my brother I’m coming.”',
    ...(forRecording && {
      spoken: {
        de: 'Hier ist Marta. Ich habe mich auf der Leinwand erkannt. Ein rotes Taxi soll mich abholen. Sagt meinem Bruder, ich komme.',
        en: 'Marta calling. I saw my face on the screen. A red taxi is on its way to pick me up. Tell my brother I’m coming.',
      },
    }),
  },
  {
    id: 'seat-film',
    speaker: 'marta',
    ru: '«Тут Марта. На плёнке папа гудит с парома. А в трубке кто-то повторяет его гудок на старом купе. Только мой брат так умеет».',
    de: '„Hier ist Marta. Im Film hupt Papa von der Fähre. Am anderen Ende antwortet jemand im alten Coupé mit demselben Ton. Das kann nur mein Bruder.“',
    en: '“Marta here. Dad sounds the ferry horn on the film. Someone on the other end plays it right back on the old coupe. Only my brother can do that.”',
    ...(forRecording && {
      spoken: {
        ru: 'Тут Марта. На плёнке папа гудит с парома. А в трубке кто-то повторяет его гудок на старом купэ. Только мой брат так умеет.',
        de: 'Hier ist Marta. Im Film hupt Papa von der Fähre und am anderen Ende antwortet ein altes Coupé mit demselben Ton. Das kann nur mein Bruder.',
      },
    }),
  },
  {
    id: 'seat-portrait',
    speaker: 'marta',
    ru: '«Я Марта. Видела свой портрет. Наконец смогла зарядить телефон. Можно я сама позвоню брату? Спасибо, что оставили линию свободной».',
    de: '„Ich bin Marta. Ich habe mein Bild gesehen. Endlich konnte ich mein Telefon laden. Darf ich meinen Bruder selbst anrufen? Danke, dass ihr die Leitung freihaltet.“',
    en: '“I’m Marta. Saw my picture. Finally got my phone charged. Can I call my brother myself? Thanks for keeping the line open.”',
    ...(forRecording && {
      spoken: {
        ru: '«Я Марта. Видела свой портрет. Наконец смогла зарядить телефон. Можно я сама позвонЮ брату? Спасибо, что оставили линию свободной».',
      },
    }),
  },
  {
    id: 'seat-ferry',
    speaker: 'marta',
    ru: '«Это Марта. Смотрю на паром в кино. В трубке поют мои соседи. Все собрались у зарядной станции. Брат, слышишь нас?»',
    de: '„Hier ist Marta. Ich sehe die Fähre im Kino. Am anderen Ende singen die Nachbarn mit. Alle sind an der Ladestation. Hörst du uns, Bruder?“',
    en: '“It’s Marta. I can see the ferry on the screen. Half the block’s at the charging station, singing down the line. Can you hear us, brother?”',
    ...(forRecording && {
      spoken: {
        ru: 'Это Марта. Смотрю в кино на борт парома. В трубке поют мои соседи. Все собрались у зарядной станции. Брат, слышишь нас?',
      },
    }),
  },
  {
    id: 'seat-wire',
    speaker: 'guide',
    ru: 'Одна жила идёт в бокс, другая в кино. В цепи тишина. Нужно запустить пусковой блок и кинопроектор.',
    de: 'Eine Ader führt in die Garage, die andere ins Kino. Stille. Starte die Batterie und den Filmprojektor.',
    en: 'One wire runs to the garage, one to the cinema. Silence. Start both the battery pack and the projector.',
    ...(forRecording && {
      spoken: {
        ru: 'Один провод идёт в бокс, а другой в кино. В цепи тишина. Нужно запустить пусковой блок и кинопроектор.',
      },
    }),
  },
  {
    id: 'seat-tone',
    speaker: 'guide',
    ru: 'Гудок. На трубке буквы B14. Половина номера на путевом листе в боксе, вторая на кресле в кино.',
    de: 'Ein Freizeichen. B14 steht auf dem Hörer. Ein Teil der Nummer steht im Fahrtenbuch der Garage, der Rest auf dem Sitz im Kino.',
    en: 'A dial tone. B14 on the handset. Part of the number is on the driver’s log in the garage, the rest on the seat at the cinema.',
    ...(forRecording && {
      spoken: {
        ru: 'Гудок. На трубке буквы би четырнадцать. Половина номера на путевом листе в боксе, вторая на кресле в кино.',
        de: 'Du hörst ein Freizeichen. Auf dem Hörer steht Be vierzehn. Ein Teil der Nummer steht im Fahrtenbuch der Garage, der Rest auf dem Sitz im Kino.',
        en: 'A dial tone. B fourteen on the handset. Part of the number is on the driver’s log in the garage, the rest on the seat at the cinema.',
      },
    }),
  },
  {
    id: 'seat-retry',
    speaker: 'guide',
    ru: 'Срыв. Попробуй снова. Совмести обрывки 4_7 и _1_ по краям.',
    de: 'Abgebrochen. Lege 4_7 und _1_ übereinander. Versuche es noch mal.',
    en: 'The line drops. Line up the scraps 4_7 and _1_ and try again.',
    ...(forRecording && {
      spoken: {
        ru: 'Связь прервалась. Попробуй снова. Совмести обрывки по краям. На одном четыре и семь, на другом единица в середине.',
        de: 'Abgebrochen. Lege die Zettel übereinander. Vier und sieben außen, eins in der Mitte. Versuch es noch mal.',
        en: 'The line drops. Line up the scraps. Four and seven on the edges, one in the middle. Try again.',
      },
    }),
  },
  {
    id: 'seat-payment',
    speaker: 'guide',
    ru: 'Проба. Плата за неделю вперёд. Если дать ток на мотор, для раций заряда не останется.',
    de: 'Testlauf. Eine Woche im Voraus bezahlt. Wenn der Motor läuft, bleibt kein Strom für die Funkgeräte.',
    en: 'Test run. A week’s fare up front. Start the engine and there’s nothing left for the radios.',
    ...(forRecording && {
      spoken: { ru: 'Проверка цепи. Плата за неделю вперёд. Если дать ток на мотор, для раций заряда не останется.' },
    }),
  },
  {
    id: 'seat-sockets',
    speaker: 'guide',
    ru: 'Проба. Все 24 гнезда работают. В порту можно подключить ещё одно реле. Такси останется в боксе.',
    de: 'Testlauf. Alle 24 Buchsen laufen. Im Hafen reicht der Strom für ein weiteres Relais. Das Taxi bleibt hier.',
    en: 'Test run. All 24 sockets work. Enough for one more relay in the port. The cab stays here.',
    ...(forRecording && {
      spoken: {
        ru: 'Проверка цепи. Все двадцать четыре гнездА работают. В порту можно подключить ещё одно рэлэ. Такси останется в боксе.',
        de: 'Testlauf. Alle vierundzwanzig Buchsen laufen. Im Hafen reicht der Strom für ein weiteres Relais. Das Taxi bleibt hier.',
        en: 'Test run. All twenty-four sockets work. Enough for one more relay in the port. The cab stays here.',
      },
    }),
  },
  {
    id: 'seat-deck',
    speaker: 'guide',
    ru: 'Пробный кадр. Палуба забита людьми. Гром машет им с причала. За сеанс с билетами дадут 240 ₡ и 120 XP.',
    de: 'Testbild. Grom winkt den Passagieren vom Kai aus zu. Die Vorstellung bringt 240 ₡ und 120 XP.',
    en: 'Test frame. Grom waves from the pier at a packed deck. A ticketed show pays 240 ₡ and 120 XP.',
    ...(forRecording && {
      spoken: {
        ru: 'Пробный кадр. На палубе полно людей. Гром машет им с причала. За сеанс с билетами дадут двести сорок кредитов и сто двадцать очков опыта.',
        de: 'Testbild. Grom winkt den Passagieren vom Kai aus zu. Die Vorstellung bringt zweihundertvierzig Credits und hundertzwanzig Erfahrungspunkte.',
        en: 'Test frame. Grom waves from the pier at a packed deck. A ticketed show pays two hundred and forty credits and one hundred and twenty experience points.',
      },
    }),
  },
  {
    id: 'seat-frame',
    speaker: 'guide',
    ru: 'Пробный кадр. Марта смотрит на вход. Гром просит пустить всех бесплатно. Может, кто-то её узнает.',
    de: 'Testbild. Marta schaut zum Eingang. Grom bittet um freien Eintritt für alle. Vielleicht erkennt sie jemand.',
    en: 'Test frame. Marta’s looking at the door. Grom asks to let everyone in free. Maybe someone will recognise her.',
  },
  {
    id: 'seat-driver',
    speaker: 'guide',
    ru: '«Последняя подача. Кино. Марта, ряд B, место 14. Тел. 4_7». Середина промокла. На обороте оттиск подлокотника.',
    de: '„Letzte Fahrt. Kino. Marta, Reihe B, Platz 14. Tel. 4_7.“ Die Mitte ist verwaschen. Hinten der Abdruck einer Armlehne.',
    en: '“Last pickup. Cinema. Marta, row B, seat 14. Phone 4_7.” Water took the middle digit. The back bears the imprint of an armrest.',
    ...(forRecording && {
      spoken: {
        ru: '«Последняя подача. Кино. Марта, ряд би, место четырнадцать. Телефон — четыре, пробел, семь». Середина промокла. На обороте оттиск подлокотника.',
        de: 'Die letzte Fahrt ging zum Kino. Marta, Reihe Be, Platz vierzehn. Die Telefonnummer ist vier, Lücke, sieben. Die mittlere Zahl ist verwaschen und hinten ist der Abdruck einer Armlehne.',
        en: 'Last pickup at the cinema. Marta, in the second row, seat B fourteen. Phone number four, blank, seven. Water took the middle digit. The back bears the imprint of an armrest.',
      },
    }),
  },
  {
    id: 'seat-note',
    speaker: 'guide',
    ru: 'На кресле записка. «Марта, я в боксе Веги, оставил номер в путевом листе. Вторую цифру продублировал здесь. _1_».',
    de: 'Auf dem Sitz ein Zettel. „Marta, ich bin in Vegas Garage. Meine Nummer steht im Fahrtenbuch. Hier noch mal die zweite Ziffer. _1_.“',
    en: 'A note on the seat. “Marta, I’m in Vega’s garage. I left my number in the driver’s log. Here’s the second digit again. _1_.”',
    ...(forRecording && {
      spoken: {
        ru: 'На кресле записка. «Марта, я в боксе Веги, оставил номер в путевом листе. Вторую цифру продублировал здесь. единица».',
        de: 'Auf dem Sitz liegt ein Zettel. Marta, ich bin in Vegas Garage. Meine Nummer steht im Fahrtenbuch und die zweite Ziffer ist eine Eins.',
        en: 'A note on the seat. “Marta, I’m in Vega’s garage. I left my number in the driver’s log. Here’s the second digit again. one.”',
      },
    }),
  },
  {
    id: 'seat-keys',
    speaker: 'ruslan',
    ru: 'Твой отец оставил мне ключи от бокса. Говорит, если Вега вернётся, пусть хоть раз выберет маршрут сама.',
    de: 'Dein Vater gab mir die Garagenschlüssel. Wenn Vega zurückkommt, hat er gesagt, soll sie einmal selbst die Strecke wählen.',
    en: 'Your dad left me the shop keys. Said if Vega comes back, let her pick the route for once.',
    ...(forRecording && {
      direction: 'Confiding something important, a little smile in the voice. Emphasise the very end.',
      spoken: {
        ru: 'Твой отец оставил мне ключИ от бокса. Говорит, если Вега вернётся, пусть хоть раз выберет маршрут сама.',
      },
    }),
  },
  {
    id: 'seat-father',
    speaker: 'vega',
    ru: 'Папа учил меня на соляном озере. Всю дорогу до дома я спала. Просыпалась, когда на поворотах он придерживал меня за плечо.',
    de: 'Papa hat mir das Fahren auf dem Salzsee beigebracht. Auf dem Heimweg schlief ich. In jeder Kurve wachte ich auf, wenn er meine Schulter hielt.',
    en: 'Dad taught me on a salt flat. I slept the whole way home. Woke up at every turn when he steadied my shoulder.',
    ...(forRecording && {
      direction: 'Remembering being driven home as a child. A warm intimate voice.',
      spoken: {
        en: 'Dad taught me on a salt flat. I slept the whole way home. Woke at every turn when he steadied my shoulder.',
      },
    }),
  },
  {
    id: 'seat-laugh',
    speaker: 'vega',
    ru: 'Брат Марты смеялся, пока не села рация. Давно здесь не смеялись.',
    de: 'Martas Bruder hat gelacht, bis das Funkgerät leer war. Das gab es hier lange nicht mehr.',
    en: 'Marta’s brother laughed until his radio ran dry. It’s been so long since anyone laughed in this garage.',
  },
  {
    id: 'seat-engine',
    speaker: 'vega',
    ru: 'Мотор держит обороты. Рации отвезём в депо. В путевом листе ещё одна поездка. Кино, место B14.',
    de: 'Der Motor läuft rund. Die Funkgeräte laden wir im Depot. Im Fahrtenbuch steht noch eine Fahrt. Kino, Platz B14.',
    en: 'Engine’s holding steady. We’ll charge the radios at the depot. One pickup left in the driver’s log. Cinema, seat B14.',
    ...(forRecording && {
      spoken: {
        ru: 'Мотор держит обороты. Рации отвезём в депо. В путевом листе ещё одна поездка. Кино, место би четырнадцать.',
        de: 'Der Motor läuft rund. Die Funkgeräte laden wir im Depot. Im Fahrtenbuch steht noch eine Fahrt. Kino, Platz Be vierzehn.',
        en: 'Engine’s holding steady. We’ll charge the radios at the depot. One pickup left in the driver’s log. Cinema, seat B fourteen.',
      },
    }),
  },
  {
    id: 'seat-choir',
    speaker: 'vega',
    ru: 'Слышишь? У каждой рации свой писк, когда заряд полный. Теперь у бокса целый хор. Посмотри путевой лист на столе.',
    de: 'Hörst du das? Jedes Funkgerät piept anders, wenn es voll ist. Ein ganzer Chor. Schau ins Fahrtenbuch am Tisch.',
    en: 'Hear that? Each radio chirps a different note when it’s full. A whole choir. Check the driver’s log on the desk.',
    ...(forRecording && {
      spoken: {
        de: 'Hörst du das? Jedes Funkgerät piept anders, wenn es voll ist. Ein ganzer Chor. Schau ins Fahrtenbuch am Tisch.',
      },
    }),
  },
  {
    id: 'seat-flood',
    speaker: 'ruslan',
    ru: 'Вега, твоё купе пережило наводнение. Ключ у твоего шлема. Запусти мотор или отдай ток на зарядку раций.',
    de: 'Vega, dein Coupé hat die Flut überstanden. Dein Schlüssel liegt am Helm. Starte den Motor oder lade die Funkgeräte.',
    en: 'Vega, your coupe survived the flood. Your key’s beside your helmet. Start her up or use the power to charge the radios.',
    ...(forRecording && {
      spoken: {
        ru: 'Вега, твоё купэ пережило наводнение. Ключ у твоего шлема. Запусти мотор или отдай ток на зарядку раций.',
      },
    }),
  },
  {
    id: 'seat-coupe',
    speaker: 'vega',
    ru: 'В порту осталось одно купе на ходу. И один заряд. На мотор или на рации для всего квартала. Найди ключ рядом с моим шлемом.',
    de: 'Ein einziges Coupé fährt noch. Eine Ladung für den Motor oder die Funkgeräte im Viertel. Der Schlüssel liegt neben meinem Helm.',
    en: 'One running coupe left in the port. One charge for its engine or the whole block’s radios. Look by my helmet for the key.',
    ...(forRecording && {
      spoken: {
        ru: 'В порту осталось одно купэ на ходу. И один заряд. На мотор или на рации для всего квартала. Найди ключ рядом с моим шлемом.',
      },
    }),
  },
  {
    id: 'seat-salt',
    speaker: 'guide',
    ru: 'На латунном ключе соль. Его паз точно совпадает с замком на жёлтом пусковом блоке.',
    de: 'Salz am Messingschlüssel. Er passt ins Schloss an der gelben Starterbatterie.',
    en: 'Salt on the brass key. It fits the switch on the yellow starter pack.',
    ...(forRecording && {
      spoken: { ru: 'На латунном ключе соль. Его паз точно совпадает с замком на жёлтом пусковом блоке.' },
    }),
  },
  {
    id: 'seat-visor',
    speaker: 'guide',
    ru: 'Вега нацарапала на визоре линию горизонта. Если смотреть вдоль неё, в окне снова видно соляное озеро.',
    de: 'Vega hat den Horizont ins Visier geritzt. Schaut man daran entlang, sieht man durchs Fenster wieder den Salzsee.',
    en: 'Vega scratched a horizon into her visor. Look along the line and you can see the salt flat through the window again.',
    ...(forRecording && {
      spoken: {
        ru: 'Вега нацарапала на визоре линию горизонта. Если смотреть вдоль неё, в окне снова появляется соляное озеро.',
      },
    }),
  },
  {
    id: 'seat-missing',
    speaker: 'guide',
    ru: 'Нет ключа. В стекле прибора отражается шлем на верстаке.',
    de: 'Der Schlüssel fehlt. Im Glas spiegelt sich der Helm auf der Werkbank.',
    en: 'No key. The helmet on the workbench is reflected in the gauge.',
  },
  {
    id: 'seat-charge',
    speaker: 'guide',
    ru: 'Сначала проверь обе цепи. Затем дай ток на мотор или на зарядку раций. Пуск можно сделать только один раз.',
    de: 'Teste beide Stromkreise. Dann wähle den Motor oder die Ladestation. Nur ein Start ist möglich.',
    en: 'Test both circuits. Then power the motor or the radio chargers. You get one start.',
  },
  {
    id: 'seat-advance',
    speaker: 'guide',
    ru: 'Мотор схватывает с третьего раза. Водитель уже повесил на крышу огонёк такси. На сиденье конверт с предоплатой за первую неделю.',
    de: 'Beim dritten Versuch springt der Motor an. Das Taxilicht sitzt auf dem Dach. Auf dem Sitz liegt der Vorschuss für die erste Woche.',
    en: 'The engine catches on the third try. A cab light sits on the roof. An envelope on the seat holds the first week’s fare in advance.',
  },
  {
    id: 'seat-lamps',
    speaker: 'guide',
    ru: 'Двигатель купе молчит. Вдоль стены одна за другой загораются лампочки. В сети порта появилась ещё одна батарея.',
    de: 'Der Wagen bleibt still. Eine Lampe nach der anderen leuchtet auf. Das Hafennetz hat jetzt eine Zelle mehr.',
    en: 'The coupe stays quiet. Lamps blink on one by one along the wall. The port grid has one extra cell.',
    ...(forRecording && {
      spoken: {
        ru: 'Двигатель купэ молчит. Вдоль стены одна за другой загораются лампочки. В сети порта появилась ещё одна батарея.',
        en: 'The car stays quiet. Lamps blink on one by one along the wall. The port grid has one extra cell.',
      },
    }),
  },
  {
    id: 'seat-hand',
    speaker: 'grom',
    ru: 'С тех пор как я заварил шлюз, пальцы живут своей жизнью. Когда в зале темно, никто не видит, как я промахиваюсь мимо кнопки.',
    de: 'Seit ich die Schleuse zugeschweißt habe, zittern meine Finger. Im dunklen Saal sieht keiner, wie oft ich den Knopf verfehle.',
    en: 'My fingers have had a mind of their own since I welded the lock shut. In the dark nobody sees me miss the button.',
    ...(forRecording && {
      direction: 'Admit something you have never told anyone. Quiet and quite matter of fact.',
      spoken: {
        de: 'Seit ich die Schleuse zugeschweißt habe, zittern meine Finger. Im dunklen Saal sieht keiner, wie oft ich den Knopf verfehle.',
      },
    }),
  },
  {
    id: 'seat-reserved',
    speaker: 'grom',
    ru: 'Марта попросила не продавать билет на B14. Сказала, в следующий раз они придут вдвоём.',
    de: 'Marta will, dass ich B14 freihalte. Nächstes Mal kommen sie zu zweit.',
    en: 'Marta asked me to save B14. Said next time there’ll be two of them.',
    ...(forRecording && {
      direction: 'A gentle smile in your voice, thinking of two loved ones reunited.',
      spoken: {
        ru: 'Марта попросила не продавать билет на би четырнадцать. Сказала, в следующий раз они придут вдвоём.',
        de: 'Für Marta soll ich Platz Be vierzehn freihalten. Nächstes Mal kommen sie zu zweit.',
        en: 'Marta asked me to save B fourteen. Said next time there’ll be two of them.',
      },
    }),
  },
  {
    id: 'seat-faces',
    speaker: 'grom',
    ru: 'Люди подходят к экрану, касаются лиц. А вот кто сидел в B14, никто не помнит.',
    de: 'Die Leute berühren die Gesichter auf der Leinwand. Aber wer auf B14 saß, weiß keiner mehr.',
    en: 'People come up and touch the faces on the screen. Nobody remembers who sat in B14.',
    ...(forRecording && {
      spoken: {
        ru: 'Люди подходят к экрану, касаются лиц. А вот кто сидел в би четырнадцать, никто не помнит.',
        de: 'Die Leute berühren die Gesichter auf der Leinwand. Aber wer auf Be vierzehn saß, weiß keiner.',
        en: 'People come up and touch the faces on the screen. Nobody remembers who sat in B fourteen.',
      },
    }),
  },
  {
    id: 'seat-moustache',
    speaker: 'grom',
    ru: 'Сначала смеются над моими усами. Как только в кадр входит паром, встают все. Даже парень, который спал в B14.',
    de: 'Erst lachen sie über meinen Schnurrbart. Sobald die Fähre erscheint, stehen alle auf. Selbst der Typ, der auf B14 schlief.',
    en: 'First they laugh at my moustache. When the ferry comes into frame everyone stands. Even the guy who was asleep in B14.',
    ...(forRecording && {
      spoken: {
        ru: 'Сначала смеются над моими усами. Как только в кадре появляется борт парома, весь зал встаёт. Даже тот парень, который спал на месте би четырнадцать.',
        de: 'Erst lachen sie über meinen Schnurrbart. Sobald die Fähre erscheint, stehen alle auf. Selbst der Typ, der auf Be vierzehn schlief.',
        en: 'They laugh at my moustache first. When the ferry comes into frame, everyone stands. Even the guy who was asleep in seat B fourteen.',
      },
    }),
  },
  {
    id: 'seat-lamp',
    speaker: 'grom',
    ru: 'В коробке с плёнкой сухая лампа. Выдержит один сеанс. Покажем лица пропавших или последнюю хронику до прилива?',
    de: 'In der Filmdose liegt eine trockene Lampe. Sie hält eine Vorstellung. Zeigen wir die Vermissten oder den letzten Film vor der Flut?',
    en: 'One dry bulb in the film can. It’ll last one show. Do we put up missing faces or the last newsreel before the flood?',
    ...(forRecording && {
      spoken: {
        de: 'In der Filmdose liegt eine trockene Lampe. Sie hält eine Vorstellung lang. Zeigen wir die Vermissten oder den letzten Film vor der Flut?',
        en: 'One dry bulb in the film can. It will last for one show. Do we put up the missing faces or the last newsreel before the flood?',
      },
    }),
  },
  {
    id: 'seat-sleeve',
    speaker: 'guide',
    ru: 'Сухая лампа в рукаве старой рубашки. Проектор стоит в проходе с другой стороны зала.',
    de: 'Eine trockene Lampe in einem alten Hemdsärmel. Der Projektor steht am Gang auf der anderen Seite.',
    en: 'A dry bulb wrapped in a shirtsleeve. The projector’s in the aisle on the other side.',
    ...(forRecording && {
      spoken: { ru: 'Сухая лампа в рукаве старой рубашки. Проектор находится в проходе с другой стороны зала.' },
    }),
  },
  {
    id: 'seat-reels',
    speaker: 'guide',
    ru: 'На одной катушке портреты для поиска. На второй Гром провожает в рейс паром. Внизу коробки песок.',
    de: 'Eine Rolle mit Suchbildern. Auf der zweiten winkt Grom der Fähre nach. Unten in der Dose liegt Sand.',
    en: 'One reel of missing portraits. On the other, Grom waves a ferry off. Sand at the bottom of the can.',
    ...(forRecording && {
      spoken: {
        ru: 'На одной катушке портреты для поиска. На второй Гром провожает людей на борт парома. На дне коробки песок.',
      },
    }),
  },
  {
    id: 'seat-casing',
    speaker: 'guide',
    ru: 'Гром залатал кожух, но лампа разбита. Загляни в коробку с плёнкой.',
    de: 'Grom hat das Gehäuse geflickt. Die Lampe ist kaputt. Sieh in der Filmdose nach.',
    en: 'Grom patched the housing. The bulb’s shattered. Look in the film can.',
  },
  {
    id: 'seat-ready',
    speaker: 'guide',
    ru: 'Лампа в патроне. Можно посмотреть по кадру с каждой плёнки, а сеанс провести только один.',
    de: 'Die Lampe sitzt. Von jeder Rolle kannst du ein Bild testen. Es reicht nur für eine Vorstellung.',
    en: 'Bulb in place. You can preview a frame of each reel. Enough light for one show.',
  },
  {
    id: 'seat-goggles',
    speaker: 'guide',
    ru: 'Портреты проступают на стене. Гром без дрожи вставляет в сварочные очки первое уцелевшее стекло.',
    de: 'Gesichter erscheinen an der Wand. Mit ruhiger Hand setzt Grom das erste heile Glas in die Schweißerbrille.',
    en: 'Faces emerge on the wall. With a steady hand Grom fits the first intact lens into his welding goggles.',
    ...(forRecording && {
      spoken: {
        ru: 'Портреты проступают на стене. Руки у Грома не дрожат. Он вставляет в сварочные очки первое уцелевшее стекло.',
      },
    }),
  },
  {
    id: 'seat-coins',
    speaker: 'guide',
    ru: 'Белый паром входит в порт. Кто-то подхватывает песню с палубы. В кассу сыплются монеты.',
    de: 'Die weiße Fähre läuft ein. Jemand stimmt ins Lied an Deck ein. Münzen fallen in die Kasse.',
    en: 'The white ferry enters port. Someone joins the song from the deck. Coins tumble into the till.',
    ...(forRecording && {
      spoken: { ru: 'В порт входит белый борт парома. Кто-то подхватывает песню с палубы. В кассу сыплются монеты.' },
    }),
  },
  {
    id: 'driver-laugh',
    speaker: 'ruslan',
    ru: 'Брат Марты смеялся, пока не села рация. Давно здесь не смеялись.',
    de: 'Martas Bruder hat gelacht, bis das Funkgerät leer war. Das gab es hier lange nicht mehr.',
    en: 'Marta’s brother laughed until his radio ran dry. It’s been so long since anyone laughed in this garage.',
    ...(forRecording && {
      spoken: {
        en: 'Marta has a brother who laughed until his radio ran dry. It’s been so long since anyone laughed in this garage.',
      },
    }),
  },
  {
    id: 'driver-engine',
    speaker: 'ruslan',
    ru: 'Мотор держит обороты. Рации отвезём в депо. В путевом листе ещё одна поездка. Кино, место B14.',
    de: 'Der Motor läuft rund. Die Funkgeräte laden wir im Depot. Im Fahrtenbuch steht noch eine Fahrt. Kino, Platz B14.',
    en: 'Engine’s holding steady. We’ll charge the radios at the depot. One pickup left in the driver’s log. Cinema, seat B14.',
    ...(forRecording && {
      spoken: {
        ru: 'Мотор держит обороты. Рации отвезём в дэпо. В путевом листе ещё одна поездка. Кино, место би четырнадцать.',
        de: 'Der Motor läuft rund. Die Funkgeräte laden wir im Depot. Im Fahrtenbuch steht noch eine Fahrt. Kino, Reihe Beh, Platz vierzehn.',
        en: 'Engine’s holding steady. We’ll charge the radios at the depot. One pickup left in the driver’s log. Cinema, seat B fourteen.',
      },
    }),
  },
  {
    id: 'driver-choir',
    speaker: 'ruslan',
    ru: 'Слышишь? У каждой рации свой писк, когда заряд полный. Теперь у бокса целый хор. Посмотри путевой лист на столе.',
    de: 'Hörst du das? Jedes Funkgerät piept anders, wenn es voll ist. Ein ganzer Chor. Schau ins Fahrtenbuch am Tisch.',
    en: 'Hear that? Each radio chirps a different note when it’s full. A whole choir. Check the driver’s log on the desk.',
    ...(forRecording && {
      spoken: {
        ru: 'Слышишь? У каждой рации свой писк, когда заряд полный. Теперь у бокса целый хор. Посмотри путевой лист на столе.',
      },
    }),
  },
  {
    id: 'seat-clicks',
    speaker: 'guide',
    ru: 'Два щелчка. На обоих концах провода ожила лампочка.',
    de: 'Zweimal klackt es. Beide Lampen leuchten.',
    en: 'Two clicks. A light comes on at either end.',
  },
  {
    id: 'seat-hello',
    speaker: 'marta',
    ru: 'Алло? Я три года слушала, как там капает вода…',
    de: 'Hallo? Drei Jahre lang hörte ich nur das Wasser tropfen …',
    en: 'Hello? For three years all I heard was water dripping…',
    ...(forRecording && {
      direction: 'Hesitant, with genuine relief at hearing someone at last. An intimate voice.',
    }),
  },
  {
    id: 'seat-online',
    speaker: 'guide',
    ru: 'Линия B14 открыта. +240 XP · +150 ₡',
    de: 'Leitung B14 steht. +240 XP · +150 ₡',
    en: 'Line B14 is open. +240 XP · +150 ₡',
    ...(forRecording && {
      spoken: {
        ru: 'Линия би четырнадцать открыта. Получено двести сорок очков опыта и сто пятьдесят кредитов.',
        de: 'Leitung Be vierzehn steht. Zweihundertvierzig Erfahrungspunkte und hundertfünfzig Credits erhalten.',
        en: 'Line B fourteen is open. You earned two hundred and forty experience points and a hundred and fifty credits.',
      },
    }),
  },
  {
    id: 'seat-dial-0',
    speaker: 'guide',
    ru: 'B14   •   _ _ _   Два обрывка, один номер.',
    de: 'B14   •   _ _ _   Zwei Zettel, eine Nummer.',
    en: 'B14   •   _ _ _   Two scraps. One number.',
    ...(forRecording && {
      spoken: {
        ru: 'Би четырнадцать. Набери три цифры. Два обрывка, один номер.',
        de: 'Bei Be vierzehn wählst du drei Ziffern. Zwei Zettel für eine Nummer.',
        en: 'B fourteen. Dial three digits. Two scraps. One number.',
      },
    }),
  },
  {
    id: 'seat-dial-1',
    speaker: 'guide',
    ru: 'B14   •   4 _ _   Два обрывка, один номер.',
    de: 'B14   •   4 _ _   Zwei Zettel, eine Nummer.',
    en: 'B14   •   4 _ _   Two scraps. One number.',
    ...(forRecording && {
      spoken: {
        ru: 'Би четырнадцать. Четыре. Осталось две цифры. Два обрывка, один номер.',
        de: 'Bei Be vierzehn hast du die Vier gewählt, noch zwei Ziffern fehlen. Zwei Zettel für eine Nummer.',
        en: 'B fourteen. You’ve dialed four. Two more digits to go. Two scraps. One number.',
      },
    }),
  },
  {
    id: 'seat-dial-2',
    speaker: 'guide',
    ru: 'B14   •   4 1 _   Два обрывка, один номер.',
    de: 'B14   •   4 1 _   Zwei Zettel, eine Nummer.',
    en: 'B14   •   4 1 _   Two scraps. One number.',
    ...(forRecording && {
      spoken: {
        ru: 'Би четырнадцать. Четыре, один. Осталась одна цифра. Два обрывка, один номер.',
        de: 'Bei Be vierzehn hast du die Vier und die Eins gewählt, noch eine Ziffer fehlt. Zwei Zettel für eine Nummer.',
        en: 'B fourteen. You’ve dialed a four and a one. Find the last digit. Two scraps. One number.',
      },
    }),
  },
] as const
