import { translations } from './voice-lines'
import { dist, lineOfSight, pt } from './port'
import { night, type Tide } from './tide'
import { line as l, type Text } from './story'
import { canMeet } from './street-overlay'
import { lang, say, t, hush, speechRevision, sound, voiceBusy } from './ui'
import { delivery } from './delivery'
import { pendingLine, prepareDialogue } from './voice-track'
import { readingFor } from './voice-plan'
import { plan } from './street-work'

const corners = [pt(66, -41.3), pt(-74, -41.55), pt(66, 41.3), pt(-74, 41.55), pt(12.6, 49.2), pt(-28.5, 40.1)]
type Exchange = [number, Text, Text]
const words = (g: Tide, id: number): Exchange => {
  const p = g.p
  switch (id) {
    case 0:
      if (p.lifted) return [3, l(...translations('passing-1-a')), l(...translations('passing-1-b'))]
      if (plan(p.fitted, 3) === 3) return [1, l(...translations('passing-2-a')), l(...translations('passing-2-b'))]
      if (p.listensOnFoot & 8) return [2, l(...translations('passing-3-a')), l(...translations('passing-3-b'))]
      return [0, l(...translations('passing-4-a')), l(...translations('passing-4-b'))]
    case 1:
      if (p.listensOnFoot & 2) return [1, l(...translations('passing-5-a')), l(...translations('passing-5-b'))]
      if (p.saved & 2) return [2, l(...translations('passing-6-a')), l(...translations('passing-6-b'))]
      return [0, l(...translations('passing-7-a')), l(...translations('passing-7-b'))]
    case 2:
      if (plan(p.fitted, 0) === 2) return [1, l(...translations('passing-8-a')), l(...translations('passing-8-b'))]
      if (p.saved & 1) return [2, l(...translations('passing-9-a')), l(...translations('passing-9-b'))]
      return [0, l(...translations('passing-10-a')), l(...translations('passing-10-b'))]
    case 3:
      if (plan(p.fitted, 2) >= 2) return [1, l(...translations('passing-11-a')), l(...translations('passing-11-b'))]
      return [0, l(...translations('passing-12-a')), l(...translations('passing-12-b'))]
    case 4:
      if (p.ending >= 0) return [1, l(...translations('passing-13-a')), l(...translations('passing-13-b'))]
      return [0, l(...translations('passing-14-a')), l(...translations('passing-14-b'))]
    default:
      if (p.listensOnFoot & 4) return [1, l(...translations('passing-15-a')), l(...translations('passing-15-b'))]
      return [0, l(...translations('passing-16-a')), l(...translations('passing-16-b'))]
  }
}
// The ambient crowd keeps its own rhythm. Within earshot the recording
// leads both the captions and the residents' gestures, even on a cold load.
export class PassingTalk {
  private heard = new Set<number>()
  private position = -1
  private stopped = 0
  private nearby?: Tide
  private elapsed = 0
  private silence = 0
  private key = -1
  private turn = -1
  private stamp = ''
  private reply?: Exchange
  private voice = -1
  reset() {
    if (this.nearby) this.nearby.conversation = undefined
    this.nearby = undefined
    if (speechRevision === this.voice) hush()
    this.voice = -1
    this.position = this.key = this.turn = -1
    this.stopped = 0
    this.stamp = ''
    this.reply = undefined
  }
  listen(g: Tide, box: HTMLElement, dt: number) {
    const p = g.p
    if (!canMeet(g) || g.speed > 0.54 || g.scan > 0 || p.clock < 3) {
      this.reset()
      return false
    }
    const late = night(p)
    const id = corners.findIndex(
      (q, i) => (i > 3 ? late >= 0.42 : late <= 0.77) && dist(p, q) < 4.68 && lineOfSight(p, q)
    )
    if (id < 0) {
      this.reset()
      return false
    }
    if (id !== this.position || (this.nearby && this.nearby !== g)) {
      this.reset()
      this.position = id
    }
    this.stopped += dt
    if (this.stopped < 1.24) return false
    const { x, z } = corners[id]
    if (!this.reply) {
      const seq = words(g, id)
      const key = id * 4 + seq[0]
      if (this.heard.has(key) || voiceBusy()) return false
      this.reply = seq
      this.key = key
      this.nearby = g
      g.conversation = { x, z, speaker: 0 }
    } else if (speechRevision !== this.voice && this.stamp === lang) {
      // Another action is already speaking. Never interrupt it with a reply.
      this.reset()
      return false
    }
    let turn = Math.max(0, this.turn)
    if (this.turn >= 0 && this.stamp === lang) {
      this.elapsed += dt
      const live = delivery.speaking()
      this.silence = live || pendingLine() ? 0 : this.silence + dt
      const length = this.reply[turn ? 2 : 1][lang].length
      const dwell = Math.min(7, 1.65 + length / 18)
      if (g.conversation) g.conversation.speaker = live || this.elapsed < dwell - 0.3 ? turn : -1
      // The time limit only guards a broken native fallback that never ends.
      if (this.elapsed >= dwell && (this.silence >= 0.32 || this.elapsed > 30)) {
        if (turn === 1) {
          this.heard.add(this.key)
          this.reset()
          return false
        }
        turn = 1
      }
    }
    if (this.turn !== turn || this.stamp !== lang) {
      const text = this.reply[turn ? 2 : 1][lang]
      this.turn = turn
      this.elapsed = this.silence = 0
      if (g.conversation) g.conversation.speaker = turn
      this.stamp = lang
      const here =
        id === 4
          ? t('У студии', 'Am Studio', 'By the studio')
          : id === 5
          ? t('У «Соли»', 'Am Imbiss', 'At Salt')
          : t('На рынке', 'Am Markt', 'At the market')
      box.innerHTML = `<div><small>${here}　/　${turn % 2 ? '◦　●' : '●　◦'}</small><span>— ${text}</span></div>`
      box.dataset.cue = 'street' + id + ':' + turn + lang
      say(text)
      this.voice = speechRevision
      if (!turn && pendingLine()) prepareDialogue(sound, lang, ...(readingFor(this.reply[2][lang], lang) ?? []))
    }
    return true
  }
}
