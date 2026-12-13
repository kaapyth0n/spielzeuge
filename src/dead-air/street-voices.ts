import type { Text } from './story'
import { line as l } from './story'
type Repair = {
  label: Text
  result: Text
  promise: Text
  finished: Text
  memory: Text
}
type Worker = {
  name: Text
  trade: Text
  question: Text
  why: Text
  story: Text
  preface: Text
  redirect: Text
  options: [Repair, Repair]
}
export const colours = ['#ffcf76', '#70eddf', '#ff9896', '#abaaff']
export const people: Worker[] = [
  {
    name: l('Ася', 'Asja', 'Asya'),
    trade: l('Дежурный электрик', 'Elektrikerin', 'Night electrician'),
    question: l(
      'Встань вот тут. Видишь, тень в дверях? Каждый раз думаю, что брат вернулся.',
      'Stell dich hierhin. Siehst du den Schatten in der Tür? Ich denke jedes Mal, mein Bruder ist wieder da.',
      'Stand here. See that shadow in the doorway? Every time, I think my brother’s come home.'
    ),
    why: l(
      'Можно покрутить ручку? Это его фонарь?',
      'Darf ich mal kurbeln? Ist das seine Lampe?',
      'Let me crank it. Is that his lamp?'
    ),
    story: l(
      'Ага. Он вёл последний поезд. Видишь три зарубки? По одной за каждую смену без потерь.',
      'Er fuhr den letzten Zug. Seine Lampe hat noch drei Kerben. Eine für jede Schicht ohne Verluste.',
      'He drove the last train. His lamp still has three notches. One for every shift when everybody made it home.'
    ),
    preface: l(
      'Кабеля хватит на одну линию. Протяну к автобусу или спущу в тоннель.',
      'Das Kabel reicht für eine Strecke. Zum Bus oder runter in den Tunnel.',
      'There’s enough cable for one run. Out to the bus, or down into the tunnel.'
    ),
    redirect: l('Перенесёшь свет?', 'Kannst du die Lampen versetzen?', 'Could you move the lights?'),
    options: [
      {
        label: l('От Цеха к автобусу', 'Vom Werk zum Bus', 'Works to bus'),
        result: l(
          'Группа идёт быстрее в свете ламп',
          'Im Licht geht die Gruppe schneller',
          'People walk faster in the light'
        ),
        promise: l(
          'Начну от дверей. Как только зажгутся лампы, ребята смогут за тобой поспеть до самого автобуса.',
          'Ich fange an der Tür an. Leuchten die Lampen, hält die Gruppe bis zum Bus Schritt.',
          'I’ll start at the door. Once the lights come on, people can keep up all the way to the bus.'
        ),
        finished: l(
          'Лада попросила, чтобы свет был тёплый. При холодном у всех лица как в больнице.',
          'Lada wollte warmes Licht. Bei kaltem sehen alle aus wie im Krankenhaus.',
          'Lada wanted warm light. Said the cold stuff made everyone look like patients.'
        ),
        memory: l(
          'Видела, как вы шли. Никто ни разу не споткнулся. Завтра вырежу четвёртую.',
          'Ich hab euch gesehen. Keiner ist gestolpert. Morgen schnitze ich die vierte Kerbe.',
          'I watched you walk. Not one stumble. Tomorrow I’ll cut a fourth notch.'
        ),
      },
      {
        label: l('Спуск на Рыбном ряду', 'Zur Metro Fischmarkt', 'Fish Market stairs'),
        result: l(
          'До помпы быстрее, волна бьёт слабее',
          'Schneller zur Pumpe, weniger Flutschaden',
          'Faster to the pump, less surge damage'
        ),
        promise: l(
          'Повешу лампы над поручнем. До западной помпы держись за него, когда пойдёт вода.',
          'Ich hänge die Lampen übers Geländer. Bis zur Westpumpe kannst du dich bei Flut festhalten.',
          'I’ll string them along the handrail. Hang on when the water hits. It goes to the west pump.'
        ),
        finished: l(
          'Посмотри вниз с площадки. Даже сквозь воду видно последнюю лампу.',
          'Schau vom Absatz hinunter. Die letzte Lampe sieht man sogar unter Wasser.',
          'Look down from the landing. You can see the last bulb right through the water.'
        ),
        memory: l(
          'На поручне свежая соль от перчаток. Зря я боялась туда спускаться.',
          'Frische Salzspuren am Geländer. Ich hätte mich schon früher runtertrauen sollen.',
          'Fresh salt on the handrail from your gloves. I was scared to go down there for so long.'
        ),
      },
    ],
  },
  {
    name: l('Лев', 'Lew', 'Lev'),
    trade: l('Курьер клиники', 'Klinikbote', 'Clinic courier'),
    question: l(
      'Помоги свистнуть. Одна лампа в окне погасла, а у меня губа разбита.',
      'Kannst du mal pfeifen? Oben ist eine Lampe aus und meine Lippe ist aufgeplatzt.',
      'Can you whistle for me? One of the lights just went out and I’ve split my lip.'
    ),
    why: l('Свистнуть в два пальца', 'Auf zwei Fingern pfeifen', 'Whistle through my fingers'),
    story: l(
      'Слышишь? Ответил! Врач опять уснул сидя. Теперь до утра можно стучаться в любое окно.',
      'Hörst du? Er pfeift zurück! Der Arzt ist wieder im Sitzen eingeschlafen. Jetzt kannst du bis morgens an jedes Fenster klopfen.',
      'Hear that? He answered! The doc fell asleep sitting up again. You can knock on any window till morning now.'
    ),
    preface: l(
      'Осталась одна сумка с перевязью. На набережной она нужна бегунам, на углу у метро — семьям.',
      'Eine Tasche Verbandszeug ist übrig. Für die Läufer am Kai oder die Familien vor der Metro?',
      'One bag of dressings left. Runners need it on the quay. Families need it on the corner by the metro.'
    ),
    redirect: l('Переставим сумку?', 'Stellen wir die Tasche um?', 'Shall we move the bag?'),
    options: [
      {
        label: l('На набережную', 'An den Kai', 'The quay'),
        result: l('Лечение у воды, к югу от клиники', 'Behandlung südlich der Klinik', 'First aid south of the clinic'),
        promise: l(
          'Оставлю у воды. Встань рядом с синим кольцом на три секунды.',
          'Ich lasse sie am Wasser. Bleib drei Sekunden am blauen Ring stehen.',
          'I’ll leave it by the water. Stand by the blue ring for three seconds.'
        ),
        finished: l(
          'На молнии синий обод. Есть свежий бинт даже на дне.',
          'Der Reißverschluss hat einen blauen Ring. Ganz unten ist noch eine frische Binde.',
          'There’s a blue ring on the zipper. Fresh gauze even at the bottom.'
        ),
        memory: l(
          'Сменил бинты. Рыбаки оставили мне там записку. С расписанием приливов на обороте.',
          'Hab nachgefüllt. Die Fischer haben mir einen Zettel mit den Gezeiten dagelassen.',
          'I restocked it. The fishers left me a note with tide times on the back.'
        ),
      },
      {
        label: l('К повороту на метро', 'Zur Metro um die Ecke', 'The metro corner'),
        result: l('Лечение у западной стены клиники', 'Behandlung westlich der Klinik', 'First aid west of the clinic'),
        promise: l(
          'На западном углу, у поворота. Задержись рядом ненадолго, и можно идти дальше.',
          'An der Westecke. Bleib kurz daneben stehen, dann geht’s weiter.',
          'West corner, right by the turn. Stand there a moment and you’ll be good to go.'
        ),
        finished: l(
          'Сумку примотал полосой от халата. Врач сам оторвал.',
          'Mit einem Streifen vom Arztkittel festgebunden. Hat er selbst abgerissen.',
          'I tied it down with a strip of the doctor’s coat. He tore it off himself.'
        ),
        memory: l(
          'Врач теперь свистит мне сверху. А ведь я так и не узнал, как его зовут.',
          'Jetzt pfeift der Arzt mir von oben zu. Ich weiß immer noch nicht, wie er heißt.',
          'Now the doctor whistles down at me. I still don’t know his name.'
        ),
      },
    ],
  },
  {
    name: l('Тая', 'Taja', 'Taya'),
    trade: l('Полевая кухня', 'Feldküche', 'Field kitchen'),
    question: l(
      'Скажи, это твоя кружка? Вчера на площади осталось сорок две. Сегодня сорок три.',
      'Ist das dein Becher? Gestern standen hier zweiundvierzig. Heute sind es dreiundvierzig.',
      'Is that your mug? I counted forty-two in the square yesterday. Today there are forty-three.'
    ),
    why: l('Переверну. Вдруг подписана?', 'Ich drehe sie um. Steht ein Name drauf?', 'Let me turn it over. Any name?'),
    story: l(
      'Полумесяц гвоздём нацарапан. Я такой же видела на бирках из бюро находок.',
      'Ein eingeritzter Halbmond. Den kenne ich von den Anhängern im Fundbüro.',
      'A crescent scratched in with a nail. I’ve seen it on the tags at lost property.'
    ),
    preface: l(
      'Глоток моего чая, и полминуты можно бежать без передышки. Где оставить термос?',
      'Mit meinem Tee sprintest du eine halbe Minute am Stück. Wo soll die Kanne hin?',
      'One sip and you can sprint for thirty seconds straight on this stuff. Where should I put the flask?'
    ),
    redirect: l('А если перенести чай?', 'Tee woanders ausschenken?', 'How about moving the flask?'),
    options: [
      {
        label: l('На Соляном рынке', 'Auf dem Salzmarkt', 'Salt Market'),
        result: l('У прилавков на пути к «Соли»', 'Bei den Ständen vor dem Imbiss', 'At the stalls on the way to Salt'),
        promise: l(
          'Заверну в полотенце, чтобы не остыл. Заходи пешком, с мотоцикла всё расплескаешь.',
          'Ich wickle sie ein. Komm zu Fuß, auf dem Motorrad verschüttest du nur alles.',
          'I’ll wrap it in a towel to keep it hot. Come on foot or you’ll spill it on the bike.'
        ),
        finished: l(
          'Привязала кружку к прилавку. Так хоть знаю, что завтра опять будет сорок три.',
          'Der Becher ist am Stand festgebunden. Dann sind es morgen wieder dreiundvierzig.',
          'Tied the mug to the stall. That way I know I’ll have forty-three tomorrow.'
        ),
        memory: l(
          'Оставь глоток для меня. Уже ноги гудят, а до закрытия ещё две смены.',
          'Lass mir einen Schluck übrig. Meine Füße tun weh und ich hab noch zwei Schichten.',
          'Save a sip for me. My feet ache and I’ve got two shifts to go.'
        ),
      },
      {
        label: l('У западной переправы', 'Am Westufer', 'West crossing'),
        result: l('За контейнером 07', 'Hinter Container 07', 'Behind Container 07'),
        promise: l(
          'Отнесу к контейнеру. Кто первым добежит до парома, пусть там и встречает остальных.',
          'Ich bringe sie zum Container. Wer zuerst an der Fähre ist, wartet auf die anderen.',
          'I’ll take it to the container. First one at the ferry can wait for the rest.'
        ),
        finished: l(
          'На том берегу передразнивают мой чайник. Я думала, там никого.',
          'Drüben macht jemand meinen Kessel nach. Ich dachte, da wäre keiner mehr.',
          'Someone across the canal keeps mimicking my kettle. Thought that bank was empty.'
        ),
        memory: l(
          'Стоило тебе побежать, и чайник на том берегу замолчал. Там тебя ждали.',
          'Als du losgelaufen bist, war der Kessel drüben still. Sie haben auf dich gewartet.',
          'The kettle went quiet across the water when you ran. They were waiting for you.'
        ),
      },
    ],
  },
  {
    name: l('Марек', 'Marek', 'Marek'),
    trade: l('Судомеханик', 'Schiffsmechaniker', 'Marine mechanic'),
    question: l(
      'Подержи конец. Не этот, другой. Слышишь, как поёт?',
      'Halt das Ende. Das andere. Hörst du, wie es singt?',
      'Hold this end. Other one. Hear it sing?'
    ),
    why: l('Дай дёрну. Струна, что ли?', 'Darf ich zupfen? Ist das eine Saite?', 'Let me pluck it. Is that a string?'),
    story: l(
      'Басовая. Сын сказал, у меня только так получится взять чистую ноту.',
      'Eine Basssaite. Mein Sohn meinte, anders treffe ich den Ton nie.',
      'Bass string. My boy said that was the only way I’d ever hit a clean note.'
    ),
    preface: l(
      'Лебёдка одна. Могу стянуть плоты у старого парома или поднять тонущий у ледокола.',
      'Eine Winde. Ich kann die Flöße an der alten Fähre sichern oder das sinkende am Eisbrecher heben.',
      'One winch. I can steady the rafts at the old ferry or lift the one that sinks by the icebreaker.'
    ),
    redirect: l('Сменим переправу?', 'Zur anderen Fähre?', 'Switch crossings?'),
    options: [
      {
        label: l('Старый паром', 'Alte Fähre', 'Old ferry'),
        result: l('Западные плоты не сносит вбок', 'Westliche Flöße treiben kaum ab', 'West rafts hold their line'),
        promise: l(
          'Дам команду из Дока. Как увидишь зелёные огни на западе, прыгай.',
          'Ich funke vom Dock. Grünes Licht im Westen heißt springen.',
          'I’ll call it in from the dock. When the lights go green out west, jump.'
        ),
        finished: l(
          'Даже когда ветер с рынка, можно идти по прямой. Только не забудь прыгать.',
          'Selbst bei Wind vom Markt geht’s geradeaus. Springen musst du noch.',
          'You can go straight even with wind off the market. Still have to jump, mind.'
        ),
        memory: l(
          'Под ногами у тебя дрогнула струна. Через весь канал слышно было.',
          'Unter deinen Füßen hat die Saite gezittert. Das hörte man über den ganzen Kanal.',
          'The string rang under your feet. We heard it clear across the canal.'
        ),
      },
      {
        label: l('Ледокол', 'Eisbrecher', 'Icebreaker'),
        result: l('Восточный плот остаётся на плаву', 'Das Ostfloß bleibt über Wasser', 'East raft stays above water'),
        promise: l(
          'Заберусь под старый маяк. Увижу три зелёных отблеска на воде, значит, держит.',
          'Ich gehe zum alten Leuchtturm. Drei grüne Lichter auf dem Wasser und das Ding hält.',
          'I’ll get under the old beacon. Three green lights on the water mean it’s holding.'
        ),
        finished: l(
          'Вода уже не накрывает середину. Можешь перевести дух перед последним прыжком.',
          'Die Mitte bleibt trocken. Hol vor dem letzten Sprung ruhig Luft.',
          'The middle stays dry now. Catch your breath before the last jump.'
        ),
        memory: l(
          'Сын твои шаги записал. Говорит, с таким басом можно обратно в клуб.',
          'Mein Sohn hat deine Schritte aufgenommen. Mit so einem Bass können wir wieder in den Club.',
          'My boy recorded your footsteps. Says with bass like that, we can get back in the club.'
        ),
      },
    ],
  },
]
