import { line as l, type Text } from './story'

// Two details on each object in the carriage, plus the choice to leave it
// alone. Remember the incident, never a translated string or a voice timer.
export interface Detail {
  name: Text
  reply: Text
  radio: Text
}
export const underGlass: Detail[][] = [
  [
    {
      name: l('Два следа на песке', 'Zwei Spuren im Sand', 'Two tracks in the sand'),
      reply: l(
        'Колёса? Присмотрись. Это папа тащил меня на санках. В июле. Я тогда потребовала снег.',
        'Reifenspuren? Sieh genauer hin. Papa hat mich auf dem Schlitten gezogen. Im Juli. Ich wollte unbedingt Schnee.',
        'Tyre tracks? Look closer. Dad was pulling my sled. In July. I’d asked for snow.'
      ),
      radio: l('Держись за санки. Поехали!', 'Halt dich am Schlitten fest. Los!', 'Hold on to the sled. Let’s go!'),
    },
    {
      name: l('Сточенный ключ', 'Der abgenutzte Schlüssel', 'A worn key'),
      reply: l(
        'Заводить он меня учил на коленях. Педали жал сам. Я до двенадцати лет думала, что машина слушается голоса.',
        'Ich saß bei ihm auf dem Schoß und durfte den Schlüssel drehen. Er trat aufs Gas. Bis zwölf dachte ich, der Wagen hört auf meine Stimme.',
        'I turned the key on his lap. He worked the pedals. Until I was twelve I thought the car could hear me.'
      ),
      radio: l('Скажи ей «вперёд». Она слышит.', 'Sag ihr „Los“. Sie hört dich.', 'Tell her to go. She can hear you.'),
    },
    {
      name: l('Выключить лампу', 'Lampe ausschalten', 'Switch off the lamp'),
      reply: l(
        'За окном как раз тот поворот. Можно я побуду пассажиром?',
        'Da draußen ist meine Kurve. Darf ich mal mitfahren?',
        'There’s my bend, just outside. Can I be a passenger for a while?'
      ),
      radio: l('Твой поворот. Я рядом.', 'Deine Kurve. Ich bin bei dir.', 'Your turn. I’m right here.'),
    },
  ],
  [
    {
      name: l('Пятнышко чая', 'Ein Teefleck', 'A tea stain'),
      reply: l(
        'Бабушка заходила на конечной с целым чайником. Мне можно было глоток за круг. Вот почему я вечно приезжал раньше.',
        'Oma stieg an der Endstation mit einer Kanne Tee ein. Ein Schluck pro Runde. Deshalb war ich immer zu früh.',
        'Grandma got on at the terminus with a whole pot of tea. One sip per lap. That’s why I was always early.'
      ),
      radio: l('Все в сборе. Успеем на чай.', 'Alle da. Zeit für Tee.', 'All here. In time for tea.'),
    },
    {
      name: l('Надорванный край', 'Eine abgerissene Ecke', 'A torn corner'),
      reply: l(
        'Это на память. С краю я печатал свой домашний телефон. Вдруг кто проспит последнюю остановку.',
        'Die Ecke durfte man behalten. Da stand meine Privatnummer. Falls jemand die letzte Haltestelle verschläft.',
        'You could keep that bit. I printed my home number along the edge. In case anyone slept through the last stop.'
      ),
      radio: l(
        'Всех нашёл. Номер у тебя есть.',
        'Alle gefunden. Meine Nummer hast du.',
        'Found everyone. You’ve got my number.'
      ),
    },
    {
      name: l('Убрать свет с билетов', 'Licht von den Karten nehmen', 'Leave the tickets in shadow'),
      reply: l(
        'Так лучше. Можно целую остановку никого не считать.',
        'So ist es besser. Eine Haltestelle lang muss ich niemanden zählen.',
        'Better. One whole stop without counting anybody.'
      ),
      radio: l('Не считай. Вижу всех.', 'Nicht zählen. Ich sehe alle.', 'Don’t count. I see everyone.'),
    },
  ],
  [
    {
      name: l('След помады', 'Ein Lippenabdruck', 'A lipstick mark'),
      reply: l(
        'Эту помаду давно уже не выпускают. А оттенок узнаю. «Черешня». Его продавали поштучно в автомате у катка.',
        'Die gibt’s seit Jahren nicht mehr. Die Farbe erkenne ich trotzdem. Süßkirsche. Gab’s einzeln am Automaten bei der Eisbahn.',
        'They stopped making it years ago. Still know the shade. Sweet Cherry. They sold it in the vending machine by the rink.'
      ),
      radio: l(
        'Посылка у меня. Встретимся у катка.',
        'Paket ist da. Bis an der Eisbahn.',
        'Parcel’s with me. See you at the rink.'
      ),
    },
    {
      name: l('Две точки на сгибе', 'Zwei Punkte im Falz', 'Two dots in the fold'),
      reply: l(
        'Я рисовала себе шаги. Вот правая, вот левая. Бумага стёрлась, пока я училась вести.',
        'Meine Tanzschritte. Hier rechts, hier links. Als ich endlich führen konnte, war das Papier durch.',
        'My dance steps. Right here, left here. I wore through the paper learning how to lead.'
      ),
      radio: l('Дальше я веду. Следующий адрес!', 'Ich führe. Nächste Adresse!', 'I’ll lead. Next address!'),
    },
    {
      name: l('Оставить письмо закрытым', 'Brief zulassen', 'Leave the letter sealed'),
      reply: l(
        'А я приготовила целую речь. Ну и ладно. Дай мне левую руку. Буду учить тебя танцевать сидя.',
        'Ich hatte mir eine ganze Rede zurechtgelegt. Egal. Gib mir deine linke Hand. Wir lernen im Sitzen tanzen.',
        'I had a whole speech ready. Ah, well. Give me your left hand. I’ll teach you to dance sitting down.'
      ),
      radio: l(
        'Твоя левая свободна. Я везу.',
        'Deine Linke ist frei. Ich übernehme.',
        'Left hand free. I’ve got this one.'
      ),
    },
  ],
  [
    {
      name: l('Звезда в самом низу', 'Ein Stern ganz unten', 'A star at the bottom'),
      reply: l(
        'Здесь раньше был круглосуточный киоск. В штиль его свет отражался в воде. Я так и оставила его на карте.',
        'Hier war ein Nachtkiosk. Bei Windstille spiegelte sich das Licht im Wasser. Ich hab ihn auf der Karte gelassen.',
        'That was an all-night kiosk. On still nights you saw its light in the water. I left it on the chart.'
      ),
      radio: l(
        'До киоска тринадцать секунд. Путь сухой.',
        'Dreizehn Sekunden zum Kiosk. Weg trocken.',
        'Thirteen seconds to the kiosk. Dry passage.'
      ),
    },
    {
      name: l('Карандашная орбита', 'Eine Bleistiftbahn', 'An orbit in pencil'),
      reply: l(
        'Пальцем обведи до конца. Получается восьмёрка. Это я потерялась ночью и дважды попрощалась с одним бакеном.',
        'Fahr mit dem Finger nach. Eine Acht! Ich hatte mich nachts verirrt und mich zweimal von derselben Boje verabschiedet.',
        'Trace it with your finger. A figure eight. I got lost at night and said goodbye to the same buoy twice.'
      ),
      radio: l(
        'Мимо бакена и прямо. Тринадцать секунд.',
        'An der Boje geradeaus. Dreizehn Sekunden.',
        'Straight past the buoy. Thirteen seconds.'
      ),
    },
    {
      name: l('Дать глазам привыкнуть', 'Augen ans Dunkel gewöhnen', 'Let your eyes adjust'),
      reply: l(
        'Смотри левее. Три огонька плывут за нами с самого вокзала. Это наши окна в воде.',
        'Sieh nach links. Drei Lichter begleiten uns seit dem Bahnhof. Unsere Fenster im Wasser.',
        'Look left. Three lights have followed us since the station. Our windows in the water.'
      ),
      radio: l(
        'За огнями. Тринадцать секунд по сухому.',
        'Den Lichtern nach. Dreizehn Sekunden trocken.',
        'Follow the lights. Thirteen dry seconds.'
      ),
    },
  ],
  [
    {
      name: l('Царапина на стекле', 'Der Kratzer im Glas', 'A scratch on the glass'),
      reply: l(
        'Ложкой нацарапал. В столовой за минуту до закрытия начинали отдавать всё даром. Я всё ждал, что стрелка доползёт.',
        'Mit dem Löffel gemacht. Eine Minute vor Schluss gab’s in der Kantine alles umsonst. Ich wartete und wartete auf den Zeiger.',
        'Did it with a spoon. A minute before closing the canteen gave the food away. I kept waiting for that hand to move.'
      ),
      radio: l(
        'Крепления готовы. В столовую ещё успеем.',
        'Hält wieder. Die Kantine ist noch offen.',
        'Mounts fixed. We can still make the canteen.'
      ),
    },
    {
      name: l('Синие стежки', 'Die blauen Stiche', 'Blue stitches'),
      reply: l(
        'Не смейся. Сначала я зашил карман насквозь. А внутри оказались ключи от всех шлюзов.',
        'Lach nicht. Erst hab ich die Tasche zugenäht. Mit den Schlüsseln für sämtliche Schleusen drin.',
        'Don’t laugh. First I sewed the pocket shut. With every sluice key inside it.'
      ),
      radio: l('Всё держится. Карман проверил.', 'Hält. Tasche hab ich geprüft.', 'It’ll hold. Checked the pocket.'),
    },
    {
      name: l('Спрятать часы от света', 'Uhr ins Dunkel legen', 'Put the watch in shadow'),
      reply: l(
        'Слышишь? Тикает. Я думал, часы. А это у тебя ноготь по столу. Продолжай.',
        'Hörst du’s ticken? Ich dachte, die Uhr. Es ist dein Nagel auf dem Tisch. Mach weiter.',
        'Hear it ticking? I thought it was the watch. It’s your nail on the table. Keep going.'
      ),
      radio: l('Готово. Тикает как часы.', 'Fertig. Tickt wie ein Uhrwerk.', 'Fixed. Ticking like clockwork.'),
    },
  ],
  [
    {
      name: l('Засечка на катушке', 'Eine Kerbe an der Spule', 'A notch on the reel'),
      reply: l(
        'Когда лента доходила досюда, в студию приносили тёплый хлеб. До сих пор на этом месте есть хочется.',
        'Hier kam immer frisches Brot ins Studio. Wenn das Band so weit ist, kriege ich heute noch Hunger.',
        'When the tape got this far, warm bread arrived at the studio. I still get hungry at this bit.'
      ),
      radio: l('Эфир занят. Беги за хлебом!', 'Frequenz belegt. Lauf zum Bäcker!', 'On air. Run for the bakery!'),
    },
    {
      name: l('Вторая дорожка', 'Die zweite Spur', 'A second track'),
      reply: l(
        'Там восемь секунд прибоя. Однажды я забыла снять наушники, уснула прямо в эфире. Кто-то подложил море.',
        'Acht Sekunden Brandung. Einmal bin ich mit Kopfhörern auf Sendung eingeschlafen. Jemand hat das Meer druntergelegt.',
        'Eight seconds of surf. Once I fell asleep on air with my headphones on. Somebody put the sea underneath.'
      ),
      radio: l(
        'Пускаю море на их частоте. Беги.',
        'Auf ihrer Frequenz rauscht das Meer. Lauf.',
        'Surf on their channel. Run.'
      ),
    },
    {
      name: l('Погасить индикатор', 'Licht ausmachen', 'Turn off the light'),
      reply: l(
        'Обычно на шестой я уже сдаюсь. С тобой получается. Ещё одну остановку?',
        'Sonst gebe ich bei sechs auf. Mit dir geht’s. Noch eine Station?',
        'I usually fold at six. With you I can do this. One more stop?'
      ),
      radio: l('Пауза в эфире. Уходи сейчас.', 'Sendepause. Lauf jetzt.', 'Radio silence. Go now.'),
    },
  ],
]

// Local coordinates on the table, relative to the centre of each keepsake.
export const glints = [
  [
    [-6, 0.18, 3.8],
    [10.8, 0.73, 3],
  ],
  [
    [-6, 0.36, 3.8],
    [9, 0.36, 4.2],
  ],
  [
    [-6, 0.43, 2.4],
    [5, 0.22, -2.5],
  ],
  [
    [-6, 0.21, 5.5],
    [1.8, 0.21, 0],
  ],
  [
    [-5.4, 2.06, 1.18],
    [1, 0.27, 2],
  ],
  [
    [-4.3, 2.5, 1.25],
    [5.4, 2.15, 4],
  ],
]
export const trackX = (progress: number) => (progress - 50) * 0.265
export function findMark(id: number, position: number) {
  return glints[id].findIndex(([x]) => Math.abs(trackX(position) - x) < 2.57)
}
