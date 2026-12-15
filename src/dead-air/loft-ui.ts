import { $, btn, lang, t } from './ui'
import { bit, countBits, type Tide } from './tide'
import { dist } from './port'
import { launch, locals, roofs, toward, windAt } from './loft-plan'
import { nearUpdraft, residentAt } from './loft-wing'
import { mailName, envelopes, finale, receiver, routeHints, type Receipt } from './loft-mail'
import { available } from './sleeve-locations'

const plain = (text: string) => '<p>' + text + '</p>'
const close = () => btn('closeport', t('Дальше', 'Weiter', 'Continue'))
const count = (n: number, s: number) => countBits(n) + ' / ' + s
const address = (id: number) => locals[id].name[lang] + ' · ' + roofs[locals[id].roof].name[lang]
const mark = (id: number) => t('Поток', 'Aufwind', 'Updraft') + ' ' + (id + 1)
export function loftLink(g: Tide) {
  return btn('postlog', '✉　' + mailName[lang] + '　' + count(g.p.loft.quests, 4), 'pr-wave-log')
}
export function skyPlan(g: Tide, id?: number) {
  if (!available(g)) return false
  const a = id == null ? [...launch].sort((a, b) => dist(g.p, a) - dist(g.p, b))[0] : launch[id]
  if (!a) return false
  g.p.radio.on = false
  g.p.course = 22 + a.id
  return true
}
export function airMap(g: Tide, photo = '') {
  const s = g.p.loft
  const roof = (id: number) => {
    const a = roofs[id],
      n = locals.find((v) => v.roof === id)
    const detail = n ? '✉ ' + n.name[lang] + ' · ' : bit(s.visits, id) ? '✓ ' : ''
    return btn(
      'roof' + id,
      detail + a.name[lang] + '　' + Math.round(a.y) + ' ' + t('м', 'm', 'm'),
      id === g.loft.selected ? 'hot' : ''
    )
  }
  return (
    '<div class="pr-atlas"><div class="pr-map"><h2 class="pic-head">' +
    mailName[lang] +
    photo +
    '</h2><canvas id="pr-big" width="804" height="700"></canvas>' +
    '<div class="pr-tabs">' +
    loftLink(g) +
    close() +
    '</div></div><div class="pr-sites"><h3 data-voice>' +
    t('Выбери крышу', 'Wähle ein Dach', 'Pick a roof') +
    '</h3>' +
    [...locals.map((n) => n.roof), ...roofs.map((r) => r.id).filter((i) => !locals.some((q) => q.roof === i))]
      .map(roof)
      .join('') +
    '</div></div>'
  )
}
export function postLog(g: Tide) {
  const s = g.p.loft
  const route = (id: number) => {
    const a = locals[id]
    const done = bit(s.quests, id)
    return btn(
      g.loft.active ? 'roof' + a.roof : 'vent' + id,
      (done ? '✓ ' : '') + mark(id) + ' · ' + address(id),
      s.mail !== -1 && receiver(s.mail) === id ? 'hot' : '',
      available(g) || g.loft.active ? '' : 'disabled'
    )
  }
  const words = t(
    'Встань пешком в струю воздуха и нажми C. Полети вперёд через первое кольцо. Над крышей отпусти движение и мягко опустись.',
    'Stell dich zu Fuß in den Aufwind und drücke C. Flieg vorwärts durch den ersten Ring. Lass über dem Dach los, um weich zu landen.',
    'Step into an updraft on foot and press C. Fly forward through the first ring. Release movement above the roof to settle gently.'
  )
  const mail =
    s.mail < 0
      ? ''
      : plain('✉ ' + envelopes[s.mail].title[lang] + ' → ' + address(receiver(s.mail)) + (s.sealed ? '　+90 ₡' : '')) +
        plain(routeHints[s.mail][lang])
  return (
    '<article class="pr-rules pr-book loft-book"><h2>' +
    mailName[lang] +
    '</h2>' +
    '<div class="loft-counts"><b>' +
    t('Письма', 'Briefe', 'Letters') +
    ' ' +
    count(s.quests, 4) +
    '</b><b>' +
    t('Крыши', 'Dächer', 'Roofs') +
    ' ' +
    count(s.visits, 12) +
    '</b><b>' +
    t('Кольца', 'Ringe', 'Rings') +
    ' ' +
    count(s.rings, 12) +
    '</b></div>' +
    '<p data-voice>' +
    (s.quests === 15 ? finale[lang] : words) +
    '</p>' +
    mail +
    (!available(g) && !g.loft.active
      ? plain(
          t(
            'Потоки доступны в свободном порту, когда ты один.',
            'Aufwinde sind im freien Hafen verfügbar, wenn du allein bist.',
            'Use updrafts when roaming alone in the port.'
          )
        )
      : '') +
    '<div class="pr-courses">' +
    locals.map((n) => route(n.id)).join('') +
    '</div>' +
    plain(
      t(
        'E у почтальона. Отнеси письмо на другую крышу. На земле письмо останется у тебя, но за доставку без касания улицы доплатят 90 ₡.',
        'E beim Boten. Bring den Brief zu einem anderen Dach. Am Boden behältst du den Brief, aber ohne Bodenkontakt gibt es 90 ₡ extra.',
        'Press E by a courier. Carry a letter to another roof. Land on the street and you keep the letter. Stay off the ground to earn an extra 90 ₡.'
      )
    ) +
    plain(
      t(
        'С края крыло раскрывается само. C с крыши — взлёт, в воздухе — сложить или раскрыть крыло. Shift или стик за край — быстрее и ниже. Для нового подъёма влети в поток.',
        'Am Rand öffnet sich der Schirm von selbst. C zum Abheben, im Flug zum Einklappen und Öffnen. Shift oder Stick über den Rand für den Sturzflug. Flieg für mehr Höhe in den nächsten Aufwind.',
        'The wing opens at the edge. Press C to take off from a roof, then to fold or reopen the wing. Shift or push the stick beyond the rim to dive. Enter another updraft to climb.'
      )
    ) +
    plain(
      t(
        'Кольца между кварталами подбрасывают вверх. После первого письма пробел даёт порыв один раз за полёт. За все 12 колец и за все 4 письма дают по батарее.',
        'Ringe zwischen den Vierteln heben dich an. Nach dem ersten Brief gibt die Leertaste einmal pro Flug Auftrieb. Alle 12 Ringe und alle 4 Briefe bringen je eine Zelle.',
        'Rings between districts carry you higher. After the first letter, press Space once per flight for extra lift. Earn a cell for all 12 rings and another for all 4 letters.'
      )
    ) +
    close() +
    '</article>'
  )
}

export function postCard(g: Tide, receipt: Receipt) {
  const n = residentAt(g)
  if (!n) return postLog(g)
  const s = g.p.loft,
    id = n.id
  const letter = envelopes[id]
  let story = '',
    detail = '',
    actions = ''
  const title =
    receipt?.type === 'delivered' ? envelopes[receipt.from].title : s.mail >= 0 ? envelopes[s.mail].title : letter.title
  if (receipt?.type === 'delivered') {
    story = envelopes[receipt.from].answer[lang]
    if (receipt.complete) story += ' ' + finale[lang]
    detail = plain(
      '+' +
        receipt.cash +
        ' ₡' +
        (receipt.clean ? t(' · Чистый полёт', ' · Direktflug', ' · Air delivery') : '') +
        (receipt.complete ? t(' · +1 батарея', ' · +1 Zelle', ' · +1 cell') : '')
    )
    if (receipt.first)
      detail += plain(
        t(
          'Почтовый парус открыт. В полёте нажми пробел для дополнительного подъёма.',
          'Postsegel frei. Drücke im Flug die Leertaste für mehr Auftrieb.',
          'Mail sail unlocked. Press Space in flight for extra lift.'
        )
      )
    if (!bit(s.quests, id))
      actions = btn('another', letter.title[lang] + ' → ' + locals[receiver(id)].name[lang], 'hot')
  } else if (s.mail >= 0 && receiver(s.mail) === id) {
    const bonus = s.sealed ? 90 : 0
    story = t(
      'Письмо от ' + locals[s.mail].name[lang] + '! Как с тобой рассчитаться?',
      'Post von ' + locals[s.mail].name[lang] + '! Was bekommst du dafür?',
      'Mail from ' + locals[s.mail].name[lang] + '! How can I repay you?'
    )
    detail = plain(
      t(
        'С маяком поток у этой крыши ловит крыло вдвое дальше.',
        'Mit einem Signalfeuer erfasst der Aufwind an diesem Dach deinen Schirm aus doppelter Entfernung.',
        'A beacon lets this roof’s updraft catch your wing from twice as far away.'
      )
    )
    actions =
      btn('beacon', t('Поставить маяк', 'Signalfeuer bauen', 'Build a beacon') + ' · +' + (80 + bonus) + ' ₡', 'hot') +
      btn('pay', t('Взять гонорар', 'Lohn nehmen', 'Take the fee') + ' · +' + (210 + bonus) + ' ₡')
  } else if (s.mail >= 0) {
    story =
      s.mail === id
        ? letter.ask[lang]
        : t(
            'Сначала доставь письмо. У тебя только один сухой карман.',
            'Erst den Brief zustellen. Du hast nur eine trockene Tasche.',
            'Deliver your letter first. You only have one dry pocket.'
          )
    detail = plain('✉　→　' + address(receiver(s.mail)))
    if (s.mail === id) actions = btn('giveback', t('Вернуть письмо', 'Brief zurückgeben', 'Return letter'))
  } else if (bit(s.quests, id)) {
    story = s.quests === 15 ? finale[lang] : letter.after[lang]
    actions = loftLink(g)
  } else {
    story = letter.ask[lang]
    detail =
      plain('✉　→　' + address(receiver(id))) +
      plain(t('Без касания земли ещё +90 ₡', 'Ohne Bodenkontakt +90 ₡ extra', 'Stay off the ground for an extra 90 ₡'))
    actions = btn('carrymail', t('Взять письмо', 'Brief mitnehmen', 'Take letter'), 'hot')
  }
  return (
    '<article class="loft-card pr-rules"><small>✉　' +
    mailName[lang] +
    '　 /　' +
    n.name[lang] +
    '</small><h2>' +
    title[lang] +
    '</h2><p data-voice>' +
    story +
    '</p>' +
    detail +
    actions +
    close() +
    '</article>'
  )
}
const metres = (v: number) => Math.round(v) + t(' м', ' m', ' m')
export function airGoal(g: Tide) {
  const { p, loft: q } = g
  if (q.lift >= 0) return roofs[locals[q.lift].roof]
  const selected = roofs[q.selected]
  if (selected && q.roof !== selected.id) return selected
  const n = locals.find((n) => n.roof === q.roof)
  if (n && p.loft.mail < 0) return n
  if (p.loft.mail !== -1) return locals[receiver(p.loft.mail)]
  return [...roofs].sort((a, b) => dist(a, p) - dist(b, p))[0]
}
export function loftStatus(g: Tide, set: (s: string, x: string) => void) {
  const { p, loft: q, leap: l } = g
  const vent = nearUpdraft(g)
  const floating = q.active && q.roof < 0
  const jump =
    vent || q.roof >= 0
      ? t('Взлёт', 'Start', 'Launch')
      : floating
      ? q.gliding
        ? t('Сложить', 'Falten', 'Fold')
        : t('Крыло', 'Schirm', 'Wing')
      : t('Прыжок', 'Sprung', 'Jump')
  set('[data-skill=jump] span', jump)
  $('#port').classList.toggle('pr-loft', q.active)
  set('[data-port=sprint] span', floating ? t('Пике', 'Sturzflug', 'Dive') : t('Рывок', 'Sprint', 'Sprint'))
  if (!q.active) {
    if (vent && ((!p.course && p.target !== 7) || p.course === 22 + vent.id) && g.visiting < 0) {
      set('#pr-hint', mark(vent.id) + ' · ' + locals[vent.id].name[lang])
      set('#pr-tip', t('C · вверх к кольцу', 'C · hoch zum Ring', 'C · up to the ring'))
    }
    return
  }
  const a = airGoal(g),
    n = residentAt(g)
  const heading = toward(p, a) - p.bearing
  const tint = n ? '#ffcd72' : '#6fffea'
  $('.pr-goal').style.setProperty('--goal', tint)
  $('#pr-hint').style.color = tint
  $('#pr-next svg').style.transform = 'rotate(' + heading + 'rad)'
  set('#pr-hint', a.name[lang] + '  /  ' + metres(dist(p, a)))
  const w = windAt(g)
  const direction = Math.round(((Math.atan2(w.x, -w.z) - p.bearing) * 4) / Math.PI)
  const wind = '↑↗→↘↓↙←↖'[((direction % 8) + 8) % 8] + ' ' + Math.hypot(w.x, w.z).toFixed(1) + t(' м/с', ' m/s', ' m/s')
  set('#pr-district', q.roof >= 0 ? roofs[q.roof].name[lang] : metres(l.y) + ' · ' + wind)
  const info =
    p.loft.mail >= 0
      ? '✉ ' + locals[receiver(p.loft.mail)].name[lang] + (p.loft.sealed ? ' +90' : '')
      : t('Письма ', 'Briefe ', 'Letters ') + count(p.loft.quests, 4)
  const help =
    q.lift >= 0
      ? t('Вперёд к кольцу', 'Vorwärts zum Ring', 'Fly through the ring')
      : q.roof >= 0
      ? n
        ? info
        : t('С края или C', 'Vom Rand oder C', 'Step off or C')
      : !q.gliding
      ? t('C · раскрой крыло', 'C · Schirm öffnen', 'C · open wing')
      : q.flare > 0
      ? t('Порыв', 'Auftrieb', 'Gust')
      : info
  set('#pr-tip', help + ' · ◎ ' + countBits(p.loft.rings) + '/12')
  $('.pr-use').hidden = !n
  if (n) set('.pr-use span', n.name[lang] + ' · ' + mailName[lang])
  const sail = $<HTMLButtonElement>('[data-port=pulse]')
  sail.hidden = !(p.loft.quests && q.gliding && !q.used)
  set('[data-port=pulse] span', t('Парус', 'Segel', 'Sail'))
  sail.classList.remove('cooling')
  sail.style.setProperty('--charge', '100%')
}
