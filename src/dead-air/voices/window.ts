import { forRecording } from './recording'

export const linesWindow = [
  {
    id: 'kitchen-receipt',
    speaker: 'nika',
    ru: 'Откуда у тебя этот чек? Смотри, вместо цены номер. В «Соли» до сих пор выбивают билет на семёрку.',
    de: 'Woher hast du den Bon? Hier steht eine Nummer statt des Preises. Im Salz drucken sie noch Fahrkarten für die Sieben.',
    en: 'Where did you find that receipt? See the number instead of a price? Salt still prints tickets for the Seven.',
    ...(forRecording && {
      direction: 'Address one listener across the table in a warm, intimate, conversational tone. A very natural pace.',
      spoken: {
        de: 'Wo hast du den Kassenbeleg her? Schau mal, eine Nummer statt des Preises! Im Salz drucken sie noch Fahrkarten für die Sieben.',
      },
    }),
  },
  {
    id: 'kitchen-seven',
    speaker: 'nika',
    ru: 'Значит, семёрка до сих пор ездит по записям. Тогда зачем на той неделе кто-то чинил красный телефон за складом?',
    de: 'Die Sieben fährt also immer noch nach Band. Wieso hat dann letzte Woche jemand das rote Telefon hinter dem Lager repariert?',
    en: 'So the Seven still runs on tape. Then why did someone fix the red phone behind the warehouse last week?',
    ...(forRecording && {
      direction: 'Address one listener across the table in a warm, intimate, conversational tone. A very natural pace.',
    }),
  },
  {
    id: 'kitchen-dial',
    speaker: 'nika',
    ru: 'Слышишь, как она набирает воздух? Я отматывала раз двадцать. В трубке и на плёнке один и тот же вдох.',
    de: 'Hörst du, wie sie Luft holt? Ich hab zwanzigmal zurückgespult. Im Hörer und auf Band derselbe Atemzug.',
    en: 'Hear her take a breath? I rewound it twenty times. The exact same breath on the phone and on the tape.',
    ...(forRecording && {
      direction: 'Address one listener across the table in a warm, intimate, conversational tone. A very natural pace.',
    }),
  },
  {
    id: 'kitchen-splice',
    speaker: 'nika',
    ru: 'Я сама клеила эту ленту. Видишь шов? А в наушниках между словами теперь плещется вода.',
    de: 'Ich hab das Band selbst geklebt. Siehst du den Schnitt? Jetzt höre ich Wasser zwischen den Wörtern.',
    en: 'I spliced that tape myself. See the seam? Only now I hear water between the words.',
    ...(forRecording && {
      direction: 'Address one listener across the table in a warm, intimate, conversational tone. A very natural pace.',
    }),
  },
  {
    id: 'kitchen-buoy',
    speaker: 'nika',
    ru: 'К бую подойти можно? С тех пор как затопило линию, у меня в левом ухе кто-то ложкой в кружке сахар мешает.',
    de: 'Kommt man bis zur Boje? Seit die Leitung unter Wasser ist, rührt mir jemand im linken Ohr Zucker in einer Tasse um.',
    en: 'Can you get to the buoy? Ever since the line flooded I’ve had this sound in my left ear. Someone stirring sugar into tea.',
    ...(forRecording && {
      direction: 'Address one listener across the table in a warm, intimate, conversational tone. A very natural pace.',
      spoken: {
        ru: 'К буйку можно подойти? С тех пор, как затопило линию, у меня в левом ухе будто ложечкой в кружке сахар мешают.',
        en: 'Can you get to the booey? Ever since the line flooded I’ve had this sound in my left ear. Someone stirring sugar into tea.',
      },
    }),
  },
  {
    id: 'kitchen-knot',
    speaker: 'nika',
    ru: 'Помнишь узел на шнуре красного телефона? Сестра завязала. Мы так метили автоматы, где можно было позвонить без мелочи.',
    de: 'Der Knoten am roten Telefon? Von meiner Schwester. So markierten wir die Apparate, die auch ohne Münzen gingen.',
    en: 'That knot in the red phone cord? My sister tied it. We marked the ones that worked without coins.',
    ...(forRecording && {
      direction: 'Address one listener across the table in a warm, intimate, conversational tone. A very natural pace.',
    }),
  },
  {
    id: 'kitchen-paper',
    speaker: 'nika',
    ru: 'Эта полоска бумаги из «Соли» точно влезает в прорезь диспетчерского шкафа. А я три года выбрасывала чеки.',
    de: 'Das Papier im Salz passt genau in den Schlitz am Schaltkasten. Drei Jahre hab ich die Bons weggeworfen.',
    en: 'The paper from Salt fits the slot in the dispatch cabinet perfectly. Three years I’ve been throwing the receipts away.',
    ...(forRecording && {
      direction: 'Address one listener across the table in a warm, intimate, conversational tone. A very natural pace.',
      spoken: {
        ru: 'Эта полоска бумаги из Соли точно влезает в прорезь диспетчерского шкафа. А я три года выбрасывала чеки.',
        de: 'Das Papier im Salz passt genau in den Schlitz am Schaltkasten. Drei Jahre lang hab ich die Belege weggeworfen.',
      },
    }),
  },
  {
    id: 'kitchen-salt',
    speaker: 'nika',
    ru: 'Слышно было, как за «Солью» хрипит рупор? Если выключить его, остаётся ещё один голос.',
    de: 'Hast du den Lautsprecher hinterm Salz knarzen hören? Schaltest du ihn aus, bleibt noch eine Stimme.',
    en: 'Hear the speaker crackling behind Salt? Turn it off and there’s still a voice.',
    ...(forRecording && {
      direction: 'Address one listener across the table in a warm, intimate, conversational tone. A very natural pace.',
    }),
  },
  {
    id: 'kitchen-sit',
    speaker: 'nika',
    ru: 'Садись. Да вон же, у окна. Мы с Верой заняли тебе место.',
    de: 'Das Wasser kann warten. Du sitzt doch gern am Fenster? Vera und ich halten dir den Platz frei.',
    en: 'The kettle can wait. You like the window seat, right? Vera and I saved it for you.',
    ...(forRecording && {
      direction: 'Smile, reassuring your guest. A casual invitation.',
    }),
  },
  {
    id: 'kitchen-handle',
    speaker: 'nika',
    ru: 'Эту ручку Вера три года носила в кармане. Ты представляешь, сколько раз она перекладывала её из куртки в куртку?',
    de: 'Drei Jahre lang hatte Vera den Henkel in der Tasche. Wie oft sie den wohl von einer Jacke in die andere gesteckt hat?',
    en: 'Three years Vera carried that handle in her pocket. Imagine how often she moved it from one jacket to another.',
    ...(forRecording && {
      direction: 'Address one listener across the table in a warm, intimate, conversational tone. A very natural pace.',
    }),
  },
  {
    id: 'kitchen-pier',
    speaker: 'nika',
    ru: 'Вера на пирсе. Попросила принести её кружку. Вернись к нам, мы ещё не решили, куда подключить генератор.',
    de: 'Vera ist am Anleger. Ich soll ihre Tasse holen. Komm zurück, wir müssen noch den Generator anschließen.',
    en: 'Vera’s on the pier. She wants her mug. Come back down, we still have to connect the generator.',
    ...(forRecording && {
      direction: 'Address one listener across the table in a warm, intimate, conversational tone. A very natural pace.',
      spoken: { en: 'Vera’s on the pier! She wants her mug. Come back down, we still have to connect the generator.' },
    }),
  },
  {
    id: 'kitchen-lamp',
    speaker: 'nika',
    ru: 'Она просила оставить свет в кухне. С баржи наше окно видно. Я поставила на подоконник две кружки. Вера говорит, моя синяя.',
    de: 'Ich soll das Küchenlicht anlassen. Vom Schiff aus sieht sie unser Fenster. Ich habe zwei Tassen hingestellt. Vera behauptet, meine sei blau.',
    en: 'She asked me to leave the kitchen light on. She can see our window from the barge. I put two mugs on the sill. Vera says mine’s blue.',
    ...(forRecording && {
      direction: 'Address one listener across the table in a warm, intimate, conversational tone. A very natural pace.',
      spoken: {
        ru: 'Она просила оставить свет в кухне. С баржи наше окно видно. Я поставила на подоконник две кружечки. Вера говорит, моя синяя.',
      },
    }),
  },
  {
    id: 'kitchen-dawn',
    speaker: 'nika',
    ru: 'Мы проговорили до рассвета. Знаешь, из-за чего поругались? Она всё ещё считает, что моя кружка синяя.',
    de: 'Wir haben bis zum Morgen geredet. Weißt du, worüber wir gestritten haben? Sie denkt immer noch, meine Tasse wäre blau.',
    en: 'We talked till sunrise. Guess what we fought about. She still thinks the blue mug is mine.',
    ...(forRecording && {
      direction: 'Remembering a very long conversation with your sister. Quiet, matter of fact, then a smile.',
    }),
  },
  {
    id: 'kitchen-machine',
    speaker: 'nika',
    ru: 'Автомат умеет склеивать слова. Но под водой кто-то стучит в борт. Если это она, у нас с ней есть игра.',
    de: 'Der Automat setzt Wörter zusammen. Aber unter Wasser klopft jemand an den Rumpf. Wenn sie es ist, kennen wir beide ein Spiel.',
    en: 'The machine can splice words. But someone’s tapping on a hull. If it’s her, we used to play a game.',
    ...(forRecording && {
      direction: 'Address one listener across the table in a warm, intimate, conversational tone. A very natural pace.',
      spoken: {
        ru: 'Автомат умеет склеивать слова. Но под водой кто-то стучит в борт. Если это она, у нас с ней есть игра.',
      },
    }),
  },
  {
    id: 'kitchen-laugh',
    speaker: 'nika',
    ru: 'Я знаю этот смех. Записала его в детстве поверх маминой свадьбы. Как он попал в программу эвакуации?',
    de: 'Das Lachen kenne ich. Als Kind habe ich damit Mamas Hochzeit überspielt. Wie kam es ins Evakuierungsprogramm?',
    en: 'I know that laugh. As a kid I taped it over Mum’s wedding. How did it get into the evacuation system?',
    ...(forRecording && {
      direction: 'Sudden recognition. Quietly astonished, catching your breath.',
    }),
  },
  {
    id: 'kitchen-flower',
    speaker: 'nika',
    ru: 'Вере. Каждое воскресенье я меняю ей воду. Как-то раз промахнулась мимо вазы, земля просела. Там ведь пустой ящик.',
    de: 'Für Vera. Jeden Sonntag wechsle ich das Wasser. Einmal hab ich danebengegossen. Da ist die Erde eingesackt. Der Sarg ist ja leer.',
    en: 'Vera. I change the water every Sunday. Once I missed the vase and the earth sank a little. We buried an empty box.',
    ...(forRecording && {
      direction: 'Address one listener across the table in a warm, intimate, conversational tone. A very natural pace.',
      spoken: {
        en: 'Vera, I changed the water every Sunday. Once I missed the vase and the earth sank a little. We buried an empty box.',
      },
    }),
  },
  {
    id: 'kitchen-sugar',
    speaker: 'nika',
    ru: 'Уже идём. И принеси сахар, пожалуйста. Рыжего пришлось снять со стула. Теперь он сидит у меня на коленях.',
    de: 'Wir kommen. Bring bitte Zucker mit. Ich musste den Kater vom Stuhl heben. Jetzt sitzt er auf meinem Schoß.',
    en: 'Coming. Bring the sugar, please. I had to move Ginger off your chair. Now he’s on my lap.',
    ...(forRecording && {
      direction: 'Address one listener across the table in a warm, intimate, conversational tone. A very natural pace.',
      spoken: {
        de: 'Wir kommen. Bring bitte Zucker mit. Ich musste den Kater vom Stuhl heben. Jetzt sitzt er auf meinem Schoß.',
      },
    }),
  },
  {
    id: 'kitchen-first',
    speaker: 'nika',
    ru: 'Первый раз за три года мне ответили с другого конца стола. Подвинь стул. Я достану ещё одну кружку.',
    de: 'Zum ersten Mal seit drei Jahren kam die Antwort von der anderen Tischseite. Rück mal. Ich hol noch eine Tasse.',
    en: 'First time in three years the answer came from across the table. Slide over. I’ll get another mug.',
    ...(forRecording && {
      direction: 'A little disbelief, almost laughing, almost crying.',
    }),
  },
  {
    id: 'kitchen-spoon',
    speaker: 'nika',
    ru: 'С пирса ответили ложкой по перилам. Пойдём, пока чай не остыл.',
    de: 'Ein Löffel am Geländer des Anlegers. Gehen wir, solange der Tee heiß ist.',
    en: 'A spoon on the rail down at the pier. Come on, before the tea goes cold.',
    ...(forRecording && {
      direction: 'Address one listener across the table in a warm, intimate, conversational tone. A very natural pace.',
    }),
  },
  {
    id: 'kitchen-ring',
    speaker: 'nika',
    ru: 'Слышишь, как звякнуло? На барже кто-то уронил ложку, а на столе у меня чай пошёл кругами.',
    de: 'Hörst du das? Auf dem Schiff hat jemand einen Löffel fallen lassen. Hier in meinem Tee ziehen sich Kreise.',
    en: 'Hear the clink? Somebody dropped a spoon on the barge. There are ripples in my tea.',
    ...(forRecording && {
      direction: 'Ask quietly, hoping for a second sound.',
    }),
  },
] as const
