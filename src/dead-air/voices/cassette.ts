import { forRecording } from './recording'

export const linesCassette = [
  {
    id: 'tape-vega-album',
    speaker: 'guide',
    ru: 'Соль в перчатках',
    de: 'Salz in den Handschuhen',
    en: 'Salt in the gloves',
    ...(forRecording && {
      spoken: { ru: 'Соль в перчатках.', de: 'Salz in den Handschuhen.', en: 'Salt in the gloves.' },
    }),
  },
  {
    id: 'tape-vega-sample-a',
    speaker: 'vega',
    ru: 'Птичка отщёлкивает два такта. Как раз столько длилось наше с ним рукопожатие.',
    de: 'Der kleine Zeiger klickt zweimal. Genau so lang war unser Handschlag.',
    en: 'Two clicks of that little needle. Exactly as long as our handshake.',
    ...(forRecording && {
      direction: 'Describing a small sound. Invite the listener to lean closer, gently.',
    }),
  },
  {
    id: 'tape-vega-sample-b',
    speaker: 'vega',
    ru: 'Слышишь, как вся трибуна скандирует «Га»? Они требовали газу. У тебя ведь есть ножницы?',
    de: 'Hörst du die Tribüne „Ga“ rufen? Sie wollten mehr Gas. Hast du eine Schere?',
    en: 'Hear the stands going “Ga”? They were yelling for gas. Got any scissors?',
    ...(forRecording && {
      direction: 'Describing an overheard sound. A smile, everyday speech, close microphone.',
    }),
  },
  {
    id: 'tape-vega-vow-a',
    speaker: 'guide',
    ru: 'Запишем на ключи, только тебе',
    de: 'Nur für dich, am Schlüsselring',
    en: 'Just for you, on the key fob',
    ...(forRecording && {
      spoken: {
        ru: 'Запишем на ключи, только тебе.',
        de: 'Nur für dich, am Schlüsselring.',
        en: 'Just for you, on the key fob.',
      },
    }),
  },
  {
    id: 'tape-vega-vow-b',
    speaker: 'guide',
    ru: 'Поднимем трибуну на старте',
    de: 'Wir holen die Tribüne zurück',
    en: 'Bring the stands back to life',
    ...(forRecording && {
      spoken: {
        ru: 'Поднимем трибуну на старте.',
        de: 'Wir holen die Tribüne zurück.',
        en: 'Bring the stands back to life.',
      },
    }),
  },
  {
    id: 'tape-vega-cut-a',
    speaker: 'guide',
    ru: 'Прицепить два щелчка к ключам?',
    de: 'Zwei Klicks am Schlüsselbund?',
    en: 'Put two clicks on her key ring?',
  },
  {
    id: 'tape-vega-cut-b',
    speaker: 'guide',
    ru: 'Пустить хор в стартовый створ?',
    de: 'Chor am Start abspielen?',
    en: 'Send the chant to the starting grid?',
    ...(forRecording && {
      spoken: { ru: 'Пустить хор в стартовый створ?' },
    }),
  },
  {
    id: 'tape-vega-ending-a',
    speaker: 'vega',
    ru: 'Два щелчка. На зелёный я ещё улыбалась, как дура. На финише, в общем-то, тоже.',
    de: 'Zwei Klicks. Bei Grün grinste ich immer noch wie blöd. Im Ziel eigentlich auch.',
    en: 'Two clicks. Light went green and I was still grinning like a fool. Still was at the finish, too.',
    ...(forRecording && {
      direction: 'An intimate memory, just for the listener. Speak naturally and clearly, very pleased.',
    }),
  },
  {
    id: 'tape-vega-ending-b',
    speaker: 'vega',
    ru: 'Мне дали фальстарт. Я так рванула, когда реванула трибуна, что судья до сих пор ищет флажок.',
    de: 'Fehlstart. Als die Tribüne brüllte, bin ich so losgeschossen, dass der Richter immer noch seine Fahne sucht.',
    en: 'I jumped the start. When that crowd came in I took off so hard the marshal’s still looking for his flag.',
    ...(forRecording && {
      direction: 'A story from the street. Open and bright but close, conversational.',
    }),
  },
  {
    id: 'tape-vega-ending-both',
    speaker: 'vega',
    ru: '«Ве-га». Теперь он начинает, а город за него договаривает. Я дала всем послушать. Старт задержали на восемь минут.',
    de: '„Ve-ga.“ Er fängt an, die Stadt spricht zu Ende. Alle wollten es hören. Der Start war acht Minuten zu spät.',
    en: '“Ve-ga.” Dad starts it, the city finishes. Everybody wanted to hear. We started eight minutes late.',
    ...(forRecording && {
      direction: 'A new discovery. Gentle surprise, warm and quiet.',
      spoken: {
        en: '“Vay-gah.” Dad starts it, the city finishes. Everybody wanted to hear. We started eight minutes late.',
      },
    }),
  },
  {
    id: 'tape-vega-date',
    speaker: 'vega',
    ru: 'Оставь руку тут. Я сама переключу передачу.',
    de: 'Lass deine Hand da. Ich schalte selbst.',
    en: 'Keep your hand there. I’ll shift for both of us.',
    ...(forRecording && {
      direction: 'Leaning in very close, taking a chance. A tender smile, a slight breath before the last line.',
    }),
  },
  {
    id: 'tape-vega-friend',
    speaker: 'vega',
    ru: 'Завтра сядешь за руль. Я впервые буду штурманом.',
    de: 'Morgen fährst du. Meine erste Tour als Beifahrerin.',
    en: 'You drive tomorrow. I’ve never called the turns before.',
    ...(forRecording && {
      direction: 'A close friend you can count on. Smile, a little teasing, easy conversational pace.',
    }),
  },
  {
    id: 'tape-vega-support',
    speaker: 'guide',
    ru: 'Подхват на байке · заряд и форсаж',
    de: 'Auf dem Bike · Energie und Schub',
    en: 'On the bike · refill and boost',
    ...(forRecording && {
      spoken: {
        ru: 'Подхват на байке · заряд и форсаж.',
        de: 'Auf dem Bike · Energie und Schub.',
        en: 'On the bike · refill and boost.',
      },
    }),
  },
  {
    id: 'tape-ruslan-album',
    speaker: 'guide',
    ru: 'Лишний билет',
    de: 'Ein Fahrschein zu viel',
    en: 'One ticket too many',
    ...(forRecording && {
      spoken: { ru: 'Лишний билет.', de: 'Ein Fahrschein zu viel.', en: 'One ticket too many.' },
    }),
  },
  {
    id: 'tape-ruslan-sample-a',
    speaker: 'ruslan',
    ru: 'За чаем у них всегда одно и то же. «Водитель, вам с сахаром?» Меня тоже посчитали.',
    de: 'Beim Tee jedes Mal dieselbe Frage. „Zucker für den Fahrer?“ Sie haben mich mitgezählt.',
    en: 'They always ask the same thing over tea. “Sugar for the driver?” They counted me too.',
    ...(forRecording && {
      direction: 'Describing a small sound. Invite the listener to lean closer, gently.',
    }),
  },
  {
    id: 'tape-ruslan-sample-b',
    speaker: 'ruslan',
    ru: 'У задней двери два звонка означали «подожди». Я слышу сорок два.',
    de: 'Zweimal klingeln hieß „Warte“. Ich höre es zweiundvierzigmal.',
    en: 'Two rings at the rear door meant “wait for me”. I can hear forty-two.',
    ...(forRecording && {
      direction: 'Describing an overheard sound. A smile, everyday speech, close microphone.',
    }),
  },
  {
    id: 'tape-ruslan-vow-a',
    speaker: 'guide',
    ru: 'Оставим тебе место у окна',
    de: 'Einen Fensterplatz für dich',
    en: 'Save you a window seat',
    ...(forRecording && {
      spoken: { ru: 'Оставим тебе место у окна.', de: 'Einen Fensterplatz für dich.', en: 'Save you a window seat.' },
    }),
  },
  {
    id: 'tape-ruslan-vow-b',
    speaker: 'guide',
    ru: 'Дадим всем подать звонок',
    de: 'Alle dürfen klingeln',
    en: 'Give everyone a bell',
    ...(forRecording && {
      spoken: { ru: 'Дадим всем подать звонок.', de: 'Alle dürfen klingeln.', en: 'Give everyone a bell.' },
    }),
  },
  {
    id: 'tape-ruslan-cut-a',
    speaker: 'guide',
    ru: 'Налить третий чай?',
    de: 'Noch einen Tee einschenken?',
    en: 'Pour one more tea?',
  },
  {
    id: 'tape-ruslan-cut-b',
    speaker: 'guide',
    ru: 'Поставить звонки на остановках?',
    de: 'Klingeln an allen Haltestellen?',
    en: 'Fit bells at every stop?',
  },
  {
    id: 'tape-ruslan-ending-a',
    speaker: 'ruslan',
    ru: 'Сегодня я впервые проспал свою остановку. Выходит, от депо до дома мне как раз хватает выспаться.',
    de: 'Heute habe ich zum ersten Mal meine Haltestelle verschlafen. Vom Depot nach Hause ist es genau ein Nickerchen.',
    en: 'Slept through my stop for the first time today. Turns out it’s exactly one nap from the depot to my place.',
    ...(forRecording && {
      direction: 'An intimate memory, just for the listener. Speak naturally and clearly, very pleased.',
      spoken: {
        ru: 'Сегодня я впервые проспал свою остановку. Выходит, от дэпо до дома мне как раз хватает выспаться.',
      },
    }),
  },
  {
    id: 'tape-ruslan-ending-b',
    speaker: 'ruslan',
    ru: 'За ночь поступило пятьдесят вызовов. Восьмеро просто хотели, чтобы я знал, что они дома.',
    de: 'Fünfzigmal hat es nachts geklingelt. Acht Leute wollten nur Bescheid sagen, dass sie daheim sind.',
    en: 'Fifty calls overnight. Eight were just people letting me know they’d made it home.',
    ...(forRecording && {
      direction: 'A story from the street. Open and bright but close, conversational.',
    }),
  },
  {
    id: 'tape-ruslan-ending-both',
    speaker: 'ruslan',
    ru: 'На билете «до дома». Смешно. За всё это время никто меня не спросил, где я живу. Садись. Покажу.',
    de: '„Nach Hause“ steht da. Noch nie hat jemand gefragt, wo ich wohne. Steig ein. Ich zeig’s dir.',
    en: 'It says “home”. Funny. Nobody ever asked where I lived. Hop in. I’ll show you.',
    ...(forRecording && {
      direction: 'A new discovery. Gentle surprise, warm and quiet.',
    }),
  },
  {
    id: 'tape-ruslan-date',
    speaker: 'ruslan',
    ru: 'На повороте кладу голову тебе на плечо. Так и едем до кольца.',
    de: 'In der Kurve lehne ich mich an deine Schulter. So fahren wir bis zur Schleife.',
    en: 'At the bend I lean my head on your shoulder. We ride that way to the end of the line.',
    ...(forRecording && {
      direction: 'Leaning in very close, taking a chance. A tender smile, a slight breath before the last line.',
    }),
  },
  {
    id: 'tape-ruslan-friend',
    speaker: 'ruslan',
    ru: 'Держи сменный ключ. У маршрута теперь два хозяина.',
    de: 'Hier, der Ersatzschlüssel. Die Linie gehört uns beiden.',
    en: 'Here’s the spare key. We share this route now.',
    ...(forRecording && {
      direction: 'A close friend you can count on. Smile, a little teasing, easy conversational pace.',
    }),
  },
  {
    id: 'tape-ruslan-support',
    speaker: 'guide',
    ru: 'Собрать отставших по пройденному пути',
    de: 'Gruppe auf dem Weg aufschließen lassen',
    en: 'Bring stragglers up along your route',
    ...(forRecording && {
      spoken: {
        ru: 'Собрать отставших по пройденному пути.',
        de: 'Gruppe auf dem Weg aufschließen lassen.',
        en: 'Bring stragglers up along your route.',
      },
    }),
  },
  {
    id: 'tape-kira-album',
    speaker: 'guide',
    ru: 'Копирка',
    de: 'Blaupapier',
    en: 'Carbon copy',
    ...(forRecording && {
      spoken: { ru: 'Копирка.', de: 'Blaupapier.', en: 'Carbon copy.' },
    }),
  },
  {
    id: 'tape-kira-sample-a',
    speaker: 'kira',
    ru: 'Два шага вправо, один мне на носок. Так может танцевать только один человек.',
    de: 'Zwei nach rechts, einer auf meine Zehen. So tanzt nur ein Mensch.',
    en: 'Two steps right, one on my toe. Only one person dances like that.',
    ...(forRecording && {
      direction: 'Describing a small sound. Invite the listener to lean closer, gently.',
    }),
  },
  {
    id: 'tape-kira-sample-b',
    speaker: 'kira',
    ru: 'За басом шуршат конверты. Они тоже всю ночь писали. Все мои курьеры.',
    de: 'Hinter dem Bass rascheln Umschläge. Meine ganze Truppe hat die Nacht durchgeschrieben.',
    en: 'There’s the rustle of envelopes under the bass. My whole courier crew stayed up writing.',
    ...(forRecording && {
      direction: 'Describing an overheard sound. A smile, everyday speech, close microphone.',
    }),
  },
  {
    id: 'tape-kira-vow-a',
    speaker: 'guide',
    ru: 'Первый танец оставим себе',
    de: 'Der erste Tanz gehört uns',
    en: 'Keep the first dance for us',
    ...(forRecording && {
      spoken: {
        ru: 'Первый танец оставим себе.',
        de: 'Der erste Tanz gehört uns.',
        en: 'Keep the first dance for us.',
      },
    }),
  },
  {
    id: 'tape-kira-vow-b',
    speaker: 'guide',
    ru: 'Позовём всю смену',
    de: 'Die ganze Schicht einladen',
    en: 'Invite the entire shift',
    ...(forRecording && {
      spoken: { ru: 'Позовём всю смену.', de: 'Die ganze Schicht einladen.', en: 'Invite the entire shift.' },
    }),
  },
  {
    id: 'tape-kira-cut-a',
    speaker: 'guide',
    ru: 'Заклеить конверт изнутри?',
    de: 'Den Umschlag von innen zukleben?',
    en: 'Seal the envelope from inside?',
  },
  {
    id: 'tape-kira-cut-b',
    speaker: 'guide',
    ru: 'Разнести бас по дворам?',
    de: 'Den Bass in die Höfe tragen?',
    en: 'Carry the bass into the courtyards?',
    ...(forRecording && {
      spoken: { en: 'Bring the bass line to the courtyards?' },
    }),
  },
  {
    id: 'tape-kira-ending-a',
    speaker: 'kira',
    ru: 'Вот и я в завтрашнем дне. В конверте тесно, зато можно наступить тебе на ногу нарочно.',
    de: 'Jetzt bin ich im Morgen. Eng hier drin. Dafür kann ich dir absichtlich auf den Fuß treten.',
    en: 'So here I am in tomorrow. It’s cramped inside this envelope. I can step on your foot on purpose.',
    ...(forRecording && {
      direction: 'An intimate memory, just for the listener. Speak naturally and clearly, very pleased.',
      spoken: { ru: 'Вот и я в завтрашнем дне. В конверте тесно, зато можно наступить тебе на ногу нарошно.' },
    }),
  },
  {
    id: 'tape-kira-ending-b',
    speaker: 'kira',
    ru: 'Пять дворов. Пять вечеринок. Впервые в жизни моя смена закончилась раньше полуночи.',
    de: 'Fünf Höfe, fünf Partys. Zum ersten Mal hatte ich vor Mitternacht Feierabend.',
    en: 'Five yards, five parties. First time in my life I’ve clocked out before midnight.',
    ...(forRecording && {
      direction: 'A story from the street. Open and bright but close, conversational.',
    }),
  },
  {
    id: 'tape-kira-ending-both',
    speaker: 'kira',
    ru: 'Вся смена обводила буквы через стекло с обратной стороны. А завтрашнюю дату поставила я. Чтобы точно был выходной.',
    de: 'Alle haben meine Schrift auf der Rückseite der Scheibe nachgezogen. Das Datum von morgen war ich. Damit ich auch wirklich frei habe.',
    en: 'They traced my writing on the other side of a window. Tomorrow’s date was my idea. I wanted to be sure I got the day off.',
    ...(forRecording && {
      direction: 'A new discovery. Gentle surprise, warm and quiet.',
    }),
  },
  {
    id: 'tape-kira-date',
    speaker: 'kira',
    ru: 'Твой нос в синей краске. И мой тоже. Стой, не вытирай.',
    de: 'Deine Nasenspitze ist blau. Meine auch. Lass es noch einen Moment.',
    en: 'The tip of your nose is blue. So is mine. Leave it for a minute.',
    ...(forRecording && {
      direction: 'Leaning in very close, taking a chance. A tender smile, a slight breath before the last line.',
    }),
  },
  {
    id: 'tape-kira-friend',
    speaker: 'kira',
    ru: 'Придумаем тайный шаг, чтобы узнавать своих за квартал.',
    de: 'Ein geheimer Schritt. So erkennen wir uns schon eine Straße weiter.',
    en: 'Let’s invent a secret step so we can spot each other a block away.',
    ...(forRecording && {
      direction: 'A close friend you can count on. Smile, a little teasing, easy conversational pace.',
      spoken: { de: 'Ein geheimer Schritt. So erkennen wir uns schon eine Straße weiter.' },
    }),
  },
  {
    id: 'tape-kira-support',
    speaker: 'guide',
    ru: 'Перехватить одну доставку на маршруте',
    de: 'Einen Lieferstopp übernehmen',
    en: 'Cover one stop on a delivery',
    ...(forRecording && {
      spoken: {
        ru: 'Перехватить одну доставку на маршруте.',
        de: 'Einen Lieferstopp übernehmen.',
        en: 'Cover one stop on a delivery.',
      },
    }),
  },
  {
    id: 'tape-sol-album',
    speaker: 'guide',
    ru: 'Слепая звезда',
    de: 'Blinder Stern',
    en: 'Blind star',
    ...(forRecording && {
      spoken: { ru: 'Слепая звезда.', de: 'Blinder Stern.', en: 'Blind star.' },
    }),
  },
  {
    id: 'tape-sol-sample-a',
    speaker: 'sol',
    ru: 'Короткий, длинный. Я так выстукивала своё имя на стенке каюты. Кто-то выучил.',
    de: 'Kurz, lang. So habe ich meinen Namen an die Kabinenwand geklopft. Jemand hat’s gelernt.',
    en: 'Short, long. That’s how I used to tap my name on the cabin wall. Somebody learned it.',
    ...(forRecording && {
      direction: 'Describing a small sound. Invite the listener to lean closer, gently.',
    }),
  },
  {
    id: 'tape-sol-sample-b',
    speaker: 'sol',
    ru: 'У них смена в четыре. Огонь горит на буксире с двумя вахтами. Запиши время, пока я смеюсь.',
    de: 'Wachwechsel um vier. Es ist ein Schlepper mit zwei Wachen. Schreib die Zeit auf, ich muss zu sehr lachen.',
    en: 'Watch changes at four. It’s a tug with two crews. Write that down while I finish laughing.',
    ...(forRecording && {
      direction: 'Describing an overheard sound. A smile, everyday speech, close microphone.',
    }),
  },
  {
    id: 'tape-sol-vow-a',
    speaker: 'guide',
    ru: 'Ответим от твоего имени',
    de: 'In deinem Namen antworten',
    en: 'Reply in your name',
    ...(forRecording && {
      spoken: { ru: 'Ответим от твоего имени.', de: 'In deinem Namen antworten.', en: 'Reply in your name.' },
    }),
  },
  {
    id: 'tape-sol-vow-b',
    speaker: 'guide',
    ru: 'Внесём буксир в лоцию',
    de: 'Den Schlepper eintragen',
    en: 'Add the tug to the charts',
    ...(forRecording && {
      spoken: { ru: 'Внесём буксир в лоцию.', de: 'Den Schlepper eintragen.', en: 'Add the tug to the charts.' },
    }),
  },
  {
    id: 'tape-sol-cut-a',
    speaker: 'guide',
    ru: 'Отстучать её имя?',
    de: 'Ihren Namen klopfen?',
    en: 'Tap out her name?',
  },
  {
    id: 'tape-sol-cut-b',
    speaker: 'guide',
    ru: 'Передать штурманам часы вахты?',
    de: 'Die Wachzeiten durchgeben?',
    en: 'Relay the watch schedule?',
    ...(forRecording && {
      spoken: { ru: 'Передать штУрманам часы вахты?' },
    }),
  },
  {
    id: 'tape-sol-ending-a',
    speaker: 'sol',
    ru: 'Отвечает вся кают-компания. Они думали, я тоже звезда. Не будем пока их разубеждать.',
    de: 'Die ganze Messe klopft zurück. Sie dachten, ich wäre auch ein Stern. Lassen wir sie noch in dem Glauben.',
    en: 'The whole mess taps back. They thought I was a star too. Let them think that a little longer.',
    ...(forRecording && {
      direction: 'An intimate memory, just for the listener. Speak naturally and clearly, very pleased.',
    }),
  },
  {
    id: 'tape-sol-ending-b',
    speaker: 'sol',
    ru: 'На моей карте впервые появилась точка, которая раз в четыре часа уходит пить чай.',
    de: 'Auf meiner Karte steht jetzt ein Punkt, der alle vier Stunden Tee trinken geht.',
    en: 'For the first time I’ve got a point on my chart that goes for tea every four hours.',
    ...(forRecording && {
      direction: 'A story from the street. Open and bright but close, conversational.',
    }),
  },
  {
    id: 'tape-sol-ending-both',
    speaker: 'sol',
    ru: 'Первую вахту я отдаю им, вторую беру себе. Теперь море всю ночь знает, где мы.',
    de: 'Die erste Wache für sie, die zweite für mich. Jetzt weiß das Meer die ganze Nacht, wo wir sind.',
    en: 'First watch is theirs, second’s mine. Now the sea knows where we are all night.',
    ...(forRecording && {
      direction: 'A new discovery. Gentle surprise, warm and quiet.',
    }),
  },
  {
    id: 'tape-sol-date',
    speaker: 'sol',
    ru: 'Дай мне полчаса до вахты. Хочу выучить твои веснушки, как карту.',
    de: 'Noch eine halbe Stunde bis zur Wache. Ich möchte deine Sommersprossen auswendig lernen.',
    en: 'Half an hour till my watch. I’d like to learn your freckles like a chart.',
    ...(forRecording && {
      direction: 'Leaning in very close, taking a chance. A tender smile, a slight breath before the last line.',
    }),
  },
  {
    id: 'tape-sol-friend',
    speaker: 'sol',
    ru: 'У меня есть ещё один секстант. Завтра упражняемся на солнце.',
    de: 'Ich habe noch einen Sextanten. Morgen üben wir an der Sonne.',
    en: 'I’ve a spare sextant. Tomorrow we practise on the sun.',
    ...(forRecording && {
      direction: 'A close friend you can count on. Smile, a little teasing, easy conversational pace.',
    }),
  },
  {
    id: 'tape-sol-support',
    speaker: 'guide',
    ru: 'Метро · переждать волну под защитой',
    de: 'Metro · Schutz bei Flut',
    en: 'Subway · shelter from a surge',
    ...(forRecording && {
      spoken: {
        ru: 'В метро можно переждать волну под защитой.',
        de: 'Metro · Schutz bei Flut.',
        en: 'Subway · shelter from a surge.',
      },
    }),
  },
  {
    id: 'tape-grom-album',
    speaker: 'guide',
    ru: 'Петля',
    de: 'Die Öse',
    en: 'Eye of a needle',
    ...(forRecording && {
      spoken: { ru: 'Петля.', de: 'Die Öse.', en: 'Eye of a needle.' },
    }),
  },
  {
    id: 'tape-grom-sample-a',
    speaker: 'grom',
    ru: 'Это пружина. Девять щелчков до упора. Каждый я тогда считал вслух.',
    de: 'Die Feder. Neun Klicks bis zum Anschlag. Ich habe jeden laut gezählt.',
    en: 'That’s the spring. Nine clicks to the stop. I counted every one out loud.',
    ...(forRecording && {
      direction: 'Describing a small sound. Invite the listener to lean closer, gently.',
    }),
  },
  {
    id: 'tape-grom-sample-b',
    speaker: 'grom',
    ru: 'За дверью выстукивают девять раз. Значит, услышали. К тому времени все уже были на лестнице.',
    de: 'Neun Schläge von draußen. Sie haben mich gehört. Da waren alle schon auf der Treppe.',
    en: 'Nine knocks on the far side. They heard me. Everybody was already on the stairs.',
    ...(forRecording && {
      direction: 'Describing an overheard sound. A smile, everyday speech, close microphone.',
    }),
  },
  {
    id: 'tape-grom-vow-a',
    speaker: 'guide',
    ru: 'Сперва починим часы',
    de: 'Erst die Uhr reparieren',
    en: 'Fix the watch first',
    ...(forRecording && {
      spoken: { ru: 'Сперва починим часы.', de: 'Erst die Uhr reparieren.', en: 'Fix the watch first.' },
    }),
  },
  {
    id: 'tape-grom-vow-b',
    speaker: 'guide',
    ru: 'Уточним время в журнале',
    de: 'Die Zeit im Log berichtigen',
    en: 'Correct the record',
    ...(forRecording && {
      spoken: { ru: 'Уточним время в журнале.', de: 'Die Zeit im Log berichtigen.', en: 'Correct the record.' },
    }),
  },
  {
    id: 'tape-grom-cut-a',
    speaker: 'guide',
    ru: 'Завести пружину?',
    de: 'Die Feder aufziehen?',
    en: 'Wind up the spring?',
  },
  {
    id: 'tape-grom-cut-b',
    speaker: 'guide',
    ru: 'Подшить запись к журналу?',
    de: 'Das Band ins Log heften?',
    en: 'File the knocks with the log?',
  },
  {
    id: 'tape-grom-ending-a',
    speaker: 'grom',
    ru: 'В четыре ноль одну я снял часы. Хотел услышать, как они тикают на столе, пока я мою посуду.',
    de: 'Um vier Uhr eins nahm ich die Uhr ab. Ich wollte sie auf dem Tisch ticken hören, beim Abwasch.',
    en: 'At one minute past four I took the watch off. I wanted to hear it ticking on the table while I washed up.',
    ...(forRecording && {
      direction: 'An intimate memory, just for the listener. Speak naturally and clearly, very pleased.',
      spoken: { ru: 'В четыре ноль одну я снял часы. Хотел услышать, как они тикают на столе, пока я мОю посуду.' },
    }),
  },
  {
    id: 'tape-grom-ending-b',
    speaker: 'grom',
    ru: 'Все девять ударов заверили подписями. На девятой строчке кончилась ручка. Дорисовали углём.',
    de: 'Neun Unterschriften für neun Schläge. Bei der letzten war der Stift leer. Wir nahmen Kohle.',
    en: 'Nine knocks. Nine signatures. The pen died on the last one. We finished it in charcoal.',
    ...(forRecording && {
      direction: 'A story from the street. Open and bright but close, conversational.',
    }),
  },
  {
    id: 'tape-grom-ending-both',
    speaker: 'grom',
    ru: 'Пока я считал, они отвечали в такт. Три года считал себя последним по эту сторону двери.',
    de: 'Ich zählte, sie antworteten im Takt. Drei Jahre dachte ich, ich wäre allein auf dieser Seite der Tür.',
    en: 'Every time I counted they knocked back. For three years I thought I was alone on my side of that door.',
    ...(forRecording && {
      direction: 'A new discovery. Gentle surprise, warm and quiet.',
      spoken: {
        en: 'Every time I counted they knocked back. For three years I thought I was alone on my side of that door.',
      },
    }),
  },
  {
    id: 'tape-grom-date',
    speaker: 'grom',
    ru: 'Напомни, что я сейчас зашивал? Когда ты так близко, я путаю карманы.',
    de: 'Was wollte ich noch mal nähen? So nah an dir verwechsle ich die Taschen.',
    en: 'What was I mending? When you’re this close I get the pockets mixed up.',
    ...(forRecording && {
      direction: 'Leaning in very close, taking a chance. A tender smile, a slight breath before the last line.',
    }),
  },
  {
    id: 'tape-grom-friend',
    speaker: 'grom',
    ru: 'Пришил тебе ещё один карман. Нечего таскать весь этот металл в рюкзаке.',
    de: 'Eine Tasche mehr für dich. Das Metall ist zu schwer für den Rucksack.',
    en: 'Sewed you another pocket. No sense hauling all that metal in your pack.',
    ...(forRecording && {
      direction: 'A close friend you can count on. Smile, a little teasing, easy conversational pace.',
      spoken: { de: 'Eine Tasche mehr für dich. Das Metall ist zu schwer für den Rucksack.' },
    }),
  },
  {
    id: 'tape-grom-support',
    speaker: 'guide',
    ru: 'Вернуть 40 единиц прочности',
    de: '40 Punkte Stabilität reparieren',
    en: 'Restore 40 integrity',
    ...(forRecording && {
      spoken: {
        ru: 'Вернуть сорок единиц прочности.',
        de: 'vierzig Punkte Stabilität reparieren.',
        en: 'Restore forty integrity.',
      },
    }),
  },
  {
    id: 'tape-nika-album',
    speaker: 'guide',
    ru: 'Дорожка тишины',
    de: 'Eine Spur Stille',
    en: 'A track of silence',
    ...(forRecording && {
      spoken: { ru: 'Дорожка тишины.', de: 'Eine Spur Stille.', en: 'A track of silence.' },
    }),
  },
  {
    id: 'tape-nika-sample-a',
    speaker: 'nika',
    ru: 'Слышишь? Это моя ладонь на виниле. Я в первый раз остановила пластинку, пока она ещё пела.',
    de: 'Das ist meine Hand auf dem Vinyl. Zum ersten Mal habe ich die Platte mitten im Lied angehalten.',
    en: 'That’s my palm on the vinyl. First time I’ve stopped a record while it was singing.',
    ...(forRecording && {
      direction: 'Describing a small sound. Invite the listener to lean closer, gently.',
    }),
  },
  {
    id: 'tape-nika-sample-b',
    speaker: 'nika',
    ru: 'У каждого окна свой такт. Если замолчать на восемь секунд, весь дом помещается на одной дорожке.',
    de: 'Jedes Fenster hat seinen Takt. In acht Sekunden Stille passt das ganze Haus auf eine Spur.',
    en: 'Every window has its own beat. Eight seconds of quiet and the whole block fits on one track.',
    ...(forRecording && {
      direction: 'Describing an overheard sound. A smile, everyday speech, close microphone.',
    }),
  },
  {
    id: 'tape-nika-vow-a',
    speaker: 'guide',
    ru: 'Прикрою микрофон ладонью',
    de: 'Ich halte das Mikro zu',
    en: 'I’ll cover the mic',
    ...(forRecording && {
      spoken: { ru: 'Прикрою микрофон ладонью.', de: 'Ich halte das Mikro zu.', en: 'I’ll cover the mic.' },
    }),
  },
  {
    id: 'tape-nika-vow-b',
    speaker: 'guide',
    ru: 'Откроем окна в студии',
    de: 'Die Studiofenster öffnen',
    en: 'Open the studio windows',
    ...(forRecording && {
      spoken: { ru: 'Откроем окна в студии.', de: 'Die Studiofenster öffnen.', en: 'Open the studio windows.' },
    }),
  },
  {
    id: 'tape-nika-cut-a',
    speaker: 'guide',
    ru: 'Остановить винил?',
    de: 'Die Platte anhalten?',
    en: 'Bring the record to a stop?',
    ...(forRecording && {
      spoken: { ru: 'Остановить винил?' },
    }),
  },
  {
    id: 'tape-nika-cut-b',
    speaker: 'guide',
    ru: 'Вывести окна в эфир?',
    de: 'Die Fenster auf Sendung nehmen?',
    en: 'Put the windows on air?',
  },
  {
    id: 'tape-nika-ending-a',
    speaker: 'nika',
    ru: 'Удивительно, как отчётливо слышно, что ты улыбаешься. Ещё восемь секунд. Можно?',
    de: 'Wie deutlich ich dein Lächeln hören kann. Darf ich noch acht Sekunden haben?',
    en: 'It’s amazing how clearly I can hear you smiling. Could I have eight more seconds?',
    ...(forRecording && {
      direction: 'An intimate memory, just for the listener. Speak naturally and clearly, very pleased.',
    }),
  },
  {
    id: 'tape-nika-ending-b',
    speaker: 'nika',
    ru: 'Кто-то жарит картошку. Кто-то настраивает гитару. Это самый честный выпуск новостей, который я вела.',
    de: 'Jemand brät Kartoffeln. Jemand stimmt eine Gitarre. Meine ehrlichsten Nachrichten bisher.',
    en: 'Someone’s frying potatoes. Someone’s tuning a guitar. Most honest news bulletin I’ve ever read.',
    ...(forRecording && {
      direction: 'A story from the street. Open and bright but close, conversational.',
    }),
  },
  {
    id: 'tape-nika-ending-both',
    speaker: 'nika',
    ru: 'Я убрала ладонь, а песня продолжилась с соседнего балкона. На полтона ниже. Там явно знают второй куплет.',
    de: 'Ich nahm die Hand weg und vom Balkon nebenan ging das Lied weiter. Einen Halbton tiefer. Sie kennen sogar die zweite Strophe.',
    en: 'I lifted my palm and the song kept going on the balcony next door. Half a step flat. They even knew the second verse.',
    ...(forRecording && {
      direction: 'A new discovery. Gentle surprise, warm and quiet.',
    }),
  },
  {
    id: 'tape-nika-date',
    speaker: 'nika',
    ru: 'Хочешь, поцелую? Микрофон точно выключен. На этот раз я проверила дважды.',
    de: 'Darf ich dich küssen? Das Mikro ist aus. Diesmal habe ich zweimal nachgesehen.',
    en: 'Can I kiss you? The mic’s off. This time I checked twice.',
    ...(forRecording && {
      direction: 'Leaning in very close, taking a chance. A tender smile, a slight breath before the last line.',
    }),
  },
  {
    id: 'tape-nika-friend',
    speaker: 'nika',
    ru: 'Тебе второй микрофон. По четвергам я хочу слушать твои пластинки.',
    de: 'Das zweite Mikro ist deins. Donnerstags möchte ich deine Platten hören.',
    en: 'Second mic’s yours. On Thursdays I want to hear your records.',
    ...(forRecording && {
      direction: 'A close friend you can count on. Smile, a little teasing, easy conversational pace.',
    }),
  },
  {
    id: 'tape-nika-support',
    speaker: 'guide',
    ru: 'Чистый эфир · сбросить погоню',
    de: 'Freie Frequenz · Verfolger abschütteln',
    en: 'Clear channel · break pursuit',
    ...(forRecording && {
      spoken: {
        ru: 'Чистый эфир · сбросить погоню.',
        de: 'Freie Frequenz · Verfolger abschütteln.',
        en: 'Clear channel · break pursuit.',
      },
    }),
  },
] as const
