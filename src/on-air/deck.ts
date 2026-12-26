import { LANG_LABEL, LANGS, pickLang, type Lang } from '../languages'
import { firstLang } from './save'
import './deck.css'

// How to put the game into Steam on a Steam Deck. The work is done by
// public/on-air/deck.sh, this page only hands over the command.
const command = 'curl -fsSL https://spielzeuge.kapitonov.su/on-air/deck.sh | bash'
const copy: Record<Lang, { title: string; intro: string; steps: [string, string, string, string]; copy: string; copied: string; why: string; back: string }> = {
  ru: {
    title: 'DEAD AIR · Steam',
    intro: 'Один раз настрой на рабочем столе Steam Deck, и игра будет запускаться прямо из игрового режима.',
    steps: [
      'Переключись на рабочий стол: кнопка STEAM, «Питание», «Рабочий стол». Открой там эту страницу.',
      'Открой приложение Konsole, вставь команду и нажми Enter.',
      'Вернись в игровой режим. DEAD AIR лежит в библиотеке, в разделе сторонних игр.',
      'Перед первым запуском нажми значок геймпада у игры и выбери шаблон «Gamepad with Mouse Trackpad». Steam запомнит его для этой игры.',
    ],
    copy: 'Скопировать команду',
    copied: 'Скопировано',
    why: 'Команда разрешает браузеру читать список геймпадов системы, создаёт ярлык, добавляет его в Steam и ставит обложку. Пароль не нужен. Игра уже в Steam, но без картинки? Запусти команду ещё раз. Выйти из игры: кнопка STEAM, «Выйти из игры».',
    back: '← К игре',
  },
  de: {
    title: 'DEAD AIR · Steam',
    intro: 'Einmal auf dem Desktop des Steam Deck einrichten, dann startet das Spiel direkt aus dem Spielmodus.',
    steps: [
      'Wechsle zum Desktop: STEAM-Taste, „Ein/Aus“, „Zum Desktop wechseln“. Öffne dort diese Seite.',
      'Öffne die App Konsole, füge den Befehl ein und drück Enter.',
      'Geh zurück in den Spielmodus. DEAD AIR liegt in der Bibliothek bei den Spielen, die nicht von Steam sind.',
      'Drück vor dem ersten Start beim Spiel auf das Gamepad-Symbol und wähle die Vorlage „Gamepad with Mouse Trackpad“. Steam merkt sie sich für dieses Spiel.',
    ],
    copy: 'Befehl kopieren',
    copied: 'Kopiert',
    why: 'Der Befehl lässt den Browser die Gamepad-Liste des Systems lesen, legt eine Verknüpfung an, trägt sie in Steam ein und setzt das Cover. Ein Passwort ist nicht nötig. Das Spiel ist schon in Steam, aber ohne Bild? Starte den Befehl noch einmal. Beenden: STEAM-Taste, „Spiel beenden“.',
    back: '← Zum Spiel',
  },
  en: {
    title: 'DEAD AIR · Steam',
    intro: 'Set it up once on the Steam Deck desktop, and the game starts straight from Gaming Mode.',
    steps: [
      'Switch to the desktop: STEAM button, Power, Switch to Desktop. Open this page there.',
      'Open the Konsole app, paste the command and press Enter.',
      'Go back to Gaming Mode. DEAD AIR is in the library, among the non-Steam games.',
      'Before the first start, press the gamepad icon next to the game and choose the template "Gamepad with Mouse Trackpad". Steam remembers it for this game.',
    ],
    copy: 'Copy the command',
    copied: 'Copied',
    why: 'The command lets the browser read the system’s list of gamepads, makes a shortcut, adds it to Steam and sets the cover. It needs no password. The game is in Steam already but has no picture? Run the command again. To quit: STEAM button, Exit game.',
    back: '← To the game',
  },
}

const root = document.querySelector<HTMLElement>('#deck')!
const make = <K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, ...inside: (Node | string)[]) => {
  const el = Object.assign(document.createElement(tag), props)
  el.append(...inside)
  return el
}
function draw(lang: Lang) {
  const c = copy[lang]
  document.documentElement.lang = lang
  document.title = `${c.title} Deck`
  const code = make('code', {}, command)
  const button = make('button', { className: 'copy', type: 'button' }, c.copy)
  button.addEventListener('click', async () => {
    // Without the clipboard the text gets selected, ready for the menu.
    try {
      await navigator.clipboard.writeText(command)
      button.textContent = c.copied
    } catch {
      getSelection()?.selectAllChildren(code)
    }
  })
  const nav = make('nav')
  for (const l of LANGS) {
    const b = make('button', { type: 'button' }, l.toUpperCase())
    b.setAttribute('aria-label', LANG_LABEL[l])
    b.setAttribute('aria-pressed', String(l === lang))
    b.addEventListener('click', () => {
      pickLang(l)
      draw(l)
    })
    nav.append(b)
  }
  const [desk, paste, library, layout] = c.steps
  root.replaceChildren(
    make('header', {}, make('a', { href: `/on-air/?lang=${lang}` }, c.back), nav),
    make('h1', {}, c.title),
    make('p', {}, c.intro),
    make('ol', {}, make('li', {}, desk), make('li', {}, paste, code, button), make('li', {}, library), make('li', {}, layout)),
    make('p', { className: 'small' }, c.why)
  )
}
draw(firstLang())
