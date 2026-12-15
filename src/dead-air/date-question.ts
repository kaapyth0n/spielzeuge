import { line, type Text } from './story'
import type { Pressing } from './sleeve'
import { bit, type Tide } from './tide'
import { script } from './voice-lines'
import { walkLine } from './walk-phrase'

// The first reply also makes a plan. Once we are there, follow the thread
// of the character's question instead. Never imply a walk we didn't take.
const topics = [
  {
    call: 24,
    response: script['meet-vega-call'],
    first: line(
      'На крышу. Что за ключи так звенят?',
      'Aufs Dach. Welche Schlüssel klimpern da?',
      'Up to the roof. Which keys keep jingling?'
    ),
    later: line(
      'А папины ключи ещё у тебя?',
      'Hast du die Schlüssel von deinem Vater noch?',
      'Do you still have your dad’s keys?'
    ),
    tape: line(
      'А если ключи? Какой звенит громче?',
      'Und dein Schlüsselbund? Welcher klingt am lautesten?',
      'How about your keys? Which one rings loudest?'
    ),
    walk: [
      line('А кто вёл машину домой?', 'Wer ist nach Hause gefahren?', 'Who drove you home?'),
      line(
        'На нашей трассе уже кто-то гоняет?',
        'Fährt schon jemand auf unserer Strecke?',
        'Anyone racing on our track yet?'
      ),
    ],
  },
  {
    call: 13,
    response: script['meet-ruslan-call'],
    first: line(
      'В кафе. Ложка с дыркой при тебе?',
      'Ins Café. Hast du den löchrigen Löffel dabei?',
      'Café? Got that spoon with the hole?'
    ),
    later: line(
      'А через дырку в ложке считать пробовал?',
      'Schon mal durchs Loch im Löffel gezählt?',
      'Tried counting through the hole in that spoon?'
    ),
    tape: line(
      'А та ложка с дыркой ещё годится?',
      'Taugt der löchrige Löffel noch als Instrument?',
      'Could we still play that spoon with the hole?'
    ),
    walk: [
      line(
        'А дырки в нашем билете считал?',
        'Und die Löcher in unserem Fahrschein?',
        'Did you count the holes in our ticket?'
      ),
      line('Далеко слышно наш звонок?', 'Wie weit hört man unsere Klingel?', 'How far does our bell carry?'),
    ],
  },
  {
    call: 12,
    response: script['meet-kira-call'],
    first: line(
      'На танцпол. Как там любители супа?',
      'Auf die Tanzfläche. Wie geht’s deinen Suppenfans?',
      'Let’s dance. How are your soup fans?'
    ),
    later: line(
      'Может, пишут с той доставки супа?',
      'Vielleicht schreibt dir jemand von der Suppentour?',
      'Could it be someone on the soup run?'
    ),
    tape: line(
      'Погоди. Как прошла та доставка супа?',
      'Warte mal. Wie lief deine Suppentour?',
      'Wait. How did that soup run go?'
    ),
    walk: [
      line(
        'А наш танец ты подписала?',
        'Hast du unseren Tanz unterschrieben?',
        'Did you sign your name under our dance?'
      ),
      line('Кто-нибудь пришёл по нашей афише?', 'Kam jemand wegen unseres Plakats?', 'Did our poster bring anyone in?'),
    ],
  },
  {
    call: 16,
    response: script['meet-sol-call'],
    first: line(
      'На крышу. Планктон в клинике ещё светится?',
      'Aufs Dach. Leuchtet das Plankton in der Klinik noch?',
      'Up to the roof. Is the plankton at the clinic still glowing?'
    ),
    later: line(
      'А синий огонёк в клинике ещё горит?',
      'Leuchtet das blaue Licht in der Klinik noch?',
      'Can we still see that blue light at the clinic?'
    ),
    tape: line(
      'А как мигает планктон в клинике?',
      'Wie blinkt das Plankton in der Klinik?',
      'How does the plankton at the clinic flash?'
    ),
    walk: [
      line(
        'Кто нам тогда мигнул с берега?',
        'Wer hat uns vom Ufer zugeblinkt?',
        'Who flashed us that signal from the shore?'
      ),
      line('А если по нашему фонарю?', 'Was ist mit unserer Laterne?', 'What if we steer by our lamp?'),
    ],
  },
  {
    call: 14,
    response: script['meet-grom-call'],
    first: line(
      'В кафе. Кто в кино подсказал морю?',
      'Ins Café. Wer hat im Kino dem Meer vorgesagt?',
      'At the café. Who gave the sea its cue at the cinema?'
    ),
    later: line(
      'А в кино было страшно подать голос?',
      'Hattest du im Kino Angst, laut zu werden?',
      'Were you scared to speak up in the cinema?'
    ),
    tape: line(
      'А как вы озвучили море в кино?',
      'Wie habt ihr im Kino das Meer vertont?',
      'How did you make the sound of the sea at the cinema?'
    ),
    walk: [
      line(
        'Помнишь, как качели скрипят в такт?',
        'Weißt du noch, wie die Schaukel im Takt quietscht?',
        'Remember how the swing creaks in time?'
      ),
      line(
        'А качели доехали до двора?',
        'Hat die Schaukel es in den Hof geschafft?',
        'Did the swing make it back to the yard?'
      ),
    ],
  },
  {
    call: 19,
    onTape: [
      line(
        'А наши сердца? Чьё громче?',
        'Und unsere Herzen? Welches schlägt lauter?',
        'What about our hearts? Whose is louder?'
      ),
      line('Наши позывные ещё помнят?', 'Kennt noch jemand unsere Kennung?', 'Does anyone remember our call sign?'),
    ],
    response: script['meet-nika-call'],
    first: line(
      'На танцпол. В переулке ещё капает?',
      'Auf die Tanzfläche. Tropft es noch in der Gasse?',
      'Let’s dance. Still dripping in the alley?'
    ),
    later: line(
      'По капле за кафе. Ты её записала?',
      'Am Tropfen hinterm Café. Hast du ihn aufgenommen?',
      'By that drip behind the café. Did you record it?'
    ),
    tape: line('А как же та капля за кафе?', 'Und das Tropfen hinterm Café?', 'What about that drip behind the café?'),
    walk: [
      line(
        'По сердцебиению. Чьё слышно лучше?',
        'Am Herzschlag. Welches hört man besser?',
        'By your heartbeat. Whose is louder?'
      ),
      line(
        'По нашим позывным. Их ещё помнят?',
        'An unserer Kennung. Kennt die noch jemand?',
        'By our call sign. Does anyone remember it?'
      ),
    ],
  },
]

type Question = { prompt: Text; response: Text } & ({ source: 'walk' } | { source: 'call'; call: number })

export function questionFor(g: Tide, id: number): Question | undefined {
  if (!Number.isInteger(id) || id < 0 || id >= topics.length || id === g.crew.hero) return
  const q: Partial<Pressing> | undefined = g.crew.sleeve?.scenes[id]
  const level = g.crew.relations[id]
  if (!q || q.replied || q.cut || q.trust === 1) return
  if (!Number.isInteger(level) || level < 0 || level >= 3) return
  // At the tape offer, leave a promise already made for Car 07 to resolve.
  if (level === 2 && q.pledge) return

  const topic = topics[id]
  // The memory is more personal than an old radio message, even if the
  // player heard that message more recently. Both share one opportunity.
  if (level > 0 && g.canFollowTrace(id)) {
    const second = bit(g.p.answers, id)
    return {
      source: 'walk',
      prompt: (level === 2 && topic.onTape ? topic.onTape : topic.walk)[Number(second)],
      response: walkLine(id, second ? 'post' : 'mail'),
    }
  }
  if (!bit(g.p.inbox | g.p.heard, topic.call) || !g.canStroll(id)) return
  return {
    source: 'call',
    call: topic.call,
    prompt: level === 0 ? topic.first : level === 1 ? topic.later : topic.tape,
    response: topic.response,
  }
}

export function askQuestion(g: Tide, id: number) {
  const question = questionFor(g, id)
  if (!question) return
  const q: Partial<Pressing> = g.crew.sleeve!.scenes[id]
  q.replied = true
  g.crew.relations[id]++
  g.crew.xp += 25
  if (question.source === 'call') g.p.heard |= 1 << question.call
  return question
}
