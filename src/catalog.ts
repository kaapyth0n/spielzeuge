import '@fontsource/pt-serif/cyrillic-400.css'
import '@fontsource/pt-serif/latin-400.css'
import '@fontsource/pt-serif/latin-ext-400.css'
import '@fontsource/pt-serif/latin-700.css'
import './catalog.css'
import { title as domikTitle, blurb as domikBlurb } from './domik/copy.ts'
import { title as kvistiTitle, blurb as kvistiBlurb } from './kvisti/copy.ts'
import { title as lunchTitle, blurb as lunchBlurb } from './devochka-copy.ts'
import { copy as PUZZLES_COPY } from './puzzles-data'
import { PRINTS_COPY } from './prints-copy'
import { slimeText } from './slime-copy.ts'
import { scoopConeSvg } from './morozhenka-svg.ts'
import { MOROZHENKA_COPY } from './morozhenka-copy.ts'
import { PESENKI_COPY } from './pesenki-copy.ts'
import { pandaHero } from './pesenki-hero-panda.ts'
import { BOLNICA_COPY } from './bolnica-copy.ts'
import { catBadge } from './bolnica-cat.ts'
import { puppy } from './sobachka-art.ts'
import { LOSHADKA_COPY } from './loshadka-copy.ts'
import { horseSvg } from './loshadka-art.ts'
import { TAMAGOCHI_COPY } from './tamagochi-copy.ts'
import { PUPPY_COPY } from './sobachka-copy.ts'
import { bindQuietLang } from './lang-ui.ts'
import { CATALOG_COPY, type Lang } from './languages.ts'

function setText(selector: string, value: string): void {
  const node = document.querySelector(selector)
  if (node) node.textContent = value
}

function applyCatalog(lang: Lang): void {
  const copy = CATALOG_COPY[lang]
  setText('[data-i18n="on-air-name"]', { ru: 'DEAD AIR. Эпизод 1 · 16+', de: 'DEAD AIR. Episode 1 · 16+', en: 'DEAD AIR. Episode 1 · 16+' }[lang])
  setText('[data-i18n="on-air-blurb"]', {
    ru: 'Город замолчал. Садись на мотоцикл и верни ему ударные. Погони для 1–3 игроков.',
    de: 'Die Stadt ist verstummt. Steig aufs Motorrad und hol ihr das Schlagzeug zurück. Verfolgungsjagden für 1–3 Personen.',
    en: 'The city went silent. Get on the bike and bring back its drums. Chases for 1–3 players.',
  }[lang])
  setText('[data-i18n="domik-name"]', domikTitle[lang])
  setText('[data-i18n="domik-blurb"]', domikBlurb[lang])
  setText('[data-i18n="kvisti-name"]', kvistiTitle[lang])
  setText('[data-i18n="kvisti-blurb"]', kvistiBlurb[lang])
  setText('[data-i18n="radio-blurb"]', {
    ru: 'Исследуй 3D-порт и затопленное метро в одиночку. Гонки и бои для 1–3 игроков.',
    de: 'Erkunde allein den 3D-Hafen und die geflutete Metro. Rennen und Kämpfe für 1–3 Personen.',
    en: 'Explore a 3D port and flooded subway solo. Race and fight with 1–3 players.',
  }[lang])
  setText('[data-i18n="devochka-name"]', lunchTitle[lang])
  setText('[data-i18n="devochka-blurb"]', lunchBlurb[lang])
  setText('[data-i18n="puzzles-name"]', PUZZLES_COPY[lang].title)
  setText('[data-i18n="puzzles-blurb"]', PUZZLES_COPY[lang].blurb)
  setText('[data-i18n="prints-name"]', PRINTS_COPY[lang].title)
  setText('[data-i18n="prints-blurb"]', PRINTS_COPY[lang].blurb)
  setText('[data-i18n="slime-name"]', slimeText('Слайм Чек',lang))
  setText('[data-i18n="slime-blurb"]', slimeText('Игра Вероники. Заботься, наряжай и тяни!',lang))
  setText('[data-i18n="sobachka-name"]', PUPPY_COPY[lang].name)
  setText('[data-i18n="sobachka-blurb"]', PUPPY_COPY[lang].tagline)
  setText('[data-i18n="morozhenka-name"]', MOROZHENKA_COPY[lang].name)
  setText('[data-i18n="morozhenka-blurb"]', `${MOROZHENKA_COPY[lang].byline}. ${MOROZHENKA_COPY[lang].tagline}`)
  setText('[data-i18n="pesenki-name"]', PESENKI_COPY[lang].name)
  setText('[data-i18n="pesenki-blurb"]', `${PESENKI_COPY[lang].byline}. ${PESENKI_COPY[lang].tagline}`)
  setText('[data-i18n="loshadka-name"]', LOSHADKA_COPY[lang].name)
  setText('[data-i18n="loshadka-blurb"]', `${LOSHADKA_COPY[lang].byline}. ${LOSHADKA_COPY[lang].tagline}`)
  setText('[data-i18n="tamagochi-name"]', TAMAGOCHI_COPY[lang].name)
  setText('[data-i18n="tamagochi-blurb"]', `${TAMAGOCHI_COPY[lang].byline}. ${TAMAGOCHI_COPY[lang].tagline}`)
  setText('[data-i18n="bolnica-name"]', BOLNICA_COPY[lang].name)
  setText('[data-i18n="bolnica-blurb"]', `${BOLNICA_COPY[lang].byline}. ${BOLNICA_COPY[lang].tagline}`)
  document.title = copy.documentTitle
  const meta = document.querySelector('meta[name="description"]')
  if (meta) meta.setAttribute('content', copy.description)

  setText('[data-i18n="kicker"]', copy.kicker)
  setText('[data-i18n="title"]', copy.title)
  setText('[data-i18n="sub"]', copy.sub)
  setText('[data-i18n="kuckuck-name"]', copy.kuckuckName)
  setText('[data-i18n="kuckuck-blurb"]', copy.kuckuckBlurb)
  setText('[data-i18n="chunyashka-name"]', copy.chunyashkaName)
  setText('[data-i18n="chunyashka-blurb"]', copy.chunyashkaBlurb)
  setText('[data-i18n="sheet-title"]', copy.sheetTitle)
  setText('[data-i18n="sheet-hint"]', copy.sheetHint)

  const nav = document.querySelector('.catalog-grid')
  if (nav) nav.setAttribute('aria-label', copy.navLabel)

  const langBtn = document.querySelector<HTMLElement>('#lang-toggle')
  if (langBtn) langBtn.setAttribute('aria-label', copy.langAria)
}

const puppyArt = document.querySelector('#catalog-puppy')
if (puppyArt) puppyArt.innerHTML = puppy()
const scoopArt = document.querySelector('#catalog-morozhenka')
if (scoopArt) scoopArt.innerHTML = scoopConeSvg('mint', 0, true)
const pesenkiArt = document.querySelector('#catalog-pesenki')
if (pesenkiArt) pesenkiArt.innerHTML = pandaHero
const kittyArt = document.querySelector('#catalog-bolnica')
if (kittyArt) kittyArt.innerHTML = catBadge({ fur: 'white', tint: 'grey', wear: ['cap', 'stethoscope'] }, { id: 'catalogkitty' })
const ponyArt = document.querySelector('#catalog-loshadka')
if (ponyArt)
  ponyArt.innerHTML = horseSvg(
    { color: 'pink', mane: 'rainbow', tail: 'rainbow', clip: 'crown', horn: true, wings: false },
    { id: 'catalogpony' },
  ).replace(/viewBox="[^"]*"/, 'viewBox="20 40 455 385"')
bindQuietLang(applyCatalog)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js')
  })
}
