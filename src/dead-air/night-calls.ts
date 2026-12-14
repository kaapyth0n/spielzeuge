import type { Game, Lang, Mode } from './engine'
import type { Race } from './races'
import { watchRing } from './ring-log'
import { line } from './story'

const terms = {
  answer: line('Принял', 'Verstanden', 'Got it'),
  ride: line('В мой след', 'Windschatten', 'Draft me'),
  clear: line('Чисто!', 'Freie Fahrt!', 'Clear!'),
  left: line('Иду слева', 'Links vorbei', 'Passing left'),
  right: line('Иду справа', 'Rechts vorbei', 'Passing right'),
  pass: line('Отдам ↑', 'Abgabe ↑', 'I’ll pass ↑'),
  take: line('Приму ↑', 'Annahme ↑', 'I’ll take ↑'),
  assist: line('Сюда!', 'Zu mir!', 'Over here!'),
  lift: line('Подниму B', 'Hochziehen B', 'I’ll lift B'),
  wire: line('К тросу', 'Zum Seil', 'To the cable'),
  roof: line('Иду верхом', 'Übers Dach', 'Going high'),
  deck: line('Внизу!', 'Unten!', 'Down here!'),
  split: line('Разойдись', 'Aufteilen', 'Split up'),
  charge: line('Беру ×4', 'Ich lade ×4', 'Charging ×4'),
  beacon: line('Беру маяк', 'Zum Signal', 'On beacon'),
  save: line('Помоги B', 'Hilf mir B', 'Help me B'),
  rescue: line('Выручай −A', 'Hilfe −A', 'Help −A'),
  cover: line('Прикрой', 'Deckung', 'Cover me'),
  strike: line('Вместе!', 'Zusammen!', 'Together!'),
  ready: line('Готов!', 'Bereit!', 'Ready!'),
  respect: line('Красиво!', 'Stark!', 'Nice!'),
}
type Mark = keyof typeof terms
type Spot = { x: number; y: number; mark: Mark }
const spots = new WeakMap<Game, (id: number) => Spot>()
export function callSpot(game: Game, read: (id: number) => Spot) {
  spots.set(game, read)
}

// Only bit 6 is used. It is peeled away before any ordinary game tick,
// so a gesture can't cause a drift, deflect a shot or change a replay.
function choose(game: Game, mode: Mode, seat: number, mask: number): Mark {
  const spot = spots.get(game)?.(seat)
  if (spot) return spot.mark
  if ('race' in game) {
    const race = game.race as Race
    const car = race.cars[seat]
    if (car.arrived !== undefined) return 'clear'
    if (race.relay) return race.relay.owner === seat ? 'pass' : 'take'
    return mask & 1 ? 'left' : mask & 2 ? 'right' : 'ride'
  }
  const self = watchRing(game)?.field.find((f) => !f.ai && f.index === seat)
  if (mode === 'brawl') return self && !self.hp ? 'save' : self && self.hp < self.max * 0.33 ? 'cover' : 'strike'
  return mask & 8 ? 'respect' : 'ready'
}
import { lamps } from './night-lights'
type Call = { seat: number; mark: Mark; life: number; answered: boolean }
export class NightCalls {
  private held = 0
  private colors = lamps('jump')
  private calls: Call[] = []
  private cooldown = [0, 0, 0]
  clear() {
    this.held = 0
    this.calls.length = 0
    this.cooldown.fill(0)
  }
  tick(game: Game, mode: Mode, input: number[], notify: (id: number, reply: boolean) => void) {
    this.colors = lamps(mode)
    let down = 0
    for (const c of this.calls) c.life--
    while (this.calls.length && this.calls[0].life <= 0) this.calls.shift()
    for (let id = 0; id < input.length; id++) {
      const mask = input[id]
      if (this.cooldown[id]) this.cooldown[id]--
      if (!(mask & 64)) continue
      const bit = 1 << id
      down |= bit
      if (this.held & bit || this.cooldown[id]) continue
      const last = this.calls.at(-1)
      const reply = !!(
        last &&
        !last.answered &&
        last.mark !== 'answer' &&
        last.seat !== id &&
        last.life <= 117 &&
        last.life >= 22
      )
      if (reply) last.answered = true
      this.calls = this.calls.filter((c) => c.seat !== id)
      this.calls.push({ seat: id, mark: reply ? 'answer' : choose(game, mode, id, mask), life: 132, answered: false })
      this.cooldown[id] = 102
      notify(id, reply)
    }
    this.held = down
    return down ? input.map((x) => x & 63) : input
  }
  labels(l: Lang) {
    return this.calls.map((c) => ({
      id: c.seat,
      text: 'P' + (c.seat + 1) + ' · ' + terms[c.mark][l] + (c.answered ? ' ✓' : ''),
    }))
  }
  print(l: Lang) {
    const row = document.querySelector<HTMLElement>('.crew-signals')
    if (!row) return
    const entries = this.labels(l)
    const value = entries.map((e) => e.text).join('|')
    if (value === row.dataset.radio) return
    row.dataset.radio = value
    row.innerHTML = entries.map((e) => `<span style="--ink:${this.colors[e.id]}">${e.text}</span>`).join('')
  }
  point(game: Game, c: CanvasRenderingContext2D) {
    if (!this.calls.length) return
    const read = spots.get(game)
    if (!read) return
    c.save()
    c.setTransform(c.canvas.width / 640, 0, 0, c.canvas.height / 360, 0, 0)
    for (const a of this.calls) {
      const p = read(a.seat)
      if (!p || p.x < -4 || p.x > 644 || p.y < 24 || p.y > 357) continue
      const x = Math.min(626, Math.max(14, Math.round(p.x))),
        y = Math.max(63, Math.round(p.y) - 35)
      c.lineWidth = 4
      c.strokeStyle = '#120c25'
      c.fillStyle = this.colors[a.seat]
      c.beginPath()
      c.moveTo(x - 6, y - 5)
      c.lineTo(x, y)
      c.lineTo(x + 6, y - 5)
      c.lineTo(x, y - 10)
      c.closePath()
      c.stroke()
      c.fill()
      if (a.answered) {
        c.fillStyle = '#120c25'
        c.fillRect(x - 2, y - 7, 4, 4)
      }
    }
    c.restore()
  }
}
