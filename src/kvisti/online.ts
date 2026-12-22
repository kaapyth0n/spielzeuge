import './online.css'
import { renderSVG } from 'uqr'
import { exchangeDesk, type Trade } from './trade.ts'
import type { Ceremony } from './wedding.ts'
import type { Lang } from '../languages.ts'
import type { Style } from './people.ts'
import { lines, type Cue } from './voice-lines.ts'
import type { microphone } from './microphone.ts'
import { createRadio } from './online-radio.ts'
import { roomText, stickers, stickerNames, moves } from './online-copy.ts'

export type Pet = import('./game.ts').PetData
export type PeerState = {
  area?: number
  active?: number
  home?: { owner: number; wall: number; layout: number[] }
  x: number
  y: number
  z: number
  yaw: number
  speed: number
  ride: number
  jump: boolean
  wave: boolean
  dance: boolean
  style: Style
  pet: Pet
  total: number
}
export type Peer = PeerState & { id: number }

export type WeddingInvite = { id: number; leader: number; accepted: boolean; count: number }
type Options = {
  narrator?: (cue: Cue) => void
  mic?: ReturnType<typeof microphone>
  inventory?: () => Pet[]
  replace?: (picks: Pet[], sent: Pet[], received: Pet[]) => boolean
  invite?: (invite?: WeddingInvite) => void
  ceremony?: (plan: Ceremony) => void
  lobby?: () => void
  lang: () => Lang
  muted: () => boolean
  radioVolume?: () => number
  onTalk?: () => void
  meet?: (friend: Peer) => void
  state: () => PeerState
  peers: (peers: Peer[]) => void
  message: (id: number, text: string, cue?: Cue) => void
  photo: () => string
  changed: () => void
  trade?: (sent: Pet, received: Pet) => boolean
  prize?: (pet: Pet) => void
  petName?: (kind: number) => string
  portrait?: (subject: Style | Pet) => string
}
type Text = keyof typeof roomText
type Tab = 'friends' | 'chat' | 'radio'
type Challenge = {
  id: number
  mode: 'trade' | 'grid' | 'duel'
  ids: number[]
  pets: Pet[]
  accepted: boolean
  board: number[]
  turn: number
  picked: boolean
  winner?: number
  picks?: number[]
  offers?: Trade['offers']
  revision?: number
}
type Post = { id: number; cue?: Cue | number; photo?: string }
const phrases = ['hi', 'come', 'play', 'wow', 'thanks', 'bye'] as const
const tokens = ['🪨', '📄', '✂️']
const pets = ['🐺', '🐱', '🐰', '🦊', '🐼', '🐉', '🦄', '🐦‍🔥', '🪷', '🦝', '🦌', '🦉', '🪽', '🦁', '🌠', '🦋']
const icons = ['', '🍓', '🌊', '🌸', '🌞', '🍀', '🍇']
const validCode = /^[A-HJ-NP-Z2-9]{8}$/
const clean = (entry: string) => entry.toUpperCase().replace(/[-\s]/g, '')

export function createOnline(options: Options) {
  const t = (key: Text) => roomText[key][options.lang()]
  const say = (key: Cue) => lines[key][options.lang()]
  const desk = options.inventory && options.replace ? exchangeDesk(options.inventory, options.replace) : undefined
  const narrate = (cue: Cue) => options.narrator?.(cue)
  let showQR = false,
    largeQR = false
  let invitation: WeddingInvite | undefined
  let socket: WebSocket | undefined
  let pulse: number | undefined
  let deadline: number | undefined
  let tab: Tab = 'friends'
  let selected = 0,
    removing = 0
  let host = 0,
    me = 0
  let code = ''
  let text: Text | undefined
  let panel: HTMLElement | undefined
  let challenge: Challenge | undefined
  let history: Post[] = []
  let unread = false
  let listening: number[] = []
  let preview: string | undefined
  const friends = new Map<number, Peer>()
  const fromLink = new URLSearchParams(location.hash.slice(1)).get('friends') ?? ''
  let entry = validCode.test(fromLink) ? fromLink : ''
  let invited = !!entry
  const send = (packet: object) => {
    if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(packet))
  }
  const notify = (id: number, label: string, cue?: Cue) => {
    if (!document.hidden) options.message(id, label, cue)
    if (!panel && id !== me) options.changed()
  }
  const name = (id: number) => icons[id] + ' ' + (id === me ? t('you') : t('friend') + ' ' + id)
  const picture = (subject: Style | Pet) =>
    options.portrait ? '<img class="kr-avatar" alt="" src="' + options.portrait(subject) + '">' : ''
  const audience = () => t('listening') + ' · ' + listening.filter((id) => id !== me).length
  const petName = (pet: Pet) =>
    (pet.stage ? pets[pet.kind] : '🥚') +
    (pet.mix ? '🪽' + pets[pet.mix] : '') +
    ' ' +
    (options.petName?.(pet.kind) ?? '') +
    ' · ' +
    (pet.stage ? t('level') + ' ' + (pet.stage + 1) : t('egg'))
  const status = (key?: Text) => {
    text = key
    const node = panel?.querySelector<HTMLElement>('.kr-notice')
    if (node) node.textContent = key ? t(key) : ''
  }
  const walkie = document.createElement('button')
  walkie.type = 'button'
  walkie.textContent = '🎙'
  walkie.hidden = true
  function radioStatus() {
    const active = radio.enabled() && !!me
    const label = t(radio.sending() ? 'talking' : radio.holding() ? 'wait' : 'hold')
    walkie.hidden = !active
    walkie.classList.toggle('active', radio.holding())
    walkie.setAttribute('aria-label', label)
    walkie.setAttribute('aria-pressed', String(radio.holding()))
    const hold = panel?.querySelector<HTMLButtonElement>('[data-net="hold"]')
    if (hold && active) {
      hold.setAttribute('aria-pressed', String(radio.holding()))
      hold.textContent = '🎙 ' + label
    } else if (tab === 'radio') draw()
  }
  const radio = createRadio(
    (bytes) => {
      if (
        socket?.readyState === WebSocket.OPEN &&
        socket.bufferedAmount < 48000 &&
        !options.muted() &&
        !options.mic?.active()
      )
        socket.send(bytes)
    },
    () => {
      send({ type: 'radio', on: radio.enabled() })
      radioStatus()
    },
    () => {
      status('unavailable')
      notify(me, t('unavailable'), 'micHelp')
    },
  )
  const release = () => radio.release()
  const silence = () => radio.disable()
  function holdToTalk(button: HTMLButtonElement) {
    let pointer: number | undefined
    button.style.touchAction = 'none'
    button.onpointerdown = (e) => {
      // The other thumb may already be steering the character.
      if (options.mic?.active() || e.button !== 0 || radio.holding() || options.muted()) return
      e.preventDefault()
      pointer = e.pointerId
      button.setPointerCapture(pointer)
      status()
      options.onTalk?.()
      void radio.talk()
    }
    button.oncontextmenu = (e) => e.preventDefault()
    button.onpointerup =
      button.onpointercancel =
      button.onlostpointercapture =
        (e) => {
          if (pointer !== e.pointerId) return
          pointer = undefined
          release()
        }
    button.onblur = release
    button.onkeydown = (e) => {
      if (!e.repeat && (e.key === ' ' || e.key === 'Enter') && !options.muted() && !options.mic?.active()) {
        e.preventDefault()
        e.stopPropagation()
        options.onTalk?.()
        void radio.talk()
      }
    }
    button.onkeyup = (e) => {
      if (e.key === ' ' || e.key === 'Enter') release()
    }
  }
  holdToTalk(walkie)
  radioStatus()
  const language = new MutationObserver(radioStatus)
  language.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] })
  const hide = () => {
    if (document.hidden) silence()
  }
  window.addEventListener('blur', release)
  document.addEventListener('visibilitychange', hide)

  function disconnect(reason?: Text) {
    window.clearTimeout(deadline)
    window.clearInterval(pulse)
    const previous = socket
    socket = undefined
    previous?.close()
    silence()
    text = reason
    history = []
    code = ''
    me = host = selected = removing = 0
    challenge = preview = invitation = undefined
    showQR = largeQR = false
    options.invite?.()
    unread = false
    listening = []
    tab = 'friends'
    friends.clear()
    options.peers([])
    draw()
    if (reason && !panel) options.changed()
  }
  function connect(request: string) {
    if (socket) return
    const url = new URL('/kvisti/wire', location.href)
    url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:'
    let ws: WebSocket
    try {
      ws = socket = new WebSocket(url)
    } catch {
      status('disconnected')
      return
    }
    ws.binaryType = 'arraybuffer'
    text = 'connecting'
    draw()
    deadline = window.setTimeout(() => disconnect('disconnected'), 10000)
    ws.onopen = () => {
      if (socket === ws) send({ type: 'join', code: request, state: options.state(), version: desk ? 3 : 1 })
    }
    ws.onclose = (e) => {
      if (socket !== ws) return
      const why = e.code === 4001 ? 'missing' : e.code === 4002 ? 'full' : e.code === 4005 ? 'removed' : 'disconnected'
      if (why === 'removed') entry = ''
      disconnect(why)
    }
    ws.onmessage = (event) => {
      if (socket !== ws) return
      if (event.data instanceof ArrayBuffer) {
        if (!options.muted() && !options.mic?.active()) radio.play(event.data, options.radioVolume?.())
        return
      }
      const m = JSON.parse(event.data)
      if (m.type === 'radio') {
        listening = m.listening
        const label = panel?.querySelector('.kr-listening')
        if (label) label.textContent = audience()
        return
      }
      if (m.type === 'wedding') {
        if (m.action === 'invite') {
          const fresh = invitation?.id !== m.id
          invitation = m
          options.invite?.(m)
          if (fresh && m.leader !== me) narrate('ribbon')
        } else if (invitation && invitation.id === m.id) {
          const invitedHere = invitation.accepted || invitation.leader === me
          invitation = undefined
          options.invite?.()
          if (m.action === 'start' && invitedHere) options.ceremony?.(m.plan)
        }
        return
      }
      if (m.type === 'state') {
        const old = friends.get(m.peer.id)
        if (!old) return
        friends.set(m.peer.id, m.peer)
        options.peers([...friends.values()])
        if (
          tab === 'friends' &&
          !challenge &&
          (old.total !== m.peer.total ||
            old.pet.kind !== m.peer.pet.kind ||
            old.pet.stage !== m.peer.pet.stage ||
            old.pet.mix !== m.peer.pet.mix)
        )
          draw()
        return
      }
      if (m.type === 'room') {
        const fresh = !me
        if (!me) {
          window.clearTimeout(deadline)
          invited = false
          let previous = '',
            sent = 0
          pulse = window.setInterval(() => {
            if (ws.bufferedAmount >= 8000 || ws.readyState !== WebSocket.OPEN) return
            const state = { ...options.state() }
            for (const key of ['x', 'y', 'z', 'yaw', 'speed'] as const)
              state[key] = Math.round(state[key] * 1000) / 1000
            const next = JSON.stringify({ type: 'state', state })
            if (next === previous && performance.now() - sent < 20000) return
            previous = next
            sent = performance.now()
            ws.send(next)
          }, 80)
        }
        code = entry = m.code
        host = m.host
        me = m.id
        listening = m.listening
        text = undefined
        friends.clear()
        for (const p of m.peers) friends.set(p.id, p)
        history = history.filter((post) => post.id === me || friends.has(post.id))
        preview = undefined
        if (!friends.has(selected)) {
          selected = friends.keys().next().value ?? 0
          removing = 0
        }
        options.peers([...friends.values()])
        draw()
        options.lobby?.()
        if (fresh && panel && !request) narrate('share')
        return
      }
      if (m.type === 'chat' || m.type === 'photo') {
        history.unshift(m)
        history.length = Math.min(history.length, 12)
        const cue = typeof m.cue === 'string' ? (m.cue as Cue) : m.photo ? 'photo' : undefined
        notify(m.id, postText(m), cue)
        unread = !panel || tab !== 'chat'
        if (tab === 'chat' && !preview) draw()
        else panel?.querySelector('[data-net="chat"]')?.classList.add('kr-unread')
        return
      }
      if (m.type === 'busy' || m.type === 'rare' || m.type === 'update') {
        if (!panel) notify(me, t(m.type))
        return status(m.type)
      }
      if (m.type === 'challenge') {
        const initial = challenge?.id !== m.id
        if (initial) {
          selected = m.ids.find((id: number) => id !== me)
          tab = 'friends'
          text = preview = undefined
          if (m.ids[1] === me) notify(selected, t(m.mode), m.mode === 'trade' ? 'swap' : 'play')
          else if (m.offers) narrate('swap')
        }
        if (m.offers && !desk?.received(m, me)) {
          send({ type: 'cancel', id: m.id })
          return
        }
        challenge = m
        draw()
        return
      }
      if (!challenge || challenge.id !== m.id) return
      const mine = challenge.ids.indexOf(me)
      const other = challenge.pets[1 - mine]
      if (m.type === 'cancel') {
        challenge = undefined
        text = 'canceled'
      } else if (m.type === 'swap') {
        const ok = challenge.offers
          ? m.revision === challenge.revision && desk?.commit(challenge as Trade, me)
          : options.trade?.(challenge.pets[mine], other)
        text = ok ? 'exchanged' : 'canceled'
        challenge = undefined
        notify(selected, t(text), ok ? 'swapped' : undefined)
      } else if (m.type === 'result') {
        challenge.winner = m.winner
        challenge.picks = m.picks
        if (m.board) challenge.board = m.board
        if (challenge.mode === 'duel' && me === m.winner) options.prize?.(other)
        const won = me === m.winner
        notify(selected, t(won ? 'win' : m.winner ? 'lose' : 'tie'), won ? 'win' : 'retry')
      }
      draw()
    }
  }

  function postText(post: Post) {
    if (post.photo) return t('snapped')
    if (typeof post.cue === 'number') return stickers[post.cue]
    return post.cue ? say(post.cue) : ''
  }
  function button(action: string, label: string, attrs = '') {
    return '<button type="button" data-net="' + action + '" ' + attrs + '>' + label + '</button>'
  }
  const picked = (on: boolean) => 'aria-pressed="' + on + '"'
  const primary = 'class="kr-primary"'
  const inviteUrl = () => location.origin + location.pathname + '#friends=' + code
  function links() {
    if (!me || challenge || tab !== 'friends') return ''
    const qr = showQR || !friends.size
    const uri = inviteUrl()
    return (
      '<div class="kr-row">' +
      button('sendlink', '↗ ' + t(typeof navigator.share === 'function' ? 'link' : 'share'), primary) +
      (friends.size ? button('qr', qr ? t('close') : t('qr')) : '') +
      '</div>' +
      (qr
        ? button(
            'zoom',
            renderSVG(uri, { border: 4 }) +
              '<span><b>' +
              t('scan') +
              '</b><small>' +
              t(largeQR ? 'smaller' : 'bigger') +
              '</small></span>',
            'class="kr-qr" aria-expanded="' + largeQR + '"',
          )
        : '')
    )
  }
  function lobby() {
    if (socket) return button('leave', t('cancel'))
    if (invited && validCode.test(entry)) {
      return (
        '<b>✉️ ' +
        t('greeting') +
        '</b><strong class="kr-letter">' +
        entry.slice(0, 4) +
        ' ' +
        entry.slice(4) +
        '</strong><p>' +
        t('private') +
        '</p>' +
        button('join', t('join') + ' →', primary) +
        button('another', t('another'))
      )
    }
    return (
      '<div class="kr-invite">' +
      picture(options.state().style) +
      '<b>＋</b>👋</div><p>🔒 ' +
      t('private') +
      '</p>' +
      button('create', '＋ ' + t('create'), primary) +
      '<label class="kr-code">' +
      t('invitation') +
      '<input maxlength="256" inputmode="text" spellcheck="false" autocapitalize="characters" autocomplete="off" placeholder="ABCD 2345"></label>' +
      button('join', t('join'), validCode.test(entry) ? primary : 'disabled')
    )
  }
  function chat() {
    if (preview)
      return '<img class="kr-preview" src="' + preview + '" alt="' + t('snapped') + '">' + button('back', t('close'))
    const log = history
      .map((post, i) => {
        const content = post.photo
          ? button('view-' + i, '<img alt="' + t('snapped') + '" src="' + post.photo + '">')
          : typeof post.cue === 'number'
            ? '<span role="img" aria-label="' +
              stickerNames[post.cue][options.lang()] +
              '">' +
              postText(post) +
              '</span>'
            : postText(post)
        return '<div><b>' + name(post.id) + '</b> ' + content + '</div>'
      })
      .join('')
    return (
      '<div class="kr-phrases">' +
      phrases.map((key) => button(key, say(key))).join('') +
      '</div>' +
      '<div class="kr-stickers">' +
      stickers
        .map((emoji, i) => button('sticker-' + i, emoji, 'aria-label="' + stickerNames[i][options.lang()] + '"'))
        .join('') +
      '</div>' +
      button('photo', '📸 ' + t('photo')) +
      '<p>' +
      t('chatHelp') +
      '</p><div class="kr-log" role="log">' +
      log +
      '</div>'
    )
  }
  function radioPanel() {
    if (options.muted()) return '<p>' + t('muted') + '</p>'
    return (
      '<p>' +
      t('permission') +
      '</p><b class="kr-listening" role="status">' +
      audience() +
      '</b>' +
      (radio.enabled()
        ? button('hold', '🎙 ' + t('hold'), picked(false)) + button('off', t('off'))
        : button('on', '🎙 ' + t('on'), primary)) +
      (options.mic?.card() ?? '')
    )
  }
  function roster() {
    const myState = options.state()
    const badge = (p: Peer) =>
      picture(p.style) +
      '<div><b>' +
      name(p.id) +
      (p.id === host ? ' <span role="img" aria-label="' + t('host') + '">👑</span>' : '') +
      '</b><br><span aria-label="' +
      t('count') +
      '">🐾 ' +
      p.total +
      '</span></div>'
    const list =
      '<div class="kr-list"><div>' +
      badge({ ...myState, id: me }) +
      '</div>' +
      [...friends.values()]
        .map((peer) => button('peer-' + peer.id, badge(peer), picked(peer.id === selected)))
        .join('') +
      '</div>'
    const other = friends.get(selected)
    if (!other) return '<p>' + t('alone') + '</p>' + list
    if (removing === selected)
      return (
        list +
        '<b>' +
        t('rekey') +
        '</b><div class="kr-row">' +
        button('remove', t('yes')) +
        button('keep', t('no')) +
        '</div>'
      )
    const canPlay = myState.total && other.total
    return (
      list +
      '<p>' +
      name(selected) +
      (other.total ? ' · ' + petName(other.pet) : '') +
      '</p>' +
      (options.meet ? button('meet', '🗺️ ' + t('meet')) : '') +
      button('grid', '❌ ' + t('grid'), primary) +
      (canPlay && options.prize ? button('duel', '⚡ ' + t('duel')) : '') +
      (canPlay && (desk || options.trade)
        ? button('trade', '⇆ ' + t('trade') + (desk ? '' : ' · ' + petName(myState.pet)))
        : '') +
      (host === me ? button('confirm', t('remove'), 'class="kr-quiet"') : '')
    )
  }
  function game(g: Challenge) {
    const done = g.winner !== undefined
    let body = '<b>' + t(g.mode) + ' · ' + name(g.ids.find((id) => id !== me)!) + '</b>'
    if (g.offers && desk) return body + desk.view(g as Trade, me, t, name, picture, petName, button, say)
    if (g.mode !== 'grid') {
      body +=
        '<div class="kr-row">' +
        g.pets
          .map((p, i) => '<div>' + picture(p) + name(g.ids[i]) + '<br>' + petName(p) + '</div>')
          .join(g.mode === 'trade' ? '⇆' : '⚡') +
        '</div>'
      body += '<p>' + t(g.mode === 'trade' ? 'warning' : 'challenge') + '</p>'
    }
    if (!g.accepted || g.mode === 'trade') {
      const approval = g.ids[g.accepted ? 0 : 1] === me
      body += approval
        ? button('accept', t(g.mode === 'trade' ? 'swap' : 'accept'), primary)
        : '<p>' + t('pending') + '</p>'
    } else {
      const turn = g.mode === 'grid' ? me === g.turn : !g.picked
      const shape = (id: number) => (id === g.ids[0] ? '×' : '○')
      body +=
        '<strong>' +
        (done
          ? t(g.winner === me ? 'win' : g.winner ? 'lose' : 'tie')
          : t(turn ? 'go' : 'waitTurn') + (g.mode === 'grid' ? ' · ' + shape(g.turn) : '')) +
        '</strong>'
      if (g.mode === 'grid') {
        body +=
          '<div class="kr-board">' +
          g.board
            .map((id, i) =>
              button(
                'move-' + i,
                id ? shape(id) : '',
                'aria-label="' +
                  t('square') +
                  ' ' +
                  (i + 1) +
                  (id ? ' ' + shape(id) : '') +
                  '" ' +
                  (id || !turn || done ? 'disabled' : ''),
              ),
            )
            .join('') +
          '</div>'
      } else if (g.picks) {
        body +=
          '<div class="kr-row">' + g.picks.map((pick, i) => name(g.ids[i]) + ' ' + tokens[pick]).join(' · ') + '</div>'
      } else {
        body +=
          '<div class="kr-row">' +
          moves
            .map((m, i) => button('move-' + i, tokens[i] + '<br>' + m[options.lang()], g.picked ? 'disabled' : ''))
            .join('') +
          '</div>'
      }
    }
    return body + (done ? button('done', t('close'), primary) : button('cancel', t('cancel')))
  }

  function draw() {
    if (!panel) return
    release()
    const tabs = (['friends', 'chat', 'radio'] as Tab[])
      .map((k) =>
        button(
          k,
          (k === 'friends' ? '👥 ' : k === 'chat' ? '💬 ' : '🎙 ') + t(k),
          picked(tab === k) + (k === 'chat' && unread ? ' class="kr-unread"' : ''),
        ),
      )
      .join('')
    const active = !me
      ? lobby()
      : tab === 'chat'
        ? chat()
        : tab === 'radio'
          ? radioPanel()
          : challenge
            ? game(challenge)
            : roster()
    const header =
      '<div class="kr-row">' +
      button(
        'share',
        '🔗 <strong>' + code.slice(0, 4) + ' ' + code.slice(4) + '</strong>',
        'aria-label="' + t('share') + ' ' + code + '"',
      ) +
      button('leave', t('leave'), 'class="kr-quiet"') +
      '</div>'
    panel.innerHTML =
      (me ? header + '<div class="kr-row kr-tabs">' + tabs + '</div>' : '') +
      '<div class="kr-notice" role="status"></div>' +
      links() +
      active
    if (options.mic) {
      if (panel.querySelector('.micCheck')) options.mic.draw()
      else if (options.mic.active()) options.mic.stop()
    }
    status(text)
    const input = panel.querySelector('input')
    if (input) {
      input.value = entry
      input.oninput = () => {
        const raw = input.value.trim()
        entry = clean(raw.includes('#friends=') ? raw.split('#friends=').pop()! : raw)
        if (validCode.test(entry)) input.value = entry.slice(0, 4) + ' ' + entry.slice(4)
        const join = panel!.querySelector<HTMLButtonElement>('[data-net="join"]')!
        join.disabled = !validCode.test(entry)
        join.classList.toggle('kr-primary', !join.disabled)
      }
      input.onkeydown = (e) => {
        if (e.key === 'Enter' && validCode.test(entry)) {
          e.preventDefault()
          connect(entry)
        }
        e.stopPropagation()
      }
    }
    const hold = panel.querySelector<HTMLButtonElement>('[data-net="hold"]')
    if (hold) holdToTalk(hold)
  }
  async function act(action: string) {
    if (action === 'hold') return
    status()
    const [key, arg] = action.split('-')
    if (key === 'meet') {
      const other = friends.get(selected)
      if (other) options.meet?.(other)
      return
    }
    if (key === 'qr') {
      showQR = !showQR
      largeQR = false
      draw()
      return
    }
    if (key === 'zoom') {
      largeQR = !largeQR
      draw()
      const qr = panel?.querySelector<HTMLButtonElement>('.kr-qr')
      qr?.focus({ preventScroll: true })
      qr?.scrollIntoView({ block: 'center', behavior: 'instant' })
      return
    }
    if (key === 'another') {
      entry = ''
      invited = false
      draw()
      return
    }
    if (key === 'create') return connect('')
    if (key === 'join' && validCode.test(entry)) return connect(entry)
    if (key === 'leave') {
      entry = ''
      invited = false
      return disconnect()
    }
    if (key === 'share' || key === 'sendlink') {
      const url = inviteUrl()
      if (key === 'sendlink' && typeof navigator.share === 'function') {
        try {
          await navigator.share({ title: document.title, url })
          return
        } catch (e) {
          if ((e as Error).name === 'AbortError') return
        }
      }
      try {
        await navigator.clipboard.writeText(url)
        status('copied')
      } catch {
        status('manual')
      }
      return
    }
    if (key === 'on' && !options.muted()) {
      options.mic?.stop()
      await radio.enable()
      if (radio.enabled() && tab === 'radio' && panel) narrate('radio')
      return
    }
    if (key === 'off') return silence()
    if (key === 'sticker' || phrases.some((p) => p === key))
      return send({ type: 'chat', cue: key === 'sticker' ? Number(arg) : key })
    if (key === 'photo') {
      try {
        const photo = options.photo()
        if (photo.startsWith('data:image/jpeg;base64,') && photo.length < 190000) return send({ type: 'photo', photo })
      } catch {
        /* No canvas available. */
      }
      return status('failed')
    }
    if (key === 'chat' || key === 'friends' || key === 'radio') {
      tab = key
      if (tab === 'chat') unread = false
      preview = undefined
      removing = 0
    } else if (key === 'peer') {
      selected = Number(arg)
      removing = 0
    } else if (key === 'view') preview = history[Number(arg)]?.photo
    else if (key === 'back') preview = undefined
    else if (key === 'confirm') removing = selected
    else if (key === 'keep') removing = 0
    else if (key === 'remove') return send({ type: 'remove', to: selected })
    else if (key === 'grid' || key === 'trade' || key === 'duel') {
      send({ type: 'state', state: options.state() })
      return send({ type: 'offer', to: selected, mode: key })
    } else if (key === 'done') challenge = undefined
    else if (challenge) {
      if (challenge.offers && desk) return desk.click(key, Number(arg), challenge as Trade, me, send, narrate, draw)
      if (key === 'accept') send({ type: 'state', state: options.state() })
      return send({ type: key, id: challenge.id, move: Number(arg) })
    }
    draw()
  }
  function close(abandon = true) {
    largeQR = false
    options.mic?.stop()
    if (abandon && challenge?.offers) send({ type: 'cancel', id: challenge.id })
    release()
    panel?.remove()
    panel = undefined
    preview = undefined
    removing = 0
  }
  function render(element: HTMLElement, peerId?: number, openRoster = false) {
    close(false)
    panel = document.createElement('div')
    panel.className = 'kv-room'
    panel.onclick = (e) => {
      const action = (e.target as Element).closest<HTMLElement>('[data-net]')?.dataset.net
      if (action) void act(action)
    }
    if (peerId && friends.has(peerId)) {
      selected = peerId
      tab = 'friends'
    } else if (challenge || openRoster) tab = 'friends'
    else if (unread) tab = 'chat'
    if (tab === 'chat') unread = false
    element.append(panel)
    draw()
  }
  function destroy() {
    close()
    disconnect()
    language.disconnect()
    walkie.remove()
    window.removeEventListener('blur', release)
    document.removeEventListener('visibilitychange', hide)
  }
  return {
    render,
    close,
    silence,
    destroy,
    release,
    walkie: () => walkie,
    count: () => (me ? friends.size + 1 : 0),
    self: () => me,
    invited: () => invited,
    wedding(action: 'invite' | 'cancel' | 'join' | 'decline' | 'start', partner?: number, guests?: number[]) {
      if (!me) return
      if (action === 'start') send({ type: 'state', state: options.state() })
      send({ type: 'wedding', action, id: invitation?.id, partner, guests })
    },
  }
}
