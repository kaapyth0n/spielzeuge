import { script } from './voice-lines'
import { line as l, type Text } from './story'

type Night = {
  name: Text
  place: Text
  stumble: Text
  listen: Text
  open: Text
  voice: [Text, Text]
  vow: [Text, Text]
  action: [Text, Text, Text]
  ending: [Text, Text, Text]
  tender: Text
  pal: Text
  help: Text
}
export const nights: Night[] = [
  {
    name: l('Соль в перчатках', 'Salz in den Handschuhen', 'Salt in the gloves'),
    place: script['meet-vega-instead'],
    stumble: script['meet-vega-pause'],
    listen: script['meet-vega-remember'],
    open: script['meet-vega-seat'],
    voice: [
      l(
        'Птичка отщёлкивает два такта. Как раз столько длилось наше с ним рукопожатие.',
        'Der kleine Zeiger klickt zweimal. Genau so lang war unser Handschlag.',
        'Two clicks of that little needle. Exactly as long as our handshake.'
      ),
      l(
        'Слышишь, как вся трибуна скандирует «Га»? Они требовали газу. У тебя ведь есть ножницы?',
        'Hörst du die Tribüne „Ga“ rufen? Sie wollten mehr Gas. Hast du eine Schere?',
        'Hear the stands going “Ga”? They were yelling for gas. Got any scissors?'
      ),
    ],
    vow: [
      l('Запишем на ключи, только тебе', 'Nur für dich, am Schlüsselring', 'Just for you, on the key fob'),
      l('Поднимем трибуну на старте', 'Wir holen die Tribüne zurück', 'Bring the stands back to life'),
    ],
    action: [
      l('Прицепить два щелчка к ключам', 'Zwei Klicks am Schlüsselbund', 'Put two clicks on her key ring'),
      l('Пустить хор в стартовый створ', 'Chor am Start abspielen', 'Send the chant to the starting grid'),
      l('Склеить её имя из двух лент', 'Aus beiden Bändern ihren Namen schneiden', 'Splice her name from both tapes'),
    ],
    ending: [
      l(
        'Два щелчка. На зелёный я ещё улыбалась, как дура. На финише, в общем-то, тоже.',
        'Zwei Klicks. Bei Grün grinste ich immer noch wie blöd. Im Ziel eigentlich auch.',
        'Two clicks. Light went green and I was still grinning like a fool. Still was at the finish, too.'
      ),
      l(
        'Мне дали фальстарт. Я так рванула, когда реванула трибуна, что судья до сих пор ищет флажок.',
        'Fehlstart. Als die Tribüne brüllte, bin ich so losgeschossen, dass der Richter immer noch seine Fahne sucht.',
        'I jumped the start. When that crowd came in I took off so hard the marshal’s still looking for his flag.'
      ),
      l(
        '«Ве-га». Теперь он начинает, а город за него договаривает. Я дала всем послушать. Старт задержали на восемь минут.',
        '„Ve-ga.“ Er fängt an, die Stadt spricht zu Ende. Alle wollten es hören. Der Start war acht Minuten zu spät.',
        '“Ve-ga.” Dad starts it, the city finishes. Everybody wanted to hear. We started eight minutes late.'
      ),
    ],
    tender: l(
      'Оставь руку тут. Я сама переключу передачу.',
      'Lass deine Hand da. Ich schalte selbst.',
      'Keep your hand there. I’ll shift for both of us.'
    ),
    pal: l(
      'Завтра сядешь за руль. Я впервые буду штурманом.',
      'Morgen fährst du. Meine erste Tour als Beifahrerin.',
      'You drive tomorrow. I’ve never called the turns before.'
    ),
    help: l('Подхват на байке · заряд и форсаж', 'Auf dem Bike · Energie und Schub', 'On the bike · refill and boost'),
  },
  {
    name: l('Лишний билет', 'Ein Fahrschein zu viel', 'One ticket too many'),
    place: script['meet-ruslan-instead'],
    stumble: script['meet-ruslan-pause'],
    listen: script['meet-ruslan-remember'],
    open: script['meet-ruslan-seat'],
    voice: [
      l(
        'За чаем у них всегда одно и то же. «Водитель, вам с сахаром?» Меня тоже посчитали.',
        'Beim Tee jedes Mal dieselbe Frage. „Zucker für den Fahrer?“ Sie haben mich mitgezählt.',
        'They always ask the same thing over tea. “Sugar for the driver?” They counted me too.'
      ),
      l(
        'У задней двери два звонка означали «подожди». Я слышу сорок два.',
        'Zweimal klingeln hieß „Warte“. Ich höre es zweiundvierzigmal.',
        'Two rings at the rear door meant “wait for me”. I can hear forty-two.'
      ),
    ],
    vow: [
      l('Оставим тебе место у окна', 'Einen Fensterplatz für dich', 'Save you a window seat'),
      l('Дадим всем подать звонок', 'Alle dürfen klingeln', 'Give everyone a bell'),
    ],
    action: [
      l('Налить третий чай', 'Noch einen Tee einschenken', 'Pour one more tea'),
      l('Поставить звонки на остановках', 'Klingeln an allen Haltestellen', 'Fit bells at every stop'),
      l('Пробить билет водителю', 'Fahrschein für den Fahrer entwerten', 'Punch a ticket for the driver'),
    ],
    ending: [
      l(
        'Сегодня я впервые проспал свою остановку. Выходит, от депо до дома мне как раз хватает выспаться.',
        'Heute habe ich zum ersten Mal meine Haltestelle verschlafen. Vom Depot nach Hause ist es genau ein Nickerchen.',
        'Slept through my stop for the first time today. Turns out it’s exactly one nap from the depot to my place.'
      ),
      l(
        'За ночь поступило пятьдесят вызовов. Восьмеро просто хотели, чтобы я знал, что они дома.',
        'Fünfzigmal hat es nachts geklingelt. Acht Leute wollten nur Bescheid sagen, dass sie daheim sind.',
        'Fifty calls overnight. Eight were just people letting me know they’d made it home.'
      ),
      l(
        'На билете «до дома». Смешно. За всё это время никто меня не спросил, где я живу. Садись. Покажу.',
        '„Nach Hause“ steht da. Noch nie hat jemand gefragt, wo ich wohne. Steig ein. Ich zeig’s dir.',
        'It says “home”. Funny. Nobody ever asked where I lived. Hop in. I’ll show you.'
      ),
    ],
    tender: l(
      'На повороте кладу голову тебе на плечо. Так и едем до кольца.',
      'In der Kurve lehne ich mich an deine Schulter. So fahren wir bis zur Schleife.',
      'At the bend I lean my head on your shoulder. We ride that way to the end of the line.'
    ),
    pal: l(
      'Держи сменный ключ. У маршрута теперь два хозяина.',
      'Hier, der Ersatzschlüssel. Die Linie gehört uns beiden.',
      'Here’s the spare key. We share this route now.'
    ),
    help: l(
      'Собрать отставших по пройденному пути',
      'Gruppe auf dem Weg aufschließen lassen',
      'Bring stragglers up along your route'
    ),
  },
  {
    name: l('Копирка', 'Blaupapier', 'Carbon copy'),
    place: script['meet-kira-instead'],
    stumble: script['meet-kira-pause'],
    listen: script['meet-kira-remember'],
    open: script['meet-kira-seat'],
    voice: [
      l(
        'Два шага вправо, один мне на носок. Так может танцевать только один человек.',
        'Zwei nach rechts, einer auf meine Zehen. So tanzt nur ein Mensch.',
        'Two steps right, one on my toe. Only one person dances like that.'
      ),
      l(
        'За басом шуршат конверты. Они тоже всю ночь писали. Все мои курьеры.',
        'Hinter dem Bass rascheln Umschläge. Meine ganze Truppe hat die Nacht durchgeschrieben.',
        'There’s the rustle of envelopes under the bass. My whole courier crew stayed up writing.'
      ),
    ],
    vow: [
      l('Первый танец оставим себе', 'Der erste Tanz gehört uns', 'Keep the first dance for us'),
      l('Позовём всю смену', 'Die ganze Schicht einladen', 'Invite the entire shift'),
    ],
    action: [
      l('Заклеить конверт изнутри', 'Den Umschlag von innen zukleben', 'Seal the envelope from inside'),
      l('Разнести бас по дворам', 'Den Bass in die Höfe tragen', 'Carry the bass into the courtyards'),
      l('Сложить из писем танцпол', 'Ein Tanzboden aus Briefen', 'Make a dance floor out of letters'),
    ],
    ending: [
      l(
        'Вот и я в завтрашнем дне. В конверте тесно, зато можно наступить тебе на ногу нарочно.',
        'Jetzt bin ich im Morgen. Eng hier drin. Dafür kann ich dir absichtlich auf den Fuß treten.',
        'So here I am in tomorrow. It’s cramped inside this envelope. I can step on your foot on purpose.'
      ),
      l(
        'Пять дворов. Пять вечеринок. Впервые в жизни моя смена закончилась раньше полуночи.',
        'Fünf Höfe, fünf Partys. Zum ersten Mal hatte ich vor Mitternacht Feierabend.',
        'Five yards, five parties. First time in my life I’ve clocked out before midnight.'
      ),
      l(
        'Вся смена обводила буквы через стекло с обратной стороны. А завтрашнюю дату поставила я. Чтобы точно был выходной.',
        'Alle haben meine Schrift auf der Rückseite der Scheibe nachgezogen. Das Datum von morgen war ich. Damit ich auch wirklich frei habe.',
        'They traced my writing on the other side of a window. Tomorrow’s date was my idea. I wanted to be sure I got the day off.'
      ),
    ],
    tender: l(
      'Твой нос в синей краске. И мой тоже. Стой, не вытирай.',
      'Deine Nasenspitze ist blau. Meine auch. Lass es noch einen Moment.',
      'The tip of your nose is blue. So is mine. Leave it for a minute.'
    ),
    pal: l(
      'Придумаем тайный шаг, чтобы узнавать своих за квартал.',
      'Ein geheimer Schritt. So erkennen wir uns schon eine Straße weiter.',
      'Let’s invent a secret step so we can spot each other a block away.'
    ),
    help: l('Перехватить одну доставку на маршруте', 'Einen Lieferstopp übernehmen', 'Cover one stop on a delivery'),
  },
  {
    name: l('Слепая звезда', 'Blinder Stern', 'Blind star'),
    place: script['meet-sol-instead'],
    stumble: script['meet-sol-pause'],
    listen: script['meet-sol-remember'],
    open: script['meet-sol-seat'],
    voice: [
      l(
        'Короткий, длинный. Я так выстукивала своё имя на стенке каюты. Кто-то выучил.',
        'Kurz, lang. So habe ich meinen Namen an die Kabinenwand geklopft. Jemand hat’s gelernt.',
        'Short, long. That’s how I used to tap my name on the cabin wall. Somebody learned it.'
      ),
      l(
        'У них смена в четыре. Огонь горит на буксире с двумя вахтами. Запиши время, пока я смеюсь.',
        'Wachwechsel um vier. Es ist ein Schlepper mit zwei Wachen. Schreib die Zeit auf, ich muss zu sehr lachen.',
        'Watch changes at four. It’s a tug with two crews. Write that down while I finish laughing.'
      ),
    ],
    vow: [
      l('Ответим от твоего имени', 'In deinem Namen antworten', 'Reply in your name'),
      l('Внесём буксир в лоцию', 'Den Schlepper eintragen', 'Add the tug to the charts'),
    ],
    action: [
      l('Отстучать её имя', 'Ihren Namen klopfen', 'Tap out her name'),
      l('Передать штурманам часы вахты', 'Die Wachzeiten durchgeben', 'Relay the watch schedule'),
      l('Дать звезде позывной «Соль»', 'Den Stern „Sol“ rufen', 'Give the star the call sign Sol'),
    ],
    ending: [
      l(
        'Отвечает вся кают-компания. Они думали, я тоже звезда. Не будем пока их разубеждать.',
        'Die ganze Messe klopft zurück. Sie dachten, ich wäre auch ein Stern. Lassen wir sie noch in dem Glauben.',
        'The whole mess taps back. They thought I was a star too. Let them think that a little longer.'
      ),
      l(
        'На моей карте впервые появилась точка, которая раз в четыре часа уходит пить чай.',
        'Auf meiner Karte steht jetzt ein Punkt, der alle vier Stunden Tee trinken geht.',
        'For the first time I’ve got a point on my chart that goes for tea every four hours.'
      ),
      l(
        'Первую вахту я отдаю им, вторую беру себе. Теперь море всю ночь знает, где мы.',
        'Die erste Wache für sie, die zweite für mich. Jetzt weiß das Meer die ganze Nacht, wo wir sind.',
        'First watch is theirs, second’s mine. Now the sea knows where we are all night.'
      ),
    ],
    tender: l(
      'Дай мне полчаса до вахты. Хочу выучить твои веснушки, как карту.',
      'Noch eine halbe Stunde bis zur Wache. Ich möchte deine Sommersprossen auswendig lernen.',
      'Half an hour till my watch. I’d like to learn your freckles like a chart.'
    ),
    pal: l(
      'У меня есть ещё один секстант. Завтра упражняемся на солнце.',
      'Ich habe noch einen Sextanten. Morgen üben wir an der Sonne.',
      'I’ve a spare sextant. Tomorrow we practise on the sun.'
    ),
    help: l('Метро · переждать волну под защитой', 'Metro · Schutz bei Flut', 'Subway · shelter from a surge'),
  },
  {
    name: l('Петля', 'Die Öse', 'Eye of a needle'),
    place: script['meet-grom-instead'],
    stumble: script['meet-grom-pause'],
    listen: script['meet-grom-remember'],
    open: script['meet-grom-seat'],
    voice: [
      l(
        'Это пружина. Девять щелчков до упора. Каждый я тогда считал вслух.',
        'Die Feder. Neun Klicks bis zum Anschlag. Ich habe jeden laut gezählt.',
        'That’s the spring. Nine clicks to the stop. I counted every one out loud.'
      ),
      l(
        'За дверью выстукивают девять раз. Значит, услышали. К тому времени все уже были на лестнице.',
        'Neun Schläge von draußen. Sie haben mich gehört. Da waren alle schon auf der Treppe.',
        'Nine knocks on the far side. They heard me. Everybody was already on the stairs.'
      ),
    ],
    vow: [
      l('Сперва починим часы', 'Erst die Uhr reparieren', 'Fix the watch first'),
      l('Уточним время в журнале', 'Die Zeit im Log berichtigen', 'Correct the record'),
    ],
    action: [
      l('Завести пружину', 'Die Feder aufziehen', 'Wind the spring'),
      l('Подшить запись к журналу', 'Das Band ins Log heften', 'File the knocks with the log'),
      l(
        'Свести стук с двух сторон двери',
        'Beide Seiten der Tür zusammenführen',
        'Bring both sides of the door together'
      ),
    ],
    ending: [
      l(
        'В четыре ноль одну я снял часы. Хотел услышать, как они тикают на столе, пока я мою посуду.',
        'Um vier Uhr eins nahm ich die Uhr ab. Ich wollte sie auf dem Tisch ticken hören, beim Abwasch.',
        'At one minute past four I took the watch off. I wanted to hear it ticking on the table while I washed up.'
      ),
      l(
        'Все девять ударов заверили подписями. На девятой строчке кончилась ручка. Дорисовали углём.',
        'Neun Unterschriften für neun Schläge. Bei der letzten war der Stift leer. Wir nahmen Kohle.',
        'Nine knocks. Nine signatures. The pen died on the last one. We finished it in charcoal.'
      ),
      l(
        'Пока я считал, они отвечали в такт. Три года считал себя последним по эту сторону двери.',
        'Ich zählte, sie antworteten im Takt. Drei Jahre dachte ich, ich wäre allein auf dieser Seite der Tür.',
        'Every time I counted they knocked back. For three years I thought I was alone on my side of that door.'
      ),
    ],
    tender: l(
      'Напомни, что я сейчас зашивал? Когда ты так близко, я путаю карманы.',
      'Was wollte ich noch mal nähen? So nah an dir verwechsle ich die Taschen.',
      'What was I mending? When you’re this close I get the pockets mixed up.'
    ),
    pal: l(
      'Пришил тебе ещё один карман. Нечего таскать весь этот металл в рюкзаке.',
      'Eine Tasche mehr für dich. Das Metall ist zu schwer für den Rucksack.',
      'Sewed you another pocket. No sense hauling all that metal in your pack.'
    ),
    help: l('Вернуть 40 единиц прочности', '40 Punkte Stabilität reparieren', 'Restore 40 integrity'),
  },
  {
    name: l('Дорожка тишины', 'Eine Spur Stille', 'A track of silence'),
    place: script['meet-nika-instead'],
    stumble: script['meet-nika-pause'],
    listen: script['meet-nika-remember'],
    open: script['meet-nika-seat'],
    voice: [
      l(
        'Слышишь? Это моя ладонь на виниле. Я в первый раз остановила пластинку, пока она ещё пела.',
        'Das ist meine Hand auf dem Vinyl. Zum ersten Mal habe ich die Platte mitten im Lied angehalten.',
        'That’s my palm on the vinyl. First time I’ve stopped a record while it was singing.'
      ),
      l(
        'У каждого окна свой такт. Если замолчать на восемь секунд, весь дом помещается на одной дорожке.',
        'Jedes Fenster hat seinen Takt. In acht Sekunden Stille passt das ganze Haus auf eine Spur.',
        'Every window has its own beat. Eight seconds of quiet and the whole block fits on one track.'
      ),
    ],
    vow: [
      l('Прикрою микрофон ладонью', 'Ich halte das Mikro zu', 'I’ll cover the mic'),
      l('Откроем окна в студии', 'Die Studiofenster öffnen', 'Open the studio windows'),
    ],
    action: [
      l('Остановить винил', 'Die Platte anhalten', 'Bring the record to a stop'),
      l('Вывести окна в эфир', 'Die Fenster auf Sendung nehmen', 'Put the windows on air'),
      l('Впустить город в паузу', 'Die Stadt in die Pause lassen', 'Let the city fill the pause'),
    ],
    ending: [
      l(
        'Удивительно, как отчётливо слышно, что ты улыбаешься. Ещё восемь секунд. Можно?',
        'Wie deutlich ich dein Lächeln hören kann. Darf ich noch acht Sekunden haben?',
        'It’s amazing how clearly I can hear you smiling. Could I have eight more seconds?'
      ),
      l(
        'Кто-то жарит картошку. Кто-то настраивает гитару. Это самый честный выпуск новостей, который я вела.',
        'Jemand brät Kartoffeln. Jemand stimmt eine Gitarre. Meine ehrlichsten Nachrichten bisher.',
        'Someone’s frying potatoes. Someone’s tuning a guitar. Most honest news bulletin I’ve ever read.'
      ),
      l(
        'Я убрала ладонь, а песня продолжилась с соседнего балкона. На полтона ниже. Там явно знают второй куплет.',
        'Ich nahm die Hand weg und vom Balkon nebenan ging das Lied weiter. Einen Halbton tiefer. Sie kennen sogar die zweite Strophe.',
        'I lifted my palm and the song kept going on the balcony next door. Half a step flat. They even knew the second verse.'
      ),
    ],
    tender: l(
      'Хочешь, поцелую? Микрофон точно выключен. На этот раз я проверила дважды.',
      'Darf ich dich küssen? Das Mikro ist aus. Diesmal habe ich zweimal nachgesehen.',
      'Can I kiss you? The mic’s off. This time I checked twice.'
    ),
    pal: l(
      'Тебе второй микрофон. По четвергам я хочу слушать твои пластинки.',
      'Das zweite Mikro ist deins. Donnerstags möchte ich deine Platten hören.',
      'Second mic’s yours. On Thursdays I want to hear your records.'
    ),
    help: l('Чистый эфир · сбросить погоню', 'Freie Frequenz · Verfolger abschütteln', 'Clear channel · break pursuit'),
  },
]
