import { script } from './voice-lines'
import { dist, sites } from './port'
import { signalBase } from './port-script'
import { line, type Text } from './story'
import { bit, hour, night, rescued, type Tide } from './tide'

type Call = { id: number; person: number; line: Text }

const vega = 0,
  ruslan = 1,
  kira = 2,
  sol = 3,
  grom = 4,
  nika = 5

function call(id: number, person: number, ru: string, de: string, en: string): Call {
  return { id, person, line: line(ru, de, en) }
}

// IDs are stable across saves. The diary and live channel share one localized catalogue.
export const calls: Call[] = [
  call(
    0,
    ruslan,
    'В последнем вагоне всегда скрипела дверь. Вот как я по этому скрипу скучаю.',
    'Im letzten Wagen quietschte immer eine Tür. Wie mir das fehlt.',
    'One door in the last carriage always squeaked. I miss that squeak.'
  ),
  call(
    1,
    kira,
    'В вагоне забыли один ботинок. Хозяин уже дал объявление. Ищет второй.',
    'Im Zug lag ein einzelner Schuh. Sein Besitzer hat eine Anzeige aufgegeben. Er sucht den anderen.',
    'One shoe left on the train. Its owner put up a notice. He’s looking for the other one.'
  ),
  call(
    2,
    grom,
    'Вода ушла. На стене чёрточки с датами. Кто-то тут мерил, как растут дети.',
    'Das Wasser ist weg. An der Wand sind Striche mit Datum. Hier hat jemand die Kinder gemessen.',
    'Water’s gone. Little pencil marks on the wall, dates beside them. Somebody’s kids grew up here.'
  ),
  call(
    3,
    nika,
    'Узнала её почерк на бирке. После моего имени вместо запятой маленький месяц.',
    'Ich erkenne ihre Schrift am Anhänger. Hinter meinem Namen ein kleiner Mond statt eines Kommas.',
    'I know her handwriting on that tag. A little crescent moon after my name, where the comma goes.'
  ),
  call(
    4,
    ruslan,
    'Помнишь голос «Осторожно, двери закрываются»? Мама. Записала за один дубль.',
    'Die Stimme von „Zurückbleiben, bitte!“ kennst du, oder? Meine Mutter. Gleich beim ersten Versuch.',
    'Remember the voice that said “Stand clear of the doors”? My mum. Got it in one take.'
  ),
  call(
    5,
    kira,
    'Бас под ногами чувствуешь? На верхних танцполах за такое берут деньги.',
    'Spürst du den Bass unter den Füßen? In den Clubs da oben zahlt man dafür.',
    'Feel that bass under your feet? The clubs upstairs charge good money for that.'
  ),
  call(
    6,
    sol,
    'На схеме метро опять горит точка «Вы здесь». Я уже забыла, как это приятно.',
    'Auf dem Linienplan leuchtet wieder „Sie sind hier“. Hatte vergessen, wie gut sich das anfühlt.',
    'The little “You are here” light on the subway map just came on. Forgot how good that feels.'
  ),
  call(
    7,
    nika,
    'С маяка звонят. Мать узнала голос сына. Просит передать, что ужин стынет.',
    'Ein Anruf vom Leuchtturm. Eine Mutter hat ihren Sohn erkannt. Ich soll sagen, sein Essen wird kalt.',
    'Call from the lighthouse. A mum recognised her son’s voice. Says to tell him his dinner’s getting cold.'
  ),
  call(
    8,
    ruslan,
    'Нарисовал на листе ещё одну звезду. Оставлю место для тех, кто опоздал.',
    'Hab noch einen Stern aufs Blatt gemalt. Ein Platz für die, die zu spät kommen.',
    'Drew one more star on the sheet. Saving a seat for the latecomers.'
  ),
  call(
    9,
    grom,
    'Три года боялся назвать своё имя. Теперь кричат со всех крыш, чтобы я спел.',
    'Drei Jahre hatte ich Angst, meinen Namen zu sagen. Jetzt rufen sie von den Dächern, ich soll singen.',
    'Spent three years afraid to say my name. Now they’re up on the roofs asking me to sing.'
  ),
  call(
    10,
    ruslan,
    'Ждём тебя. Нашли домино. Чтобы костяшки не стучали, играем на моей куртке.',
    'Wir warten auf dich. Haben ein Dominospiel gefunden. Spielen auf meiner Jacke, dann klappert’s nicht.',
    'We’re waiting. Found a set of dominoes. Playing on my jacket to keep the noise down.'
  ),
  call(
    11,
    vega,
    'Один патрульный дрон после перезагрузки назвался тостером. Пусть так и живёт.',
    'Eine Streife hat sich nach dem Neustart als Toaster gemeldet. Lass ihr die Freude.',
    'One patrol drone came back online as a toaster. Let it have this.'
  ),
  call(
    12,
    kira,
    'На первой точке спросили, почему в супе поворот налево. По морковке поняли.',
    'Beim ersten Stopp hat jemand die Linkskurve in der Suppe bemerkt. Die Möhren haben uns verraten.',
    'First stop, they could tell we took a hard left. The carrots gave us away.'
  ),
  call(
    13,
    ruslan,
    'Из цеха мне принесли ложку. Стёрлась до дырки. А я всё думал, кто по ночам стучит.',
    'Ein Löffel aus dem Werk. Ein Loch drin vom Klopfen. Jetzt weiß ich, wer das nachts war.',
    'They brought me a spoon from the works. Wore a hole clean through it. So that’s who I heard at night.'
  ),
  call(
    14,
    grom,
    'В кино вчера море забыло свою реплику. Зал хором подсказал. Ш-ш-ш.',
    'Gestern im Kino hat das Meer seinen Text vergessen. Der ganze Saal hat geholfen. Schschsch.',
    'At the cinema yesterday the sea forgot its line. The whole audience whispered it. Shhh.'
  ),
  call(
    15,
    sol,
    'В доке каждое утро застилают пустую койку. Для первого, кто придёт с улицы.',
    'Im Dock machen sie jeden Morgen ein leeres Bett. Für den ersten Menschen, der von draußen kommt.',
    'Every morning they make up an empty bunk at the dock. For the first person in from the street.'
  ),
  call(
    16,
    sol,
    'В клинике нет электричества. Синий огонёк в окне — это банка с планктоном.',
    'Die Klinik hat keinen Strom. Das blaue Licht im Fenster kommt von einem Glas Plankton.',
    'No power at the clinic. That blue glow in the window is a jar of plankton.'
  ),
  call(
    17,
    sol,
    'Я оставила в окнах клиники две лампы. Узнаёшь наше созвездие?',
    'Zwei Lampen hab ich in den Klinikfenstern angelassen. Erkennst du unser Sternbild?',
    'I left two lamps on in the clinic windows. Recognise our constellation?'
  ),
  call(
    18,
    grom,
    'Мост поднят. Чайник на том берегу, кружка на этом. Зато сахар есть.',
    'Brücke oben. Der Kessel drüben, die Tasse hier. Immerhin hab ich Zucker.',
    'Bridge is up. Kettle on that side, mug on this one. At least I’ve got sugar.'
  ),
  call(
    19,
    nika,
    'В переулке за кафе капает вода. Три коротких, пауза. Прибавлю громкость.',
    'In der Gasse hinterm Imbiss tropft es. Dreimal kurz, dann Pause. Ich dreh lauter.',
    'Water dripping in the alley behind the diner. Three quick taps, a pause. Turning it up.'
  ),
  call(
    20,
    sol,
    'У старого маяка компас крутится как пластинка. А в наушниках чей-то вдох.',
    'Am alten Leuchtturm dreht sich der Kompass wie eine Schallplatte. Im Kopfhörer holt jemand Luft.',
    'Compass spins like a record by the old lighthouse. Someone just took a breath in my headphones.'
  ),
  call(
    21,
    nika,
    'На станции «Море» я записала минуту тишины. Теперь на плёнке целый хор.',
    'Am Bahnhof Meer hab ich eine Minute Stille aufgenommen. Jetzt ist ein ganzer Chor auf dem Band.',
    'I recorded a minute of silence at Sea Station. Now there’s a whole choir on the tape.'
  ),
  call(
    22,
    kira,
    'Доставку приняла. Распишись на салфетке. Обещаешь мне ещё один танец?',
    'Lieferung da. Unterschreib auf der Serviette. Versprichst du mir noch einen Tanz?',
    'Delivery received. Sign the napkin for me. Promise me one more dance?'
  ),
  call(
    23,
    vega,
    'Мотор молчит, солнце садится. Давай ещё минутку так постоим. Руку дашь?',
    'Der Motor ist aus, die Sonne geht unter. Bleiben wir noch kurz so. Gibst du mir deine Hand?',
    'Engine off, sun going down. Let’s stay like this a little longer. Can I hold your hand?'
  ),
  call(
    24,
    vega,
    'Этот звон на разгоне — ключи в кармане. Кира зовёт меня бубном на колёсах.',
    'Das Klingeln beim Gasgeben sind meine Schlüssel. Kira nennt mich ein Tamburin auf Rädern.',
    'That jingle when I hit the throttle? Keys in my pocket. Kira calls me a tambourine on wheels.'
  ),
  call(
    25,
    grom,
    'Здесь после дождя ржавчина пахнет вишней. Лизать не советую.',
    'Nach dem Regen riecht der Rost hier nach Kirschen. Ablecken kann ich nicht empfehlen.',
    'After rain the rust here smells like cherries. Wouldn’t recommend licking it.'
  ),
  call(
    26,
    nika,
    'В ночной эфир заказали три минуты тишины. Ставлю дождь по крыше автобуса.',
    'Jemand wünscht sich drei Minuten Stille im Nachtprogramm. Ich spiele Regen auf dem Busdach.',
    'A request for three minutes of silence on the night show. Here’s rain on a bus roof.'
  ),
  call(
    27,
    nika,
    'В эфире Ника. Прогноз на вечер — мокро. Спасибо Руслану за звонок из лужи.',
    'Hier ist Nika. Heute Abend wird’s nass. Danke an Ruslan für den Anruf aus der Pfütze.',
    'Nika here. Tonight’s forecast is wet. Thanks to Ruslan for calling in from a puddle.'
  ),
  { id: 28, person: nika, line: script['cue-count'] },
  call(
    29,
    sol,
    'Слышала перекличку. На севере есть клиника. Дашь ей ток, смогу принять людей прямо там.',
    'Ich hab den Appell gehört. Gib der Klinik im Norden Strom. Ich kann die Leute dort aufnehmen.',
    'I heard roll call. Get power to the clinic up north. I can take people in right there.'
  ),
  { id: 30, person: nika, line: script.knock },
]
const friendly: Record<number, Call> = {
  17: call(
    17,
    sol,
    'В клинике две лампы горят всю ночь. Соседи свистят снизу, если гаснет одна.',
    'In der Klinik brennen nachts zwei Lampen. Die Nachbarn pfeifen, wenn eine ausgeht.',
    'I leave two lights on at the clinic. The neighbours whistle when one goes out.'
  ),
  22: call(
    22,
    kira,
    'Доставка на месте. Я подписала салфетку. В рамку, что ли, теперь?',
    'Lieferung da. Ich hab die Serviette unterschrieben. Sollen wir sie rahmen?',
    'Package received. I signed the napkin. Should we get it framed?'
  ),
  23: call(
    23,
    vega,
    'Выключила мотор и впервые слышу чаек. Как они там орут без меня!',
    'Motor aus. Zum ersten Mal hör ich die Möwen. Die sind ja lauter als ich!',
    'Engine off. First time I can hear the gulls. They’re louder than I am!'
  ),
}
export function callFrom(g: Tide, id: number) {
  const cue = calls[id]
  if (!friendly[id]) return cue
  const recorded = bit(g.p.inbox | g.p.heard, id)
  const romantic = recorded ? bit(g.p.romanticCalls, id) : g.crew.sleeve?.scenes[cue.person]?.heart === 2
  return romantic ? cue : friendly[id]
}

// Preserve the actual reading. Later changes to a relationship belong
// to the next conversation, never to an already delivered message.
export function receiveCall(g: Tide, cue: Call) {
  const p = g.p
  if (bit(p.inbox | p.heard, cue.id)) return
  if (friendly[cue.id] && cue === calls[cue.id]) p.romanticCalls |= 1 << cue.id
  p.inbox |= 1 << cue.id
  p.lastCall = cue.id
}

export function eventFor(game: Tide): Call | undefined {
  const { p, crew } = game
  const fresh = (id: number) => !bit(p.heard | p.inbox, id)
  const near = (id: number, radius = 12) => dist(p, sites[id]) < radius
  const close = (id: number) => crew.hero !== id && crew.relations[id] === 3 && crew.sleeve?.scenes[id]?.trust !== 1
  const missing = (id: number) => !bit(p.found, id) && near(id, 15)
  if (game.flash > 0 || p.integrity < 20) return

  if (p.below) {
    if (p.train >= 0) return

    if (fresh(0) && !p.trainUsed && !p.drained && (near(19) || near(20))) return callFrom(game, 0)

    if (fresh(1) && p.trainUsed) return callFrom(game, 1)

    if (fresh(2) && p.drained) return callFrom(game, 2)

    if (fresh(3) && bit(p.found, 27)) return callFrom(game, 3)

    if (fresh(4) && near(26, 18) && !game.circuit && !p.drained && !p.trainUsed) return callFrom(game, 4)

    if (fresh(5) && game.swell > 0.6 && !game.inWater && !p.drained) return callFrom(game, 5)

    if (fresh(6) && game.circuit >= 2 && !p.drained && !p.trainUsed && near(26, 24)) return callFrom(game, 6)
    return
  }

  if (
    fresh(30) &&
    !p.saved &&
    p.ending < 0 &&
    !(p.entered & 1) &&
    p.out < 0 &&
    p.escort < 0 &&
    p.job < 0 &&
    !p.radio.bus &&
    !p.radio.relay &&
    !p.ride
  )
    return callFrom(game, 30)
  if (fresh(28) && rescued(p) >= 25 && p.ending < 0 && p.saved !== 7) return callFrom(game, 28)
  const toStudio = p.saved === 1 && p.target === 7 && !(p.entered & 1) && !(p.landing & 3)
  // The warehouse route crosses the blind alley's trigger. Leave its echo
  // and Sol's clinic invitation unread until the player leaves this lead.
  const toPhone = p.course === signalBase && !p.radio.bus
  if (fresh(29) && p.saved && !toStudio && !toPhone && rescued(p) < 25 && !game.active(4)) return callFrom(game, 29)

  if (fresh(7) && p.ending === 0) return callFrom(game, 7)

  if (fresh(8) && p.ending === 1) return callFrom(game, 8)

  if (fresh(9) && p.ending === 2) return callFrom(game, 9)

  if (fresh(10) && p.escort >= 0 && game.waiting && game.range > 4) return callFrom(game, 10)

  if (fresh(11) && p.jams > 0 && game.cooldown > 0 && !game.guards.some((g) => g.pursuit)) return callFrom(game, 11)

  // Dispatch owns the channel during a run. Kira can still tell the
  // soup story as the rider passes the diner on a later visit.
  if (p.job < 0 && fresh(12) && p.packages && p.escort < 0 && near(9, 17)) return callFrom(game, 12)
  if (p.job >= 0) {
    if (fresh(12) && p.seconds > 10 && p.moves > 0) return callFrom(game, 12)
    return
  }

  // Give the shelter voices the full channel. Straggler, contact and
  // delivery reports above are still useful while escorting the group.
  if (p.escort >= 0) return
  if (fresh(13) && bit(p.saved, 0) && near(0)) return callFrom(game, 13)

  if (fresh(14) && near(1, 16) && !bit(p.saved, 1) && p.escort !== 1) return callFrom(game, 14)

  if (fresh(15) && near(2, 16) && !bit(p.saved, 2) && p.escort !== 2) return callFrom(game, 15)

  if (fresh(16) && !game.active(4) && near(4)) return callFrom(game, 16)

  if (fresh(17) && close(sol) && near(4, 20) && game.active(4) && night(p) > 0.5) return callFrom(game, 17)

  if (fresh(18) && !game.bridge && (near(5) || near(12))) return callFrom(game, 18)

  if (fresh(19) && !toPhone && missing(14) && !p.ride) return callFrom(game, 19)

  if (fresh(20) && missing(15)) return callFrom(game, 20)

  if (fresh(21) && missing(16)) return callFrom(game, 21)

  if (fresh(22) && close(kira) && p.packages && near(9, 18)) return callFrom(game, 22)

  if (fresh(23) && close(vega) && !p.ride && game.speed < 0.4 && hour(p) >= 18 && hour(p) < 20)
    return callFrom(game, 23)

  if (fresh(24) && p.ride && game.speed > 15) return callFrom(game, 24)

  if (fresh(25) && near(13, 16)) return callFrom(game, 25)

  if (fresh(26) && night(p) > 0.87 && p.ending < 0) return callFrom(game, 26)

  if (fresh(27) && p.clock > 10 && near(7, 18) && p.ending < 0) return callFrom(game, 27)
}
