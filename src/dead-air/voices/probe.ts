import { forRecording } from './recording'

export const linesProbe = [
  {
    id: 'probe-mixer',
    speaker: 'guide',
    ru: 'Монтажный пульт',
    de: 'Mischpult',
    en: 'Mixing desk',
    ...(forRecording && {
      spoken: { de: 'Das Mischpult im Studio.', ru: 'Монтажный пульт.', en: 'Mixing desk.' },
    }),
  },
  {
    id: 'probe-tape',
    speaker: 'guide',
    ru: 'Кассета Веры',
    de: 'Veras Kassette',
    en: 'Vera’s tape',
    ...(forRecording && {
      spoken: { ru: 'Кассета с голосом Веры.', de: 'Die Kassette von Vera.', en: 'Vera’s tape.' },
    }),
  },
  {
    id: 'probe-instead',
    speaker: 'guide',
    ru: 'Билет вместо чека',
    de: 'Fahrkarte statt Bon',
    en: 'A ticket for a receipt',
    ...(forRecording && {
      spoken: { de: 'Fahrkarte statt Quittung.', ru: 'Билет вместо чека.', en: 'A ticket for a receipt.' },
    }),
  },
  {
    id: 'probe-record-player',
    speaker: 'guide',
    ru: 'Радиола',
    de: 'Musikbox',
    en: 'Jukebox',
    ...(forRecording && {
      spoken: { ru: 'Радиола.', de: 'Musikbox.', en: 'Jukebox.' },
    }),
  },
  {
    id: 'probe-wait',
    speaker: 'ruslan',
    ru: 'Вера попросила остановиться у причала. Первый раз за три года мне есть кого ждать.',
    de: 'Vera bat mich, am Anleger zu halten. Zum ersten Mal seit drei Jahren warte ich auf jemanden.',
    en: 'Vera asked me to stop at the pier. For the first time in three years I have someone to wait for.',
    ...(forRecording && {
      direction: 'Quiet, breaking into a smile at the end.',
      spoken: { de: 'Vera wollte, dass ich am Anleger halte. Zum ersten Mal seit drei Jahren warte ich auf jemanden.' },
    }),
  },
  {
    id: 'probe-sunday',
    speaker: 'kira',
    ru: 'Знаешь, что Вера спросила первым делом? Открыты ли мы по воскресеньям. Ради неё откроюсь.',
    de: 'Weißt du, was Vera zuerst fragte? Ob wir sonntags offen haben. Für sie mache ich auf.',
    en: 'Know what Vera asked first? Are we open on Sundays? For her, I’ll open.',
    ...(forRecording && {
      direction: 'Gentle, surprised question, amused then tender.',
    }),
  },
  {
    id: 'probe-click',
    speaker: 'ruslan',
    ru: 'Узнаю этот щелчок. Кира, первый звонок на линии всегда принимали у склада. В студии кассета с номером.',
    de: 'Das Klicken kenne ich. Kira, der erste Anruf ging immer ans Lager. Im Studio liegt das Band mit der Nummer.',
    en: 'I know that click. Kira, the warehouse always took the first call. The number’s on a tape at the studio.',
    ...(forRecording && {
      spoken: {
        ru: 'Кира, я узнал этот щелчок. Первый звонок на линии всегда принимали у склада. В студии кассета с номером.',
      },
    }),
  },
  {
    id: 'probe-line',
    speaker: 'kira',
    ru: 'Линия «Кино» снова жива? А у меня касса напечатала старый номер. Телефон у склада, 89,2. Звонившая всегда стучала три раза.',
    de: 'Seit die Kinoleitung steht, druckt meine Kasse die alte Nummer. Lagertelefon, 89,2. Die Anruferin klopfte immer dreimal.',
    en: 'Since you fixed the cinema line, my till prints the old number. Warehouse phone, 89.2. The caller always tapped three times.',
    ...(forRecording && {
      spoken: {
        ru: 'Линия «Кино» снова жива? А у меня касса напечатала старый номер. Телефон у склада, восемьдесят девять и два. Звонившая всегда стучала три раза.',
        de: 'Seit die Kinoleitung steht, druckt meine Kasse die alte Nummer. Lagertelefon, neunundachtzig Komma zwei. Die Anruferin klopfte immer dreimal.',
        en: 'Since you fixed the cinema line, my till prints the old number. Warehouse phone, eighty-nine point two. The caller always tapped three times.',
      },
    }),
  },
  {
    id: 'probe-stamp',
    speaker: 'ruslan',
    ru: 'На буе те же номера, что на твоих чеках? Посмотри на штамп, Кира.',
    de: 'Dieselben Nummern an der Boje und auf deinen Bons? Sieh dir den Stempel an, Kira.',
    en: 'Same numbers on the buoy and your receipts? Check the stamp, Kira.',
    ...(forRecording && {
      spoken: {
        ru: 'Кира, на буйке номера те же, что на твоих чеках? Посмотри на штамп.',
        de: 'Dieselben Nummern an der Boje und auf deinen Quittungen? Sieh dir den Stempel an, Kira.',
      },
    }),
  },
  {
    id: 'probe-buoy',
    speaker: 'kira',
    ru: 'Ты нашёл на буе мой номер? Я каждый вечер оставляю им линию. Посмотри, что выбито на чеке.',
    de: 'Meine Nummer steht auf der Boje? Jeden Abend halte ich ihnen die Leitung frei. Schau auf den Bon.',
    en: 'My number’s on the buoy? Every evening I keep a line free for them. Look at the receipt.',
    ...(forRecording && {
      spoken: {
        ru: 'Ты нашёл на буйке мой номер? Я каждый вечер оставляю им линию. Посмотри, что выбито на чеке.',
        de: 'Meine Nummer steht auf der Boje? Jeden Abend halte ich ihnen die Leitung frei. Schau auf den Kassenbeleg.',
        en: 'My number is on the booey? Every evening I keep a line free for them. Look at the receipt.',
      },
    }),
  },
  {
    id: 'probe-receipt',
    speaker: 'ruslan',
    ru: 'Слышала щелчок, Кира? Линия к северному шкафу жива. На чеке у стола остался штамп дежурного.',
    de: 'Hörst du das Klicken, Kira? Die Leitung zum Nordkasten steht. Auf dem Bon beim Tisch ist noch der Dienststempel.',
    en: 'Hear that click, Kira? The north cabinet is live. Check the duty stamp on the receipt by the table.',
    ...(forRecording && {
      spoken: {
        ru: 'Слышала щелчок, Кира? Линия к северному шкафу жива. На чэке у стола остался штамп дежурного.',
        de: 'Hörst du das Klicken, Kira? Die Leitung zum Nordkasten steht. Auf der Quittung am Tisch ist noch der Dienststempel.',
      },
    }),
  },
  {
    id: 'probe-lamp',
    speaker: 'kira',
    ru: 'Щелчок, а потом тишина. Так она и звонила. Какую лампу оставить в северном шкафу, я пометила на чеке у столика.',
    de: 'Ein Klick, dann Stille. Genau wie damals. Auf dem Bon beim Tisch steht, welche Lampe im Nordkasten anbleiben muss.',
    en: 'A click, then silence. Just like her calls. The receipt by the table says which lamp to leave on in the north cabinet.',
    ...(forRecording && {
      spoken: {
        ru: 'Сначала щелчок, а потом тишина. Так она и звонИла. Какую лампу оставить в северном шкафу, я пометила на чэке у столика.',
        de: 'Ein Klick, dann Stille. Genau wie damals. Auf der Quittung am Tisch steht, welche Lampe im Nordkasten anbleiben muss.',
      },
    }),
  },
  {
    id: 'probe-repair',
    speaker: 'ruslan',
    ru: 'Кира, я чинил твой кассовый аппарат. Теперь он печатает билеты на мой автобус. Хорошо хоть деньги не берёт.',
    de: 'Kira, ich habe deine Kasse repariert. Jetzt druckt sie Fahrkarten für meinen Bus. Wenigstens nimmt sie kein Geld.',
    en: 'Kira, I fixed your till. Now it prints tickets for my bus. At least it doesn’t charge anyone.',
    ...(forRecording && {
      direction: 'Dry humor, mildly embarrassed.',
      spoken: {
        en: 'Kira, I fixed your till and now it prints tickets for my bus. At least it doesn’t charge anyone.',
      },
    }),
  },
  {
    id: 'probe-portion',
    speaker: 'kira',
    ru: 'Руслан починил кассу. Теперь вместо суммы она печатает остановки. Зато я знаю, откуда приходит заказ на сорок две порции.',
    de: 'Ruslan hat die Kasse repariert. Jetzt druckt sie Haltestellen statt Preise. Dafür weiß ich, woher die Bestellung für 42 kommt.',
    en: 'Ruslan fixed the till. It prints bus stops instead of prices. At least I know who ordered forty-two dinners.',
    ...(forRecording && {
      direction: 'Tease him, an amused aside.',
      spoken: {
        de: 'Rußlaan hat die Kasse repariert. Jetzt druckt sie Haltestellen statt Preise. Dafür weiß ich, woher die Bestellung für zweiundvierzig kommt.',
        en: 'Roos-lahn fixed the till. It prints bus stops instead of prices. At least I know who ordered forty-two dinners.',
      },
    }),
  },
  {
    id: 'probe-channel',
    speaker: 'guide',
    ru: 'Один канал подписан «Линия», второй — «Улица». На общем выходе согласные двоятся.',
    de: 'Ein Kanal heißt „Leitung“, der andere „Straße“. Im Gesamtmix kommen die Konsonanten doppelt.',
    en: 'One channel says “Line”, the other “Street”. On the master, every consonant sounds twice.',
    ...(forRecording && {
      spoken: {
        de: 'Auf einem Kanal hörst du die Leitung, auf dem anderen die Straße, und im Gesamtmix klingen die Konsonanten doppelt.',
      },
    }),
  },
  {
    id: 'probe-ticket',
    speaker: 'guide',
    ru: 'Рейс 7. Цех 11 · Кино 14 · Док 17. Под итогом 42 ещё одна строка. «Билет 0. Кипяток без сахара».',
    de: 'Linie 7. Werk 11 · Kino 14 · Dock 17. Unter der Summe 42 steht noch etwas. „Fahrkarte 0. Heißes Wasser ohne Zucker.“',
    en: 'Route 7. Works 11 · Cinema 14 · Dock 17. One more line under the total of 42. “Ticket 0. Hot water, no sugar.”',
    ...(forRecording && {
      spoken: {
        ru: 'Рейс номер семь. Цех — одиннадцать. Кино — четырнадцать. Док — семнадцать. Под итогом «сорок два» ещё одна строка. «Билет ноль. Кипяток без сахара».',
        de: 'Auf dem Fahrplan von Linie sieben stehen elf für das Werk, vierzehn für das Kino und siebzehn für den Kai. Unter der Summe von zweiundvierzig steht noch eine Zeile. Fahrkarte null, heißes Wasser ohne Zucker.',
        en: 'The passenger list for route seven. There are eleven at the works, fourteen at the cinema, and seventeen at the dock. There’s one more line under the total of forty-two. Ticket zero. Hot water, no sugar.',
      },
    }),
  },
  {
    id: 'probe-jukebox',
    speaker: 'guide',
    ru: 'Вместо названий песен под стеклом висят адреса убежищ. Лампочка «Кино» тлеет даже без монеты.',
    de: 'Unter Glas stehen Adressen von Schutzräumen statt Liedtiteln. „Kino“ leuchtet auch ohne Münze.',
    en: 'Shelter addresses have replaced the song titles. The Cinema lamp glows even with no coin in the slot.',
  },
  {
    id: 'probe-driver',
    speaker: 'guide',
    ru: 'В трубке водитель сверяет маршрут. Каждые 19 секунд автобус может увести патруль от группы.',
    de: 'Im Hörer prüft der Fahrer die Route. Alle 19 Sekunden kann der Bus die Patrouille von der Gruppe weglocken.',
    en: 'The driver is checking the route. Every 19 seconds the bus can draw a patrol off your group.',
    ...(forRecording && {
      spoken: {
        ru: 'В трубке водитель сверяет маршрут. Каждые девятнадцать секунд автобус может увести патруль от группы.',
        en: 'The driver is checking the route. Every nineteen seconds the bus can draw a patrol off your group.',
        de: 'Im Hörer prüft der Fahrer die Route. Alle neunzehn Sekunden kann der Bus die Patrouille von der Gruppe weglocken.',
      },
    }),
  },
  {
    id: 'probe-cover',
    speaker: 'guide',
    ru: 'Батарейный отсек пуст. На крышке две чашки, одна с отбитой ручкой.',
    de: 'Das Batteriefach ist leer. Auf dem Deckel zwei Tassen, eine ohne Henkel.',
    en: 'The battery slot is empty. Two cups are etched into its lid. One has a broken handle.',
  },
  {
    id: 'probe-date',
    speaker: 'guide',
    ru: 'На ленте дата потопа. В телефоне одна батарея. Оставишь её здесь — Руслан сможет вызвать патруль по ложному адресу, пока ты ведёшь людей из укрытия.',
    de: 'Das Band ist aus der Flutnacht. Bleibt die einzige Zelle im Telefon, kann Ruslan die Patrouille während der Rettung auf eine falsche Spur locken.',
    en: 'The tape dates from the flood. Leave the only battery in this phone and Ruslan can send patrols to a false address while you lead people out of a shelter.',
    ...(forRecording && {
      spoken: {
        de: 'Die Aufnahme stammt aus der Flutnacht. Bleibt die einzige Zelle im Telefon, kann der Fahrer Rußlaan die Patrouille während der Rettung auf eine falsche Spur locken.',
        en: 'The tape dates from the flood. Leave the only battery in this phone and Roos-lahn can send patrols to a false address while you lead people out of a shelter.',
      },
    }),
  },
  {
    id: 'probe-clinic',
    speaker: 'guide',
    ru: 'Зелёный провод уходит к клинике. Стекло шкафа тёплое.',
    de: 'Das grüne Kabel führt zur Klinik. Das Glas ist warm.',
    en: 'The green cable runs to the clinic. The glass feels warm.',
  },
  {
    id: 'probe-scope',
    speaker: 'guide',
    ru: 'Осциллограф рисует ровную линию. Теперь патруль не услышит твой запрос дальности.',
    de: 'Die Linie auf dem Oszilloskop ist flach. Die Patrouille hört deine Entfernungsmessung nicht mehr.',
    en: 'A flat line on the scope. Patrols can no longer hear your ranging calls.',
  },
  {
    id: 'probe-zero',
    speaker: 'guide',
    ru: 'На ленте из шкафа — «Билет 0. Проба голоса. Повторять до ответа». Три года автомат отдавал команды чужим голосом. Ниже кто-то от руки приписал «Она просила чай».',
    de: 'Der Streifen aus dem Kasten trägt den Aufdruck „Fahrkarte 0. Stimmprobe. Bis zur Antwort wiederholen.“ Drei Jahre gab ein Automat damit Befehle. Mit Bleistift darunter „Sie wollte Tee“.',
    en: 'The cabinet prints a strip. “Ticket 0. Voice test. Repeat until answered.” For three years a machine issued orders in a borrowed voice. Someone pencilled in “She asked for tea.”',
    ...(forRecording && {
      spoken: {
        ru: 'На ленте из шкафа — «Билет ноль. Проба голоса. Повторять до ответа». Три года автомат отдавал команды чужим голосом. Ниже кто-то от руки приписал «Она просила чай».',
        de: 'Auf dem Streifen aus dem Kasten steht Fahrkarte null. Stimmprobe, bis zur Antwort wiederholen. Drei Jahre gab ein Automat damit Befehle. Mit Bleistift steht darunter, sie wollte Tee.',
        en: 'The cabinet prints a strip. “Ticket zero. Voice test. Repeat until answered.” For three years a machine issued orders in a borrowed voice. Someone pencilled in “She asked for tea.”',
      },
    }),
  },
  {
    id: 'probe-verification',
    speaker: 'guide',
    ru: 'Билет 0 оказался тестом связи. Программа рейса 7 три года выдавала слова Веры за команды диспетчера. На обороте чека проступили частоты гидрофона. 88,8 и 91,0.',
    de: 'Fahrkarte 0 war ein Leitungstest. Drei Jahre lang nutzte Linie 7 Veras Worte als Leitstellenbefehle. Unten auf dem Bon erscheinen die Frequenzen des Hydrofons. 88,8 und 91,0.',
    en: 'Ticket 0 was a line test. Route 7 has used Vera’s words for dispatch orders for three years. Two hydrophone frequencies surface on the receipt. 88.8 and 91.0.',
    ...(forRecording && {
      spoken: {
        ru: 'Билет ноль оказался тестом связи. Программа рейса семь три года выдавала слова Веры за команды диспетчера. На обороте чэка проступили частоты гидрофона. Восемьдесят восемь и восемь. Девяносто один и ноль.',
        de: 'Fahrkarte null war ein Leitungstest. Drei Jahre lang nutzte Linie sieben Veras Worte als Leitstellenbefehle. Unten auf der Quittung erscheinen die Frequenzen des Hydrofons. Achtundachtzig Komma acht und einundneunzig Komma null.',
        en: 'Ticket zero was a line test. Root seven has used Vera’s words for dispatch orders for three years. Two hydrophone frequencies surface on the receipt. eighty-eight point eight and ninety-one point zero.',
      },
    }),
  },
  {
    id: 'probe-bus',
    speaker: 'vera',
    ru: '«Вера на связи. Вижу огни автобуса. Веди людей, я их прикрою».',
    de: '„Hier Vera. Ich sehe die Lichter vom Bus. Bring die Leute rüber, ich gebe Deckung.“',
    en: '“Vera here. I see the lights of the bus. Bring them over. I’ll cover them.”',
    ...(forRecording && {
      spoken: { ru: 'Вера на связи. Вижу огни автобуса. Веди людей, я их прикрою.' },
    }),
  },
  {
    id: 'probe-record',
    speaker: 'vera',
    ru: '«Ника, если ты ещё не спишь, поставь нашу песню. С начала».',
    de: '„Nika, falls du noch wach bist, spiel unser Lied. Von Anfang an.“',
    en: '“Nika, if you’re still awake, play our song. From the start.”',
    ...(forRecording && {
      direction: 'Hoping for an answer from your sister, hesitant.',
    }),
  },
  {
    id: 'probe-wires',
    speaker: 'guide',
    ru: 'Оба провода уходят под пирс. Один подключён к программе эвакуации, второй к микрофону в воде. В наушниках снова тот же смех.',
    de: 'Beide Kabel verschwinden unter dem Pier. Eines führt zum Evakuierungsprogramm, das andere zu einem Mikrofon im Wasser. Wieder dieses Lachen.',
    en: 'Two leads vanish under the pier. One runs to the evacuation system, one to a microphone in the water. There’s that laugh again.',
    ...(forRecording && {
      spoken: {
        de: 'Unter dem Steg verschwinden zwei Kabel, eins zum Evakuierungsprogramm und eins zu einem Mikrofon im Wasser. Da ist wieder dieses Lachen.',
        ru: 'Оба проводА уходят под пирс. Один подключён к программе эвакуации, второй к микрофону в воде. В наушниках снова тот же смех.',
      },
    }),
  },
  {
    id: 'probe-ferry',
    speaker: 'guide',
    ru: 'Патруль удерживает ремонтную баржу в заливе. Усилитель потянет одну линию.',
    de: 'Die Patrouille hält den Reparaturkahn in der Bucht fest. Der Verstärker reicht für eine Leitung.',
    en: 'Patrols are holding the repair barge in the bay. The amp can carry one line.',
  },
  {
    id: 'probe-silenced',
    speaker: 'guide',
    ru: 'Уличное эхо отключено. На решётке виден след от круглой наклейки с семёркой.',
    de: 'Das Straßenecho ist aus. Auf dem Gitter erkennt man den Abdruck einer Sieben.',
    en: 'The street echo is off. A round sticker with a seven has left a mark on the grille.',
    ...(forRecording && {
      spoken: { de: 'Das Echo auf der Straße ist aus. Auf dem Gitter erkennt man den Abdruck einer Sieben.' },
    }),
  },
  {
    id: 'probe-horn',
    speaker: 'guide',
    ru: 'Динамик повторяет объявления на 380 мс позже. Он перекрывает слабый голос с набережной. Регулятор доступен снизу.',
    de: 'Der Lautsprecher wiederholt Durchsagen 380 ms später. Die leise Stimme vom Kai geht unter. Der Regler ist unten.',
    en: 'The horn repeats announcements 380 ms late, masking a faint voice from the quay. The dial is underneath.',
    ...(forRecording && {
      spoken: {
        ru: 'ДинАмик повторяет объявления на триста восемьдесят миллисекунд позже. Он перекрывает слабый голос с набережной. Регулятор доступен снизу.',
        de: 'Der Lautsprecher wiederholt Durchsagen dreihundertachtzig Millisekunden später. Die leise Stimme vom Kai geht unter. Der Regler ist unten.',
        en: 'The horn repeats announcements with a delay of three hundred and eighty milliseconds. It masks a faint voice from the pier. The dial is underneath.',
      },
    }),
  },
  {
    id: 'probe-phone',
    speaker: 'guide',
    ru: 'Красная трубка подпрыгивает на рычаге. Три коротких звонка. На шнуре бумажная бирка «89,2».',
    de: 'Der rote Hörer hüpft auf der Gabel. Dreimal kurzes Klingeln. Am Kabel hängt ein Schild mit der Zahl 89,2.',
    en: 'The red handset jumps in its cradle. Three short rings. A paper tag on the cord reads 89.2.',
    ...(forRecording && {
      spoken: {
        ru: 'Красная трубка подпрыгивает на рычаге. Три коротких звонка. На шнуре бумажная бирка «восемьдесят девять и два».',
        de: 'Der rote Hörer hüpft auf der Gabel. Dreimal kurzes Klingeln. Am Kabel hängt ein Schild mit der Zahl neunundachtzig Komma zwei.',
        en: 'The red handset jumps in its cradle. Three short rings. A paper tag on the cord reads eighty-nine point two.',
      },
    }),
  },
  {
    id: 'probe-slot',
    speaker: 'guide',
    ru: 'Гул нарастает. Два щелчка. Из щели ползёт чек «Соли». Под ним инструкция. Настрой FM на 91,3 и сними пеленг прямо у шкафа.',
    de: 'Das Summen schwillt an. Zwei Klicks. Ein Bon vom Salz rutscht aus dem Schlitz. Darunter steht „FM auf 91,3 stellen und direkt am Kasten peilen“.',
    en: 'A rising hum. Two clicks. A receipt from Salt slips out. The instruction underneath reads “Tune FM to 91.3 and take a bearing at the cabinet.”',
    ...(forRecording && {
      spoken: {
        ru: 'Гул нарастает. Два щелчка. Из щели ползёт чек «Соли». Под ним инструкция. Настрой эф эм на девяносто один и три. Сделай замЕр прямо у шкафа.',
        de: 'Es summt und klickt zweimal, dann kommt ein Kassenbeleg aus dem Schlitz. Er ist vom Salz. Unten steht, stelle das Radio auf einundneunzig Komma drei und peile direkt am Kasten.',
        en: 'A rising hum. Two clicks. A receipt from Salt slips out. The instruction underneath reads “Tune FM to ninety-one point three and take a bearing at the cabinet.”',
      },
    }),
  },
  {
    id: 'probe-pier',
    speaker: 'guide',
    ru: 'Слева стучат, справа отзываются. В жёлтом кармане схема двух береговых линий. Сними здесь по пеленгу на 88,8 и 91,0. Замеры останутся в FM.',
    de: 'Links klopft es, rechts antwortet jemand. Im gelben Fach liegt ein Plan der Uferleitungen. Peile hier auf 88,8 und 91,0. FM behält beide Messungen.',
    en: 'A knock on the left. An answer on the right. The yellow pocket holds a shore circuit chart. Take bearings here on 88.8 and 91.0. FM keeps both.',
    ...(forRecording && {
      spoken: {
        ru: 'Слева стучат, справа отзываются. В жёлтом кармане схема двух береговых линий. Сделай здесь по замЕру на частотах восемьдесят восемь и восемь, а также девяносто один и ноль. Оба замЕра останутся в радиоприёмнике.',
        de: 'Links klopft es, rechts antwortet jemand. Im gelben Fach liegt ein Plan der Uferleitungen. Peile hier auf achtundachtzig Komma acht und einundneunzig Komma null. FM behält beide Messungen.',
        en: 'A knock on the left. An answer on the right. The yellow pocket holds a shore circuit chart. Take bearings here on eighty-eight point eight and ninety-one point zero. Your radio saves both.',
      },
    }),
  },
  {
    id: 'probe-metal',
    speaker: 'guide',
    ru: 'Тук, звон. В ответ — звон, тук. Кто-то повторяет звуки с конца. Замеры сохранены. Для ответа нужны обе линии на берегу. Какую проверить?',
    de: 'Klopfen, Klingeln. Die Antwort kommt rückwärts. Klingeln, Klopfen. Messungen gespeichert. Zum Antworten brauchst du beide Uferleitungen. Welche prüfst du?',
    en: 'Tap, ring. Back comes ring, tap. Someone repeats the sounds in reverse. Bearings saved. You need both shore lines to reply. Which will you trace?',
    ...(forRecording && {
      spoken: {
        ru: 'Сначала стук и звон. В ответ звон и стук. Кто-то повторяет звуки с конца. Замеры сохранены. Для ответа нужны обе линии на берегу. Какую проверить?',
        en: 'Tap, ring. Back comes ring, tap. Someone repeats the sounds in reverse. Bearings saved. You need both shore lines to reply. Which will you trace?',
      },
    }),
  },
  {
    id: 'probe-white',
    speaker: 'nika',
    ru: 'Обе белые. Но Вера всегда стучала ложкой по краю. У неё на ободке целая азбука.',
    de: 'Beide sind weiß. Vera hat immer mit dem Löffel an den Rand geklopft. In ihrer Tasse steht ein ganzes Alphabet.',
    en: 'Both white. Vera was always tapping the rim with her spoon. Hers has a whole alphabet of little chips.',
    ...(forRecording && {
      spoken: {
        ru: 'Обе белые. Но Вера всегда стучала ложкой по краю. У неё на ободке целая азбука.',
        en: 'They’re both white. Vera was always tapping the rim with her spoon. Hers has a whole alphabet of little chips.',
      },
    }),
  },
  {
    id: 'probe-keep',
    speaker: 'nika',
    ru: 'Обе белые. Но я ведь не собираюсь ей уступать.',
    de: 'Beide sind weiß. Aber deswegen gebe ich noch lange nicht nach.',
    en: 'Both white. I’m still not giving in.',
    ...(forRecording && {
      spoken: {
        ru: 'Обе белые, но я ведь не собираюсь ей уступать.',
        de: 'Beide Tassen sind weiß. Deswegen gebe ich aber noch lange nicht nach.',
      },
    }),
  },
  {
    id: 'probe-game',
    speaker: 'nika',
    ru: 'Она стучит, я повторяю в обратном порядке. В конце Вера звякает ложкой. Проигравшая ставит чайник.',
    de: 'Sie klopft, ich wiederhole es rückwärts. Am Ende klirrt Veras Löffel. Wer verliert, kocht Tee.',
    en: 'She taps a pattern. I play it backwards. At the end she clinks her spoon. Loser puts the kettle on.',
    ...(forRecording && {
      direction: 'Remembering a childhood game, slightly breathless with excitement.',
      spoken: {
        de: 'Sie klopft, ich wiederhole es rückwärts. Am Ende klirrt Veras Löffel. Wer verliert, kocht Tee.',
        ru: 'Она стучит, я повторяю в обратном порядке. В конце Вера звенИт ложкой. Проигравшая ставит чайник.',
      },
    }),
  },
  {
    id: 'probe-dispatch',
    speaker: 'nika',
    ru: 'В диспетчерской. Часть звонков почему-то уходит на кухню «Соли». Попроси показать последний чек.',
    de: 'In der Leitstelle. Manche Anrufe landen in der Küche vom Salz. Schau dir den letzten Bon an.',
    en: 'At dispatch. Somehow half the calls go to Salt’s kitchen. Ask to see the last receipt.',
    ...(forRecording && {
      spoken: {
        de: 'In der Leitstelle. Manche Anrufe landen in der Küche vom Salz. Schau dir die letzte Quittung an.',
      },
    }),
  },
  {
    id: 'probe-order',
    speaker: 'ruslan',
    ru: 'Заказ получен по линии кинотеатра. Четырнадцать мест. Для шкафа на севере настрой FM на 91,3 и сними два пеленга с разных мест.',
    de: 'Der Auftrag kam über die Kinoleitung. Vierzehn Plätze. Die Kanalnummer habe ich hinten auf die Fahrkarte gestempelt.',
    en: 'Order came down the cinema line. Fourteen seats. For the north cabinet, take bearings on 91.3 from two places.',
    ...(forRecording && {
      spoken: {
        ru: 'Заказ из кинотеатра. Четырнадцать мест. Для шкафа на севере настрой радио на девяносто один и три. Сделай два замЕра с разных мест.',
        en: 'The order came down the cinema line. Fourteen seats. For the north cabinet, take bearings on ninety-one point three from two places.',
      },
    }),
  },
  {
    id: 'probe-cinema',
    speaker: 'kira',
    ru: 'Кинотеатр. У них четырнадцать мест. Шкаф на севере. Два пеленга на 91,3 с разных мест, и он твой. А Вера всегда пила из блюдца.',
    de: 'Das Kino. Vierzehn Plätze. Peile den Nordkasten von zwei Stellen auf 91,3 an. Vera trank immer aus der Untertasse.',
    en: 'The cinema. Fourteen seats. Take two bearings on 91.3 from different places to find the north cabinet. Vera always drank from the saucer.',
    ...(forRecording && {
      spoken: {
        ru: 'Кинотеатр. У них четырнадцать мест. Шкаф на севере. Сделай с разных мест два замЕра на частоте девяносто один и три. А Вера всегда пилА из блюдца.',
        de: 'Das Kino. Vierzehn Plätze. Peile den Nordkasten von zwei Stellen auf einundneunzig Komma drei an. Vera trank immer aus der Untertasse.',
        en: 'The cinema. Fourteen seats. Take two bearings on ninety-one point three from different places to find the north cabinet. Vera always drank from the saucer.',
      },
    }),
  },
  {
    id: 'probe-music',
    speaker: 'kira',
    ru: 'Она включается, когда идёт перекличка. Нажми на светящуюся клавишу и послушай, кто просит чай.',
    de: 'Sie geht beim Appell an. Drück die leuchtende Taste und hör, wer Tee bestellt.',
    en: 'It starts up at roll call. Press the lit key and listen for whoever asks for tea.',
    ...(forRecording && {
      spoken: { ru: 'Она включается на перекличке. Нажми светящуюся клавишу и послушай, кто просит чаю.' },
    }),
  },
  {
    id: 'probe-delay',
    speaker: 'guide',
    ru: 'Интервал 380 мс. Это уличный репродуктор за домом рядом с «Солью». Пульт запомнил задержку. Теперь луч быстрее фиксируется за стеной.',
    de: '380 ms Abstand. Der Lautsprecher hinter dem Nachbarhaus vom Salz. Mit dieser Verzögerung rastet die Peilung hinter Mauern schneller ein.',
    en: 'A 380 ms gap. The street horn behind the building next to Salt. Delay saved. Your receiver now locks faster through walls.',
    ...(forRecording && {
      spoken: {
        ru: 'Интервал триста восемьдесят миллисекунд. Это уличный репродуктор за домом рядом с «Солью». Пульт запомнил задержку. Теперь луч быстрее фиксируется за стеной.',
        de: 'dreihundertachtzig Millisekunden Abstand. Der Lautsprecher hinter dem Nachbarhaus vom Salz. Mit dieser Verzögerung rastet die Peilung hinter Mauern schneller ein.',
        en: 'A three hundred and eighty millisecond gap. The street horn behind the building next to Salt. Delay saved. Your receiver now locks faster through walls.',
      },
    }),
  },
  {
    id: 'probe-movie',
    speaker: 'guide',
    ru: '«Кино» · 91,3. Сними два пеленга с разных мест на улице. В шкафу оставь только среднюю лампу.',
    de: '„Kino“ · 91,3. Peile draußen von zwei Stellen aus. Im Kasten darf nur die mittlere Lampe leuchten.',
    en: '“Cinema” · 91.3. Take bearings from two spots outside. Leave only the middle light on in the cabinet.',
    ...(forRecording && {
      spoken: {
        ru: '«Кино» · девяносто один и три. Сделай два замЕра с разных мест на улице. В шкафу оставь только среднюю лампу.',
        de: '„Kino“ · einundneunzig Komma drei. Peile draußen von zwei Stellen aus. Im Kasten darf nur die mittlere Lampe leuchten.',
        en: '“Cinema” · ninety-one point three. Take bearings from two spots outside. Leave only the middle light on in the cabinet.',
      },
    }),
  },
  {
    id: 'probe-echo',
    speaker: 'guide',
    ru: 'Частота кинотеатра — 91,3. На 91,4 ловится уличное эхо. Слышишь лишний удар?',
    de: 'Das Kino sendet auf 91,3. Auf 91,4 hörst du das Straßenecho. Merkst du den zusätzlichen Schlag?',
    en: 'Cinema is on 91.3. On 91.4 you’ll pick up the street echo. Hear the extra tap?',
    ...(forRecording && {
      spoken: {
        ru: 'Частота кинотеатра — девяносто один и три. На девяносто один и четыре ловится уличное эхо. Слышишь лишний удар?',
        de: 'Das Kino sendet auf einundneunzig Komma drei. Auf einundneunzig Komma vier hörst du das Straßenecho. Merkst du den zusätzlichen Schlag?',
        en: 'Cinema is on ninety-one point three. On ninety-one point four you’ll pick up the street echo. Hear the extra tap?',
      },
    }),
  },
  {
    id: 'probe-tea',
    speaker: 'guide',
    ru: 'После последнего имени женщина просит поставить кипяток. Сквозь её голос слышно, как вода плещется о железный борт.',
    de: 'Nach dem letzten Namen bittet eine Frau um heißes Wasser. Hinter ihrer Stimme schwappt Wasser gegen einen Metallrumpf.',
    en: 'After the last name, a woman asks for hot water. Behind her voice you can hear water lap against a metal hull.',
    ...(forRecording && {
      spoken: {
        de: 'Nach dem letzten Namen bittet eine Frau um heißes Wasser. Hinter ihrer Stimme schwappt Wasser gegen die Schiffswand.',
      },
    }),
  },
  {
    id: 'probe-guard',
    speaker: 'guide',
    ru: 'Автобус прикроет группу раз в 19 секунд.',
    de: 'Der Bus schützt die Gruppe alle 19 Sekunden.',
    en: 'The bus covers your group every 19 seconds.',
    ...(forRecording && {
      spoken: {
        ru: 'Автобус прикроет группу раз в девятнадцать секунд.',
        en: 'The bus covers your group every nineteen seconds.',
        de: 'Der Bus schützt die Gruppe alle neunzehn Sekunden.',
      },
    }),
  },
  {
    id: 'probe-battery',
    speaker: 'guide',
    ru: 'Батарея в сети.',
    de: 'Die Zelle speist das Netz.',
    en: 'The battery feeds the grid.',
  },
  {
    id: 'probe-diner',
    speaker: 'guide',
    ru: 'Дальше — закусочная «Соль». Поднеси к свету чек у столика. Номер поможет найти шкаф диспетчера.',
    de: 'Geh zum Imbiss Salz. Halte den Bon am Tisch ins Licht. Die Nummer führt zum Schaltkasten.',
    en: 'Next stop, Salt Diner. Hold the receipt by the table up to the light. The number will lead you to the dispatch cabinet.',
    ...(forRecording && {
      spoken: {
        de: 'Geh zum Imbiss Salz und halte dort die Quittung am Tisch ins Licht. Die Nummer führt zum Schaltkasten.',
      },
    }),
  },
  {
    id: 'probe-fail',
    speaker: 'guide',
    ru: 'Ответил гудок таксофона. Тут нужна детская игра сестёр. Попробуй короткие удары.',
    de: 'Nur der Wählton. Versuch das Spiel der Schwestern mit kurzen Schlägen.',
    en: 'Just a dial tone. Try the sisters’ game with short taps.',
  },
  {
    id: 'probe-tap',
    speaker: 'guide',
    ru: 'Тук. В трубке шуршит лента.',
    de: 'Klopf. Im Hörer rauscht ein Band.',
    en: 'Tap. Tape rustles in the receiver.',
    ...(forRecording && {
      spoken: { de: 'Einmal klopfen. Im Hörer rauscht ein Tonband.' },
    }),
  },
  {
    id: 'probe-twice',
    speaker: 'guide',
    ru: 'Тук. Тук. Загорается третья лампа.',
    de: 'Klopf. Klopf. Die dritte Lampe leuchtet.',
    en: 'Tap. Tap. A third light comes on.',
    ...(forRecording && {
      spoken: { ru: 'Два стука. Загорается третья лампа.' },
    }),
  },
  {
    id: 'probe-phone-tag',
    speaker: 'guide',
    ru: 'На проводе номер телефона у склада · 89,2.',
    de: 'Am Kabel steht die Nummer des Lagertelefons · 89,2.',
    en: 'The cable bears the warehouse phone number · 89.2.',
    ...(forRecording && {
      spoken: {
        ru: 'На проводе номер телефона у склада · восемьдесят девять и два.',
        de: 'Am Kabel steht die Nummer des Lagertelefons · neunundachtzig Komma zwei.',
        en: 'The cable bears the warehouse phone number · eighty-nine point two.',
      },
    }),
  },
  {
    id: 'probe-both',
    speaker: 'guide',
    ru: 'Оба замера на месте. Вернись к бую на южном берегу.',
    de: 'Beide Peilungen liegen vor. Zurück zur Boje am Südufer.',
    en: 'Both bearings are logged. Return to the buoy on the south bank.',
    ...(forRecording && {
      spoken: { ru: 'Оба замЕра на месте. Возвращайся на южный берег, к оранжевому бую.' },
    }),
  },
  {
    id: 'probe-hide',
    speaker: 'guide',
    ru: 'Запросы дальности скрыты от патруля. Батарея занята 14 секунд.',
    de: 'Die Patrouille hört keine Impulse mehr. Die Zelle bleibt 14 Sekunden belegt.',
    en: 'Range pings are masked from patrols. They still tie up a battery for 14 seconds.',
    ...(forRecording && {
      spoken: {
        ru: 'Патруль не слышит запросы дальности. Батарея освободится через четырнадцать секунд.',
        de: 'Die Patrouille hört keine Impulse mehr. Die Zelle bleibt vierzehn Sekunden belegt.',
        en: 'Range pings are masked from patrols. They still tie up a battery for fourteen seconds.',
      },
    }),
  },
  {
    id: 'probe-cell',
    speaker: 'guide',
    ru: 'В сети появилась свободная батарея.',
    de: 'Eine freie Zelle im Netz.',
    en: 'One spare cell for the grid.',
  },
  {
    id: 'probe-lit',
    speaker: 'guide',
    ru: 'В клинике зажглись окна. Теперь туда можно вести людей.',
    de: 'In der Klinik brennt Licht. Du kannst jetzt Menschen dorthin bringen.',
    en: 'The clinic windows light up. You can take people there now.',
    ...(forRecording && {
      spoken: { ru: 'В клинике зажглИсь окна. Теперь туда можно вести людей.' },
    }),
  },
  {
    id: 'probe-fuse',
    speaker: 'guide',
    ru: 'Погасло всё. Запасной предохранитель заглушил сирену. Дальше без страховки. Снова нажми среднюю, чтобы вернуть свет.',
    de: 'Alles dunkel. Die Ersatzsicherung hat den Alarm blockiert. Jetzt ist sie durch. Drück die Mitte noch einmal fürs Licht.',
    en: 'All dark. The last fuse cut the siren. There’s no spare now. Press the middle switch to restore the lights.',
  },
  {
    id: 'probe-alarm',
    speaker: 'guide',
    ru: 'Все лампы погасли. Включилась сирена. Крайние клавиши меняют по две лампы, средняя меняет три.',
    de: 'Alle Lampen aus. Die Sirene heult. Die äußeren Schalter kippen je zwei Lampen, der mittlere drei.',
    en: 'Blackout. The siren sounds. The outside switches flip two lamps each, the middle one flips all three.',
  },
  {
    id: 'probe-patrol',
    speaker: 'guide',
    ru: 'Вера остаётся на барже. Она прикроет группы и отвлечёт патруль на берегу. Ника ставит на стол две чашки.',
    de: 'Vera bleibt auf dem Schiff und schützt Gruppen und Ufer. Nika stellt zwei Tassen auf den Tisch.',
    en: 'Vera stays on the barge and covers escorts and the waterfront. Nika sets two cups on the table.',
    ...(forRecording && {
      spoken: {
        ru: 'Вера остаётся на барже. Она прикроет группы и отвлечёт патруль на берегу. Ника ставит на стол две чашки.',
      },
    }),
  },
  {
    id: 'probe-private',
    speaker: 'guide',
    ru: '89,9 принадлежит сёстрам. Пока слушаешь их пешком, импульс заряжается быстрее. Ника ставит на стол две чашки.',
    de: '89,9 gehört den Schwestern. Wenn du ihnen zu Fuß zuhörst, lädt der Puls schneller. Nika stellt zwei Tassen auf den Tisch.',
    en: '89.9 belongs to the sisters. Listen on foot to recharge your pulse faster. Nika sets two cups on the table.',
    ...(forRecording && {
      spoken: {
        ru: 'Волна восемьдесят девять и девять теперь принадлежит сёстрам. Идёшь пешком и слушаешь их — импульс заряжается быстрее. Ника ставит на стол две чашки.',
        de: 'neunundachtzig Komma neun gehört den Schwestern. Wenn du ihnen zu Fuß zuhörst, lädt der Puls schneller. Nika stellt zwei Tassen auf den Tisch.',
        en: 'eighty-nine point nine belongs to the sisters. Listen on foot to recharge your pulse faster. Nika sets two cups on the table.',
      },
    }),
  },
] as const
