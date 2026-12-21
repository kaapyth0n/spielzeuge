import { translations, script } from './voice-lines'
import type { ClipId } from './voice-plan'
import { line as l, type Text } from './story'

// The booth asks the same question after the player selects its label.
function cutLabel(id: Extract<ClipId, `tape-${string}-cut-${'a' | 'b'}`>) {
  const [ru, de, en] = translations(id)
  return l(ru.replace(/\?$/, ''), de.replace(/\?$/, ''), en.replace(/\?$/, ''))
}

type Night = {
  name: Text
  place: Text
  stumble: Text
  listen: Text
  open: Text
  voice: [Text, Text]
  vow: [Text, Text]
  action: [Text, Text, Text]
  ending: [Text, Text, Text]
  tender: Text
  pal: Text
  help: Text
}
export const nights: Night[] = [
  {
    name: l(...translations('tape-vega-album')),
    place: script['meet-vega-instead'],
    stumble: script['meet-vega-pause'],
    listen: script['meet-vega-remember'],
    open: script['meet-vega-seat'],
    voice: [l(...translations('tape-vega-sample-a')), l(...translations('tape-vega-sample-b'))],
    vow: [l(...translations('tape-vega-vow-a')), l(...translations('tape-vega-vow-b'))],
    action: [
      cutLabel('tape-vega-cut-a'),
      cutLabel('tape-vega-cut-b'),
      l('Склеить её имя из двух лент', 'Aus beiden Bändern ihren Namen schneiden', 'Splice her name from both tapes'),
    ],
    ending: [
      l(...translations('tape-vega-ending-a')),
      l(...translations('tape-vega-ending-b')),
      l(...translations('tape-vega-ending-both')),
    ],
    tender: l(...translations('tape-vega-date')),
    pal: l(...translations('tape-vega-friend')),
    help: l(...translations('tape-vega-support')),
  },
  {
    name: l(...translations('tape-ruslan-album')),
    place: script['meet-ruslan-instead'],
    stumble: script['meet-ruslan-pause'],
    listen: script['meet-ruslan-remember'],
    open: script['meet-ruslan-seat'],
    voice: [l(...translations('tape-ruslan-sample-a')), l(...translations('tape-ruslan-sample-b'))],
    vow: [l(...translations('tape-ruslan-vow-a')), l(...translations('tape-ruslan-vow-b'))],
    action: [
      cutLabel('tape-ruslan-cut-a'),
      cutLabel('tape-ruslan-cut-b'),
      l('Пробить билет водителю', 'Fahrschein für den Fahrer entwerten', 'Punch a ticket for the driver'),
    ],
    ending: [
      l(...translations('tape-ruslan-ending-a')),
      l(...translations('tape-ruslan-ending-b')),
      l(...translations('tape-ruslan-ending-both')),
    ],
    tender: l(...translations('tape-ruslan-date')),
    pal: l(...translations('tape-ruslan-friend')),
    help: l(...translations('tape-ruslan-support')),
  },
  {
    name: l(...translations('tape-kira-album')),
    place: script['meet-kira-instead'],
    stumble: script['meet-kira-pause'],
    listen: script['meet-kira-remember'],
    open: script['meet-kira-seat'],
    voice: [l(...translations('tape-kira-sample-a')), l(...translations('tape-kira-sample-b'))],
    vow: [l(...translations('tape-kira-vow-a')), l(...translations('tape-kira-vow-b'))],
    action: [
      cutLabel('tape-kira-cut-a'),
      cutLabel('tape-kira-cut-b'),
      l('Сложить из писем танцпол', 'Ein Tanzboden aus Briefen', 'Make a dance floor out of letters'),
    ],
    ending: [
      l(...translations('tape-kira-ending-a')),
      l(...translations('tape-kira-ending-b')),
      l(...translations('tape-kira-ending-both')),
    ],
    tender: l(...translations('tape-kira-date')),
    pal: l(...translations('tape-kira-friend')),
    help: l(...translations('tape-kira-support')),
  },
  {
    name: l(...translations('tape-sol-album')),
    place: script['meet-sol-instead'],
    stumble: script['meet-sol-pause'],
    listen: script['meet-sol-remember'],
    open: script['meet-sol-seat'],
    voice: [l(...translations('tape-sol-sample-a')), l(...translations('tape-sol-sample-b'))],
    vow: [l(...translations('tape-sol-vow-a')), l(...translations('tape-sol-vow-b'))],
    action: [
      cutLabel('tape-sol-cut-a'),
      cutLabel('tape-sol-cut-b'),
      l('Дать звезде позывной «Соль»', 'Den Stern „Sol“ rufen', 'Give the star the call sign Sol'),
    ],
    ending: [
      l(...translations('tape-sol-ending-a')),
      l(...translations('tape-sol-ending-b')),
      l(...translations('tape-sol-ending-both')),
    ],
    tender: l(...translations('tape-sol-date')),
    pal: l(...translations('tape-sol-friend')),
    help: l(...translations('tape-sol-support')),
  },
  {
    name: l(...translations('tape-grom-album')),
    place: script['meet-grom-instead'],
    stumble: script['meet-grom-pause'],
    listen: script['meet-grom-remember'],
    open: script['meet-grom-seat'],
    voice: [l(...translations('tape-grom-sample-a')), l(...translations('tape-grom-sample-b'))],
    vow: [l(...translations('tape-grom-vow-a')), l(...translations('tape-grom-vow-b'))],
    action: [
      cutLabel('tape-grom-cut-a'),
      cutLabel('tape-grom-cut-b'),
      l(
        'Свести стук с двух сторон двери',
        'Beide Seiten der Tür zusammenführen',
        'Bring both sides of the door together'
      ),
    ],
    ending: [
      l(...translations('tape-grom-ending-a')),
      l(...translations('tape-grom-ending-b')),
      l(...translations('tape-grom-ending-both')),
    ],
    tender: l(...translations('tape-grom-date')),
    pal: l(...translations('tape-grom-friend')),
    help: l(...translations('tape-grom-support')),
  },
  {
    name: l(...translations('tape-nika-album')),
    place: script['meet-nika-instead'],
    stumble: script['meet-nika-pause'],
    listen: script['meet-nika-remember'],
    open: script['meet-nika-seat'],
    voice: [l(...translations('tape-nika-sample-a')), l(...translations('tape-nika-sample-b'))],
    vow: [l(...translations('tape-nika-vow-a')), l(...translations('tape-nika-vow-b'))],
    action: [
      cutLabel('tape-nika-cut-a'),
      cutLabel('tape-nika-cut-b'),
      l('Впустить город в паузу', 'Die Stadt in die Pause lassen', 'Let the city fill the pause'),
    ],
    ending: [
      l(...translations('tape-nika-ending-a')),
      l(...translations('tape-nika-ending-b')),
      l(...translations('tape-nika-ending-both')),
    ],
    tender: l(...translations('tape-nika-date')),
    pal: l(...translations('tape-nika-friend')),
    help: l(...translations('tape-nika-support')),
  },
]
