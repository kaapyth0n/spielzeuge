import type { Lang } from './engine'
import { line } from './story'
import type { Signal } from './surge-sim'
export const signs: Record<Signal, ReturnType<typeof line>> = {
  ready: line('↑ К первой группе', '↑ Zur ersten Gruppe', '↑ Reach the first group'),
  found: line('Веди их к автобусу', 'Zum Bus führen', 'Lead them to the bus'),
  home: line('Снова в строю', 'Zurück im Einsatz', 'Back in service'),
  shield: line('Щит', 'Schild', 'Shield'),
  miss: line('Удар дрона', 'Drohnentreffer', 'Drone hit'),
  reflect: line('Идеальный щит', 'Perfekter Schild', 'Perfect shield'),
  stopped: line('Включи станции', 'Stationen starten', 'Power the stations'),
  revive: line('Тебя подняли', 'Dir wurde geholfen', 'Revived by a friend'),
  down: line('Жди помощи', 'Warte auf Hilfe', 'Wait for help'),
  help: line('Друг спасён', 'Hilfe geleistet', 'Teammate revived'),
  flee: line('Группа в панике', 'Gruppe in Panik', 'Group in panic'),
  low: line('Мало сил', 'Wenig Energie', 'Low stamina'),
  power: line('Станция работает', 'Station aktiv', 'Station online'),
  share: line('Общий щит', 'Gruppenschild', 'Shared shield'),
  aboard: line('Люди в салоне', 'Gruppe an Bord', 'Group aboard'),
  finish: line('Всем в автобус!', 'Alle zum Bus!', 'Everyone to the bus!'),
  storm: line('Шторм через 5 с', 'Sturm in 5 s', 'Storm in 5 s'),
  panic: line('Защити группу', 'Gruppe schützen', 'Protect the group'),
  quorum: line('Сбор у автобуса', 'Treffen beim Bus', 'Rally at the bus'),
  cancel: line('Снова на улице', 'Zurück draußen', 'Back on the street'),
  wait: line('В пути', 'Unterwegs', 'En route'),
  boost: line('Рывок', 'Sprint', 'Dash'),
}
export const stationName = [
  line('Тяга', 'Antrieb', 'Speed'),
  line('Свет', 'Licht', 'Lights'),
  line('Помехи', 'Störung', 'Jammer'),
]
export const storyNames = [
  line('Вега', 'Vega', 'Vega'),
  line('Руслан', 'Ruslan', 'Ruslan'),
  line('Кира', 'Kira', 'Kira'),
]
export const l = (lang: Lang, ru: string, de: string, en: string) => ({ ru, de, en }[lang])
export function shiftHint(lang: Lang, n: number, hard: boolean) {
  const goal = hard ? 18 : [9, 12, 15][n - 1],
    posts = hard ? 3 : n === 1 ? 1 : 2
  const send =
    n === 1
      ? l(lang, '☼ Проведи лампу в кольцо.', '☼ Lampe zum Ring bringen.', '☼ Lead a light to its ring.')
      : l(lang, '⌖ вызов или помощь.', '⌖ Ruf oder Hilfe.', '⌖ call or help.')
  return l(
    lang,
    `Спаси ${goal} чел. и запитай станции (${posts}). ↑ беги, ← → поворот. Веди людей к 07. A рывок, удерживай для починки, помощи и посадки. B щит. ${send}`,
    `Rette ${goal} Leute und starte Stationen (${posts}). ↑ laufen, ← → drehen. Leute zu 07 führen. A Sprint, halten für Reparatur, Hilfe oder Einstieg. B Schild. ${send}`,
    `Save ${goal} and power ${posts} ${
      posts === 1 ? 'station' : 'stations'
    }. ↑ run, ← → turn. Lead groups to 07. A dash, hold to repair, revive or board. B shield. ${send}`
  )
}
export function shiftManual(lang: Lang) {
  return (
    '<div class="shift-manual">' +
    [
      line(
        '⌖ Удерживай для карты. Клавиши C, T и Y или LB. По сети у всех C. Короткое нажатие зовёт на помощь на 6 секунд.',
        '⌖ Halten für die Karte. C, T, Y oder LB. Online haben alle C. Kurz antippen ruft 6 Sekunden lang Hilfe.',
        '⌖ Hold for the map. Use C, T, Y or LB. Online everyone uses C. Tap to call for help for 6 seconds.'
      ),
      line(
        'Если видишь вызов, коснись ⌖. За 31 энергии друг получит щит и заряд или встанет. Ответить можно из автобуса. Двое делят расход.',
        'Bei einem Ruf ⌖ antippen. 31 Energie schützen und laden einen Freund oder helfen ihm auf. Geht auch vom Bus aus. Zwei Helfer teilen die Kosten.',
        'During a call, tap ⌖. Spend 31 stamina to shield and recharge a friend or revive them, even from the bus. Two helpers split the cost.'
      ),
      line(
        '☼ Проведи семью с лампой в янтарный круг. Круг может включить и друг, пока ты ведёшь людей в 07. Улица станет безопасной, а группа ускорится.',
        '☼ Führe eine Gruppe mit Lampe in den goldenen Ring. Auch ein Freund kann ihn aktivieren, während du die Gruppe zur 07 führst. Die Straße wird sicher und die Gruppe schneller.',
        '☼ Lead a group with a lamp through the amber ring. A friend can cross it while you lead them to the 07. The street becomes safe and the group moves faster.'
      ),
      line(
        'Бирюза · подойди к людям ближе 3 м. Они последуют за тобой. Подведи к автобусу даже на ходу.',
        'Türkis · nähere dich einer Gruppe bis auf 3 m. Führe sie zum Bus, auch während er fährt.',
        'Mint · get within 3 m of a group. Lead them to the bus, even on the move.'
      ),
      line(
        'Вега быстрее, Руслан держит щит дольше, Кира лучше ведёт группу. Держитесь рядом для общей защиты и восстановления сил.',
        'Vega ist schnell, Ruslan hält den Schild länger, Kira führt besser. Bleibt für Schutz und Ausdauer zusammen.',
        'Vega is fast, Ruslan shields for longer, Kira moves groups faster. Stay close to share protection and recharge.'
      ),
      line(
        'Круг краснеет — уходи или жми B перед ударом. В панике группа остановится. Щит успокаивает людей.',
        'Roter Kreis? Weiche aus oder drücke B kurz vor dem Treffer. Panik hält Gruppen auf. Ein Schild beruhigt sie.',
        'Red circle? Move or press B just before impact. Panic stops a group. A shield calms them.'
      ),
      line(
        'ϟ Станции временно дают скорость, свет в бурю или тишину в эфире дронов. Питание ворот сохраняется. На обычной сложности всех 18 можно вывезти без питания.',
        'ϟ Stationen geben Tempo, Licht oder stören Drohnen. Die Torladung bleibt. Auf normaler Stufe fahren 18 Gerettete auch ohne Strom ab.',
        'ϟ Stations give speed, lights or jam drones temporarily. The gate stays powered. On normal, rescuing all 18 bypasses the gate.'
      ),
      line(
        'Все должны сесть в 07. Удерживай A рядом. B позволяет спрыгнуть к другу.',
        'Alle müssen in die 07. Daneben A halten. Mit B wieder aussteigen.',
        'Everyone must board 07. Hold A alongside it. B lets you hop off to help.'
      ),
    ]
      .map((q) => '<p>' + q[lang] + '</p>')
      .join('') +
    '</div>'
  )
}
