import { translations } from './voice-lines'
import type { Text } from './story'
import { line as l } from './story'
type Repair = {
  label: Text
  result: Text
  promise: Text
  finished: Text
  memory: Text
}
type Worker = {
  name: Text
  trade: Text
  question: Text
  why: Text
  story: Text
  preface: Text
  redirect: Text
  options: [Repair, Repair]
}
export const colours = ['#ffcf76', '#70eddf', '#ff9896', '#abaaff']
export const people: Worker[] = [
  {
    name: l(...translations('asya-name')),
    trade: l(...translations('asya-work')),
    question: l(...translations('asya-hello')),
    why: l(
      'Можно покрутить ручку? Это его фонарь?',
      'Darf ich mal kurbeln? Ist das seine Lampe?',
      'Let me crank it. Is that his lamp?'
    ),
    story: l(...translations('asya-story')),
    preface: l(...translations('asya-plan')),
    redirect: l('Перенесёшь свет?', 'Kannst du die Lampen versetzen?', 'Could you move the lights?'),
    options: [
      {
        label: l('От Цеха к автобусу', 'Vom Werk zum Bus', 'Works to bus'),
        result: l(
          'Группа идёт быстрее в свете ламп',
          'Im Licht geht die Gruppe schneller',
          'People walk faster in the light'
        ),
        promise: l(...translations('asya-first')),
        finished: l(...translations('asya-done')),
        memory: l(...translations('asya-used')),
      },
      {
        label: l('Спуск на Рыбном ряду', 'Zur Metro Fischmarkt', 'Fish Market stairs'),
        result: l(
          'До помпы быстрее, волна бьёт слабее',
          'Schneller zur Pumpe, weniger Flutschaden',
          'Faster to the pump, less surge damage'
        ),
        promise: l(...translations('asya-second')),
        finished: l(...translations('asya-fixed')),
        memory: l(...translations('asya-tried')),
      },
    ],
  },
  {
    name: l(...translations('lev-name')),
    trade: l(...translations('lev-work')),
    question: l(...translations('lev-hello')),
    why: l('Свистнуть в два пальца', 'Auf zwei Fingern pfeifen', 'Whistle through my fingers'),
    story: l(...translations('lev-story')),
    preface: l(...translations('lev-plan')),
    redirect: l('Переставим сумку?', 'Stellen wir die Tasche um?', 'Shall we move the bag?'),
    options: [
      {
        label: l('На набережную', 'An den Kai', 'The quay'),
        result: l('Лечение у воды, к югу от клиники', 'Behandlung südlich der Klinik', 'First aid south of the clinic'),
        promise: l(...translations('lev-first')),
        finished: l(...translations('lev-done')),
        memory: l(...translations('lev-used')),
      },
      {
        label: l('К повороту на метро', 'Zur Metro um die Ecke', 'The metro corner'),
        result: l('Лечение у западной стены клиники', 'Behandlung westlich der Klinik', 'First aid west of the clinic'),
        promise: l(...translations('lev-second')),
        finished: l(...translations('lev-fixed')),
        memory: l(...translations('lev-tried')),
      },
    ],
  },
  {
    name: l(...translations('taya-name')),
    trade: l(...translations('taya-work')),
    question: l(...translations('taya-hello')),
    why: l('Переверну. Вдруг подписана?', 'Ich drehe sie um. Steht ein Name drauf?', 'Let me turn it over. Any name?'),
    story: l(...translations('taya-story')),
    preface: l(...translations('taya-plan')),
    redirect: l('А если перенести чай?', 'Tee woanders ausschenken?', 'How about moving the flask?'),
    options: [
      {
        label: l('На Соляном рынке', 'Auf dem Salzmarkt', 'Salt Market'),
        result: l('У прилавков на пути к «Соли»', 'Bei den Ständen vor dem Imbiss', 'At the stalls on the way to Salt'),
        promise: l(...translations('taya-first')),
        finished: l(...translations('taya-done')),
        memory: l(...translations('taya-used')),
      },
      {
        label: l('У западной переправы', 'Am Westufer', 'West crossing'),
        result: l('За контейнером 07', 'Hinter Container 07', 'Behind Container 07'),
        promise: l(...translations('taya-second')),
        finished: l(...translations('taya-fixed')),
        memory: l(...translations('taya-tried')),
      },
    ],
  },
  {
    name: l(...translations('marek-name')),
    trade: l(...translations('marek-work')),
    question: l(...translations('marek-hello')),
    why: l('Дай дёрну. Струна, что ли?', 'Darf ich zupfen? Ist das eine Saite?', 'Let me pluck it. Is that a string?'),
    story: l(...translations('marek-story')),
    preface: l(...translations('marek-plan')),
    redirect: l('Сменим переправу?', 'Zur anderen Fähre?', 'Switch crossings?'),
    options: [
      {
        label: l(...translations('pontoon-ferry')),
        result: l('Западные плоты не сносит вбок', 'Westliche Flöße treiben kaum ab', 'West rafts hold their line'),
        promise: l(...translations('marek-first')),
        finished: l(...translations('marek-done')),
        memory: l(...translations('marek-used')),
      },
      {
        label: l(...translations('pontoon-ice')),
        result: l('Восточный плот остаётся на плаву', 'Das Ostfloß bleibt über Wasser', 'East raft stays above water'),
        promise: l(...translations('marek-second')),
        finished: l(...translations('marek-fixed')),
        memory: l(...translations('marek-tried')),
      },
    ],
  },
]
