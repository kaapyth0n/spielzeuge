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
  [t('Лада', 'Lada', 'Lada'), t('Майя', 'Maya', 'Maya'), t('Егор', 'Egor', 'Egor')][id]
const handle = (id: number) =>
  [t('Эмаль', 'Emaille', 'Enamel'), t('Волна', 'Welle', 'Wave'), t('Поплавок', 'Schwimmer', 'Float')][id]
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
  [
    t(
      'Два удара ложкой по кружке. Сразу друг за другом. Так папа звал меня к столу.',
      'Zweimal mit dem Löffel an die Tasse. Direkt hintereinander. So rief Papa mich zum Essen.',
      'Two taps of a spoon on a mug. No gap. That was Dad calling me to dinner.'
    ),
    t(
      'Я складываю море из старых афиш. Волна, пауза, волна. Покажешь, как у тебя?',
      'Ich falte das Meer aus alten Plakaten. Welle, Pause, Welle. Wie geht das bei dir?',
      'I fold old movie posters into the sea. One wave, a beat of silence, another wave. Your turn.'
    ),
    t(
      'Слышишь, как поплавок бьётся о причал? Две доли тишины между ударами. Так мы с учительницей перестукивались через стенку.',
      'Der Schwimmer stößt gegen den Steg. Zwei Schläge Pause dazwischen. So klopften meine Lehrerin und ich durch die Wand.',
      'Hear my float hit the pier? Two beats of silence between taps. My teacher and I used to talk through the wall that way.'
    ),
  ][id]
const reply = (id: number) =>
  [
    t(
      'Точно! Только ты тоже слышишь третий? Он идёт снизу. Мы нижний этаж в первую ночь потеряли.',
      'Genau! Hörst du den dritten? Der kommt von unten. Das Stockwerk stand schon in der ersten Nacht unter Wasser.',
      'That’s it! Can you hear the third one too? It comes from below. We lost that floor the first night.'
    ),
    t(
      'А потом из пустой будки киномеханика смех. Я наверх. Там только маленький приёмник и две мокрые батарейки.',
      'Dann lachte es im leeren Vorführraum. Ich rannte hoch. Nur ein kleines Radio und zwei nasse Batterien.',
      'Then someone laughed in the empty projection booth. I ran up. Just a little radio and two wet batteries.'
    ),
    t(
      'Ночью поплавок дёрнуло. К леске билет привязан. Маршрут семь, место у окна. Кто ж на дне ездит?',
      'Nachts zog etwas am Schwimmer. An der Schnur hing ein Fahrschein. Linie sieben, Fensterplatz. Wer fährt da unten?',
      'Last night the float dipped. A ticket was tied to the line. Route seven, window seat. Who rides down there?'
    ),
  ][id]
const help = (id: number) =>
  [
    t(
      'Все кружки на столе. Одна у самого края, жду папу. А ты дай сюда рацию, я перепаяю контакт.',
      'Alle Tassen sind gedeckt. Eine am Rand für Papa. Gib mir dein Funkgerät, ich löte den Kontakt nach.',
      'I laid out all the mugs. One on the end for Dad. Hand me your radio, I’ll solder the loose contact.'
    ),
    t(
      'Устроила второй сеанс. Первый ряд встал, чтобы всем было видно море. Оставь мне список адресов, я прозвоню их до старта.',
      'Wir spielen jetzt zweimal. Die erste Reihe steht auf, damit alle das Meer sehen. Gib mir die Adressen. Ich rufe vor der Abfahrt an.',
      'We added a second show. The front row stood up so everyone could see the sea. Leave your delivery list. I’ll call ahead.'
    ),
    t(
      'Поспал без ручки под щекой. Непривычно. Теперь вяжу из поплавков жилеты. Тебе оставить один для метро?',
      'Ohne Türgriff an der Wange geschlafen. Ungewohnt. Ich knüpfe Westen aus Schwimmern. Willst du eine für die Metro?',
      'Slept without a door handle against my cheek. Felt strange. I’m tying floats into life jackets. Want one for the metro?'
    ),
  ][id]
const benefit = (id: number) =>
  [
    t('Импульс при эскорте на 1 с быстрее', 'Puls bei Eskorte 1 s früher bereit', 'Escort pulse recharges 1 s sooner'),
    t('На доставку ещё 4 с', '4 s mehr pro Lieferung', '4 extra seconds per delivery'),
    t(
      'Вода в метро наносит на 40% меньше урона',
      '40 % weniger Wasserschaden in der Metro',
      '40% less water damage in the metro'
    ),
  ][id]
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
  const question = wrong
    ? t(
        'Почти. Посчитай, сколько долей тишины между ударами.',
        'Fast. Zähle die Pausen zwischen den Schlägen.',
        'Almost. Count the silent beats between the taps.'
      )
    : phrase(id)
  const cue = known
    ? done
      ? [
          t('Готово. Попробуй с группой.', 'Fertig. Versuchs mit einer Gruppe.', 'All set. Try it on an escort.'),
          t('Звонки за мной. Удачи!', 'Ich rufe an. Viel Glück!', 'I’ll make the calls. Good luck!'),
          t(
            'Затяни по бокам, и можно в воду.',
            'Zieh die Seiten fest, dann ab ins Wasser.',
            'Tighten the sides before you go in.'
          ),
        ][id] +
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
    btn('taplisten' + id, measure(id, true) + t('Позывной', 'Rufzeichen', 'Call sign'), 'pr-rhythm') +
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
  return `<article class="port-talk"><h2 data-voice>${t('Входящие', 'Anrufliste', 'Received calls')}</h2>${btn(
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
