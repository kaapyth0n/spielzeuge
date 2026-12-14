import { studioQuestion, windowReply } from './window-seat'
import { furniture } from './port-indoors'
import { contacts, line, type Text } from './story'
import type { Tide } from './tide'
import { fieldObjects, nextLine, switchLine, stage, type RadioSave } from './port-probe-state'
import { clue, radioNear, radioObjective, traced } from './port-probe-scan'

type Choice = { key: string; label: Text }
export type RadioTalk = { title: Text; person: number; line: Text; choices: Choice[] }
const choice = (key: string, ru: string, de: string, en: string): Choice => ({ key, label: line(ru, de, en) })
const titles: Record<string, Text> = {
  mixer: line('Монтажный пульт', 'Mischpult', 'Mixing desk'),
  tape: line('Сторона Б', 'Seite B', 'Side B'),
  ticket: line('Билет вместо чека', 'Fahrkarte statt Bon', 'A ticket for a receipt'),
  jukebox: line('Радиола', 'Musikbox', 'Jukebox'),
  ...Object.fromEntries(fieldObjects.map((o) => [o.id, o.name])),
}
const close = choice('back', 'Ещё раз', 'Noch mal', 'Again')
const impacts = choice('knock', 'Стук', 'Klopfen', 'Tap')
const ring = choice('ring', 'Звон', 'Klingeln', 'Ring')
const voice = choice('play', 'Прослушать', 'Anhören', 'Play')
const explain = choice('how', 'Как найти сигнал?', 'Wie finde ich das Signal?', 'How do I find it?')
const use = choice('arm', 'Включить приёмник', 'Empfänger einschalten', 'Switch on the receiver')
const sync = choice('sync', 'Сравнить дорожки', 'Spuren vergleichen', 'Compare the tracks')

function face(g: Tide, id: string): number {
  return id === 'nika' ? 5 : id === 'kira' ? (g.crew.hero === 2 ? 1 : 2) : -1
}
function page(g: Tide, id: string, text: Text, ...choices: Choice[]): RadioTalk {
  const person = face(g, id)
  const title = person >= 0 ? contacts[person][0] : titles[id] ?? titles.mixer
  return { person, title, line: text, choices }
}

function host(g: Tide, id: string): RadioTalk {
  const r = g.p.radio,
    n = nextLine(r)
  if (id === 'nika') return studioQuestion(g, explain)
  const ruslan = face(g, id) === 1
  if (n === 3)
    return page(
      g,
      id,
      ruslan
        ? line(
            'Вера попросила остановиться у причала. Первый раз за три года мне есть кого ждать.',
            'Vera bat mich, am Anleger zu halten. Zum ersten Mal seit drei Jahren warte ich auf jemanden.',
            'Vera asked me to stop at the pier. For the first time in three years I have someone to wait for.'
          )
        : line(
            'Знаешь, что Вера спросила первым делом? Открыты ли мы по воскресеньям. Ради неё откроюсь.',
            'Weißt du, was Vera zuerst fragte? Ob wir sonntags offen haben. Für sie mache ich auf.',
            'Know what Vera asked first? Are we open on Sundays? For her, I’ll open.'
          )
    )
  // Salt remembers evidence brought in from the street, even when the
  // player hasn't been to the studio or turned the receiver on here.
  if (r.relay && !r.bus)
    return page(
      g,
      id,
      ruslan
        ? line(
            'Узнаю этот щелчок. Кира, первый звонок на линии всегда принимали у склада. В студии кассета с номером.',
            'Das Klicken kenne ich. Kira, der erste Anruf ging immer ans Lager. Im Studio liegt das Band mit der Nummer.',
            'I know that click. Kira, the warehouse always took the first call. The number’s on a tape at the studio.'
          )
        : line(
            'Линия «Кино» снова жива? А у меня касса напечатала старый номер. Телефон у склада, 89,2. Звонившая всегда стучала три раза.',
            'Seit die Kinoleitung steht, druckt meine Kasse die alte Nummer. Lagertelefon, 89,2. Die Anruferin klopfte immer dreimal.',
            'Since you fixed the cinema line, my till prints the old number. Warehouse phone, 89.2. The caller always tapped three times.'
          ),
      choice('seek0', 'Записать номер', 'Nummer notieren', 'Note the number')
    )
  if (!r.relay && (r.bus || r.clues & (clue.contact | clue.callbox | clue.cabinet | clue.buoy) || traced(r, 1)))
    return page(
      g,
      id,
      r.clues & clue.buoy
        ? ruslan
          ? line(
              'На буе те же номера, что на твоих чеках? Посмотри на штамп, Кира.',
              'Dieselben Nummern an der Boje und auf deinen Bons? Sieh dir den Stempel an, Kira.',
              'Same numbers on the buoy and your receipts? Check the stamp, Kira.'
            )
          : line(
              'Ты нашёл на буе мой номер? Я каждый вечер оставляю им линию. Посмотри, что выбито на чеке.',
              'Meine Nummer steht auf der Boje? Jeden Abend halte ich ihnen die Leitung frei. Schau auf den Bon.',
              'My number’s on the buoy? Every evening I keep a line free for them. Look at the receipt.'
            )
        : ruslan
        ? line(
            'Слышала щелчок, Кира? Линия к северному шкафу жива. На чеке у стола остался штамп дежурного.',
            'Hörst du das Klicken, Kira? Die Leitung zum Nordkasten steht. Auf dem Bon beim Tisch ist noch der Dienststempel.',
            'Hear that click, Kira? The north cabinet is live. Check the duty stamp on the receipt by the table.'
          )
        : line(
            'Щелчок, а потом тишина. Так она и звонила. Какую лампу оставить в северном шкафу, я пометила на чеке у столика.',
            'Ein Klick, dann Stille. Genau wie damals. Auf dem Bon beim Tisch steht, welche Lampe im Nordkasten anbleiben muss.',
            'A click, then silence. Just like her calls. The receipt by the table says which lamp to leave on in the north cabinet.'
          ),
      choice('order', 'Кто прислал заказ?', 'Wer hat bestellt?', 'Who placed the order?'),
      choice('music', 'Почему молчит радиола?', 'Warum ist die Musikbox aus?', 'Why is the jukebox quiet?')
    )
  return page(
    g,
    id,
    ruslan
      ? line(
          'Кира, я чинил твой кассовый аппарат. Теперь он печатает билеты на мой автобус. Хорошо хоть деньги не берёт.',
          'Kira, ich habe deine Kasse repariert. Jetzt druckt sie Fahrkarten für meinen Bus. Wenigstens nimmt sie kein Geld.',
          'Kira, I fixed your till. Now it prints tickets for my bus. At least it doesn’t charge anyone.'
        )
      : line(
          'Руслан починил кассу. Теперь вместо суммы она печатает остановки. Зато я знаю, откуда приходит заказ на сорок две порции.',
          'Ruslan hat die Kasse repariert. Jetzt druckt sie Haltestellen statt Preise. Dafür weiß ich, woher die Bestellung für 42 kommt.',
          'Ruslan fixed the till. It prints bus stops instead of prices. At least I know who ordered forty-two dinners.'
        ),
    choice('order', 'Кто прислал заказ?', 'Wer hat bestellt?', 'Who placed the order?'),
    choice('music', 'Почему молчит радиола?', 'Warum ist die Musikbox aus?', 'Why is the jukebox quiet?')
  )
}

function furnishing(g: Tide, id: string): RadioTalk {
  if (id === 'nika' || id === 'kira') return host(g, id)
  if (id === 'mixer')
    return page(
      g,
      id,
      line(
        'Один канал подписан «Линия», второй — «Улица». На общем выходе согласные двоятся.',
        'Ein Kanal heißt „Leitung“, der andere „Straße“. Im Gesamtmix kommen die Konsonanten doppelt.',
        'One channel says “Line”, the other “Street”. On the master, every consonant sounds twice.'
      ),
      sync,
      explain
    )
  if (id === 'tape')
    return page(
      g,
      id,
      line(
        'Вместо карандаша в катушку вставлена чайная ложка. На наклейке рукой Веры написано «Седьмой вниз».',
        'Im Wickelkern steckt ein Teelöffel. Auf dem Etikett steht in Veras Schrift „Sieben runter“.',
        'There’s a teaspoon in the spool. Vera’s handwriting on the label says “Seven down”.'
      ),
      voice,
      choice('flip', 'Перевернуть кассету', 'Kassette wenden', 'Flip the tape')
    )
  if (id === 'ticket')
    return page(
      g,
      id,
      line(
        'Рейс 7. Цех 11 · Кино 14 · Док 17. Под итогом 42 ещё одна строка. «Билет 0. Кипяток без сахара».',
        'Linie 7. Werk 11 · Kino 14 · Dock 17. Unter der Summe 42 steht noch etwas. „Fahrkarte 0. Heißes Wasser ohne Zucker.“',
        'Route 7. Works 11 · Cinema 14 · Dock 17. One more line under the total of 42. “Ticket 0. Hot water, no sugar.”'
      ),
      choice('stamp', 'Поднести штамп к свету', 'Stempel ins Licht halten', 'Hold the stamp to the light')
    )
  return page(
    g,
    id,
    line(
      'Вместо названий песен под стеклом висят адреса убежищ. Лампочка «Кино» тлеет даже без монеты.',
      'Unter Glas stehen Adressen von Schutzräumen statt Liedtiteln. „Kino“ leuchtet auch ohne Münze.',
      'Shelter addresses have replaced the song titles. The Cinema lamp glows even with no coin in the slot.'
    ),
    voice,
    choice('dial', 'Повернуть ручку', 'Am Knopf drehen', 'Turn the dial')
  )
}

function phone(g: Tide): RadioTalk {
  const r = g.p.radio,
    id = 'callbox'
  if (r.bus)
    return page(
      g,
      id,
      r.bus === 1
        ? line(
            'В трубке водитель сверяет маршрут. Каждые 19 секунд автобус может увести патруль от группы.',
            'Im Hörer prüft der Fahrer die Route. Alle 19 Sekunden kann der Bus die Patrouille von der Gruppe weglocken.',
            'The driver is checking the route. Every 19 seconds the bus can draw a patrol off your group.'
          )
        : line(
            'Батарейный отсек пуст. На крышке две чашки, одна с отбитой ручкой.',
            'Das Batteriefach ist leer. Auf dem Deckel zwei Tassen, eine ohne Henkel.',
            'The battery slot is empty. Two cups are etched into its lid. One has a broken handle.'
          )
    )
  if (r.clues & clue.contact)
    return page(
      g,
      id,
      !(r.clues & clue.tape) || r.relay
        ? line(
            '«Ника, оставь место у окна». Смех. Щелчок. И снова тот же вдох до хрипа. Внутри трубки крутится крошечная катушка. На ней дата наводнения.',
            '„Nika, halt mir einen Fensterplatz frei.“ Lachen. Klick. Wieder derselbe raue Atemzug. Im Hörer dreht sich eine winzige Spule. Darauf das Datum der Flut.',
            '“Nika, save me a window seat.” A laugh. A click. The same ragged breath again. A tiny reel spins in the handset. It bears the date of the flood.'
          )
        : line(
            '«Ника, оставь место у окна». Вера смеётся. Точно тот же вдох, что на плёнке. Телефон склеил ответ из старых звонков. Под трубкой застрял чек из «Соли».',
            '„Nika, halt mir einen Fensterplatz frei.“ Vera lacht. Genau der Atemzug vom Band. Die Antwort besteht aus alten Anrufen. Unter dem Hörer steckt ein Bon aus dem Salz.',
            '“Nika, save me a window seat.” Vera laughs. The exact breath from the tape. The phone spliced old calls into an answer. A Salt receipt is wedged under the cradle.'
          ),
      choice(
        'bus',
        'Подключить автобус · защита группы',
        'Bus anschließen · Gruppenschutz',
        'Connect the bus · protect escorts'
      ),
      choice('cell', 'Забрать батарею · +1 в сеть', 'Zelle entnehmen · +1 fürs Netz', 'Take the cell · +1 for the grid')
    )
  return page(
    g,
    id,
    line(
      '«Я жду автобус, Ника». Гудок прерывается тремя тихими щелчками. Чем ответить?',
      '„Ich warte auf den Bus, Nika.“ Drei leise Klicks unterbrechen den Ton. Wie antwortest du?',
      '“I’m waiting for the bus, Nika.” Three soft clicks interrupt the dial tone. How do you answer?'
    ),
    impacts,
    ring
  )
}

function cabinet(g: Tide): RadioTalk {
  const { radio: r } = g.p,
    id = 'relay'
  if (r.relay)
    return page(
      g,
      id,
      r.relay === 1
        ? line(
            'Зелёный провод уходит к клинике. Стекло шкафа тёплое.',
            'Das grüne Kabel führt zur Klinik. Das Glas ist warm.',
            'The green cable runs to the clinic. The glass feels warm.'
          )
        : line(
            'Осциллограф рисует ровную линию. Теперь патруль не услышит твой запрос дальности.',
            'Die Linie auf dem Oszilloskop ist flach. Die Patrouille hört deine Entfernungsmessung nicht mehr.',
            'A flat line on the scope. Patrols can no longer hear your ranging calls.'
          )
    )
  if (r.patch === 2)
    return page(
      g,
      id,
      !(r.clues & clue.ticket) || !r.bus
        ? line(
            'На ленте из шкафа — «Билет 0. Проба голоса. Повторять до ответа». Три года автомат отдавал команды чужим голосом. Ниже кто-то от руки приписал «Она просила чай».',
            'Der Streifen aus dem Kasten trägt den Aufdruck „Fahrkarte 0. Stimmprobe. Bis zur Antwort wiederholen.“ Drei Jahre gab ein Automat damit Befehle. Mit Bleistift darunter „Sie wollte Tee“.',
            'The cabinet prints a strip. “Ticket 0. Voice test. Repeat until answered.” For three years a machine issued orders in a borrowed voice. Someone pencilled in “She asked for tea.”'
          )
        : line(
            'Билет 0 оказался тестом связи. Программа рейса 7 три года выдавала слова Веры за команды диспетчера. На обороте чека проступили частоты гидрофона. 88,8 и 91,0.',
            'Fahrkarte 0 war ein Leitungstest. Drei Jahre lang nutzte Linie 7 Veras Worte als Leitstellenbefehle. Unten auf dem Bon erscheinen die Frequenzen des Hydrofons. 88,8 und 91,0.',
            'Ticket 0 was a line test. Route 7 has used Vera’s words for dispatch orders for three years. Two hydrophone frequencies surface on the receipt. 88.8 and 91.0.'
          ),
      g.active(4)
        ? choice('clinic', 'Отдать резерв сети · +1 батарея', 'Reserve ans Netz · +1 Zelle', 'Feed the grid · +1 cell')
        : choice('clinic', 'Запитать клинику', 'Klinik versorgen', 'Power the clinic'),
      choice(
        'veil',
        'Скрыть запросы от патруля',
        'Anfragen vor Patrouillen verbergen',
        'Mask ranging calls from patrols'
      )
    )
  const preview = (mask: number) => [1, 2, 4].map((bit) => (mask & bit ? '●' : '○')).join('\u2009')
  const lamps = preview(r.patch) + '\u2003'
  const seen = !!(r.clues & (clue.ticket | clue.kira | clue.jukebox))
  return page(
    g,
    id,
    line(
      lamps +
        (seen ? 'Оставь только «Кино».' : 'Оставь одну лампу. Стекло над II в копоти. Подсказка на чеке в «Соли».') +
        ' На клавишах показан результат.' +
        (r.fuse ? ' Погаснут все — тревога.' : ' Первый сбой примет предохранитель.'),
      lamps +
        (seen ? 'Nur Kino soll leuchten.' : 'Eine Lampe soll leuchten. Ruß über II. Hinweis auf dem Bon im Salz.') +
        ' Tasten zeigen den nächsten Stand.' +
        (r.fuse ? ' Alle aus löst Alarm aus.' : ' Einmal schützt die Sicherung.'),
      lamps +
        (seen ? 'Leave only Cinema lit.' : 'Leave one light on. Soot above II. Check the Salt receipt for a clue.') +
        ' Each key shows the next lights.' +
        (r.fuse ? ' All dark triggers an alarm.' : ' A fuse covers the first blackout.')
    ),
    ...[3, 7, 6].map((mask, i) => {
      const lights = '\n' + preview(r.patch ^ mask)
      return choice(
        ['left', 'middle', 'right'][i],
        ['Ⅰ Цех', 'Ⅱ Кино', 'Ⅲ Док'][i] + lights,
        ['Ⅰ Werk', 'Ⅱ Kino', 'Ⅲ Dock'][i] + lights,
        ['Ⅰ Works', 'Ⅱ Cinema', 'Ⅲ Dock'][i] + lights
      )
    })
  )
}

function buoy(g: Tide): RadioTalk {
  const r = g.p.radio,
    id = 'buoy'
  if (r.vera)
    return page(
      g,
      id,
      r.vera === 1
        ? line(
            '«Вера на связи. Вижу огни автобуса. Веди людей, я их прикрою».',
            '„Hier Vera. Ich sehe die Lichter vom Bus. Bring die Leute rüber, ich gebe Deckung.“',
            '“Vera here. I see the lights of the bus. Bring them over. I’ll cover them.”'
          )
        : line(
            '«Ника, если ты ещё не спишь, поставь нашу песню. С начала».',
            '„Nika, falls du noch wach bist, spiel unser Lied. Von Anfang an.“',
            '“Nika, if you’re still awake, play our song. From the start.”'
          )
    )
  if (!(r.clues & clue.cut) || (!r.pattern && r.round < 2))
    return page(
      g,
      id,
      line(
        'Оба провода уходят под пирс. Один подключён к программе эвакуации, второй к микрофону в воде. В наушниках снова тот же смех.',
        'Beide Kabel verschwinden unter dem Pier. Eines führt zum Evakuierungsprogramm, das andere zu einem Mikrofon im Wasser. Wieder dieses Lachen.',
        'Two leads vanish under the pier. One runs to the evacuation system, one to a microphone in the water. There’s that laugh again.'
      ),
      choice('cut', 'Отсоединить запись', 'Aufnahme trennen', 'Disconnect the recording')
    )
  if (r.round < 2) return challenge(g)
  if (!(r.clues & clue.reply)) {
    return page(
      g,
      id,
      line(
        'Ответ совпал. О борт звякает ложка. «Кому чай?» У Ники срывается голос. «Вера…»',
        'Die Antwort stimmt. Ein Löffel klirrt am Rumpf. „Wer will Tee?“ Nikas Stimme bricht. „Vera…“',
        'A match. A spoon strikes the hull. “Who wants tea?” Nika’s voice breaks. “Vera…”'
      ),
      choice('reply', 'Спросить, где она', 'Frag, wo sie ist', 'Ask where she is')
    )
  }
  return page(
    g,
    id,
    line(
      '«Я жива. На ремонтной барже. Три года патруль держит нас в заливе, а автомат глотал мои звонки». За стеклом Ника смеётся и плачет. Усилитель потянет одну линию.',
      '„Ich lebe. Auf dem Reparaturschiff. Die Patrouille hält uns seit drei Jahren in der Bucht fest. Der Automat hat meine Anrufe geschluckt.“ Nika lacht und weint. Der Verstärker schafft eine Leitung.',
      '“I’m alive. On the repair barge. Patrols have kept us in the bay for three years. The system swallowed my calls.” Nika laughs and cries. The amp can carry one line.'
    ),
    choice('cover', 'Вера прикроет эвакуацию', 'Vera deckt die Evakuierung', 'Vera covers the evacuation'),
    choice(
      'private',
      'Личная волна · ускорить импульс',
      'Privatkanal · schnellerer Puls',
      'Private line · faster pulse'
    )
  )
}

function horn(g: Tide): RadioTalk {
  const r = g.p.radio
  return page(
    g,
    'horn',
    r.muted
      ? line(
          'Уличное эхо отключено. На решётке виден след от круглой наклейки с семёркой.',
          'Das Straßenecho ist aus. Auf dem Gitter erkennt man den Abdruck einer Sieben.',
          'The street echo is off. A round sticker with a seven has left a mark on the grille.'
        )
      : line(
          'Динамик повторяет объявления на 380 мс позже. Он перекрывает слабый голос с набережной. Регулятор доступен снизу.',
          'Der Lautsprecher wiederholt Durchsagen 380 ms später. Die leise Stimme vom Kai geht unter. Der Regler ist unten.',
          'The horn repeats announcements 380 ms late, masking a faint voice from the quay. The dial is underneath.'
        ),
    r.muted
      ? choice('unmute', 'Вернуть эхо', 'Echo einschalten', 'Restore echo')
      : choice('mute', 'Заглушить эхо', 'Echo ausschalten', 'Silence echo')
  )
}

const seek = [
  choice('seek0', 'Телефон · 89,2', 'Telefon · 89,2', 'Phone · 89.2'),
  choice('seek1', 'Шкаф · 91,3', 'Kasten · 91,3', 'Cabinet · 91.3'),
]
function field(g: Tide, id: string): RadioTalk {
  const i = fieldObjects.findIndex((o) => o.id === id),
    r = g.p.radio
  if (i === 3) return horn(g)
  if (i === 0 && !r.bus && !traced(r, 0)) {
    if (!(r.clues & clue.callbox))
      return page(
        g,
        id,
        line(
          'Красная трубка подпрыгивает на рычаге. Три коротких звонка. На шнуре бумажная бирка «89,2».',
          'Der rote Hörer hüpft auf der Gabel. Dreimal kurzes Klingeln. Am Kabel hängt ein Schild mit der Zahl 89,2.',
          'The red handset jumps in its cradle. Three short rings. A paper tag on the cord reads 89.2.'
        ),
        choice('lift', 'Снять трубку', 'Abheben', 'Pick up'),
        use
      )
    return page(
      g,
      id,
      line(
        '«Ника, оставь…» Щелчок. Снова начало фразы. На проводе бирка «Ответ через FM». Настрой 89,2 и сними пеленг у трубки.',
        '„Nika, halt mir…“ Klick. Der Satz beginnt von vorn. Am Kabel steht „Antwort über FM“. Stell 89,2 ein und peile am Hörer.',
        '“Nika, save me…” Click. The sentence starts again. A tag on the wire reads “Reply via FM”. Tune to 89.2 and take a bearing here.'
      ),
      use
    )
  }
  if (i === 1 && !r.relay && !traced(r, 1))
    return page(
      g,
      id,
      line(
        'Гул нарастает. Два щелчка. Из щели ползёт чек «Соли». Под ним инструкция. Настрой FM на 91,3 и сними пеленг прямо у шкафа.',
        'Das Summen schwillt an. Zwei Klicks. Ein Bon vom Salz rutscht aus dem Schlitz. Darunter steht „FM auf 91,3 stellen und direkt am Kasten peilen“.',
        'A rising hum. Two clicks. A Salt receipt slips out. The instruction underneath reads “Tune FM to 91.3 and take a bearing at the cabinet.”'
      ),
      use
    )
  if (i === 2 && !r.vera) {
    if (!traced(r, 2))
      return page(
        g,
        id,
        line(
          'Слева стучат, справа отзываются. В жёлтом кармане схема двух береговых линий. Сними здесь по пеленгу на 88,8 и 91,0. Замеры останутся в FM.',
          'Links klopft es, rechts antwortet jemand. Im gelben Fach liegt ein Plan der Uferleitungen. Peile hier auf 88,8 und 91,0. FM behält beide Messungen.',
          'A knock on the left. An answer on the right. The yellow pocket holds a shore circuit chart. Take bearings here on 88.8 and 91.0. FM keeps both.'
        ),
        use
      )
    if (!r.bus || !r.relay)
      return page(
        g,
        id,
        line(
          'Тук, звон. В ответ — звон, тук. Кто-то повторяет звуки с конца. Замеры сохранены. Для ответа нужны обе линии на берегу. Какую проверить?',
          'Klopfen, Klingeln. Die Antwort kommt rückwärts. Klingeln, Klopfen. Messungen gespeichert. Zum Antworten brauchst du beide Uferleitungen. Welche prüfst du?',
          'Tap, ring. Back comes ring, tap. Someone repeats the sounds in reverse. Bearings saved. You need both shore lines to reply. Which will you trace?'
        ),
        ...seek.filter((_, k) => (k === 0 ? !r.bus : !r.relay))
      )
  }
  return i === 0 ? phone(g) : i === 1 ? cabinet(g) : buoy(g)
}

export function radioTalk(g: Tide, id: string): RadioTalk {
  return fieldObjects.some((o) => o.id === id) ? field(g, id) : furnishing(g, id)
}

function conversation(g: Tide, id: string, key: string): RadioTalk {
  const { radio: r } = g.p
  const answer = (ru: string, de: string, en: string) => page(g, id, line(ru, de, en), close)
  const ruslan = face(g, id) === 1
  if (key === 'tea' && (g.p.berth || g.p.keepsakes & 16))
    return answer(
      'Обе белые. Но Вера всегда стучала ложкой по краю. У неё на ободке целая азбука.',
      'Beide sind weiß. Vera hat immer mit dem Löffel an den Rand geklopft. In ihrer Tasse steht ein ganzes Alphabet.',
      'Both white. Vera was always tapping the rim with her spoon. Hers has a whole alphabet of little chips.'
    )
  if (key === 'tea')
    return answer(
      'Обе белые. Но я ведь не собираюсь ей уступать.',
      'Beide sind weiß. Aber deswegen gebe ich noch lange nicht nach.',
      'Both white. I’m still not giving in.'
    )
  if (key === 'game')
    return answer(
      'Она стучит, я повторяю в обратном порядке. В конце Вера звякает ложкой. Проигравшая ставит чайник.',
      'Sie klopft, ich wiederhole es rückwärts. Am Ende klirrt Veras Löffel. Wer verliert, kocht Tee.',
      'She taps a pattern. I play it backwards. At the end she clinks her spoon. Loser puts the kettle on.'
    )
  if (key === 'roll')
    return answer(
      'В диспетчерской. Часть звонков почему-то уходит на кухню «Соли». Попроси показать последний чек.',
      'In der Leitstelle. Manche Anrufe landen in der Küche vom Salz. Schau dir den letzten Bon an.',
      'At dispatch. Somehow half the calls go to Salt’s kitchen. Ask to see the last receipt.'
    )
  if (id === 'nika') {
    const reply = windowReply(g, key)
    if (reply) return reply
  }
  if (key === 'how') {
    switchLine(r, nextLine(r))
    if (stage(r) === 0) r.clues |= clue.nika
    r.on = true
    return stage(r) === 0
      ? answer(
          'На улице уйди на семь делений вниз от 89,9. Поворачивайся до пика. Замри, сними луч, отойди поперёк улицы и повтори. На карте лучи пересекутся.',
          'Draußen sieben Schritte unter 89,9. Dreh dich zum stärksten Signal. Peile im Stand, geh quer über die Straße und peile noch mal. Die Linien kreuzen sich auf der Karte.',
          'Outside, go seven clicks below 89.9. Turn to the peak. Stand still, take a bearing, cross the street and repeat. The lines meet on your map.'
        )
      : page(g, id, radioObjective(r), close)
  }
  if ((id === 'kira' || id === 'ticket' || id === 'jukebox') && !r.relay) {
    switchLine(r, 1)
    r.on = true
  } else if ((id === 'tape' || id === 'mixer') && !r.bus) switchLine(r, 0)
  if (key === 'order') {
    r.clues |= clue.kira
    return ruslan
      ? answer(
          'Заказ получен по линии кинотеатра. Четырнадцать мест. Для шкафа на севере настрой FM на 91,3 и сними два пеленга с разных мест.',
          'Der Auftrag kam über die Kinoleitung. Vierzehn Plätze. Die Kanalnummer habe ich hinten auf die Fahrkarte gestempelt.',
          'Order came down the cinema line. Fourteen seats. For the north cabinet, take bearings on 91.3 from two places.'
        )
      : answer(
          'Кинотеатр. У них четырнадцать мест. Шкаф на севере. Два пеленга на 91,3 с разных мест, и он твой. А Вера всегда пила из блюдца.',
          'Das Kino. Vierzehn Plätze. Peile den Nordkasten von zwei Stellen auf 91,3 an. Vera trank immer aus der Untertasse.',
          'The cinema. Fourteen seats. Take two bearings on 91.3 from different places to find the north cabinet. Vera always drank from the saucer.'
        )
  }
  if (key === 'music')
    return answer(
      'Она включается, когда идёт перекличка. Нажми на светящуюся клавишу и послушай, кто просит чай.',
      'Sie geht beim Appell an. Drück die leuchtende Taste und hör, wer Tee bestellt.',
      'It starts up at roll call. Press the lit key and listen for whoever asks for tea.'
    )
  if (key === 'sync') {
    r.on = true
    r.clues |= clue.mixer
    return answer(
      'Интервал 380 мс. Это уличный репродуктор за домом рядом с «Солью». Пульт запомнил задержку. Теперь луч быстрее фиксируется за стеной.',
      '380 ms Abstand. Der Lautsprecher hinter dem Nachbarhaus vom Salz. Mit dieser Verzögerung rastet die Peilung hinter Mauern schneller ein.',
      'A 380 ms gap. The street horn behind the building next to Salt. Delay saved. Your receiver now locks faster through walls.'
    )
  }
  if (id === 'tape') {
    r.clues |= clue.tape
    r.on = true
    return key === 'flip'
      ? answer(
          'На обороте гравировка. «89,2. Телефон у склада. Три коротких удара. Не забудь ложку».',
          'Hinten eingeritzt. „89,2. Telefon am Lager. Dreimal kurz klopfen. Löffel mitbringen.“',
          'Scratched on the back. “89.2. Warehouse phone. Three short taps. Bring a spoon.”'
        )
      : answer(
          'Вера смеётся, коротко вдыхает и просит место у окна. На третьем стуке щёлкает нож монтажного стола.',
          'Vera lacht, holt kurz Luft und bittet um einen Fensterplatz. Beim dritten Klopfen klickt das Schnittmesser.',
          'Vera laughs, takes a breath and asks for a window seat. On the third tap a splicing blade clicks.'
        )
  }
  if (id === 'ticket') {
    r.on = true
    r.clues |= clue.ticket
    return answer(
      '«Кино» · 91,3. Сними два пеленга с разных мест на улице. В шкафу оставь только среднюю лампу.',
      '„Kino“ · 91,3. Peile draußen von zwei Stellen aus. Im Kasten darf nur die mittlere Lampe leuchten.',
      '“Cinema” · 91.3. Take bearings from two spots outside. Leave only the middle light on in the cabinet.'
    )
  }
  r.on = true
  r.clues |= clue.jukebox
  return key === 'dial'
    ? answer(
        'Кино — четырнадцать щелчков вверх от 89,9. На пятнадцатом играет уличное эхо. Слышишь лишний удар?',
        'Kino liegt vierzehn Schritte über 89,9. Beim fünfzehnten hörst du das Straßenecho. Merkst du den zusätzlichen Schlag?',
        'Cinema is fourteen clicks above 89.9. The fifteenth picks up the street echo. Hear the extra tap?'
      )
    : answer(
        'После последнего имени женщина просит поставить кипяток. Сквозь её голос слышно, как вода плещется о железный борт.',
        'Nach dem letzten Namen bittet eine Frau um heißes Wasser. Hinter ihrer Stimme schwappt Wasser gegen einen Metallrumpf.',
        'After the last name, a woman asks for hot water. Behind her voice you can hear water lap against a metal hull.'
      )
}

function resetBand(r: RadioSave) {
  switchLine(r, nextLine(r))
  r.peak = r.lock = 0
  if (r.bus) r.taps = ''
  r.on = true
}
function alarm(g: Tide) {
  g.patrol.broadcast(g, 24, 3.5)
}

function atPhone(g: Tide, key: string): RadioTalk {
  const { radio: r } = g.p
  if (key === 'bus' || key === 'cell') {
    r.bus = key === 'bus' ? 1 : 2
    if (r.bus === 2) g.p.reserve++
    g.gain(90, 45)
    resetBand(r)
    if (r.relay)
      return result(
        g,
        'callbox',
        r.bus === 1
          ? line(
              'Автобус прикроет группу раз в 19 секунд.',
              'Der Bus schützt die Gruppe alle 19 Sekunden.',
              'The bus covers your group every 19 seconds.'
            )
          : line('Батарея в сети.', 'Die Zelle speist das Netz.', 'The battery feeds the grid.')
      )
    return page(
      g,
      'callbox',
      r.bus === 1
        ? line(
            'Автобус уведёт патруль от твоей группы раз в 19 секунд. На чеке из «Соли» остался мокрый отпечаток пальца.',
            'Der Bus lenkt die Patrouille alle 19 Sekunden von deiner Gruppe ab. Auf dem Bon aus dem Salz ist ein nasser Fingerabdruck.',
            'The bus will distract patrols every 19 seconds during an escort. A wet fingerprint marks the receipt from Salt.'
          )
        : line(
            'В сети появилась свободная батарея. В крышке зажат второй экземпляр чека из «Соли».',
            'Eine Zelle mehr im Netz. Unter dem Deckel klemmt ein zweiter Bon aus dem Salz.',
            'One spare cell for the grid. A second copy of the receipt from Salt is caught in the lid.'
          )
    )
  }
  if (key === 'ring') {
    r.taps = ''
    return page(
      g,
      'callbox',
      line(
        'Ответил гудок таксофона. Тут нужна детская игра сестёр. Попробуй короткие удары.',
        'Nur der Wählton. Versuch das Spiel der Schwestern mit kurzen Schlägen.',
        'Just a dial tone. Try the sisters’ game with short taps.'
      ),
      impacts,
      ring
    )
  }
  r.taps += '.'
  if (r.taps.length >= 3) {
    r.clues |= clue.contact
    r.taps = ''
    return phone(g)
  }
  return page(
    g,
    'callbox',
    r.taps.length === 1
      ? line('Тук. В трубке шуршит лента.', 'Klopf. Im Hörer rauscht ein Band.', 'Tap. Tape rustles in the receiver.')
      : line(
          'Тук. Тук. Загорается третья лампа.',
          'Klopf. Klopf. Die dritte Lampe leuchtet.',
          'Tap. Tap. A third light comes on.'
        ),
    impacts,
    ring
  )
}

function result(g: Tide, id: string, effect: Text) {
  const r = g.p.radio
  const lead = !r.bus
    ? line(
        'На проводе номер телефона у склада · 89,2.',
        'Am Kabel steht die Nummer des Lagertelefons · 89,2.',
        'The cable bears the warehouse phone number · 89.2.'
      )
    : traced(r, 2)
    ? line(
        'Оба замера на месте. Вернись к бую на южном берегу.',
        'Beide Peilungen liegen vor. Zurück zur Boje am Südufer.',
        'Both bearings are logged. Return to the buoy on the south bank.'
      )
    : radioObjective(r)
  return page(g, id, line(effect.ru + ' ' + lead.ru, effect.de + ' ' + lead.de, effect.en + ' ' + lead.en))
}

function atCabinet(g: Tide, key: string): RadioTalk {
  const p = g.p,
    r = p.radio
  if (key === 'clinic' || key === 'veil') {
    const powered = g.active(4)
    r.relay = key === 'clinic' ? 1 : 2
    if (r.relay === 1) {
      p.reserve++
      if (!powered) {
        p.power |= 1 << 4
        p.wired |= 1 << 4
      }
    }
    resetBand(r)
    g.gain(135, 60)
    return result(
      g,
      'relay',
      r.relay === 2
        ? line(
            'Запросы дальности скрыты от патруля. Батарея занята 14 секунд.',
            'Die Patrouille hört keine Impulse mehr. Die Zelle bleibt 14 Sekunden belegt.',
            'Range pings are masked from patrols. They still tie up a battery for 14 seconds.'
          )
        : powered
        ? line('В сети появилась свободная батарея.', 'Eine freie Zelle im Netz.', 'One spare cell for the grid.')
        : line(
            'В клинике зажглись окна. Теперь туда можно вести людей.',
            'In der Klinik brennt Licht. Du kannst jetzt Menschen dorthin bringen.',
            'The clinic windows light up. You can take people there now.'
          )
    )
  }
  r.patch ^= key === 'left' ? 3 : key === 'middle' ? 7 : 6
  if (!r.patch && !r.fuse) {
    r.fuse = true
    const talk = cabinet(g)
    talk.line = line(
      'Погасло всё. Запасной предохранитель заглушил сирену. Дальше без страховки. Снова нажми среднюю, чтобы вернуть свет.',
      'Alles dunkel. Die Ersatzsicherung hat den Alarm blockiert. Jetzt ist sie durch. Drück die Mitte noch einmal fürs Licht.',
      'All dark. The last fuse cut the siren. There’s no spare now. Press the middle switch to restore the lights.'
    )
    return talk
  }
  if (!r.patch) alarm(g)
  const talk = cabinet(g)
  if (!r.patch)
    talk.line = line(
      'Все лампы погасли. Включилась сирена. Крайние клавиши меняют по две лампы, средняя меняет три.',
      'Alle Lampen aus. Die Sirene heult. Die äußeren Schalter kippen je zwei Lampen, der mittlere drei.',
      'Blackout. The siren sounds. The outside switches flip two lamps each, the middle one flips all three.'
    )
  return talk
}

// Avoid palindromes. Playing the sounds in the same order never wins.
const patterns = [
  ['..-', '.--', '-..', '--.'],
  ['..-.-', '-.--.', '-..--', '.----', '--..-', '.-...', '..--.', '.--.-'],
]
function nextPattern(g: Tide) {
  const r = g.p.radio
  const options = patterns[r.round]
  const index = Math.floor(g.p.clock * 31) + r.bus * 3 + r.relay * 7
  r.pattern = options[index % options.length]
  r.assist = false
  r.taps = ''
  r.mistake = false
}
function challenge(g: Tide, replay = false) {
  const r = g.p.radio
  const prefix = r.round + 1 + ' / 2\u2003'
  const show = (a: string, b: string) => [...r.pattern].map((v) => (v === '.' ? '● ' + a : '━ ' + b)).join('\u2002')
  const reply = [...r.taps].map((v) => (v === '.' ? '●' : '━')).join(' ')
  const progress = r.taps.length + 1 + ' / ' + r.pattern.length
  // Speak the sounds too. The pattern stays on screen, even during input
  // or after reopening the receiver with audio unavailable.
  const prompt = r.mistake
    ? line(
        'Ритм не совпал. ' +
          show('стук', 'звон') +
          '. Подсказка включена. Верные звуки остаются. Играй с конца по одному. Шаг ' +
          progress +
          '.',
        'Rhythmus verfehlt. ' +
          show('Klopf', 'Kling') +
          '. Hilfe aktiv. Richtige Töne bleiben. Rückwärts, Ton für Ton. Schritt ' +
          progress +
          '.',
        'Rhythm missed. ' +
          show('tap', 'ring') +
          '. Help is on. Correct notes kept. Reverse, one sound at a time. Step ' +
          progress +
          '.'
      )
    : replay || !r.taps.length
    ? line(
        prefix +
          show('стук', 'звон') +
          (r.assist ? '. С конца, по одному звуку. Шаг ' : '. С конца, весь ответ целиком. Шаг ') +
          progress +
          '.',
        prefix +
          show('Klopf', 'Kling') +
          (r.assist ? '. Rückwärts, Ton für Ton. Schritt ' : '. Ganz rückwärts spielen. Schritt ') +
          progress +
          '.',
        prefix +
          show('tap', 'ring') +
          (r.assist ? '. Reverse, one sound at a time. Step ' : '. Play the entire answer in reverse. Step ') +
          progress +
          '.'
      )
    : line(
        prefix +
          show('стук', 'звон') +
          (r.assist ? '. Верно. ' : '. Ответ с конца · ') +
          reply +
          '   Следующий звук ' +
          progress +
          '.',
        prefix +
          show('Klopf', 'Kling') +
          (r.assist ? '. Richtig. ' : '. Rückwärts · ') +
          reply +
          '   Nächster Ton ' +
          progress +
          '.',
        prefix +
          show('tap', 'ring') +
          (r.assist ? '. Correct. ' : '. Reverse reply · ') +
          reply +
          '   Next sound ' +
          progress +
          '.'
      )
  return page(
    g,
    'buoy',
    prompt,
    impacts,
    ring,
    choice('again', 'Показать и повторить', 'Zeigen und abspielen', 'Show and replay')
  )
}
function atBuoy(g: Tide, key: string): RadioTalk {
  const r = g.p.radio
  if (key === 'cut') {
    r.clues |= clue.cut
    if (r.round >= 2) r.round = 0
    nextPattern(g)
  } else if (key === 'again') {
    r.mistake = false
    return challenge(g, true)
  } else if (key === 'knock' || key === 'ring') {
    const symbol = key === 'knock' ? '.' : '-'
    const answer = [...r.pattern].reverse().join('')
    r.mistake = r.assist && symbol !== answer[r.taps.length]
    if (!r.mistake) r.taps += symbol
    if (r.taps.length === answer.length) {
      // The first pass is a phrase. No per-note oracle (even on reload).
      // On a miss keep just the real prefix and offer guided continuation.
      if (r.taps !== answer) {
        let correct = 0
        while (correct < answer.length && r.taps[correct] === answer[correct]) correct++
        r.taps = r.taps.slice(0, correct)
        r.mistake = r.assist = true
        return challenge(g)
      }
      r.assist = false
      r.round++
      r.taps = r.pattern = ''
      if (r.round < 2) nextPattern(g)
    }
  } else if (key === 'reply') r.clues |= clue.reply
  else {
    r.vera = key === 'cover' ? 1 : 2
    resetBand(r)
    r.freq = 899
    r.nextCover = 0
    g.gain(230, 110)
    return page(
      g,
      'buoy',
      r.vera === 1
        ? line(
            'Вера остаётся на барже. Она прикроет группы и отвлечёт патруль на берегу. Ника ставит на стол две чашки.',
            'Vera bleibt auf dem Schiff und schützt Gruppen und Ufer. Nika stellt zwei Tassen auf den Tisch.',
            'Vera stays on the barge and covers escorts and the waterfront. Nika sets two cups on the table.'
          )
        : line(
            '89,9 принадлежит сёстрам. Пока слушаешь их пешком, импульс заряжается быстрее. Ника ставит на стол две чашки.',
            '89,9 gehört den Schwestern. Wenn du ihnen zu Fuß zuhörst, lädt der Puls schneller. Nika stellt zwei Tassen auf den Tisch.',
            '89.9 belongs to the sisters. Listen on foot to recharge your pulse faster. Nika sets two cups on the table.'
          )
    )
  }
  return buoy(g)
}

/** A stale button cannot pay twice, switch a remote line or skip a puzzle.
 * Return the new page so the UI can narrate it in the current language. */
export function radioChoose(g: Tide, id: string, key: string): RadioTalk {
  const previous = radioTalk(g, id),
    r = g.p.radio
  if ((g.p.room ? furniture(g)?.id : radioNear(g)) !== id || !previous.choices.some((c) => c.key === key))
    return previous
  if (key === 'lift') {
    r.clues |= clue.callbox
    return field(g, 'callbox')
  }
  if (key === 'seek0' || key === 'seek1') {
    if (id === 'buoy') r.clues |= clue.buoy
    switchLine(r, key === 'seek0' ? 0 : 1)
    r.on = true
    return page(g, id, radioObjective(r))
  }
  if (key === 'arm') {
    const n = fieldObjects.findIndex((o) => o.id === id)
    r.seen |= 1 << n
    r.clues |= [0, clue.cabinet, clue.buoy][n]
    switchLine(r, n)
    r.on = true
    const f = n === 0 ? 892 : n === 1 ? 913 : r.marks[0]?.freq === 888 ? 910 : 888
    const band = (f / 10).toFixed(1),
      local = band.replace('.', ',')
    return page(
      g,
      id,
      line(
        'Вернись на улицу. Настрой ' + local + ', стой у корпуса до сигнала и нажми «Пеленг».',
        'Zurück auf die Straße. Stell ' + local + ' ein, bleib am Gehäuse stehen und drück beim Signal „Peilen“.',
        'Back on the street, tune to ' + band + '. Stand by the casing until the signal locks and press Bearing.'
      )
    )
  }
  if (id === 'callbox') return atPhone(g, key)
  if (id === 'relay') return atCabinet(g, key)
  if (id === 'buoy') return atBuoy(g, key)
  if (id === 'horn') {
    r.muted = key === 'mute'
    r.clues |= clue.horn
    return horn(g)
  }
  return conversation(g, id, key)
}
