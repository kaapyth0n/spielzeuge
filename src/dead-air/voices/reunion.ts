import { forRecording } from './recording'

export const linesReunion = [
  {
    id: 'berth-pier',
    speaker: 'guide',
    ru: 'Вера · Западный пирс',
    de: 'Vera · Westpier',
    en: 'Vera · West pier',
    ...(forRecording && {
      spoken: { de: 'Vera am Westkai.', ru: 'Вера · Западный пирс.', en: 'Vera · West pier.' },
    }),
  },
  {
    id: 'berth-light',
    speaker: 'vera',
    ru: 'Я вижу свет вашего фонаря. Дождёмся остальных.',
    de: 'Ich sehe euer Licht. Wir warten auf die anderen.',
    en: 'I see your light. Wait for the others.',
    ...(forRecording && {
      spoken: { de: 'Ich sehe euer Licht, wir warten auf die anderen.' },
    }),
  },
  {
    id: 'berth-hands',
    speaker: 'vera',
    ru: 'Покажите мне ладони. Согрелись? Хорошо. Я принесу ещё одеял.',
    de: 'Zeigt mir eure Hände. Schon wärmer? Gut. Ich hole noch Decken.',
    en: 'Let me see your hands. Warmer? Good. I’ll get more blankets.',
  },
  {
    id: 'berth-door',
    speaker: 'vera',
    ru: 'Я сняла дверь с каюты. Теперь и коляска пройдёт. Все здесь?',
    de: 'Die Kabinentür ist ausgehängt. Jetzt passt der Rollstuhl durch. Alle da?',
    en: 'I took the cabin door off its hinges. A wheelchair fits now. Is everyone here?',
    ...(forRecording && {
      spoken: {
        de: 'Die Kabinentür ist ausgehängt, jetzt passt auch der Rollstuhl durch. Sind alle da?',
        ru: 'Я снялА дверь с каюты. Теперь и коляска пройдёт. Все здесь?',
      },
    }),
  },
  {
    id: 'berth-plant',
    speaker: 'vera',
    ru: 'Кира прислала тот самый тамариск. Посадила в сахарницу, пусть пустит корни. Передай ей, что я помню, как мы под одним зонтом обе промокли до нитки.',
    de: 'Kira hat mir genau den Tamariskenzweig geschickt. In der Zuckerdose soll er Wurzeln schlagen. Sag ihr, ich weiß noch, wie wir unter einem Schirm beide klatschnass wurden.',
    en: 'Kira sent the very same sprig of tamarisk. I put it in the sugar bowl to take root. Tell her I remember us sharing one umbrella and both getting soaked.',
  },
  {
    id: 'berth-breath',
    speaker: 'vera',
    ru: 'У меня тогда горло перехватило. Смогла только задеть ложкой борт. Так вы всё-таки слышали?',
    de: 'Damals brachte ich kein Wort heraus. Ich konnte nur mit dem Löffel an den Rumpf schlagen. Habt ihr mich also doch gehört?',
    en: 'I couldn’t get a word out then. All I could do was tap the hull with a spoon. Did you hear me after all?',
    ...(forRecording && {
      direction: 'Relive a surprising moment, hesitate and soften at the end.',
      spoken: {
        de: 'Damals brachte ich kein Wort heraus. Ich konnte nur mit dem Löffel gegen die Bordwand schlagen. Habt ihr mich also doch gehört?',
      },
    }),
  },
  {
    id: 'berth-mic',
    speaker: 'vera',
    ru: 'Гром оставил микрофон открытым. Никто не решался первым нарушить тишину. Потом кто-то чихнул. Со всех концов порта ему пожелали здоровья.',
    de: 'Grom ließ das Mikro an. Keiner wollte als Erster die Stille stören. Dann nieste jemand. Aus jeder Ecke des Hafens kam ein „Gesundheit!“',
    en: 'Grom left his mic on. No one wanted to be first to break the silence. Then someone sneezed. The whole port said “Bless you.”',
    ...(forRecording && {
      spoken: {
        ru: 'Гром оставил микрофон открытым. Никто не решался первым нарушить тишину. Потом кто-то чихнул. Из всех уголков гавани ему пожелали здоровья.',
      },
    }),
  },
  {
    id: 'berth-heard',
    speaker: 'vera',
    ru: 'Слышала. Поставила приёмник в открытый люк. Вся смена вышла на палубу. Мы впервые танцевали под одну ложку.',
    de: 'Ja. Ich stellte das Radio in die offene Luke. Die ganze Schicht kam an Deck. Wir haben zum ersten Mal zu einem einzigen Löffel getanzt.',
    en: 'I did. I put the radio in the open hatch. The whole shift came up on deck. First time we ever danced to a single spoon.',
    ...(forRecording && {
      spoken: {
        de: 'Ja, ich stellte das Radio in die offene Luke. Die ganze Schicht kam an Deck. Zum ersten Mal haben wir zu einem einzigen Löffel getanzt.',
      },
    }),
  },
  {
    id: 'berth-safe',
    speaker: 'vera',
    ru: 'Все в безопасности. Теперь можем снять с дверей одеяла. Сквозняк я как-нибудь переживу.',
    de: 'Alle sind in Sicherheit. Jetzt können die Decken von den Türen. Mit der Zugluft komme ich klar.',
    en: 'Everyone’s safe. We can take the blankets off the doors now. I can live with a little draught.',
  },
  {
    id: 'berth-shelter',
    speaker: 'vera',
    ru: 'Сюда можно вести людей из любого укрытия. Я освобожу каюты.',
    de: 'Du kannst die Leute aus jedem Schutzraum herbringen. Ich räume die Kabinen.',
    en: 'Bring people here from any shelter. I’ll clear the cabins.',
  },
  {
    id: 'berth-listen',
    speaker: 'vera',
    ru: 'Слушай. В промежутках между волнами слышен наш маяк. Я держу линию.',
    de: 'Hörst du den Sender zwischen den Wellen? Ich halte die Verbindung.',
    en: 'Listen. Between the waves you can hear our beacon. I’ll keep the line open.',
    ...(forRecording && {
      spoken: { en: 'Listen between the waves. Can you hear our signal? I’ll keep the line open.' },
    }),
  },
  {
    id: 'berth-home',
    speaker: 'vera',
    ru: 'Идём домой, когда закончишь. Ника знает, где я.',
    de: 'Komm nach deiner Tour wieder. Nika weiß, wo ich bin.',
    en: 'Come back when your run is over. Nika knows I’m here.',
    ...(forRecording && {
      spoken: { en: 'Come back when you finish the route. Nika knows I’m here.' },
    }),
  },
  {
    id: 'berth-step',
    speaker: 'vera',
    ru: 'Ника, стой там. Первый шаг я сама. Вот. Слышишь, как у тебя в кармане звенит мелочь? Ника… Побудь со мной. Нам с командой решать, куда дать ток. В каюты или на маяк.',
    de: 'Bleib dort, Nika. Den ersten Schritt mache ich allein. So. Hörst du das Kleingeld in deiner Tasche? Nika… Bleib bei mir. Wir müssen entscheiden, ob wir die Kabinen heizen oder den Sender einschalten.',
    en: 'Stay there, Nika. Let me take the first step. There. Hear the change in your pocket? Nika… Stay with me. We have to choose between heating the cabins and powering the beacon.',
    ...(forRecording && {
      direction: 'Urgent at first, then tender. Speaking to your sister.',
      spoken: {
        ru: 'Ника, стой там. Первый шаг я сама. Вот. Слышишь, как у тебя в кармане звенит мелочь? Ника… Побудь со мной. Нам с командой решать, куда дать ток. В каюты или на маяк.',
        en: 'Stay there, Neeka. Let me take the first step. There. Hear the change in your pocket? Neeka, stay with me. We have to choose between heating the cabins and powering the beacon.',
      },
    }),
  },
  {
    id: 'berth-seat',
    speaker: 'vera',
    ru: 'Сядем рядом с Никой. Генератор тянет либо маяк, либо отопление в трёх каютах. Я обещала команде, что мы решим вместе.',
    de: 'Setzen wir uns zu Nika. Der Generator reicht für den Sender oder für die Heizung in drei Kabinen. Wir wollten gemeinsam entscheiden.',
    en: 'Let’s sit with Nika. The generator can power the beacon or heat three cabins. I promised the crew we’d decide together.',
    ...(forRecording && {
      spoken: {
        en: 'Let’s sit with Neeka. The generator can power the signal light or heat three cabins. I promised the crew we’d decide together.',
      },
    }),
  },
  {
    id: 'berth-words',
    speaker: 'vera',
    ru: 'Я всё думала, что скажу, когда мы заговорим без помех. А теперь даже сойти на землю боюсь. Можно я её просто обниму?',
    de: 'Ich habe mir immer überlegt, was ich ohne das Rauschen sagen würde. Jetzt traue ich mich kaum an Land. Darf ich sie einfach umarmen?',
    en: 'I kept thinking what I’d say to her without the static. Now I’m scared to step ashore. Can I just hug her?',
    ...(forRecording && {
      direction: 'Speaking to someone you love after a long time apart. Intimate, almost smiling through tears.',
    }),
  },
  {
    id: 'berth-lights',
    speaker: 'vera',
    ru: 'Я вела вас по огням, с одного берега на другой. Выключала микрофон, когда становилось страшно. Теперь боюсь сойти на землю.',
    de: 'Ich habe euch von Licht zu Licht geführt. Wenn ich Angst bekam, schaltete ich das Mikro aus. Jetzt traue ich mich kaum an Land.',
    en: 'I guided you from light to light across the channel. I muted the mic each time I got scared. Now I’m afraid to step ashore.',
    ...(forRecording && {
      spoken: {
        ru: 'Я вела вас по огнЯм, с одного берега на другой. Выключала микрофон, когда становилось страшно. Теперь боюсь сойти на землю.',
      },
    }),
  },
  {
    id: 'mug-mine',
    speaker: 'nika',
    ru: 'У меня до сих пор твоя кружка',
    de: 'Ich habe noch deine Tasse',
    en: 'I still have your mug',
    ...(forRecording && {
      direction: 'Shy, addressing your sister after three years. A half smile.',
    }),
  },
  {
    id: 'mug-says',
    speaker: 'guide',
    ru: 'говорит Ника',
    de: 'sagt Nika',
    en: 'Nika says',
    ...(forRecording && {
      spoken: { ru: 'Говорит Ника.', de: 'sagt Nika.', en: 'Nika says.' },
    }),
  },
  {
    id: 'mug-handle',
    speaker: 'nika',
    ru: 'Только ручки нет',
    de: 'Nur der Henkel fehlt',
    en: 'It’s missing the handle',
    ...(forRecording && {
      direction: 'A little embarrassed. Keep it gentle.',
    }),
  },
  {
    id: 'mug-answer',
    speaker: 'guide',
    ru: 'Вера достаёт из кармана белую ручку.',
    de: 'Vera holt den weißen Henkel aus der Tasche.',
    en: 'Vera pulls a white handle from her pocket.',
  },
  {
    id: 'mug-rest',
    speaker: 'vera',
    ru: 'Я как раз за остальным пришла',
    de: 'Ich bin ja hier, um den Rest abzuholen',
    en: 'I came to get the rest',
    ...(forRecording && {
      direction: 'A quiet, loving punchline to your sister. Smile, no laugh.',
      spoken: { ru: 'Я как раз за остальным пришла.', de: 'Ich bin ja hier, um den Rest abzuholen.' },
    }),
  },
] as const
