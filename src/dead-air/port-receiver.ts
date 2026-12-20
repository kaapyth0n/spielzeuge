import { $, btn, icon, lang, t } from './ui'
import { probe, radioObjects, minFreq, maxFreq } from './port-probe'
import { dist, lineOfSight, route, type Point } from './port'
import { crossings } from './port-flow'
import type { Tide } from './tide'
import { fieldObjects, openLine, readings, type RadioSave } from './port-probe-state'
import { clue, traced } from './port-probe-scan'

type C = CanvasRenderingContext2D
const frequency = (v: number) => (v / 10).toFixed(1).replace('.', lang === 'en' ? '.' : ',')
const unit = () => t('МГц', 'MHz', 'MHz')
export const tuningLabel = () => t('Частота', 'Frequenz', 'Frequency')
export const scannerName = () => t('Приёмник', 'Empfänger', 'Receiver')
const signals = () => [t('Телефон', 'Telefon', 'Phone'), t('Шкаф', 'Kasten', 'Cabinet'), t('Буй', 'Boje', 'Buoy')]
function signalTabs() {
  return signals()
    .map(
      (name, i) =>
        `<button type="button" class="pr-channel" data-port="airline${i}" aria-pressed="false" hidden><span>${name}</span><b aria-hidden="true"></b></button>`
    )
    .join('')
}
function notebooks(r: RadioSave, active: number) {
  const box = $('#pr-channels')
  const band = $('#pr-band')
  const done = active === 3
  box.hidden = done
  band.hidden = !done
  if (done) return
  const names = signals()
  for (let n = 0; n < 3; n++) {
    const button = box.children[n] as HTMLButtonElement
    const solved = !![r.bus, r.relay, r.vera][n]
    const hide = !solved && !openLine(r, n)
    if (button.hidden !== hide) button.hidden = hide
    if (hide) continue
    const marks = readings(r, n)
    const located = traced(r, n)
    const tag = solved ? '✓' : located ? '◆' : marks.length ? String(marks.length) : ''
    const state = String(n === active) + tag
    if (button.dataset.state === state) continue
    button.dataset.state = state
    button.disabled = solved
    button.setAttribute('aria-pressed', String(n === active))
    button.querySelector('b')!.textContent = tag
    const info = solved
      ? t('Линия подключена', 'Angeschlossen', 'Connected')
      : located
        ? t('Сигнал найден', 'Signal geortet', 'Signal located')
        : t('Пеленги', 'Peilungen', 'Bearings') + ' ' + marks.length
    button.title = names[n] + ' · ' + info
    button.setAttribute('aria-label', button.title)
  }
}
export function recPanel() {
  const tune = tuningLabel()
  const passive = t('Пеленг', 'Peilen', 'Bearing')
  const active = t('Запрос', 'Impuls senden', 'Ping')
  return `<button type="button" class="pr-open" data-port="receiver" aria-pressed="false" aria-label="${scannerName()} · T" title="${scannerName()} · T">${icon(
    'radio'
  )}<span>FM</span><kbd>T</kbd></button>
  <div id="pr-rec" hidden>
    <div class="pr-rec-top">
      <small id="pr-band" hidden></small>
      <div id="pr-channels" role="group" aria-label="${t(
        'Записанные сигналы',
        'Empfangene Signale',
        'Signal notebooks'
      )}">${signalTabs()}</div>
      <button type="button" data-port="manual" title="${t(
        'Как искать сигнал',
        'Signal finden',
        'Finding signals'
      )}" aria-label="${t('Как искать сигнал', 'Signal finden', 'Finding signals')}">?</button>
      <button type="button" data-port="receiver" aria-label="${t(
        'Выключить приёмник',
        'Empfänger ausschalten',
        'Turn receiver off'
      )}">${icon('cross')}</button>
    </div>
    <div class="pr-grille">
      <strong id="pr-number"></strong>
      <canvas id="pr-wave" width="456" height="88" aria-hidden="true"></canvas>
    </div>
    <div class="pr-rec-scale">
      <button type="button" data-port="dialdown" title="${tune} − (Z)" aria-label="${tune} −">−</button>
      <label><input id="pr-frequency" type="range" min="${minFreq}" max="${maxFreq}" step="1" aria-label="${tune}"></label>
      <button type="button" data-port="dialup" title="${tune} + (X)" aria-label="${tune} +">+</button>
    </div>
    <div class="pr-rec-actions">
      <button type="button" data-port="measure"><kbd>F</kbd> ${passive}</button>
      <button type="button" data-port="ping"><kbd>V</kbd> ${active} <span>ϟ</span></button>
    </div>
    <div id="pr-station"><span id="pr-advice" aria-live="polite"></span><b id="pr-distance"></b></div>
  </div>`
}
export function readout(r: RadioSave) {
  return frequency(r.freq) + ' ' + unit()
}

function scope(g: Tide, s: ReturnType<typeof probe>) {
  const c = $<HTMLCanvasElement>('#pr-wave').getContext('2d')!
  const w = c.canvas.width,
    h = c.canvas.height
  const time = g.p.clock
  c.clearRect(0, 0, w, h)
  c.fillStyle = '#befff321'
  for (let x = 0; x < w; x += 24) c.fillRect(x, 0, 1.3, h)
  for (let y = 8; y < h; y += 17) c.fillRect(0, y, w, 1.3)
  c.fillStyle = '#83ffe544'
  c.fillRect(w * 0.5 - 2, 0, 4, h)
  const colour = s.ready ? '#fdff9e' : '#72ffe3'
  for (let band = 1; band >= 0; band--) {
    const scale = band ? s.echo : s.signal
    const amplitude = (0.085 + (band ? s.echoBeat : s.beat) * 0.42 + scale * 0.52) * 35
    c.lineWidth = band ? 1.9 : 3.1
    c.strokeStyle = band ? '#ff648a' : colour
    const shift = band ? time - 0.38 : time
    c.beginPath()
    for (let i = 0; i < w; i += 2) {
      const offset = (i - w * 0.5) / w - s.pan * 0.27
      const peak = Math.exp(-21 * offset * offset)
      const wave = Math.cos(i * 0.19 + shift * 26) * 0.65 + Math.cos(i * 0.4 + shift * 14) * 0.3
      const noise = (s.noise + 0.1) * Math.cos(i * 16.51 + shift * 1113) * Math.sin(i + shift * 51) * 21
      c.lineTo(i, h * 0.49 + wave * (amplitude * peak + scale * 11) + noise)
    }
    c.stroke()
  }
  c.fillStyle = colour
  c.fillRect(0, h - 7, w * s.lock, 7)
  const x = w * (0.5 + s.pan * 0.32)
  c.beginPath()
  c.moveTo(x - 9, 1)
  c.lineTo(x + 9, 1)
  c.lineTo(x, 12)
  c.fill()
}
// The regular goal and its arrow are hidden under FM. Guide the listener
// around buildings without changing any pinned story or escort destination.
let walk: { start: Point; stage: number; bridge: boolean; path: Point[] } | undefined
function receiverGuide(g: Tide, s: ReturnType<typeof probe>) {
  const m = t(' м', ' m', ' m')
  if (s.move) return s.move + m
  const p = g.p
  if (p.ride || !s.on || s.stage > 2 || !traced(p.radio)) return ''
  const source = fieldObjects[s.stage]
  const goal = { x: source.x, z: source.z + Math.cos(source.yaw) * 1.6 }
  if (dist(p, source) < 2.64 && lineOfSight(p, source)) return ''
  if (!walk || walk.stage !== s.stage || walk.bridge !== g.bridge || dist(p, walk.start) > 1.3) {
    const path = route(p, goal, g.bridge, false, crossings)
    walk = { start: { x: p.x, z: p.z }, stage: s.stage, bridge: g.bridge, path }
  }
  const q = walk.path.find((v) => dist(p, v) > 4) ?? goal
  const turn = Math.atan2(q.x - p.x, p.z - q.z) - p.bearing
  const arrow = '↑↗→↘↓↙←↖'[(Math.round((turn * 4) / Math.PI) + 8) % 8]
  return arrow + ' ' + Math.ceil(dist(p, source)) + m
}

export function dial(g: Tide) {
  const p = g.p
  const wheel = $<HTMLInputElement>('#pr-frequency')
  const available = !p.below && !p.room
  const on = available && p.radio.on
  $('.pr-open').hidden = !available || on
  $('.pr-open').setAttribute('aria-pressed', String(on))
  $('#pr-rec').hidden = !on
  $('#port').classList.toggle('pr-listen', on)
  if (!on) return
  const s = probe(g)
  notebooks(p.radio, s.stage)
  const value = String(s.freq)
  if (wheel.value !== value) wheel.value = value
  const title = readout(p.radio)
  wheel.setAttribute('aria-valuetext', title)
  $('#pr-number').textContent = title
  if ($('#pr-band').textContent !== s.title[lang]) $('#pr-band').textContent = s.title[lang]
  const box = $('#pr-advice')
  const hint = s.hint[lang]
  if (box.textContent !== hint) box.textContent = hint
  const meter = $('#pr-distance')
  const guide = receiverGuide(g, s)
  if (meter.textContent !== guide) meter.textContent = guide
  const active = $('[data-port=ping]')
  active.classList.toggle('armed', s.canBoost)
  active.querySelector('span')!.textContent = s.remaining > 0 ? s.remaining + ' s' : 'ϟ'
  const hold = $('[data-port=measure]')
  hold.classList.toggle('armed', s.ready)
  hold.style.setProperty('--ready', s.lock * 100 + '%')
  scope(g, s)
}
export function handBook(g: Tide) {
  const s = probe(g)
  return `<article class="pr-rules"><h2>FM · ${scannerName()}</h2>
  <strong>${s.title[lang]}</strong><p data-voice>${s.objective[lang]}</p>${evidence(g)}
  <p>${
    !(g.p.entered & 1) && !g.p.radio.bus
      ? t(
          'На пустой частоте слышны три удара. В студии есть кассета. В закусочной у стойки лежит чей-то чек.',
          'Auf der freien Frequenz sind drei Schläge zu hören. Im Studio liegt eine Kassette, im Imbiss ein Bon am Tresen.',
          'Three knocks on an empty frequency. There’s a cassette at the studio and a receipt on the diner counter.'
        )
      : t(
          'Ника услышала голос сестры на линии, которая три года пролежала под водой. В студии осталась кассета. В «Соли» проверь чек у стойки.',
          'Nika hat ihre Schwester auf einer seit drei Jahren überfluteten Leitung gehört. Eine Kassette liegt im Studio. Such im Imbiss Salz den Bon am Tresen.',
          'Nika heard her sister on a line that spent three years underwater. There’s a tape at the studio. Check the receipt on the counter at Salt.'
        )
  }</p>
  <ol>
  <li>${t(
    'Телефон и шкаф можно искать в любом порядке. Вкладки FM хранят лучи отдельно. Число — замеры, ◆ — точка найдена, ✓ — линия подключена.',
    'Telefon und Kasten haben keine feste Reihenfolge. FM merkt sich jede Peilung getrennt. Zahl für Messungen, ◆ für Ortung, ✓ für Anschluss.',
    'Find the phone and cabinet in either order. FM keeps separate bearings for each. A number counts readings, ◆ means located, ✓ means connected.'
  )}</li>
  <li>${t(
    'Выйди на улицу пешком. Кнопка FM включает приёмник. Перетащи шкалу или нажимай Z и X. Одна риска равна 0,1 МГц.',
    'Geh zu Fuß auf die Straße. FM schaltet den Empfänger ein. Zieh am Regler oder nutze Z und X. Ein Schritt entspricht 0,1 MHz.',
    'Step outside on foot and switch on FM. Drag the dial or use Z and X. Each step is 0.1 MHz.'
  )}</li>
  <li>${t(
    'Поверни камеру к источнику пальцем или клавишами Q и R. Розовый след — запоздалое эхо. Ищи три чистых удара на голубой дорожке. Для замера замри.',
    'Dreh die Kamera mit dem Finger oder mit Q und R zur Quelle. Rosa ist ein verzögertes Echo. Such drei klare Schläge auf der blauen Spur. Bleib beim Peilen stehen.',
    'Turn towards the source by dragging or using Q and R. Pink is a delayed echo. Look for three clear knocks on the blue trace. Hold still for a reading.'
  )}</li>
  <li>${t(
    'F снимает пеленг. Сместись в сторону хотя бы на 12 м, повернись и повтори. На карте ищи пересечение лучей. У самого источника хватит одного пеленга на каждой частоте.',
    'F speichert die Peilung. Geh mindestens 12 m zur Seite, dreh dich und miss erneut. Suche den Schnittpunkt auf der Karte. Direkt am Sender genügt eine Peilung pro Frequenz.',
    'Press F to take a bearing. Move at least 12 m sideways, turn and repeat. Find the intersection on the map. At the source, one reading per frequency is enough.'
  )}</li>
  <li>${t(
    'V обходит эхо, измеряет дальность, занимает батарею на 14 с и может выдать тебя патрулю.',
    'V umgeht das Echo, misst die Entfernung, belegt eine Zelle für 14 s und kann die Patrouille anlocken.',
    'V bypasses the echo and measures the range. It ties up a cell for 14 s and can attract patrols.'
  )}</li>
  </ol>
  <p>${t(
    'Геймпад · Y — FM, ← → — настройка, ↑ — пеленг, ↓ — запрос.',
    'Gamepad · Y für FM, ← → zum Einstellen, ↑ zum Peilen, ↓ zum Senden.',
    'Gamepad · Y for FM, ← → to tune, ↑ for a bearing, ↓ to ping.'
  )}</p>
  </article>`
}
export function aerials(c: C, g: Tide, city: boolean) {
  if (g.p.below || g.p.room) return
  c.save()
  const r = g.p.radio
  if (r.on) {
    const s = probe(g)
    c.lineWidth = 0.43
    for (const m of r.marks) {
      c.strokeStyle = m.freq === 910 ? '#ffd55e' : '#5cffdb'
      c.beginPath()
      c.arc(m.x, m.z, 1.05, 0, Math.PI * 2)
      c.stroke()
      const d = m.range || 245
      c.beginPath()
      c.moveTo(m.x, m.z)
      c.lineTo(m.x + Math.sin(m.bearing) * d, m.z - Math.cos(m.bearing) * d)
      c.stroke()
    }
    if (s.fix) {
      c.strokeStyle = '#ffdc78'
      c.fillStyle = '#ffee844a'
      c.setLineDash([1, 1])
      c.beginPath()
      c.arc(s.fix.x, s.fix.z, Math.max(3.2, s.fix.radius), 0, Math.PI * 2)
      c.stroke()
      c.fill()
      c.setLineDash([])
    }
  }
  for (const item of radioObjects(g)) {
    if (!item.known && dist(g.p, item) > 4) continue
    c.save()
    c.translate(item.x, item.z)
    c.rotate(city ? 0 : g.p.bearing)
    c.strokeStyle = '#91fff4'
    c.fillStyle = '#11233b'
    c.lineWidth = 0.51
    const size = city ? 2.36 : 1.55
    c.beginPath()
    c.moveTo(0, -size)
    c.lineTo(size, 0)
    c.lineTo(0, size)
    c.lineTo(-size, 0)
    c.closePath()
    c.fill()
    c.stroke()
    c.restore()
  }
  c.restore()
}

function evidence(g: Tide) {
  const r = g.p.radio
  const lines: string[] = []
  if (r.clues & clue.buoy)
    lines.push(
      t(
        'Схема буя · телефон 89,2 и шкаф 91,3. По одному проводу на каждый берег.',
        'Bojenplan · Telefon 89,2 und Kasten 91,3. Ein Draht zu jedem Ufer.',
        'Buoy chart · phone 89.2 and cabinet 91.3. One wire runs to each shore.'
      )
    )
  if (!r.vera && traced(r, 2) && r.clues & clue.buoy)
    lines.push(
      t(
        'У воды ответ идёт с конца.',
        'Am Wasser kommt die Antwort rückwärts.',
        'On the water, the answer runs backwards.'
      )
    )
  if (r.clues & clue.callbox && !r.bus)
    lines.push(
      t('У трубки · три звонка на 89,2.', 'Am Hörer · dreimal Klingeln auf 89,2.', 'Handset · three rings on 89.2.')
    )
  if (r.clues & clue.cabinet && !r.relay)
    lines.push(t('Шкаф · 91,3. Копоть над II.', 'Kasten · 91,3. Ruß über II.', 'Cabinet · 91.3. Soot above II.'))
  if (r.clues & 1)
    lines.push(
      t(
        'Ника · три коротких означают «идём пить чай».',
        'Nika · dreimal kurz heißt „Zeit für Tee“.',
        'Nika · three taps mean “time for tea”.'
      )
    )
  if (r.clues & 4)
    lines.push(
      t(
        'На обороте кассеты · 89,2 МГц. Склад, телефон, ложка.',
        'Rückseite der Kassette · 89,2 MHz. Lager, Telefon, Löffel.',
        'Back of the tape · 89.2 MHz. Warehouse, phone, spoon.'
      )
    )
  if (r.clues & 2)
    lines.push(t('Задержка рупора · 380 мс.', 'Lautsprecher · 380 ms Verzögerung.', 'Loudspeaker · 380 ms delay.'))
  if (r.bus)
    lines.push(
      r.bus === 1
        ? t('Рейс 7 прикрывает группу.', 'Linie 7 schützt die Gruppe.', 'Route 7 protects the escort.')
        : t('Батарея телефона подключена к сети.', 'Telefonzelle speist das Netz.', 'Phone battery added to grid.')
    )
  if (r.clues & 32)
    lines.push(
      t(
        'Билет 0 · 91,3 МГц. Горит только средняя лампа.',
        'Fahrkarte Null · 91,3 MHz. Nur die mittlere Lampe leuchtet.',
        'Ticket zero · 91.3 MHz. Only the middle light is on.'
      )
    )
  if (r.relay)
    lines.push(
      r.relay === 1
        ? t('Резерв диспетчера отдан в сеть.', 'Reserve ans Netz angeschlossen.', 'Dispatch reserve wired to grid.')
        : t('Патруль не слышит запросов.', 'Patrouillen hören keine Impulse.', 'Patrols cannot hear pings.')
    )
  if (((r.relay && r.bus) || r.seen & 4) && !r.vera)
    lines.push(
      t(
        'Два голоса в воде · 88,8 и 91,0 МГц.',
        'Zwei Stimmen im Wasser · 88,8 und 91,0 MHz.',
        'Two voices in the water · 88.8 and 91.0 MHz.'
      )
    )
  if (g.p.keepsakes & 4)
    lines.push(
      t(
        'Конверт доставлен · на доставку +5 с.',
        'Brief zugestellt · +5 s je Lieferung.',
        'Letter delivered · +5s on deliveries.'
      )
    )
  else if (g.p.keepsakes & 8)
    lines.push(
      t(
        'Кораблик снова на плаву · урон от прилива −50%.',
        'Boot gerettet · Flutschaden −50 %.',
        'Boat afloat · surge damage −50%.'
      )
    )
  else if (g.p.keepsakes & 1)
    lines.push(
      t(
        'Сухая веточка · на фотографиях две звезды. В «Соли» видели такие же.',
        'Ein trockener Zweig · die beiden Sterne auf den Fotos gibt es auch im Salz.',
        'A dried sprig · the two stars in the photos were also seen at Salt.'
      )
    )
  const route = !(g.p.room || g.p.below || (r.relay && r.bus) || g.p.escort >= 0 || g.p.job >= 0 || g.p.out >= 0)
  return (
    (route
      ? btn(
          'trace',
          !r.relay && (r.bus || r.focus === 1)
            ? t('Путь в «Соль»', 'Weg zum Salz', 'Route to Salt')
            : t('Путь в студию', 'Weg zum Studio', 'Route to studio'),
          'pr-trace'
        )
      : '') +
    (lines.length
      ? `<section class="pr-evidence"><h3>${t('Записано на полях', 'Randnotizen', 'Margin notes')}</h3>${lines
          .map((x) => '<div>' + x + '</div>')
          .join('')}</section>`
      : '')
  )
}
