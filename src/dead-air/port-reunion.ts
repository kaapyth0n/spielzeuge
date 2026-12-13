import type { Port, Tide } from './tide'
import { dist } from './port'
import type { Cue } from './port-relics'
import { line } from './story'

export const berth = { x: -75.3, z: 9.12, name: line('Вера · Западный пирс', 'Vera · Westpier', 'Vera · West pier') }
export const arrived = (p: Port) => !!(p.victory & 8) && !!p.radio.vera
export function ashore(g: Tide) {
  const { p } = g
  return !p.below && !p.room && arrived(p) && dist(p, berth) < 3.05
}
export function rendezvous(g: Tide, key = ''): Cue {
  const p = g.p
  const title = line('Вера', 'Vera', 'Vera')
  const choices: Cue['choices'] = []
  const cue = (text: Cue['line'], person = 6) => ({ person, title, line: text, choices })
  if (p.berth === 1 && p.escort >= 0) {
    if (!g.tail || dist(berth, g.tail) > 10)
      return cue(
        line(
          'Я вижу свет вашего фонаря. Дождёмся остальных.',
          'Ich sehe euer Licht. Wir warten auf die anderen.',
          'I see your light. Wait for the others.'
        )
      )
    if (key === 'dock') {
      g.deposit(-1)
      return cue(
        line(
          'Покажите мне ладони. Согрелись? Хорошо. Я принесу ещё одеял.',
          'Zeigt mir eure Hände. Schon wärmer? Gut. Ich hole noch Decken.',
          'Let me see your hands. Warmer? Good. I’ll get more blankets.'
        )
      )
    }
    choices.push({ key: 'dock', label: line('Помочь всем на борту', 'Alle an Bord bringen', 'Help everyone aboard') })
    return cue(
      line(
        'Я сняла дверь с каюты. Теперь и коляска пройдёт. Все здесь?',
        'Die Kabinentür ist ausgehängt. Jetzt passt der Rollstuhl durch. Alle da?',
        'I took the cabin door off its hinges. A wheelchair fits now. Is everyone here?'
      )
    )
  }
  const sprig = !!(p.keepsakes & 4)
  const invited = !!(p.keepsakes & 16)
  const askSprig = () => {
    if (sprig && key !== 'sprig')
      choices.push({
        key: 'sprig',
        label: line('Кирин тамариск', 'Kiras Tamariske', 'Kira’s tamarisk'),
      })
  }
  const aboutSprig = () =>
    cue(
      line(
        'Кира прислала тот самый тамариск. Посадила в сахарницу, пусть пустит корни. Передай ей, что я помню, как мы под одним зонтом обе промокли до нитки.',
        'Kira hat mir genau den Tamariskenzweig geschickt. In der Zuckerdose soll er Wurzeln schlagen. Sag ihr, ich weiß noch, wie wir unter einem Schirm beide klatschnass wurden.',
        'Kira sent the very same sprig of tamarisk. I put it in the sugar bowl to take root. Tell her I remember us sharing one umbrella and both getting soaked.'
      )
    )
  if (p.berth && key !== 'remember') {
    choices.push({
      key: 'remember',
      label: line('Снова посмотреть снимок', 'Foto noch mal ansehen', 'See the photograph again'),
    })
    askSprig()
    if (sprig && key === 'sprig') return aboutSprig()
    if (p.ending >= 0 && key !== 'song')
      choices.push({
        key: 'song',
        label: line('Ты слышала эфир?', 'Hast du die Sendung gehört?', 'Did you hear the broadcast?'),
      })
    if (p.ending >= 0 && key === 'song') {
      const recorded = p.airwaves.tapes.at(-1)
      if (!recorded?.vera)
        return cue(
          line(
            'У меня тогда горло перехватило. Смогла только задеть ложкой борт. Так вы всё-таки слышали?',
            'Damals brachte ich kein Wort heraus. Ich konnte nur mit dem Löffel an den Rumpf schlagen. Habt ihr mich also doch gehört?',
            'I couldn’t get a word out then. All I could do was tap the hull with a spoon. Did you hear me after all?'
          )
        )
      return cue(
        p.ending === 2
          ? line(
              'Гром оставил микрофон открытым. Никто не решался первым нарушить тишину. Потом кто-то чихнул. Со всех концов порта ему пожелали здоровья.',
              'Grom ließ das Mikro an. Keiner wollte als Erster die Stille stören. Dann nieste jemand. Aus jeder Ecke des Hafens kam ein „Gesundheit!“',
              'Grom left his mic on. No one wanted to be first to break the silence. Then someone sneezed. The whole port said “Bless you.”'
            )
          : line(
              'Слышала. Поставила приёмник в открытый люк. Вся смена вышла на палубу. Мы впервые танцевали под одну ложку.',
              'Ja. Ich stellte das Radio in die offene Luke. Die ganze Schicht kam an Deck. Wir haben zum ersten Mal zu einem einzigen Löffel getanzt.',
              'I did. I put the radio in the open hatch. The whole shift came up on deck. First time we ever danced to a single spoon.'
            )
      )
    }
    return cue(
      p.berth === 1
        ? p.saved === 7
          ? line(
              'Все в безопасности. Теперь можем снять с дверей одеяла. Сквозняк я как-нибудь переживу.',
              'Alle sind in Sicherheit. Jetzt können die Decken von den Türen. Mit der Zugluft komme ich klar.',
              'Everyone’s safe. We can take the blankets off the doors now. I can live with a little draught.'
            )
          : line(
              'Сюда можно вести людей из любого укрытия. Я освобожу каюты.',
              'Du kannst die Leute aus jedem Schutzraum herbringen. Ich räume die Kabinen.',
              'Bring people here from any shelter. I’ll clear the cabins.'
            )
        : line(
            'Слушай. В промежутках между волнами слышен наш маяк. Я держу линию.',
            'Hörst du den Sender zwischen den Wellen? Ich halte die Verbindung.',
            'Listen. Between the waves you can hear our beacon. I’ll keep the line open.'
          )
    )
  }
  if (!p.berth && (p.out >= 0 || p.escort >= 0 || p.job >= 0 || p.train >= 0))
    return cue(
      line(
        'Идём домой, когда закончишь. Ника знает, где я.',
        'Komm nach deiner Tour wieder. Nika weiß, wo ich bin.',
        'Come back when your run is over. Nika knows I’m here.'
      )
    )
  if (!p.berth && invited && (key === 'rescue' || key === 'tower')) {
    p.berth = key === 'rescue' ? 1 : 2
    p.course = 0
    g.crew.relations[5] = Math.min(3, g.crew.relations[5] + 1)
    g.gain(320, 210)
  }
  if (p.berth) {
    askSprig()
    return cue(
      line(
        '«У меня до сих пор твоя кружка, — говорит Ника. — Только ручки нет». Вера достаёт из кармана белую ручку. «Я как раз за остальным пришла».',
        '„Ich habe noch deine Tasse“, sagt Nika. „Nur der Henkel fehlt.“ Vera holt den weißen Henkel aus der Tasche. „Ich bin ja hier, um den Rest abzuholen.“',
        '“I still have your mug,” Nika says. “It’s missing the handle.” Vera pulls a white handle from her pocket. “I came to get the rest.”'
      ),
      -2
    )
  }
  if (key === 'tea' || invited) {
    p.keepsakes |= 16
    choices.push(
      {
        key: 'rescue',
        label:
          p.saved === 7
            ? line('Согреть каюты на барже', 'Kabinen auf dem Schiff heizen', 'Heat the cabins on the barge')
            : line('Открыть убежище на барже', 'Zuflucht auf dem Schiff öffnen', 'Open a refuge on the barge'),
      },
      {
        key: 'tower',
        label: line(
          'Вернуть маяк · импульс шире на 4 м',
          'Sender an · Puls reicht 4 m weiter',
          'Restore beacon · pulse range +4 m'
        ),
      }
    )
    askSprig()
    if (sprig && key === 'sprig') return aboutSprig()
    return cue(
      !invited
        ? line(
            'Ника, стой там. Первый шаг я сама. Вот. Слышишь, как у тебя в кармане звенит мелочь? Ника… Побудь со мной. Нам с командой решать, куда дать ток. В каюты или на маяк.',
            'Bleib dort, Nika. Den ersten Schritt mache ich allein. So. Hörst du das Kleingeld in deiner Tasche? Nika… Bleib bei mir. Wir müssen entscheiden, ob wir die Kabinen heizen oder den Sender einschalten.',
            'Stay there, Nika. Let me take the first step. There. Hear the change in your pocket? Nika… Stay with me. We have to choose between heating the cabins and powering the beacon.'
          )
        : line(
            'Сядем рядом с Никой. Генератор тянет либо маяк, либо отопление в трёх каютах. Я обещала команде, что мы решим вместе.',
            'Setzen wir uns zu Nika. Der Generator reicht für den Sender oder für die Heizung in drei Kabinen. Wir wollten gemeinsam entscheiden.',
            'Let’s sit with Nika. The generator can power the beacon or heat three cabins. I promised the crew we’d decide together.'
          )
    )
  }
  choices.push({ key: 'tea', label: line('Позвать Нику на чай', 'Nika zum Tee holen', 'Invite Nika for tea') })
  askSprig()
  if (sprig && key === 'sprig') return aboutSprig()
  return cue(
    p.radio.vera === 2
      ? line(
          'Я всё думала, что скажу, когда мы заговорим без помех. А теперь даже сойти на землю боюсь. Можно я её просто обниму?',
          'Ich habe mir immer überlegt, was ich ohne das Rauschen sagen würde. Jetzt traue ich mich kaum an Land. Darf ich sie einfach umarmen?',
          'I kept thinking what I’d say to her without the static. Now I’m scared to step ashore. Can I just hug her?'
        )
      : line(
          'Я вела вас по огням, с одного берега на другой. Выключала микрофон, когда становилось страшно. Теперь боюсь сойти на землю.',
          'Ich habe euch von Licht zu Licht geführt. Wenn ich Angst bekam, schaltete ich das Mikro aus. Jetzt traue ich mich kaum an Land.',
          'I guided you from light to light across the channel. I muted the mic each time I got scared. Now I’m afraid to step ashore.'
        )
  )
}
