import { translations } from './voice-lines'
import { line, contacts, type Text } from './story'
import type { Port, Tide } from './tide'
import { labels, resident } from './port-indoors'
import type { Cue } from './port-relics'

// Both exchanges are on the same copper pair. The two high bits remember
// a partly dialled number even when the player leaves or changes handsets.
// Visual flag only. The series lives in its own save and never consumes a garage choice.
export const goldCup = 1 << 13
export const prop = {
  key: 1,
  car: 2,
  grid: 4,
  log: 8,
  lamp: 16,
  faces: 32,
  film: 64,
  seat: 128,
  connected: 256,
  first: 512,
  second: 1024,
}
const { key, car, grid, log, lamp, faces, film, seat, connected, first, second } = prop
const motor = car | grid,
  show = faces | film
export const isVenue = (id: string) =>
  ['grom', 'projector', 'canister', 'seat', 'booth', 'vega', 'starter', 'helmet', 'waybill', 'dispatch'].includes(id)
export function venueTarget(g: Tide) {
  const n = g.p.props
  if (n & connected) return
  if (g.p.room === 8) {
    if (!(n & key)) return 'helmet'
    if (!(n & motor)) return 'starter'
    if (!(n & log)) return 'waybill'
    if (n & show && n & seat) return 'dispatch'
  } else if (g.p.room === 1) {
    if (!(n & lamp)) return 'canister'
    if (!(n & show)) return 'projector'
    if (!(n & seat)) return 'seat'
    if (n & motor && n & log) return 'booth'
  }
}
export function venueObjective(g: Tide) {
  const target = venueTarget(g)
  if (target) return labels[target]
  const n = g.p.props
  if (n & connected) return line(...translations('seat-open'))
  if (!(n & motor) || !(n & log)) return line(...translations('seat-garage'))
  return line(...translations('seat-cinema'))
}

const end = (n: number) =>
  n & car
    ? n & faces
      ? line(...translations('seat-taxi'))
      : line(...translations('seat-film'))
    : n & faces
      ? line(...translations('seat-portrait'))
      : line(...translations('seat-ferry'))

function handset(p: Port, g: Tide, action: string, choices: Cue['choices']) {
  const n = p.props
  if (n & connected) return end(n)
  if (!(n & motor) || !(n & show)) return line(...translations('seat-wire'))
  if (!(n & log) || !(n & seat)) return line(...translations('seat-tone'))
  const entered = n & second ? '41' : n & first ? '4' : ''
  const digits = entered + (['1', '4', '7'].includes(action) ? action : '')
  if (digits === '417') {
    p.props = (n & ~(first | second)) | connected
    g.gain(240, 150)
    choices.push({ key: 'listen', label: line('Слушать Марту', 'Marta zuhören', 'Listen to Marta') })
    return line(
      'Два щелчка. На обоих концах провода ожила лампочка. «Алло? Я три года слушала, как там капает вода…» Линия B14 открыта. +240 XP · +150 ₡',
      'Zweimal klackt es. Beide Lampen leuchten. „Hallo? Drei Jahre lang hörte ich nur das Wasser tropfen …“ Leitung B14 steht. +240 XP · +150 ₡',
      'Two clicks. A light comes on at either end. “Hello? For three years all I heard was water dripping…” Line B14 is open. +240 XP · +150 ₡'
    )
  }
  const wrong = !'417'.startsWith(digits)
  p.props = (n & ~(first | second)) | (wrong ? 0 : digits.length === 2 ? second : digits.length === 1 ? first : 0)
  for (const k of ['1', '4', '7']) choices.push({ key: k, label: line('Набрать ' + k, 'Wähle ' + k, 'Dial ' + k) })
  if (wrong) return line(...translations('seat-retry'))
  const dial = 'B14   •   ' + digits.padEnd(3, '_').split('').join(' ')
  return line(
    dial + '   Два обрывка, один номер.',
    dial + '   Zwei Zettel, eine Nummer.',
    dial + '   Two scraps. One number.'
  )
}
export function venueCue(g: Tide, id: string, action = ''): Cue {
  const { p } = g,
    n = p.props
  const person = resident(g)
  const choices: Cue['choices'] = []
  const option = (key: string, label: Text) => choices.push({ key, label })
  const tell = (text: Text, actor = -1) => ({
    person: actor,
    title: actor >= 0 ? contacts[actor][0] : labels[id],
    line: text,
    choices,
  })
  const voice = (text: Text) => tell(text, person)
  // Rehearsals live in the active shot, never in the saved port. Walking
  // away, changing room or reloading always leaves both options available.
  function audition(choice: 'car' | 'grid' | 'film' | 'faces') {
    const follow = (go: string, commit: Text, other: Text, words: Text) => {
      option('keep-' + choice, commit)
      option(go, other)
      return { ...tell(words), preview: prop[choice] }
    }
    switch (choice) {
      case 'car':
        return follow(
          'grid',
          line('Выпустить такси · +320 ₡', 'Taxi losschicken · +320 ₡', 'Dispatch cab · +320 ₡'),
          line('Проверить зарядку', 'Ladestation testen', 'Test charger'),
          line(...translations('seat-payment'))
        )
      case 'grid':
        return follow(
          'car',
          line('Отдать ток кварталу · +1 ϟ', 'Viertel versorgen · +1 ϟ', 'Power the block · +1 ϟ'),
          line('Проверить купе', 'Coupé testen', 'Test coupe'),
          line(...translations('seat-sockets'))
        )
      case 'film':
        return follow(
          'faces',
          line('Показать хронику · +240 ₡', 'Wochenschau zeigen · +240 ₡', 'Show newsreel · +240 ₡'),
          line('Взглянуть на портреты', 'Suchbilder ansehen', 'Preview faces'),
          line(...translations('seat-deck'))
        )
      case 'faces':
        return follow(
          'film',
          line('Запустить поиск · +220 XP', 'Suche starten · +220 XP', 'Run search · +220 XP'),
          line('Взглянуть на хронику', 'Wochenschau ansehen', 'Preview newsreel'),
          line(...translations('seat-frame'))
        )
    }
  }
  if (id === 'dispatch' || id === 'booth') return tell(handset(p, g, action, choices))
  if (id === 'waybill') {
    p.props |= log
    return tell(line(...translations('seat-driver')))
  }
  if (id === 'seat') {
    p.props |= seat
    return tell(line(...translations('seat-note')))
  }
  if (id === 'vega') {
    const owner = g.crew.hero === 0
    if (action === 'dad')
      return voice(owner ? line(...translations('seat-keys')) : line(...translations('seat-father')))
    option(
      'dad',
      owner
        ? line('Что говорил папа?', 'Was hat Papa gesagt?', 'What did Dad say?')
        : line('Чья это машина?', 'Wem gehört der Wagen?', 'Whose car is it?')
    )
    if (n & connected)
      return voice(
        line(
          'Брат Марты смеялся, пока не села рация. Давно здесь не смеялись.',
          'Martas Bruder hat gelacht, bis das Funkgerät leer war. Das gab es hier lange nicht mehr.',
          'Marta’s brother laughed until his radio ran dry. It’s been so long since anyone laughed in this garage.'
        )
      )
    if (n & car)
      return voice(
        line(
          'Мотор держит обороты. Рации отвезём в депо. В путевом листе ещё одна поездка. Кино, место B14.',
          'Der Motor läuft rund. Die Funkgeräte laden wir im Depot. Im Fahrtenbuch steht noch eine Fahrt. Kino, Platz B14.',
          'Engine’s holding steady. We’ll charge the radios at the depot. One pickup left in the driver’s log. Cinema, seat B14.'
        )
      )
    if (n & grid)
      return voice(
        line(
          'Слышишь? У каждой рации свой писк, когда заряд полный. Теперь у бокса целый хор. Посмотри путевой лист на столе.',
          'Hörst du das? Jedes Funkgerät piept anders, wenn es voll ist. Ein ganzer Chor. Schau ins Fahrtenbuch am Tisch.',
          'Hear that? Each radio chirps a different note when it’s full. A whole choir. Check the driver’s log on the desk.'
        )
      )
    return voice(owner ? line(...translations('seat-flood')) : line(...translations('seat-coupe')))
  }
  if (id === 'helmet') {
    if (action === 'lift' && !(n & key)) {
      p.props |= key
      return tell(line(...translations('seat-salt')))
    }
    if (g.gold && action === 'sunset')
      return tell(
        line(
          'На основании кубка выбит номер 7. Рута узнала в нём старый автобусный звонок. «Сколько раз я слышала его, а пассажиров ни разу не видела. Всё смотрела в дорогу».',
          'Auf dem Sockel steht eine 7. Ruta hat ihre alte Busglocke erkannt. „So oft hab ich sie gehört. Wer geklingelt hat, hab ich nie gesehen. Ich hatte die Augen immer auf der Straße.“',
          'A seven is stamped on the base. Ruta recognised her old bus bell. “I heard it a thousand times. Never saw who rang it. I always had my eyes on the road.”'
        )
      )
    if (g.gold) option('sunset', line('Рассмотреть кубок', 'Pokal ansehen', 'Examine the trophy'))
    if (!(n & key)) option('lift', line('Взять ключ', 'Schlüssel nehmen', 'Take key'))
    return tell(line(...translations('seat-visor')))
  }
  if (id === 'starter') {
    if (!(n & key)) return tell(line(...translations('seat-missing')))
    if (!(n & motor)) {
      if (action === 'car' || action === 'grid') {
        return audition(action)
      }
      if (action === 'keep-car' || action === 'keep-grid') {
        p.props |= action === 'keep-car' ? car : grid
        if (action === 'keep-grid') p.reserve++
        g.gain(140, action === 'keep-car' ? 320 : 0)
      } else {
        option('car', line('Ночное такси · +320 ₡', 'Nachttaxi · +320 ₡', 'Night cab · +320 ₡'))
        option('grid', line('Зарядная станция · +1 ϟ', 'Ladestation · +1 ϟ', 'Charging station · +1 ϟ'))
        return tell(line(...translations('seat-charge')))
      }
    }
    return tell(p.props & car ? line(...translations('seat-advance')) : line(...translations('seat-lamps')))
  }
  if (id === 'grom') {
    if (action === 'hand') return voice(line(...translations('seat-hand')))
    option('hand', line('Что у тебя с рукой?', 'Was ist mit deiner Hand?', 'What happened to your hand?'))
    if (n & connected) return voice(line(...translations('seat-reserved')))
    if (n & show)
      return voice(n & faces ? line(...translations('seat-faces')) : line(...translations('seat-moustache')))
    return voice(line(...translations('seat-lamp')))
  }
  if (id === 'canister') {
    if (action === 'unpack' && !(n & lamp)) {
      p.props |= lamp
      return tell(line(...translations('seat-sleeve')))
    }
    if (!(n & lamp)) option('unpack', line('Забрать лампу', 'Lampe mitnehmen', 'Take bulb'))
    return tell(line(...translations('seat-reels')))
  }
  if (!(n & lamp)) return tell(line(...translations('seat-casing')))
  if (!(n & show)) {
    if (action === 'faces' || action === 'film') {
      return audition(action)
    }
    if (action === 'keep-faces' || action === 'keep-film') {
      p.props |= action === 'keep-faces' ? faces : film
      if (action === 'keep-faces') g.crew.relations[4] = Math.min(3, g.crew.relations[4] + 1)
      g.gain(action === 'keep-faces' ? 220 : 120, action === 'keep-film' ? 240 : 0)
    } else {
      option(
        'faces',
        g.crew.relations[4] === 3
          ? line('Лица · 220 XP', 'Gesichter · 220 XP', 'Faces · 220 XP')
          : line('Лица · Гром +1 ♥ · 220 XP', 'Gesichter · Grom +1 ♥ · 220 XP', 'Faces · Grom +1 ♥ · 220 XP')
      )
      option('film', line('Хроника · +240 ₡ · 120 XP', 'Wochenschau · +240 ₡ · 120 XP', 'Newsreel · +240 ₡ · 120 XP'))
      return tell(line(...translations('seat-ready')))
    }
  }
  return tell(p.props & faces ? line(...translations('seat-goggles')) : line(...translations('seat-coins')))
}
