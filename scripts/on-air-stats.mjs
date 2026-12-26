// What players do in ON AIR, from the anonymous counter (server/pulse).
//
//   npm run stats:on-air                 all days
//   npm run stats:on-air -- 14           the last 14 days
//   npm run stats:on-air -- --file x.jsonl   from a file instead of the server
//
// A visit is one open page. Whoever reloads it is a new visit, so the numbers
// count evenings, not people.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

const args = process.argv.slice(2)
const file = args.includes('--file') ? args[args.indexOf('--file') + 1] : undefined
const days = Number(args.find((a) => /^\d+$/.test(a)) ?? 0)
const text = file
  ? readFileSync(file, 'utf8')
  : execFileSync('ssh', ['-o', 'ConnectTimeout=10', 'root@46.62.166.228', 'cat /opt/spielzeuge-pulse/data/*.jsonl 2>/dev/null || true'], { encoding: 'utf8', maxBuffer: 1 << 28 })
const since = days ? new Date(Date.now() - (days - 1) * 864e5).toISOString().slice(0, 10) : ''
const all = text.split('\n').filter(Boolean).map((l) => JSON.parse(l)).filter((e) => e.day >= since)
if (!all.length) {
  console.log('Пока никто не играл.')
  process.exit()
}
const by = (list, key) => {
  const m = new Map()
  for (const o of list) m.set(key(o), [...(m.get(key(o)) ?? []), o])
  return m
}
const middle = (list) => (list.length ? list.toSorted((a, b) => a - b)[list.length >> 1] : 0)
const visits = (list) => new Set(list.map((e) => e.visit)).size
const share = (a, b) => (b ? `${Math.round((100 * a) / b)} %` : '–')
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`
function table(title, head, rows) {
  if (!rows.length) return
  const all = [head, ...rows].map((r) => r.map(String))
  const wide = head.map((_, i) => Math.max(...all.map((r) => r[i].length)))
  console.log(`\n${title}`)
  for (const r of all) console.log('  ' + r.map((c, i) => (i ? c.padStart(wide[i]) : c.padEnd(wide[i]))).join('   '))
}
const of = (event) => all.filter((e) => e.event === event)
const levels = ['История', 'Гонщик', 'Без тормозов']
const opened = of('open')
const tally = (list, key) => [...by(list, key)].map(([k, l]) => `${k} ${l.length}`).join(', ')
console.log(`Заходов: ${visits(all)}, с ${all[0].day} по ${all.at(-1).day}`)
console.log(`Язык: ${tally(opened, (e) => e.lang)}. Управление: ${tally(opened, (e) => e.by)}. Уже играли раньше: ${opened.filter((e) => e.back).length}`)
if (of('broken').length) console.log(`Не загрузилось: ${of('broken').length}`)

// First time through only: whoever replays a scene knows it already.
const scenes = of('scene').filter((e) => !e.old)
table('Сцены, первое прохождение', ['', 'вошли', 'дошли до конца', 'доля', 'минут'], [...by(scenes, (e) => e.id)].map(([id, l]) => {
  const into = visits(l.filter((e) => e.step === 'in')), out = l.filter((e) => e.step === 'out')
  return [id, into, visits(out), share(visits(out), into), out.length ? clock(middle(out.map((e) => e.seconds))) : '–']
}))
const rides = of('ride').filter((e) => e.players === 1)
table('Заезды в одиночку', ['', 'попыток', 'побед', 'доля', 'с первой', 'бросили', 'пропущено', 'впритирку', 'соло', 'время победы'], [...by(rides, (e) => `${e.leg} · ${levels[e.level]}`)].sort().map(([id, l]) => {
  const won = l.filter((e) => e.end === 'won'), quit = l.filter((e) => e.end === 'quit')
  const over = l.filter((e) => e.end === 'won' || e.end === 'lost')
  const first = over.filter((e) => e.try === 1)
  const m = (k) => middle(over.map((e) => e[k] ?? 0))
  return [id, l.length, won.length, share(won.length, over.length), share(first.filter((e) => e.end === 'won').length, first.length), quit.length, m('hurts'), m('perfects'), m('solos'), won.length ? clock(middle(won.map((e) => e.seconds))) : '–']
}))
table('Под мостом', ['', 'прошли', 'мелодия', 'ошибок'], [...by(of('stage'), (e) => `уровень ${e.n} · ${levels[e.level]}`)].sort().map(([id, l]) => [id, l.length, `${middle(l.map((e) => e.percent))} %`, middle(l.map((e) => e.slips))]))
// The test room of episode two. The one question is whether they play it again.
const fights = of('brawl')
if (fights.length) {
  const people = [...by(fights, (e) => e.visit)].map(([, l]) => l)
  console.log(`\nЭпизод 2, гардероб: заходило ${people.length}, играли снова после победы ${share(people.filter((l) => l.findIndex((e) => e.end === 'won') >= 0 && l.findIndex((e) => e.end === 'won') < l.length - 1).length, people.filter((l) => l.some((e) => e.end === 'won')).length)}`)
}
table('Гардероб', ['', 'попыток', 'побед', 'бросили', 'дошли до волны', 'бас', 'пропущено', 'подряд', 'время победы'], [...by(fights, (e) => levels[e.level])].sort().map(([id, l]) => {
  const won = l.filter((e) => e.end === 'won'), over = l.filter((e) => e.end === 'won' || e.end === 'lost')
  const m = (k) => middle(over.map((e) => e[k] ?? 0))
  return [id, l.length, share(won.length, over.length), l.filter((e) => e.end === 'quit').length, middle(l.map((e) => e.at)), `${m('percent')} %`, m('hurts'), m('flow'), won.length ? clock(middle(won.map((e) => e.seconds))) : '–']
}))
table('Выбор', ['', 'ответы'], [...by(of('pick'), (e) => e.what)].map(([id, l]) => [id, tally(l, (e) => e.value)]))
if (of('easier').length) console.log(`\nПросили удары слабее: ${of('easier').length}`)
if (of('friends').length) console.log(`Заездов с друзьями: ${of('friends').length}`)
