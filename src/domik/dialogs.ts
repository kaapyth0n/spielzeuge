import { LANGS, LANG_LABEL, type Lang } from '../languages.ts'
import { care, gifts, prices, type Home } from './home.ts'
import { catIcon, giftImage, icon, type Icon } from './icons.ts'
import { label, type Label } from './copy.ts'
import { photos, printPhoto } from './album.ts'
import { get } from './view.ts'

export const panels = ['help', 'heart', 'shop', 'language', 'camera', 'sound'] as const
export type Panel = (typeof panels)[number]
export const modal = get<HTMLDialogElement>('dialog')
export const hints = ['move', 'feed', 'play', 'nap', 'earn', 'carry', 'closet', 'garden', 'holding', 'pet'] as const
export type Hint = (typeof hints)[number]
export const ages = ['baby', 'growing', 'young', 'grown'] as const

export function sheet(panel: Panel, s: Home, lang: Lang, photo?: number) {
  const t = (id: Label) => label(id, lang)
  const action = (name: Label, art: Icon, command: string, value: string, done = false) =>
    `<button class="choice" data-${command}="${value}">${icon(art)}<span>${t(name)}</span>${
      done ? `<i aria-label="${t('done')}">${icon('check')}</i>` : ''
    }</button>`
  let body: string
  let heading: Label = panel
  switch (panel) {
    case 'language':
      body = `<div class="langs">${LANGS.map(
        (l) =>
          `<button lang="${l}" class="choice" data-lang="${l}" aria-pressed="${l === lang}">${LANG_LABEL[l]}${
            lang === l ? icon('check') : ''
          }</button>`
      ).join('')}</div>`
      break
    case 'shop':
      body = `<div class="balance">${icon('coin')}${s.coins}</div>
        <div class="shelves">${gifts
          .map((id) => {
            const owned = s.gifts.includes(id)
            const status = owned
              ? t(id === 'bow' ? (s.bow ? 'takeOff' : 'wear') : 'owned')
              : `${icon('coin')} ${prices[id]}`
            return `<button class="gift ${owned ? 'own' : prices[id] > s.coins ? 'more' : ''}" data-gift="${id}"
            aria-label="${t(id)} · ${owned ? status : t('buy') + ' · ' + prices[id] + ' ' + t('coins')}">
            <span class="goods">${giftImage(id)}</span><span>${t(id)}</span><b>${status}</b></button>`
          })
          .join('')}</div>
        <div class="actions">${action('earn', 'earn', 'hint', 'earn')}</div>`
      break
    case 'help':
      heading = 'choose'
      body = `<p>${t('drag')}</p><div class="help-grid">
        ${hints
          .filter((id) => id !== 'pet')
          .map((id) => action(id, id === 'holding' ? 'move' : id, 'hint', id))
          .join('')}
        ${action('camera', 'camera', 'do', 'camera')}
        ${action('sound', 'sound', 'do', 'sound')}
        ${action('arrange', 'arrange', 'do', 'arrange')}
      </div>`
      break
    case 'heart':
      heading = ages[s.stage]
      body = `<div class="growth">${ages
        .map(
          (age, i) =>
            `<span class="${s.stage === i ? 'now' : ''} ${
              s.stage < i ? 'later' : ''
            }" style="--step:${i}" role="img" aria-label="${t(age)}">${catIcon(i, s.bow && s.stage === i)}</span>`
        )
        .join('')}</div>
        <p>${t(s.stage === 3 ? 'careMore' : 'care')}</p>
        <div class="needs">${care.map((k) => action(k, k, 'hint', k, s.hearts.includes(k))).join('')}</div>
        <div class="actions">${action('camera', 'camera', 'do', 'camera')}${action('shop', 'shop', 'do', 'shop')}</div>`
      break
    case 'sound':
      body = `<div class="mix">${(['speech', 'effects', 'music'] as const)
        .map(
          (k) =>
            `<label>${t(k === 'music' ? 'tune' : k)}
          <input type="range" min="0" max="100" step="1" value="${s.levels[k]}" data-volume="${k}"><output>${
              s.levels[k]
            }</output>
        </label>`
        )
        .join('')}</div>
        <div class="actions">${action(s.muted ? 'unmute' : 'mute', s.muted ? 'unmute' : 'mute', 'do', 'mute')}
          <button class="choice" data-do="music" aria-pressed="${s.music}">${icon('sound')}<span>${t('music')}</span>
            <i aria-hidden="true" ${s.music ? '' : 'hidden'}>${icon('check')}</i></button></div>`
      break
    case 'camera':
      heading = 'photos'
      body =
        photo !== undefined && photos[photo]
          ? `<button class="print" data-do="camera" aria-label="${t('photos')}"><img src="${printPhoto(
              photo
            )}" alt="${t(photos[photo].home.room)}"></button>`
          : `<p>${t('prints')}</p>
        <div class="album">${photos
          .map(
            (item, i) =>
              `<button data-print="${i}"><img src="${printPhoto(i)}" alt="${t(item.home.room)} · ${i + 1}">${icon(
                'heart'
              )}</button>`
          )
          .join('')}</div>
        <div class="actions">${action('photo', 'camera', 'do', 'photo')}</div>`
      break
  }
  modal.dataset.panel = panel
  modal.innerHTML = `<section><button class="round dismiss" data-do="close" aria-label="${t('close')}">${icon(
    'close'
  )}</button>
      <h2 id="modal-title">${t(heading)}</h2>${body}</section>`
  modal.setAttribute('aria-labelledby', 'modal-title')
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
}
