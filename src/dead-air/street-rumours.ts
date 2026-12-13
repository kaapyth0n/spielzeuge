import { dist, lineOfSight, pt } from './port'
import { night, type Tide } from './tide'
import { line as l, type Text } from './story'
import { canMeet } from './street-overlay'
import { lang, say, t, hush, speechRevision } from './ui'
import { plan } from './street-work'

const corners = [pt(66, -41.3), pt(-74, -41.55), pt(66, 41.3), pt(-74, 41.55), pt(12.6, 49.2), pt(-28.5, 40.1)]
type Exchange = [number, Text, Text]
const words = (g: Tide, id: number): Exchange => {
  const p = g.p
  switch (id) {
    case 0:
      if (p.lifted)
        return [
          3,
          l(
            'Смотритель с утра у трапа. Всех по одному за руку выводит.',
            'Der Wächter steht seit heute früh am Steg. Hilft jedem einzeln von Bord.',
            'The Warden’s been on the gangway since dawn, helping folks off one by one.'
          ),
          l(
            'Кто-то и ему вчера руку протянул.',
            'Gestern hat auch ihm jemand die Hand gereicht.',
            'Someone gave him a hand last night, too.'
          ),
        ]
      if (plan(p.fitted, 3) === 3)
        return [
          1,
          l(
            'Платформа подо мной даже не вздрогнула.',
            'Der Steg unter mir hat nicht mal gezuckt.',
            'That pontoon didn’t even flinch.'
          ),
          l(
            'Марек за неё всю ночь дрожал.',
            'Dafür hat Marek die ganze Nacht gezittert.',
            'Marek did enough shaking for the both of you.'
          ),
        ]
      if (p.listensOnFoot & 8)
        return [
          2,
          l('Бас вчера ты играл?', 'Warst du das gestern am Bass?', 'Was that you on bass last night?'),
          l(
            'Марек. У него теперь усилитель размером с порт.',
            'Marek. Sein Verstärker ist so groß wie der ganze Hafen.',
            'Marek. His amp’s the size of the harbour now.'
          ),
        ]
      return [
        0,
        l('Опять ботинки мокрые?', 'Schon wieder nasse Schuhe?', 'Wet boots again?'),
        l(
          'На востоке средний понтон уходит под воду.',
          'Im Osten taucht der mittlere Ponton ab.',
          'The middle pontoon dips under on the east side.'
        ),
      ]
    case 1:
      if (p.listensOnFoot & 2)
        return [
          1,
          l('Две лампы в окне. Можно идти.', 'Beide Lampen an. Wir können los.', 'Two lamps in the window. We can go.'),
          l(
            'Сейчас. Пусть он хоть кофе допьёт.',
            'Gleich. Lass ihn den Kaffee austrinken.',
            'In a minute. Let the doc finish his coffee.'
          ),
        ]
      if (p.saved & 2)
        return [
          2,
          l('А кресла из кино куда?', 'Wohin mit den Kinosesseln?', 'Where do the cinema seats go?'),
          l(
            'В клинику. У них там только табуретки.',
            'In die Klinik. Da gibt es nur Hocker.',
            'The clinic. All they’ve got are stools.'
          ),
        ]
      return [
        0,
        l('А как нам ночью попасть к врачу?', 'Wie kommen wir nachts zum Arzt?', 'How do we get a doctor at night?'),
        l('Свистни. Как Лев у окна.', 'Pfeif. So wie Lew vorm Fenster.', 'Whistle like Lev does under the window.'),
      ]
    case 2:
      if (plan(p.fitted, 0) === 2)
        return [
          1,
          l(
            'Отсюда лампы видно, до Цеха.',
            'Ich sehe die Lichter bis zum Werk.',
            'I can see the lights all the way to the Works.'
          ),
          l('Осторожно, кабель ещё тёплый.', 'Vorsicht, das Kabel ist noch warm.', 'Easy. The wire’s still warm.'),
        ]
      if (p.saved & 1)
        return [
          2,
          l(
            'Смотри, у автобуса девочка танцует!',
            'Schau, das Mädchen am Bus tanzt!',
            'Look, the girl by the bus is dancing!'
          ),
          l('Она рукой показывает, куда идти.', 'Sie zeigt nur den Weg.', 'She’s showing them which way to go.'),
        ]
      return [
        0,
        l('Какая дверь автобуса скрипит?', 'Welche Bustür quietscht?', 'Which bus door squeaks?'),
        l(
          'Передняя. По ней и нашли остановку.',
          'Die vordere. So fanden wir die Haltestelle.',
          'The front one. That’s how we found the stop.'
        ),
      ]
    case 3:
      if (plan(p.fitted, 2) >= 2)
        return [
          1,
          l('Тая опять соль в чай положила?', 'Wieder Salz in Tajas Tee?', 'Did Taya put salt in the tea again?'),
          l(
            'А ты опять за минуту до моста добежал?',
            'Und du warst wieder in einer Minute an der Brücke?',
            'Made it to the bridge in a minute again, did you?'
          ),
        ]
      return [
        0,
        l('Есть пить?', 'Was zu trinken?', 'Got anything to drink?'),
        l(
          'Поищи красный платок Таи. У неё термос.',
          'Halt nach Tajas rotem Tuch Ausschau. Sie hat Tee dabei.',
          'Look for Taya’s red scarf. She has a flask of tea.'
        ),
      ]
    case 4:
      if (p.ending >= 0)
        return [
          1,
          l(
            'Слышал, как в эфире кто-то вздохнул?',
            'Hast du im Radio den Seufzer gehört?',
            'Hear that sigh on the radio?'
          ),
          l(
            'Я у микрофона стоял. Мама меня по нему узнала.',
            'Das war ich am Mikro. Meine Mutter hat mich erkannt.',
            'That was me at the mic. Mum recognised it.'
          ),
        ]
      return [
        0,
        l('Тише. Опять стучит.', 'Still. Es klopft wieder.', 'Quiet. There’s the knocking again.'),
        l(
          'Три раза, а потом чайник закипает.',
          'Dreimal. Dann pfeift der Kessel.',
          'Three taps, then the kettle whistles.'
        ),
      ]
    default:
      if (p.listensOnFoot & 4)
        return [
          1,
          l('Ты на кружке луну видел?', 'Hast du den Mond an der Tasse gesehen?', 'See the moon on that cup?'),
          l(
            'С таким знаком у нас всё находят.',
            'Mit dem Zeichen kommt alles wieder.',
            'Every lost thing with that mark finds its way home.'
          ),
        ]
      return [
        0,
        l('Один билет остался. Чей?', 'Eine Fahrkarte ist übrig. Wem gehört die?', 'One ticket left. Whose is it?'),
        l('А след от лапы ты не видишь?', 'Siehst du den Pfotenabdruck nicht?', 'Can’t you see the paw print?'),
      ]
  }
}
// Keep the lines on the same six-second turns as the physical speakers.
// Waiting nearby is optional. A call or a player action always has priority.
export class PassingTalk {
  private heard = new Set<number>()
  private position = -1
  private stopped = 0
  private began = -1
  private key = -1
  private turn = -1
  private stamp = ''
  private reply?: Exchange
  private voice = -1
  reset() {
    if (speechRevision === this.voice) hush()
    this.voice = -1
    this.began = this.position = this.key = this.turn = -1
    this.stopped = 0
    this.stamp = ''
    this.reply = undefined
  }
  listen(g: Tide, box: HTMLElement, dt: number) {
    const p = g.p
    if (!canMeet(g) || g.speed > 0.54 || g.scan > 0 || p.clock < 3) {
      this.reset()
      return false
    }
    const late = night(p)
    const id = corners.findIndex(
      (q, i) => (i > 3 ? late >= 0.42 : late <= 0.77) && dist(p, q) < 4.68 && lineOfSight(p, q)
    )
    if (id < 0) {
      this.reset()
      return false
    }
    if (id !== this.position) {
      this.reset()
      this.position = id
    }
    this.stopped += dt
    if (this.stopped < 1.24) return false
    const { x, z } = corners[id]
    const time = p.clock + x * 2.73 + z * 3.21 + 1000,
      turn = Math.floor(time / 6)
    const local = time % 6
    if (!this.reply) {
      if (local > 1.47) return false
      const seq = words(g, id)
      const key = id * 4 + seq[0]
      if (this.heard.has(key)) return false
      this.reply = seq
      this.key = key
      this.began = turn
    }
    const part = turn - this.began
    if (part > 1 || part < 0) {
      this.reset()
      return false
    }
    if (local >= 5.48) return false
    if (part && local >= 2.44) this.heard.add(this.key)
    const text = this.reply[part ? 2 : 1][lang]
    if (this.turn !== turn || this.stamp !== lang) {
      this.turn = turn
      this.stamp = lang
      const here =
        id === 4
          ? t('У студии', 'Am Studio', 'By the studio')
          : id === 5
          ? t('У «Соли»', 'Am Imbiss', 'At Salt')
          : t('На рынке', 'Am Markt', 'At the market')
      box.innerHTML = `<div><small>${here}　/　${turn % 2 ? '◦　●' : '●　◦'}</small><span>— ${text}</span></div>`
      box.dataset.cue = 'street' + id + ':' + part + lang
      say(text)
      this.voice = speechRevision
    }
    return true
  }
}
