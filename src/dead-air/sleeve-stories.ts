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
    place: l(
      'Сквозь стекло закат всегда зелёный. Давай хоть сегодня без стекла.',
      'Durch Glas ist der Sonnenuntergang immer grün. Heute mal ohne?',
      'Sunsets are always green through glass. Can we skip the glass tonight?'
    ),
    stumble: l(
      'На озере все камеры принадлежали маме. Теперь у меня целый ящик папиных штрафов. На каждом он ей улыбается.',
      'Am See gehörten die Blitzer alle Mama. Ich hab noch eine Kiste voller Strafzettel. Auf jedem lächelt Papa ihr zu.',
      'Mum ran every speed trap on the lake. I still have a box of Dad’s tickets. He’s smiling at her in every photo.'
    ),
    listen: l(
      'Я помню, как мы смеялись над штрафами. После этого в гараже стало легче дышать.',
      'Ich weiß noch, wie wir über die Strafzettel gelacht haben. Danach bekam ich in der Werkstatt wieder Luft.',
      'Remember how we laughed over the tickets? After that I could breathe in the garage again.'
    ),
    open: l(
      'У папы была привычка на старте называть моё имя. На старой ленте он говорит «Ве…», и тут мотор всё съедает. У меня завтра первая гонка без него.',
      'Beim Start sagte Papa immer meinen Namen. Auf dem alten Band sagt er „Ve…“, dann übertönt ihn der Motor. Morgen fahre ich zum ersten Mal ohne ihn.',
      'Dad used to say my name at the start. On the old tape he goes “Ve…” and the engine eats the rest. Tomorrow’s my first race without him.'
    ),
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
        'Два щелчка. Я тяну руку через рычаг, а ты уже здесь. На зелёный мы так и не тронулись.',
        'Zwei Klicks. Ich greife über den Schalthebel und du bist schon da. Als es grün wird, bleiben wir stehen.',
        'Two clicks. I reach across the gear stick and you’re there. The light turns green. Neither of us moves.'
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
    place: l(
      'В тишине слышу, как стучит компостер. А я хочу услышать ложку о тарелку.',
      'Wenn es still wird, höre ich den Entwerter. Ich will einen Löffel auf einem Teller hören.',
      'In the quiet all I hear is the ticket punch. Give me a spoon rattling on a plate.'
    ),
    stumble: l(
      'Забыть? Я однажды забыл пассажира на кольце. Объехал весь город, он всё ещё там стоял. С двумя чаями.',
      'Vergessen? Einmal vergaß ich einen Fahrgast an der Schleife. Eine Runde später stand er noch da. Mit zwei Tee.',
      'Forget? Once I left a man at the terminus. A whole circuit later he was still there. Holding two teas.'
    ),
    listen: l(
      'Тот человек с чаем ещё ездит. Теперь всегда оставляю ему переднее.',
      'Der Mann mit dem Tee fährt noch mit. Vorn ist sein Platz.',
      'The man with the tea still rides with me. I keep the front seat for him.'
    ),
    open: l(
      'Сорок две фамилии. Сорок три билета. Долго думал, кто лишний. Видишь дырочку в этом? Она в форме сердца. Только у меня такой компостер.',
      '42 Namen. 43 Tickets. Eines zu viel. Siehst du das herzförmige Loch? Nur mein Entwerter macht das.',
      'Forty-two names. Forty-three tickets. One too many. See this little heart-shaped hole? Mine’s the only punch that does that.'
    ),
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
        'Сегодня я первый раз за тридцать лет проехал мимо депо во сне. Спасибо, что не разбудили.',
        'Zum ersten Mal seit dreißig Jahren habe ich das Depot verschlafen. Danke, dass ihr mich schlafen ließt.',
        'First time in thirty years I slept through my stop at the depot. Thanks for letting me.'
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
    place: l(
      'Там меня вечно просят передать что-нибудь по пути. Давай туда, где все перекрикивают музыку.',
      'Da soll ich immer etwas mitnehmen. Lieber dahin, wo alle gegen die Musik anschreien.',
      'Somebody there always asks if I’m going their way. I want somewhere too loud to ask.'
    ),
    stumble: l(
      'Пробовала жечь. На чёрной бумаге становится видно, что под ней написано. Копирка, представляешь?',
      'Hab ich versucht. Auf dem schwarzen Papier sah ich, was drunterstand. Blaupapier, stell dir vor.',
      'I tried burning them. On the blackened paper you could see the writing underneath. Carbon paper, imagine that.'
    ),
    listen: l(
      'Эту копирку я всё ещё таскаю под подкладкой. Смотри, весь бок синий.',
      'Das Blaupapier steckt immer noch im Futter. Meine ganze Seite ist blau.',
      'That carbon paper’s still sewn in my lining. Look, my whole side’s blue.'
    ),
    open: l(
      'Сегодня пришёл ответ на моё письмо. Моим почерком, только буквы пляшут в другую сторону. Дата завтрашняя. Я очень хочу на этот танец и очень боюсь идти.',
      'Heute kam eine Antwort in meiner Handschrift. Nur tanzen die Buchstaben andersherum. Datum von morgen. Ich will so sehr zu diesem Tanz und habe furchtbar Angst.',
      'I got a reply in my own handwriting. Except the letters dance the other way. Tomorrow’s date. I want to go to this dance so much it scares me.'
    ),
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
    place: l(
      'Света здесь столько, что я не вижу даже Большой Медведицы. Можно повыше?',
      'Bei dem Licht sehe ich nicht mal den Großen Wagen. Geht’s höher?',
      'It’s so bright here I can’t even see the Dipper. Any chance of going higher?'
    ),
    stumble: l(
      'Домой? В порт мы и так всегда возвращаемся. Я хочу узнать, что за ним.',
      'Heim? Im Hafen landen wir jedes Mal. Ich will wissen, was dahinter liegt.',
      'Home? Every course I set comes back to port. I’d like to know what lies beyond it.'
    ),
    listen: l(
      'Помнишь тот разговор о доме? Теперь мне любопытно, где у нас с тобой дом.',
      'Damals wolltest du mit mir heim. Jetzt wüsste ich gern, wo wir beide zu Hause sind.',
      'You asked me to come home. I’ve been wondering where home is for us.'
    ),
    open: l(
      'Уже месяц веду корабли по огню на востоке. Вчера огонь моргнул. Трижды. А потом спросил, как меня зовут.',
      'Seit einem Monat lotse ich Schiffe nach dem Licht im Osten. Gestern hat es dreimal geblinkt. Und mich nach meinem Namen gefragt.',
      'For a month I’ve steered ships by the light in the east. Yesterday it blinked. Three times. Then it asked my name.'
    ),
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
    place: l(
      'Согласен, красиво. Теперь скажи, где здесь кормят. Я готов съесть даже меню.',
      'Schön hier. Und wo gibt’s Essen? Ich würde sogar die Karte verputzen.',
      'Lovely view. Where’s the food? At this point I’d eat the menu.'
    ),
    stumble: l(
      'Вот так? За спиной? В первый месяц я даже спал в рабочих рукавицах.',
      'So? Hinterm Rücken? Den ersten Monat habe ich sogar in Arbeitshandschuhen geschlafen.',
      'Like this? Behind my back? I spent the first month sleeping in work gloves.'
    ),
    listen: l(
      'Сегодня пришёл с голыми руками. Пришлось три раза возвращаться и оставлять перчатки дома.',
      'Heute ohne Handschuhe. Dreimal bin ich umgekehrt, um sie wieder zu Hause zu lassen.',
      'No gloves tonight. Had to walk back three times to leave them at home.'
    ),
    open: l(
      'В журнале написано, что я закрыл шлюз в четыре ровно. А в четыре ровно у меня на руке сломались часы. Вот и вся точность. Хочешь знать, сколько у нас было времени?',
      'Laut Logbuch habe ich die Schleuse um Punkt vier geschlossen. Um Punkt vier blieb meine Uhr stehen. Willst du wissen, wie viel Zeit wir hatten?',
      'The log says I sealed the lock at four sharp. Four sharp is when my watch stopped. Care to find out how much time we really had?'
    ),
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
    place: l(
      'Хочу, чтобы под ногами дрожало. И чтобы за пультом сегодня стоял кто-нибудь другой.',
      'Ich will den Boden beben spüren. Heute steht jemand anders am Pult.',
      'I want to feel the floor shake. And I want somebody else on the decks tonight.'
    ),
    stumble: l(
      'А если запись начнёт говорить за меня? На ней я всегда в хорошем настроении.',
      'Was, wenn die Aufnahme für mich spricht? Auf Band habe ich immer gute Laune.',
      'What if that recording starts speaking for me? I’m always in a good mood on tape.'
    ),
    listen: l(
      'На той записи я хохотала, потому что под столом Вера щекотала меня пером.',
      'Auf der Aufnahme lachte ich, weil Vera mich unterm Tisch mit einer Feder kitzelte.',
      'I was laughing on that tape because Vera was under the desk tickling me with a feather.'
    ),
    open: l(
      'В моих позывных есть секунда тишины. В прямом эфире я всегда боюсь, что кто-нибудь решит, будто город умер. Сегодня хочу выдержать целых восемь.',
      'In meinem Jingle ist eine Sekunde Stille. Ich fürchte immer, jemand könnte denken, die Stadt sei tot. Heute möchte ich acht Sekunden schaffen.',
      'There’s a second of silence in my jingle. I’m always afraid someone will think the city died. Tonight I want to hold it for eight.'
    ),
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
