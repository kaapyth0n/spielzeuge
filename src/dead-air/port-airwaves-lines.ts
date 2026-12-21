import { t, lang } from './ui'
import { clue } from './port-probe-scan'
import { translations, script } from './voice-lines'
import type { Tide } from './tide'
import { roll, type Recording } from './port-airwaves'

export const titleOf = (mode: number) =>
  [t(...translations('broadcast-open')), t(...translations('broadcast-noise')), t(...translations('broadcast-choir'))][
    mode
  ]

export const vocalist = (i: number) =>
  [t(...translations('bus-stop-lada')), t(...translations('bus-stop-maya')), t(...translations('bus-stop-egor'))][i]
export const soundOf = (i: number) =>
  [t(...translations('broadcast-cup')), t(...translations('broadcast-wave')), t(...translations('broadcast-float'))][i]
export const effect = (mode: number) =>
  [
    t(
      'По желанию можно назвать себя. Родные придут помочь. Последняя группа пойдёт быстрее. Патруль слушает.',
      'Wer will, nennt seinen Namen. Angehörige helfen der letzten Gruppe, schneller voranzukommen. Die Patrouille hört mit.',
      'People can give their names if they want. Families help the last group move faster. Patrols can listen in.'
    ),
    t(
      'В эфире только звуки. Имена остаются в тайне. Помехи глушат ночные патрули.',
      'Nur Geräusche, keine Namen. Das Rauschen legt die Nachtpatrouillen lahm.',
      'Sounds only. Names stay private. Static blinds the night patrols.'
    ),
    t(
      'Свести три эха. В каждом есть пауза на том же месте. Имена не понадобятся.',
      'Drei Echos mischen. Alle haben an derselben Stelle eine Lücke. Keine Namen nötig.',
      'Mix three echoes. There’s a gap in exactly the same place on all three tapes. No names needed.'
    ),
  ][mode]

export function studioVoice(g: Tide) {
  const p = g.p
  if (p.ending === 2) return p.berth ? script['station-cup'][lang] : script['station-shore'][lang]
  if (p.ending >= 0) {
    if (p.saved !== 7) return p.ending === 1 ? script['station-list'][lang] : script['station-families'][lang]
    if (((p.found >> 14) & 7) !== 7) return script['station-count'][lang]
    return script['station-mix'][lang]
  }
  if (roll(p.saved) >= 25) return p.radio.vera ? script['station-pause'][lang] : script['station-microphone'][lang]
  if (!p.berth && !p.radio.vera && !p.radio.bus && !p.radio.relay)
    return script[p.radio.clues & clue.tape ? 'fm-rescue' : 'studio-door'][lang]
  return p.berth
    ? script['station-berth'][lang]
    : p.radio.vera
      ? script['station-sister'][lang]
      : script['station-borrowed'][lang]
}

export const repairLine = (i: number) =>
  [
    script['fm-power'][lang],
    t(
      'Импульс находит тайники за 42 м.',
      'Der Puls findet Verstecke in 42 m Entfernung.',
      'Pulses reveal caches within 42 m.'
    ),
    t(
      'У воды и в метро можно бежать без усталости.',
      'Am Wasser und in der Metro kostet Sprint keine Kraft.',
      'Sprint for free by the canal and in the subway.'
    ),
  ][i]
export const pledged = (i: number) =>
  [script['fm-switch'][lang], t(...translations('broadcast-projector')), t(...translations('broadcast-ropes'))][i]
const location = (r: Recording) =>
  [
    t('Автобус 07', 'Bus 07', 'Bus 07'),
    t(...translations('place-clinic')),
    t('Каюты', 'Kabinen', 'Cabins'),
    t('Последний вагон', 'Letzter Wagen', 'Last carriage'),
  ][(r.landing >> (r.lead * 2)) & 3]
export function returnAddress(r: Recording) {
  if (r.legacy) return t('Первая запись', 'Erste Aufnahme', 'Original tape')
  return location(r) + ' · ' + (r.mode === 0 ? vocalist(r.lead) : soundOf(r.lead))
}

// These are records of that particular night. Visiting the pier tomorrow
// can change the next call but cannot change a voice on an existing tape.
export function onAir(r: Recording) {
  if (r.legacy)
    return [
      t(...translations('broadcast-old-name')),
      t(...translations('broadcast-old-private')),
      t(...translations('broadcast-old-choir')),
    ][r.mode]
  if (r.mode === 0)
    return [
      t(
        '«Я сама скажу. Меня зовут Лада. Пап, ты всегда ругался, что я обиваю эмаль». Ложка ударяет о кружку. В ответ стучат во все кастрюли сразу.',
        '„Ich sag es selbst. Ich heiße Lada. Papa, du hast immer über die abgeplatzte Emaille geschimpft.“ Ihr Löffel schlägt an die Tasse. Alle Töpfe antworten auf einmal.',
        '“I’ll say it myself. My name is Lada. Dad, you were always cross about the chipped enamel.” Her spoon strikes the mug. Every pot in the kitchen answers at once.'
      ),
      t(
        '«Это Майя. Я всё ещё играю море. Хочешь послушать?» Лист шуршит у микрофона. На том конце смеются. «Мам, я же говорил, она опять на сцене!»',
        '„Hier ist Maya. Ich spiele immer noch das Meer. Hör mal.“ Papier raschelt am Mikro. Ein Lachen. „Mama, ich hab’s doch gesagt, sie steht wieder auf der Bühne!“',
        '“Maya here. I still play the sea. Want to hear?” Paper rustles against the mic. Someone laughs. “Mum, I told you she’d be back on stage!”'
      ),
      t(
        '«Я Егор. Пишу с большой буквы, как ты учила». Оранжевый поплавок скрипит под пальцами. «Егор, за опоздание к доске».',
        '„Ich bin Egor. Mit großem E, wie Sie es mir beigebracht haben.“ Der orange Schwimmer quietscht. „Setz dich, Egor. Wer zu spät kommt, muss an die Tafel.“',
        '“My name’s Egor. Capital E, like you taught me.” An orange float squeaks in his hand. “Sit down, Egor. Latecomers have to do the sums on the board.”'
      ),
    ][r.lead]
  if (r.mode === 1)
    return [
      t(
        'Из шума выступают два удара по кружке. С другого берега отвечают кастрюлей без дна. Ника успевает закрыть микрофон. «Пап, ты её так и не выбросил!»',
        'Zwei Schläge an eine Tasse. Vom anderen Ufer antwortet ein Topf ohne Boden. Nika schließt das Mikro rechtzeitig. „Papa, du hast ihn noch!“',
        'Two taps on a mug come through the hiss. A bottomless pot answers across the water. Nika closes the mic just in time. “Dad, you kept it!”'
      ),
      t(
        'Бумажная волна накатывает на берег. Из окна над кассой летит ответный листок. На нём одно слово. «Бис».',
        'Eine Papierwelle rollt ans Ufer. Aus dem Fenster über der Kasse segelt ein Blatt zurück. Ein einziges Wort. „Zugabe.“',
        'A paper wave breaks on the beach. A sheet sails back from the window above the box office. One word. “Encore.”'
      ),
      t(...translations('broadcast-orange')),
    ][r.lead]
  return (
    [
      t(...translations('broadcast-spoon')),
      t(...translations('broadcast-paper')),
      t(...translations('broadcast-water')),
    ][r.lead] +
    ' ' +
    t(
      'На трёх плёнках один голос. «Штаб вызывает шлюз. Затопить нижний тоннель». В ответ сорок два голоса. «Мы здесь».',
      'Auf allen drei Bändern dieselbe Stimme. „Zentrale an Schleuse. Unteren Tunnel fluten.“ Dann 42 Stimmen. „Wir sind hier.“',
      'The same voice on all three tapes. “Headquarters to lock control. Flood the lower tunnel.” Forty-two voices answer. “We’re here.”'
    )
  )
}

export function witness(r: Recording) {
  if (r.mode === 2)
    return t(
      '«Я Гром. Они задраили шлюз изнутри. Мне сказали спасать верхний город, я заварил снаружи. Про воду я слышу впервые». Он оставляет микрофон включённым. Один за другим стихают моторы дронов.',
      '„Ich bin Grom. Sie haben die Schleuse innen verriegelt. Ich sollte die Oberstadt retten und habe sie außen zugeschweißt. Vom Wasser höre ich zum ersten Mal.“ Das Mikro bleibt offen. Ein Drohnenmotor nach dem anderen verstummt.',
      '“I’m Grom. They bolted the gate from inside. I was told to save the upper city, so I welded it shut from outside. This is the first I’ve heard about flooding it.” He leaves the mic on. One by one the drone engines go quiet.'
    )
  if (r.mode === 1) return t(...translations('broadcast-stars'))
  return r.groups === 7 ? t(...translations('broadcast-twice')) : t(...translations('broadcast-stretchers'))
}

export function privateLine(r: Recording) {
  if (r.legacy) return ''
  if (!r.vera)
    return t(
      'Ника уже сняла наушники, когда на свободной доле звякнула ложка. Она мотает назад. «У нас дома была такая же…»',
      'Nika hat die Kopfhörer schon abgenommen, als in der Pause ein Löffel klirrt. Sie spult zurück. „So einen hatten wir zu Hause …“',
      'Nika has taken off her headphones when a spoon rings out in the gap. She rewinds. “We had one just like that at home…”'
    )
  if (r.sprig)
    return t(
      'На обратной линии шепчет Вера. «Ника, в сахарнице у меня тамариск от Киры. Так что чай у нас сегодня без сахара».',
      'Vera flüstert auf dem Rückkanal. „Nika, in der Zuckerdose steckt Kiras Tamariske. Heute gibt’s Tee ohne Zucker.“',
      'Vera whispers on the return line. “Nika, Kira’s tamarisk is in the sugar bowl. It’s plain tea for us tonight.”'
    )
  if (r.berth === 1)
    return t(
      'Вера перезванивает из каюты. «Тише. У нас впервые все уснули. Я сама выключу свет».',
      'Vera ruft aus der Kabine zurück. „Leise. Zum ersten Mal schlafen alle. Ich mache selbst das Licht aus.“',
      'Vera calls back from a cabin. “Softly. For once everyone’s asleep. I’ll turn the light off myself.”'
    )
  if (r.berth === 2)
    return t(
      'С маяка Вера повторяет последние ноты в обратном порядке. Ложка звякнула о белую кружку. «Чайник ставишь ты».',
      'Am Sender spielt Vera die letzten Töne rückwärts. Ein Löffel klirrt an der weißen Tasse. „Du bist dran mit Teekochen.“',
      'At the beacon Vera plays the last phrase backwards. A spoon clinks against a white mug. “Your turn to make tea.”'
    )
  return r.vera === 1
    ? t(
        'С баржи отвечает Вера. «На кухне всё ещё горит свет. Ника, не выключай. Я теперь по нему домой пойду».',
        'Vera antwortet vom Schiff. „In der Küche brennt noch Licht. Lass es an, Nika. Ich finde daran nach Hause.“',
        'Vera answers from the barge. “The kitchen light’s still on. Leave it on, Nika. I’ll follow it home.”'
      )
    : t(
        'На личной частоте звякает ложка. «Кому чай?» Ника отвечает. За три года она так и не отвыкла говорить «нам».',
        'Im privaten Kanal klirrt ein Löffel. „Wer will Tee?“ Nika antwortet. In drei Jahren hat sie sich das „Wir“ nie abgewöhnt.',
        'A spoon rings on the private line. “Tea, anyone?” Nika answers. Three years, and she’s never quite got out of saying “Us.”'
      )
}
