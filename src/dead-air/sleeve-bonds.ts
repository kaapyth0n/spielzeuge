import { script } from './voice-lines'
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
  script['meet-vega-share'],
  script['meet-ruslan-share'],
  script['meet-kira-share'],
  script['meet-sol-share'],
  script['meet-grom-share'],
  script['meet-nika-share'],
]
const friends = [
  script['meet-vega-friend'],
  script['meet-ruslan-friend'],
  script['meet-kira-friend'],
  script['meet-sol-friend'],
  script['meet-grom-friend'],
  script['meet-nika-friend'],
]
// Indexed by the promise we broke, not by the cut that earned credits.
const hurt = [
  [script['meet-vega-hurt-a'], script['meet-vega-hurt-b']],
  [script['meet-ruslan-hurt-a'], script['meet-ruslan-hurt-b']],
  [script['meet-kira-hurt-a'], script['meet-kira-hurt-b']],
  [script['meet-sol-hurt-a'], script['meet-sol-hurt-b']],
  [script['meet-grom-hurt-a'], script['meet-grom-hurt-b']],
  [script['meet-nika-hurt-a'], script['meet-nika-hurt-b']],
]
const mended = [
  script['meet-vega-peace'],
  script['meet-ruslan-peace'],
  script['meet-kira-peace'],
  script['meet-sol-peace'],
  script['meet-grom-peace'],
  script['meet-nika-peace'],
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
