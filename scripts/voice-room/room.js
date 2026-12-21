const { game, rows: data, main, preview } = JSON.parse(document.getElementById('catalog').textContent)
document.body.dataset.game = game
document.getElementById('game').textContent = game
const store = 'spielzeuge.voice-room.' + game
const copy = {
  title: 'Фонотека|Tonarchiv|Voice library',
  stats: 'реплик · Голосов {n} · RU, DE, EN|Zeilen · Stimmen {n} · RU, DE, EN|lines · Voices {n} · RU, DE, EN',
  prev: 'Предыдущая|Zurück|Previous',
  next: 'Следующая|Weiter|Next',
  play: 'Слушать|Abspielen|Play',
  pause: 'Пауза|Pause|Pause',
  auto: 'Подряд|Autoplay|Autoplay',
  speed: 'Скорость|Tempo|Speed',
  scrub: 'Позиция|Position|Position',
  search: 'Текст, имя или код реплики|Text, Name oder Kürzel|Text, character or line ID',
  star: 'Отметить|Merken|Save',
  saved: 'В закладках|Gemerkt|Saved',
  allstars: 'Только отмеченные|Nur gemerkte Zeilen|Saved lines only',
  voices: 'Все голоса|Alle Stimmen|All voices',
  groups: 'Все записи|Alle Aufnahmen|All recordings',
  reset: 'Сбросить фильтры|Filter löschen|Clear filters',
  more: 'Загрузить ещё|Mehr laden|Show more',
  lang: 'Язык записи|Sprache der Aufnahme|Voice language',
  empty: 'Нет совпадений|Keine Treffer|No matches',
  of: 'из|von|of',
  clip: 'Реплика|Zeile|Line',
  error:
    'Не удалось открыть MP3. Откройте страницу в папке проекта.|MP3 nicht verfügbar. Öffne diese Seite im Projektordner.|MP3 unavailable. Open this page in the project directory.',
  copy: 'Скопировать код реплики|Zeilenkürzel kopieren|Copy line ID',
  copied: 'Код скопирован|Kürzel kopiert|ID copied',
  help: 'Пробел — слушать или остановить · ← → реплики · 1 2 3 язык|Leertaste für Wiedergabe oder Pause · ← → Zeilen · 1 2 3 Sprache|Space to play or pause · ← → lines · 1 2 3 language',
  say: 'Слова для записи|Sprechtext|Recording text',
  caption: 'Субтитры|Untertitel|Captions',
  main: 'A · В игре|A · Im Spiel|A · In game',
  preview: 'B · Проба|B · Probe|B · Test take',
  change: 'Сравнить дубли A и B|A und B vergleichen|Compare A and B',
  unmade: 'Нет записи|Aufnahme fehlt|Not recorded',
  units: 'с|s|s',
}
const groups = {
  alternate: 'Дубли A/B|A/B-Vergleich|A/B comparison',
  hints: 'Подсказки диктору|Sprechhinweise|Reading hints',
  missing: 'Без записи в игре|Noch nicht im Spiel|Not in game',
  short: 'До 1 секунды|Bis 1 Sekunde|Up to 1 second',
  long: 'От 6 секунд|Ab 6 Sekunden|6 seconds or longer',
}
// Slugs remain searchable, even when the game has a localized cast list.
const names =
  game === 'dead-air'
    ? {
        guide: 'Диктор|Sprecher|Narrator',
        maya: 'Майя|Maya',
        egor: 'Егор|Egor',
        kite: 'Жительница крыши|Dachbewohnerin|Rooftop resident',
        marta: 'Марта|Marta',
        fan: 'Зритель|Fan',
        teacher: 'Учительница|Lehrerin|Teacher',
        dispatch: 'Диспетчер|Leitstelle|Dispatch',
        asya: 'Ася|Asja|Asya',
        lev: 'Лев|Lev',
        taya: 'Тая|Taja|Taya',
        marek: 'Марек|Marek',
        pedestrian: 'Прохожая|Passantin|Passerby',
        angler: 'Рыбак|Fischer|Fisherman',
        pianist: 'Пианист|Pianist',
        lina: 'Лина|Lina',
        ivo: 'Иво|Ivo',
        nora: 'Нора|Nora',
        vadim: 'Вадим|Vadim',
        ruta: 'Рута|Ruta',
        kai: 'Кай|Kai',
        zero: 'Ноль|Null|Zero',
        mother: 'Мама|Mutter|Mother',
        rita: 'Рита|Rita',
        recordlock: 'Запись у шлюза|Aufnahme am Tor|Lock recording',
        recorddock: 'Запись на причале|Aufnahme am Kai|Pier recording',
        recordhall: 'Запись в зале|Aufnahme im Saal|Theatre recording',
        medic: 'Медик|Sanitäterin|Medic',
        projectionist: 'Киномеханик|Filmvorführer|Projectionist',
        stevedore: 'Грузчик|Hafenarbeiter|Stevedore',
        tamara: 'Тамара|Tamara',
        raf: 'Раф|Raf',
        yun: 'Юн|Yun',
        sol: 'Соль|Sol',
        grom: 'Гром|Grom',
        warden: 'Смотритель|Wächter|Warden',
        vega: 'Вега|Vega',
        kira: 'Кира|Kira',
        ruslan: 'Руслан|Ruslan',
        nika: 'Ника|Nika',
        vera: 'Вера|Vera',
        lada: 'Лада|Lada',
      }
    : {}
const roles = Object.fromEntries(
  data.map(({ speaker }) => [
    speaker,
    Object.hasOwn(names, speaker) ? names[speaker] : speaker[0].toUpperCase() + speaker.slice(1).replaceAll('-', ' '),
  ])
)
if (!preview) delete groups.alternate

const $ = (id) => document.getElementById(id)
const codes = ['ru', 'de', 'en']
const decode = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-'
const a = $('sound'),
  button = $('play'),
  list = $('results'),
  fav = $('stars'),
  role = $('role'),
  cat = $('category')
const hash = location.hash.slice(1).split('/')
let index = Math.max(
    0,
    data.findIndex((r) => r.id === hash[1])
  ),
  l = Math.max(0, codes.indexOf(hash[0]))
let pool = [],
  shown = 0,
  marked = new Set(),
  frame = 0,
  msg = 0,
  playing = false
try {
  const saved = new Set(JSON.parse(localStorage.getItem(store) || '[]'))
  marked = new Set(data.filter((r) => saved.has(r.id)).map((r) => r.id))
} catch {}
const yes = (el, b) => el.setAttribute('aria-pressed', String(b)),
  isOn = (el) => el.getAttribute('aria-pressed') === 'true'
const label = (el, s) => {
  el.setAttribute('aria-label', s)
  el.title = s
}
function local(s) {
  const ar = s.split('|')
  return ar[l] || ar.at(-1)
}

const tr = (k) => local(copy[k]),
  nameOf = (r) => local(roles[r.speaker])
const line = (r) => r[codes[l]],
  textOf = (r) => line(r).text
const edition = (r) => (line(r).preview && (isOn($('take')) || !line(r).main) ? 'preview' : 'main')
const activeAudio = (r) => line(r)[edition(r)]
const ms = (r) => activeAudio(r)?.ms || 0
const normalize = (s) =>
  s
    .toLowerCase()
    .replaceAll('ё', 'е')
    .replaceAll('ß', 'ss')
    .replace(/[\s…'".,;—!?]+/gu, ' ')
    .trim()
const flat = data.map((r) =>
  normalize(
    [
      r.id,
      r.speaker,
      roles[r.speaker].replaceAll('|', ' '),
      ...codes.flatMap((lang) => [r[lang].text, r[lang].spoken]),
    ].join(' ')
  )
)
function matches(r) {
  const x = line(r)
  switch (cat.value) {
    case 'alternate':
      return !!(x.preview && x.main)
    case 'hints':
      return !!x.spoken
    case 'missing':
      return !x.main
    case 'short':
      return (x.main ?? x.preview)?.ms <= 1000
    case 'long':
      return (x.main ?? x.preview)?.ms >= 6000
    default:
      return true
  }
}
function tag(text, cls, kind = 'span') {
  const e = document.createElement(kind)
  e.textContent = text
  e.className = cls
  return e
}
function stamp(t) {
  return Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0') + '.' + Math.floor((10 * t) % 10)
}
function options(el, coll, title) {
  const v = el.value
  const opts = Object.entries(coll).map(([k, val]) => [local(val), k])
  opts.sort((a, b) => a[0].localeCompare(b[0], codes[l]))
  el.replaceChildren(new Option(tr(title), ''), ...opts.map(([text, key]) => new Option(text, key)))
  el.value = v
}
function words() {
  document.documentElement.lang = codes[l]
  document.title = game + ' · ' + tr('title')
  $('pageName').textContent = tr('title')
  $('stat').textContent = data.length + ' ' + tr('stats').replace('{n}', Object.keys(roles).length)
  $('q').placeholder = tr('search')
  label($('q'), tr('search'))
  for (const id of ['auto', 'reset', 'help']) $(id).textContent = tr(id)
  for (const id of ['auto', 'prev', 'next', 'scrub', 'speed', 'code']) label($(id), tr(id === 'code' ? 'copy' : id))
  label(fav, tr('allstars'))
  label(role, tr('voices'))
  label(cat, tr('groups'))
  label($('langs'), tr('lang'))
  label($('take'), tr('change'))
  Array.from($('langs').children).forEach((el, i) => yes(el, l === i))
  options(role, roles, 'voices')
  options(cat, groups, 'groups')
}
function star() {
  const saved = marked.has(data[index].id)
  fav.textContent = '★ ' + marked.size
  yes($('mark'), saved)
  $('mark').textContent = (saved ? '★ ' : '☆ ') + tr(saved ? 'saved' : 'star')
}
function draw() {
  const t = a.currentTime || 0,
    d = a.duration > 0 ? a.duration : ms(data[index]) / 1000,
    p = d > 0 ? Math.min(1, t / d) : 0
  $('amount').setAttribute('width', p * 448)
  $('needle').setAttribute('x', p * 447)
  $('scrub').value = String(p * 1000)
  $('stamp').textContent = stamp(t) + ' / ' + stamp(d)
  $('scrub').setAttribute('aria-valuetext', $('stamp').textContent)
}
function tick() {
  draw()
  if (!a.paused) frame = requestAnimationFrame(tick)
}
function state() {
  playing = !a.paused && !a.ended
  yes(button, playing)
  label(button, tr(playing ? 'pause' : 'play'))
  cancelAnimationFrame(frame)
  tick()
}
function inform(s) {
  clearTimeout(msg)
  $('message').textContent = s
  if (s) msg = setTimeout(() => ($('message').textContent = ''), 6000)
}
async function play() {
  const file = a.src
  if (!file || button.disabled) return
  try {
    await a.play()
  } catch (e) {
    if (e.name !== 'AbortError' && a.src === file) inform(tr('error'))
  }
}

function showText() {
  const x = line(data[index])
  const reading = !!x.spoken && isOn($('say'))
  $('say').hidden = !x.spoken
  $('say').textContent = tr(reading ? 'caption' : 'say')
  const text = reading ? x.spoken : x.text
  $('quote').textContent = text
  $('quote').classList.toggle('long', text.length > 138)
  $('quote').scrollTop = 0
}
function select(i, start = false) {
  if (!data[i]) return
  a.pause()
  inform('')
  index = i
  const r = data[i],
    key = codes[l] + '/' + r.id,
    source = edition(r),
    record = activeAudio(r)
  $('num').textContent = tr('clip') + ' ' + String(i + 1).padStart(4, '0') + ' / ' + data.length
  $('who').textContent = nameOf(r)
  $('take').hidden = !line(r).preview
  $('take').disabled = !line(r).main
  $('take').textContent = tr(source)
  showText()
  $('code').textContent = key + '  ⧉'
  $('signal').setAttribute(
    'd',
    Array.from(record?.wave ?? '', (c, j) => {
      const h = 1 + decode.indexOf(c) * 0.48
      return 'M' + (j * 4 + 1) + ' ' + (32 - h) + 'h2.5v' + h * 2 + 'h-2.5z'
    }).join('')
  )
  button.disabled = $('scrub').disabled = !record
  if (record) {
    a.src = (source === 'preview' ? preview : main) + key + '.mp3'
    a.defaultPlaybackRate = a.playbackRate = Number($('speed').value)
  } else {
    a.removeAttribute('src')
    a.load()
    $('message').textContent = tr('unmade')
  }
  try {
    history.replaceState(null, '', '#' + key)
  } catch {}
  state()
  star()
  active()
  if (start && record) play()
}
function active() {
  for (const el of list.querySelectorAll('[aria-current]')) el.removeAttribute('aria-current')
  const sel = $('row-' + index)
  if (sel) sel.setAttribute('aria-current', 'true')
  const p = pool.indexOf(index)
  $('prev').disabled = p < 1
  $('next').disabled = p < 0 || p >= pool.length - 1
}
function chunk(last = shown + 75) {
  $('more')?.remove()
  const frag = document.createDocumentFragment()
  for (; shown < Math.min(last, pool.length); shown++) {
    const id = pool[shown],
      r = data[id]
    const e = tag('', '', 'button')
    e.id = 'row-' + id
    e.dataset.row = id
    e.append(
      tag((marked.has(r.id) ? '★ ' : '') + nameOf(r), 'who'),
      tag(ms(r) ? (ms(r) / 1000).toFixed(1) + ' ' + tr('units') : '—', 'time'),
      tag(textOf(r), 'line')
    )
    if (id === index) e.setAttribute('aria-current', 'true')
    frag.append(e)
  }
  if (shown < pool.length) {
    const btn = tag(tr('more'), '', 'button')
    btn.id = 'more'
    frag.append(btn)
  }
  list.append(frag)
}
function focusRow() {
  if (pool.indexOf(index) >= shown) chunk(pool.indexOf(index) + 25)
  const e = $('row-' + index)
  if (!e) return
  const b = list.getBoundingClientRect(),
    r = e.getBoundingClientRect()
  if (r.top < b.top || r.bottom > b.bottom) list.scrollTop += r.top - b.top - 8
}
function filter(keep = false) {
  const term = normalize($('q').value)
  pool = data.flatMap((r, i) =>
    (!role.value || r.speaker === role.value) &&
    matches(r) &&
    (!isOn(fav) || marked.has(r.id)) &&
    (!term || flat[i].includes(term))
      ? [i]
      : []
  )
  const before = list.scrollTop
  list.replaceChildren()
  shown = 0
  if (pool.length) {
    if (!keep && !pool.includes(index)) select(pool[0])
    chunk(Math.max(75, keep ? pool.indexOf(index) + 25 : 75))
  } else {
    list.append(tag(tr('empty'), 'empty', 'p'))
    a.pause()
  }
  list.scrollTop = keep ? before : 0
  $('totals').textContent = pool.length + ' ' + tr('of') + ' ' + data.length
  active()
}
function move(dir, start = true) {
  const p = pool.indexOf(index)
  if (p < 0 || pool[p + dir] === undefined) return
  select(pool[p + dir], start)
  focusRow()
}
function language(i) {
  const resume = playing
  l = i
  words()
  filter(true)
  select(!pool.length || pool.includes(index) ? index : pool[0], resume && pool.length > 0)
  focusRow()
}
function toggle() {
  if (a.paused) play()
  else a.pause()
}
a.onplay = a.onpause = a.onplaying = state
a.onloadedmetadata = a.onseeked = draw
a.onended = () => {
  state()
  if (isOn($('auto'))) move(1)
}
a.onerror = () => {
  state()
  if (a.hasAttribute('src')) inform(tr('error'))
}
$('scrub').oninput = (e) => {
  if (Number.isFinite(a.duration)) {
    a.currentTime = (+e.target.value / 1000) * a.duration
    draw()
  }
}
$('speed').onchange = (e) => {
  a.defaultPlaybackRate = Number(e.target.value)
  a.playbackRate = a.defaultPlaybackRate
}
$('say').onclick = (e) => {
  yes(e.currentTarget, !isOn(e.currentTarget))
  showText()
}
$('take').onclick = (e) => {
  yes(e.currentTarget, !isOn(e.currentTarget))
  filter(true)
  select(index, true)
}
$('auto').onclick = (e) => yes(e.currentTarget, !isOn(e.currentTarget))
$('prev').onclick = () => move(-1)
$('next').onclick = () => move(1)
button.onclick = toggle
$('q').oninput = role.onchange = cat.onchange = () => filter()
$('reset').onclick = () => {
  $('q').value = role.value = cat.value = ''
  yes(fav, false)
  filter(true)
  focusRow()
}
fav.onclick = () => {
  yes(fav, !isOn(fav))
  filter()
  focusRow()
}
$('mark').onclick = () => {
  const id = data[index].id
  if (!marked.delete(id)) marked.add(id)
  try {
    localStorage.setItem(store, JSON.stringify([...marked]))
  } catch {}
  star()
  filter(true)
  if (pool.length && !pool.includes(index)) {
    select(pool[0])
    focusRow()
  }
}
$('code').onclick = async () => {
  const id = codes[l] + '/' + data[index].id
  try {
    await navigator.clipboard.writeText(id)
    inform(tr('copied'))
  } catch {
    const area = tag(id, '', 'textarea')
    document.body.append(area)
    area.select()
    try {
      if (!document.execCommand('copy')) throw Error()
      inform(tr('copied'))
    } catch {
      inform(id)
    } finally {
      area.remove()
      $('code').focus()
    }
  }
}
list.onclick = (e) => {
  const b = e.target.closest('button')
  if (!b) return
  if (b.id === 'more') {
    chunk()
    return
  }
  select(Number(b.dataset.row), true)
}
list.onscroll = () => {
  if (shown < pool.length && list.scrollHeight - list.scrollTop - list.clientHeight < 220) chunk()
}
Array.from($('langs').children).forEach((el, i) => (el.onclick = () => language(i)))
window.onkeydown = (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey || ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName) || e.repeat)
    return
  if (e.key === ' ' && e.target.tagName !== 'BUTTON') {
    e.preventDefault()
    toggle()
  }
  if (e.key === 'ArrowRight') move(1)
  if (e.key === 'ArrowLeft') move(-1)
  if (['1', '2', '3'].includes(e.key)) language(Number(e.key) - 1)
}
words()
filter(true)
select(index)
focusRow()
