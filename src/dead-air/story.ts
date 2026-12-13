import type { Lang, Mode } from './engine'
export const line = (ru: string, de: string, en: string) => ({ ru, de, en })
export type Text = Record<Lang, string>
export const modes: Mode[] = ['drive', 'brawl', 'side', 'fly', 'duel', 'top', 'jump', 'run']
export const tracks: Record<Mode, [Text, Text, Text]> = {
  drive: [
    line('Шоссе на закат', 'Abendrot', 'Sunset freeway'),
    line('Гонка 3D', '3D-Rennen', '3D race'),
    line(
      'Войди в тройку. ← → руль · A нитро · B тормоз. Голубые стрелки дают заряд.',
      'Unter die ersten drei! ← → Lenken · A Nitro · B Bremsen. Blaue Pfeile laden auf.',
      'Finish in the top three. ← → steer · A nitro · B brake. Cyan arrows recharge boost.'
    ),
  ],
  brawl: [
    line('Зона отчуждения', 'Sperrzone', 'Exclusion zone'),
    line('Уличная драка', 'Straßenkampf', 'Beat ’em up'),
    line(
      'Отбей три волны. Уходи с красных полос. ↕ ↔ шаг · держи A для серии · B рывок.',
      'Drei Wellen. Raus aus den roten Bahnen! ↕ ↔ Laufen · A halten für Kombos · B Sprint.',
      'Clear three waves. Dodge red lanes. ↕ ↔ move · hold A to chain hits · B dash.'
    ),
  ],
  side: [
    line('Красный причал', 'Roter Kai', 'Red docks'),
    line('Мотогонка сбоку', 'Motorrad · Seitenansicht', 'Side view · bikes'),
    line(
      'Войди в тройку. A нитро · B прыгай через барьеры и к стрелкам · ↓ под дронами.',
      'Unter die ersten drei! A Nitro · B über Hürden zu Pfeilen springen · ↓ unter Drohnen.',
      'Finish top three. A nitro · B jump barriers and catch arrows · ↓ duck under drones.'
    ),
  ],
  fly: [
    line('Коридор ноль', 'Korridor Null', 'Corridor zero'),
    line('Вертикальный шутер', 'Vertikal-Shooter', 'Vertical shooter'),
    line(
      'Пройди шлюзы и сбей Глушитель. ↕ ↔ полёт · держи A для огня · B импульс, когда шкала полна.',
      'Flieg durch die Tore, besiege den Störsender. ↕ ↔ Flug · A halten für Feuer · B Impuls bei voller Leiste.',
      'Clear gates and destroy the Jammer. ↕ ↔ fly · hold A to fire · B pulse when charged.'
    ),
  ],
  duel: [
    line('Стальной круг', 'Stahlring', 'Steel ring'),
    line('Файтинг', 'Duell', 'Fighting'),
    line(
      'Выиграй два раунда. ← → шаг · ↑ прыжок · ↓ блок · A серия · B пробить блок.',
      'Gewinne zwei Runden. ← → Laufen · ↑ Sprung · ↓ Block · A Kombo · B Blockbrecher.',
      'Win two rounds. ← → move · ↑ jump · ↓ guard · A combo · B break guard.'
    ),
  ],
  top: [
    line('Мёртвая вода', 'Totes Wasser', 'Dead water'),
    line('Гонка сверху', 'Rennen · Draufsicht', 'Top-down race'),
    line(
      'Войди в тройку. ← → обходи буи · A нитро · B тормоз. Собирай голубые стрелки.',
      'Unter die ersten drei! ← → Bojen umfahren · A Nitro · B Bremsen. Sammle blaue Pfeile.',
      'Place top three. ← → weave past buoys · A nitro · B brake. Collect cyan arrows.'
    ),
  ],
  jump: [
    line('Выше прилива', 'Über der Flut', 'High tide'),
    line('Платформер', 'Plattformer', 'Platformer'),
    line(
      'Доберись до антенны. ← → бег · A дважды для двойного прыжка · B рывок в воздухе.',
      'Erreiche die Antenne. ← → Laufen · zweimal A für Doppelsprung · B Luftsprint.',
      'Reach the antenna. ← → run · tap A twice to double jump · B air dash.'
    ),
  ],
  run: [
    line('Линия огня', 'Feuerlinie', 'Line of fire'),
    line('Беги и стреляй', 'Run and Gun', 'Run and gun'),
    line(
      'Сбей Глушитель. ← → бег · держи A для стрельбы · B прыгай через барьеры. Лови бонусы.',
      'Besiege den Störsender. ← → Laufen · A halten für Feuer · B über Hürden springen. Sammle Boni.',
      'Destroy the Jammer. ← → run · hold A to fire · B jump barriers. Catch power-ups.'
    ),
  ],
}
export const chapters: { mode: Mode; voice: number; story: Text }[] = [
  {
    mode: 'brawl',
    voice: 5,
    story: line(
      'Три года назад море съело нижний город. Сегодня в эфир вышла моя сестра. Она всё ещё ждёт автобус на дне залива. Отбей у портовых её кассету.',
      'Vor drei Jahren verschlang das Meer die Unterstadt. Heute hörte ich meine Schwester im Radio. Sie wartet noch auf den Bus am Meeresgrund. Hol ihr Band von der Hafenbande.',
      'Three years ago the sea ate the lower city. Tonight my sister called the station. She’s still waiting for a bus at the bottom of the bay. Get her tape from the dock gang.'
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
      'Я заварил тот шлюз. Приказ был — спасать верхний город. Теперь ключ у чемпиона смены. Он признаёт только одно право. Два раунда из трёх.',
      'Ich habe die Schleuse zugeschweißt. Befehl von oben. Der Schichtmeister trägt den Schlüssel. Er kennt nur ein Gesetz. Zwei von drei Runden.',
      'I welded the lock shut. Orders were to save the upper city. The shift champion wears the key. He respects one law. Best of three.'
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
      'Сестра стучит в микрофон. Три коротких, как в детстве. Над шлюзом висит последний Глушитель. Сними его, и весь город услышит их голоса.',
      'Meine Schwester klopft dreimal ans Mikro. Wie früher. Der letzte Störsender hängt über der Schleuse. Hol ihn runter, dann hört die ganze Stadt zu.',
      'Three taps on the mic. My sister’s code since we were kids. One last Jammer over the lock. Bring it down so the whole city hears them.'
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
      'Тук. Тук. Тук. Теперь ты знаешь, как я целуюсь в прямом эфире.',
      'Klopf. Klopf. Klopf. Jetzt weißt du, wie ich live im Radio küsse.',
      'Tap. Tap. Tap. Now you know how I kiss on live radio.'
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
