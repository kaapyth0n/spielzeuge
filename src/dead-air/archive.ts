import { chapters, contacts, endings, lastCall } from './story'
import { script } from './voice-lines'
import { filmPrint, firstLightPlate } from './film-stock'
import { btn, icon, lang, portrait, t } from './ui'
import './archive.css'

export const dialHint = (n: number) => script[n === 0 ? 'tune-1' : n === 3 ? 'tune-2' : 'tune-3']
type Recording =
  | ReturnType<typeof dialHint>
  | (typeof chapters)[number]['story']
  | typeof lastCall.story
  | (typeof endings)[number]

export function playback(recording: Recording, hero = -1) {
  const speaker = { vega: 0, ruslan: 1, kira: 2, nika: 5 }[recording.speaker]
  const [name, role] = contacts[speaker]
  const credit = speaker === hero ? t('Вы', 'Du', 'You') : role[lang]
  const rewind =
    '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10a8 8 0 1 1 1.5 7M4 4v6h6"/></svg>'
  const replay = t('Повторить реплику', 'Satz wiederholen', 'Replay line')
  return `<div class="speech arc-call">${portrait(speaker)}
    <div class="arc-actor"><strong>${name[lang]}</strong><span>${credit}</span>
    ${btn('replayArchive', rewind, 'arc-replay', `title="${replay}" aria-label="${replay}"`)}</div>
    <p data-voice>${recording[lang]}</p></div>`
}

export function evidence(chapter: number, hero: number) {
  const part = chapters[chapter] ?? lastCall
  // A new profile sees the same phone as in the prologue. A returning
  // player sees the evidence they recovered, even with cutscenes off.
  const source = chapter ? filmPrint(chapters[chapter - 1].mode, 'win', hero, true) : firstLightPlate(6)
  return `<figure class="arc-proof">
    <div class="arc-frame" style="background-image:url('${source}')"></div>
    <figcaption><div><time>${chapter ? part.time : '2086'}</time>${part.place[lang]}</div>${
    part.clue[lang]
  }</figcaption>
  </figure>`
}

const archiveLabel = () =>
  t('Архив • Другая версия ночи', 'Archiv • Die Nacht neu erzählt', 'Archive • That night retold')

export function castLabel(hero: number) {
  const [name, role] = contacts[hero]
  return `<div class="arc-hero">${portrait(hero)}<div><small>${t('Вы', 'Du', 'You')} / ${role[lang]}</small><strong>${
    name[lang]
  }</strong></div></div>`
}

export const choice = (heading: string, outcome: string) => `<span>${heading}<em>${outcome}</em></span>`
export const tapeLabel = (time = '') =>
  `<div class="arc-label">${icon('cassette')} <span>${archiveLabel()}</span> <b>2089${
    time ? ' · ' + time : ''
  }</b></div>`
