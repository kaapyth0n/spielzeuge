import { describe, expect, it, vi } from 'vitest'
import type { Lang } from './engine'
import { readingFor, type ClipId } from './voice-plan'
import { roomReading } from './voice-numbers'
import { script, takes } from './voice-lines'
import { chapters, contacts, modes, tracks, type Text } from './story'
import { crewVoices, walkLine } from './walk-phrase'
import { shiftHint } from './surge-words'
import { makeSurge } from './surge-sim'
import { nightLine, radioText } from './surge-messages'
import { relayHint } from './relay-race'
import { nights } from './sleeve-stories'
import { greeting } from './sleeve-bonds'
import { leads } from './port-script'
import { fresh, Tide } from './tide'
import { radioLead, radioObjective } from './port-probe-scan'
import { maxFreq, minFreq } from './port-probe-state'
import { onAir, privateLine, witness } from './port-airwaves-lines'
import { roofs, locals } from './loft-plan'
import { people } from './street-voices'
import { sites } from './port'
import { berth } from './port-reunion'
import { gaps } from './port-leap'
import { packs } from './quay-types'
import { passenger, welcome } from './cab-meeting'
import { cards, kitName, kitPlan, kitSummary, sockets, upgradeReceipt } from './kit-copy'
import { unpack } from './kit'

const locale = vi.hoisted(() => ({ index: 0 }))
vi.mock('./ui', () => ({ t: (...text: string[]) => text[locale.index] }))
const languages: Lang[] = ['ru', 'de', 'en']
const bank = new Map<string, (typeof takes)[number]>(takes.map((row) => [row.id, row]))
const idOf = (s: string) => bank.get(s)!.id
const clip = (id: string, l: Lang) => bank.get(id)![l]

describe.each(languages)('local readings in %s', (lang) => {
  function check(texts: (string | Text)[]) {
    const missing: string[] = []
    for (const row of texts) {
      const phrase = typeof row === 'string' ? row : row[lang]
      if (!phrase) continue
      const plan = readingFor(phrase, lang)
      if (!plan?.length || plan.some((k) => !bank.has(k))) missing.push(phrase)
    }
    expect([...new Set(missing)]).toEqual([])
  }

  it('can play every line through the same caption lookup as the game', () => {
    check(takes.map((line) => line[lang]))
    expect(readingFor('   ', lang)).toBeUndefined()
    expect(readingFor(script.ticket[lang] + ' unrecordedtext', lang)).toBeUndefined()
    expect(readingFor(script.ticket[lang], lang)).toEqual(['ticket'])
  })

  it('keeps the speaker when the browser uppercases or wraps the caption', () => {
    const misses: string[] = []
    for (const row of takes) {
      const shown = row[lang].toUpperCase().replaceAll('’', "'").replaceAll(' ', '\n')
      const clips = readingFor(shown, lang, row.speaker)
      if (!clips?.length || clips.some((id) => bank.get(id)?.speaker !== row.speaker)) misses.push(row.id)
    }
    expect(misses).toEqual([])
  })

  it('keeps the active performer in a split reading', () => {
    for (const actor of crewVoices) {
      const id = idOf('earbud-' + actor)
      const words = clip(id, lang)
      expect(readingFor(words, lang, actor)).toEqual([id])
      const chain = script.ticket[lang] + ' · ' + words
      expect(readingFor(chain, lang, actor)).toEqual(['ticket', id])
    }
  })

  it('covers the archive, dates and both branches of a walk for all six companions', () => {
    check(chapters.map((c) => c.story))
    for (const [i, night] of nights.entries()) {
      const partner = contacts[i]
      for (const [side, action] of night.action.slice(0, 2).entries()) {
        expect(readingFor(action[lang] + '?', lang)).toEqual([`tape-${crewVoices[i]}-cut-${side ? 'b' : 'a'}`])
      }
      const messages: Text[] = [
        partner[0],
        partner[3],
        partner[4],
        partner[7],
        night.place,
        night.stumble,
        ...night.voice,
        ...night.ending,
        night.pal,
        night.tender,
      ]
      for (const mark of ['go', 'wait', 'follow', 'here', 'echo', 'a', 'b', 'mail', 'post'] as const)
        messages.push(walkLine(i, mark))
      for (const heart of [0, 1, 2]) {
        for (const trust of [0, 1, 2]) {
          for (const pledge of [1, 2])
            messages.push(greeting(i, { heart, trust, pledge, cut: 2 } as Parameters<typeof greeting>[1]))
        }
      }
      check(messages)
    }
  })

  function portWithRadio(hero = 0, armour = 0) {
    const spoken: string[] = []
    const crew = { hero, gear: [0, 0, armour], relations: Array(6).fill(0), cash: 0, xp: 0 }
    const g = new Tide(fresh(), crew, ({ message }) => spoken.push(message[lang]))
    return { g, spoken }
  }

  it('plays the right passenger and arrival lines at each evacuation point', () => {
    const boarding = ['lada-lead', 'escort-maya', 'escort-egor']
    const arrival = ['harbour-lada', 'harbour-maya', 'harbour-egor']
    for (const id of [0, 1, 2]) {
      for (const dest of [-1, 3, 4]) {
        const { g, spoken } = portWithRadio()
        const { x, z } = dest === -1 ? berth : sites[dest]
        Object.assign(g.p, { x, z, berth: 1, power: 1 << 4, reserve: 2 })
        g.escort(id)
        g.deposit(dest)
        expect(g.p.saved).toBe(1 << id)
        expect(spoken.map((text) => readingFor(text, lang))).toEqual([
          [boarding[id]],
          [dest === 3 && id === 0 ? 'cue-lada' : arrival[id]],
        ])
      }
    }
  })

  it('reads the real signal loss for every driver, armour level and drone target', () => {
    for (const hero of [0, 1, 2]) {
      for (const armour of [0, 1, 2, 3]) {
        for (const escort of [-1, 0, 1, 2]) {
          for (const group of escort < 0 ? [false] : [false, true]) {
            const { g, spoken } = portWithRadio(hero, armour)
            if (escort >= 0) g.escort(escort)
            expect(g.p.escort).toBe(escort)
            g.patrol.step = () => ({ group })
            g.tick(1 / 60, { x: 0, z: 0, sprint: false })
            expect(readingFor(spoken.at(-1)!, lang)).toEqual(['loss-' + (100 - g.p.integrity)])
          }
        }
      }
    }
  })

  it('covers every station, the stages of the radio case and the port leads', () => {
    const g = new Tide(fresh(), { hero: 1, gear: [0, 0, 0], relations: Array(6).fill(0), cash: 0, xp: 0 }, () => {})
    const radio = g.p.radio
    for (let i = minFreq; i <= maxFreq; i++) {
      const freq = (i / 10).toFixed(1).replace('.', lang === 'en' ? '.' : ',') + (lang === 'ru' ? ' МГц' : ' MHz')
      expect(readingFor(freq, lang)).toEqual(['radio-' + i])
    }
    for (const saved of [0, 1, 2, 4, 3, 5, 6, 7]) {
      g.p.saved = saved
      for (const clues of [0, 1, 3, 7, 15, 31, 63, 127, 255, 511, 1023, 2047, 4095]) {
        radio.clues = clues
        for (const focus of [0, 1, 2]) {
          radio.focus = focus
          check([radioLead(radio), radioObjective(radio), ...leads(g).map((q) => q.next)])
        }
      }
    }
  })

  it('covers map detours and proximity overrides on foot, on a roof and in a vehicle', () => {
    locale.index = languages.indexOf(lang)
    const messages: string[] = []
    for (const action of ['yard-c', 'near-lift', 'near-fold', 'near-wing'])
      messages.push(clip(action, lang), 'C ' + clip(action, lang))
    for (const bonus of ['+1 ϟ', '♫']) messages.push(clip('harbour-take', lang) + ' · ' + bonus + ' +40 ₡')
    for (const { name } of sites) {
      for (let who = 0; who < 3; who++) {
        const label = name[lang] + ' · ' + passenger(who) + '. ' + welcome(who)
        messages.push(label, label + ' · E')
      }
      messages.push(name[lang] + ' / 37\u00a0' + (lang === 'ru' ? 'м' : 'm') + '. ' + clip('map-explore-key', lang))
    }
    for (const person of people) {
      const direction = person.name[lang] + ' / 121 m. '
      messages.push(direction + person.trade[lang], direction + clip('map-dismount', lang))
    }
    for (const { name } of packs) messages.push(name[lang] + '. ' + clip('near-fight', lang))
    for (const { name } of gaps) messages.push(name[lang] + ' 2/3. ' + clip('near-pontoons', lang))
    for (const { id, name } of locals)
      messages.push(clip('near-updraft', lang) + ' ' + (id + 1) + ' · ' + name[lang] + '. ' + clip('near-launch', lang))
    for (const { name } of [...roofs, ...locals]) {
      const title = name[lang] + ' / 17 m. '
      messages.push(title + locals[0].name[lang] + ' +90 · ◎ 8/12')
      messages.push(title + clip('near-mail', lang) + ' 1 / 4 · ◎ 12/12')
    }
    check(messages)
  })

  it('covers all broadcast endings, speakers and private responses, including legacy saves', () => {
    locale.index = languages.indexOf(lang)
    const messages = new Set<string>()
    for (const mode of [0, 1, 2]) {
      for (const lead of [0, 1, 2]) {
        for (const groups of [3, 5, 6, 7]) {
          for (const [vera, berth, sprig, legacy] of [
            [0, 0, false, false],
            [1, 0, false, false],
            [2, 0, false, false],
            [2, 1, false, false],
            [2, 2, false, false],
            [2, 1, true, false],
            [0, 0, false, true],
          ] as const) {
            const tape = {
              mode,
              lead,
              vera,
              berth,
              sprig,
              legacy,
              groups,
              offsets: [1, 2, 3],
              landing: 1,
              cue: 1,
              backing: 0,
              trust: true,
            }
            messages.add([onAir(tape), witness(tape), privateLine(tape)].join(' '))
          }
        }
      }
    }
    check([...messages])
  })

  it('covers each arcade introduction, team sizes and changes of driver', () => {
    for (const n of [1, 2, 3]) {
      const room = clip('room-' + n, lang)
      for (const mode of modes) {
        const [title, , rules] = tracks[mode]
        const intros = mode === 'surge' ? [shiftHint(lang, n, false), shiftHint(lang, n, true)] : [rules[lang]]
        if (n > 1 && ['drive', 'top', 'side'].includes(mode)) intros.push(relayHint(mode, lang))
        for (const intro of intros) {
          check([
            title[lang] + '. ' + intro,
            clip('booth-host', lang) + ' ' + title[lang] + ' · ' + room + '. ' + intro,
          ])
        }
      }
    }
  })

  it('addresses the right teammate in every rescue and light exchange', () => {
    for (const i of [0, 1, 2]) {
      for (const j of [0, 1, 2]) {
        if (i === j) continue
        const s = makeSurge(3, 2034)
        const me = s.runners[i]
        const other = s.runners[j]
        const radio = s.net.radios[i]
        const call = () => readingFor('P' + (i + 1) + '. ' + radioText(s, me, lang), lang)
        const expectCall = (id: string) => expect(call()).toEqual(['player-' + (i + 1), 'sos-' + id])
        const direct = {
          rescued: 'saved',
          revived: 'saved-by',
          sent: 'helped',
          got: 'sent-by',
          lamp: 'lit',
          answered: 'light',
        }
        for (const kind of Object.keys(direct) as (keyof typeof direct)[]) {
          radio.receipt = { kind, peer: j, until: 200 }
          expectCall(direct[kind] + '-' + (j + 1))
        }
        const joint = { revived: 'team', got: 'shield', lamp: 'lit', late: 'done', spent: 'stamina' }
        for (const kind of Object.keys(joint) as (keyof typeof joint)[]) {
          radio.receipt = { kind, peer: -1, until: 200 }
          expectCall(joint[kind])
        }
        radio.receipt = undefined
        s.tick = 20
        s.net.radios[j].opened = 1
        expectCall('block-' + (j + 1))
        other.energy = 5
        expectCall('charge-' + (j + 1))
        other.down = 1
        expectCall('rise-' + (j + 1))
      }
    }
    const s = makeSurge(3, 2034)
    s.extracted = true
    for (let bits = 0; bits < 8; bits++) {
      for (const light of s.net.lamps) light.on = bits & (1 << light.id) ? 1 : 0
      check([nightLine(s)!])
    }
  })

  it('keeps the name and level of the upgrade together before the remaining credits', () => {
    for (const [part, name] of ['engine', 'pulse', 'chassis'].entries()) {
      for (const level of [1, 2, 3]) {
        const head = 'upgrade-' + name + '-' + level
        expect(readingFor(upgradeReceipt(part, level, 537, lang), lang)).toEqual([
          head,
          'number-500',
          'number-37',
          'unit-credits',
        ])
        expect(readingFor(upgradeReceipt(part, level, 1, lang), lang)).toEqual([
          head,
          lang === 'de' ? 'unit-one' : 'number-1',
          'unit-credit',
        ])
        expect(readingFor(upgradeReceipt(part, level, 0, lang), lang)).toEqual([head, 'number-0', 'unit-credits'])
      }
    }
  })

  it('reads the installed parts of every possible loadout in slot order', () => {
    for (let code = 0; code < 27; code++) {
      const selected = unpack(code)
      const { text, clips } = kitSummary(code, lang)
      const parts = selected.map((slot, i) => sockets[i][lang] + ' ' + cards[i][slot].name[lang])
      expect(text).toBe([kitName(code)[lang], ...parts, kitPlan(code)[lang]].join('. '))
      expect(clips).toEqual([
        kitName(code).id,
        'slot-power-' + selected[0],
        'slot-pulse-' + selected[1],
        'slot-cell-' + selected[2],
        kitPlan(code).id,
      ])
    }
  })

  it('does not confuse a three-tap response with three illuminated lamps', () => {
    expect(readingFor('● ● ●', lang)).toEqual(['lamps-7'])
    const tap = clip('echo-tap', lang)
    const response = clip('echo-reply', lang)
    expect(readingFor([tap, tap, tap, response, '● ● ●'].join(' '), lang)).toEqual([
      'echo-tap',
      'echo-tap',
      'echo-tap',
      'echo-reply',
      'echo-tap',
      'echo-tap',
      'echo-tap',
    ])
  })

  it('announces race times with a unit after each measured value and no missing digits', () => {
    const ms = lang === 'ru' ? 'мс' : 'ms'
    const note = clip('replay-sensor', lang)
    const minus = 'P1 −0.036 ' + ms + ' / P2 · ' + note
    expect(readingFor(minus, lang)).toEqual([
      'player-1',
      'amount-less',
      'number-0',
      'number-point',
      'number-0',
      'number-3',
      'number-6',
      lang === 'ru' ? 'unit-milliseconds' : 'unit-ms',
      'player-2',
      'replay-sensor',
    ])
    expect(readingFor('P2 ±0 ' + ms, lang)).toEqual(['player-2', 'gap-tied'])
    expect(readingFor('P1 +<0.001 ' + ms, lang)).toEqual(['player-1', 'amount-more', 'gap-under'])
    expect(readingFor('1:02.103', lang)).toEqual([
      'clock-min-1',
      'clock-sec-2',
      'number-100',
      'number-3',
      lang === 'ru' ? 'unit-milliseconds' : 'unit-ms',
    ])
    expect(readingFor('⑦ 12.5 s', lang)).toEqual(['map-seven', 'number-12', 'gap-plus-5'])
    expect(readingFor('⑦ 0.1 s', lang)).toEqual(['map-seven', 'gap-tenth-1'])
    expect(readingFor('⑦ 1.0 s', lang)).toEqual(['map-seven', 'clock-sec-1'])
  })
})

it('declines impossible invitation codes and spells valid ones with the room alphabet', () => {
  expect(roomReading('BCJ23')).toEqual(['letter-b', 'letter-c', 'letter-j', 'number-2', 'number-3'])
  expect(roomReading('P2345')).toEqual(['letter-p', 'number-2', 'number-3', 'number-4', 'number-5'])
  expect(roomReading('I18OZ')).toBeUndefined()
  expect(roomReading('../A2')).toBeUndefined()
})

it('inflects changing amounts, including Russian teens, gender, large numbers and German articles', () => {
  const cases: [string, Lang, ClipId[]][] = [
    ['131 м', 'ru', ['number-100', 'number-31', 'unit-meter']],
    ['112 м', 'ru', ['number-100', 'number-12', 'unit-meters']],
    ['21002 ₡', 'ru', ['number-20', 'number-f-one', 'number-thousand', 'number-2', 'unit-two-credits']],
    ['121 XP', 'ru', ['number-100', 'number-20', 'unit-one', 'unit-xp']],
    ['122 XP', 'ru', ['number-100', 'number-22', 'unit-few-xp']],
    ['111 XP', 'ru', ['number-100', 'number-11', 'unit-experience']],
    ['1 m', 'de', ['unit-one', 'unit-meter']],
    ['1 ms', 'de', ['number-f-one', 'unit-millisecond']],
    ['1 m', 'en', ['number-1', 'unit-meter']],
  ]
  for (const [text, lang, clips] of cases) expect(readingFor(text, lang)).toEqual(clips)
})
