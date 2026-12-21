import { forRecording } from './recording'

export const linesUnderground = [
  {
    id: 'metro-distance',
    speaker: 'guide',
    ru: 'До следующего зала 44 метра. Пережди прилив на платформе. Смотри, чтобы остальные тоже успели.',
    de: '44 Meter bis zur nächsten Halle. Warte die Flut auf dem Bahnsteig ab. Lass niemanden zurück.',
    en: 'Forty-four metres to the next hall. Wait for the surge on a platform. Make sure everyone gets there.',
    ...(forRecording && {
      spoken: {
        ru: 'До следующего зала сорок четыре метра. Пережди прилив на платформе. Смотри, чтобы остальные тоже успели.',
        de: 'vierundvierzig Meter bis zur nächsten Halle. Warte die Flut auf dem Bahnsteig ab. Lass niemanden zurück.',
      },
    }),
  },
  {
    id: 'metro-last',
    speaker: 'guide',
    ru: 'Здесь ходил последний поезд. Под каналом нет патрулей. Каждые 24 секунды вода закрывает тоннели. Сюда можно спуститься с группой.',
    de: 'Hier fuhr der letzte Zug. Unter dem Kanal gibt es keine Patrouillen. Alle 24 Sekunden fluten die Tunnel. Du kannst die Gruppe mitnehmen.',
    en: 'The last train ran here. No patrols under the canal. Tunnels flood every 24 seconds. You can take a group down with you.',
    ...(forRecording && {
      spoken: {
        ru: 'Здесь ходил последний поезд. Под каналом нет патрулей. Каждые двадцать четыре секунды вода закрывает тоннели. Сюда можно спуститься с группой.',
        de: 'Hier fuhr der letzte Zug. Unter dem Kanal gibt es keine Patrouillen. Alle vierundzwanzig Sekunden fluten die Tunnel. Du kannst die Gruppe mitnehmen.',
        en: 'The last train ran here. No patrols under the canal. Tunnels flood every twenty-four seconds. You can take a group down with you.',
      },
    }),
  },
  {
    id: 'metro-cell',
    speaker: 'guide',
    ru: 'Одна батарея осушит эту ветку. Две работающие помпы дадут ток центральному узлу. Даже в темноте слышно, как там объявляют посадку.',
    de: 'Eine Zelle legt diese Strecke trocken. Zwei aktive Pumpen speisen die Zentrale. Selbst im Dunkeln hört man dort den Aufruf zum Einsteigen.',
    en: 'One cell drains this line. Any two pumps power the hub. Even in the dark you can hear the boarding call down there.',
    ...(forRecording && {
      spoken: {
        ru: 'Одна батарея осУшит эту ветку. Две работающие помпы дадут ток центральному узлу. Даже в темноте слышно, как там объявляют посадку.',
      },
    }),
  },
  {
    id: 'metro-rails',
    speaker: 'guide',
    ru: 'Сухие рельсы. В тишине слышно, как в киоске на юге тикают чьи-то часы.',
    de: 'Trockene Gleise. Im Südkiosk tickt eine vergessene Uhr.',
    en: 'Dry rails. Somewhere in the south kiosk a lost watch ticks.',
    ...(forRecording && {
      spoken: { de: 'Die Gleise sind trocken und im Südkiosk tickt eine vergessene Uhr.' },
    }),
  },
  {
    id: 'metro-fish',
    speaker: 'guide',
    ru: 'Диспетчер в последний раз объявляет станцию. Теперь здесь живут рыбы.',
    de: 'Die letzte Durchsage verklingt. Jetzt leben hier Fische.',
    en: 'One last station announcement. Now the fish live here.',
  },
  {
    id: 'sluice-print',
    speaker: 'guide',
    ru: 'На решётке отпечаталась ладонь. Снизу.',
    de: 'Ein Handabdruck am Gitter. Von unten.',
    en: 'A handprint on the grate. From underneath.',
  },
  {
    id: 'sluice-letters',
    speaker: 'guide',
    ru: 'Под краской три буквы. НИК… И маленький месяц.',
    de: 'Unter dem Lack drei Buchstaben. NIK… und ein Halbmond.',
    en: 'Three letters under the paint. NIK… and a crescent.',
    ...(forRecording && {
      spoken: { en: 'Three letters under the paint. N, I, K. And a crescent.' },
    }),
  },
  {
    id: 'sluice-title',
    speaker: 'guide',
    ru: 'Третий стук',
    de: 'Der dritte Schlag',
    en: 'The third knock',
    ...(forRecording && {
      spoken: { ru: 'Третий стук.', de: 'Der dritte Schlag.', en: 'The third knock.' },
    }),
  },
  {
    id: 'sluice-grates',
    speaker: 'guide',
    ru: 'От восточного дока до Цеха три решётки светятся изнутри. Постой на решётке или постучи. За ответ по вспышке поезд подождёт ещё секунду.',
    de: 'Vom Ostdock bis zum Werk leuchten drei Gitter. Bleib darauf stehen oder klopfe. Triffst du den Lichtblitz, wartet der Zug eine Sekunde länger.',
    en: 'Three grates glow on the way from East Dock to the Works. Stand on one or knock. Answer on the flash and the train waits an extra second.',
    ...(forRecording && {
      spoken: {
        ru: 'От восточного дока до цэха три решётки светятся изнутри. Постой на решётке или постучи. За ответ по вспышке поезд подождёт ещё секунду.',
      },
    }),
  },
  {
    id: 'sluice-dried',
    speaker: 'guide',
    ru: 'Вода ушла. А голос остался.',
    de: 'Das Wasser ist weg. Die Stimme bleibt.',
    en: 'The water is gone. The voice stayed.',
  },
  {
    id: 'sluice-open',
    speaker: 'guide',
    ru: 'Открылся шлюз. В метро во время прилива нажми «Импульс» в воде. У тебя и группы будет 4,5 секунды на переход. Один раз за прилив.',
    de: 'Die Schleuse ist offen. Im Wasser bei Flut in der Metro Puls drücken. Deine Gruppe und du haben 4,5 Sekunden zum Überqueren. Einmal pro Flut.',
    en: 'Sluice open. Use Pulse in the flooded metro during a surge to buy your group 4.5 seconds to cross. Once per surge.',
    ...(forRecording && {
      spoken: {
        ru: 'Открылся шлюз. В метро во время прилива нажми импульс в воде. У тебя и группы будет четыре с половиной секунды на переход. Один раз за прилив.',
        de: 'Die Schleuse ist offen. Im Wasser bei Flut in der Metro Puls drücken. Deine Gruppe und du haben viereinhalb Sekunden zum Überqueren. Einmal pro Flut.',
        en: 'Sluice open. Use Pulse in the flooded metro during a surge to buy your group four and a half seconds to cross. Once per surge.',
      },
    }),
  },
  {
    id: 'sluice-counter',
    speaker: 'guide',
    ru: 'На схеме труб обведена южная касса в метро. Ближайший спуск за Цехом, на Рыбном ряду.',
    de: 'Auf dem Rohrplan ist der Südschalter eingekreist. Hinter dem Werk führt die Treppe am Fischmarkt zur Metro.',
    en: 'The pipes lead to the south ticket office in the metro. Take the Fish Market stairs just past the Works.',
    ...(forRecording && {
      spoken: { ru: 'На схеме труб обведена южная касса в метро. Ближайший спуск за цэхом, на Рыбном ряду.' },
    }),
  },
  {
    id: 'sluice-journal',
    speaker: 'guide',
    ru: 'Шлюз открыт. Смотри журнал.',
    de: 'Schleuse offen. Sieh ins Logbuch.',
    en: 'Sluice open. Check the log.',
  },
  {
    id: 'sluice-pipe',
    speaker: 'guide',
    ru: 'Из трубы шёпот.',
    de: 'Aus dem Rohr ein Flüstern.',
    en: 'A whisper in the pipe.',
  },
  {
    id: 'sluice-whisper',
    speaker: 'vera',
    ru: 'Дыши. Я держу',
    de: 'Atme. Ich halte die Tür.',
    en: 'Breathe. I’ve got it.',
    ...(forRecording && {
      direction: 'A close whisper through the pipe, trying to comfort your sister. Keep the consonants clear.',
      spoken: { de: 'Atme weiter, ich halte die Tür auf.', en: 'Take a breath, I’ve got the door.' },
    }),
  },
  {
    id: 'metro-tag',
    speaker: 'guide',
    ru: 'Бирка на чемодане.',
    de: 'Am Koffer hängt ein Zettel.',
    en: 'A suitcase tag reads',
    ...(forRecording && {
      spoken: { en: 'A suitcase tag reads.' },
    }),
  },
  {
    id: 'metro-light',
    speaker: 'vera',
    ru: 'Ника, в поезде есть место для всех. В южной кассе я оставила тебе свет',
    de: 'Nika, im Zug ist Platz für alle. Am Südschalter habe ich dir Licht hinterlassen.',
    en: 'Nika, there’s room on that train for everyone. I left you a light at the south ticket office.',
    ...(forRecording && {
      spoken: {
        de: 'Nika, im Zug ist Platz für alle. Am Schalter im Süden habe ich das Licht für dich angelassen.',
        en: 'Neeka, there’s room on that train for everyone. Your light is on at the south ticket office.',
        ru: 'Ника, в поезде есть место для всех. В южной кассе я оставила тебе свет.',
      },
    }),
  },
  {
    id: 'metro-case',
    speaker: 'guide',
    ru: '. Внутри батарея и билет без даты.',
    de: 'Eine Zelle und ein undatiertes Ticket.',
    en: 'Inside, a cell and an undated ticket.',
    ...(forRecording && {
      spoken: { de: 'Eine Zelle und eine Fahrkarte ohne Datum.' },
    }),
  },
  {
    id: 'metro-sketch',
    speaker: 'guide',
    ru: 'На обороте билета чертёж знакомой решётки.',
    de: 'Auf dem Ticket ist das Gitter skizziert.',
    en: 'A sketch of the grate on the back of the ticket.',
    ...(forRecording && {
      spoken: { ru: 'На обратной стороне билета чертёж знакомой решётки.' },
    }),
  },
  {
    id: 'metro-count',
    speaker: 'vera',
    ru: 'Ника, в детстве ты не умела задерживать дыхание. Я всё ещё считаю за тебя. Раз, два…',
    de: 'Nika, als Kind konntest du nie die Luft anhalten. Ich zähle immer noch für dich. Eins, zwei…',
    en: 'Nika, you never could hold your breath as a kid. I still count for you. One, two…',
    ...(forRecording && {
      direction: 'Counting for your sister. Tenderly, softly. Finish with two distinct counts.',
      spoken: {
        de: 'Als Kind konntest du nie die Luft anhalten, Nika. Ich zähle immer noch für dich. Eins, zwei.',
        en: 'Neeka, you never could hold your breath as a kid. I still count for you. One, two…',
      },
    }),
  },
  {
    id: 'metro-scheme',
    speaker: 'guide',
    ru: 'На обороте билета схема шлюза.',
    de: 'Auf dem Ticket ein Schleusenplan.',
    en: 'A sluice diagram on the ticket.',
    ...(forRecording && {
      spoken: { ru: 'На обратной стороне билета схема шлюза.' },
    }),
  },
  {
    id: 'metro-washed',
    speaker: 'guide',
    ru: 'Дальше бумага размокла.',
    de: 'Der Rest ist verwaschen.',
    en: 'The rest washed away.',
  },
  {
    id: 'sluice-second',
    speaker: 'guide',
    ru: '⑦ +1 s',
    de: '⑦ +1 s',
    en: '⑦ +1 s',
    ...(forRecording && {
      spoken: {
        ru: 'Поезд подождёт ещё секунду.',
        de: 'Der Zug wartet eine Sekunde länger.',
        en: 'The train will wait another second.',
      },
    }),
  },
  {
    id: 'metro-train-29',
    speaker: 'guide',
    ru: 'Две помпы дадут один пуск. Можно осушить всё метро навсегда. Или отправить поезд за одной группой и успеть встретить её у выхода за 29 секунд. Второго пуска не будет.',
    de: 'Zwei Pumpen erlauben einen Start. Lege die Metro für immer trocken. Oder schick den Zug zu einer Gruppe und erreiche in 29 Sekunden ihren Ausgang. Es gibt keinen zweiten Start.',
    en: 'Two pumps give us one start. Drain the entire subway for good. Or send a train to one group and reach its exit in 29 seconds. There won’t be a second start.',
    ...(forRecording && {
      spoken: {
        ru: 'Две помпы дадут один пуск. Можно осушить всё метро навсегда. Или отправить поезд за одной группой и успеть встретить её у выхода за двадцать девять секунд. Второго пуска не будет.',
        de: 'Zwei Pumpen erlauben einen Start. Lege die Metro für immer trocken. Oder schick den Zug zu einer Gruppe und erreiche in neunundzwanzig Sekunden ihren Ausgang. Es gibt keinen zweiten Start.',
        en: 'Two pumps give us one start. Drain the entire subway for good. Or send a train to one group and reach its exit in twenty-nine seconds. There won’t be a second start.',
      },
    }),
  },
  {
    id: 'metro-train-30',
    speaker: 'guide',
    ru: 'Две помпы дадут один пуск. Можно осушить всё метро навсегда. Или отправить поезд за одной группой и успеть встретить её у выхода за 30 секунд. Второго пуска не будет.',
    de: 'Zwei Pumpen erlauben einen Start. Lege die Metro für immer trocken. Oder schick den Zug zu einer Gruppe und erreiche in 30 Sekunden ihren Ausgang. Es gibt keinen zweiten Start.',
    en: 'Two pumps give us one start. Drain the entire subway for good. Or send a train to one group and reach its exit in 30 seconds. There won’t be a second start.',
    ...(forRecording && {
      spoken: {
        ru: 'Две помпы дадут один пуск. Можно осушить всё метро навсегда. Или отправить поезд за одной группой и успеть встретить её у выхода за тридцать секунд. Второго пуска не будет.',
        de: 'Zwei Pumpen erlauben einen Start. Lege die Metro für immer trocken. Oder schick den Zug zu einer Gruppe und erreiche in dreißig Sekunden ihren Ausgang. Es gibt keinen zweiten Start.',
        en: 'Two pumps give us one start. Drain the entire subway for good. Or send a train to one group and reach its exit in thirty seconds. There won’t be a second start.',
      },
    }),
  },
  {
    id: 'metro-train-31',
    speaker: 'guide',
    ru: 'Две помпы дадут один пуск. Можно осушить всё метро навсегда. Или отправить поезд за одной группой и успеть встретить её у выхода за 31 секунду. Второго пуска не будет.',
    de: 'Zwei Pumpen erlauben einen Start. Lege die Metro für immer trocken. Oder schick den Zug zu einer Gruppe und erreiche in 31 Sekunden ihren Ausgang. Es gibt keinen zweiten Start.',
    en: 'Two pumps give us one start. Drain the entire subway for good. Or send a train to one group and reach its exit in 31 seconds. There won’t be a second start.',
    ...(forRecording && {
      spoken: {
        ru: 'Две помпы дадут один пуск. Можно осушить всё метро навсегда. Или отправить поезд за одной группой и успеть встретить её у выхода за тридцать одну секунду. Второго пуска не будет.',
        de: 'Zwei Pumpen erlauben einen Start. Lege die Metro für immer trocken. Oder schick den Zug zu einer Gruppe und erreiche in einunddreißig Sekunden ihren Ausgang. Es gibt keinen zweiten Start.',
        en: 'Two pumps give us one start. Drain the entire subway for good. Or send a train to one group and reach its exit in thirty-one seconds. There won’t be a second start.',
      },
    }),
  },
  {
    id: 'metro-train-32',
    speaker: 'guide',
    ru: 'Две помпы дадут один пуск. Можно осушить всё метро навсегда. Или отправить поезд за одной группой и успеть встретить её у выхода за 32 секунды. Второго пуска не будет.',
    de: 'Zwei Pumpen erlauben einen Start. Lege die Metro für immer trocken. Oder schick den Zug zu einer Gruppe und erreiche in 32 Sekunden ihren Ausgang. Es gibt keinen zweiten Start.',
    en: 'Two pumps give us one start. Drain the entire subway for good. Or send a train to one group and reach its exit in 32 seconds. There won’t be a second start.',
    ...(forRecording && {
      spoken: {
        ru: 'Две помпы дадут один пуск. Можно осушить всё метро навсегда. Или отправить поезд за одной группой и успеть встретить её у выхода за тридцать две секунды. Второго пуска не будет.',
        de: 'Zwei Pumpen erlauben einen Start. Lege die Metro für immer trocken. Oder schick den Zug zu einer Gruppe und erreiche in zweiunddreißig Sekunden ihren Ausgang. Es gibt keinen zweiten Start.',
        en: 'Two pumps give us one start. Drain the entire subway for good. Or send a train to one group and reach its exit in thirty-two seconds. There won’t be a second start.',
      },
    }),
  },
] as const
