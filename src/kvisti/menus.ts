import { lessons } from './guide.ts'
import { jobBoard, jobInfo, forge } from './quests.ts'
import { jobs } from './adventures.ts'
import type { PetData } from './game.ts'
import { pairsGame, sundaeGame, cards, parlour } from './arcade.ts'
import './arcade.css'
import { routes } from './clouds.ts'
import { portrait } from './actor.ts'
import { looks, pet, need, dateKey, seasonNow, tasks, winner, finalDay, type Game } from './game.ts'
import { canFly, hasWings, petWear, species } from './pets.ts'
import { styleFor, type Style } from './people.ts'
import { seasonNames, text } from './copy.ts'
import { icon } from './icons.ts'
import { lines, residents, type Cue } from './voice-lines.ts'
import type { Lang } from '../languages.ts'
import { lake } from './village-lake.ts'
import { destinations } from './destinations.ts'
import { villageMap } from './village-map.ts'

import { button, img } from './widgets.ts'
import { wishSpot } from './wishes.ts'
import { labMenu, chooseMenu, wishCard, petTile, wishControl, lightCount, newEggs } from './wish-menu.ts'
export { button, img }
export function activity() {
  return {
    helper: 11,
    giftCount: 1,
    level: 0,
    board: Array<number>(9).fill(0),
    round: [] as number[],
    npc: 0,
    invitees: [1, 2, 3, 4],
    job: 0,
    picks: [] as PetData[],
    expected: -1,
    photo: '',
    fish: 'cast',
    loot: '',
    healed: [] as number[],
    slot: 4,
    pairs: pairsGame(),
    shop: sundaeGame(),
    topic: 'hi' as Cue,
    category: 'face' as keyof Style,
    page: 0,
  }
}
export function menu(
  key: string,
  g: Game,
  a: ReturnType<typeof activity>,
  lang: Lang,
  x: number,
  z: number,
  rivals: number[],
) {
  const d = new Date(),
    date = dateKey(d)
  const tr = (s: string) => text(s, lang)
  const primary = (action: string, label = action) => button(action, tr(label), 'primary')
  const choice = (action: string, label = action) => button(action, icon(label) + tr(label), 'choice')
  const p = pet(g),
    want = need(g)
  const petLabel = (i: number) => tr(species[i])
  const mini = (n: number) => img(portrait({ kind: n, stage: 1, wear: 0 }), 'mini')
  const animal = p ? img(portrait(p), 'bigPet') : img(portrait('gift'), 'bigPet')
  const who = jobs.findIndex((j) => j.person === a.npc)
  const [, offer, offerLabel] = residents[a.npc]
  const grid = (html: string) => '<div class="grid">' + html + '</div>'
  const row = (html: string) => '<div class="row">' + html + '</div>'
  const para = (s: string) => '<p>' + s + '</p>'
  function closet() {
    const k = a.category
    const entries = Object.keys(looks)
      .map((cat) => button('tab:' + cat, tr(cat), k === cat ? 'picked' : ''))
      .join('')
    const garment = k === 'outfit' || k === 'bottom'
    const options = looks[k].map((v: string, i) => {
      const visual =
        v.startsWith('#') && !garment
          ? '<i style="background:' + v + '"></i>'
          : img(portrait({ ...g.style, [k]: i }, garment))
      return button('look:' + i, visual, g.style[k] === i ? 'picked' : '', tr(v) || tr(k) + ' ' + (i + 1))
    })
    return (
      '<div class="studio">' +
      '<div class="mirror">' +
      img(portrait(g.style, garment)) +
      (g.style.accessory === 6 || g.style.accessory === 7 ? '<b>♫</b>' : '') +
      '</div>' +
      '<div>' +
      entries +
      '</div></div><div class="swatches wardrobeGrid ' +
      (garment ? 'outfits' : '') +
      '">' +
      (k === 'outfit' ? [...options.slice(12), ...options.slice(0, 12)] : options).join('') +
      '</div>' +
      primary('done')
    )
  }
  switch (key) {
    case 'help':
      return (
        para(lines.hints[lang]) +
        '<div class="lessonList">' +
        lessons.map(([k, image, title]) => button('guide:' + k, '<b>' + image + '</b>' + tr(title))).join('') +
        '</div>' +
        choice('basics')
      )
    case 'basics':
      return (
        para(lines.help[lang]) + para(tr('guide')) + para(tr('keys')) + para(tr('blurb')) + primary('close', 'play')
      )
    case 'map':
      return (
        destinations(tr, button, g.records) +
        '<div class="season">' +
        ['❄️', '🌷', '☀️', '🍁'][seasonNow()] +
        ' ' +
        tr(seasonNames[seasonNow()]) +
        '</div>' +
        villageMap(x, z, tr, wishSpot(want))
      )
    case 'gift':
      return (
        img(portrait('gift'), 'bigPet') +
        para(tr('free')) +
        (date > g.daily || !p ? primary('today') : para(tr('tomorrow')) + primary('pets')) +
        row(choice('visit:advent', 'advent') + choice('quest'))
      )
    case 'jobs':
      return jobBoard(g, lang, button)
    case 'job':
      return jobInfo(a.job, g, lang, button)
    case 'newEggs':
      return newEggs(g.pets, a.giftCount, lang)
    case 'pickWish':
      return chooseMenu(p, lang)
    case 'wingLab':
      return labMenu(p, a.helper, lang)
    case 'machine':
      return (want === 'wantMix' && !a.picks.length ? wishControl(p, lang) : '') + forge(g, a, lang, button)
    case 'quest':
      return (
        button('jobs', mini(11) + tr('jobs') + ' ›', 'task') +
        para(lines.quest[lang]) +
        tasks
          .map((v, i) =>
            button(
              v === 'games' ? 'visit:games' : 'visit:' + v,
              icon(v) + tr(['angler', 'challenge', 'course'][i]) + '<b>' + (g.quest.includes(v) ? '✓' : '›') + '</b>',
              'task ' + (g.quest.includes(v) ? 'complete' : ''),
            ),
          )
          .join('') +
        (g.quest.length === 3 ? primary('prize') : row(mini(0) + mini(1) + mini(2) + mini(3) + mini(4))) +
        choice('visit:park', 'park')
      )
    case 'advent':
      return (
        para(tr('december')) +
        '<div class="calendar">' +
        Array.from({ length: 24 }, (_, i) => {
          const n = i + 1,
            stamp = d.getFullYear() * 10000 + 1200 + n,
            opened = g.advent.includes(stamp)
          return opened || d.getMonth() !== 11 || d.getDate() < n
            ? '<span class="' + (opened ? 'opened' : '') + '">' + (opened ? (n % 3 ? '⭐' : '🥚') : n) + '</span>'
            : button('door:' + n, String(n))
        }).join('') +
        '</div><div class="ribbon">' +
        mini(7) +
        tr('phoenix') +
        '</div>' +
        para(tr('finale')) +
        para('🐾 ' + g.pets.length + ' / 🏆 ' + Math.max(1, g.pets.length, ...rivals)) +
        (finalDay(d) && g.trophy !== d.getFullYear() && g.pets.length >= Math.max(...rivals, 1)
          ? primary('finale', 'collect')
          : '')
      )
    case 'wardrobe':
      return closet()
    case 'mall':
      return (
        img(portrait(g.style, true), 'bigPet') +
        grid(choice('wardrobe') + choice('pets') + choice('garage') + choice('photo'))
      )
    case 'pets': {
      if (!p || !want) return img(portrait('gift'), 'bigPet') + primary('gift') + choice('jobs')
      const start = a.page * 8
      const pager = (dir: number) => button('page:' + dir, dir > 0 ? '›' : '‹', '', tr('pets'))
      return (
        '<div class="petInfo"><div class="petHero">' +
        animal +
        '<div><h2>' +
        petLabel(p.kind) +
        '</h2>' +
        (hasWings(p.kind, p.mix) ? '🪽 ' + tr('winged') + ' · ' : '') +
        tr(['egg', 'baby', 'adult'][p.stage]) +
        ' · ' +
        tr('level') +
        ' ' +
        (p.stage + 1) +
        '<div class="hearts">' +
        (p.stage === 2 ? '💖💖' : (p.progress || 0) % 2 ? '💖🤍' : '🤍🤍') +
        '</div></div></div>' +
        (p.stage === 2 ? row(primary('ride:3', 'ride') + (canFly(p) ? choice('ride:4', 'fly') : '')) : '') +
        wishCard(p, lang) +
        '</div><div class="petShelf">' +
        row(button('lab', icon('lab') + tr('lab'), 'choice', tr('machine')) + choice('jobs')) +
        (p.stage > 0
          ? '<div class="clothes">' +
            petWear
              .map((v, i) => button('wear:' + i, ['∅', '🧣', '👑', '🎀', '🎩'][i], p.wear === i ? 'picked' : '', tr(v)))
              .join('') +
            '</div>'
          : '') +
        row(
          (start > 0 ? pager(-1) : '') +
            '<b>🐾 ' +
            g.pets.length +
            '</b>' +
            (start + 8 < g.pets.length ? pager(1) : ''),
        ) +
        '<div class="collection">' +
        g.pets
          .slice(start, start + 8)
          .map((v, i) => petTile(v, start + i, g.active, lang))
          .join('') +
        '</div></div>'
      )
    }
    case 'garage':
      return grid(
        [img(portrait(g.style, true)), img(portrait('car')), img(portrait('plane')), animal]
          .map((image, i) => {
            const title = tr(['walk', 'car', 'plane', 'ride'][i])
            return i === 3 && p?.stage !== 2
              ? button('pets', image + title + ' · 3', 'locked')
              : button('ride:' + i, image + title)
          })
          .join(''),
      )
    case 'tree':
      return (
        (want === 'wantLights'
          ? para(lines[p.lit ? 'againLights' : want][lang]) + lightCount(p)
          : para(lines.tree[lang])) + primary('light')
      )
    case 'hospital':
      return p
        ? '<div class="clinic">' +
            animal +
            [0, 1, 2]
              .map((n) =>
                a.healed.includes(n)
                  ? '<span class="flake flake' + n + '">❤️</span>'
                  : button('snow:' + n, '❄️', 'flake flake' + n, tr('snow') + ' ' + (n + 1)),
              )
              .join('') +
            '</div>' +
            (a.healed.length < 3
              ? para(lines.heal[lang]) + '<strong>' + a.healed.length + ' / 3</strong>'
              : primary('close', 'done'))
        : primary('gift')
    case 'fish':
      return (
        lake(a.fish, a.loot) +
        (a.fish === 'wait'
          ? '<button class="primary" data-do="early">' + tr('wait') + '</button>'
          : a.fish === 'pull'
            ? primary('pull')
            : a.fish === 'caught'
              ? para(tr('loot') + ' ' + a.loot) + row(primary('cast', 'again') + primary('close', 'done'))
              : primary('cast'))
      )
    case 'race':
      return (
        img(portrait('car'), 'bigPet') +
        para(tr('raceGoal')) +
        para(lines.boost[lang]) +
        (g.best ? para(tr('best') + ' · ' + g.best.toFixed(1) + ' s') : '') +
        primary('run:race', 'start')
      )
    case 'park':
      return (
        (want === 'wantPark' ? '<strong class="cloudWish">💗 ' + lines.anyCloud[lang] + '</strong>' : '') +
        '<div class="routes">' +
        routes
          .map((r, i) =>
            button(
              'level:' + i,
              '<b>' +
                ['🌈', '⚡️', '🌀', '🍧'][i] +
                '</b><span>' +
                tr(r.name) +
                '<small>' +
                '★'.repeat(i + 1) +
                '</small></span><em>' +
                (g.cloudWins[i] ? '🏆 ' + g.cloudWins[i] : '☁ ' + (r.x.length - 1)) +
                '</em>',
              a.level === i ? 'picked' : '',
              tr('level') + ' ' + (i + 1) + ' · ' + tr(r.name),
            ),
          )
          .join('') +
        '</div>' +
        para(lines[routes[a.level].cue][lang]) +
        primary('run:park', 'start')
      )
    case 'pairs':
      return (
        (p && a.pairs.found.size === a.pairs.deck.length && p.stage < 2
          ? wishControl(p, lang)
          : para(lines.pairs[lang])) + cards(a.pairs, tr, button, mini, petLabel, g.records[2])
      )
    case 'scoop':
      return (
        (p &&
        a.shop.n === a.shop.orders.length - 1 &&
        a.shop.made.length === a.shop.orders[a.shop.n].length &&
        p.stage < 2
          ? wishControl(p, lang)
          : para(lines.scoop[lang])) + parlour(a.shop, tr, button, g.records[3])
      )
    case 'games':
      return grid(
        choice('pairs') +
          choice('scoop') +
          choice('travel:bay', 'bay') +
          choice('travel:grove', 'grove') +
          choice('match') +
          choice(p ? 'duel' : 'pets', p ? 'duel' : 'pets') +
          choice('visit:race', 'race') +
          choice('visit:park', 'park'),
      )
    case 'match': {
      const result = winner(a.board)
      const board = a.board
        .map((v, i) =>
          button(
            'cell:' + i,
            ['', '×', '○'][v],
            v === 2 ? 'bot' : '',
            tr('match') + ' ' + (i + 1) + ' ' + ['', '×', '○'][v],
          ),
        )
        .join('')
      return (
        '<div class="board">' +
        board +
        '</div>' +
        (!result
          ? para(lines.match[lang])
          : para(result === 3 ? tr('draw') : lines[result === 1 ? 'win' : 'retry'][lang]) + primary('match', 'again'))
      )
    }
    case 'duel': {
      const [us, them, result] = a.round
      const hand = ['🪨', '📄', '✂️']
      return (
        row(animal + '<b>VS</b>' + mini(a.npc % 7)) +
        (a.round.length
          ? '<h2>' +
            hand[us] +
            ' · ' +
            hand[them] +
            '</h2>' +
            para(result === 0 ? tr('draw') : lines[result === 1 ? 'win' : 'retry'][lang]) +
            primary('duel', 'again')
          : para(tr('choose')) +
            row(hand.map((v, i) => button('hand:' + i, v, 'move', tr(['rock', 'paper', 'scissors'][i]))).join('')))
      )
    }
    case 'emotes':
      return grid(choice('wave') + choice('dance') + choice('photo') + choice('friends'))
    case 'photo':
      return (
        img(a.photo, 'photo') +
        '<a class="primary" download="Kvisti.jpg" href="' +
        a.photo +
        '">' +
        tr('albums') +
        '</a>' +
        choice('friends')
      )
    case 'wedding':
      return (
        '<div class="wedding">' +
        img(portrait(g.style, true)) +
        img(portrait(styleFor(a.npc + 1), true)) +
        '</div>' +
        row(button('guest:-1', '‹', '', tr('friend')) + tr('npc' + a.npc) + button('guest:1', '›', '', tr('friend'))) +
        '<div class="audience"><b>' +
        tr('guests') +
        ' · ' +
        a.invitees.length +
        ' / 6</b><div>' +
        Array.from({ length: 16 }, (_, i) =>
          i === a.npc
            ? ''
            : button(
                'inviteGuest:' + i,
                img(portrait(styleFor(i + 1))) + '<span>' + tr('npc' + i) + '</span>',
                a.invitees.includes(i) ? 'picked' : '',
                tr('npc' + i) + (a.invitees.includes(i) ? ' ✓' : ''),
              ),
        ).join('') +
        '</div></div><div id="inviteGroup"></div>' +
        primary('party')
      )
    case 'npc':
      return (
        img(portrait(styleFor(a.npc + 1)), 'bigPet') +
        para(lines[a.topic][lang]) +
        (who === -1
          ? ''
          : button(
              'job:' + who,
              mini(jobs[who].reward) + tr(g.orders[who] === 2 ? 'collect' : 'job') + ' · ' + tr(jobs[who].goal),
              'task',
            )) +
        (a.topic === 'hi' || a.topic === 'bond' ? '' : choice(offer, offerLabel)) +
        (g.friends.includes(a.npc) ? '<h2>💜 ' + tr('friend') + '</h2>' : primary('add')) +
        grid(
          choice('wave') +
            choice(offer === 'dance' ? 'photo' : 'dance') +
            choice(offer === 'match' ? 'games' : 'match') +
            choice(!p ? 'gift' : offer === 'duel' ? 'pets' : 'duel'),
        )
      )
    default:
      return ''
  }
}
