import { locals, rings, toward } from './loft-plan'
import { residentAt } from './loft-wing'
import { line } from './story'
import type { Tide } from './tide'

// Each envelope can be the first one found. The four pieces come together
// only after all of the neighbours have received their part of the screening.
export const mailName = line('Высотная почта', 'Dachpost', 'Sky mail')
export const routeHints = [
  line(
    'К Иво. Через западное кольцо, потом вправо к кафе.',
    'Zu Ivo. Durch den Westring, dann rechts zum Café.',
    'To Ivo. Take the west ring, then turn right to the diner.'
  ),
  line(
    'К Норе. Два кольца над каналом, затем влево к третьему потоку.',
    'Zu Nora. Zwei Ringe am Kanal, dann links zum dritten Aufwind.',
    'To Nora. Cross two rings above the canal, then turn left for updraft three.'
  ),
  line(
    'К Вадиму. На восток над проспектом до четвёртого потока.',
    'Zu Wadim. Der Allee nach Osten bis zum vierten Aufwind folgen.',
    'To Vadim. Follow the avenue east to updraft four.'
  ),
  line(
    'К Лине. Над центральным мостом к первому потоку.',
    'Zu Lina. Über die mittlere Brücke zum ersten Aufwind.',
    'To Lina. Over the middle bridge to updraft one.'
  ),
]
export const departure = [rings[4], rings[5], { x: -59, z: -41 }, rings[8]]
export const envelopes = [
  {
    title: line('Синий почерк', 'Blaue Tinte', 'Blue ink'),
    ask: line(
      'Для Иво. Смотри, на чертеже даже клякса осталась. Так мама отмечала, где у кинолампы земля. Иво всю жизнь думал, что это остров.',
      'Für Ivo. Auf der Skizze ist sogar der Klecks. So markierte Mama die Erdung der Kinolampe. Ivo hielt ihn sein Leben lang für eine Insel.',
      'For Ivo. See that blot on the diagram? Mum marked the ground on the projector lamp that way. Ivo always thought it was an island.'
    ),
    answer: line(
      'Лина нашла схему! Полночи паял этот остров вверх ногами. Слышишь гул? В «Орионе» опять будет свет.',
      'Lina hat den Plan gefunden! Die halbe Nacht habe ich an der Insel verkehrt herum gelötet. Hörst du das Summen? Im Orion gibt es wieder Licht.',
      'Lina found the plans! Spent half the night soldering that island upside down. Hear the hum? There’ll be light at the Orion again.'
    ),
    after: line(
      'Синий почерк лучше любого чертежа.',
      'Blaue Tinte schlägt jeden Schaltplan.',
      'That blue ink beat any circuit diagram.'
    ),
  },
  {
    title: line('Место у прохода', 'Platz am Gang', 'Aisle seat'),
    ask: line(
      'Нора просила билет на последний сеанс до потопа. На обороте расписка. Я должен ей один танец и ведёрко попкорна. Боюсь, с попкорном не выйдет.',
      'Nora wollte meine Karte für die letzte Vorstellung vor der Flut. Hinten steht, dass ich ihr einen Tanz und Popcorn schulde. Mit dem Popcorn wird das wohl nichts.',
      'Nora asked for my ticket from the last show before the flood. On the back I promised her one dance and a bucket of popcorn. I’m afraid I can’t do the popcorn.'
    ),
    answer: line(
      'Номер ряда — это номер коробки с плёнкой! А Иво передай, у меня есть кукуруза. Пусть берёт хорошие ботинки.',
      'Die Reihennummer ist die Nummer der Filmrolle! Sag Ivo, Mais habe ich. Er soll die guten Schuhe mitbringen.',
      'The row number matches the film can! Tell Ivo I’ve got the corn. He’d better bring his dancing shoes.'
    ),
    after: line(
      'Билет забрали. Ботинки уже начищены.',
      'Karte zugestellt. Schuhe geputzt.',
      'Ticket delivered. Shoes polished.'
    ),
  },
  {
    title: line('Бельевая верёвка', 'Wäscheleine', 'Washing line'),
    ask: line(
      'Вадим держит последний кран. Тут выкройка экрана из гостиничных простыней. Я рассчитала ветер, а он пусть решит, каким узлом вязать.',
      'Wadim bedient den letzten Kran. Hier ist der Schnitt für eine Leinwand aus Hotellaken. Den Wind habe ich berechnet, den Knoten soll er wählen.',
      'Vadim runs the last crane. I sketched a screen made of hotel sheets. I did the wind calculations. Let him choose the knot.'
    ),
    answer: line(
      'Тридцать две простыни. Вот куда они исчезли! Могу натянуть к закату. Пусть Нора оставит в углу вышитую звезду.',
      'Zweiunddreißig Laken. Da sind sie also! Bis Sonnenuntergang hängt die Leinwand. Nora soll den gestickten Stern in der Ecke lassen.',
      'Thirty-two sheets. So that’s where they went! I can have it up by sunset. Tell Nora to keep the embroidered star in the corner.'
    ),
    after: line('Узел держит даже в шторм.', 'Der Knoten hält auch bei Sturm.', 'The knot even holds in a storm.'),
  },
  {
    title: line('Немые клавиши', 'Stumme Tasten', 'Silent keys'),
    ask: line(
      'На плёнке звука нет. Я на слух записал, что играл отец в оркестровой яме. Сможет Лина пустить это по радио, когда зажжётся экран?',
      'Die Filmrolle ist stumm. Ich habe aufgeschrieben, was Vater im Orchestergraben spielte. Kann Lina das im Radio spielen, wenn die Leinwand hell wird?',
      'The reel is silent. I wrote down what Dad used to play in the orchestra pit. Can Lina play this on the radio when the screen lights up?'
    ),
    answer: line(
      'Каждая третья нота чуть раньше. Узнаю его вальс. Поставим микрофон у пианино, на весь порт хватит одного приёмника на крышу.',
      'Jede dritte Note etwas zu früh. Sein Walzer! Ein Mikro ans Klavier und ein Radio auf jedem Dach, dann hört es der ganze Hafen.',
      'Every third note a little early. I know his waltz. Put a mic by the piano and one radio on each roof. The whole port can listen.'
    ),
    after: line(
      'Вальс уже на пюпитре.',
      'Der Walzer liegt schon auf dem Notenständer.',
      'The waltz is on the music stand.'
    ),
  },
]
export const finale = line(
  'На крыше «Ориона» идёт немое кино. Когда на экране начинается танец, по всему городу в окнах кружатся пары.',
  'Auf dem Orion läuft ein Stummfilm. Als der Tanz beginnt, drehen sich in den Fenstern der Stadt die Paare.',
  'A silent film plays on the Orion roof. When the dancing starts on screen, couples spin past windows all over town.'
)
export const receiver = (mail: number) => (mail + 1) % locals.length
export function post(g: Tide, choice: 'accept' | 'beacon' | 'pay' | 'return') {
  const n = residentAt(g),
    s = g.p.loft
  if (!n) return
  const id = n.id
  if (choice === 'accept') {
    if (s.mail !== -1 || s.quests & (1 << id)) return
    s.mail = id
    s.sealed = true
    g.p.bearing = toward(g.p, departure[id])
    g.p.yaw = Math.PI - g.p.bearing
    return { type: 'accepted' as const, id }
  }
  const from = s.mail
  if (from < 0 || s.quests & (1 << from)) return
  if (choice === 'return') {
    if (id !== from) return
    s.mail = -1
    s.sealed = false
    return { type: 'returned' as const, id }
  }
  if (id !== receiver(from)) return
  const clean = s.sealed
  const beacon = choice === 'beacon'
  const cash = (beacon ? 80 : 210) + (clean ? 90 : 0)
  const first = !s.quests
  s.quests |= 1 << from
  if (beacon) s.beacons |= 1 << id
  if (clean) s.clean |= 1 << from
  s.mail = -1
  s.sealed = false
  const complete = s.quests === 15
  if (complete) g.p.reserve++
  g.gain(140 + (clean ? 60 : 0), cash)
  return { type: 'delivered' as const, id, from, beacon, clean, first, complete, cash }
}
export type Receipt = ReturnType<typeof post>
