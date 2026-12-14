import { btn, lang, t } from './ui'
import { sites, stations, pumps } from './port'
import { bit, cells, trainWindow, type Tide } from './tide'

export const waterName = (g: Tide) =>
  g.p.drained
    ? t('Осушено', 'Trocken', 'Drained')
    : g.swell > 0.58
    ? t('Прилив', 'Flut', 'Surge')
    : t('До прилива', 'Flut in', 'Surge in')
export const subwayLabel = () => t('Нижняя линия', 'Untergrund', 'Lower line')
export const waterTip = (g: Tide) =>
  g.airPocket > g.p.clock
    ? t('Шлюз', 'Schleuse', 'Sluice') + ' ' + (g.airPocket - g.p.clock).toFixed(1) + ' s'
    : g.p.sluice === 7 &&
      g.inWater &&
      g.swell > 0.58 &&
      g.cooldown <= 0 &&
      g.vented !== Math.floor((g.p.clock + 12) / 24)
    ? t('Импульс открывает шлюз', 'Puls öffnet Schleuse', 'Pulse opens sluice')
    : waterName(g) + (g.p.drained ? '' : ' ' + g.surgeIn + ' s')
export const entranceLabel = (g: Tide) =>
  g.p.below ? t('Наверх', 'Nach oben', 'Surface') : t('Спуститься', 'Hinabsteigen', 'Descend')
export const pumpState = (g: Tide) => t('Помпы', 'Pumpen', 'Pumps') + ' ' + g.circuit + '/3'
export function stationInfo(g: Tide, id: number) {
  if (stations.includes(id)) return entranceLabel(g)
  if (pumps.includes(id))
    return g.active(id) ? t('Сухой путь', 'Trockener Weg', 'Dry route') : t('Нет питания', 'Kein Strom', 'Offline')
  if (id === 27) return bit(g.p.found, id) ? '✓' : '+1 ϟ'
  return pumpState(g)
}
export function undergroundPanel(g: Tide, id: number) {
  const p = g.p
  const secs = trainWindow(p)
  let text = '',
    choices = ''
  const option = (action: string, name: string, ok = true) => {
    choices += btn(action, name, 'hot', ok ? '' : 'disabled')
  }
  if (stations.includes(id)) {
    text = p.below
      ? t(
          'До следующего зала 44 метра. Пережди прилив на платформе. Смотри, чтобы остальные тоже успели.',
          '44 Meter bis zur nächsten Halle. Warte die Flut auf dem Bahnsteig ab. Lass niemanden zurück.',
          'Forty-four metres to the next hall. Wait for the surge on a platform. Make sure everyone gets there.'
        )
      : t(
          'Здесь ходил последний поезд. Под каналом нет патрулей. Каждые 24 секунды вода закрывает тоннели. Сюда можно спуститься с группой.',
          'Hier fuhr der letzte Zug. Unter dem Kanal gibt es keine Patrouillen. Alle 24 Sekunden fluten die Tunnel. Du kannst die Gruppe mitnehmen.',
          'The last train ran here. No patrols under the canal. Tunnels flood every 24 seconds. You can take a group down with you.'
        )
    option('stairs', entranceLabel(g), p.out < 0 && g.range <= 8 && p.job < 0 && p.train < 0)
    if (g.range > 8) choices += t('Дождись группы.', 'Warte auf die Gruppe.', 'Wait for the group.')
    if (p.out >= 0 || p.job >= 0 || p.train >= 0) choices += t('Закончи рейс.', 'Beende die Fahrt.', 'Finish the run.')
  } else if (pumps.includes(id)) {
    text = t(
      'Одна батарея осушит эту ветку. Две работающие помпы дадут ток центральному узлу. Даже в темноте слышно, как там объявляют посадку.',
      'Eine Zelle legt diese Strecke trocken. Zwei aktive Pumpen speisen die Zentrale. Selbst im Dunkeln hört man dort den Aufruf zum Einsteigen.',
      'One cell drains this line. Any two pumps power the hub. Even in the dark you can hear the boarding call down there.'
    )
    option(
      'supply',
      g.active(id)
        ? t('Снять батарею', 'Zelle entnehmen', 'Take cell') + ' +1 ϟ'
        : t('Осушить ветку', 'Strecke entwässern', 'Drain line') + ' −1 ϟ',
      p.train < 0 && (g.active(id) || cells(p) > 0)
    )
  } else if (id === 26) {
    text = p.drained
      ? t(
          'Сухие рельсы. В тишине слышно, как в киоске на юге тикают чьи-то часы.',
          'Trockene Gleise. Im Südkiosk tickt eine vergessene Uhr.',
          'Dry rails. Somewhere in the south kiosk a lost watch ticks.'
        )
      : p.trainUsed
      ? t(
          'Диспетчер в последний раз объявляет станцию. Теперь здесь живут рыбы.',
          'Die letzte Durchsage verklingt. Jetzt leben hier Fische.',
          'One last station announcement. Now the fish live here.'
        )
      : t(
          'Две помпы дадут один пуск. Можно осушить всё метро навсегда. Или отправить поезд за одной группой и успеть встретить её у выхода за ' +
            secs +
            ' ' +
            (secs === 29 || secs === 30 ? 'секунд' : secs === 31 ? 'секунду' : 'секунды') +
            '. Второго пуска не будет.',
          'Zwei Pumpen erlauben einen Start. Lege die Metro für immer trocken. Oder schick den Zug zu einer Gruppe und erreiche in ' +
            secs +
            ' Sekunden ihren Ausgang. Es gibt keinen zweiten Start.',
          'Two pumps give us one start. Drain the entire subway for good. Or send a train to one group and reach its exit in ' +
            secs +
            ' seconds. There won’t be a second start.'
        )
    if (!p.drained && !p.trainUsed && p.train < 0) {
      const ok = g.circuit >= 2 && p.escort < 0
      for (let k = 0; k < 3; k++) if (!bit(p.saved, k)) option('train' + k, '⑦　→　' + sites[k].name[lang], ok)
      option('train3', t('Осушить метро', 'Metro trockenlegen', 'Drain subway'), ok)
      if (p.escort >= 0)
        choices += t('Сначала выведи группу.', 'Bring zuerst die Gruppe hinaus.', 'Escort your current group first.')
    }
  } else {
    text = t(
      'Бирка на чемодане. «Ника, в поезде есть место для всех. В южной кассе я оставила тебе свет». Внутри батарея и билет без даты.',
      'Am Koffer hängt ein Zettel. „Nika, im Zug ist Platz für alle. Am Südschalter habe ich dir Licht hinterlassen.“ Eine Zelle und ein undatiertes Ticket.',
      'A suitcase tag reads “Nika, there’s room on that train for everyone. I left you a light at the south ticket office.” Inside, a cell and an undated ticket.'
    )
    if (p.sluice === 7)
      text += t(
        ' На обороте билета чертёж знакомой решётки. «Ника, в детстве ты не умела задерживать дыхание. Я всё ещё считаю за тебя. Раз, два…»',
        ' Auf dem Ticket ist das Gitter skizziert. „Nika, als Kind konntest du nie die Luft anhalten. Ich zähle immer noch für dich. Eins, zwei…“',
        ' A sketch of the grate on the back of the ticket. “Nika, you never could hold your breath as a kid. I still count for you. One, two…”'
      )
    if (!bit(p.found, id)) option('keep', t('Забрать', 'Nehmen', 'Collect') + ' +1 ϟ')
  }
  return { choices, text }
}
