import { line } from './story'
import { btn, lang, t } from './ui'
import { tape, save } from './profile'

const reel = [
  {
    x: 71,
    y: 70,
    name: line('Дека', 'Rekorder', 'Tape deck'),
    hint: line(
      'Пусто. В щели застрял оранжевый волосок.',
      'Leer. Ein orangefarbenes Haar steckt im Schlitz.',
      'Empty. A single orange hair is caught in the slot.'
    ),
  },
  {
    x: 49,
    y: 16,
    name: line('Мачта', 'Sendemast', 'Mast'),
    hint: line(
      'Три короткие вспышки. Перерыв. Три короткие.',
      'Drei kurze Blitze. Pause. Drei kurze.',
      'Three short flashes. A pause. Three short flashes.'
    ),
  },
  {
    x: 46,
    y: 84,
    name: line('Кружка', 'Becher', 'Mug'),
    hint: line(
      'Кофе холодный. На дне монетка из старого метро.',
      'Kalter Kaffee. Auf dem Boden eine alte U-Bahn-Münze.',
      'Cold coffee. An old subway token lies at the bottom.'
    ),
  },
  {
    x: 86,
    y: 15,
    name: line('Фикус', 'Ficus', 'Fig tree'),
    hint: line(
      'В земле следы лап. Кто-то любит высоту.',
      'Pfotenabdrücke in der Erde. Jemand mag es hoch oben.',
      'Paw prints in the soil. Someone likes heights.'
    ),
  },
  {
    x: 60,
    y: 45,
    name: line('Микрофон', 'Mikrofon', 'Microphone'),
    hint: line('На ветрозащите шерсть. Апчхи!', 'Fell am Windschutz. Hatschi!', 'Fur on the windscreen. Achoo!'),
  },
  {
    x: 91,
    y: 49,
    name: line('Экран', 'Monitor', 'Monitor'),
    hint: line(
      'Камера 07. Автобусное депо. Дождь на пустой остановке.',
      'Kamera 07. Busdepot. Regen an der leeren Haltestelle.',
      'Camera 07. Bus depot. Rain on an empty bus stop.'
    ),
  },
]
const steps = [
  [
    5,
    line(
      'У Руслана пропал кот. На ошейнике камера седьмого маршрута. Загляни туда, где виден мир его глазами.',
      'Ruslans Kater fehlt. Am Halsband trägt er die Kamera der Linie sieben. Wo siehst du die Welt durch seine Augen?',
      'Ruslan’s cat is missing. He wears the route seven camera on his collar. Where can you see through his eyes?'
    ),
  ],
  [
    3,
    line(
      'Рыжая морда на секунду заслонила объектив. Кот здесь! В кадре земля и огромный зелёный лист.',
      'Ein rotes Gesicht verdeckt die Linse. Er ist hier! Erde und ein riesiges grünes Blatt im Bild.',
      'A ginger face fills the frame. He’s here! There’s soil and an enormous green leaf.'
    ),
  ],
  [
    2,
    line(
      'В листьях оранжевый ошейник без кота. За ним лежит записка Грома. «Корм в банке. Ключ под моим кофе».',
      'Zwischen den Blättern liegt das Halsband. Groms Notiz lautet „Futter in der Dose. Schlüssel unter meinem Kaffee.“',
      'An orange collar in the leaves. Grom left a note. “Food in the tin. Key under my coffee.”'
    ),
  ],
  [
    4,
    line(
      'Нашёлся ключ. Звон открытой банки разбудил кого-то в стене. Как передать этот звук на весь дом?',
      'Der Schlüssel! Das Klirren der Dose weckt etwas in der Wand. Wie hört man das im ganzen Haus?',
      'Found the key. A clink from the tin wakes something in the wall. How can we send that sound through the whole building?'
    ),
  ],
  [
    0,
    line(
      'Мяуканье забило весь эфир. Рыжий вылез и лёг греться прямо на кнопку перемотки. Сними его оттуда!',
      'Miauen auf allen Frequenzen. Der Kater liegt auf der warmen Rückspultaste. Heb ihn hoch!',
      'Meows on every channel. Ginger is warming himself on the rewind button. Pick him up!'
    ),
  ],
] as const
const found = line(
  'Руслан забрал кота. Из депо Рыжий носит домой заводных мышей. Попробуем поймать их вместе?',
  'Ruslan hat seinen Kater wieder. Er bringt Blechmäuse aus dem Depot mit. Gehen wir zusammen auf die Jagd?',
  'Ruslan has his cat back. Now the route seven mascot purrs on the radio before every shift.'
)
let examined = -1
export function inspect(index: number) {
  if (tape.clue === steps.length) return
  examined = index
  if (steps[tape.clue][0] !== index) return
  examined = -1
  tape.clue++
  if (tape.clue === steps.length) {
    tape.cash += 120
    tape.xp += 100
  }
  save()
}
export function quest(field = false) {
  const complete = tape.clue === steps.length
  const scene = complete ? 'docks' : 'studio'
  const narration = complete ? found[lang] : examined === -1 ? steps[tape.clue][1][lang] : reel[examined].hint[lang]
  return `<section class="investigate">
    <article style="background-image:url('/dead-air/art/${scene}.webp')">
      ${
        complete
          ? cat()
          : reel
              .map((obj, i) =>
                btn(
                  'inspect' + i,
                  '＋',
                  'lens',
                  `style="left:${obj.x}%;top:${obj.y}%" title="${obj.name[lang]}" aria-label="${obj.name[lang]}"`
                )
              )
              .join('')
      }
    </article>
    <div class="panel">
      <small>${t('Рыжий · Квест', 'Kater · Suche', 'Ginger · Quest')}　${tape.clue} / 5</small>
      <p data-voice>${narration}</p>
      ${
        complete
          ? btn('collar', t('Играть за Рыжего', 'Kater steuern', 'Play as Ginger'), 'hot') +
            (field
              ? btn('world', t('В порт', 'Zum Hafen', 'Port'))
              : btn('story', t('В студию', 'Zum Studio', 'Back to studio'))) +
            '<div class="gc-bonus">✓　+100 XP · 120 ₡</div>'
          : examined !== -1
          ? btn('clue', t('Подсказка', 'Hinweis', 'Clue'))
          : ''
      }
    </div>
  </section>`
}
export function clue() {
  examined = -1
}
function cat() {
  return `<svg class="ginger" viewBox="0 0 42 32" shape-rendering="crispEdges" aria-hidden="true">
   <path fill="#f88547" d="M5 6H8V8H10V10H17V8H19V6H22V18H25V19H29V22H33V19H35V13H38V22H36V25H30V28H8V24H11V20H5Z"/>
   <path fill="#ffe2af" d="M8 16H19V20H16V28H8V24H12V20H8ZM35 13V9H38V13Z"/>
   <path fill="#1e1535" d="M7 13H11V15H7ZM16 13H20V15H16ZM12 16H15V18H12Z"/>
   <path fill="#b55042" d="M11 10H13V12H11ZM15 10H17V12H15ZM22 18H24V22H22ZM26 19H28V23H26Z"/>
   <path fill="#24cfbf" d="M10 20H22V22H10Z"/>
  </svg>`
}
