import { translations } from './voice-lines'
import { line } from './story'
import { btn, lang, t, sound } from './ui'
import { bus, tone } from './synth'
import { tape, save } from './profile'

const reel = [
  {
    x: 71.5,
    y: 63.4,
    name: line(...translations('cat-deck')),
    hint: line(...translations('cat-slot')),
  },
  {
    x: 52.6,
    y: 20.2,
    name: line(...translations('cat-tower')),
    hint: line(...translations('cat-flashes')),
  },
  {
    x: 76.8,
    y: 80,
    name: line(...translations('cat-cup')),
    hint: line(...translations('cat-coffee')),
  },
  {
    x: 91,
    y: 19,
    name: line(...translations('cat-fig')),
    hint: line(...translations('cat-earth')),
  },
  {
    x: 61,
    y: 50,
    name: line(...translations('cat-mic')),
    hint: line(...translations('cat-hair')),
  },
  {
    x: 93,
    y: 47,
    name: line(...translations('cat-screen')),
    hint: line(...translations('cat-camera')),
  },
]
const steps = [
  [5, line(...translations('cat-collar'))],
  [3, line(...translations('cat-whiskers'))],
  [
    2,
    line(
      'В листьях оранжевый ошейник без кота. За ним лежит записка Грома. «Корм в банке. Ключ под моим кофе».',
      'Zwischen den Blättern liegt das Halsband. Groms Notiz lautet „Futter in der Dose. Schlüssel unter meinem Kaffee.“',
      'An orange collar in the leaves. Grom left a note. “Food in the tin. Key under my coffee.”'
    ),
  ],
  [4, line(...translations('cat-key'))],
  [0, line(...translations('cat-rewind'))],
] as const
const found = line(...translations('cat-depot'))
let examined = -1
// Six close sounds from the objects under the studio lens. The mast
// repeats exactly the rhythm described by its visual clue.
function listen(index: number) {
  const out = sound.output
  if (!out || document.hidden) return
  try {
    const channel = bus(out, 0.39, (reel[index].x / 100 - 0.72) * 1.8)
    const at = out.context.currentTime
    const note = (offset: number, hz: number, to: number, len: number, volume: number) =>
      tone(channel, at + offset, hz, len, volume, { to, glide: len * 0.6, cut: 2200, endCut: 810, attack: 0.004 })
    switch (index) {
      case 0:
        note(0, 149, 49, 0.066, 0.21)
        note(0.067, 637, 188, 0.23, 0.09)
        note(0.22, 415, 612, 0.23, 0.13)
        note(0.31, 604, 346, 0.29, 0.11)
        break
      case 1:
        for (const offset of [0, 0.1, 0.2, 0.47, 0.57, 0.67]) note(offset, 880, 880, 0.064, 0.09)
        break
      case 2:
        for (const [k, v] of [
          [1, 0.12],
          [1.68, 0.088],
          [2.28, 0.057],
        ]) {
          note(0, 923 * k, 920 * k, 0.47, v)
          note(0.142, 1196 * k, 1194 * k, 0.32, v * 0.68)
        }
        break
      case 3:
        for (let i = 0; i < 8; i++) note(i * 0.038, 212 + i * 46, 76 + i * 7, 0.074, 0.061)
        break
      case 4:
        for (let i = 0; i < 3; i++) note(i * 0.128, 128, 56, 0.14, 0.22 / (i + 1))
        break
      case 5:
        note(0, 144, 714, 0.18, 0.12)
        note(0.116, 714, 716, 0.13, 0.09)
    }
  } catch {
    /* Each sound also has a visible cue. */
  }
}
export function inspect(index: number) {
  if (tape.clue === steps.length || !reel[index]) return
  listen(index)
  examined = index
  if (steps[tape.clue][0] !== index) return
  examined = -1
  tape.clue++
  if (tape.clue === steps.length) {
    tape.cash += 120
    tape.xp += 100
  }
  save()
}
export function quest(field = false) {
  const complete = tape.clue === steps.length
  const target = examined < 0 ? steps[tape.clue - 1]?.[0] : examined
  const narration = complete ? found[lang] : examined === -1 ? steps[tape.clue][1][lang] : reel[examined].hint[lang]
  const detail = target == null ? '' : reel[target].name[lang]
  return `<section class="investigate">
    <article>
      ${
        complete
          ? `<img class="ginger" src="/dead-air/art/ginger.webp" alt="${t(
              'Рыжий в порту',
              'Der Kater am Hafen',
              'Ginger at the port'
            )}">`
          : reel
              .map((obj, i) => {
                const done = steps.slice(0, tape.clue).some(([id]) => id === i)
                // The detail finder is an enlarged, fixed crop of the actual item.
                const u = (obj.x * 6 - 50) / 5,
                  v = (obj.y * 6 - 50) / 5
                return btn(
                  'inspect' + i,
                  `<i></i><span class="probe-cut" aria-hidden="true" style="background-position:${u}% ${v}%"><b>${obj.name[lang]}</b></span>`,
                  'lens' + (done ? ' known' : '') + (i === target ? ' examined' : ''),
                  `style="left:${obj.x}%;top:${obj.y}%;--cut-x:${3 - obj.x}cqw;--cut-y:${
                    (28 - obj.y) * 0.5625
                  }cqw" aria-label="${obj.name[lang]}"`
                )
              })
              .join('')
      }
    </article>
    <div class="panel">
      <small>${t(...translations('cat-title'))}　${tape.clue} / 5</small>
      <p data-voice>${
        !complete && detail ? `<strong>${examined < 0 ? '✓ ' : ''}${detail}.</strong> ` : ''
      }${narration}</p>
      ${
        complete
          ? btn('collar', t('Играть за Рыжего', 'Kater steuern', 'Play as Ginger'), 'hot') +
            (tape.purr
              ? btn('carriage1', t('Руслан · Билет 43', 'Ruslan · Fahrschein 43', 'Ruslan · Ticket 43'))
              : '') +
            (field
              ? btn('world', t('В порт', 'Zum Hafen', 'Port'))
              : btn('story', t('В студию', 'Zum Studio', 'Back to studio'))) +
            '<div class="gc-bonus">✓　+100 XP · 120 ₡</div>'
          : examined !== -1
          ? btn('clue', t('Подсказка', 'Hinweis', 'Clue'))
          : ''
      }
    </div>
  </section>`
}
export function clue() {
  examined = -1
}
