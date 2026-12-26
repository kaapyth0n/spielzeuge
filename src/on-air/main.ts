import '../no-zoom'
import './style.css'
import { chosenLang, LANGS, LANG_LABEL, type Lang } from '../languages'
import { bindControls, letter, padded, touchUi } from './controls'
import { brawlRoom } from './brawl-scene'
import { Drama } from './drama'
import { bars, choose, fade, hint, lang, pauser, root, setLang, silence, skipper, stage, tr, wait } from './shell'
import { forget, Quit, rideScene } from './ride-scene'
import { sound } from './sound'
import { copyOf, fresh, loadSave, order, store, type Save, type SceneId } from './save'
import { pickTape, play, practise } from './story'
import { names, ui } from './text'
import { counting, pulse, setCounting } from './pulse'
import { keepWhole } from './zoom'
import type { LegId } from './levels'

bindControls(root)
keepWhole()
let save: Save | undefined = loadSave()

async function settings() {
  for (;;) {
    const level = save?.level ?? 1
    const pick = await choose(
      [
        { label: `${tr(ui.sound)}: ${tr(sound.muted ? ui.off : ui.on)}`, value: 'sound', id: 'sound' },
        { label: `${tr(ui.language)}: ${LANG_LABEL[lang]}`, value: 'lang' },
        { label: tr(ui.level), note: tr(ui.levels[level]), value: 'level' },
        { label: `${tr(ui.counting)}: ${tr(counting() ? ui.on : ui.off)}`, note: tr(ui.countingText), value: 'counting' },
        { label: tr(ui.back), value: 'back' },
      ],
      { kind: 'panel', title: tr(ui.settings), cancel: 'back' }
    )
    if (pick === 'back') return
    if (pick === 'sound') document.querySelector<HTMLElement>('#mute')!.click()
    if (pick === 'counting') setCounting(!counting())
    if (pick === 'lang') setLang(LANGS[(LANGS.indexOf(lang) + 1) % LANGS.length])
    if (pick === 'level') {
      save ??= fresh()
      save.level = ((level + 1) % 3) as 0 | 1 | 2
      store(save)
    }
  }
}

async function friends() {
  const many = await choose(
    [
      { label: tr(ui.player[1]), value: '2' },
      { label: tr(ui.player[2]), value: '3' },
      { label: tr(ui.back), value: '' },
    ],
    { kind: 'panel', title: tr(ui.friends), text: tr(ui.seats).replace('{Z}', letter('KeyZ')), cancel: '' }
  )
  if (!many) return false
  const roads: LegId[] = ['kai-1', 'kai-2', 'kai-3', 'iskra', 'kai']
  const road = await choose(
    [...roads.map((r, i) => ({ label: tr(ui.roads[i]), value: r })), { label: tr(ui.back), value: '' }],
    { kind: 'panel', title: tr(ui.road), cancel: '' }
  )
  if (!road) return false
  const mine = copyOf(save ?? fresh())
  if (road !== 'kai') await pickTape(mine)
  void sound.play(road === 'kai' ? 'kai' : 'chase')
  await closeTitle()
  const players = Number(many)
  pulse('friends', { players })
  const { result } = await rideScene(road as LegId, {
    players,
    level: mine.level,
    tapes: Array.from({ length: players }, () => mine.tape),
    longSolo: mine.longSolo,
    phases: road === 'kai' ? ['kai-two', 'kai-three'] : undefined,
  })
  // Kai's song has broken off with him.
  if (!sound.song) theme()
  // Everybody gets a portrait and an own score.
  const score = (o: { perfects: number; kills: number; hurts: number }) => o.perfects * 2 + o.kills * 3 - o.hurts
  const riders = result.riders ?? []
  const best = Math.max(...riders.map(score))
  const board = document.createElement('div')
  board.className = 'board'
  for (const [i, o] of riders.entries()) {
    const who = names[(['vega', 'ruslan', 'kira'] as const)[i]]
    const card = document.createElement('div')
    card.style.setProperty('--who', who.color)
    card.style.setProperty('--cell', `${i * 50}% 0%`)
    card.classList.toggle('best', score(o) === best)
    card.innerHTML = '<i></i><strong></strong><p></p>'
    card.children[1].textContent = tr(who)
    card.children[2].textContent = `${tr(ui.perfects)} ${o.perfects} · ${tr(ui.kills)} ${o.kills} · ${tr(ui.hits)} ${o.hurts}`
    board.append(card)
  }
  stage.append(board)
  void fade(0, 0.5)
  await choose([{ label: tr(ui.onward), value: '' }], {
    kind: 'panel',
    title: `${tr(ui.won)} · ${Math.floor(result.seconds / 60)}:${String(Math.floor(result.seconds % 60)).padStart(2, '0')}`,
  })
  await fade(1, 0.25)
  board.remove()
  return true
}

// The runner under the bridge has five stages. Each one that she has reached can
// be ridden by itself.
function stages(save: Save) {
  const past = save.finished || order.indexOf(save.at) > order.indexOf('under')
  return choose(
    [
      { label: tr(ui.fromStart), value: 'all' },
      ...ui.stages.map((name, i) => ({
        label: `${i + 1}. ${tr(name)}`,
        note: save.side.best[i] ? `♪ ${save.side.best[i]} %` : undefined,
        value: String(i + 1),
        off: !past && i > save.side.at && !save.side.best[i],
      })),
      { label: tr(ui.back), value: '' },
    ],
    { kind: 'panel', title: tr(ui.under), cancel: '' }
  )
}

let title: Drama | undefined
async function openTitle() {
  document.querySelector('#logo')?.remove()
  title = new Drama()
  void title.play([
    { art: 'bg-title', from: [0.5, 0.5, 1.0], to: [0.56, 0.48, 1.05], time: 30, weather: 'dust' },
  ])
  const el = document.createElement('div')
  el.id = 'logo'
  el.innerHTML = '<img src="/on-air/art/logo.webp" alt="DEAD AIR"><p></p>'
  el.querySelector('p')!.textContent = tr(ui.subtitle)
  root.append(el)
  const home = document.createElement('a')
  home.id = 'homelink'
  home.textContent = '← ' + tr(ui.home)
  root.append(home)
  await wait(0.15)
  void fade(0, 0.8)
}
async function closeTitle() {
  if (!title) return
  document.querySelector('#homelink')?.remove()
  hint('')
  await fade(1, 0.4)
  dropTitle()
}
function dropTitle() {
  title?.close()
  title = undefined
  for (const el of document.querySelectorAll('#homelink, #logo')) el.remove()
}
const theme = () => {
  sound.loudness(100)
  void sound.play('base', { night: 1, beat: save?.drums ? 1 : 0 }, 1.5)
}
// Browsers allow music only after the first touch.
let opened = false
const first = () => {
  sound.wake()
  if (!opened) pulse('open', { lang, by: padded() ? 'pad' : touchUi() ? 'touch' : 'keys', back: !!save })
  opened = true
  if (title && !sound.song) theme()
}
// Safari counts a touch only when the finger leaves the glass.
for (const type of ['pointerdown', 'pointerup', 'touchend', 'keydown', 'padpress']) window.addEventListener(type, first)
// Back from a call or another tab the browser may have stopped the sound.
for (const type of ['visibilitychange', 'pageshow'])
  (type === 'pageshow' ? window : document).addEventListener(type, () => !document.hidden && sound.ctx && sound.wake())

async function menu() {
  if (!title) await openTitle()
  theme()
  for (;;) {
    document.querySelector('#logo p')!.textContent = tr(ui.subtitle)
    const home = document.querySelector<HTMLAnchorElement>('#homelink')!
    home.textContent = '← ' + tr(ui.home)
    // Who came with a link in English finds the other games in English, too.
    home.href = chosenLang() ? `/?lang=${lang}` : '/'
    const going = save && (save.open.length > 1 || save.finished)
    const pick = await choose(
      [
        ...(going ? [{ label: tr(ui.resume), note: tr(ui.scenes[save!.at]), value: 'go' }] : []),
        { label: tr(ui.start), value: 'new' },
        ...(save && save.open.length > 1 ? [{ label: tr(ui.episodes), value: 'scenes' }] : []),
        { label: tr(ui.brawlMenu), note: tr(ui.brawlNote), value: 'brawl' },
        { label: tr(ui.together), value: 'friends' },
        { label: tr(ui.settings), value: 'settings' },
        ...LANGS.map((l) => ({ label: LANG_LABEL[l], value: `lang:${l}`, lang: l })),
      ],
      { kind: 'title', pad: true }
    )
    if (pick.startsWith('lang:')) setLang(pick.slice(5) as Lang)
    else if (pick === 'settings') await settings()
    else if (pick === 'friends') {
      if (await friends()) return
    }
    else if (pick === 'brawl') {
      await closeTitle()
      return brawlRoom({
        level: save?.level ?? 1,
        onLevel: (level) => {
          if (!save) return
          save.level = level
          store(save)
        },
      })
    }
    else if (pick === 'go') {
      await closeTitle()
      return play(save!)
    } else if (pick === 'scenes') {
      const id = await choose(
        [
          ...order.filter((o) => save!.open.includes(o)).map((o) => ({ label: tr(ui.scenes[o]), value: o as string })),
          { label: tr(ui.back), value: '' },
        ],
        { kind: 'panel', title: tr(ui.episodes), cancel: '' }
      )
      if (!id) continue
      const stage = id === 'under' ? await stages(save!) : 'all'
      if (!stage) continue
      await closeTitle()
      if (stage !== 'all') return practise(save!, Number(stage) - 1)
      return play(save!, id as SceneId)
    } else if (pick === 'new') {
      if (going) {
        const sure = await choose(
          [
            { label: tr(ui.no), value: '' },
            { label: tr(ui.yes), value: 'yes' },
          ],
          { kind: 'panel', title: tr(ui.sure), cancel: '' }
        )
        if (!sure) continue
      }
      save = fresh(save?.level)
      forget()
      store(save)
      await closeTitle()
      return play(save)
    }
  }
}

for (;;) {
  try {
    await menu()
  } catch (e) {
    if (!(e instanceof Quit)) {
      console.error(e)
      pulse('broken')
      hint(tr(ui.broken), 8)
      await wait(1)
    }
  }
  // Whatever was running, the menu starts clean.
  silence()
  dropTitle()
  skipper()
  pauser()
  bars(false)
  root.classList.remove('riding', 'many', 'fight')
  sound.motor(0, false, false)
  sound.air()
  sound.whisper(0)
  sound.hush(0.4)
  // Long songs take a lot of memory, and a tablet has little of it.
  sound.forget('chase')
  sound.forget('kai')
  sound.forget('brawl')
  document.querySelectorAll('#stage > *, #hud > *').forEach((el) => el.remove())
  await fade(1, 0.2)
}
