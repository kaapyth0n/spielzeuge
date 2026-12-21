import { arrived, ashore, berth, rendezvous } from './port-reunion'
import { venueSound } from './room-foley'
import { studioReel } from './studio-reel'
import { script as lines } from './voice-lines'
import { line } from './story'
import { actionSound, clearAction } from './port-probe-audio'
import type { Take } from './port-stage'
import { $, lang, sound } from './ui'
import { changeRoom, furniture, isHost } from './port-indoors'
import { detail, isDetail, type Cue } from './port-relics'
import { radioNear, radioObjects, tune } from './port-probe'
import { radioTalk, radioChoose } from './port-probe-dialog'
import { roomName } from './port-room-map'
import type { Tide } from './tide'
import { lineCard } from './port-radio'

export function propsFor(g: Tide) {
  const reel = studioReel()
  let cue: Cue | undefined,
    tapeSide: Take['tapeSide'],
    porcelain: Take['porcelain'],
    id = ''
  function soundFor(item: string, key = '') {
    // Reuse the port's muted, cancellable Foley chain.
    if (item === 'booth' || item === 'dispatch') actionSound(g, 'callbox', key)
    else if (item === 'starter' || item === 'helmet') actionSound(g, 'power', key)
    else if (item === 'waybill' || item === 'seat') actionSound(g, 'picture', key)
    else if (item === 'projector' || item === 'canister') actionSound(g, 'mixer')
    else actionSound(g, item, key)
    if (g.p.room === 1 || g.p.room === 8) venueSound(item, key, g.p.props)
  }
  function nearby() {
    if (g.p.room) {
      const q = furniture(g)
      return q && { id: q.id, label: roomName(g, q.id) }
    }
    if (ashore(g)) return { id: 'vera', label: berth.name[lang] }
    const key = radioNear(g)
    const item = key && radioObjects(g).find((q) => q.id === key)
    return item && { id: item.id, label: item.name[lang] }
  }
  function interact() {
    const next = nearby()
    if (!next) return false
    id = next.id
    tapeSide = undefined
    if (id === 'tape') reel.reset(!!g.p.radio.bus)
    porcelain = id === 'nika' && g.p.berth ? 'sisters' : undefined
    if (id === 'door') {
      changeRoom(g, 0)
      return 'outside'
    }
    cue = id === 'vera' ? rendezvous(g) : isDetail(id) ? detail(g, id) : radioTalk(g, id)
    soundFor(id)
    return 'inspect'
  }
  function choose(i: number) {
    const option = cue?.choices[i]
    if (!option || nearby()?.id !== id) return false
    const moored = arrived(g.p)
    const blown = g.p.radio.fuse
    cue =
      id === 'vera'
        ? rendezvous(g, option.key)
        : isDetail(id)
        ? detail(g, id, option.key)
        : radioChoose(g, id, option.key)
    if (!moored && arrived(g.p)) g.p.course = 9
    if (id === 'nika')
      porcelain = ['tea', 'vase', 'knocks'].includes(option.key)
        ? 'sill'
        : g.p.berth
        ? 'sisters'
        : option.key === 'brew'
        ? 'sill'
        : undefined
    if (id === 'tape') {
      tapeSide = option.key === 'play' ? 'play' : 'back'
      if (tapeSide === 'play') {
        if (sound.output) clearAction(sound.output)
        return true
      }
    }
    soundFor(id, id === 'relay' && !blown && g.p.radio.fuse ? 'fuse' : option.key)
    return true
  }
  function preset() {
    const r = g.p.radio
    if (id !== 'tape' || !cue || !reel.matched || r.bus || nearby()?.id !== 'tape') return false
    tune(g, 892 - r.freq)
    tapeSide = 'back'
    cue = {
      person: 5,
      title: line('Западный склад · 89,2 FM', 'Westlager · 89,2 FM', 'West warehouse · 89.2 FM'),
      line: lines['reel-tune'],
      choices: [],
    }
    soundFor(id, 'flip')
    return true
  }
  function script(site: number, inspect: boolean): Take | undefined {
    const article = $('#pr-dialog [data-script]')
    if (!article) return
    const text = $('#pr-dialog [data-voice]').textContent || ''
    const number = Number(article.dataset.script)
    const inside = !!g.p.room
    const object = inspect ? id : undefined
    const face = object && isHost(object)
    return {
      text,
      site: inspect ? -1 : site,
      object,
      tapeSide: object === 'tape' ? tapeSide : undefined,
      porcelain: object === 'nika' ? porcelain : undefined,
      reunion: !!g.p.berth,
      preview: inspect ? cue?.preview : undefined,
      elapsed: 0,
      duration: Math.min(14, Math.max(1.7, 0.45 + text.length / (lang === 'de' ? 14 : 15))),
      dt: 1 / 60,
      mood:
        object === 'vera'
          ? 'warm'
          : number < 0
          ? 'calm'
          : g.p.radio.vera && number === 5
          ? 'warm'
          : inside
          ? number === 5
            ? 'sad'
            : 'guarded'
          : site < 3
          ? 'urgent'
          : site === 7
          ? 'guarded'
          : 'warm',
      shot: matchMedia('(orientation:portrait)').matches || (face && text.length < 98) ? 'close' : 'shoulder',
      bottom: Math.min(0.52, (article.getBoundingClientRect().height + 60) / Math.max(220, innerHeight)),
    }
  }
  return {
    nearby,
    reel,
    preset,
    interact,
    choose,
    script,
    person: () => cue?.person ?? -1,
    card: () => (tapeSide === 'play' ? reel.markup() : cue ? lineCard(g, cue) : ''),
  }
}
