import { forRecording } from './recording'

export const linesGinger = [
  {
    id: 'cat-deck',
    speaker: 'guide',
    ru: 'Дека',
    de: 'Rekorder',
    en: 'Tape deck',
    ...(forRecording && {
      spoken: { ru: 'Кассетная дэка.', de: 'Rekorder.', en: 'Tape deck.' },
    }),
  },
  {
    id: 'cat-slot',
    speaker: 'guide',
    ru: 'Пусто. В щели застрял оранжевый волосок.',
    de: 'Leer. Ein orangefarbenes Haar steckt im Schlitz.',
    en: 'Empty. A single orange hair is caught in the slot.',
  },
  {
    id: 'cat-tower',
    speaker: 'guide',
    ru: 'Мачта',
    de: 'Sendemast',
    en: 'Mast',
    ...(forRecording && {
      spoken: { ru: 'Мачта.', de: 'Sendemast.', en: 'Mast.' },
    }),
  },
  {
    id: 'cat-flashes',
    speaker: 'guide',
    ru: 'Три короткие вспышки. Перерыв. Три короткие.',
    de: 'Drei kurze Blitze. Pause. Drei kurze.',
    en: 'Three short flashes. A pause. Three short flashes.',
  },
  {
    id: 'cat-cup',
    speaker: 'guide',
    ru: 'Кружка',
    de: 'Becher',
    en: 'Mug',
    ...(forRecording && {
      spoken: { ru: 'Кружка.', de: 'Becher.', en: 'Mug.' },
    }),
  },
  {
    id: 'cat-coffee',
    speaker: 'guide',
    ru: 'Кофе холодный. На дне монетка из старого метро.',
    de: 'Kalter Kaffee. Auf dem Boden eine alte U-Bahn-Münze.',
    en: 'Cold coffee. An old subway token lies at the bottom.',
    ...(forRecording && {
      spoken: { ru: 'Кофе холодный. На дне монетка из старой подземки.' },
    }),
  },
  {
    id: 'cat-fig',
    speaker: 'guide',
    ru: 'Фикус',
    de: 'Ficus',
    en: 'Fig tree',
    ...(forRecording && {
      spoken: { ru: 'Фикус.', de: 'Ficus.', en: 'Fig tree.' },
    }),
  },
  {
    id: 'cat-earth',
    speaker: 'guide',
    ru: 'В земле следы лап. Кто-то любит высоту.',
    de: 'Pfotenabdrücke in der Erde. Jemand mag es hoch oben.',
    en: 'Paw prints in the soil. Someone likes heights.',
  },
  {
    id: 'cat-mic',
    speaker: 'guide',
    ru: 'Микрофон',
    de: 'Mikrofon',
    en: 'Microphone',
    ...(forRecording && {
      spoken: { ru: 'Микрофон.', de: 'Mikrofon.', en: 'Microphone.' },
    }),
  },
  {
    id: 'cat-hair',
    speaker: 'guide',
    ru: 'На ветрозащите шерсть. Апчхи!',
    de: 'Fell am Windschutz. Hatschi!',
    en: 'Fur on the windscreen. Achoo!',
  },
  {
    id: 'cat-screen',
    speaker: 'guide',
    ru: 'Экран',
    de: 'Monitor',
    en: 'Monitor',
    ...(forRecording && {
      spoken: { ru: 'Экран.', de: 'Monitor.', en: 'Monitor.' },
    }),
  },
  {
    id: 'cat-camera',
    speaker: 'guide',
    ru: 'Камера 07. Автобусное депо. Дождь на пустой остановке.',
    de: 'Kamera 07. Busdepot. Regen an der leeren Haltestelle.',
    en: 'Camera 07. Bus depot. Rain on an empty bus stop.',
    ...(forRecording && {
      spoken: {
        ru: 'Камера ноль семь. Автобусное дэпо. Дождь на пустой остановке.',
        de: 'Kamera null sieben. Busdepot. Regen an der leeren Haltestelle.',
        en: 'Camera oh seven. Bus depot. Rain on an empty bus stop.',
      },
    }),
  },
  {
    id: 'cat-collar',
    speaker: 'guide',
    ru: 'У Руслана пропал кот. На ошейнике камера седьмого маршрута. Загляни туда, где виден мир его глазами.',
    de: 'Ruslans Kater fehlt. Am Halsband trägt er die Kamera der Linie sieben. Wo siehst du die Welt durch seine Augen?',
    en: 'Ruslan’s cat is missing. He wears the route seven camera on his collar. Where can you see through his eyes?',
    ...(forRecording && {
      spoken: {
        de: 'Der Kater von Rußlaan fehlt. Am Halsband trägt er die Kamera der Linie sieben. Wo siehst du die Welt durch seine Augen?',
        en: 'Roos-lahn’s cat is missing. He wears the route seven camera on his collar. Where can you see through his eyes?',
      },
    }),
  },
  {
    id: 'cat-whiskers',
    speaker: 'guide',
    ru: 'Рыжая морда на секунду заслонила объектив. Кот здесь! В кадре земля и огромный зелёный лист.',
    de: 'Ein rotes Gesicht verdeckt die Linse. Er ist hier! Erde und ein riesiges grünes Blatt im Bild.',
    en: 'A ginger face fills the frame. He’s here! There’s soil and an enormous green leaf.',
  },
  {
    id: 'cat-key',
    speaker: 'guide',
    ru: 'Нашёлся ключ. Звон открытой банки разбудил кого-то в стене. Как передать этот звук на весь дом?',
    de: 'Der Schlüssel! Das Klirren der Dose weckt etwas in der Wand. Wie hört man das im ganzen Haus?',
    en: 'Found the key. A clink from the tin wakes something in the wall. How can we send that sound through the whole building?',
    ...(forRecording && {
      spoken: { ru: 'Нашёлся ключ. Звон открытой банки кого-то разбудил в стене. Как передать этот звук на весь дом?' },
    }),
  },
  {
    id: 'cat-rewind',
    speaker: 'guide',
    ru: 'Мяуканье забило весь эфир. Рыжий вылез и лёг греться прямо на кнопку перемотки. Сними его оттуда!',
    de: 'Miauen auf allen Frequenzen. Der Kater liegt auf der warmen Rückspultaste. Heb ihn hoch!',
    en: 'Meows on every channel. Ginger is warming himself on the rewind button. Pick him up!',
  },
  {
    id: 'cat-depot',
    speaker: 'guide',
    ru: 'Руслан забрал Рыжего. Гром вернул камеру на ошейник. Теперь видно, откуда кот таскает заводных мышей. Из депо!',
    de: 'Ruslan hat seinen Kater wieder. Grom hat die Kamera am Halsband befestigt. Jetzt sehen wir, woher die Blechmäuse kommen. Aus dem Depot!',
    en: 'Ruslan took Ginger home. Grom fixed the camera back on his collar. Now we know where those clockwork mice come from. The depot!',
    ...(forRecording && {
      spoken: {
        de: 'Der Fahrer Rußlaan hat seinen Kater wieder. Grom hat die Kamera am Halsband befestigt. Jetzt sehen wir, woher die Blechmäuse kommen. Aus dem Depot!',
        en: 'Roos-lahn took Ginger home. Grom fixed the camera back on his collar. Now we know where those clockwork mice come from. The depot!',
      },
    }),
  },
  {
    id: 'cat-title',
    speaker: 'guide',
    ru: 'Рыжий · Квест',
    de: 'Kater · Suche',
    en: 'Ginger · Quest',
    ...(forRecording && {
      spoken: { ru: 'Рыжий · Квест.', de: 'Kater · Suche.', en: 'Ginger · Quest.' },
    }),
  },
  {
    id: 'cat-letter',
    speaker: 'guide',
    ru: 'В листьях оранжевый ошейник без кота. За ним лежит записка Грома.',
    de: 'Zwischen den Blättern liegt das Halsband. Groms Notiz lautet',
    en: 'An orange collar in the leaves. Grom left a note.',
  },
  {
    id: 'cat-message',
    speaker: 'grom',
    ru: 'Корм в банке. Ключ под моим кофе',
    de: 'Futter in der Dose. Schlüssel unter meinem Kaffee.',
    en: 'Food in the tin. Key under my coffee.',
    ...(forRecording && {
      direction: 'A gruff older man leaving a laconic note for his colleagues. Straight, with the hint of a smile.',
      spoken: { ru: 'Корм в банке. Ключ под моим кофе.' },
    }),
  },
  {
    id: 'cat-ginger',
    speaker: 'guide',
    ru: 'Рыжий',
    de: 'Kater',
    en: 'Ginger',
    ...(forRecording && {
      spoken: { ru: 'Рыжий.', de: 'Kater.', en: 'Ginger.' },
    }),
  },
  {
    id: 'cat-link',
    speaker: 'guide',
    ru: 'Камера на ошейнике',
    de: 'Halsbandkamera',
    en: 'Collar camera',
    ...(forRecording && {
      spoken: { ru: 'Камера на ошейнике.', de: 'Halsbandkamera.', en: 'Collar camera.' },
    }),
  },
  {
    id: 'cat-watch',
    speaker: 'guide',
    ru: 'Ночной дозор',
    de: 'Nachtwache',
    en: 'Night watch',
    ...(forRecording && {
      spoken: { ru: 'Ночной дозор.', de: 'Nachtwache.', en: 'Night watch.' },
    }),
  },
  {
    id: 'cat-metro',
    speaker: 'guide',
    ru: 'Метро · рывок тратит меньше сил',
    de: 'Metro · Sprint kostet weniger Kraft',
    en: 'Metro · sprint with less effort',
    ...(forRecording && {
      spoken: {
        ru: 'В метро рывок тратит меньше сил.',
        de: 'Metro · Sprint kostet weniger Kraft.',
        en: 'Metro · sprint with less effort.',
      },
    }),
  },
  {
    id: 'cat-pulse',
    speaker: 'guide',
    ru: 'Эфир · импульс на 2 м шире',
    de: 'Funk · Puls reicht 2 m weiter',
    en: 'Radio · pulse reaches 2 m further',
    ...(forRecording && {
      spoken: {
        ru: 'Эфир. Радиус импульса на два метра больше.',
        de: 'Funk. Der Puls reicht zwei Meter weiter.',
        en: 'Radio. The pulse reaches two metres farther.',
      },
    }),
  },
  {
    id: 'cat-bike',
    speaker: 'guide',
    ru: 'Мотор · байк быстрее на 7 км/ч',
    de: 'Motor · Bike 7 km/h schneller',
    en: 'Engine · bike gains 7 km/h',
    ...(forRecording && {
      spoken: {
        ru: 'Мотор. Байк быстрее на семь километров в час.',
        de: 'Motor. Das Motorrad ist sieben Kilometer pro Stunde schneller.',
        en: 'Engine. Your bike gains seven kilometres an hour.',
      },
    }),
  },
  {
    id: 'cat-home',
    speaker: 'guide',
    ru: 'Ищи след. Замри, чтобы увидеть его.',
    de: 'Bleib stehen, um die Spur zu sehen.',
    en: 'Stand still to reveal the trail.',
  },
  {
    id: 'cat-trail',
    speaker: 'guide',
    ru: 'След ведёт к мыши',
    de: 'Spur zur Maus',
    en: 'Follow the scent',
    ...(forRecording && {
      spoken: { ru: 'След ведёт к мыши.', de: 'Spur zur Maus.', en: 'Follow the scent.' },
    }),
  },
  {
    id: 'cat-alarm',
    speaker: 'guide',
    ru: 'Вспугнул! Отпусти рывок.',
    de: 'Erschreckt! Spurt loslassen.',
    en: 'Spooked! Release dash.',
  },
  {
    id: 'cat-quiet',
    speaker: 'guide',
    ru: 'Ближе',
    de: 'Näher',
    en: 'Closer',
    ...(forRecording && {
      spoken: { ru: 'Ближе.', de: 'Näher.', en: 'Closer.' },
    }),
  },
  {
    id: 'cat-pounce',
    speaker: 'guide',
    ru: 'Прыгай!',
    de: 'Spring!',
    en: 'Pounce!',
  },
  {
    id: 'cat-miss',
    speaker: 'guide',
    ru: 'Мимо. Подкрадись ближе.',
    de: 'Daneben. Näher ran.',
    en: 'Missed. Get closer.',
  },
  {
    id: 'cat-ten',
    speaker: 'guide',
    ru: 'Осталось десять секунд',
    de: 'Noch zehn Sekunden',
    en: 'Ten seconds left',
    ...(forRecording && {
      spoken: { ru: 'Осталось десять секунд.', de: 'Noch zehn Sekunden.', en: 'Ten seconds left.' },
    }),
  },
  {
    id: 'cat-recording',
    speaker: 'guide',
    ru: 'Запись поймана',
    de: 'Aufnahme geborgen',
    en: 'Recording recovered',
    ...(forRecording && {
      spoken: { ru: 'Запись поймана.', de: 'Du hast die Aufnahme geborgen.', en: 'Recording recovered.' },
    }),
  },
  {
    id: 'cat-start',
    speaker: 'guide',
    ru: 'Рыжий таскает домой заводных мышей из депо. В каждой по кусочку последней записи с рейса 07. Поймай все три за 89 секунд.',
    de: 'Der Kater schleppt Blechmäuse aus dem Depot an. Jede hat ein Stück der letzten Aufnahme von Linie 07. Fang alle drei in 89 Sekunden.',
    en: 'Ginger keeps bringing clockwork mice home from the depot. Each carries part of the last recording from bus 07. Catch all three in 89 seconds.',
    ...(forRecording && {
      spoken: {
        ru: 'Рыжий таскает домой заводных мышей из депо. В каждой по кусочку последней записи с рейса ноль семь. Поймай все три за восемьдесят девять секунд.',
        de: 'Der Kater schleppt Blechmäuse aus dem Depot an. Jede hat ein Stück der letzten Aufnahme von Linie null sieben. Fang alle drei in neunundachtzig Sekunden.',
        en: 'Ginger keeps bringing clockwork mice home from the depot. Each carries part of the last recording from bus oh seven. Catch all three in eighty-nine seconds.',
      },
    }),
  },
  {
    id: 'cat-won',
    speaker: 'guide',
    ru: 'Возьми брелок. Руслан ждёт в вагоне 07 с билетом №43.',
    de: 'Such dir einen Anhänger aus. Ruslan wartet mit Fahrschein 43 in Wagen 07.',
    en: 'Choose a charm. Ruslan is waiting in Car 07 with ticket 43.',
    ...(forRecording && {
      spoken: {
        ru: 'Возьми брелок. Руслан ждёт в вагоне ноль семь с билетом номер сорок три.',
        de: 'Such dir einen Anhänger aus. Rußlaan wartet mit Fahrschein dreiundvierzig in Wagen null sieben.',
        en: 'Choose a charm. Roos-lahn is waiting in car oh seven with ticket forty-three.',
      },
    }),
  },
  {
    id: 'cat-lost',
    speaker: 'guide',
    ru: 'Камера отключилась. На плёнке осталось',
    de: 'Die Kamera ist aus. Gerettet',
    en: 'Camera offline. You recovered',
    ...(forRecording && {
      spoken: {
        ru: 'Камера отключилась. На плёнке осталось.',
        de: 'Die Kamera ist aus. Gerettet.',
        en: 'Camera offline. You recovered.',
      },
    }),
  },
  {
    id: 'cat-fare',
    speaker: 'guide',
    ru: '. Руслан зовёт в вагон 07. У него билет сорок три.',
    de: '. Ruslan wartet in Wagen 07 mit Fahrschein 43.',
    en: '. Meet Ruslan in Car 07. He has ticket forty-three.',
    ...(forRecording && {
      spoken: {
        ru: 'Руслан зовёт в вагон ноль семь. У него билет сорок три.',
        de: 'Rußlaan wartet in Wagen null sieben mit Fahrschein dreiundvierzig.',
        en: 'Meet Roos-lahn in car oh seven. He has ticket forty-three.',
      },
    }),
  },
  {
    id: 'cat-piano',
    speaker: 'egor',
    ru: '«Руслан, придержи двери. Мне ещё два пролёта с этим пианино».',
    de: '„Ruslan, halt die Tür auf. Noch zwei Treppen mit dem Klavier.“',
    en: '“Ruslan, hold the doors. Two more flights with this piano.”',
    ...(forRecording && {
      direction: 'Calling down a stairwell, out of breath from carrying a piano. Strained but clear.',
      spoken: {
        en: '“Roos-lahn, hold the doors. Two more flights with this piano.”',
        de: '„Rußlaan, halt die Tür auf. Noch zwei Treppen mit dem Klavier.“',
      },
    }),
  },
  {
    id: 'cat-stop',
    speaker: 'maya',
    ru: '«Не объявляй мою остановку. Хочу ещё немного послушать, как она играет».',
    de: '„Sag meine Haltestelle nicht an. Ich will ihr noch ein bisschen zuhören.“',
    en: '“Skip my stop. I want to hear her play a little longer.”',
    ...(forRecording && {
      direction: 'You have missed your stop on the last bus deliberately. Happy and a little shy.',
    }),
  },
  {
    id: 'cat-dawn',
    speaker: 'ruslan',
    ru: '«Последняя. Никто не вышел. Пришлось ехать по кругу до рассвета».',
    de: '„Endstation. Niemand stieg aus. Wir fuhren bis zum Morgen im Kreis.“',
    en: '“End of the line. Nobody got off. Had to keep going round till dawn.”',
    ...(forRecording && {
      direction:
        'The last rider is still on the bus. A telling smile, as if you too would like to stay. Speak plainly.',
    }),
  },
  {
    id: 'cat-mice',
    speaker: 'guide',
    ru: 'Рыжий · поймай трёх мышей',
    de: 'Kater · Fang drei Mäuse',
    en: 'Ginger · Catch three mice',
    ...(forRecording && {
      spoken: { ru: 'Рыжий · поймай трёх мышей.', de: 'Kater · Fang drei Mäuse.', en: 'Ginger · Catch three mice.' },
    }),
  },
  {
    id: 'ensemble-return',
    speaker: 'guide',
    ru: 'Сохрани кадр · скоро в комнату',
    de: 'Foto sichern · gleich zurück',
    en: 'Save a frame · returning soon',
    ...(forRecording && {
      spoken: {
        ru: 'Сохрани кадр · скоро в комнату.',
        de: 'Foto sichern · gleich zurück.',
        en: 'Save a frame · returning soon.',
      },
    }),
  },
] as const
