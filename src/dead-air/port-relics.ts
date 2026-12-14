import type { Tide } from './tide'
import { bit, cells, relays } from './tide'
import { sites } from './port'
import { line, type Text } from './story'
import { venueCue, isVenue } from './room-stories'
import { labels } from './port-indoors'

export type Cue = {
  aside?: Text
  preview?: number
  person: number
  title: Text
  line: Text
  choices: { key: string; label: Text }[]
}
export const isDetail = (id: string) => isVenue(id) || ['power', 'picture', 'letter', 'cup'].includes(id)
export function detail(g: Tide, id: string, action = ''): Cue {
  if (isVenue(id)) return venueCue(g, id, action)
  const { p } = g
  const title = labels[id]
  const choices: Cue['choices'] = []
  const option = (key: string, label: Text) => choices.push({ key, label })
  const tell = (text: Text, person = -1) => ({ person, title, line: text, choices })
  const done = () => !!(p.keepsakes & 12)
  const found = () => !!(p.keepsakes & 1)
  if (id === 'power') {
    const installed = (i: number) => bit(p.wired | p.power, i)
    const clicked = Number(action.slice(1))
    if (action && relays.includes(clicked) && installed(clicked)) g.switch(clicked)
    for (const i of relays) {
      if (!installed(i) || (i === 4 && g.crew.relations[3] === 3) || (i === 6 && p.ending === 1)) continue
      const label = sites[i].name
      if (!g.active(i) && cells(p) < 1) continue
      const prefix = g.active(i) ? '● ' : '○ '
      const suffix = g.active(i) ? '   +1 ϟ' : '   −1 ϟ'
      option('p' + i, line(prefix + label.ru + suffix, prefix + label.de + suffix, prefix + label.en + suffix))
    }
    return tell(
      choices.length
        ? line(
            'Подключённые вручную реле запоминают студию. Перенеси заряд между районами. Свободно батарей — ' +
              cells(p) +
              '.',
            'Einmal vor Ort geschaltete Relais kennen das Studio. Verteile den Strom neu. Freie Zellen — ' +
              cells(p) +
              '.',
            'Relays remember the studio after you switch them in person. Reroute power between districts. Free cells — ' +
              cells(p) +
              '.'
          )
        : line(
            'Булавки соединены обмоточным проводом. На обороте инструкция. «Включи любое реле на месте. После этого сможешь управлять им отсюда».',
            'Die Stecknadeln sind mit Kupferdraht verbunden. Auf der Rückseite steht „Schalte ein Relais einmal vor Ort. Danach kannst du es von hier steuern.“',
            'Copper wire links a row of pins. A note on the back reads “Switch a relay in person once. From then on you can run it from here.”'
          )
    )
  }
  if (id === 'picture') {
    if (action === 'branch' && !found()) {
      p.keepsakes |= 1
      return tell(
        line(
          'Голубая веточка хрустит в кармане. Под ней карандашом выведены две звезды.',
          'Der blaue Zweig raschelt in deiner Tasche. Darunter sind zwei Sterne mit Bleistift gezeichnet.',
          'The blue sprig crackles in your pocket. Under it, two stars in pencil.'
        )
      )
    }
    if (!found()) option('branch', line('Взять веточку', 'Zweig mitnehmen', 'Pocket the sprig'))
    if (done())
      return tell(
        line(
          'Четвёртый снимок ещё не проявился. На сером прямоугольнике проступают две чашки.',
          'Das vierte Foto entwickelt sich noch. Auf dem grauen Papier erscheinen zwei Tassen.',
          'A fourth print is developing. Two cups emerge from the grey.'
        )
      )
    if (found())
      return tell(
        line(
          'На столе остались две звезды. Такие же есть в «Соли», на стекле и у стойки для зонтов.',
          'Zwei Sterne sind übrig. Dieselben habe ich im Salz gesehen, an der Scheibe und am Schirmständer.',
          'Two stars remain on the table. I saw the same pair at Salt, on the window and by the umbrella stand.'
        )
      )
    return tell(
      line(
        'На первом снимке Кира держит над заливом зонт. На втором зонт один. На третьем — Вера с мокрой головой, смеётся. У края стола голубая веточка тамариска.',
        'Auf dem ersten Bild hält Kira einen Schirm über die Bucht. Auf dem zweiten ist nur der Schirm. Auf dem dritten lacht Vera mit nassem Haar. Am Rand liegt ein blauer Tamariskenzweig.',
        'In the first photo Kira holds an umbrella over the bay. In the second it’s just the umbrella. In the third Vera is laughing, hair soaking wet. A blue sprig of tamarisk lies at the edge.'
      )
    )
  }
  if (id === 'letter') {
    if (done())
      return tell(
        p.keepsakes & 4
          ? line(
              'Зонтик высох. В кармане чехла две мандариновые корки.',
              'Der Schirm ist trocken. In der Hülle liegen zwei Mandarinenschalen.',
              'The umbrella’s dry. In its sleeve are two tangerine peels.'
            )
          : line(
              'Конверт пахнет мандаринами.',
              'Der Umschlag riecht nach Mandarinen.',
              'The envelope smells of tangerines.'
            )
      )
    if (action === 'send' && found()) {
      p.keepsakes |= 4
      g.crew.relations[2] = Math.min(3, g.crew.relations[2] + 1)
      g.gain(95, 0)
      return tell(
        line(
          'Я три года вожу пустой конверт. А теперь в нём хоть что-то растёт. У тебя всегда будет лишних пять секунд на моих маршрутах.',
          'Drei Jahre fahre ich einen leeren Umschlag herum. Jetzt wächst etwas darin. Auf meinen Routen hast du ab jetzt fünf Sekunden mehr.',
          'I’ve carried an empty envelope for three years. Now there’s something growing in it. You get five extra seconds on my routes from here on.'
        ),
        2
      )
    }
    p.keepsakes |= 2
    if (found())
      option(
        'send',
        line(
          'Вложить веточку · +5 с к доставке',
          'Zweig beilegen · +5 s für Lieferungen',
          'Enclose the sprig · +5 s on deliveries'
        )
      )
    return tell(
      line(
        'На сухой стороне зонта две звезды, на мокрой конверт. «Кира, если найдёшь снимки, пришли кусочек того лета. В.»',
        'Auf der trockenen Seite des Schirms stehen zwei Sterne. An der nassen hängt ein Brief. „Kira, falls du die Fotos findest, schick mir ein Stück von diesem Sommer. V.“',
        'Two stars on the dry side of the umbrella. An envelope on the wet side. “Kira, if you find the photos, send a piece of that summer. V.”'
      )
    )
  }
  if (p.keepsakes & 8)
    return tell(
      line(
        'Кораблик снова держится прямо. Соль дорисовала на парусе спящего кита.',
        'Das Schiff steht wieder aufrecht. Sol hat einen schlafenden Wal auf das Segel gezeichnet.',
        'The boat sits upright. Sol drew a sleeping whale on the sail.'
      )
    )
  if (!done() && found()) {
    if (action === 'mast') {
      p.keepsakes |= 8
      g.gain(95, 0)
      g.crew.relations[3] = Math.min(3, g.crew.relations[3] + 1)
      return tell(
        line(
          'Мачта выдержала. Соль забирает кораблик и отдаёт свою рацию. Теперь прилив отнимает вдвое меньше сил.',
          'Der Mast hält. Sol nimmt das Schiff und gibt dir ihr Funkgerät. Die Flut kostet dich jetzt nur noch halb so viel Kraft.',
          'The mast holds. Sol takes the boat and gives you her radio. Surges now cause half as much damage.'
        ),
        3
      )
    }
    option(
      'mast',
      line(
        'Сделать мачту · защита от прилива',
        'Mast bauen · Schutz vor Flut',
        'Make a mast · protection from surges'
      )
    )
  }
  return tell(
    line(
      'Один кофе холодный, второй ещё дымится. На стекле две звезды. Кораблик из билета №07 лёг на бок. Соль ищет ему мачту.',
      'Ein Kaffee ist kalt, der andere dampft noch. Zwei Sterne am Fenster. Das Papierschiff aus Fahrkarte 07 liegt auf der Seite. Sol sucht einen Mast.',
      'One coffee’s cold. The other still steams. Two stars on the window. A boat folded from ticket 07 lies on its side. Sol’s looking for a mast.'
    )
  )
}
