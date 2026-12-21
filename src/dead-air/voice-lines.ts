import { forRecording } from './voices/recording'
import { linesConsole } from './voices/console'
import { linesIntercepts } from './voices/intercepts'
import { linesCrossroads } from './voices/crossroads'
import { linesDirections } from './voices/directions'
import { linesReceiver } from './voices/receiver'
import { linesBearing } from './voices/bearing'
import { linesProbe } from './voices/probe'
import { linesHydrophone } from './voices/hydrophone'
import { linesReunion } from './voices/reunion'
import { linesCinema } from './voices/cinema'
import { linesWindow } from './voices/window'
import { linesKeepsakes } from './voices/keepsakes'
import { linesHarbour } from './voices/harbour'
import { linesUnderground } from './voices/underground'
import { linesDrones } from './voices/drones'
import { linesAirwaves } from './voices/airwaves'
import { linesFaders } from './voices/faders'
import { linesReadouts } from './voices/readouts'
import { linesNumbers } from './voices/numbers'
import { linesClock } from './voices/clock'
import { linesAlphabet } from './voices/alphabet'
import { linesBooth } from './voices/booth'
import { linesAmounts } from './voices/amounts'
import { linesDialogues } from './voices/dialogues'
import { linesNeighbours } from './voices/neighbours'
import { linesOverheard } from './voices/overheard'
import { linesRooftops } from './voices/rooftops'
import { linesPhoto } from './voices/photo'
import { linesMap } from './voices/map'
import { linesPortTools } from './voices/port-tools'
import { linesLamplight } from './voices/lamplight'
import { linesExpress } from './voices/express'
import { linesCassette } from './voices/cassette'
import { linesMixer } from './voices/mixer'
import { linesDojo } from './voices/dojo'
import { linesChampionship } from './voices/championship'
import { linesBriefing } from './voices/briefing'
import { linesFloodlights } from './voices/floodlights'
import { linesWorkshop } from './voices/workshop'
import { linesPodium } from './voices/podium'
import { linesGinger } from './voices/ginger'
import { linesFirstAid } from './voices/first-aid'
import { linesTiming } from './voices/timing'
import { linesAftershow } from './voices/aftershow'
import { linesSignposts } from './voices/signposts'

export const cast = {
  guide: {
    voice: 'aiden',
    description:
      'Adult male navigator with a clear, even, light baritone. Close microphone, friendly and attentive. Concise natural diction, not a trailer announcer.',
  },
  maya: {
    voice: 'ono_anna',
    description:
      'Maya, a theatre worker, early forties. Lively, full mid alto. She tells stories with a theatrical smile, even under pressure.',
  },
  egor: {
    voice: 'uncle_fu',
    description: 'Egor, an older dock worker. A low, gravelly but gentle voice. Tired from a night shift. Dry humor.',
  },
  kite: {
    voice: 'vivian',
    description: 'A rooftop resident in her late fifties. Confident, bright and teasing.',
  },
  marta: {
    voice: 'serena',
    description:
      'Adult working woman, age 35. A warm careful voice, as if speaking very close to a telephone late at night. Gentle but dignified.',
  },
  fan: {
    voice: 'eric',
    description:
      'An excited young adult member of the audience, speaking to his mother. Clear and joyful, a bright tenor.',
  },
  teacher: {
    voice: 'sohee',
    description: 'A retired teacher with a dry warm smile when seeing a former pupil after many years. Calm, low alto.',
  },
  dispatch: {
    voice: 'uncle_fu',
    description:
      'A cold military dispatcher. Middle aged. Low even voice, clipped, authoritative. Announcing an emergency order without emotion.',
  },
  asya: {
    voice: 'vivian',
    description: 'Asya, a 30-year-old electrician. Low energy but attentive. Calm, thoughtful, a rare shy smile.',
  },
  lev: {
    voice: 'eric',
    description:
      'Lev, twenty-six. Quick, sociable, loyal, a clinic courier. An easy and cheerful light tenor, quietly upbeat.',
  },
  taya: {
    voice: 'sohee',
    description: 'Taya, 45, a cook sharing tea with a neighbour. Comfortable, warm and confident, lightly amused.',
  },
  marek: {
    voice: 'ryan',
    description:
      'Marek, ship mechanic, age 50. A weathered deep bass. Laconic, sometimes wry, softens when he talks about his son.',
  },
  pedestrian: {
    voice: 'serena',
    description: 'A middle-aged woman on her way home, just a few steps away. A light, clear voice.',
  },
  angler: {
    voice: 'aiden',
    description: 'A man who lives by the dock, aged forty, wry, amused. Relaxed, unforced, smoky baritone.',
  },
  pianist: {
    voice: 'dylan',
    description: 'Man in his early thirties, slim, light clear mid-range voice. Sharing a joke while walking home.',
  },
  lina: {
    voice: 'vivian',
    description: 'Lina, a radio operator in her early twenties. Lively, curious, clear and intimate.',
  },
  ivo: {
    voice: 'ryan',
    description: 'Ivo, a rooftop technician, 28. Hopeful and self-deprecating. Young, airy tenor, natural diction.',
  },
  nora: {
    voice: 'sohee',
    description: 'Nora, 55. She works at the cinema. Measured pace with a mischievous smile. A warm, low voice.',
  },
  vadim: {
    voice: 'uncle_fu',
    description: 'Vadim, a retired musician. Low, expressive voice slightly hoarse. Gentle, wistful, conversational.',
  },
  ruta: {
    voice: 'sohee',
    description:
      'Ruta, a former bus driver, now a racing driver. Woman in her forties, natural low register. Fondly recalling a memory of the road.',
  },
  kai: {
    voice: 'eric',
    description:
      'Kai, a bridge worker and biker in his late thirties. Irreverent, competitive, clear low voice, just a hint of gravel and a grin.',
  },
  zero: {
    voice: 'ono_anna',
    description:
      'Zero, woman, age 28. A careful, technically minded racing driver, composed, cool and laconic, with low resonant delivery.',
  },
  mother: {
    voice: 'serena',
    description:
      'A kindly 58-year-old woman with a clear, mellow, slightly husky contralto. Confident, measured and warm.',
  },
  rita: {
    voice: 'serena',
    description:
      'A seventy-year-old grandmother. Her voice is mature, slightly raspy and low, deep in her chest, with quiet humor. Warm, kind, unhurried.',
  },
  recordlock: {
    voice: 'sohee',
    description: 'An unidentified adult woman on an old field tape. Low, intimate, firm and reassuring.',
  },
  recorddock: {
    voice: 'ryan',
    description: 'A male longshoreman in his forties. Gravelly, calm, deliberate. A witness on a tape.',
  },
  recordhall: {
    voice: 'vivian',
    description: 'A mature female theatre worker on location, a resonant voice with a smile, confident and clear.',
  },
  medic: {
    voice: 'vivian',
    description:
      'A brisk, athletic woman of 29 catching up to the bus. High, forward and clear voice, calling out urgently.',
  },
  projectionist: {
    voice: 'ryan',
    description: 'A middle-aged male cinema technician, solid smoky baritone, calling over a crowd. Clear and direct.',
  },
  stevedore: {
    voice: 'uncle_fu',
    description:
      'An elderly man about to retire after decades at the harbor. Deep weathered bass. Slow, wry, observant.',
  },
  tamara: {
    voice: 'sohee',
    description:
      'A middle-aged female taxi driver with a warm, rich contralto, speaking softly on her radio, very close to the microphone.',
  },
  raf: {
    voice: 'aiden',
    description:
      'A young male dispatcher at a fish stall, age 26, light and bright tenor, talkative, expressive, with a slightly nervous smile.',
  },
  yun: {
    voice: 'ono_anna',
    description:
      'A thirty-year-old woman driving the night shift. Clear slightly husky midrange, unhurried and gently curious.',
  },
  sol: {
    voice: 'serena',
    description:
      'A composed 32-year-old female marine navigator. Clear, mellow low alto. Measured, precise, quietly curious.',
  },
  grom: {
    voice: 'aiden',
    description: 'A burly 47-year-old welder. Very deep, gravelly bass, informal, unhurried and gentle.',
  },
  warden: {
    voice: 'uncle_fu',
    description: 'A man in his late fifties. Deep, worn, warm and guarded voice. Natural low register.',
  },
  vega: {
    voice: 'ono_anna',
    description: 'A confident 27-year-old woman. Alert and lively, a little out of breath.',
  },
  kira: {
    voice: 'sohee',
    description: 'A cool, confident woman in her thirties with a strong chest voice.',
  },
  ruslan: {
    voice: 'ryan',
    description: 'A 36-year-old bus driver. Low, natural, slightly rough male voice.',
  },
  nika: {
    voice: 'vivian',
    description: 'A 28-year-old radio host. Clear, warm, confident adult female voice.',
  },
  vera: {
    voice: 'serena',
    description: 'A 25-year-old woman. Sweet, gentle and light voice.',
  },
  lada: {
    voice: 'sohee',
    description: 'A 42-year-old working woman, mature, low and slightly hoarse.',
  },
} as const

// The recording script and the on-screen captions have a single source.
const scenes = [
  {
    id: 'ticket',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Calling from the bus, then a friendly question.',
    }),
    ru: 'Последний автобус, маршрут семь. Ника, кого мы ждём?',
    de: 'Letzter Bus, Linie sieben. Nika, auf wen warten wir?',
    en: 'Last bus tonight, route seven. Nika, who are we waiting for?',
  },
  {
    id: 'sister',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Pleading with the bus driver to wait, then a relieved smile.',
    }),
    ru: 'Мою сестру Веру. Руслан, подожди! Вон она, у телефона.',
    de: 'Auf meine Schwester Vera. Ruslan, warte! Da ist sie, am Telefon.',
    en: 'My sister Vera. Wait, Ruslan! There she is, by the phone.',
    ...(forRecording && {
      spoken: {
        en: 'My sister Vera. Wait, Roos-lahn! There she is! By the phone!',
        ru: 'Мою сестру Веру. Руслан! Подожди! Вон она, у телефона!',
        de: 'Auf meine Schwester Vera. Rußlaan! Warte! Da ist sie, am Telefon!',
      },
    }),
  },
  {
    id: 'window',
    speaker: 'vera',
    ru: 'Ника, оставь мне место у окна.',
    de: 'Nika, halt mir den Fensterplatz frei.',
    en: 'Nika, save me the window seat.',
  },
  {
    id: 'flood',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Shouting a clear warning above the flood.',
    }),
    ru: 'Дамбу прорвало! Всем наверх!',
    de: 'Der Damm ist gebrochen! Alle nach oben!',
    en: 'The dam just broke! Everybody up the stairs!',
    ...(forRecording && {
      spoken: {
        ru: 'Дамбу прорвало! Всем наверх!!!',
        de: 'Der Damm ist gebrochen! Alle nach oben!!',
        en: 'THE DAM JUST BROKE! Everybody up the stairs!!!',
      },
    }),
  },
  {
    id: 'lost',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Calling to your sister. Afraid.',
    }),
    ru: 'Вера? Вер, беги оттуда!',
    de: 'Vera? Vera, lauf weg da!',
    en: 'Vera? Vera, get out of there!',
    ...(forRecording && {
      spoken: {
        ru: 'Вера?! Вер!! Беги оттуда!!!',
        de: 'Vera?! Vera! Lauf weg da!!!',
        en: 'Veera?! VEERA!! Get out of there!!!',
      },
    }),
  },
  {
    id: 'morning',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Quietly remembering the flood. Pause before the last thought.',
    }),
    ru: 'В ту ночь Вера пропала. Остановку затопило. А сегодня мне позвонили с того самого телефона.',
    de: 'In jener Nacht verschwand Vera. Die Haltestelle versank im Wasser. Heute kam ein Anruf von genau diesem Telefon.',
    en: 'Vera vanished that night. The bus stop went underwater. Today I got a call from that very phone.',
    ...(forRecording && {
      spoken: {
        ru: 'В ту ночь Вера пропала. Остановку затопило… А сегодня мне позвонили с того самого телефона.',
      },
    }),
  },
  {
    id: 'tune',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Radio host, giving the listener a frequency clearly.',
    }),
    ru: 'Ника, радио «Аврора». Настрой приёмник на 89,9. Я включу запись.',
    de: 'Hier ist Nika von Radio Aurora. Stell 89,9 ein. Ich spiele dir den Anruf vor.',
    en: 'Nika here, Radio Aurora. Tune to 89.9. I’ll play you the call.',
    ...(forRecording && {
      spoken: {
        ru: 'Ника, радио «Аврора». Настрой приёмник на восемьдесят девять и девять. Я включу запись.',
        de: 'Hier ist Nika von Radio Aurora. Stell neunundachtzig Komma neun ein. Ich spiele dir den Anruf vor.',
        en: 'Nika here, Radio Aurora. Tune to eighty-nine point nine. I’ll play you the call.',
      },
    }),
  },
  {
    id: 'voice',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Sudden recognition, hope and disbelief.',
    }),
    ru: 'Это Вера! Слышишь? Два стука и один в ответ. Наш с ней секрет.',
    de: 'Das ist Vera! Hörst du? Zweimal klopfen, einmal zurück. Unser Geheimzeichen.',
    en: 'It’s Vera! Hear that? Two knocks, one in reply. Our secret signal.',
  },
  {
    id: 'works',
    speaker: 'lada',
    ...(forRecording && {
      direction: 'Over a handheld radio. Anxious but keeping it together.',
    }),
    ru: 'Это Лада. Нас тут в цехе одиннадцать. Кто нас проводит к автобусу?',
    de: 'Hier ist Lada. Wir sind zu elft im Werk. Wer bringt uns zum Bus?',
    en: 'This is Lada. Eleven of us here at the works. Can someone lead us to the bus?',
    ...(forRecording && {
      spoken: {
        ru: 'Это Лада. Нас тут, в цеху, одиннадцать. Кто нас проводит к автобусу?',
      },
    }),
  },
  {
    id: 'rescue',
    speaker: 'nika',
    ru: 'Найди Ладу в цехе. Выведи её людей к седьмому автобусу.',
    de: 'Finde Lada im Werk. Bring ihre Leute zum Bus der Linie sieben.',
    en: 'Find Lada at the works. Get her people to the number seven bus.',
    ...(forRecording && {
      spoken: {
        ru: 'Найди Ладу в цеху. Выведи её людей к седьмому автобусу.',
      },
    }),
  },
  {
    id: 'studio',
    speaker: 'nika',
    ru: 'Жду тебя в студии. Хочу понять, кто звонил со дна залива.',
    de: 'Ich warte im Studio. Ich will wissen, wer vom Grund der Bucht angerufen hat.',
    en: 'Meet me at the studio. I want to know who called from the bottom of the bay.',
  },
  {
    id: 'check',
    speaker: 'nika',
    ru: 'Аврора. Приём.',
    de: 'Aurora, bitte kommen.',
    en: 'Aurora, come in.',
  },
  {
    id: 'knock',
    speaker: 'nika',
    ru: 'Цех на связи. Лада стучит дважды. А третий удар чей?',
    de: 'Das Werk meldet sich. Lada klopft zweimal. Von wem ist der dritte Schlag?',
    en: 'The works are on the line. Lada taps twice. Where did the third knock come from?',
    ...(forRecording && {
      spoken: {
        en: 'The works are on the line. Lahda taps twice. Where did the third knock come from?',
      },
    }),
  },
  {
    id: 'gate',
    speaker: 'ruslan',
    ru: 'Там Лада и ещё десять человек. Два удара по трубе, и она откроет. Третий стук слышу впервые.',
    de: 'Da sind Lada und zehn andere. Klopf zweimal ans Rohr, dann öffnet sie. Der dritte Schlag ist neu.',
    en: 'Lada and ten others are in there. Tap twice on the pipe and she’ll open up. I’ve never heard that third knock before.',
  },
  {
    id: 'windowroom',
    speaker: 'nika',
    ru: 'Тише, сейчас будет. Слышишь? «Оставь мне место у окна». А потом три раза вот так.',
    de: 'Pst, jetzt kommt’s. Hörst du? „Halt mir den Fensterplatz frei.“ Und dann dreimal so.',
    en: 'Shh, here it comes. Hear that? “Save me the window seat.” Then three taps like this.',
  },
  {
    id: 'bus',
    speaker: 'ruslan',
    ru: 'Маршрут семь. Билеты больше не нужны. Я посчитаю всех по именам.',
    de: 'Linie sieben. Heute ohne Fahrkarte. Ich zähle alle mit Namen.',
    en: 'Route seven. No tickets tonight. I’ll count everyone by name.',
  },
  {
    id: 'studio-door',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Welcoming the listener inside the studio. Clear and relaxed.',
    }),
    ru: 'Заходи в студию. Кассета с голосом Веры под лампой. Можешь послушать прямо сейчас.',
    de: 'Komm ins Studio. Die Kassette mit Veras Stimme liegt unter der Lampe. Du kannst sie gleich anhören.',
    en: 'Come into the studio. The tape with Vera’s voice is under the lamp. You can listen now.',
  },
  {
    id: 'vega',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Answering a distress call, steady and certain.',
    }),
    ru: 'Лада, слышу тебя! Это Вега. Я только что приехала на причал.',
    de: 'Lada, ich höre dich! Hier ist Vega. Ich bin gerade am Kai angekommen.',
    en: 'Lada, I hear you! Vega here. Just pulled up at the dock.',
  },
  {
    id: 'kira',
    speaker: 'kira',
    ru: 'Лада, я Кира. Слышу тебя с причала. Держи линию, ладно?',
    de: 'Lada, hier ist Kira. Ich höre dich am Kai. Bleib dran, ja?',
    en: 'Lada, it’s Kira. I can hear you from the dock. Stay on the line, okay?',
  },
  {
    id: 'ruslan',
    speaker: 'ruslan',
    ru: 'Лада, слышу. Это Руслан, водитель семёрки. Я снова на причале.',
    de: 'Lada, ich höre dich. Hier ist Ruslan, der Fahrer der Sieben. Ich bin wieder am Kai.',
    en: 'Lada, I hear you. Ruslan here. I drive the number seven. I’m back at the dock.',
    ...(forRecording && {
      spoken: {
        en: 'Lada, I hear you. Roos-lahn here. I drive the number seven. I’m back at the dock.',
        de: 'Lada, ich höre dich. Hier ist Rußlaan, der Fahrer der Sieben. Ich bin wieder am Kai.',
      },
    }),
  },
  // The sisters' signal on the bus and the reasons for coming back.
  {
    id: 'glass',
    speaker: 'vera',
    ...(forRecording && {
      direction: 'Ask your sister a playful question, then explain the secret rhythm with a smile.',
    }),
    ru: 'Ник, помнишь наш секрет? Стукни в стекло два раза. Я отвечу один.',
    de: 'Nika, weißt du noch, unser Geheimnis? Klopf zweimal ans Fenster. Ich klopf einmal zurück.',
    en: 'Nik, remember our secret? Tap twice on the glass. I’ll tap back once.',
  },
  {
    id: 'tide',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Urgent radio alert, calm and precise.',
    }),
    ru: 'Вода снова прибывает. В цехе, кинотеатре и доке ждут помощи сорок два человека.',
    de: 'Das Wasser steigt wieder. Im Werk, im Kino und am Dock warten zweiundvierzig Menschen auf Hilfe.',
    en: 'The water’s rising again. Forty-two people need help at the works, the cinema and the dock.',
    ...(forRecording && {
      spoken: {
        ru: 'Вода снова прибывает. В цеху, кинотеатре и доке ждут помощи сорок два человека.',
      },
    }),
  },
  {
    id: 'why-vega',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Guilt giving way to quiet determination.',
    }),
    ru: 'В прошлый раз я уехала одна. Сегодня останусь, пока все не сядут в автобус.',
    de: 'Damals bin ich allein abgehauen. Heute bleibe ich, bis alle im Bus sind.',
    en: 'Last time I drove away alone. This time I’ll stay until everyone’s on the bus.',
  },
  {
    id: 'why-ruslan',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'A quiet confession and a solemn promise, spoken clearly to a close friend.',
    }),
    ru: 'Три года вожу её билет в кармане. В этот раз я дождусь всех.',
    de: 'Seit drei Jahren trag ich ihre Fahrkarte in der Tasche. Diesmal warte ich auf alle.',
    en: 'I’ve kept her ticket in my pocket for three years. This time I’ll wait for everyone.',
  },
  {
    id: 'why-kira',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'A fond memory from childhood. Be very sure of the last words.',
    }),
    ru: 'Мы с Верой под одним зонтом в школу ходили. Я бы её стук из тысячи узнала.',
    de: 'Vera und ich hatten auf dem Schulweg einen Schirm für uns beide. Ihr Klopfen erkenn ich unter tausend.',
    en: 'Vera and I used to share an umbrella on the way to school. I’d know her knock anywhere.',
  },
  // Port crossings, arcade starts and the ride back.
  {
    id: 'in-drive',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'A conspiratorial invitation. Grinning at the wheel.',
    }),
    ru: 'Пристегнись. Покажу, как тут встречают рассвет.',
    de: 'Anschnallen! Ich zeig dir, wie hier die Sonne aufgeht.',
    en: 'Buckle up. I’ll show you how we catch the sunrise.',
  },
  {
    id: 'in-top',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Steady, focused. Pointing into the distance.',
    }),
    ru: 'Видишь огни на воде? Нам туда.',
    de: 'Siehst du die Lichter auf dem Wasser? Da fahren wir lang.',
    en: 'See those lights on the water? That’s our channel.',
  },
  {
    id: 'in-side',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Excited. Calling to a friend over a revving engine.',
    }),
    ru: 'Слышишь? Даже причал дрожит.',
    de: 'Hörst du das? Sogar der Steg zittert.',
    en: 'Hear that? Even the pier’s shaking.',
  },
  {
    id: 'in-brawl',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Low warning to a friend, in a hurry.',
    }),
    ru: 'Опоздали. Смотри, уже цепь вешают.',
    de: 'Zu spät. Die legen schon die Kette um.',
    en: 'Too late. Look, they’re chaining the gate.',
  },
  {
    id: 'in-duel',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Wry and a little nostalgic.',
    }),
    ru: 'Узнаёшь звонок? Со старого трамвая.',
    de: 'Erkennst du die Glocke? Die von der alten Straßenbahn.',
    en: 'Know that bell? It’s from the old streetcar.',
  },
  {
    id: 'in-fly',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Concerned, giving a pilot a heading. Urgent but clear.',
    }),
    ru: 'Город пропал из эфира. Поднимись над тучами.',
    de: 'Die Stadt funkt nicht mehr. Flieg über die Wolken.',
    en: 'The city’s gone quiet. Get above those clouds.',
  },
  {
    id: 'in-run',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Hushed, surprised. Stopping to take a breath.',
    }),
    ru: 'За этой стеной кто-то варит кофе.',
    de: 'Hinter der Wand kocht jemand Kaffee.',
    en: 'Someone’s making coffee behind that wall.',
  },
  {
    id: 'in-jump',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'A burst of hope, pointing something out.',
    }),
    ru: 'Глянь на крышу. Антенна ещё мигает!',
    de: 'Schau aufs Dach. Die Antenne blinkt noch!',
    en: 'Look up on the roof. The antenna’s still blinking!',
  },
  {
    id: 'in-surge',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Raising his voice over a storm. Decisive.',
    }),
    ru: 'Семёрка на месте. Держу двери!',
    de: 'Die Sieben ist da. Ich halte die Türen auf!',
    en: 'Seven’s here. I’ll hold the doors!',
  },
  {
    id: 'door-studio',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A hushed aside very close to a microphone. Fascinated.',
    }),
    ru: 'Тише. Я тут ловлю кое-что между песнями.',
    de: 'Psst. Zwischen den Liedern empfange ich was.',
    en: 'Shh. I’m picking something up between songs.',
  },
  {
    id: 'door-diner',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'A warm welcome to someone coming in from the rain.',
    }),
    ru: 'Заходи. У окна как раз освободилось.',
    de: 'Komm rein. Am Fenster ist gerade was frei geworden.',
    en: 'Come in. A window seat just opened up.',
  },
  {
    id: 'door-cinema',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Soft and fondly amused about a friend working very late.',
    }),
    ru: 'За экраном свет. Гром опять не спит.',
    de: 'Licht hinter der Leinwand. Grom ist immer noch wach.',
    en: 'There’s a light behind the screen. Grom’s still up.',
  },
  {
    id: 'door-garage',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Deadpan warning. Smile on the last two words.',
    }),
    ru: 'Осторожно, тут всё в масле. Даже кот.',
    de: 'Vorsicht, hier ist alles voller Öl. Sogar der Kater.',
    en: 'Careful, there’s oil on everything. Even the cat.',
  },
  {
    id: 'down-metro',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Uneasy recollection, lowering his voice.',
    }),
    ru: 'Последний поезд ушёл три года назад.',
    de: 'Der letzte Zug? Das ist drei Jahre her.',
    en: 'The last train left three years ago.',
  },
  {
    id: 'bus-home',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Quiet relief after counting a group to safety.',
    }),
    ru: 'Пересчитал дважды. Все на месте.',
    de: 'Zweimal gezählt. Alle da.',
    en: 'I counted twice. Everyone’s here.',
  },
  {
    id: 'all-home',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Nearly moved to tears. Relief at the end of a long search.',
    }),
    ru: 'Сорок два. Я даже боюсь закрыть список.',
    de: 'Zweiundvierzig. Ich trau mich kaum, die Liste zuzuklappen.',
    en: 'Forty-two. I’m almost scared to close the book.',
  },
  {
    id: 'live-air',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Suddenly delighted. The broadcast is live.',
    }),
    ru: 'Зажглась красная лампа. Нас слышно!',
    de: 'Das rote Licht ist an. Man hört uns!',
    en: 'The red light’s on. They can hear us!',
  },
  {
    id: 'dispatch',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Amazed and delighted to recognise something by ear.',
    }),
    ru: 'Вон он! Всё тот же гудок.',
    de: 'Da ist er! Den Pfiff kenn ich doch.',
    en: 'There it is! I’d know that horn anywhere.',
  },
  {
    id: 'start-job',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'A friendly warning to someone leaving the diner.',
    }),
    ru: 'Не тряси посылки. Там кое-что хрупкое.',
    de: 'Die Pakete nicht schütteln. Da ist was Zerbrechliches drin.',
    en: 'Go easy on those parcels. There’s something fragile inside.',
  },
  {
    id: 'meet-night',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'An intimate dedication on the late radio show.',
    }),
    ru: 'А эта песня для тех, кто ждёт у окна.',
    de: 'Dieses Lied ist für alle, die am Fenster warten.',
    en: 'This one’s for everyone waiting by the window.',
  },
  {
    id: 'new-day',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Taking in the sound of the city at dawn. Wonder and relief.',
    }),
    ru: 'Слышишь? Впервые за три года все говорят разом.',
    de: 'Hörst du? Zum ersten Mal seit drei Jahren reden alle durcheinander.',
    en: 'Hear that? First time in three years they’re all talking at once.',
  },
  {
    id: 'out-road',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'A smile, exhaling after an exhilarating ride.',
    }),
    ru: 'А теперь послушай, как тихо.',
    de: 'Und jetzt hör mal, wie still es ist.',
    en: 'Now listen to how quiet it is.',
  },
  {
    id: 'out-ring',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Relaxed. Calming a friend down after a long fight.',
    }),
    ru: 'Дыши. Всё, можно разжать кулаки.',
    de: 'Atme durch. Du kannst die Fäuste wieder öffnen.',
    en: 'Breathe. You can unclench your fists now.',
  },
  {
    id: 'out-sky',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Delighted surprise fading into intimate calm.',
    }),
    ru: 'Помехи ушли. Я даже слышу, как ты дышишь.',
    de: 'Das Rauschen ist weg. Ich höre sogar deinen Atem.',
    en: 'The static’s gone. I can even hear you breathe.',
  },
  {
    id: 'out-help',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Warm, hushed. Passengers are asleep.',
    }),
    ru: 'Только тронулись, а они уже уснули.',
    de: 'Kaum unterwegs, schon schlafen sie.',
    en: 'We just pulled away and they’re already asleep.',
  },
  {
    id: 'cat-tape',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A slow smile. Calling a familiar cat out of hiding.',
    }),
    ru: 'На записи кто-то мурчит. Рыжий, ты где?',
    de: 'Da schnurrt doch jemand. Kater, wo steckst du?',
    en: 'Someone’s purring on the tape. Ginger, where are you?',
    ...(forRecording && {
      spoken: {
        ru: 'Слышишь? На записи рядом с микрофоном мурчит кот. Рыжий, ты где?',
      },
    }),
  },
  {
    id: 'first-call',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Listening intently. Thinking aloud to a friend.',
    }),
    ru: 'Сквозь треск слышно, как крутится плёнка.',
    de: 'Es knistert. Da läuft eine Kassette.',
    en: 'I can hear a tape turning under the static.',
  },
  {
    id: 'lift-wing',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Excited, encouraging someone on their very first flight.',
    }),
    ru: 'Лови ветер! Ещё шаг, и город под ногами.',
    de: 'Spürst du den Wind? Gleich liegt dir die Stadt zu Füßen!',
    en: 'Catch the wind! One more step and the city’s at your feet.',
  },
  {
    id: 'return-pier',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A playful radio welcome to a friend back from an adventure.',
    }),
    ru: 'На причале опять дождь. С возвращением.',
    de: 'Am Kai regnet es wieder. Willkommen zurück.',
    en: 'It’s raining at the pier again. Welcome back.',
  },
  {
    id: 'open-road',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Delighted. Calling out to a friend across a canal.',
    }),
    ru: 'Мост опустили! Гром, ставь чайник!',
    de: 'Die Brücke ist unten! Grom, setz Teewasser auf!',
    en: 'Bridge is down! Grom, put the kettle on!',
  },
  // Archive victories carry a clue to the following chapter.
  {
    id: 'after-brawl',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Wait, you can hardly believe what you see.',
    }),
    ru: 'Кассета цела. Тут стоит завтрашняя дата!',
    de: 'Das Band ist heil. Aber das Datum … Das ist doch morgen.',
    en: 'The tape’s intact. But that date… That’s tomorrow.',
    ...(forRecording && {
      spoken: {
        ru: 'Кассета цела! Смотри, тут стоит завтрашняя дата!',
      },
    }),
  },
  {
    id: 'after-side',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'A friend calling from a nearby roof. A joyful discovery.',
    }),
    ru: 'Пропуск есть! Теперь на крышу депо.',
    de: 'Wir haben den Pass! Jetzt aufs Depotdach.',
    en: 'We’ve got the pass! Up to the depot roof.',
    ...(forRecording && {
      spoken: {
        ru: 'Есть пропуск! Пора в депо, на крышу.',
      },
    }),
  },
  {
    id: 'after-jump',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Puzzled. You hear voices from underground.',
    }),
    ru: 'Ответили все. Даже с затопленной станции.',
    de: 'Alle haben sich gemeldet. Sogar vom überfluteten Bahnhof.',
    en: 'They all answered. Even from the flooded station.',
  },
  {
    id: 'after-top',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Quiet warning as a boat slows down.',
    }),
    ru: 'Вон шлюз. Видишь парня с ключом на шее?',
    de: 'Da ist die Schleuse. Siehst du den Kerl mit dem Schlüssel um den Hals?',
    en: 'There’s the lock. See the guy with the key around his neck?',
  },
  {
    id: 'after-duel',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Speak with relief, then sudden delight at an unexpected smell.',
    }),
    ru: 'Ключ у нас. Погоди… Это кофе?',
    de: 'Wir haben den Schlüssel. Moment … Ist das Kaffee?',
    en: 'We’ve got the key. Hang on… Is that coffee?',
  },
  {
    id: 'after-run',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Soft and concerned, a discovery at a diner table.',
    }),
    ru: 'Два билета на семёрку. И кофе ещё тёплый.',
    de: 'Zwei Tickets für die Sieben. Und der Kaffee ist noch warm.',
    en: 'Two tickets for the seven. And the coffee’s still warm.',
  },
  {
    id: 'after-drive',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Relief, then listening for something. A smiling whisper.',
    }),
    ru: 'Насосы пошли! Тише… Кто-то стучит.',
    de: 'Die Pumpen laufen! Pst … Da klopft jemand.',
    en: 'The pumps are on! Shh… Somebody’s knocking.',
  },
  {
    id: 'after-fly',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Whisper to your sister. You have missed her for years.',
    }),
    ru: 'Вера? Я всё ещё держу тебе место.',
    de: 'Vera? Ich halte dir den Platz immer noch frei.',
    en: 'Vera? I’m still saving you that seat.',
  },
  // The open line. The final exchange can happen on board or by radio.
  {
    id: 'cue-glass',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Tell a friend a private memory from the night of the flood.',
    }),
    ru: 'В семёрке я стучала дважды. Один раз в ответ — это была Вера.',
    de: 'In der Sieben hab ich zweimal geklopft. Dann kam ein Klopfen zurück. Das war Vera.',
    en: 'On the seven, I tapped twice. One tap back. That was Vera.',
  },
  {
    id: 'lada-gate',
    speaker: 'lada',
    ...(forRecording && {
      direction: 'Relief as a friend arrives. Practical but tired. Clear, conversational.',
    }),
    ru: 'Это я, Лада. Моя смена в сборе. Отведёшь нас к автобусу?',
    de: 'Ich bin Lada. Meine Schicht ist vollzählig. Bringst du uns zum Bus?',
    en: 'I’m Lada. My whole shift is here. Can you get us to the bus?',
  },
  {
    id: 'lada-lead',
    speaker: 'lada',
    ...(forRecording && {
      direction: 'Calling out over the street noise with a little smile, brisk and reassuring.',
    }),
    ru: 'Все одиннадцать за тобой. Видишь зелёный крест?',
    de: 'Wir elf folgen dir. Siehst du das grüne Kreuz?',
    en: 'All eleven of us are with you. See the green cross?',
  },
  {
    id: 'lada-halt',
    speaker: 'lada',
    ...(forRecording && {
      direction: 'Calmly confirm a brief stop to a friend.',
    }),
    ru: 'Хорошо, мы подождём здесь.',
    de: 'Gut, wir warten hier.',
    en: 'All right, we’ll wait here.',
  },
  {
    id: 'lada-go',
    speaker: 'lada',
    ...(forRecording && {
      direction: 'Warm, energetic and quick. Answer a signal from a friend.',
    }),
    ru: 'Идём! Не теряй нас.',
    de: 'Wir kommen! Bleib in Sichtweite.',
    en: 'We’re coming! Stay in sight.',
  },
  {
    id: 'nika-answer',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'The third tap just came in on your radio. Intrigued, invite a friend to listen.',
    }),
    ru: 'Я записала этот стук. Зайди ко мне в студию, послушаем вместе.',
    de: 'Ich hab das Klopfen aufgenommen. Komm ins Studio, wir hören es uns zusammen an.',
    en: 'I caught that knock on tape. Come to the studio. Let’s listen together.',
  },
  {
    id: 'cue-lada',
    speaker: 'lada',
    ...(forRecording && {
      direction: 'A practical, tired woman asking someone to listen very closely over the radio.',
    }),
    ru: 'Я стучу два раза. Слышишь третий? Кто-то отвечает из залива.',
    de: 'Ich klopfe zweimal. Hörst du den dritten Schlag? Da antwortet jemand draußen in der Bucht.',
    en: 'I knock twice. Hear that third knock? Someone out in the bay is answering.',
  },
  {
    id: 'reel-label',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A fond, intimate memory, then reading aloud.',
    }),
    ru: 'Вера всегда мотала ленту ложкой. На кассете её почерк. «Семь делений ниже».',
    de: 'Vera hat das Band immer mit einem Löffel gespult. Ihre Schrift auf der Kassette. „Sieben Striche tiefer.“',
    en: 'Vera always wound the tape with a spoon. That’s her writing on the label. “Seven ticks lower.”',
    ...(forRecording && {
      spoken: {
        de: 'Vera hat das Tonband immer mit einem Löffel gespult. Ihre Schrift auf der Kassette. „Sieben Striche tiefer.“',
      },
    }),
  },
  {
    id: 'reel-match',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Coach a friend leaning over the recording desk. Two short, clear instructions.',
    }),
    ru: 'Сдвинь нижнюю дорожку. Совмести первые два удара.',
    de: 'Verschieb die untere Spur, bis sich die ersten beiden Schläge decken.',
    en: 'Slide the lower track. Line up the first two knocks.',
  },
  {
    id: 'reel-flip',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Read a private note from the back of a tape to a friend, then smile at the in-joke.',
    }),
    ru: 'Телефон у западного склада. Три коротких удара. И ложку не забудь.',
    de: 'Telefon am Westlager. Dreimal kurz klopfen. Und vergiss den Löffel nicht.',
    en: 'West warehouse phone. Three short knocks. And don’t forget the spoon.',
  },
  {
    id: 'reel-tune',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Work out a clue aloud, then give a precise radio frequency.',
    }),
    ru: 'Она про частоту! Семь делений ниже нашей. На улице настрой радио на 89,2.',
    de: 'Sie meint die Frequenz! Sieben Striche unter unserer. Stell draußen das Radio auf 89,2.',
    en: 'She means the frequency! Seven ticks below ours. Outside, tune the radio to 89.2.',
    ...(forRecording && {
      spoken: {
        ru: 'Она про настройку радио! Семь делений ниже нашей частоты. На улице настройся на восемьдесят девять и два.',
        de: 'Sie meint die Frequenz! Sieben Striche unter unserer. Stell draußen das Radio auf neunundachtzig Komma zwei.',
        en: 'She means the frequency! Seven ticks below ours. Outside, tune the radio to eighty-nine point two.',
      },
    }),
  },
  {
    id: 'cue-tape',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Make an exciting discovery as you rewind a cassette. Quicken on the last phrase.',
    }),
    ru: 'Запись заедает. А третий стук каждый раз чуть позже. Кто-то слушает нас сейчас!',
    de: 'Das Band hängt. Aber der dritte Schlag kommt jedes Mal etwas später. Jemand hört uns gerade zu!',
    en: 'The tape’s stuck. But the third knock comes a little later each time. Someone’s listening to us right now!',
  },
  {
    id: 'cue-count',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Report the good news and invite your friend to the studio.',
    }),
    ru: 'Два укрытия на связи. Хватит рук, чтобы запустить передатчик. Заходи в студию.',
    de: 'Zwei Schutzräume haben sich gemeldet. Jetzt sind wir genug, um den Sender zu starten. Komm ins Studio.',
    en: 'Two shelters have checked in. We’ve got enough hands to fire up the transmitter. Come by the studio.',
  },
  {
    id: 'cue-phone',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Puzzled, half to yourself, with a pause before the last question.',
    }),
    ru: 'В телефоне старая плёнка. Так вот откуда её голос. А кто тогда стучит?',
    de: 'Ein altes Tonband im Telefon. Daher kommt also ihre Stimme. Aber wer klopft dann?',
    en: 'An old tape in the phone. So that’s where her voice came from. Then who’s knocking?',
  },
  {
    id: 'cue-line',
    speaker: 'vera',
    ...(forRecording && {
      direction: 'Recognise your sister at last. Choked with joy, speaking quickly.',
    }),
    ru: 'Ника, я на барже. Три года говорю с автоматом. Наконец-то ты!',
    de: 'Nika, ich bin auf dem Lastkahn. Drei Jahre hab ich mit einem Automaten geredet. Endlich bist du dran!',
    en: 'Nika, I’m on the barge. Three years talking to a machine. It’s finally you!',
    ...(forRecording && {
      spoken: {
        ru: 'Ника, я на барже! Три года говорю с автоматом… Наконец-то ты!',
      },
    }),
  },
  {
    id: 'cue-last',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Relieved, then a soft invitation. Keep it intimate.',
    }),
    ru: 'Все сорок два в безопасности. У меня остался один билет. Встретимся у семёрки?',
    de: 'Alle zweiundvierzig sind in Sicherheit. Ich hab noch eine Fahrkarte. Treffen wir uns an der Sieben?',
    en: 'All forty-two are safe. I’ve got one ticket left. Meet me by the number seven?',
  },
  {
    id: 'seat-two',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A tender admission to the sister you have missed for years. Soft, with a small catch in the voice.',
    }),
    ru: 'Я каждый день приходила сюда. Всё боялась, что забуду, как ты отвечаешь.',
    de: 'Ich war jeden Tag hier. Ich hatte solche Angst, ich könnte vergessen, wie du antwortest.',
    en: 'I came here every day. I was so afraid I’d forget how you answer.',
  },
  {
    id: 'seat-near',
    speaker: 'vera',
    ...(forRecording && {
      direction: 'Gentle teasing, almost laughing, asking your sister to make room.',
    }),
    ru: 'Ник, подвинься. Я же просила у окна.',
    de: 'Nika, rück mal. Ich wollte doch ans Fenster.',
    en: 'Nik, scoot over. I did ask for the window seat.',
  },
  {
    id: 'seat-far',
    speaker: 'vera',
    ...(forRecording && {
      direction: 'Quietly ask one last favour of your sister, with a smile.',
    }),
    ru: 'Со своей баржи я вижу свет в твоём окне. Оставь его, ладно?',
    de: 'Vom Lastkahn aus seh ich das Licht in deinem Fenster. Lass es an, ja?',
    en: 'I can see the light in your window from my barge. Leave it on, okay?',
  },
  // The Archive. Each dispatch picks up where the previous tape ends.
  {
    id: 'tune-1',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Describe a photo of a cassette to a friend. Articulate the numbers clearly.',
    }),
    ru: 'Я успела сфотографировать кассету. На наклейке восьмёрка и две девятки.',
    de: 'Ich konnte die Kassette noch fotografieren. Auf dem Etikett steht eine Acht, dann zweimal die Neun.',
    en: 'I got a picture of the tape. There’s an eight and two nines on the label.',
  },
  {
    id: 'tune-2',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Read the route and passenger count from a faded register. Make the numbers clear.',
    }),
    ru: 'Код по списку. Сначала маршрут номер семь. Потом число пассажиров, сорок два.',
    de: 'Der Code steht auf der Liste. Erst die Linie, sieben. Dann die Zahl der Fahrgäste, zweiundvierzig.',
    en: 'The code’s on the list. First the route number, seven. Then the passenger count, forty-two.',
  },
  {
    id: 'tune-3',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Read out the three digits one by one to your teammate.',
    }),
    ru: 'На вентиле три цифры. Один, ноль, семь.',
    de: 'Drei Ziffern am Ventil. Eins, null, sieben.',
    en: 'Three digits on the valve. One, zero, seven.',
  },
  {
    id: 'archive-1',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A personal appeal to a friend, suddenly hopeful. Emphasize the tape.',
    }),
    ru: 'В ночь потопа моя сестра Вера пропала. Сегодня её голос записали на кассету. Отбей её у банды в порту.',
    de: 'Meine Schwester Vera verschwand in der Flutnacht. Heute hat jemand ihre Stimme auf Kassette aufgenommen. Hol sie von der Hafenbande zurück.',
    en: 'My sister Vera went missing the night of the flood. Today someone caught her voice on tape. Get it back from the dock gang.',
  },
  {
    id: 'archive-2',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'A courier solving a mystery. Excited and brisk.',
    }),
    ru: 'Завтрашняя дата — это рейс! Утром из депо пойдёт семёрка. Первых троих на финише пустят внутрь.',
    de: 'Das Datum ist die Abfahrt! Morgen früh fährt die Sieben vom Depot ab. Nur die ersten drei im Ziel dürfen rein.',
    en: 'That date is a departure! The seven leaves the depot tomorrow morning. The first three across the finish line get in.',
    ...(forRecording && {
      spoken: {
        ru: 'Завтрашняя дата — это рейс! Утром из депО пойдёт семёрка. Первых троих на финише пустят внутрь.',
      },
    }),
  },
  {
    id: 'archive-3',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Quietly recall the night you lost your passengers, then propose a plan.',
    }),
    ru: 'Я вёл семёрку в ту ночь. До сих пор считаю пустые места. Заберись на крышу, оттуда вызовем всех по списку.',
    de: 'In der Nacht fuhr ich die Sieben. Ich zähle immer noch die leeren Plätze. Steig aufs Dach. Von da aus rufen wir alle auf der Liste.',
    en: 'I drove the seven that night. I still count the empty seats. Get up on the roof. From there we can call every name on the list.',
  },
  {
    id: 'archive-4',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Report the danger and tell your friend how to reach the lock. Firm and quick.',
    }),
    ru: 'Ответили сорок два человека. Вода уже у платформы! Соль знает путь к шлюзу. Держись в первой тройке катеров.',
    de: 'Zweiundvierzig haben geantwortet. Das Wasser steht schon am Bahnsteig! Sol kennt den Weg zur Schleuse. Bleib unter den ersten drei Booten.',
    en: 'Forty-two people answered. The water’s up to the platform! Sol knows the way to the lock. Stay with the first three boats.',
    ...(forRecording && {
      spoken: {
        ru: 'Ответили сорок два человека. Вода уже у платформы! Соль знает путь к шлюзу. Держись в первой тройке катерОв.',
      },
    }),
  },
  {
    id: 'archive-5',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Defend a friend from blame. Speak calmly and with conviction.',
    }),
    ru: 'Гром тогда заварил шлюз, спасал город. Теперь он прорежет шов. Выиграй у чемпиона ключ от замка.',
    de: 'Grom hat die Schleuse zugeschweißt, um die Stadt zu retten. Jetzt trennt er die Naht auf. Gewinn dem Champion den Schlüssel ab.',
    en: 'Grom welded the gate shut to save the city. Now he’ll cut through the weld. Beat the champion to win the key.',
  },
  {
    id: 'archive-6',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'A quick, detailed instruction to your teammate in a narrow tunnel.',
    }),
    ru: 'За дверью пахнет кофе. Я открою вентиль. Прикрой меня, пока Глушитель не загнал людей обратно.',
    de: 'Hinter der Tür riecht es nach Kaffee. Ich öffne das Ventil. Gib mir Deckung, bevor der Störsender die Leute zurücktreibt.',
    en: 'I smell coffee behind that door. I’ll open the valve. Cover me before the Jammer drives everyone back inside.',
  },
  {
    id: 'archive-7',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Look at the tickets, then rev your engine. Fast and determined.',
    }),
    ru: 'На билетах места у окна! А насосы встали. Привезём батарею до рассвета, пока дорогу не смыло.',
    de: 'Das sind Fensterplätze! Die Pumpen stehen still. Wir holen die Batterie vor Sonnenaufgang, bevor die Straße weggespült wird.',
    en: 'Window seats on both tickets! The pumps have stopped. Let’s get that battery here by dawn, before the road washes out.',
    ...(forRecording && {
      spoken: {
        ru: 'На билетах указаны места у окна! А насосы встали. Надо привезти батарею до рассвета, пока дорогу не смыло.',
      },
    }),
  },
  {
    id: 'archive-8',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Listen hard for your sister. Quietly determined, about to cry.',
    }),
    ru: 'Я стукнула дважды. Теперь очередь Веры. Убери последний Глушитель, и мы услышим ответ.',
    de: 'Ich hab zweimal geklopft. Jetzt ist Vera dran. Schalt den letzten Störsender aus, dann hören wir die Antwort.',
    en: 'I tapped twice. Now it’s Vera’s turn. Take out the last Jammer and we’ll hear her answer.',
  },
  {
    id: 'archive-9',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Ask a close friend to make a difficult choice. No rush.',
    }),
    ru: 'На что пустим ток? Лодкам нужен наш эфир. А если осушим пути, люди выйдут пешком.',
    de: 'Wofür nehmen wir den Strom? Die Boote brauchen unser Funksignal. Wenn wir die Gleise trockenlegen, können alle zu Fuß raus.',
    en: 'Where do we send the power? The boats need our signal. If we drain the tracks, people can walk out.',
  },
  {
    id: 'archive-live',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'An intimate recollection of the rescue. Joyful smile as you recognise your sister.',
    }),
    ru: 'На сорок втором имени сгорел усилитель. А я и без него услышала, как Вера смеётся в первой лодке.',
    de: 'Beim zweiundvierzigsten Namen brannte der Verstärker durch. Aber Veras Lachen im ersten Boot hab ich auch so gehört.',
    en: 'The amp blew on the forty-second name. I could still hear Vera laughing in the first boat.',
  },
  {
    id: 'archive-drain',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'With relief and a smile, recall the rhythm of an old song.',
    }),
    ru: 'Воду откачали. Мы с Верой шли по рельсам. Всю дорогу она стучала ложкой по перилам, а я подпевала.',
    de: 'Das Wasser war abgepumpt. Vera und ich liefen die Gleise entlang. Sie klopfte die ganze Zeit mit einem Löffel ans Geländer und ich sang dazu.',
    en: 'They pumped the water out. Vera and I walked along the tracks. She tapped a spoon on the railing the whole way and I sang along.',
    ...(forRecording && {
      spoken: {
        ru: 'Насосы откачали всю воду. Мы с Верой шли по рельсам. Всю дорогу она стучала ложкой по перилам, а я подпевала.',
      },
    }),
  },
  {
    id: 'archive-home',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Tell a friend about a quiet reunion after years apart. A warm, breathy smile.',
    }),
    ru: 'Ровно в шесть семёрка вышла из тоннеля. Вера села у окна, а я рядом. Три года держала ей это место.',
    de: 'Punkt sechs kam die Sieben aus dem Tunnel. Vera saß am Fenster und ich neben ihr. Drei Jahre hab ich ihr den Platz freigehalten.',
    en: 'At six sharp the seven came out of the tunnel. Vera sat by the window and I sat beside her. I’d saved her that seat for three years.',
  },
  {
    id: 'vega-catch',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Calm, clear and brisk. Coach a friend over the radio while watching a replay together.',
    }),
    ru: 'Вот здесь отпусти тормоз и выровняй машину. Поймаешь занос, получишь разгон.',
    de: 'Hier die Bremse lösen und gerade lenken. Fang den Wagen ab, dann kriegst du Schub.',
    en: 'Let go of the brake here and straighten up. Catch the slide for a burst of speed.',
  },
  {
    id: 'vega-exit',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Calm, clear and brisk. An encouraging smile, pleased with a clean pass.',
    }),
    ru: 'Вот так! Слышишь, как подхватил мотор? На таком выходе можно сберечь нитро.',
    de: 'Genau so! Hörst du den Motor? Bei so einem Kurvenausgang kannst du dir das Nitro sparen.',
    en: 'That’s it! Hear the engine kick in? An exit like that saves you some nitro.',
  },
  {
    id: 'vega-rail',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Calm, clear and brisk. Coach a friend over the radio while watching a replay together.',
    }),
    ru: 'Слышишь скрежет? Чуть сбрось газ и раньше отведи руль от борта.',
    de: 'Hörst du das Schrammen? Geh kurz vom Gas und lenk früher von der Planke weg.',
    en: 'Hear that scrape? Ease off the gas and steer away from the rail a little sooner.',
  },
  {
    id: 'vega-follow',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Calm, clear and brisk. Coach a friend over the radio while watching a replay together.',
    }),
    ru: 'Вот тут уже пора идти на обгон. Чуть в сторону, и жми на газ.',
    de: 'Jetzt kannst du überholen. Zieh vorbei und gib Gas.',
    en: 'You’re close enough to pass here. Pull out and hit the gas.',
  },
  {
    id: 'vega-jump',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Calm, clear and brisk. Coach a friend over the radio while watching a replay together.',
    }),
    ru: 'Видишь, как низко летим? Набери скорость ещё до трамплина.',
    de: 'Siehst du, wie tief wir fliegen? Hol vor der Rampe mehr Anlauf.',
    en: 'See how low we’re flying? Build up more speed before the ramp.',
  },
  {
    id: 'vega-heat',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Calm, clear and brisk. Coach a friend over the radio while watching a replay together.',
    }),
    ru: 'Мотор перегрелся. Отпусти нитро, пока шкала ещё жёлтая.',
    de: 'Der Motor ist zu heiß. Lass ihn abkühlen, solange die Anzeige noch gelb ist.',
    en: 'The engine overheated. Let it cool while the gauge is still yellow.',
  },
  {
    id: 'vega-sprint',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Calm, clear and brisk. Coach a friend over the radio while watching a replay together.',
    }),
    ru: 'Поймали воздушный мешок. Теперь в сторону и снова жми нитро!',
    de: 'Jetzt sind wir im Windschatten. Scher aus und zünde noch mal das Nitro!',
    en: 'You’ve got the draft. Now pull out and hit the nitro again!',
  },
  {
    id: 'vega-start',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Calm, clear and brisk. Coach a friend over the radio while watching a replay together.',
    }),
    ru: 'Видишь голубые стрелки? Они заряжают нитро. Расходуй его понемногу.',
    de: 'Siehst du die blauen Pfeile? Die laden das Nitro auf. Gib kurze Schübe.',
    en: 'See the blue arrows? They top up the nitro. Use it in short bursts.',
  },
  {
    id: 'vega-room',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Calm, clear and brisk. Make a short announcement on the radio.',
    }),
    ru: 'У вас разные версии игры. Перед заездом обновите страницу на всех устройствах.',
    de: 'Ihr habt verschiedene Spielversionen. Ladet vor dem Rennen die Seite auf allen Geräten neu.',
    en: 'You’re on different versions of the game. Reload the page on each device before racing.',
  },
  {
    id: 'vega-gate-left',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Calm, clear and brisk. Coach a friend over the radio while watching a replay together.',
    }),
    ru: 'Зацепили красный луч. Чуть раньше смести жёлтую метку влево.',
    de: 'Die rote Schranke hat uns erwischt. Zieh die gelbe Markierung früher nach links.',
    en: 'We hit the red barrier. Move the gold marker left a little sooner.',
  },
  {
    id: 'vega-water-left',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Calm, clear and brisk. Coach a friend over the radio while watching a replay together.',
    }),
    ru: 'Глубоко. Забирай влево, на белую пену. Там нас подхватит волна.',
    de: 'Zu tief. Zieh nach links auf die weiße Gischt. Da nimmt uns die Welle mit.',
    en: 'Too deep. Move left onto the white foam. The wave will carry us.',
  },
  {
    id: 'vega-jump-left',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Calm, clear and brisk. Coach a friend over the radio while watching a replay together.',
    }),
    ru: 'Мимо кольца. Доверни влево ещё на подъёме. В воздухе уже поздно.',
    de: 'Am Ring vorbei. Lenk schon auf der Rampe nach links. In der Luft ist es zu spät.',
    en: 'We missed the ring. Steer left on the ramp. Once you’re in the air, it’s too late.',
  },
  {
    id: 'vega-gate-right',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Calm, clear and brisk. Coach a friend over the radio while watching a replay together.',
    }),
    ru: 'Зацепили красный луч. Чуть раньше смести жёлтую метку вправо.',
    de: 'Die rote Schranke hat uns erwischt. Zieh die gelbe Markierung früher nach rechts.',
    en: 'We hit the red barrier. Move the gold marker right a little sooner.',
  },
  {
    id: 'vega-water-right',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Calm, clear and brisk. Coach a friend over the radio while watching a replay together.',
    }),
    ru: 'Глубоко. Забирай вправо, на белую пену. Там нас подхватит волна.',
    de: 'Zu tief. Zieh nach rechts auf die weiße Gischt. Da nimmt uns die Welle mit.',
    en: 'Too deep. Move right onto the white foam. The wave will carry us.',
  },
  {
    id: 'vega-jump-right',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Calm, clear and brisk. Coach a friend over the radio while watching a replay together.',
    }),
    ru: 'Мимо кольца. Доверни вправо ещё на подъёме. В воздухе уже поздно.',
    de: 'Am Ring vorbei. Lenk schon auf der Rampe nach rechts. In der Luft ist es zu spät.',
    en: 'We missed the ring. Steer right on the ramp. Once you’re in the air, it’s too late.',
  },
  {
    id: 'pier-warn',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Short urgent warning on the radio. Fast and clear.',
    }),
    ru: 'Замани их туда, где горит красный!',
    de: 'Lock sie auf den roten Streifen!',
    en: 'Lure them onto the red strip!',
  },
  {
    id: 'pier-knock',
    speaker: 'warden',
    ...(forRecording && {
      direction: 'Natural quick delivery at the moment you recognise a familiar rhythm.',
    }),
    ru: 'Это Вера. Три стука!',
    de: 'Dreimal klopfen. Das ist sie!',
    en: 'That’s Vera. Three knocks!',
  },
  {
    id: 'pier-keep',
    speaker: 'warden',
    ...(forRecording && {
      direction: 'Say it firmly, deliberately and quickly in one breath.',
    }),
    ru: 'Эта кассета для Ники.',
    de: 'Die Kassette ist für Nika.',
    en: 'That tape is for Nika.',
  },
  {
    id: 'pier-hand',
    speaker: 'warden',
    ...(forRecording && {
      direction: 'Quiet, warm, relieved, almost a whisper. Very short.',
    }),
    ru: 'Донеси, ладно?',
    de: 'Ich zähl auf dich.',
    en: 'I’m counting on you.',
  },
  {
    id: 'pier-room',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Calm, clear and brisk. Short announcement on the radio.',
    }),
    ru: 'У вас разные версии игры. Перед боем обновите страницу на всех устройствах.',
    de: 'Ihr habt verschiedene Spielversionen. Ladet vor dem Kampf die Seite auf allen Geräten neu.',
    en: 'Your game versions don’t match. Reload the page on each device before the fight.',
  },
  {
    id: 'walk-vega-go',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Inviting a friend for a short walk, quick and informal.',
    }),
    ru: 'Оставим машину. Покажу, где начинается соль.',
    de: 'Das Auto bleibt hier. Ich zeig dir, wo das Salz anfängt.',
    en: 'Leave the car. I’ll show you where the salt starts.',
  },

  {
    id: 'walk-vega-here',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Speaking softly on a quiet night walk. Conversational, thoughtful, warm.',
    }),
    ru: 'Папа учил меня водить на солончаке. А вечером писал на соли мамино имя. Что оставим мы?',
    de: 'Auf dem Salzsee hat Papa mir das Fahren beigebracht. Abends schrieb er Mamas Namen ins Salz. Und wir?',
    en: 'Dad taught me to drive on the salt flats. At dusk he’d write Mum’s name in the salt. What shall we leave?',
  },

  {
    id: 'walk-vega-echo',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Warm, unexpectedly moved by a memory.',
    }),
    ru: 'А рядом шли мои следы. Три шага на каждый папин.',
    de: 'Und daneben meine Spuren. Drei Schritte für jeden von Papa.',
    en: 'My tracks ran alongside his. Three steps to every one of Dad’s.',
  },

  {
    id: 'walk-vega-a',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Intimate and amused, spontaneous, smiling.',
    }),
    ru: 'Пусть это увидит первая волна. До неё ещё есть время.',
    de: 'Die erste Welle soll sie sehen. Bis dahin haben wir Zeit.',
    en: 'Let the first wave see them. We’ve got time until then.',
  },

  {
    id: 'walk-vega-b',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Warm, playful, with a sudden idea.',
    }),
    ru: 'Финиш будет у кромки воды. Победитель идёт за кофе.',
    de: 'Das Ziel liegt am Wasser. Wer gewinnt, holt Kaffee.',
    en: 'Finish line at the water’s edge. Winner gets the coffee.',
  },

  {
    id: 'walk-vega-wait',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'A short reply to a friend.',
    }),
    ru: 'Я здесь. Ни с места.',
    de: 'Ich bleib hier. Versprochen.',
    en: 'I’ll stay right here.',
  },

  {
    id: 'walk-vega-follow',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Quick and clear at a natural pace.',
    }),
    ru: 'Догоню!',
    de: 'Ich hol dich ein!',
    en: 'I’ll catch up!',
  },

  {
    id: 'walk-ruslan-go',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Inviting a friend for a short walk, quick and informal.',
    }),
    ru: 'Пешком до конечной? Хочу кое-что проверить.',
    de: 'Zu Fuß zur Endstation? Ich will was ausprobieren.',
    en: 'Walk to the last stop? I want to try something.',
  },

  {
    id: 'walk-ruslan-here',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Speaking softly on a quiet night walk. Conversational, thoughtful, warm.',
    }),
    ru: 'Два старых компостера. Слышишь? У каждого свой голос.',
    de: 'Zwei alte Entwerter. Hör mal. Jeder hat seine eigene Stimme.',
    en: 'Two old ticket punches. Listen. Each has a voice of its own.',
  },

  {
    id: 'walk-ruslan-echo',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Warm, unexpectedly moved by a memory.',
    }),
    ru: 'Точно как в буфете. Две ложки об один стакан.',
    de: 'Wie im Nachtcafé. Zwei Löffel an einem Glas.',
    en: 'Just like the night café. Two spoons against one glass.',
  },

  {
    id: 'walk-ruslan-a',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Intimate and amused, spontaneous, smiling.',
    }),
    ru: 'Медленнее. С таким ритмом мы к утру уже будем в море.',
    de: 'Langsamer. In dem Tempo sind wir morgens auf See.',
    en: 'Slower. At this tempo we’ll be out at sea by morning.',
  },

  {
    id: 'walk-ruslan-b',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Warm, playful, with a sudden idea.',
    }),
    ru: 'Я прикручу его к двери. Кто придёт, сразу почувствует себя дома.',
    de: 'Ich schraube ihn an die Tür. Dann fühlt man sich gleich zu Hause.',
    en: 'I’ll bolt it to the door. Anyone coming in will feel right at home.',
  },

  {
    id: 'walk-ruslan-wait',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'A short reply to a friend.',
    }),
    ru: 'Я здесь подожду.',
    de: 'Ich warte hier.',
    en: 'I’ll wait here.',
  },

  {
    id: 'walk-ruslan-follow',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Quick and clear at a natural pace.',
    }),
    ru: 'Иду за тобой.',
    de: 'Ich folge dir.',
    en: 'Right behind you.',
  },

  {
    id: 'walk-kira-go',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Inviting a friend for a short walk, quick and informal.',
    }),
    ru: 'Пойдём к клубу. На этот раз письмо для меня.',
    de: 'Komm mit zum Club. Diesmal ist der Brief für mich.',
    en: 'Come down to the club. This time the letter’s for me.',
  },

  {
    id: 'walk-kira-here',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Speaking softly on a quiet night walk. Conversational, thoughtful, warm.',
    }),
    ru: 'Письмо из клуба. Лист пустой, пахнет мандаринами. Что ответим?',
    de: 'Post aus dem Club. Ein leeres Blatt, das nach Mandarinen riecht. Was schreiben wir zurück?',
    en: 'A letter from the club. Blank paper that smells of tangerines. What shall we write back?',
  },

  {
    id: 'walk-kira-echo',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Warm, unexpectedly moved by a memory.',
    }),
    ru: 'Вот теперь почерк похож на мой.',
    de: 'Jetzt sieht’s nach meiner Handschrift aus.',
    en: 'Now that looks like my handwriting.',
  },

  {
    id: 'walk-kira-a',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Intimate and amused, spontaneous, smiling.',
    }),
    ru: 'Два шага вправо, один на мою ногу. Смотри, уже первая строчка.',
    de: 'Zwei Schritte rechts, einer auf meinen Fuß. Schon die erste Zeile.',
    en: 'Two steps right, one on my foot. There’s the first line.',
  },

  {
    id: 'walk-kira-b',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Warm, playful, with a sudden idea.',
    }),
    ru: 'Вход по мандариновой корке. Наконец у меня будет выходной.',
    de: 'Eintritt für eine Mandarinenschale. Endlich ein freier Tag.',
    en: 'Entry costs one tangerine peel. Finally, a day off.',
  },

  {
    id: 'walk-kira-wait',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'A short reply to a friend.',
    }),
    ru: 'Ладно. Только не пропадай.',
    de: 'Gut. Aber verschwinde nicht wieder.',
    en: 'Okay. Don’t disappear on me.',
    ...(forRecording && {
      spoken: {
        en: 'Okay, just don’t disappear on me.',
      },
    }),
  },

  {
    id: 'walk-kira-follow',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Quick and clear at a natural pace.',
    }),
    ru: 'Уже бегу.',
    de: 'Bin unterwegs.',
    en: 'On my way.',
  },

  {
    id: 'walk-sol-go',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'Inviting a friend for a short walk, quick and informal.',
    }),
    ru: 'С берега видно одну лишнюю звезду. Покажу.',
    de: 'Vom Ufer aus sieht man einen Stern mehr. Komm mit.',
    en: 'There’s an extra star by the water. Come see.',
  },

  {
    id: 'walk-sol-here',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'Speaking softly on a quiet night walk. Conversational, thoughtful, warm.',
    }),
    ru: 'Видишь огонёк? Он идёт против ветра. С того берега нам подают знак.',
    de: 'Siehst du das Licht? Es zieht gegen den Wind. Jemand am anderen Ufer gibt uns ein Zeichen.',
    en: 'See the light? It’s moving against the wind. Someone across the water is signalling us.',
  },

  {
    id: 'walk-sol-echo',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'Warm, unexpectedly moved by a memory.',
    }),
    ru: 'Смотри, повторяют за нами!',
    de: 'Schau, sie machen uns nach!',
    en: 'Look, they’re copying us!',
  },

  {
    id: 'walk-sol-a',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'Intimate and amused, spontaneous, smiling.',
    }),
    ru: 'Две вспышки. У них спокойно. У меня теперь тоже.',
    de: 'Zweimal Blinken. Die See ist ruhig. Ich jetzt auch.',
    en: 'Two flashes. Calm over there. And now I feel calm too.',
  },

  {
    id: 'walk-sol-b',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'Warm, playful, with a sudden idea.',
    }),
    ru: 'Завтра придём его сменить. Чур, ты несёшь термос.',
    de: 'Morgen wechseln wir das Licht. Du trägst die Thermoskanne.',
    en: 'We’ll come change it tomorrow. You’re carrying the flask.',
  },

  {
    id: 'walk-sol-wait',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'A short reply to a friend.',
    }),
    ru: 'Буду смотреть на звёзды.',
    de: 'Ich schau mir die Sterne an.',
    en: 'I’ll watch the stars.',
  },

  {
    id: 'walk-sol-follow',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'Quick and clear at a natural pace.',
    }),
    ru: 'Курс прежний.',
    de: 'Weiter auf Kurs.',
    en: 'Same course.',
  },

  {
    id: 'walk-grom-go',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'Inviting a friend for a short walk, quick and informal.',
    }),
    ru: 'Поможешь? Тут на берег кое-что вынесло.',
    de: 'Hilfst du mir? Da ist was angespült worden.',
    en: 'Give me a hand? Something washed ashore.',
  },

  {
    id: 'walk-grom-here',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'Speaking softly on a quiet night walk. Conversational, thoughtful, warm.',
    }),
    ru: 'Вот они, качели из нашего двора. Я их сам сварил. Потоп утащил, а краска цела.',
    de: 'Die Schaukel aus unserem Hof. Die hab ich selbst geschweißt. Die Flut hat sie mitgenommen. Der Lack hält noch.',
    en: 'The swing from our yard. I welded it myself. Swept away by the flood and the paint’s still good.',
  },

  {
    id: 'walk-grom-echo',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'Warm, unexpectedly moved by a memory.',
    }),
    ru: 'Смотри. Рука больше не дрожит.',
    de: 'Schau mal. Meine Hand zittert nicht mehr.',
    en: 'Look. My hand’s stopped shaking.',
  },

  {
    id: 'walk-grom-a',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'Intimate and amused, spontaneous, smiling.',
    }),
    ru: 'Только крепче держись. У меня тяжёлая рука.',
    de: 'Halt dich gut fest. Ich kenne meine Kraft.',
    en: 'Just hold on tight. I don’t know my own strength.',
  },

  {
    id: 'walk-grom-b',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'Warm, playful, with a sudden idea.',
    }),
    ru: 'Есть тележка. Будешь рулить? Я всегда цепляю углы.',
    de: 'Da steht ein Wagen. Lenkst du? Ich bleibe an jeder Ecke hängen.',
    en: 'There’s a trolley. You steer. I keep clipping corners.',
  },

  {
    id: 'walk-grom-wait',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'A short reply to a friend.',
    }),
    ru: 'Отдохну пока.',
    de: 'Ich mach kurz Pause.',
    en: 'I’ll take a breather.',
  },

  {
    id: 'walk-grom-follow',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'Quick and clear at a natural pace.',
    }),
    ru: 'Идём дальше.',
    de: 'Weiter geht’s.',
    en: 'Let’s keep moving.',
  },

  {
    id: 'walk-nika-go',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Inviting a friend for a short walk, quick and informal.',
    }),
    ru: 'Знаешь, что под студией есть вторая? Пойдём.',
    de: 'Unter unserem Studio gibt’s noch eins. Komm mit.',
    en: 'There’s another studio under ours. Come see.',
  },

  {
    id: 'walk-nika-here',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Speaking softly on a quiet night walk. Conversational, thoughtful, warm.',
    }),
    ru: 'Вывеска в воде. Шесть точка шесть восемь. Как думаешь, там тоже кто-то в эфире?',
    de: 'Unser Schild im Wasser. Sechs Komma sechs acht. Ob da unten auch jemand auf Sendung ist?',
    en: 'Our sign in the water. Six point six eight. Think anyone’s on the air down there?',
    ...(forRecording && {
      spoken: {
        ru: 'Вывеска в воде. Шесть, точка, шесть, восемь. Как думаешь, там тоже кто-нибудь в эфире?',
      },
    }),
  },

  {
    id: 'walk-nika-echo',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Warm, unexpectedly moved by a memory.',
    }),
    ru: 'В детстве мы с Верой так переговаривались через стенку.',
    de: 'So haben Vera und ich als Kinder durch die Wand geredet.',
    en: 'As kids, Vera and I used to talk like this through the wall.',
  },

  {
    id: 'walk-nika-a',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Intimate and amused, spontaneous, smiling.',
    }),
    ru: 'Тогда побудь рядом. У тебя сердце стучит точно в такт.',
    de: 'Bleib bei mir. Dein Herz schlägt genau im Takt.',
    en: 'Stay close then. Your heart’s keeping perfect time.',
  },

  {
    id: 'walk-nika-b',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Warm, playful, with a sudden idea.',
    }),
    ru: 'Слышишь? Наши голоса вернулись хором. Запишу на сторону Б.',
    de: 'Hörst du? Unsere Stimmen kommen als Chor zurück. Auf die B-Seite damit.',
    en: 'Hear that? Our voices came back as a choir. That goes on side B.',
  },

  {
    id: 'walk-nika-wait',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A short reply to a friend.',
    }),
    ru: 'Я здесь. На связи.',
    de: 'Ich bleib hier. Funk ist an.',
    en: 'I’ll be here. Radio’s on.',
  },

  {
    id: 'walk-nika-follow',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Quick and clear at a natural pace.',
    }),
    ru: 'Слышу тебя. Иду.',
    de: 'Verstanden. Ich komme.',
    en: 'Copy that. Coming.',
  },
  {
    id: 'walk-vega-mail',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Leaving a private message on tape after a walk. Conversational, clear, close to the microphone.',
    }),
    ru: 'Мама вела машину обратно. Я только сейчас вспомнила.',
    de: 'Mama ist zurückgefahren. Das fällt mir erst jetzt wieder ein.',
    en: 'Mum drove us home. I’d forgotten that until now.',
  },
  {
    id: 'walk-vega-post',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Leaving a private message on tape after a walk. Conversational, clear, close to the microphone.',
    }),
    ru: 'На нашей трассе новый рекорд. На велосипеде.',
    de: 'Neuer Rekord auf unserer Strecke. Auf einem Fahrrad.',
    en: 'New record on our track. On a bicycle.',
  },
  {
    id: 'walk-ruslan-mail',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Leaving a private message on tape after a walk. Conversational, clear, close to the microphone.',
    }),
    ru: 'В билете дырок больше, чем мест в автобусе. Считал дважды.',
    de: 'Mehr Löcher im Fahrschein als Plätze im Bus. Ich hab zweimal gezählt.',
    en: 'More holes in the ticket than seats on the bus. I counted twice.',
  },
  {
    id: 'walk-ruslan-post',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Leaving a private message on tape after a walk. Conversational, clear, close to the microphone.',
    }),
    ru: 'Наш звонок слышно на кухне. К твоему приходу чай уже готов.',
    de: 'Unsere Klingel hört man bis in die Küche. Der Tee steht schon bereit.',
    en: 'They can hear our bell in the kitchen. Your tea’s ready before you sit down.',
  },
  {
    id: 'walk-kira-mail',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Leaving a private message on tape after a walk. Conversational, clear, close to the microphone.',
    }),
    ru: 'Я всё-таки подписала письмо. Видишь две кляксы? Это мы.',
    de: 'Ich hab den Brief doch unterschrieben. Siehst du die zwei Kleckse? Das sind wir.',
    en: 'I signed the letter after all. See the two ink spots? That’s us.',
  },
  {
    id: 'walk-kira-post',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Leaving a private message on tape after a walk. Conversational, clear, close to the microphone.',
    }),
    ru: 'В клуб принесли целый ящик мандаринов. Придётся открывать вторую дверь.',
    de: 'Eine ganze Kiste Mandarinen für den Club. Wir müssen die zweite Tür aufmachen.',
    en: 'A whole crate of tangerines for the club. We’ll have to open the other door.',
  },
  {
    id: 'walk-sol-mail',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'Leaving a private message on tape after a walk. Conversational, clear, close to the microphone.',
    }),
    ru: 'Это был рыбак. Вышел в море впервые после потопа.',
    de: 'Das war ein Fischer. Zum ersten Mal seit der Flut wieder auf See.',
    en: 'It was a fisherman. First time back at sea since the flood.',
  },
  {
    id: 'walk-sol-post',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'Leaving a private message on tape after a walk. Conversational, clear, close to the microphone.',
    }),
    ru: 'Теперь лодки берут курс на наш фонарь. Я внесла его в карту.',
    de: 'Die Boote halten jetzt auf unser Licht zu. Ich hab es in die Karte eingetragen.',
    en: 'The boats steer by our light now. I’ve put it on the chart.',
  },
  {
    id: 'walk-grom-mail',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'Leaving a private message on tape after a walk. Conversational, clear, close to the microphone.',
    }),
    ru: 'Левую цепь не смазывал. Под этот скрип хорошо держать ритм.',
    de: 'Die linke Kette hab ich nicht geölt. Die ist mein Metronom.',
    en: 'I left the oil off the left chain. That’s my metronome.',
  },
  {
    id: 'walk-grom-post',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'Leaving a private message on tape after a walk. Conversational, clear, close to the microphone.',
    }),
    ru: 'Двор у нас теперь на колёсах. Где встанем, там и дом.',
    de: 'Unser Hof hat jetzt Räder. Wo wir anhalten, sind wir zu Hause.',
    en: 'Our yard’s on wheels now. Home is wherever we stop.',
  },
  {
    id: 'walk-nika-mail',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Leaving a private message on tape after a walk. Conversational, clear, close to the microphone.',
    }),
    ru: 'В наушниках слышно два сердца. Одно всё время спешит. Моё.',
    de: 'Im Kopfhörer höre ich zwei Herzen. Eins ist immer zu schnell. Meins.',
    en: 'Two heartbeats in my headphones. One’s always rushing. Mine.',
  },
  {
    id: 'walk-nika-post',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Leaving a private message on tape after a walk. Conversational, clear, close to the microphone.',
    }),
    ru: 'На улице напевают наши позывные. Задом наперёд.',
    de: 'Auf der Straße summen sie unsere Kennung. Rückwärts.',
    en: 'People are humming our call sign in the street. Backwards.',
  },
  {
    id: 'roof-air',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Warm, low, quick instructions as the train emerges.',
    }),
    ru: 'Три ленты наверху. Узнаёшь голоса?',
    de: 'Drei Bänder oben. Erkennst du die Stimmen?',
    en: 'Three tapes up high. Know those voices?',
  },
  {
    id: 'roof-doors',
    speaker: 'medic',
    ...(forRecording && {
      direction: 'Urgent, hurrying to catch a bus. Pleading, still catching her breath.',
    }),
    ru: 'Семёрка, стой! Ключ от операционной у меня!',
    de: 'Sieben, warte! Ich hab den Schlüssel zum OP!',
    en: 'Seven, wait! I’ve got the operating room key!',
  },
  {
    id: 'roof-stairs',
    speaker: 'projectionist',
    ...(forRecording && {
      direction: 'Calling instructions to his small group, projecting over the water.',
    }),
    ru: 'Бобины выше! Это единственная копия!',
    de: 'Filmrollen hoch! Das ist die einzige Kopie!',
    en: 'Keep the reels dry! That’s the only print!',
  },
  {
    id: 'roof-rain',
    speaker: 'stevedore',
    ...(forRecording && {
      direction: 'Listening. A weary sigh, then a quiet practical thought.',
    }),
    ru: 'Опять дождь. На кране будет скользко.',
    de: 'Wieder Regen. Der Kran wird glatt.',
    en: 'Rain again. That crane will be slippery.',
  },
  {
    id: 'roof-check',
    speaker: 'projectionist',
    ...(forRecording && {
      direction: 'Hushed after a long silence. Asking across a weak connection.',
    }),
    ru: 'Руслан, ты нас слышишь?',
    de: 'Ruslan, hörst du uns?',
    en: 'Ruslan, can you hear us?',
    ...(forRecording && {
      spoken: {
        en: 'Roos-lahn, can you hear us?',
      },
    }),
  },
  {
    id: 'roof-lost',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Urgent, abrupt warning, spoken quickly.',
    }),
    ru: 'Все наверх!',
    de: 'Alle hoch!',
    en: 'Get up high!',
  },
  {
    id: 'cab-tamara-call',
    speaker: 'tamara',
    ...(forRecording && {
      direction: 'Driving in the dark. Quiet so the passenger will not wake up.',
    }),
    ru: 'Я забрала женщину с семёрки. Пока искала одеяло, она уснула. Куда её везти?',
    de: 'Ich hab eine Frau von der Sieben abgeholt. Als ich eine Decke suchte, schlief sie ein. Wohin wollte sie?',
    en: 'I picked up a woman from the Seven. She fell asleep while I looked for a blanket. Where was she going?',
    ...(forRecording && {
      spoken: {
        ru: 'Я забралА женщину с семёрки. Пока искала одеяло, она уснула. Куда её везти?',
      },
    }),
  },
  {
    id: 'cab-tamara-hint',
    speaker: 'tamara',
    ...(forRecording && {
      direction: 'Delighted, sharing a discovery under her breath.',
    }),
    ru: 'Тише. Она во сне считает пульс.',
    de: 'Pst. Sie zählt im Schlaf den Puls.',
    en: 'Shh. She’s taking a pulse in her sleep.',
  },
  {
    id: 'cab-tamara-home',
    speaker: 'tamara',
    ...(forRecording && {
      direction: 'Relieved, with a smile.',
    }),
    ru: 'Сама открыла операционную. Одеяло я оставила. Вдруг ещё кому холодно.',
    de: 'Sie hat den OP selbst aufgeschlossen. Die Decke blieb da. Falls noch jemand friert.',
    en: 'She unlocked the operating room herself. I left the blanket there in case anyone else gets cold.',
  },
  {
    id: 'cab-raf-call',
    speaker: 'raf',
    ...(forRecording && {
      direction: 'Mildly puzzled, speaking to the night dispatcher.',
    }),
    ru: 'У Рыбного ряда прибило круглые банки. Внутри сухо. Кто их ждёт?',
    de: 'Am Fischmarkt sind runde Dosen angespült worden. Innen ist alles trocken. Wer wartet darauf?',
    en: 'Round metal cans washed up at the fish market. Bone dry inside. Who’s waiting for them?',
  },
  {
    id: 'cab-raf-hint',
    speaker: 'raf',
    ...(forRecording && {
      direction: 'With a sudden flash of recognition.',
    }),
    ru: 'На крышке два места. Ряд девятый, середина.',
    de: 'Zwei Plätze auf dem Deckel. Reihe neun, Mitte.',
    en: 'Two seats on the lid. Ninth row, dead centre.',
  },
  {
    id: 'cab-raf-home',
    speaker: 'raf',
    ...(forRecording && {
      direction: 'Quietly moved and amazed, a smile on the final words.',
    }),
    ru: 'Дали билет в первый ряд. Соседка узнала себя на экране. Теперь ей семьдесят.',
    de: 'Ich saß ganz vorn. Die Frau neben mir erkannte sich auf der Leinwand. Sie ist jetzt siebzig.',
    en: 'They put me in the front row. The woman next to me saw herself on screen. She’s seventy now.',
  },
  {
    id: 'cab-yun-call',
    speaker: 'yun',
    ...(forRecording && {
      direction: 'A genuine question for the dispatcher, matter-of-fact, with curiosity.',
    }),
    ru: 'У храма мужчина сушит бумажный кораблик. Просит отвезти на последнюю смену. Помнишь куда?',
    de: 'Am Tempel trocknet ein Mann ein Papierschiff. Er will zur letzten Schicht. Weißt du noch, wohin?',
    en: 'A man by the shrine is drying a paper boat. Wants a ride to his last shift. Remember where?',
  },
  {
    id: 'cab-yun-hint',
    speaker: 'yun',
    ...(forRecording && {
      direction: 'Gently amused, remembering him fondly.',
    }),
    ru: 'Его будильник ходит по приливам.',
    de: 'Sein Wecker geht nach den Gezeiten.',
    en: 'His alarm clock runs on the tides.',
  },
  {
    id: 'cab-yun-home',
    speaker: 'yun',
    ...(forRecording && {
      direction: 'Tender, reflective. Something treasured has changed hands.',
    }),
    ru: 'Вся смена провожала его на пенсию. Отдал мне кораблик. Теперь моя вахта.',
    de: 'Die ganze Schicht war zum Abschied da. Er gab mir das Schiff. Jetzt hab ich Wache.',
    en: 'The whole shift came to see him off. He gave me the boat. My watch now.',
  },
  {
    id: 'cab-tamara-drone',
    speaker: 'tamara',
    ...(forRecording && {
      direction: 'Recounting a small clue on the radio, clear and confidential.',
    }),
    ru: 'К сумке привязана бирка. «Если потеряюсь, верните дежурному хирургу».',
    de: 'Am Koffer hängt ein Schild. „Bei Verlust der diensthabenden Chirurgin geben.“',
    en: 'Her bag has a tag. “If lost, return to the surgeon on call.”',
  },
  {
    id: 'cab-tamara-barge',
    speaker: 'tamara',
    ...(forRecording && {
      direction: 'Recounting a small clue on the radio, clear and confidential.',
    }),
    ru: 'С баржи видели, как она сняла белый халат и перевязала кому-то руку.',
    de: 'Vom Kahn aus sahen wir, wie sie mit ihrem weißen Kittel einen Arm verband.',
    en: 'From the barge we saw her take off her white coat to bandage someone’s arm.',
    ...(forRecording && {
      spoken: {
        ru: 'С баржи видели, как она снялА белый халат и перевязала кому-то руку.',
      },
    }),
  },
  {
    id: 'cab-raf-drone',
    speaker: 'raf',
    ...(forRecording && {
      direction: 'Recounting a small clue on the radio, clear and confidential.',
    }),
    ru: 'Сканер вагона поймал склейку. В каждом кадре девочка бежит за воздушным змеем.',
    de: 'Der Scanner im Wagen sah eine Klebestelle. Bild für Bild rennt ein Mädchen einem Drachen nach.',
    en: 'The car scanner caught a splice. Frame by frame, a girl runs after a kite.',
  },
  {
    id: 'cab-raf-barge',
    speaker: 'raf',
    ...(forRecording && {
      direction: 'Recounting a small clue on the radio, clear and confidential.',
    }),
    ru: 'Из трюма передали опись. «Три банки, тридцать пять миллиметров, титры отдельно».',
    de: 'Liste aus dem Laderaum. „Drei Dosen, 35 Millimeter, Abspann separat.“',
    en: 'Manifest from the hold. “Three cans, thirty-five millimetre, credits separately.”',
    ...(forRecording && {
      spoken: {
        de: 'Liste aus dem Laderaum. „Drei Dosen, fünfunddreißig Millimeter, Abspann separat.“',
      },
    }),
  },
  {
    id: 'cab-yun-drone',
    speaker: 'yun',
    ...(forRecording && {
      direction: 'Recounting a small clue on the radio, clear and confidential.',
    }),
    ru: 'Вагонный микрофон поймал гудок сухогруза. «Заждались меня».',
    de: 'Im Wagen hört man das Horn eines Frachters. „Die warten schon auf mich.“',
    en: 'The train mic picked up a freighter’s horn. “They’re waiting for me.”',
  },
  {
    id: 'cab-yun-barge',
    speaker: 'yun',
    ...(forRecording && {
      direction: 'Recounting a small clue on the radio, clear and confidential.',
    }),
    ru: 'Матрос узнал почерк на парусе. «Он нам двадцать лет швартов подавал».',
    de: 'Ein Matrose erkannte die Schrift am Segel. „Zwanzig Jahre hat er unsere Leinen angenommen.“',
    en: 'A sailor knew the writing on the sail. “That man took our lines for twenty years.”',
    ...(forRecording && {
      spoken: {
        ru: 'Матрос узнал почерк на парусе. Он нам двадцать лет швартовый трос подавал!',
      },
    }),
  },
  {
    id: 'roof-forty',
    speaker: 'projectionist',
    ...(forRecording && {
      direction: 'Grateful, surprised, talking to an old friend by radio.',
    }),
    ru: 'Руслан, у тебя ещё есть место? Нас тут сорок два.',
    de: 'Ruslan, hast du noch Platz? Wir sind zweiundvierzig.',
    en: 'Ruslan, got room for us? There are forty-two of us.',
    ...(forRecording && {
      spoken: {
        en: 'Roos-lahn, got room for us? There are forty-two of us.',
      },
    }),
  },
  {
    id: 'roof-here',
    speaker: 'projectionist',
    ...(forRecording && {
      direction: 'Calling from underground, hoping to be heard.',
    }),
    ru: 'Вышка, слышите? Мы внизу.',
    de: 'Turm, hört ihr uns? Wir sind unten.',
    en: 'Tower, can you hear us? We’re down here.',
    ...(forRecording && {
      spoken: {
        de: 'Hier ist die Stimme von unten! Turm, hört ihr uns?',
      },
    }),
  },
  {
    id: 'roof-retry',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Patient, encouraging the player to try again.',
    }),
    ru: 'Передатчик остался на крыше. Записи сверху дают ещё по три секунды.',
    de: 'Der Sender ist noch oben. Jedes Band auf dem Steg gibt drei Sekunden.',
    en: 'The transmitter is still up there. Each tape on the high walk buys three seconds.',
  },
  // The train and the lock. Six live callers, then the outcome on the shortwave band.
  {
    id: 'convoy-train',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'One urgent instruction over the train radio. Brisk and clear.',
    }),
    ru: 'Вагон молчит. Дрон к люку!',
    de: 'Kein Funk im Zug. Drohne zur Luke!',
    en: 'Train’s gone quiet. Drone to the hatch!',
  },
  {
    id: 'convoy-lock',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Pointing out the people who need help. Quick and intent.',
    }),
    ru: 'На баржах люди. Прикрой их!',
    de: 'Da sind Leute an Bord. Gib ihnen Deckung!',
    en: 'People on those barges! Cover them!',
  },
  {
    id: 'convoy-bag',
    speaker: 'medic',
    ...(forRecording && {
      direction: 'Calling down the train corridor, delighted and out of breath.',
    }),
    ru: 'Нашлась моя сумка!',
    de: 'Meine Tasche ist wieder da!',
    en: 'I found my bag!',
  },
  {
    id: 'convoy-kite',
    speaker: 'projectionist',
    ...(forRecording && {
      direction: 'Watching the first few frames of a beloved old film. The image has just come back.',
    }),
    ru: 'Смотри! Змей полетел!',
    de: 'Da! Der Drachen fliegt!',
    en: 'Look! The kite’s flying!',
  },
  {
    id: 'convoy-horn',
    speaker: 'stevedore',
    ...(forRecording && {
      direction: 'An amused, gravelly aside. The sound of a familiar ship.',
    }),
    ru: 'Мой сухогруз гудит.',
    de: 'Das ist mein Frachter.',
    en: 'That’s my freighter.',
  },
  {
    id: 'convoy-coat',
    speaker: 'medic',
    ...(forRecording && {
      direction: 'Gently calming a passenger beside her, staying in charge.',
    }),
    ru: 'Держи руку повыше.',
    de: 'Halt den Arm hoch.',
    en: 'Keep your arm up.',
  },
  {
    id: 'convoy-reels',
    speaker: 'projectionist',
    ...(forRecording && {
      direction: 'Checking the cargo, a short laugh of relief.',
    }),
    ru: 'Плёнка сухая!',
    de: 'Der Film ist trocken!',
    en: 'The film’s dry!',
  },
  {
    id: 'convoy-rope',
    speaker: 'stevedore',
    ...(forRecording && {
      direction: 'Calling to a friend on deck. Lively and brief.',
    }),
    ru: 'Кидай конец, поймаю!',
    de: 'Gib mir die Leine!',
    en: 'Throw me the line!',
  },
  {
    id: 'convoy-time-gate',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Quiet and practical, a clear tip to a teammate after a failed run.',
    }),
    ru: 'Время вышло. Коснись всех голубых маяков, чтобы снять щит.',
    de: 'Zeit um. Berühre alle blauen Baken, um den Schild zu knacken.',
    en: 'Out of time. Touch all the cyan beacons to break the shield.',
  },
  {
    id: 'convoy-time-open',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Quiet and practical, a clear tip to a teammate after a failed run.',
    }),
    ru: 'Время вышло. Когда гаснет щит, держи A и целься в центр.',
    de: 'Zeit um. Wenn der Schild fällt, halte A und ziele auf die Mitte.',
    en: 'Out of time. When the shield drops, hold A and aim for the centre.',
    ...(forRecording && {
      spoken: {
        ru: 'Время вышло. Когда гаснет щит, держи кнопку эй и целься в центр.',
      },
    }),
  },
  {
    id: 'convoy-lane',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Quiet and practical, a clear tip to a teammate after a failed run.',
    }),
    ru: 'Луч запоминает твою полосу. Уйди вбок, пока он тонкий.',
    de: 'Der Strahl merkt sich deine Spur. Weiche aus, solange er schmal ist.',
    en: 'The beam locks onto your lane. Move sideways while it’s thin.',
  },
  {
    id: 'convoy-low',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Quiet and practical, a clear tip to a teammate after a failed run.',
    }),
    ru: 'Удар снизу. Прыгни на B, когда красная полоса дойдёт до ног.',
    de: 'Treffer von unten. Springe mit B, wenn Rot deine Füße erreicht.',
    en: 'Hit from below. Jump with B as the red stripe reaches your feet.',
    ...(forRecording && {
      spoken: {
        ru: 'Удар снизу. Прыгни кнопкой би, когда красная полоса дойдёт до ног.',
      },
    }),
  },
  {
    id: 'convoy-high',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Quiet and practical, a clear tip to a teammate after a failed run.',
    }),
    ru: 'Слишком высоко. Пригнись и держи ↓, пока красное поле не пройдёт.',
    de: 'Zu hoch. Halte ↓ gedrückt, bis das rote Feld vorbei ist.',
    en: 'Too high. Hold ↓ until the red zone has passed.',
    ...(forRecording && {
      spoken: {
        ru: 'Слишком высоко. Пригнись и держи стрелку вниз, пока красное поле не пройдёт.',
        de: 'Zu hoch. Halte den Pfeil nach unten gedrückt, bis das rote Feld vorbei ist.',
        en: 'Too high. Hold the down arrow until the red zone has passed.',
      },
    }),
  },
  {
    id: 'convoy-wall',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Quiet and practical, a clear tip to a teammate after a failed run.',
    }),
    ru: 'Створки движутся. Целься в просвет между голубыми стрелками.',
    de: 'Die Tore bewegen sich. Ziele zwischen die blauen Pfeile.',
    en: 'The gates move. Aim between the cyan arrows.',
  },
  {
    id: 'convoy-canal',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Quiet and practical, a clear tip to a teammate after a failed run.',
    }),
    ru: 'Поперечная волна. Уходи вперёд или назад до вспышки.',
    de: 'Querwelle. Fliege vor dem Aufblitzen vor oder zurück.',
    en: 'Cross wave. Move up or down before the flash.',
  },
  {
    id: 'convoy-roof',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Quiet and practical, a clear tip to a teammate after a failed run.',
    }),
    ru: 'Удар по крыше. Смещайся за край красной полосы или прыгай на B.',
    de: 'Treffer auf dem Dach. Raus aus dem roten Feld oder mit B springen.',
    en: 'Rooftop strike. Step clear of the red strip or jump with B.',
    ...(forRecording && {
      spoken: {
        ru: 'Удар по крыше. Смещайся за край красной полосы или прыгай кнопкой би.',
      },
    }),
  },
  {
    id: 'convoy-hull',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Quiet and practical, a clear tip to a teammate after a failed run.',
    }),
    ru: 'Столкновение. Уступи машине дорогу, она пройдёт мимо.',
    de: 'Zusammenstoß. Weiche der Maschine aus und lass sie vorbei.',
    en: 'Collision. Give the machine room to pass.',
  },
  {
    id: 'convoy-charge',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Quiet and practical, a clear tip to a teammate after a failed run.',
    }),
    ru: 'Зажали огнём. При полном заряде B расчищает коридор.',
    de: 'Im Kreuzfeuer. Bei voller Ladung räumt B die Bahn frei.',
    en: 'Caught in crossfire. A fully charged B clears the lane.',
    ...(forRecording && {
      spoken: {
        ru: 'Зажали огнём. При полном заряде кнопка би расчищает коридор.',
      },
    }),
  },
  {
    id: 'convoy-deflect',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Quiet and practical, a clear tip to a teammate after a failed run.',
    }),
    ru: 'Прямое попадание. Отпусти A на полсекунды и отбей выстрел.',
    de: 'Volltreffer. Lass A kurz los und wehre den Schuss ab.',
    en: 'Direct hit. Release A for half a second, then shoot to parry.',
    ...(forRecording && {
      spoken: {
        ru: 'Прямое попадание. Отпусти кнопку эй на полсекунды и отбей выстрел.',
        de: 'Volltreffer! Lass die Taste A kurz los und wehre den Schuss ab!',
      },
    }),
  },
  {
    id: 'convoy-windows',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'A calm voice over the radio, relieved to have made contact.',
    }),
    ru: 'В третьем вагоне включили свет. Кто-то машет из окна.',
    de: 'Im dritten Wagen geht das Licht an. Jemand winkt aus dem Fenster.',
    en: 'Lights come on in the third car. Someone waves from the window.',
    ...(forRecording && {
      spoken: {
        ru: 'В третьем вагоне включИли свет. Кто-то машет из окна.',
      },
    }),
  },
  {
    id: 'convoy-door',
    speaker: 'projectionist',
    ...(forRecording && {
      direction: 'A calm voice over the radio, relieved to have made contact.',
    }),
    ru: 'Слышу вас. Передайте машинисту, что дверь открылась.',
    de: 'Ich höre euch. Sagt dem Lokführer, die Tür ist auf.',
    en: 'I hear you. Tell the driver the door is open.',
  },
  {
    id: 'convoy-wall-call',
    speaker: 'medic',
    ...(forRecording && {
      direction: 'A calm voice over the radio, relieved to have made contact.',
    }),
    ru: 'Слышите стук? Мы по ту сторону стены.',
    de: 'Hört ihr das Klopfen? Wir sind hinter der Wand.',
    en: 'Hear that knocking? We’re behind the wall.',
  },
  {
    id: 'convoy-both',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A calm voice over the radio, relieved to have made contact.',
    }),
    ru: 'Обе рации работают. С палубы машут белым халатом.',
    de: 'Beide Funkgeräte laufen. Auf Deck winkt jemand mit einem Arztkittel.',
    en: 'Both radios work. Someone on deck is waving a white coat.',
  },
  {
    id: 'convoy-ward',
    speaker: 'medic',
    ...(forRecording && {
      direction: 'A calm voice over the radio, relieved to have made contact.',
    }),
    ru: 'Включили громкую связь. Вас слышит вся палата.',
    de: 'Auf dem Lazarettschiff ist der Lautsprecher an. Alle hören euch.',
    en: 'They put you on the loudspeaker. The whole infirmary can hear you.',
    ...(forRecording && {
      spoken: {
        ru: 'ВключИли громкую связь. Вас слышит вся палата.',
      },
    }),
  },
  {
    id: 'convoy-freight',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A calm voice over the radio, relieved to have made contact.',
    }),
    ru: 'С грузовой баржи ответили гудком. Шлюз свободен.',
    de: 'Der Frachter antwortet mit dem Horn. Die Schleuse ist frei.',
    en: 'A cargo barge sounds its horn in reply. The lock is clear.',
  },
  {
    id: 'convoy-bank',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Barely daring to hope. Calling across the water, waiting for a reply.',
    }),
    ru: 'Три коротких. Есть кто на том берегу?',
    de: 'Drei kurze Schläge. Ist jemand am anderen Ufer?',
    en: 'Three short taps. Anyone on the far bank?',
  },
  {
    id: 'fare-ward',
    speaker: 'tamara',
    ...(forRecording && {
      direction: 'A soft, low voice greeting a sleeping passenger.',
    }),
    ru: 'Приехали. Доктор уже на ногах.',
    de: 'Klinik. Die Ärztin ist schon wieder da.',
    en: 'Clinic. Look, the doctor’s back on her feet.',
  },
  {
    id: 'fare-screen',
    speaker: 'raf',
    ...(forRecording && {
      direction: 'Slow down at an old cinema. Smile at the evening show.',
    }),
    ru: 'Кинотеатр. Успели к последнему сеансу.',
    de: 'Kino. Wir schaffen die Spätvorstellung!',
    en: 'Here’s the cinema. Just in time!',
  },
  {
    id: 'fare-quay',
    speaker: 'yun',
    ...(forRecording && {
      direction: 'A young driver catching an old friend at the water.',
    }),
    ru: 'Док. Вон он, в моей старой куртке!',
    de: 'Am Dock. Er trägt meine Jacke!',
    en: 'Docks. There he is, in my old jacket!',
  },
  {
    id: 'fare-bus',
    speaker: 'tamara',
    ...(forRecording && {
      direction: 'Announce the stop softly, to someone leaving the cab.',
    }),
    ru: 'Седьмой автобус. Тут лужа!',
    de: 'Bus sieben. Vorsicht, eine Pfütze.',
    en: 'Bus seven. Mind the puddle.',
  },
  {
    id: 'fare-fish',
    speaker: 'raf',
    ...(forRecording && {
      direction: 'The joke is between old friends.',
    }),
    ru: 'Рыбный ряд. До метро два шага.',
    de: 'Fischmarkt. Zwei Schritte bis zur U-Bahn.',
    en: 'Fish Market. Two steps to the metro.',
  },
  {
    id: 'fare-rain',
    speaker: 'yun',
    ...(forRecording && {
      direction: 'A small smile.',
    }),
    ru: 'Храм дождя. Зонтик оставь себе.',
    de: 'Regenschrein. Behalt den Schirm.',
    en: 'Rain Shrine. Keep the umbrella.',
  },
  {
    id: 'fare-knock',
    speaker: 'medic',
    ...(forRecording && {
      direction: 'Hushed after a night shift. Something has been bothering her.',
    }),
    ru: 'Меня разбудил стук. За закусочной он до сих пор слышен.',
    de: 'Ein Klopfen hat mich geweckt. Hinter dem Imbiss hört man es immer noch.',
    en: 'A knock woke me up. You can still hear it behind the diner.',
  },
  {
    id: 'fare-voices',
    speaker: 'rita',
    ...(forRecording && {
      direction: 'An amused memory turns into a request.',
    }),
    ru: 'Это же я бежала по берегу! А звук остался на станции «Море».',
    de: 'Das bin ich! Ich renne dem Drachen nach. Der Ton ist am Bahnhof Meer geblieben.',
    en: 'That’s me chasing the kite! The sound got left behind at Sea Station.',
  },
  {
    id: 'fare-seats',
    speaker: 'stevedore',
    ...(forRecording && {
      direction: 'A memory he seldom shares.',
    }),
    ru: 'Мне предлагали место в лодке. Запись осталась у старого маяка.',
    de: 'Sie boten mir einen Platz im Boot an. Die Aufnahme liegt am alten Leuchtturm.',
    en: 'They offered me a seat in the boat. The tape’s by the old lighthouse.',
  },
  {
    id: 'fare-alley',
    speaker: 'medic',
    ...(forRecording && {
      direction: 'Tell a trusted friend exactly where to look.',
    }),
    ru: 'Ищи эхо в переулке. Принесёшь послушать?',
    de: 'Such das Echo in der Gasse. Darf ich es nachher hören?',
    en: 'Find the echo in the alley. Bring it back so I can hear it?',
  },
  {
    id: 'fare-station',
    speaker: 'rita',
    ...(forRecording && {
      direction: 'A request with the accent on sound.',
    }),
    ru: 'Ищи у станции «Море». Принеси мне их голоса.',
    de: 'Nach Nordwesten, zum Bahnhof. Bring mir ihre Stimmen zurück.',
    en: 'Northwest, to the station. Bring me back their voices.',
  },
  {
    id: 'fare-beacon',
    speaker: 'stevedore',
    ...(forRecording && {
      direction: 'Point past the cranes.',
    }),
    ru: 'На восточном берегу. Дай потом послушать.',
    de: 'Am Ostufer. Spiel sie mir nachher vor.',
    en: 'On the east bank. Play it for me when you get back.',
  },
  {
    id: 'fare-door',
    speaker: 'medic',
    ...(forRecording && {
      direction: 'Hearing a fearsome sound turn into a familiar one.',
    }),
    ru: 'Они сами закрыли шлюз. А я боялась, что это они стучат в дверь.',
    de: 'Sie haben die Schleuse selbst geschlossen. Ich dachte, sie klopfen an meine Tür.',
    en: 'They closed the lock themselves. I thought they were knocking on my door.',
  },
  {
    id: 'fare-credits',
    speaker: 'rita',
    ...(forRecording && {
      direction: 'Warm, amused, choosing a last frame.',
    }),
    ru: 'Сорок две руки! Так кто у нас в главной роли?',
    de: 'Zweiundvierzig Hände. Und wer spielt nun die Hauptrolle?',
    en: 'Forty-two hands. So who gets top billing?',
  },
  {
    id: 'fare-seventh',
    speaker: 'stevedore',
    ...(forRecording && {
      direction: 'A restrained pause.',
    }),
    ru: 'Шесть мест за молчание. А седьмому что, плыть за лодкой?',
    de: 'Sechs Plätze fürs Schweigen. Und der Siebte soll hinterherschwimmen?',
    en: 'They offered six seats for our silence. Should the seventh man swim?',
  },
  {
    id: 'fare-lamp',
    speaker: 'medic',
    ...(forRecording && {
      direction: 'Quiet, direct, looking at a small light.',
    }),
    ru: 'Оставлю свет. Пусть знают, что я не сплю.',
    de: 'Ich lasse das Licht an. Dann sehen sie, dass ich wach bin.',
    en: 'I’ll leave the light on. They’ll know I’m awake.',
  },
  {
    id: 'fare-blanket',
    speaker: 'medic',
    ...(forRecording && {
      direction: 'A secret, then a smile.',
    }),
    ru: 'За одеялом можно поплакать. Я сама так делаю.',
    de: 'Hinter der Decke darf man weinen. Das mache ich auch.',
    en: 'You can cry behind the blanket. I do it too.',
  },
  {
    id: 'fare-hands',
    speaker: 'rita',
    ...(forRecording && {
      direction: 'Warm and delighted, pointing at the screen.',
    }),
    ru: 'Все в титрах. А вон моя ладошка!',
    de: 'Alle im Abspann. Und da ist meine kleine Hand!',
    en: 'Everyone in the credits. Look at my tiny hand!',
  },
  {
    id: 'fare-kite',
    speaker: 'rita',
    ...(forRecording && {
      direction: 'Watching the luminous kite fly high.',
    }),
    ru: 'Змей улетел за край экрана! А нитку мы держим вместе.',
    de: 'Der Drachen fliegt aus dem Bild! Die Schnur halten wir zusammen.',
    en: 'The kite’s flown off the screen! We’re all holding the string.',
  },
  {
    id: 'fare-lights',
    speaker: 'stevedore',
    ...(forRecording && {
      direction: 'Kindly offering to stay at his post.',
    }),
    ru: 'Шесть огней. Седьмым буду я.',
    de: 'Sechs Lichter. Das siebte bin ich.',
    en: 'There are six lights. I’ll be the seventh.',
  },
  {
    id: 'fare-boats',
    speaker: 'stevedore',
    ...(forRecording && {
      direction: 'A little pleased by the paper flotilla.',
    }),
    ru: 'Каждому по лодке. До чего ж тихий флот.',
    de: 'Ein Boot für jeden. Was für eine leise Flotte.',
    en: 'A boat for everyone. What a quiet fleet.',
  },
  {
    id: 'fare-cup',
    speaker: 'tamara',
    ...(forRecording && {
      direction: 'Quietly amused, over the cab radio.',
    }),
    ru: 'Загляни к врачу. Я ей везу кофе.',
    de: 'Schau bei der Ärztin vorbei. Ich bring ihr Kaffee.',
    en: 'Drop in on the doctor. I’m bringing her coffee.',
  },
  {
    id: 'fare-reel',
    speaker: 'raf',
    ...(forRecording && {
      direction: 'A movie night invitation from a friend.',
    }),
    ru: 'У кинотеатра спроси Риту. У неё сегодня премьера.',
    de: 'Frag am Kino nach Rita. Heute ist ihre Premiere.',
    en: 'Ask for Rita at the cinema. It’s her premiere tonight.',
  },
  {
    id: 'fare-watch',
    speaker: 'yun',
    ...(forRecording && {
      direction: 'A fond request over the cab radio.',
    }),
    ru: 'Составь старику компанию. Он на причале.',
    de: 'Leiste dem alten Herrn Gesellschaft. Er ist am Kai.',
    en: 'Keep the old man company. He’s out on the pier.',
  },
  {
    id: 'fare-backward',
    speaker: 'tamara',
    ...(forRecording && {
      direction: 'Speaking to the player by cab radio.',
    }),
    ru: 'Отнеси запись врачу. Она у клиники.',
    de: 'Bring der Ärztin die Aufnahme. Sie ist vor der Klinik.',
    en: 'Take the tape to the doctor outside the clinic.',
  },
  {
    id: 'fare-backstage',
    speaker: 'raf',
    ...(forRecording && {
      direction: 'Speaking to the listener over the cab radio.',
    }),
    ru: 'У кинотеатра моя соседка Рита. Покажи ей плёнку.',
    de: 'Meine Nachbarin Rita ist vor dem Kino. Zeig ihr das Band.',
    en: 'My neighbour Rita’s outside the cinema. Show her the tape.',
  },
  {
    id: 'fare-backdock',
    speaker: 'yun',
    ...(forRecording && {
      direction: 'Speaking to the player by cab radio.',
    }),
    ru: 'В доке тебя ждут. Дай старику послушать.',
    de: 'Sie warten am Dock. Spiel dem alten Mann das Band vor.',
    en: 'They’re waiting at the docks. Play it for the old man.',
  },
  {
    id: 'fare-echo-lock',
    speaker: 'recordlock',
    ...(forRecording && {
      direction: 'A worn cassette, a private recording. Clear and direct, no singing.',
    }),
    ru: '«Ника, это я. Если слышишь стук, не открывай шлюз. Мы сами его закрыли».',
    de: '„Nika, ich bin’s. Wenn du das Klopfen hörst, öffne die Schleuse nicht. Wir haben sie geschlossen.“',
    en: '“Nika, it’s me. If you hear the tapping, don’t open the lock. We closed it ourselves.”',
  },
  {
    id: 'fare-echo-dock',
    speaker: 'recorddock',
    ...(forRecording && {
      direction: 'A worn cassette, a private recording. Clear and direct, no singing.',
    }),
    ru: '«Они предложили нам места в лодках в обмен на молчание. В лодке шесть мест».',
    de: '„Sie boten uns Plätze im Boot an, wenn wir schweigen. Im Boot sind sechs Plätze.“',
    en: '“They offered us seats in the boat if we kept quiet. The boat seats six.”',
  },
  {
    id: 'fare-echo-chorus',
    speaker: 'recordhall',
    ...(forRecording && {
      direction: 'A worn cassette, a private recording. Clear and direct, no singing.',
    }),
    ru: '«Нас спросили, кто главный. Все сорок два подняли руки. Запиши нас на одну дорожку».',
    de: '„Sie fragten, wer das Sagen hat. Alle 42 hoben die Hand. Nimm uns auf einer Spur auf.“',
    en: '“They asked who was in charge. All forty-two raised a hand. Record us on a single track.”',
  },
  {
    id: 'run-cool',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Send a trusted rider on a night run.',
    }),
    ru: 'В клинике греются ампулы. Забери у Веги батареи для холодильника.',
    de: 'Die Ampullen werden warm. Hol bei Vega Akkus für den Kühlschrank der Klinik.',
    en: 'The vials are getting warm. Pick up batteries from Vega for the clinic fridge.',
  },
  {
    id: 'run-cradle',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Fast practical advice to a rider.',
    }),
    ru: 'Держи. У клиники притормози!',
    de: 'Hier. Brems vor der Klinik ab!',
    en: 'Here. Slow down at the clinic!',
  },
  {
    id: 'run-cold',
    speaker: 'medic',
    ...(forRecording && {
      direction: 'A small sigh of relief.',
    }),
    ru: 'Заработал! Пустые ящики в контейнер.',
    de: 'Er läuft! Die leeren Kisten zum Container.',
    en: 'It’s working! Take the empty crates to the container.',
  },
  {
    id: 'run-cooler',
    speaker: 'medic',
    ...(forRecording && {
      direction: 'Relieved and grateful, quietly.',
    }),
    ru: 'Слышишь, как гудит? До утра хватит.',
    de: 'Hörst du das Brummen? Das reicht bis morgen.',
    en: 'Hear that hum? We’re good until morning.',
  },
  {
    id: 'run-letters',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'An urgent call about lost mail.',
    }),
    ru: 'В депо нашли мешок писем. В доке ждут почту уже три года.',
    de: 'Im Depot liegt ein Postsack. Am Kai warten sie seit drei Jahren auf ihre Briefe.',
    en: 'They found a mailbag at the depot. The docks have waited three years for those letters.',
    ...(forRecording && {
      spoken: {
        ru: 'Мешок с письмами нашли в депо. В доке ждут почту уже три года.',
      },
    }),
  },
  {
    id: 'run-sack',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Give a riding cue with energy.',
    }),
    ru: 'Мешок у тебя. До дока с ветерком!',
    de: 'Du hast die Post. Gib Gas bis zum Kai!',
    en: 'You’ve got the mail. Open it up to the docks!',
  },
  {
    id: 'run-stamp',
    speaker: 'stevedore',
    ...(forRecording && {
      direction: 'Recognise a familiar handwriting.',
    }),
    ru: 'Осталось одно. В храм дождя.',
    de: 'Noch einer. Zum Regentempel.',
    en: 'One left. Take it to the Rain Shrine.',
  },
  {
    id: 'run-letter',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'A little surprised then tender.',
    }),
    ru: 'На конверте мой почерк. Я же писала маме.',
    de: 'Das ist meine Schrift. Der Brief war für Mama.',
    en: 'That’s my handwriting. I wrote that letter to Mum.',
  },
  {
    id: 'run-refrain',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Tell a courier about a beautiful discovery.',
    }),
    ru: 'Глушитель поймал песню. Привези запись через закусочную в студию.',
    de: 'Der Störsender hat ein Lied aufgefangen. Bring das Band über den Imbiss ins Studio.',
    en: 'The jammer picked up a song. Bring the tape to the studio via the diner.',
  },
  {
    id: 'run-tune',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A hopeful cue after the first pickup.',
    }),
    ru: 'Слышу припев! Дальше в закусочную.',
    de: 'Ich höre den Refrain! Jetzt zum Imbiss.',
    en: 'I hear the chorus! Now head to the diner.',
  },
  {
    id: 'run-counter',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Warm, surprised.',
    }),
    ru: 'Это же наш повар поёт! В студию!',
    de: 'Das ist unser Koch! Ab ins Studio!',
    en: 'That’s our cook singing! To the studio!',
    ...(forRecording && {
      spoken: {
        en: 'That’s our cook singing. To the studio!',
      },
    }),
  },
  {
    id: 'run-song',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A generous radio signoff, no singing.',
    }),
    ru: 'Весь порт теперь напевает твою доставку.',
    de: 'Jetzt summt der ganze Hafen deine Lieferung.',
    en: 'Now the whole port is humming your delivery.',
  },
  {
    id: 'run-late',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'An encouraging invitation to try again.',
    }),
    ru: 'Не успели. Загляни в «Соль», придумаем другой путь.',
    de: 'Zu spät. Komm zum Imbiss. Wir finden einen anderen Weg.',
    en: 'Out of time. Come by Salt. We’ll find another way.',
  },
  {
    id: 'run-bench',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Invite a friend into a tuning shop.',
    }),
    ru: 'Покажи, как ты ездишь. Я подберу детали.',
    de: 'Zeig mir, wie du fährst. Ich suche die Teile aus.',
    en: 'Show me how you ride. I’ll find the parts.',
  },
  {
    id: 'run-stock',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'A crisp mechanic talking about a stock bike.',
    }),
    ru: 'База. Просто отпусти газ, и байк замедлится.',
    de: 'Serie. Geh vom Gas und das Bike bremst.',
    en: 'Stock. Ease off the throttle and the bike slows down.',
  },
  {
    id: 'run-courier',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Practical road advice.',
    }),
    ru: 'Курьер. Брось приманку и уходи в занос.',
    de: 'Kurier. Köder setzen und in die Kurve driften.',
    en: 'Courier. Drop a decoy and slide into the turn.',
  },
  {
    id: 'run-escort',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Give concise advice to a rescue crew.',
    }),
    ru: 'Включай лебёдку и подтяни отставших.',
    de: 'Geleit. Hol die Nachzügler mit der Winde ein.',
    en: 'Escort. Reel in stragglers with the winch.',
    ...(forRecording && {
      spoken: {
        en: 'When you’re escorting people, reel in stragglers with the winch.',
      },
    }),
  },
  {
    id: 'run-shade',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'A quick bit of strategy.',
    }),
    ru: 'Тень. Уведи патруль и включи фазу.',
    de: 'Schatten. Lenk die Wache ab und starte die Phase.',
    en: 'Shade. Draw the patrol away and activate phase.',
  },
  {
    id: 'run-duel',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Be clear.',
    }),
    ru: 'Дуэль. Парируй первый удар, второй поймает зеркало.',
    de: 'Duell. Parier den ersten Schlag. Der Spiegel fängt den zweiten ab.',
    en: 'Duel. Parry the first hit. The mirror takes the second.',
    ...(forRecording && {
      spoken: {
        en: 'Duel mode. Parry the first hit. The mirror takes the second.',
      },
    }),
  },
  {
    id: 'run-fitted',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Satisfaction after fitting a bike.',
    }),
    ru: 'Готово. Проверим на улице?',
    de: 'Fertig. Testfahrt gefällig?',
    en: 'All set. Ready for a test ride?',
  },
  {
    id: 'run-gyro',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Teaching on the road.',
    }),
    ru: 'Гироскоп. Держи рывок, на выходе дай газ.',
    de: 'Kreisel. Sprint halten, am Kurvenende Gas geben.',
    en: 'Gyro. Hold sprint and hit the throttle on the way out.',
  },
  {
    id: 'run-winch',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Teach a beginner.',
    }),
    ru: 'Лебёдка. Беги рядом с группой.',
    de: 'Winde. Sprinte neben der Gruppe.',
    en: 'Winch. Sprint beside the group.',
  },
  {
    id: 'run-mirror',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Teach a beginner.',
    }),
    ru: 'Зеркало. Дай импульс перед ударом.',
    de: 'Spiegel. Puls vor dem Treffer auslösen.',
    en: 'Mirror. Pulse before the hit.',
  },
  {
    id: 'run-decoy',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Teach a beginner.',
    }),
    ru: 'Приманка. Дай импульс и уходи.',
    de: 'Leg den Köder mit einem Puls und fahr weg.',
    en: 'Decoy. Pulse and move away.',
    ...(forRecording && {
      spoken: {
        en: 'For a decoy, pulse and move away.',
      },
    }),
  },
  {
    id: 'run-repeat',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Teach a beginner.',
    }),
    ru: 'Дубль. Три деления дают ещё один импульс.',
    de: 'Doppel. Drei Balken geben dir einen zweiten Puls.',
    en: 'Replay. Three bars buy a second pulse.',
  },
  {
    id: 'run-phase',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Teach a beginner.',
    }),
    ru: 'Фаза. Потрать три деления и проскочи сквозь прилив.',
    de: 'Phase. Mit drei Balken kommst du durch die Flut.',
    en: 'Phase. Spend three bars to slip through the surge.',
  },
  {
    id: 'run-regular',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Show original settings.',
    }),
    ru: 'Штатный импульс открывает люки.',
    de: 'Der normale Puls öffnet Luken.',
    en: 'The stock pulse opens hatches.',
  },
  {
    id: 'run-empty',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Explain briefly.',
    }),
    ru: 'Без накопителя заряд пропадает.',
    de: 'Ohne Speicher verfällt die Ladung.',
    en: 'Without a bank, the charge is lost.',
  },
  {
    id: 'run-orders',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'A friendly offer from a courier at a roadside diner.',
    }),
    ru: 'Три адреса за рейс. За первый круг по каждому маршруту дам батарею.',
    de: 'Drei Stopps pro Fahrt. Für die erste Runde auf jeder Route gibt’s eine Zelle.',
    en: 'Three stops per run. First trip on each route earns you a cell.',
  },
  {
    id: 'meet-vega-place',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Tired after a long day, a quiet playful invitation.',
    }),
    ru: 'Весь день за рулём. Хочу хоть раз увидеть закат, пока машина стоит.',
    de: 'Den ganzen Tag gefahren. Einmal möchte ich den Sonnenuntergang im Stehen sehen.',
    en: 'Been driving all day. I’d like to watch one sunset while the car is parked.',
  },
  {
    id: 'meet-vega-ask',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Reveal something personal and wait to hear their answer.',
    }),
    ru: 'Папа учил меня водить на соляном озере. Знаешь, чего там больше всего не хватает?',
    de: 'Papa hat mir das Fahren auf dem Salzsee beigebracht. Weißt du, was dort fehlt?',
    en: 'Dad taught me to drive on a salt flat. You know what’s missing out there?',
  },
  {
    id: 'meet-vega-close',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Quiet confidence. Smile at your partner beside you.',
    }),
    ru: 'Возьми ключи. Сегодня я хочу ехать рядом и держать тебя за руку.',
    de: 'Nimm die Schlüssel. Heute will ich neben dir sitzen und deine Hand halten.',
    en: 'Take the keys. Tonight I want the passenger seat and your hand in mine.',
  },
  {
    id: 'meet-vega-instead',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Gentle disagreement. Suggest a different place.',
    }),
    ru: 'Сквозь стекло закат всегда зелёный. Давай хоть сегодня без стекла.',
    de: 'Durch Glas ist der Sonnenuntergang immer grün. Heute mal ohne?',
    en: 'Sunsets are always green through glass. Can we skip the glass tonight?',
  },
  {
    id: 'meet-vega-pause',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'A private story in response to an insensitive remark. Gently pensive.',
    }),
    ru: 'На озере все камеры принадлежали маме. Теперь у меня целый ящик папиных штрафов. На каждом он ей улыбается.',
    de: 'Am See gehörten die Blitzer alle Mama. Ich hab noch eine Kiste voller Strafzettel. Auf jedem lächelt Papa ihr zu.',
    en: 'Mum ran every speed trap on the lake. I still have a box of Dad’s tickets. He’s smiling at her in every photo.',
  },
  {
    id: 'meet-vega-share',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'A small memory to share with a friend. Quietly excited.',
    }),
    ru: 'Нашла запись папиных уроков вождения. В конце он говорит «Молодец». Я эту секунду уже раз сто прокрутила.',
    de: 'Hab Papas Fahrstunden auf Band gefunden. Am Ende sagt er „Gut so“. Die Sekunde hab ich schon hundertmal gehört.',
    en: 'Found a tape of Dad’s driving lessons. At the end he says “Nice work.” I’ve played that second a hundred times.',
  },
  {
    id: 'meet-vega-friend',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'A joke between old friends. Dry, with a knowing smile.',
    }),
    ru: 'Сегодня я штурман. Пропустишь заправку — до финиша толкаем вдвоём.',
    de: 'Heute navigiere ich. Verpasst du die Tankstelle, schieben wir beide bis ins Ziel.',
    en: 'I’m navigating. Miss the petrol station and we both push to the finish.',
  },
  {
    id: 'meet-vega-hurt-a',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Disappointed. Speak quietly, do not shout.',
    }),
    ru: 'Я просила оставить два щелчка на ключах. Как мне теперь выйти к этой трибуне?',
    de: 'Die beiden Klicks sollten an meinen Schlüsselbund. Wie soll ich jetzt vor die Tribüne treten?',
    en: 'Those clicks were for my key ring. How do I face those stands now?',
  },
  {
    id: 'meet-vega-hurt-b',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Hurt and surprised. Quietly.',
    }),
    ru: 'А трибуна? Они же сорвали голоса ради меня. И я их даже не услышу.',
    de: 'Und die Tribüne? Die haben sich für mich heiser geschrien. Jetzt höre ich nichts davon.',
    en: 'What about the crowd? They yelled themselves hoarse for me. I won’t hear a thing.',
    ...(forRecording && {
      spoken: {
        ru: 'А трибуна? Они же сорвали голосА ради меня. И я их даже не услышу.',
      },
    }),
  },
  {
    id: 'meet-vega-peace',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Speak softly in relief after a reconciliation.',
    }),
    ru: 'Теперь слышу и щелчки, и трибуну. Ладно. Дай пять, штурман.',
    de: 'Jetzt höre ich die Klicks und die Tribüne. Schlag ein, wir sind wieder ein Team.',
    en: 'Now I can hear the clicks and the crowd. High five, navigator.',
  },
  {
    id: 'meet-vega-tape',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Offer to make music together with a friend. Conversational, a hint of a smile.',
    }),
    ru: 'Слышишь поворотник? Давай запишем его вместе. У тебя есть кассета?',
    de: 'Hörst du den Blinker? Nehmen wir ihn zusammen auf? Hast du eine Kassette dabei?',
    en: 'Hear the turn signal? Let’s record it together. Got a tape?',
  },
  {
    id: 'meet-vega-call',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'A racer laughing at the jingle of her keys, then a little quieter, fond of the memory.',
    }),
    ru: 'Самый звонкий ключ папин. Машины давно нет, а он всё ездит со мной.',
    de: 'Papas Schlüssel klingelt am lautesten. Das Auto ist längst weg, aber er fährt immer noch mit.',
    en: 'Dad’s key jingles the loudest. The car’s long gone. That key still rides with me.',
  },
  {
    id: 'meet-ruslan-place',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Tired after a long day, a quiet playful invitation.',
    }),
    ru: 'Не могу уснуть без стука посуды. В депо был ночной буфет.',
    de: 'Ohne Geschirrklappern schlafe ich nicht ein. Früher gab es eine Nachtküche im Depot.',
    en: 'Can’t sleep without dishes clattering. We had a night café at the depot.',
  },
  {
    id: 'meet-ruslan-ask',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Reveal something personal and wait to hear their answer.',
    }),
    ru: 'Я до сих пор считаю людей на каждой остановке.',
    de: 'Ich zähle an jeder Haltestelle immer noch die Leute.',
    en: 'I still count people at every stop.',
  },
  {
    id: 'meet-ruslan-close',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Quiet confidence. Smile at your partner beside you.',
    }),
    ru: 'Я оставил два места на первом рейсе. Возле окна. Одно для тебя.',
    de: 'Zwei Plätze auf der ersten Fahrt. Am Fenster. Einer ist für dich.',
    en: 'I saved two seats on the first run. Window side. One’s for you.',
  },
  {
    id: 'meet-ruslan-instead',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Gentle disagreement. Suggest a different place.',
    }),
    ru: 'В тишине слышу, как стучит компостер. А я хочу услышать ложку о тарелку.',
    de: 'Wenn es still wird, höre ich den Entwerter. Ich will einen Löffel auf einem Teller hören.',
    en: 'In the quiet all I hear is the ticket punch. Give me a spoon rattling on a plate.',
  },
  {
    id: 'meet-ruslan-pause',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'A private story in response to an insensitive remark. Gently pensive.',
    }),
    ru: 'Забыть? Я однажды забыл пассажира на кольце. Объехал весь город, он всё ещё там стоял. С двумя чаями.',
    de: 'Vergessen? Einmal vergaß ich einen Fahrgast an der Schleife. Eine Runde später stand er noch da. Mit zwei Tee.',
    en: 'Forget? Once I left a man at the terminus. A whole circuit later he was still there. Holding two teas.',
  },
  {
    id: 'meet-ruslan-share',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'A small memory to share with a friend. Quietly excited.',
    }),
    ru: 'Слушай, как в такт стучат вилки. Можно подумать, весь буфет у нас в оркестре.',
    de: 'Hör mal, wie die Gabeln den Takt halten. Das ganze Bistro spielt mit.',
    en: 'Listen to those forks keeping time. We’ve got the whole diner in the band.',
  },
  {
    id: 'meet-ruslan-friend',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'A joke between old friends. Dry, with a knowing smile.',
    }),
    ru: 'Запасной ключ при тебе? Мне впервые за три года дали выходной. С пяти до семи.',
    de: 'Hast du den Ersatzschlüssel? Zum ersten Mal seit drei Jahren hab ich frei. Von fünf bis sieben.',
    en: 'Got that spare key? First break I’ve had in three years. Five to seven.',
  },
  {
    id: 'meet-ruslan-hurt-a',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Disappointed. Speak quietly, do not shout.',
    }),
    ru: 'Все звонят. А у окна опять сидеть некому. Я ведь просил всего одну остановку.',
    de: 'Alle klingeln. Der Platz am Fenster bleibt leer. Ich wollte doch nur eine Station mitfahren.',
    en: 'All those bells. The window seat’s still empty. I only wanted one stop as a passenger.',
    ...(forRecording && {
      spoken: {
        ru: 'Все звонят. А место у окна опять пустое. Я же просил всего одну остановку.',
      },
    }),
  },
  {
    id: 'meet-ruslan-hurt-b',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Hurt and surprised. Quietly.',
    }),
    ru: 'Спасибо за чай. Только как я услышу тех, у кого по-прежнему нет звонка?',
    de: 'Danke für den Tee. Aber wie höre ich die Leute, die immer noch keine Klingel haben?',
    en: 'Thanks for the tea. How will I hear the people who still have no bell?',
  },
  {
    id: 'meet-ruslan-peace',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Speak softly in relief after a reconciliation.',
    }),
    ru: 'Слышу звонок. А можно в этот раз я допью чай, а ты откроешь двери?',
    de: 'Es klingelt. Darf ich diesmal meinen Tee austrinken und du machst die Tür auf?',
    en: 'There’s the bell. Can I finish my tea this time while you get the doors?',
  },
  {
    id: 'meet-ruslan-tape',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Offer to make music together with a friend. Conversational, a hint of a smile.',
    }),
    ru: 'Можно записать звонок моего автобуса. Сыграем? Или у тебя уже есть кассета?',
    de: 'Nehmen wir die Busklingel auf? Oder hast du schon eine Kassette?',
    en: 'We could record the bell on my bus. Want to play? Or did you bring a tape?',
  },
  {
    id: 'meet-ruslan-call',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'A bus driver sharing a small private joke about dinner, gently self-mocking.',
    }),
    ru: 'Суп этой ложкой есть трудно. Зато я через дырку вижу, кто в очереди за добавкой.',
    de: 'Suppe essen ist schwer mit dem Löffel. Aber durchs Loch seh ich, wer schon für Nachschlag ansteht.',
    en: 'Hard to eat soup with that spoon. But through the hole I can see who’s queuing for seconds.',
  },
  {
    id: 'meet-kira-place',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Tired after a long day, a quiet playful invitation.',
    }),
    ru: 'Мне бы в толпу, где бас трясёт пол и никто не знает моего имени.',
    de: 'Ich will in die Menge. Der Bass lässt den Boden beben, keiner kennt mich.',
    en: 'Take me where the bass shakes the floor and nobody knows my name.',
  },
  {
    id: 'meet-kira-ask',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Reveal something personal and wait to hear their answer.',
    }),
    ru: 'Среди ночи мне приходят письма без адреса.',
    de: 'Mitten in der Nacht bekomme ich Briefe ohne Adresse.',
    en: 'At midnight I get letters with no address.',
  },
  {
    id: 'meet-kira-close',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Quiet confidence. Smile at your partner beside you.',
    }),
    ru: 'Это я их пишу. В этом конверте приглашение на второй танец.',
    de: 'Sie sind von mir. In diesem Umschlag ist eine Einladung zum zweiten Tanz.',
    en: 'I write them. This envelope has an invitation to a second dance.',
    ...(forRecording && {
      spoken: {
        en: 'I write them. There’s an invitation to a second dance in this envelope.',
      },
    }),
  },
  {
    id: 'meet-kira-instead',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Gentle disagreement. Suggest a different place.',
    }),
    ru: 'Там меня вечно просят передать что-нибудь по пути. Давай туда, где все перекрикивают музыку.',
    de: 'Da soll ich immer etwas mitnehmen. Lieber dahin, wo alle gegen die Musik anschreien.',
    en: 'Somebody there always asks if I’m going their way. I want somewhere too loud to ask.',
  },
  {
    id: 'meet-kira-pause',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'A private story in response to an insensitive remark. Gently pensive.',
    }),
    ru: 'Пробовала жечь. На чёрной бумаге становится видно, что под ней написано. Копирка, представляешь?',
    de: 'Hab ich versucht. Auf dem schwarzen Papier sah ich, was drunterstand. Blaupapier, stell dir vor.',
    en: 'I tried burning them. On the blackened paper you could see the writing underneath. Carbon paper, imagine that.',
  },
  {
    id: 'meet-kira-share',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'A small memory to share with a friend. Quietly excited.',
    }),
    ru: 'Положила кассету в конверт. Впервые знаю адрес наизусть.',
    de: 'Die Kassette steckt im Umschlag. Zum ersten Mal kenne ich die Adresse auswendig.',
    en: 'Tape’s in the envelope. First time I’ve known the address by heart.',
  },
  {
    id: 'meet-kira-friend',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'A joke between old friends. Dry, with a knowing smile.',
    }),
    ru: 'Вчера на рынке кто-то повторил наш шаг. Хочешь узнать, кто? Бери кроссовки.',
    de: 'Gestern hat jemand auf dem Markt unseren Schritt getanzt. Neugierig? Hol die Turnschuhe.',
    en: 'Someone at the market did our secret step yesterday. Curious? Grab your trainers.',
    ...(forRecording && {
      spoken: {
        ru: 'Вчера на рынке я услышала наш шаг. Хочешь знать, кто его повторил? Бери кроссовки!',
      },
    }),
  },
  {
    id: 'meet-kira-hurt-a',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Disappointed. Speak quietly, do not shout.',
    }),
    ru: 'Первый танец мы обещали оставить себе. Зачем теперь его слышно во всех дворах?',
    de: 'Der erste Tanz sollte uns gehören. Warum hört man ihn jetzt in allen Höfen?',
    en: 'The first dance was ours. Why can every courtyard hear it?',
  },
  {
    id: 'meet-kira-hurt-b',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Hurt and surprised. Quietly.',
    }),
    ru: 'За дверью вся смена с мандаринами. Мне теперь сказать им, что у нас всего два места?',
    de: 'Draußen wartet die ganze Schicht mit Mandarinen. Soll ich sagen, es gibt nur zwei Plätze?',
    en: 'The whole shift’s outside with tangerines. Do I tell them we only saved two places?',
  },
  {
    id: 'meet-kira-peace',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Speak softly in relief after a reconciliation.',
    }),
    ru: 'Подвинули столы. Теперь хватит места даже тем, кто танцует локтями.',
    de: 'Wir haben die Tische verschoben. Jetzt passen sogar die mit den spitzen Ellbogen rein.',
    en: 'Moved the tables. Even the ones who dance with their elbows fit now.',
  },
  {
    id: 'meet-kira-tape',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Offer to make music together with a friend. Conversational, a hint of a smile.',
    }),
    ru: 'Шаг, два быстрых, поворот. Запишем наш танец? Можно и под твою кассету.',
    de: 'Schritt, zwei schnelle, Drehung. Nehmen wir den Tanz auf? Oder hast du Musik dabei?',
    en: 'Step, two quick steps, turn. Let’s record our dance. Or we could dance to your tape.',
  },
  {
    id: 'meet-kira-call',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'A courier smiling at an unexpected kindness. An almost surprised pause before the last sentence.',
    }),
    ru: 'Обычно я оставляю суп у двери. А тут мне вынесли стул. Я даже забыла выключить мотор.',
    de: 'Sonst stell ich die Suppe vor die Tür. Diesmal brachten sie mir einen Stuhl raus. Der Motor lief einfach weiter.',
    en: 'I usually leave the soup by the door. This time they brought me a chair. I forgot to turn the engine off.',
    ...(forRecording && {
      spoken: {
        ru: 'Обычно я оставляю суп у двЕри. А тут мне вынесли стул. Я даже забыла выключить мотор.',
      },
    }),
  },
  {
    id: 'meet-sol-place',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'Tired after a long day, a quiet playful invitation.',
    }),
    ru: 'Мне нужна высота. С земли звёзд почти не видно.',
    de: 'Ich will hoch hinaus. Von unten sieht man die Sterne kaum.',
    en: 'I need some altitude. You can hardly see the stars from here.',
  },
  {
    id: 'meet-sol-ask',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'Reveal something personal and wait to hear their answer.',
    }),
    ru: 'Сбился компас. У нас одна звезда и полбака.',
    de: 'Der Kompass spinnt. Ein Stern und ein halber Tank.',
    en: 'Compass is shot. We’ve got one star and half a tank.',
  },
  {
    id: 'meet-sol-close',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'Quiet confidence. Smile at your partner beside you.',
    }),
    ru: 'Смотри. Теперь у нас своё созвездие. Два огня над водой.',
    de: 'Schau. Unser eigenes Sternbild. Zwei Lichter über dem Wasser.',
    en: 'Look. Our own constellation. Two lights over the water.',
  },
  {
    id: 'meet-sol-instead',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'Gentle disagreement. Suggest a different place.',
    }),
    ru: 'Света здесь столько, что я не вижу даже Большой Медведицы. Можно повыше?',
    de: 'Bei dem Licht sehe ich nicht mal den Großen Wagen. Geht’s höher?',
    en: 'It’s so bright here I can’t even see the Dipper. Any chance of going higher?',
  },
  {
    id: 'meet-sol-pause',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'A private story in response to an insensitive remark. Gently pensive.',
    }),
    ru: 'Домой? В порт мы и так всегда возвращаемся. Я хочу узнать, что за ним.',
    de: 'Heim? Im Hafen landen wir jedes Mal. Ich will wissen, was dahinter liegt.',
    en: 'Home? Every course I set comes back to port. I’d like to know what lies beyond it.',
  },
  {
    id: 'meet-sol-share',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'A small memory to share with a friend. Quietly excited.',
    }),
    ru: 'Под этот ритм я могу вести катер в тумане. Один такт до буя, два до дома.',
    de: 'Mit dem Takt finde ich durch den Nebel. Ein Takt bis zur Boje, zwei bis nach Hause.',
    en: 'I can steer through fog to that beat. One bar to the buoy, two to home.',
    ...(forRecording && {
      spoken: {
        ru: 'Под этот ритм я могу вести катер в тумане. Один такт до буйкА, два до дома.',
      },
    }),
  },
  {
    id: 'meet-sol-friend',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'A joke between old friends. Dry, with a knowing smile.',
    }),
    ru: 'Секстант на месте. Спорим на завтрак, кто раньше найдёт Венеру?',
    de: 'Der Sextant liegt bereit. Wetten wir ums Frühstück, wer die Venus zuerst findet?',
    en: 'Sextant’s ready. First one to spot Venus gets breakfast?',
  },
  {
    id: 'meet-sol-hurt-a',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'Disappointed. Speak quietly, do not shout.',
    }),
    ru: 'В лоции теперь есть их буксир. А они так и не узнали, как меня зовут.',
    de: 'Der Schlepper steht jetzt in der Karte. Aber meinen Namen kennen sie immer noch nicht.',
    en: 'The tug’s on the charts. They still don’t know my name.',
  },
  {
    id: 'meet-sol-hurt-b',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'Hurt and surprised. Quietly.',
    }),
    ru: 'Моё имя они запомнят. А кто предупредит ночную смену о буксире?',
    de: 'Meinen Namen kennen sie jetzt. Wer warnt die Nachtwache vor dem Schlepper?',
    en: 'They’ll remember my name. Who’s going to warn the night watch about the tug?',
  },
  {
    id: 'meet-sol-peace',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'Speak softly in relief after a reconciliation.',
    }),
    ru: 'Они назвали моё имя в начале вахты. И время. Я записала оба.',
    de: 'Sie haben zu Wachbeginn meinen Namen gerufen. Und die Uhrzeit. Hab beides notiert.',
    en: 'They called my name at the start of the watch. And the time. I logged both.',
  },
  {
    id: 'meet-sol-tape',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'Offer to make music together with a friend. Conversational, a hint of a smile.',
    }),
    ru: 'Давай запишем, как мигает маяк. Или включим твою кассету?',
    de: 'Spielen wir den Takt des Leuchtfeuers ein? Oder hören wir deine Kassette?',
    en: 'Let’s play the rhythm of the lighthouse. Or should we put your tape on?',
  },
  {
    id: 'meet-sol-call',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'A navigator describing a little wonder at the clinic, tender and amused.',
    }),
    ru: 'У банки теперь дежурит кот. Лапой тронет, и вся палата синяя.',
    de: 'Jetzt sitzt ein Kater Wache vorm Glas. Ein Stups mit der Pfote und das ganze Krankenzimmer leuchtet blau.',
    en: 'A cat stands guard over the jar now. One tap of his paw and the whole ward lights up blue.',
  },
  {
    id: 'meet-grom-place',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'Tired after a long day, a quiet playful invitation.',
    }),
    ru: 'Ни крошки с рассвета. За горячий суп отдам запасную челюсть.',
    de: 'Seit heute früh nichts gegessen. Für heiße Suppe gebe ich meinen Ersatzkiefer her.',
    en: 'Nothing to eat since dawn. I’d trade my spare jaw for a hot soup.',
  },
  {
    id: 'meet-grom-ask',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'Reveal something personal and wait to hear their answer.',
    }),
    ru: 'Руки дрожат с тех пор, как я закрыл шлюз.',
    de: 'Meine Hände zittern, seit ich die Schleuse geschlossen habe.',
    en: 'My hands have shaken ever since I sealed the lock.',
  },
  {
    id: 'meet-grom-close',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'Quiet confidence. Smile at your partner beside you.',
    }),
    ru: 'Странно. Впервые за три года я смог продеть нитку в иголку. Зашью твою куртку?',
    de: 'Zum ersten Mal seit drei Jahren konnte ich Garn einfädeln. Soll ich deine Jacke flicken?',
    en: 'First time in three years I could thread a needle. Can I mend your jacket?',
  },
  {
    id: 'meet-grom-instead',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'Gentle disagreement. Suggest a different place.',
    }),
    ru: 'Согласен, красиво. Теперь скажи, где здесь кормят. Я готов съесть даже меню.',
    de: 'Schön hier. Und wo gibt’s Essen? Ich würde sogar die Karte verputzen.',
    en: 'Lovely view. Where’s the food? At this point I’d eat the menu.',
  },
  {
    id: 'meet-grom-pause',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'A private story in response to an insensitive remark. Gently pensive.',
    }),
    ru: 'Вот так? За спиной? В первый месяц я даже спал в рабочих рукавицах.',
    de: 'So? Hinterm Rücken? Den ersten Monat habe ich sogar in Arbeitshandschuhen geschlafen.',
    en: 'Like this? Behind my back? I spent the first month sleeping in work gloves.',
  },
  {
    id: 'meet-grom-share',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'A small memory to share with a friend. Quietly excited.',
    }),
    ru: 'Теперь я шью под музыку. Гляди, на каждом припеве стежки ровнее.',
    de: 'Jetzt nähe ich zu Musik. Sieh mal, bei jedem Refrain werden die Stiche gerader.',
    en: 'I sew to music now. See how the stitches get straighter at every chorus?',
    ...(forRecording && {
      spoken: {
        ru: 'Теперь я шью под музыку. Гляди, с каждым припевом стежки ровнее.',
      },
    }),
  },
  {
    id: 'meet-grom-friend',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'A joke between old friends. Dry, with a knowing smile.',
    }),
    ru: 'Проверим новый карман? Я сложил туда полгаража и потерял десятку. Ключ, конечно.',
    de: 'Testen wir die Tasche? Da passt die halbe Werkstatt rein. Jetzt fehlt mir der Zehnerschlüssel.',
    en: 'Test that new pocket? I got half the garage in there. Now I can’t find my ten-millimetre spanner.',
  },
  {
    id: 'meet-grom-hurt-a',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'Disappointed. Speak quietly, do not shout.',
    }),
    ru: 'Время исправили, а у меня в кармане всё ещё четыре ровно.',
    de: 'Im Logbuch stimmt die Zeit. In meiner Tasche ist es immer noch Punkt vier.',
    en: 'Logbook’s right now. It’s still four on the dot in my pocket.',
  },
  {
    id: 'meet-grom-hurt-b',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'Hurt and surprised. Quietly.',
    }),
    ru: 'Часы пошли. А в журнале по-прежнему ни слова о тех, кто стучал.',
    de: 'Die Uhr läuft. Im Logbuch fehlt immer noch jedes Wort über das Klopfen.',
    en: 'Watch runs fine. Still not a word about the people who knocked.',
  },
  {
    id: 'meet-grom-peace',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'Speak softly in relief after a reconciliation.',
    }),
    ru: 'Вот, тиканье и стук. Два разных звука. Я три года их путал.',
    de: 'Da, das Ticken und das Klopfen. Zwei Geräusche. Drei Jahre lang hab ich sie verwechselt.',
    en: 'There. Ticking and knocking. Two different sounds. I confused them for three years.',
  },
  {
    id: 'meet-grom-tape',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'Offer to make music together with a friend. Conversational, a hint of a smile.',
    }),
    ru: 'Видишь шов? Вот бы сыграть этот узор. Или у тебя уже есть кассета?',
    de: 'Siehst du die Naht? Lass uns das Muster spielen. Oder hast du eine Kassette dabei?',
    en: 'See that seam? We could play that pattern. Or have you got a tape already?',
  },
  {
    id: 'meet-grom-call',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'A big man admitting a very small secret. Dry humour, then genuine relief.',
    }),
    ru: 'Я первым зашипел. Думал, выгонят. А за спиной целый океан.',
    de: 'Ich hab als Erster gerauscht. Dachte, die werfen mich raus. Und plötzlich war hinter mir ein ganzer Ozean.',
    en: 'I made the first wave. Thought they’d throw me out. Then I heard a whole ocean behind me.',
  },
  {
    id: 'meet-nika-place',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Tired after a long day, a quiet playful invitation.',
    }),
    ru: 'Однажды я поставила пластинку задом наперёд. Танцпол взорвался. Ещё раз?',
    de: 'Einmal lief die Platte rückwärts. Die Tanzfläche tobte. Noch mal?',
    en: 'I played a record backwards once. The dance floor went wild. Again?',
  },
  {
    id: 'meet-nika-ask',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Reveal something personal and wait to hear their answer.',
    }),
    ru: 'Если мой голос пропадёт, как ты меня найдёшь?',
    de: 'Wenn meine Stimme verstummt, wie findest du mich?',
    en: 'If I lose my voice, how will you find me?',
  },
  {
    id: 'meet-nika-close',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Quiet confidence. Smile at your partner beside you.',
    }),
    ru: 'Тук. Тук. Тук. Значит, чай. А если постучишь в четвёртый раз, я попрошу поцелуй.',
    de: 'Klopf. Klopf. Klopf. Das heißt Tee. Klopfst du noch einmal, bitte ich um einen Kuss.',
    en: 'Tap. Tap. Tap. That means tea. One more tap and I’ll ask for a kiss.',
  },
  {
    id: 'meet-nika-instead',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Gentle disagreement. Suggest a different place.',
    }),
    ru: 'Хочу, чтобы под ногами дрожало. И чтобы за пультом сегодня стоял кто-нибудь другой.',
    de: 'Ich will den Boden beben spüren. Heute steht jemand anders am Pult.',
    en: 'I want to feel the floor shake. And I want somebody else on the decks tonight.',
  },
  {
    id: 'meet-nika-pause',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A private story in response to an insensitive remark. Gently pensive.',
    }),
    ru: 'А если запись начнёт говорить за меня? На ней я всегда в хорошем настроении.',
    de: 'Was, wenn die Aufnahme für mich spricht? Auf Band habe ich immer gute Laune.',
    en: 'What if that recording starts speaking for me? I’m always in a good mood on tape.',
  },
  {
    id: 'meet-nika-share',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A small memory to share with a friend. Quietly excited.',
    }),
    ru: 'Слышишь, как мой чайник попал в ноту? Придётся взять его в группу.',
    de: 'Hörst du, wie mein Teekessel den Ton trifft? Den müssen wir in die Band aufnehmen.',
    en: 'Hear my kettle hit that note? We’ll have to let it join the band.',
  },
  {
    id: 'meet-nika-friend',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A joke between old friends. Dry, with a knowing smile.',
    }),
    ru: 'По четвергам эфир твой. А я буду звонить из кухни и просить одну и ту же пластинку.',
    de: 'Donnerstags gehört die Sendung dir. Ich rufe aus der Küche an und wünsche mir immer dieselbe Platte.',
    en: 'Thursdays are yours. I’ll call in from my kitchen and request the same song every week.',
  },
  {
    id: 'meet-nika-hurt-a',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Disappointed. Speak quietly, do not shout.',
    }),
    ru: 'Я просила прикрыть микрофон. Соседи теперь знают, как у меня дрожит голос.',
    de: 'Du wolltest das Mikro zuhalten. Jetzt weiß das ganze Haus, wie meine Stimme zittert.',
    en: 'You promised to cover the mic. Now the whole block knows how my voice shakes.',
  },
  {
    id: 'meet-nika-hurt-b',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Hurt and surprised. Quietly.',
    }),
    ru: 'Ты слышишь, как за окном поют? Я обещала им эфир. Как мне теперь туда выйти?',
    de: 'Hörst du sie draußen singen? Ich hab ihnen Sendezeit versprochen. Wie soll ich ihnen jetzt begegnen?',
    en: 'Hear them singing outside? I promised them airtime. How do I go out there now?',
  },
  {
    id: 'meet-nika-peace',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Speak softly in relief after a reconciliation.',
    }),
    ru: 'Открываю окно. Микрофон пока под твоей ладонью. Я кивну, когда можно.',
    de: 'Ich öffne das Fenster. Lass die Hand noch auf dem Mikro. Ich nicke dir zu.',
    en: 'Opening the window. Keep your hand over the mic for now. I’ll nod when I’m ready.',
  },
  {
    id: 'meet-nika-tape',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Offer to make music together with a friend. Conversational, a hint of a smile.',
    }),
    ru: 'Три удара, потом тишина. Запишем? Или у тебя своя кассета?',
    de: 'Drei Schläge, dann Stille. Nehmen wir das auf? Oder hast du was dabei?',
    en: 'Three beats, then silence. Shall we record it? Or did you bring a tape?',
  },
  {
    id: 'meet-nika-call',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A radio host confiding in a friend off the air. A warm, almost conspiratorial smile.',
    }),
    ru: 'Записала ту каплю. Вчера поставила её в эфир и впервые выпила чай горячим.',
    de: 'Ich hab den Tropfen aufgenommen. Gestern lief er im Radio und mein Tee war zum ersten Mal noch heiß.',
    en: 'I recorded that drip. Played it on air yesterday. First hot cup of tea I’ve had in years.',
  },
  {
    id: 'meet-vega-incoming',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'A racer teasing herself on the radio at speed. Warm and light.',
    }),
    ru: 'Этот звон на разгоне — ключи в кармане. Кира зовёт меня бубном на колёсах.',
    de: 'Das Klingeln beim Gasgeben sind meine Schlüssel. Kira nennt mich ein Tamburin auf Rädern.',
    en: 'That jingle when I hit the throttle? Keys in my pocket. Kira calls me a tambourine on wheels.',
    ...(forRecording && {
      spoken: {
        ru: 'Этот звон на разгоне — ключи в кармане. Кира зовёт меня бУбном на колёсах.',
      },
    }),
  },
  {
    id: 'meet-ruslan-incoming',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'A bus driver remembering a night shift. Surprised, then softly amused.',
    }),
    ru: 'Из цеха мне принесли ложку. Стёрлась до дырки. А я всё думал, кто по ночам стучит.',
    de: 'Ein Löffel aus dem Werk. Ein Loch drin vom Klopfen. Jetzt weiß ich, wer das nachts war.',
    en: 'They brought me a spoon from the works. Wore a hole clean through it. So that’s who I heard at night.',
    ...(forRecording && {
      spoken: {
        ru: 'Рабочие принесли мне из цеха ложку. Стёрлась до дырки. А я всё думал, кто по ночам стучит.',
      },
    }),
  },
  {
    id: 'meet-kira-incoming',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'A courier telling a joke over the radio. A small beat before the punchline.',
    }),
    ru: 'На первой точке спросили, почему в супе поворот налево. По морковке поняли.',
    de: 'Beim ersten Stopp hat jemand die Linkskurve in der Suppe bemerkt. Die Möhren haben uns verraten.',
    en: 'First stop, they could tell we took a hard left. The carrots gave us away.',
  },
  {
    id: 'meet-sol-incoming',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'A navigator describing an unexpected light in a dark clinic. A note of wonder.',
    }),
    ru: 'В клинике нет электричества. Синий огонёк в окне — это банка с планктоном.',
    de: 'Die Klinik hat keinen Strom. Das blaue Licht im Fenster kommt von einem Glas Plankton.',
    en: 'No power at the clinic. That blue glow in the window is a jar of plankton.',
  },
  {
    id: 'meet-grom-incoming',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'A welder telling a cinema story with a smile. End with a soft wave sound.',
    }),
    ru: 'В кино вчера море забыло свою реплику. Зал хором подсказал. Ш-ш-ш.',
    de: 'Gestern im Kino hat das Meer seinen Text vergessen. Der ganze Saal hat geholfen. Schschsch.',
    en: 'At the cinema yesterday the sea forgot its line. The whole audience whispered it. Shhh.',
    ...(forRecording && {
      spoken: {
        de: 'Gestern im Kino hat das Meer seinen Text vergessen. Der ganze Saal hat geholfen. Schhhh!',
      },
    }),
  },
  {
    id: 'meet-nika-incoming',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A radio host discovering a new sound. Listening intently.',
    }),
    ru: 'В переулке за кафе капает вода. Три коротких, пауза. Прибавлю громкость.',
    de: 'In der Gasse hinterm Imbiss tropft es. Dreimal kurz, dann Pause. Ich dreh lauter.',
    en: 'Water dripping in the alley behind the diner. Three quick taps, a pause. Turning it up.',
  },
  {
    id: 'meet-vega-stay',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Gently smile. A small gesture has made you feel seen.',
    }),
    ru: 'Гляди, вон там, в зеркале. Мама ему тоже улыбалась.',
    de: 'Da, im Spiegel. Siehst du? Mama hat zurückgelächelt.',
    en: 'Look, in the mirror. Mum was smiling right back at him.',
  },
  {
    id: 'meet-ruslan-stay',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Gently smile. A small gesture has made you feel seen.',
    }),
    ru: 'А я ему даже спасибо не сказал. Завтра сам заварю.',
    de: 'Ich hab mich nie bedankt. Morgen koche ich ihm Tee.',
    en: 'I never even thanked him. I’ll make the tea tomorrow.',
  },
  {
    id: 'meet-kira-stay',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Gently smile. A small gesture has made you feel seen.',
    }),
    ru: 'Видишь две кляксы? А если вот так сложить, получается бабочка.',
    de: 'Zwei Kleckse, siehst du? Einmal falten und schon hast du einen Schmetterling.',
    en: 'See those two ink spots? Fold it like this and you get a butterfly.',
  },
  {
    id: 'meet-sol-stay',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'Gently smile. A small gesture has made you feel seen.',
    }),
    ru: 'Держи за второй край. Вот теперь стрелка смотрит на нас.',
    de: 'Halt die andere Seite fest. Jetzt zeigt die Nadel auf uns.',
    en: 'Hold the other side. There. The needle’s pointing at us.',
  },
  {
    id: 'meet-grom-stay',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'Gently smile. A small gesture has made you feel seen.',
    }),
    ru: 'У тебя тоже шрамы. Покажешь потом, откуда этот?',
    de: 'Du hast auch Narben. Erzählst du mir mal, woher die hier kommt?',
    en: 'You’ve got scars too. Will you tell me about that one sometime?',
  },
  {
    id: 'meet-nika-stay',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Gently smile. A small gesture has made you feel seen.',
    }),
    ru: 'Вот так хорошо. Слышишь, как я дышу? Это точно я.',
    de: 'So ist es gut. Hörst du meinen Atem? Das bin wirklich ich.',
    en: 'That’s better. Hear me breathing? That really is me.',
  },
  {
    id: 'meet-vega-remember',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Recognise an old friend. Reassuring and gentle.',
    }),
    ru: 'Я помню, как мы смеялись над штрафами. После этого в гараже стало легче дышать.',
    de: 'Ich weiß noch, wie wir über die Strafzettel gelacht haben. Danach bekam ich in der Werkstatt wieder Luft.',
    en: 'Remember how we laughed over the tickets? After that I could breathe in the garage again.',
  },
  {
    id: 'meet-vega-seat',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Speak in confidence to a friend across the table. Intimate, fluent, a little worried.',
    }),
    ru: 'У папы была привычка на старте называть моё имя. На старой ленте он говорит «Ве…», и тут мотор всё съедает. У меня завтра первая гонка без него.',
    de: 'Beim Start sagte Papa immer meinen Namen. Auf dem alten Band sagt er „Ve…“, dann übertönt ihn der Motor. Morgen fahre ich zum ersten Mal ohne ihn.',
    en: 'Dad used to say my name at the start. On the old tape he goes “Ve…” and the engine eats the rest. Tomorrow’s my first race without him.',
  },
  {
    id: 'meet-ruslan-remember',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Recognise an old friend. Reassuring and gentle.',
    }),
    ru: 'Тот человек с чаем ещё ездит. Теперь всегда оставляю ему переднее.',
    de: 'Der Mann mit dem Tee fährt noch mit. Vorn ist sein Platz.',
    en: 'The man with the tea still rides with me. I keep the front seat for him.',
    ...(forRecording && {
      spoken: {
        ru: 'Тот человек с чаем всё ещё ездит. Теперь всегда оставляю ему переднее место.',
      },
    }),
  },
  {
    id: 'meet-ruslan-seat',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Speak in confidence to a friend across the table. Intimate, fluent, a little worried.',
    }),
    ru: 'Сорок две фамилии. Сорок три билета. Долго думал, кто лишний. Видишь дырочку в этом? Она в форме сердца. Только у меня такой компостер.',
    de: '42 Namen. 43 Tickets. Eines zu viel. Siehst du das herzförmige Loch? Nur mein Entwerter macht das.',
    en: 'Forty-two names. Forty-three tickets. One too many. See this little heart-shaped hole? Mine’s the only punch that does that.',
    ...(forRecording && {
      spoken: {
        de: 'zweiundvierzig Namen. dreiundvierzig Tickets. Eines zu viel. Siehst du das herzförmige Loch? Nur mein Entwerter macht das.',
      },
    }),
  },
  {
    id: 'meet-kira-remember',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Recognise an old friend. Reassuring and gentle.',
    }),
    ru: 'Эту копирку я всё ещё таскаю под подкладкой. Смотри, весь бок синий.',
    de: 'Das Blaupapier steckt immer noch im Futter. Meine ganze Seite ist blau.',
    en: 'That carbon paper’s still sewn in my lining. Look, my whole side’s blue.',
  },
  {
    id: 'meet-kira-seat',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'Speak in confidence to a friend across the table. Intimate, fluent, a little worried.',
    }),
    ru: 'Сегодня пришёл ответ на моё письмо. Моим почерком, только буквы пляшут в другую сторону. Дата завтрашняя. Я очень хочу на этот танец и очень боюсь идти.',
    de: 'Heute kam eine Antwort in meiner Handschrift. Nur tanzen die Buchstaben andersherum. Datum von morgen. Ich will so sehr zu diesem Tanz und habe furchtbar Angst.',
    en: 'I got a reply in my own handwriting. Except the letters dance the other way. Tomorrow’s date. I want to go to this dance so much it scares me.',
  },
  {
    id: 'meet-sol-remember',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'Recognise an old friend. Reassuring and gentle.',
    }),
    ru: 'Помнишь тот разговор о доме? Теперь мне любопытно, где у нас с тобой дом.',
    de: 'Damals wolltest du mit mir heim. Jetzt wüsste ich gern, wo wir beide zu Hause sind.',
    en: 'You asked me to come home. I’ve been wondering where home is for us.',
    ...(forRecording && {
      spoken: {
        ru: 'Помнишь наш разговор о доме? Теперь мне любопытно, где у нас с тобой дом.',
      },
    }),
  },
  {
    id: 'meet-sol-seat',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'Speak in confidence to a friend across the table. Intimate, fluent, a little worried.',
    }),
    ru: 'Уже месяц веду корабли по огню на востоке. Вчера огонь моргнул. Трижды. А потом спросил, как меня зовут.',
    de: 'Seit einem Monat lotse ich Schiffe nach dem Licht im Osten. Gestern hat es dreimal geblinkt. Und mich nach meinem Namen gefragt.',
    en: 'For a month I’ve steered ships by the light in the east. Yesterday it blinked. Three times. Then it asked my name.',
  },
  {
    id: 'meet-grom-remember',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'Recognise an old friend. Reassuring and gentle.',
    }),
    ru: 'Сегодня пришёл с голыми руками. Пришлось три раза возвращаться и оставлять перчатки дома.',
    de: 'Heute ohne Handschuhe. Dreimal bin ich umgekehrt, um sie wieder zu Hause zu lassen.',
    en: 'No gloves tonight. Had to walk back three times to leave them at home.',
  },
  {
    id: 'meet-grom-seat',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'Speak in confidence to a friend across the table. Intimate, fluent, a little worried.',
    }),
    ru: 'В журнале написано, что я закрыл шлюз в четыре ровно. А в четыре ровно у меня на руке сломались часы. Вот и вся точность. Хочешь знать, сколько у нас было времени?',
    de: 'Laut Logbuch habe ich die Schleuse um Punkt vier geschlossen. Um Punkt vier blieb meine Uhr stehen. Willst du wissen, wie viel Zeit wir hatten?',
    en: 'The log says I sealed the lock at four sharp. Four sharp is when my watch stopped. Care to find out how much time we really had?',
  },
  {
    id: 'meet-nika-remember',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Recognise an old friend. Reassuring and gentle.',
    }),
    ru: 'На той записи я хохотала, потому что под столом Вера щекотала меня пером.',
    de: 'Auf der Aufnahme lachte ich, weil Vera mich unterm Tisch mit einer Feder kitzelte.',
    en: 'I was laughing on that tape because Vera was under the desk tickling me with a feather.',
  },
  {
    id: 'meet-nika-seat',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Speak in confidence to a friend across the table. Intimate, fluent, a little worried.',
    }),
    ru: 'В моих позывных есть секунда тишины. В прямом эфире я всегда боюсь, что кто-нибудь решит, будто город умер. Сегодня хочу выдержать целых восемь.',
    de: 'In meinem Jingle ist eine Sekunde Stille. Ich fürchte immer, jemand könnte denken, die Stadt sei tot. Heute möchte ich acht Sekunden schaffen.',
    en: 'There’s a second of silence in my jingle. I’m always afraid someone will think the city died. Tonight I want to hold it for eight.',
  },
  {
    id: 'meet-ruslan-ticket',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Smile and share a detail from the night shift.',
    }),
    ru: 'Теперь я знаю, для кого был билет. Но у меня до сих пор рука тянется пересчитать салон. Запишешь со мной одну вещь?',
    de: 'Jetzt weiß ich, für wen der Fahrschein war. Trotzdem zähle ich immer noch alle durch. Nimmst du etwas mit mir auf?',
    en: 'I know who the ticket was for now. I still feel the urge to count everyone on board. Record something with me?',
  },
  {
    id: 'meet-nika-window',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Smile and share a detail from the night shift.',
    }),
    ru: 'Вера заняла нам столик у окна.',
    de: 'Vera hat uns die Plätze am Fenster freigehalten.',
    en: 'Vera saved us the window seats.',
    ...(forRecording && {
      spoken: {
        ru: 'Вера занялА нам столик у окна.',
      },
    }),
  },
  {
    id: 'meet-ruslan-ginger',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Smile and share a detail from the night shift.',
    }),
    ru: 'Рыжий опять спит у меня на плече. Гром починил ему камеру.',
    de: 'Der Kater schläft wieder auf meiner Schulter. Grom hat seine Kamera repariert.',
    en: 'Ginger’s asleep on my shoulder again. Grom fixed his camera.',
  },
  {
    id: 'meet-nika-saved',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Short confirmation over the radio. Soft and clear.',
    }),
    ru: 'Кассета записана.',
    de: 'Kassette aufgenommen.',
    en: 'Tape recorded.',
  },
  {
    id: 'dock-start',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Quickly, over an engine. Warm request from a friend.',
    }),
    ru: 'На причале остался мамин голос. Зажги по антенне в каждом районе.',
    de: 'Am Kai ist Mamas Stimme hängen geblieben. Aktiviere in jedem Viertel eine Antenne.',
    en: 'Mum’s voice is still out on the docks. Light up an antenna in each district.',
  },
  {
    id: 'dock-launch',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'A friendly racing coach. Energetic, clear and concise.',
    }),
    ru: 'Жми прыжок на светлой полосе. Уже в воздухе нажми вверх.',
    de: 'Spring auf dem hellen Streifen ab. Drück in der Luft nach oben.',
    en: 'Jump on the bright strip. Tap up once you’re in the air.',
  },
  {
    id: 'dock-tuck',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'A friendly racing coach. Energetic but not shouting.',
    }),
    ru: 'Под дроном пригнись и дай нитро. Так тоже поймаешь сигнал.',
    de: 'Unter der Drohne ducken und Nitro geben. So kriegst du das Signal auch.',
    en: 'Duck and boost under a drone. That picks up the signal too.',
  },
  {
    id: 'dock-safe',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Reassure a friend after a crash.',
    }),
    ru: 'Если стрелка погасла, поздно крутиться. Просто приземляйся.',
    de: 'Pfeil aus? Zu spät für einen Salto. Lande einfach.',
    en: 'Arrow gone dark? Too late to flip. Just land it.',
  },
  {
    id: 'dock-first',
    speaker: 'mother',
    ...(forRecording && {
      direction: 'On a city bus announcement. Calm, professional. A moment of static cuts in.',
    }),
    ru: 'Осторожно…',
    de: 'Vorsicht…',
    en: 'Please stand…',
  },
  {
    id: 'dock-second',
    speaker: 'mother',
    ...(forRecording && {
      direction: 'Professional and clear. The second part of a city bus announcement.',
    }),
    ru: 'Двери закрываются.',
    de: 'Die Türen schließen.',
    en: '…clear of the doors.',
  },
  {
    id: 'dock-third',
    speaker: 'mother',
    ...(forRecording && {
      direction: 'Speaking off mic at the end of the recording. Warm and intimate.',
    }),
    ru: 'Сынок?',
    de: 'Mein Junge?',
    en: 'Sweetheart?',
  },
  {
    id: 'dock-complete',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Stunned as the voice of his mother comes through.',
    }),
    ru: 'Так вот что было в конце. Пойдём к семёрке, я нашёл магнитофон.',
    de: 'Das war also am Ende drauf. Komm zur Sieben. Ich hab einen Kassettenrekorder gefunden.',
    en: 'So that’s what was on the end. Meet me at the seven. I found a tape deck.',
  },
  {
    id: 'dock-part',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'A word of encouragement to a tired rider.',
    }),
    ru: 'Кусочек есть. На следующем заезде начни с тёмных окон.',
    de: 'Ein Stück haben wir. Versuch bei der nächsten Fahrt die dunklen Fenster.',
    en: 'We got a piece of it. Go for the dark windows on your next run.',
  },
  {
    id: 'dock-way',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'A discreet invitation.',
    }),
    ru: 'Я на месте водителя. Ищи семёрку у студии.',
    de: 'Ich bin vorn beim Fahrersitz. Die Sieben steht beim Studio.',
    en: 'I’m up by the driver’s seat. Look for the seven by the studio.',
  },
  {
    id: 'dock-deck',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Reminisce about your mother, with a little smile.',
    }),
    ru: 'Мама записала объявление за один дубль. А потом забыла выключить микрофон.',
    de: 'Mama brauchte für die Ansage nur einen Versuch. Dann hat sie das Mikro angelassen.',
    en: 'Mum got the announcement in one take. Then she left the mic on.',
  },
  {
    id: 'dock-bell',
    speaker: 'mother',
    ...(forRecording && {
      direction: 'Professional, calm, a familiar bus announcement.',
    }),
    ru: 'Осторожно, двери закрываются.',
    de: 'Vorsicht, die Türen schließen.',
    en: 'Please stand clear of the doors.',
  },
  {
    id: 'dock-late',
    speaker: 'mother',
    ...(forRecording && {
      direction: 'The studio mic is still on. An affectionate mother smiling, checking on her adult son.',
    }),
    ru: 'Сынок, ты хоть поел? У меня тут ещё два пирожка.',
    de: 'Mein Junge, hast du schon gegessen? Ich hab noch zwei Teigtaschen hier.',
    en: 'Sweetheart, have you eaten? I’ve still got two pies here.',
  },
  {
    id: 'dock-ask',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'A little laugh. The lost tape is a precious memory.',
    }),
    ru: 'Каждый раз, когда я закрываю двери, я ей отвечаю. Оставим так?',
    de: 'Jedes Mal, wenn ich die Türen schließe, antworte ich ihr. Lassen wir’s so?',
    en: 'I answer her every time I close the doors. Shall we leave it in?',
  },
  {
    id: 'dock-all',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Delighted and amused.',
    }),
    ru: 'Теперь у каждой двери будут вспоминать про обед.',
    de: 'Jetzt denken alle an jeder Tür ans Mittagessen.',
    en: 'Now everyone at the doors will be thinking about lunch.',
  },
  {
    id: 'dock-mine',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Thankful and very soft.',
    }),
    ru: 'Тогда до щелчка в салон. А остальное мне. Спасибо.',
    de: 'Bis zum Klick für die Fahrgäste. Der Rest ist für mich. Danke.',
    en: 'Up to the click for the passengers. The rest is mine. Thank you.',
  },
  {
    id: 'dock-room',
    speaker: 'mother',
    ...(forRecording && {
      direction: 'Warm announcement followed by an intimate, unguarded conversation. A smile on the last words.',
    }),
    ru: 'Осторожно, двери закрываются. Сынок, ты хоть поел?',
    de: 'Vorsicht, die Türen schließen. Mein Junge, hast du schon gegessen?',
    en: 'Please stand clear of the doors. Sweetheart, have you eaten?',
  },
  {
    id: 'dock-again',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Reassure an old friend and smile.',
    }),
    ru: 'Чистый сигнал. У семёрки можно послушать ещё раз.',
    de: 'Ganz klarer Empfang. An der Sieben kannst du es noch mal hören.',
    en: 'Loud and clear. You can play it again at the seven.',
  },
  {
    id: 'dock-finish',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'A driver encouraging a tired friend at a race.',
    }),
    ru: 'Главное, довези запись до финиша. Место неважно.',
    de: 'Bring das Band bis ins Ziel. Der Platz ist egal.',
    en: 'Just get the tape across the finish line. Any place will do.',
  },
  {
    id: 'dock-call',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'Speaking with quiet pride about your mother. A gentle smile.',
    }),
    ru: 'Помнишь голос «Осторожно, двери закрываются»? Это мама. С первого раза записали.',
    de: 'Die Stimme von „Vorsicht, die Türen schließen“ kennst du, oder? Meine Mutter. Gleich beim ersten Versuch.',
    en: 'Remember the voice that said “Please stand clear of the doors”? My mum. Got it in one take.',
  },
  {
    id: 'fm-how',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Clear and patient. Stress the number and the last phrase.',
    }),
    ru: 'На улице настрой радио на 89,2. Повернись в сторону сигнала и замри для замера. Второй замер сделай в двенадцати метрах сбоку.',
    de: 'Stell draußen 89,2 ein. Dreh dich zum Signal und bleib für die Peilung stehen. Peile noch einmal zwölf Meter weiter seitlich.',
    en: 'Outside, tune to 89.2. Turn toward the signal and stand still to take a bearing. Move twelve metres sideways and take a second reading.',
    ...(forRecording && {
      spoken: {
        ru: 'На улице настрой радио на восемьдесят девять и два. Повернись в сторону сигнала и замри для замЕра. Второй замЕр сделай в двенадцати метрах сбоку.',
        de: 'Stell draußen neunundachtzig Komma zwei ein. Dreh dich zum Signal und bleib für die Peilung stehen. Peile noch einmal zwölf Meter weiter seitlich.',
        en: 'Outside, tune to eighty-nine point two. Turn toward the signal and stand still to take a bearing. Move twelve metres sideways and take a second reading.',
      },
    }),
  },
  {
    id: 'fm-turn',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'Quiet, curious.',
    }),
    ru: 'Снова звонили с той остановки. На третьем стуке связь оборвалась. Давай перевернём кассету.',
    de: 'Wieder ein Anruf von der Haltestelle. Beim dritten Klopfen brach die Verbindung ab. Drehen wir die Kassette um.',
    en: 'Another call from that bus stop. The line went dead on the third knock. Let’s turn the tape over.',
  },
  {
    id: 'fm-rescue',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A calm presenter explaining how to get the radio on the air. Warm, steady pace.',
    }),
    ru: 'Нужны люди, чтобы запустить генератор студии. Выведи любые две группы из трёх. Укрытия в цехе, кинотеатре и доке.',
    de: 'Wir brauchen Hilfe am Studiogenerator. Bring zwei der drei Gruppen in Sicherheit. Die Schutzräume sind im Werk, im Kino und am Dock.',
    en: 'We need help running the studio generator. Get any two groups to safety. The shelters are at the works, the cinema and the dock.',
    ...(forRecording && {
      spoken: {
        ru: 'Нам нужны люди для запуска генератора в студии. Выведи любые две группы из трёх. Люди ждут в цеху, в кинотеатре и в доке.',
      },
    }),
  },
  {
    id: 'mouse-look',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A short, neutral confirmation.',
    }),
    ru: 'Обзор мышью.',
    de: 'Mausblick.',
    en: 'Mouse look.',
  },
  {
    id: 'mouse-cursor',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A short, neutral confirmation.',
    }),
    ru: 'Курсор включён.',
    de: 'Mauszeiger an.',
    en: 'Cursor on.',
  },
  {
    id: 'fm-call-0',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'В последнем вагоне всегда скрипела дверь. Как же мне не хватает этого звука.',
    de: 'Im letzten Wagen quietschte immer eine Tür. Wie mir das fehlt.',
    en: 'One door in the last carriage always squeaked. I miss that squeak.',
  },
  {
    id: 'fm-call-1',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'В вагоне забыли один ботинок. Хозяин уже дал объявление. Ищет второй.',
    de: 'Im Zug lag ein einzelner Schuh. Sein Besitzer hat eine Anzeige aufgegeben. Er sucht den anderen.',
    en: 'One shoe left on the train. Its owner put up a notice. He’s looking for the other one.',
  },
  {
    id: 'fm-call-2',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'Вода ушла. На стене чёрточки с датами. Кто-то тут мерил, как растут дети.',
    de: 'Das Wasser ist weg. An der Wand sind Striche mit Datum. Hier hat jemand die Kinder gemessen.',
    en: 'Water’s gone. Little pencil marks on the wall, dates beside them. Somebody’s kids grew up here.',
  },
  {
    id: 'fm-call-3',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'Узнала её почерк на бирке. После моего имени вместо запятой маленький месяц.',
    de: 'Ich erkenne ihre Schrift am Anhänger. Hinter meinem Namen ein kleiner Mond statt eines Kommas.',
    en: 'I know her handwriting on that tag. A little crescent moon after my name, where the comma goes.',
  },
  {
    id: 'fm-call-5',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'Бас под ногами чувствуешь? На верхних танцполах за такое берут деньги.',
    de: 'Spürst du den Bass unter den Füßen? In den Clubs da oben zahlt man dafür.',
    en: 'Feel that bass under your feet? The clubs upstairs charge good money for that.',
  },
  {
    id: 'fm-call-6',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'На схеме метро опять горит точка «Вы здесь». Я уже забыла, как это приятно.',
    de: 'Auf dem Linienplan leuchtet wieder „Sie sind hier“. Hatte vergessen, wie gut sich das anfühlt.',
    en: 'The little “You are here” light on the subway map just came on. Forgot how good that feels.',
  },
  {
    id: 'fm-call-7',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'С маяка звонят. Мать узнала голос сына. Просит передать, что ужин стынет.',
    de: 'Ein Anruf vom Leuchtturm. Eine Mutter hat ihren Sohn erkannt. Ich soll sagen, sein Essen wird kalt.',
    en: 'Call from the lighthouse. A mum recognised her son’s voice. Says to tell him his dinner’s getting cold.',
  },
  {
    id: 'fm-call-8',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'Нарисовал на листе ещё одну звезду. Оставлю место для тех, кто опоздал.',
    de: 'Hab noch einen Stern aufs Blatt gemalt. Ein Platz für die, die zu spät kommen.',
    en: 'Drew one more star on the sheet. Saving a seat for the latecomers.',
  },
  {
    id: 'fm-call-9',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'Три года боялся назвать своё имя. Теперь кричат со всех крыш, чтобы я спел.',
    de: 'Drei Jahre hatte ich Angst, meinen Namen zu sagen. Jetzt rufen sie von den Dächern, ich soll singen.',
    en: 'Spent three years afraid to say my name. Now they’re up on the roofs asking me to sing.',
  },
  {
    id: 'fm-call-10',
    speaker: 'ruslan',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'Ждём тебя. Нашли домино. Чтобы костяшки не стучали, играем на моей куртке.',
    de: 'Wir warten auf dich. Haben ein Dominospiel gefunden. Spielen auf meiner Jacke, dann klappert’s nicht.',
    en: 'We’re waiting. Found a set of dominoes. Playing on my jacket to keep the noise down.',
  },
  {
    id: 'fm-call-11',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'Один патрульный дрон после перезагрузки назвался тостером. Пусть так и живёт.',
    de: 'Eine Streife hat sich nach dem Neustart als Toaster gemeldet. Lass ihr die Freude.',
    en: 'One patrol drone came back online as a toaster. Let it have this.',
    ...(forRecording && {
      spoken: {
        ru: 'После перезагрузки один патрульный дрон назвался тостером. Пусть так и живёт.',
      },
    }),
  },
  {
    id: 'fm-call-15',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'В доке каждое утро застилают пустую койку. Для первого, кто придёт с улицы.',
    de: 'Im Dock machen sie jeden Morgen ein leeres Bett. Für den ersten Menschen, der von draußen kommt.',
    en: 'Every morning they make up an empty bunk at the dock. For the first person in from the street.',
  },
  {
    id: 'fm-call-17',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'Я оставила в окнах клиники две лампы. Узнаёшь наше созвездие?',
    de: 'Zwei Lampen hab ich in den Klinikfenstern angelassen. Erkennst du unser Sternbild?',
    en: 'I left two lamps on in the clinic windows. Recognise our constellation?',
  },
  {
    id: 'fm-call-18',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'Мост поднят. Чайник на том берегу, кружка на этом. Зато сахар есть.',
    de: 'Brücke oben. Der Kessel drüben, die Tasse hier. Immerhin hab ich Zucker.',
    en: 'Bridge is up. Kettle on that side, mug on this one. At least I’ve got sugar.',
  },
  {
    id: 'fm-call-20',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'У старого маяка компас крутится как пластинка. А в наушниках чей-то вдох.',
    de: 'Am alten Leuchtturm dreht sich der Kompass wie eine Schallplatte. Im Kopfhörer holt jemand Luft.',
    en: 'Compass spins like a record by the old lighthouse. Someone just took a breath in my headphones.',
  },
  {
    id: 'fm-call-21',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'На станции «Море» я записала минуту тишины. Теперь на плёнке целый хор.',
    de: 'Am Bahnhof Meer hab ich eine Minute Stille aufgenommen. Jetzt ist ein ganzer Chor auf dem Band.',
    en: 'I recorded a minute of silence at Sea Station. Now there’s a whole choir on the tape.',
    ...(forRecording && {
      spoken: {
        de: 'Am Bahnhof Meer hab ich eine Minute Stille aufgenommen. Jetzt ist ein ganzer Chor auf dem Tonband.',
      },
    }),
  },
  {
    id: 'fm-call-22',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'Доставку приняла. Распишись на салфетке. Обещаешь мне ещё один танец?',
    de: 'Lieferung da. Unterschreib auf der Serviette. Versprichst du mir noch einen Tanz?',
    en: 'Delivery received. Sign the napkin for me. Promise me one more dance?',
    ...(forRecording && {
      spoken: {
        ru: 'Доставку принялА. Распишись на салфетке. Обещаешь мне ещё один танец?',
      },
    }),
  },
  {
    id: 'fm-call-23',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'Мотор молчит, солнце садится. Давай ещё минутку так постоим. Руку дашь?',
    de: 'Der Motor ist aus, die Sonne geht unter. Bleiben wir noch kurz so. Gibst du mir deine Hand?',
    en: 'Engine off, sun going down. Let’s stay like this a little longer. Can I hold your hand?',
  },
  {
    id: 'fm-call-25',
    speaker: 'grom',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'Здесь после дождя ржавчина пахнет вишней. Лизать не советую.',
    de: 'Nach dem Regen riecht der Rost hier nach Kirschen. Ablecken kann ich nicht empfehlen.',
    en: 'After rain the rust here smells like cherries. Wouldn’t recommend licking it.',
  },
  {
    id: 'fm-call-26',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'В ночной эфир заказали три минуты тишины. Ставлю дождь по крыше автобуса.',
    de: 'Jemand wünscht sich drei Minuten Stille im Nachtprogramm. Ich spiele Regen auf dem Busdach.',
    en: 'A request for three minutes of silence on the night show. Here’s rain on a bus roof.',
  },
  {
    id: 'fm-call-27',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'В эфире Ника. Прогноз на вечер — мокро. Спасибо Руслану за звонок из лужи.',
    de: 'Hier ist Nika. Heute Abend wird’s nass. Danke an Ruslan für den Anruf aus der Pfütze.',
    en: 'Nika here. Tonight’s forecast is wet. Thanks to Ruslan for calling in from a puddle.',
    ...(forRecording && {
      spoken: {
        en: 'Nika here. Tonight’s forecast is wet. Thanks to Roos-lahn for calling in from a puddle.',
        de: 'Hier ist Nika. Heute Abend wird’s nass. Danke an Rußlaan für den Anruf aus der Pfütze.',
      },
    }),
  },
  {
    id: 'fm-call-29',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'Слышала перекличку. На севере есть клиника. Дашь ей ток, смогу принять людей прямо там.',
    de: 'Ich hab den Appell gehört. Gib der Klinik im Norden Strom. Ich kann die Leute dort aufnehmen.',
    en: 'I heard roll call. Get power to the clinic up north. I can take people in right there.',
  },
  {
    id: 'fm-friendly-17',
    speaker: 'sol',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'В клинике две лампы горят всю ночь. Соседи свистят снизу, если гаснет одна.',
    de: 'In der Klinik brennen nachts zwei Lampen. Die Nachbarn pfeifen, wenn eine ausgeht.',
    en: 'I leave two lights on at the clinic. The neighbours whistle when one goes out.',
  },
  {
    id: 'fm-friendly-22',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'Доставка на месте. Я подписала салфетку. В рамку, что ли, теперь?',
    de: 'Lieferung da. Ich hab die Serviette unterschrieben. Sollen wir sie rahmen?',
    en: 'Package received. I signed the napkin. Should we get it framed?',
  },
  {
    id: 'fm-friendly-23',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'A close friend over the radio, warm and conversational. Speak naturally, with a quiet smile.',
    }),
    ru: 'Выключила мотор и впервые слышу чаек. Как они там орут без меня!',
    de: 'Motor aus. Zum ersten Mal hör ich die Möwen. Die sind ja lauter als ich!',
    en: 'Engine off. First time I can hear the gulls. They’re louder than I am!',
    ...(forRecording && {
      spoken: {
        ru: 'Выключила мотор и впервые слышу, как кричат чайки. Как же они там орут без меня!',
      },
    }),
  },
  {
    id: 'dock-rail',
    speaker: 'vega',
    ...(forRecording && {
      direction: 'Quick, clear, encouraging instruction from a racing coach.',
    }),
    ru: 'Прыгни с жёлтой полосы. В воздухе держи вправо. На рельсе повторяй стрелки.',
    de: 'Spring am gelben Streifen ab. Halte in der Luft rechts. Folge auf der Schiene den Pfeilen.',
    en: 'Jump from the yellow strip. Hold right in the air. Match the arrows on the rail.',
  },
  {
    id: 'canal-start',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A calm radio host at the start of a race. Brief and precise.',
    }),
    ru: 'Катер сам даёт газ. Войди в тройку!',
    de: 'Das Boot gibt selbst Gas. Fahr unter die ersten drei!',
    en: 'The boat accelerates on its own. Finish in the top three!',
  },
  {
    id: 'fm-bus',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'An experienced courier on the phone, calm and reassuring.',
    }),
    ru: 'Когда поведёшь людей из укрытия, автобус отвлечёт патруль. Номер второй линии ищи в закусочной «Соль».',
    de: 'Wenn du Leute aus dem Schutzraum führst, lenkt der Bus die Patrouille ab. Die Nummer der zweiten Leitung steht auf dem Bon aus dem Salz.',
    en: 'When you lead people out of a shelter, the bus will draw patrols away. The Salt Diner receipt has the number of the second line.',
    ...(forRecording && {
      spoken: {
        de: 'Wenn du Leute aus dem Schutzraum führst, lenkt der Bus die Patrouille ab. Die Nummer der zweiten Leitung steht auf dem Beleg vom Imbiss Salz.',
      },
    }),
  },
  {
    id: 'fm-cell',
    speaker: 'kira',
    ...(forRecording && {
      direction: 'An experienced courier on the phone, clear and helpful.',
    }),
    ru: 'Теперь есть чем запитать мост или клинику. Номер второй линии ищи в закусочной «Соль».',
    de: 'Jetzt hast du Strom für die Brücke oder die Klinik. Die Nummer der zweiten Leitung steht auf dem Bon aus dem Salz.',
    en: 'You can power the bridge or the clinic now. The Salt Diner receipt has the number of the second line.',
    ...(forRecording && {
      spoken: {
        ru: 'Теперь питание можно подать на мост или в клинику. Номер второй линии ищи в закусочной «Соль».',
        de: 'Jetzt hast du Strom für die Brücke oder die Klinik. Die Nummer der zweiten Leitung steht auf dem Beleg vom Imbiss Salz.',
      },
    }),
  },
  {
    id: 'fm-wind',
    speaker: 'nika',
    ...(forRecording && {
      direction: 'A short, clear radio instruction for a glider pilot.',
    }),
    ru: 'Держи вперёд. Лети сквозь кольцо!',
    de: 'Halte vorwärts. Flieg durch den Ring!',
    en: 'Hold forward. Fly through the ring!',
    ...(forRecording && {
      spoken: {
        en: 'Hold forward and fly through the ring!',
      },
    }),
  },
  {
    id: 'fm-power',
    speaker: 'lada',
    ...(forRecording && {
      direction: 'A mechanic, proudly explaining her work in simple terms.',
    }),
    ru: 'Пульт уже готов. Включи питание на месте один раз. Потом сможешь управлять им из студии.',
    de: 'Das Pult ist fertig. Schalte den Strom einmal vor Ort ein. Danach geht das vom Studio aus.',
    en: 'The panel is ready. Switch the power on once in person. After that, you can control it from the studio.',
  },
  {
    id: 'fm-switch',
    speaker: 'lada',
    ...(forRecording && {
      direction: 'An experienced electrician offering help.',
    }),
    ru: 'Хочешь управлять светом в клинике и мостом прямо из студии? Я подключу пульт.',
    de: 'Willst du die Klinik und die Brücke vom Studio aus mit Strom versorgen? Ich schließe das Pult an.',
    en: 'Want to power the clinic and the bridge from the studio? I can wire up the panel.',
    ...(forRecording && {
      spoken: {
        ru: 'Хочешь управлять светом в клинике и мостом прямо из студии? Я подключУ пульт.',
      },
    }),
  },
  {
    id: 'station-cup',
    speaker: 'nika',
    ...(forRecording && {
      direction:
        'Calm, mature radio presenter talking to a close friend. A warm, natural voice, unhurried and precise.',
    }),
    ru: 'Вера зашла с клеем для фарфора. Прямо тут, у микрофона, приклеили ручку. Теперь я узнаю её кружку на ощупь.',
    de: 'Vera kam mit Porzellankleber. Direkt am Mikro haben wir den Henkel angeklebt. Jetzt erkenne ich ihre Tasse mit geschlossenen Augen.',
    en: 'Vera brought porcelain glue. We put the handle back on right by the mic. I can tell which mug is hers with my eyes shut.',
  },
  {
    id: 'station-shore',
    speaker: 'nika',
    ...(forRecording && {
      direction:
        'Calm, mature radio presenter talking to a close friend. A warm, natural voice, unhurried and precise.',
    }),
    ru: 'Над заливом больше не гудит патруль. Сегодня в будке у моря записали, как из песка вылезает краб.',
    de: 'Keine Patrouille brummt mehr über der Bucht. Heute haben sie am Strand eine Krabbe aufgenommen, die sich aus dem Sand gräbt.',
    en: 'No more patrols humming over the bay. Today the booth on the beach picked up a crab digging out of the sand.',
  },
  {
    id: 'station-list',
    speaker: 'nika',
    ...(forRecording && {
      direction:
        'Calm, mature radio presenter talking to a close friend. A warm, natural voice, unhurried and precise.',
    }),
    ru: 'Списки остались у меня под замком. Сквозь шум всё ещё пробивается одна группа. Давай за ними.',
    de: 'Die Listen sind sicher verschlossen. Eine Gruppe höre ich noch durchs Rauschen. Holen wir sie.',
    en: 'The lists are under lock and key. I can still hear one group through the static. Let’s get them out.',
  },
  {
    id: 'station-families',
    speaker: 'nika',
    ...(forRecording && {
      direction:
        'Calm, mature radio presenter talking to a close friend. A warm, natural voice, unhurried and precise.',
    }),
    ru: 'Толпа у автобуса. Столько людей пришло встречать своих, что нам хватит рук и для последней группы.',
    de: 'Am Bus ist ein Gedränge. So viele Angehörige sind gekommen, wir haben genug Hände für die letzte Gruppe.',
    en: 'There’s a crowd round the bus. So many families came to meet people, we’ve got enough hands to help the last group.',
  },
  {
    id: 'station-count',
    speaker: 'nika',
    ...(forRecording && {
      direction:
        'Calm, mature radio presenter talking to a close friend. A warm, natural voice, unhurried and precise.',
    }),
    ru: 'Все сорок два человека уже дома. А голосов сорок три. В храме дождя подскажут, где искать три эха.',
    de: 'Alle zweiundvierzig sind zu Hause. Aber ich zähle eine Stimme mehr. Im Regenschrein findest du Hinweise auf drei Echos.',
    en: 'All forty-two are safe. The meter shows a forty-third voice. The Rain Shrine has clues to three echoes.',
  },
  {
    id: 'station-mix',
    speaker: 'nika',
    ...(forRecording && {
      direction:
        'Calm, mature radio presenter talking to a close friend. A warm, natural voice, unhurried and precise.',
    }),
    ru: 'Старую ленту оставим как есть. На второй соединим эхо со всех трёх дорожек. Слышишь шёпот?',
    de: 'Das erste Band bleibt, wie es ist. Auf dem zweiten mischen wir alle drei Echos. Hörst du das Flüstern?',
    en: 'Leave the first tape as it is. We’ll mix the three echoes on a fresh reel. Can you hear someone whispering?',
    ...(forRecording && {
      spoken: {
        de: 'Das erste Tonband bleibt, wie es ist. Auf dem zweiten mischen wir alle drei Echos. Hörst du das Flüstern?',
      },
    }),
  },
  {
    id: 'station-pause',
    speaker: 'nika',
    ...(forRecording && {
      direction:
        'Calm, mature radio presenter talking to a close friend. A warm, natural voice, unhurried and precise.',
    }),
    ru: 'Вера научила меня слушать паузы. Попробуем оставить одну для тех, кто ждёт на другом берегу?',
    de: 'Vera hat mir beigebracht, den Pausen zuzuhören. Lassen wir eine für die Menschen am anderen Ufer frei?',
    en: 'Vera taught me to listen to silences. Shall we leave one for the people waiting across the bay?',
  },
  {
    id: 'station-microphone',
    speaker: 'nika',
    ...(forRecording && {
      direction:
        'Calm, mature radio presenter talking to a close friend. A warm, natural voice, unhurried and precise.',
    }),
    ru: 'Люди из укрытий запустили генератор. Снова можем выйти в эфир. Кому дадим микрофон?',
    de: 'Die Leute aus den Schutzräumen haben den Generator gestartet. Wir können wieder senden. Wer bekommt das Mikro?',
    en: 'The people you rescued got the generator running. We can go on air again. Who gets the mic?',
  },
  {
    id: 'station-berth',
    speaker: 'nika',
    ...(forRecording && {
      direction:
        'Calm, mature radio presenter talking to a close friend. A warm, natural voice, unhurried and precise.',
    }),
    ru: 'Моя сестра на берегу. Я знаю, каково ждать своих. Для эфира нужна помощь двух групп из укрытий.',
    de: 'Meine Schwester ist an Land. Ich weiß, wie es ist zu warten. Zum Senden brauchen wir die Hilfe von zwei geretteten Gruppen.',
    en: 'My sister made it ashore. I know what waiting feels like. To go on air we need help from two rescue groups.',
  },
  {
    id: 'station-sister',
    speaker: 'nika',
    ...(forRecording && {
      direction:
        'Calm, mature radio presenter talking to a close friend. A warm, natural voice, unhurried and precise.',
    }),
    ru: 'Вера жива. Я всё ещё по привычке набираю её номер. Для эфира нужна помощь двух групп из укрытий.',
    de: 'Vera lebt. Aus Gewohnheit wähle ich immer noch ihre Nummer. Zum Senden brauchen wir die Hilfe von zwei geretteten Gruppen.',
    en: 'Vera’s alive. I still dial her number out of habit. To go on air we need help from two rescue groups.',
  },
  {
    id: 'station-borrowed',
    speaker: 'nika',
    ...(forRecording && {
      direction:
        'Calm, mature radio presenter talking to a close friend. A warm, natural voice, unhurried and precise.',
    }),
    ru: 'В телефоне звучала старая запись. Хочу услышать тех, кого мы спасли. Помоги двум группам, и мы выйдем в эфир.',
    de: 'Im Telefon lief ein altes Band. Jetzt sollen die Menschen selbst sprechen. Rette zwei Gruppen, dann können wir senden.',
    en: 'The phone was playing a recording. I want to hear the survivors themselves. Get two groups to safety so we can go live.',
    ...(forRecording && {
      spoken: {
        de: 'Im Telefon lief ein altes Tonband. Jetzt sollen die Menschen selbst sprechen. Rette zwei Gruppen, dann können wir senden.',
      },
    }),
  },
] as const
export type Part = (typeof scenes)[number]
export type TakeId = Part['id']
export const script = Object.fromEntries(scenes.map((part) => [part.id, part])) as {
  [K in TakeId]: Extract<Part, { id: K }>
}

// Additional banks include complete performances and reusable, independently spoken readings.
export const readings = [
  ...linesConsole,
  ...linesIntercepts,
  ...linesCrossroads,
  ...linesDirections,
  ...linesReceiver,
  ...linesBearing,
  ...linesProbe,
  ...linesHydrophone,
  ...linesReunion,
  ...linesCinema,
  ...linesWindow,
  ...linesKeepsakes,
  ...linesHarbour,
  ...linesUnderground,
  ...linesDrones,
  ...linesAirwaves,
  ...linesFaders,
  ...linesReadouts,
  ...linesNumbers,
  ...linesClock,
  ...linesAlphabet,
  ...linesBooth,
  ...linesAmounts,
  ...linesDialogues,
  ...linesNeighbours,
  ...linesOverheard,
  ...linesRooftops,
  ...linesPhoto,
  ...linesMap,
  ...linesPortTools,
  ...linesLamplight,
  ...linesExpress,
  ...linesCassette,
  ...linesMixer,
  ...linesDojo,
  ...linesChampionship,
  ...linesBriefing,
  ...linesFloodlights,
  ...linesWorkshop,
  ...linesPodium,
  ...linesGinger,
  ...linesFirstAid,
  ...linesTiming,
  ...linesAftershow,
  ...linesSignposts,
] as const
export const takes = [...scenes, ...readings] as const

// One source for display text and recording copy. Return the three unmodified
// captions in the order expected by line(), t() and the radio helpers.
type ReadingId = (typeof readings)[number]['id']
const captions = new Map<ReadingId, readonly [string, string, string]>(
  readings.map(({ id, ru, de, en }) => [id, [ru, de, en]])
)
export function translations(id: ReadingId) {
  return captions.get(id)!
}
