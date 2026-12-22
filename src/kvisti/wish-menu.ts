import type { Lang } from '../languages.ts'
import { portrait } from './actor.ts'
import { text } from './copy.ts'
import type { PetData } from './game.ts'
import { icon } from './icons.ts'
import { species } from './pets.ts'
import { lines } from './voice-lines.ts'
import { button, img } from './widgets.ts'
import { canChoose, helpers, planFor, request, targets, wish, wishes, type Wish } from './wishes.ts'
import './wishes.css'

const titles: Partial<Record<Wish, string>> = {
  tree: 'sparkle',
  wantLights: 'sparkle',
  home: 'night',
  wantMix: 'mixPets',
  wantPark: 'parkour',
  wantShells: 'shells',
}
const label = (w: Wish, lang: Lang) => text(titles[w] || targets[w][1], lang)
const sign = (w: Wish) => icon(targets[w][1])
export function lightCount(p: PetData) {
  return '<span class="lightCount">' + (p.lit ? '1' : '0') + '/2</span>'
}
function caption(p: PetData, lang: Lang) {
  return lines[request(p)][lang] + (wish(p) === 'wantLights' ? ' ' + (p.lit || 0) + '/2' : '')
}
export function wishControl(p: PetData, lang: Lang, style = 'task petRequest') {
  const w = wish(p)
  const long = style.includes('task')
  const count = w === 'wantLights' ? lightCount(p) : ''
  const message = long ? lines[request(p)][lang] : label(w, lang)
  return button(
    targets[w][0],
    sign(w) + '<span>' + message + '</span>' + count + (long ? '<b aria-hidden="true">›</b>' : ''),
    style,
    caption(p, lang),
  )
}
export function petTile(p: PetData, slot: number, active: number, lang: Lang) {
  const w = wish(p)
  const name = text(species[p.kind], lang)
  const badge =
    '<span class="wishBadge">' +
    sign(w) +
    (w === 'wantLights' ? '<small>' + (p.lit ? '1/2' : '×2') + '</small>' : '') +
    '</span>'
  return button(
    'pet:' + slot,
    img(portrait(p)) + badge + '<span>' + name + '</span>',
    active === slot ? 'picked' : '',
    name + ' · ' + text(['egg', 'baby', 'adult'][p.stage], lang) + ' · ' + caption(p, lang),
  )
}
export function newEggs(pets: PetData[], count: number, lang: Lang) {
  const rows = pets.slice(-count).map((p, i) => {
    const name = text(species[p.kind], lang)
    const words = lines[request(p)][lang]
    return button(
      'newPet:' + (pets.length - count + i),
      img(portrait(p)) + '<span><strong>' + name + '</strong>' + words + '</span>' + sign(wish(p)) + '<b>›</b>',
      'eggGift',
      name + ' · ' + words,
    )
  })
  return (
    '<p>' +
    lines[count === 1 ? 'daily' : 'prize'][lang] +
    ' ' +
    lines.pets[lang] +
    '</p><div class="eggGifts">' +
    rows.join('') +
    '</div>'
  )
}
export function wishCard(p: PetData, lang: Lang) {
  const step = p.progress || 0
  const path = planFor(p)
    .map((w, i) => {
      const state = i < step ? 'done' : i === step ? 'current' : 'later'
      const twice = w === 'wantLights' ? '<small>×2</small>' : ''
      return (
        '<span class="' +
        state +
        '" role="img" aria-label="' +
        lines[w][lang] +
        '"' +
        (i === step ? ' aria-current="step"' : '') +
        '>' +
        (i < step ? '✓' : sign(w) + twice) +
        '</span>'
      )
    })
    .join('')
  return (
    '<div class="wishCard"><div class="wishHeader"><div class="wishPath" role="group" aria-label="' +
    text('wishList', lang) +
    '">' +
    path +
    '</div>' +
    button('pickWish', '⇄ ' + text('pickWish', lang), 'reroll') +
    '</div>' +
    wishControl(p, lang) +
    '</div>' +
    (p.stage < 2 ? '<p class="growth">' + text('growth', lang) + '</p>' : '')
  )
}
export function chooseMenu(p: PetData, lang: Lang) {
  const items = wishes
    .filter((w) => canChoose(p, w))
    .map((w) =>
      button(
        'choose:' + w,
        sign(w) + '<span>' + label(w, lang) + (w === 'wantLights' ? ' ×2' : '') + '</span>',
        wish(p) === w ? 'picked' : '',
        lines[w][lang],
      ),
    )
    .join('')
  return (
    '<p>' +
    lines.chooseWish[lang] +
    '</p>' +
    (p.lit ? '<p>' + text('partialLights', lang) + '</p>' : '') +
    '<div class="chooseWish">' +
    items +
    '</div>' +
    button('pets', '‹ ' + text('pets', lang), 'choice')
  )
}
export function labMenu(p: PetData, helper: number, lang: Lang) {
  const tr = (key: string) => text(key, lang)
  const pic = (kind: number) => img(portrait({ kind, wear: 0, stage: 1 }))
  const friends = helpers
    .filter((k) => k !== p.kind)
    .map((k) => button('helper:' + k, pic(k) + tr(species[k]), k === helper ? 'picked' : ''))
    .join('')
  const preview = img(portrait({ ...p, stage: 1, mix: helper }))
  return (
    '<p>' +
    lines.chooseWings[lang] +
    '</p><div class="wingFriends">' +
    friends +
    '</div>' +
    '<div class="wingPreview" aria-live="polite">' +
    img(portrait(p)) +
    '<b>+</b>' +
    pic(helper) +
    '<b>›</b>' +
    '<div>' +
    preview +
    '</div><span>' +
    tr('wingPreview') +
    ' · ' +
    tr(species[p.kind]) +
    ' + ' +
    tr(species[helper]) +
    '</span></div>' +
    button('mixNow:' + helper, icon('fly') + tr('mixPets'), 'primary') +
    button('pets', tr('cancel'), 'choice')
  )
}
