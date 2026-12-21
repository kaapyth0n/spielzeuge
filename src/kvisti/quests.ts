import { jobs, previewFusion } from './adventures.ts'
import { portrait } from './actor.ts'
import { type Game, type PetData } from './game.ts'
import { styleFor } from './people.ts'
import { hasWings, species } from './pets.ts'
import { lines } from './voice-lines.ts'
import { text } from './copy.ts'
import type { Lang } from '../languages.ts'
import type { activity, button } from './menus.ts'
import './quests.css'

type Play = ReturnType<typeof activity>
const image = (url: string) => '<img src="' + url + '" alt="">'
const profile = (i: number) => image(portrait(styleFor(i + 1)))
const animal = (k: number) => image(portrait({ kind: k, stage: 1, wear: 0 }))
const current = (n: number) => ['job', 'go', 'collect', 'received'][n]

export function jobBoard(g: Game, lang: Lang, btn: typeof button) {
  const tr = (k: string) => text(k, lang)
  return (
    '<p>' +
    lines.jobs[lang] +
    '</p><div class="jobBoard">' +
    jobs
      .map((j, i) => {
        const status = g.orders[i]
        const label = tr('npc' + j.person)
        return btn(
          'job:' + i,
          profile(j.person) +
            '<span><strong>' +
            label +
            '</strong>' +
            tr(j.goal) +
            '</span>' +
            animal(j.reward) +
            '<b>' +
            (status === 2 ? '🎁 ' : status === 3 ? '✓ ' : '') +
            tr(current(status)) +
            '</b>',
          'job' + status,
          label + ' · ' + tr(j.goal) + ' · ' + tr(species[j.reward]) + ' · ' + tr(current(status)),
        )
      })
      .join('') +
    '</div>' +
    (g.orders.every((s) => s === 3) ? btn('resetJobs', tr('resetJobs'), 'primary') : '') +
    btn('house:0', '⚗️ ' + tr('machine'), 'choice')
  )
}
export function jobInfo(i: number, g: Game, lang: Lang, btn: typeof button) {
  const j = jobs[i],
    status = g.orders[i]
  const tr = (k: string) => text(k, lang)
  const k = species[j.reward]
  return (
    '<div class="jobIntro">' +
    profile(j.person) +
    '<p>' +
    lines[j.line][lang] +
    '</p></div>' +
    '<div class="rewardCard">' +
    animal(j.reward) +
    '<span>' +
    tr('reward') +
    '<b>' +
    tr(k) +
    '</b>' +
    (hasWings(j.reward) ? '🪽 ' + tr('winged') : '') +
    '</span></div>' +
    (status === 3
      ? '<b>✓ ' + tr('received') + '</b>'
      : btn(
          'errand:' + i,
          tr(status === 0 ? 'agree' : current(status)) + (status !== 2 ? ' → ' + tr(j.goal) : ''),
          'primary',
        )) +
    btn('jobs', tr('jobs'), 'choice')
  )
}

export function forge(g: Game, a: Play, lang: Lang, btn: typeof button) {
  const tr = (k: string) => text(k, lang)
  const result = previewFusion(g, a.picks)
  const label = (p: PetData) => tr(species[p.kind])
  const inputs = [0, 1, 2]
    .map((i) => {
      const p = a.picks[i]
      if (!p) return '<i>+</i>'
      return '<span>' + image(portrait(p)) + '<b>' + label(p) + '</b></span>'
    })
    .join('')
  const display = '<div class="inputs">' + inputs + '</div>'
  const output = result
    ? '<div class="rewardCard">' +
      image(portrait(result)) +
      '<span>' +
      tr('preview') +
      '<b>' +
      label(result) +
      '</b>' +
      tr('ride') +
      (hasWings(result.kind) ? ' · 🪽 ' + tr('fly') : '') +
      '</span></div>'
    : ''
  if (result && a.expected === result.kind) {
    return (
      display +
      output +
      '<p class="warning">' +
      lines.confirmFusion[lang] +
      '</p>' +
      '<div class="row">' +
      btn('revise', tr('change')) +
      btn('combine', tr('combine'), 'primary') +
      '</div>' +
      btn('close', tr('cancel'), 'choice')
    )
  }
  const eligible = g.pets.filter((p) => p.kind !== 7)
  const tooFew = eligible.length < 3
  const offered = g.pets
    .map((p, i) => {
      if (p.kind === 7) return ''
      const selected = a.picks.indexOf(p)
      const type = tr(['egg', 'baby', 'adult'][p.stage])
      return btn(
        'pick:' + i,
        image(portrait(p)) + '<span>' + label(p) + '</span>' + (selected < 0 ? '' : '<b>✓</b>'),
        selected >= 0 ? 'picked' : result ? 'wait' : '',
        label(p) + ' · ' + type + ' · ' + (i + 1) + (selected < 0 ? '' : ' ✓'),
      )
    })
    .join('')
  return (
    '<p>' +
    (tooFew ? tr('chooseThree') : lines.machine[lang]) +
    '</p>' +
    (tooFew
      ? btn('jobs', '★ ' + tr('jobs'), 'primary') + btn('quest', tr('quest'), 'choice')
      : display +
        (result
          ? output + btn('reviewFusion', tr('check'), 'primary')
          : '<b>' + a.picks.length + ' / 3 · ' + tr('noFee') + '</b>') +
        '<div class="collection forge">' +
        offered +
        '</div>') +
    (eligible.length < g.pets.length ? '<p>' + tr('protected') + '</p>' : '')
  )
}
