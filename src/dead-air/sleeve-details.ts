import { translations } from './voice-lines'
import { line as l, type Text } from './story'

// Two details on each object in the carriage, plus the choice to leave it
// alone. Remember the incident, never a translated string or a voice timer.
export interface Detail {
  name: Text
  reply: Text
  radio: Text
}
export const underGlass: Detail[][] = [
  [
    {
      name: l(...translations('glint-vega-a-item')),
      reply: l(...translations('glint-vega-a')),
      radio: l(...translations('glint-vega-a-call')),
    },
    {
      name: l(...translations('glint-vega-b-item')),
      reply: l(...translations('glint-vega-b')),
      radio: l(...translations('glint-vega-b-call')),
    },
    {
      name: l('Выключить лампу', 'Lampe ausschalten', 'Switch off the lamp'),
      reply: l(...translations('glint-vega-rest')),
      radio: l(...translations('glint-vega-rest-call')),
    },
  ],
  [
    {
      name: l(...translations('glint-ruslan-a-item')),
      reply: l(...translations('glint-ruslan-a')),
      radio: l(...translations('glint-ruslan-a-call')),
    },
    {
      name: l(...translations('glint-ruslan-b-item')),
      reply: l(...translations('glint-ruslan-b')),
      radio: l(...translations('glint-ruslan-b-call')),
    },
    {
      name: l('Убрать свет с билетов', 'Licht von den Karten nehmen', 'Leave the tickets in shadow'),
      reply: l(...translations('glint-ruslan-rest')),
      radio: l(...translations('glint-ruslan-rest-call')),
    },
  ],
  [
    {
      name: l(...translations('glint-kira-a-item')),
      reply: l(...translations('glint-kira-a')),
      radio: l(...translations('glint-kira-a-call')),
    },
    {
      name: l(...translations('glint-kira-b-item')),
      reply: l(...translations('glint-kira-b')),
      radio: l(...translations('glint-kira-b-call')),
    },
    {
      name: l('Оставить письмо закрытым', 'Brief zulassen', 'Leave the letter sealed'),
      reply: l(...translations('glint-kira-rest')),
      radio: l(...translations('glint-kira-rest-call')),
    },
  ],
  [
    {
      name: l(...translations('glint-sol-a-item')),
      reply: l(...translations('glint-sol-a')),
      radio: l(...translations('glint-sol-a-call')),
    },
    {
      name: l(...translations('glint-sol-b-item')),
      reply: l(...translations('glint-sol-b')),
      radio: l(...translations('glint-sol-b-call')),
    },
    {
      name: l('Дать глазам привыкнуть', 'Augen ans Dunkel gewöhnen', 'Let your eyes adjust'),
      reply: l(...translations('glint-sol-rest')),
      radio: l(...translations('glint-sol-rest-call')),
    },
  ],
  [
    {
      name: l(...translations('glint-grom-a-item')),
      reply: l(...translations('glint-grom-a')),
      radio: l(...translations('glint-grom-a-call')),
    },
    {
      name: l(...translations('glint-grom-b-item')),
      reply: l(...translations('glint-grom-b')),
      radio: l(...translations('glint-grom-b-call')),
    },
    {
      name: l('Спрятать часы от света', 'Uhr ins Dunkel legen', 'Put the watch in shadow'),
      reply: l(...translations('glint-grom-rest')),
      radio: l(...translations('glint-grom-rest-call')),
    },
  ],
  [
    {
      name: l(...translations('glint-nika-a-item')),
      reply: l(...translations('glint-nika-a')),
      radio: l(...translations('glint-nika-a-call')),
    },
    {
      name: l(...translations('glint-nika-b-item')),
      reply: l(...translations('glint-nika-b')),
      radio: l(...translations('glint-nika-b-call')),
    },
    {
      name: l('Погасить индикатор', 'Licht ausmachen', 'Turn off the light'),
      reply: l(...translations('glint-nika-rest')),
      radio: l(...translations('glint-nika-rest-call')),
    },
  ],
]

// Local coordinates on the table, relative to the centre of each keepsake.
export const glints = [
  [
    [-6, 0.18, 3.8],
    [10.8, 0.73, 3],
  ],
  [
    [-6, 0.36, 3.8],
    [9, 0.36, 4.2],
  ],
  [
    [-6, 0.43, 2.4],
    [5, 0.22, -2.5],
  ],
  [
    [-6, 0.21, 5.5],
    [1.8, 0.21, 0],
  ],
  [
    [-5.4, 2.06, 1.18],
    [1, 0.27, 2],
  ],
  [
    [-4.3, 2.5, 1.25],
    [5.4, 2.15, 4],
  ],
]
export const trackX = (progress: number) => (progress - 50) * 0.265
export function findMark(id: number, position: number) {
  return glints[id].findIndex(([x]) => Math.abs(trackX(position) - x) < 2.57)
}
