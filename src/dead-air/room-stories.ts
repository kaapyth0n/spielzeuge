import { line, contacts, type Text } from './story'
import type { Port, Tide } from './tide'
import { labels, resident } from './port-indoors'
import type { Cue } from './port-relics'

// Both exchanges are on the same copper pair. The two high bits remember
// a partly dialled number even when the player leaves or changes handsets.
// Visual flag only. The series lives in its own save and never consumes a garage choice.
export const goldCup = 1 << 13
export const prop = {
  key: 1,
  car: 2,
  grid: 4,
  log: 8,
  lamp: 16,
  faces: 32,
  film: 64,
  seat: 128,
  connected: 256,
  first: 512,
  second: 1024,
}
const { key, car, grid, log, lamp, faces, film, seat, connected, first, second } = prop
const motor = car | grid,
  show = faces | film
export const isVenue = (id: string) =>
  ['grom', 'projector', 'canister', 'seat', 'booth', 'vega', 'starter', 'helmet', 'waybill', 'dispatch'].includes(id)
export function venueTarget(g: Tide) {
  const n = g.p.props
  if (n & connected) return
  if (g.p.room === 8) {
    if (!(n & key)) return 'helmet'
    if (!(n & motor)) return 'starter'
    if (!(n & log)) return 'waybill'
    if (n & show && n & seat) return 'dispatch'
  } else if (g.p.room === 1) {
    if (!(n & lamp)) return 'canister'
    if (!(n & show)) return 'projector'
    if (!(n & seat)) return 'seat'
    if (n & motor && n & log) return 'booth'
  }
}
export function venueObjective(g: Tide) {
  const target = venueTarget(g)
  if (target) return labels[target]
  const n = g.p.props
  if (n & connected) return line('B14 · линия открыта', 'B14 · Leitung steht', 'B14 · line open')
  if (!(n & motor) || !(n & log))
    return line('Бокс Веги · путевой лист', 'Vegas Garage · Fahrtenbuch', 'Vega’s garage · driver’s log')
  return line('Кино · кресло B14', 'Kino · Sitz B14', 'Cinema · seat B14')
}

const end = (n: number) =>
  n & car
    ? n & faces
      ? line(
          '«Говорит Марта. Узнала себя на экране. За мной пришлют красное такси. Скажите брату, я еду».',
          '„Hier ist Marta. Ich habe mich auf der Leinwand erkannt. Ein rotes Taxi soll mich abholen. Sagt meinem Bruder, ich komme.“',
          '“Marta here. I saw my face on the screen. They’re sending a red cab for me. Tell my brother I’m coming.”'
        )
      : line(
          '«Тут Марта. На плёнке папа гудит с парома. А в трубке кто-то повторяет его гудок на старом купе. Только мой брат так умеет».',
          '„Hier ist Marta. Im Film hupt Papa von der Fähre. Am anderen Ende antwortet jemand im alten Coupé mit demselben Ton. Das kann nur mein Bruder.“',
          '“Marta here. Dad sounds the ferry horn on the film. Someone on the other end plays it right back on the old coupe. Only my brother can do that.”'
        )
    : n & faces
    ? line(
        '«Я Марта. Видела свой портрет. Наконец смогла зарядить телефон. Можно я сама позвоню брату? Спасибо, что оставили линию свободной».',
        '„Ich bin Marta. Ich habe mein Bild gesehen. Endlich konnte ich mein Telefon laden. Darf ich meinen Bruder selbst anrufen? Danke, dass ihr die Leitung freihaltet.“',
        '“I’m Marta. Saw my picture. Finally got my phone charged. Can I call my brother myself? Thanks for keeping the line open.”'
      )
    : line(
        '«Это Марта. Смотрю на паром в кино. В трубке поют мои соседи. Все собрались у зарядной станции. Брат, слышишь нас?»',
        '„Hier ist Marta. Ich sehe die Fähre im Kino. Am anderen Ende singen die Nachbarn mit. Alle sind an der Ladestation. Hörst du uns, Bruder?“',
        '“It’s Marta. I can see the ferry on the screen. Half the block’s at the charging station, singing down the line. Can you hear us, brother?”'
      )

function handset(p: Port, g: Tide, action: string, choices: Cue['choices']) {
  const n = p.props
  if (n & connected) return end(n)
  if (!(n & motor) || !(n & show))
    return line(
      'Одна жила идёт в бокс, другая в кино. В цепи тишина. Нужно запустить пусковой блок и кинопроектор.',
      'Eine Ader führt in die Garage, die andere ins Kino. Stille. Starte die Batterie und den Filmprojektor.',
      'One wire runs to the garage, one to the cinema. Silence. Start both the battery pack and the projector.'
    )
  if (!(n & log) || !(n & seat))
    return line(
      'Гудок. На трубке буквы B14. Половина номера на путевом листе в боксе, вторая на кресле в кино.',
      'Ein Freizeichen. B14 steht auf dem Hörer. Ein Teil der Nummer steht im Fahrtenbuch der Garage, der Rest auf dem Sitz im Kino.',
      'A dial tone. B14 on the handset. Part of the number is on the driver’s log in the garage, the rest on the seat at the cinema.'
    )
  const entered = n & second ? '41' : n & first ? '4' : ''
  const digits = entered + (['1', '4', '7'].includes(action) ? action : '')
  if (digits === '417') {
    p.props = (n & ~(first | second)) | connected
    g.gain(240, 150)
    choices.push({ key: 'listen', label: line('Слушать Марту', 'Marta zuhören', 'Listen to Marta') })
    return line(
      'Два щелчка. На обоих концах провода ожила лампочка. «Алло? Я три года слушала, как там капает вода…» Линия B14 открыта. +240 XP · +150 ₡',
      'Zweimal klackt es. Beide Lampen leuchten. „Hallo? Drei Jahre lang hörte ich nur das Wasser tropfen …“ Leitung B14 steht. +240 XP · +150 ₡',
      'Two clicks. A light comes on at either end. “Hello? For three years all I heard was water dripping…” Line B14 is open. +240 XP · +150 ₡'
    )
  }
  const wrong = !'417'.startsWith(digits)
  p.props = (n & ~(first | second)) | (wrong ? 0 : digits.length === 2 ? second : digits.length === 1 ? first : 0)
  for (const k of ['1', '4', '7']) choices.push({ key: k, label: line('Набрать ' + k, 'Wähle ' + k, 'Dial ' + k) })
  if (wrong)
    return line(
      'Срыв. Попробуй снова. Совмести обрывки 4_7 и _1_ по краям.',
      'Abgebrochen. Lege 4_7 und _1_ übereinander. Versuche es noch mal.',
      'The line drops. Line up the scraps 4_7 and _1_ and try again.'
    )
  const dial = 'B14   •   ' + digits.padEnd(3, '_').split('').join(' ')
  return line(
    dial + '   Два обрывка, один номер.',
    dial + '   Zwei Zettel, eine Nummer.',
    dial + '   Two scraps. One number.'
  )
}
export function venueCue(g: Tide, id: string, action = ''): Cue {
  const { p } = g,
    n = p.props
  const person = resident(g)
  const choices: Cue['choices'] = []
  const option = (key: string, label: Text) => choices.push({ key, label })
  const tell = (text: Text, actor = -1) => ({
    person: actor,
    title: actor >= 0 ? contacts[actor][0] : labels[id],
    line: text,
    choices,
  })
  const voice = (text: Text) => tell(text, person)
  // Rehearsals live in the active shot, never in the saved port. Walking
  // away, changing room or reloading always leaves both options available.
  function audition(choice: 'car' | 'grid' | 'film' | 'faces') {
    const follow = (go: string, commit: Text, other: Text, words: Text) => {
      option('keep-' + choice, commit)
      option(go, other)
      return { ...tell(words), preview: prop[choice] }
    }
    switch (choice) {
      case 'car':
        return follow(
          'grid',
          line('Выпустить такси · +320 ₡', 'Taxi losschicken · +320 ₡', 'Dispatch cab · +320 ₡'),
          line('Проверить зарядку', 'Ladestation testen', 'Test charger'),
          line(
            'Проба. Плата за неделю вперёд. Если дать ток на мотор, для раций заряда не останется.',
            'Testlauf. Eine Woche im Voraus bezahlt. Wenn der Motor läuft, bleibt kein Strom für die Funkgeräte.',
            'Test run. A week’s fare up front. Start the engine and there’s nothing left for the radios.'
          )
        )
      case 'grid':
        return follow(
          'car',
          line('Отдать ток кварталу · +1 ϟ', 'Viertel versorgen · +1 ϟ', 'Power the block · +1 ϟ'),
          line('Проверить купе', 'Coupé testen', 'Test coupe'),
          line(
            'Проба. Все 24 гнезда работают. Можно подключить ещё одно реле в порту. Такси останется в боксе.',
            'Testlauf. Alle 24 Buchsen laufen. Im Hafen reicht der Strom für ein weiteres Relais. Das Taxi bleibt hier.',
            'Test run. All 24 sockets work. Enough for one more relay in the port. The cab stays here.'
          )
        )
      case 'film':
        return follow(
          'faces',
          line('Показать хронику · +240 ₡', 'Wochenschau zeigen · +240 ₡', 'Show newsreel · +240 ₡'),
          line('Взглянуть на портреты', 'Suchbilder ansehen', 'Preview faces'),
          line(
            'Пробный кадр. Палуба забита людьми. Гром машет им с причала. За сеанс с билетами дадут 240 ₡ и 120 XP.',
            'Testbild. Grom winkt den Passagieren vom Kai aus zu. Die Vorstellung bringt 240 ₡ und 120 XP.',
            'Test frame. Grom waves from the pier at a packed deck. A ticketed show pays 240 ₡ and 120 XP.'
          )
        )
      case 'faces':
        return follow(
          'film',
          line('Запустить поиск · +220 XP', 'Suche starten · +220 XP', 'Run search · +220 XP'),
          line('Взглянуть на хронику', 'Wochenschau ansehen', 'Preview newsreel'),
          line(
            'Пробный кадр. Марта смотрит на вход. Гром просит пустить всех бесплатно. Может, кто-то её узнает.',
            'Testbild. Marta schaut zum Eingang. Grom bittet um freien Eintritt für alle. Vielleicht erkennt sie jemand.',
            'Test frame. Marta’s looking at the door. Grom asks to let everyone in free. Maybe someone will recognise her.'
          )
        )
    }
  }
  if (id === 'dispatch' || id === 'booth') return tell(handset(p, g, action, choices))
  if (id === 'waybill') {
    p.props |= log
    return tell(
      line(
        '«Последняя подача. Кино. Марта, ряд B, место 14. Тел. 4_7». Середина промокла. На обороте оттиск подлокотника.',
        '„Letzte Fahrt. Kino. Marta, Reihe B, Platz 14. Tel. 4_7.“ Die Mitte ist verwaschen. Hinten der Abdruck einer Armlehne.',
        '“Last pickup. Cinema. Marta, row B, seat 14. Phone 4_7.” Water took the middle digit. The back bears the imprint of an armrest.'
      )
    )
  }
  if (id === 'seat') {
    p.props |= seat
    return tell(
      line(
        'На кресле записка. «Марта, я в боксе Веги, оставил номер в путевом листе. Вторую цифру продублировал здесь. _1_».',
        'Auf dem Sitz ein Zettel. „Marta, ich bin in Vegas Garage. Meine Nummer steht im Fahrtenbuch. Hier noch mal die zweite Ziffer. _1_.“',
        'A note on the seat. “Marta, I’m in Vega’s garage. I left my number in the driver’s log. Here’s the second digit again. _1_.”'
      )
    )
  }
  if (id === 'vega') {
    const owner = g.crew.hero === 0
    if (action === 'dad')
      return voice(
        owner
          ? line(
              'Твой отец оставил мне ключи от бокса. Говорит, если Вега вернётся, пусть хоть раз выберет маршрут сама.',
              'Dein Vater gab mir die Garagenschlüssel. Wenn Vega zurückkommt, hat er gesagt, soll sie einmal selbst die Strecke wählen.',
              'Your dad left me the shop keys. Said if Vega comes back, let her pick the route for once.'
            )
          : line(
              'Папа учил меня на соляном озере. Всю дорогу до дома я спала. Просыпалась, когда на поворотах он придерживал меня за плечо.',
              'Papa hat mir das Fahren auf dem Salzsee beigebracht. Auf dem Heimweg schlief ich. In jeder Kurve wachte ich auf, wenn er meine Schulter hielt.',
              'Dad taught me on a salt flat. I slept the whole way home. Woke up at every turn when he steadied my shoulder.'
            )
      )
    option(
      'dad',
      owner
        ? line('Что говорил папа?', 'Was hat Papa gesagt?', 'What did Dad say?')
        : line('Чья это машина?', 'Wem gehört der Wagen?', 'Whose car is it?')
    )
    if (n & connected)
      return voice(
        line(
          'Брат Марты смеялся, пока не села рация. Давно здесь не смеялись.',
          'Martas Bruder hat gelacht, bis das Funkgerät leer war. Das gab es hier lange nicht mehr.',
          'Marta’s brother laughed until his radio ran dry. It’s been so long since anyone laughed in this garage.'
        )
      )
    if (n & car)
      return voice(
        line(
          'Мотор держит обороты. Рации отвезём в депо. В путевом листе ещё одна поездка. Кино, место B14.',
          'Der Motor läuft rund. Die Funkgeräte laden wir im Depot. Im Fahrtenbuch steht noch eine Fahrt. Kino, Platz B14.',
          'Engine’s holding steady. We’ll charge the radios at the depot. One pickup left in the driver’s log. Cinema, seat B14.'
        )
      )
    if (n & grid)
      return voice(
        line(
          'Слышишь? У каждой рации свой писк, когда заряд полный. Теперь у бокса целый хор. Посмотри путевой лист на столе.',
          'Hörst du das? Jedes Funkgerät piept anders, wenn es voll ist. Ein ganzer Chor. Schau ins Fahrtenbuch am Tisch.',
          'Hear that? Each radio chirps a different note when it’s full. A whole choir. Check the driver’s log on the desk.'
        )
      )
    return voice(
      owner
        ? line(
            'Вега, твоё купе пережило наводнение. Ключ у твоего шлема. Запусти мотор или отдай ток на зарядку раций.',
            'Vega, dein Coupé hat die Flut überstanden. Dein Schlüssel liegt am Helm. Starte den Motor oder lade die Funkgeräte.',
            'Vega, your coupe survived the flood. Your key’s beside your helmet. Start her up or use the power to charge the radios.'
          )
        : line(
            'В порту осталось одно купе на ходу. И один заряд. На мотор или на рации для всего квартала. Найди ключ рядом с моим шлемом.',
            'Ein einziges Coupé fährt noch. Eine Ladung für den Motor oder die Funkgeräte im Viertel. Der Schlüssel liegt neben meinem Helm.',
            'One running coupe left in the port. One charge for its engine or the whole block’s radios. Look by my helmet for the key.'
          )
    )
  }
  if (id === 'helmet') {
    if (action === 'lift' && !(n & key)) {
      p.props |= key
      return tell(
        line(
          'На латунном ключе соль. Его паз точно совпадает с замком на жёлтом пусковом блоке.',
          'Salz am Messingschlüssel. Er passt ins Schloss an der gelben Starterbatterie.',
          'Salt on the brass key. It fits the switch on the yellow starter pack.'
        )
      )
    }
    if (g.gold && action === 'sunset')
      return tell(
        line(
          'На основании кубка выбит номер 7. Рута узнала в нём старый автобусный звонок. «Сколько раз я слышала его, а пассажиров ни разу не видела. Всё смотрела в дорогу».',
          'Auf dem Sockel steht eine 7. Ruta hat ihre alte Busglocke erkannt. „So oft hab ich sie gehört. Wer geklingelt hat, hab ich nie gesehen. Ich hatte die Augen immer auf der Straße.“',
          'A seven is stamped on the base. Ruta recognised her old bus bell. “I heard it a thousand times. Never saw who rang it. I always had my eyes on the road.”'
        )
      )
    if (g.gold) option('sunset', line('Рассмотреть кубок', 'Pokal ansehen', 'Examine the trophy'))
    if (!(n & key)) option('lift', line('Взять ключ', 'Schlüssel nehmen', 'Take key'))
    return tell(
      line(
        'Вега нацарапала на визоре линию горизонта. Если смотреть вдоль неё, в окне снова видно соляное озеро.',
        'Vega hat den Horizont ins Visier geritzt. Schaut man daran entlang, sieht man durchs Fenster wieder den Salzsee.',
        'Vega scratched a horizon into her visor. Look along the line and you can see the salt flat through the window again.'
      )
    )
  }
  if (id === 'starter') {
    if (!(n & key))
      return tell(
        line(
          'Нет ключа. В стекле прибора отражается шлем на верстаке.',
          'Der Schlüssel fehlt. Im Glas spiegelt sich der Helm auf der Werkbank.',
          'No key. The helmet on the workbench is reflected in the gauge.'
        )
      )
    if (!(n & motor)) {
      if (action === 'car' || action === 'grid') {
        return audition(action)
      }
      if (action === 'keep-car' || action === 'keep-grid') {
        p.props |= action === 'keep-car' ? car : grid
        if (action === 'keep-grid') p.reserve++
        g.gain(140, action === 'keep-car' ? 320 : 0)
      } else {
        option('car', line('Ночное такси · +320 ₡', 'Nachttaxi · +320 ₡', 'Night cab · +320 ₡'))
        option('grid', line('Зарядная станция · +1 ϟ', 'Ladestation · +1 ϟ', 'Charging station · +1 ϟ'))
        return tell(
          line(
            'Сначала проверь обе цепи. Затем дай ток на мотор или на зарядку раций. Пуск можно сделать только один раз.',
            'Teste beide Stromkreise. Dann wähle den Motor oder die Ladestation. Nur ein Start ist möglich.',
            'Test both circuits. Then power the motor or the radio chargers. You get one start.'
          )
        )
      }
    }
    return tell(
      p.props & car
        ? line(
            'Мотор схватывает с третьего раза. Водитель уже повесил на крышу огонёк такси. На сиденье конверт с предоплатой за первую неделю.',
            'Beim dritten Versuch springt der Motor an. Das Taxilicht sitzt auf dem Dach. Auf dem Sitz liegt der Vorschuss für die erste Woche.',
            'The engine catches on the third try. A cab light sits on the roof. An envelope on the seat holds the first week’s fare in advance.'
          )
        : line(
            'Купе молчит. Вдоль стены одна за другой загораются лампочки. В сети порта появилась ещё одна батарея.',
            'Der Wagen bleibt still. Eine Lampe nach der anderen leuchtet auf. Das Hafennetz hat jetzt eine Zelle mehr.',
            'The coupe stays quiet. Lamps blink on one by one along the wall. The port grid has one extra cell.'
          )
    )
  }
  if (id === 'grom') {
    if (action === 'hand')
      return voice(
        line(
          'С тех пор как я заварил шлюз, пальцы живут своей жизнью. Когда в зале темно, никто не видит, как я промахиваюсь мимо кнопки.',
          'Seit ich die Schleuse zugeschweißt habe, zittern meine Finger. Im dunklen Saal sieht keiner, wie oft ich den Knopf verfehle.',
          'My fingers have had a mind of their own since I welded the lock shut. In the dark nobody sees me miss the button.'
        )
      )
    option('hand', line('Что у тебя с рукой?', 'Was ist mit deiner Hand?', 'What happened to your hand?'))
    if (n & connected)
      return voice(
        line(
          'Марта попросила не продавать билет на B14. Сказала, в следующий раз они придут вдвоём.',
          'Marta will, dass ich B14 freihalte. Nächstes Mal kommen sie zu zweit.',
          'Marta asked me to save B14. Said next time there’ll be two of them.'
        )
      )
    if (n & show)
      return voice(
        n & faces
          ? line(
              'Люди подходят к экрану, касаются лиц. А вот кто сидел в B14, никто не помнит.',
              'Die Leute berühren die Gesichter auf der Leinwand. Aber wer auf B14 saß, weiß keiner mehr.',
              'People come up and touch the faces on the screen. Nobody remembers who sat in B14.'
            )
          : line(
              'Сначала смеются над моими усами. Как только в кадр входит паром, встают все. Даже парень, который спал в B14.',
              'Erst lachen sie über meinen Schnurrbart. Sobald die Fähre erscheint, stehen alle auf. Selbst der Typ, der auf B14 schlief.',
              'First they laugh at my moustache. When the ferry comes into frame everyone stands. Even the guy who was asleep in B14.'
            )
      )
    return voice(
      line(
        'В коробке с плёнкой сухая лампа. Выдержит один сеанс. Покажем лица пропавших или последнюю хронику до прилива?',
        'In der Filmdose liegt eine trockene Lampe. Sie hält eine Vorstellung. Zeigen wir die Vermissten oder den letzten Film vor der Flut?',
        'One dry bulb in the film can. It’ll last one show. Do we put up missing faces or the last newsreel before the flood?'
      )
    )
  }
  if (id === 'canister') {
    if (action === 'unpack' && !(n & lamp)) {
      p.props |= lamp
      return tell(
        line(
          'Сухая лампа в рукаве старой рубашки. Проектор стоит в проходе с другой стороны зала.',
          'Eine trockene Lampe in einem alten Hemdsärmel. Der Projektor steht am Gang auf der anderen Seite.',
          'A dry bulb wrapped in a shirtsleeve. The projector’s in the aisle on the other side.'
        )
      )
    }
    if (!(n & lamp)) option('unpack', line('Забрать лампу', 'Lampe mitnehmen', 'Take bulb'))
    return tell(
      line(
        'На одной катушке портреты для поиска. На второй Гром провожает в рейс паром. Внизу коробки песок.',
        'Eine Rolle mit Suchbildern. Auf der zweiten winkt Grom der Fähre nach. Unten in der Dose liegt Sand.',
        'One reel of missing portraits. On the other, Grom waves a ferry off. Sand at the bottom of the can.'
      )
    )
  }
  if (!(n & lamp))
    return tell(
      line(
        'Гром залатал кожух, но лампа разбита. Загляни в коробку с плёнкой.',
        'Grom hat das Gehäuse geflickt. Die Lampe ist kaputt. Sieh in der Filmdose nach.',
        'Grom patched the housing. The bulb’s shattered. Look in the film can.'
      )
    )
  if (!(n & show)) {
    if (action === 'faces' || action === 'film') {
      return audition(action)
    }
    if (action === 'keep-faces' || action === 'keep-film') {
      p.props |= action === 'keep-faces' ? faces : film
      if (action === 'keep-faces') g.crew.relations[4] = Math.min(3, g.crew.relations[4] + 1)
      g.gain(action === 'keep-faces' ? 220 : 120, action === 'keep-film' ? 240 : 0)
    } else {
      option(
        'faces',
        g.crew.relations[4] === 3
          ? line('Лица · 220 XP', 'Gesichter · 220 XP', 'Faces · 220 XP')
          : line('Лица · Гром +1 ♥ · 220 XP', 'Gesichter · Grom +1 ♥ · 220 XP', 'Faces · Grom +1 ♥ · 220 XP')
      )
      option('film', line('Хроника · +240 ₡ · 120 XP', 'Wochenschau · +240 ₡ · 120 XP', 'Newsreel · +240 ₡ · 120 XP'))
      return tell(
        line(
          'Лампа в патроне. Можно посмотреть по кадру с каждой плёнки, а сеанс провести только один.',
          'Die Lampe sitzt. Von jeder Rolle kannst du ein Bild testen. Es reicht nur für eine Vorstellung.',
          'Bulb in place. You can preview a frame of each reel. Enough light for one show.'
        )
      )
    }
  }
  return tell(
    p.props & faces
      ? line(
          'Портреты проступают на стене. Гром без дрожи вставляет в сварочные очки первое уцелевшее стекло.',
          'Gesichter erscheinen an der Wand. Mit ruhiger Hand setzt Grom das erste heile Glas in die Schweißerbrille.',
          'Faces emerge on the wall. With a steady hand Grom fits the first intact lens into his welding goggles.'
        )
      : line(
          'Белый паром входит в порт. Кто-то подхватывает песню с палубы. В кассу сыплются монеты.',
          'Die weiße Fähre läuft ein. Jemand stimmt ins Lied an Deck ein. Münzen fallen in die Kasse.',
          'The white ferry enters port. Someone joins the song from the deck. Coins tumble into the till.'
        )
  )
}
