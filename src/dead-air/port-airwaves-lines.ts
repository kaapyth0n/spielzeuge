import { t } from './ui'
import type { Tide } from './tide'
import { roll, type Recording } from './port-airwaves'

export const titleOf = (mode: number) =>
  [
    t('Открытая частота', 'Offene Frequenz', 'Open frequency'),
    t('Белый шум', 'Weißes Rauschen', 'White noise'),
    t('Хор сорока двух', 'Chor der 42', 'Choir of forty-two'),
  ][mode]

export const vocalist = (i: number) =>
  [t('Лада', 'Lada', 'Lada'), t('Майя', 'Maya', 'Maya'), t('Егор', 'Egor', 'Egor')][i]
export const soundOf = (i: number) =>
  [t('Эмаль', 'Emaille', 'Enamel'), t('Волна', 'Welle', 'Wave'), t('Поплавок', 'Schwimmer', 'Float')][i]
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
  if (p.ending === 2)
    return p.berth
      ? t(
          'Вера зашла с клеем для фарфора. Прямо тут, у микрофона, приклеили ручку. Теперь я узнаю её кружку на ощупь.',
          'Vera kam mit Porzellankleber. Direkt am Mikro haben wir den Henkel angeklebt. Jetzt erkenne ich ihre Tasse mit geschlossenen Augen.',
          'Vera brought porcelain glue. We put the handle back on right by the mic. I can tell which mug is hers with my eyes shut.'
        )
      : t(
          'Над заливом больше не гудит патруль. Сегодня в будке у моря записали, как из песка вылезает краб.',
          'Keine Patrouille brummt mehr über der Bucht. Heute haben sie am Strand eine Krabbe aufgenommen, die sich aus dem Sand gräbt.',
          'No more patrols humming over the bay. Today the booth on the beach picked up a crab digging out of the sand.'
        )
  if (p.ending >= 0) {
    if (p.saved !== 7)
      return p.ending === 1
        ? t(
            'Списки остались у меня под замком. Сквозь шум всё ещё пробивается одна группа. Давай за ними.',
            'Die Listen sind sicher verschlossen. Eine Gruppe höre ich noch durchs Rauschen. Holen wir sie.',
            'The lists are under lock and key. I can still hear one group through the static. Let’s get them out.'
          )
        : t(
            'Толпа у автобуса. Столько людей пришло встречать своих, что нам хватит рук и для последней группы.',
            'Am Bus ist ein Gedränge. So viele Angehörige sind gekommen, wir haben genug Hände für die letzte Gruppe.',
            'There’s a crowd round the bus. So many families came to meet people, we’ve got enough hands to help the last group.'
          )
    if (((p.found >> 14) & 7) !== 7)
      return t(
        'Все сорок два дома. А на счётчике сорок третий голос. В храме дождя знают, где искать три эха.',
        'Alle 42 sind zu Hause. Der Zähler zeigt eine 43. Stimme. Im Regenschrein findest du Hinweise auf drei Echos.',
        'All forty-two are safe. The meter shows a forty-third voice. The Rain Shrine has clues to three echoes.'
      )
    return t(
      'Старую ленту оставим как есть. На второй соединим эхо со всех трёх дорожек. Слышишь шёпот?',
      'Das erste Band bleibt, wie es ist. Auf dem zweiten mischen wir alle drei Echos. Hörst du das Flüstern?',
      'Leave the first tape as it is. We’ll mix the three echoes on a fresh reel. Can you hear someone whispering?'
    )
  }
  if (roll(p.saved) >= 25)
    return p.radio.vera
      ? t(
          'Вера научила меня слушать паузы. Попробуем оставить одну для тех, кто ждёт на другом берегу?',
          'Vera hat mir beigebracht, den Pausen zuzuhören. Lassen wir eine für die Menschen am anderen Ufer frei?',
          'Vera taught me to listen to silences. Shall we leave one for the people waiting across the bay?'
        )
      : t(
          'Трубку у передатчика снимают раз в минуту. Там ждут знакомого голоса. Кому дадим микрофон?',
          'Jede Minute hebt jemand am Sender ab. Sie warten auf eine vertraute Stimme. Wem geben wir das Mikro?',
          'Someone picks up the phone at the transmitter every minute. They’re waiting for a familiar voice. Who gets the mic?'
        )
  const ask = t(
    'Выведи хотя бы 25 человек, и я включу передатчик.',
    'Bring mindestens 25 Menschen raus, dann gehe ich auf Sendung.',
    'Bring out at least 25 people and I’ll power up the transmitter.'
  )
  const now = p.berth
    ? t(
        'Моя сестра на берегу. Я знаю, каково ждать своих.',
        'Meine Schwester ist an Land. Ich weiß, wie es ist zu warten.',
        'My sister made it ashore. I know what waiting feels like.'
      )
    : p.radio.vera
    ? t(
        'Вера жива. Я всё ещё по привычке набираю её номер.',
        'Vera lebt. Aus Gewohnheit wähle ich immer noch ihre Nummer.',
        'Vera’s alive. I still dial her number out of habit.'
      )
    : p.radio.bus || p.radio.relay
    ? t(
        'Повторять чужие слова умеет и автомат. Я хочу дать людям слово.',
        'Sätze nachsprechen kann auch ein Automat. Ich will die Leute selbst hören.',
        'A machine can repeat a message. I want to hear people speak for themselves.'
      )
    : t(
        'Кто-то просит место у окна голосом моей сестры. Плёнка в студии.',
        'Jemand mit der Stimme meiner Schwester bittet um einen Fensterplatz. Das Band ist im Studio.',
        'Someone with my sister’s voice is asking for a window seat. The tape’s in the studio.'
      )
  return now + ' ' + ask
}

export const repairLine = (i: number) =>
  [
    t(
      'Пульт в студии управляет всеми наземными реле.',
      'Das Studio steuert alle oberirdischen Relais.',
      'All surface relays can be switched at the studio.'
    ),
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
  [
    t(
      'Дай мне линию. Я соединю студию с реле на поверхности.',
      'Gib mir die Leitung. Ich schließe die Relais an der Oberfläche ans Studio an.',
      'Give me the line. I’ll link the studio to every surface relay.'
    ),
    t(
      'У меня цела линза проектора. Хочешь, рассею твой импульс на сорок два метра?',
      'Die Projektorlinse ist heil. Soll ich deinen Puls auf 42 Meter auffächern?',
      'The projector lens is intact. Want me to spread your scan over forty-two metres?'
    ),
    t(
      'Протяну тросы вдоль берегов и в метро. Бежать можно без устали.',
      'Ich spanne Zugseile am Kanal und in der Metro. Damit geht euch beim Sprinten nie die Luft aus.',
      'I’ll rig tow lines on the banks and in the subway. Sprint without running out of breath.'
    ),
  ][i]
const location = (r: Recording) =>
  [
    t('Автобус 07', 'Bus 07', 'Bus 07'),
    t('Клиника', 'Klinik', 'Clinic'),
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
      t(
        'Архивный эфир. Родные узнали голоса. На остановке раздали варежки и термосы.',
        'Alte Aufnahme. Angehörige erkannten Stimmen und verteilten Handschuhe und Tee an der Haltestelle.',
        'Earlier broadcast. Families recognised voices. They handed out mittens and tea at the bus stop.'
      ),
      t(
        'Архивный эфир. Имена закрыты шумом. В графе «пассажиры» Руслан нарисовал звёзды.',
        'Alte Aufnahme. Rauschen verdeckt die Namen. Unter „Fahrgäste“ hat Ruslan Sterne gemalt.',
        'Earlier broadcast. Static covers the names. Under “Passengers” Ruslan has drawn stars.'
      ),
      t(
        'Архивный эфир. Слышен приказ из штаба затопить тоннель. Гром выходит в эфир и называет своё имя.',
        'Alte Aufnahme. Die Zentrale befiehlt, den Tunnel zu fluten. Grom nennt seinen Namen im Radio.',
        'Earlier broadcast. Headquarters orders the tunnel flooded. Grom gives his own name on air.'
      ),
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
      t(
        'Шум моря. Под ним постукивает поплавок. На окне школы загорается крохотный оранжевый огонь. Кто-то поднёс к стеклу такой же.',
        'Meeresrauschen. Darunter klopft ein Schwimmer. Im Schulfenster glimmt ein orangefarbener Punkt. Jemand hält den zweiten ans Glas.',
        'Sea noise. A float knocking underneath it. An orange light glows in the school window. Someone’s holding its twin to the glass.'
      ),
    ][r.lead]
  return (
    [
      t(
        'Ложка замолкает на полтакта.',
        'Der Löffel schweigt einen halben Takt.',
        'The spoon goes quiet for half a bar.'
      ),
      t(
        'Бумажное море на миг замирает.',
        'Das Papiermeer steht einen Moment still.',
        'The paper sea falls still for a moment.'
      ),
      t('Поплавок повис над водой.', 'Der Schwimmer hängt über dem Wasser.', 'The float hangs above the water.'),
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
  if (r.mode === 1)
    return t(
      'Вместо списка в приёмнике шуршит море. Водитель рисует на полях звёзды, по одной на каждого пассажира.',
      'Im Empfänger rauscht das Meer. Der Fahrer zeichnet Sterne an den Rand, einen für jeden Fahrgast.',
      'The receiver plays the sound of the sea. The driver draws stars in the margin, one for each passenger.'
    )
  return r.groups === 7
    ? t(
        'У автобуса спорят, кого обнять первым. Когда наконец договариваются, всех обнимают второй раз.',
        'Am Bus streiten sie, wen sie zuerst umarmen sollen. Als sie sich einigen, sind schon alle zum zweiten Mal dran.',
        'They argue over who gets the first hug. By the time they’ve settled it everyone’s had two.'
      )
    : t(
        'К автобусу приходят родные. Никто не хочет уходить домой. Снимают с дверей ручки и вяжут носилки для последней группы.',
        'Die Familien kommen zum Bus. Niemand will nach Hause. Sie montieren Türklinken ab und bauen Tragen für die letzte Gruppe.',
        'Families gather by the bus. Nobody wants to go home. They take the handles off doors and lash stretchers together for the last group.'
      )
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
      'С маяка Вера повторяет последние ноты в обратном порядке. Ложка звякает о белую кружку. «Чайник ставишь ты».',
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
