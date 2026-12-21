import { identical } from './adventures.ts'
import type { Pet } from './online.ts'
import type { roomText } from './online-copy.ts'
import type { Cue } from './voice-lines.ts'

export type Entry = Pet & { slot: number }
export type Trade = { id: number; ids: number[]; revision: number; offers: Entry[][]; accepted: boolean }
export function exchangeDesk(inventory: () => Pet[], replace: (picks: Pet[], sent: Pet[], received: Pet[]) => boolean) {
  let selected: Pet[] = []
  let reviewing = false,
    sending = false
  const strip = ({ kind, stage, wear, progress }: Entry) => ({ kind, stage, wear, progress })
  function check(offer: Entry[]) {
    return (
      selected.length === offer.length &&
      selected.every((p, i) => inventory()[offer[i].slot] === p && identical(p, offer[i]))
    )
  }
  function received(g: Trade, me: number) {
    const mine = g.offers[g.ids.indexOf(me)]
    reviewing = false
    sending = false
    selected = mine.map((entry) => inventory()[entry.slot])
    return selected.every(Boolean) && check(mine)
  }
  function commit(g: Trade, me: number) {
    const mine = g.ids.indexOf(me)
    return check(g.offers[mine]) && replace(selected, g.offers[mine].map(strip), g.offers[1 - mine].map(strip))
  }
  function click(
    key: string,
    slot: number,
    g: Trade,
    me: number,
    send: (m: object) => void,
    say: (cue: Cue) => void,
    draw: () => void,
  ) {
    const mine = g.ids.indexOf(me)
    const sendStep = (type: string, items?: Entry[]) => send({ type, id: g.id, revision: g.revision, items })
    if (key === 'cancel') return sendStep('cancel')
    if (sending) return
    if (!check(g.offers[mine])) return sendStep('cancel')
    if (key === 'change') {
      reviewing = false
      return draw()
    }
    if (key === 'select') {
      if (reviewing) return
      const p = inventory()[slot]
      if (!p || p.kind === 7) return
      const list = g.offers[mine]
      const picked = list.some((item) => item.slot === slot)
      if (!picked && list.length >= 3) return
      const items = picked ? list.filter((item) => item.slot !== slot) : [...list, { ...p, slot }]
      sending = true
      draw()
      return sendStep('edit', items)
    }
    if (mine !== Number(!g.accepted) || !g.offers.every((items) => items.length > 0)) return
    if (key === 'review') {
      reviewing = true
      say('swapCheck')
      draw()
    } else if (key === 'accept' && reviewing) {
      sending = true
      draw()
      sendStep('accept')
    }
  }
  function view(
    g: Trade,
    me: number,
    t: (key: keyof typeof roomText) => string,
    name: (n: number) => string,
    picture: (p: Pet) => string,
    petName: (p: Pet) => string,
    button: (act: string, label: string, attrs?: string) => string,
    say: (cue: Cue) => string,
  ) {
    const mine = g.ids.indexOf(me)
    const both = g.offers.every((items) => items.length > 0)
    const mayAccept = mine === Number(!g.accepted) && both
    const heading = g.offers
      .map(
        (items, i) =>
          '<div><strong>' +
          name(g.ids[i]) +
          '</strong>' +
          (items.length
            ? items.map((p) => '<div class="kr-entry">' + picture(p) + '<span>' + petName(p) + '</span></div>').join('')
            : '<p>＋</p>') +
          '</div>',
      )
      .join('⇆')
    const choices = inventory()
      .map((p, i) => {
        if (p.kind === 7) return ''
        const on = selected.includes(p)
        return button(
          'select-' + i,
          picture(p) + '<span>' + petName(p) + '</span>',
          'aria-pressed="' + on + '" ' + (sending || (!on && selected.length === 3) ? 'disabled' : ''),
        )
      })
      .join('')
    const canDecline = button('cancel', t('decline'), 'class="kr-quiet"')
    const primary = 'class="kr-primary"'
    // Never leave an old confirmation button on screen while the relay
    // is acknowledging an edit, even with a slow mobile connection.
    const actions = sending
      ? '<div class="kr-row">' + canDecline + '<b role="status">' + t('wait') + '</b></div>'
      : reviewing
        ? '<p class="warning">' +
          say('swapCheck') +
          '</p><div class="kr-row">' +
          button('change', t('change')) +
          button('accept', t('swap'), primary) +
          '</div>' +
          canDecline
        : '<div class="kr-row">' +
          canDecline +
          (mayAccept
            ? button('review', t('review'), primary)
            : '<b>' + t(selected.length ? 'pending' : 'empty') + '</b>') +
          '</div>' +
          (choices
            ? '<b>' + t('pets') + ' · ' + selected.length + ' / 3</b><div class="kr-stock">' + choices + '</div>'
            : '<p>' + t('rare') + '</p>')
    return '<div class="kr-deal">' + heading + '</div>' + actions
  }
  return { received, commit, click, view }
}
