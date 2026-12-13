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
  if (p.berth && key !== 'remember') {
    choices.push({
      key: 'remember',
      label: line('Снова посмотреть снимок', 'Foto noch mal ansehen', 'See the photograph again'),
    })
    return cue(
      p.berth === 1
        ? line(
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
  if (!p.berth && (key === 'rescue' || key === 'tower')) {
    p.berth = key === 'rescue' ? 1 : 2
    p.course = 0
    g.crew.relations[5] = Math.min(3, g.crew.relations[5] + 1)
    g.gain(320, 210)
  }
  if (p.berth)
    return cue(
      line(
        '«У меня до сих пор твоя кружка, — говорит Ника. — Только ручки нет». Вера достаёт из кармана белую ручку. Три года носила с собой.',
        '„Ich habe noch deine Tasse“, sagt Nika. „Nur der Henkel fehlt.“ Vera holt den weißen Henkel aus der Tasche. Drei Jahre hat sie ihn mit sich getragen.',
        '“I still have your mug,” Nika says. “It’s missing the handle.” Vera pulls a white handle from her pocket. She’s carried it for three years.'
      ),
      -2
    )
  if (p.out >= 0 || p.escort >= 0 || p.job >= 0)
    return cue(
      line(
        'Идём домой, когда закончишь. Ника знает, где я.',
        'Komm nach deiner Tour wieder. Nika weiß, wo ich bin.',
        'Come back when your run is over. Nika knows I’m here.'
      )
    )
  if (key === 'tea') {
    choices.push(
      {
        key: 'rescue',
        label: line(
          'Открыть на барже третье убежище',
          'Dritte Zuflucht auf dem Schiff',
          'Open a third refuge on the barge'
        ),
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
    return cue(
      line(
        'Генератор на палубе тянет либо маяк, либо отопление в трёх каютах. Я обещала команде, что мы решим вместе.',
        'Der Generator reicht für den Sender oder für die Heizung in drei Kabinen. Die Crew möchte, dass wir gemeinsam entscheiden.',
        'The generator can power the beacon or heat three cabins. I promised the crew we’d decide together.'
      )
    )
  }
  choices.push({ key: 'tea', label: line('Позвать Нику на чай', 'Nika zum Tee holen', 'Invite Nika for tea') })
  if (p.keepsakes & 4)
    return cue(
      line(
        'Кира всё-таки отправила мне веточку. Я посадила её в сахарницу. Вчера у неё появился первый лист.',
        'Kira hat den Zweig wirklich geschickt. Ich habe ihn in die Zuckerdose gepflanzt. Gestern kam das erste Blatt.',
        'Kira sent that sprig after all. I planted it in the sugar bowl. Yesterday it grew its first leaf.'
      )
    )
  return cue(
    p.radio.vera === 2
      ? line(
          'Я всё думала, каково это будет, когда мы заговорим без помех. А теперь я слышу, как у Ники в кармане звенит мелочь. И больше ничего не надо.',
          'Ich wollte immer wissen, wie es ohne Rauschen klingt. Jetzt höre ich das Kleingeld in Nikas Tasche. Mehr brauche ich nicht.',
          'I wondered what it would sound like with no static. Now I can hear the change in Nika’s pocket. That’s enough.'
        )
      : line(
          'Я вела вас по огням, с одного берега на другой. Выключала микрофон, когда становилось страшно. Теперь боюсь сойти на землю.',
          'Ich habe euch von Licht zu Licht geführt. Wenn ich Angst bekam, schaltete ich das Mikro aus. Jetzt traue ich mich kaum an Land.',
          'I guided you from light to light across the channel. I muted the mic each time I got scared. Now I’m afraid to step ashore.'
        )
  )
}
