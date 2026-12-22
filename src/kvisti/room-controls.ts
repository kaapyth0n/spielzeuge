import { furniture, walls } from './adventures.ts'
import { pet, type Game } from './game.ts'
import { portrait } from './actor.ts'
import { icon } from './icons.ts'
import { button, img } from './menus.ts'
import { species } from './pets.ts'
import { doors, type createRoom } from './rooms.ts'
import './rooms.css'

export function siteName(key: string) {
  const [name, n] = key.split(':')
  return name === 'house' ? doors[+n].type : name
}

export function roomControls(
  room: ReturnType<typeof createRoom>,
  g: Game,
  slot: number,
  tr: (k: string) => string,
  visiting = false,
) {
  const done = button('resume', '✓ ' + tr('done'), 'pill wish')
  const item = (act: string, label = act) =>
    button(act, icon(act) + '<span>' + tr(label) + '</span>', 'roomAction', tr(act))
  const p = pet(g)
  switch (room.focus) {
    case 'decorate': {
      const paper = walls
        .map((hex, i) =>
          button(
            'wall:' + i,
            '<i style="background:#' + hex.toString(16) + '"></i>',
            g.wall === i ? 'picked' : '',
            tr('wall') + ' ' + (i + 1),
          ),
        )
        .join('')
      const pieces = furniture
        .map((k, i) =>
          button('place:' + i, icon(k) + '<span>' + tr(k) + '</span>', g.room[slot] === i ? 'picked' : '', tr(k)),
        )
        .join('')
      return (
        '<div class="wallPicker"><b>' +
        tr('wall') +
        '</b>' +
        paper +
        done +
        '</div>' +
        '<div class="furnishings">' +
        pieces +
        '</div>'
      )
    }
    case 'sleep':
      return done
    case 'bath':
      return (room.key === 'rinse' ? '' : item('soap') + (room.foam ? item('rinse') : '')) + done
    case 'theatre': {
      const kind = p?.kind ?? 2
      const cast = [kind, kind === 9 ? 10 : 9]
        .map((k, i) => button('puppet' + i, img(portrait({ kind: k, stage: 1, wear: 0 })), 'cast', tr(species[k])))
        .join('')
      return cast + button('duet', '♫ ' + tr('duet')) + done
    }
    case 'machine':
      return (p?.stage === 2 ? button('ride:3', icon('ride') + tr('ride'), 'pill wish') : '') + done
    case 'piano':
      return (
        '<div class="pianoKeys">' +
        Array.from({ length: 8 }, (_, i) => button('note:' + i, '<i>♪</i>', '', tr('note') + ' ' + (i + 1))).join('') +
        '</div>' +
        done
      )
    default: {
      const normal = room.activity
        ? item(room.activity)
        : item('sleep', 'night') + item('bath') + (visiting ? item('friends') : item('decorate'))
      return item('leave') + normal + item('map')
    }
  }
}
