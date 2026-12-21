import { forRecording } from './recording'

export const linesDirections = [
  {
    id: 'place-works',
    speaker: 'guide',
    ru: 'Укрытие • Цех',
    de: 'Schutzraum • Werk',
    en: 'Shelter • The Works',
    ...(forRecording && {
      spoken: { de: 'Schutzraum im Werk.', ru: 'Укрытие • Цех.', en: 'Shelter • The Works.' },
    }),
  },
  {
    id: 'place-cinema',
    speaker: 'guide',
    ru: 'Укрытие • Кино',
    de: 'Schutzraum • Kino',
    en: 'Shelter • Cinema',
    ...(forRecording && {
      spoken: { ru: 'Укрытие • Кино.', de: 'Schutzraum • Kino.', en: 'Shelter • Cinema.' },
    }),
  },
  {
    id: 'place-dock',
    speaker: 'guide',
    ru: 'Укрытие • Док',
    de: 'Schutzraum • Dock',
    en: 'Shelter • Dock',
    ...(forRecording && {
      spoken: { ru: 'Укрытие • Док.', de: 'Schutzraum • Dock.', en: 'Shelter • Dock.' },
    }),
  },
  {
    id: 'place-bus',
    speaker: 'guide',
    ru: 'Автобус №7',
    de: 'Bus Nr. 7',
    en: 'Bus No. 7',
    ...(forRecording && {
      spoken: { ru: 'Автобус номер семь.', de: 'Bus Nummer sieben.', en: 'Bus number seven.' },
    }),
  },
  {
    id: 'place-clinic',
    speaker: 'guide',
    ru: 'Клиника',
    de: 'Klinik',
    en: 'Clinic',
    ...(forRecording && {
      spoken: { de: 'Die Klinik.', ru: 'Клиника.', en: 'Clinic.' },
    }),
  },
  {
    id: 'place-bridge',
    speaker: 'guide',
    ru: 'Разводной мост',
    de: 'Klappbrücke',
    en: 'Drawbridge',
    ...(forRecording && {
      spoken: { ru: 'Разводной мост.', de: 'Klappbrücke.', en: 'Drawbridge.' },
    }),
  },
  {
    id: 'place-jammer',
    speaker: 'guide',
    ru: 'Глушитель',
    de: 'Störsender',
    en: 'Jammer',
    ...(forRecording && {
      spoken: { en: 'Signal jammer.', ru: 'Глушитель.', de: 'Störsender.' },
    }),
  },
  {
    id: 'place-station',
    speaker: 'guide',
    ru: 'Студия 89.9',
    de: 'Studio 89.9',
    en: 'Studio 89.9',
    ...(forRecording && {
      spoken: {
        ru: 'Студия восемьдесят девять и девять.',
        de: 'Studio neunundachtzig Komma neun.',
        en: 'Studio eighty-nine point nine.',
      },
    }),
  },
  {
    id: 'place-garage',
    speaker: 'guide',
    ru: 'Бокс Веги',
    de: 'Vegas Garage',
    en: 'Vega’s garage',
    ...(forRecording && {
      spoken: { ru: 'Бокс Веги.', de: 'Vegas Garage.', en: 'Vega’s garage.' },
    }),
  },
  {
    id: 'place-salt',
    speaker: 'guide',
    ru: 'Закусочная «Соль»',
    de: 'Imbiss Salz',
    en: 'Salt Diner',
    ...(forRecording && {
      spoken: { de: 'Der Imbiss Salz.', en: 'Salt Diner.' },
    }),
  },
  {
    id: 'place-rooftop',
    speaker: 'guide',
    ru: 'Крыша депо',
    de: 'Depotdach',
    en: 'Depot roof',
    ...(forRecording && {
      spoken: { en: 'The roof of the depot.', ru: 'Крыша депо.', de: 'Depotdach.' },
    }),
  },
  {
    id: 'place-container',
    speaker: 'guide',
    ru: 'Контейнер 07',
    de: 'Container 07',
    en: 'Container 07',
    ...(forRecording && {
      spoken: { ru: 'Контейнер ноль семь.', de: 'Container Nummer null sieben.', en: 'Container oh seven.' },
    }),
  },
  {
    id: 'place-temple',
    speaker: 'guide',
    ru: 'Храм дождя',
    de: 'Regentempel',
    en: 'Rain Shrine',
    ...(forRecording && {
      spoken: { ru: 'Храм дождя.', de: 'Regentempel.', en: 'Rain Shrine.' },
    }),
  },
  {
    id: 'place-alley',
    speaker: 'guide',
    ru: 'Глухой переулок',
    de: 'Sackgasse',
    en: 'Blind Alley',
    ...(forRecording && {
      spoken: { ru: 'Глухой переулок.', de: 'Sackgasse.', en: 'Blind Alley.' },
    }),
  },
  {
    id: 'place-beacon',
    speaker: 'guide',
    ru: 'Сломанный маяк',
    de: 'Kaputter Leuchtturm',
    en: 'Broken beacon',
    ...(forRecording && {
      spoken: { ru: 'Сломанный маяк.', de: 'Kaputter Leuchtturm.', en: 'Broken beacon.' },
    }),
  },
  {
    id: 'place-sea',
    speaker: 'guide',
    ru: 'Станция «Море»',
    de: 'Station Meer',
    en: 'Sea Station',
    ...(forRecording && {
      spoken: { de: 'Station Meer.', en: 'Sea Station.' },
    }),
  },
  {
    id: 'place-tide',
    speaker: 'guide',
    ru: 'Запас прилива',
    de: 'Flutreserve',
    en: 'Tide reserve',
    ...(forRecording && {
      spoken: { ru: 'Запас прилива.', de: 'Flutreserve.', en: 'Tide reserve.' },
    }),
  },
  {
    id: 'place-ferry',
    speaker: 'guide',
    ru: 'Паромная касса',
    de: 'Fährtickets',
    en: 'Ferry office',
    ...(forRecording && {
      spoken: { de: 'Tickets für die Fähre.', ru: 'Паромная касса.', en: 'Ferry office.' },
    }),
  },
  {
    id: 'place-fish',
    speaker: 'guide',
    ru: 'Метро • Рыбный ряд',
    de: 'Metro • Fischmarkt',
    en: 'Metro • Fish Market',
    ...(forRecording && {
      spoken: { de: 'U-Bahn am Fischmarkt.', ru: 'Станция метро «Рыбный ряд».', en: 'Metro • Fish Market.' },
    }),
  },
  {
    id: 'place-radio',
    speaker: 'guide',
    ru: 'Метро • Эфир',
    de: 'Metro • Studio',
    en: 'Metro • Airwaves',
    ...(forRecording && {
      spoken: { ru: 'Эфир. Станция метро.', de: 'Metro • Studio.', en: 'Metro • Airwaves.' },
    }),
  },
  {
    id: 'place-screen',
    speaker: 'guide',
    ru: 'Метро • Экран',
    de: 'Metro • Leinwand',
    en: 'Metro • Silver Screen',
    ...(forRecording && {
      spoken: { ru: 'Экран. Станция метро.', de: 'Metro • Leinwand.', en: 'Metro • Silver Screen.' },
    }),
  },
  {
    id: 'place-shipyard',
    speaker: 'guide',
    ru: 'Метро • Верфь',
    de: 'Metro • Werft',
    en: 'Metro • Shipyard',
    ...(forRecording && {
      spoken: { de: 'Die U-Bahn an der Werft.', ru: 'Станция метро «Верфь».', en: 'Metro • Shipyard.' },
    }),
  },
  {
    id: 'place-west',
    speaker: 'guide',
    ru: 'Западная помпа',
    de: 'Westpumpe',
    en: 'West pump',
    ...(forRecording && {
      spoken: { de: 'Die Pumpe im Westen.', ru: 'Западная помпа.', en: 'West pump.' },
    }),
  },
  {
    id: 'place-east',
    speaker: 'guide',
    ru: 'Восточная помпа',
    de: 'Ostpumpe',
    en: 'East pump',
    ...(forRecording && {
      spoken: { de: 'Die Pumpe im Osten.', ru: 'Восточная помпа.', en: 'East pump.' },
    }),
  },
  {
    id: 'place-north',
    speaker: 'guide',
    ru: 'Северная помпа',
    de: 'Nordpumpe',
    en: 'North pump',
    ...(forRecording && {
      spoken: { de: 'Die Pumpe im Norden.', ru: 'Северная помпа.', en: 'North pump.' },
    }),
  },
  {
    id: 'place-ghost',
    speaker: 'guide',
    ru: 'Поезд-призрак',
    de: 'Geisterzug',
    en: 'Ghost train',
    ...(forRecording && {
      spoken: { ru: 'Поезд-призрак.', de: 'Geisterzug.', en: 'Ghost train.' },
    }),
  },
  {
    id: 'place-lost',
    speaker: 'guide',
    ru: 'Касса забытого',
    de: 'Fundbüro',
    en: 'Lost property',
    ...(forRecording && {
      spoken: { de: 'Das Fundbüro.', ru: 'Касса забытого.', en: 'Lost property.' },
    }),
  },
  {
    id: 'place-hood',
    speaker: 'guide',
    ru: 'Соль на капоте',
    de: 'Salz auf der Haube',
    en: 'Salt on the bonnet',
    ...(forRecording && {
      spoken: { ru: 'Соль на капоте.', de: 'Salz auf der Haube.', en: 'Salt on the bonnet.' },
    }),
  },
  {
    id: 'place-ring',
    speaker: 'guide',
    ru: 'Старое кольцо',
    de: 'Wendeschleife',
    en: 'The old terminus',
    ...(forRecording && {
      spoken: { ru: 'Старое кольцо.', de: 'Wendeschleife.', en: 'The old terminus.' },
    }),
  },
  {
    id: 'place-dance',
    speaker: 'guide',
    ru: 'Танцпол на двоих',
    de: 'Tanzfläche für zwei',
    en: 'Dance for two',
    ...(forRecording && {
      spoken: { ru: 'Танцпол на двоих.', de: 'Tanzfläche für zwei.', en: 'Dance for two.' },
    }),
  },
  {
    id: 'place-star',
    speaker: 'guide',
    ru: 'Звезда над водой',
    de: 'Stern am Wasser',
    en: 'Star on the water',
    ...(forRecording && {
      spoken: { ru: 'Звезда над водой.', de: 'Stern am Wasser.', en: 'Star on the water.' },
    }),
  },
  {
    id: 'place-swing',
    speaker: 'guide',
    ru: 'Двор с качелями',
    de: 'Hof mit Schaukel',
    en: 'Swing yard',
    ...(forRecording && {
      spoken: { ru: 'Двор с качелями.', de: 'Hof mit Schaukel.', en: 'Swing yard.' },
    }),
  },
  {
    id: 'place-b-side',
    speaker: 'guide',
    ru: 'Обратная сторона',
    de: 'Rückseite',
    en: 'The flip side',
    ...(forRecording && {
      spoken: { ru: 'Обратная сторона.', de: 'Rückseite.', en: 'The flip side.' },
    }),
  },
  {
    id: 'lead-store',
    speaker: 'guide',
    ru: 'Западный склад',
    de: 'Westlager',
    en: 'West warehouse',
    ...(forRecording && {
      spoken: { ru: 'Западный склад.', de: 'Westlager.', en: 'West warehouse.' },
    }),
  },
  {
    id: 'lead-shore',
    speaker: 'guide',
    ru: 'Северный берег',
    de: 'Nordufer',
    en: 'North bank',
    ...(forRecording && {
      spoken: { de: 'Das Nordufer.', ru: 'Северный берег.', en: 'North bank.' },
    }),
  },
  {
    id: 'lead-rail',
    speaker: 'guide',
    ru: 'Южные перила',
    de: 'Südgeländer',
    en: 'South railing',
    ...(forRecording && {
      spoken: { ru: 'Южные перила.', de: 'Südgeländer.', en: 'South railing.' },
    }),
  },
  {
    id: 'lead-lada',
    speaker: 'guide',
    ru: 'У ворот выбери «Вывести группу». Лада ждёт с десятью рабочими.',
    de: 'Am Tor wartet Lada mit zehn Leuten. Wähle „Gruppe führen“.',
    en: 'Lada and ten workers are at the gate. Choose “Lead group”.',
    ...(forRecording && {
      spoken: { ru: 'У ворот выбери «Вывести группу». Тебя ждут Лада и десять рабочих.' },
    }),
  },
  {
    id: 'lead-maya',
    speaker: 'guide',
    ru: 'Забери труппу Майи у кинотеатра. Путь лежит через западный мост.',
    de: 'Hol Mayas Truppe beim Kino ab. Die Westbrücke führt dorthin.',
    en: 'Meet Maya’s troupe at the cinema by the west crossing.',
  },
  {
    id: 'lead-egor',
    speaker: 'guide',
    ru: 'На верфи осталась ночная смена. Егор разбудит их, когда подойдёшь.',
    de: 'Die Nachtschicht ist noch am Dock. Egor weckt sie, wenn du kommst.',
    en: 'The night shift is still at the dock. Egor will wake them when you arrive.',
    ...(forRecording && {
      spoken: {
        en: 'The night shift is still at the dock. Yeh-gor will wake them when you arrive.',
        ru: 'На верфи осталась ночная смена. Егор разбудит их, когда подойдёшь.',
        de: 'Die Nachtschicht ist noch am Dock. Jegór weckt sie, wenn du kommst.',
      },
    }),
  },
  {
    id: 'lead-phone',
    speaker: 'guide',
    ru: 'За складом ищи красную трубку. Включи FM, выставь 89,2 и сними пеленг у телефона.',
    de: 'Such den roten Hörer am Westlager. Stelle FM auf 89,2 und peile direkt am Telefon.',
    en: 'Find the red handset by the warehouse. Turn on FM, tune to 89.2 and take a bearing at the phone.',
    ...(forRecording && {
      spoken: {
        ru: 'За складом ищи красную трубку. Включи эф эм, выставь восемьдесят девять и два. Сделай замЕр у телефона.',
        de: 'Such den roten Hörer am Westlager. Stelle FM auf neunundachtzig Komma zwei und peile direkt am Telefon.',
        en: 'Find the red handset by the warehouse. Turn on FM, tune to eighty-nine point two and take a bearing at the phone.',
      },
    }),
  },
  {
    id: 'lead-cabinet',
    speaker: 'guide',
    ru: 'Найди полосатый шкаф на севере. Сними у него пеленг на 91,3. Внутри три лампы.',
    de: 'Suche den gestreiften Kasten am Nordufer. Peile dort auf 91,3. Drinnen sind drei Lampen.',
    en: 'Find the striped cabinet to the north. Take a bearing at 91.3 beside it. There are three lights inside.',
    ...(forRecording && {
      spoken: {
        ru: 'Найди полосатый шкаф на севере. Сделай замЕр у шкафа на частоте девяносто один и три. Внутри три лампы.',
        de: 'Suche den gestreiften Kasten am Nordufer. Peile dort auf einundneunzig Komma drei. Drinnen sind drei Lampen.',
        en: 'Find the striped cabinet to the north. Take a bearing at ninety-one point three beside it. There are three lights inside.',
      },
    }),
  },
  {
    id: 'lead-buoy',
    speaker: 'guide',
    ru: 'У оранжевого буя сними пеленги на 88,8 и 91,0. Ответь на ритм в обратном порядке.',
    de: 'Peile an der orangefarbenen Boje auf 88,8 und 91,0. Klopfe den Rhythmus rückwärts.',
    en: 'Take bearings at 88.8 and 91.0 by the orange buoy. Play the rhythm back in reverse.',
    ...(forRecording && {
      spoken: {
        ru: 'Ищи оранжевый буй. Сделай два замЕра. Один на частоте восемьдесят восемь и восемь, другой на девяносто один и ноль. Повтори ритм в обратном порядке.',
        de: 'Peile an der orangefarbenen Boje auf achtundachtzig Komma acht und einundneunzig Komma null. Klopfe den Rhythmus rückwärts.',
        en: 'Take bearings at eighty-eight point eight and ninety-one point zero by the orange buoy. Play the rhythm back in reverse.',
      },
    }),
  },
  {
    id: 'lead-tape',
    speaker: 'guide',
    ru: 'Войди в студию. Под лампой лежит кассета со звонком Веры.',
    de: 'Geh ins Studio. Unter der Lampe liegt das Band mit Veras Anruf.',
    en: 'Enter the studio. The tape of Vera’s call is under the lamp.',
  },
  {
    id: 'lead-bill',
    speaker: 'guide',
    ru: 'Зайди в «Соль». На чеке у столика есть ещё один номер.',
    de: 'Im Imbiss Salz steht auf dem Bon am Tisch noch eine Nummer.',
    en: 'Go inside Salt Diner. There’s another number on the receipt by the table.',
    ...(forRecording && {
      spoken: {
        ru: 'Зайди в «Соль». У столика есть чек с ещё одним номером.',
        de: 'Auf dem Beleg am Tisch im Imbiss Salz steht noch eine Nummer.',
      },
    }),
  },
  {
    id: 'lead-knock',
    speaker: 'guide',
    ru: 'Постучи в стекло семёрки вместе с Никой.',
    de: 'Klopf mit Nika ans Fenster der Sieben.',
    en: 'Knock on the window of the Seven with Nika.',
  },
  {
    id: 'lead-studio',
    speaker: 'guide',
    ru: 'У студии выбери эфир. Назвать имена или скрыть людей от патруля?',
    de: 'Wähle am Studio eine Sendung. Namen nennen oder die Leute vor der Patrouille schützen?',
    en: 'Choose a broadcast at the studio. Share the names or shield people from patrols?',
  },
  {
    id: 'lead-barge',
    speaker: 'guide',
    ru: 'Баржа у западного пирса. Подойди к красному зонту и пригласи сестёр на чай.',
    de: 'Das Schiff liegt am Westpier. Geh zum roten Schirm und lade die Schwestern zum Tee ein.',
    en: 'The barge is at West Pier. Find the red umbrella and invite the sisters to tea.',
  },
  {
    id: 'lead-free',
    speaker: 'guide',
    ru: 'Баржу держат в заливе. Освободи три причала и победи Смотрителя, чтобы Вера сошла на берег.',
    de: 'Das Schiff sitzt fest. Befreie drei Kais und besiege den Wächter, damit Vera an Land kann.',
    en: 'The barge is trapped. Free three quays and beat the Warden so Vera can come ashore.',
    ...(forRecording && {
      spoken: { en: 'The barge is trapped. Free three docks and beat the Warden so Vera can come ashore.' },
    }),
  },
  {
    id: 'lead-choir',
    speaker: 'guide',
    ru: 'Три эха откроют общий эфир. В храме дождя остались подсказки.',
    de: 'Drei Echos ermöglichen den Chor. Hinweise findest du am Regenschrein.',
    en: 'Three echoes unlock a shared broadcast. Look for clues at the Rain Shrine.',
  },
  {
    id: 'journal-ashore',
    speaker: 'guide',
    ru: 'Вера на берегу. Ника ждёт вас у окна семёрки.',
    de: 'Vera ist an Land. Nika wartet am Fenster der Sieben auf euch.',
    en: 'Vera is ashore. Nika is waiting at the window of the Seven.',
  },
  {
    id: 'journal-seat',
    speaker: 'guide',
    ru: 'У всех сорока двух теперь есть место. У Веры остался билет. Можем позвать её по радио из семёрки.',
    de: 'Alle 42 haben einen Platz. Veras Fahrkarte ist noch da. Wir können sie aus der Sieben anfunken.',
    en: 'All 42 have a seat. Vera still has a ticket. We can radio her from the Seven.',
    ...(forRecording && {
      spoken: {
        de: 'Alle zweiundvierzig haben einen Platz. Veras Fahrkarte ist noch da. Wir können sie aus der Sieben anfunken.',
        en: 'All forty-two have a seat. Vera still has a ticket. We can radio her from the Seven.',
      },
    }),
  },
  {
    id: 'journal-sisters',
    speaker: 'guide',
    ru: 'Сёстры едут вместе. Впервые за три года Руслан не пересчитывает пустые места.',
    de: 'Die Schwestern fahren zusammen. Zum ersten Mal seit drei Jahren zählt Ruslan keine leeren Plätze.',
    en: 'The sisters are riding together. For the first time in three years, Ruslan isn’t counting empty seats.',
    ...(forRecording && {
      spoken: {
        en: 'The sisters are riding together. For the first time in three years, Roos-lahn isn’t counting empty seats.',
        de: 'Die Schwestern fahren zusammen. Zum ersten Mal seit drei Jahren muss der Fahrer, Rußlaan, keine leeren Plätze zählen.',
      },
    }),
  },
  {
    id: 'journal-light',
    speaker: 'guide',
    ru: 'На семёрке горит свет для Веры. Его видно с баржи. Осталось встретить её на берегу.',
    de: 'Das Licht in der Sieben brennt für Vera. Vom Schiff aus sieht sie es. Jetzt muss sie noch an Land.',
    en: 'They left a light on for Vera in the Seven. She can see it from the barge. Now to bring her ashore.',
  },
  {
    id: 'journal-steps',
    speaker: 'guide',
    ru: 'Шаги за спиной стихли? Дождись группы. Подведи всех к зелёному кресту и прими людей.',
    de: 'Keine Schritte mehr hinter dir? Warte auf die Gruppe. Bring alle zum grünen Kreuz und nimm sie auf.',
    en: 'No footsteps behind you? Wait for the others. Lead everyone to the green cross and check them in.',
  },
  {
    id: 'journal-studio',
    speaker: 'guide',
    ru: 'По списку все на месте. Пора дать им голоса. Ника ждёт у пульта в студии.',
    de: 'Die Liste ist vollständig. Jetzt sollen alle zu Wort kommen. Nika wartet am Mischpult.',
    en: 'Everyone on the list is safe. Let them speak. Nika is waiting at the studio desk.',
  },
  {
    id: 'journal-ferry',
    speaker: 'guide',
    ru: 'Город услышал эфир. Вера вышла на связь. Ещё одно укрытие ждёт помощи.',
    de: 'Die Stadt hat uns gehört. Vera ist am Funk. Ein Schutzraum wartet noch auf Hilfe.',
    en: 'The city heard us. Vera is on the line. One shelter is still waiting for help.',
  },
  {
    id: 'journal-machine',
    speaker: 'guide',
    ru: 'Вера жива. Автомат повторял старый звонок, пока она стучала с баржи. Теперь надо дать слово людям из укрытий.',
    de: 'Vera lebt. Der Automat spielte alte Anrufe ab, während sie vom Schiff klopfte. Jetzt sollen die Menschen in den Schutzräumen sprechen.',
    en: 'Vera is alive. The machine was playing old calls while she tapped from the barge. Now let the people in the shelters speak.',
  },
  {
    id: 'journal-saved',
    speaker: 'guide',
    ru: 'Спасены все сорок два человека из списка. Сестры Ники в нём нет. Откуда доносится стук?',
    de: 'Alle 42 auf der Liste sind in Sicherheit. Nikas Schwester steht nicht darauf. Woher kommt das Klopfen?',
    en: 'All 42 on the list are safe. Nika’s sister isn’t on it. Where is the knocking coming from?',
    ...(forRecording && {
      spoken: {
        de: 'Alle zweiundvierzig auf der Liste sind in Sicherheit. Nikas Schwester steht nicht darauf. Woher kommt das Klopfen?',
        en: 'All forty-two on the list are safe. Nika’s sister isn’t on it. Where is the knocking coming from?',
      },
    }),
  },
  {
    id: 'journal-on-air',
    speaker: 'guide',
    ru: 'Первая передача ушла в эфир. Осталась одна группа. А Вера так и не назвала себя.',
    de: 'Die erste Sendung ist draußen. Eine Gruppe fehlt noch. Von Vera fehlt jede Spur.',
    en: 'The first broadcast went out. One group is still out there. Vera hasn’t checked in.',
  },
  {
    id: 'journal-two',
    speaker: 'guide',
    ru: 'Две группы добрались до укрытия. Теперь хватит рук крутить генератор студии. Эфир поможет третьей.',
    de: 'Zwei Gruppen sind in Sicherheit. Jetzt können sie den Studiogenerator antreiben und der dritten Gruppe helfen.',
    en: 'Two groups made it. Enough hands to turn the studio generator. A broadcast could help the last group.',
    ...(forRecording && {
      spoken: {
        de: 'Zwei Gruppen sind in Sicherheit. Gemeinsam können sie den Generator im Studio antreiben und so der dritten Gruppe helfen.',
      },
    }),
  },
  {
    id: 'journal-pair',
    speaker: 'guide',
    ru: 'Обе линии сошлись под пирсом. Один провод идёт к автомату, другой уходит в воду.',
    de: 'Beide Leitungen treffen sich unter dem Pier. Eine führt zum Automaten, die andere ins Wasser.',
    en: 'Both lines meet under the pier. One wire feeds a machine. The other disappears into the water.',
  },
  {
    id: 'journal-calls',
    speaker: 'guide',
    ru: 'Слова Веры нарезали из старых звонков. Осталось проверить, кому принадлежит стук.',
    de: 'Veras Worte stammen aus alten Anrufen. Aber wer klopft da?',
    en: 'Vera’s words were spliced from old calls. Who is making that sound?',
  },
  {
    id: 'journal-connected',
    speaker: 'guide',
    ru: 'Диспетчерский шкаф снова работает. Проверь вторую линию у склада.',
    de: 'Der Schaltkasten läuft wieder. Prüfe die zweite Leitung am Lager.',
    en: 'The dispatch cabinet is back on. Check the other line by the warehouse.',
  },
  {
    id: 'journal-phone',
    speaker: 'guide',
    ru: 'На кассете Вера оставила частоту 89,2. У западного склада ищи телефон с красной трубкой.',
    de: 'Vera hat 89,2 auf die Kassette geschrieben. Am Westlager steht ein Telefon mit rotem Hörer.',
    en: 'Vera wrote 89.2 on the tape. Look for a phone with a red handset by the west warehouse.',
    ...(forRecording && {
      spoken: {
        ru: 'На кассете Вера оставила частоту восемьдесят девять и два. Телефон с красной трубкой стоит у западного склада.',
        de: 'Auf der Kassette steht Veras Handschrift. Neunundachtzig Komma zwei. Beim Westlager steht ein Telefon mit rotem Hörer.',
        en: 'Vera wrote eighty-nine point two on the tape. Look for a phone with a red handset by the west warehouse.',
      },
    }),
  },
  {
    id: 'journal-first',
    speaker: 'guide',
    ru: 'Первая группа в безопасности. У Ники в студии есть запись звонка с затопленной остановки. Она узнала голос сестры.',
    de: 'Die erste Gruppe ist sicher. Nika hat im Studio den Anruf von der versunkenen Haltestelle aufgenommen. Es ist die Stimme ihrer Schwester.',
    en: 'The first group is safe. Nika recorded the call from the flooded stop at the studio. She recognised her sister’s voice.',
  },
  {
    id: 'journal-safe',
    speaker: 'guide',
    ru: 'Первая группа в безопасности. Когда Лада стучит в трубу, со стороны залива кто-то отвечает. У Ники есть запись.',
    de: 'Die erste Gruppe ist sicher. Wenn Lada ans Rohr klopft, antwortet jemand aus der Bucht. Nika hat es aufgenommen.',
    en: 'The first group is safe. When Lada taps the pipe someone in the bay answers. Nika has a recording.',
  },
  {
    id: 'journal-start',
    speaker: 'guide',
    ru: 'В ночь потопа Ника ждала сестру у автобуса №7. Вера пропала. Три года спустя с затопленной остановки пришёл звонок. Ника узнала её голос.',
    de: 'In der Flutnacht wartete Nika am Bus der Linie 7 auf ihre Schwester. Vera verschwand. Drei Jahre später kam ein Anruf von der versunkenen Haltestelle. Nika erkannte ihre Stimme.',
    en: 'On the night of the flood, Nika waited for her sister by bus 7. Vera vanished. Three years later, a call came from the flooded stop. Nika recognised her voice.',
    ...(forRecording && {
      spoken: {
        ru: 'В ночь потопа Ника ждала сестру у автобуса номер семь. Вера пропала. Три года спустя с затопленной остановки пришёл звонок. Ника узнала её голос.',
        de: 'In der Flutnacht wartete Nika am Bus der Linie sieben auf ihre Schwester. Vera verschwand. Drei Jahre später kam ein Anruf von der versunkenen Haltestelle. Nika erkannte ihre Stimme.',
        en: 'On the night of the flood, Nika waited for her sister by bus seven. Vera vanished. Three years later, a call came from the flooded stop. Nika recognised her voice.',
      },
    }),
  },
] as const
