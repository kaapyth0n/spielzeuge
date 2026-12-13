import { $, btn, fx, lang, say, sound, t } from './ui'
import { tape, save } from './profile'
import { line } from './story'
import { dist, type Point } from './port'
import { Tide } from './tide'
import { chart, type View } from './port-hud'
import { bus, tone } from './synth'
import { den, GingerTrail, scents, type TrailNote, type Paws } from './ginger-trail'
import './ginger.css'

const seconds = () => t(' с', ' s', ' s')
const name = () => t('Рыжий', 'Kater', 'Ginger')
const live = () => t('Камера на ошейнике', 'Halsbandkamera', 'Collar camera')
const run = () => t('Ночной дозор', 'Nachtwache', 'Night watch')
const leap = () => t('Прыжок', 'Sprung', 'Pounce')
const stop = () => t('Вернуться', 'Zurück', 'Return')
const fast = () => t('Рывок', 'Spurt', 'Dash')
const chase = () => t('Мыши', 'Mäuse', 'Mice')
const award = [
  line('Метро · рывок тратит меньше сил', 'Metro · Sprint kostet weniger Kraft', 'Metro · sprint with less effort'),
  line('Эфир · импульс на 2 м шире', 'Funk · Puls reicht 2 m weiter', 'Radio · pulse reaches 2 m further'),
  line('Мотор · байк быстрее на 7 км/ч', 'Motor · Bike 7 km/h schneller', 'Engine · bike gains 7 km/h'),
]
export function pawLoadout() {
  return tape.purr
    ? '<div class="gc-charm"><strong>' +
        t('Брелок Рыжего', 'Anhänger des Katers', 'Ginger’s charm') +
        '</strong>　' +
        award[tape.purr - 1][lang] +
        '</div>'
    : ''
}
const calls = [
  line(
    '«Руслан, придержи двери. Мне ещё два пролёта с этим пианино».',
    '„Ruslan, halt die Tür auf. Noch zwei Treppen mit dem Klavier.“',
    '“Ruslan, hold the doors. Two more flights with this piano.”'
  ),
  line(
    '«Не объявляй мою остановку. Хочу ещё немного послушать, как она играет».',
    '„Sag meine Haltestelle nicht an. Ich will ihr noch ein bisschen zuhören.“',
    '“Skip my stop. I want to hear her play a little longer.”'
  ),
  line(
    '«Последняя. Никто не вышел. Пришлось ехать по кругу до рассвета».',
    '„Endstation. Niemand stieg aus. Wir fuhren bis zum Morgen im Kreis.“',
    '“End of the line. Nobody got off. Had to keep going round till dawn.”'
  ),
]
const messages: Record<TrailNote, ReturnType<typeof line>> = {
  home: line(
    'Ищи след. Замри, чтобы увидеть его.',
    'Bleib stehen, um die Spur zu sehen.',
    'Stand still to reveal the trail.'
  ),
  scent: line('След ведёт к мыши', 'Spur zur Maus', 'Follow the scent'),
  alarm: line('Вспугнул! Отпусти рывок.', 'Erschreckt! Spurt loslassen.', 'Spooked! Release dash.'),
  quiet: line('Ближе', 'Näher', 'Closer'),
  leap: line('Прыгай!', 'Spring!', 'Pounce!'),
  miss: line('Мимо. Подкрадись ближе.', 'Daneben. Näher ran.', 'Missed. Get closer.'),
  last: line('Осталось десять секунд', 'Noch zehn Sekunden', 'Ten seconds left'),
  found: line('Запись поймана', 'Aufnahme geborgen', 'Recording recovered'),
}

let playback: GainNode | undefined
export function clearMouse() {
  if (!playback) return
  try {
    playback.gain.setTargetAtTime(0, playback.context.currentTime, 0.009)
  } catch {}
  playback = undefined
}
export function replayMouse(i: number) {
  if (!calls[i]) return
  clearMouse()
  say(calls[i][lang])
  const out = sound.output
  if (!out || document.hidden) return
  try {
    // The missing piano part on the depot recordings, divided into
    // three phrases so the order the player catches them in is audible.
    const wave = (playback = bus(out, 0.42))
    const t = out.context.currentTime
    const notes = [
      [57, 64, 69, 72, 76, 74],
      [53, 60, 65, 69, 72, 71],
      [52, 59, 64, 68, 71, 69],
    ][i]
    notes.forEach((v, j) => {
      const at = t + j * 0.227,
        hz = 440 * 2 ** ((v - 69) / 12)
      tone(wave, at, hz, 0.92, 0.16, { pan: (j - 2.5) * 0.11, wave: 'triangle', cut: 1800, endCut: 530, attack: 0.004 })
      tone(wave, at, hz * 2.005, 0.46, 0.042, { pan: (j - 2.5) * 0.11, attack: 0.002 })
    })
  } catch {}
}

function chirp(id: number) {
  const out = sound.output
  if (!out || document.hidden) return
  try {
    const amp = bus(out, 0.44)
    const t = amp.context.currentTime
    const note = [330, 392, 493][Math.max(0, id)]
    // A little nasal chirrup at the front of each recovered sample.
    for (const [k, v] of [
      [1, 0.164],
      [2, 0.071],
      [3, 0.024],
    ]) {
      tone(amp, t, note * 0.84 * k, 0.092, v, { to: note * 1.52 * k, glide: 0.081, attack: 0.01, hold: 0.084 })
      tone(amp, t + 0.076, note * 1.52 * k, 0.31, v, { to: note * 0.9 * k, glide: 0.22, attack: 0.01 })
    }
    for (let j = 0; j < 3; j++)
      tone(amp, t + j * 0.114, 35, 0.28, 0.126, { to: 27, glide: 0.19, wave: 'triangle', cut: 210, attack: 0.024 })
  } catch {
    /* playable silently */
  }
}
type Link = { cam: Tide; cat: GingerTrail; pounce: boolean }
export let remote: Link | undefined
let result: GingerTrail | undefined
export let portraitLink: Tide | undefined
export function catPortrait(g: Tide, on: boolean) {
  if (!on) {
    portraitLink = undefined
    return
  }
  portraitLink = new Tide(
    {
      ...g.p,
      x: den.x,
      z: den.z,
      ride: false,
      room: 0,
      below: false,
      bearing: 0,
      yaw: 0,
      out: -1,
      job: -1,
      escort: -1,
      course: 0,
      train: -1,
      van: [],
      radio: { ...g.p.radio, on: false },
    },
    g.crew,
    () => {}
  )
  portraitLink.guards.length = 0
}
export const catClose = (g: Tide) => portraitLink === g
export const catWon = () => tape.pawGift

let lastVoice = 0
export const isCat = (g: Tide) => (remote?.cam === g ? remote.cat : undefined)
export const catNearby = (g: Tide) =>
  tape.clue === 5 &&
  !g.p.room &&
  !g.p.below &&
  g.p.out < 0 &&
  g.p.escort < 0 &&
  g.p.job < 0 &&
  g.p.train < 0 &&
  !g.p.ride &&
  !g.leap.elevated &&
  !g.battle.active &&
  !g.p.radio.on &&
  dist(g.p, den) < 2.06
export function nextDoor() {
  return btn(
    'catlog',
    '07　' + name() + ' · ' + (tape.clue === 5 ? live() : t('Квест', 'Suche', 'Quest') + ' ' + tape.clue + '/5'),
    'pr-wave-log'
  )
}
export function catMarkup() {
  return `<div id="gc-hud">
 <div class="gc-state"><strong>07　${name()}</strong><b id="gc-seconds"></b><div>${chase()} <span id="gc-found"></span></div><i><em></em></i></div>
 <div id="gc-life"></div><div class="gc-controls">
 ${btn('catend', 'M · ' + stop())}
 <button data-port="sprint">⇧ · ${fast()}</button>
 ${btn('catjump', '␣ · ' + leap(), 'gc-leap')}
 </div></div>`
}
export function catMenu() {
  const won = tape.pawGift
  const lost = result?.result === 'lost'
  const count = tape.purr
  const card = won || lost
  const start = t('Играть за Рыжего', 'Kater steuern', 'Play as Ginger')
  const title = won
    ? t('По кругу до рассвета', 'Runden bis zum Morgen', 'Round till dawn')
    : lost
    ? t('Села батарея', 'Akku leer', 'Battery flat')
    : live()
  const old = tape.purr > 0
  const opening = t(
    'Рыжий таскает домой заводных мышей из депо. В каждой по кусочку последней записи с рейса 07. Поймай все три за 89 секунд.',
    'Der Kater schleppt Blechmäuse aus dem Depot an. Jede hat ein Stück der letzten Aufnahme von Linie 07. Fang alle drei in 89 Sekunden.',
    'Ginger keeps bringing clockwork mice home from the depot. Each carries part of the last recording from bus 07. Catch all three in 89 seconds.'
  )
  const explanation = t(
    'Замри, чтобы учуять след. Рывок пугает мышей. Отпусти его в шести метрах и прыгай на зелёный сигнал. После прыжка дай лапам отдохнуть.',
    'Steh still, um die Spur zu wittern. Spurten schreckt Mäuse auf. Lass sechs Meter vorher los und spring bei Grün. Erhol dich nach jedem Sprung.',
    'Stand still to catch the scent. Dashing scares mice. Let go six metres out and pounce on green. Rest between leaps.'
  )
  const text = won
    ? t(
        'Руслан дарит тебе брелок из кабины. Выбери один.',
        'Ruslan schenkt dir einen Anhänger. Such einen aus.',
        'Ruslan offers you a charm from his cab. Pick one.'
      )
    : lost
    ? t('Камера отключилась. На плёнке осталось', 'Die Kamera ist aus. Gerettet', 'Camera offline. You recovered') +
      ' ' +
      result?.count +
      ' / 3.'
    : opening
  const badges = award
    .map((a, i) => btn('catgift' + i, (count === i + 1 ? '✓ ' : '') + a[lang], count === i + 1 ? 'hot' : ''))
    .join('')
  const log =
    card && result
      ? `<p>${chase()}　${result.count} / 3　·　${result.elapsed.toFixed(1)} s　·　${t(
          'Промахи',
          'Fehlsprünge',
          'Misses'
        )} ${result.misses}</p>`
      : ''
  const hard = old ? btn('catstart1', run() + '　30' + seconds()) : ''
  const control = matchMedia('(pointer:coarse)').matches
    ? t('Стик · шаги и бег', 'Stick · Gehen und Laufen', 'Stick · move and run')
    : 'WASD　/　↑↓←→　·　Shift　·　␣'
  const titleLine = `<h2>${title}</h2><p data-voice>${text}</p>`
  return `<article class="gc-sheet">
 ${titleLine}${log}
 ${
   won
     ? '<div class="gc-options">' + badges + '</div>'
     : '<p>' +
       explanation +
       '</p><small>' +
       control +
       '</small><div class="gc-options">' +
       btn('catstart0', start + '　89' + seconds(), 'hot') +
       hard +
       '</div>'
 }
 ${
   old || won
     ? '<div class="gc-lines">' +
       calls.map((v, i) => btn('catlisten' + i, '<b>▶ 0' + (i + 1) + '</b><span>' + v[lang] + '</span>')).join('') +
       '</div>'
     : ''
 }
 ${old && !won ? '<p>' + award[count - 1][lang] + '</p>' : ''}
 ${tape.pawBest ? '<small>' + run() + ' · ' + (tape.pawBest / 100).toFixed(2) + seconds() + '</small>' : ''}
 </article>`
}
export function catPage() {
  result = undefined
  chirp(-1)
}
export function catStart(g: Tide, hard: boolean) {
  if (tape.clue !== 5 || (hard && !tape.purr)) return
  const cat = new GingerTrail(hard, Math.floor(g.p.clock) % 89, (note, id) => {
    const now = performance.now()
    if (note === 'found') {
      chirp(id)
      replayMouse(id)
      lastVoice = now
    }
    if (note === 'leap') fx('jump')
    if (note === 'scent' && cat.elapsed > 1) fx('select')
    if (note === 'alarm' || note === 'last') {
      fx('hit')
      if (now - lastVoice > 2800) {
        say(messages[note][lang])
        lastVoice = now
      }
    }
  })
  const p = {
    ...g.p,
    x: cat.x,
    z: cat.z,
    ride: false,
    room: 0 as const,
    below: false,
    clock: g.p.clock,
    bearing: 0,
    yaw: Math.PI,
    out: -1,
    job: -1,
    escort: -1,
    train: -1,
    course: 0,
    van: [],
    radio: { ...g.p.radio, on: false },
  }
  const cam = new Tide(p, g.crew, () => {})
  cam.guards.length = 0
  remote = { cat, cam, pounce: false }
  cat.life = 2
  result = undefined
  $('#port').classList.add('gc-active')
  say(name() + '. ' + messages.home[lang])
}
export function unlink() {
  remote = undefined
  $('#port')?.classList.remove('gc-active')
}
export function claim(i: number) {
  if (i < 0 || i > 2 || !tape.pawGift) return
  tape.pawGift = false
  const first = !tape.purr
  tape.purr = i + 1
  if (first) {
    tape.xp += 225
    tape.cash += 120
  }
  save()
  fx('coin')
  say(award[i][lang])
}
export function catTick(elapsed: number, input: Omit<Paws, 'jump'>) {
  if (!remote) return
  const { cat: a, cam: g } = remote
  for (let dt = elapsed / 1000; dt > 0; dt -= 1 / 60) {
    a.tick(Math.min(dt, 1 / 60), { ...input, jump: remote.pounce })
    remote.pounce = false
  }
  g.p.x = a.x
  g.p.z = a.z
  g.p.clock += elapsed / 1000
  g.p.bearing = 0
  g.p.yaw = a.yaw
  if (a.result) {
    result = a
    if (a.result === 'won') {
      tape.pawGift = true
      if (a.hard) {
        const n = Math.round(a.elapsed * 100)
        if (!tape.pawBest || n < tape.pawBest) tape.pawBest = n
      }
      save()
    }
    unlink()
    return true
  }
  return false
}
export function catFrame(c: CanvasRenderingContext2D, view: View, w: number, h: number) {
  if (!remote) return
  const { cat: a, cam: g } = remote
  $('#port').classList.add('gc-active')
  if (view) {
    view.draw(g, 0, w, h)
    c.clearRect(0, 0, w, h)
  } else chart(c, g, 'flat')
  c.save()
  const target = a.closest
  const d = target ? dist(a, target) : 100
  const green = a.scent === target && d < 4.2 && a.cooldown < 0.01 && target && !target.alarm
  const arrow = target ? Math.atan2(a.scent.x - a.x, a.z - a.scent.z) : 0
  const s = Math.min(w, h) / 49
  const pixel = (q: Point, y: number) => {
    if (!view) return [w * 0.5 + (q.x - a.x) * s, h * 0.5 + (q.z - a.z) * s]
    const u = view.project(q, y)
    return u ? [u.x * w, u.y * h] : undefined
  }
  const mark = (x: number, y: number, r: number, col: string) => {
    c.fillStyle = col
    c.strokeStyle = '#19112f'
    c.lineWidth = 2
    c.beginPath()
    c.arc(x, y, r, 0, Math.PI * 2)
    c.fill()
    c.stroke()
  }
  for (const m of a.mice) {
    if (m.found) continue
    const p = pixel(m, 0.73)
    if (!p) continue
    mark(p[0], p[1], 5, m.alarm ? '#ff365f' : scents[m.id])
    if (!view) mark(p[0], p[1], 8, scents[m.id])
  }
  const o = pixel(a, 0.12) ?? [w * 0.5, h * 0.6]
  if (!view) {
    const [x, y] = o
    mark(x, y, 10, '#ff9b4e')
    c.fillStyle = '#ffae73'
    for (const side of [-1, 1]) {
      c.beginPath()
      c.moveTo(x + side * 9, y - 3)
      c.lineTo(x + side * 8, y - 15)
      c.lineTo(x + side * 1, y - 7)
      c.fill()
      c.fillStyle = '#192137'
      c.fillRect(x + side * 4 - 1, y - 3, 2, 4)
      c.fillStyle = '#ffae73'
    }
  }
  if (target) {
    const radius = Math.min(80, Math.min(w, h) * 0.123)
    const tint = green ? '#57ffb0' : target.alarm ? '#ff5a78' : scents[target.id]
    if (a.sniff > 0 || d < 6.8) {
      c.save()
      c.translate(o[0], o[1])
      c.rotate(arrow)
      c.fillStyle = tint
      c.strokeStyle = '#160b2c'
      c.lineWidth = 2
      c.beginPath()
      c.moveTo(-10, -radius + 7)
      c.lineTo(0, -radius - 13)
      c.lineTo(10, -radius + 7)
      c.lineTo(0, -radius + 3)
      c.closePath()
      c.fill()
      c.stroke()
      c.restore()
    }
    const msg = green
      ? messages.leap[lang]
      : a.life > 0
      ? a.log === 'found'
        ? calls[a.last][lang]
        : messages[a.log][lang]
      : a.sniff > 0
      ? messages.scent[lang]
      : messages.home[lang]
    const el = $('#gc-life')
    const line =
      msg +
      ((a.log === 'found' && a.life > 0) || (a.sniff <= 0 && !green) ? '' : '　' + Math.ceil(d) + t(' м', ' m', ' m'))
    if (el.innerText !== line) el.innerText = line
    el.style.color = tint
  }
  const set = (sel: string, v: string) => {
    if ($(sel).innerText !== v) $(sel).innerText = v
  }
  set('#gc-found', a.count + ' / 3')
  set('#gc-seconds', Math.ceil(a.remaining) + seconds())
  $('.gc-state em').style.width = a.charge * 100 + '%'
  $('.gc-leap').classList.toggle('can', !!green)
  $('.gc-leap').classList.toggle('waiting', a.cooldown > 0)
  c.restore()
}
