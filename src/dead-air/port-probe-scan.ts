import { clamp, dist, lineOfSight, type Point } from './port'
import { line, type Text } from './story'
import { cells, type Tide } from './tide'
import {
  chapters,
  fieldObjects,
  frequencies,
  maxFreq,
  minFreq,
  stage,
  type Mark,
  type RadioSave,
} from './port-probe-state'

export type Fix = Point & { radius: number }
export const clue = {
  nika: 1,
  mixer: 2,
  tape: 4,
  kira: 8,
  jukebox: 16,
  ticket: 32,
  horn: 64,
  contact: 128,
  reply: 256,
  cut: 512,
}

export function radioObjects(g: Tide) {
  return fieldObjects.map((o, i) => ({ ...o, known: !!(g.p.radio.seen & (1 << i)) }))
}
export function radioNear(g: Tide) {
  const p = g.p
  if (p.below || p.room) return
  return fieldObjects.find((o) => dist(o, p) < 2.64 && lineOfSight(o, p))?.id
}

const north = (p: Point, q: Point) => Math.atan2(q.x - p.x, p.z - q.z)
const vec = (angle: number) => ({ x: Math.sin(angle), z: -Math.cos(angle) })
const cross = (a: Point, b: Point) => a.x * b.z - a.z * b.x
const angle = (d: number) => Math.atan2(Math.sin(d), Math.cos(d))
function circle(a: Mark, length: number, radius: number): Fix {
  const v = vec(a.bearing)
  return { x: Math.round((a.x + length * v.x) / 4) * 4, z: Math.round((a.z + length * v.z) / 4) * 4, radius }
}

// Cross rays, not lines. Reject intersections behind the listener and short
// baselines that would magnify antenna error. No true target is used here.
export function triangulate(marks: Mark[]): Fix | undefined {
  let best: Fix | undefined
  for (let i = 0; i < marks.length; i++) {
    const a = marks[i]
    if (a.range && (!best || best.radius > 8)) best = circle(a, a.range, 8)
    for (let j = 0; j < i; j++) {
      const b = marks[j]
      if (dist(a, b) < 12) continue
      const u = vec(a.bearing),
        v = vec(b.bearing),
        base = { x: b.x - a.x, z: b.z - a.z }
      const span = cross(u, v)
      if (Math.abs(span) < 0.17) continue
      const left = cross(base, v) / span,
        right = cross(base, u) / span
      if (Math.min(left, right) < 0 || Math.max(left, right) > 245) continue
      const radius = Math.ceil(4 + (0.019 * (left + right)) / Math.abs(span))
      if (!best || radius < best.radius) best = circle(a, left, Math.min(radius, 28))
    }
  }
  return best
}

export function paired(r: RadioSave) {
  return frequencies(r).every((f) => r.marks.some((m) => m.freq === f))
}
export function traced(r: RadioSave) {
  const source = fieldObjects[stage(r)]
  return !!source && stage(r) < 3 && paired(r) && (!!triangulate(r.marks) || r.marks.some((m) => dist(m, source) < 8))
}

const tuning = [
  line('Семь щелчков вниз от 89,9.', 'Sieben Schritte unter 89,9.', 'Seven clicks down from 89.9.'),
  line('Четырнадцать щелчков вверх от 89,9.', 'Vierzehn Schritte über 89,9.', 'Fourteen clicks up from 89.9.'),
]
const leads = [
  line(
    'Ника ждёт в студии. Под оранжевой лампой кассета Веры.',
    'Nika wartet im Studio. Veras Kassette liegt unter der orangefarbenen Lampe.',
    'Nika is in the studio. Vera’s tape is under the orange lamp.'
  ),
  line(
    'В «Соли» остался чек. Сверь его с радиолой.',
    'Im Imbiss Salz liegt ein Bon. Vergleich ihn mit der Musikbox.',
    'Check the receipt against the jukebox at Salt.'
  ),
]
export function radioLead(r: RadioSave): Text {
  const n = stage(r)
  if (n === 3)
    return r.vera === 1
      ? line(
          'Вера прикрывает группы и берег.',
          'Vera schützt Gruppen und Ufer.',
          'Vera covers escorts and the waterfront.'
        )
      : line(
          'Личная волна 89,9. Пешком импульс заряжается быстрее.',
          'Privat auf 89,9. Zu Fuß lädt der Puls schneller.',
          'Private line 89.9. Faster pulse recharge on foot.'
        )
  if (n === 2) {
    if (!r.marks.length)
      return line(
        'Две полосы. Сними по лучу на 88,8 и 91,0.',
        'Zwei Bänder. Peile auf 88,8 und 91,0.',
        'Get a bearing on both 88.8 and 91.0.'
      )
    if (!paired(r))
      return r.marks[0].freq === 888
        ? line('Второй голос на 91,0.', 'Zweite Stimme auf 91,0.', 'Second voice on 91.0.')
        : line('Второй голос на 88,8.', 'Zweite Stimme auf 88,8.', 'Second voice on 88.8.')
    return line('Слышны обе полосы.', 'Beide Bänder hörbar.', 'Both bands received.')
  }
  return r.clues & (n === 0 ? clue.nika | clue.mixer | clue.tape : clue.kira | clue.ticket | clue.jukebox)
    ? tuning[n]
    : leads[n]
}

const located = [
  line(
    'Ищи красную трубку за западным складом.',
    'Such den roten Hörer hinter dem Westlager.',
    'Find the red handset behind the western warehouse.'
  ),
  line(
    'Шкаф с жёлтыми полосами на северном берегу.',
    'Gelb gestreifter Schaltkasten am Nordufer.',
    'Yellow-striped cabinet on the north bank.'
  ),
  line('Оранжевый буй у южных перил.', 'Orange Boje am südlichen Geländer.', 'Orange buoy by the south railing.'),
]

export function radioObjective(r: RadioSave): Text {
  if (traced(r)) return located[stage(r)]
  if (r.marks.length && paired(r))
    return line(
      'Сместись вбок на 12 м. Пересеки лучи.',
      'Geh 12 m zur Seite. Kreuze die Peilstrahlen.',
      'Move 12 m sideways. Cross the bearings.'
    )
  return radioLead(r)
}

// The horn is a real second transmitter, not a random penalty. It rebroadcasts
// the emergency service 0.38 s late and can be nulled by turning away from it.
export function reception(g: Tide) {
  const p = g.p,
    r = p.radio,
    n = stage(r)
  const target = fieldObjects[n],
    horn = fieldObjects[3]
  const active = r.loadUntil > p.clock
  const bands = frequencies(r)
  const freq = bands.length === 2 && r.freq > 899 ? bands[1] : bands[0] ?? 899
  const delta = Math.abs(r.freq - freq)
  const echoDelta = Math.abs(r.freq - (n === 1 ? 914 : 899))
  const live = r.on && !p.room && !p.below && n < 3
  const arc = angle(north(p, target) - p.bearing)
  const reflection = angle(north(p, horn) - p.bearing)
  const distance = dist(p, target)
  const wall = live && !lineOfSight(p, target)
  const front = (a: number) => 0.13 + 0.87 * Math.max(0, Math.cos(a * 0.5)) ** 7
  const band = live ? 1 / (1 + delta * delta * 1.6) : 0
  const noise = clamp(0.06 + g.speed * 0.024 + (p.ride ? 0.24 : 0) + (wall ? 0.075 : 0) + g.swell * 0.07, 0, 1)
  const gain = (1 / (1 + distance / 83)) * (wall ? 0.71 : 1)
  const direct = band * gain * front(arc)
  const echo =
    live && !active && !r.muted
      ? ((0.79 / (1 + (echoDelta / 1.26) ** 2)) * front(reflection)) / (1 + dist(p, horn) / 95)
      : 0
  const final = n === 3 && r.on && !p.room && !p.below
  const signal = final ? 0.53 / (1 + delta * delta * 1.6) : clamp(direct * (1 - noise * 0.51), 0, 1)
  const masked = echo > direct * 1.01 && echo > 0.048
  const echoPan = Math.sin(reflection)
  const directPan = final ? 0 : Math.sin(arc)
  const pan = masked ? echoPan : signal < 0.047 ? 0 : directPan
  const close = distance <= 6
  const still = g.speed < 1.6 && !p.ride
  const aligned = Math.abs(arc) < 0.5 || close
  const usable = live && delta === 0 && still && aligned && !masked
  return {
    freq,
    live,
    active,
    arc,
    pan,
    signal,
    echo,
    noise,
    masked,
    still,
    aligned,
    usable,
    wall,
    distance,
    directPan,
    echoPan,
  }
}

function hint(g: Tide, s: ReturnType<typeof reception>, ready: boolean): Text {
  const p = g.p,
    r = p.radio
  if (!s.live) return radioObjective(r)
  if (p.ride)
    return line(
      'Сойди с байка. Мотор забивает эфир.',
      'Steig ab. Der Motor stört den Empfang.',
      'Dismount. Engine noise drowns the signal.'
    )
  if (s.masked && r.freq === s.freq)
    return line(
      'Эхо сильнее. Сместись или выключи рупор за домом рядом с «Солью».',
      'Echo zu stark. Geh weiter oder schalte den Lautsprecher hinter dem Nachbarhaus vom Salz aus.',
      'Echo too strong. Move or silence the horn behind the building next to Salt.'
    )
  if (s.masked)
    return line(
      'Задержка 380 мс. Отвернись от эха или смени волну.',
      '380 ms Echo. Dreh dich weg oder wechsle die Frequenz.',
      '380 ms delay. Turn away from the echo or retune.'
    )
  if (s.freq !== r.freq) return radioObjective(r)
  if (!s.aligned) {
    if (Math.abs(s.arc) > 2.58)
      return line('Волна за спиной. Развернись.', 'Signal von hinten. Dreh dich um.', 'Signal behind you. Turn around.')
    return s.arc < 0
      ? line('Левее. Ищи пик.', 'Weiter links. Such das Maximum.', 'Turn left. Find the peak.')
      : line('Правее. Ищи пик.', 'Weiter rechts. Such das Maximum.', 'Turn right. Find the peak.')
  }
  if (traced(r)) return located[stage(r)]
  if (!s.still) return line('Остановись для замера.', 'Bleib zum Peilen stehen.', 'Stand still to take a bearing.')
  if (!ready) return line('Держи направление.', 'Richtung halten.', 'Hold this heading.')
  if (r.marks.length && r.marks.every((m) => dist(m, p) < 12) && s.distance > 7) return radioObjective(r)
  return line('Есть чистый сигнал. Сними луч.', 'Klares Signal. Peilung speichern.', 'Clear signal. Take a bearing.')
}

function beat(t: number) {
  const s = ((t % 2.46) + 2.46) % 2.46
  return s < 0.92 ? Math.max(0, 1 - (s % 0.32) / 0.18) : 0
}
/** Read-only, safe for the HUD, map, sound and 3D views to poll independently. */
export function probe(g: Tide) {
  const r = g.p.radio,
    n = stage(r),
    s = reception(g)
  const ready = s.usable && r.lock >= 0.99
  return {
    on: r.on,
    freq: r.freq,
    stage: n,
    title: chapters[n],
    signal: s.signal,
    echo: s.echo,
    pan: s.pan,
    noise: s.noise,
    lock: r.lock,
    ready,
    peak: r.peak,
    beat: beat(g.p.clock) * Math.sqrt(s.signal),
    echoBeat: beat(g.p.clock - 0.38) * Math.sqrt(s.echo),
    marks: r.marks,
    fix: triangulate(r.marks),
    hint: hint(g, s, ready),
    objective: radioObjective(r),
    remaining: Math.max(0, Math.ceil(r.loadUntil - g.p.clock)),
    canBoost: s.live && !g.p.ride && r.freq === s.freq && (s.active || cells(g.p) > 0),
  }
}

export function radioToggle(g: Tide) {
  const r = g.p.radio
  r.on = !r.on
  r.lock = r.peak = 0
  g.inform({
    message: r.on ? radioObjective(r) : line('Приёмник выключен', 'Empfänger aus', 'Receiver off'),
    fx: 'select',
  })
}
export function tune(g: Tide, delta: number) {
  const r = g.p.radio
  if (!Number.isFinite(delta)) return
  const freq = clamp(r.freq + Math.round(delta), minFreq, maxFreq)
  if (r.on && r.freq === freq) return
  r.on = true
  r.freq = freq
  r.lock = r.peak = 0
}

function ray(g: Tide, boost: boolean, s: ReturnType<typeof reception>): Mark {
  const p = g.p,
    source = fieldObjects[stage(p.radio)]
  // The maximum angular error is bounded, so the search area cannot be
  // silently biased by noisy samples taken against a wall.
  const skew = boost ? 0 : Math.sin(p.x * 0.67 + p.z * 0.319) * (0.004 + (s.wall ? 0.006 : 0)) - 0.014 * s.arc
  return {
    x: p.x,
    z: p.z,
    bearing: north(p, source) + skew,
    freq: s.freq,
    range: boost ? Math.max(1, Math.round(s.distance / 4) * 4) : 0,
  }
}
export function listen(g: Tide, boost = false) {
  const p = g.p,
    r = p.radio,
    s = reception(g)
  function tell(message: Text, ok = false) {
    g.inform({ message, fx: ok ? 'coin' : 'select' })
    return ok
  }
  if (r.vera && r.on && r.freq === 899 && !p.room && !p.below)
    return tell(
      r.vera === 1
        ? line(
            '«Вера на связи. Вижу оба моста. Дам ложный вызов для группы или у воды».',
            '„Hier Vera. Beide Brücken in Sicht. Ich lenke die Patrouille bei Gruppen oder am Wasser ab.“',
            '“Vera here. Both bridges in sight. I’ll cover your escort or draw the patrol off at the water.”'
          )
        : line(
            '«Ника, сыграй ту, где в конце шипит иголка. Я под неё снова засыпаю».',
            '„Nika, spiel die Platte, bei der am Ende die Nadel rauscht. Dazu kann ich wieder einschlafen.“',
            '“Nika, play the one where the needle hisses at the end. I can fall asleep to that again.”'
          )
    )
  if (!s.live) return tell(radioObjective(r))
  if (p.ride) return tell(hint(g, s, false))
  if (boost && r.freq !== s.freq)
    return tell(line('Сначала поймай несущую.', 'Stell zuerst die Trägerfrequenz ein.', 'Tune to the carrier first.'))
  if (!boost && (!s.usable || r.lock < 0.99)) return tell(hint(g, s, false))
  if (boost && !s.active && cells(p) < 1)
    return tell(
      line(
        'Нет свободной батареи. Сними два луча пешком.',
        'Keine Zelle frei. Peile zweimal zu Fuß.',
        'No spare cell. Take two bearings on foot.'
      )
    )
  const m = ray(g, boost, s)
  if (r.marks.some((a) => a.freq === m.freq && a.range >= m.range && dist(m, a) < 4)) return tell(radioObjective(r))
  if (boost && !s.active) {
    r.loadUntil = p.clock + 14
    if (r.relay !== 2) g.patrol.broadcast(g, 31, 4.5)
  }
  // Keep the longest useful baselines and avoid erasing the other band.
  if (r.marks.length >= 6) {
    const same = r.marks.findIndex((a) => a.freq === m.freq && !a.range)
    r.marks.splice(same < 0 ? 0 : same, 1)
  }
  r.marks.push(m)
  r.lock = 0
  if (boost)
    return tell(
      r.relay === 2 || g.active(6)
        ? line(
            'Дальность получена. Передача скрыта.',
            'Entfernung gemessen. Sendung getarnt.',
            'Range measured. Transmission masked.'
          )
        : line(
            'Дальность получена. Патруль слышит передачу.',
            'Entfernung gemessen. Die Patrouille hört mit.',
            'Range measured. Patrols can hear you.'
          ),
      true
    )
  return tell(radioObjective(r), true)
}

export function radioTick(g: Tide, dt: number) {
  const p = g.p,
    r = p.radio
  if (!r || p.room || p.below) return
  if (r.loadUntil > p.clock + 14) r.loadUntil = 0
  if (r.nextCover > p.clock + 19) r.nextCover = 0
  for (let i = 0; i < fieldObjects.length; i++) {
    const o = fieldObjects[i]
    if (dist(o, p) < 4 && lineOfSight(o, p)) r.seen |= 1 << i
  }
  if (r.on) {
    const s = reception(g)
    r.lock = s.usable
      ? Math.min(1, r.lock + dt * (s.wall && !(r.clues & clue.mixer) ? 1.1 : 1.75))
      : Math.max(0, r.lock - dt * 3)
    r.peak = Math.max(r.peak, s.signal)
    if (r.vera === 2 && r.freq === 899 && !p.ride) g.cooldown = Math.max(0, g.cooldown - dt * 0.72)
  }
  // A dispatch decision has persistent gameplay effects on real escorts,
  // independent of whether the receiver overlay happens to be open.
  const barge = r.vera === 1 && Math.abs(p.z) < 17
  if (g.patrol.threat && (barge || (p.escort >= 0 && (r.bus === 1 || r.vera === 1))) && p.clock >= r.nextCover) {
    const doubled = p.escort >= 0 && r.bus === 1 && r.vera === 1
    let used = false
    for (const guard of g.guards) {
      if (guard.stun || (dist(p, guard) > 14 && (!g.tail || dist(g.tail, guard) > 14))) continue
      guard.stun = doubled ? 5 : 3.6
      // The false call sends the unit back to its own route. It cannot
      // wake up directly behind the same group and hit the last walker.
      guard.lock = Math.max(guard.lock, doubled ? 11 : 9)
      guard.alert = guard.pursuit = 0
      used = true
    }
    if (used) {
      r.nextCover = p.clock + (doubled ? 12 : 19)
      g.inform({
        message:
          r.vera === 1
            ? line(
                'Вера уводит патруль к воде.',
                'Vera lockt die Patrouille ans Wasser.',
                'Vera draws the patrol to the water.'
              )
            : line('Автобус подаёт ложный вызов.', 'Der Bus sendet einen Fehlalarm.', 'The bus sends a decoy call.'),
        fx: 'boost',
      })
    }
  }
}
