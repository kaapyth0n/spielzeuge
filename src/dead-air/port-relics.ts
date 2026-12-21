import { translations } from './voice-lines'
import type { Tide } from './tide'
import { bit, cells, relays } from './tide'
import { sites } from './port'
import { line, type Text } from './story'
import { venueCue, isVenue } from './room-stories'
import { labels } from './port-indoors'

export type Cue = {
  aside?: Text
  preview?: number
  person: number
  title: Text
  line: Text
  choices: { key: string; label: Text }[]
}
export const isDetail = (id: string) => isVenue(id) || ['power', 'picture', 'letter', 'cup'].includes(id)
export function detail(g: Tide, id: string, action = ''): Cue {
  if (isVenue(id)) return venueCue(g, id, action)
  const { p } = g
  const title = labels[id]
  const choices: Cue['choices'] = []
  const option = (key: string, label: Text) => choices.push({ key, label })
  const tell = (text: Text, person = -1) => ({ person, title, line: text, choices })
  const done = () => !!(p.keepsakes & 12)
  const found = () => !!(p.keepsakes & 1)
  if (id === 'power') {
    const installed = (i: number) => bit(p.wired | p.power, i)
    const clicked = Number(action.slice(1))
    if (action && relays.includes(clicked) && installed(clicked)) g.switch(clicked)
    for (const i of relays) {
      if (!installed(i) || (i === 4 && g.crew.relations[3] === 3) || (i === 6 && p.ending === 1)) continue
      const label = sites[i].name
      if (!g.active(i) && cells(p) < 1) continue
      const prefix = g.active(i) ? '● ' : '○ '
      const suffix = g.active(i) ? '   +1 ϟ' : '   −1 ϟ'
      option('p' + i, line(prefix + label.ru + suffix, prefix + label.de + suffix, prefix + label.en + suffix))
    }
    return tell(
      choices.length
        ? line(
            'Выключи питание в одном месте, чтобы отдать батарею другому. Свободных батарей — ' +
              cells(p) +
              '.',
            'Schalte einen Ort aus und gib die Zelle einem anderen. Freie Zellen — ' +
              cells(p) +
              '.',
            'Switch off one site to free a battery for another. Spare batteries — ' +
              cells(p) +
              '.'
          )
        : line(...translations('token-power'))
    )
  }
  if (id === 'picture') {
    if (action === 'branch' && !found()) {
      p.keepsakes |= 1
      return tell(line(...translations('token-blue')))
    }
    if (!found()) option('branch', line('Взять веточку', 'Zweig mitnehmen', 'Pocket the sprig'))
    if (done()) return tell(line(...translations('token-fourth')))
    if (found()) return tell(line(...translations('token-table')))
    return tell(line(...translations('token-shots')))
  }
  if (id === 'letter') {
    if (done())
      return tell(p.keepsakes & 4 ? line(...translations('token-dry')) : line(...translations('token-mandarin')))
    if (action === 'send' && found()) {
      p.keepsakes |= 4
      g.crew.relations[2] = Math.min(3, g.crew.relations[2] + 1)
      g.gain(95, 0)
      return tell(line(...translations('token-route')), 2)
    }
    p.keepsakes |= 2
    if (found())
      option(
        'send',
        line(
          'Вложить веточку · +5 с к доставке',
          'Zweig beilegen · +5 s für Lieferungen',
          'Enclose the sprig · +5 s on deliveries'
        )
      )
    return tell(
      line(
        'На сухой стороне зонта две звезды, на мокрой конверт. «Кира, если найдёшь снимки, пришли кусочек того лета. В.»',
        'Auf der trockenen Seite des Schirms stehen zwei Sterne. An der nassen hängt ein Brief. „Kira, falls du die Fotos findest, schick mir ein Stück von diesem Sommer. V.“',
        'Two stars on the dry side of the umbrella. An envelope on the wet side. “Kira, if you find the photos, send a piece of that summer. V.”'
      )
    )
  }
  if (p.keepsakes & 8) return tell(line(...translations('token-whale')))
  if (!done() && found()) {
    if (action === 'mast') {
      p.keepsakes |= 8
      g.gain(95, 0)
      g.crew.relations[3] = Math.min(3, g.crew.relations[3] + 1)
      return tell(line(...translations('token-mast')), 3)
    }
    option(
      'mast',
      line(
        'Сделать мачту · защита от прилива',
        'Mast bauen · Schutz vor Flut',
        'Make a mast · protection from surges'
      )
    )
  }
  return tell(line(...translations('token-coffee')))
}
