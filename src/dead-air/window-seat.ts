import type { RadioSave } from './port-probe-state'
import type { RadioTalk } from './port-probe-dialog'
import type { Tide } from './tide'
import { line, contacts, type Text } from './story'

// The first three bits are physical finds at the studio, not story progress.
// The upper three bits remember whether Nika has shared this conversation.
const heard = 8192,
  entrusted = 16384
export const thirdCup = 32768
type Question = RadioTalk['choices'][number]
const q = (key: string, ru: string, de: string, en: string): Question => ({ key, label: line(ru, de, en) })
const tea = q('tea', 'А какая твоя?', 'Welche ist deine?', 'Which one is yours?')
const knock = q('knocks', 'Что за стук?', 'Was klopft da?', 'What’s that tapping?')
const invite = q('brew', 'Позвать на чай', 'Zum Tee rufen', 'Call her for tea')
const again = q('back', 'К Нике', 'Zu Nika', 'Back to Nika')
const game = q('game', 'Что за игра?', 'Was für ein Spiel?', 'What game?')
const roll = q('roll', 'Где хранятся звонки?', 'Wer speichert die Anrufe?', 'Who keeps the calls?')
const vase = q('vase', 'Для кого ромашка?', 'Für wen ist die Blume?', 'Who’s the daisy for?')

function atWindow(words: Text, ...choices: Question[]): RadioTalk {
  return { title: contacts[5][0], person: 5, line: words, choices }
}

function question(r: RadioSave): Text {
  if (r.clues & 4096 && !r.relay)
    return line(
      'Откуда у тебя этот чек? Смотри, вместо цены номер. В «Соли» до сих пор выбивают билет на семёрку.',
      'Woher hast du den Bon? Hier steht eine Nummer statt des Preises. Im Salz drucken sie noch Fahrkarten für die Sieben.',
      'Where did you find that receipt? See the number instead of a price? Salt still prints tickets for the Seven.'
    )
  if (r.relay)
    return line(
      'Значит, семёрка до сих пор ездит по записям. Тогда зачем на той неделе кто-то чинил красный телефон за складом?',
      'Die Sieben fährt also immer noch nach Band. Wieso hat dann letzte Woche jemand das rote Telefon hinter dem Lager repariert?',
      'So the Seven still runs on tape. Then why did someone fix the red phone behind the warehouse last week?'
    )
  if (r.clues & 128)
    return line(
      'Слышишь, как она набирает воздух? Я отматывала раз двадцать. В трубке и на плёнке один и тот же вдох.',
      'Hörst du, wie sie Luft holt? Ich hab zwanzigmal zurückgespult. Im Hörer und auf Band derselbe Atemzug.',
      'Hear her take a breath? I rewound it twenty times. The exact same breath on the phone and on the tape.'
    )
  if (r.clues & 4)
    return line(
      'Я сама клеила эту ленту. Видишь шов? А в наушниках между словами теперь плещется вода.',
      'Ich hab das Band selbst geklebt. Siehst du den Schnitt? Jetzt höre ich Wasser zwischen den Wörtern.',
      'I spliced that tape myself. See the seam? Only now I hear water between the words.'
    )
  if (r.seen & 4)
    return line(
      'К бую подойти можно? С тех пор как затопило линию, у меня в левом ухе кто-то ложкой в кружке сахар мешает.',
      'Kommt man bis zur Boje? Seit die Leitung unter Wasser ist, rührt mir jemand im linken Ohr Zucker in einer Tasse um.',
      'Can you get to the buoy? Ever since the line flooded I’ve had this sound in my left ear. Someone stirring sugar into tea.'
    )
  if (r.seen & 1)
    return line(
      'Помнишь узел на шнуре красного телефона? Сестра завязала. Мы так метили автоматы, где можно было позвонить без мелочи.',
      'Der Knoten am roten Telefon? Von meiner Schwester. So markierten wir die Apparate, die auch ohne Münzen gingen.',
      'That knot in the red phone cord? My sister tied it. We marked the ones that worked without coins.'
    )
  if (r.seen & 2 || r.clues & 56)
    return line(
      'Эта полоска бумаги из «Соли» точно влезает в прорезь диспетчерского шкафа. А я три года выбрасывала чеки.',
      'Das Papier im Salz passt genau in den Schlitz am Schaltkasten. Drei Jahre hab ich die Bons weggeworfen.',
      'The paper from Salt fits the slot in the dispatch cabinet perfectly. Three years I’ve been throwing the receipts away.'
    )
  if (r.seen & 8)
    return line(
      'Слышно было, как за «Солью» хрипит рупор? Если выключить его, остаётся ещё один голос.',
      'Hast du den Lautsprecher hinterm Salz knarzen hören? Schaltest du ihn aus, bleibt noch eine Stimme.',
      'Hear the speaker crackling behind Salt? Turn it off and there’s still a voice.'
    )
  if (r.clues & heard)
    return line(
      'Мне опять звонили. И опять повесили трубку на третьем ударе. Давай послушаем плёнку с другой стороны.',
      'Schon wieder ein Anruf. Beim dritten Klopfen war Schluss. Drehen wir das Band um.',
      'Another call. Hung up on the third knock again. Let’s turn the tape over.'
    )
  return line(
    'Тише, сейчас будет. Слышишь? «Оставь мне место у окна». А потом три раза вот так.',
    'Pst, jetzt kommt’s. Hörst du? „Halt mir den Fensterplatz frei.“ Und dann dreimal so.',
    'Shh, here it comes. Hear that? “Save me the window seat.” Then three taps like this.'
  )
}

export function studioQuestion(g: Tide, explain: Question): RadioTalk {
  const { radio: r, berth, keepsakes } = g.p
  if (r.vera) {
    if (r.clues & thirdCup && berth)
      return atWindow(
        line(
          'Садись. Да вон же, у окна. Мы с Верой заняли тебе место.',
          'Das Wasser kann warten. Du sitzt doch gern am Fenster? Vera und ich halten dir den Platz frei.',
          'The kettle can wait. You like the window seat, right? Vera and I saved it for you.'
        ),
        q('tea', 'Откуда эти сколы?', 'Woher kommen die Kerben?', 'Why is the rim chipped?'),
        invite
      )
    if (berth || keepsakes & 16)
      return atWindow(
        berth
          ? line(
              'Эту ручку Вера три года носила в кармане. Ты представляешь, сколько раз она перекладывала её из куртки в куртку?',
              'Drei Jahre lang hatte Vera den Henkel in der Tasche. Wie oft sie den wohl von einer Jacke in die andere gesteckt hat?',
              'Three years Vera carried that handle in her pocket. Imagine how often she moved it from one jacket to another.'
            )
          : line(
              'Вера на пирсе. Попросила принести её кружку. Вернись к нам, мы ещё не решили, куда подключить генератор.',
              'Vera ist am Anleger. Ich soll ihre Tasse holen. Komm zurück, wir müssen noch den Generator anschließen.',
              'Vera’s on the pier. She wants her mug. Come back down, we still have to connect the generator.'
            ),
        q('tea', 'Как ты отличаешь её кружку?', 'Woran erkennst du ihre Tasse?', 'How can you tell which mug is hers?'),
        invite
      )
    return atWindow(
      r.vera === 1
        ? line(
            'Она просила оставить свет в кухне. С баржи наше окно видно. Я поставила на подоконник две кружки. Вера говорит, моя синяя.',
            'Ich soll das Küchenlicht anlassen. Vom Schiff aus sieht sie unser Fenster. Ich habe zwei Tassen hingestellt. Vera behauptet, meine sei blau.',
            'She asked me to leave the kitchen light on. She can see our window from the barge. I put two mugs on the sill. Vera says mine’s blue.'
          )
        : line(
            'Мы проговорили до рассвета. Знаешь, из-за чего поругались? Она всё ещё считает, что моя кружка синяя.',
            'Wir haben bis zum Morgen geredet. Weißt du, worüber wir gestritten haben? Sie denkt immer noch, meine Tasse wäre blau.',
            'We talked till sunrise. Guess what we fought about. She still thinks the blue mug is mine.'
          ),
      tea,
      invite
    )
  }
  const memory = r.clues & heard && !(r.clues & entrusted) ? [vase] : []
  if (r.bus && r.relay)
    return atWindow(
      line(
        'Автомат умеет склеивать слова. Но под водой кто-то стучит в борт. Если это она, у нас с ней есть игра.',
        'Der Automat setzt Wörter zusammen. Aber unter Wasser klopft jemand an den Rumpf. Wenn sie es ist, kennen wir beide ein Spiel.',
        'The machine can splice words. But someone’s tapping on a hull. If it’s her, we used to play a game.'
      ),
      game,
      explain,
      ...(memory.length ? memory : [knock])
    )
  if (r.bus)
    return atWindow(
      line(
        'Я знаю этот смех. Записала его в детстве поверх маминой свадьбы. Как он попал в программу эвакуации?',
        'Das Lachen kenne ich. Als Kind habe ich damit Mamas Hochzeit überspielt. Wie kam es ins Evakuierungsprogramm?',
        'I know that laugh. As a kid I taped it over Mum’s wedding. How did it get into the evacuation system?'
      ),
      roll,
      explain,
      ...(memory.length ? memory : [knock])
    )
  return atWindow(question(r), knock, explain, ...memory)
}

export function windowReply(g: Tide, key: string): RadioTalk | undefined {
  const { radio: r, berth, keepsakes } = g.p
  if (key === 'knocks') {
    r.clues |= heard
    return atWindow(
      line(
        'Три коротких. Мы с сестрой так звали друг друга пить чай, когда мама спала после ночной смены.',
        'Dreimal kurz. So haben meine Schwester und ich uns zum Tee gerufen, wenn Mama nach der Nachtschicht schlief.',
        'Three short taps. How my sister and I called each other for tea when Mum was asleep after the night shift.'
      ),
      again,
      ...(!(r.clues & entrusted) ? [vase] : [])
    )
  }
  if (key === 'vase') {
    r.clues |= entrusted
    return atWindow(
      line(
        'Вере. Каждое воскресенье я меняю ей воду. Как-то раз промахнулась мимо вазы, земля просела. Там ведь пустой ящик.',
        'Für Vera. Jeden Sonntag wechsle ich das Wasser. Einmal hab ich danebengegossen. Da ist die Erde eingesackt. Der Sarg ist ja leer.',
        'Vera. I change the water every Sunday. Once I missed the vase and the earth sank a little. We buried an empty box.'
      ),
      again
    )
  }
  if (key === 'brew' && r.vera) {
    const repeat = r.clues & thirdCup
    if (berth) r.clues |= thirdCup
    return atWindow(
      berth
        ? repeat
          ? line(
              'Уже идём. И принеси сахар, пожалуйста. Рыжего пришлось снять со стула. Теперь он сидит у меня на коленях.',
              'Wir kommen. Bring bitte Zucker mit. Ich musste den Kater vom Stuhl heben. Jetzt sitzt er auf meinem Schoß.',
              'Coming. Bring the sugar, please. I had to move Ginger off your chair. Now he’s on my lap.'
            )
          : line(
              'Первый раз за три года мне ответили с другого конца стола. Подвинь стул. Я достану ещё одну кружку.',
              'Zum ersten Mal seit drei Jahren kam die Antwort von der anderen Tischseite. Rück mal. Ich hol noch eine Tasse.',
              'First time in three years the answer came from across the table. Slide over. I’ll get another mug.'
            )
        : keepsakes & 16
        ? line(
            'С пирса ответили ложкой по перилам. Пойдём, пока чай не остыл.',
            'Ein Löffel am Geländer des Anlegers. Gehen wir, solange der Tee heiß ist.',
            'A spoon on the rail down at the pier. Come on, before the tea goes cold.'
          )
        : line(
            'Слышишь, как звякнуло? На барже кто-то уронил ложку, а на столе у меня чай пошёл кругами.',
            'Hörst du das? Auf dem Schiff hat jemand einen Löffel fallen lassen. Hier in meinem Tee ziehen sich Kreise.',
            'Hear the clink? Somebody dropped a spoon on the barge. There are ripples in my tea.'
          ),
      again
    )
  }
}
