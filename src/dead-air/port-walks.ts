import { contacts, line } from './story'
import { btn, lang, t } from './ui'
import { bit, type Tide } from './tide'
import { sites } from './port'

export const strolls = [
  [
    line(
      'Луна лежит на капоте. Папа продавал заезды по солончаку, а после закрытия писал на соли мамино имя. Что мы оставим здесь?',
      'Der Mond liegt auf der Haube. Papa verkaufte Fahrten über den Salzsee. Nach Feierabend schrieb er Mamas Namen ins Salz. Was lassen wir hier?',
      'The moon rests on the bonnet. Dad sold rides on the salt flats. After closing he wrote Mum’s name in the salt. What should we leave here?'
    ),
    line('Две дорожки следов', 'Zwei Spuren', 'Two sets of footprints'),
    line(
      'Пусть это увидит первая волна. До неё ещё есть время.',
      'Die erste Welle soll sie sehen. Bis dahin haben wir Zeit.',
      'Let the first wave see them. We’ve got time until then.'
    ),
    line('Нарисуем трассу для всех', 'Eine Rennstrecke für alle', 'Draw a track for everyone'),
    line(
      'Финиш будет у кромки воды. Победитель идёт за кофе.',
      'Das Ziel liegt am Wasser. Wer gewinnt, holt Kaffee.',
      'Finish line at the water’s edge. Winner gets the coffee.'
    ),
  ],
  [
    line(
      'У меня в кармане два компостера. Столько лет молчали. Слышишь? У каждого свой голос.',
      'Ich habe zwei Entwerter in der Tasche. Nach all den Jahren. Hörst du? Jeder klingt anders.',
      'Two ticket punches in my pocket. Silent all these years. Listen. Each one has its own voice.'
    ),
    line('Сыграем в четыре руки', 'Vierhändig spielen', 'Play a duet'),
    line(
      'Медленнее. С таким ритмом мы к утру уже будем в море.',
      'Langsamer. In dem Tempo sind wir morgens auf See.',
      'Slower. At this tempo we’ll be out at sea by morning.'
    ),
    line('Подарим один депо', 'Einen dem Depot geben', 'Give one to the depot'),
    line(
      'Я прикручу его к двери. Кто придёт, сразу почувствует себя дома.',
      'Ich schraube ihn an die Tür. Dann fühlt man sich gleich zu Hause.',
      'I’ll bolt it to the door. Anyone coming in will feel right at home.'
    ),
  ],
  [
    line(
      'В письме адрес клуба. Внутри чистый лист, от него пахнет мандаринами. Есть ручка?',
      'Die Adresse vom Club. Darin ein leeres Blatt, das nach Mandarinen riecht. Hast du einen Stift?',
      'The address is this club. Inside, a blank sheet that smells of tangerines. Got a pen?'
    ),
    line('Запишем наш первый танец', 'Unseren ersten Tanz aufschreiben', 'Write down our first dance'),
    line(
      'Два шага вправо, один на мою ногу. Смотри, уже первая строчка.',
      'Zwei Schritte rechts, einer auf meinen Fuß. Schon die erste Zeile.',
      'Two steps right, one on my foot. There’s the first line.'
    ),
    line('Напишем утреннюю афишу', 'Ein Plakat für morgen', 'Make a morning poster'),
    line(
      'Вход по мандариновой корке. Наконец у меня будет выходной.',
      'Eintritt für eine Mandarinenschale. Endlich ein freier Tag.',
      'Entry costs one tangerine peel. Finally, a day off.'
    ),
  ],
  [
    line(
      'Вон та точка движется против ветра. Может, это человек на другой стороне тоже подаёт нам знак?',
      'Der Punkt da bewegt sich gegen den Wind. Vielleicht gibt uns jemand vom anderen Ufer ein Zeichen?',
      'That dot is moving against the wind. Could someone on the other side be signalling us?'
    ),
    line('Спроси, как у них море', 'Frag nach dem Meer', 'Ask about their sea'),
    line(
      'Две вспышки. У них спокойно. У меня теперь тоже.',
      'Zweimal Blinken. Die See ist ruhig. Ich jetzt auch.',
      'Two flashes. Calm over there. And now I feel calm too.'
    ),
    line('Оставим гореть наш фонарь', 'Unser Licht brennen lassen', 'Leave our lamp on'),
    line(
      'Завтра придём его сменить. Чур, ты несёшь термос.',
      'Morgen wechseln wir das Licht. Du trägst die Thermoskanne.',
      'We’ll come change it tomorrow. You’re carrying the flask.'
    ),
  ],
  [
    line(
      'Первые швы я делал на качелях у дома. После потопа нашёл их здесь. Даже краска цела.',
      'Meine ersten Nähte waren an der Schaukel vor unserem Haus. Nach der Flut fand ich sie hier. Sogar der Lack hielt.',
      'My first welds were on the swing outside our house. Found it here after the flood. Even the paint held.'
    ),
    line('Покачаешь меня?', 'Schubst du mich an?', 'Give me a push?'),
    line(
      'Только крепче держись. У меня тяжёлая рука.',
      'Halt dich gut fest. Ich kenne meine Kraft.',
      'Just hold on tight. I don’t know my own strength.'
    ),
    line('Вернём их во двор', 'Zurück in den Hof damit', 'Bring it back to the yard'),
    line(
      'Есть тележка. Будешь рулить? Я всегда цепляю углы.',
      'Da steht ein Wagen. Lenkst du? Ich bleibe an jeder Ecke hängen.',
      'There’s a trolley. You steer. I keep clipping corners.'
    ),
  ],
  [
    line(
      'Вода отражает вывеску студии. Читается как 6.68. Там сейчас тоже кто-нибудь говорит?',
      'Das Studioschild im Wasser liest sich wie 6.68. Spricht da gerade auch jemand?',
      'Our sign in the water reads 6.68. Think anyone’s talking down there?'
    ),
    line('Послушаем тишину', 'Der Stille zuhören', 'Listen to the silence'),
    line(
      'Тогда побудь рядом. У тебя сердце стучит точно в такт.',
      'Bleib bei mir. Dein Herz schlägt genau im Takt.',
      'Stay close then. Your heart’s keeping perfect time.'
    ),
    line('Позывные в обратную сторону', 'Die Kennung rückwärts', 'Play the jingle backwards'),
    line(
      'Слышишь? Наши голоса вернулись хором. Запишу на сторону Б.',
      'Hörst du? Unsere Stimmen kommen als Chor zurück. Auf die B-Seite damit.',
      'Hear that? Our voices came back as a choir. That goes on side B.'
    ),
  ],
]
export function inviteWalk(game: Tide, id: number) {
  const p = game.p
  if (p.out >= 0 || p.below || p.escort >= 0 || p.job >= 0 || game.crew.hero === id || bit(p.memories, id)) return ''
  return btn('walk' + id, '♥　' + t('Прогулка', 'Spaziergang', 'Walk') + ' · ' + sites[28 + id].name[lang])
}
export function rendezvous(g: Tide, id: number) {
  const p = g.p
  const name = contacts[id][0][lang]
  const lines = strolls[id]
  const ready = g.range < 8
  const done = bit(p.memories, id)
  const words = done
    ? lines[bit(p.answers, id) ? 4 : 2][lang]
    : ready
    ? lines[0][lang]
    : t('Ты слишком далеко. Подожди меня!', 'Du bist zu weit weg. Warte!', 'Too far ahead. Wait for me!')
  const choices = done
    ? ''
    : ready
    ? btn('memory0', lines[1][lang] + '　+150 ₡') + btn('memory1', lines[3][lang] + '　+1 ϟ')
    : btn('rally', t('Подождать', 'Warten', 'Wait'))
  return `<article class="port-talk"><div class="pr-photo" style="background-image:url(/dead-air/art/date${id}.webp)"></div><small>♥　${
    sites[28 + id].name[lang]
  }</small><h2>${name}</h2><div data-voice>${words}</div>${choices}${btn(
    'closeport',
    t('К городу', 'Zur Stadt', 'Back to town'),
    'hot'
  )}</article>`
}
