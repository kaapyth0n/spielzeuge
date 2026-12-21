import { translations } from './voice-lines'
import { btn, t, lang, sound, portrait } from './ui'
import { sites, counts, stopFor } from './port'
import { calls, callFrom } from './port-stories'
import { questionFor } from './date-question'
import { contacts } from './story'
import { play, tone, bus } from './synth'
import { taps } from './first-light-audio'
import { impulse } from './line-foley'
import { bit, type Tide, type Port } from './tide'
import './port-signals.css'
import { lightOn, connected } from './breakwater-copy'
import { grateBook } from './underpass-log'

export const passengerName = (id: number) =>
  [t(...translations('bus-stop-lada')), t(...translations('bus-stop-maya')), t(...translations('bus-stop-egor'))][id]
const handle = (id: number) =>
  [t(...translations('broadcast-cup')), t(...translations('broadcast-wave')), t(...translations('broadcast-float'))][id]
const landing = (p: Port, id: number) => (p.landing >> (id * 2)) & 3
const stop = (p: Port, id: number) =>
  [sites[3].name[lang], sites[4].name[lang], t('Баржа', 'Lastkahn', 'Barge'), sites[stopFor[id]].name[lang]][
    landing(p, id)
  ]
const cardStop = (p: Port, id: number) =>
  [t('№ 7', 'Bus 7', 'Bus 7'), sites[4].name[lang], t('Баржа', 'Kahn', 'Barge'), t('Метро', 'Metro', 'Metro')][
    landing(p, id)
  ]
const photo = (id: number) => `<img src="/dead-air/actors/rider-${id}.webp" width="104" height="130" alt="">`
const rows = [0, 1, 2]
const phrase = (id: number) =>
  [t(...translations('bus-stop-cup')), t(...translations('bus-stop-waves')), t(...translations('bus-stop-float'))][id]
const reply = (id: number) =>
  [t(...translations('bus-stop-third')), t(...translations('bus-stop-laugh')), t(...translations('bus-stop-sinker'))][
    id
  ]
const help = (id: number) =>
  [
    t(...translations('bus-stop-mugs')),
    t(...translations('bus-stop-second')),
    t(...translations('bus-stop-lifejacket')),
  ][id]
const benefit = (id: number) =>
  [t(...translations('bus-stop-pulse')), t(...translations('bus-stop-courier')), t(...translations('bus-stop-damage'))][
    id
  ]
export function passengerButton(id: number, done = false) {
  if (!id && !done)
    return btn('rider0', t('Повторить стук Лады', 'Ladas Klopfen nachmachen', 'Repeat Lada’s knock'), 'pr-chat')
  return btn('rider' + id, (done ? '✓ ' : '') + passengerName(id) + '　/　' + handle(id), 'pr-chat')
}
export function localPassengers(p: Port, site: number) {
  return rows
    .filter((id) => bit(p.saved, id) && (site === id || [3, 4, -1, stopFor[id]][landing(p, id)] === site))
    .map((id) => passengerButton(id, bit(p.favours, id)))
    .join('')
}
function measure(i: number, animated = false) {
  return `<span aria-hidden="true" class="pr-dots${animated ? ' rolling' : ''}">${[0, 1, 2, 3]
    .map((n) => `<i class="${!n || n === i + 1 ? 'ink' : ''}" style="--step:${n}"></i>`)
    .join('')}</span>`
}
export function passengerPage(g: Tide, id: number, answer: number, live: boolean) {
  const p = g.p,
    safe = bit(p.saved, id),
    known = bit(p.knocks, id),
    done = bit(p.favours, id)
  const wrong = !known && answer >= 0
  const question = wrong ? t(...translations('bus-stop-count')) : phrase(id)
  const cue = known
    ? done
      ? [t(...translations('bus-stop-go')), t(...translations('bus-stop-call')), t(...translations('bus-stop-vest'))][
          id
        ] +
        ' ' +
        benefit(id)
      : safe && answer !== id
      ? help(id)
      : reply(id)
    : question
  const act = !known
    ? `<p>${t('Ответь тем же ритмом', 'Antworte im gleichen Takt', 'Echo the rhythm')}</p><div class="pr-taps">${[
        0, 1, 2,
      ]
        .map((i) => btn('tapback' + i, measure(i) + ['1 + 2', '1 + 3', '1 + 4'][i], answer === i ? 'missed' : ''))
        .join('')}</div>`
    : safe && !done
    ? answer === id
      ? btn('rider' + id, t('После переклички', 'Nach dem Appell', 'After roll call'), 'hot')
      : btn('lend' + id, benefit(id), 'hot')
    : !safe
    ? `<p>${t(
        'После эвакуации вызови меня из журнала.',
        'Ruf mich nach der Rettung übers Logbuch.',
        'Call me from the log once we’re safe.'
      )}</p>`
    : ''
  const controls =
    act +
    btn('taplisten' + id, measure(id, true) + t(...translations('job-callsign')), 'pr-rhythm') +
    btn('backrider', t('Назад', 'Zurück', 'Back'))
  if (live)
    return `<article class="port-talk" data-script="-3"><div class="pr-script">
 <header><div><small>${sites[id].name[lang]}　/　${handle(id)}</small><h2>${passengerName(id)}</h2></div></header>
 <div data-voice>${cue}</div></div><div class="pr-lines">${controls}</div></article>`
  return `<article class="port-talk pr-rider"><header>${photo(id)}<div><small>${
    safe ? stop(p, id) : sites[id].name[lang]
  }</small><h2>${passengerName(id)}</h2><strong>${handle(id)}</strong></div></header>
 <p data-voice>${cue}</p>${controls}</article>`
}
export const routeLabel = (g: Tide) =>
  !g.p.radio.relay && (g.p.radio.bus || g.p.radio.focus === 1)
    ? t('Метка «Соли»', 'Salz markieren', 'Mark Salt')
    : t('Метка студии', 'Studiomarke', 'Mark studio')
function logEntry(g: Tide, id: number) {
  const p = g.p
  const cue = callFrom(g, id)
  const topic = questionFor(g, cue.person)
  const label = t('Ответить', 'Antworten', 'Reply')
  const answer =
    topic?.source === 'call' && topic.call === id
      ? btn('date' + cue.person, label, '', 'aria-label="' + label + ' · ' + contacts[cue.person][0][lang] + '"')
      : ''
  return `<section class="pr-record">${portrait(cue.person)}<div><strong>${contacts[cue.person][0][lang]}</strong><p>${
    cue.line[lang]
  }</p>${btn('replayfm' + id, (bit(p.heard, id) ? '↻ ' : '● ') + t('Повторить', 'Wiederholen', 'Replay'))}${answer}${
    id === 30 &&
    !p.room &&
    !p.below &&
    p.out < 0 &&
    p.escort < 0 &&
    p.job < 0 &&
    p.train < 0 &&
    !(p.radio.bus && p.radio.relay)
      ? btn('trace', routeLabel(g))
      : ''
  }</div></section>`
}
export function diary(g: Tide) {
  const p = g.p,
    received = calls.filter((q) => bit(p.inbox | p.heard, q.id))
  received.sort(
    (a, b) =>
      Number(b.id === p.lastCall) - Number(a.id === p.lastCall) ||
      Number(bit(p.heard, a.id)) - Number(bit(p.heard, b.id))
  )
  return `<div class="pr-manifest">${rows
    .map(
      (id) =>
        `<button data-action="rider${id}" ${bit(p.saved, id) || bit(p.knocks, id) ? '' : 'disabled'}>${photo(
          id
        )}<span>${passengerName(id)} <em>${bit(p.saved, id) ? '✓' : counts[id]}</em><small>${
          bit(p.saved, id) ? cardStop(p, id) : sites[id].name[lang].split('• ')[1]
        }</small></span></button>`
    )
    .join('')}</div>${received.length ? logEntry(g, received[0].id) : ''}
 ${received.length > 1 ? btn('logcalls', t('Все звонки', 'Alle Anrufe', 'All calls') + ' · ' + received.length) : ''}${
    p.rangeLights
      ? `<section class="pr-dam-log"><b>${t('Створные огни', 'Richtfeuer', 'Leading lights')} · ${p.rangeLights}/2</b>
 <p>${(p.rangeLights === 1 ? lightOn : connected)[lang]}</p>${
          p.rangeLights === 2
            ? t('Поиск +10 м', 'Suche +10 m', 'Scan +10 m')
            : !p.room && !p.below && p.out < 0 && p.escort < 0 && p.job < 0 && p.train < 0
            ? btn('way15', t('К старому маяку', 'Zum alten Turm', 'To the old lighthouse'))
            : ''
        }</section>`
      : ''
  }${grateBook(g)}`
}
export function allCalls(g: Tide) {
  const items = calls.filter((q) => bit(g.p.inbox | g.p.heard, q.id))
  return `<article class="port-talk"><h2 data-voice>${t(...translations('bus-stop-inbox'))}</h2>${btn(
    'pguide',
    t('В журнал', 'Zum Logbuch', 'Back to log')
  )}${items
    .sort((a, b) => Number(bit(g.p.heard, a.id)) - Number(bit(g.p.heard, b.id)))
    .map((c) => logEntry(g, c.id))
    .join('')}</article>`
}

// Keep Lada's two cup strikes intact. Only the bus answers, after the
// same gap as the knock through the floor in the prologue.
export const thirdKnock = 0.5 + (taps[2] - taps[1])
let rhythmBus: GainNode | undefined
export function stopSign() {
  if (!rhythmBus) return
  try {
    rhythmBus.gain.setTargetAtTime(0, rhythmBus.context.currentTime, 0.009)
  } catch {}
  rhythmBus = undefined
}
export function strikeSign(id: number, beat: number, delay = 0, overSpeech = false) {
  const source = sound.output
  if (!source || !sound.hasEffects || document.hidden) return
  try {
    if (!beat || rhythmBus?.context !== source.context) {
      stopSign()
      // The story signal competes with a close-miked voice. Pull the
      // score back just for the answer. Leave the radio puzzle unchanged.
      if (overSpeech) sound.duck(thirdKnock + 0.4)
      rhythmBus = bus(source, overSpeech ? 2.84 : 1)
    }
    const out = rhythmBus
    const ctx = out.context,
      t = ctx.currentTime + delay + 0.012
    if (id === 0 && beat === 2) {
      impulse(out, 'hull', t, -0.44, 0.24, 0.73)
      impulse(out, 'oak', t + 0.006, -0.44, 0.12, 0.86)
      impulse(out, 'hull', t + 0.115, 0.44, 0.048, 0.68)
      return
    }
    const paper = id === 1
    const hit = ctx.createBuffer(1, Math.floor(ctx.sampleRate * (paper ? 0.225 : 0.055)), ctx.sampleRate)
    const data = hit.getChannelData(0)
    let low = 0,
      wet = 0,
      seed = 393 + id * 84 + beat
    for (let n = 0; n < data.length; n++) {
      const dt = n / data.length
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      low += (seed / 2147483648 - 1 - low) * (paper ? 0.19 : 0.39)
      wet += (low - wet) * 0.09
      data[n] =
        (low - wet) *
        (paper ? Math.sin(dt * Math.PI) * (0.6 + 0.4 * Math.sin(dt * (30 + beat * 2))) : Math.exp(-dt * 6))
    }
    play(out, hit, t, paper ? 0.49 : 0.29)
    const hz = [733, 299, 224][id] * (1 + beat * 0.018)
    const parts = [
      [1, 1.52, 2.38, 4.418],
      [1, 1.73],
      [1, 2.8, 4.22],
    ][id]
    parts.forEach((f, i) =>
      tone(
        out,
        t,
        hz * f,
        (paper ? 0.11 : id === 2 ? 0.22 : 0.41) / (1 + i * 0.36),
        (paper ? 0.012 : 0.087) / (1 + i * 0.89),
        { attack: 0.002, pan: beat ? 0.18 : -0.14 }
      )
    )
  } catch {
    /* The same beat is marked visually. */
  }
}
export function callSign(id: number, gap = id) {
  sound.duck(0.35 + 0.5 * (gap + 1))
  strikeSign(id, 0)
  strikeSign(id, 1, (gap + 1) * 0.5)
}
