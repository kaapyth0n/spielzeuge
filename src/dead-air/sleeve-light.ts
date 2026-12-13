import { underGlass, findMark, glints } from './sleeve-details'
import { t, lang, btn, say, fx, $ } from './ui'
import { contacts } from './story'

const back = () => btn('unlight', t('К разговору', 'Zum Gespräch', 'Back to the conversation'), 'nt-ghost')
const item = () => t('На просвет', 'Im Streiflicht', 'In the lamplight')
const examine = () => t('Рассмотреть вместе', 'Zusammen ansehen', 'Take a closer look')
const title = () => t('Проведи лучом по столу', 'Führe das Licht über den Tisch', 'Sweep the light across the table')
const prompt = () =>
  t(
    'Видишь две искры? Наведи свет на одну из них. А хочешь, посидим в темноте.',
    'Siehst du die beiden Funken? Leuchte auf einen davon. Oder wir sitzen einfach im Dunkeln.',
    'See those two glints? Shine the light on one. Or we can just sit in the dark.'
  )
const silence = () => t('Посидим молча', 'Ein bisschen Stille', 'Sit together quietly')

export function invitation(id: number, memory: number) {
  return btn('lamplight', '✧　' + item() + (memory ? '　·　' + underGlass[id][memory - 1].name[lang] : ''), 'nt-light')
}

export class Lamplight {
  value = 50
  answer = -1
  age = 0
  private last = -1
  private ready = false
  private id: number
  constructor(id: number) {
    this.id = id
  }
  get picked() {
    return findMark(this.id, this.value)
  }
  get waiting() {
    return this.answer === 2 && !this.ready
  }
  get cut() {
    return this.answer < 0 ? 3 : this.waiting ? 1 : 2
  }
  select(n: number) {
    if (n === 0 && this.picked === -1) return
    this.answer = n ? 2 : this.picked
    this.age = 0
    this.ready = false
    fx(this.answer === 2 ? 'snap' : this.id === 5 ? 'taps' : 'china')
  }
  advance(dt: number) {
    if (!this.waiting || document.hidden) return false
    this.age += Math.min(0.25, dt)
    const span = this.id === 5 ? 8 : 3.4
    $('#nt-time')?.style.setProperty('--quiet', Math.min(1, this.age / span) * 100 + '%')
    if (this.age >= span) {
      this.ready = true
      return true
    }
    return false
  }
  get beam() {
    return this.answer < 0 ? this.value : undefined
  }
  draw() {
    const a = underGlass[this.id]
    let content = ''
    if (this.waiting) {
      content = `<p>${silence()}</p><div id="nt-time" aria-hidden="true"></div>${btn(
        'replynow',
        t('Включить свет', 'Licht an', 'Turn the light on')
      )}`
    } else if (this.answer >= 0) {
      const current = a[this.answer]
      content = `<strong>${current.name[lang]}</strong><p data-voice>${current.reply[lang]}</p>${btn(
        'lamplight',
        examine()
      )}`
    } else {
      const points = glints[this.id].map(([x]) => `<i style="left:${50 + x / 0.265}%"></i>`).join('')
      content = `<p data-voice>${prompt()}</p>
      <label class="nt-beam">${title()}　←　→
      <span>${points}<input id="nt-ray" type="range" min="0" max="100" step="1" value="${
        this.value
      }" aria-label="${title()}"></span></label>
      ${btn('asklight', '✧　' + examine(), 'hot', 'disabled')}
      ${btn('lampshade', a[2].name[lang] + '　·　' + silence())}`
    }
    return `<div class="nt-sheet nt-shade"><small>07　/　${
      contacts[this.id][0][lang]
    }</small><h1>${item()}</h1>${content}${back()}</div>`
  }
  private read(n: number, announce = true) {
    if (this.answer >= 0) return
    const input = $<HTMLInputElement>('#nt-ray')
    const button = $<HTMLButtonElement>('[data-action="asklight"]')
    if (!input || !button) return
    input.value = String(n)
    this.value = input.valueAsNumber
    const i = this.picked
    const name = underGlass[this.id][i]?.name[lang]
    if (name) input.setAttribute('aria-valuetext', name)
    else input.removeAttribute('aria-valuetext')
    button.disabled = !name
    button.textContent = name ? '✧　' + name : '✧　' + examine()
    if (i !== this.last && announce && name) {
      fx('snap')
      say(name)
    }
    this.last = i
  }
  mount() {
    const field = $<HTMLInputElement>('#nt-ray')
    if (!field) return
    field.oninput = () => this.read(field.valueAsNumber)
    this.read(this.value, false)
  }
  bind(table: HTMLElement) {
    table.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0 || this.answer >= 0) return
      e.preventDefault()
      table.setPointerCapture(e.pointerId)
      move(e)
    }
    const move = (e: PointerEvent) => {
      if (!table.hasPointerCapture(e.pointerId) || this.answer >= 0) return
      const box = table.getBoundingClientRect()
      const width = Math.min(box.width, box.height * 1.65)
      this.read(50 + ((e.clientX - box.left - box.width * 0.5) / width) * 132)
    }
    table.onpointermove = move
  }
  key(e: KeyboardEvent) {
    if (this.answer >= 0 || e.ctrlKey || e.altKey || e.metaKey) return
    if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') {
      e.preventDefault()
      this.read(this.value + (e.code === 'ArrowRight' ? 4 : -4))
    } else if (
      e.key === 'Enter' &&
      (!(e.target instanceof HTMLButtonElement) || e.target.dataset.action === 'lamplight')
    ) {
      e.preventDefault()
      $<HTMLButtonElement>('[data-action="asklight"]')?.click()
    }
  }
  finish() {
    this.ready = false
    this.answer = -1
    this.age = 0
    this.last = -1
  }
}
