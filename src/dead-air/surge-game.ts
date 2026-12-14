import type { Game, Lang, Setup } from './engine'
import type { SurgeView } from './surge-view'
import { departure, stepDeparture, makeSurge, stepSurge, fixedCount, colors, type Shift } from './surge-sim'
import { RescueHUD } from './surge-chart'
import { line } from './story'
import { l, signs } from './surge-words'
import { say, sound } from './ui'
import { receipt, incoming, litCount, sendCost, requesting } from './surge-links'
import { nightLine, radioText } from './surge-messages'
import { ShiftAudio } from './surge-audio'
export { shiftHint, shiftManual } from './surge-words'

interface Run extends Game {
  run: Shift
}
export function reportShift(game: Game) {
  const s = (game as Run).run,
    onboard = s.drivers.filter((d) => d.voted).length
  const n = s.total + '/18'
  const power = 'ϟ ' + fixedCount(s) + '/3'
  const time = Math.floor(s.duration - s.clock)
  const crew = onboard + '/' + s.runners.length
  const text = line(
    `Спасены ${n}　·　${power}　·　в автобусе ${crew}. ${
      s.extracted
        ? 'Запас ' + time + ' с. Теперь у выходов метро работает проездной.'
        : s.total < s.goal
        ? 'Собери ещё ' + (s.goal - s.total) + ' чел.'
        : fixedCount(s) < s.required && (s.total < 18 || s.required === 3)
        ? 'Запитай станции.'
        : 'У автобуса каждый держит A до посадки.'
    }`,
    `Gerettet ${n}　·　${power}　·　an Bord ${crew}. ${
      s.extracted
        ? time + ' s übrig. Deine Fahrkarte gilt an den Metroausgängen.'
        : s.total < s.goal
        ? 'Noch ' + (s.goal - s.total) + ' retten.'
        : fixedCount(s) < s.required && (s.total < 18 || s.required === 3)
        ? 'Stationen starten.'
        : 'Alle müssen am Bus A halten.'
    }`,
    `Saved ${n}　·　${power}　·　aboard ${crew}. ${
      s.extracted
        ? time + ' s left. Your pass now works at metro exits.'
        : s.total < s.goal
        ? 'Rescue ' + (s.goal - s.total) + ' more.'
        : fixedCount(s) < s.required && (s.total < 18 || s.required === 3)
        ? 'Power the stations.'
        : 'Everyone must hold A at the bus.'
    }`
  )
  return { total: s.total, text }
}
export function surge(setup: Setup): Run {
  const sim = makeSurge(setup.count, setup.seed, !!setup.team)
  const hud = new RescueHUD()
  const audio = new ShiftAudio(setup.view)
  const count = setup.view === undefined ? setup.count : 1
  let renderer: SurgeView | undefined
  let target: HTMLCanvasElement | undefined
  let loading = false,
    disabled = false,
    closed = false,
    retry = 0
  let last = ''
  let finale: Shift | undefined
  function release() {
    renderer?.dispose()
    renderer = undefined
    target = undefined
  }
  function prepare() {
    if (closed || loading || disabled || renderer || typeof document === 'undefined') return
    loading = true
    void import('./surge-view')
      .then(({ createSurge }) => {
        if (closed) return
        target = document.createElement('canvas')
        const hold = target
        hold.addEventListener('webglcontextlost', (event) => {
          event.preventDefault()
          if (closed || hold !== target) return
          release()
          disabled = true
          if (retry++ < 2)
            window.setTimeout(() => {
              disabled = false
              prepare()
            }, 1100)
        })
        renderer = createSurge(hold)
        disabled = !renderer
      })
      .catch((e) => {
        console.warn('Surge mount', e)
        disabled = true
        release()
      })
      .finally(() => {
        loading = false
      })
  }
  prepare()
  const game: Run = {
    run: sim,
    tick(input) {
      if (game.result) return
      if (!finale) stepSurge(sim, input, setup.fx)
      if (sim.clock >= sim.duration || sim.extracted) {
        if (!finale) finale = departure(sim)
        if (!stepDeparture(finale)) return
        const team = sim.extracted
          ? litCount(sim) * 180 + sim.total * 65 + Math.round(sim.duration - sim.clock) * 11
          : 0
        game.result = {
          won: sim.extracted,
          transmission: nightLine(sim),
          scores: sim.runners.map((p) => p.points + team),
          highlights: sim.drivers.map((d, i) => {
            const n = d.saved,
              m = sim.runners[i].revives,
              k = d.stops
            const r = sim.net.radios[i]
            const tag = (r.repairs ? ' · ☼ ' + r.repairs : '') + (r.favours ? ' · ↔ ' + r.favours : '')
            return line(
              `${n} спасено · ${m}✚ · ${k}ϟ${tag}`,
              `${n} gerettet · ${m}✚ · ${k}ϟ${tag}`,
              `${n} saved · ${m}✚ · ${k}ϟ${tag}`
            )
          }),
        }
      }
    },
    draw(c, lang) {
      if (closed) return
      prepare()
      const preview = c.canvas.id === 'preview'
      const stage = finale ?? sim
      const views = finale && sim.extracted ? 1 : count
      const width = (c.canvas.width * 540) / c.canvas.height,
        windowWidth = width / views
      c.save()
      const scale = c.canvas.height / 540
      c.scale(scale, scale)
      c.fillStyle = '#100926'
      c.fillRect(0, 0, width, 540)
      for (let i = 0; i < views; i++) {
        const index = finale && sim.extracted ? 0 : setup.view ?? i
        c.save()
        c.translate(windowWidth * i, 0)
        if (renderer && target) {
          try {
            const ratio = preview ? 0.715 : count > 1 ? 1.06 : 1.35
            renderer.draw(stage, index, Math.round(windowWidth * ratio), Math.round(540 * ratio))
            c.drawImage(target, 0, 0, windowWidth, 540)
          } catch (e) {
            console.warn('Surge paint', e)
            disabled = true
            release()
          }
        }
        hud.draw(c, stage, index, windowWidth, lang, renderer, preview, setup.view !== undefined)
        if (i) {
          c.fillStyle = '#090417'
          c.fillRect(-2, 0, 4, 540)
          c.fillStyle = colors[index]
          c.fillRect(-1, 43, 2, 37)
        }
        c.restore()
      }
      if (!preview) {
        hud.top(c, stage, width, lang)
        if (sim.tick > 0 && !document.hidden) audio.update(stage, sound.output, renderer?.step)
      }
      c.restore()
      c.canvas.dataset.layer = renderer ? 'webgl' : 'map'
      c.canvas.dataset.beacon = String(sim.last.some((v) => v & 64))
      if (!preview) {
        const i = setup.view ?? 0
        const local = sim.runners[i]
        const peer = incoming(sim, local)
        const mode = finale
          ? ''
          : peer
          ? local.energy >= sendCost
            ? 'ready'
            : 'low'
          : requesting(sim, local)
          ? 'sent'
          : ''
        if (c.canvas.dataset.call !== mode) c.canvas.dataset.call = mode
        const cue = sim.notice[i]
        const message = cue.ttl > 0 ? cue.text : ''
        const subject =
          setup.view !== undefined ? sim.runners[i] : sim.runners.find((p) => receipt(sim, p)) ?? sim.runners[i]
        const line = radioText(sim, subject, lang)
        const request = !!receipt(sim, subject) || !!incoming(sim, subject)
        const opened = sim.net.radios[i].held > 17
        // Do not restart speech on every stamina increment. The visible
        // gauge still updates each frame on the responder's own screen.
        const low = !!incoming(sim, subject) && subject.energy < sendCost
        const said = finale ? 'depart' : opened ? 'map' : line && request ? (low ? 'low' : line) : message
        if (said !== last) {
          if (finale) {
            say(
              sim.extracted
                ? l(lang, 'Ноль семь уходит.', 'Null sieben fährt ab.', 'Zero seven is leaving.')
                : l(lang, 'Эфир оборвался.', 'Funk abgerissen.', 'Signal lost.')
            )
          } else if (opened) {
            say(l(lang, 'Карта. Фонари', 'Stadtplan. Lampen', 'Map. Lamps') + ' ' + litCount(sim) + '/3')
          } else if (line && request) {
            say(
              (count > 1 ? 'P' + (subject.id + 1) + '. ' : '') +
                (low
                  ? l(lang, 'Для ответа нужно 31 энергии', 'Antwort kostet 31 Energie', 'Reply costs 31 stamina')
                  : line)
            )
          } else if (
            message &&
            ['ready', 'found', 'storm', 'finish', 'quorum', 'down', 'power', 'stopped', 'flee'].includes(message)
          ) {
            say(
              message === 'ready' && i === 1
                ? l(lang, 'Группа слева', 'Gruppe links', 'Group on the left')
                : message === 'ready' && i === 2
                ? l(lang, 'Группа справа', 'Gruppe rechts', 'Group on the right')
                : signs[cue.text][lang]
            )
          }
          last = said
        }
        const desc = summary(sim, lang) + (line ? ' · ' + line : '')
        if (c.canvas.getAttribute('aria-label') !== desc) c.canvas.setAttribute('aria-label', desc)
      }
    },
    dispose() {
      closed = true
      audio.close()
      release()
    },
  }
  return game
}
function summary(s: Shift, lang: Lang) {
  return (
    l(lang, 'Последний рейс. Спасены', 'Letzte Fahrt. Gerettet', 'Last service. Saved') +
    ' ' +
    s.total +
    '/' +
    s.goal +
    '. ' +
    l(lang, 'Станции', 'Stationen', 'Stations') +
    ' ' +
    fixedCount(s) +
    '/' +
    s.required
  )
}
