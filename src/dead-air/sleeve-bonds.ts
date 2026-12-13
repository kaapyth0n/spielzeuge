import type { Pressing } from './sleeve'
import { line as l, contacts } from './story'

// The small request on the synth lane is separate from the two field
// recordings in the carriage. Recalling a factory riff never fulfils it.
export const requests = [
  {
    hits: [1, 2, 6, 7],
    cue: l(
      'Два щелчка поворотника. Пауза. Ещё два.',
      'Zweimal blinkt es. Pause. Noch zweimal.',
      'Two clicks of the turn signal. A rest. Two more.'
    ),
  },
  {
    hits: [1, 2, 5],
    cue: l(
      'Два звонка у двери. Потом я отвечаю.',
      'Zweimal klingelt es an der Tür. Dann antworte ich.',
      'Two bells at the doors. Then I answer.'
    ),
  },
  {
    hits: [1, 3, 4, 7],
    cue: l('Шаг, два быстрых, поворот.', 'Schritt, zwei schnelle, Drehung.', 'Step, two quick steps, turn.'),
  },
  {
    hits: [2, 5, 8],
    cue: l(
      'Мой маяк моргает через каждые три шага.',
      'Mein Leuchtfeuer blinkt alle drei Schritte.',
      'My beacon flashes every three steps.'
    ),
  },
  {
    hits: [1, 4, 5, 8],
    cue: l(
      'Два стежка. Поверни ткань. Ещё два.',
      'Zwei Stiche. Stoff drehen. Noch zwei.',
      'Two stitches. Turn the cloth. Two more.'
    ),
  },
  {
    hits: [1, 2, 3],
    cue: l(
      'Три коротких. Остальное оставь тишине.',
      'Dreimal kurz. Den Rest überlassen wir der Stille.',
      'Three quick taps. Leave the rest to silence.'
    ),
  },
]
export const requestedNotes = (id: number) => requests[id].hits.reduce((bits, n) => bits | (1 << (n - 1)), 0)
export function fitsRequest(id: number, pattern: number[]) {
  return pattern[2] === requestedNotes(id)
}

// How an old friend greets us in the studio is distinct from a decision
// to stay together in Car 07. These lines can also play before the first ride.
const shared = [
  l(
    'Нашла запись папиных уроков вождения. В конце он говорит «Молодец». Я эту секунду уже раз сто прокрутила.',
    'Hab Papas Fahrstunden auf Band gefunden. Am Ende sagt er „Gut so“. Die Sekunde hab ich schon hundertmal gehört.',
    'Found a tape of Dad’s driving lessons. At the end he says “Nice work.” I’ve played that second a hundred times.'
  ),
  l(
    'Слушай, как в такт стучат вилки. Можно подумать, весь буфет у нас в оркестре.',
    'Hör mal, wie die Gabeln den Takt halten. Das ganze Bistro spielt mit.',
    'Listen to those forks keeping time. We’ve got the whole diner in the band.'
  ),
  l(
    'Положила кассету в конверт. Впервые знаю адрес наизусть.',
    'Die Kassette steckt im Umschlag. Zum ersten Mal kenne ich die Adresse auswendig.',
    'Tape’s in the envelope. First time I’ve known the address by heart.'
  ),
  l(
    'Под этот ритм я могу вести катер в тумане. Один такт до буя, два до дома.',
    'Mit dem Takt finde ich durch den Nebel. Ein Takt bis zur Boje, zwei bis nach Hause.',
    'I can steer through fog to that beat. One bar to the buoy, two to home.'
  ),
  l(
    'Теперь я шью под музыку. Гляди, на каждом припеве стежки ровнее.',
    'Jetzt nähe ich zu Musik. Sieh mal, bei jedem Refrain werden die Stiche gerader.',
    'I sew to music now. See how the stitches get straighter at every chorus?'
  ),
  l(
    'Слышишь, как мой чайник попал в ноту? Придётся взять его в группу.',
    'Hörst du, wie mein Teekessel den Ton trifft? Den müssen wir in die Band aufnehmen.',
    'Hear my kettle hit that note? We’ll have to let it join the band.'
  ),
]
const friends = [
  l(
    'Сегодня я штурман. Пропустишь заправку — до финиша толкаем вдвоём.',
    'Heute navigiere ich. Verpasst du die Tankstelle, schieben wir beide bis ins Ziel.',
    'I’m navigating. Miss the petrol station and we both push to the finish.'
  ),
  l(
    'Запасной ключ при тебе? Мне впервые за три года дали выходной. С пяти до семи.',
    'Hast du den Ersatzschlüssel? Zum ersten Mal seit drei Jahren hab ich frei. Von fünf bis sieben.',
    'Got that spare key? First break I’ve had in three years. Five to seven.'
  ),
  l(
    'Вчера на рынке кто-то повторил наш шаг. Хочешь узнать, кто? Бери кроссовки.',
    'Gestern hat jemand auf dem Markt unseren Schritt getanzt. Neugierig? Hol die Turnschuhe.',
    'Someone at the market did our secret step yesterday. Curious? Grab your trainers.'
  ),
  l(
    'Секстант на месте. Спорим на завтрак, кто раньше найдёт Венеру?',
    'Der Sextant liegt bereit. Wetten wir ums Frühstück, wer die Venus zuerst findet?',
    'Sextant’s ready. First one to spot Venus gets breakfast?'
  ),
  l(
    'Проверим новый карман? Я сложил туда полгаража и потерял десятку. Ключ, конечно.',
    'Testen wir die Tasche? Da passt die halbe Werkstatt rein. Jetzt fehlt mir der Zehnerschlüssel.',
    'Test that new pocket? I got half the garage in there. Now I can’t find my ten-millimetre spanner.'
  ),
  l(
    'По четвергам эфир твой. А я буду звонить из кухни и просить одну и ту же пластинку.',
    'Donnerstags gehört die Sendung dir. Ich rufe aus der Küche an und wünsche mir immer dieselbe Platte.',
    'Thursdays are yours. I’ll call in from my kitchen and request the same song every week.'
  ),
]
// Indexed by the promise we broke, not by the cut that earned credits.
const hurt = [
  [
    l(
      'Я просила оставить два щелчка на ключах. Как мне теперь выйти к этой трибуне?',
      'Die beiden Klicks sollten an meinen Schlüsselbund. Wie soll ich jetzt vor die Tribüne treten?',
      'Those clicks were for my key ring. How do I face those stands now?'
    ),
    l(
      'А трибуна? Они же сорвали голоса ради меня. И я их даже не услышу.',
      'Und die Tribüne? Die haben sich für mich heiser geschrien. Jetzt höre ich nichts davon.',
      'What about the crowd? They yelled themselves hoarse for me. I won’t hear a thing.'
    ),
  ],
  [
    l(
      'Все звонят. А у окна опять сидеть некому. Я ведь просил всего одну остановку.',
      'Alle klingeln. Der Platz am Fenster bleibt leer. Ich wollte doch nur eine Station mitfahren.',
      'All those bells. The window seat’s still empty. I only wanted one stop as a passenger.'
    ),
    l(
      'Спасибо за чай. Только как я услышу тех, у кого по-прежнему нет звонка?',
      'Danke für den Tee. Aber wie höre ich die Leute, die immer noch keine Klingel haben?',
      'Thanks for the tea. How will I hear the people who still have no bell?'
    ),
  ],
  [
    l(
      'Первый танец мы обещали оставить себе. Зачем теперь его слышно во всех дворах?',
      'Der erste Tanz sollte uns gehören. Warum hört man ihn jetzt in allen Höfen?',
      'The first dance was ours. Why can every courtyard hear it?'
    ),
    l(
      'За дверью вся смена с мандаринами. Мне теперь сказать им, что у нас всего два места?',
      'Draußen wartet die ganze Schicht mit Mandarinen. Soll ich sagen, es gibt nur zwei Plätze?',
      'The whole shift’s outside with tangerines. Do I tell them we only saved two places?'
    ),
  ],
  [
    l(
      'В лоции теперь есть их буксир. А они так и не узнали, как меня зовут.',
      'Der Schlepper steht jetzt in der Karte. Aber meinen Namen kennen sie immer noch nicht.',
      'The tug’s on the charts. They still don’t know my name.'
    ),
    l(
      'Моё имя они запомнят. А кто предупредит ночную смену о буксире?',
      'Meinen Namen kennen sie jetzt. Wer warnt die Nachtwache vor dem Schlepper?',
      'They’ll remember my name. Who’s going to warn the night watch about the tug?'
    ),
  ],
  [
    l(
      'Время исправили, а у меня в кармане всё ещё четыре ровно.',
      'Im Logbuch stimmt die Zeit. In meiner Tasche ist es immer noch Punkt vier.',
      'Logbook’s right now. It’s still four on the dot in my pocket.'
    ),
    l(
      'Часы пошли. А в журнале по-прежнему ни слова о тех, кто стучал.',
      'Die Uhr läuft. Im Logbuch fehlt immer noch jedes Wort über das Klopfen.',
      'Watch runs fine. Still not a word about the people who knocked.'
    ),
  ],
  [
    l(
      'Я просила прикрыть микрофон. Соседи теперь знают, как у меня дрожит голос.',
      'Du wolltest das Mikro zuhalten. Jetzt weiß das ganze Haus, wie meine Stimme zittert.',
      'You promised to cover the mic. Now the whole block knows how my voice shakes.'
    ),
    l(
      'Ты слышишь, как за окном поют? Я обещала им эфир. Как мне теперь туда выйти?',
      'Hörst du sie draußen singen? Ich hab ihnen Sendezeit versprochen. Wie soll ich ihnen jetzt begegnen?',
      'Hear them singing outside? I promised them airtime. How do I go out there now?'
    ),
  ],
]
const mended = [
  l(
    'Теперь слышу и щелчки, и трибуну. Ладно. Дай пять, штурман.',
    'Jetzt höre ich die Klicks und die Tribüne. Schlag ein, wir sind wieder ein Team.',
    'Now I can hear the clicks and the crowd. High five, navigator.'
  ),
  l(
    'Слышу звонок. А можно в этот раз я допью чай, а ты откроешь двери?',
    'Es klingelt. Darf ich diesmal meinen Tee austrinken und du machst die Tür auf?',
    'There’s the bell. Can I finish my tea this time while you get the doors?'
  ),
  l(
    'Подвинули столы. Теперь хватит места даже тем, кто танцует локтями.',
    'Wir haben die Tische verschoben. Jetzt passen sogar die mit den spitzen Ellbogen rein.',
    'Moved the tables. Even the ones who dance with their elbows fit now.'
  ),
  l(
    'Они назвали моё имя в начале вахты. И время. Я записала оба.',
    'Sie haben zu Wachbeginn meinen Namen gerufen. Und die Uhrzeit. Hab beides notiert.',
    'They called my name at the start of the watch. And the time. I logged both.'
  ),
  l(
    'Вот, тиканье и стук. Два разных звука. Я три года их путал.',
    'Da, das Ticken und das Klopfen. Zwei Geräusche. Drei Jahre lang hab ich sie verwechselt.',
    'There. Ticking and knocking. Two different sounds. I confused them for three years.'
  ),
  l(
    'Открываю окно. Микрофон пока под твоей ладонью. Я кивну, когда можно.',
    'Ich öffne das Fenster. Lass die Hand noch auf dem Mikro. Ich nicke dir zu.',
    'Opening the window. Keep your hand over the mic for now. I’ll nod when I’m ready.'
  ),
]
export const repaired = (q: Pressing) => q.trust === 2 && q.cut !== 3 && q.pledge !== q.cut
export const grievance = (id: number, q: Pressing) => hurt[id][q.pledge - 1]
export const peace = (id: number) => mended[id]
export function greeting(id: number, q: Pressing) {
  if (q.trust === 1) return grievance(id, q)
  if (q.heart === 1) return friends[id]
  if (q.heart === 2) return contacts[id][7]
  return repaired(q) ? peace(id) : shared[id]
}
export const duet = [
  l(
    'Если сама нажму «Пуск», готова услышать своё имя даже на стадионе.',
    'Wenn ich selbst auf Start drücke, darf das ganze Stadion meinen Namen hören.',
    'If I get to press play, even the stadium can hear my name.'
  ),
  l(
    'А давай я сегодня пассажиром. Разрешишь позвонить на своей остановке?',
    'Heute fahre ich als Fahrgast mit. Darf ich an meiner Haltestelle klingeln?',
    'I’ll ride as a passenger today. Can I ring the bell at my stop?'
  ),
  l(
    'Первую песню станцуем вдвоём. А потом зови остальных.',
    'Beim ersten Lied tanzen wir zu zweit. Dann hol die anderen.',
    'First song’s just for us. Then invite everyone.'
  ),
  l(
    'Наноси звезду на карту. Имя я ей дам сама.',
    'Trag den Stern ein. Ich gebe ihm den Namen.',
    'Put that star on the chart. I’ll name it myself.'
  ),
  l(
    'Только дай мне самому завести часы, пока ты пишешь.',
    'Lass mich die Uhr selbst aufziehen, während du schreibst.',
    'Let me wind the watch myself while you write.'
  ),
  l(
    'Открой окно. Я сама подниму руку с микрофона, когда буду готова.',
    'Mach das Fenster auf. Ich gebe das Mikro frei, wenn ich bereit bin.',
    'Open the window. I’ll take my hand off the mic when I’m ready.'
  ),
]
export const bondLabel = (q: Pressing) =>
  q.trust === 1
    ? l('Помириться', 'Versöhnen', 'Make up')
    : q.heart === 1
    ? l('Дружба', 'Freundschaft', 'Friendship')
    : q.heart === 2
    ? l('Роман', 'Romanze', 'Romance')
    : q.cut
    ? l('До рассвета', 'Bis morgen', 'Till dawn')
    : q.pledge
    ? l('Обещание', 'Versprechen', 'Promise')
    : undefined
