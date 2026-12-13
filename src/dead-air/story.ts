import type { Lang, Mode } from './engine'
export const line = (ru: string, de: string, en: string) => ({ ru, de, en })
export type Text = Record<Lang, string>
export const modes: Mode[] = ['drive', 'brawl', 'side', 'fly', 'duel', 'top', 'jump', 'run', 'surge']
export const tracks: Record<Mode, [Text, Text, Text]> = {
  surge: [
    line('Последний рейс', 'Letzte Fahrt', 'Last service'),
    line('Город · спасение', 'Stadt · Rettung', 'City · Rescue'),
    line(
      '↑ беги, ← → поворот. Веди людей к автобусу 07. A рывок, удерживай у станции, друга или автобуса. B щит. Уезжайте вместе.',
      '↑ laufen, ← → drehen. Menschen zum Bus 07 führen. A Sprint, an Station, bei Freunden und am Bus halten. B Schild. Gemeinsam abfahren.',
      '↑ run, ← → turn. Lead people to bus 07. A dash, hold by a station, friend or bus. B shield. Leave together.'
    ),
  ],
  drive: [
    line('Шоссе на закат', 'Abendrot', 'Sunset freeway'),
    line('Гонка 3D', '3D-Rennen', '3D race'),
    line(
      'Войди в тройку. ← → руль · A нитро и обгон, отпускай до перегрева · B занос в повороте. Охлади горячий мотор (60+) в жёлобе для рывка или прыгни к кольцу.',
      'Unter die ersten drei! ← → Lenken · A Nitro zum Überholen, rechtzeitig loslassen · B Driften. Kühle den heißen Motor (60+) im Wasser für Schub oder spring zum Ring.',
      'Finish top three. ← → steer · A nitro to pass, release before overheating · B drift on bends. Cool a hot engine (60+) in water for a burst or jump for the ring.'
    ),
  ],
  brawl: [
    line('Зона отчуждения', 'Sperrzone', 'Exclusion zone'),
    line('Уличная драка', 'Straßenkampf', 'Beat ’em up'),
    line(
      'Выдержи три волны. A серия · B контрудар на жёлтой вспышке. Удерживай B рядом с павшим другом. После попадания отпусти A и нажми B.',
      'Drei Wellen. A Kombo · bei Gelb B zum Kontern. Halte B neben einem gefallenen Partner. Nach Treffer A loslassen, B drücken.',
      'Survive three waves. A combo · B counter on yellow. Hold B by a downed partner to revive. After a hit, release A and tap B.'
    ),
  ],
  side: [
    line('Красный причал', 'Roter Kai', 'Red docks'),
    line('Мотогонка сбоку', 'Motorrad · Seitenansicht', 'Side view · bikes'),
    line(
      'Войди в тройку. A нитро, отпусти до перегрева. B прыжок, ↓ пригнись. Над барьером ↑ сальто, ← охлаждение, → рывок или рельс. На рельсе повторяй стрелки. На дороге собери все три трюка подряд в любом порядке.',
      'In die Top 3. A Nitro, vor Überhitzung loslassen. B Sprung, ↓ ducken. Über der Hürde ↑ Salto, ← kühlen, → Schub oder Schiene. Dort den Pfeilen folgen. Auf der Straße alle drei Tricks in beliebiger Reihenfolge landen.',
      'Finish top three. A nitro, release before overheating. B jump, ↓ duck. Over a barrier ↑ flip, ← cool, → dash or grind. Match the arrows on the rail. On the road, land all three tricks in any order.'
    ),
  ],
  fly: [
    line('Коридор ноль', 'Korridor Null', 'Corridor zero'),
    line('Вертикальный шутер', 'Vertikal-Shooter', 'Vertical shooter'),
    line(
      '↕ ↔ полёт · A огонь · B импульс. Отпусти A в рамке и прикрой баржу. Рядом с упавшим отпусти A для спасения. Голубые маяки снимают щит.',
      '↕ ↔ fliegen · A Feuer · B Impuls. A im Feld loslassen und Kahn schützen. A bei Gestürzten loslassen, um zu helfen. Blaue Baken knacken den Schild.',
      '↕ ↔ fly · A fire · B pulse. Release A in a box and guard the barge. Release A near a downed pilot to revive. Cyan beacons break the shield.'
    ),
  ],
  duel: [
    line('Стальной круг', 'Stahlring', 'Steel ring'),
    line('Файтинг', 'Duell', 'Fighting'),
    line(
      'Два раунда до победы. A серия · B рывок · ↓ на жёлтый, ↑ на красный. Полный заряд и A+B дают три удара. После попадания A → B.',
      'Gewinne zwei Runden. A Kombo · B Sprint · ↓ bei Gelb, ↑ bei Rot. Volle Energie und A+B für drei Treffer. Nach Treffer A → B.',
      'Win two rounds. A combo · B rush · ↓ on yellow, ↑ on red. A+B at full charge for three hits. On hit, A → B.'
    ),
  ],
  top: [
    line('Мёртвая вода', 'Totes Wasser', 'Dead water'),
    line('Гонка сверху', 'Rennen · Draufsicht', 'Top-down race'),
    line(
      'Войди в тройку. ← → рули, A нитро, не перегрей. Бери голубой заряд или цепь золотых буёв. После заряда зажми B в повороте и отпусти для рывка.',
      'In die Top 3. ← → steuern, A Nitro, nicht überhitzen. Blaue Pfeile oder goldene Bojen sammeln. Danach in der Kurve B halten und für Schub loslassen.',
      'Finish top three. ← → steer, A nitro, avoid overheating. Catch blue arrows or chain gold buoys. After charging, hold B in a turn and release for a surge.'
    ),
  ],
  jump: [
    line('Выше прилива', 'Über der Flut', 'High tide'),
    line('Платформер', 'Plattformer', 'Platformer'),
    line(
      '← → бег · A дважды прыжок · B рывок · ↓ спрыгнуть. В воздухе держи ↑ для троса. Отпусти на золотой дуге и подбрось друзей потоком.',
      '← → Laufen · zweimal A Doppelsprung · B Sprint · ↓ fallen. In der Luft ↑ zum Einhaken halten. Bei Gold loslassen für Aufwind im Team.',
      '← → run · double tap A to double jump · B dash · ↓ drop through. Hold ↑ in the air to latch. Release on gold to give allies an updraft.'
    ),
  ],
  run: [
    line('Линия огня', 'Feuerlinie', 'Line of fire'),
    line('Беги и стреляй', 'Run and Gun', 'Run and gun'),
    line(
      '← → бег · A огонь, пауза заряжает ×4 · B прыжок · ↓ пригнись. Держи ↑ на крышу за дроном. Отпусти A у шлюза или раненого. Маяки снимают щит.',
      '← → laufen · A Feuer, Pause lädt ×4 · B Sprung · ↓ ducken. ↑ halten, Drohne vom Dach holen. An der Luke oder bei Verletzten A loslassen. Baken brechen den Schild.',
      '← → run · A fire, pause to charge ×4 · B jump · ↓ duck. Hold ↑ to reach the drone. Release A at the hatch or near a downed ally. Beacons break the shield.'
    ),
  ],
}
export const chapters: { mode: Mode; voice: number; story: Text }[] = [
  {
    mode: 'brawl',
    voice: 5,
    story: line(
      'Три года после потопа. На линии со дна знакомый голос. «Ника, оставь место у окна». Запись моей сестры? Забери кассету у портовых.',
      'Drei Jahre nach der Flut. Eine vertraute Stimme aus der Tiefe. „Nika, halt mir einen Fensterplatz frei.“ Eine Aufnahme meiner Schwester? Hol das Band von der Hafenbande.',
      'Three years since the flood. A familiar voice from the deep. “Nika, save me a window seat.” A recording of my sister? Get the tape back from the dock gang.'
    ),
  },
  {
    mode: 'side',
    voice: 2,
    story: line(
      'На плёнке завтрашняя дата. И шум моего мотора. Если это запись из будущего, давай хоть красиво в него въедем. В порту дают пропуск первым трём.',
      'Morgen steht auf dem Band. Und ich höre meinen Motor. Wenn das die Zukunft ist, fahren wir mit Stil hinein. Nur die ersten drei dürfen in den Hafen.',
      'The tape is dated tomorrow. That’s my engine on it. If this is the future, let’s make an entrance. First three get port access.'
    ),
  },
  {
    mode: 'jump',
    voice: 1,
    story: line(
      'Автобус номер семь. Я был за рулём в ночь потопа. На крыше депо остался мой передатчик. Там последняя перекличка.',
      'Bus sieben. Ich fuhr ihn in der Flutnacht. Mein Sender liegt auf dem Dach des Depots. Darauf ist der letzte Appell.',
      'Bus number seven. I drove it the night the levee broke. My transmitter is on the depot roof. It holds the last roll call.'
    ),
  },
  {
    mode: 'top',
    voice: 3,
    story: line(
      'Сорок два имени. Все отвечают. Под городом жива целая линия метро. Мой катер проскочит к шлюзу, если не отстанем от патруля.',
      'Zweiundvierzig Namen. Alle melden sich. Unter der Stadt lebt eine ganze U-Bahn-Linie. Bleib mit meinem Boot bei der Patrouille bis zur Schleuse.',
      'Forty-two names. Forty-two answers. There’s an entire subway line alive down there. Keep my boat with the patrol and we’ll slip through the lock.'
    ),
  },
  {
    mode: 'duel',
    voice: 4,
    story: line(
      'Я заварил шлюз снаружи. Думал, спасаю верхний город. Теперь ключ у чемпиона смены. Он признаёт только одно право. Два раунда из трёх.',
      'Ich hab die Schleuse von außen zugeschweißt. Ich dachte, ich rette die Oberstadt. Der Schichtmeister trägt den Schlüssel. Er kennt nur ein Gesetz. Zwei von drei Runden.',
      'I welded the lock shut from outside. Thought I was saving the upper city. The shift champion wears the key. He respects one law. Best of three.'
    ),
  },
  {
    mode: 'run',
    voice: 2,
    story: line(
      'Ключ подошёл. В тоннеле пахнет кофе. За стеной люди, а сверху уже ползёт Глушитель. Выведи его из строя, пока я кручу вентиль.',
      'Der Schlüssel passt. Im Tunnel riecht es nach Kaffee. Hinter der Wand sind Menschen. Schalte den Störsender aus, während ich das Ventil drehe.',
      'Key fits. The tunnel smells of coffee. There are people behind this wall. Take down the Jammer while I turn the valve.'
    ),
  },
  {
    mode: 'drive',
    voice: 0,
    story: line(
      'Насосы жрут ток всей станции. До рассвета успеем привезти один аккумулятор. Пристегнись. И не трогай кассетник, там моя лучшая сторона Б.',
      'Die Pumpen brauchen den ganzen Strom. Vor Sonnenaufgang schaffen wir noch eine Batterie her. Anschnallen! Finger weg vom Deck, das ist meine beste B-Seite.',
      'The pumps eat the whole station’s power. We can bring one battery before dawn. Buckle up. And hands off the deck, that’s my best B-side.'
    ),
  },
  {
    mode: 'fly',
    voice: 5,
    story: line(
      'Три коротких, как в детстве. Я так хочу, чтобы это была она. Над шлюзом висит последний Глушитель. Сними его, и весь город услышит их голоса.',
      'Dreimal kurz. Wie früher. Ich hoffe so sehr, dass sie es ist. Der letzte Störsender hängt über der Schleuse. Hol ihn runter, dann hört die ganze Stadt zu.',
      'Three short taps, just like when we were kids. I hope it’s really her. One last Jammer over the lock. Bring it down so the whole city hears them.'
    ),
  },
]
export const contacts = [
  [
    line('Вега', 'Vega', 'Vega'),
    line('Гонщица', 'Rennfahrerin', 'Racer'),
    28,
    line(
      'Весь день за рулём. Хочу хоть раз увидеть закат, пока машина стоит.',
      'Den ganzen Tag gefahren. Einmal möchte ich den Sonnenuntergang im Stehen sehen.',
      'Been driving all day. I’d like to watch one sunset while the car is parked.'
    ),
    line(
      'Папа учил меня водить на соляном озере. Знаешь, чего там больше всего не хватает?',
      'Papa hat mir das Fahren auf dem Salzsee beigebracht. Weißt du, was dort fehlt?',
      'Dad taught me to drive on a salt flat. You know what’s missing out there?'
    ),
    line('Шума волн?', 'Wellenrauschen?', 'The sound of waves?'),
    line('Камер скорости?', 'Blitzer?', 'Speed traps?'),
    line(
      'Возьми ключи. Сегодня я хочу ехать рядом и держать тебя за руку.',
      'Nimm die Schlüssel. Heute will ich neben dir sitzen und deine Hand halten.',
      'Take the keys. Tonight I want the passenger seat and your hand in mine.'
    ),
  ],
  [
    line('Руслан', 'Ruslan', 'Ruslan'),
    line('Водитель', 'Busfahrer', 'Bus driver'),
    36,
    line(
      'Не могу уснуть без стука посуды. В депо был ночной буфет.',
      'Ohne Geschirrklappern schlafe ich nicht ein. Früher gab es eine Nachtküche im Depot.',
      'Can’t sleep without dishes clattering. We had a night café at the depot.'
    ),
    line(
      'Я до сих пор считаю людей на каждой остановке.',
      'Ich zähle an jeder Haltestelle immer noch die Leute.',
      'I still count people at every stop.'
    ),
    line('Пойдём считать вместе.', 'Zählen wir zusammen.', 'Let’s count together.'),
    line('Пора забыть.', 'Vergiss es endlich.', 'Time to forget.'),
    line(
      'Я оставил два места на первом рейсе. Возле окна. Одно для тебя.',
      'Zwei Plätze auf der ersten Fahrt. Am Fenster. Einer ist für dich.',
      'I saved two seats on the first run. Window side. One’s for you.'
    ),
  ],
  [
    line('Кира', 'Kira', 'Kira'),
    line('Курьер', 'Kurierin', 'Courier'),
    26,
    line(
      'Мне бы в толпу, где бас трясёт пол и никто не знает моего имени.',
      'Ich will in die Menge. Der Bass lässt den Boden beben, keiner kennt mich.',
      'Take me where the bass shakes the floor and nobody knows my name.'
    ),
    line(
      'Среди ночи мне приходят письма без адреса.',
      'Mitten in der Nacht bekomme ich Briefe ohne Adresse.',
      'At midnight I get letters with no address.'
    ),
    line('Напишем ответ?', 'Schreiben wir zurück?', 'Shall we write back?'),
    line('Сожги их.', 'Verbrenn sie.', 'Burn them.'),
    line(
      'Это я их пишу. В этом конверте приглашение на второй танец.',
      'Sie sind von mir. In diesem Umschlag ist eine Einladung zum zweiten Tanz.',
      'I write them. This envelope has an invitation to a second dance.'
    ),
  ],
  [
    line('Соль', 'Sol', 'Sol'),
    line('Штурман', 'Navigatorin', 'Navigator'),
    32,
    line(
      'Мне нужна высота. С земли звёзд почти не видно.',
      'Ich will hoch hinaus. Von unten sieht man die Sterne kaum.',
      'I need some altitude. You can hardly see the stars from here.'
    ),
    line(
      'Сбился компас. У нас одна звезда и полбака.',
      'Der Kompass spinnt. Ein Stern und ein halber Tank.',
      'Compass is shot. We’ve got one star and half a tank.'
    ),
    line('Веди по звезде.', 'Folge dem Stern.', 'Follow the star.'),
    line('Вернёмся в порт.', 'Zurück in den Hafen.', 'Back to port.'),
    line(
      'Смотри. Теперь у нас своё созвездие. Два огня над водой.',
      'Schau. Unser eigenes Sternbild. Zwei Lichter über dem Wasser.',
      'Look. Our own constellation. Two lights over the water.'
    ),
  ],
  [
    line('Гром', 'Grom', 'Grom'),
    line('Сварщик', 'Schweißer', 'Welder'),
    47,
    line(
      'Ни крошки с рассвета. За горячий суп отдам запасную челюсть.',
      'Seit heute früh nichts gegessen. Für heiße Suppe gebe ich meinen Ersatzkiefer her.',
      'Nothing to eat since dawn. I’d trade my spare jaw for a hot soup.'
    ),
    line(
      'Руки дрожат с тех пор, как я закрыл шлюз.',
      'Meine Hände zittern, seit ich die Schleuse geschlossen habe.',
      'My hands have shaken ever since I sealed the lock.'
    ),
    line('Дай руку. Я рядом.', 'Gib mir die Hand. Ich bin hier.', 'Give me your hand. I’m here.'),
    line('Спрячь их.', 'Versteck sie.', 'Hide them.'),
    line(
      'Странно. Впервые за три года я смог продеть нитку в иголку. Зашью твою куртку?',
      'Zum ersten Mal seit drei Jahren konnte ich Garn einfädeln. Soll ich deine Jacke flicken?',
      'First time in three years I could thread a needle. Can I mend your jacket?'
    ),
  ],
  [
    line('Ника', 'Nika', 'Nika'),
    line('Диджей', 'DJ', 'DJ'),
    30,
    line(
      'Однажды я поставила пластинку задом наперёд. Танцпол взорвался. Ещё раз?',
      'Einmal lief die Platte rückwärts. Die Tanzfläche tobte. Noch mal?',
      'I played a record backwards once. The dance floor went wild. Again?'
    ),
    line(
      'Если мой голос пропадёт, как ты меня найдёшь?',
      'Wenn meine Stimme verstummt, wie findest du mich?',
      'If I lose my voice, how will you find me?'
    ),
    line('Трижды постучу.', 'Ich klopfe dreimal.', 'I’ll knock three times.'),
    line('Включу запись.', 'Ich spiele das Band ab.', 'I’ll play a tape.'),
    line(
      'Тук. Тук. Тук. Значит, чай. А если постучишь в четвёртый раз, я попрошу поцелуй.',
      'Klopf. Klopf. Klopf. Das heißt Tee. Klopfst du noch einmal, bitte ich um einen Kuss.',
      'Tap. Tap. Tap. That means tea. One more tap and I’ll ask for a kiss.'
    ),
  ],
] as const
export const places = [
  line('Крыша', 'Dach', 'Rooftop'),
  line('Ночное кафе', 'Nachtcafé', 'Night café'),
  line('Дискотека', 'Disco', 'Dance floor'),
]
export const endings = [
  line(
    'Сорок два голоса впервые звучат в прямом эфире. Город спускает лодки. Усилитель сгорает на последнем имени. Утром на причале вас ждут сорок два новых диджея.',
    '42 Stimmen gehen live. Die Stadt lässt Boote zu Wasser. Beim letzten Namen brennt der Verstärker durch. Am Morgen warten 42 neue DJs am Kai.',
    'Forty-two voices go live. The city launches boats. The amp burns out on the last name. At dawn, forty-two new DJs wait on the pier.'
  ),
  line(
    'Ты отдаёшь весь ток насосам. Вода уходит из метро, и люди выходят по рельсам. Впервые за три года над городом тишина. Потом кто-то на крыше начинает петь.',
    'Du leitest den Strom zu den Pumpen. Die Menschen gehen auf den Gleisen ins Freie. Zum ersten Mal seit drei Jahren ist es still. Dann singt jemand auf dem Dach.',
    'You divert all power to the pumps. The subway drains and people walk out along the tracks. For the first time in three years the city falls silent. Then someone starts singing on a roof.'
  ),
  line(
    'Друзья заводят все моторы разом. Эфир не гаснет, насосы работают. В шесть утра из тоннеля выходит автобус номер семь. На табло — «Домой».',
    'Alle Freunde starten zugleich die Motoren. Der Sender bleibt an, die Pumpen laufen. Um sechs rollt Bus sieben aus dem Tunnel. Auf der Anzeige steht „Nach Hause“.',
    'Your friends start every engine at once. The signal holds and the pumps run. At six, bus seven rolls out of the tunnel. The destination sign says “Home”.'
  ),
]
