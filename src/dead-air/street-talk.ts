import type { Tide } from './tide'
import { lang, t, btn, $, fx } from './ui'
import { contacts } from './story'
import type { ActorMood } from './actors'
import type { Take } from './port-stage'
import { choose, plan, ready } from './street-work'
import { people, colours } from './street-voices'
import { canMeet } from './street-overlay'
import { neighbourNear } from './street-life'
import './street-talk.css'

type Page = 'meet' | 'story' | 'choose' | 'onward' | 'return'
type Answer = { text: string; sub?: string; to: Page | 'close'; pick?: number }
const needs = () => t('Что тебе нужно?', 'Was brauchst du?', 'What do you need?')
type Frame = { words: string; mood: ActorMood; answers: Answer[] }

// A short shot of the responding player runs at the head of the new line.
// A player who reads quickly may always advance during the reverse shot.
export class StreetTalk {
  id = -1
  private page: Page = 'meet'
  private choice?: 'why' | 'plan' | 'redirect' | number
  private get response() {
    const person = people[this.id],
      key = this.choice
    if (!person || key === undefined) return ''
    if (key === 'plan') return needs()
    return typeof key === 'number' ? person.options[key].label[lang] : person[key][lang]
  }
  private lead = 0
  private g: Tide
  constructor(g: Tide) {
    this.g = g
  }
  close() {
    this.id = -1
    this.choice = undefined
    this.lead = 0
  }
  near() {
    if (canMeet(this.g)) return neighbourNear(this.g)
  }
  open() {
    const n = this.near()
    if (!n) return false
    this.id = n.id
    if (this.g.visiting === this.id) this.g.visiting = -1
    this.choice = undefined
    this.lead = 0
    const p = this.g.p
    const prior = plan(p.street, n.id)
    this.page = prior >= 2 ? 'return' : prior === 1 ? 'choose' : 'meet'
    if (!prior) p.street = choose(p.street, n.id, 1)
    return true
  }
  answer(i: number) {
    const a = this.frame().answers[i]
    if (!a) return
    if (a.to === 'close') return 'close'
    const p = this.g.p
    if (a.pick !== undefined) {
      p.street = choose(p.street, this.id, a.pick + 2)
    }
    if (a.to === 'story') {
      p.listensOnFoot |= 1 << this.id
      fx((['dynamo', 'whistle', 'china', 'cable'] as const)[this.id])
    }
    this.choice = a.pick ?? (a.to === 'story' ? 'why' : this.page === 'return' ? 'redirect' : 'plan')
    this.lead = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 0
      : Math.min(1.34, 0.53 + this.response.length * 0.033)
    if (a.to === 'story' && this.id === 1 && this.lead > 0) this.lead = 1.53
    this.page = a.to
    return 'change'
  }
  frame(): Frame {
    const p = this.g.p,
      person = people[this.id],
      picked = plan(p.street, this.id)
    const job = person.options[picked - 2]
    const why: Answer = { text: person.why[lang], to: 'story' }
    const planIt: Answer = { text: needs(), to: 'choose' }
    const later: Answer = { text: t('Увидимся', 'Bis später', 'See you around'), to: 'close' }
    switch (this.page) {
      case 'meet':
        return {
          words: person.question[lang],
          mood: this.id === 1 ? 'urgent' : this.id === 0 ? 'guarded' : 'warm',
          answers: [why, planIt],
        }
      case 'story':
        return { words: person.story[lang], mood: this.id === 0 ? 'sad' : 'warm', answers: [planIt, later] }
      case 'choose':
        return {
          words: person.preface[lang],
          mood: 'calm',
          answers: person.options.map((o, i) => ({ text: o.label[lang], sub: o.result[lang], pick: i, to: 'onward' })),
        }
      case 'onward':
        return { words: job.promise[lang], mood: 'warm', answers: [later] }
      case 'return': {
        const used = plan(p.tried, this.id) === picked
        const words = !ready(p, this.id) ? job.promise[lang] : used ? job.memory[lang] : job.finished[lang]
        return { words, mood: 'warm', answers: [{ text: person.redirect[lang], to: 'choose' }, why, later] }
      }
    }
  }
  shot(take: Take) {
    take.street = this.id
    take.listen = this.page === 'story'
    take.site = -1
    take.shot = 'close'
    take.mood = this.frame().mood
    take.human = false
    this.sizing(take)
    if (this.lead > 0 && this.response) {
      take.human = true
      take.text = this.response
      take.duration = this.lead
    }
  }
  private sizing(take: Take) {
    const sheet = $('.ne-visit')?.closest('.pr-sheet')
    const stage = $('#port')
    if (!sheet || !stage) return
    const rect = stage.getBoundingClientRect()
    take.bottom = (rect.bottom - sheet.getBoundingClientRect().top) / Math.max(1, rect.height)
  }
  step(take: Take) {
    if (take.human && take.elapsed >= this.lead) {
      take.human = false
      take.elapsed = 0
      take.text = this.frame().words
      take.duration = Math.min(11, Math.max(1.6, take.text.length / 14 + 0.48))
    }
    // A mobile address bar or rotation can change available headroom mid-shot.
    this.sizing(take)
  }
  draw() {
    const n = people[this.id]
    const frame = this.frame()
    const echo =
      this.response && this.lead
        ? `<span class="ne-echo" aria-hidden="true">${contacts[this.g.crew.hero][0][lang]} · ${this.response}</span>`
        : ''
    return `<article class="ne-visit" data-script="-5" data-speaker="${this.id}" data-line="${this.page}" style="--ne:${
      colours[this.id]
    }">
    <div class="ne-copy">${echo}<h2>${n.name[lang]} <small>${n.trade[lang]}</small></h2>
    <p class="ne-words" data-voice>${frame.words}</p></div>
    <div class="ne-buttons">${frame.answers
      .map((a, i) =>
        btn(
          'converse' + i,
          `<kbd>${i + 1}</kbd><span>${a.text}${a.sub ? `<small>${a.sub}</small>` : ''}</span>`,
          '',
          `aria-keyshortcuts="${i + 1}"`
        )
      )
      .join('')}</div>
   </article>`
  }
  get delay() {
    return this.page === 'story' ? Math.max(this.lead, this.id === 1 ? 1.54 : 0.67) : this.response ? this.lead : 0
  }
  get name() {
    return people[this.id]?.name[lang]
  }
}
